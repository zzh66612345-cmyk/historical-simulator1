"""Build low-confidence playable catchments from documented centers and ETOPO 2022.

Run with the ERDDAP subset described in docs/warring-361-coverage.md.
Dependencies: Node, NumPy, SciPy, Shapely 2.1. Geographic costs are modelling
choices, not measured ancient journey times or evidence of jurisdiction.
"""
import argparse
import json
import subprocess
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.io import netcdf_file
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra
from shapely import contains_xy
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient
from shapely.ops import linemerge, polygonize, polylabel, unary_union

from import_warring_361 import ROOT, project


def sources():
    raw = json.loads(subprocess.check_output([
        "node", "-e", """
        const base = require('./base.js'), national = require('./national.js');
        const coords = Object.fromEntries(base.administration.filter(row => row.placement)
          .map(row => [row.id, row.placement.coordinate]));
        for (const [id,,,,,,,site,coordinate] of national.survey) {
          coords[id] = coordinate ?? base.siteLocations[site].coordinate;
        }
        console.log(JSON.stringify({geometry: base.geometry, groups: national.groups,
          transfers: national.crossBorder, coords}));
        """
    ], cwd=ROOT, text=True))
    points = {key: project(coord) for key, coord in raw["coords"].items()}
    return raw["geometry"], raw["groups"], raw["transfers"], points


def terrain(source):
    with netcdf_file(source, "r", mmap=False) as grid:
        lon, lat, z = (grid.variables[key][:].astype(float) for key in ("longitude", "latitude", "z"))
    if z.shape != (341, 441) or not np.allclose(lon, 101 + 1/120 + np.arange(441) / 20) or not np.allclose(
            lat, 25 + 1/120 + np.arange(341) / 20) or not np.isfinite(z).all() or abs(z).max() > 9000:
        raise ValueError("Unexpected ETOPO subset")
    return lon[0], lat[0], gaussian_filter(np.maximum(z, 0), .65)


def costs(area, anchors, elevation):
    # A 16-neighbor graph at half a terrain sample. Charge extra distance
    # for relief and climbing. Routes outside the parent are strongly penalized.
    x0, y0, x1, y1 = area.bounds
    step = 1.3
    yy, xx = np.mgrid[y0 - 5:y1 + 6:step, x0 - 5:x1 + 6:step]
    lon0, lat0, raster = elevation
    lon, lat = (xx + 5269) / 52, (2239 - yy) / 52
    z = map_coordinates(raster, [(lat - lat0) * 20, (lon - lon0) * 20], order=1, mode='nearest')
    slope = np.hypot(*np.gradient(z))
    friction = 1 + np.minimum(2.5, slope / 85) + np.maximum(0, z - 600) / 2200
    friction[~contains_xy(area.buffer(step), xx, yy)] *= 6
    nodes = np.arange(z.size).reshape(z.shape)
    dx = np.cos(np.deg2rad(lat.mean()))
    pairs = []
    for i, j in ((1, 0), (0, 1), (1, 1), (1, -1), (1, 2), (1, -2), (2, 1), (2, -1)):
        src = nodes[:nodes.shape[0]-i, max(0, -j):nodes.shape[1]-max(j, 0)].ravel()
        dst = src + i * nodes.shape[1] + j
        length = np.hypot(i, j * dx) * step
        weight = length * (friction.flat[src] + friction.flat[dst]) / 2
        weight += np.abs(z.flat[src] - z.flat[dst]) / 140
        pairs.append((src, dst, weight))
    start, end, weight = (np.concatenate(parts) for parts in zip(*pairs))
    graph = csr_matrix((weight, (start, end)), shape=(z.size, z.size))
    starts = [np.argmin(((xx - x)*dx)**2 + (yy - y)**2) for x, y in anchors]
    distances = dijkstra(graph, indices=starts, directed=False)
    fields = gaussian_filter(distances.reshape((-1, *z.shape)), (0, 1.25, 1.25))
    triangles = np.concatenate([
        np.stack((nodes[:-1, :-1], nodes[1:, :-1], nodes[:-1, 1:]), axis=-1),
        np.stack((nodes[1:, 1:], nodes[1:, :-1], nodes[:-1, 1:]), axis=-1)
    ]).reshape(-1, 3)
    return fields.reshape((len(anchors), -1)), np.stack([xx.ravel(), yy.ravel()], axis=1), triangles


def seams(fields, nodes, triangles):
    # Interpolate the cost difference on shared triangle sides. Merge paths
    # before simplifying, so triple junctions never drift apart.
    owner = fields.argmin(axis=0)
    labels = owner[triangles]
    mixed = triangles[(labels[:, 0] != labels[:, 1]) | (labels[:, 1] != labels[:, 2])]
    lines = []
    for a, b, c in mixed:
        crossings = []
        for i, j in ((a, b), (b, c), (c, a)):
            if owner[i] == owner[j]:
                continue
            i, j = sorted((i, j))
            first = fields[owner[j], i] - fields[owner[i], i]
            last = fields[owner[i], j] - fields[owner[j], j]
            crossings.append(nodes[i] + (nodes[j] - nodes[i]) * first / (first + last))
        if len(crossings) == 2:
            lines.append(LineString(crossings))
        else:
            center = np.mean(crossings, axis=0)
            lines.extend(LineString((point, center)) for point in crossings)
    return linemerge(lines).simplify(.55)


def partition(area, anchors, elevation):
    if not all(area.contains(Point(point)) for point in anchors):
        raise ValueError("Center lies outside the cited parent")
    dividers = seams(*costs(area, anchors, elevation))
    pieces = [poly for poly in polygonize(unary_union([area.boundary, dividers]))
              if area.contains(poly.representative_point())]
    if len(pieces) != len(anchors) or any(p.interiors or p.area < 10 for p in pieces):
        raise ValueError(f"Unexpected split: {[round(p.area) for p in pieces]}")
    result = [next(poly for poly in pieces if poly.contains(Point(point))) for point in anchors]
    if len(set(result)) != len(anchors) or unary_union(result).symmetric_difference(area).area > 1e-6:
        raise ValueError("Districts do not partition their parent")
    return result


def generate(elevation, geometry, groups, transfers, points):
    patches, junctions, originals = {}, defaultdict(set), {}
    for parent, centers in groups.items():
        ring, = geometry[parent]["rings"]
        area = Polygon(ring)
        try:
            pieces = partition(area, [points[c] for c in centers], elevation)
        except (ValueError, StopIteration) as exc:
            raise ValueError(f"{parent} {centers}: {exc}") from exc
        for i, (key, part) in enumerate(zip(centers, pieces, strict=True)):
            code = key if i else parent
            originals[code] = parent
            center = polylabel(part, tolerance=.25)
            patches[code] = dict(parent=parent, center=key, point=[round(center.x, 2), round(center.y, 2)],
                                 rings=[list(orient(part, sign=1).exterior.coords)])
            for xy in part.exterior.coords:
                if list(xy) in ring:
                    continue
                for a, b in zip(ring, ring[1:]):
                    if LineString([a, b]).distance(Point(xy)) < 1e-8:
                        junctions[tuple(sorted((tuple(a), tuple(b))))].add(xy)

    # Node both sides of every cut, including unsplit neighbors. Otherwise a
    # T-junction becomes a false coastline and breaks route finding.
    for code, cell in geometry.items():
        if code not in patches:
            patches[code] = dict(parent=code, rings=cell["rings"])
    for code, patch in patches.items():
        new = []
        for ring in patch["rings"]:
            out = []
            for a, b in zip(ring, ring[1:]):
                edge = LineString([a, b])
                if edge.length < 1e-9:
                    continue
                out.append(a)
                for (u, v), cuts in junctions.items():
                    original = LineString([u, v])
                    if original.distance(Point(a)) > 1e-8 or original.distance(Point(b)) > 1e-8:
                        continue
                    on_edge = [p for p in cuts if edge.distance(Point(p)) < 1e-8 and
                               min(Point(p).distance(Point(q)) for q in (a, b)) > 1e-8]
                    out.extend(sorted(on_edge, key=lambda p: edge.project(Point(p))))
            out.append(out[0])
            new.append([[round(v, 6) for v in xy] for xy in out])
        patch["rings"] = new

    for parent, centers in groups.items():
        parts = {}
        for code in [parent, *centers[1:]]:
            part = Polygon(patches[code]["rings"][0])
            if not part.is_valid or not part.contains(Point(patches[code]["point"])):
                raise ValueError(f"Invalid geometry: {code}")
            parts[code] = part
        total = unary_union(list(parts.values()))
        if sum(p.area for p in parts.values()) - total.area > 1e-5 or total.symmetric_difference(
                Polygon(geometry[parent]["rings"][0])).area > .001:
            raise ValueError(f"Gap or overlap in {parent}")
    for code, (neighbor, _) in transfers.items():
        border = Polygon(patches[code]["rings"][0]).boundary
        if not any(border.intersection(Polygon(p["rings"][0]).boundary).length > 1
                   for p in patches.values() if p["parent"] == neighbor):
            raise ValueError(f"Cross-border district {code} disconnected from {neighbor}")
    return {code: patch for code, patch in sorted(patches.items())
            if code in originals or patch["rings"] != geometry[code]["rings"]}


def align_frontiers(patches, geometry):
    """Splice only selected, documented portions of the 350 BCE comparison.

    Keep the .6 mesh for old saves. Identify vertices by their adjacent cells,
    not rounded coordinates. Preserve the previous shared-edge graph, with the
    same junctions on both sides, including all four Suiyang junctions.
    """
    sketches = json.loads(subprocess.check_output([
        "node", "-p", "JSON.stringify(require('./base.js').frontierSketches)"
    ], cwd=ROOT, text=True))
    rings = {code: [list(map(tuple, ring)) for ring in cell['rings']]
             for code, cell in {**geometry, **patches}.items()}

    def index(mesh):
        cells_at, sides = defaultdict(set), defaultdict(set)
        for code, loops in mesh.items():
            for ring in loops:
                for a, b in zip(ring, ring[1:]):
                    cells_at[a].add(code)
                    sides[tuple(sorted((a, b)))].add(code)
        return cells_at, sides

    vertices, sides = index(rings)
    moved, inserts, traces = {}, {}, {}

    def trace(key, start, stop):
        feature = sketches[key]
        route = list(map(tuple, feature["line"][start:stop]))
        if feature["openingYearBce"] != 361 or not Polygon(feature["corridor"]).covers(LineString(route)):
            raise ValueError(f"Unsupported frontier: {key}")
        traces[key] = route
        return route

    def junction(*members):
        point, = [p for p, group in vertices.items() if group == set(members)]
        return point

    def connect(a, b, route):
        if len(sides[tuple(sorted((a, b)))]) != 2:
            raise ValueError("Only internal edges may be revised")
        inserts[(a, b)] = route
        inserts[(b, a)] = route[::-1]

    # Wuyang remains to the northeast of the line, Lingshou to the southwest.
    north = junction('r017', 'r037', 'zhao-dai')
    south = junction('r017', 'r037', 'zhongshan-fangzi')
    connect(north, south, trace('yan-zhongshan-north', 2, 5))

    # Follow the south bank comparison in the reach between the lower Huai
    # and the Wu/Kuaiji catchments. The final sample lies outside this pair.
    north = junction('r028', 'r043', 'r021')
    south = junction('r028', 'r043', 'r031')
    connect(north, south, trace('chu-yue-south', 0, 7))

    # Between Chen and Shangqiu the original southward wedge separated Chu
    # from the Ku reference point. Connect south of Shangqiu, Xiao and Pengcheng.
    course = trace('song-chu-suiyang', 0, 10)
    west = junction('r009', 'r027', 'r034')
    a = junction('r027', 'chu-xi', 'r034')
    b = junction('chu-xi', 'r028', 'r034')
    c = junction('r028', 'r034', 'song-xiao')
    d = junction('r028', 'song-xiao', 'song-pengcheng')
    east = junction('r028', 'song-pengcheng', 'r021')
    moved.update({a: course[2], b: course[4], c: course[5], d: course[8]})
    connect(west, a, course[:2])
    connect(a, b, [course[3]])
    connect(c, d, course[6:8])
    connect(d, east, [course[9]])
    # Retain the old turn between the two closely spaced town anchors.
    corner = junction('r034', 'song-xiao', 'song-pengcheng')
    connect(corner, d, [d])

    output, changed = {}, {}
    for code, loops in rings.items():
        updated = []
        for loop in loops:
            ring = [moved.get(loop[0], loop[0])]
            for a, b in zip(loop, loop[1:]):
                ring.extend(inserts.get((a, b), []))
                ring.append(moved.get(b, b))
            updated.append(ring)
        output[code] = updated
        if updated == loops:
            continue
        ring, = updated
        area = Polygon(ring)
        if not area.is_valid or not area.exterior.is_ccw:
            raise ValueError(f"Invalid adjusted district {code}")
        center = polylabel(area, tolerance=.25)
        changed[code] = dict(rings=updated, point=[round(center.x, 2), round(center.y, 2)])

    _, final_sides = index(output)
    def adjacency(edges):
        return {tuple(sorted(pair)) for pair in edges.values() if len(pair) == 2}
    if adjacency(sides) != adjacency(final_sides):
        raise ValueError('Changed adjacency')
    before = unary_union([Polygon(rings[key][0]) for key in changed])
    after = unary_union([Polygon(output[key][0]) for key in changed])
    if before.symmetric_difference(after).area > 1e-6 or abs(
            sum(Polygon(output[key][0]).area for key in changed) - after.area) > 1e-6:
        raise ValueError("New frontiers leave gaps or overlap")
    for key, route in traces.items():
        for a, b in zip(route, route[1:]):
            if len(final_sides[tuple(sorted((a, b)))]) != 2:
                raise ValueError(f"Unpaired trace {key}")
    return dict(geometry=changed, traces=traces)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    inputs = sources()
    patches = generate(terrain(args.source), *inputs)
    rows = ',\n'.join(f'  "{code}": ' + json.dumps(row, separators=(',', ':')) for code, row in patches.items())
    aligned = align_frontiers(patches, inputs[0])
    amended = ',\n'.join(f'  "{code}": ' + json.dumps(row, separators=(',', ':'))
                          for code, row in sorted(aligned['geometry'].items()))
    traces = json.dumps(aligned['traces'], separators=(',', ':'))
    result = ("// Generated by tools/build_warring_districts.py. Gameplay estimates only.\n"
              "// Includes frontier fragments adapted from Jiu Qiaozai, CC BY-SA 3.0.\n"
              "// See docs/warring-361-coverage.md for sources, licensing and modifications.\n"
              "'use strict';\nconst Warring361Districts = {patches: {\n" + rows + "\n},\n"
              "alignments: {\n" + amended + "\n},\ntraces: " + traces + "};\n"
              "if (typeof module !== 'undefined') module.exports = Warring361Districts;\n")
    output = ROOT / 'districts.js'
    if args.check:
        if output.read_text() != result:
            raise ValueError("The playable district polygons require regeneration")
    else:
        output.write_text(result)


if __name__ == "__main__":
    main()

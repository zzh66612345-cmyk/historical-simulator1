"""Recover a generalized period coast from the authorized 350 BCE comparison.

Uses Pillow, NumPy, SciPy and Shapely 2.1. The estimate is not evidence of
ownership, shoreline date, navigability or river courses in 361 BCE.
"""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polylabel, unary_union

from build_warring_frontiers import SOURCE_SHA256, calibration, design, projected_ring
from import_warring_361 import ROOT


def coast(source):
    if hashlib.sha256(source.read_bytes()).hexdigest() != SOURCE_SHA256:
        raise ValueError('The source differs from the licensed 350 BCE map')
    pixels = np.array(Image.open(source).convert('RGB'), dtype=float)
    # Flood-fill from the open sea. Inland water is deliberately excluded.
    labels, _ = ndimage.label(np.linalg.norm(pixels - [214, 236, 248], axis=2) < 28)
    if not labels[330, 675]:
        raise ValueError("Offshore reference did not fall in water")
    sea = ndimage.binary_closing(labels == labels[330, 675], iterations=3)
    runs = []
    for y in range(50, 525):
        changes = np.flatnonzero(sea[y, 1:] != sea[y, :-1]) + .5
        for a, b in zip(changes[::2], changes[1::2], strict=True):
            runs.append(box(a, y - .5, b, y + .5))
    merged = unary_union(runs)
    hull = merged if isinstance(merged, Polygon) else max(merged.geoms, key=lambda shape: shape.area)
    path = np.array(hull.simplify(1.2).exterior.coords[:-1])
    # Follow the mainland side only. Adjacent cells use identical shore endpoints.
    marks = [(550, 113), (496, 166), (544, 206), (560, 256), (587, 302),
             (636, 362), (622, 406), (634, 480)]
    indices = [int(np.argmin(np.sum((path - mark)**2, axis=1))) for mark in marks]
    order = [(i - indices[0]) % len(path) for i in indices]
    if order != sorted(set(order)) or order[-1] >= len(path) * .8:
        raise ValueError("Mainland contour has unexpected orientation")
    path = np.roll(path, -indices[0], axis=0)[:order[-1]+1]
    points = projected_ring(design(*path.T) @ calibration()[0])
    if not LineString(points).is_simple:
        raise ValueError("Invalid projected coast")
    return [points[i:j+1] for i, j in zip(order, order[1:])]


def reshape(segments):
    original = json.loads(subprocess.check_output([
        "node", "-p", """JSON.stringify({...require('./base.js').geometry,
          ...require('./districts.js').patches, ...require('./districts.js').alignments})"""
    ], cwd=ROOT, text=True))
    changes = {}

    def replace(code, start, end, replacement):
        # Replace the seaward part of the ring. The prototype's isolated
        # second triangle in r019 is excluded, removing its false land bridge.
        loop = list(map(tuple, original[code]['rings'][0][:-1]))
        i = loop.index(start)
        loop = loop[i:] + loop[:i]
        ring = [start, *replacement, *loop[loop.index(end):], start]
        area = Polygon(ring)
        if not area.is_valid or not area.exterior.is_ccw:
            raise ValueError(f'Invalid coastline for {code}')
        center = polylabel(area, tolerance=.25)
        changes[code] = dict(rings=[ring], point=[round(center.x, 2), round(center.y, 2)])

    yan, linzi, jimo, south, huai, wu, yue = segments
    replace('r016', (971, 133), (845.81, 245.92), yan)
    replace('r018', (845.81, 245.92), (938.36, 325.11), linzi)
    # This headland has one inland corner between the two arms of its coast.
    changes['r019'] = dict(rings=[[(938.36, 325.11), *jimo, (938.36, 325.11)]])
    promontory = Polygon(changes['r019']['rings'][0])
    if not promontory.is_valid or not promontory.exterior.is_ccw:
        raise ValueError('Invalid peninsula')
    center = polylabel(promontory, tolerance=.25)
    changes['r019']['point'] = [round(center.x, 2), round(center.y, 2)]
    replace('r021', (938.36, 325.11), (884.49, 476.2), [*south, (949.16, 476.2)])
    replace('r043', (884.49, 476.2), (1031.01, 578.51), [(949.16, 476.2), *huai])
    replace('yue-wu', (1031.01, 578.51), (969.882749, 643.787251), wu)
    replace('r042', (969.882749, 643.787251), (971, 783), yue)
    polys = {key: Polygon(entry['rings'][0]) for key, entry in {**original, **changes}.items()}
    for code, entry in changes.items():
        part = polys[code]
        if not part.is_valid or not part.contains(Point(entry['point'])):
            raise ValueError(f'Anchor falls outside {code}')
        for name, other in polys.items():
            if name != code and other.intersection(part).area > 1e-6:
                raise ValueError(f'Overlap between {code} and {name}')
    return changes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    segments = coast(args.source)
    changes = reshape(segments)
    rows = ',\n'.join(f'  "{key}": ' + json.dumps(row, separators=(',', ':')) for key, row in changes.items())
    text = ("// Generated by tools/build_warring_shore.py. SPDX-License-Identifier: CC-BY-SA-3.0\n"
            "// Adapted from Jiu Qiaozai's 350 BCE map. See docs/warring-361-coverage.md.\n"
            "'use strict';\nconst Warring361Shore = {\n" + rows + "\n};\n"
            "if (typeof module !== 'undefined') module.exports = Warring361Shore;\n")
    output = ROOT / 'shore.js'
    if args.check:
        if output.read_text() != text:
            raise ValueError('Regenerate shore.js')
    else:
        output.write_text(text)


if __name__ == '__main__':
    main()

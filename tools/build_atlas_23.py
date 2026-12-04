"""Generate an offline WGS84 physical atlas from Natural Earth 1:50m ZIPs.

Use pyshp 3.1.11 and shapely 2.2.0. See docs/atlas-23-coverage.md for source URLs.
The geographic units are disconnected land components, not historical claims.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile

import shapefile
from shapely import box, make_valid
from shapely.geometry import shape
from shapely.ops import unary_union

BOUNDS = box(25, -12, 180, 80)


def read_features(path):
    with ZipFile(path) as archive:
        by_ext = {Path(name).suffix: name for name in archive.namelist() if '/' not in name}
        reader = shapefile.Reader(**{
            ext[1:]: io.BytesIO(archive.read(by_ext[ext])) for ext in ('.shp', '.shx', '.dbf')
        }, encoding='utf-8')
        for record in reader.iterShapeRecords():
            if record.shape.shapeType:
                yield shape(record.shape.__geo_interface__), record.record.as_dict()


def parts(geometry, kind):
    if geometry.is_empty:
        return
    if geometry.geom_type == kind:
        yield geometry
    elif hasattr(geometry, 'geoms'):
        for piece in geometry.geoms:
            yield from parts(piece, kind)


def coords(line):
    return [[round(x, 5), round(y, 5)] for x, y in line.coords]


def polygon(geom):
    return [coords(geom.exterior), *(coords(ring) for ring in geom.interiors)]


def land_features(path):
    polygons = []
    for geom, _ in read_features(path):
        if geom.intersects(BOUNDS):
            polygons.extend(parts(make_valid(geom).intersection(BOUNDS), 'Polygon'))
    return sorted(parts(unary_union(polygons), 'Polygon'), key=lambda geom: (-geom.area, geom.bounds))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ('land', 'rivers', 'lakes', 'output'):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    land = [
        [f'land-{i + 1}', polygon(geom), polygon(geom.simplify(0.065, preserve_topology=True))]
        for i, geom in enumerate(land_features(args.land))
    ]
    lakes = []
    rivers = []
    for geom, props in read_features(args.lakes):
        if not geom.intersects(BOUNDS):
            continue
        for piece in parts(make_valid(geom).intersection(BOUNDS), 'Polygon'):
            lakes.append([props.get('name_zh') or props.get('name') or '', props['scalerank'], polygon(piece)])
    for geom, props in read_features(args.rivers):
        if not geom.intersects(BOUNDS):
            continue
        for piece in parts(geom.intersection(BOUNDS), 'LineString'):
            rivers.append([props.get('name_zh') or props.get('name') or '', props['scalerank'], coords(piece)])
    atlas = {'schema': 1, 'crs': 'EPSG:4326', 'bounds': [25, -12, 180, 80],
             'sources': {key: hashlib.sha256(getattr(args, key).read_bytes()).hexdigest()
                         for key in ('land', 'rivers', 'lakes')},
             'land': land, 'lakes': lakes, 'rivers': rivers}
    payload = json.dumps(atlas, ensure_ascii=False, separators=(',', ':'))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text("'use strict';\n\nconst AsiaGeography23 = " + payload +
                           ";\n\nif (typeof module !== 'undefined') module.exports = AsiaGeography23;\n", encoding='utf-8')
    print(f'{len(land)} land components, {len(lakes)} lake polygons, {len(rivers)} river lines')


if __name__ == '__main__':
    main()

"""Match approximate TGAZ county locations to independently recorded 639 counties."""

import argparse
from collections import Counter, defaultdict
from hashlib import file_digest
import json
from math import cos, hypot, radians
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile

YEAR = 639
ROOT = Path(__file__).resolve().parents[1]
MEMBER = 'tgaz_bak_2018.sql'
FIELD = rb"NULL|-?\d+|'(?:[^'\\]|\\.)*'"
ROW = re.compile(rb"\((?:" + FIELD + rb")(?:,(?:" + FIELD + rb"))*\)")
VALUE = re.compile(FIELD)
TABLE = re.compile(rb"INSERT INTO `(mv_pn_srch|part_of|placename)` VALUES ")
UNESCAPE = re.compile(rb"\\(.)")
TABLE_WIDTHS = {b'mv_pn_srch': 16, b'part_of': 5, b'placename': 20}
COORDINATE_SOURCES = {'FROM_AC', 'FROM_FD'}
# The two Tang histories establish that Wendeng belonged to Lai in 639.
# TGAZ's dated point has no parent link for that year.
COUNTIES_WITH_INDEPENDENT_PARENT = {'wendeng-lai-henan': ('lai-henan', 'hvd_85428')}


def unescape(match):
    return {b'n': b'\n', b'r': b'\r', b't': b'\t', b'0': b'\0'}.get(match[1], match[1])


def values(row):
    for field in VALUE.findall(row):
        if field == b'NULL':
            yield None
        elif field.startswith(b"'"):
            yield UNESCAPE.sub(unescape, field[1:-1]).decode()
        else:
            yield int(field)


def dump_rows(archive):
    # Read literals from three named tables. The dump is never evaluated as SQL.
    with ZipFile(archive).open(MEMBER) as source:
        for line in source:
            header = TABLE.match(line)
            if not header:
                continue
            table = header[1]
            end = header.end()
            for match in ROW.finditer(line, end):
                if line[end:match.start()] not in (b'', b','):
                    raise ValueError(f'Unexpected SQL in {table!r}')
                fields = list(values(match[0]))
                if len(fields) != TABLE_WIDTHS[table]:
                    raise ValueError(f'Unexpected column count in {table!r}')
                yield table, fields
                end = match.end()
            if line[end:].strip() != b';':
                raise ValueError(f'Incomplete row in {table!r}')


def coordinates(x, y):
    try:
        lon, lat = float(x), float(y)
    except (TypeError, ValueError):
        return None
    return (lon, lat) if 25 <= lon <= 180 and -12 <= lat <= 80 else None


def load_index(archive):
    places, placements = {}, {}
    parents = defaultdict(set)
    for table, fields in dump_rows(archive):
        if table == b'part_of':
            _, child, parent, first, last = fields
            if first is not None and last is not None and first <= YEAR <= last:
                parents[child].add(parent)
        elif table == b'mv_pn_srch':
            ident, key, origin, name, _, first, last, kind, lon, lat, level, *_ = fields
            if origin == 'CHGIS' and first is not None and last is not None and first <= YEAR <= last:
                places[ident] = (key, name, level, kind, coordinates(lon, lat))
        else:
            ident, _, _, origin, _, _, alternate, _, first, _, last, _, _, mode, _, _, source, *_ = fields
            if origin == 'CHGIS' and first is not None and last is not None and first <= YEAR <= last:
                if alternate is None and mode == 'point' and source in COORDINATE_SOURCES:
                    placements[ident] = source

    prefectures = defaultdict(list)
    counties = defaultdict(list)
    tang_ids = {pid for pid, (_, name, level, _, _) in places.items() if name == '唐' and level == '政权'}
    if not tang_ids:
        raise ValueError('Expected active Tang dynasty record in TGAZ')
    for ident, (_, name, level, kind, _) in places.items():
        if level == '州' and parents[ident] & tang_ids:
            prefectures[name].append(ident)
        if level == '县' and kind == 'POINT':
            for parent in parents[ident]:
                counties[parent].append(ident)
    return places, placements, prefectures, counties


def roughly_same_place(site, candidate):
    if not site:
        return True
    if candidate is None:
        return False
    lon, lat = candidate
    distance = 111.2 * hypot((lon - site['lon']) * cos(radians(site['lat'])), lat - site['lat'])
    return distance <= 100


def match_catalog(world, places, placements, prefectures, counties):
    siblings = defaultdict(list)
    districts = world['districts']
    seats = world['seats']
    for key, row in districts.items():
        if row['level'] == '县' and not row.get('localCommunity'):
            siblings[row['parent']].append((key, row))

    located = {}
    for parent, records in siblings.items():
        host = districts.get(parent)
        if not host or host['level'] != '州' or host.get('localCommunity'):
            continue
        historic_counties = {row['name'] for _, row in records}
        host_candidates = []
        for candidate in prefectures[host['name']]:
            county_names = {places[ident][1] for ident in counties[candidate]}
            if len(historic_counties & county_names) >= 2 and roughly_same_place(seats.get(parent), places[candidate][4]):
                host_candidates.append(candidate)
        if len(host_candidates) != 1:
            continue

        by_name = defaultdict(list)
        host_id = host_candidates[0]
        host_point = places[host_id][4]
        for ident in counties[host_id]:
            origin, name, _, _, point = places[ident]
            if point and point != host_point and ident in placements:
                by_name[name].append((origin, *point))
        for key, row in records:
            matches = by_name[row['name']]
            if key not in seats and not row.get('seatAt') and len(matches) == 1:
                located[key] = matches[0]
    for key, (parent, reference) in COUNTIES_WITH_INDEPENDENT_PARENT.items():
        row = districts[key]
        matches = [point for ident, (ref, name, level, kind, point) in places.items()
                   if ref == reference and name == row['name'] and level == '县' and kind == 'POINT'
                   and point and ident in placements]
        if len(matches) != 1 or row['parent'] != parent or row.get('localCommunity') or key in seats:
            raise ValueError(f'The cited county reference no longer matches {key}')
        located[key] = (reference, *matches[0])

    locations = Counter((lon, lat) for _, lon, lat in located.values())
    return sorted([key, ref, lon, lat] for key, (ref, lon, lat) in located.items() if locations[lon, lat] == 1)


def run_node(script, data=None):
    result = subprocess.run(['node', '-e', script], cwd=ROOT, input=data, text=True, check=True, capture_output=True)
    return json.loads(result.stdout)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    world = run_node("""
      const world = require('./world-23.js').create('tang-639', false);
      console.log(JSON.stringify(world));
    """)
    matches = match_catalog(world, *load_index(args.archive))
    land_matches = run_node("""
      const fs = require('node:fs');
      const World = require('./world-23.js');
      const points = JSON.parse(fs.readFileSync(0, 'utf8'));
      console.log(JSON.stringify(points.filter(([, , lon, lat]) => World.landAt(lon, lat))));
    """, json.dumps(matches))
    with args.archive.open('rb') as stream:
        checksum = file_digest(stream, 'sha256').hexdigest()
    metadata = f'// TGAZ 2018 backup (CC0), doi:10.7910/DVN/H3OB28. Archive SHA-256: {checksum}\n'
    rows = ',\n'.join('  ' + json.dumps(row, ensure_ascii=False) for row in land_matches)
    args.output.write_text(f"'use strict';\n\n{metadata}const TangGazetteer639 = [\n{rows}\n];\n\n"
                           "if (typeof module !== 'undefined') module.exports = TangGazetteer639;\n", encoding='utf-8')
    print(f'Matched {len(matches)} registered counties; {len(land_matches)} points passed the offline land check.')


if __name__ == '__main__':
    main()

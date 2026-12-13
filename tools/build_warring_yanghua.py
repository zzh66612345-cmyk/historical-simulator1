"""Georeference Yanghua, Huayin and the two Luo routes from Hu Ke (2026).

Figures 1 and 5(b) are CC BY 3.0. Their paths and lake silhouettes are
digitized independently in geographic degrees.
"""

import argparse
from collections import deque
from hashlib import sha256
import json
from math import cos, radians
from pathlib import Path

from PIL import Image
from shapely.geometry import Polygon, box
from shapely.ops import unary_union

from import_warring_361 import ROOT


FIGURE_SHA256 = "5dd7219831bdd76435a8a40370bd275418f7655dec52a22af530fdc87117e2cc"
MODERN_FIGURE_SHA256 = "0a77841801f73de62ae2c1f78951deb87cc1649149f8b62aa56cdb2357e030f9"
# Pixel positions of the labeled 109°E, 110°30′E, 35°N and 34°30′N ticks in panel (b).
WEST_TICK, EAST_TICK, NORTH_TICK, SOUTH_TICK = 411.5, 621.0, 44.5, 129.5
BASINS = (
    ("west", "阳华古湖西部", (495, 113), (474, 91, 514, 141), 406),
    ("east", "阳华古湖东部", (557, 110), (516, 89, 579, 138), 628),
)
# The black square-and-line symbol south of the Wei River in Figure 5(b).
# These are digitizing pixels, not a direct survey of the earthwork.
WALL_TRACE = ((566.833, 129.354), (566.658, 127.262), (567.530, 124.647),
              (566.484, 122.555), (566.310, 120.811), (564.741, 119.242))
# Centers of the visible dashes from Shangyuan to the western palaeolake,
# read in the 4016 × 2392 PDF figure, with a crop offset of (2450, 150).
OLD_LUO_TRACE = ((591, 168), (590, 182), (602, 208), (581, 218), (569, 232),
                 (553, 237), (535, 247), (522, 263), (496, 286), (478, 305),
                 (464, 332), (459, 354), (466, 395), (465, 413))
# The solid Luo course and its Wei confluence in the 4016 × 2830 PDF figure,
# with a crop offset of (2320, 420). Its small meanders are generalized.
MODERN_LUO_TRACE = (
    (306, 110), (287, 139), (295, 169), (302, 204), (301, 250), (309, 299),
    (301, 330), (304, 363), (310, 389), (333, 415), (335, 444), (311, 452),
    (282, 474), (248, 500), (205, 517), (174, 540), (140, 562), (113, 587),
    (110, 612), (140, 638), (158, 655), (186, 659), (213, 655), (221, 686),
    (249, 706), (278, 706), (280, 738), (313, 742), (303, 764), (318, 779),
    (358, 789), (395, 779), (431, 798), (471, 797), (485, 788), (522, 784),
    (551, 759), (570, 793), (606, 803), (630, 792), (671, 796), (704, 799),
    (729, 794), (760, 786), (790, 800), (816, 783), (824, 808), (854, 827),
    (865, 850), (854, 868), (862, 898), (875, 937), (888, 950), (905, 975),
    (918, 1001), (923, 1039),
)


def geographic(x, y):
    longitude = 109 + (x - WEST_TICK) * 1.5 / (EAST_TICK - WEST_TICK)
    latitude = 35 - (y - NORTH_TICK) * .5 / (SOUTH_TICK - NORTH_TICK)
    return [round(longitude, 5), round(latitude, 5)]


def modern_geographic(px, py):
    x = (px + 2320) * 700 / 4016
    y = (py + 420) * 493 / 2830
    # Figure 1's graticule is tilted. Interpolate between the labeled ticks
    # on opposing margins rather than assuming a north-up image.
    vertical = (y - 18) / (478 - 18)
    horizontal = (x - 26) / (682 - 26)
    lon_top = 109 + (x - 198.5) / (502.15 - 198.5)
    lon_bottom = 109 + (x - 217.25) / (525.5 - 217.25)
    lat_left = 34 + 50 / 60 - (y - 202.45) / (326.7 - 202.45) / 3
    lat_right = 34 + 50 / 60 - (y - 177.3) / (301.2 - 177.3) / 3
    return [round(lon_top + (lon_bottom - lon_top) * vertical, 5),
            round(lat_left + (lat_right - lat_left) * horizontal, 5)]


def lake_mask(image, seed, bounds):
    west, north, east, south = bounds
    pending = deque([seed])
    visited, filled = set(), set()
    while pending:
        x, y = pending.popleft()
        if (x, y) in visited or not (west <= x < east and north <= y < south):
            continue
        visited.add((x, y))
        red, green, blue = image.getpixel((x, y))
        if not (140 <= red <= 220 and green - red >= 23 and blue - green >= 12):
            continue
        filled.add((x, y))
        pending.extend(((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)))
    if not filled:
        raise ValueError("Lake color does not match the published figure")
    # Fill internal annotation holes, keeping the outer footprint of the color mask.
    shape = unary_union([box(x - .5, y - .5, x + .5, y + .5) for x, y in filled])
    if shape.geom_type != "Polygon":
        raise ValueError("Lake footprint is disconnected")
    return Polygon(shape.exterior).simplify(1.1, preserve_topology=True)


def digitize(input_path):
    if sha256(input_path.read_bytes()).hexdigest() != FIGURE_SHA256:
        raise ValueError("The digitization control points are calibrated to a specific figure")
    output = []
    with Image.open(input_path) as picture:
        image = picture.convert("RGB")
        for identifier, name, seed, bounds, published_area in BASINS:
            shape = lake_mask(image, seed, bounds)
            ring = [geographic(x, y) for x, y in shape.exterior.coords]
            polygon = Polygon(ring)
            area = polygon.area * (111.2 ** 2) * cos(radians(polygon.centroid.y))
            if not polygon.is_valid or abs(area / published_area - 1) > .18:
                raise ValueError(f"Digitized area diverges from Figure 5(b): {name} {area:.0f} km²")
            output.append({"id": identifier, "name": name, "publishedAreaKm2": published_area,
                           "digitizedAreaKm2": round(area), "ring": ring})
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("palaeogeography_figure", type=Path)
    parser.add_argument("modern_figure", type=Path)
    args = parser.parse_args()
    basins = digitize(args.palaeogeography_figure)
    if sha256(args.modern_figure.read_bytes()).hexdigest() != MODERN_FIGURE_SHA256:
        raise ValueError("The modern river is calibrated to the published Figure 1")
    rows = ",\n".join("    " + json.dumps(basin, ensure_ascii=False, separators=(",", ":")) for basin in basins)
    wall = json.dumps([geographic(*point) for point in WALL_TRACE], separators=(",", ":"))
    old_luo = json.dumps([geographic((x + 2450) * 700 / 4016, (y + 150) * 417 / 2392)
                          for x, y in OLD_LUO_TRACE], separators=(",", ":"))
    modern_luo = json.dumps([modern_geographic(*point) for point in MODERN_LUO_TRACE], separators=(",", ":"))
    (ROOT / "yanghua.js").write_text(
        "// Approximate digitization of Hu Ke (2026), Figures 1 and 5(b), under CC BY 3.0.\n"
        "// See docs/warring-361-coverage.md for attribution and dating.\n"
        "'use strict';\n"
        f"const Warring361Yanghua = {{\n  basins: [\n{rows}\n  ],\n  huayinWall: {wall},\n"
        f"  oldLuo: {old_luo},\n  modernLuo: {modern_luo}\n}};\n"
        "if (typeof module !== 'undefined') module.exports = Warring361Yanghua;\n"
    )


if __name__ == "__main__":
    main()

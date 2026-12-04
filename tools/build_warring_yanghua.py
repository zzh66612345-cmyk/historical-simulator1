"""Georeference the two palaeolake areas in Hu Ke (2026), Figure 5(b).

Source artwork is CC BY 3.0. The lake silhouettes are digitized and the center
of the depicted Huayin wall remnant is traced in geographic degrees.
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


def geographic(x, y):
    longitude = 109 + (x - WEST_TICK) * 1.5 / (EAST_TICK - WEST_TICK)
    latitude = 35 - (y - NORTH_TICK) * .5 / (SOUTH_TICK - NORTH_TICK)
    return [round(longitude, 5), round(latitude, 5)]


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
    parser.add_argument("figure", type=Path)
    args = parser.parse_args()
    basins = digitize(args.figure)
    rows = ",\n".join("    " + json.dumps(basin, ensure_ascii=False, separators=(",", ":")) for basin in basins)
    wall = json.dumps([geographic(*point) for point in WALL_TRACE], separators=(",", ":"))
    (ROOT / "yanghua.js").write_text(
        "// Approximate digitization of Hu Ke (2026), Figure 5(b), under CC BY 3.0.\n"
        "// See docs/warring-361-coverage.md for attribution and dating.\n"
        "'use strict';\n"
        f"const Warring361Yanghua = {{\n  basins: [\n{rows}\n  ],\n  huayinWall: {wall}\n}};\n"
        "if (typeof module !== 'undefined') module.exports = Warring361Yanghua;\n"
    )


if __name__ == "__main__":
    main()

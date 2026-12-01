#!/usr/bin/env python3
"""Build the offline Asia relief atlas from checked Natural Earth inputs.

Run with system Python providing GDAL, NumPy, SciPy and Pillow.
The requested extent uses the same transform as TangHistory.project().
"""
import argparse
import json
from pathlib import Path

from osgeo import gdal, ogr
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

WIDTH, HEIGHT, TILE = 7680, 4320, 512
EXTENT = (25, -12, 180, 80)
WORLD = (950, 530)
WEST, SOUTH, EAST, NORTH = EXTENT
TRANSFORM = (WEST, (EAST - WEST) / WIDTH, 0, NORTH, 0, (SOUTH - NORTH) / HEIGHT)
gdal.UseExceptions()
ogr.UseExceptions()


def shape_path(directory, stem):
    return str(next(directory.rglob(stem + ".shp")))


def mask(shapefile, line=False):
    vector = gdal.OpenEx(shapefile, gdal.OF_VECTOR)
    layer = vector.GetLayer()
    layer.SetSpatialFilterRect(*EXTENT)
    raster = gdal.GetDriverByName("MEM").Create("", WIDTH, HEIGHT, 1, gdal.GDT_Byte)
    raster.SetGeoTransform(TRANSFORM)
    raster.SetProjection(layer.GetSpatialRef().ExportToWkt())
    gdal.RasterizeLayer(raster, [1], layer, burn_values=[1], options=["ALL_TOUCHED=TRUE"] if line else [])
    return raster.ReadAsArray().astype(bool)


def world_point(lon, lat):
    return ((lon - WEST) * WORLD[0] / (EAST - WEST), (NORTH - lat) * WORLD[1] / (NORTH - SOUTH))


def polygon_paths(shape):
    if shape.IsEmpty():
        return
    if shape.GetGeometryName() != "POLYGON":
        for i in range(shape.GetGeometryCount()):
            yield from polygon_paths(shape.GetGeometryRef(i))
        return
    if shape.GetArea() < .0075:
        return
    for i in range(shape.GetGeometryCount()):
        ring = shape.GetGeometryRef(i)
        points = [world_point(x, y) for x, y, *_ in ring.GetPoints()[:-1]]
        yield "M" + "L".join(f"{x:.2f},{y:.2f}" for x, y in points) + "Z"


def coastline(shapefile):
    source = ogr.Open(shapefile)
    layer = source.GetLayer()
    layer.SetSpatialFilterRect(*EXTENT)
    ring = ogr.Geometry(ogr.wkbLinearRing)
    for x, y in [(WEST, SOUTH), (EAST, SOUTH), (EAST, NORTH), (WEST, NORTH), (WEST, SOUTH)]:
        ring.AddPoint_2D(x, y)
    asia = ogr.Geometry(ogr.wkbPolygon)
    asia.AddGeometry(ring)
    paths = []
    for row in layer:
        shape = row.GetGeometryRef()
        if not shape.IsValid():
            shape = shape.MakeValid()
        paths.extend(polygon_paths(shape.Intersection(asia).SimplifyPreserveTopology(.052)))
    return "".join(paths)


def ocean_palette(physical):
    # Natural Earth's bathymetry bands trace real depth contours. A soft blend
    # avoids a stepped choropleth appearance while retaining the shelf geometry.
    bands = list(physical.rglob("ne_10m_bathymetry_*.shp"))
    if not bands:
        raise ValueError("Missing Natural Earth bathymetry shapefiles")
    values = np.zeros((HEIGHT, WIDTH), dtype=np.uint8)
    for shapefile in sorted(bands, key=lambda path: int(path.stem.split("_")[-1])):
        depth = int(shapefile.stem.split("_")[-1])
        if depth > 6500:
            continue
        values[mask(str(shapefile))] = min(255, round(depth / 6500 * 246))
    depth = gaussian_filter(values.astype(np.float32), sigma=11) / 255
    rng = np.random.default_rng(626)
    fine = rng.standard_normal((HEIGHT, WIDTH), dtype=np.float32)
    light = gaussian_filter(fine, sigma=3.8) * 20 + fine * .91
    return [np.clip(start - depth * span + light, 0, 255)
            for start, span in [(32, 21), (91, 57), (113, 54)]]


def build(relief, physical, destination):
    destination.mkdir(parents=True, exist_ok=True)
    source = gdal.Translate("", str(relief), format="MEM", projWin=(WEST, NORTH, EAST, SOUTH),
                            width=WIDTH, height=HEIGHT, resampleAlg="lanczos")
    pixels = source.ReadAsArray()[:3]
    land_file = shape_path(physical, "ne_10m_land")
    water = mask(shape_path(physical, "ne_10m_lakes"))
    land = mask(land_file) & ~water
    rivers = mask(shape_path(physical, "ne_10m_rivers_lake_centerlines"), line=True) & land
    luminance = pixels[0].astype(np.float32) * .30 + pixels[1] * .59 + pixels[2] * .11
    # Amplify ridge and valley contrast already present in the source relief at two scales.
    local = gaussian_filter(luminance, sigma=3.0)
    slopes = gaussian_filter(luminance, sigma=13.0)
    detail = (luminance - local) * 1.50 + (local - slopes) * .94
    tone = 148 + (luminance - 180) * .94
    color = np.empty((HEIGHT, WIDTH, 3), dtype=np.uint8)
    palette = ocean_palette(physical)
    for i, (temperature, river) in enumerate(zip((13, 7, -1), (40, 111, 139))):
        channel = pixels[i].astype(np.float32)
        dry = np.clip((channel - luminance) * 1.15 + tone + temperature + detail, 0, 255)
        # Use real freshwater features. Partially blending retained relief beneath the river ink.
        dry[rivers] = dry[rivers] * .37 + river * .63
        palette[i][water] = (38, 98, 112)[i]
        color[:, :, i] = np.where(land, dry, palette[i]).astype(np.uint8)
    relief_image = Image.fromarray(color)
    relief_image.resize((1920, 1080), Image.Resampling.LANCZOS).save(destination / "asia.webp", quality=88, method=6)
    minimap = relief_image.resize((450, 254), Image.Resampling.LANCZOS)
    minimap.save(destination / "overview.webp", quality=82, method=6)
    for top in range(0, HEIGHT, TILE):
        for left in range(0, WIDTH, TILE):
            region = relief_image.crop((left, top, min(WIDTH, left + TILE), min(HEIGHT, top + TILE)))
            region.save(destination / f"r{top // TILE}-c{left // TILE}.webp", quality=80, method=4)

    write_atlas_metadata(destination, land_file)


def write_atlas_metadata(destination, land_file):
    data = {"pixelWidth": WIDTH, "pixelHeight": HEIGHT, "tileSize": TILE, "coast": coastline(land_file)}
    (destination / "data.js").write_text("'use strict';\nconst AsiaRelief211 = Object.freeze("
                                         + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ");\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("relief", type=Path)
    parser.add_argument("physical", type=Path)
    parser.add_argument("--destination", type=Path, default=Path("assets/atlas-211"))
    args = parser.parse_args()
    build(args.relief, args.physical, args.destination)

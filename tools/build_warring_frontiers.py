"""Georeference selected frontiers from Jiu Qiaozai's CC BY-SA 3.0 map of 350 BCE."""

import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import transform

from import_warring_361 import ROOT, import_prototype, project


SOURCE_SHA256 = "833eeefa5c2b19ea82c612aef05eade7a5302b373efebc333576f162eb548987"
OUTPUT = ROOT / "frontiers.js"

# Pixel centers on the published map, and independent longitude/latitude references.
# Most coordinates are the TGAZ or excavation references in atlas.js and national.js.
# Ji is the Hepingmen–Xuanwumen vicinity; Lingshou is the Sanji ruins vicinity.
CONTROL_POINTS = [
    ("成都", 167, 439, 104.07800, 30.65038),
    ("江州", 233.5, 472, 106.55600, 29.57969),
    ("吴", 605, 386.5, 120.61862, 31.31271),
    ("会稽", 610, 428, 120.57826, 30.00451),
    ("纪南城候选郢址", 384.5, 441, 112.176194, 30.403056),
    ("陈", 447, 328, 114.88245, 33.73398),
    ("郑", 414.5, 310, 113.745278, 34.408889),
    ("大梁", 428, 296.5, 114.34333, 34.78548),
    ("邯郸", 425.5, 235.5, 114.47204, 36.59348),
    ("临淄", 521, 219, 118.37041, 36.86401),
    ("蓟附近", 461, 128.5, 116.3852, 39.899),
    ("即墨", 569, 218, 120.26362, 36.71144),
    ("中山灵寿遗址附近", 416.5, 184, 114.22, 38.36),
]

# Pixel vertices read from the published outlines. A corridor denotes a search
# area for an earlier frontier, and a comparison is restricted to 350 BCE.
FRONTIERS = [
    (
        "zhao-zhongshan-south", "赵与中山 · 房子一带", ("zhao", "zhongshan"), 42,
        "《赵世家》记赵敬侯时与中山战于房子。灵寿故城和房子可以约束两国接触的地理范围。"
        "前350年图南界仅提供走向，现有证据无法确定前361年房子的控制归属或精确边线。",
        ("zhao-history", "zhongshan-capital"),
        [(403, 181), (401, 188), (401, 199), (403, 205), (408, 207), (414, 204),
         (419, 201), (423, 193), (428, 187), (431, 181)],
    ),
    (
        "yan-zhongshan-north", "燕南与中山 · 武阳一带", ("yan", "zhongshan"), 50,
        "《燕召公世家》与中山复国研究支持两国同时存在；燕南武阳、太行山东麓和中山灵寿用于限定大致接触地带。"
        "燕下都的使用年代和两国间夹杂的诸邑仍需分期核对。",
        ("yan-history", "yan-xiadu", "zhongshan-capital"),
        [(411, 155), (417, 152), (423, 151), (429, 157), (432, 160), (438, 151),
         (444, 148), (450, 145), (456, 150), (460, 154)],
    ),
    (
        "qi-lu-taishan", "齐鲁之间 · 泰山山地", ("qi", "lu"), 44,
        "据《齐太公世家》及《鲁周公世家》，齐鲁在泰山一带有长期接触。沿山地取前350年图的一段作为前361年考证范围。"
        "线段附近涉及齐长城的建设年代、两边邑界和可能的势力夹杂，均有待细查。",
        ("qi-early", "lu-history", "qi-history"),
        [(482, 242), (490, 240), (498, 235), (505, 233), (513, 230), (520, 233),
         (526, 237), (532, 239), (540, 239)],
    ),
    (
        "song-chu-suiyang", "宋与楚 · 睢阳以南", ("song", "chu"), 52,
        "两国在开局分别存在。宋旧都地望与楚置陈县的史事提供平原上的两处位置参照。"
        "依前350年图取睢阳以南一段，用于推定宋南楚北接触范围。宋地东部及沛、彭城的归属另行考证。",
        ("song-history", "song-city", "chu-annals", "chu-counties"),
        [(445, 309), (451, 306), (458, 306), (465, 310), (471, 317), (476, 324),
         (485, 332), (494, 334), (504, 335), (510, 330)],
    ),
    (
        "han-chu-yingshui", "韩与楚 · 颍水上游", ("han", "chu"), 48,
        "韩灭郑后在颍水一线有阳翟等据点；陈与申、息构成楚的北部参照。"
        "取前350年图楚北缘的一段作为颍水接触范围。韩楚各邑界及鲁阳等地的三晋控制仍待逐条核对。",
        ("han-history", "chu-annals", "zuo-ai17"),
        [(370, 334), (382, 335), (389, 334), (398, 331), (408, 326), (419, 326),
         (428, 326), (434, 322), (435, 313)],
    ),
    (
        "chu-ba-wushan", "楚与巴 · 鱼复、巫山纵谷", ("chu", "ba"), 48,
        "《华阳国志·巴志》以鱼复作为巴地东部地望。《楚世家》所记捍关与巴蜀楚相争提供上游通道线索。"
        "沿前350年图鱼复附近取峡江一段，捍关准确位置和前361年管辖限度仍待复核。",
        ("ba-chronicle", "chu-annals"),
        [(300, 400), (308, 398), (318, 399), (319, 404), (316, 415), (313, 422),
         (310, 427), (309, 434), (312, 445), (317, 449)],
    ),
    (
        "chu-yue-south", "楚与越 · 长江中下游南岸", ("chu", "yue"), 62,
        "《越王句践世家》记楚越相争与越据故吴。《楚世家》可供上游楚地作年代对照。"
        "前350年图在陵阳、松阳一带的轮廓只用于提示江南接触的大致范围，当年双方直接控制及其间地方势力待考。",
        ("yue-history", "chu-annals"),
        [(534, 371), (538, 382), (539, 395), (536, 405), (537, 414), (535, 423),
         (533, 434), (530, 447), (531, 454)],
    ),
    (
        "qin-wei-comparison", "秦魏河西 · 前350年对照", ("qin", "wei"), None,
        "《秦本纪》与《魏世家》记秦孝公开局后河西反复争夺，元里、少梁等地发生控制变化。"
        "本线依前350年图数字化，仅供较晚形势对照。前361年的秦魏接界仍应结合同时点记载与滨洛考古材料。",
        ("qin-annals", "wei-history", "wei-wall-survey"),
        [(296, 260), (295, 270), (299, 280), (304, 287), (307, 296), (310, 305),
         (315, 313), (314, 320)],
    ),
]

# Match the portions where the opening-year evidence, traced course and shared
# edge agree on the area and direction. Other portions remain research references.
GAMEPLAY_EDGES = [
    ("zhao-zhongshan-south", "r012", "r037", slice(4, 7)),
    ("qi-lu-taishan", "r020", "r035", slice(0, 3)),
    ("han-chu-yingshui", "r022", "r027", slice(4, 7)),
    ("chu-ba-wushan", "r032", "r039", slice(1, 6)),
]


def design(x, y):
    u, v = (np.asarray(x) - 400) / 200, (np.asarray(y) - 300) / 200
    return np.stack((np.ones_like(u), u, v, u * u, u * v, v * v), axis=-1)


def calibration():
    points = np.array([row[1:] for row in CONTROL_POINTS])
    matrix = design(*points[:, :2].T)
    target = points[:, 2:]
    coefficients = np.linalg.lstsq(matrix, target, rcond=None)[0]
    checks = []
    for i in range(len(points)):
        included = np.arange(len(points)) != i
        check = np.linalg.lstsq(matrix[included], target[included], rcond=None)[0]
        residual = matrix[i] @ check - target[i]
        scale = [111.32 * np.cos(np.deg2rad(target[i, 1])), 111.32]
        checks.append(float(np.linalg.norm(residual * scale)))
    if max(checks) > 18:
        raise ValueError("A control point drifts too far in leave-one-out checks")
    return coefficients, {
        "anchors": len(points),
        "maxLeaveOneOutKm": round(max(checks), 1),
        "rmsLeaveOneOutKm": round(float(np.sqrt(np.mean(np.square(checks)))), 1),
    }


def projected_ring(coords):
    return [[round(float(v), 2) for v in project(pair)] for pair in coords]


def features(coefficients):
    map_bounds = box(5269 / 52, (2239 - 900) / 52, (5269 + 1120) / 52, 2239 / 52)
    for key, title, countries, radius, note, sources, pixels in FRONTIERS:
        geographic = design(*np.asarray(pixels).T) @ coefficients
        line = LineString(geographic)
        if not line.is_simple or not map_bounds.contains(line):
            raise ValueError(f"Invalid projected trace: {key}")
        corridor = None
        if radius is not None:
            x_scale = 111.32 * np.cos(np.deg2rad(geographic[:, 1].mean()))
            y_scale = 111.32
            local = transform(lambda x, y: (np.asarray(x) * x_scale, np.asarray(y) * y_scale), line)
            buffer = local.buffer(radius, quad_segs=5).simplify(1)
            buffer = transform(lambda x, y: (np.asarray(x) / x_scale, np.asarray(y) / y_scale), buffer)
            buffer = buffer.intersection(map_bounds)
            if not isinstance(buffer, Polygon) or not buffer.is_valid or buffer.interiors:
                raise ValueError(f"Invalid corridor: {key}")
            corridor = projected_ring(buffer.exterior.coords)
        yield {
            "id": key, "title": title, "countries": countries, "sourceYearBce": 350,
            "openingYearBce": 361 if radius is not None else None, "radiusKm": radius,
            "line": projected_ring(line.coords), "corridor": corridor,
            "sources": ["frontier-map-350", *sources], "note": note,
        }


def oriented_edges(ring):
    return list(zip(map(tuple, ring[:-1]), map(tuple, ring[1:]), strict=True))


def replace_shared_edge(edges, shared, points):
    ring = [edges[0][0]]
    for edge in edges:
        if edge == shared:
            ring.extend(points)
        ring.append(edge[1])
    return Polygon(ring)


def reconstruction(features_by_id):
    prototype = {cell["id"]: cell for cell in import_prototype()["cells"]}
    for source, a, b, sample in GAMEPLAY_EDGES:
        feature = features_by_id[source]
        left, right = prototype[a], prototype[b]
        if len(left["rings"]) != 1 or len(right["rings"]) != 1:
            raise ValueError(f"Expected neighboring single-ring cells: {a}, {b}")
        left_edges, right_edges = map(oriented_edges, (left["rings"][0], right["rings"][0]))
        common = [edge for edge in left_edges if edge[::-1] in right_edges]
        if len(common) != 1 or {left["country"], right["country"]} != set(feature["countries"]):
            raise ValueError(f"Expected one shared edge between the cited polities: {a}, {b}")
        start, end = common[0]
        baseline = LineString([start, end])
        traced = feature["line"][sample]
        if baseline.project(Point(traced[0])) > baseline.project(Point(traced[-1])):
            traced = traced[::-1]
        positions = [baseline.project(Point(point)) for point in traced]
        if not 0 < positions[0] < positions[-1] < baseline.length or any(
            first >= second for first, second in zip(positions, positions[1:])
        ):
            raise ValueError(f"Traced path does not follow the shared edge: {source}")

        # Short joins on the original edge keep adjacent junctions and repeated
        # use of the same edge continuous on both sides.
        lead = positions[0] - min(7, positions[0] / 2)
        tail = positions[-1] + min(7, (baseline.length - positions[-1]) / 2)
        bridge = [[round(coordinate, 2) for coordinate in baseline.interpolate(distance).coords[0]]
                  for distance in (lead, tail)]
        route = [bridge[0], *traced, bridge[1]]
        if not Polygon(feature["corridor"]).covers(LineString(route)):
            raise ValueError(f"Reconstructed path leaves the supported corridor: {source}")

        before_a, before_b = Polygon(left["rings"][0]), Polygon(right["rings"][0])
        after_a = replace_shared_edge(left_edges, (start, end), route)
        after_b = replace_shared_edge(right_edges, (end, start), route[::-1])
        if not after_a.is_valid or not after_b.is_valid or after_a.intersection(after_b).area > 1e-6:
            raise ValueError(f"Reconstructed cells overlap or self-intersect: {source}")
        footprint = before_a.union(before_b)
        if footprint.symmetric_difference(after_a.union(after_b)).area > 1e-6 or not (
            after_a.contains(Point(left["point"])) and after_b.contains(Point(right["point"]))
        ):
            raise ValueError(f"Reconstruction changed the enclosing outline or a cell anchor: {source}")
        yield {"frontier": source, "cells": [a, b], "edge": [start, end], "route": route}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if hashlib.sha256(args.source.read_bytes()).hexdigest() != SOURCE_SHA256:
        raise ValueError("Input differs from the cited 350 BCE source image")
    fit, metrics = calibration()
    sketches = {feature["id"]: feature for feature in features(fit)}
    encode = lambda row: "  " + json.dumps(row, ensure_ascii=False, separators=(",", ":"))
    rows = ",\n".join(map(encode, sketches.values()))
    game_edges = ",\n".join(map(encode, reconstruction(sketches)))
    text = (
        "// Generated by tools/build_warring_frontiers.py.\n"
        "// SPDX-License-Identifier: CC-BY-SA-3.0\n"
        "// Traced and georeferenced from Jiu Qiaozai's 350 BCE map.\n"
        "// https://commons.wikimedia.org/wiki/File:战国形势图（前350年）（简）.png\n"
        "// Source and modifications are documented in docs/warring-361-coverage.md.\n"
        "'use strict';\n"
        f"const Warring361Frontiers = {{calibration: {json.dumps(metrics)}, features: [\n{rows}\n],"
        f" gameplayEdges: [\n{game_edges}\n]}};\n"
        "if (typeof module !== 'undefined') module.exports = Warring361Frontiers;\n"
    )
    if args.check:
        if OUTPUT.read_text() != text:
            raise ValueError(f"{OUTPUT} is stale")
    else:
        OUTPUT.write_text(text)


if __name__ == "__main__":
    main()

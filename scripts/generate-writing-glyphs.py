# /// script
# requires-python = ">=3.11"
# dependencies = ["fonttools[woff]", "numpy", "opencv-python-headless", "scipy", "svgpathtools"]
# ///
"""Run with uv and the hanzi-writer-data 2.0.1 npm tarball as the argument."""

import json
import math
import sys
import tarfile
from pathlib import Path

import cv2
import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from scipy.spatial import cKDTree
from svgpathtools import parse_path

ROOT = Path(__file__).resolve().parents[1]
GRID = 256
UNIT = 1024 / GRID
BASELINE = 900
KERNEL = np.ones((3, 3), np.uint8)
COMPONENTS = {
    "梲": (("木", "兌"), 0, (0, 0.46, 1)),
    "籥": (("龠", "竹"), 1, (0, 0.72, 1)),
}


def contours(path, scale=1, offset=0):
    return [
        np.array([
            [sample.real * scale + offset, sample.imag * scale]
            for segment in contour
            for sample in (segment.point(t) for t in np.linspace(0, 1, 12))
        ])
        for contour in parse_path(path).continuous_subpaths()
    ]


def raster(polygons):
    image = np.zeros((GRID, GRID), np.uint8)
    points = [
        np.rint(np.column_stack([polygon[:, 0], BASELINE - polygon[:, 1]]) / UNIT)
        .astype(np.int32)
        for polygon in polygons
    ]
    cv2.fillPoly(image, points, 1)
    return image


def extents(polygons):
    points = np.concatenate(polygons)
    return points.min(axis=0), points.max(axis=0)


def distance(mask):
    return cv2.distanceTransform(1 - mask, cv2.DIST_L2, cv2.DIST_MASK_PRECISE)


def shape_field(mask):
    signed = distance(mask) - distance(1 - mask)
    return np.clip(127 - signed * 15, 0, 255).astype(np.uint8)


def vector_mask(mask):
    # Slight overlap prevents antialiasing seams between neighboring strokes.
    expanded = cv2.dilate(mask.astype(np.uint8), KERNEL)
    loops, _ = cv2.findContours(expanded, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    paths = []
    for loop in loops:
        points = cv2.approxPolyDP(loop, 0.6, True).reshape(-1, 2)
        if len(points) >= 3:
            coords = " ".join(f"{x * UNIT:g},{BASELINE - y * UNIT:g}" for x, y in points)
            paths.append(f"M{coords}Z")
    return "".join(paths)


def dense_line(points):
    return np.concatenate([
        np.linspace(start, end, max(2, math.ceil(np.linalg.norm(end - start) / 2)))
        for start, end in zip(points[:-1], points[1:])
    ])


def aligned_strokes(char, outline, source):
    source_polygons = [contours(path) for path in source["strokes"]]
    target_polygons = contours(outline)
    source_min, source_max = extents(sum(source_polygons, []))
    target_min, target_max = extents(target_polygons)
    scale = (target_max - target_min) / (source_max - source_min)
    offset = target_min - source_min * scale
    masks = [raster([p * scale + offset for p in stroke]) for stroke in source_polygons]
    source_ink = np.maximum.reduce(masks)
    target_ink = raster(target_polygons)
    fields = [shape_field(ink) for ink in (source_ink, target_ink)]
    register = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    forward = register.calc(*fields, None)
    backward = register.calc(*reversed(fields), None)
    y, x = np.mgrid[:GRID, :GRID].astype(np.float32)
    source_x, source_y = x + backward[:, :, 0], y + backward[:, :, 1]

    scores, medians = [], []
    for mask, median in zip(masks, source["medians"], strict=True):
        points = dense_line(np.asarray(median) * scale + offset)
        grid_x = np.clip(np.rint(points[:, 0] / UNIT).astype(int), 0, GRID - 1)
        grid_y = np.clip(np.rint((BASELINE - points[:, 1]) / UNIT).astype(int), 0, GRID - 1)
        warped = points + forward[grid_y, grid_x] * [UNIT, -UNIT]
        warped = cv2.approxPolyDP(warped.astype(np.float32), 2.5, False).reshape(-1, 2)
        medians.append(warped)
        from_shape = cv2.remap(distance(mask), source_x, source_y, cv2.INTER_LINEAR,
                               borderMode=cv2.BORDER_REPLICATE)
        line_distance = cKDTree(dense_line(warped)).query(
            np.column_stack([x.ravel() * UNIT, BASELINE - y.ravel() * UNIT])
        )[0].reshape(GRID, GRID)
        scores.append(from_shape + line_distance / UNIT * 0.3)

    ink_margin = cv2.dilate(target_ink, KERNEL).astype(bool)
    labels = np.argmin(scores, axis=0)
    if char == "梲":
        # Keep 木 from revealing the detached upper-left stroke of 兌.
        right_radical_tip = (x * UNIT >= 400) & (BASELINE - y * UNIT >= 544)
        early_tip = ink_margin & right_radical_tip & (labels < 4)
        labels[early_tip] = 4 + np.argmin(np.asarray(scores[4:])[:, early_tip], axis=0)
    strokes = []
    for index, median in enumerate(medians):
        region = ink_margin & (labels == index)
        clip = vector_mask(region)
        py, px = np.where(region)
        if not clip or not np.any(target_ink & region):
            raise ValueError(f"stroke {index + 1} has no ink")
        edge_distance = cKDTree(dense_line(median)).query(
            np.column_stack([px * UNIT, BASELINE - py * UNIT])
        )[0].max()
        coords = " L".join(f"{x:.1f},{y:.1f}" for x, y in median)
        strokes.append({"path": f"M{coords}", "clip": clip, "width": math.ceil(2 * edge_distance + 16)})
    return strokes


def font_outlines(characters):
    outlines = {}
    subsets = ROOT / "node_modules/@fontsource/iansui/files"
    for subset in [subsets / "iansui-chinese-traditional-400-normal.woff2",
                   *sorted(subsets.glob("iansui-[0-9]*-400-normal.woff2"))]:
        with TTFont(subset) as font:
            cmap = font.getBestCmap()
            glyphs = font.getGlyphSet()
            for char in characters - outlines.keys():
                if ord(char) in cmap:
                    pen = SVGPathPen(glyphs)
                    glyphs[cmap[ord(char)]].draw(pen)
                    outlines[char] = pen.getCommands()
        if characters == outlines.keys():
            return outlines
    raise ValueError(f"Missing Iansui glyphs: {characters - outlines.keys()}")


def reference_strokes(archive, char, outline):
    if char not in COMPONENTS:
        return json.load(archive.extractfile(f"package/{char}.json"))

    # The archive lacks these compounds. Fit each component's original stroke
    # sequence into its region, then register the result against the full glyph.
    parts, axis, breaks = COMPONENTS[char]
    minimum, maximum = extents(contours(outline))
    output = {"strokes": [], "medians": []}
    for index in (range(len(parts)) if axis == 0 else reversed(range(len(parts)))):
        data = json.load(archive.extractfile(f"package/{parts[index]}.json"))
        low, high = extents(sum((contours(path) for path in data["strokes"]), []))
        start, end = minimum.copy(), maximum.copy()
        span = maximum[axis] - minimum[axis]
        start[axis] += span * breaks[index]
        end[axis] = minimum[axis] + span * breaks[index + 1]
        scale = (end - start) / (high - low)
        offset = start - low * scale
        for path in data["strokes"]:
            transformed = []
            for polygon in contours(path):
                coords = " L".join(f"{x:.2f},{y:.2f}" for x, y in polygon * scale + offset)
                transformed.append(f"M{coords}Z")
            output["strokes"].append("".join(transformed))
        output["medians"].extend((np.asarray(line) * scale + offset).tolist()
                                 for line in data["medians"])
    return output


def main():
    cv2.setNumThreads(1)
    chapters = [json.loads(path.read_text())
                for path in sorted((ROOT / "data").glob("chapter-*.json"))]
    characters = {char for chapter in chapters for char in "".join(chapter["lines"])
                  if char in chapter["glosses"]}
    # 道 keeps its manually verified paths.
    outlines = font_outlines(characters - {"道"})
    output = {}
    with tarfile.open(sys.argv[1]) as archive:
        for char, outline in sorted(outlines.items()):
            source = reference_strokes(archive, char, outline)
            try:
                output[char] = {"outline": outline, "strokes": aligned_strokes(char, outline, source)}
            except ValueError as error:
                raise ValueError(f"{char}: {error}") from error
            print(char, len(output[char]["strokes"]),
                  max(stroke["width"] for stroke in output[char]["strokes"]), flush=True)
    notice = ("2026-12-03: Iansui Regular outlines with per-stroke masks; pen paths aligned "
              "from Hanzi Writer Data 2.0.1 / Make Me a Hanzi. See public/glyphs/NOTICE.txt.")
    lines = [f'  "notice": {json.dumps(notice)},', '  "glyphs": {']
    lines.extend(f'    "{char}": {json.dumps(glyph, separators=(",", ":"))},'
                 for char, glyph in output.items())
    lines[-1] = lines[-1].removesuffix(",")
    lines.extend(["  }", "}", ""])
    (ROOT / "public/glyphs/writing-chapters.json").write_text("{\n" + "\n".join(lines))


if __name__ == "__main__":
    main()

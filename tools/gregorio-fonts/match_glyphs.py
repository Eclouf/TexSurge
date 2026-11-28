#!/usr/bin/env python3
"""Match exsurge GlyphCode names to GregorioTeX font glyph names by shape.

Rasterizes each JS glyph path and each candidate font glyph, normalizes to
a common bitmap, and ranks candidates by IoU.  Usage:

  python match_glyphs.py <font.json> <js-glyphs.json> [--top N]
"""

import json
import re
import sys

import numpy as np

from raster import iou, rasterize

import os

JS_GLYPHS_TS = os.path.join(
    os.path.dirname(__file__), "..", "..", "src", "Exsurge.Glyphs.ts"
)


def parse_js_glyphs(path=JS_GLYPHS_TS):
    """Extract {name: {data, bounds, origin, align}} from Exsurge.Glyphs.ts."""
    src = open(path, encoding="utf8").read()
    body = src[src.index("export const Glyphs"):]
    glyphs = {}
    # each entry:  Name: { paths: [ { type, data }, ... ], bounds: {...}, origin: {...}, align? }
    for m in re.finditer(
        r"^  (\w+): \{\s*paths: \[(.*?)\],\s*bounds: \{\s*x: ([-\d.e]+),\s*y: ([-\d.e]+),\s*width: ([-\d.e]+),\s*height: ([-\d.e]+)\s*\},\s*origin: \{\s*x: ([-\d.e]+),\s*y: ([-\d.e]+)\s*\}(?:,\s*align: \"(\w+)\")?",
        body,
        re.M | re.S,
    ):
        name, paths_blob = m.group(1), m.group(2)
        datas = re.findall(r'data:\s*\n?\s*"((?:[^"\\]|\\.)*)"', paths_blob)
        glyphs[name] = {
            "data": "".join(datas),
            "bounds": [float(m.group(i)) for i in range(3, 7)],
            "origin": [float(m.group(7)), float(m.group(8))],
            "align": m.group(9),
        }
    return glyphs


def main():
    font_json, js_json_out = sys.argv[1], sys.argv[2]
    top = int(sys.argv[sys.argv.index("--top") + 1]) if "--top" in sys.argv else 5

    font = json.load(open(font_json, encoding="utf8"))
    js = parse_js_glyphs()
    print(f"{len(js)} JS glyphs, {len(font['glyphs'])} font glyphs", file=sys.stderr)

    # pre-rasterize font glyphs once
    font_masks = {}
    for name, g in font["glyphs"].items():
        mask, _bb = rasterize(g["path"], flip_y=True)
        if mask.any():
            font_masks[name] = mask
    print(f"{len(font_masks)} non-empty font glyphs", file=sys.stderr)

    results = {}
    for js_name, g in js.items():
        if not g["data"]:
            continue
        mask, _bb = rasterize(g["data"], flip_y=False)
        if not mask.any():
            continue
        scored = []
        for fname, fmask in font_masks.items():
            scored.append((iou(mask, fmask), fname))
        scored.sort(reverse=True)
        results[js_name] = scored[:top]
        print(f"{js_name}: " + ", ".join(f"{n}={s:.3f}" for s, n in scored[:top]), file=sys.stderr)

    with open(js_json_out, "w", encoding="utf8") as f:
        json.dump(results, f, indent=1)
    print(f"-> {js_json_out}", file=sys.stderr)


if __name__ == "__main__":
    main()

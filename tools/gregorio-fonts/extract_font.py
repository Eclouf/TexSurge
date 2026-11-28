#!/usr/bin/env python3
"""Extract glyph outlines from a GregorioTeX neume font (TTF) to JSON.

For each glyph: SVG path data in font coordinates (y up, origin at the
font's reference point), bounds and advance width.  The JS side applies the
per-glyph transform (scale + origin) once the exsurge GlyphCode -> font
glyph mapping exists.

Usage: python extract_font.py <font.ttf> <out.json> [--only name1,name2,...]
"""

import json
import sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont


def extract(ttf_path, only=None):
    font = TTFont(ttf_path)
    glyph_set = font.getGlyphSet()
    hmtx = font["hmtx"]
    upm = font["head"].unitsPerEm

    names = sorted(glyph_set.keys())
    if only:
        wanted = set(only.split(","))
        names = [n for n in names if n in wanted]
        missing = wanted - set(names)
        if missing:
            print("missing glyphs:", sorted(missing), file=sys.stderr)

    glyphs = {}
    for name in names:
        if name in (".notdef", ".null"):
            continue
        glyph = glyph_set[name]
        pen = SVGPathPen(glyph_set)
        glyph.draw(pen)
        bounds_pen = BoundsPen(glyph_set)
        glyph.draw(bounds_pen)
        advance, _lsb = hmtx[name]
        glyphs[name] = {
            "path": pen.getCommands(),
            "bounds": list(bounds_pen.bounds) if bounds_pen.bounds else [0, 0, 0, 0],
            "advance": advance,
        }

    return {"upm": upm, "glyphs": glyphs}


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    ttf_path, out_path = sys.argv[1], sys.argv[2]
    only = None
    if "--only" in sys.argv:
        only = sys.argv[sys.argv.index("--only") + 1]
    data = extract(ttf_path, only)
    with open(out_path, "w", encoding="utf8") as f:
        json.dump(data, f, separators=(",", ":"))
    print(f"{len(data['glyphs'])} glyphs -> {out_path} (upm {data['upm']})")


if __name__ == "__main__":
    main()

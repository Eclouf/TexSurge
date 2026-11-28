#!/usr/bin/env python3
"""Generate TypeScript glyph modules from extracted GregorioTeX font JSON.

For each JS GlyphCode mapped to a font glyph, emits a Glyph-compatible entry
(paths/bounds/origin/align) in the JS glyph coordinate convention:

  - uniform scale S = 100/157.5  (TeX staff pitch 157.5 upm == JS staffInterval 100)
  - font y-up -> JS y-down, font y=0 anchored at the staff position (y=0)
  - per-glyph dx/dy offset found by maximizing mask IoU against the JS glyph
    (keeps the JS visual placement; fonts differ in design)
  - origin.x = -minXPath, origin.y = -minYPath  (JS convention)

Usage: python build_glyphs.py <font.json> <font-name> <out.ts>
"""

import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from match_glyphs import parse_js_glyphs
from raster import _flatten_path

SCALE = 100.0 / 157.5  # JS units per font upm (staff pitch matched)
PX_PER_UNIT = 2.0      # raster resolution for IoU alignment

# JS GlyphCode -> font glyph name (TeX glyph namespace).  Names verified
# against gregoriotex font glyph lists; composites (podatus/pes, torculus,
# porrectus variants) are intentionally absent -> JS procedural glyphs stay.
GLYPH_MAP = {
    # note heads
    "PunctumQuadratum": "Punctum",
    "PunctumCavum": "Punctum",          # resolved in the -hole font
    "PunctumQuadratumCavum": "Punctum",
    "PunctumQuadratumLiquescent": "Punctum",   # -hollow font
    "PunctumInclinatum": "StansPunctumInclinatum",
    "PunctumInclinatumAuctus": "PunctumInclinatumAuctus",
    "Stropha": "PunctumInclinatumAuctus",
    "StrophaLiquescent": "PunctumInclinatumAuctus",
    "OriscusAsc": "AscendensOriscus",
    "OriscusDes": "DescendensOriscus",
    "OriscusLiquescent": "OriscusDeminutus",
    "BeginningAscLiquescent": "PunctumAscendens",
    "BeginningDesLiquescent": "PunctumDescendens",
    # signs / accidentals
    "Flat": "Flat",
    "Sharp": "Sharp",
    "Natural": "Natural",
    "Mora": "AuctumMora",
    "VerticalEpisemaAbove": "VEpisema",
    "VerticalEpisemaBelow": "VEpisema",   # mirrored vertically
    # custodes
    "CustosShort": "CustosUpShort",
    "CustosLong": "CustosUpLong",
    "CustosDescShort": "CustosDownShort",
    "CustosDescLong": "CustosDownLong",
    # clefs (C / F only; treble/chi-rho have no gregorio equivalent)
    "DoClef": "CClef",
    "FaClef": "FClef",
}

MIRROR_Y = {"VerticalEpisemaBelow"}  # glyphs whose JS form is a vertical mirror


def path_points(data):
    pts = []
    for c in _flatten_path(data):
        pts.extend(c)
    return np.array(pts) if pts else np.zeros((0, 2))


def fmt(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return s if s not in ("-0", "") else "0"


def draw_mask(polys, w_units, h_units, x0, y0, px_per_unit=PX_PER_UNIT, pad=30):
    """Rasterize polygons (list of list[(x,y)] in JS coords) to a mask.

    Canvas covers [x0-pad, x0+w_units+pad] x [y0-pad, y0+h_units+pad].
    """
    W = int((w_units + 2 * pad) * px_per_unit)
    H = int((h_units + 2 * pad) * px_per_unit)
    img = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(img)
    for poly in polys:
        pts = [
            ((x - x0 + pad) * px_per_unit, (y - y0 + pad) * px_per_unit)
            for x, y in poly
        ]
        d.polygon(pts, fill=255)
    return np.array(img) > 127


def align_offset(js_mask_info, font_polys, mirror):
    """Find (dx, dy) in JS units maximizing IoU with the JS glyph mask.

    js_mask_info = (polys, x0, y0, w, h) describing a canvas covering the JS
    glyph plus search margin.  We draw the font glyph on a second canvas in
    the same coordinate frame shifted by (dx,dy), then IoU over integer-px
    shifts.
    """
    polys, x0, y0, w, h = js_mask_info
    # font polys in JS coords before offset: py_js = -fy*SCALE
    # (mirror negates it again for vertically mirrored glyphs)
    fpolys = [
        [(x * SCALE, (-y * SCALE) * (-1 if mirror else 1)) for x, y in contour]
        for contour in font_polys
    ]
    fb = path_points_from_polys(fpolys)
    if len(fb) == 0:
        return 0.0, 0.0, 0.0
    fminx, fminy = fb.min(axis=0)
    fmaxx, fmaxy = fb.max(axis=0)

    # initial guess: align bbox centers, then local IoU search around it
    jcx, jcy = x0 + w / 2, y0 + h / 2
    fcx, fcy = (fminx + fmaxx) / 2, (fminy + fmaxy) / 2
    guess_dx, guess_dy = jcx - fcx, jcy - fcy

    SEARCH = 60.0  # JS units around the guess
    pad = 20.0
    # canvas covers JS bbox + font bbox (at guess) + search room
    allx = [x0 - SEARCH, x0 + w + SEARCH]
    ally = [y0 - SEARCH, y0 + h + SEARCH]
    fbx0, fby0 = fminx + guess_dx - SEARCH, fminy + guess_dy - SEARCH
    fbx1, fby1 = fmaxx + guess_dx + SEARCH, fmaxy + guess_dy + SEARCH
    cx0 = min(min(allx), fbx0) - pad
    cy0 = min(min(ally), fby0) - pad
    cx1 = max(max(allx), fbx1) + pad
    cy1 = max(max(ally), fby1) + pad
    cw, ch = cx1 - cx0, cy1 - cy0
    ppm = PX_PER_UNIT
    W, H = int(cw * ppm) + 2, int(ch * ppm) + 2

    def to_px(x, y):
        return ((x - cx0) * ppm, (y - cy0) * ppm)

    a = Image.new("L", (W, H), 0)
    da = ImageDraw.Draw(a)
    for poly in polys:
        da.polygon([to_px(x, y) for x, y in poly], fill=255)
    A = np.array(a) > 127

    # font drawn at guess position
    b = Image.new("L", (W, H), 0)
    db = ImageDraw.Draw(b)
    for poly in fpolys:
        db.polygon(
            [to_px(x + guess_dx, y + guess_dy) for x, y in poly], fill=255
        )
    B = np.array(b) > 127

    # search (dx,dy) offsets around the guess, in JS units
    max_off = int(SEARCH * ppm)
    gxp, gyp = int(guess_dx * ppm), int(guess_dy * ppm)
    # B was drawn at guess; extra shift s moves font to guess+s.
    # compare A vs B shifted by s: b_sub = B[y+s, x+s]
    best = (-1.0, 0, 0)
    # coarse over the whole search window, then refine around the best
    for step, rad in ((8, max_off), (2, 10), (1, 3)):
        cxp, cyp = best[1], best[2]
        for dypx in range(cyp - rad, cyp + rad + 1, step):
            for dxpx in range(cxp - rad, cxp + rad + 1, step):
                xs0, ys0 = max(0, -dxpx), max(0, -dypx)
                xs1 = min(W, W - dxpx)
                ys1 = min(H, H - dypx)
                if xs1 <= xs0 or ys1 <= ys0:
                    continue
                a_sub = A[ys0:ys1, xs0:xs1]
                b_sub = B[ys0 + dypx : ys1 + dypx, xs0 + dxpx : xs1 + dxpx]
                inter = np.logical_and(a_sub, b_sub).sum()
                union = np.logical_or(a_sub, b_sub).sum()
                v = inter / union if union else 0.0
                if v > best[0]:
                    best = (v, dxpx, dypx)
    dx = guess_dx + best[1] / ppm
    dy = guess_dy + best[2] / ppm
    return dx, dy, best[0]


def path_points_from_polys(polys):
    pts = [p for poly in polys for p in poly]
    return np.array(pts) if pts else np.zeros((0, 2))


def svg_num(v):
    return fmt(v)


def emit_path_data(font_contours, dx, dy, mirror):
    """Contours (font units) -> single SVG path string in JS coords."""
    cmds = []
    for contour in font_contours:
        for i, (x, y) in enumerate(contour):
            jx = x * SCALE + dx
            jy = (-y * SCALE) * (-1 if mirror else 1) + dy
            if i == 0:
                cmds.append(f"M{svg_num(jx)},{svg_num(jy)}")
            else:
                cmds.append(f"L{svg_num(jx)},{svg_num(jy)}")
        cmds.append("Z")
    return "".join(cmds)


def glyph_entry(js_name, js_glyph, font_glyphs, mirror):
    fname = GLYPH_MAP[js_name]
    fg = font_glyphs.get(fname)
    if not fg:
        return None
    contours = list(_flatten_path(fg["path"]))
    if not contours:
        return None
    # JS glyph bbox in path coords
    jp = path_points(js_glyph["data"])
    if len(jp) == 0:
        return None
    jminx, jminy = jp.min(axis=0)
    jmaxx, jmaxy = jp.max(axis=0)

    polys, x0, y0, w, h = (
        [list(c) for c in _flatten_path(js_glyph["data"])],
        jminx,
        jminy,
        jmaxx - jminx,
        jmaxy - jminy,
    )
    # font contours in JS coords (pre-offset) for alignment
    fjs = [
        [
            (x * SCALE, (-y * SCALE) * (-1 if mirror else 1))
            for x, y in contour
        ]
        for contour in contours
    ]
    dx, dy, score = align_offset((polys, x0, y0, w, h), contours, mirror)

    data = emit_path_data(contours, dx, dy, mirror)
    # bounds/origin from transformed path extent
    fp = []
    for contour in fjs:
        fp.extend([(x + dx, y + dy) for x, y in contour])
    fa = np.array(fp)
    fminx, fminy = fa.min(axis=0)
    fmaxx, fmaxy = fa.max(axis=0)
    width = fmaxx - fminx
    height = fmaxy - fminy
    align = js_glyph.get("align") or "left"
    return {
        "js": js_name,
        "font": fname,
        "iou": round(float(score), 3),
        "entry": {
            "paths": [{"type": "positive", "data": data}],
            "bounds": {"x": 0, "y": 0, "width": round(width, 3), "height": round(height, 3)},
            "origin": {"x": round(-fminx, 3), "y": round(-fminy, 3)},
            "align": align,
        },
    }


def ts_string(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def main():
    font_json, font_name, out_ts = sys.argv[1], sys.argv[2], sys.argv[3]
    font = json.load(open(font_json, encoding="utf8"))
    glyphs = font["glyphs"]
    js = parse_js_glyphs()

    results = []
    missing = []
    for js_name in GLYPH_MAP:
        jg = js.get(js_name)
        if not jg:
            missing.append((js_name, "no JS glyph"))
            continue
        r = glyph_entry(js_name, jg, glyphs, js_name in MIRROR_Y)
        if r is None:
            fname = GLYPH_MAP[js_name]
            missing.append((js_name, f"font glyph {fname} absent"))
            continue
        results.append(r)
        print(f"{js_name:32s} -> {r['font']:28s} iou={r['iou']}", file=sys.stderr)

    lines = [
        "// Generated by tools/gregorio-fonts/build_glyphs.py — do not edit.",
        "// GregorioTeX font '" + font_name + "' glyphs in JS Glyph format.",
        "// Only glyphs with a TeX equivalent are present; others fall back",
        "// to the built-in JS glyphs.",
        "import type { Glyph, GlyphCode } from \"../Exsurge.Glyphs.js\";",
        "",
        "export const " + font_name.replace("-", "_") + "Glyphs: {",
        "  [glyphCode in GlyphCode]?: Glyph",
        "} = {",
    ]
    for r in results:
        e = r["entry"]
        lines.append(f"  {r['js']} as GlyphCode: {{")
        lines.append("    paths: [")
        for p in e["paths"]:
            lines.append(f'      {{ type: "{p["type"]}" as const, data: {ts_string(p["data"])} }},')
        lines.append("    ],")
        b = e["bounds"]
        lines.append(
            f'    bounds: {{ x: {b["x"]}, y: {b["y"]}, width: {b["width"]}, height: {b["height"]} }},'
        )
        o = e["origin"]
        lines.append(f'    origin: {{ x: {o["x"]}, y: {o["y"]} }},')
        lines.append(f'    align: "{e["align"]}",')
        lines.append("  },")
    lines.append("};")
    lines.append("")
    lines.append("// glyphs with no font equivalent (kept as documentation):")
    for js_name, why in missing:
        lines.append(f"//   {js_name}: {why}")
    lines.append("")

    with open(out_ts, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(lines))
    print(f"-> {out_ts} ({len(results)} glyphs, {len(missing)} skipped)", file=sys.stderr)


if __name__ == "__main__":
    main()

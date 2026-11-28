#!/usr/bin/env python3
"""Generate a TypeScript glyph module for one GregorioTeX font spec.

Reads three extracted font JSONs (base, -hole, -hollow) and emits
src/gregorioFonts/<spec>.ts with three Glyph tables:

  glyphs       - normal notes/signs          (base font)
  holeGlyphs   - cavum (hollow) note heads   (-hole font, TeX auto-switch)
  hollowGlyphs - liquescent notes            (-hollow font, TeX auto-switch)

Glyph paths keep the font's cubic curves (compact), transformed to JS glyph
units:  x' = x*SCALE + dx,  y' = mirror? +y*SCALE : -y*SCALE, + dy
where (dx,dy) is found per glyph by maximizing raster IoU against the JS
glyph it replaces (keeps JS visual placement).

Usage: python build_font_module.py <style> <suffix> <jsondir> <out.ts>
  e.g. python build_font_module.py greciliae "" /tmp src/gregorioFonts/greciliae.ts
       python build_font_module.py greciliae -op /tmp src/gregorioFonts/greciliae_op.ts
"""

import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from match_glyphs import parse_js_glyphs
from raster import _flatten_path, _tokens

SCALE = 100.0 / 157.5  # JS units per font upm (TeX pitch step matched)
PX_PER_UNIT = 2.0

# JS GlyphCode -> font glyph name (TeX glyph namespace).
GLYPH_MAP = {
    # note heads
    "PunctumQuadratum": "Punctum",
    "PunctumInclinatum": "StansPunctumInclinatum",
    "PunctumInclinatumAscendens": "AscendensPunctumInclinatum",
    "PunctumInclinatumDescendens": "DescendensPunctumInclinatum",
    "PunctumInclinatumAuctus": "PunctumInclinatumAuctus",
    "Stropha": "PunctumInclinatumAuctus",
    "OriscusAsc": "AscendensOriscus",
    "OriscusDes": "DescendensOriscus",
    "OriscusLiquescent": "OriscusDeminutus",
    # liquescent punctum heads (resolved in the -hollow font)
    "PunctumQuadratumLiquescent": "Punctum",
    "PunctumQuadratumAscLiquescent": "PunctumAscendens",
    "PunctumQuadratumDesLiquescent": "PunctumDescendens",
    "BeginningAscLiquescent": "PunctumAscendens",
    "BeginningDesLiquescent": "PunctumDescendens",
    "StrophaLiquescent": "PunctumInclinatumAuctus",
    # signs / accidentals / mora
    "Flat": "Flat",
    "Sharp": "Sharp",
    "Natural": "Natural",
    "Mora": "AuctumMora",
    "VerticalEpisemaAbove": "VEpisema",
    "VerticalEpisemaBelow": "VEpisema",
    # custodes
    "CustosShort": "CustosUpShort",
    "CustosLong": "CustosUpLong",
    "CustosDescShort": "CustosDownShort",
    "CustosDescLong": "CustosDownLong",
    # clefs (C / F only; treble and chi-rho have no gregorio equivalent)
    "DoClef": "CClef",
    "FaClef": "FClef",
}

# JS codes that TeX draws from the -hole (cavum) or -hollow (liquescent)
# fonts.  *Cavum codes are also generated at runtime (Glyphs.ts cavumHoles);
# the resolver strips the suffix and looks up the base code in holeGlyphs.
CAVUM_CODES = {"PunctumCavum", "PunctumQuadratumCavum"}
LIQUESCENT_SUFFIX = "Liquescent"
MIRROR_Y = {"VerticalEpisemaBelow"}

# arg counts per SVG path command (excluding command letter)
ARGS = {"M": 2, "L": 2, "T": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "A": 7, "Z": 0}


def transform_path_data(data, dx, dy, mirror):
    """Scale/flip/offset every coordinate of an SVG path string.

    x' = x*SCALE + dx ;  y' = (+/-)y*SCALE + dy  (-y unless mirror)
    Only absolute commands are supported (fontTools SVGPathPen output);
    falls back to a flattened polyline path if relative commands appear.
    """
    toks = list(_tokens(data))
    # relative commands cannot take a translation offset -> flatten instead
    if any(isinstance(t, str) and t.islower() for t in toks):
        return flattened_data(data, dx, dy, mirror)

    out = []
    i = 0
    cmd = None
    while i < len(toks):
        t = toks[i]
        if isinstance(t, str):
            cmd = t
            i += 1
            out.append(cmd)
            if cmd == "Z":
                cmd = None
            continue
        if cmd is None:
            i += 1
            continue
        c = cmd
        n = ARGS[c]
        vals = toks[i : i + n]
        i += n
        res = []
        for k, v in enumerate(vals):
            if c == "A" and k in (3, 4):
                res.append(str(int(v)))  # arc flags verbatim
            elif c == "A" and k in (0, 1, 2):
                res.append(fmt(v * SCALE))  # rx ry rot: scale, no offset
            elif (c in "MLTQSC" and k % 2 == 0) or c == "H" or (c == "A" and k == 5):
                res.append(fmt(v * SCALE + dx))
            elif (c in "MLTQSC" and k % 2 == 1) or c == "V" or (c == "A" and k == 6):
                sgn = 1.0 if mirror else -1.0
                res.append(fmt(sgn * v * SCALE + dy))
            else:
                res.append(fmt(v))
        out.append(",".join(res) + " ")
        if c == "M":
            cmd = "L"  # implicit lineto pairs
    return "".join(out).strip()


def flattened_data(data, dx, dy, mirror):
    """Fallback: emit the flattened outline as absolute M/L/Z commands."""
    cmds = []
    for contour in _flatten_path(data):
        for i, (x, y) in enumerate(contour):
            jx = x * SCALE + dx
            jy = (-y * SCALE) * (-1 if mirror else 1) + dy
            cmds.append(f"{'M' if i == 0 else 'L'}{fmt(jx)},{fmt(jy)} ")
        cmds.append("Z ")
    return "".join(cmds).strip()


def fmt(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return s if s not in ("-0", "") else "0"


def flatten(font_path):
    return [list(c) for c in _flatten_path(font_path)]


def points_of(polys):
    pts = [p for poly in polys for p in poly]
    return np.array(pts) if pts else np.zeros((0, 2))


def js_polys(js_glyph):
    return [list(c) for c in _flatten_path(js_glyph["data"])]


def align_offset(js_info, font_contours, mirror):
    """Return (dx, dy, iou): JS-units offset maximizing mask IoU."""
    polys, x0, y0, w, h = js_info
    fpolys = [
        [(x * SCALE, (-y * SCALE) * (-1 if mirror else 1)) for x, y in c]
        for c in font_contours
    ]
    fb = points_of(fpolys)
    if len(fb) == 0:
        return 0.0, 0.0, 0.0
    fminx, fminy = fb.min(axis=0)
    fmaxx, fmaxy = fb.max(axis=0)
    jcx, jcy = x0 + w / 2, y0 + h / 2
    fcx, fcy = (fminx + fmaxx) / 2, (fminy + fmaxy) / 2
    guess_dx, guess_dy = jcx - fcx, jcy - fcy

    SEARCH, pad = 60.0, 20.0
    xs = [x0 - SEARCH, x0 + w + SEARCH, fminx + guess_dx - SEARCH, fmaxx + guess_dx + SEARCH]
    ys = [y0 - SEARCH, y0 + h + SEARCH, fminy + guess_dy - SEARCH, fmaxy + guess_dy + SEARCH]
    cx0, cy0 = min(xs) - pad, min(ys) - pad
    cx1, cy1 = max(xs) + pad, max(ys) + pad
    ppm = PX_PER_UNIT
    W, H = int((cx1 - cx0) * ppm) + 2, int((cy1 - cy0) * ppm) + 2

    def to_px(x, y):
        return ((x - cx0) * ppm, (y - cy0) * ppm)

    a = Image.new("L", (W, H), 0)
    da = ImageDraw.Draw(a)
    for poly in polys:
        da.polygon([to_px(x, y) for x, y in poly], fill=255)
    A = np.array(a) > 127

    b = Image.new("L", (W, H), 0)
    db = ImageDraw.Draw(b)
    for poly in fpolys:
        db.polygon([to_px(x + guess_dx, y + guess_dy) for x, y in poly], fill=255)
    B = np.array(b) > 127

    max_off = int(SEARCH * ppm)
    best = (-1.0, 0, 0)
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
    return guess_dx + best[1] / ppm, guess_dy + best[2] / ppm, best[0]


def entry_bounds(font_contours, dx, dy, mirror):
    fjs = [
        [(x * SCALE + dx, (-y * SCALE) * (-1 if mirror else 1) + dy) for x, y in c]
        for c in font_contours
    ]
    fb = points_of(fjs)
    fminx, fminy = fb.min(axis=0)
    fmaxx, fmaxy = fb.max(axis=0)
    return {
        "width": round(float(fmaxx - fminx), 3),
        "height": round(float(fmaxy - fminy), 3),
        "origin": {"x": round(float(-fminx), 3), "y": round(float(-fminy), 3)},
    }


def build_table(font_glyphs, js, glyph_map, mirror_map, skip_iou=None):
    """GLYPH_MAP -> {js_code: Glyph-entry-dict} for one font variant."""
    table = {}
    ious = {}
    for js_name, fname in glyph_map.items():
        jg = js.get(js_name)
        fg = font_glyphs.get(fname)
        if not jg or not fg:
            continue
        contours = flatten(fg["path"])
        if not contours:
            continue
        mirror = js_name in mirror_map
        jp = js_polys(jg)
        if not jp:
            continue
        jpts = points_of(jp)
        jminx, jminy = jpts.min(axis=0)
        jmaxx, jmaxy = jpts.max(axis=0)
        dx, dy, iou = align_offset(
            (jp, jminx, jminy, jmaxx - jminx, jmaxy - jminy), contours, mirror
        )
        ious[js_name] = round(float(iou), 3)
        if skip_iou is not None and iou < skip_iou:
            continue
        data = transform_path_data(fg["path"], dx, dy, mirror)
        bb = entry_bounds(contours, dx, dy, mirror)
        table[js_name] = {
            "paths": [{"type": "positive", "data": data}],
            "bounds": {"x": 0, "y": 0, "width": bb["width"], "height": bb["height"]},
            "origin": bb["origin"],
            "align": jg.get("align") or "left",
        }
    return table, ious


def ts_string(s):
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def emit_table(name, table):
    lines = [f"export const {name}: {{ [glyphCode in GlyphCode]?: Glyph }} = {{"]
    for js_name in sorted(table):
        e = table[js_name]
        lines.append(f"  {js_name}: {{")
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
    return lines


def main():
    style, suffix, jsondir, out_ts = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    spec = style + suffix
    js = parse_js_glyphs()

    variants = {
        "glyphs": json.load(open(os.path.join(jsondir, spec + ".json"), encoding="utf8"))["glyphs"],
        "holeGlyphs": json.load(open(os.path.join(jsondir, spec + "-hole.json"), encoding="utf8"))["glyphs"],
        "hollowGlyphs": json.load(open(os.path.join(jsondir, spec + "-hollow.json"), encoding="utf8"))["glyphs"],
    }

    # only note heads can be cavum; only liquescents use the -hollow font
    sign_keys = {
        "Flat", "Sharp", "Natural", "Mora",
        "VerticalEpisemaAbove", "VerticalEpisemaBelow",
        "CustosShort", "CustosLong", "CustosDescShort", "CustosDescLong",
        "DoClef", "FaClef",
    }
    filters = {
        "glyphs": lambda k: True,
        "holeGlyphs": lambda k: k not in sign_keys,
        "hollowGlyphs": lambda k: k.endswith(LIQUESCENT_SUFFIX) or k in CAVUM_CODES,
    }

    tables = {}
    for tname, fglyphs in variants.items():
        keep = filters[tname]
        sub_map = {k: v for k, v in GLYPH_MAP.items() if keep(k)}
        table, ious = build_table(fglyphs, js, sub_map, MIRROR_Y)
        tables[tname] = table
        print(f"[{spec}] {tname}: {len(table)} glyphs", file=sys.stderr)
        for k in sorted(ious):
            print(f"    {k:34s} {ious[k]}", file=sys.stderr)

    lines = [
        "// Generated by tools/gregorio-fonts/build_font_module.py — do not edit.",
        f"// GregorioTeX font '{spec}' glyphs in JS Glyph format.",
        "// glyphs: normal notes/signs; holeGlyphs: cavum heads (-hole font);",
        "// hollowGlyphs: liquescent notes (-hollow font).  Codes absent here",
        "// fall back to the built-in JS glyphs.",
        'import type { Glyph } from "../Exsurge.Glyphs.js";',
        'import type { GlyphCode } from "../Exsurge.Drawing.js";',
        "",
    ]
    for tname in ("glyphs", "holeGlyphs", "hollowGlyphs"):
        lines += emit_table(tname, tables[tname])
    with open(out_ts, "w", encoding="utf8", newline="\n") as f:
        f.write("\n".join(lines))
    print(f"-> {out_ts}", file=sys.stderr)


if __name__ == "__main__":
    main()

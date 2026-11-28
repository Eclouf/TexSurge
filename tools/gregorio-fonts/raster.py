#!/usr/bin/env python3
"""Rasterize SVG path data to a binary mask (PIL/numpy) for glyph matching.

Handles the subset of SVG path commands used by exsurge's Glyphs.ts and by
fontTools' SVGPathPen output: M L H V C S Q T A Z, absolute and relative.
"""

import re

import numpy as np
from PIL import Image, ImageDraw

_TOKEN = re.compile(
    r"([MmLlHhVvCcSsQqTtAaZz])|"
    r"([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)"
)


def _tokens(d):
    for m in _TOKEN.finditer(d):
        if m.group(1):
            yield m.group(1)
        else:
            yield float(m.group(2))


def _flatten_path(d, samples=16):
    """Yield polygon points (x, y) of the path outline, y-down coords."""
    toks = list(_tokens(d))
    i = 0
    cmd = None
    x = y = sx = sy = 0.0  # current, subpath start
    px = py = 0.0  # previous control point (for S/T)
    contour = []

    def num():
        nonlocal i
        v = toks[i]
        i += 1
        return v

    def is_cmd(t):
        return isinstance(t, str)

    while i < len(toks):
        if is_cmd(toks[i]):
            cmd = toks[i]
            i += 1
            if cmd in "Zz":
                if contour:
                    yield contour
                    contour = []
                x, y = sx, sy
                cmd = None
                continue
        rel = cmd.islower()
        c = cmd.upper()

        if c == "M":
            x1 = num() + (x if rel else 0)
            y1 = num() + (y if rel else 0)
            if contour:
                yield contour
            contour = []
            x, y = sx, sy = x1, y1
            contour.append((x, y))
            cmd = "l" if rel else "L"  # subsequent pairs are linetos
        elif c == "L":
            x1 = num() + (x if rel else 0)
            y1 = num() + (y if rel else 0)
            contour.append((x1, y1))
            x, y = x1, y1
        elif c == "H":
            x1 = num() + (x if rel else 0)
            contour.append((x1, y))
            x = x1
        elif c == "V":
            y1 = num() + (y if rel else 0)
            contour.append((x, y1))
            y = y1
        elif c in ("C", "S"):
            if c == "C":
                x1 = num() + (x if rel else 0)
                y1 = num() + (y if rel else 0)
                x2 = num() + (x if rel else 0)
                y2 = num() + (y if rel else 0)
            else:
                x1 = 2 * x - px
                y1 = 2 * y - py
                x2 = num() + (x if rel else 0)
                y2 = num() + (y if rel else 0)
            x3 = num() + (x if rel else 0)
            y3 = num() + (y if rel else 0)
            for t in np.linspace(0, 1, samples + 1)[1:]:
                mt = 1 - t
                bx = mt**3 * x + 3 * mt**2 * t * x1 + 3 * mt * t**2 * x2 + t**3 * x3
                by = mt**3 * y + 3 * mt**2 * t * y1 + 3 * mt * t**2 * y2 + t**3 * y3
                contour.append((bx, by))
            px, py = x2, y2
            x, y = x3, y3
        elif c == "Q" or c == "T":
            if c == "Q":
                x1 = num() + (x if rel else 0)
                y1 = num() + (y if rel else 0)
            else:
                x1 = 2 * x - px
                y1 = 2 * y - py
            x2 = num() + (x if rel else 0)
            y2 = num() + (y if rel else 0)
            for t in np.linspace(0, 1, samples + 1)[1:]:
                mt = 1 - t
                bx = mt**2 * x + 2 * mt * t * x1 + t**2 * x2
                by = mt**2 * y + 2 * mt * t * y1 + t**2 * y2
                contour.append((bx, by))
            px, py = x1, y1
            x, y = x2, y2
        elif c == "A":
            # elliptical arc: rx ry rot large sweep x y — approximate with line
            x1 = num() + (x if rel else 0)
            y1 = num() + (y if rel else 0)
            contour.append((x1, y1))
            x, y = x1, y1
        else:
            raise ValueError(f"unsupported path command {cmd!r} in {d[:60]!r}")

    if contour:
        yield contour


def rasterize(path_data, flip_y=False, size=96, pad=4):
    """Path data -> (mask, (x0, y0, w, h) of drawn content in output px).

    The mask is `size`x`size`, content scaled to fit with `pad` px margin.
    flip_y mirrors vertically (font coords are y-up, SVG/JS are y-down).
    """
    contours = list(_flatten_path(path_data))
    if not contours:
        return np.zeros((size, size), bool), (0, 0, 0, 0)

    pts = np.array([p for c in contours for p in c])
    minx, miny = pts.min(axis=0)
    maxx, maxy = pts.max(axis=0)
    w, h = max(maxx - minx, 1e-6), max(maxy - miny, 1e-6)

    scale = (size - 2 * pad) / max(w, h)
    img = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(img)
    for contour in contours:
        poly = [
            (
                pad + (px - minx) * scale,
                pad + ((maxy - py) if flip_y else (py - miny)) * scale,
            )
            for px, py in contour
        ]
        draw.polygon(poly, fill=255)
    mask = np.array(img) > 127
    return mask, (minx, miny, w, h)


def iou(a, b):
    inter = np.logical_and(a, b).sum()
    union = np.logical_or(a, b).sum()
    return inter / union if union else 0.0

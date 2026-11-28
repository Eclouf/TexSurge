#!/usr/bin/env python3
"""Dump JS glyph path-coordinate stats: name -> path bbox in path space."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from match_glyphs import parse_js_glyphs
from raster import _flatten_path
import numpy as np


def main():
    js = parse_js_glyphs()
    for name, g in sorted(js.items()):
        pts = []
        for c in _flatten_path(g["data"]):
            pts.extend(c)
        if not pts:
            print(f"{name}: EMPTY")
            continue
        a = np.array(pts)
        print(
            f"{name}: pathxy [{a[:,0].min():.1f},{a[:,0].max():.1f}] "
            f"[{a[:,1].min():.1f},{a[:,1].max():.1f}] "
            f"bounds={g['bounds']} origin={g['origin']} align={g.get('align')}"
        )


if __name__ == "__main__":
    main()

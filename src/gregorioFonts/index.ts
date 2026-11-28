// GregorioTeX's \\gresetgregoriofont fonts, extracted from the compiled
// gregoriotex TTFs (tools/gregorio-fonts/) into JS Glyph tables.
// Each spec has three tables like TeX's font switching: glyphs (normal),
// holeGlyphs (cavum heads, the -hole font) and hollowGlyphs (liquescent
// notes, the -hollow font).  Only glyphs with a TeX equivalent are present;
// anything else falls back to the built-in JS glyphs.

import type { Glyph } from "../Exsurge.Glyphs.js";
import type { GlyphCode } from "../Exsurge.Drawing.js";
import {
  glyphs as greciliaeGlyphs,
  holeGlyphs as greciliaeHoleGlyphs,
  hollowGlyphs as greciliaeHollowGlyphs,
} from "./greciliae.js";
import {
  glyphs as greciliaeOpGlyphs,
  holeGlyphs as greciliaeOpHoleGlyphs,
  hollowGlyphs as greciliaeOpHollowGlyphs,
} from "./greciliae_op.js";
import {
  glyphs as gregorioGlyphs,
  holeGlyphs as gregorioHoleGlyphs,
  hollowGlyphs as gregorioHollowGlyphs,
} from "./gregorio.js";
import {
  glyphs as gregorioOpGlyphs,
  holeGlyphs as gregorioOpHoleGlyphs,
  hollowGlyphs as gregorioOpHollowGlyphs,
} from "./gregorio_op.js";
import {
  glyphs as granapadanoGlyphs,
  holeGlyphs as granapadanoHoleGlyphs,
  hollowGlyphs as granapadanoHollowGlyphs,
} from "./granapadano.js";
import {
  glyphs as granapadanoOpGlyphs,
  holeGlyphs as granapadanoOpHoleGlyphs,
  hollowGlyphs as granapadanoOpHollowGlyphs,
} from "./granapadano_op.js";

export interface GregorioFontTables {
  glyphs: { [glyphCode in GlyphCode]?: Glyph };
  holeGlyphs: { [glyphCode in GlyphCode]?: Glyph };
  hollowGlyphs: { [glyphCode in GlyphCode]?: Glyph };
}

/** the available \\gresetgregoriofont specs, keyed by TeX font name */
export const gregorioFontTables: { [spec: string]: GregorioFontTables } = {
  greciliae: {
    glyphs: greciliaeGlyphs,
    holeGlyphs: greciliaeHoleGlyphs,
    hollowGlyphs: greciliaeHollowGlyphs,
  },
  "greciliae-op": {
    glyphs: greciliaeOpGlyphs,
    holeGlyphs: greciliaeOpHoleGlyphs,
    hollowGlyphs: greciliaeOpHollowGlyphs,
  },
  gregorio: {
    glyphs: gregorioGlyphs,
    holeGlyphs: gregorioHoleGlyphs,
    hollowGlyphs: gregorioHollowGlyphs,
  },
  "gregorio-op": {
    glyphs: gregorioOpGlyphs,
    holeGlyphs: gregorioOpHoleGlyphs,
    hollowGlyphs: gregorioOpHollowGlyphs,
  },
  granapadano: {
    glyphs: granapadanoGlyphs,
    holeGlyphs: granapadanoHoleGlyphs,
    hollowGlyphs: granapadanoHollowGlyphs,
  },
  "granapadano-op": {
    glyphs: granapadanoOpGlyphs,
    holeGlyphs: granapadanoOpHoleGlyphs,
    hollowGlyphs: granapadanoOpHollowGlyphs,
  },
};

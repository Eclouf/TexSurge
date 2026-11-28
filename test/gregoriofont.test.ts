import { describe, it } from "vitest";
import assert from "node:assert";
import * as Drawing from "../src/Exsurge.Drawing.js";
import { Gabc } from "../src/Exsurge.Gabc.js";
import * as Chant from "../src/Exsurge.Chant.js";
import { Glyphs } from "../src/Exsurge.Glyphs.js";
import { GlyphCode } from "../src/Exsurge.Drawing.js";
import { gregorioFontTables } from "../src/gregorioFonts/index.js";

var font = {
  unitsPerEm: 1000,
  layout: function(text: string) {
    return { advanceWidth: 500 * text.length, bbox: { minX: 0, maxY: 700, height: 900 } };
  }
};

var gabc = "(c1) a(f) b(g) , c(h)";

function layout(
  setup?: (ctxt: Drawing.ChantContext) => void,
  source = gabc
) {
  var ctxt = new Drawing.ChantContext();
  ctxt.setFont("serif", 16, {}, { Regular: font });
  if (setup) setup(ctxt);
  var score = new Chant.ChantScore(ctxt, Gabc.createMappingsFromSource(ctxt, source));
  score.performLayout(ctxt);
  score.layoutChantLines(ctxt, 400);
  return { ctxt: ctxt, score: score };
}

function defPath(svg: string, id: string): string {
  // the def id may carry a GregorioTeX font prefix ("gregorio|Punctum…")
  var m = svg.match(new RegExp('<g id="[^"]*' + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"[^>]*>[\\s\\S]*?<path[^>]*d="([^"]+)"'));
  assert(m, "no def for " + id);
  return m![1];
}

describe("gregorioFonts tables (P9)", function() {
  it("exposes the six TeX font specs", function() {
    for (const spec of [
      "greciliae",
      "greciliae-op",
      "gregorio",
      "gregorio-op",
      "granapadano",
      "granapadano-op"
    ]) {
      const t = gregorioFontTables[spec];
      assert(t, spec);
      assert(t.glyphs[GlyphCode.PunctumQuadratum], spec + " punctum");
      assert(t.holeGlyphs, spec + " hole table");
      assert(t.hollowGlyphs, spec + " hollow table");
    }
  });

  it("font glyphs carry valid bounds/origin/path data", function() {
    const g = gregorioFontTables.gregorio.glyphs[GlyphCode.PunctumQuadratum]!;
    assert(g.paths[0].data.length > 20);
    assert(g.bounds.width > 0 && g.bounds.height > 0);
    assert(g.origin.x >= 0 && g.origin.y >= 0);
    assert(g.paths[0].data.startsWith("M"));
  });
});

describe("gregorio.gregorioFont (P9)", function() {
  it("rejects unknown font specs", function() {
    var ctxt = new Drawing.ChantContext();
    assert.throws(function() {
      ctxt.gregorio.gregorioFont = "comic-sans";
    });
    ctxt.gregorio.gregorioFont = "gregorio";
    assert.equal(ctxt.gregorioFont, "gregorio");
    ctxt.gregorio.gregorioFont = undefined;
    assert.equal(ctxt.gregorioFont, undefined);
  });

  it("is unset by default (JS glyphs)", function() {
    var { ctxt } = layout();
    assert.equal(ctxt.gregorioFont, undefined);
    assert.equal(
      Drawing.gregorioGlyph(ctxt, GlyphCode.PunctumQuadratum),
      Glyphs.PunctumQuadratum
    );
  });

  it("draws the font's punctum when gregorioFont is set", function() {
    var control = layout();
    var svgControl = control.score.createSvg(control.ctxt);
    var dControl = defPath(svgControl, "PunctumQuadratum");

    var { score, ctxt } = layout(function(c) {
      c.gregorio.gregorioFont = "gregorio";
    });
    var svg = score.createSvg(ctxt);
    var dFont = defPath(svg, "PunctumQuadratum");
    assert.notEqual(dFont, dControl);
    // the three gregorio styles produce three different puncta
    var { score: s2, ctxt: c2 } = layout(function(c) {
      c.gregorio.gregorioFont = "granapadano";
    });
    var dGran = defPath(s2.createSvg(c2), "PunctumQuadratum");
    assert.notEqual(dGran, dFont);
    assert.notEqual(dGran, dControl);
  });

  it("switching gregorioFont on a laid-out score redraws with the new font", function() {
    // defs are shared per glyphId: the font spec must be part of it, or a
    // font set after the first layout keeps the JS outlines forever
    var ctxt = new Drawing.ChantContext();
    ctxt.setFont("serif", 16, {}, { Regular: font });
    var score = new Chant.ChantScore(ctxt, Gabc.createMappingsFromSource(ctxt, gabc));
    score.performLayout(ctxt);
    score.layoutChantLines(ctxt, 400);
    var dJs = defPath(score.createSvg(ctxt), "PunctumQuadratum");

    ctxt.gregorio.gregorioFont = "gregorio";
    ctxt.invalidateNotationLayout();
    score.performLayout(ctxt);
    score.layoutChantLines(ctxt, 400);
    // the font's outlines live under a font-prefixed def id
    var svgFont = score.createSvg(ctxt);
    var dFont = defPath(svgFont, "gregorio|PunctumQuadratum");
    assert.notEqual(dFont, dJs);
    assert(svgFont.indexOf('xlink:href="#gregorio|PunctumQuadratum"') >= 0 ||
           svgFont.indexOf('href="#gregorio|PunctumQuadratum"') >= 0,
           "notes should reference the font's def");

    // and back to the JS outlines
    ctxt.gregorio.gregorioFont = undefined;
    ctxt.invalidateNotationLayout();
    score.performLayout(ctxt);
    score.layoutChantLines(ctxt, 400);
    var svgBack = score.createSvg(ctxt);
    assert.equal(defPath(svgBack, "PunctumQuadratum"), dJs);
    // the font's def stays in defs (unused) but must not be referenced
    assert(svgBack.indexOf('href="#gregorio|PunctumQuadratum"') < 0,
           "the font's def should not be referenced anymore");
  });

  it("keeps unmapped glyphs on the JS outlines", function() {
    var { ctxt } = layout(function(c) {
      c.gregorio.gregorioFont = "gregorio";
    });
    // podatus has no single-glyph TeX equivalent -> JS glyph kept
    assert.equal(
      Drawing.gregorioGlyph(ctxt, GlyphCode.PodatusLower),
      Glyphs.PodatusLower
    );
  });

  it("resolves cavum codes in the -hole table", function() {
    var ctxt = new Drawing.ChantContext();
    ctxt.gregorio.gregorioFont = "gregorio";
    const hole = gregorioFontTables.gregorio.holeGlyphs[GlyphCode.OriscusAsc];
    const cavum = Drawing.gregorioGlyph(ctxt, GlyphCode.OriscusAscCavum);
    if (hole) assert.equal(cavum, hole);
    else assert.notEqual(cavum, Glyphs.OriscusAscCavum);
  });

  it("resolves liquescent codes in the -hollow table", function() {
    var ctxt = new Drawing.ChantContext();
    ctxt.gregorio.gregorioFont = "gregorio";
    const hollow = gregorioFontTables.gregorio.hollowGlyphs[GlyphCode.StrophaLiquescent];
    const g = Drawing.gregorioGlyph(ctxt, GlyphCode.StrophaLiquescent);
    if (hollow) assert.equal(g, hollow);
    else assert.notEqual(g, Glyphs.StrophaLiquescent);
  });
});

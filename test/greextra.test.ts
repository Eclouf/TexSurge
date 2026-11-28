import { describe, it } from "vitest";
import assert from "node:assert";
import * as Drawing from "../src/Exsurge.Drawing.js";
import { greextraGlyphs } from "../src/greextraGlyphs.js";
import { greextraFontUrl } from "../src/greextraFont.js";

// the text of each span, marked when it's drawn in the greextra font
var spansOf = (text: string) =>
  new Drawing.Lyric(new Drawing.ChantContext(), "<v>" + text + "</v>", Drawing.LyricType.SingleSyllable)
    .spans.map(
      (span) =>
        span.text + (span.mergedProperties["font-family"] === "greextra" ? "@greextra" : "")
    );

var greextra = (name: string) => greextraGlyphs[name as keyof typeof greextraGlyphs] + "@greextra";

describe("greextra symbols in verbatim TeX (P9)", function() {
  it("draws \\greextra{Name} and Gregorio's \\gre* commands in the greextra font", function() {
    assert.deepEqual(spansOf("\\greextra{Dagger}"), [greextra("Dagger")]);
    assert.deepEqual(spansOf("\\grecross"), [greextra("Cross")]);
    assert.deepEqual(spansOf("\\grealtcross"), [greextra("Cross.alt")]);
    assert.deepEqual(spansOf("\\gothrbar"), [greextra("RWithBarGoth")]);
    assert.deepEqual(spansOf("\\gothvbar"), [greextra("VWithBarGoth")]);
  });

  it("matches command names regardless of case, like TeX", function() {
    assert.deepEqual(spansOf("\\GreDagger"), [greextra("Dagger")]);
    // \let\GreStar\gresixstar in gregoriotex-symbols.tex
    assert.deepEqual(spansOf("\\GreStar"), [greextra("StarSix")]);
  });

  it("draws the barred-letter symbols", function() {
    assert.deepEqual(spansOf("\\greABar"), [greextra("ABar")]);
    assert.deepEqual(spansOf("\\greRBarSC"), [greextra("RBarSC")]);
    assert.deepEqual(spansOf("\\greVBarCaptionSlant"), [greextra("VBarCaptionSlant")]);
    // TeX maps greABarAlt to RBar.alt as well
    assert.deepEqual(spansOf("\\greABarAlt"), [greextra("RBar.alt")]);
  });

  it("ignores the size argument of the sized symbols", function() {
    assert.deepEqual(spansOf("\\greLineTwo{12}"), [greextra("Line2")]);
    assert.deepEqual(spansOf("\\greOrnamentOne{8}"), [greextra("Drawing1")]);
  });

  it("picks separator lines and ornaments by their first argument", function() {
    assert.deepEqual(spansOf("\\greseparator{3}{10}"), [greextra("Line3")]);
    assert.deepEqual(spansOf("\\greornamentation{2}{10}"), [greextra("Drawing2")]);
  });

  it("drops commands that name no greextra symbol", function() {
    assert.deepEqual(spansOf("a\\grefoo b"), ["a", " b"]);
  });

  it("embeds the greextra font as a base64 data URI that is a TrueType font", function() {
    var fontUrl = greextraFontUrl;
    assert(fontUrl.indexOf("data:font/ttf;base64,") === 0);
    var bytes = Buffer.from(fontUrl.slice("data:font/ttf;base64,".length), "base64");
    // a TrueType font starts with the sfnt version 0x00010000
    assert.deepEqual([bytes[0], bytes[1], bytes[2], bytes[3]], [0, 1, 0, 0]);
  });
});

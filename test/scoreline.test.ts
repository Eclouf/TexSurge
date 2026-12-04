import { describe, it } from "vitest";
import assert from "node:assert";
import * as Chant from "../src/Exsurge.Chant.js";
import * as Drawing from "../src/Exsurge.Drawing.js";
import * as Signs from "../src/Exsurge.Chant.Signs.js";
import { Gabc } from "../src/Exsurge.Gabc.js";
import type { Neume } from "../src/Exsurge.Chant.Neumes.js";
import { texLengthToStaffIntervals } from "../src/texLengths.js";
import { gregall } from "../src/nabc/gregall.js";

// stands in for a fontkit font so that lyrics have widths
var font = {
  unitsPerEm: 1000,
  layout: function(text: string) {
    return { advanceWidth: 500 * text.length, bbox: { minX: 0, maxY: 700, height: 900 } };
  }
};

// enough notes to need several lines at a narrow width
var gabc = "(c1) a(f) b(g) , c(h) d(i) e(j) f(k) g(l) a(m) b(n) , c(o)";

function layout(
  setup?: (ctxt: Drawing.ChantContext) => void,
  source = gabc,
  width = 150,
  useDropCap = false
) {
  var ctxt = new Drawing.ChantContext();
  ctxt.setFont('serif', 16, {}, { Regular: font });
  if (setup) setup(ctxt);
  var score = new Chant.ChantScore(ctxt, Gabc.createMappingsFromSource(ctxt, source), useDropCap);
  score.performLayout(ctxt);
  score.layoutChantLines(ctxt, width);
  return { ctxt: ctxt, score: score };
}

describe("changeNextScoreLineDim (P8)", function() {
  it("rejects distance names TeX doesn't allow", function() {
    var ctxt = new Drawing.ChantContext();
    assert.throws(function() {
      ctxt.gregorio.changeNextScoreLineDim(1, "interglyphspace", 1);
    });
    assert.throws(function() {
      ctxt.gregorio.changeNextScoreLineDim(1, "spaceabovelines", "bogus");
    });
  });

  it("sets per-line distances consumed by the next score only", function() {
    var control = layout();
    assert(control.score.lines.length >= 2);

    var { ctxt, score } = layout(function(c) {
      c.gregorio.changeNextScoreLineDim(2, "spaceabovelines", "0.91152cm"); // ≈ 3 staff intervals
      c.gregorio.changeNextScoreLineDim(2, "spacelinestext", 4);
      c.gregorio.changeNextScoreLineDim(1, "spacebeneathtext", 2);
    });
    assert.equal(ctxt.pendingScoreLineDims, undefined); // consumed
    assert(score.lines.length >= 2);
    assert(
      Math.abs(
        score.lines[1].spaceAboveLines! -
          texLengthToStaffIntervals("0.91152cm")!
      ) < 1e-9
    );
    assert.equal(score.lines[1].spaceLinesText, 4);
    assert.equal(score.lines[0].spaceBeneathText, 2);
    assert.equal(score.lines[0].spaceAboveLines, undefined);
    // the second line's top margin is bigger: its staff sits lower
    assert(score.lines[1].bounds.y > control.score.lines[1].bounds.y);
    // and the first line is taller below its content
    assert(score.lines[0].bounds.height > control.score.lines[0].bounds.height);
  });

  it("doesn't leak into a second score", function() {
    var { ctxt } = layout(function(c) {
      c.gregorio.changeNextScoreLineDim(1, "spaceabovelines", 6);
    });
    var score2 = new Chant.ChantScore(
      ctxt,
      Gabc.createMappingsFromSource(ctxt, gabc),
      false
    );
    score2.performLayout(ctxt);
    score2.layoutChantLines(ctxt, 150);
    assert.equal(score2.lineDims, undefined);
    assert.equal(score2.lines[0].spaceAboveLines, undefined);
  });

  it("global changeDim reaches the layout of every line", function() {
    // a single note on the staff: nothing above it absorbs the top margin
    // (minSpaceAboveStaff is a minimum, like TeX's space above the lines)
    var base = layout(undefined, "(c1) a", 400);
    var si = base.ctxt.staffInterval;
    var h0 = base.score.lines[0].bounds.height;
    var lyric0 = base.score.lines[0].lyricLineBaseline;

    // spaceabovelines: the margin above the staff grows
    var above = layout(function(c) {
      c.gregorio.changeDim("spaceabovelines", 4); // default 2
    }, "(c1) a", 400);
    assert(
      Math.abs(above.score.lines[0].bounds.height - h0 - 2 * si) < 1e-6,
      "spaceabovelines didn't grow the line by 2 staff intervals"
    );

    // spacelinestext: the lyrics baselines move down by the delta
    var below = layout(function(c) {
      c.gregorio.changeDim("spacelinestext", 3); // default 1
    }, "(c1) a", 400);
    assert(
      Math.abs(below.score.lines[0].lyricLineBaseline - lyric0 - 2 * si) < 1e-6,
      "spacelinestext didn't move the lyric baseline by 2 staff intervals"
    );

    // spacebeneathtext: a margin beneath the text below the staff
    var beneath = layout(function(c) {
      c.gregorio.changeDim("spacebeneathtext", 2); // default 0
    }, "(c1) a", 400);
    assert(
      Math.abs(beneath.score.lines[0].bounds.height - h0 - 2 * si) < 1e-6,
      "spacebeneathtext didn't grow the line by 2 staff intervals"
    );
  });

  it("a per-line dim overrides the global distance for its line only", function() {
    var globalOnly = layout(function(c) {
      c.gregorio.changeDim("spaceabovelines", 1);
    }, "(c1) a", 400);
    var si = globalOnly.ctxt.staffInterval;
    var mixed = layout(function(c) {
      c.gregorio.changeDim("spaceabovelines", 1);
      c.gregorio.changeNextScoreLineDim(1, "spaceabovelines", 5);
    }, "(c1) a", 400);
    assert.equal(mixed.score.lines[0].spaceAboveLines, 5);
    // the line's top margin is 4 staff intervals larger than with the
    // global value alone
    assert(
      Math.abs(
        mixed.score.lines[0].bounds.height -
          globalOnly.score.lines[0].bounds.height -
          4 * si
      ) < 1e-6
    );
  });
});

describe("neume space distances (P4c)", function() {
  // the x distance between the origins of the first two punctum neumes of
  // the rendered svg (same glyph, so same width: the difference isolates
  // the space between them)
  function punctumGap(source: string, setup?: (ctxt: Drawing.ChantContext) => void) {
    var { score, ctxt } = layout(setup, source);
    var svg = score.createSvg(ctxt);
    var xs: number[] = [];
    var re = /ChantNotationElement Punctum" transform="translate\(([-\d.]+)/g;
    var m;
    while ((m = re.exec(svg))) xs.push(parseFloat(m[1]));
    assert(xs.length >= 2, "expected at least two puncta in " + source);
    return xs[1] - xs[0];
  }
  var neumeGap = punctumGap;

  it("uses the named distances for the default multipliers", function() {
    var ctxt = new Drawing.ChantContext();
    ctxt.setFont('serif', 16, {}, { Regular: font });
    var si = ctxt.staffInterval;
    // "/" is interelementspace, "//" is largerspace, " " is glyphspace
    var gapSlash = neumeGap("(c1) a(f/b)");
    var gapDouble = neumeGap("(c1) a(f//g)");
    var gapSpace = neumeGap("(c1) a(f g)");
    var dElement = ctxt.gregorio.distance("interelementspace")!;
    var dLarger = ctxt.gregorio.distance("largerspace")!;
    var dGlyph = ctxt.gregorio.distance("glyphspace")!;
    // the gaps differ by the staff-interval difference of the distances
    // (the note widths are the same in all three)
    assert(Math.abs(gapDouble - gapSlash - si * (dLarger - dElement)) < 0.5);
    assert(Math.abs(gapSpace - gapSlash - si * (dGlyph - dElement)) < 0.5);
    // glyphspace is the widest, as in GregorioTeX
    assert(gapSpace > gapDouble && gapDouble > gapSlash);
  });

  it("changeDim reaches the neume spaces", function() {
    var before = neumeGap("(c1) a(f//g)");
    var after = neumeGap("(c1) a(f//g)", function(c) {
      c.gregorio.changeDim("largerspace", "0.21877cm"); // = glyphspace
    });
    var spaceGap = neumeGap("(c1) a(f g)");
    // "//" now takes glyphspace's width: its gap matches " "'s
    assert(Math.abs(after - spaceGap) < 0.5);
    assert(after > before);
  });

  it("a customized multiplier table keeps the old relative meaning", function() {
    var gapDefault = neumeGap("(c1) a(f/b)");
    var gapCustom = neumeGap("(c1) a(f/b)", function(c) {
      c.neumeSpaceMultipliers = { "/0": 0.5, "/!": 1, "/": 1, "//": 2, " ": 2 };
      c.neumeSpaceMultipliers["/"] = 5;
    });
    // "/" is now 5 * intraNeumeSpacing instead of interelementspace
    assert(gapCustom - gapDefault > 3);
    // and once customized, the named distances no longer apply either
    var gapCustomDim = neumeGap("(c1) a(f//g)", function(c) {
      c.neumeSpaceMultipliers["//"] = 3;
      c.gregorio.changeDim("largerspace", "5cm");
    });
    var gapCustomNoDim = neumeGap("(c1) a(f//g)", function(c) {
      c.neumeSpaceMultipliers["//"] = 3;
    });
    assert(Math.abs(gapCustomDim - gapCustomNoDim) < 0.5);
  });

  it("/ [n] multiplies interelementspace, /// is // + /", function() {
    var gapSlash = neumeGap("(c1) a(f/b)");
    var gapAdHoc2 = neumeGap("(c1) a(f/[2]g)");
    var ctxt = new Drawing.ChantContext();
    var si = ctxt.staffInterval;
    var dElement = ctxt.gregorio.distance("interelementspace")!;
    // /[2] = 2 * interelementspace of trailing space
    assert(Math.abs(gapAdHoc2 - gapSlash - si * dElement) < 0.5);
    // /// = // + /
    var gapTriple = neumeGap("(c1) a(f///g)");
    var dLarger = ctxt.gregorio.distance("largerspace")!;
    assert(Math.abs(gapTriple - gapSlash - si * (dLarger - dElement + dElement)) < 0.5);
    // i.e. gap("///") - gap("//") == gap("/") extra... simpler: /// = // + /
    var gapDouble = neumeGap("(c1) a(f//g)");
    assert(Math.abs(gapTriple - gapDouble - si * dElement) < 0.5);
  });
});

describe("changeGlyph (P9)", function() {
  it("draws the substituted glyph in place of the original", function() {
    var control = layout();
    var svgControl = control.score.createSvg(control.ctxt);
    assert(svgControl.indexOf('id="PunctumQuadratum"') >= 0);

    var { score, ctxt } = layout(function(c) {
      c.gregorio.changeGlyph("PunctumQuadratum", "PunctumInclinatum");
    });
    var svg = score.createSvg(ctxt);
    assert(svg.indexOf('id="PunctumInclinatum"') >= 0);
    assert.equal(svg.indexOf('id="PunctumQuadratum"'), -1);
    // and the note's glyph code is the substituted one
    var punctum = score.notes.find(
      (n) => (n as Chant.Note).glyphVisualizer
    ) as Chant.Note | undefined;
    assert(punctum);
    assert.equal(
      (punctum!.glyphVisualizer as unknown as { glyphCode: string }).glyphCode,
      "PunctumInclinatum"
    );
  });

  it("resetGlyph restores the original glyph", function() {
    var { score, ctxt } = layout(function(c) {
      c.gregorio.changeGlyph("PunctumQuadratum", "PunctumInclinatum");
      c.gregorio.resetGlyph("PunctumQuadratum");
    });
    var svg = score.createSvg(ctxt);
    assert(svg.indexOf('id="PunctumQuadratum"') >= 0);
    assert.equal(svg.indexOf('PunctumInclinatum'), -1);
  });
});

describe("slur shift distances (P11)", function() {
  // the path data of the first slur in the rendered svg
  function slurPath(source: string, setup?: (ctxt: Drawing.ChantContext) => void) {
    var { score, ctxt } = layout(setup, source, 400);
    var svg = score.createSvg(ctxt);
    var m = svg.match(/<path[^>]*d="([^"]+)"[^>]*class="slur"/) ||
            svg.match(/<path[^>]*class="slur"[^>]*d="([^"]+)"/);
    assert(m, "expected a slur path in " + source);
    return m[1];
  }
  function slurYs(source: string, setup?: (ctxt: Drawing.ChantContext) => void) {
    // path "M x y C ..." — numbers are x,y pairs
    var nums = slurPath(source, setup).match(/-?[\d.]+/g)!.map(Number);
    return nums.filter((_, i) => i % 2 === 1);
  }
  var slurSource = "(c4) a(f[oslur:0{]) b(g) c(h[oslur:0}]) d(i)";

  it("overslurshift moves the attach point of an over slur", function() {
    var ysDefault = slurYs(slurSource);
    var ysShifted = slurYs(slurSource, function(c) {
      c.gregorio.changeDim("overslurshift", "0.15cm"); // ~3x the TeX default
    });
    assert.equal(ysDefault.length, ysShifted.length);
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.15cm")! - texLengthToStaffIntervals("0.05cm")!;
    var si = ctxt.staffInterval;
    for (var i = 0; i < ysDefault.length; i++) {
      // y grows downward on the page: a raise makes the coordinate smaller
      assert(Math.abs(ysDefault[i] - ysShifted[i] - deltaSi * si) < 0.6, "y[" + i + "]");
    }
  });

  it("underslurshift moves the attach point of an under slur", function() {
    var source = "(c4) a(f[uslur:0{]) b(g) c(h[uslur:0}]) d(i)";
    var ysDefault = slurYs(source);
    var ysShifted = slurYs(source, function(c) {
      c.gregorio.changeDim("underslurshift", "0.05cm"); // 5x the TeX default
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.05cm")! - texLengthToStaffIntervals("0.01cm")!;
    var si = ctxt.staffInterval;
    for (var i = 0; i < ysDefault.length; i++) {
      // underslurshift raises the under-slur glyph toward the note: y shrinks
      assert(Math.abs(ysDefault[i] - ysShifted[i] - deltaSi * si) < 0.6, "y[" + i + "]");
    }
  });

  it("choralsignupshift moves a choral sign above its note", function() {
    var source = "(c4) a(f[cs:Q]) b(g) c(h) d(i)";
    function signY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var svg = score.createSvg(ctxt);
      // the choral sign is the <text class="choralSign"> element
      var m = svg.match(/<text[^>]*class="choralSign"[^>]*>/);
      assert(m, "no choral sign text found in svg");
      var y = m[0].match(/y="([-\d.eE+]+)"/);
      assert(y, "choral sign text has no y: " + m[0]);
      return parseFloat(y[1]);
    }
    var yDefault = signY();
    var yShifted = signY(function(c) {
      c.gregorio.changeDim("choralsignupshift", "0.15cm"); // ~3x the TeX default
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.15cm")! - texLengthToStaffIntervals("0.04556cm")!;
    var si = ctxt.staffInterval;
    // raised sign: its y shrinks by the extra shift
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("braceshift lowers an above brace", function() {
    var source = "(c4) a(f[ob:1{]g h[ob:0}]) b(f) c(g) d(h)";
    function braceYs(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var svg = score.createSvg(ctxt);
      var m = svg.match(/<path[^>]*class="brace"[^>]*d="([^"]+)"/) ||
              svg.match(/<path[^>]*d="([^"]+)"[^>]*class="brace"/);
      assert(m, "expected a brace path in svg");
      return m[1].match(/-?[\d.]+/g)!.map(Number);
    }
    var ysDefault = braceYs();
    var ysShifted = braceYs(function(c) {
      c.gregorio.changeDim("braceshift", "0.2cm"); // TeX default is 0
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi = texLengthToStaffIntervals("0.2cm")!;
    var si = ctxt.staffInterval;
    assert.equal(ysDefault.length, ysShifted.length);
    // braceshift lowers the brace: every y grows by the shift
    for (var i = 1; i < ysDefault.length; i += 2) {
      assert(Math.abs(ysShifted[i] - ysDefault[i] - deltaSi * si) < 0.6, "y[" + i + "]");
    }
  });

  it("curlybraceaccentusshift moves the accent of an accented curly brace", function() {
    var source = "(c4) a(f[ocba:1{]g h[ocba:0}]) b(f) c(g) d(h)";
    function accentY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var svg = score.createSvg(ctxt);
      var g = svg.match(/<g[^>]*class="accentedBrace"[\s\S]*?<\/g>/);
      assert(g, "expected an accentedBrace group in svg");
      var uses = g[0].match(/<use[^>]*>/g) || [];
      // the accent is the second <use> (the first is the brace glyph path? no—
      // the brace is a <path>; the accent is the <use> for AcuteAccent)
      var accent = uses[uses.length - 1];
      var y = accent.match(/y="([-\d.eE+]+)"/);
      assert(y, "accent use has no y: " + accent);
      return parseFloat(y[1]);
    }
    var yDefault = accentY();
    var yShifted = accentY(function(c) {
      c.gregorio.changeDim("curlybraceaccentusshift", "0cm"); // TeX default -0.05cm
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0cm")! - texLengthToStaffIntervals("-0.05cm")!;
    var si = ctxt.staffInterval;
    // raising the accent (0 > -0.05) shrinks its y
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("hepisema shifts move a tuned episema", function() {
    var source = "(c4) a(g_[oh:h]) b(h) c(i) d(j)";
    function episemaY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var svg = score.createSvg(ctxt);
      var m = svg.match(/<rect[^>]*class="horizontalEpisema"[^>]*>/);
      assert(m, "expected a horizontalEpisema rect in svg");
      var y = m[0].match(/y="([-\d.eE+]+)"/);
      assert(y, "episema rect has no y: " + m[0]);
      return parseFloat(y[1]);
    }
    var yDefault = episemaY();
    var yShifted = episemaY(function(c) {
      c.gregorio.changeDim("overhepisemahighshift", "0.2cm"); // TeX default 0.10066cm
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.2cm")! - texLengthToStaffIntervals("0.10066cm")!;
    var si = ctxt.staffInterval;
    // a bigger high shift raises the episema: its y shrinks
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("abovelinestextraise raises the above-lines text", function() {
    var source = "(c4) a([alt:foo]g) b(h) c(i) d(j)";
    function altY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var svg = score.createSvg(ctxt);
      var m = svg.match(/<text[^>]*class="aboveLinesText"[^>]*>/);
      assert(m, "no aboveLinesText found in svg");
      var y = m[0].match(/y="([-\d.eE+]+)"/);
      assert(y, "above-lines text has no y: " + m[0]);
      return parseFloat(y[1]);
    }
    var yDefault = altY(function(c) {
      c.gregorio.changeDim("abovelinestextraise", "0cm");
    });
    var yShifted = altY(function(c) {
      c.gregorio.changeDim("abovelinestextraise", "0.1cm");
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.1cm")! - texLengthToStaffIntervals("0cm")!;
    var si = ctxt.staffInterval;
    // a bigger extra raise lifts the text: its y shrinks
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("annotationraise raises the annotation beside a drop cap", function() {
    var source = "(c4) a(f) b(g) c(h) d(i) e(j)";
    function annotationY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400, true);
      score.annotation = new Drawing.Annotation(ctxt, "Ps.");
      score.performLayout(ctxt);
      score.layoutChantLines(ctxt, 400);
      assert(score.annotation, "no annotation");
      return score.annotation!.bounds.y;
    }
    var yDefault = annotationY(function(c) {
      c.gregorio.changeDim("annotationraise", "0cm");
    });
    var yShifted = annotationY(function(c) {
      c.gregorio.changeDim("annotationraise", "0.1cm");
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi = texLengthToStaffIntervals("0.1cm")! - texLengthToStaffIntervals("0cm")!;
    var si = ctxt.staffInterval;
    // a raise makes the annotation's top y smaller
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("annotationraise lowers the annotation by TeX's default, with or without a drop cap", function() {
    var source = "a(f) b(g) c(h) d(i) e(j)";
    function annotationY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400, false);
      score.annotation = new Drawing.Annotation(ctxt, "Ps.");
      score.performLayout(ctxt);
      score.layoutChantLines(ctxt, 400);
      assert(score.annotation, "no annotation");
      return score.annotation!.bounds.y;
    }
    var ctxt = new Drawing.ChantContext();
    var si = ctxt.staffInterval;
    var texDefault = texLengthToStaffIntervals("-0.2cm")!;
    // GregorioTeX's default annotationraise is -0.2cm: the annotation sits
    // lower than with no raise at all
    var yDefault = annotationY();
    var yNone = annotationY(function(c) {
      c.gregorio.changeDim("annotationraise", "0cm");
    });
    assert(Math.abs(yDefault - yNone + texDefault * si) < 0.6);
    // and a raise still moves it up without a drop cap
    var yShifted = annotationY(function(c) {
      c.gregorio.changeDim("annotationraise", "0.1cm");
    });
    var deltaSi =
      texLengthToStaffIntervals("0.1cm")! - texLengthToStaffIntervals("-0.2cm")!;
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("manualinitialwidth reserves the drop cap's width", function() {
    var source = "(c4) a(f) b(g) c(h) d(i) e(j)";
    function staffLeft(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score } = layout(setup, source, 400, true);
      assert(score.dropCap, "no drop cap");
      return score.lines[0].staffLeft;
    }
    var leftDefault = staffLeft();
    var leftManual = staffLeft(function(c) {
      c.gregorio.changeDim("manualinitialwidth", "0.5cm");
    });
    var ctxt = new Drawing.ChantContext();
    var manualSi = texLengthToStaffIntervals("0.5cm")!;
    // staffLeft = initial width + 2*padding; only the width term changes
    var { score: probe } = layout(undefined, source, 400, true);
    var padding2 =
      leftDefault - probe.dropCap!.bounds.width;
    assert(Math.abs(leftManual - (manualSi * ctxt.staffInterval + padding2)) < 0.6);
  });

  it("nabcinterelementspace and nabclargerspace widen NABC neumes", function() {
    var ctxt = new Drawing.ChantContext();
    var si = ctxt.staffInterval;
    function nabcWidth(source: string, setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score } = layout(function(c) {
        c.nabcFonts = [gregall];
        if (setup) setup(c);
      }, source, 400);
      var nabc = score.notations[0].nabcNeumes![0];
      assert(nabc, "no NABC neume in " + source);
      return nabc.bounds.width;
    }
    // "vi/vi" has one inter-element space, "vi//vi" a larger one
    var wDefault = nabcWidth("nabc-lines: 1;\n%%\n(c4) a(f|vi/vi) b(g) (::)");
    var wShifted = nabcWidth("nabc-lines: 1;\n%%\n(c4) a(f|vi/vi) b(g) (::)", function(c) {
      c.gregorio.changeDim("nabcinterelementspace", "0.2cm"); // TeX default 0.06927cm
    });
    var deltaSi =
      texLengthToStaffIntervals("0.2cm")! - texLengthToStaffIntervals("0.06927cm")!;
    assert(Math.abs(wShifted - wDefault - deltaSi * si) < 0.6);

    var lDefault = nabcWidth("nabc-lines: 1;\n%%\n(c4) a(f|vi//vi) b(g) (::)");
    var lShifted = nabcWidth("nabc-lines: 1;\n%%\n(c4) a(f|vi//vi) b(g) (::)", function(c) {
      c.gregorio.changeDim("nabclargerspace", "0.25cm"); // TeX default 0.10938cm
    });
    var lDeltaSi =
      texLengthToStaffIntervals("0.25cm")! - texLengthToStaffIntervals("0.10938cm")!;
    assert(Math.abs(lShifted - lDefault - lDeltaSi * si) < 0.6);
  });

  it("clefflatspace sets the gap between a clef and its flat", function() {
    var source = "(fb3) a(ghd) b(dfd) (::)";
    function flatX(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var svg = score.createSvg(ctxt);
      var m = svg.match(/<use[^>]*xlink:href="#Flat"[^>]*>/);
      assert(m, "no Flat glyph in svg");
      // \s before x=: source-index="…" also ends in x="…"
      var x = m[0].match(/\sx="([-\d.eE+]+)"/);
      assert(x, "Flat use has no x: " + m[0]);
      return parseFloat(x[1]);
    }
    var xDefault = flatX();
    var xShifted = flatX(function(c) {
      c.gregorio.changeDim("clefflatspace", "0.15cm"); // TeX default 0.05469cm
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.15cm")! - texLengthToStaffIntervals("0.05469cm")!;
    var si = ctxt.staffInterval;
    // a bigger clef-flat space pushes the flat right
    assert(Math.abs(xShifted - xDefault - deltaSi * si) < 0.6);
  });
});

describe("sign and initial distances (P12a)", function() {
  function eachNote(score: Chant.ChantScore, fn: (note: Chant.Note) => void) {
    score.notations.forEach(function(notation) {
      var notes = (notation as unknown as { notes?: Chant.Note[] }).notes;
      if (notes) notes.forEach(fn);
    });
  }

  it("raresignshift raises rare signs (accents)", function() {
    var source = "(c4) a(gr1) b(g) c(h) d(i)";
    function accentY(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score } = layout(setup, source, 400);
      var y = NaN;
      eachNote(score, function(note) {
        if (note.accent) y = note.accent.bounds.y;
      });
      assert(!Number.isNaN(y), "no accent found");
      return y;
    }
    var yDefault = accentY();
    var yShifted = accentY(function(c) {
      c.gregorio.changeDim("raresignshift", "0.3cm"); // TeX default 0.18302cm
    });
    var ctxt = new Drawing.ChantContext();
    var deltaSi =
      texLengthToStaffIntervals("0.3cm")! - texLengthToStaffIntervals("0.18302cm")!;
    var si = ctxt.staffInterval;
    // a bigger raresignshift raises the sign: its y shrinks
    assert(Math.abs(yDefault - yShifted - deltaSi * si) < 0.6);
  });

  it("vepisema shifts move an ictus, on or off a staff line", function() {
    var source = "(c4) a(g') b(h') c(i') d(j') e(k') f(l')";
    function ictusData(setup?: (ctxt: Drawing.ChantContext) => void) {
      var { score, ctxt } = layout(setup, source, 400);
      var out: { y: number; dim: string; tex: string }[] = [];
      eachNote(score, function(note) {
        var ictus = note.ictus;
        if (!ictus) return;
        var hint = ictus.positionHint || Drawing.MarkingPositionHint.Below;
        var sp =
          note.staffPosition + (hint === Drawing.MarkingPositionHint.Above ? 1 : -1);
        var onLine =
          sp % 2 !== 0 &&
          (Math.abs(ctxt.convertStaffPositionToSymmetric(sp)) < ctxt.staffLineCount ||
            (note.neume?.ledgerLines || []).some(
              function(line) {
                return line.staffPosition === sp;
              }
            ));
        out.push({
          y: ictus.bounds.y,
          dim: onLine ? "vepisemahighshift" : "vepisemalowshift",
          tex: onLine ? "0.06634cm" : "-0.01262cm"
        });
      });
      return { out: out, ctxt: ctxt };
    }
    var base = ictusData();
    assert(base.out.length >= 2, "expected several ictuses, got " + base.out.length);
    var si = base.ctxt.staffInterval;
    var dims = Array.from(new Set(base.out.map(function(info) { return info.dim; })));
    assert.equal(dims.length, 2, "expected both on-line and off-line ictuses: " + dims);
    dims.forEach(function(dim) {
      var tex = dim === "vepisemahighshift" ? "0.06634cm" : "-0.01262cm";
      var shifted = ictusData(function(c) {
        c.gregorio.changeDim(dim, "0cm");
      });
      var deltaSi = texLengthToStaffIntervals("0cm")! - texLengthToStaffIntervals(tex)!;
      base.out.forEach(function(info, i) {
        if (info.dim !== dim) return;
        // bounds.y -= delta * staffInterval
        assert(Math.abs(info.y - shifted.out[i].y - deltaSi * si) < 0.6, dim);
      });
    });
  });

  it("minimalinitialwidth floors the automatic drop cap width", function() {
    var source = "(c4) a(f) b(g) c(h) d(i) e(j)";
    var probe = layout(undefined, source, 400, true);
    assert(probe.score.dropCap, "no drop cap");
    var dropWidth = probe.score.dropCap!.bounds.width;
    var leftDefault = probe.score.lines[0].staffLeft;
    var padding2 = leftDefault - dropWidth;

    // below the drop cap's width: no effect
    var small = layout(function(c) {
      c.gregorio.changeDim("minimalinitialwidth", 10 / c.staffInterval);
    }, source, 400, true);
    assert(Math.abs(small.score.lines[0].staffLeft - leftDefault) < 0.6);

    // above it: the floor binds (manualinitialwidth still wins, as in TeX)
    var target = Math.ceil(dropWidth) + 20;
    var shifted = layout(function(c) {
      c.gregorio.changeDim("minimalinitialwidth", target / c.staffInterval);
    }, source, 400, true);
    assert(Math.abs(shifted.score.lines[0].staffLeft - (target + padding2)) < 0.6);
  });
});

describe("bar distances (P12b)", function() {
  // the distance from the right of the notation before the first divider to
  // the left of the next one: both bar@* deviations land inside it
  function barSpan(source: string, setup?: (ctxt: Drawing.ChantContext) => void) {
    var { score, ctxt } = layout(setup, source, 600);
    var notations = score.notations;
    var i = notations.findIndex(function(n) { return n.isDivider; });
    assert(i > 0, "no divider in " + source);
    var bar = notations[i];
    var prev = notations[i - 1];
    var next = notations.slice(i + 1).find(function(n) {
      return !(n instanceof Chant.TextOnly);
    })!;
    return { span: next.bounds.x - prev.bounds.right(), ctxt: ctxt };
  }

  it("bar@*standalone@notext pads both sides of a bar without lyrics", function() {
    var source = "(c4) a(g) b(h) (,) c(i) d(j)";
    var base = barSpan(source);
    var si = base.ctxt.staffInterval;
    var moved = barSpan(source, function(c) {
      c.gregorio.changeDim("bar@virgula@standalone@notext", "0.5cm");
    });
    var deltaSi =
      texLengthToStaffIntervals("0.5cm")! - texLengthToStaffIntervals("0.2cm")!;
    // the deviation from TeX's default is added on each side of the bar
    assert(Math.abs(moved.span - base.span - 2 * deltaSi * si) < 0.6);
    // the @text variant doesn't apply to a bar without lyrics
    var other = barSpan(source, function(c) {
      c.gregorio.changeDim("bar@virgula@standalone@text", "0.5cm");
    });
    assert(Math.abs(other.span - base.span) < 0.6);
  });

  it("bar@*standalone@text applies to a bar with lyrics", function() {
    var ctxt = new Drawing.ChantContext();
    var bar = new Signs.QuarterBar();
    bar.lyrics.push({} as Drawing.Lyric);
    assert.equal(Signs.barSpaceDistanceName(ctxt, bar), "bar@virgula@standalone@text");
    bar.lyrics = [];
    assert.equal(Signs.barSpaceDistanceName(ctxt, bar), "bar@virgula@standalone@notext");
    // parenthesized bars use the paren distances, whatever the bar type
    var paren = new Signs.Virgula(false, false);
    paren.parenthesized = true;
    assert.equal(Signs.barSpaceDistanceName(ctxt, paren), "bar@virgulaparen@standalone@notext");
    // the other bar types map to their own distances
    assert.equal(Signs.barSpaceDistanceName(ctxt, new Signs.DivisioMinimis()), "bar@minimis@standalone@notext");
    assert.equal(Signs.barSpaceDistanceName(ctxt, new Signs.HalfBar()), "bar@minima@standalone@notext");
    assert.equal(Signs.barSpaceDistanceName(ctxt, new Signs.FullBar()), "bar@maior@standalone@notext");
    assert.equal(Signs.barSpaceDistanceName(ctxt, new Signs.DominicanBar(1)), "bar@dominican@standalone@notext");
    assert.equal(Signs.barSpaceDistanceName(ctxt, new Signs.DoubleBar()), "bar@finalis@standalone@notext");
    // the insertion cursor isn't a bar
    assert.equal(Signs.barSpaceDistanceName(ctxt, new Signs.InsertionCursor()), undefined);
    // barSpacing only accepts TeX's two algorithms
    assert.throws(function() {
      ctxt.gregorio.barSpacing = "bogus" as "new";
    });
  });

  it("gregorio.barSpacing = \"old\" uses the plain bar@* distances", function() {
    var source = "(c4) a(g) b(h) (,) c(i) d(j)";
    var base = barSpan(source);
    var si = base.ctxt.staffInterval;
    var moved = barSpan(source, function(c) {
      c.gregorio.barSpacing = "old";
      c.gregorio.changeDim("bar@virgula", "0.5cm");
    });
    var deltaSi =
      texLengthToStaffIntervals("0.5cm")! -
      texLengthToStaffIntervals("0.1823cm plus 0.22787cm minus 0.00469cm")!;
    assert(Math.abs(moved.span - base.span - 2 * deltaSi * si) < 0.6);
    // the new-mode distance no longer applies
    var other = barSpan(source, function(c) {
      c.gregorio.barSpacing = "old";
      c.gregorio.changeDim("bar@virgula@standalone@notext", "0.5cm");
    });
    assert(Math.abs(other.span - base.span) < 0.6);
  });
});

describe("composite glyph distances (P12c)", function() {
  // the y of the first [[ ]] bracket of the score
  function bracketY(
    source: string,
    setup?: (ctxt: Drawing.ChantContext) => void
  ) {
    var { score, ctxt } = layout(setup, source, 400);
    var y = NaN;
    score.notations.forEach(function(notation) {
      ((notation as unknown as { visualizers?: { constructor: { name: string }; bounds: { y: number } }[] })
        .visualizers || []).forEach(function(v) {
        if (v.constructor.name === "NoteBracket" && Number.isNaN(y)) y = v.bounds.y;
      });
    });
    assert(!Number.isNaN(y), "no bracket in " + source);
    return { y: y, ctxt: ctxt };
  }

  it("bracketupshift raises a bracket on a staff line or below the staff", function() {
    var source = "(c4) a(b[[c]]d) e(f) g(h)";
    var base = bracketY(source);
    var si = base.ctxt.staffInterval;
    var moved = bracketY(source, function(c) {
      c.gregorio.changeDim("bracketupshift", "0.5cm"); // TeX default 0.03cm
    });
    var deltaSi =
      texLengthToStaffIntervals("0.5cm")! - texLengthToStaffIntervals("0.03cm")!;
    // bounds.y = -staffPosition * staffInterval, and the shift adds to it
    assert(Math.abs(moved.y - base.y + deltaSi * si) < 0.6);
    // a bracket in a space takes bracketdownshift instead
    var still = bracketY("(c4) a(b[[e]]f) g(h) i(j)", function(c) {
      c.gregorio.changeDim("bracketupshift", "0.5cm");
    });
    var baseSpace = bracketY("(c4) a(b[[e]]f) g(h) i(j)");
    assert(Math.abs(still.y - baseSpace.y) < 0.6);
  });

  it("bracketdownshift lowers a bracket in a space", function() {
    var source = "(c4) a(b[[e]]f) g(h) i(j)";
    var base = bracketY(source);
    var si = base.ctxt.staffInterval;
    var moved = bracketY(source, function(c) {
      c.gregorio.changeDim("bracketdownshift", "0.5cm"); // TeX default 0.04cm
    });
    var deltaSi =
      texLengthToStaffIntervals("0.5cm")! - texLengthToStaffIntervals("0.04cm")!;
    assert(Math.abs(moved.y - base.y - deltaSi * si) < 0.6);
  });
});

describe("NABC distances (P12d)", function() {
  // two lines of NABC: the first above the staff (voice 0), the second below
  var nabcSource = "nabc-lines: 2;\n%%\n(c4) a(f|vi|pe) b(g|ta|cl) (::)";

  function nabcLayout(setup?: (ctxt: Drawing.ChantContext) => void) {
    var { score, ctxt } = layout(
      function(c) {
        c.nabcFonts = [gregall];
        if (setup) setup(c);
      },
      nabcSource,
      600
    );
    var baselines: number[][] = [[], []];
    score.notations.forEach(function(n) {
      ((n as any).nabcNeumes || []).forEach(function(nabc: any) {
        baselines[nabc.voice].push(nabc.baseline);
      });
    });
    assert(baselines[0].length > 0 && baselines[1].length > 0, "missing NABC voices");
    return {
      ctxt: ctxt,
      score: score,
      above: Math.min.apply(null, baselines[0]),
      below: Math.min.apply(null, baselines[1])
    };
  }

  it("abovelinesnabcraise lifts the NABC above the staff", function() {
    var base = nabcLayout();
    var si = base.ctxt.staffInterval;
    var moved = nabcLayout(function(c) {
      c.gregorio.changeDim("abovelinesnabcraise", "0.5cm"); // TeX default 0.17351cm
    });
    var deltaSi =
      texLengthToStaffIntervals("0.5cm")! - texLengthToStaffIntervals("0.17351cm")!;
    // the baseline moves up (negative y) by the deviation
    assert(Math.abs(moved.above - base.above + deltaSi * si) < 0.6);
    // the NABC below the staff is unaffected
    assert(Math.abs(moved.below - base.below) < 0.6);
  });

  it("belowlinesnabcheight lowers the NABC below the staff", function() {
    var base = nabcLayout();
    var si = base.ctxt.staffInterval;
    var moved = nabcLayout(function(c) {
      c.gregorio.changeDim("belowlinesnabcheight", "0.8cm"); // TeX default 0.6cm
    });
    var deltaSi =
      texLengthToStaffIntervals("0.8cm")! - texLengthToStaffIntervals("0.6cm")!;
    // the baseline moves down by the deviation
    assert(Math.abs(moved.below - base.below - deltaSi * si) < 0.6);
    assert(Math.abs(moved.above - base.above) < 0.6);
  });

  it("abovelinesnabcheight raises the room reserved above the staff", function() {
    var base = nabcLayout();
    var si = base.ctxt.staffInterval;
    var nbY = function(score: Chant.ChantScore) {
      return (score.lines[0] as any).notationBounds.y;
    };
    var moved = nabcLayout(function(c) {
      c.gregorio.changeDim("abovelinesnabcheight", "0.5cm"); // TeX default 0.3cm
    });
    var deltaSi =
      texLengthToStaffIntervals("0.5cm")! - texLengthToStaffIntervals("0.3cm")!;
    // the reserved height grows, so the line's top bound moves up
    assert(Math.abs(nbY(moved.score) - nbY(base.score) + deltaSi * si) < 0.6);
    // shallow NABC glyphs don't push the baseline itself
    assert(Math.abs(moved.above - base.above) < 0.6);
  });
});

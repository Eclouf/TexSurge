import { describe, it } from "vitest";
import assert from "node:assert";
import { resolveColor } from "../src/colors.js";
import { ChantContext } from "../src/Exsurge.Drawing.js";
import * as Chant from "../src/Exsurge.Chant.js";
import * as Drawing from "../src/Exsurge.Drawing.js";
import { Gabc } from "../src/Exsurge.Gabc.js";

// stands in for a fontkit font so that lyrics have widths
var font = {
  unitsPerEm: 1000,
  layout: function(text: string) {
    return { advanceWidth: 500 * text.length, bbox: { minX: 0, maxY: 700, height: 900 } };
  }
};

describe("resolveColor (P7)", function() {
  it("resolves TeX/xcolor names to CSS colors", function() {
    assert.equal(resolveColor("red"), "#ff0000");
    assert.equal(resolveColor("blue"), "#0000ff");
    assert.equal(resolveColor("darkgray"), "#a9a9a9");
  });

  it("passes through hex, rgb() and CSS names", function() {
    assert.equal(resolveColor("#abc"), "#abc");
    assert.equal(resolveColor("#e5352c"), "#e5352c");
    assert.equal(resolveColor("rgb(1,2,3)"), "rgb(1,2,3)");
    assert.equal(resolveColor("rebeccapurple"), "rebeccapurple");
    assert.equal(resolveColor("  red  "), "#ff0000");
  });
});

describe("ChantContext colors", function() {
  it("color fields resolve TeX names on assignment", function() {
    var ctxt = new ChantContext();
    ctxt.neumeLineColor = "blue";
    assert.equal(ctxt.neumeLineColor, "#0000ff");
    ctxt.staffLineColor = "#123456";
    assert.equal(ctxt.staffLineColor, "#123456");
    ctxt.dividerLineColor = "darkgray";
    assert.equal(ctxt.dividerLineColor, "#a9a9a9");
    ctxt.negativeFillColor = "white";
    assert.equal(ctxt.negativeFillColor, "#ffffff");
    ctxt.textColor = "red";
    assert.equal(ctxt.textColor, "#ff0000");
    ctxt.setRubricColor("green");
    assert.equal(ctxt.rubricColor, "#008000");
    assert.equal(ctxt.specialCharProperties.fill, "#008000");
  });

  it("gregorio accessors drive the TeX color commands", function() {
    var ctxt = new ChantContext();
    ctxt.gregorio.lineColor = "red";
    assert.equal(ctxt.staffLineColor, "#ff0000");
    ctxt.gregorio.color = "blue";
    assert.equal(ctxt.neumeLineColor, "#0000ff");
    ctxt.gregorio.textColor = "green";
    assert.equal(ctxt.textColor, "#008000");
    ctxt.gregorio.backgroundColor = "#fafafa";
    assert.equal(ctxt.backgroundColor, "#fafafa");
    assert.equal(ctxt.gregorio.lineColor, "#ff0000");
  });
});

describe("elementStyles and background (P7)", function() {
  it("elementStyles take precedence over the historical fields", function() {
    var ctxt = new ChantContext();
    ctxt.staffLineColor = "#123456";
    assert.equal(ctxt.staffLineColor, "#123456");
    ctxt.gregorio.changeStyle("staffLines", "red");
    assert.equal(ctxt.staffLineColor, "#ff0000");
    assert.equal(ctxt.staffLineColor !== "#123456", true);
    // other families are unaffected
    assert.equal(ctxt.neumeLineColor, "#000");
    ctxt.gregorio.changeStyle("neumes", { color: "blue" });
    assert.equal(ctxt.neumeLineColor, "#0000ff");
    // resetStyle falls back to the historical field
    ctxt.gregorio.resetStyle("staffLines");
    assert.equal(ctxt.staffLineColor, "#123456");
    // changeStyle merges into an existing style
    ctxt.gregorio.changeStyle("dividers", "green");
    assert.equal(ctxt.dividerLineColor, "#008000");
  });

  function svgWith(setup?: (ctxt: Drawing.ChantContext) => void) {
    var ctxt = new Drawing.ChantContext();
    ctxt.setFont('serif', 16, {}, { Regular: font });
    if (setup) setup(ctxt);
    var score = new Chant.ChantScore(
      ctxt,
      Gabc.createMappingsFromSource(ctxt, "(c1) a(f) b(g)"),
      false
    );
    score.performLayout(ctxt);
    score.layoutChantLines(ctxt, 600);
    return score.createSvg(ctxt);
  }

  it("paints no background rect by default (svg stays transparent)", function() {
    var svg = svgWith();
    assert.equal(svg.indexOf("<rect") < 0 || svg.indexOf('fill="#fff"') < 0, true);
    assert.equal(svg.indexOf("backgroundColor"), -1);
  });

  it("draws a background rect only when backgroundColor is set", function() {
    var svg = svgWith(function(ctxt) {
      ctxt.gregorio.backgroundColor = "ivory";
    });
    assert(svg.indexOf('<rect x="0" y="0"') >= 0);
    assert(svg.indexOf('fill="#fffff0"') >= 0 || svg.indexOf("ivory") >= 0);
  });
});

import { describe, it } from "vitest";
import assert from "node:assert";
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

// notes and a quarter bar (a sign)
var gabc = "(c1) a(f) b(g) , c(h) (::)";

function layout(setup?: (ctxt: Drawing.ChantContext) => void, source = gabc) {
  var ctxt = new Drawing.ChantContext();
  ctxt.setFont('serif', 16, {}, { Regular: font });
  if (setup) setup(ctxt);
  var score = new Chant.ChantScore(ctxt, Gabc.createMappingsFromSource(ctxt, source), false);
  score.performLayout(ctxt);
  score.layoutChantLines(ctxt, 600);
  return { ctxt: ctxt, score: score };
}

describe('ChantContext visibility (P6)', function() {
  it('draws staff lines, notes and signs by default', function() {
    var { ctxt, score } = layout();
    assert.equal(ctxt.staffLineVisibility, 'visible');
    assert.equal(ctxt.printNotes, true);
    assert.equal(ctxt.printSigns, true);
    var svg = score.createSvg(ctxt);
    assert(svg.indexOf('class="staffLine"') >= 0);
    assert(svg.indexOf('#Punctum') >= 0);
    assert(svg.indexOf('class="dividerLine"') >= 0);
  });

  it('staffLineVisibility leaves the staff lines out, layout unchanged', function() {
    var visible = layout().score;
    var { ctxt, score } = layout(function(c) { c.staffLineVisibility = 'invisible'; });
    var svg = score.createSvg(ctxt);
    assert.equal(svg.indexOf('staffLine') < 0 || svg.indexOf('class="staffLines"') >= 0 && svg.indexOf('staffLine"') < 0, true);
    assert.equal(svg.match(/class="staffLine"/g), null);
    // notes and signs are still drawn, at the same places
    assert(svg.indexOf('#Punctum') >= 0);
    assert(svg.indexOf('class="dividerLine"') >= 0);
    assert.deepEqual(
      score.lines.map(function(l) { return l.startingClef.bounds.x; }),
      visible.lines.map(function(l) { return l.startingClef.bounds.x; })
    );
    // phantom behaves the same for lines
    var { ctxt: ctxt2, score: score2 } = layout(function(c) { c.staffLineVisibility = 'phantom'; });
    assert.equal(score2.createSvg(ctxt2).match(/class="staffLine"/g), null);
  });

  it('printNotes false leaves note heads out but keeps their room', function() {
    var visible = layout().score;
    var { ctxt, score } = layout(function(c) { c.printNotes = false; });
    var svg = score.createSvg(ctxt);
    assert.equal(svg.match(/#Punctum/g), null);
    // staff lines and the bar (a sign) stay
    assert(svg.indexOf('class="staffLine"') >= 0);
    assert(svg.indexOf('class="dividerLine"') >= 0);
    // the layout is unchanged: same positions
    var xs = function(s: Chant.ChantScore) {
      return s.lines.map(function(l) { return l.notationsStartIndex; });
    };
    assert.deepEqual(xs(score), xs(visible));
  });

  it('printSigns false leaves signs out but keeps the notes', function() {
    var { ctxt, score } = layout(function(c) { c.printSigns = false; });
    var svg = score.createSvg(ctxt);
    assert.equal(svg.match(/class="dividerLine"/g), null);
    assert(svg.indexOf('#Punctum') >= 0);
    assert(svg.indexOf('class="staffLine"') >= 0);
  });

  it('gregorio accessors drive the same flags', function() {
    var { ctxt } = layout();
    ctxt.gregorio.staffLineVisibility = 'invisible';
    assert.equal(ctxt.staffLineVisibility, 'invisible');
    ctxt.gregorio.printNotes = false;
    assert.equal(ctxt.printNotes, false);
    ctxt.gregorio.printSigns = false;
    assert.equal(ctxt.printSigns, false);
  });
});

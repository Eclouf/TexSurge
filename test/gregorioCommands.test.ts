import { describe, it } from "vitest";
import assert from "node:assert";
import * as Chant from "../src/Exsurge.Chant.js";
import * as Drawing from "../src/Exsurge.Drawing.js";
import { Gabc } from "../src/Exsurge.Gabc.js";
import type { GregorioControls } from "../src/Exsurge.Distances.js";

// stands in for a fontkit font so that lyrics have widths
var font = {
  unitsPerEm: 1000,
  layout: function (text: string) {
    return { advanceWidth: 500 * text.length, bbox: { minX: 0, maxY: 700, height: 900 } };
  }
};

// the gabc used by site/chant.html
var gabc =
  "(c4) CHris(ffg)tus(f.) *(,) fac(fg)tus(f) est(f') pro(f) no(ghF'ED.g_e/fg)bis(f.) (;) o(f)bé(hf/gh!jj/kjk)di(jij)ens(h_g) (,) us(h!jjh)que(f.) ad(ixfiH'Gh) mor(fgf___)tem,(f.) (:) mor(ixf!hhi)tem(g) au(ixgjj//)tem(j.h!iw!jvIG'hw!ivHG) cru(fv.ff)cis.(f_c) (,) (fg!hvGF.e!g'h//fhg/hggf.) (z0::c3) V/. Prop(d)ter(d) quod(d) et(fe~) De(eh)us(h.) (,) e(h)xal(h)tá(h)vit(h) il(h)lum,(ihhe.//hih___/ihhe.) (,) (hi!kv//lvKI'jvHF.) (,) (h_g/ijh'___ jvIH'jvIH'//hvGF.) (:) et(f) de(f!h'i)dit(i) il(i)li(ih/jki/hhf.) (,) no(hf/hhh)men,(h.f!gwh!iv.hi/jhh/iih.) (;) quod(d) est(d) su(d)per(d) o(dfE'D)mne(ef) *() no(fhG'Fhhh)men.(hhf.) (,) (gxg_fgvED.fgED.fehv.hhhff//dfe/feed.) (::)";

function makeScore(ctxt: Drawing.ChantContext) {
  var score = new Chant.ChantScore(
    ctxt,
    Gabc.createMappingsFromSource(ctxt, gabc),
    true
  );
  return score;
}

// the site's updateChant()+layoutChant() path, synchronously
function relayout(score: Chant.ChantScore, ctxt: Drawing.ChantContext, width = 800) {
  score.updateNotations(ctxt);
  score.performLayout(ctxt);
  score.layoutChantLines(ctxt, width);
}

function fresh() {
  var ctxt = new Drawing.ChantContext();
  ctxt.setFont("'Crimson Text', serif", 19.2, {}, { Regular: font });
  var score = makeScore(ctxt);
  relayout(score, ctxt);
  return { ctxt, score };
}

function svgOf(score: Chant.ChantScore, ctxt: Drawing.ChantContext) {
  return score.createSvg(ctxt);
}

function assertSaneSvg(svg: string, label: string) {
  assert(!/NaN|Infinity/.test(svg), label + ": NaN/Infinity dans le SVG");
  assert(svg.indexOf("<svg") >= 0, label + ": pas de SVG");
}

describe("commandes ctxt.gregorio — rendu via le chemin du site", function () {
  it("staffSize met à jour les bounds des notations", function () {
    var { ctxt, score } = fresh();
    var before = score.notations[5].bounds.height;
    var siBefore = ctxt.staffInterval;

    ctxt.gregorio.staffSize = 20;
    relayout(score, ctxt);

    assert(Math.abs(ctxt.staffInterval - siBefore * (20 / 17)) < 1e-6, "staffInterval n'a pas suivi");
    var after = score.notations[5].bounds.height;
    // la hauteur d'une notation doit suivre l'intervalle de portée
    assert(
      Math.abs(after - before * (20 / 17)) < 1e-6,
      "bounds de notation non mises à jour : " + before + " → " + after +
        " (attendu ×" + (20 / 17) + ")"
    );
    assertSaneSvg(svgOf(score, ctxt), "staffSize=20");
  });

  it("changeDim sur une distance liée change réellement l'espacement", function () {
    // à largeur fixe, plus d'espace entre syllabes ⇒ plus de lignes ⇒ plus haut
    var control = fresh();
    var h0 = control.score.bounds.height;
    var { ctxt, score } = fresh();
    ctxt.gregorio.changeDim("intersyllablespacenotes", 5);
    relayout(score, ctxt);
    assert(
      Math.abs(score.bounds.height - h0) > 1,
      "hauteur inchangée : " + h0 + " → " + score.bounds.height
    );
    assertSaneSvg(svgOf(score, ctxt), "changeDim intersyllablespacenotes=5");
  });

  it("staffSize=17 puis retour à 17 restaure le rendu", function () {
    var { ctxt, score } = fresh();
    var h0 = score.bounds.height;
    var b0 = score.notations[5].bounds.height;
    ctxt.gregorio.staffSize = 20;
    relayout(score, ctxt);
    var h20 = score.bounds.height;
    ctxt.gregorio.staffSize = 17;
    relayout(score, ctxt);
    assert(h20 !== h0, "staffSize=20 n'a rien changé");
    assert(Math.abs(score.bounds.height - h0) < 1e-6, "retour à 17 : hauteur non identique");
    assert(Math.abs(score.notations[5].bounds.height - b0) < 1e-6, "retour à 17 : notation non identique");
  });

  const cases: Array<[string, (g: GregorioControls) => void]> = [
    ["staffLineThickness=2", (g) => { g.staffLineThickness = 2; }],
    ["staffLineVisibility=invisible", (g) => { g.staffLineVisibility = "invisible"; }],
    ["staffLineVisibility=phantom", (g) => { g.staffLineVisibility = "phantom"; }],
    ["printNotes=false", (g) => { g.printNotes = false; }],
    ["printSigns=false", (g) => { g.printSigns = false; }],
    ["lineColor=red", (g) => { g.lineColor = "red"; }],
    ["color=blue", (g) => { g.color = "blue"; }],
    ["textColor=green", (g) => { g.textColor = "green"; }],
    ["backgroundColor=#eee", (g) => { g.backgroundColor = "#eee"; }],
    ["changeStyle staffLines red", (g) => { g.changeStyle("staffLines", "red"); }],
    ["changeStyle neumes blue + reset", (g) => { g.changeStyle("neumes", "blue"); g.resetStyle("neumes"); }],
    ["changeDim intersyllablespacenotes 2", (g) => { g.changeDim("intersyllablespacenotes", 2); }],
    ["changeDim interglyphspace 0.3cm", (g) => { g.changeDim("interglyphspace", "0.3cm"); }],
    ["createDim custom", (g) => { g.createDim("maDistance", "0.5cm"); g.changeDim("maDistance", 1); }],
    ["scaleDim fixed", (g) => { g.scaleDim("intersyllablespacenotes", false); }],
    ["loadSpaceConf gsp-default", (g) => { assert(g.loadSpaceConf("gsp-default")); }],
    ["registerSpaceConf + load", (g) => {
        g.registerSpaceConf("test", { interglyphspace: "0.2cm", halfspace: "1" });
        assert(g.loadSpaceConf("test"));
      }],
    ["changeNextScoreLineDim", (g) => { g.changeNextScoreLineDim(1, "spaceabovelines", "0.5cm"); }],
    ["resetNextScoreLineDims", (g) => { g.changeNextScoreLineDim(1, "spaceabovelines", "0.5cm"); g.resetNextScoreLineDims(); }],
    ["changeCount/getCount", (g) => { g.changeCount("test", 3); assert.equal(g.getCount("test"), 3); }],
    ["changeGlyph Punctum→Inclinatum", (g) => { g.changeGlyph("PunctumQuadratum", "PunctumInclinatum"); }],
    ["resetGlyph", (g) => { g.changeGlyph("PunctumQuadratum", "PunctumInclinatum"); g.resetGlyph("PunctumQuadratum"); }],
    ["combinaison staffSize+épaisseur+dim", (g) => {
        g.staffSize = 14;
        g.staffLineThickness = 1.5;
        g.changeDim("intersyllablespacenotes", 2);
        g.lineColor = "#336699";
      }]
  ];

  for (const [label, apply] of cases) {
    it(label, function () {
      var { ctxt, score } = fresh();
      apply(ctxt.gregorio);
      relayout(score, ctxt);
      assertSaneSvg(svgOf(score, ctxt), label);
      // bornes finies partout
      for (var n of score.notations) {
        assert(Number.isFinite(n.bounds.x) && Number.isFinite(n.bounds.y) &&
               Number.isFinite(n.bounds.width) && Number.isFinite(n.bounds.height),
               label + ": bounds non finies");
      }
    });
  }
});

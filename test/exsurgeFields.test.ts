import { describe, it } from "vitest";
import assert from "node:assert";
import * as Chant from "../src/Exsurge.Chant.js";
import * as Drawing from "../src/Exsurge.Drawing.js";
import { Gabc } from "../src/Exsurge.Gabc.js";
import { language } from "../src/Exsurge.Text.js";

// stands in for a fontkit font so that lyrics have widths
var font = {
  unitsPerEm: 1000,
  layout: function (text: string) {
    return { advanceWidth: 500 * text.length, bbox: { minX: 0, maxY: 700, height: 900 } };
  }
};

// the gabc used by site/test.html
var gabc =
  "(c4) CHris(ffg)tus(f.) *(,) fac(fg)tus(f) est(f') pro(f) no(ghF'ED.g_e/fg)bis(f.) (;) o(f)bé(hf/gh!jj/kjk)di(jij)ens(h_g) (,) us(h!jjh)que(f.) ad(ixfiH'Gh) mor(fgf___)tem,(f.) (:) mor(ixf!hhi)tem(g) au(ixgjj//)tem(j.h!iw!jvIG'hw!ivHG) cru(fv.ff)cis.(f_c) (,) (fg!hvGF.e!g'h//fhg/hggf.) (z0::c3) V/. Prop(d)ter(d) quod(d) et(fe~) De(eh)us(h.) (,) e(h)xal(h)tá(h)vit(h) il(h)lum,(ihhe.//hih___/ihhe.) (,) (hi!kv//lvKI'jvHF.) (,) (h_g/ijh'___ jvIH'jvIH'//hvGF.) (:) et(f) de(f!h'i)dit(i) il(i)li(ih/jki/hhf.) (,) no(hf/hhh)men,(h.f!gwh!iv.hi/jhh/iih.) (;) quod(d) est(d) su(d)per(d) o(dfE'D)mne(ef) *() no(fhG'Fhhh)men.(hhf.) (,) (gxg_fgvED.fgED.fehv.hhhff//dfe/feed.) (::)";

function makeScore(ctxt: Drawing.ChantContext) {
  return new Chant.ChantScore(ctxt, Gabc.createMappingsFromSource(ctxt, gabc), true);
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

function setPath(obj: any, path: string, v: any) {
  var ks = path.split("."), o = obj;
  for (var i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = v;
}

function getPath(obj: any, path: string) {
  return path.split(".").reduce(function (o: any, k: string) { return o[k]; }, obj);
}

// every ctxt.* field editable from site/test.html: set a non-default value,
// re-layout, and require a sane SVG (and the value to stick).
var scalarFields: Array<[string, any]> = [
  // espacement & césure
  ["intraNeumeSpacing", 1.6],
  ["interSyllabicMultiplier", 1.6],
  ["accidentalSpaceMultiplier", 1.6],
  ["interVerbalMultiplier", 1.6],
  ["condensingTolerance", 0.5],
  ["finalHyphenDemerits", 9000],
  ["lineBreaking", "optimal"],
  ["clefChangeSpace", 1.6],
  ["divisioFinalisSeparation", 3],
  ["spaceAfterLineClef", 1.6],
  ["spaceBeforeEolCustos", 0.6],
  ["spaceBeforeInlineCustos", 1.6],
  ["noteBarSpace", 1.6],
  ["minSpaceAboveStaff", 8],
  ["minSpaceBelowStaff", 8],
  ["spaceBeneathText", 8],
  ["spaceBetweenSystems", 40],
  // portée, lignes & clefs
  ["minLedgerSeparation", 1],
  ["ledgerLineOverhang", 1.2],
  ["custosLedgerLineOverhang", 0.8],
  ["ledgerLineHeuristic", false],
  ["staffLineWeight", 2.5],
  ["neumeLineWeight", 2.5],
  ["dividerLineWeight", 2.5],
  ["episemaLineWeight", 2.5],
  ["clefVisibility", "invisible"],
  // paroles, césure & mode
  ["lyricCentering", "syllable"],
  ["lyricTie", "undertie"],
  ["translationCentering", "center"],
  ["syllableConnector", "-"],
  ["eolCustos", "manual"],
  ["modeNumberSystem", "arabic"],
  ["minNotesLastLine", 2],
  ["minSyllablesLastLine", 2],
  ["lastLineJustified", true],
  ["lyricLines", 5],
  ["defaultProtrusionFactor", 1.2],
  ["repeatVerseNumbers", true],
  ["italicMeansElision", true],
  ["inclinatumLeaning", false],
  // lettrine
  ["dropCapLines", 3],
  ["dropCapPosition", "firstbaseline"],
  ["dropCapAnchor", "top"],
  // texte & mesure — textMeasuringStrategy=Svg (0) exige document, testé à part
  ["fontLoadTimeout", 5000],
  ["pixelRatio", 1],
  ["scaleDefs", false],
  ["autoColor", false],
  ["useExtraTextOnly", false],
  ["startExtraTextOnlyFromFirst", true],
  ["setFontFamilyAttributes", true],
  // rendu & debug
  ["drawGuides", true],
  ["drawDebuggingBounds", true],
  // NABC
  ["nabcAlignment", "neume"],
  ["nabcSize", 12],
  // couleurs historiques
  ["neumeLineColor", "#c0392b"],
  ["staffLineColor", "#2471a3"],
  ["dividerLineColor", "#1e8449"],
  ["negativeFillColor", "#f4d03f"],
  ["textColor", "#6c3483"],
  ["rubricColor", "#b7950b"],
  ["backgroundColor", "#fdfefe"]
];

describe("champs ctxt.* exposés par site/test.html", function () {
  scalarFields.forEach(function ([path, value]) {
    it("ctxt." + path + " = " + JSON.stringify(value) + " rend un SVG sain", function () {
      var { ctxt, score } = fresh();
      setPath(ctxt, path, value);
      if (ctxt.invalidateNotationLayout) ctxt.invalidateNotationLayout();
      relayout(score, ctxt);
      assertSaneSvg(svgOf(score, ctxt), "ctxt." + path);
      assert.strictEqual(getPath(ctxt, path), value, "valeur non conservée");
    });
  });

  it("ctxt.glyphPunctumWidth/Height acceptent de nouvelles métriques", function () {
    var { ctxt, score } = fresh();
    var w = ctxt.glyphPunctumWidth, h = ctxt.glyphPunctumHeight;
    ctxt.glyphPunctumWidth = w * 1.05;
    ctxt.glyphPunctumHeight = h * 1.05;
    ctxt.invalidateNotationLayout();
    relayout(score, ctxt);
    assertSaneSvg(svgOf(score, ctxt), "glyphPunctum*");
    assert(Math.abs(ctxt.glyphPunctumWidth - w * 1.05) < 1e-9);
  });

  it("ctxt.hyphenWidth + updateHyphenWidth() recalcule minLyricWordSpacing", function () {
    var { ctxt, score } = fresh();
    var before = ctxt.minLyricWordSpacing;
    ctxt.hyphenWidth = (ctxt.hyphenWidth || 10) * 2;
    ctxt.updateHyphenWidth();
    assert(ctxt.minLyricWordSpacing !== before, "minLyricWordSpacing inchangé");
    ctxt.invalidateNotationLayout();
    relayout(score, ctxt);
    assertSaneSvg(svgOf(score, ctxt), "hyphenWidth");
  });

  it("ctxt.neumeSpaceMultipliers accepte les 5 codes d'espacement", function () {
    var { ctxt, score } = fresh();
    ["/0", "/!", "/", "//", " "].forEach(function (code) {
      ctxt.neumeSpaceMultipliers[code as keyof typeof ctxt.neumeSpaceMultipliers] = 0.7;
    });
    ctxt.invalidateNotationLayout();
    relayout(score, ctxt);
    assertSaneSvg(svgOf(score, ctxt), "neumeSpaceMultipliers");
  });

  it("ctxt.defaultLanguage accepte une autre langue", function () {
    var { ctxt, score } = fresh();
    ctxt.defaultLanguage = language.spanish;
    ctxt.invalidateNotationLayout();
    relayout(score, ctxt);
    assertSaneSvg(svgOf(score, ctxt), "defaultLanguage");
    assert.strictEqual(ctxt.defaultLanguage, language.spanish);
  });

  it("score.staffLineCount pilote ctxt.staffLineCount au layout", function () {
    var { ctxt, score } = fresh();
    score.staffLineCount = 5;
    relayout(score, ctxt);
    assert.strictEqual(ctxt.staffLineCount, 5, "staffLineCount non propagé");
    assertSaneSvg(svgOf(score, ctxt), "staffLineCount=5");
  });

  it("ctxt.textMeasuringStrategy accepte Svg/Canvas/OpenTypeJS", function () {
    var { ctxt } = fresh();
    [0, 1, 2].forEach(function (v) {
      ctxt.textMeasuringStrategy = v as Drawing.TextMeasuringStrategy;
      assert.strictEqual(ctxt.textMeasuringStrategy, v);
    });
  });

  it("ctxt.hasDefaultDropCapSize() est appelable", function () {
    var { ctxt } = fresh();
    var r = ctxt.hasDefaultDropCapSize();
    assert(typeof r === "boolean", "retour inattendu: " + r);
  });
});

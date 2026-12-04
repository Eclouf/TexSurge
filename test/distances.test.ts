import { describe, it } from "vitest";
import assert from "node:assert";
import { Annotations, ChantContext } from "../src/Exsurge.Drawing.js";
import { DistanceStore, GREGORIO_SPACES } from "../src/Exsurge.Distances.js";
import { texLengthToStaffIntervals } from "../src/texLengths.js";

describe("ChantContext.distances and gregorio (GregorioTeX's named distances)", function() {
  it("keeps exsurge's current defaults for the bound distances", function() {
    var ctxt = new ChantContext();
    assert.equal(ctxt.interSyllabicMultiplier, 2.5);
    assert.equal(ctxt.accidentalSpaceMultiplier, 2);
    assert.equal(ctxt.interVerbalMultiplier, 1);
    assert.equal(ctxt.gregorio.distance("intersyllablespacenotes"), 1.25);
    assert.equal(ctxt.gregorio.distance("alterationspace"), 1.0);
    assert.equal(ctxt.gregorio.distance("interwordspacenotes"), 0.5);
  });

  it("knows GregorioTeX's distances, converted to staff intervals", function() {
    var ctxt = new ChantContext();
    assert(ctxt.gregorio.distance("interglyphspace")! > 0);
    assert(Math.abs(ctxt.gregorio.distance("interglyphspace")! - texLengthToStaffIntervals("0.06927cm")!) < 1e-9);
    assert(ctxt.gregorio.distanceNames().indexOf("spaceabovelines") >= 0);
    assert(ctxt.gregorio.distanceSpec("spaceabovelines")!.bound === true);
    assert(ctxt.gregorio.distanceSpec("intersyllablespacenotes")!.bound === true);
    assert(ctxt.gregorio.distanceSpec("divisiofinalissep")!.bound === true);
  });

  it("knows all 164 distances of gsp-default.tex v6.2.0", function() {
    var ctxt = new ChantContext();
    // the ones added last: TeX's bar algorithm, composite-glyph shifts,
    // NABC line metrics — registered for changeDim/createDim, unbound
    for (const name of [
      "bar@virgula",
      "bar@finalfinalis@standalone@notext",
      "punctuminclinatumshift",
      "ascendinginclinatumtonobarmaxshift",
      "interwordspacetext@bars@notext",
      "maxbaroffsettextleft@nobar",
      "abovelinesnabcheight",
      "belowlinesnabcheight",
      "noteadditionalspacelinestext",
      "minimalinitialwidth",
      "linepunctummorashift",
      "bracketupshift",
      "emergencystretch"
    ]) {
      assert(ctxt.gregorio.distanceSpec(name), name + " missing from the registry");
      assert.equal(ctxt.gregorio.distanceSpec(name)!.bound, false, name + " should be unbound");
    }
    ctxt.gregorio.changeDim("bar@virgula", "0.2cm");
    assert(Math.abs(ctxt.gregorio.distance("bar@virgula")! - texLengthToStaffIntervals("0.2cm")!) < 1e-9);
  });

  it("changeDim sets a bound distance from a TeX length", function() {
    var ctxt = new ChantContext();
    var si = texLengthToStaffIntervals("0.5cm")!;
    ctxt.gregorio.changeDim("intersyllablespacenotes", "0.5cm");
    assert(Math.abs(ctxt.gregorio.distance("intersyllablespacenotes")! - si) < 1e-9);
    // the field reads the same distance in intraNeumeSpacing units (staffInterval/2)
    assert(Math.abs(ctxt.interSyllabicMultiplier - si / 0.5) < 1e-9);
    // and the layout's spacing helper sees it: intraNeumeSpacing * multiplier
    assert(Math.abs(ctxt.intraNeumeSpacing * ctxt.interSyllabicMultiplier - si * ctxt.staffInterval) < 1e-6);
  });

  it("changeDim sets a distance from a number of staff intervals", function() {
    var ctxt = new ChantContext();
    ctxt.gregorio.changeDim("alterationspace", 0.25);
    assert.equal(ctxt.gregorio.distance("alterationspace"), 0.25);
    assert.equal(ctxt.accidentalSpaceMultiplier, 0.5);
  });

  it("changeDim refuses an unknown distance, createDim makes one", function() {
    var ctxt = new ChantContext();
    assert.throws(function() { ctxt.gregorio.changeDim("nosuchdim", "1cm"); });
    ctxt.gregorio.createDim("nosuchdim", "1cm");
    assert(Math.abs(ctxt.gregorio.distance("nosuchdim")! - texLengthToStaffIntervals("1cm")!) < 1e-9);
    // created as scalable by default
    assert.equal(ctxt.gregorio.distanceSpec("nosuchdim")!.scalable, true);
  });

  it("createDim with inherited takes another distance's value", function() {
    var ctxt = new ChantContext();
    ctxt.gregorio.createDim("myhalfspace", "halfspace", "inherited");
    assert(Math.abs(ctxt.gregorio.distance("myhalfspace")! - ctxt.gregorio.distance("halfspace")!) < 1e-9);
  });

  it("scaleDim fixed keeps a bound distance's size in user units as the staff changes", function() {
    var ctxt = new ChantContext();
    ctxt.gregorio.changeDim("interwordspacenotes", 1.0);
    ctxt.gregorio.scaleDim("interwordspacenotes", false);
    var sizeBefore = ctxt.interVerbalMultiplier * ctxt.intraNeumeSpacing;
    ctxt.setStaffHeight(90); // staffInterval 6.25 -> 15
    var sizeAfter = ctxt.interVerbalMultiplier * ctxt.intraNeumeSpacing;
    assert(Math.abs(sizeAfter - sizeBefore) < 1e-6, "fixed distance moved with the staff");
    // in staff intervals it shrank, since the staff got bigger
    assert(Math.abs(ctxt.gregorio.distance("interwordspacenotes")! - 6.25 / 15) < 1e-9);
    // back to scalable keeps the size it has now
    ctxt.gregorio.scaleDim("interwordspacenotes", true);
    var siNow = ctxt.gregorio.distance("interwordspacenotes")!;
    assert(Math.abs(siNow * ctxt.staffInterval - sizeAfter) < 1e-6);
    ctxt.setStaffHeight(37.5);
    assert(Math.abs(ctxt.interVerbalMultiplier * ctxt.intraNeumeSpacing - siNow * ctxt.staffInterval) < 1e-6);
  });

  it("staffSize scales the staff interval by n/17 and back", function() {
    var ctxt = new ChantContext();
    assert(Math.abs(ctxt.gregorio.staffSize - 17) < 1e-9);
    var si = ctxt.staffInterval;
    ctxt.gregorio.staffSize = 34;
    assert(Math.abs(ctxt.staffInterval - si * 2) < 1e-6);
    assert(Math.abs(ctxt.gregorio.staffSize - 34) < 1e-6);
    ctxt.gregorio.staffSize = 17;
    assert(Math.abs(ctxt.staffInterval - si) < 1e-6);
  });

  it("changeCount and getCount keep Gregorio's counts", function() {
    var ctxt = new ChantContext();
    ctxt.gregorio.changeCount("unbreakablesyllablenotes", 3);
    assert.equal(ctxt.gregorio.getCount("unbreakablesyllablenotes"), 3);
    assert.equal(ctxt.gregorio.getCount("nosuchcount"), undefined);
  });

  it("loadSpaceConf applies a registered configuration, and gsp-default TeX's values", function() {
    var ctxt = new ChantContext();
    ctxt.gregorio.registerSpaceConf("mine", { intersyllablespacenotes: "0.1cm", mydim: 2 });
    assert(ctxt.gregorio.loadSpaceConf("mine"));
    assert(Math.abs(ctxt.gregorio.distance("intersyllablespacenotes")! - texLengthToStaffIntervals("0.1cm")!) < 1e-9);
    assert.equal(ctxt.gregorio.distance("mydim"), 2);
    assert(!ctxt.gregorio.loadSpaceConf("nosuchconf"));

    // gsp-default gives the bound distances TeX's own defaults
    var ctxt2 = new ChantContext();
    assert(ctxt2.gregorio.loadSpaceConf("gsp-default"));
    assert(Math.abs(ctxt2.gregorio.distance("intersyllablespacenotes")! - texLengthToStaffIntervals("0.24cm")!) < 1e-9);
  });

  it("minSpaceAboveStaff, minSpaceBelowStaff, spaceBeneathText and divisioFinalisSeparation follow their distances", function() {
    var ctxt = new ChantContext();
    assert(Math.abs(ctxt.minSpaceAboveStaff - 2) < 1e-9);
    assert(Math.abs(ctxt.minSpaceBelowStaff - 1) < 1e-9);
    assert(Math.abs(ctxt.spaceBeneathText - 0) < 1e-9);
    assert(Math.abs(ctxt.spaceBetweenSystems - 1.5) < 1e-9);
    assert(Math.abs(ctxt.divisioFinalisSeparation - 2) < 1e-9);
    ctxt.gregorio.changeDim("spaceabovelines", 0.5);
    assert(Math.abs(ctxt.minSpaceAboveStaff - 0.5) < 1e-9);
    // spaceBetweenSystems isn't bound to a Gregorio distance: TeX's gap
    // between systems is paragraph glue, not a distance
    assert(Math.abs(ctxt.spaceBetweenSystems - 1.5) < 1e-9);
    ctxt.gregorio.changeDim("spacelinestext", 2);
    assert(Math.abs(ctxt.minSpaceBelowStaff - 2) < 1e-9);
    ctxt.gregorio.changeDim("spacebeneathtext", 0.75);
    assert(Math.abs(ctxt.spaceBeneathText - 0.75) < 1e-9);
    ctxt.gregorio.changeDim("divisiofinalissep", "0.1094cm");
    // stored in staff intervals; the field reads them in intraNeumeSpacing units
    assert(Math.abs(ctxt.divisioFinalisSeparation - ctxt.gregorio.distance("divisiofinalissep")! / 0.5) < 1e-9);
    ctxt.minSpaceAboveStaff = 0.75;
    assert(Math.abs(ctxt.gregorio.distance("spaceabovelines")! - 0.75) < 1e-9);
  });

  it("bound fields accept TeX lengths, px and plain numbers", function() {
    var ctxt = new ChantContext();
    ctxt.minSpaceAboveStaff = "0.45576cm";
    assert(Math.abs(ctxt.gregorio.distance("spaceabovelines")! - texLengthToStaffIntervals("0.45576cm")!) < 1e-9);
    assert(Math.abs(ctxt.minSpaceAboveStaff - texLengthToStaffIntervals("0.45576cm")!) < 1e-9);
    // px is an absolute size: 12px stays 12 user units whatever the staff size
    ctxt.minSpaceAboveStaff = "12px";
    assert(Math.abs(ctxt.minSpaceAboveStaff * ctxt.staffInterval - 12) < 1e-6);
    // a plain number is a number of staff intervals for a staffIntervals field
    ctxt.minSpaceAboveStaff = "0.5";
    assert(Math.abs(ctxt.minSpaceAboveStaff - 0.5) < 1e-9);
    // and of intraNeumeSpacing for an intraNeumeSpacing field
    ctxt.interSyllabicMultiplier = "1cm";
    assert(Math.abs(ctxt.interSyllabicMultiplier * ctxt.intraNeumeSpacing - texLengthToStaffIntervals("1cm")! * ctxt.staffInterval) < 1e-6);
    assert.throws(function() { ctxt.minSpaceAboveStaff = "not a length"; });
  });

  it("ledger line overhangs follow additionallineswidth and additionalcustoslineswidth", function() {
    var ctxt = new ChantContext();
    assert(Math.abs(ctxt.ledgerLineOverhang - 1.0157) < 1e-9);
    assert(Math.abs(ctxt.custosLedgerLineOverhang - 0.6347) < 1e-9);
    ctxt.gregorio.changeDim("additionallineswidth", "0.2cm");
    assert(Math.abs(ctxt.ledgerLineOverhang - texLengthToStaffIntervals("0.2cm")!) < 1e-9);
    ctxt.ledgerLineOverhang = "30px";
    assert(Math.abs(ctxt.ledgerLineOverhang * ctxt.staffInterval - 30) < 1e-6);
  });

  it("clef, custos and bar distances are bound fields", function() {
    var ctxt = new ChantContext();
    assert(Math.abs(ctxt.spaceAfterLineClef - 1.25) < 1e-9);
    assert(Math.abs(ctxt.clefChangeSpace - 1.25) < 1e-9);
    assert(Math.abs(ctxt.spaceBeforeEolCustos - 0) < 1e-9);
    assert(Math.abs(ctxt.spaceBeforeInlineCustos - 1.25) < 1e-9);
    assert(Math.abs(ctxt.noteBarSpace - 1.25) < 1e-9);
    ctxt.gregorio.changeDim("notebarspace", "0.5cm");
    assert(Math.abs(ctxt.noteBarSpace - texLengthToStaffIntervals("0.5cm")!) < 1e-9);
    ctxt.gregorio.changeDim("spacebeforeeolcustos", "0.3cm");
    assert(Math.abs(ctxt.spaceBeforeEolCustos - texLengthToStaffIntervals("0.3cm")!) < 1e-9);
    for (const name of ["spaceafterlineclef", "clefchangespace", "spacebeforeinlinecustos", "spacebeforeeolcustos", "notebarspace"])
      assert(ctxt.gregorio.distanceSpec(name)!.bound === true, name);
  });

  it("staffLineThickness scales the staff line weight and survives resizing", function() {
    var ctxt = new ChantContext();
    var weight = ctxt.staffLineWeight;
    assert(Math.abs(ctxt.gregorio.staffLineThickness - 1) < 1e-9);
    ctxt.gregorio.staffLineThickness = 2;
    assert(Math.abs(ctxt.staffLineWeight - weight * 2) < 1e-9);
    assert(Math.abs(ctxt.neumeLineWeight - weight * 2) < 1e-9);
    // the factor stays in effect when the staff is resized
    ctxt.setStaffHeight(90);
    var bigger = Math.ceil((5 * ctxt.staffInterval) / 8) / 5;
    assert(Math.abs(ctxt.staffLineWeight - bigger * 2) < 1e-9);
    ctxt.gregorio.staffLineThickness = 1;
    ctxt.setStaffHeight(37.5);
    assert(Math.abs(ctxt.staffLineWeight - weight) < 1e-9);
  });

  it("keeps TeX's defaults for annotationseparation and annotationraise", function() {
    var ctxt = new ChantContext();
    assert(Math.abs(ctxt.gregorio.distance("annotationseparation")! - texLengthToStaffIntervals("0.05 cm")!) < 1e-9);
    assert(Math.abs(ctxt.gregorio.distance("annotationraise")! - texLengthToStaffIntervals("-0.2 cm")!) < 1e-9);
  });

  it("registers GregorioTeX 6.2.0's defaults", function() {
    // gsp-default loads TeX's own values, bound distances included
    var ctxt = new ChantContext();
    assert(ctxt.gregorio.loadSpaceConf("gsp-default"));
    // distances whose TeX default changed between 4.2.0 and 6.2.0
    for (const [name, tex] of [
      ["interwordspacenotes", "0.29 cm plus 0.05 cm minus 0.05 cm"],
      ["interwordspacetext", "0.17 cm plus 0.05 cm minus 0.05 cm"],
      ["abovelinestextraise", "0.17351 cm"],
      ["moraadjustmentbar", "0.050 cm"],
      ["maxbaroffsettextright", "0.15 cm"],
      ["spaceabovelines", "0 cm"],
      ["spacelinestext", "3.48471ex"]
    ] as const) {
      assert(Math.abs(ctxt.gregorio.distance(name)! - texLengthToStaffIntervals(tex)!) < 1e-9, name);
    }
    // spacelinestext is fixed in TeX 6.2.0
    assert.equal(ctxt.gregorio.distanceSpec("spacelinestext")!.scalable, false);
  });

  it("spaces the annotations of an Annotations by annotationseparation", function() {
    function secondAnnotationY(change?: string) {
      var ctxt = new ChantContext();
      if (change) ctxt.gregorio.changeDim("annotationseparation", change);
      var annotations = new Annotations(ctxt, "Ant.", "VIII");
      annotations.recalculateMetrics(ctxt);
      return annotations.annotations[1].bounds.y;
    }
    var ctxt = new ChantContext();
    var si = ctxt.staffInterval;
    var delta =
      (texLengthToStaffIntervals("0.2cm")! - texLengthToStaffIntervals("0.05cm")!) * si;
    // the second annotation's baseline moves down by exactly the change of
    // the separation, whatever the letters measure
    assert(Math.abs(secondAnnotationY("0.2cm") - secondAnnotationY() - delta) < 1e-6);
  });

  it("DistanceStore keeps specs in staff intervals with the scalable flag", function() {
    var store = new DistanceStore(GREGORIO_SPACES);
    assert(store.has("halfspace"));
    assert(!store.has("nosuchdim"));
    store.set("testdim", { value: 3, scalable: false, fixedAbs: 30 });
    assert.equal(store.spec("testdim")!.value, 3);
    assert.equal(store.spec("testdim")!.scalable, false);
  });
});

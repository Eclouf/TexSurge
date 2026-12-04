//
// GregorioTeX's named distances (tex/gregoriotex-gsp-default.tex) and the
// \grechange… controls that set them, for ChantContext.gregorio.
//
// A distance is kept in staff intervals (staffInterval, half the distance
// between two staff lines), the unit exsurge's layout already works in, so a
// scalable distance follows the staff size by itself.  A distance bound to a
// ChantContext field (see GregorioSpaceDef.field) is read and written through
// that field's accessors, so the store is the one place its value lives.

import { texLengthToStaffIntervals } from "./texLengths.js";
import { gregorioFontTables } from "./gregorioFonts/index.js";
import { resolveColor } from "./colors.js";
import type { ChantContext, ElementStyle, GlyphCode } from "./Exsurge.Drawing.js";

/** the unit a bound ChantContext field counts its distance in */
export type DistanceUnit = "staffIntervals" | "intraNeumeSpacing";

export interface GregorioSpaceDef {
  /** GregorioTeX's name for the distance, as in tex/gregoriotex-gsp-default.tex */
  name: string;
  /** the dimension TeX gives it by default (a TeX length; plus/minus glue is ignored) */
  tex?: string;
  /**
   * exsurge's current default in staff intervals, when exsurge's own value
   * differs from TeX's or the distance has no TeX form.  Without it, the
   * default is tex converted to staff intervals at Gregorio's staff size 17.
   */
  value?: number;
  /** whether the distance scales with the staff size (\grescaledim); true unless said */
  scalable?: boolean;
  /** the ChantContext field the distance is bound to, when one exists */
  field?: { name: string; unit: DistanceUnit };
}

// the bound distances, with the fields that hold them today
const space = (
  name: string,
  tex: string | undefined,
  value: number | undefined,
  field: { name: string; unit: DistanceUnit } | undefined,
  scalable?: boolean
): GregorioSpaceDef => ({ name, tex, value, field, scalable });

/**
 * GregorioTeX's named distances and their defaults (GregorioTeX 6.2.0's
 * gsp-default.tex).  Only the distances marked with a field change what
 * exsurge draws today; the rest are kept so that changedim()/createDim()
 * accept Gregorio's names before their layout uses exist.
 */
export const GREGORIO_SPACES: readonly GregorioSpaceDef[] = [
  // the distances bound to ChantContext fields, with exsurge's current
  // defaults (in staff intervals) rather than TeX's
  space("intersyllablespacenotes", "0.24 cm", 1.25, {
    name: "interSyllabicMultiplier",
    unit: "intraNeumeSpacing"
  }),
  space("interwordspacenotes", "0.29 cm plus 0.05 cm minus 0.05 cm", 0.5, {
    name: "interVerbalMultiplier",
    unit: "intraNeumeSpacing"
  }),
  space("alterationspace", "0.07747 cm", 1.0, {
    name: "accidentalSpaceMultiplier",
    unit: "intraNeumeSpacing"
  }),
  // (spaceabovelines is the margin above a line's staff, the \vskip inside
  // each system's box in TeX; the gap between two systems has no TeX
  // distance of its own, it's paragraph glue)
  space("spaceabovelines", "0 cm", 2, {
    name: "minSpaceAboveStaff",
    unit: "staffIntervals"
  }),

  // the rest of gsp-default.tex's distances, for changedim() to accept
  space("interglyphspace", "0.06927 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("interelementspace", "0.06927 cm plus 0.00182 cm minus 0.00363 cm", undefined, undefined),
  space("largerspace", "0.10938 cm plus 0.01822 cm minus 0.00911 cm", undefined, undefined),
  space("halfspace", "0.03463 cm plus 0.00091 cm minus 0.00182 cm", undefined, undefined),
  space("glyphspace", "0.21877 cm plus 0.01822 cm minus 0.01822 cm", undefined, undefined),
  space("zerowidthspace", "0 cm", undefined, undefined),
  space("clefflatspace", "0.05469 cm plus 0.00638 cm minus 0.00638 cm", undefined, undefined),
  space("beforealterationspace", "0.1 cm", undefined, undefined),
  space("beforelowchoralsignspace", "0.04556 cm plus 0.00638 cm minus 0.00638 cm", undefined, undefined),
  space("spaceafterlineclef", "0.23 cm plus 0 cm minus 0.01367 cm", 1.25, {
    name: "spaceAfterLineClef",
    unit: "staffIntervals"
  }),
  space("shortspaceafterlineclef", "0.18 cm plus 0 cm minus 0.01367 cm", undefined, undefined),
  space("afterclefnospace", "0 cm plus 0.27345 cm minus 0 cm", undefined, undefined),
  space("noclefspace", "0.1 cm", undefined, undefined),
  space("clefchangespace", "0.27345 cm plus 0.14584 cm minus 0.01367 cm", 1.25, {
    name: "clefChangeSpace",
    unit: "staffIntervals"
  }),
  space("intersyllablespacestretchhyphen", "0cm plus 0.05cm", undefined, undefined),
  space("interwordspacetext", "0.17 cm plus 0.05 cm minus 0.05 cm", undefined, undefined),
  space("intersyllablespacenotes@alteration", "0.1 cm", undefined, undefined),
  space("interwordspacenotes@alteration", "0.1 cm plus 0.07 cm minus 0.01 cm", undefined, undefined),
  space("interwordspacenotes@euouae", "0.23 cm plus 0.1 cm minus 0.05 cm", undefined, undefined),
  space("interwordspacetext@euouae", "0.21 cm plus 0.1 cm minus 0.05 cm", undefined, undefined),
  space("bitrivirspace", "0.06927 cm plus 0.00182 cm minus 0.00546 cm", undefined, undefined),
  space("bitristrospace", "0.06927 cm plus 0.00182 cm minus 0.00546 cm", undefined, undefined),
  space("maximumspacewithoutdash", "0 cm", undefined, undefined),
  space("spacebeforesigns", "0.050 cm", undefined, undefined),
  space("spaceaftersigns", "0.08203 cm plus 0.0082 cm minus 0.0082 cm", undefined, undefined),
  space("moraadjustment", "0.050 cm", undefined, undefined),
  space("moraadjustmentbar", "0.050 cm", undefined, undefined),
  space("alterationadjustmentbar", "0.07 cm", undefined, undefined),
  space("additionallineswidth", "0.14584 cm", 1.0157, {
    name: "ledgerLineOverhang",
    unit: "staffIntervals"
  }),
  space("additionalcustoslineswidth", "0.09114 cm", 0.6347, {
    name: "custosLedgerLineOverhang",
    unit: "staffIntervals"
  }),
  space("spacebeforeinlinecustos", "0.10938 cm plus 0.01822 cm minus 0.00911 cm", 1.25, {
    name: "spaceBeforeInlineCustos",
    unit: "staffIntervals"
  }),
  space("spacebeforeeolcustos", "0.23 cm plus 0 cm minus 0 cm", 0, {
    name: "spaceBeforeEolCustos",
    unit: "staffIntervals"
  }), // 6.x: 0.23cm
  space("afterinitialshift", "0.2 cm", undefined, undefined),
  space("beforeinitialshift", "0.2 cm", undefined, undefined),
  space("manualinitialwidth", "0 cm", undefined, undefined),
  space("minimalspaceatlinebeginning", "0.05 cm", undefined, undefined),
  space("initialraise", "0 cm", undefined, undefined),
  space("annotationseparation", "0.05 cm", undefined, undefined),
  space("annotationraise", "-0.2 cm", undefined, undefined),
  space("commentaryseparation", "0.05 cm", undefined, undefined),
  space("commentaryraise", "0.17351 cm", undefined, undefined),
  space("choralsigndownshift", "0.00911 cm", undefined, undefined),
  space("choralsignupshift", "0.04556 cm", undefined, undefined),
  space("translationheight", "0.5 cm", undefined, undefined),
  // (TeX's spacelinestext is a fixed distance; exsurge's minSpaceBelowStaff
  // stays in staff intervals like its other spacings)
  space("spacelinestext", "3.48471ex", 1, {
    name: "minSpaceBelowStaff",
    unit: "staffIntervals"
  }, false),
  space("spacebeneathtext", "0 cm", 0, {
    name: "spaceBeneathText",
    unit: "staffIntervals"
  }),
  space("abovelinestextraise", "0.17351 cm", undefined, undefined),
  space("abovelinestextheight", "0.3 cm", undefined, undefined),
  space("braceshift", "0 cm", undefined, undefined),
  space("curlybraceaccentusshift", "-0.05 cm", undefined, undefined),
  space("clivisalignmentmin", "0.3 cm", undefined, undefined),
  space("nabcinterelementspace", "0.06927 cm plus 0.00182 cm minus 0.00363 cm", undefined, undefined),
  space("nabclargerspace", "0.10938 cm plus 0.01822 cm minus 0.00911 cm", undefined, undefined),
  space("overslurshift", "0.05000 cm", undefined, undefined),
  space("underslurshift", "0.01000 cm", undefined, undefined),
  space("divisiofinalissep", "0.1094 cm", 1.0, {
    name: "divisioFinalisSeparation",
    unit: "intraNeumeSpacing"
  }),
  space("overhepisemalowshift", "0.02287 cm", undefined, undefined),
  space("overhepisemahighshift", "0.10066 cm", undefined, undefined),
  space("underhepisemalowshift", "0.02763 cm", undefined, undefined),
  space("underhepisemahighshift", "0.10981 cm", undefined, undefined),
  space("hepisemamiddleshift", "0.07206 cm", undefined, undefined),
  space("vepisemalowshift", "-0.01262 cm", undefined, undefined),
  space("vepisemahighshift", "0.06634 cm", undefined, undefined),
  space("raresignshift", "0.18302 cm", undefined, undefined),
  space("spacearoundclefbars", "0.03645 cm plus 0.00455 cm minus 0.0009 cm", undefined, undefined),
  space("bar@rubber", "0 cm plus 0.025 cm minus 0.025 cm", undefined, undefined),
  space("textbartextspace", "0.24611 cm plus 0.13672 cm minus 0.04921 cm", undefined, undefined),
  space("notebarspace", "0.31903 cm plus 0.27345 cm minus 0.02824 cm", 1.25, {
    name: "noteBarSpace",
    unit: "staffIntervals"
  }),
  space("maxbaroffsettextleft", "0.3 cm", undefined, undefined),
  space("maxbaroffsettextright", "0.15 cm", undefined, undefined),
  // TeX paragraph parameters (gsp-default.tex marks them scalable like the
  // rest; only spacelinestext is fixed)
  space("parskip", "1pt plus 1pt", undefined, undefined),
  space("lineskip", "0pt plus 1pt", undefined, undefined),
  space("baselineskip", "55pt plus 5pt minus 5pt", undefined, undefined),
  space("lineskiplimit", "0pt", undefined, undefined),
  // the rest of gsp-default.tex v6.2.0's distances, registered so that
  // changedim()/createDim() accept Gregorio's names; none is bound to a
  // layout field yet (see docs/commandes.md for what consumes what)
  // TeX paragraph parameter (its TeX default is the \emergencystretch
  // register, 0pt here), like parskip & co above
  space("emergencystretch", "0pt", undefined, undefined),
  // horizontal shifts of composite punctum/inclinatum glyphs (TeX assembles them; JS draws fixed SVG paths)
  space("punctuminclinatumshift", "-0.03918 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("punctuminclinatumunisonshift", "0.05286 cm plus 0.00728 cm minus 0.00455 cm", undefined, undefined),
  space("beforepunctainclinatashift", "0.05286 cm plus 0.00728 cm minus 0.00455 cm", undefined, undefined),
  space("punctuminclinatumanddebilisshift", "-0.02278 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("punctuminclinatumdebilisshift", "-0.00728 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("punctuminclinatumbigshift", "0.07565 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("punctuminclinatummaxshift", "0.17865 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("ascendingpunctuminclinatumshift", "-0.03918 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("ascendingpunctuminclinatumanddebilisshift", "-0.02278 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("ascendingpunctuminclinatumbigshift", "0.07565 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("ascendingpunctuminclinatummaxshift", "0.17865 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("descendinginclinatumtonobarshift", "-0.00073 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("descendinginclinatumtonobarbigshift", "0.10927 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("descendinginclinatumtonobarmaxshift", "0.23927 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("ascendinginclinatumtonobarshift", "-0.02473 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("ascendinginclinatumtonobarbigshift", "0.04427 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("ascendinginclinatumtonobarmaxshift", "0.12927 cm plus 0.00363 cm minus 0.00363 cm", undefined, undefined),
  space("descendingpunctuminclinatumascendingshift", "-0.07918 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("ascendingpunctuminclinatumdescendingshift", "-0.07918 cm plus 0.0009 cm minus 0.0009 cm", undefined, undefined),
  space("uprightpunctuminclinatumshift", "0.05286 cm plus 0.00728 cm minus 0.00455 cm", undefined, undefined),
  // bar spacing of TeX's \gresetbarspacing algorithm (no JS equivalent)
  space("bar@virgula", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@virgula@short", "0.13 cm plus 0.05 cm minus 0.00469 cm", undefined, undefined),
  space("bar@virgulaparen", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@virgulaparen@short", "0.13 cm plus 0.05 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minimis", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minimis@short", "0.12 cm plus 0.05 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minima", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minima@short", "0.12 cm plus 0.05 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minimaparen", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minimaparen@short", "0.12 cm plus 0.05 cm minus 0.00469 cm", undefined, undefined),
  space("bar@minor", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@dominican", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@maior", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@finalis", "0.1823 cm plus 0.22787 cm minus 0.00469 cm", undefined, undefined),
  space("bar@finalfinalis", "0.29169 cm plus 0.07292 cm minus 0.27345 cm", undefined, undefined),
  space("bar@virgula@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@virgula@standalone@text@short", "0.19 cm", undefined, undefined),
  space("bar@minimis@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@minimis@standalone@text@short", "0.19 cm", undefined, undefined),
  space("bar@virgulaparen@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@virgulaparen@standalone@text@short", "0.19 cm", undefined, undefined),
  space("bar@minima@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@minima@standalone@text@short", "0.19 cm", undefined, undefined),
  space("bar@minor@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@dominican@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@maior@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@finalis@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@minimaparen@standalone@text", "0.2323 cm", undefined, undefined),
  space("bar@minimaparen@standalone@text@short", "0.19 cm", undefined, undefined),
  space("bar@finalfinalis@standalone@text", "0.29169 cm", undefined, undefined),
  space("bar@virgula@standalone@notext", "0.2 cm", undefined, undefined),
  space("bar@virgula@standalone@notext@short", "0.19 cm", undefined, undefined),
  space("bar@minimis@standalone@notext", "0.2 cm", undefined, undefined),
  space("bar@minimis@standalone@notext@short", "0.19 cm", undefined, undefined),
  space("bar@virgulaparen@standalone@notext", "0.2 cm", undefined, undefined),
  space("bar@virgulaparen@standalone@notext@short", "0.19 cm", undefined, undefined),
  space("bar@minima@standalone@notext", "0.2 cm", undefined, undefined),
  space("bar@minima@standalone@notext@short", "0.19 cm", undefined, undefined),
  space("bar@minor@standalone@notext", "0.2323 cm", undefined, undefined),
  space("bar@dominican@standalone@notext", "0.2323 cm", undefined, undefined),
  space("bar@maior@standalone@notext", "0.2323 cm", undefined, undefined),
  space("bar@finalis@standalone@notext", "0.2323 cm", undefined, undefined),
  space("bar@minimaparen@standalone@notext", "0.2 cm", undefined, undefined),
  space("bar@minimaparen@standalone@notext@short", "0.19 cm", undefined, undefined),
  space("bar@finalfinalis@standalone@notext", "0.29169 cm", undefined, undefined),
  // word spacing around bars
  space("interwordspacetext@bars", "0.18 cm", undefined, undefined),
  space("interwordspacetext@bars@euouae", "0.18 cm", undefined, undefined),
  space("interwordspacetext@bars@notext", "0.19 cm", undefined, undefined),
  space("interwordspacetext@bars@notext@euouae", "0.18 cm", undefined, undefined),
  // bar/text offset limits of the same algorithm
  space("maxbaroffsettextleft@nobar", "12 cm", undefined, undefined),
  space("maxbaroffsettextright@nobar", "12 cm", undefined, undefined),
  space("maxbaroffsettextleft@eol", "0.0 cm", undefined, undefined),
  space("maxbaroffsettextright@eol", "0 cm", undefined, undefined),
  // remaining gsp-default distances: NABC line metrics, initial widths, mora/bracket shifts
  space("minimalinitialwidth", "0 cm", undefined, undefined),
  space("noteadditionalspacelinestext", "0.14413 cm", undefined, undefined),
  space("belowlinesnabcheight", "0.6cm", undefined, undefined),
  space("abovelinesnabcraise", "0.17351 cm", undefined, undefined),
  space("abovelinesnabcheight", "0.3 cm", undefined, undefined),
  space("linepunctummorashift", "-0.06314 cm", undefined, undefined),
  space("spacepunctummorashift", "-0.02013 cm", undefined, undefined),
  space("spaceamonepespunctummorashift", "0.00183 cm", undefined, undefined),
  space("lineporrectuspunctummorashift", "0.04575 cm", undefined, undefined),
  space("spaceporrectuspunctummorashift", "0.00000 cm", undefined, undefined),
  space("bracketupshift", "0.03000 cm", undefined, undefined),
  space("bracketdownshift", "0.04000 cm", undefined, undefined),
];

const defsByName = new Map(GREGORIO_SPACES.map((def) => [def.name, def]));

/** a distance's value and whether it scales with the staff size */
export interface DistanceSpec {
  /** the distance in staff intervals at the current staff size */
  value: number;
  scalable: boolean;
}

export interface StoredDistance extends DistanceSpec {
  /**
   * for a non-scalable distance, its size in user units when the flag was
   * set; it stays that size as the staff changes size
   */
  fixedAbs?: number;
}

// staffInterval with the default glyph scaling (1/16), which is Gregorio's
// staff size 17 as far as exsurge's scale goes; a fallback for the moments
// of the constructor before setGlyphScaling() has run
const DEFAULT_STAFF_INTERVAL = 6.25;

function staffIntervalOf(ctxt: ChantContext) {
  return ctxt.staffInterval || DEFAULT_STAFF_INTERVAL;
}

// intraNeumeSpacing is always staffInterval / 2 (setGlyphScaling()); the
// fallback covers the same early-constructor moments
function intraNeumePerStaffInterval(ctxt: ChantContext) {
  return ctxt.staffInterval ? ctxt.intraNeumeSpacing / ctxt.staffInterval : 0.5;
}

function fieldUnitSize(ctxt: ChantContext, unit: DistanceUnit) {
  return unit === "staffIntervals" ? staffIntervalOf(ctxt) : ctxt.intraNeumeSpacing || staffIntervalOf(ctxt) / 2;
}

/** the stored spec of a distance, or undefined */
export function distanceSpecOf(ctxt: ChantContext, name: string): StoredDistance | undefined {
  return ctxt.distances.spec(name);
}

/**
 * the distance's value in staff intervals at the current staff size: a
 * non-scalable distance's fixed size divided by the staff interval, so it
 * stays the same size in user units as the staff changes
 */
export function distanceSi(ctxt: ChantContext, name: string): number | undefined {
  const spec = distanceSpecOf(ctxt, name);
  if (!spec) return undefined;
  if (!spec.scalable && spec.fixedAbs !== undefined)
    return spec.fixedAbs / staffIntervalOf(ctxt);
  return spec.value;
}

/**
 * how far a registered *shift distance is from its TeX default, in staff
 * intervals; 0 when the distance isn't registered.  Layout code whose
 * constants already fold in the TeX default (slur, choral sign and brace
 * attach offsets) adds this delta so that gregorio.changeDim() moves the
 * element while the default rendering is unchanged.
 */
export function gregorioShiftDelta(ctxt: ChantContext, name: string, texDefault: string): number {
  const current = distanceSi(ctxt, name);
  if (current === undefined) return 0;
  return current - (texLengthToStaffIntervals(texDefault) ?? 0);
}

/**
 * how far a registered distance is from its TeX default, in staff
 * intervals; 0 when the distance isn't registered or has no TeX form.
 * Unlike gregorioShiftDelta the TeX default comes from the registry, so
 * callers don't repeat the literal.  For distances whose JS layout does
 * not already fold in the TeX value, callers add this delta to their own
 * spacing: changeDim() then expresses the deviation from TeX while the
 * default rendering is unchanged.
 */
export function gregorioDistanceDelta(ctxt: ChantContext, name: string): number {
  const current = distanceSi(ctxt, name);
  const def = defsByName.get(name);
  if (current === undefined || def?.tex === undefined) return 0;
  return current - (texLengthToStaffIntervals(def.tex) ?? 0);
}

/**
 * the value of the ChantContext field bound to the distance `name`, in the
 * field's own units (see GregorioSpaceDef.field)
 */
export function boundFieldGet(ctxt: ChantContext, name: string): number {
  const def = defsByName.get(name);
  if (!def || !def.field) throw new Error(`exsurge: "${name}" is not a bound Gregorio distance`);
  const spec = ctxt.distances.spec(name);
  if (!spec) throw new Error(`exsurge: unknown Gregorio distance "${name}"`);
  const insRatio = intraNeumePerStaffInterval(ctxt);
  const si =
    !spec.scalable && spec.fixedAbs !== undefined
      ? spec.fixedAbs / staffIntervalOf(ctxt)
      : spec.value;
  return def.field.unit === "staffIntervals" ? si : si / insRatio;
}

/**
 * a distance given as a string: a TeX length ("0.24cm plus …"), a size in
 * pixels ("12px", an absolute size like TeX's fixed distances), or a plain
 * number in staff intervals
 */
function stringToStaffIntervals(ctxt: ChantContext, value: string): number {
  const trimmed = value.trim();
  const px = trimmed.match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))\s*px$/i);
  if (px) return Number(px[1].replace(",", ".")) / staffIntervalOf(ctxt);
  const si = texLengthToStaffIntervals(trimmed);
  if (si !== undefined) return si;
  const plain = Number(trimmed);
  if (trimmed !== "" && !Number.isNaN(plain)) return plain;
  throw new Error(`exsurge: cannot read the distance "${value}"`);
}

/**
 * sets the ChantContext field bound to the distance `name`.  `fieldValue` is
 * in the field's own units, or a string read as a TeX length, a size in
 * pixels, or a number of staff intervals; the distance's scalable flag is
 * kept
 */
export function boundFieldSet(ctxt: ChantContext, name: string, fieldValue: number | string) {
  const def = defsByName.get(name);
  if (!def || !def.field) throw new Error(`exsurge: "${name}" is not a bound Gregorio distance`);
  let value = fieldValue;
  if (typeof value === "string") {
    const si = stringToStaffIntervals(ctxt, value);
    const insRatio = intraNeumePerStaffInterval(ctxt);
    value = def.field.unit === "staffIntervals" ? si : si / insRatio;
  }
  const insRatio = intraNeumePerStaffInterval(ctxt);
  const fieldNumber = typeof fieldValue === "string" ? value : fieldValue;
  const si =
    def.field.unit === "staffIntervals" ? fieldNumber : fieldNumber * insRatio;
  const spec = ctxt.distances.spec(name);
  const next: StoredDistance = { value: si, scalable: spec ? spec.scalable : true };
  if (spec && !spec.scalable)
    // the field's new size in user units stays fixed as the staff changes
    next.fixedAbs = fieldNumber * fieldUnitSize(ctxt, def.field.unit);
  ctxt.distances.set(name, next);
}

/** parses a distance value: a number of staff intervals, or a TeX length */
function parseDistanceValue(value: string | number): number {
  if (typeof value === "number") return value;
  const si = texLengthToStaffIntervals(value);
  if (si !== undefined) return si;
  const trimmed = value.trim();
  const plain = Number(trimmed);
  if (trimmed !== "" && !Number.isNaN(plain)) return plain;
  throw new Error(`exsurge: cannot read the Gregorio distance "${value}"`);
}

/**
 * the distances a ChantContext keeps, by GregorioTeX's names, in staff
 * intervals.  ChantContext.distances.
 */
export class DistanceStore {
  private specs = new Map<string, StoredDistance>();

  /**
   * @param onChange called after each set(), so that a ChantContext can
   * mark the notations being laid out as needing layout again
   */
  constructor(
    defs: readonly GregorioSpaceDef[] = GREGORIO_SPACES,
    private onChange?: () => void
  ) {
    for (const def of defs) {
      const value =
        def.value !== undefined
          ? def.value
          : def.tex !== undefined
            ? texLengthToStaffIntervals(def.tex)
            : undefined;
      if (value !== undefined)
        this.specs.set(def.name, { value, scalable: def.scalable !== false });
    }
  }

  /** the distance's stored spec, or undefined */
  spec(name: string): StoredDistance | undefined {
    const spec = this.specs.get(name);
    return spec && { ...spec };
  }

  has(name: string) {
    return this.specs.has(name);
  }

  /** the names of the distances known, sorted */
  names(): string[] {
    return Array.from(this.specs.keys()).sort();
  }

  /** sets a distance's spec (value in staff intervals) */
  set(name: string, spec: StoredDistance) {
    this.specs.set(name, { ...spec });
    if (this.onChange) this.onChange();
  }
}

/**
 * GregorioTeX's \grechange… controls, as ChantContext.gregorio.  The names
 * and arguments follow tex/gregoriotex-spaces.tex; distances are in staff
 * intervals unless a TeX length is given, and counts are plain numbers.
 */
export class GregorioControls {
  private counts = new Map<string, number>();
  private spaceConfigs = new Map<string, Record<string, string | number>>();

  constructor(private ctxt: ChantContext) {}

  /**
   * the staff size as GregorioTeX's \grechangestaffsize counts it: 17 is
   * exsurge's default staff size (glyphScaling 1/16), and the size scales
   * the staff interval by n/17 the way TeX scales its scalable distances
   */
  get staffSize(): number {
    return (staffIntervalOf(this.ctxt) / DEFAULT_STAFF_INTERVAL) * 17;
  }

  /** \grechangestaffsize{n}: scales the whole staff by n/17 */
  set staffSize(n: number) {
    this.setStaffSize(n);
  }

  setStaffSize(n: number) {
    const ratio = n / this.staffSize;
    const glyphMultiplier = this.ctxt.glyphMultiplier || 1;
    // glyphScaling is the unmultiplied scaling times glyphMultiplier; scale
    // the unmultiplied part so the staff interval (which ignores the
    // multiplier) follows while the multiplier is kept
    this.ctxt.setGlyphScaling(
      (this.ctxt.glyphScaling / glyphMultiplier) * ratio,
      glyphMultiplier
    );
  }

  /** \grechangedim{nom}{valeur}{flag?}: changes an existing distance */
  changeDim(name: string, value: string | number, flag?: "fixed" | "scalable" | "inherited") {
    this.applyDim(name, value, flag, false);
  }

  /** \grecreatedim{nom}{valeur}{flag}: creates a distance (or changes it) */
  createDim(name: string, value: string | number, flag: "fixed" | "scalable" | "inherited" = "scalable") {
    this.applyDim(name, value, flag, true);
  }

  private applyDim(
    name: string,
    value: string | number,
    flag: "fixed" | "scalable" | "inherited" | undefined,
    create: boolean
  ) {
    const existing = this.ctxt.distances.spec(name);
    if (!existing && !create)
      throw new Error(`exsurge: cannot change the unknown Gregorio distance "${name}"`);
    const scalable = flag === "fixed" ? false : flag === "scalable" ? true : existing ? existing.scalable : true;
    let si: number;
    if (flag === "inherited") {
      // the value names another distance to take the value of
      const source = typeof value === "string" ? value : "";
      const sourceSi = distanceSi(this.ctxt, source);
      if (sourceSi === undefined)
        throw new Error(`exsurge: cannot inherit the unknown Gregorio distance "${source}"`);
      si = sourceSi;
    } else {
      si = parseDistanceValue(value);
    }
    const spec: StoredDistance = { value: si, scalable };
    if (!scalable) spec.fixedAbs = si * staffIntervalOf(this.ctxt);
    this.ctxt.distances.set(name, spec);
  }

  /** \grescaledim{nom}{on}: whether the distance scales with the staff size */
  scaleDim(name: string, on: boolean) {
    const spec = this.ctxt.distances.spec(name);
    if (!spec) throw new Error(`exsurge: cannot scale the unknown Gregorio distance "${name}"`);
    if (on === spec.scalable) return;
    if (on) {
      // back to scalable: keep the size it has now
      this.ctxt.distances.set(name, { value: distanceSi(this.ctxt, name)!, scalable: true });
    } else {
      this.ctxt.distances.set(name, {
        value: spec.value,
        scalable: false,
        fixedAbs: distanceSi(this.ctxt, name)! * staffIntervalOf(this.ctxt)
      });
    }
  }

  /**
   * \grechangestafflinethickness{n}: a factor on the staff line weight
   * (1 is the default for the staff size); it stays in effect as the
   * staff is resized
   */
  get staffLineThickness(): number {
    return this.ctxt.staffLineThickness;
  }
  set staffLineThickness(n: number) {
    this.ctxt.staffLineThickness = n;
    const multiplier = this.ctxt.glyphMultiplier || 1;
    this.ctxt.setGlyphScaling(this.ctxt.glyphScaling / multiplier, multiplier);
  }

  /** \gresetlines: whether the staff lines are drawn */
  get staffLineVisibility(): string {
    return this.ctxt.staffLineVisibility;
  }
  set staffLineVisibility(v: string) {
    this.ctxt.staffLineVisibility = v as ChantContext["staffLineVisibility"];
  }

  /** \gresetbarspacing: which bar@* distance family the bars use */
  get barSpacing(): "new" | "old" {
    return this.ctxt.barSpacing;
  }
  set barSpacing(v: "new" | "old") {
    if (v !== "new" && v !== "old")
      throw new Error(`exsurge: gregorio.barSpacing must be "new" or "old"`);
    this.ctxt.barSpacing = v;
  }

  /** \gresetnotes: whether note heads are drawn */
  get printNotes(): boolean {
    return this.ctxt.printNotes;
  }
  set printNotes(on: boolean) {
    this.ctxt.printNotes = on;
  }

  /** \greprintsigns: whether signs are drawn */
  get printSigns(): boolean {
    return this.ctxt.printSigns;
  }
  set printSigns(on: boolean) {
    this.ctxt.printSigns = on;
  }

  /** \gresetlinecolor{couleur}: the staff lines' color */
  get lineColor(): string {
    return this.ctxt.staffLineColor;
  }
  set lineColor(color: string) {
    this.ctxt.staffLineColor = color;
  }

  /** \gregoriocolor{couleur}: the neume lines' and signs' color */
  get color(): string {
    return this.ctxt.neumeLineColor;
  }
  set color(color: string) {
    this.ctxt.neumeLineColor = color;
  }

  /** \grebackgroundcolor{couleur}: the score's background color */
  get backgroundColor(): string {
    return this.ctxt.backgroundColor;
  }
  set backgroundColor(color: string) {
    this.ctxt.backgroundColor = color;
  }

  /** the text color every text type gets from setFont() */
  get textColor(): string {
    return this.ctxt.textColor;
  }
  set textColor(color: string) {
    this.ctxt.textColor = color;
  }

  /** the per-element styles set by changeStyle() (GregorioTeX's \grechangestyle) */
  get elementStyles(): { [element: string]: ElementStyle } {
    return this.ctxt.elementStyles;
  }

  /**
   * \grechangestyle{élément}{code TeX on}[off]: sets a style on a family of
   * elements.  Only the "color" property is understood — pass a color name
   * ("red", "#e5352c", "rgb(…)") or {color: "…"}; any other property is
   * ignored, since TeX's arbitrary code has no equivalent.  Families:
   * "staffLines", "neumes", "dividers".
   */
  changeStyle(element: string, style: string | ElementStyle): void {
    var s: ElementStyle =
      typeof style === "string" ? { color: style } : { ...style };
    if (s.color !== undefined) s.color = resolveColor(s.color);
    var existing = this.ctxt.elementStyles[element];
    this.ctxt.elementStyles[element] = existing
      ? { ...existing, ...s }
      : s;
  }

  /** \grechange… : removes an element's style, back to the historical fields */
  resetStyle(element: string): void {
    delete this.ctxt.elementStyles[element];
  }

  /** the distance names \grechangenextscorelinedim accepts */
  static readonly scoreLineDimNames = [
    "spaceabovelines",
    "spacelinestext",
    "spacebeneathtext"
  ];

  /**
   * \grechangenextscorelinedim{n}{nom}{valeur}{flag}: sets one distance for
   * line n (1-based) of the next score laid out.  name must be one of
   * scoreLineDimNames; value is a number of staff intervals or a TeX length
   * ("0.3cm").  The flag (fixed/scalable/inherited) is accepted for
   * compatibility and ignored: values are kept in staff intervals, which
   * already scale with the staff size.
   */
  changeNextScoreLineDim(
    line: number,
    name: string,
    value: number | string,
    flag?: string
  ): void {
    if (GregorioControls.scoreLineDimNames.indexOf(name) < 0)
      throw new Error(
        "changeNextScoreLineDim: unknown distance " +
          name +
          " (expected one of " +
          GregorioControls.scoreLineDimNames.join(", ") +
          ")"
      );
    var intervals =
      typeof value === "number"
        ? value
        : texLengthToStaffIntervals(value);
    if (intervals === undefined)
      throw new Error(
        "changeNextScoreLineDim: cannot read the length " + value
      );
    var pending = this.ctxt.pendingScoreLineDims;
    if (pending === undefined)
      pending = this.ctxt.pendingScoreLineDims = {};
    var dims = pending[line];
    if (dims === undefined) dims = pending[line] = {};
    dims[name] = intervals;
  }

  /** forgets the per-line distances waiting for the next score */
  resetNextScoreLineDims(): void {
    this.ctxt.pendingScoreLineDims = undefined;
  }

  /** the glyph substitutions set by changeGlyph() (\grechangeglyph) */
  get glyphSubstitutions(): { [glyphCode: string]: string } {
    return this.ctxt.glyphSubstitutions;
  }

  /**
   * \grechangeglyph{glyphe}{police}{codepoint}: draws another glyph in
   * place of the given one.  TeX names a font and a codepoint; exsurge's
   * glyphs are vector paths, not font codepoints, so the replacement is
   * another glyph code ("Punctum", "PodatusLower", …) — see GlyphCode.
   * The hollow (cavum) forms are separate codes: substitute e.g.
   * "PunctumCavum" to replace them too.
   */
  changeGlyph(glyph: string, replacement: string): void {
    this.ctxt.glyphSubstitutions[glyph] = replacement as GlyphCode;
    // the substituted glyph is read while the notations are laid out
    this.ctxt.invalidateNotationLayout();
  }

  /** \greresetglyph{glyphe}: forgets a glyph substitution */
  resetGlyph(glyph: string): void {
    delete this.ctxt.glyphSubstitutions[glyph];
    this.ctxt.invalidateNotationLayout();
  }

  /**
   * \\gresetgregoriofont[variant]{name}: the active GregorioTeX font spec —
   * "greciliae" (TeX's default), "gregorio", "granapadano", each with an
   * optional "-op" variant suffix (e.g. "gregorio-op").  When unset (the
   * default), the built-in JS glyphs are used.  Only glyphs with a TeX
   * equivalent come from the font; the rest keep the JS outlines, and the
   * staff metrics are unchanged.
   */
  get gregorioFont(): string | undefined {
    return this.ctxt.gregorioFont;
  }

  set gregorioFont(spec: string | undefined) {
    if (spec !== undefined && !(spec in gregorioFontTables))
      throw new Error(
        `exsurge: unknown Gregorio font "${spec}" (expected one of: ${Object.keys(gregorioFontTables).join(", ")})`
      );
    this.ctxt.gregorioFont = spec;
    this.ctxt.invalidateNotationLayout();
  }

  /** \grechangecount{nom}{entier}: sets a Gregorio count or penalty */
  changeCount(name: string, value: number) {
    this.counts.set(name, value);
  }

  /** a count set by changeCount(), or undefined */
  getCount(name: string): number | undefined {
    return this.counts.get(name);
  }

  /** a distance's value in staff intervals at the current staff size */
  distance(name: string): number | undefined {
    return distanceSi(this.ctxt, name);
  }

  /** a distance's spec: its value in staff intervals and whether it scales */
  distanceSpec(name: string): DistanceSpec & { bound: boolean } | undefined {
    const def = defsByName.get(name);
    const si = distanceSi(this.ctxt, name);
    const spec = this.ctxt.distances.spec(name);
    if (si === undefined || !spec) return undefined;
    return { value: si, scalable: spec.scalable, bound: !!(def && def.field) };
  }

  /** the names of the distances known, sorted */
  distanceNames(): string[] {
    return this.ctxt.distances.names();
  }

  /** registers a space configuration for loadSpaceConf() */
  registerSpaceConf(id: string, dims: Record<string, string | number>) {
    this.spaceConfigs.set(id, { ...dims });
  }

  /**
   * \greloadspaceconf{id}: applies a registered space configuration, or
   * "gsp-default" for GregorioTeX's own defaults (tex/gregoriotex-gsp-
   * default.tex).  Returns whether the configuration was found.  Applying
   * "gsp-default" changes the bound distances to TeX's values, so it changes
   * the layout where exsurge's defaults differed.
   */
  loadSpaceConf(id: string): boolean {
    let dims = this.spaceConfigs.get(id);
    if (!dims && id === "gsp-default") {
      dims = {};
      for (const def of GREGORIO_SPACES)
        if (def.tex !== undefined) dims[def.name] = def.tex;
    }
    if (!dims) return false;
    for (const name of Object.keys(dims)) {
      const def = defsByName.get(name);
      const value = dims[name];
      const si = typeof value === "number" ? value : parseDistanceValue(value);
      const spec: StoredDistance = {
        value: si,
        scalable: def ? def.scalable !== false : true
      };
      if (!spec.scalable) spec.fixedAbs = si * staffIntervalOf(this.ctxt);
      this.ctxt.distances.set(name, spec);
    }
    return true;
  }
}

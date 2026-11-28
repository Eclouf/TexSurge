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
import { resolveColor } from "./colors.js";
// the bound distances, with the fields that hold them today
const space = (name, tex, value, field, scalable) => ({ name, tex, value, field, scalable });
/**
 * GregorioTeX's named distances and their defaults (GregorioTeX 4.2.0's
 * gsp-default.tex; the 6.x additions noted in ANALYSE_GREGORIOTEX.md are left
 * out).  Only the distances marked with a field change what exsurge draws
 * today; the rest are kept so that changedim()/createDim() accept Gregorio's
 * names before their layout uses exist.
 */
export const GREGORIO_SPACES = [
    // the distances bound to ChantContext fields, with exsurge's current
    // defaults (in staff intervals) rather than TeX's
    space("intersyllablespacenotes", "0.24cm", 1.25, {
        name: "interSyllabicMultiplier",
        unit: "intraNeumeSpacing"
    }),
    space("interwordspacenotes", "0.27cm plus 0.15cm minus 0.05cm", 0.5, {
        name: "interVerbalMultiplier",
        unit: "intraNeumeSpacing"
    }),
    space("alterationspace", "0.07747cm", 1.0, {
        name: "accidentalSpaceMultiplier",
        unit: "intraNeumeSpacing"
    }),
    // (spaceabovelines is bound to spaceBetweenSystems, the gap between two
    // systems; minSpaceAboveStaff is only a minimum margin)
    space("spaceabovelines", "0.45576cm plus 0.36461cm minus 0.09114cm", 1.5, {
        name: "spaceBetweenSystems",
        unit: "staffIntervals"
    }),
    // the rest of gsp-default.tex's distances, for changedim() to accept
    space("interglyphspace", "0.06927cm plus 0.00363cm minus 0.00363cm", undefined, undefined),
    space("interelementspace", "0.06927cm plus 0.00182cm minus 0.00363cm", undefined, undefined),
    space("largerspace", "0.10938cm plus 0.01822cm minus 0.00911cm", undefined, undefined),
    space("halfspace", "0.03463cm plus 0.00091cm minus 0.00182cm", undefined, undefined),
    space("glyphspace", "0.21877cm plus 0.01822cm minus 0.01822cm", undefined, undefined),
    space("zerowidthspace", "0cm", undefined, undefined),
    space("clefflatspace", "0.05469cm plus 0.00638cm minus 0.00638cm", undefined, undefined),
    space("beforealterationspace", "0.1cm", undefined, undefined),
    space("beforelowchoralsignspace", "0.04556cm plus 0.00638cm minus 0.00638cm", undefined, undefined),
    space("spaceafterlineclef", "0.27345cm plus 0.14584cm minus 0.01367cm", 1.25, {
        name: "spaceAfterLineClef",
        unit: "staffIntervals"
    }),
    space("shortspaceafterlineclef", "0.2cm plus 0.2cm minus 0.01367cm", undefined, undefined),
    space("afterclefnospace", "0cm plus 0.27345cm", undefined, undefined),
    space("noclefspace", "0.1cm", undefined, undefined),
    space("clefchangespace", "0.27345cm plus 0.14584cm minus 0.01367cm", 1.25, {
        name: "clefChangeSpace",
        unit: "staffIntervals"
    }),
    space("intersyllablespacestretchhyphen", "0cm plus 0.05cm", undefined, undefined),
    space("interwordspacetext", "1ex plus 0.15cm minus 0.05cm", undefined, undefined),
    space("intersyllablespacenotes@alteration", "0.1cm", undefined, undefined),
    space("interwordspacenotes@alteration", "0.1cm plus 0.07cm minus 0.01cm", undefined, undefined),
    space("interwordspacenotes@euouae", "0.19cm plus 0.1cm minus 0.05cm", undefined, undefined),
    space("interwordspacetext@euouae", "0.8ex plus 0.1cm minus 0.05cm", undefined, undefined),
    space("bitrivirspace", "0.06927cm plus 0.00182cm minus 0.00546cm", undefined, undefined),
    space("bitristrospace", "0.06927cm plus 0.00182cm minus 0.00546cm", undefined, undefined),
    space("maximumspacewithoutdash", "0cm", undefined, undefined),
    space("spacebeforesigns", "0.05cm plus 0.004cm minus 0.004cm", undefined, undefined),
    space("spaceaftersigns", "0.08203cm plus 0.0082cm minus 0.0082cm", undefined, undefined),
    space("moraadjustment", "0.05cm", undefined, undefined),
    space("moraadjustmentbar", "0cm", undefined, undefined),
    space("alterationadjustmentbar", "0.07cm", undefined, undefined),
    space("additionallineswidth", "0.14584cm", 1.0157, {
        name: "ledgerLineOverhang",
        unit: "staffIntervals"
    }),
    space("additionalcustoslineswidth", "0.09114cm", 0.6347, {
        name: "custosLedgerLineOverhang",
        unit: "staffIntervals"
    }),
    space("spacebeforeinlinecustos", "0.10938cm plus 0.01822cm minus 0.00911cm", 1.25, {
        name: "spaceBeforeInlineCustos",
        unit: "staffIntervals"
    }),
    space("spacebeforeeolcustos", "0.3cm", 0, {
        name: "spaceBeforeEolCustos",
        unit: "staffIntervals"
    }), // 6.x: 0.23cm
    space("afterinitialshift", "0.2457cm", undefined, undefined),
    space("beforeinitialshift", "0.2457cm", undefined, undefined),
    space("manualinitialwidth", "0cm", undefined, undefined),
    space("minimalspaceatlinebeginning", "0.05cm", undefined, undefined),
    space("initialraise", "0cm", undefined, undefined),
    space("annotationseparation", "0.05cm", undefined, undefined),
    space("annotationraise", "0cm", undefined, undefined),
    space("commentaryseparation", "0.05cm", undefined, undefined),
    space("commentaryraise", "0.2cm", undefined, undefined),
    space("choralsigndownshift", "0.00911cm", undefined, undefined),
    space("choralsignupshift", "0.04556cm", undefined, undefined),
    space("translationheight", "0.5cm", undefined, undefined),
    space("spacelinestext", "0.60617cm", undefined, undefined),
    space("spacebeneathtext", "0cm", undefined, undefined),
    space("abovelinestextraise", "-0.1cm", undefined, undefined),
    space("abovelinestextheight", "0.3cm", undefined, undefined),
    space("braceshift", "0cm", undefined, undefined),
    space("curlybraceaccentusshift", "-0.05cm", undefined, undefined),
    space("clivisalignmentmin", "0.3cm", undefined, undefined),
    space("nabcinterelementspace", "0.06927cm plus 0.00182cm minus 0.00363cm", undefined, undefined),
    space("nabclargerspace", "0.10938cm plus 0.01822cm minus 0.00911cm", undefined, undefined),
    space("overslurshift", "0.05cm", undefined, undefined),
    space("underslurshift", "0.01cm", undefined, undefined),
    space("divisiofinalissep", "0.1094cm", 1.0, {
        name: "divisioFinalisSeparation",
        unit: "intraNeumeSpacing"
    }),
    space("overhepisemalowshift", "0.02287cm", undefined, undefined),
    space("overhepisemahighshift", "0.10066cm", undefined, undefined),
    space("underhepisemalowshift", "0.02763cm", undefined, undefined),
    space("underhepisemahighshift", "0.10981cm", undefined, undefined),
    space("hepisemamiddleshift", "0.07206cm", undefined, undefined),
    space("vepisemalowshift", "-0.01262cm", undefined, undefined),
    space("vepisemahighshift", "0.06634cm", undefined, undefined),
    space("raresignshift", "0.18302cm", undefined, undefined),
    space("spacearoundclefbars", "0.03645cm plus 0.00455cm minus 0.0009cm", undefined, undefined),
    space("bar@rubber", "0cm plus 0.22787cm minus 0.02cm", undefined, undefined),
    space("textbartextspace", "0.24611cm plus 0.13672cm minus 0.04921cm", undefined, undefined),
    space("notebarspace", "0.31903cm plus 0.27345cm minus 0.02824cm", 1.25, {
        name: "noteBarSpace",
        unit: "staffIntervals"
    }),
    space("maxbaroffsettextleft", "0.6cm", undefined, undefined),
    space("maxbaroffsettextright", "0cm", undefined, undefined),
    // TeX paragraph parameters, in pt and not scaled with the staff size
    space("parskip", "0pt plus 1pt", undefined, undefined, false),
    space("lineskip", "1pt", undefined, undefined, false),
    space("baselineskip", "14.5pt", undefined, undefined, false),
    space("lineskiplimit", "0pt", undefined, undefined, false)
];
const defsByName = new Map(GREGORIO_SPACES.map((def) => [def.name, def]));
// staffInterval with the default glyph scaling (1/16), which is Gregorio's
// staff size 17 as far as exsurge's scale goes; a fallback for the moments
// of the constructor before setGlyphScaling() has run
const DEFAULT_STAFF_INTERVAL = 6.25;
function staffIntervalOf(ctxt) {
    return ctxt.staffInterval || DEFAULT_STAFF_INTERVAL;
}
// intraNeumeSpacing is always staffInterval / 2 (setGlyphScaling()); the
// fallback covers the same early-constructor moments
function intraNeumePerStaffInterval(ctxt) {
    return ctxt.staffInterval ? ctxt.intraNeumeSpacing / ctxt.staffInterval : 0.5;
}
function fieldUnitSize(ctxt, unit) {
    return unit === "staffIntervals" ? staffIntervalOf(ctxt) : ctxt.intraNeumeSpacing || staffIntervalOf(ctxt) / 2;
}
/** the stored spec of a distance, or undefined */
export function distanceSpecOf(ctxt, name) {
    return ctxt.distances.spec(name);
}
/**
 * the distance's value in staff intervals at the current staff size: a
 * non-scalable distance's fixed size divided by the staff interval, so it
 * stays the same size in user units as the staff changes
 */
export function distanceSi(ctxt, name) {
    const spec = distanceSpecOf(ctxt, name);
    if (!spec)
        return undefined;
    if (!spec.scalable && spec.fixedAbs !== undefined)
        return spec.fixedAbs / staffIntervalOf(ctxt);
    return spec.value;
}
/**
 * the value of the ChantContext field bound to the distance `name`, in the
 * field's own units (see GregorioSpaceDef.field)
 */
export function boundFieldGet(ctxt, name) {
    const def = defsByName.get(name);
    if (!def || !def.field)
        throw new Error(`exsurge: "${name}" is not a bound Gregorio distance`);
    const spec = ctxt.distances.spec(name);
    if (!spec)
        throw new Error(`exsurge: unknown Gregorio distance "${name}"`);
    const insRatio = intraNeumePerStaffInterval(ctxt);
    const si = !spec.scalable && spec.fixedAbs !== undefined
        ? spec.fixedAbs / staffIntervalOf(ctxt)
        : spec.value;
    return def.field.unit === "staffIntervals" ? si : si / insRatio;
}
/**
 * a distance given as a string: a TeX length ("0.24cm plus …"), a size in
 * pixels ("12px", an absolute size like TeX's fixed distances), or a plain
 * number in staff intervals
 */
function stringToStaffIntervals(ctxt, value) {
    const trimmed = value.trim();
    const px = trimmed.match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))\s*px$/i);
    if (px)
        return Number(px[1].replace(",", ".")) / staffIntervalOf(ctxt);
    const si = texLengthToStaffIntervals(trimmed);
    if (si !== undefined)
        return si;
    const plain = Number(trimmed);
    if (trimmed !== "" && !Number.isNaN(plain))
        return plain;
    throw new Error(`exsurge: cannot read the distance "${value}"`);
}
/**
 * sets the ChantContext field bound to the distance `name`.  `fieldValue` is
 * in the field's own units, or a string read as a TeX length, a size in
 * pixels, or a number of staff intervals; the distance's scalable flag is
 * kept
 */
export function boundFieldSet(ctxt, name, fieldValue) {
    const def = defsByName.get(name);
    if (!def || !def.field)
        throw new Error(`exsurge: "${name}" is not a bound Gregorio distance`);
    let value = fieldValue;
    if (typeof value === "string") {
        const si = stringToStaffIntervals(ctxt, value);
        const insRatio = intraNeumePerStaffInterval(ctxt);
        value = def.field.unit === "staffIntervals" ? si : si / insRatio;
    }
    const insRatio = intraNeumePerStaffInterval(ctxt);
    const fieldNumber = typeof fieldValue === "string" ? value : fieldValue;
    const si = def.field.unit === "staffIntervals" ? fieldNumber : fieldNumber * insRatio;
    const spec = ctxt.distances.spec(name);
    const next = { value: si, scalable: spec ? spec.scalable : true };
    if (spec && !spec.scalable)
        // the field's new size in user units stays fixed as the staff changes
        next.fixedAbs = fieldNumber * fieldUnitSize(ctxt, def.field.unit);
    ctxt.distances.set(name, next);
}
/** parses a distance value: a number of staff intervals, or a TeX length */
function parseDistanceValue(value) {
    if (typeof value === "number")
        return value;
    const si = texLengthToStaffIntervals(value);
    if (si !== undefined)
        return si;
    const trimmed = value.trim();
    const plain = Number(trimmed);
    if (trimmed !== "" && !Number.isNaN(plain))
        return plain;
    throw new Error(`exsurge: cannot read the Gregorio distance "${value}"`);
}
/**
 * the distances a ChantContext keeps, by GregorioTeX's names, in staff
 * intervals.  ChantContext.distances.
 */
export class DistanceStore {
    /**
     * @param onChange called after each set(), so that a ChantContext can
     * mark the notations being laid out as needing layout again
     */
    constructor(defs = GREGORIO_SPACES, onChange) {
        this.onChange = onChange;
        this.specs = new Map();
        for (const def of defs) {
            const value = def.value !== undefined
                ? def.value
                : def.tex !== undefined
                    ? texLengthToStaffIntervals(def.tex)
                    : undefined;
            if (value !== undefined)
                this.specs.set(def.name, { value, scalable: def.scalable !== false });
        }
    }
    /** the distance's stored spec, or undefined */
    spec(name) {
        const spec = this.specs.get(name);
        return spec && Object.assign({}, spec);
    }
    has(name) {
        return this.specs.has(name);
    }
    /** the names of the distances known, sorted */
    names() {
        return Array.from(this.specs.keys()).sort();
    }
    /** sets a distance's spec (value in staff intervals) */
    set(name, spec) {
        this.specs.set(name, Object.assign({}, spec));
        if (this.onChange)
            this.onChange();
    }
}
/**
 * GregorioTeX's \grechange… controls, as ChantContext.gregorio.  The names
 * and arguments follow tex/gregoriotex-spaces.tex; distances are in staff
 * intervals unless a TeX length is given, and counts are plain numbers.
 */
export class GregorioControls {
    constructor(ctxt) {
        this.ctxt = ctxt;
        this.counts = new Map();
        this.spaceConfigs = new Map();
    }
    /**
     * the staff size as GregorioTeX's \grechangestaffsize counts it: 17 is
     * exsurge's default staff size (glyphScaling 1/16), and the size scales
     * the staff interval by n/17 the way TeX scales its scalable distances
     */
    get staffSize() {
        return (staffIntervalOf(this.ctxt) / DEFAULT_STAFF_INTERVAL) * 17;
    }
    /** \grechangestaffsize{n}: scales the whole staff by n/17 */
    set staffSize(n) {
        this.setStaffSize(n);
    }
    setStaffSize(n) {
        const ratio = n / this.staffSize;
        const glyphMultiplier = this.ctxt.glyphMultiplier || 1;
        // glyphScaling is the unmultiplied scaling times glyphMultiplier; scale
        // the unmultiplied part so the staff interval (which ignores the
        // multiplier) follows while the multiplier is kept
        this.ctxt.setGlyphScaling((this.ctxt.glyphScaling / glyphMultiplier) * ratio, glyphMultiplier);
    }
    /** \grechangedim{nom}{valeur}{flag?}: changes an existing distance */
    changeDim(name, value, flag) {
        this.applyDim(name, value, flag, false);
    }
    /** \grecreatedim{nom}{valeur}{flag}: creates a distance (or changes it) */
    createDim(name, value, flag = "scalable") {
        this.applyDim(name, value, flag, true);
    }
    applyDim(name, value, flag, create) {
        const existing = this.ctxt.distances.spec(name);
        if (!existing && !create)
            throw new Error(`exsurge: cannot change the unknown Gregorio distance "${name}"`);
        const scalable = flag === "fixed" ? false : flag === "scalable" ? true : existing ? existing.scalable : true;
        let si;
        if (flag === "inherited") {
            // the value names another distance to take the value of
            const source = typeof value === "string" ? value : "";
            const sourceSi = distanceSi(this.ctxt, source);
            if (sourceSi === undefined)
                throw new Error(`exsurge: cannot inherit the unknown Gregorio distance "${source}"`);
            si = sourceSi;
        }
        else {
            si = parseDistanceValue(value);
        }
        const spec = { value: si, scalable };
        if (!scalable)
            spec.fixedAbs = si * staffIntervalOf(this.ctxt);
        this.ctxt.distances.set(name, spec);
    }
    /** \grescaledim{nom}{on}: whether the distance scales with the staff size */
    scaleDim(name, on) {
        const spec = this.ctxt.distances.spec(name);
        if (!spec)
            throw new Error(`exsurge: cannot scale the unknown Gregorio distance "${name}"`);
        if (on === spec.scalable)
            return;
        if (on) {
            // back to scalable: keep the size it has now
            this.ctxt.distances.set(name, { value: distanceSi(this.ctxt, name), scalable: true });
        }
        else {
            this.ctxt.distances.set(name, {
                value: spec.value,
                scalable: false,
                fixedAbs: distanceSi(this.ctxt, name) * staffIntervalOf(this.ctxt)
            });
        }
    }
    /**
     * \grechangestafflinethickness{n}: a factor on the staff line weight
     * (1 is the default for the staff size); it stays in effect as the
     * staff is resized
     */
    get staffLineThickness() {
        return this.ctxt.staffLineThickness;
    }
    set staffLineThickness(n) {
        this.ctxt.staffLineThickness = n;
        const multiplier = this.ctxt.glyphMultiplier || 1;
        this.ctxt.setGlyphScaling(this.ctxt.glyphScaling / multiplier, multiplier);
    }
    /** \gresetlines: whether the staff lines are drawn */
    get staffLineVisibility() {
        return this.ctxt.staffLineVisibility;
    }
    set staffLineVisibility(v) {
        this.ctxt.staffLineVisibility = v;
    }
    /** \gresetnotes: whether note heads are drawn */
    get printNotes() {
        return this.ctxt.printNotes;
    }
    set printNotes(on) {
        this.ctxt.printNotes = on;
    }
    /** \greprintsigns: whether signs are drawn */
    get printSigns() {
        return this.ctxt.printSigns;
    }
    set printSigns(on) {
        this.ctxt.printSigns = on;
    }
    /** \gresetlinecolor{couleur}: the staff lines' color */
    get lineColor() {
        return this.ctxt.staffLineColor;
    }
    set lineColor(color) {
        this.ctxt.staffLineColor = color;
    }
    /** \gregoriocolor{couleur}: the neume lines' and signs' color */
    get color() {
        return this.ctxt.neumeLineColor;
    }
    set color(color) {
        this.ctxt.neumeLineColor = color;
    }
    /** \grebackgroundcolor{couleur}: the score's background color */
    get backgroundColor() {
        return this.ctxt.backgroundColor;
    }
    set backgroundColor(color) {
        this.ctxt.backgroundColor = color;
    }
    /** the text color every text type gets from setFont() */
    get textColor() {
        return this.ctxt.textColor;
    }
    set textColor(color) {
        this.ctxt.textColor = color;
    }
    /** the per-element styles set by changeStyle() (GregorioTeX's \grechangestyle) */
    get elementStyles() {
        return this.ctxt.elementStyles;
    }
    /**
     * \grechangestyle{élément}{code TeX on}[off]: sets a style on a family of
     * elements.  Only the "color" property is understood — pass a color name
     * ("red", "#e5352c", "rgb(…)") or {color: "…"}; any other property is
     * ignored, since TeX's arbitrary code has no equivalent.  Families:
     * "staffLines", "neumes", "dividers".
     */
    changeStyle(element, style) {
        var s = typeof style === "string" ? { color: style } : Object.assign({}, style);
        if (s.color !== undefined)
            s.color = resolveColor(s.color);
        var existing = this.ctxt.elementStyles[element];
        this.ctxt.elementStyles[element] = existing
            ? Object.assign(Object.assign({}, existing), s) : s;
    }
    /** \grechange… : removes an element's style, back to the historical fields */
    resetStyle(element) {
        delete this.ctxt.elementStyles[element];
    }
    /**
     * \grechangenextscorelinedim{n}{nom}{valeur}{flag}: sets one distance for
     * line n (1-based) of the next score laid out.  name must be one of
     * scoreLineDimNames; value is a number of staff intervals or a TeX length
     * ("0.3cm").  The flag (fixed/scalable/inherited) is accepted for
     * compatibility and ignored: values are kept in staff intervals, which
     * already scale with the staff size.
     */
    changeNextScoreLineDim(line, name, value, flag) {
        if (GregorioControls.scoreLineDimNames.indexOf(name) < 0)
            throw new Error("changeNextScoreLineDim: unknown distance " +
                name +
                " (expected one of " +
                GregorioControls.scoreLineDimNames.join(", ") +
                ")");
        var intervals = typeof value === "number"
            ? value
            : texLengthToStaffIntervals(value);
        if (intervals === undefined)
            throw new Error("changeNextScoreLineDim: cannot read the length " + value);
        var pending = this.ctxt.pendingScoreLineDims;
        if (pending === undefined)
            pending = this.ctxt.pendingScoreLineDims = {};
        var dims = pending[line];
        if (dims === undefined)
            dims = pending[line] = {};
        dims[name] = intervals;
    }
    /** forgets the per-line distances waiting for the next score */
    resetNextScoreLineDims() {
        this.ctxt.pendingScoreLineDims = undefined;
    }
    /** the glyph substitutions set by changeGlyph() (\grechangeglyph) */
    get glyphSubstitutions() {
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
    changeGlyph(glyph, replacement) {
        this.ctxt.glyphSubstitutions[glyph] = replacement;
        // the substituted glyph is read while the notations are laid out
        this.ctxt.invalidateNotationLayout();
    }
    /** \greresetglyph{glyphe}: forgets a glyph substitution */
    resetGlyph(glyph) {
        delete this.ctxt.glyphSubstitutions[glyph];
        this.ctxt.invalidateNotationLayout();
    }
    /** \grechangecount{nom}{entier}: sets a Gregorio count or penalty */
    changeCount(name, value) {
        this.counts.set(name, value);
    }
    /** a count set by changeCount(), or undefined */
    getCount(name) {
        return this.counts.get(name);
    }
    /** a distance's value in staff intervals at the current staff size */
    distance(name) {
        return distanceSi(this.ctxt, name);
    }
    /** a distance's spec: its value in staff intervals and whether it scales */
    distanceSpec(name) {
        const def = defsByName.get(name);
        const si = distanceSi(this.ctxt, name);
        const spec = this.ctxt.distances.spec(name);
        if (si === undefined || !spec)
            return undefined;
        return { value: si, scalable: spec.scalable, bound: !!(def && def.field) };
    }
    /** the names of the distances known, sorted */
    distanceNames() {
        return this.ctxt.distances.names();
    }
    /** registers a space configuration for loadSpaceConf() */
    registerSpaceConf(id, dims) {
        this.spaceConfigs.set(id, Object.assign({}, dims));
    }
    /**
     * \greloadspaceconf{id}: applies a registered space configuration, or
     * "gsp-default" for GregorioTeX's own defaults (tex/gregoriotex-gsp-
     * default.tex).  Returns whether the configuration was found.  Applying
     * "gsp-default" changes the bound distances to TeX's values, so it changes
     * the layout where exsurge's defaults differed.
     */
    loadSpaceConf(id) {
        let dims = this.spaceConfigs.get(id);
        if (!dims && id === "gsp-default") {
            dims = {};
            for (const def of GREGORIO_SPACES)
                if (def.tex !== undefined)
                    dims[def.name] = def.tex;
        }
        if (!dims)
            return false;
        for (const name of Object.keys(dims)) {
            const def = defsByName.get(name);
            const value = dims[name];
            const si = typeof value === "number" ? value : parseDistanceValue(value);
            const spec = {
                value: si,
                scalable: def ? def.scalable !== false : true
            };
            if (!spec.scalable)
                spec.fixedAbs = si * staffIntervalOf(this.ctxt);
            this.ctxt.distances.set(name, spec);
        }
        return true;
    }
}
/** the distance names \grechangenextscorelinedim accepts */
GregorioControls.scoreLineDimNames = [
    "spaceabovelines",
    "spacelinestext",
    "spacebeneathtext"
];
//# sourceMappingURL=Exsurge.Distances.js.map
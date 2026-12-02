import type { ChantContext, ElementStyle } from "./Exsurge.Drawing.js";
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
    field?: {
        name: string;
        unit: DistanceUnit;
    };
}
/**
 * GregorioTeX's named distances and their defaults (GregorioTeX 4.2.0's
 * gsp-default.tex; the 6.x additions noted in ANALYSE_GREGORIOTEX.md are left
 * out).  Only the distances marked with a field change what exsurge draws
 * today; the rest are kept so that changedim()/createDim() accept Gregorio's
 * names before their layout uses exist.
 */
export declare const GREGORIO_SPACES: readonly GregorioSpaceDef[];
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
/** the stored spec of a distance, or undefined */
export declare function distanceSpecOf(ctxt: ChantContext, name: string): StoredDistance | undefined;
/**
 * the distance's value in staff intervals at the current staff size: a
 * non-scalable distance's fixed size divided by the staff interval, so it
 * stays the same size in user units as the staff changes
 */
export declare function distanceSi(ctxt: ChantContext, name: string): number | undefined;
/**
 * how far a registered *shift distance is from its TeX default, in staff
 * intervals; 0 when the distance isn't registered.  Layout code whose
 * constants already fold in the TeX default (slur, choral sign and brace
 * attach offsets) adds this delta so that gregorio.changeDim() moves the
 * element while the default rendering is unchanged.
 */
export declare function gregorioShiftDelta(ctxt: ChantContext, name: string, texDefault: string): number;
/**
 * how far a registered distance is from its TeX default, in staff
 * intervals; 0 when the distance isn't registered or has no TeX form.
 * Unlike gregorioShiftDelta the TeX default comes from the registry, so
 * callers don't repeat the literal.  For distances whose JS layout does
 * not already fold in the TeX value, callers add this delta to their own
 * spacing: changeDim() then expresses the deviation from TeX while the
 * default rendering is unchanged.
 */
export declare function gregorioDistanceDelta(ctxt: ChantContext, name: string): number;
/**
 * the value of the ChantContext field bound to the distance `name`, in the
 * field's own units (see GregorioSpaceDef.field)
 */
export declare function boundFieldGet(ctxt: ChantContext, name: string): number;
/**
 * sets the ChantContext field bound to the distance `name`.  `fieldValue` is
 * in the field's own units, or a string read as a TeX length, a size in
 * pixels, or a number of staff intervals; the distance's scalable flag is
 * kept
 */
export declare function boundFieldSet(ctxt: ChantContext, name: string, fieldValue: number | string): void;
/**
 * the distances a ChantContext keeps, by GregorioTeX's names, in staff
 * intervals.  ChantContext.distances.
 */
export declare class DistanceStore {
    private onChange?;
    private specs;
    /**
     * @param onChange called after each set(), so that a ChantContext can
     * mark the notations being laid out as needing layout again
     */
    constructor(defs?: readonly GregorioSpaceDef[], onChange?: (() => void) | undefined);
    /** the distance's stored spec, or undefined */
    spec(name: string): StoredDistance | undefined;
    has(name: string): boolean;
    /** the names of the distances known, sorted */
    names(): string[];
    /** sets a distance's spec (value in staff intervals) */
    set(name: string, spec: StoredDistance): void;
}
/**
 * GregorioTeX's \grechange… controls, as ChantContext.gregorio.  The names
 * and arguments follow tex/gregoriotex-spaces.tex; distances are in staff
 * intervals unless a TeX length is given, and counts are plain numbers.
 */
export declare class GregorioControls {
    private ctxt;
    private counts;
    private spaceConfigs;
    constructor(ctxt: ChantContext);
    /**
     * the staff size as GregorioTeX's \grechangestaffsize counts it: 17 is
     * exsurge's default staff size (glyphScaling 1/16), and the size scales
     * the staff interval by n/17 the way TeX scales its scalable distances
     */
    get staffSize(): number;
    /** \grechangestaffsize{n}: scales the whole staff by n/17 */
    set staffSize(n: number);
    setStaffSize(n: number): void;
    /** \grechangedim{nom}{valeur}{flag?}: changes an existing distance */
    changeDim(name: string, value: string | number, flag?: "fixed" | "scalable" | "inherited"): void;
    /** \grecreatedim{nom}{valeur}{flag}: creates a distance (or changes it) */
    createDim(name: string, value: string | number, flag?: "fixed" | "scalable" | "inherited"): void;
    private applyDim;
    /** \grescaledim{nom}{on}: whether the distance scales with the staff size */
    scaleDim(name: string, on: boolean): void;
    /**
     * \grechangestafflinethickness{n}: a factor on the staff line weight
     * (1 is the default for the staff size); it stays in effect as the
     * staff is resized
     */
    get staffLineThickness(): number;
    set staffLineThickness(n: number);
    /** \gresetlines: whether the staff lines are drawn */
    get staffLineVisibility(): string;
    set staffLineVisibility(v: string);
    /** \gresetbarspacing: which bar@* distance family the bars use */
    get barSpacing(): "new" | "old";
    set barSpacing(v: "new" | "old");
    /** \gresetnotes: whether note heads are drawn */
    get printNotes(): boolean;
    set printNotes(on: boolean);
    /** \greprintsigns: whether signs are drawn */
    get printSigns(): boolean;
    set printSigns(on: boolean);
    /** \gresetlinecolor{couleur}: the staff lines' color */
    get lineColor(): string;
    set lineColor(color: string);
    /** \gregoriocolor{couleur}: the neume lines' and signs' color */
    get color(): string;
    set color(color: string);
    /** \grebackgroundcolor{couleur}: the score's background color */
    get backgroundColor(): string;
    set backgroundColor(color: string);
    /** the text color every text type gets from setFont() */
    get textColor(): string;
    set textColor(color: string);
    /** the per-element styles set by changeStyle() (GregorioTeX's \grechangestyle) */
    get elementStyles(): {
        [element: string]: ElementStyle;
    };
    /**
     * \grechangestyle{élément}{code TeX on}[off]: sets a style on a family of
     * elements.  Only the "color" property is understood — pass a color name
     * ("red", "#e5352c", "rgb(…)") or {color: "…"}; any other property is
     * ignored, since TeX's arbitrary code has no equivalent.  Families:
     * "staffLines", "neumes", "dividers".
     */
    changeStyle(element: string, style: string | ElementStyle): void;
    /** \grechange… : removes an element's style, back to the historical fields */
    resetStyle(element: string): void;
    /** the distance names \grechangenextscorelinedim accepts */
    static readonly scoreLineDimNames: string[];
    /**
     * \grechangenextscorelinedim{n}{nom}{valeur}{flag}: sets one distance for
     * line n (1-based) of the next score laid out.  name must be one of
     * scoreLineDimNames; value is a number of staff intervals or a TeX length
     * ("0.3cm").  The flag (fixed/scalable/inherited) is accepted for
     * compatibility and ignored: values are kept in staff intervals, which
     * already scale with the staff size.
     */
    changeNextScoreLineDim(line: number, name: string, value: number | string, flag?: string): void;
    /** forgets the per-line distances waiting for the next score */
    resetNextScoreLineDims(): void;
    /** the glyph substitutions set by changeGlyph() (\grechangeglyph) */
    get glyphSubstitutions(): {
        [glyphCode: string]: string;
    };
    /**
     * \grechangeglyph{glyphe}{police}{codepoint}: draws another glyph in
     * place of the given one.  TeX names a font and a codepoint; exsurge's
     * glyphs are vector paths, not font codepoints, so the replacement is
     * another glyph code ("Punctum", "PodatusLower", …) — see GlyphCode.
     * The hollow (cavum) forms are separate codes: substitute e.g.
     * "PunctumCavum" to replace them too.
     */
    changeGlyph(glyph: string, replacement: string): void;
    /** \greresetglyph{glyphe}: forgets a glyph substitution */
    resetGlyph(glyph: string): void;
    /**
     * \\gresetgregoriofont[variant]{name}: the active GregorioTeX font spec —
     * "greciliae" (TeX's default), "gregorio", "granapadano", each with an
     * optional "-op" variant suffix (e.g. "gregorio-op").  When unset (the
     * default), the built-in JS glyphs are used.  Only glyphs with a TeX
     * equivalent come from the font; the rest keep the JS outlines, and the
     * staff metrics are unchanged.
     */
    get gregorioFont(): string | undefined;
    set gregorioFont(spec: string | undefined);
    /** \grechangecount{nom}{entier}: sets a Gregorio count or penalty */
    changeCount(name: string, value: number): void;
    /** a count set by changeCount(), or undefined */
    getCount(name: string): number | undefined;
    /** a distance's value in staff intervals at the current staff size */
    distance(name: string): number | undefined;
    /** a distance's spec: its value in staff intervals and whether it scales */
    distanceSpec(name: string): DistanceSpec & {
        bound: boolean;
    } | undefined;
    /** the names of the distances known, sorted */
    distanceNames(): string[];
    /** registers a space configuration for loadSpaceConf() */
    registerSpaceConf(id: string, dims: Record<string, string | number>): void;
    /**
     * \greloadspaceconf{id}: applies a registered space configuration, or
     * "gsp-default" for GregorioTeX's own defaults (tex/gregoriotex-gsp-
     * default.tex).  Returns whether the configuration was found.  Applying
     * "gsp-default" changes the bound distances to TeX's values, so it changes
     * the layout where exsurge's defaults differed.
     */
    loadSpaceConf(id: string): boolean;
}
//# sourceMappingURL=Exsurge.Distances.d.ts.map
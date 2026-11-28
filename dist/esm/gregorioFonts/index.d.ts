import type { Glyph } from "../Exsurge.Glyphs.js";
import type { GlyphCode } from "../Exsurge.Drawing.js";
export interface GregorioFontTables {
    glyphs: {
        [glyphCode in GlyphCode]?: Glyph;
    };
    holeGlyphs: {
        [glyphCode in GlyphCode]?: Glyph;
    };
    hollowGlyphs: {
        [glyphCode in GlyphCode]?: Glyph;
    };
}
/** the available \\gresetgregoriofont specs, keyed by TeX font name */
export declare const gregorioFontTables: {
    [spec: string]: GregorioFontTables;
};
//# sourceMappingURL=index.d.ts.map
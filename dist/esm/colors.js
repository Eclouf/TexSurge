// Color names as GregorioTeX takes them (xcolor names, #hex, rgb(), ...),
// resolved to what exsurge's SVG and canvas output understands.
// the xcolor names that differ from (or are worth pinning down against) the
// CSS names of the same spelling; every other name is passed through for the
// CSS engine to resolve
const texColorNames = {
    black: "#000000",
    white: "#ffffff",
    red: "#ff0000",
    green: "#008000",
    blue: "#0000ff",
    cyan: "#00ffff",
    magenta: "#ff00ff",
    yellow: "#ffff00",
    gray: "#808080",
    grey: "#808080",
    darkgray: "#a9a9a9",
    darkgrey: "#a9a9a9",
    lightgray: "#d3d3d3",
    lightgrey: "#d3d3d3",
    brown: "#a52a2a",
    orange: "#ffa500",
    purple: "#800080",
    violet: "#ee82ee",
    pink: "#ffc0cb",
    lime: "#00ff00",
    navy: "#000080",
    teal: "#008080",
    olive: "#808000",
    maroon: "#800000",
    silver: "#c0c0c0",
    aqua: "#00ffff"
};
/**
 * a color as GregorioTeX writes it (an xcolor name, #rgb/#rrggbb, rgb(),
 * rgba(), hsl() or a CSS color name), resolved to a CSS color; an unknown
 * name is passed through unchanged
 */
export function resolveColor(value) {
    var color = value.trim();
    if (!color)
        return color;
    if (color.charAt(0) === "#")
        return color;
    if (/^(?:rgb|hsl)a?\(/i.test(color))
        return color;
    var named = texColorNames[color.toLowerCase()];
    return named !== undefined ? named : color;
}
//# sourceMappingURL=colors.js.map
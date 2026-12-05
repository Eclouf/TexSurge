// tex2texsurge core — pure ESM, no Node APIs.
// Shared by tools/tex2texsurge/convert.mjs (CLI) and site/convert.html.
//
// convertTexToExsurge(texName, texText, io, opts)
//   io.exists(path) / io.readFile(path) / io.writeFile(path, content)
//   texDir: directory prefix used to resolve \gregorioscore{…} paths
//   out:    output directory prefix for config.js / report.md / *.gabc

import { GREGORIO_DISTANCE_NAMES } from "./gregorio-distance-names.js";

const KNOWN_DISTANCES = new Set(GREGORIO_DISTANCE_NAMES);

// ---------------------------------------------------------------------------
// i18n — opts.lang === "en" translates report headings and warning reasons.
// Any other value keeps the historical French output (CLI default unchanged).
// ---------------------------------------------------------------------------

// exact-match translations of the static French warning reasons
const REASON_EN_EXACT = {
  "font/color ignorés (taille par la portée)": "font/color ignored (size comes from staff spacing)",
  "le mode TeX n'a pas de TextStyle JS dédié": "the TeX mode has no dedicated JS TextStyle",
  "idem modeline": "same as modeline",
  "pas de style commentary dans exsurge": "no commentary style in exsurge",
  "pas de style elision dans exsurge": "no elision style in exsurge",
  "géré par nabcFonts/nabcSize": "handled by nabcFonts/nabcSize",
  "seule la couleur est supportée (elementStyles) — fonte/taille ignorées":
    "only color is supported (elementStyles) — font/size ignored",
  "arguments manquants": "missing arguments",
  "distance inconnue d'exsurge": "unknown exsurge distance",
  "valeur attendue true/false": "expected value true/false",
  "nombre attendu": "expected number",
  "attendu vowel|syllable|firstletter": "expected vowel|syllable|firstletter",
  "attendu roman-majuscule|roman-minuscule|arabic": "expected roman-majuscule|roman-minuscule|arabic",
  "attendu left|center": "expected left|center",
  "pas d'équivalent direct — voir ctxt.lyricTie": "no direct equivalent — see ctxt.lyricTie",
  "entier attendu": "expected integer",
  "valeur inconnue": "unknown value",
  "lettrine ornée : pas d'équivalent JS (_dropCap n'accepte qu'un glyphe texte)_":
    "ornate drop cap: no JS equivalent (_dropCap only accepts a text glyph)_",
  "nom de fonte attendu": "expected font name",
  "facteur d'échelle de fonte non supporté — utiliser gregorioFont":
    "font scale factor not supported — use gregorioFont",
  "attendu visible|invisible|phantom": "expected visible|invisible|phantom",
  "valeur de visibilité inconnue": "unknown visibility value",
  "couleur non résolue": "unresolved color",
  "commentary TeX : pas de destination JS dédiée": "TeX commentary: no dedicated JS destination",
  "nom manquant": "missing name",
  "symboles personnalisés non supportés": "custom symbols not supported",
  "glyphes changés non supportés": "changed glyphs not supported",
  "glyphes cavum changés non supportés": "changed cavum glyphs not supported",
  "notes globales : pas d'équivalent JS": "global notes: no JS equivalent",
  "pas d'équivalent JS": "no JS equivalent",
  "algorithme de barres TeX non couvert (voir feature-gap)":
    "TeX bar algorithm not covered (see feature-gap)",
  "cavum global : pas d'équivalent JS": "global cavum: no JS equivalent",
  "réglages d'épisème non couverts": "episema settings not covered",
  "visibilité abovelinestext : pas de champ JS dédié": "abovelinestext visibility: no dedicated JS field",
  "alignement abovelinestext : pas de champ JS": "abovelinestext alignment: no JS field",
  "visibilité des paroles : pas de champ JS dédié": "lyrics visibility: no dedicated JS field",
  "réécriture de syllabes : pas d'équivalent JS": "syllable rewriting: no JS equivalent",
  "centrage forcé gabc : pas de champ JS": "forced gabc centering: no JS field",
  "hyphen premier syllabe : pas de champ JS": "first-syllable hyphen: no JS field",
  "glyphe de césure : pas d'équivalent JS": "hyphen glyph: no JS equivalent",
  "protrusion césure : pas de champ JS": "hyphen protrusion: no JS field",
  "facteur de protrusion : voir ctxt.defaultProtrusionFactor":
    "protrusion factor: see ctxt.defaultProtrusionFactor",
  "alignement clivis : pas de champ JS": "clivis alignment: no JS field",
  "rendu des accolades : pas d'équivalent JS": "brace rendering: no JS equivalent",
  "largeur accolades : pas de champ JS": "brace width: no JS field",
  "nabc : partiellement couvert par ctxt.nabc*": "nabc: partially covered by ctxt.nabc*",
  "nabc alignment : voir ctxt.nabcAlignment": "nabc alignment: see ctxt.nabcAlignment",
  "nabc fonts : voir ctxt.nabcFonts": "nabc fonts: see ctxt.nabcFonts",
  "type de clef : pas d'équivalent JS": "clef type: no JS equivalent",
  "clef bol : pas d'équivalent JS": "bol clef: no JS equivalent",
  "accolades MetaPost : pas d'équivalent JS": "MetaPost braces: no JS equivalent",
  "glyphes texte : pas d'équivalent JS": "text glyphs: no JS equivalent",
  "croix alternée : pas d'équivalent JS": "alternate cross: no JS equivalent",
  "greextra : partiellement couvert par les commandes <v>":
    "greextra: partially covered by <v> commands",
  "alignement : pas d'équivalent JS": "alignment: no JS equivalent",
  "style texte de ligne : pas d'équivalent JS": "line text style: no JS equivalent",
  "étoile de hauteur : pas d'équivalent JS": "height star: no JS equivalent",
  "fonts hole/hollow : gérées par gregorioFont (tables hole/hollow)":
    "hole/hollow fonts: handled by gregorioFont (hole/hollow tables)",
  "eol custos : partiellement couvert par ctxt.eolCustos":
    "eol custos: partially covered by ctxt.eolCustos",
  "comportement de césure non couvert": "hyphenation behavior not covered",
  "custos alteration : pas d'équivalent JS": "custos alteration: no JS equivalent",
  "comportement dernière ligne : pas de champ JS": "last-line behavior: no JS field",
  "uniform/variable : pas de champ JS": "uniform/variable: no JS field",
  "annotation par ligne du haut/bas : pas de champ JS":
    "top/bottom line annotation: no JS field",
  "annotationvalign : pas de champ JS": "annotationvalign: no JS field",
  "utiliser ctxt.textStyles.annotation.separation":
    "use ctxt.textStyles.annotation.separation",
  "modèle de couleur non supporté": "unsupported color model",
  "commande non gérée": "unhandled command"
};

// ordered rules for templated reasons (capture groups → English)
const REASON_EN_PATTERNS = [
  [/^élément inconnu "(.*)"$/, (m) => `unknown element "${m[1]}"`],
  [/^code TeX non traduit : (.*)$/, (m) => `untranslated TeX code: ${m[1]}`],
  [/^taille non convertible : (.*)$/, (m) => `size not convertible: ${m[1]}`],
  [/^fichier (.+) introuvable$/, (m) => `file ${m[1]} not found`]
];

function translateReason(reason, lang) {
  if (lang !== "en" || typeof reason !== "string") return reason;
  if (REASON_EN_EXACT[reason] !== undefined) return REASON_EN_EXACT[reason];
  for (const [re, fn] of REASON_EN_PATTERNS) {
    const m = re.exec(reason);
    if (m) return fn(m);
  }
  return reason; // unmatched: pass through (already technical)
}

function baseName(p) {
  const s = String(p).replace(/\\/g, "/");
  return s.slice(s.lastIndexOf("/") + 1);
}

function joinPath(...parts) {
  return parts
    .filter((p) => p !== undefined && p !== null && String(p) !== "")
    .join("/")
    .replace(/\/{2,}/g, "/");
}

function stripComments(tex) {
  // a % starts a comment to end of line, unless escaped (\%)
  return tex
    .split("\n")
    .map((line) => {
      let out = "",
        i = 0;
      while (i < line.length) {
        if (line[i] === "%" && line[i - 1] !== "\\") break;
        out += line[i++];
      }
      return out;
    })
    .join("\n");
}

// reads one argument starting at i: {…} balanced, […] simple, or \cs token
function readArg(tex, i) {
  while (i < tex.length && /\s/.test(tex[i])) i++;
  if (i >= tex.length) return null;
  const c = tex[i];
  if (c === "{") {
    let depth = 0,
      j = i;
    for (; j < tex.length; j++) {
      if (tex[j] === "\\") {
        j++; // skip escaped char
        continue;
      }
      if (tex[j] === "{") depth++;
      else if (tex[j] === "}") {
        depth--;
        if (depth === 0) return { text: tex.slice(i + 1, j), end: j + 1 };
      }
    }
    return { text: tex.slice(i + 1), end: tex.length, unbalanced: true };
  }
  if (c === "[") {
    const j = tex.indexOf("]", i + 1);
    if (j < 0) return null;
    return { text: tex.slice(i + 1, j), end: j + 1, optional: true };
  }
  if (c === "\\") {
    const m = /^\\[a-zA-Z@]+/.exec(tex.slice(i));
    if (m) return { text: m[0], end: i + m[0].length, cs: true };
    return { text: tex[i + 1] || "", end: i + 2, cs: true };
  }
  return null;
}

// commands whose first argument may be a bare \cs token (\newfontfamily\cs…)
const CS_ARG_COMMANDS = new Set([
  "newfontfamily", "newcommand", "renewcommand", "providecommand",
  "DeclareRobustCommand", "def", "edef", "gdef", "xdef", "let", "newif",
  "newenvironment", "newtheorem", "newlength", "newsavebox", "newcounter",
  "newfontfamily*"
]);

// box/text containers: their {…} groups hold document content that must be
// scanned for score commands (e.g. \gregorioscore inside \vbox{…}), so they
// take no arguments here
const CONTAINER_COMMANDS = new Set([
  "vbox", "hbox", "vtop", "vcenter", "vtop", "mbox", "makebox", "framebox",
  "savebox", "parbox", "minipage", "center", "flushleft", "flushright",
  "quote", "quotation", "verse", "list", "trivlist"
]);

// yields { name, args: [{text, optional?, cs?}], start, end }
function* scanCommands(tex) {
  let i = 0;
  while (i < tex.length) {
    const bs = tex.indexOf("\\", i);
    if (bs < 0) return;
    const m = /^\\([a-zA-Z@]+|.)/.exec(tex.slice(bs));
    if (!m) {
      i = bs + 1;
      continue;
    }
    const name = m[1];
    let j = bs + m[0].length,
      args = [];
    if (CONTAINER_COMMANDS.has(name)) {
      yield { name, args, start: bs, end: j };
      i = j;
      continue;
    }
    for (;;) {
      let k = j;
      while (k < tex.length && /[ \t\r\n]/.test(tex[k])) k++;
      if (k >= tex.length) break;
      const c = tex[k];
      if (c !== "{" && c !== "[" && !(c === "\\" && args.length === 0 && CS_ARG_COMMANDS.has(name))) break;
      const arg = readArg(tex, k);
      if (!arg) break;
      args.push(arg);
      j = arg.end;
    }
    yield { name, args, start: bs, end: j };
    i = j;
  }
}

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

const CSS_NAMED = new Set([
  "black", "white", "red", "green", "blue", "cyan", "magenta", "yellow",
  "gray", "grey", "orange", "purple", "brown", "pink", "lime", "navy",
  "teal", "olive", "maroon", "silver", "aqua", "fuchsia", "currentColor"
]);

// commands that take an argument which is formatting, not content
const FORMAT_ARG_COMMANDS =
  /\\(?:text)?color(?:\[[^\]]*\])?\{[^}]*\}|\\fontsize\{[^}]*\}\{[^}]*\}|\\colorlet\{[^}]*\}\{[^}]*\}|\\(?:h|v|x|kern|mkern|mskip|hskip|vskip|hspace|vspace|rule|includegraphics|href|url)\*?(?:\[[^\]]*\])?\{[^}]*\}(?:\{[^}]*\})?/g;

// \raisebox[dy]{shift}{content}: drop command + shift arg, keep {content}
const RAISEBOX_ARG = /\\raisebox\*?(?:\[[^\]]*\])?\{[^}]*\}/g;

// TeX text symbols → unicode
const TEX_SYMBOLS = {
  textdagger: "†", textdaggerdbl: "‡", textbullet: "•",
  textperiodcentered: "·", textvisiblespace: "␣", textendash: "–",
  textemdash: "—", textquoteleft: "‘", textquoteright: "’",
  textquotedblleft: "“", textquotedblright: "”", textless: "<",
  textgreater: ">", textsection: "§", textparagraph: "¶",
  textcopyright: "©", textregistered: "®", texttrademark: "™",
  textasciitilde: "~", textasciicircum: "^", textbackslash: "\\",
  textbar: "|", textbraceleft: "{", textbraceright: "}", textsterling: "£",
  textyen: "¥", textcent: "¢", textquotesinglbase: "‚",
  textquotedblbase: "„"
};
const TEX_SYMBOL_RE = new RegExp(
  "\\\\(" + Object.keys(TEX_SYMBOLS).filter(Boolean).join("|") + ")\\b", "g"
);

function texToPlainText(s) {
  // strips TeX markup, keeping the literal text (for specials/annotations)
  return s
    .replace(FORMAT_ARG_COMMANDS, "") // formatting commands with their args
    .replace(RAISEBOX_ARG, "") // \raisebox{shift} → keeps {content}
    .replace(TEX_SYMBOL_RE, (m, name) => TEX_SYMBOLS[name] ?? m)
    .replace(/\\[a-zA-Z@]+\*?(\[[^\]]*\])?/g, "") // other commands (incl. optional args)
    .replace(/\\[,;:!]/g, " ") // \, \; \: \! spacing
    .replace(/\\ /g, " ")
    .replace(/\\quad\b|\\qquad\b/g, " ")
    .replace(/[{}~^_$%&#]/g, "")
    .replace(/\\([%&#_])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function jsStr(s) {
  return JSON.stringify(s);
}

// pt → px (96/72), one decimal
function ptToPx(pt) {
  const n = parseFloat(String(pt).replace("pt", "").trim());
  if (Number.isNaN(n)) return null;
  return Math.round(n * (96 / 72) * 10) / 10;
}

// \definecolor / \color[model]{spec} → CSS color string, or null
function modelToCss(model, spec) {
  const m = String(model).toLowerCase();
  // compound model "RGB/cmyk" with spec "r,g,b/c,m,y,k": try each part
  if (m.includes("/")) {
    const models = m.split("/"),
      specs = String(spec).split("/");
    for (let k = 0; k < models.length; k++) {
      const sub = modelToCss(models[k], specs[k] ?? "");
      if (sub) return sub;
    }
    return null;
  }
  const parts = String(spec).split(",").map((s) => parseFloat(s));
  const nums = parts.every((p) => !Number.isNaN(p)) ? parts : null;
  if (m.startsWith("rgb") && nums?.length === 3) {
    const [r, g, b] = nums.map((p) => (p <= 1 ? Math.round(p * 255) : Math.round(p)));
    return `rgb(${r}, ${g}, ${b})`;
  }
  if (m.startsWith("cmyk") && nums?.length === 4) {
    const [c, y, mch, k] = nums;
    return `rgb(${Math.round(255 * (1 - c) * (1 - k))}, ${Math.round(255 * (1 - y) * (1 - k))}, ${Math.round(255 * (1 - mch) * (1 - k))})`;
  }
  if (m.startsWith("html") && nums?.length === 1) {
    const hex = Math.round(nums[0]).toString(16).padStart(6, "0");
    return `#${hex}`;
  }
  if (m === "named" || m === "natural") {
    const named = CSS_NAMED.has(String(spec).trim().toLowerCase()) ? String(spec).trim().toLowerCase() : null;
    return named ?? (/^#|^rgb/.test(String(spec).trim()) ? String(spec).trim() : spec);
  }
  return null;
}

// ---------------------------------------------------------------------------
// the converter
// ---------------------------------------------------------------------------

// io: { exists(path), readFile(path), writeFile(path, content) }
// texDir/out are posix-style prefixes; the browser passes an in-memory io.
export function convertTexToExsurge(texName, texText, io, { scoreIndex = 0, texDir = "", out = "tex2texsurge-out", lang: langOpt = "fr" } = {}) {
  const lang = langOpt === "en" ? "en" : "fr";
  const texPathAbs = texName;
  const raw = texText;
  const tex = stripComments(raw);

  const fonts = {}; // \cs → font family name
  const fontsSmallCaps = new Set(); // \cs declared with Letters=SmallCaps
  const colors = {}; // name → css color
  const stmts = []; // JS statements for apply()
  const warnings = []; // {cmd, arg, reason}
  const scores = []; // {name, options}
  const annotations = [];
  const specials = {};

  const warn = (cmd, arg, reason) =>
    warnings.push({ cmd, arg: arg ?? "", reason: translateReason(reason, lang) });

  function resolveColor(spec) {
    // spec: a name, #hex, rgb(), or a \definecolor name
    spec = String(spec).trim();
    if (spec in colors) return colors[spec];
    if (CSS_NAMED.has(spec.toLowerCase())) return spec.toLowerCase();
    if (/^#/.test(spec) || /^rgba?\(/.test(spec)) return spec;
    return null;
  }

  // interpret the code argument of \grechangestyle / \gre@style…
  function interpretStyle(code) {
    const style = { fontFamily: null, fontSizePt: null, color: null, shapes: new Set(), upper: false, leftover: [] };
    const fontRe = /\\fontsize\{([^}]*)\}\{([^}]*)\}\s*\\selectfont|\\fontsize\{([^}]*)\}\{([^}]*)\}/g;
    let m;
    while ((m = fontRe.exec(code))) {
      const a = m[1] ?? m[3];
      style.fontSizePt = a;
    }
    // \color[named]{name} | \color{name} | \textcolor[..]{spec}{text}
    const colorRe = /\\(?:text)?color(?:\[[^\]]*\])?\{([^}]*)\}(?:\{[^}]*\})?/g;
    while ((m = colorRe.exec(code))) {
      const resolved = resolveColor(m[1]);
      if (resolved) style.color = resolved;
      else style.leftover.push(`\\color{${m[1]}}`);
    }
    // font switches
    const shapeMap = {
      itshape: "italic", slshape: "slanted", bfseries: "bold", mdseries: "normal",
      upshape: "normal", scshape: "small-caps", ttfamily: "monospace",
      sffamily: "sans-serif", rmfamily: "serif"
    };
    for (const [cmd, shape] of Object.entries(shapeMap)) {
      if (new RegExp(`\\\\${cmd}\\b`).test(code)) style.shapes.add(shape);
    }
    if (/\\(?:MakeUppercase|uppercase|sc)\b/.test(code) || /\\uppercase\b/.test(code)) style.upper = true;
    // \macro font families defined by \newfontfamily
    const csRe = /\\([a-zA-Z@]+)/g;
    const known = new Set([
      "color", "textcolor", "fontsize", "selectfont", "relax", "itshape", "slshape",
      "bfseries", "mdseries", "upshape", "scshape", "ttfamily", "sffamily",
      "rmfamily", "MakeUppercase", "uppercase", "lowercase", "mcf", "mcp",
      "gdef", "global", "def", "xdef", "let", "if", "else", "fi", "newif",
      "newcount", "newdimen", "newskip", "newbox", "newread", "newwrite",
      "newfam", "newlanguage", "newinsert", "newhelp", "newtheorem",
      "newenvironment", "begin", "end", "documentclass", "usepackage",
      "RequirePackage", "input", "include", "newcommand", "renewcommand",
      "providecommand", "DeclareRobustCommand", "setmainfont", "newfontfamily",
      "setromanfont", "setsansfont", "setmonofont", "setmainfont", "gregoriotex",
      "gregorioscore", "endinput", "par", "noindent", "hspace", "vspace", "quad",
      "qquad", "enspace", "thinspace", "negthinspace", "hspace*", "vspace*",
      "textbf", "textit", "textsc", "textrm", "textsf", "texttt", "emph",
      "text", "mbox", "makebox", "framebox", "parbox", "minipage", "centering",
      "raggedright", "raggedleft", "center", "flushleft", "flushright",
      "small", "footnotesize", "scriptsize", "tiny", "normalsize", "large",
      "Large", "LARGE", "huge", "Huge", "tiny"
    ]);
    const leftovers = new Set(style.leftover);
    while ((m = csRe.exec(code))) {
      const name = m[1];
      if (known.has(name)) continue;
      if (fonts["\\" + name]) {
        if (!style.fontFamily) style.fontFamily = fonts["\\" + name];
        if (fontsSmallCaps.has("\\" + name)) style.shapes.add("small-caps");
        continue;
      }
      leftovers.add("\\" + name);
    }
    style.leftover = [...leftovers];
    return style;
  }

  // STYLE_TARGETS: TeX changestyle element → JS destination
  const STYLE_TARGETS = {
    initial: { kind: "textStyle", key: "dropCap", label: "lettrine (dropCap)" },
    firstword: { kind: "css", key: "firstWordStyle" },
    firstsyllable: { kind: "css", key: "firstSyllableStyle" },
    firstsyllableinitial: { kind: "css", key: "firstSyllableInitialStyle" },
    abovelinestext: { kind: "textStyle", key: "al" },
    translation: { kind: "textStyle", key: "translation" },
    annotation: { kind: "textStyle", key: "annotation" },
    lowchoralsign: { kind: "textStyle", key: "choralSign", partial: "font/color ignorés (taille par la portée)" },
    highchoralsign: { kind: "textStyle", key: "choralSign", partial: "font/color ignorés (taille par la portée)" },
    normalstafflines: { kind: "elementStyle", key: "staffLines" },
    additionalstafflines: { kind: "elementStyle", key: "staffLines" },
    // neumes/dividers existent dans elementStyles (API JS) mais ne sont pas
    // des éléments \grechangestyle dans GregorioTeX — la commande y est un
    // no-op, donc on avertit au lieu de produire un rendu que TeX n'aurait pas
    dividers: { kind: "none", reason: "élément JS-only (elementStyles.dividers) — pas de \grechangestyle TeX" },
    neumes: { kind: "none", reason: "élément JS-only (elementStyles.neumes) — couleur TeX via \\gregoriocolor" },
    modeline: { kind: "none", reason: "le mode TeX n'a pas de TextStyle JS dédié" },
    modemodifier: { kind: "none", reason: "idem modeline" },
    modedifferentia: { kind: "none", reason: "idem modeline" },
    commentary: { kind: "none", reason: "pas de style commentary dans exsurge" },
    elision: { kind: "none", reason: "pas de style elision dans exsurge" },
    nabc: { kind: "none", reason: "géré par nabcFonts/nabcSize" },
    abovelinesnabc: { kind: "none", reason: "géré par nabcFonts/nabcSize" },
    belowlinesnabc: { kind: "none", reason: "géré par nabcFonts/nabcSize" }
  };

  function emitStyle(element, code) {
    const target = STYLE_TARGETS[element];
    if (!target) {
      warn("grechangestyle", element, `élément inconnu "${element}"`);
      return;
    }
    if (target.kind === "none") {
      warn("grechangestyle", element, target.reason);
      return;
    }
    const st = interpretStyle(code);
    if (st.leftover.length)
      warn("grechangestyle", element, `code TeX non traduit : ${st.leftover.join(" ")}`);

    if (target.kind === "elementStyle") {
      // only color survives elementStyles
      const props = [];
      if (st.color) props.push(`color: ${jsStr(st.color)}`);
      if (st.fontFamily || st.fontSizePt || st.shapes.size || st.upper)
        warn("grechangestyle", element, "seule la couleur est supportée (elementStyles) — fonte/taille ignorées");
      if (props.length)
        stmts.push(`ctxt.gregorio.changeStyle(${jsStr(target.key)}, { ${props.join(", ")} });`);
      return;
    }

    if (target.kind === "css") {
      // firstWordStyle & co are raw CssProperties (kebab-case)
      const props = [];
      if (st.fontFamily) props.push(`"font-family": ${jsStr(st.fontFamily)}`);
      if (st.fontSizePt) {
        const pt = String(st.fontSizePt).trim();
        props.push(`"font-size": ${jsStr(/^-?[\d.]+[a-z%]*$/i.test(pt) && !/[a-z%]$/i.test(pt) ? pt + "pt" : pt)}`);
      }
      if (st.color) props.push(`"color": ${jsStr(st.color)}`);
      for (const shape of st.shapes) {
        if (shape === "italic" || shape === "slanted") props.push(`"font-style": ${jsStr(shape === "slanted" ? "oblique" : "italic")}`);
        else if (shape === "bold") props.push(`"font-weight": "bold"`);
        else if (shape === "small-caps") props.push(`"font-variant": "small-caps"`);
        else if (shape === "monospace") props.push(`"font-family": "monospace"`);
        else if (shape === "sans-serif") props.push(`"font-family": "sans-serif"`);
        else if (shape === "serif") props.push(`"font-family": "serif"`);
      }
      if (st.upper) props.push(`"text-transform": "uppercase"`);
      if (props.length)
        stmts.push(
          `ctxt.${target.key} = { ...ctxt.${target.key}, ${props.join(", ")} };`
        );
      return;
    }

    // textStyle targets: {size, font, color}
    const props = [];
    if (st.fontFamily) props.push(`font: ${jsStr(st.fontFamily)}`);
    if (st.fontSizePt) {
      const px = ptToPx(st.fontSizePt);
      if (px !== null) props.push(`size: ${px}`);
      else warn("grechangestyle", element, `taille non convertible : ${st.fontSizePt}`);
    }
    if (st.color) props.push(`color: ${jsStr(st.color)}`);
    if (target.partial) warn("grechangestyle", element, target.partial);
    if (props.length)
      stmts.push(`Object.assign(ctxt.textStyles.${target.key}, { ${props.join(", ")} });`);
  }

  // -- command handlers ------------------------------------------------------

  const HANDLERS = {
    grechangedim(args) {
      const [name, value, flag] = args.map((a) => a.text.trim());
      if (!name || value === undefined) return warn("grechangedim", "", "arguments manquants");
      // changeDim() lève une erreur sur un nom inconnu : mieux vaut
      // avertir à la conversion qu'émettre une instruction qui ferait
      // échouer tout apply() (et l'aperçu)
      if (!KNOWN_DISTANCES.has(name))
        return warn("grechangedim", name, "distance inconnue d'exsurge");
      const f = flag && ["fixed", "scalable", "inherited"].includes(flag) ? `, ${jsStr(flag)}` : "";
      stmts.push(`ctxt.gregorio.changeDim(${jsStr(name)}, ${jsStr(value)}${f});`);
    },
    grecreatedim(args) {
      const [name, value, flag] = args.map((a) => a.text.trim());
      if (!name || value === undefined) return warn("grecreatedim", "", "arguments manquants");
      const f = flag ? `, ${jsStr(flag)}` : "";
      stmts.push(`ctxt.gregorio.createDim(${jsStr(name)}, ${jsStr(value)}${f});`);
    },
    grescaledim(args) {
      const [name, on] = args.map((a) => a.text.trim());
      const bool = /^(true|on|1|yes)$/i.test(on) ? true : /^(false|off|0|no)$/i.test(on) ? false : null;
      if (bool === null) return warn("grescaledim", on, "valeur attendue true/false");
      if (!KNOWN_DISTANCES.has(name))
        return warn("grescaledim", name, "distance inconnue d'exsurge");
      stmts.push(`ctxt.gregorio.scaleDim(${jsStr(name)}, ${bool});`);
    },
    grechangestaffsize(args) {
      const n = parseFloat(args[0]?.text);
      if (Number.isNaN(n)) return warn("grechangestaffsize", "", "nombre attendu");
      // staffSize = n applique le ratio n/17 (17 = taille par défaut) ;
      // setGlyphScaling() attend le scaling brut (~1/16), pas ce facteur
      stmts.push(`ctxt.gregorio.staffSize = ${n}; // \grechangestaffsize{${n}}`);
    },
    grechangestafflinethickness(args) {
      const n = parseFloat(args[0]?.text);
      if (Number.isNaN(n)) return warn("grechangestafflinethickness", "", "nombre attendu");
      // via gregorio.* : le setter recalcule staffLineWeight & cie
      stmts.push(`ctxt.gregorio.staffLineThickness = ${(n / 17).toFixed(6)}; // facteur TeX / 17`);
    },
    gresetlyriccentering(args) {
      const v = args[0]?.text.trim();
      if (["vowel", "syllable", "firstletter"].includes(v))
        stmts.push(`ctxt.lyricCentering = ${jsStr(v)};`);
      else warn("gresetlyriccentering", v, "attendu vowel|syllable|firstletter");
    },
    gresetmodenumbersystem(args) {
      const v = args[0]?.text.trim();
      if (["roman-majuscule", "roman-minuscule", "arabic"].includes(v))
        stmts.push(`ctxt.modeNumberSystem = ${jsStr(v)};`);
      else warn("gresetmodenumbersystem", v, "attendu roman-majuscule|roman-minuscule|arabic");
    },
    gresettranslationcentering(args) {
      const v = args[0]?.text.trim();
      if (["left", "center"].includes(v)) stmts.push(`ctxt.translationCentering = ${jsStr(v)};`);
      else warn("gresettranslationcentering", v, "attendu left|center");
    },
    gresetlyrictie(args) {
      warn("gresetlyrictie", args[0]?.text, "pas d'équivalent direct — voir ctxt.lyricTie");
    },
    gresetinitiallines(args) {
      const n = parseInt(args[0]?.text, 10);
      if (Number.isNaN(n)) return warn("gresetinitiallines", "", "entier attendu");
      stmts.push(`ctxt.dropCapLines = ${n};`);
    },
    gresetinitialposition(args) {
      const v = args[0]?.text.trim();
      if (["firsttop", "firstbaseline", "lastbaseline", "lastbottom"].includes(v))
        stmts.push(`ctxt.dropCapPosition = ${jsStr(v)};`);
      else warn("gresetinitialposition", v, "valeur inconnue");
    },
    gresetinitialanchor(args) {
      const v = args[0]?.text.trim();
      if (["top", "baseline", "bottom"].includes(v))
        stmts.push(`ctxt.dropCapAnchor = ${jsStr(v)};`);
      else warn("gresetinitialanchor", v, "valeur inconnue");
    },
    greillumination(args) {
      warn("greillumination", texToPlainText(args[0]?.text ?? "").slice(0, 60),
        "lettrine ornée : pas d'équivalent JS (_dropCap n'accepte qu'un glyphe texte)_");
    },
    gresetgregoriofont(args, optionalArgs) {
      const variant = optionalArgs?.[0]?.text?.trim();
      const name = args[0]?.text.trim();
      if (!name) return warn("gresetgregoriofont", "", "nom de fonte attendu");
      const spec = variant ? `${name}-${variant}` : name;
      stmts.push(`ctxt.gregorio.gregorioFont = ${jsStr(spec)};`);
    },
    gresetgregoriofontscaled(args) {
      warn("gresetgregoriofontscaled", args.map((a) => a.text).join(","),
        "facteur d'échelle de fonte non supporté — utiliser gregorioFont");
    },
    gresetclef(args) {
      const v = args[0]?.text.trim();
      if (["visible", "invisible", "phantom"].includes(v))
        stmts.push(`ctxt.clefVisibility = ${jsStr(v)};`);
      else warn("gresetclef", v, "attendu visible|invisible|phantom");
    },
    gresetlines(args) {
      const v = args[0]?.text.trim();
      if (["visible", "invisible", "phantom", "hphantom"].includes(v)) {
        const map = { hphantom: "phantom" };
        stmts.push(`ctxt.staffLineVisibility = ${jsStr(map[v] || v)};`);
      } else warn("gresetlines", v, "valeur de visibilité inconnue");
    },
    gresetlinecolor(args) {
      const v = args[0]?.text.trim();
      const c = resolveColor(v);
      if (c) stmts.push(`ctxt.staffLineColor = ${jsStr(c)};`);
      else warn("gresetlinecolor", v, "couleur non résolue");
    },
    gresettextcolor(args) {
      const v = args[0]?.text.trim();
      const c = resolveColor(v);
      if (c) stmts.push(`ctxt.textColor = ${jsStr(c)};`);
      else warn("gresettextcolor", v, "couleur non résolue");
    },
    gresetcolor(args) {
      const v = args[0]?.text.trim();
      const c = resolveColor(v);
      if (c) stmts.push(`ctxt.rubricColor = ${jsStr(c)}; // \gresetcolor → rubricColor (approximation)`);
      else warn("gresetcolor", v, "couleur non résolue");
    },
    grechangestyle(args) {
      emitStyle(args[0]?.text.trim(), args[1]?.text ?? "");
    },
    gresetstyle(args) {
      const el = args[0]?.text.trim();
      stmts.push(`ctxt.gregorio.resetStyle(${jsStr(el)});`);
    },
    greannotation(args) {
      annotations.push(texToPlainText(args[0]?.text ?? ""));
    },
    grecommentary(args) {
      warn("grecommentary", texToPlainText(args[0]?.text ?? "").slice(0, 60),
        "commentary TeX : pas de destination JS dédiée");
    },
    gresetspecial(args) {
      const name = args[0]?.text.trim();
      const text = texToPlainText(args[1]?.text ?? "");
      if (!name) return warn("gresetspecial", "", "nom manquant");
      specials[name] = text;
    },
    gredefsymbol(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "symboles personnalisés non supportés");
    },
    gredefsizedsymbol(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "symboles personnalisés non supportés");
    },
    gredefbarredsymbol(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "symboles personnalisés non supportés");
    },
    gresimpledefbarredsymbol(args) {
      warn("gresimpledefbarredsymbol", args.map((a) => a.text).join(","), "symboles personnalisés non supportés");
    },
    grechangeglyph(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "glyphes changés non supportés");
    },
    grechangecavumglyph(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "glyphes cavum changés non supportés");
    },
    greresetcavumglyph(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "glyphes cavum changés non supportés");
    },
    greresetglyph(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "glyphes changés non supportés");
    },
    gresetnotes(args) {
      warn("gresetnotes", args.map((a) => a.text).join(","), "notes globales : pas d'équivalent JS");
    },
    gresetbolshifts(args) {
      warn("gresetbolshifts", "", "pas d'équivalent JS");
    },
    greseteolshifts(args) {
      warn("greseteolshifts", "", "pas d'équivalent JS");
    },
    gresetshiftaftermora(args) {
      warn("gresetshiftaftermora", "", "pas d'équivalent JS");
    },
    gresetbarspacing(args) {
      warn("gresetbarspacing", args[0]?.text, "algorithme de barres TeX non couvert (voir feature-gap)");
    },
    gresetpunctumcavum(args) {
      warn("gresetpunctumcavum", args[0]?.text, "cavum global : pas d'équivalent JS");
    },
    gresethepisema(args) {
      warn("gresethepisema", args.map((a) => a.text).join(","), "réglages d'épisème non couverts");
    },
    gresetabovelinestext(args) {
      const v = args[0]?.text.trim();
      warn("gresetabovelinestext", v, "visibilité abovelinestext : pas de champ JS dédié");
    },
    gresetabovelinestextalignment(args) {
      warn("gresetabovelinestextalignment", args[0]?.text, "alignement abovelinestext : pas de champ JS");
    },
    gresetnoteadditionalspacelinestext(args) {
      warn("gresetnoteadditionalspacelinestext", args[0]?.text, "pas d'équivalent JS");
    },
    gresetalterationeffect(args) {
      warn("gresetalterationeffect", args[0]?.text, "pas d'équivalent JS");
    },
    gresetunisonbreakbehavior(args) {
      warn("gresetunisonbreakbehavior", args[0]?.text, "pas d'équivalent JS");
    },
    gresetbreakbeforeeuouae(args) {
      warn("gresetbreakbeforeeuouae", args[0]?.text, "comportement de césure non couvert");
    },
    gresetbreakineuouae(args) {
      warn("gresetbreakineuouae", args[0]?.text, "comportement de césure non couvert");
    },
    gresetbreakintranslation(args) {
      warn("gresetbreakintranslation", args[0]?.text, "comportement de césure non couvert");
    },
    gresetcustosalteration(args) {
      warn("gresetcustosalteration", args[0]?.text, "custos alteration : pas d'équivalent JS");
    },
    greseteolcustos(args) {
      warn("greseteolcustos", args[0]?.text, "eol custos : partiellement couvert par ctxt.eolCustos");
    },
    greseteolcustosbeforeeuouae(args) {
      warn("greseteolcustosbeforeeuouae", args[0]?.text, "pas d'équivalent JS");
    },
    gresetlastline(args) {
      const v = (args[0]?.text || "").trim().toLowerCase();
      if (v === "justified") stmts.push("ctxt.lastLineJustified = true;");
      else if (v === "ragged") stmts.push("ctxt.lastLineJustified = false;");
      else warn("gresetlastline", v, "attendu justified|ragged");
    },
    gresetlineheightexpansion(args) {
      warn("gresetlineheightexpansion", args[0]?.text, "uniform/variable : pas de champ JS");
    },
    gresetannotationby(args) {
      warn("gresetannotationby", args[0]?.text, "annotation par ligne du haut/bas : pas de champ JS");
    },
    gresetannotationvalign(args) {
      warn("gresetannotationvalign", args[0]?.text, "annotationvalign : pas de champ JS");
    },
    gresetannotationseparation(args) {
      warn("gresetannotationseparation", args.map((a) => a.text).join(","), "utiliser ctxt.textStyles.annotation.separation");
    },
    gresetlyrics(args) {
      warn("gresetlyrics", args[0]?.text, "visibilité des paroles : pas de champ JS dédié");
    },
    gresetsyllablerewriting(args) {
      warn("gresetsyllablerewriting", "", "réécriture de syllabes : pas d'équivalent JS");
    },
    gresetgabcforcecenters(args) {
      warn("gresetgabcforcecenters", args[0]?.text, "centrage forcé gabc : pas de champ JS");
    },
    gresetemptyfirstsyllablehyphen(args) {
      warn("gresetemptyfirstsyllablehyphen", args[0]?.text, "hyphen premier syllabe : pas de champ JS");
    },
    gresethyphen(args) {
      warn("gresethyphen", args[0]?.text, "glyphe de césure : pas d'équivalent JS");
    },
    gresethyphenprotrusion(args) {
      warn("gresethyphenprotrusion", args[0]?.text, "protrusion césure : pas de champ JS");
    },
    gresetprotrusionfactor(args) {
      warn("gresetprotrusionfactor", args[0]?.text, "facteur de protrusion : voir ctxt.defaultProtrusionFactor");
    },
    gresetclivisalignment(args) {
      warn("gresetclivisalignment", args[0]?.text, "alignement clivis : pas de champ JS");
    },
    gresetbracerendering(args) {
      warn("gresetbracerendering", args.map((a) => a.text).join(","), "rendu des accolades : pas d'équivalent JS");
    },
    grebarbracewidth(args) {
      warn("grebarbracewidth", args[0]?.text, "largeur accolades : pas de champ JS");
    },
    gresetnabc(args) {
      warn("gresetnabc", args.map((a) => a.text).join(","), "nabc : partiellement couvert par ctxt.nabc*");
    },
    gresetnabcalignment(args) {
      warn("gresetnabcalignment", args[0]?.text, "nabc alignment : voir ctxt.nabcAlignment");
    },
    gresetnabcfont(args) {
      warn("gresetnabcfont", args.map((a) => a.text).join(","), "nabc fonts : voir ctxt.nabcFonts");
    },
    gresetheadercapture(args) {
      // captures a header name into a macro — no JS equivalent needed
    },
    grechangeclefftype(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "type de clef : pas d'équivalent JS");
    },
    grebolshiftcleftype(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "clef bol : pas d'équivalent JS");
    },
    grebracemetapostpreamble(args, _opt, name) {
      warn(name, "", "accolades MetaPost : pas d'équivalent JS");
    },
    gretextglyph(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "glyphes texte : pas d'équivalent JS");
    },
    grealtcross(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "croix alternée : pas d'équivalent JS");
    },
    greextra(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "greextra : partiellement couvert par les commandes <v>");
    },
    grealign(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "alignement : pas d'équivalent JS");
    },
    grelinetextstyle(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "style texte de ligne : pas d'équivalent JS");
    },
    greheightstar(args, _opt, name) {
      warn(name, args.map((a) => a.text).join(","), "étoile de hauteur : pas d'équivalent JS");
    },
    greloadholehollowfonts(args) {
      warn("greloadholehollowfonts", args[0]?.text, "fonts hole/hollow : gérées par gregorioFont (tables hole/hollow)");
    },
    gregorioscore(args, optionalArgs) {
      const spec = args[0]?.text.trim();
      const opts = optionalArgs?.map((a) => a.text.trim()) ?? [];
      if (spec) scores.push({ name: spec, options: opts });
    },
    newfontfamily(args, optionalArgs) {
      // \newfontfamily\cs[opts]{Font} — first arg is a \cs token
      const cs = args[0]?.text;
      const family = args.find((a) => a.text && !a.cs && !a.optional)?.text;
      const optArg = args.find((a) => a.optional)?.text;
      if (cs && family) {
        fonts[cs] = family.trim();
        if (optArg && /Letters\s*=\s*SmallCaps/i.test(optArg)) fontsSmallCaps.add(cs);
      }
    },
    setmainfont(args) {
      // document font — not a score setting; record for info only
    },
    definecolor(args) {
      const [name, model, spec] = args.map((a) => a.text.trim());
      if (!name || !model || spec === undefined) return;
      const css = modelToCss(model, spec);
      if (css) colors[name] = css;
      else warn("definecolor", `${name} {${model}}{${spec}}`, "modèle de couleur non supporté");
    },
    color(args, optionalArgs) {
      // \color{name} or \color[model]{spec} — outside a changestyle this is
      // TeX's current color; the closest JS equivalent is textColor.
      const model = optionalArgs?.[0]?.text?.trim();
      const spec = args[0]?.text.trim();
      if (!spec) return;
      const c = resolveColor(spec) ?? (model ? modelToCss(model, spec) : null);
      if (c) stmts.push(`ctxt.textColor = ${jsStr(c)}; // \\color`);
      else warn("color", spec, "couleur non résolue");
    },
    gregoriocolor() {
      // built-in Gregorio red — same as \definecolor{gregoriocolor}{rgb}{0.78,0.16,0.14}
      colors.gregoriocolor = colors.gregoriocolor || "rgb(200, 40, 35)";
    }
  };

  // pass 1: fonts & colors must be known before styles that use them —
  // do a pre-scan for \newfontfamily / \definecolor / \gregoriocolor
  for (const cmd of scanCommands(tex)) {
    if (cmd.name === "newfontfamily") HANDLERS.newfontfamily(cmd.args);
    else if (cmd.name === "definecolor") HANDLERS.definecolor(cmd.args);
    else if (cmd.name === "gregoriocolor") HANDLERS.gregoriocolor(cmd.args);
    else if (cmd.name === "setmainfont") HANDLERS.setmainfont(cmd.args);
  }

  // pass 2: everything else, in order
  const knownCommands = new Set(Object.keys(HANDLERS));
  const ignored = new Set([
    "documentclass",
    "usepackage",
    "RequirePackage",
    "input",
    "include",
    "begin",
    "end",
    "newcommand",
    "renewcommand",
    "providecommand",
    "def",
    "edef",
    "gdef",
    "xdef",
    "let",
    "newif",
    "newcount",
    "newdimen",
    "newskip",
    "newbox",
    "newread",
    "newwrite",
    "newfam",
    "newlanguage",
    "newinsert",
    "newhelp",
    "newtheorem",
    "newenvironment",
    "DeclareRobustCommand",
    "title",
    "author",
    "date",
    "maketitle",
    "tableofcontents",
    "appendix",
    "part",
    "chapter",
    "section",
    "subsection",
    "subsubsection",
    "paragraph",
    "subparagraph",
    "label",
    "ref",
    "eqref",
    "pageref",
    "cite",
    "footnote",
    "marginpar",
    "caption",
    "item",
    "hline",
    "cline",
    "multicolumn",
    "vspace",
    "hspace",
    "vspace*",
    "hspace*",
    "quad",
    "qquad",
    "enspace",
    "thinspace",
    "negthinspace",
    "noindent",
    "indent",
    "par",
    "newline",
    "linebreak",
    "pagebreak",
    "nopagebreak",
    "clearpage",
    "cleardoublepage",
    "newpage",
    "thispagestyle",
    "pagestyle",
    "pagenumbering",
    "setcounter",
    "addtocounter",
    "value",
    "arabic",
    "roman",
    "Roman",
    "fnsymbol",
    "Alph",
    "alph",
    "textbf",
    "textit",
    "emph",
    "texttt",
    "textrm",
    "textsc",
    "textsuperscript",
    "textsubscript",
    "underline",
    "sout",
    "href",
    "url",
    "textcolor",
    "color",
    "definecolor",
    "colorlet",
    "rowcolor",
    "cellcolor",
    "arraybackslash",
    "centering",
    "raggedright",
    "raggedleft",
    "center",
    "flushleft",
    "flushright",
    "small",
    "footnotesize",
    "scriptsize",
    "tiny",
    "normalsize",
    "large",
    "Large",
    "LARGE",
    "huge",
    "Huge"
  ]);

  for (const cmd of scanCommands(tex)) {
    const name = cmd.name;
    // collect optional […] args that precede the braced ones
    const optionalArgs = cmd.args.filter((a) => a.optional);
    const bracedArgs = cmd.args.filter((a) => !a.optional);
    if (name === "newfontfamily" || name === "definecolor" || name === "gregoriocolor" || name === "setmainfont") continue;
    if (knownCommands.has(name)) {
      HANDLERS[name](bracedArgs, optionalArgs, name, cmd);
    } else if (!ignored.has(name) && name.length > 1 && /^[a-z]/.test(name)) {
      // only warn for score-related commands (g*/gre*), not arbitrary LaTeX
      if (/^(gre|greset|gscore|gregorio|gabc)/.test(name))
        warn(name, cmd.args.map((a) => a.text).join(",").slice(0, 80), "commande non gérée");
    }
  }

  // -- locate the .gabc files ------------------------------------------------
  const gabcFiles = [];
  scores.forEach((s, idx) => {
    let g = s.name;
    if (!/\.gabc$/i.test(g)) g += ".gabc";
    const p = joinPath(texDir, g);
    if (io.exists(p)) gabcFiles.push({ src: p, name: baseName(g) });
    else warnings.push({ cmd: "gregorioscore", arg: s.name, reason: translateReason(`fichier ${g} introuvable`, lang) });
    s.resolved = io.exists(p) ? baseName(g) : null;
  });

  // pick the requested score for config.js (default first found)
  const primary = scores[scoreIndex] ?? scores[0];

  // -- emit ------------------------------------------------------------------
  io.mkdir?.(out);

  for (const g of gabcFiles) {
    g.content = io.readFile(g.src);
    io.writeFile(joinPath(out, g.name), g.content);
  }

  const fontEntries = Object.entries(fonts)
    .map(([k, v]) => `  ${jsStr(k)}: ${jsStr(v)},`)
    .join("\n");
  const colorEntries = Object.entries(colors)
    .map(([k, v]) => `  ${jsStr(k)}: ${jsStr(v)},`)
    .join("\n");
  const specialEntries = Object.entries(specials)
    .map(([k, v]) => `  ${jsStr(k)}: ${jsStr(v)},`)
    .join("\n");

  const annotationStmt = annotations.length
    ? `\n  if (score) score.annotation = new exsurge.Annotations(ctxt, ${annotations.map(jsStr).join(", ")});`
    : "";
  const specialStmt = Object.keys(specials).length
    ? `\n  Object.assign(ctxt.specials, {\n${specialEntries}\n  });`
    : "";

  const configJs = `// generated by tools/tex2texsurge from ${baseName(texPathAbs)}
// apply() to a ChantContext before parsing the .gabc; \`score\` is optional
// (pass the ChantScore to also set its annotation).
export const source = ${jsStr(baseName(texPathAbs))};
export const gabc = ${jsStr(primary?.resolved ?? null)};
export const fonts = {\n${fontEntries}\n};
export const smallCapsFonts = ${JSON.stringify([...fontsSmallCaps])};
export const colors = {\n${colorEntries}\n};
export const warnings = ${JSON.stringify(warnings, null, 2)};

export function apply(ctxt, score) {
${stmts.map((s) => "  " + s).join("\n")}${annotationStmt}${specialStmt}
}
`;

  io.writeFile(joinPath(out, "config.js"), configJs);

  // report headings — French values are byte-identical to the historical
  // output; English is selected by opts.lang === "en"
  const R = {
    fr: {
      title: `# tex2texsurge — ${baseName(texPathAbs)}`,
      source: `- source : \`${texPathAbs}\``,
      noGabc: "aucun trouvé",
      decls: `- déclarations appliquées : ${stmts.length}`,
      warns: `- avertissements : ${warnings.length}`,
      translated: "## Commandes traduites",
      warnings: "## Avertissements",
      none: "- aucun",
      fonts: "## Polices (\\newfontfamily)",
      noFonts: "- aucune",
      colors: "## Couleurs (\\definecolor)",
      noColors: "- aucune"
    },
    en: {
      title: `# tex2texsurge — ${baseName(texPathAbs)}`,
      source: `- source : \`${texPathAbs}\``,
      noGabc: "none found",
      decls: `- declarations applied : ${stmts.length}`,
      warns: `- warnings : ${warnings.length}`,
      translated: "## Translated commands",
      warnings: "## Warnings",
      none: "- none",
      fonts: "## Fonts (\\newfontfamily)",
      noFonts: "- none",
      colors: "## Colors (\\definecolor)",
      noColors: "- none"
    }
  };
  const r = R[lang];
  const report = [
    r.title,
    ``,
    r.source,
    `- .gabc   : ${gabcFiles.map((g) => `\`${g.name}\``).join(", ") || r.noGabc}`,
    r.decls,
    r.warns,
    ``,
    r.translated,
    ...stmts.map((s) => `- \`${s}\``),
    ``,
    r.warnings,
    ...(warnings.length
      ? warnings.map((w) => `- \`${w.cmd}\` ${w.arg ? `(${w.arg})` : ""} — ${w.reason}`)
      : [r.none]),
    ``,
    r.fonts,
    ...(Object.keys(fonts).length
      ? Object.entries(fonts).map(([k, v]) => `- ${k} → ${v}`)
      : [r.noFonts]),
    ``,
    r.colors,
    ...(Object.keys(colors).length
      ? Object.entries(colors).map(([k, v]) => `- ${k} → ${v}`)
      : [r.noColors]),
    ``
  ].join("\n");
  io.writeFile(joinPath(out, "report.md"), report);

  return { out, configJs, report, gabcFiles, warnings, stmts, fonts, colors };
}

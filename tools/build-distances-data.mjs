// Generates site/distances-data.js: one entry per GregorioTeX distance of
// GREGORIO_SPACES, with its TeX default, exsurge binding, consumption status
// (from site/test.html's CONSUMED_DIMS) and a French description taken from
// docs/commandes.md when available, else derived from the name.
//
//   node tools/build-distances-data.mjs
//
// Re-run after adding distances to src/Exsurge.Distances.ts or documenting
// them in docs/commandes.md.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");

// ---------------------------------------------------------------- registry
const src = read("src/Exsurge.Distances.ts");
const spaceRe =
  /space\("([^"]+)",\s*("(?:[^"\\]|\\.)*"|undefined),\s*(-?[\d.]+|undefined),\s*(\{[^}]*\}|undefined)(?:,\s*(true|false))?\)/g;

const spaces = [];
for (const m of src.matchAll(spaceRe)) {
  const [, name, tex, value, field, scalable] = m;
  let f = null;
  if (field !== "undefined") {
    const fn = field.match(/name:\s*"([^"]+)"/);
    const fu = field.match(/unit:\s*"([^"]+)"/);
    f = { name: fn[1], unit: fu ? fu[1] : "staffIntervals" };
  }
  spaces.push({
    name,
    tex: tex === "undefined" ? undefined : JSON.parse(tex),
    value: value === "undefined" ? undefined : Number(value),
    field: f,
    scalable: scalable === undefined ? true : scalable === "true"
  });
}
if (!spaces.length) throw new Error("no space() entries parsed");

// ------------------------------------------------------- consumed distances
const testHtml = read("site/test.html");
const consumedBlock = testHtml.match(/CONSUMED_DIMS = \{\};([\s\S]*?)split\(' '\)/);
if (!consumedBlock) throw new Error("CONSUMED_DIMS not found in site/test.html");
const consumed = new Set(
  [...consumedBlock[1].matchAll(/'([a-z0-9@_\- ]+)'/g)].flatMap((m) =>
    m[1].trim().split(/\s+/).filter(Boolean)
  )
);

// ------------------------------------------------------------- descriptions
// docs/commandes.md §1.4 tables: | `name` | … | description |
// the #### heading of each table gives the category.
const md = read("docs/commandes.md");
const SECTION_CAT = {
  "Espaces entre notes et syllabes": "Espaces entre notes et syllabes",
  "Espaces de neumes (codes gabc — P4c)": "Espaces de neumes (codes gabc)",
  "Clefs et custodes": "Clefs et custodes",
  "Barres et séparations": "Barres et séparations",
  "Signes et markings": "Signes et markings",
  "Kernes de glyphes composites (P12c)": "Glyphes composites",
  "Épisèmes et moras (shifts TeX)": "Épisèmes et moras",
  "Lignes, textes et annotations": "Lignes, textes et annotations",
  "NABC et paramètres de paragraphe": "NABC et paragraphe"
};
const docInfo = new Map(); // name -> { category, desc }
let cat = null;
for (const raw of md.split("\n")) {
  const line = raw.trim();
  const h = line.match(/^####\s+(.+)$/);
  if (h) {
    cat = SECTION_CAT[h[1].trim()] || null;
    continue;
  }
  if (!cat || !line.startsWith("| `")) continue;
  const cells = line.split("|").map((c) => c.trim());
  const desc = cells[cells.length - 2] || "";
  // une cellule peut lister plusieurs noms (`a`, `b`) — chacun hérite la desc
  for (const m of cells[1].matchAll(/`([^`]+)`/g)) {
    const name = m[1];
    if (name && desc && !name.includes("<") && !name.includes("|"))
      docInfo.set(name, { category: cat, desc });
  }
}

// ------------------------------------------------------- fallback rules
const BAR_NAMES = {
  virgula: "virgule",
  paren: "à parenthèse",
  minimis: "minime",
  minima: "mineure",
  minimaparen: "mineure à parenthèse",
  minor: "mineure",
  maior: "majeure",
  dominican: "dominicaine",
  finalis: "finale",
  finalfinalis: "double finale"
};
function barLabel(n) {
  let s = n;
  const standalone = s.includes("@standalone");
  s = s.replace(/@standalone@text@short|@standalone@notext@short|@short/g, "");
  const withText = s.includes("standalone@text");
  const noText = s.includes("standalone@notext");
  const bare = s.replace(/^bar@/, "").replace(/@standalone@(?:no)?text/g, "");
  const base = BAR_NAMES[bare] || bare;
  let label = "barre " + base;
  if (s.includes("@short") || /@short$/.test(n)) label += " (variante courte)";
  if (standalone) label += withText ? " seule, suivie de texte" : " seule, sans texte";
  return label;
}

function fallback(name) {
  if (/punctuminclinatum|inclinatumtonobar/.test(name))
    return "Décalage horizontal d'un composite TeX (punctum/inclinatum assemblés par TeX) — exsurge dessine des tracés SVG fixes, sans assemblage de glyphes ; aucun site JS.";
  if (name.startsWith("bar@"))
    return "Distance de la " + barLabel(name) + " dans l'algorithme \\gresetbarspacing de GregorioTeX — les variantes bar@<type>/@standalone@text|notext sont consommées via gregorio.barSpacing ; @short, minor, minimaparen et finalfinalis restent sans site JS.";
  if (name.includes("@bars"))
    return "Espace de mot autour des barres" + (name.includes("euouae") ? " en zone euouae" : "") + (name.includes("notext") ? ", sans texte" : "") + " — justification TeX, pas de glue syllabique en JS.";
  if (/maxbaroffsettext/.test(name))
    return "Limite de décalage horizontal du texte par rapport à la barre (" + (name.includes("nobar") ? "sans barre" : "fin de ligne") + ") — algorithme TeX, pas de site JS.";
  if (/mora/.test(name))
    return "Décalage de mora TeX (espacement des barres) — pas de site JS.";
  if (name.startsWith("bracket"))
    return "Décalage vertical d'un crochet de note [[…]] (" + (name.includes("up") ? "vers le haut" : "vers le bas") + ") — consommé dans NoteBracket (delta gregorioDistanceDelta).";
  if (name === "emergencystretch")
    return "\\emergencystretch TeX — paramètre de paragraphe sans équivalent JS.";
  if (name === "minimalinitialwidth")
    return "Largeur minimale réservée à la lettrine — pas de site JS.";
  if (name === "noteadditionalspacelinestext")
    return "Espacement supplémentaire sous la portée pour le texte de ligne — pas de site JS.";
  if (/nabc/.test(name))
    return "Métrique NABC (espacement/hauteur des lignes de notes ajoutées) — non consommée par le layout JS actuel.";
  if (/lineskip|parskip|baselineskip/.test(name))
    return "Paramètre de paragraphe TeX — sans équivalent JS (un score = un paragraphe).";
  return "Distance GregorioTeX enregistrée — pas encore lue par la mise en page JS.";
}

// conditions d'effet relevées dans le code (pas de borne numérique : les
// valeurs passent telles quelles, négatives admises pour les shifts)
const LIMITS = {
  intersyllablespacenotes: "unité = × intraNeumeSpacing — espace entre syllabes d'un même mot",
  interwordspacenotes: "unité = × intraNeumeSpacing — espace entre mots",
  alterationspace: "unité = × intraNeumeSpacing — nécessite une altération (x, y, #, X, Y)",
  divisiofinalissep: "unité = × intraNeumeSpacing — agit sur la double barre ::",
  halfspace: "codes /0 — seulement si neumeSpaceMultipliers garde ses défauts",
  interglyphspace: "codes /! et /[n] — idem",
  interelementspace: "codes / et /// — idem",
  largerspace: "codes // et au-delà — idem",
  glyphspace: "espace gabc dans les parenthèses — idem",
  spaceafterlineclef: "visible en début de chaque ligne de portée",
  clefflatspace: "nécessite une clef avec bémol (fb…, cb…)",
  clefchangespace: "nécessite un changement de clef dans le chant",
  spacebeforeinlinecustos: "nécessite un custos inline (changement de clef)",
  spacebeforeeolcustos: "nécessite un custos en fin de ligne",
  additionallineswidth: "agit sur les lignes supplémentaires (notes hors portée)",
  additionalcustoslineswidth: "idem pour le custos",
  notebarspace: "autour des barres (: ; ::)",
  choralsigndownshift: "nécessite un choral sign [cs:]",
  choralsignupshift: "nécessite un choral sign [cs:]",
  overslurshift: "nécessite une liure au-dessus [oslur:]",
  underslurshift: "nécessite une liure en dessous [uslur:]",
  braceshift: "nécessite une accolade [ob:]/[ub:]",
  curlybraceaccentusshift: "nécessite une accolade courbe [ocb:]",
  overhepisemalowshift: "nécessite un épisème accordé [oh:l] ou [oh:{]…[oh}]",
  overhepisemahighshift: "nécessite un épisème accordé [oh:h] ou [oh:{]…[oh}]",
  underhepisemalowshift: "nécessite un épisème accordé [uh:l] ou [uh:{]…[uh}]",
  underhepisemahighshift: "nécessite un épisème accordé [uh:h] ou [uh:{]…[uh}]",
  hepisemamiddleshift: "nécessite un épisème accordé [oh:m]/[uh:m] ou bloc",
  spaceabovelines: "minimum — le contenu au-dessus de la portée peut le dépasser",
  spacelinestext: "minimum — idem sous la portée",
  spacebeneathtext: "n'agit que si > 0",
  abovelinestextraise: "nécessite du texte au-dessus de la portée [alt:…]",
  annotationraise: "nécessite une annotation (en-tête gabc)",
  annotationseparation: "nécessite ≥ 2 annotations (en-têtes gabc dupliqués)",
  manualinitialwidth: "n'agit que si > 0 (0 = largeur automatique de la lettrine)",
  nabcinterelementspace: "nécessite nabc-lines: + une fonte NABC",
  nabclargerspace: "nécessite nabc-lines: + une fonte NABC",
  abovelinesnabcraise: "nécessite nabc-lines: + une fonte NABC",
  abovelinesnabcheight: "nécessite nabc-lines: + une fonte NABC",
  belowlinesnabcheight: "nécessite nabc-lines: 2 + une fonte NABC",
  raresignshift: "nécessite un signe rare r1–r5 (accentus, circulus, semicirculus, reversus)",
  vepisemalowshift: "nécessite un ictus (') hors ligne de portée",
  vepisemahighshift: "nécessite un ictus (') sur une ligne de portée",
  bracketupshift: "nécessite une accolade de note [[…]] sur ligne ou sous la portée",
  bracketdownshift: "nécessite une accolade de note [[…]] dans un espace",
  minimalinitialwidth: "n'agit que sur la lettrine à largeur automatique"
};
// les bar@* : effet seulement si le gabarit contient le type de barre
// correspondant et que gregorio.barSpacing lit la variante
function barLimit(name) {
  if (!name.startsWith("bar@")) return null;
  if (name.includes("@short")) return "variante « loin » TeX — sans équivalent JS";
  if (/bar@(minor|minimaparen|finalfinalis|rubber)/.test(name))
    return "type de barre sans équivalent JS";
  if (/bar@[a-z]+$/.test(name))
    return "lu seulement si gregorio.barSpacing = \"old\" — \\gresetbarspacing{old}";
  return "lu si gregorio.barSpacing = \"new\" et une barre du bon type est présente";
}

// plages conseillées en intervalles de portée (si) pour l'aperçu de la page
// distances : l'API gregorio accepte toute valeur (comme TeX), ces bornes
// évitent juste les réglages aberrants dans la démo. overrides d'abord.
function boundsOf(name) {
  if (name === "manualinitialwidth") return [0, 8];
  if (name === "annotationraise") return [-1, 8];
  if (name === "spacebeneathtext") return [0, 5];
  if (/shift|raise|offset|drop|sink/.test(name)) return [-3, 3];
  if (/space|gap|separation|width|protrusion|overhang|kern|margin|indent|lines/.test(name))
    return [0, 5];
  return [-1, 4];
}

function categoryOf(name) {
  const d = docInfo.get(name);
  if (d) return d.category;
  if (name.startsWith("bar@")) return "Barres (variantes TeX)";
  if (/inclina/.test(name)) return "Glyphes composites";
  if (name.includes("@bars")) return "Espaces autour des barres";
  if (/maxbaroffsettext/.test(name)) return "Barres et textes";
  if (/mora/.test(name)) return "Moras et ponctum/porrectus";
  if (name.startsWith("bracket")) return "Accolades";
  if (name === "minimalinitialwidth") return "Lettrines";
  if (name === "noteadditionalspacelinestext") return "Lignes, textes et annotations";
  if (/nabc/.test(name)) return "NABC et paragraphe";
  if (/parskip|lineskip|baselineskip|lineskiplimit|emergencystretch/.test(name))
    return "NABC et paragraphe";
  return "Autres";
}

// ------------------------------------------------------------------ output
const CATEGORY_ORDER = [
  "Espaces entre notes et syllabes",
  "Espaces de neumes (codes gabc)",
  "Clefs et custodes",
  "Barres et séparations",
  "Barres (variantes TeX)",
  "Espaces autour des barres",
  "Barres et textes",
  "Signes et markings",
  "Épisèmes et moras",
  "Moras et ponctum/porrectus",
  "Lignes, textes et annotations",
  "Lettrines",
  "NABC et paragraphe",
  "Accolades",
  "Glyphes composites"
];

const entries = spaces.map((s) => {
  const doc = docInfo.get(s.name);
  return {
    name: s.name,
    tex: s.tex,
    value: s.value === undefined ? null : s.value,
    field: s.field ? s.field.name : null,
    unit: s.field ? s.field.unit : null,
    scalable: s.scalable,
    active: consumed.has(s.name),
    category: categoryOf(s.name),
    desc: doc ? doc.desc : fallback(s.name),
    limit: LIMITS[s.name] || barLimit(s.name),
    bounds: boundsOf(s.name)
  };
});

entries.sort(
  (a, b) =>
    CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
    a.name.localeCompare(b.name)
);

const out =
  "// generated by tools/build-distances-data.mjs — do not edit by hand\n" +
  "// one entry per GregorioTeX distance (GREGORIO_SPACES), for site/distances.html\n" +
  "var DISTANCES_DATA = " +
  JSON.stringify(entries, null, 1) +
  ";\n";

writeFileSync(join(root, "site/distances-data.js"), out);

// liste ESM des noms valides, pour que tex2texsurge-core.js puisse
// vérifier les \grechangedim{} avant d'émettre un changement de distance
// qu'exsurge ne connaît pas (changeDim() lèverait une erreur à apply())
const namesOut =
  "// generated by tools/build-distances-data.mjs — do not edit by hand\n" +
  "// noms des distances GregorioTeX connues d'exsurge (GREGORIO_SPACES)\n" +
  "export const GREGORIO_DISTANCE_NAMES = " +
  JSON.stringify(entries.map((e) => e.name).sort(), null, 1) +
  ";\n";
writeFileSync(join(root, "site/gregorio-distance-names.js"), namesOut);
console.log(
  `site/distances-data.js: ${entries.length} distances, ` +
    `${entries.filter((e) => e.active).length} actives, ` +
    `${entries.filter((e) => e.field).length} liées exsurge, ` +
    `${entries.filter((e) => docInfo.has(e.name)).length} documentées`
);

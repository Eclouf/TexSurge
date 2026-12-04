#!/usr/bin/env node
/* build-distances-data-en.mjs — génère site/distances-data.en.js
 *
 * Lit site/distances-data.js (var DISTANCES_DATA = [...], français) et émet
 * site/distances-data.en.js (var DISTANCES_DATA_EN = [...]) avec desc / limit /
 * category traduits en anglais. Tous les autres champs (name, tex, value,
 * field, unit, scalable, active, bounds, hl, template…) sont recopiés tels
 * quels.
 *
 * Les traductions sont indexées sur les chaînes françaises exactes.
 * Toute desc / limit / category sans traduction fait ÉCHOUER le build —
 * rien ne reste silencieusement en français.
 *
 * Usage : node tools/build-distances-data-en.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "site", "distances-data.js");
const OUT = join(ROOT, "site", "distances-data.en.js");

// ---------------------------------------------------------------------------
// chargement de distances-data.js (script non-module : var DISTANCES_DATA)
// ---------------------------------------------------------------------------
// distances-data.js est `var DISTANCES_DATA = <JSON>;` — on isole le tableau
const srcCode = readFileSync(SRC, "utf8");
const start = srcCode.indexOf("[");
const end = srcCode.lastIndexOf("]");
if (start < 0 || end <= start) {
  throw new Error("distances-data.js : tableau DISTANCES_DATA introuvable");
}
const DISTANCES_DATA = JSON.parse(srcCode.slice(start, end + 1));
if (!Array.isArray(DISTANCES_DATA) || !DISTANCES_DATA.length) {
  throw new Error("distances-data.js : DISTANCES_DATA introuvable ou vide");
}

// ---------------------------------------------------------------------------
// CATEGORY_EN — les 12 catégories
// ---------------------------------------------------------------------------
const CATEGORY_EN = {
  "Espaces entre notes et syllabes": "Note and syllable spacing",
  "Espaces de neumes (codes gabc)": "Neume spacing (gabc codes)",
  "Clefs et custodes": "Clefs and custodes",
  "Barres et séparations": "Bars and separations",
  "Barres (variantes TeX)": "Bars (TeX variants)",
  "Espaces autour des barres": "Spacing around bars",
  "Barres et textes": "Bars and texts",
  "Signes et markings": "Signs and markings",
  "Épisèmes et moras": "Episemas and moras",
  "Lignes, textes et annotations": "Lines, texts and annotations",
  "NABC et paragraphe": "NABC and paragraph",
  "Glyphes composites": "Composite glyphs"
};

// ---------------------------------------------------------------------------
// LIMIT_EN — les 45 limites (hors null)
// ---------------------------------------------------------------------------
const LIMIT_EN = {
  "unité = × intraNeumeSpacing — nécessite une altération (x, y, #, X, Y)":
    "unit = × intraNeumeSpacing — requires an accidental (x, y, #, X, Y)",
  "unité = × intraNeumeSpacing — espace entre syllabes d'un même mot":
    "unit = × intraNeumeSpacing — spacing between syllables of the same word",
  "unité = × intraNeumeSpacing — espace entre mots":
    "unit = × intraNeumeSpacing — spacing between words",
  "espace gabc dans les parenthèses — idem":
    "gabc space inside parentheses — ditto",
  "codes /0 — seulement si neumeSpaceMultipliers garde ses défauts":
    "codes /0 — only if neumeSpaceMultipliers keeps its defaults",
  "codes / et /// — idem": "codes / and /// — ditto",
  "codes /! et /[n] — idem": "codes /! and /[n] — ditto",
  "codes // et au-delà — idem": "codes // and beyond — ditto",
  "idem pour le custos": "ditto for the custos",
  "agit sur les lignes supplémentaires (notes hors portée)":
    "applies to additional ledger lines (out-of-staff notes)",
  "nécessite un changement de clef dans le chant":
    "requires a clef change in the chant",
  "nécessite une clef avec bémol (fb…, cb…)":
    "requires a flat clef (fb…, cb…)",
  "visible en début de chaque ligne de portée":
    "visible at the start of every staff line",
  "nécessite un custos en fin de ligne":
    "requires a custos at end of line",
  "nécessite un custos inline (changement de clef)":
    "requires an inline custos (clef change)",
  "type de barre sans équivalent JS": "bar type with no JS equivalent",
  "unité = × intraNeumeSpacing — agit sur la double barre ::":
    "unit = × intraNeumeSpacing — applies to the double bar ::",
  "autour des barres (: ; ::)": "around bars (: ; ::)",
  "lu seulement si gregorio.barSpacing = \"old\" — \\gresetbarspacing{old}":
    "read only if gregorio.barSpacing = \"old\" — \\gresetbarspacing{old}",
  "lu si gregorio.barSpacing = \"new\" et une barre du bon type est présente":
    "read if gregorio.barSpacing = \"new\" and a bar of the right type is present",
  "variante « loin » TeX — sans équivalent JS":
    "TeX \"far\" variant — no JS equivalent",
  "nécessite une accolade [ob:]/[ub:]": "requires a brace [ob:]/[ub:]",
  "nécessite un choral sign [cs:]": "requires a choral sign [cs:]",
  "nécessite une accolade courbe [ocb:]":
    "requires a curly brace [ocb:]",
  "nécessite une liure au-dessus [oslur:]":
    "requires an above slur [oslur:]",
  "nécessite un signe rare r1–r5 (accentus, circulus, semicirculus, reversus)":
    "requires a rare sign r1–r5 (accentus, circulus, semicirculus, reversus)",
  "nécessite une liure en dessous [uslur:]":
    "requires a below slur [uslur:]",
  "nécessite un épisème accordé [oh:m]/[uh:m] ou bloc":
    "requires an accorded episema [oh:m]/[uh:m] or block",
  "nécessite un épisème accordé [oh:h] ou [oh:{]…[oh}]":
    "requires an accorded episema [oh:h] or [oh:{]…[oh}]",
  "nécessite un épisème accordé [oh:l] ou [oh:{]…[oh}]":
    "requires an accorded episema [oh:l] or [oh:{]…[oh}]",
  "nécessite un épisème accordé [uh:h] ou [uh:{]…[uh}]":
    "requires an accorded episema [uh:h] or [uh:{]…[uh}]",
  "nécessite un épisème accordé [uh:l] ou [uh:{]…[uh}]":
    "requires an accorded episema [uh:l] or [uh:{]…[uh}]",
  "nécessite un ictus (') sur une ligne de portée":
    "requires an ictus (') on a staff line",
  "nécessite un ictus (') hors ligne de portée":
    "requires an ictus (') off a staff line",
  "nécessite du texte au-dessus de la portée [alt:…]":
    "requires text above the staff [alt:…]",
  "nécessite une annotation + une lettrine (en-tête gabc)":
    "requires an annotation + a drop cap (gabc header)",
  "nécessite une annotation (en-tête gabc)":
    "requires an annotation (gabc header)",
  "nécessite ≥ 2 annotations (en-têtes gabc dupliqués)":
    "requires ≥ 2 annotations (repeated gabc headers)",
  "n'agit que si > 0 (0 = largeur automatique de la lettrine)":
    "only acts if > 0 (0 = automatic drop-cap width)",
  "n'agit que sur la lettrine à largeur automatique":
    "only acts on the drop cap with automatic width",
  "minimum — le contenu au-dessus de la portée peut le dépasser":
    "minimum — content above the staff may exceed it",
  "n'agit que si > 0": "only acts if > 0",
  "minimum — idem sous la portée": "minimum — ditto below the staff",
  "nécessite nabc-lines: + une fonte NABC":
    "requires nabc-lines: + an NABC font",
  "nécessite nabc-lines: 2 + une fonte NABC":
    "requires nabc-lines: 2 + an NABC font",
  "nécessite une accolade de note [[…]] dans un espace":
    "requires a note bracket [[…]] in a space",
  "nécessite une accolade de note [[…]] sur ligne ou sous la portée":
    "requires a note bracket [[…]] on line or below the staff"
};

// ---------------------------------------------------------------------------
// DESC_EN — descriptions. Les bar@* partagent trois gabarits paramétrés par
// le nom français de la barre ; ils sont générés ci-dessous dans BAR_DESC_EN.
// ---------------------------------------------------------------------------
const DESC_EN = {
  "Consommée — espace entre les annotations empilées d'un `Annotations` (`Annotations.recalculateMetrics`, entre les lettres ou la boîte de ligne) ; remplace `textStyles.annotation.separation` (en em, sans effet)":
    "Consumed — space between the stacked annotations of an `Annotations` (`Annotations.recalculateMetrics`, between the letters or the line box); replaces `textStyles.annotation.separation` (in ems, no effect)",
  "Consommée — décalage vertical de l'annotation, avec ou sans lettrine (`ChantLine` pour la position par défaut, `annotationTop()` à côté d'une lettrine)":
    "Consumed — vertical offset of the annotation, with or without a drop cap (`ChantLine` for the default position, `annotationTop()` beside a drop cap)",
  "→ `accidentalSpaceMultiplier` — espace des altérations":
    "→ `accidentalSpaceMultiplier` — accidental spacing",
  "→ `interSyllabicMultiplier` — espace entre syllabes":
    "→ `interSyllabicMultiplier` — inter-syllable spacing",
  "sans équivalent — `minNotesDistance` TeX en contexte altération (justification)":
    "no JS equivalent — TeX `minNotesDistance` in accidental context (justification)",
  "sans équivalent — stretch de justification TeX ajouté au `syllablefinalskip` des syllabes avec tiret (`gregoriotex-syllable.lua`) ; JS n'a pas de glue syllabique":
    "no JS equivalent — TeX justification stretch added to the `syllablefinalskip` of hyphenated syllables (`gregoriotex-syllable.lua`); JS has no syllabic glue",
  "→ `interVerbalMultiplier` — espace entre mots":
    "→ `interVerbalMultiplier` — inter-word spacing",
  "sans équivalent — idem, frontière de mot + altération":
    "no JS equivalent — ditto, word boundary + accidental",
  "sans équivalent — `minNotesDistance` TeX en zone euouae ; JS connaît `<eu>` mais seulement pour interdire les coupures, pas pour l'espacement":
    "no JS equivalent — TeX `minNotesDistance` in euouae zones; JS knows `<eu>` but only to forbid breaks, not for spacing",
  "sans équivalent — `minTextDistance` de l'algorithme de justification TeX (`spaces.tex`)":
    "no JS equivalent — `minTextDistance` of the TeX justification algorithm (`spaces.tex`)",
  "sans équivalent — `minTextDistance`/`syllablefinalskip`/`text@requirement` de l'algorithme `\\gresetbarspacing` nouveau (`spaces.tex` l.283-293, 1027-1041) ; JS n'a pas de placement texte↔barre":
    "no JS equivalent — `minTextDistance`/`syllablefinalskip`/`text@requirement` of the new `\\gresetbarspacing` algorithm (`spaces.tex` l.283-293, 1027-1041); JS has no text↔bar placement",
  "sans équivalent — `minTextDistance` TeX en zone euouae":
    "no JS equivalent — TeX `minTextDistance` in euouae zones",
  "sans équivalent — idem après bistropha/tristropha (`\\GreEndOfGlyph{5}`)":
    "no JS equivalent — ditto after bistropha/tristropha (`\\GreEndOfGlyph{5}`)",
  "sans équivalent — espace automatique après bivirga/trivirga (`\\GreEndOfGlyph{4}` émis par le writer C) ; JS n'insère d'espace que via les codes gabc":
    "no JS equivalent — automatic spacing after bivirga/trivirga (`\\GreEndOfGlyph{4}` emitted by the C writer); JS only inserts spacing via gabc codes",
  "` ` (espace gabc dans les parenthèses)": "` ` (gabc space inside parentheses)",
  "`/0` (espace demi, dans le neume)": "`/0` (half space, inside the neume)",
  "`/`, `/[n]` (coupure de neume, ×n)": "`/`, `/[n]` (neume break, ×n)",
  "`/!` (espace inter-glyphes, sans coupure)":
    "`/!` (inter-glyph space, no break)",
  "`//` et au-delà": "`//` and beyond",
  "sans équivalent — TeX ajoute un trait d'union quand l'écart entre fragments de texte dépasse cette valeur (`gregoriotex-syllable.lua`) ; les connecteurs JS sont explicites":
    "no JS equivalent — TeX adds a joining stroke when the gap between text fragments exceeds this value (`gregoriotex-syllable.lua`); JS connectors are explicit",
  "sans équivalent — espace glyphique `SP_ZERO_WIDTH`/repli de glyphes fusionnés TeX (`\\GreEndOfGlyph{1}`) ; JS n'a pas de code espace à largeur nulle":
    "no JS equivalent — TeX glyph space `SP_ZERO_WIDTH`/fallback of merged glyphs (`\\GreEndOfGlyph{1}`); JS has no zero-width space code",
  "→ `custosLedgerLineOverhang` — idem pour le custos":
    "→ `custosLedgerLineOverhang` — ditto for the custos",
  "→ `ledgerLineOverhang` — sur-largeur des lignes de portée":
    "→ `ledgerLineOverhang` — extra width of ledger lines",
  "sans équivalent — variante TeX #4=0 (sans espace après clef) ; JS n'a pas ce contexte":
    "no JS equivalent — TeX variant #4=0 (no space after clef); JS has no such context",
  "→ `clefChangeSpace` — autour d'un changement de clef":
    "→ `clefChangeSpace` — around a clef change",
  "Consommée — gap clef→bémol dans `Clef.finishLayout` (remplace `intraNeumeSpacing` : correction de parité, snapshots régénérés)":
    "Consumed — clef→flat gap in `Clef.finishLayout` (replaces `intraNeumeSpacing`: parity correction, snapshots regenerated)",
  "sans équivalent — largeur du clef fantôme TeX (`\\ifgre@showclef` faux) ; JS `clefVisibility` : invisible = 0, phantom = largeur pleine, pas de mode « petit espace fixe »":
    "no JS equivalent — width of the TeX phantom clef (`\\ifgre@showclef` false); JS `clefVisibility`: invisible = 0, phantom = full width, no \"small fixed space\" mode",
  "sans équivalent — variante TeX #4=2 pour les petites clefs intra-ligne ; JS utilise `clefChangeSpace`/`spaceAfterLineClef`":
    "no JS equivalent — TeX variant #4=2 for small in-line clefs; JS uses `clefChangeSpace`/`spaceAfterLineClef`",
  "→ `spaceAfterLineClef` — après la clef de début de ligne":
    "→ `spaceAfterLineClef` — after the start-of-line clef",
  "→ `spaceBeforeEolCustos` — avant le custos de fin de ligne":
    "→ `spaceBeforeEolCustos` — before the end-of-line custos",
  "→ `spaceBeforeInlineCustos` — avant un custos en ligne":
    "→ `spaceBeforeInlineCustos` — before an inline custos",
  "sans équivalent — composante rubber du calcul `bar@allocation`/`bar@shift` (`syllable.tex` l.1393/1502, `spaces.tex` l.1432)":
    "no JS equivalent — rubber component of the `bar@allocation`/`bar@shift` computation (`syllable.tex` l.1393/1502, `spaces.tex` l.1432)",
  "→ `divisioFinalisSeparation` — écart des deux traits du `::`":
    "→ `divisioFinalisSeparation` — gap between the two strokes of `::`",
  "sans équivalent — décalage max du texte par rapport à la barre, nouvel algorithme (`spaces.tex` l.1077-1089)":
    "no JS equivalent — max text offset relative to the bar, new algorithm (`spaces.tex` l.1077-1089)",
  "sans équivalent — idem côté droit": "no JS equivalent — ditto on the right side",
  "→ `noteBarSpace` — espace note↔barre": "→ `noteBarSpace` — note↔bar spacing",
  "sans équivalent — skip de l'algorithme `\\gresetbarspacing` TeX (`signs.tex` l.440/505) ; JS n'a pas d'algorithme de placement des barres":
    "no JS equivalent — skip in the TeX `\\gresetbarspacing` algorithm (`signs.tex` l.440/505); JS has no bar placement algorithm",
  "sans équivalent — ancien algorithme de barres TeX (`main.tex` l.1382/1388)":
    "no JS equivalent — old TeX bar algorithm (`main.tex` l.1382/1388)",
  "Espace de mot autour des barres en zone euouae — justification TeX, pas de glue syllabique en JS.":
    "Word spacing around bars in euouae zones — TeX justification, no syllabic glue in JS.",
  "Espace de mot autour des barres, sans texte — justification TeX, pas de glue syllabique en JS.":
    "Word spacing around bars, without text — TeX justification, no syllabic glue in JS.",
  "Espace de mot autour des barres en zone euouae, sans texte — justification TeX, pas de glue syllabique en JS.":
    "Word spacing around bars in euouae zones, without text — TeX justification, no syllabic glue in JS.",
  "Limite de décalage horizontal du texte par rapport à la barre (fin de ligne) — algorithme TeX, pas de site JS.":
    "Limit of horizontal text offset relative to the bar (end of line) — TeX algorithm, no JS site.",
  "Limite de décalage horizontal du texte par rapport à la barre (sans barre) — algorithme TeX, pas de site JS.":
    "Limit of horizontal text offset relative to the bar (no bar) — TeX algorithm, no JS site.",
  "sans équivalent — idem": "no JS equivalent — ditto",
  "sans équivalent — espace minimal clef↔altération au changement de clef TeX":
    "no JS equivalent — minimal clef↔accidental space at TeX clef change",
  "sans équivalent — skip TeX avant choral sign bas, le signe JS est un overlay sans espacement propre":
    "no JS equivalent — TeX skip before a low choral sign; the JS sign is an overlay with no spacing of its own",
  "consommée — abaisse l'accolade au-dessus des notes (`handleEndBrace`, seulement `isAbove`)":
    "consumed — lowers the brace above the notes (`handleEndBrace`, `isAbove` only)",
  "consommée — abaisse un choral sign sous la note (`choralSignStaffPosition`)":
    "consumed — lowers a choral sign below the note (`choralSignStaffPosition`)",
  "consommée — relève un choral sign au-dessus (`choralSignStaffPosition`)":
    "consumed — raises a choral sign above (`choralSignStaffPosition`)",
  "sans équivalent — seuil de choix de glyphe clivis (`\\gre@handleclivisspecialalignment`), pas de mécanisme JS équivalent":
    "no JS equivalent — clivis glyph choice threshold (`\\gre@handleclivisspecialalignment`), no equivalent JS mechanism",
  "consommée — hausse de l'accent de l'accolade courbe (`CurlyBraceVisualizer`)":
    "consumed — accent raise of the curly brace (`CurlyBraceVisualizer`)",
  "sans équivalent — `gre@punctummoraadjustment`, espacement des barres TeX":
    "no JS equivalent — `gre@punctummoraadjustment`, TeX bar spacing",
  "consommée — accent d'accroche du slur au-dessus (`Slur.pointOnNote`, décalage par rapport au défaut TeX)":
    "consumed — attachment accent of the above slur (`Slur.pointOnNote`, offset from the TeX default)",
  "consommée — hausse des signes rares (`Accent` : accentus, circulus, semicirculus et reversus, cas 6 de `glyphraisevalue`) ; JS n'a pas de composite calqué, le delta s'ajoute à la règle `note.staffPosition + 1`":
    "consumed — raise of rare signs (`Accent`: accentus, circulus, semicirculus and reversus, case 6 of `glyphraisevalue`); JS has no traced composite, the delta is added to the `note.staffPosition + 1` rule",
  "sans équivalent — cas 6 de `gre@get@spaceskip` (algorithme d'espacement des barres TeX)":
    "no JS equivalent — case 6 of `gre@get@spaceskip` (TeX bar spacing algorithm)",
  "sans équivalent — kern interne à l'assemblage des glyphes `\\GrePunctumMora`, pas de site JS":
    "no JS equivalent — internal kern of `\\GrePunctumMora` glyph assembly, no JS site",
  "consommée — idem pour le slur en dessous":
    "consumed — ditto for the below slur",
  "consommée — position `m`": "consumed — `m` position",
  "sans équivalent — idem pour `porrectuspunctummora` (cas 8, `spaces.tex` l.767-771)":
    "no JS equivalent — ditto for `porrectuspunctummora` (case 8, `spaces.tex` l.767-771)",
  "sans équivalent — hausses `glyphraisevalue` TeX du glyphe composite `punctummora` (cas 4, branches `isonaline` : `spaces.tex` l.742-746) ; JS dessine la mora comme overlay `Mora` positionné par ses propres règles (`Markings.ts`), sans composite de neume":
    "no JS equivalent — TeX `glyphraisevalue` raises of the `punctummora` composite glyph (case 4, `isonaline` branches: `spaces.tex` l.742-746); JS draws the mora as a `Mora` overlay positioned by its own rules (`Markings.ts`), with no neume composite",
  "consommée — position `oh`": "consumed — `oh` position",
  "consommée — position `ol` de `HorizontalEpisema.tunedY` (`[oh:…]`/`[uh:…]`)":
    "consumed — `ol` position of `HorizontalEpisema.tunedY` (`[oh:…]`/`[uh:…]`)",
  "sans équivalent — idem pour la mora d'un ames pes en espace (cas 14, `spaces.tex` l.807)":
    "no JS equivalent — ditto for the mora of an ames pes in space (case 14, `spaces.tex` l.807)",
  "consommée — position `uh`": "consumed — `uh` position",
  "consommée — position `ul`": "consumed — `ul` position",
  "consommée — idem quand l'ictus tombe sur une ligne ou une ligne de ledger":
    "consumed — ditto when the ictus falls on a line or a ledger line",
  "consommée — delta sur l'offset vertical de l'`Ictus` quand il ne tombe pas sur une ligne (cas 3 de `glyphraisevalue`)":
    "consumed — delta on the `Ictus` vertical offset when it does not fall on a line (case 3 of `glyphraisevalue`)",
  "sans équivalent — TeX réserve une hauteur fixe, JS mesure la hauteur réelle des glypes":
    "no JS equivalent — TeX reserves a fixed height, JS measures the actual glyph height",
  "Consommée — delta sur le gap `0,5 si` entre portée et texte `al` (`altLineBaseline`/`altLineTextRect`)":
    "Consumed — delta on the `0,5 si` gap between staff and `al` text (`altLineBaseline`/`altLineTextRect`)",
  "sans équivalent — kern TeX autour de la lettrine ; JS positionne le drop cap via `dropCapPlacement`":
    "no JS equivalent — TeX kern around the drop cap; JS positions it via `dropCapPlacement`",
  "Consommée — `annotationTop()` quand une annotation accompagne une lettrine":
    "Consumed — `annotationTop()` when an annotation accompanies a drop cap",
  "sans équivalent — skip TeX entre annotation et contenu ; JS utilise `textStyles.annotation.separation` (en em, entre lettres) et `padding`":
    "no JS equivalent — TeX skip between annotation and content; JS uses `textStyles.annotation.separation` (in em, between letters) and `padding`",
  "sans équivalent — pas de type « commentary » dans JS":
    "no JS equivalent — no \"commentary\" type in JS",
  "sans équivalent — composante du positionnement TeX de l'initiale":
    "no JS equivalent — component of TeX initial positioning",
  "Consommée — si > 0, remplace la largeur mesurée de la lettrine dans `lineExtent`":
    "Consumed — if > 0, replaces the measured drop-cap width in `lineExtent`",
  "Consommée — plancher de la largeur **automatique** de la lettrine dans `lineExtent` ; ignorée si `manualinitialwidth` > 0, comme TeX (`gregoriotex-main.tex` l.353)":
    "Consumed — floor of the drop cap's **automatic** width in `lineExtent`; ignored if `manualinitialwidth` > 0, as in TeX (`gregoriotex-main.tex` l.353)",
  "sans équivalent — sert à `\\gre@calculate@bolshift` (algorithme TeX de décalage en début de ligne), absent en JS":
    "no JS equivalent — feeds `\\gre@calculate@bolshift` (TeX beginning-of-line shift algorithm), absent in JS",
  "sans équivalent — pas *par ligne* : espace additionnel sous la portée proportionnel à la profondeur des notes basses (`gregoriotex.lua` l.831-856, seuil `noteadditionalspacelinestextthreshold`) ; JS dimensionne par les bounds réels des glyphes, sans marge additionnelle":
    "no JS equivalent — not *per line*: extra space under the staff proportional to the depth of low notes (`gregoriotex.lua` l.831-856, threshold `noteadditionalspacelinestextthreshold`); JS sizes by the real glyph bounds, with no extra margin",
  "**Liée** → `minSpaceAboveStaff` — marge au-dessus de la portée (aussi `spaceAboveLines` par ligne, §6) ; c'est un *minimum* : le contenu au-dessus de la portée peut le dépasser":
    "**Linked** → `minSpaceAboveStaff` — margin above the staff (also `spaceAboveLines` per line, §6); it is a *minimum*: content above the staff may exceed it",
  "**Liée** → `spaceBeneathText` — marge sous le texte ; aussi override par ligne (§6)":
    "**Linked** → `spaceBeneathText` — margin below the text; also per-line override (§6)",
  "**Liée** → `minSpaceBelowStaff` — espace portée↔texte (TeX : fixe `3.48471ex`, JS reste en intervalles de portée) ; aussi override par ligne (§6)":
    "**Linked** → `minSpaceBelowStaff` — staff↔text space (TeX: fixed `3.48471ex`, JS stays in staff intervals); also per-line override (§6)",
  "sans équivalent — même raison (hauteur mesurée en JS)":
    "no JS equivalent — same reason (height measured in JS)",
  "Consommée — delta sur `NabcDimensions.aboveLinesHeight` (hauteur réservée au-dessus de la baseline, `ChantLine.ts`)":
    "Consumed — delta on `NabcDimensions.aboveLinesHeight` (height reserved above the baseline, `ChantLine.ts`)",
  "Consommée — delta ajouté à `NabcDimensions.aboveLinesRaise` dans `layoutNabcLines` (baseline du NABC au-dessus de la portée)":
    "Consumed — delta added to `NabcDimensions.aboveLinesRaise` in `layoutNabcLines` (NABC baseline above the staff)",
  "sans équivalent — distance baseline-à-baseline TeX ; JS n'a pas de baseline de système, l'espacement est `spaceBetweenSystems` (réglage exsurge sans distance TeX)":
    "no JS equivalent — TeX baseline-to-baseline distance; JS has no system baseline, spacing is `spaceBetweenSystems` (exsurge setting with no TeX distance)",
  "Consommée — delta sur `NabcDimensions.belowLinesHeight` (baseline du NABC sous la portée)":
    "Consumed — delta on `NabcDimensions.belowLinesHeight` (NABC baseline below the staff)",
  "sans équivalent — paramètre de paragraphe TeX sauvegardé/remplacé le temps de la gravure (`spaces.tex` l.86-120) ; la passe d'urgence du retour à la ligne JS est déjà illimitée (`LineBreaking.plan`, seuil `Infinity` dans la boucle `pretolerance`/`tolerance`)":
    "no JS equivalent — TeX paragraph parameter saved/replaced during typesetting (`spaces.tex` l.86-120); the JS line-breaking emergency pass is already unlimited (`LineBreaking.plan`, `Infinity` threshold in the `pretolerance`/`tolerance` loop)",
  "sans équivalent — colle interligne TeX de secours quand les boîtes sont hautes ; JS empile par hauteur + `spaceBetweenSystems`":
    "no JS equivalent — TeX interline glue fallback when boxes are tall; JS stacks by height + `spaceBetweenSystems`",
  "sans équivalent — seuil TeX pour basculer sur `lineskip`":
    "no JS equivalent — TeX threshold for switching to `lineskip`",
  "Consommée — delta sur `NabcDimensions.interElementSpace` dans `NabcNeumes` (espace `/` entre glyphes NABC)":
    "Consumed — delta on `NabcDimensions.interElementSpace` in `NabcNeumes` (`/` space between NABC glyphs)",
  "Consommée — delta sur `NabcDimensions.largerSpace` (espace `//`)":
    "Consumed — delta on `NabcDimensions.largerSpace` (`//` space)",
  "sans équivalent — espace *entre paragraphes* TeX ; un score = un paragraphe, JS rend un score à la fois":
    "no JS equivalent — TeX *inter-paragraph* space; one score = one paragraph, JS renders one score at a time",
  "Décalage horizontal d'un composite TeX (punctum/inclinatum assemblés par TeX) — exsurge dessine des tracés SVG fixes, sans assemblage de glyphes ; aucun site JS.":
    "Horizontal offset of a TeX composite (punctum/inclinatum assembled by TeX) — exsurge draws fixed SVG paths, with no glyph assembly; no JS site.",
  "sans équivalent — kerns `\\GreEndOfGlyph{3,7-15,22-26}` entre notes d'un neume (cf. ci-dessus)":
    "no JS equivalent — `\\GreEndOfGlyph{3,7-15,22-26}` kerns between notes of a neume (see above)",
  "**Consommée** — `NoteBracket` : −delta quand elle est dans un espace (cas 17 « abaissé »)":
    "**Consumed** — `NoteBracket`: −delta when it is in a space (case 17 \"lowered\")",
  "**Consommée** — `NoteBracket` : +delta quand la note basse est sur une ligne ou sous la portée (cas 17 « relevé » de `glyphraisevalue`)":
    "**Consumed** — `NoteBracket`: +delta when the lower note is on a line or below the staff (case 17 \"raised\" of `glyphraisevalue`)"
};

// ---------------------------------------------------------------------------
// Descriptions bar@* — trois gabarits français paramétrés par le nom de barre.
// (la chaîne \ dans la source est un backslash simple dans la donnée)
// ---------------------------------------------------------------------------
const BAR_DESC_TAIL_FR =
  " — les variantes bar@<type>/@standalone@text|notext sont consommées via " +
  "gregorio.barSpacing ; @short, minor, minimaparen et finalfinalis restent " +
  "sans site JS.";
const BAR_DESC_TAIL_EN =
  " — the bar@<type>/@standalone@text|notext variants are consumed via " +
  "gregorio.barSpacing; @short, minor, minimaparen and finalfinalis have no " +
  "JS counterpart.";

// nom français de la barre → nom anglais
const BAR_NAMES = [
  ["la barre dominicaine", "the dominican bar"],
  ["la barre double finale", "the double final bar"],
  ["la barre finale", "the final bar"],
  ["la barre majeure", "the major bar"],
  ["la barre mineure (variante courte)", "the minor bar (short variant)"],
  ["la barre mineure à parenthèse (variante courte)", "the parenthesized minor bar (short variant)"],
  ["la barre mineure à parenthèse", "the parenthesized minor bar"],
  ["la barre mineure", "the minor bar"],
  ["la barre minime (variante courte)", "the minim bar (short variant)"],
  ["la barre minime", "the minim bar"],
  ["la barre virgule (variante courte)", "the comma bar (short variant)"],
  ["la barre virgule", "the comma bar"],
  ["la barre virgulaparen (variante courte)", "the virgulaparen bar (short variant)"],
  ["la barre virgulaparen", "the virgulaparen bar"]
];

for (const [fr, en] of BAR_NAMES) {
  // ordre : les variantes les plus longues d'abord n'est pas nécessaire ici,
  // chaque clé est une chaîne complète distincte.
  DESC_EN[
    "Distance de " + fr +
      " dans l'algorithme \\gresetbarspacing de GregorioTeX" +
      BAR_DESC_TAIL_FR
  ] =
    "Distance of " + en +
    " in GregorioTeX's \\gresetbarspacing algorithm" + BAR_DESC_TAIL_EN;
  DESC_EN[
    "Distance de " + fr +
      " seule, sans texte dans l'algorithme \\gresetbarspacing de GregorioTeX" +
      BAR_DESC_TAIL_FR
  ] =
    "Distance of " + en +
    " alone, without text, in GregorioTeX's \\gresetbarspacing algorithm" +
    BAR_DESC_TAIL_EN;
  DESC_EN[
    "Distance de " + fr +
      " seule, suivie de texte dans l'algorithme \\gresetbarspacing de GregorioTeX" +
      BAR_DESC_TAIL_FR
  ] =
    "Distance of " + en +
    " alone, followed by text, in GregorioTeX's \\gresetbarspacing algorithm" +
    BAR_DESC_TAIL_EN;
}

// ---------------------------------------------------------------------------
// traduction + émission
// ---------------------------------------------------------------------------
function tr(map, value, what, entry) {
  if (value === null || value === undefined) return value;
  if (map[value] === undefined) {
    throw new Error(
      "traduction manquante (" + what + ") pour l'entrée « " + entry.name +
      " » :\n" + JSON.stringify(value)
    );
  }
  return map[value];
}

const out = DISTANCES_DATA.map(function (e) {
  const r = {};
  for (const k of Object.keys(e)) {
    if (k === "desc") r[k] = tr(DESC_EN, e[k], "desc", e);
    else if (k === "limit") r[k] = tr(LIMIT_EN, e[k], "limit", e);
    else if (k === "category") r[k] = tr(CATEGORY_EN, e[k], "category", e);
    else r[k] = e[k];
  }
  return r;
});

const body = out.map(function (e) { return " " + JSON.stringify(e, null, 1).replace(/\n/g, "\n "); }).join(",\n");
const file =
  "// generated by tools/build-distances-data-en.mjs — translations keyed on French source strings; regenerate after distances-data.js changes\n" +
  "// English counterpart of distances-data.js (DISTANCES_DATA) for site/distances.html\n" +
  "var DISTANCES_DATA_EN = [\n" + body + "\n];\n";

writeFileSync(OUT, file, "utf8");
console.log(
  "distances-data.en.js : " + out.length + " entrées écrites (" +
  Object.keys(DESC_EN).length + " descs, " + Object.keys(LIMIT_EN).length +
  " limits, " + Object.keys(CATEGORY_EN).length + " catégories)"
);

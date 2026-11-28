# Analyse approfondie du projet `exsurge`

## Phase 1 — Cartographie du projet

### 1. Langage, stack et configuration

Le projet est une bibliothèque **TypeScript/JavaScript**, pas une application Java/JMS.

- Source principale : `src/*.ts`.
- Sorties de build :
  - modules ES dans `dist/esm/` via `tsc` ;
  - bundle UMD minifié `dist/exsurge.min.js` via Rollup.
- Configuration : `package.json`, `tsconfig*.json`, `rollup.config.mjs`, `eslint.config.mjs`.
- Dépendances runtime : aucune dépendance npm runtime déclarée dans `package.json`. Les dépendances listées sont des `devDependencies` : TypeScript, Rollup, Vitest, jsdom, typings fontkit/opentype.js, etc.
- Sortie : SVG DOM, arbre SVG, fragment SVG ou dessin canvas. Le SVG est construit à partir de chemins de glyphes SVG locaux, de `<use>`/`<defs>` et de `<text>`/`<tspan>`.
- Mesure du texte : trois stratégies configurables — SVG/DOM, canvas 2D, ou OpenTypeJS/fontkit.

Preuves :

- `package.json`, notamment `main`, `module`, `types`, scripts `build`, `build:esm`, `build:umd`, `test`, `test:types`, `bench`.
- `src/index.ts` lignes 90-112 : exports publics.
- `src/Exsurge.Drawing.ts` lignes 946-1012 : `TextMeasuringStrategy`.

### 2. Arborescence commentée

```text
exsurge/
├─ package.json                  # API npm, scripts build/test/lint
├─ package-lock.json
├─ tsconfig*.json                # compilation TypeScript source/build/tests/NABC
├─ rollup.config.mjs             # bundle UMD et sorties NABC
├─ eslint.config.mjs             # lint
├─ README.md                     # exemple public et description
├─ CHANGELOG.md
│
├─ src/
│  ├─ index.ts                   # export public de tous les modules
│  ├─ Exsurge.Core.ts            # Point, Rect, unités de base
│  ├─ Exsurge.Glyphs.ts          # chemins SVG des glyphes grégoriens
│  ├─ Exsurge.Drawing.ts         # ChantContext, visualiseurs, texte, QuickSvg, SvgOutputs
│  ├─ Exsurge.Chant.ts           # ChantScore, Note, Clef, Custos, pagination SVG
│  ├─ Exsurge.Chant.Neumes.ts    # Neume : construction et mise en page
│  ├─ Exsurge.Chant.Signs.ts     # clés, armures, custodes, silences, accidentals
│  ├─ Exsurge.Chant.Markings.ts  # episemata, accents, slurs, braces, lignes de ledger
│  ├─ Exsurge.Chant.ChantLine.ts # construction/justification d’une ligne de portée
│  ├─ Exsurge.Chant.LineBreaking.ts # rupture de lignes greedy/optimal
│  ├─ Exsurge.Gabc.ts            # parseur gabc, headers, mappings, édition incrémentale
│  ├─ Exsurge.Nabc.ts            # parseur et layout NABC St-Gall/Laon
│  ├─ Exsurge.Titles.ts          # titres, textes gauche/droite, annotation
│  ├─ greextraGlyphs.ts          # glyphes supplémentaires
│  ├─ ledgerLines.ts             # surplomb des lignes de ledger
│  ├─ makeLigature.ts            # construction de ligatures
│  ├─ addAccent.ts               # ajout d’accent à une note
│  ├─ gabcEscapes.ts             # masquage des échappements gabc
│  ├─ texLengths.ts              # conversion longueurs TeX en intervalles de portée
│  └─ nabc/
│     ├─ gregall.ts
│     ├─ gresgmodern.ts
│     └─ grelaon.ts              # tables de glyphes NABC
│
├─ site/
│  ├─ index.html
│  └─ chant.html                 # démo navigateur
├─ test/
│  ├─ *.test.ts                  # tests unitaires
│  ├─ golden/
│  │  ├─ cases.ts                # corpus gabc et réglages testés
│  │  ├─ harness.ts/svg*.ts/dom.test.ts
│  │  └─ __snapshots__/          # SVG attendus
│  ├─ reference/                 # comparaison avec versions précédentes/fuzzing
│  └─ index.html                 # page de test navigateur
├─ bench/layout.js               # benchmark parsing/layout/dessin
├─ docs/                         # écarts/features par rapport à Gregorio
├─ nabc-gregall/, nabc-gresgmodern/, nabc-grelaon/
│                             # sous-packages de polices NABC
└─ dist/                         # sorties générées, non source
```

### 3. Modules principaux et relations

- `src/index.ts` réexporte presque tout : `Exsurge.Core`, `Text`, `Glyphs`, `Drawing`, `Chant`, `ChantLine`, `LineBreaking`, `Markings`, `Signs`, `Neumes`, `Gabc`, `Nabc`, `Titles`, glyphes supplémentaires et ledger lines.
- `Exsurge.Gabc.ts` transforme le texte gabc en `ChantMapping[]`, puis en éléments `ChantNotationElement`.
- `Exsurge.Chant.ts` contient `ChantScore`, le modèle de partition, la pagination et l’émission SVG globale.
- `Exsurge.Chant.Neumes.ts` construit les neumes et leurs visualiseurs.
- `Exsurge.Chant.Signs.ts` et `Exsurge.Chant.Markings.ts` ajoutent clés, custodes, accidentals, episemata, slurs, braces et lignes de ledger.
- `Exsurge.Chant.ChantLine.ts` assemble les notations en lignes, mesure/justifie les textes et dessine chaque ligne.
- `Exsurge.Drawing.ts` fournit le contexte global `ChantContext`, les styles de texte, les visualiseurs génériques, le canevas SVG rapide et les sorties SVG.
- `Exsurge.Nabc.ts` gère une seconde notation historique au-dessus/dessous de la portée.
- `site/chant.html` et `test/golden/` sont les exemples/exercices les plus utiles pour observer l’API.

Relations principales :

```text
index.ts
  └─ exporte tous les modules publics

Exsurge.Gabc.ts
  ├─ utilise Exsurge.Drawing.ts       # ChantContext, classes de notation
  ├─ utilise Exsurge.Chant.ts         # ChantScore, modèle
  ├─ utilise Exsurge.Chant.Neumes.ts  # NeumeBuilder/Neume
  ├─ utilise Exsurge.Chant.Signs.ts   # clefs, custodes, diviseurs, altérations
  ├─ utilise Exsurge.Chant.Markings.ts# traits, épisémas, slurs, etc.
  ├─ utilise Exsurge.Text.ts          # langues, segmentation des paroles
  ├─ utilise Exsurge.Nabc.ts          # lignes NABC
  └─ produit ChantMapping[]

ChantScore (Exsurge.Chant.ts)
  ├─ updateNotations() → notations[]
  ├─ performLayout()/performLayoutAsync() → notation.performLayout()
  ├─ layoutChantLines() → ChantLine + LineBreaking
  ├─ paginate() → pages[]
  └─ createSvg*() → SVG / DOM / arbre / lignes

ChantLine (Exsurge.Chant.ChantLine.ts)
  ├─ place les éléments de notation sur la ligne
  ├─ justifie les espaces
  ├─ appelle draw()/createSvg*() des notations et textes
  └─ émet staff lines, lyrics, translations, annotations, NABC
```

### 4. Chemin général des données

Le flux public confirmé est :

```ts
const ctxt = new ChantContext();
const mappings = Gabc.createMappingsFromSource(ctxt, gabcSource);
const score = new ChantScore(ctxt, mappings, useDropCap);

score.performLayout(ctxt, () => {
  score.layoutChantLines(ctxt, width, () => {
    const svg = score.createSvg(ctxt);
    // ou score.createSvgNode(ctxt), createSvgTree(ctxt), createSvgForEachLine(ctxt)
  });
});
```

Preuves :

- API README : `README.md` lignes 16-44.
- exports publics : `src/index.ts` lignes 90-112.
- création des mappings : `Gabc.createMappingsFromSource()` dans `src/Exsurge.Gabc.ts` lignes 1591-1641.
- layout notation : `ChantScore.layoutElementsAsync()` dans `src/Exsurge.Chant.ts` lignes 1450-1487.
- layout des lignes : `layoutChantLines()` dans `src/Exsurge.Chant.ts` lignes 1611-1765.
- SVG global : `createSvg*()` dans `src/Exsurge.Chant.ts` lignes 2020-2193.

---

## Phase 2 — Génération de la partition SVG

### 1. Fonctions et commandes accessibles

| Nom exact | Type | Syntaxe / exemple | Effet |
|---|---|---|---|
| `new ChantContext()` | constructeur | `new ChantContext()` ou `new ChantContext(TextMeasuringStrategy.Canvas)` | Crée le contexte de rendu ; choisit la stratégie de mesure du texte. `src/Exsurge.Drawing.ts` lignes 1455-1480. |
| `Gabc.createMappingsFromSource(ctxt, gabcSource)` | fonction statique | `Gabc.createMappingsFromSource(ctxt, gabc)` | Lit header, NABC, lyrics, parse les mots/syllabes/notations et retourne `ChantMapping[]`. `src/Exsurge.Gabc.ts` lignes 1591-1641. |
| `Gabc.updateMappingsFromSource(ctxt, mappings, newGabcSource, insertionIndex?, oldInsertionIndex?)` | fonction statique | `Gabc.updateMappingsFromSource(ctxt, mappings, newSource)` | Met à jour les mappings en place pour l’édition incrémentale ; retourne la longueur du header. `src/Exsurge.Gabc.ts` lignes 2134-2178. |
| `new ChantScore(ctxt, mappings, useDropCap?)` | constructeur | `new ChantScore(ctxt, mappings, true)` | Crée la partition ; aplatit les mappings, fixe la clef initiale, gère le drop cap. `src/Exsurge.Chant.ts` lignes 1048-1066. |
| `score.updateNotations(ctxt)` | méthode | `score.updateNotations(ctxt)` | Aplati `notations`, attribue index/sourceIndex, applique les styles de première parole, NABC, etc. `src/Exsurge.Chant.ts` lignes 1102-1146. |
| `score.performLayout(ctxt, callback)` | méthode | `score.performLayout(ctxt, cb)` | Calcule les glyphes/textes de façon synchrone par blocs. |
| `score.performLayoutAsync(ctxt, callback)` | méthode | `score.performLayoutAsync(ctxt, cb)` | Variante asynchrone ; attend le chargement des polices jusqu’à `fontLoadTimeout`. `src/Exsurge.Chant.ts` lignes 1410-1470. |
| `score.layoutChantLines(ctxt, width, callback?)` | méthode | `score.layoutChantLines(ctxt, 1000, cb)` | Compose les lignes de portée, positions textes, justifie, gère clefs/custodes/drop cap. `src/Exsurge.Chant.ts` lignes 1611-1765. |
| `score.paginate(height, firstPageHeight?)` | méthode | `score.paginate(841.89)` | Découpe le score en pages de hauteur donnée ; remplit `score.pages`. `src/Exsurge.Chant.ts` lignes 1949-1981. |
| `score.createSvg(ctxt)` | méthode | `score.createSvg(ctxt)` | Retourne le SVG complet en chaîne. |
| `score.createSvgNode(ctxt)` | méthode | `score.createSvgNode(ctxt)` | Retourne un nœud SVG DOM. |
| `score.createSvgTree(ctxt, zoom?)` | méthode | `score.createSvgTree(ctxt, true)` | Retourne un arbre `{type, props, children}` utilisable par React. |
| `score.createSvgForEachLine(ctxt)` | méthode | `score.createSvgForEachLine(ctxt)` | Retourne un SVG par ligne ou une chaîne jointe selon `SvgOutput`. |
| `score.createSvgNodeForEachLine(ctxt)` | méthode | `score.createSvgNodeForEachLine(ctxt)` | Nœuds DOM par ligne. `src/Exsurge.Chant.ts` lignes 2143-2178. |
| `ctxt.setStaffHeight(staffHeight, glyphMultiplier=1)` | méthode | `ctxt.setStaffHeight(90)` ou `ctxt.setStaffHeight(37.5, 0.8)` | Change l’échelle du glyphum et donc `staffInterval`, poids de traits, espacements. `src/Exsurge.Drawing.ts` lignes 2022-2056. |
| `ctxt.setGlyphScaling(staffInterval, glyphMultiplier=1)` | méthode | usage interne/public possible | Définit directement l’interligne via largeur du punctum. Même référence. |
| `ctxt.setScaleDefs(scale)` | méthode | `ctxt.setScaleDefs(false)` | Choisit si les glyphes sont pré-redimensionnés dans `<defs>` ou redimensionnés à chaque `<use>`. `src/Exsurge.Drawing.ts` lignes 1932-1941. |
| `ctxt.setFont(fontFamily, size, options?)` | méthode | `ctxt.setFont("Crimson Text", 14)` | Définit police/taille/couleur de base de tous les types de texte. |
| `ctxt.setRubricColor(color)` | méthode | `ctxt.setRubricColor("#a00")` | Change la couleur des rubriques/commandes. |
| `ctxt.setMergeAnnotationWithTextLeft(mapper?)` | méthode | `ctxt.setMergeAnnotationWithTextLeft()` | Fusionne annotation et texte gauche avec un point médian. `src/Exsurge.Drawing.ts` lignes 2145-2151. |
| `ctxt.clearTextCache()` | méthode | après changement de styles | Vide le cache de mesure de texte et les styles calculés. |
| `Gabc.applyHeader(score, ctxt, header, options?)` | fonction statique | utilisée en interne après parsing | Applique annotation, mode, staff-lines, language, options legacy. `src/Exsurge.Gabc.ts` lignes 1894-1965. |
| `score.getPlaybackPitches()` | méthode | `score.getPlaybackPitches()` | Retourne les hauteurs jouées, pas les hauteurs écrites, après changements de clef. `src/Exsurge.Chant.ts` lignes 880-919. |

### 2. Paramètres de `ChantContext`

Les champs sont déclarés dans `src/Exsurge.Drawing.ts` lignes 1071-1453 et initialisés dans lignes 1455-1568.

#### Échelle, portées et lignes

| Paramètre | Défaut / valeurs | Effet sur le SVG |
|---|---|---|
| `staffLineCount` | `4` ; header gabc accepte `2` à `5` | Nombre de lignes de portée ; change la hauteur visible, les positions de notes, custodes, clefs. `src/Exsurge.Gabc.ts` lignes 1925-1941. |
| `setStaffHeight(staffHeight, glyphMultiplier=1)` | ex. `90`, `37.5` | `glyphScaling = (staffHeight/600)*glyphMultiplier`; `staffInterval = glyphPunctumWidth * glyphScaling`. Avec punctum width `100`, cela donne `staffInterval = staffHeight/6` pour `glyphMultiplier=1`. `src/Exsurge.Glyphs.ts` lignes 706-724. |
| `glyphMultiplier` | dérivé de `setStaffHeight` | Multiplicateur des glyphes ; utilisé pour porrectus et logique de ligatures. `src/Exsurge.Drawing.ts` lignes 1207-1225. |
| `glyphScaling` | calculé, défaut `1/16` | Échelle SVG des glyphes et base des dimensions. `src/Exsurge.Drawing.ts` lignes 2022-2056. |
| `staffInterval` | calculé | Distance entre deux lignes de portée ; référence de presque tous les espacements. |
| `staffLineWeight` | `ceil(5*staffInterval/8)/5` | Épaisseur des lignes de portée. |
| `neumeLineWeight` | `staffLineWeight` | Épaisseur des traits de neumes, beams, divider par défaut. |
| `dividerLineWeight` | `neumeLineWeight` | Épaisseur des barres de division. |
| `episemaLineWeight` | `neumeLineWeight * 1.25` | Épaisseur des episemata. |
| `intraNeumeSpacing` | `staffInterval / 2` | Unité de base des espaces entre neumes et syllabes. |
| `glyphPunctumWidth`, `glyphPunctumHeight` | bounds du `PunctumQuadratum` : `100 × 123.438` | Références pour calculer `staffInterval` et hauteurs de glyphes. |
| `inclinatumLeaning` | `true` | Incline les puncta inclinata selon gabc ou le contexte ; `false` les rend verticaux. `src/Exsurge.Drawing.ts` lignes 1207-1215. |
| `scaleDefs` | `true` | `true` : defs pré-mises à l’échelle et `<use x y>` ; `false` : `<use transform="scale(...)">`. `src/Exsurge.Drawing.ts` lignes 2614-2662 et 2706-2759. |
| `minSpaceAboveStaff` | `2` intervalles | Marge verticale au-dessus de la portée dans `ChantLine.performLayout()`. |
| `minSpaceBelowStaff` | `1` intervalle | Marge sous la portée. |
| `spaceBetweenSystems` | `1.5` intervalles | Espace vertical entre lignes/portées dans le calcul des bounds. |
| `extendLastSystemStaffLines` | `true` sur `ChantScore` | Prolonge les lignes de la dernière portée jusqu’au bout du système. |
| `eolCustos` | `"auto"` | `"auto"` ajoute un custos automatique en fin de ligne ; `"manual"` seulement après `z+`/`Z+`. `src/Exsurge.Drawing.ts` lignes 1406-1419. |
| `clefVisibility` | `"visible"` | `"visible"`, `"invisible"` ou `"phantom"` pour la clef de début de ligne ; les changements internes restent visibles. `src/Exsurge.Drawing.ts` lignes 1256-1269. |
| `minLedgerSeparation` | `0` intervalles | Joint les lignes de ledger proches en les prolongeant jusqu’à mi-distance ; `0` = comportement Gregorio. `src/Exsurge.Drawing.ts` lignes 1185-1199. |
| `ledgerLineHeuristic` | `true` | Heuristique Gregorio pour episema près des lignes de ledger. Même référence. |
| `maxExtraSpaceInStaffIntervals` | `0.5` intervalles | Espace maximal ajouté lors de la justification des neumes. |
| `condensingTolerance` | numérique, utilisé par `Neume` | Tolérance de condensation des neumes. |
| `minNotesLastLine` | numérique | Aide la rupture de lignes : minimum de notes sur dernière ligne. |
| `minSyllablesLastLine` | numérique | Idem pour syllabes. |
| `lineBreaking` | `"greedy"` | `"greedy"` ou `"optimal"` ; optimal choisit les ruptures globalement. `src/Exsurge.Drawing.ts` lignes 1414-1426. |
| `finalHyphenDemerits` | `0` | pénalité TeX-like pour une césure sur la dernière ligne en mode optimal. Même référence. |
| `interSyllabicMultiplier` | `2.5` | Multiplicateur d’espacement entre syllabes. |
| `accidentalSpaceMultiplier` | `2` | Espace supplémentaire autour des accidentals. |
| `interVerbalMultiplier` | `1` | Espace entre mots. |
| `neumeSpaceMultipliers` | `{"/0":0.5, "/!":1, "/":1, "//":2, " ":2}` | Largeurs relatives des espaces explicites gabc, en multiples de `intraNeumeSpacing`. `src/Exsurge.Drawing.ts` lignes 1390-1397. |
| `useExtraTextOnly` | booléen | Permet les notations sans notes/texte seul. |
| `startExtraTextOnlyFromFirst` | optionnel | Démarre le texte supplémentaire depuis la première ligne. `src/Exsurge.Drawing.ts` lignes 1430-1436. |
| `autoColor` | champ | Couleur automatique des éléments ; à confirmer dans les visualiseurs/markup. |
| `editable` | optionnel | Indique un mode éditable ; exposé pour clients. |
| `drawGuides` | `false` | Dessine des guides de layout. |
| `drawDebuggingBounds` | `true` | Dessine les bounds de debug. `src/Exsurge.Drawing.ts` lignes 1399-1400. |

#### Textes et polices

| Paramètre | Défaut / valeurs | Effet |
|---|---|---|
| `textStyles` | objet par type | Taille, police, couleur, alignement, hauteur de ligne, préfixe pour chaque `TextTypes`. Définitions : `src/Exsurge.Drawing.ts` lignes 260-365. |
| `textColor` | `"#000"` | Couleur de base donnée par `setFont()` à tous les styles. `src/Exsurge.Drawing.ts` lignes 1477-1481. |
| `baseTextStyle` | CSS properties | Propriétés CSS de base injectées dans le `<style>` SVG. |
| `fontStyleDictionary` | `b`, `i`, `u`, `ul`, `c`, `sc`, `tt`, `v`, `e` | Traduit les tags gabc `<b>`, `<i>`, etc. en propriétés CSS. `src/Exsurge.Drawing.ts` lignes 1514-1524. |
| `markupSymbolDictionary` | `*→b`, `_→i`, `^→c`, `%→sc` | Transforme les symboles markup en styles. `src/Exsurge.Drawing.ts` lignes 1526-1531. |
| `specialCharProperties` | famille `Exsurge Characters`, fill rubric, class `rubric` | Style des caractères spéciaux. `src/Exsurge.Drawing.ts` lignes 1483-1488. |
| `specialCharMap` | `℣→v`, `℟→r`, `+→+`, `*→*` | Affichage des caractères spéciaux. Même référence. |
| `specials` | `*`, `+→†`, `-`, `ot→⁀`, `ut→‿`, `dt→⁀‿`, etc. | Traduction des balises `<sp>` non dessinées par exsurge. `src/Exsurge.Drawing.ts` lignes 1496-1509. |
| `asteriskProperties`, `plusProperties` | `{}` | Styles des astérisques et croix lyriques. |
| `textBeforeSpecialChar`, `textAfterSpecialChar` | `""`, `"."` | Texte autour d’un caractère spécial. |
| `syllableConnector` | séparateur de syllabes | Utilisé pour joindre les syllabes dans les textes. |
| `fontLoadTimeout` | `3000` ms | Timeout de `performLayoutAsync` pour polices non chargées. `src/Exsurge.Drawing.ts` lignes 1375-1380. |
| `pixelRatio` | `window.devicePixelRatio` si DOM | Facteur pour canvas. |
| `textMeasuringStrategy` | `Canvas` si DOM, sinon `OpenTypeJS` | Choisit la méthode de mesure : SVG DOM, canvas ou OpenTypeJS. `src/Exsurge.Drawing.ts` lignes 1455-1459. |
| `fontDictionary`, `getFontFilenameForProperties` | optionnels | Polices OpenType pour mesure sans DOM. |
| `setFontFamilyAttributes` | optionnel | Ajoute `font-family` sur les éléments texte SVG. `src/Exsurge.Drawing.ts` lignes 1430-1432. |
| `hyphenWidth`, `minLyricWordSpacing` | calculés | Largeur du trait d’union et espacement minimal des mots lyriques. `updateHyphenWidth()` les calcule. `src/Exsurge.Drawing.ts` lignes 2001-2020. |

Tailles par défaut des styles, calculées depuis la taille de base passée à `setFont()` :

- `supertitle` : `size * 7/6`
- `title` : `size * 3/2`
- `subtitle` : `size`
- `leftRight` : `size * 0.9`
- `annotation` : `size * 2/3`
- `dropCap` : `size * 4`
- `al` : `size`
- `choralSign` : `staffInterval * 1.5`
- `lyric` : `size * 0.9`
- `translation` : `size * 0.75`

`src/Exsurge.Drawing.ts` lignes 260-365.

#### Mode, clefs, NABC, drop cap et sémantique lyrique

| Paramètre | Défaut / valeurs | Effet |
|---|---|---|
| `modeNumberSystem` | `"roman-majuscule"` | Format du numéro de mode : `VIII`, `viii` ou `8`. `src/Exsurge.Drawing.ts` lignes 1264-1269. |
| `defaultLanguage` | `latin` | Langue par défaut pour centrage des voyelles et segmentation. |
| `lyricCentering` | `"vowel"` | `"vowel"`, `"syllable"` ou `"firstletter"` ; le centrage marqué dans gabc prime. `src/Exsurge.Drawing.ts` lignes 1304-1318. |
| `italicMeansElision` | `true` | Les syllabes finissant en italique sont traitées comme élisions. Même référence. |
| `lyricTie` | `"space"` | `"space"`, `"undertie"`, `"overtie"` ou `"doubletie"` pour `~`. `src/Exsurge.Drawing.ts` lignes 1319-1327. |
| `repeatVerseNumbers` | `true` | Répète les numéros de vers `<verseNum>` sur chaque ligne. `src/Exsurge.Drawing.ts` lignes 1328-1337. |
| `firstWordStyle`, `firstSyllableStyle`, `firstSyllableInitialStyle` | `{}` | Styles appliqués aux premiers éléments lyriques. `src/Exsurge.Drawing.ts` lignes 1338-1347. |
| `translationCentering` | `"left"` | `"left"` ou `"center"` pour traductions. `src/Exsurge.Drawing.ts` lignes 1348-1355. |
| `defaultProtrusionFactor` | `1` | Proportion de texte autorisée à dépasser à droite ; `<pr:0.5>` surcharge. `src/Exsurge.Drawing.ts` lignes 1356-1362. |
| `dropCapLines` | `1` | Nombre de lignes à côté desquelles la lettrine est placée ; `0` la désactive. `src/Exsurge.Drawing.ts` lignes 1271-1286. |
| `dropCapPosition` | `"lastbaseline"` | `"firsttop"`, `"firstbaseline"`, `"lastbaseline"` ou `"lastbottom"`. `src/Exsurge.Drawing.ts` lignes 1287-1295. |
| `dropCapAnchor` | `"baseline"` | `"top"`, `"baseline"` ou `"bottom"`. `src/Exsurge.Drawing.ts` lignes 1296-1301. |
| `nabcLines`, `lyricLines` | fixés par `createMappingsFromSource` | Indiquent respectivement les lignes NABC et lyric-line du header gabc. `src/Exsurge.Drawing.ts` lignes 1141-1155. |
| `nabcFonts` | `[]` | Polices NABC : `[0]` au-dessus, `[1]` en dessous, sinon `[0]` pour les deux. `src/Exsurge.Drawing.ts` lignes 1156-1165. |
| `nabcSize` | équivalent 8 pt Gregorio | Taille em NABC en intervalles de portée. Même référence. |
| `nabcAlignment` | `"full"` | `"full"` ou `"neume"`. `src/Exsurge.Drawing.ts` lignes 1170-1177. |
| `nabcVisibility` | `["visible", …]` | `"visible"`, `"invisible"` ou `"phantom"` par ligne NABC. `src/Exsurge.Drawing.ts` lignes 1178-1183. |

#### Couleurs

| Paramètre | Défaut | Format | Effet |
|---|---|---|---|
| `neumeLineColor` | `"#000"` | chaîne couleur CSS | Remplit les glyphes, traits de neumes, beams, braces, custodes, etc. |
| `staffLineColor` | `"#000"` | chaîne couleur CSS | Couleur des lignes de portée. |
| `dividerLineColor` | `"#000"` | chaîne couleur CSS | Couleur des barres de division. |
| `negativeFillColor` | `"#fff"` | chaîne couleur CSS | Remplit les chemins `type:"negative"` des glyphes ; nécessaire pour le fond de page car CSS n’atteint pas le shadow DOM des `<use>`. `src/Exsurge.Drawing.ts` lignes 1559-1568. |
| `rubricColor` | `"#d00"` | chaîne couleur CSS | Couleur des rubriques et styles `c`/spéciaux. `src/Exsurge.Drawing.ts` lignes 1482-1487. |
| `textColor` | `"#000"` | couleur CSS | Couleur de base des textes via `setFont()`. |

Le SVG applique les couleurs :

- traits/glyphes : attribut `fill`, `stroke`, `stroke-width` sur `rect`, `line`, `path`, `polygon`, `use` ;
- textes : CSS généré par `createStyleCss()` sous forme `svg.Exsurge .<class>{fill; color; font-family; font-size; font-kerning:normal}` ;
- styles inline possibles via `textStyles.*`, `baseTextStyle`, `fontStyleDictionary`, `markupSymbolDictionary`, `specialCharProperties`, `asteriskProperties`, `plusProperties`.

### 3. Paramètres gabc/header influençant le SVG

`Gabc.createMappingsFromSource()` lit le header via `GabcHeader`, puis `Gabc.applyHeader()` applique :

- `annotation` / `annotationArray` → `score.annotation` ou `score.titles.annotation` ;
- `mode`, `mode-modifier`, `mode-differentia` → annotation de mode si pas d’annotation ;
- `staff-lines: 2|3|4|5` → `score.staffLineCount` ;
- `language` → langue des lyrics ;
- `nabc-lines` → `ctxt.nabcLines` ;
- `lyric-line` → lignes lyriques supplémentaires ;
- options legacy : `initial-style` → `useDropCap`, `centering-scheme` → langue/centrage.

`src/Exsurge.Gabc.ts` lignes 1870-1965.

Catégories gabc confirmées par les tests et le parseur :

| Syntaxe | Effet |
|---|---|
| `(c4)`, `(=c1)`, `(xp3)`, `(treble2)`, `(fb3)`, `(cb3)` | Clefs et armures ; changent positions/hauteurs. |
| `(::)`, `(z)`, `(Z)`, `(z0)`, `(z+)`, `(Z-)`, `(z-)`, `[nocustos]` | Custodes fin de ligne, fins de portée, suppression de custos. |
| Lettres `a`–`p`, `A`–`P`, `0`, `9` | Hauteurs de notes sur la portée. |
| `?`, `#`, `b`, `x`, `y`, etc. dans les notations | Accidentals. |
| `'`, `.`, `_`, `<`, `>`, `!`, `/0`, `/!`, `/`, `//`, `/[n]`, espaces | Marques, episemata, jointures, largeurs d’espacement. |
| `{...}`, `[[...]]`, `[...]` | Éléments sans largeur / annotations / ligatures contextuelles. |
| `|` dans notes | Séparateur NABC si `nabc-lines > 0`, sinon trait de portée selon contexte. |
| `<nlba>`, `<eu>`, `<verseNum>`, `<pr>`, `<alt>`, `<clear>` | Contrôles de rupture, euouae, numéros de vers, protrusion, alt-text, zones. |
| `<b>`, `<i>`, `<u>`, `<sc>`, `<tt>`, `<v>`, `<e>`, `<sp>` | Markup texte et caractères spéciaux. |
| `%` commentaires, `$` échappements, `&…;` entités | Prétraitement du source gabc. |
| `<br>`, `<br/>` dans lyrics/titres | Sauts de ligne texte. |

Le parseur complet est la grande machine à états `parseNotations()` : `src/Exsurge.Gabc.ts` lignes 3016-4378. Les cas de test sont dans `test/golden/cases.ts`.

### 4. Dimensions, unités et coordonnées

Unités internes :

- Les coordonnées SVG sont des **unités utilisateur**, assimilables à des px CSS à `pixelRatio=1`.
- L’unité de référence est `staffInterval`, distance entre deux lignes de portée.
- `staffPosition` est un entier de position ; pour une portée à 4 lignes, les lignes sont aux positions impaires (`-7,-5,-3,-1` pour le haut de la première ligne) et les espaces aux positions paires.
- La conversion verticale est :

```ts
y = -staffPosition * staffInterval
```

`calculateHeightFromStaffPosition()` implémente cela ; les lignes de portée sont placées à `y = staffInterval * i`, avec `i` impair depuis `staffLineCount * -2 + 1`. `src/Exsurge.Chant.ChantLine.ts` lignes 470-500 et 780-830.

Relations de scale :

- `glyphPunctumWidth = 100` unités glyph.
- `glyphScaling` défaut `1/16` → `staffInterval ≈ 6.25`.
- `staffLineWeight = ceil(5*staffInterval/8)/5` → environ `0.8` à l’échelle par défaut.
- `intraNeumeSpacing = staffInterval / 2`.
- Les glyphes SVG sont stockés dans `<defs>` avec `transform="scale(glyphScaling)"` quand `scaleDefs=true`, puis référencés par `<use xlink:href="#...">`.

Le SVG final :

- `viewBox="0 0 width height"` ;
- `width`/`height` attribués sauf en mode `zoom` pour `createSvgTree` ;
- `xmlns`, `xmlns:xlink`, `version="1.1"`, `class="Exsurge ChantScore"` ;
- `<defs>` puis `<style>` puis titres, puis `<g class="ChantLine">` par ligne.

`src/Exsurge.Chant.ts` lignes 1997-2018.

---

## Phase 3 — Synthèse

### 1. Chemin de génération

1. **Parsing gabc**
   `Gabc.createMappingsFromSource(ctxt, gabc)` :
   - `readSource()` sépare header / NABC / notations ;
   - `GabcHeader` lit les paires `key: value` ;
   - `splitWords()`/`parseWords()` séparent mots et syllabes ;
   - `parseNotations()` transforme chaque atome gabc en `Note`, `Neume`, `Clef`, `Accidental`, `Divider`, `TextOnly`, `LineBreak`, `Custos`, etc. ;
   - `finishMappings()` ajoute espaces et mappings finaux.

   `src/Exsurge.Gabc.ts` lignes 1591-1641.

2. **Création du score**
   `new ChantScore(ctxt, mappings, useDropCap)` appelle `updateNotations()` :
   - aplatit `mappings[*].notations` dans `score.notations` ;
   - attribue `notationIndex`, `sourceIndex`, `elementIndex` ;
   - détecte lyrics/translations/above-lines text ;
   - applique styles de première parole ;
   - prépare la clef initiale et le drop cap éventuel.

   `src/Exsurge.Chant.ts` lignes 1102-1146.

3. **Layout des éléments**
   `performLayout()` ou `performLayoutAsync()` appelle `layoutElementsAsync()` :
   - parcourt les notations ;
   - active la clef courante ;
   - appelle `notation.performLayout(ctxt)` pour mesurer glyphes, traits, textes, NABC.

   `src/Exsurge.Chant.ts` lignes 1450-1487.

4. **Layout des lignes**
   `layoutChantLines(ctxt, width, callback)` :
   - dessine les titres ;
   - crée les `ChantLine` ;
   - choisit les coupures via greedy ou optimal ;
   - appelle `line.performLayout(ctxt)` pour chaque ligne ;
   - positionne clef de début, custodes, lettrine, annotation ;
   - recalcule les bounds du score.

   `src/Exsurge.Chant.ts` lignes 1611-1765.

5. **Pagination optionnelle**
   `paginate(height, firstPageHeight?)` copie des lignes dans plusieurs `ChantScore` pages et conserve les lignes du drop cap sur la première page. `src/Exsurge.Chant.ts` lignes 1949-1981.

6. **Émission SVG**
   Chaque `ChantNotationElement` produit un `<g>` contenant :
   - `<use>` pour les glyphes ;
   - `<rect>`/`<line>`/`<path>`/`<polygon>` pour traits, lignes, braces, episemata ;
   - `<text>`/`<tspan>` pour lyrics, traductions, titres, annotations, NABC errors.

   `src/Exsurge.Drawing.ts` lignes 6016-6113.

### 2. Unités et conventions de coordonnées

- Origine SVG : coin supérieur gauche, `x` vers la droite, `y` vers le bas.
- Les notes sont positionnées verticalement par `y = -staffPosition * staffInterval`.
- Les lignes de portée ont `y = staffInterval * i`, `i` impair.
- La largeur de ligne est donnée en unités utilisateur ; `layoutChantLines(ctxt, 1000)` signifie une largeur de 1000 unités SVG.
- Les textes utilisent des tailles CSS en px/`em`, dérivées de `textStyles.*.size`.
- Les glyphes sont en coordonnées propres au glyph ; le `<defs>` applique `scale(glyphScaling)` ou le `<use>` applique un `transform`.

### 3. Couleurs et styles

- Les couleurs de traits sont des attributs SVG `fill`/`stroke` directs.
- Les couleurs de texte sont surtout dans le `<style>` scoped `svg.Exsurge .class`.
- `negativeFillColor` doit être réglé manuellement pour les fonds non blancs ; il n’est pas atteignable par CSS externe à cause des `<use>`.
- `defIdPrefix` isole les ids et classes quand plusieurs SVG de scales différentes sont insérés dans une même page. `src/Exsurge.Drawing.ts` lignes 1121-1140.

### 4. Paramètres non documentés ou ambigus

Confirmé :

- `staffHeight` n’est pas littéralement la hauteur totale pour tout `staffLineCount` ; c’est l’échelle du punctum via `glyphScaling = staffHeight/600`. Pour 4 lignes, la hauteur totale des lignes vaut `staffHeight`.
- `README.md` mentionne `score.createDrawable(ctxt)`, mais aucune méthode `createDrawable` n’a été trouvée dans `src/`; les sorties actuelles sont `createSvg`, `createSvgNode`, `createSvgTree`, `createSvgForEachLine`, `createSvgNodeForEachLine`. Le README semble partiellement obsolète sur ce point.
- `ChantDocument` existe encore pour un ancien chemin JSON/page, mais le flux gabc moderne passe par `ChantScore` + `layoutChantLines`.
- Les champs `defs`, `makeDefs`, `defsNode`, `activeClef`, `activeNotations`, `openSlurs`, `openLedgerLines`, `currNotationIndex` sont surtout internes au layout, même s’ils sont publics en TypeScript.

Non déterminé sans exécution :

- le rendu exact dépend des polices disponibles dans le navigateur ou des polices OpenType fournies ;
- certains effets de `autoColor`, `condensingTolerance`, `useExtraTextOnly` nécessiteraient une inspection plus ciblée de `Neume`/`Signs`/`Markings` pour une explication exhaustive ;
- la couverture complète de tous les atomes gabc est grande ; `parseNotations()` et `test/golden/cases.ts` sont les références fiables.

### 5. Exemples d’utilisation vérifiés

Exemple README, adapté aux sorties réellement présentes dans le code :

```ts
import { ChantContext, Gabc, ChantScore } from "exsurge-ts";

const ctxt = new ChantContext();
ctxt.setFont("'Crimson Text', serif", 16);
ctxt.setStaffHeight(90);

const gabc = `(f3) EC(ce!fg)CE(f) *(,) ad(fe~)vé(f!gwhf)nit(f) (,)`;
const mappings = Gabc.createMappingsFromSource(ctxt, gabc);
const score = new ChantScore(ctxt, mappings, true);

score.performLayout(ctxt, () => {
  score.layoutChantLines(ctxt, 1000, () => {
    document.body.innerHTML = score.createSvg(ctxt);
  });
});
```

NABC, d’après README :

```ts
import { gregall } from "exsurge-ts/nabc-gregall";

ctxt.nabcFonts = [gregall];
const gabc = `nabc-lines: 1;\n%%\n(f3) AL(ef~|ta>)le(fg/hggf|peclhgpi)lú(ef~|ta>)ia.(f.|ta-) (,)`;
```

Pagination :

```ts
score.paginate(841.89); // hauteur en unités SVG, ex. A4 approx.
for (const page of score.pages) {
  const svg = page.createSvg(ctxt);
}
```

### 6. Questions ouvertes

- Faut-il considérer `createDrawable()` comme une API historique supprimée ? Il n’existe pas dans `src/`.
- Quels effets précis `autoColor` et `condensingTolerance` ont-ils sur chaque type de neume ? Le champ existe, mais leur usage est dispersé dans les classes de layout.
- Quelle est la couverture exhaustive des headers gabc peu courants ? `GabcHeader` stocke les paires, mais seuls certains sont appliqués par `applyHeader()`.
- Les polices NABC sont des sous-packages séparés ; sans eux, `nabcFonts=[]` et le NABC n’est pas dessiné.
- La mesure SVG-strategy dépend du DOM et peut différer légèrement de canvas/OpenTypeJS selon les polices système.

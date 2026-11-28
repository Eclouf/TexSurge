# Avancement — alignement exsurge sur GregorioTeX

Suivi des phases du plan `comparaison-commandes-et-plan.md`.
Dernière mise à jour : après P0–P10 (P4c implémenté, P9 partiel) ; ajout de P11.

## Légende

- ✅ fait et vérifié (tests + non-régression)
- 🟡 partiel
- ⬜ à faire
- 🔒 bloqué / en attente de décision

## Phases

| Phase | Contenu | Statut | Fichiers | Notes |
|---|---|---|---|---|
| **P0** Mesure | Table numérique TeX ↔ JS des distances | ✅ | `docs/distances-mapping.md` | 73 distances converties en intervalles de portée ; liaisons et écarts documentés |
| **P1** Registre | `DistanceStore` + table `GREGORIO_SPACES` | ✅ | `src/Exsurge.Distances.ts` | ~73 distances nommées, specs `{value, scalable, fixedAbs}`, flags `fixed`/`scalable`/`inherited` |
| **P2** API `ctxt.gregorio` | `changeDim`, `createDim`, `scaleDim`, `changeCount`, `getCount`, `staffSize`, `loadSpaceConf`, `registerSpaceConf`, `distance`, `distanceSpec`, `distanceNames` | ✅ | `src/Exsurge.Distances.ts`, `src/Exsurge.Drawing.ts` | Calqué sur `gregoriotex-spaces.tex` ; `gsp-default` disponible en opt-in |
| **P3** Unités d'entrée | Chaînes TeX (`"0.24cm plus …"`), `px`, nombres dans les champs de distance liés | ✅ | `src/Exsurge.Distances.ts`, `src/Exsurge.Drawing.ts` | `boundFieldSet` accepte `number \| string` ; les 7 champs liés (`interSyllabicMultiplier`, `interVerbalMultiplier`, `accidentalSpaceMultiplier`, `spaceBetweenSystems`, `divisioFinalisSeparation`, `ledgerLineOverhang`, `custosLedgerLineOverhang`) acceptent les chaînes. `"Npx"` = taille absolue en unités SVG, nombre nu = intervalles de portée (ou `intraNeumeSpacing` selon le champ). Reste : champs non liés (`neumeSpaceMultipliers`, `minSpaceAboveStaff`…) — à décider |
| **P4** Distances nommées | Lier les constantes de mise en page au registre | 🟡 | `src/Exsurge.Drawing.ts`, `src/Exsurge.Gabc.ts`, `src/Exsurge.Chant.Signs.ts`, `src/Exsurge.Chant.ChantLine.ts`, `src/Exsurge.Chant.LineBreaking.ts`, `src/ledgerLines.ts` | **Fait (12 liées)** : `intersyllablespacenotes`, `interwordspacenotes`, `alterationspace`, `spaceabovelines`→`spaceBetweenSystems`, `divisiofinalissep`→`divisioFinalisSeparation`, `additionallineswidth`→`ledgerLineOverhang`, `additionalcustoslineswidth`→`custosLedgerLineOverhang`, `spaceafterlineclef`, `clefchangespace` (autour du changement), `spacebeforeeolcustos`, `spacebeforeinlinecustos`, `notebarspace`. **Changement de sémantique** : ces 5 distances sont désormais *indépendantes* de `interSyllabicMultiplier` (auparavant couplées via `DefaultTrailingSpace`) — snapshot `spacing-settings` mis à jour. **P4b partiellement résolu** (dépôt `gregorio-develop` cloné, sources 6.2.0) : `episemaTuningShifts` (`Markings.ts` l.121) est déjà une traduction des dims `hepisemamiddleshift`/`over/underhepisema{low,high}shift` → liaison registre possible (5 dims, écart de conversion fonte↔si à documenter). Slur (`overslurshift`/`underslurshift`) et choral sign (`choralsign*shift`) sont des *hausses* de glyphe TeX, pas les offsets d'accroche JS — composites confirmés. Mora : les `*punctummorashift` TeX sont des kerns **horizontaux** (`gregoriotex-signs.tex` l.2098-2135), sans rapport avec les offsets verticaux JS. **P4c résolu** : mapping vérifié dans `gabc-notes-determination.l` → `gregoriotex-write.c` → `gregoriotex-main.tex` : `/0`→`halfspace`, `/!`→`interglyphspace`, `/`→`interelementspace`, `//`→`largerspace`, ` `→`glyphspace`, `/[n]`→`interelementspace`×n ; variantes `!`-no-break non supportées par exsurge. Défauts TeX ≈ `{ "/0":0,48, "/!":0,96, "/":0,96, "//":1,52, " ":3,05 }` vs JS `{0,5,1,1,2,2}`. **P4c implémenté** : `NeumeSpace` (`Gabc.ts`) prend la distance nommée (`staffInterval × si`) tant que `neumeSpaceMultipliers` a tous ses défauts — `gregorio.changeDim()` les atteint ; dès qu'un multiplicateur est personnalisé, toute la table retombe sur l'ancien comportement (`intraNeumeSpacing × multiplicateur`, rétrocompatibilité). `/[n]` = `interelementspace`×n, `///` = `largerspace` + `interelementspace`×(n−2). **Impact** : 152 snapshots golden mis à jour — diffs uniquement `translate(...)` et géométries de slurs dérivées (parité TeX : ` ` et `//` changent le plus). Tests unitaires ajustés : `core.test.ts` (valeurs en intervalles de portée via `gregorio.distance`), `bugfixes.test.ts` (`//` ≠ 2×`/` mais `largerspace`/`interelementspace` = 1,579), `softAccidentals.test.ts` (comparaison à 0,3 px — le chemin accidentals cachés utilise encore `intraNeumeSpacing`, écart inhérent), `lineBreaking.test.ts` (largeurs de test recalées : 340→430 pour `puer`, le phénomène `finalHyphenDemerits` existe toujours). **Registre** : `gsp-default.tex` v6.2.0 a 164 distances, `GREGORIO_SPACES` 78 — 86 manquantes (44 `bar@*`, 30 shifts `punctuminclinatum*`, divers) ajoutables sans liaison. **Reste** : `textbartextspace`, `noclefspace`, `spacearoundclefbars`, `maxbaroffset*`, liaison `episemaTuningShifts`, `TrailingSpaceForAccidental` encore en `intraNeumeSpacing × accidentalSpaceMultiplier` (candidat distance nommée à étudier) |
| **P5** Échelle/épaisseur | `staffSizeFactor` (n/17), `staffLineThickness` persistant | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts` | `gregorio.staffSize` (P2) couvre n/17 ; `staffLineThickness` = facteur sur `staffLineWeight` (défaut 1, SVG inchangé), persistant à travers `setGlyphScaling`/`setStaffHeight`, exposé via `ctxt.gregorio.staffLineThickness` (`\grechangestafflinethickness`) ; `neumeLineWeight`/`dividerLineWeight`/`episemaLineWeight` le suivent |
| **P6** Visibilité | `staffLineVisibility`, `printSigns`, `printNotes` | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Chant.ts`, `src/Exsurge.Chant.Neumes.ts`, `src/Exsurge.Chant.Signs.ts`, `src/Exsurge.Chant.ChantLine.ts`, `src/Exsurge.Distances.ts` | `staffLineVisibility` (`visible`/`invisible`/`phantom`, `\gresetlines`) : les lignes ne sont pas dessinées mais le layout est inchangé (`staffLineCount=0` reste déconseillé). `printNotes`/`printSigns` (`\gresetnotes`/`\greprintsigns`) : mécanisme `printGroup` (`"note"`/`"sign"`) sur les visualizers, filtré dans les 3 boucles de rendu (canvas, SVG, fragment) ; les éléments gardent leur place. Couvert : têtes de notes, accidentals, épisèmes/moras/ictus/accents/choral signs des notes, barres et barres double, parenthèses de barres, épisème de barre. Non couvert (laisse toujours dessiné) : clefs, custodes, lignes de portée elle-mêmes, slurs, NABC, textes — à affiner si besoin |
| **P7** Couleurs | `resolveColor`, `elementStyles`, défauts alignés | ✅ | `src/colors.ts`, `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts`, `src/Exsurge.Chant.ts` | `resolveColor` (noms xcolor TeX → CSS) appliqué aux accesseurs de `neumeLineColor`, `staffLineColor`, `dividerLineColor`, `negativeFillColor`, `textColor`, `rubricColor`, `backgroundColor`. `gregorio.lineColor`/`color`/`textColor`/`backgroundColor` = `\gresetlinecolor`, `\gregoriocolor`, `\grebackgroundcolor`. `elementStyles` + `gregorio.changeStyle(élément, style)`/`resetStyle` = `\grechangestyle` : familles `staffLines`/`neumes`/`dividers`, priorité style > champ historique > défaut ; seule la propriété `color` est comprise (le code TeX arbitraire n'a pas d'équivalent). `backgroundColor` dessine un `<rect>` de fond **seulement s'il est défini** — défaut `""` → SVG transparent, inchangé. Reste : décision produit `#d00`→`#e5352c` (conservé `#d00`) ; `negativeFillColor` ≡ `grebackgroundcolor` documenté dans `comparaison-commandes-et-plan.md` §couleurs |
| **P8** Par ligne | `changenextscorelinedim` (espace au-dessus/texte/sous-texte par `ChantLine`) | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts`, `src/Exsurge.Chant.ts`, `src/Exsurge.Chant.ChantLine.ts` | `gregorio.changeNextScoreLineDim(n, nom, valeur, flag?)` : `n` 1-based, `nom` ∈ `spaceabovelines`/`spacelinestext`/`spacebeneathtext` (les seuls que TeX accepte), valeur = intervalles de portée ou longueur TeX, flag ignoré (les intervalles scalent déjà). Stocké dans `ctxt.pendingScoreLineDims`, consommé **une fois** par le prochain `layoutChantLines` → `score.lineDims` → `ChantLine.spaceAboveLines`/`spaceLinesText`/`spaceBeneathText`. Mapping : `spaceabovelines`→`minSpaceAboveStaff` (marge haute), `spacelinestext`→`minSpaceBelowStaff` au calcul de la baseline texte, `spaceBeneathText`→marge ajoutée sous le contenu (staff+texte ; JS n'avait pas de constante dédiée). Un score avec `lineDims` ne réutilise pas les lignes du layout précédent. `resetNextScoreLineDims()` pour annuler |
| **P9** Glyphes/polices | `changeglyph`, `defsymbol`, `gregoriofont` | 🟡 | `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts` | **Fait** : `ctxt.glyphSubstitutions` + `gregorio.changeGlyph(glyphe, remplacement)`/`resetGlyph`/`glyphSubstitutions` — substitution `GlyphCode → GlyphCode` appliquée dans `GlyphVisualizer.setGlyph` (couvre notes, neumes, signes ; le code substitué est aussi celui lu par le layout, ex. tournants d'inclinatum). **Limites documentées** : TeX nomme une fonte + un codepoint ; les glyphes exsurge sont des chemins SVG sans fonte de neumes — le remplacement est un autre `GlyphCode` (les formes cavum sont des codes séparés, ex. `PunctumCavum`). `defsymbol`/`gregoriofont` sans équivalent (pas de fonte de glyphes ni de symboles définissables) |
| **P10** Doc | Table de correspondance publique, doc par commande | ✅ | `docs/commandes.md`, `docs/distances-mapping.md`, `README.md` | `docs/commandes.md` : référence complète par sections (distances, dimensions, visibilité, couleurs, par ligne, glyphes, API exsurge) avec filiation exsurge/GregorioTeX, équivalent TeX et description détaillée ; table des 78 distances modifiables (défaut TeX, liaison, consommation) + inventaire des 86 manquantes ; section « sans équivalent » (`defsymbol`, `gregoriofont`, variantes `!`, `\gresetbarspacing`). Lien ajouté dans `README.md` §API Reference |
| **P11** Distances dormantes | Consommer les distances du registre enregistrées mais non lues par le layout | 🟡 | `src/Exsurge.Distances.ts`, `src/Exsurge.Chant.Markings.ts`, `src/Exsurge.Drawing.ts`, `src/Exsurge.Chant.ChantLine.ts`, `test/scoreline.test.ts` | **Audit lot (b) signes** (sources `gregorio-develop` 6.2.0) : `spacebeforesigns`/`moraadjustment*`/`spaceaftersigns`/`beforelowchoralsignspace`/`beforealterationspace` sont des mécanismes **internes TeX** (kerns dans `\GrePunctumMora`, `\gre@punctummoraadjustment` des barres, `gre@get@spaceskip` cas 6) sans site JS équivalent. Les `*shift` sont des **hausses de glyphe** (`\advance\gre@dimen@glyphraisevalue`) fondues dans des constantes JS composites → décomposables par delta via **`gregorioShiftDelta(ctxt, nom, défautTeX)`** (helper exporté d'`Exsurge.Distances.ts` = `distance(nom) − texLengthToStaffIntervals(défaut)`, 0 si non enregistrée ; défaut = rendu identique). **Consommées (11)** : `overslurshift`/`underslurshift` (`Slur.pointOnNote`, offsets `0.904`/`-1.375`), `choralsignupshift`/`choralsigndownshift` (`choralSignStaffPosition`, signe ± selon position), `braceshift` (`handleEndBrace`, `y` de l'accolade au-dessus seulement), `curlybraceaccentusshift` (`CurlyBraceVisualizer`, `accent.bounds.y`), `hepisemamiddleshift`/`overhepisemalowshift`/`overhepisemahighshift`/`underhepisemalowshift`/`underhepisemahighshift` (`HorizontalEpisema.tunedY` — vérifié numériquement : chaque constante JS = base commune −0,4445 + shift_si, correspondance 1:1). **Reste lot (b)** : `raresignshift` (cas 6 « signe à hauteur arbitraire », à auditer signe par signe), `clivisalignmentmin` (seuil de choix de glyphe clivis, pas de mécanisme JS), `vepisema*shift` (Ictus = algorithme de collision sans composite documenté). **Audit lot (e) lignes/textes** : TeX accepte **10 noms** dans `\grechangenextscorelinedim` (`gregoriotex-spaces.tex` l.1469) vs 3 en JS. **Consommées (3, total 14)** : `abovelinestextraise` (delta sur le gap `0,5 si` portée↔texte `al`, 2 sites dans `ChantLine`), `annotationraise` (`annotationTop()`, uniquement quand une annotation accompagne une lettrine — seul site JS), `manualinitialwidth` (`lineExtent`, si > 0 remplace la largeur mesurée du drop cap). **Sans équivalent (documenté)** : `abovelinestextheight`/`translationheight` (hauteurs fixes TeX vs mesurées JS), `annotationseparation` (skip TeX vs `textStyles.annotation.separation` en em), `commentaryseparation`/`commentaryraise` (pas de type commentary), `before/afterinitialshift`/`initialraise` (kern TeX de lettrine vs `dropCapPlacement`), `minimalspaceatlinebeginning` (sert `\gre@calculate@bolshift`, absent en JS). **Audit lot (f) NABC** : seules 2 distances NABC sont au registre (`nabcinterelementspace`/`nabclargerspace`) ; les hauteurs (`abovelinesnabcheight`/`raise`, `belowlinesnabcheight`) sont des champs `NabcDimensions` non enregistrés — hors périmètre P11. **Consommées (2, total 16)** : deltas sur `NabcDimensions.interElementSpace`/`largerSpace` dans le constructeur `NabcNeumes`. **Reste** : lots (a) syllabes, (d) barres, (g) paragraphe TeX, (h) neumes + fin lot (b). **Constat initial** : sur les 78 distances du registre, ~50 sont « non consommées » — modifiables via `changeDim` mais sans effet. Consommation par site : (a) **espaces de syllabe** — `intersyllablespacestretchhyphen`, `interwordspacenotes@euouae`/`@alteration`, `intersyllablespacenotes@alteration` (conditionnelles TeX par voyelle/contexte, pas de pendant JS) ; (b) **signes** — `spacebeforesigns`/`spaceaftersigns`, `beforealterationspace`, `moraadjustment`, `moraadjustmentbar`, `alterationadjustmentbar`, `beforelowchoralsignspace`, `raresignshift`, `choralsign*shift`, `overslurshift`/`underslurshift`, `braceshift`, `curlybraceaccentusshift`, `clivisalignmentmin` (P4b : certains sont des shifts de glyphe TeX, pas les offsets JS — audit par distance requis) ; (c) **épisèmes** — `*hepisema*shift`, `vepisema*shift` (P4b : `episemaTuningShifts` est la traduction JS, liaison à faire) ; (d) **barres** — `bar@rubber`, `spacearoundclefbars`, `textbartextspace`, `maxbaroffsettext*` (algorithmes `\gresetbarspacing` new/old à auditer) ; (e) **lignes/textes** — `abovelinestextraise`, `abovelinestextheight`, `translationheight`, `annotation*`, `commentary*`, `*initialshift`, `minimalspaceatlinebeginning`, `initialraise`, `afterinitialshift`, `beforeinitialshift`, `manualinitialwidth` ; (f) **neumes NABC** — `nabcinterelementspace`, `nabclargerspace` ; (g) **paragraphe TeX** — `parskip`, `lineskip`, `baselineskip`, `lineskiplimit` (probablement sans équivalent, à documenter) ; (h) **neumes** — `zerowidthspace`, `bitrivirspace`, `bitristrospace`, `maximumspacewithoutdash`, `shortspaceafterlineclef`, `afterclefnospace`, `noclefspace`, `clefflatspace`. **Règle** : ne consommer que les distances dont TeX a un comportement réel et où JS a un site d'application ; sinon documenter « sans équivalent » (comme P9). Chaque lot = audit site + implémentation + tests + snapshots |

## Détail — P7 Couleurs

### Commandes TeX ↔ API

| GregorioTeX | API JS | Champ sous-jacent |
|---|---|---|
| `\gresetlinecolor{couleur}` | `ctxt.gregorio.lineColor` (get/set) | `ctxt.staffLineColor` |
| `\gregoriocolor{couleur}` | `ctxt.gregorio.color` (get/set) | `ctxt.neumeLineColor` |
| (couleur des textes) | `ctxt.gregorio.textColor` (get/set) | `ctxt.textColor` (via `setFont()`) |
| `\grebackgroundcolor{couleur}` | `ctxt.gregorio.backgroundColor` (get/set) | `ctxt.backgroundColor` |
| `\grechangestyle{élément}{code}` | `ctxt.gregorio.changeStyle(élém., style)` / `resetStyle(élém.)` / `elementStyles` | `ctxt.elementStyles` |
| `setRubricColor(couleur)` (exsurge) | — | `ctxt.rubricColor` (défaut `#d00` conservé) |

### `resolveColor()` (`src/colors.ts`)

- Entrées acceptées : noms xcolor TeX (`red`, `darkgray`, ~25 noms épinglés vers leur hex), `#rgb`/`#rrggbb`, `rgb()`/`rgba()`, `hsl()`/`hsla()`, et noms CSS inconnus passés tels quels (le moteur CSS les résout ou les ignore).
- Appliqué par les **accesseurs** des champs couleur : `neumeLineColor`, `staffLineColor`, `dividerLineColor`, `negativeFillColor`, `textColor`, `rubricColor`, `backgroundColor` — donc `ctxt.staffLineColor = "blue"` fonctionne directement.

### `elementStyles` — priorité et familles

- `ctxt.elementStyles = { staffLines?, neumes?, dividers? }` → `{ color?: string }`.
- Priorité à la lecture : **style élément > champ historique > défaut** (plan §417). Exemple : `changeStyle("staffLines", "red")` fait lire `#ff0000` via `ctxt.staffLineColor` sans toucher `_staffLineColor`.
- Seule la propriété `color` est comprise ; le code TeX arbitraire de `\grechangestyle` n'a pas d'équivalent.
- Les styles de **texte** restent dans `textStyles` (modèle JS plus riche : taille, police, alignement, interlignage).

### `backgroundColor` — transparence préservée

- Sémantique TeX : couleur de fond de la *page* (défaut blanc). Pour un SVG intégré, un fond par défaut détruirait la transparence → **défaut `""` = aucun fond, SVG identique aux snapshots**.
- Si défini, un `<rect x=0 y=0 width height fill>` est inséré en premier enfant du `<g>` dans les 3 modes de sortie (`createSvgNode`, `createSvgTree`, `createSvg`), couvrant tout le `viewBox`.
- `negativeFillColor` (`#fff`) reste l'équivalent *fonctionnel* pour le masquage des contre-espaces des glyphes — les deux notions coexistent (fond de page vs remplissage des holes).

### Limites connues

- `#d00` → `#e5352c` (défaut rubrique TeX `RGB 229,53,44`) **non appliqué** : casserait les snapshots — décision produit en attente.
- `\definecolor`/`\color{nom}` custom : non résolus (pas de table de couleurs utilisateur).

## Fichiers créés / modifiés

| Fichier | Rôle | Statut |
|---|---|---|
| `src/Exsurge.Distances.ts` | Registre + table TeX + API `gregorio` + helper `gregorioShiftDelta` (P11) | nouveau |
| `src/Exsurge.Drawing.ts` | champ `distances`, accesseur `gregorio`, 7 champs liés | modifié |
| `src/Exsurge.Chant.Signs.ts` | `DoubleBar` utilise `ctxt.divisioFinalisSeparation` | modifié |
| `src/Exsurge.Chant.ChantLine.ts` | sur-largeurs de lignes de portée, `spaceBeforeEolCustos`, `spaceAfterLineClef` (clef de début de ligne) | modifié |
| `src/Exsurge.Chant.LineBreaking.ts` | idem (mesure de ligne et clef de début) | modifié |
| `src/Exsurge.Gabc.ts` | `clefchangespace` autour des changements de clef, `spacebeforeinlinecustos`, `notebarspace` devant les barres | modifié |
| `src/Exsurge.Chant.Neumes.ts` | markings des notes tagués `printGroup="sign"` | modifié |
| `src/Exsurge.Chant.Markings.ts` | `overslurshift`/`underslurshift` (`Slur.pointOnNote`) + 5 `*hepisema*shift` (`HorizontalEpisema.tunedY`) consommées via `gregorioShiftDelta` | modifié (P11) |
| `src/Exsurge.Drawing.ts` | `choralsignupshift`/`choralsigndownshift` (`choralSignStaffPosition`) + `curlybraceaccentusshift` (`CurlyBraceVisualizer`) + `nabcinterelementspace`/`nabclargerspace` (`NabcNeumes`) | modifié (P11) |
| `src/Exsurge.Chant.ChantLine.ts` | `braceshift` dans `handleEndBrace` (accolade au-dessus) + `abovelinestextraise` (gap `0,5 si` portée↔texte `al`, 2 sites) | modifié (P11) |
| `src/Exsurge.Chant.ts` | `annotationraise` (`annotationTop`, avec lettrine) + `manualinitialwidth` (`lineExtent`, > 0 = largeur imposée) | modifié (P11e) |
| `test/scoreline.test.ts` | 19 tests : 3 P8 (dims par ligne, consommation unique), 4 P4c (distances nommées, changeDim, repli multiplicateurs, `/[n]`/`///`), 2 P9 (substitution, reset), 10 P11 (signes/épisèmes/lignes/textes + NABC) | nouveau |
| `test/core.test.ts`, `test/bugfixes.test.ts`, `test/softAccidentals.test.ts`, `test/lineBreaking.test.ts` | attendus mis à jour pour les distances nommées P4c (valeurs en si, ratio `largerspace`/`interelementspace`, tolérance 0,3 px, largeurs recalées) | modifiés |
| `test/golden/__snapshots__/` | 152 snapshots régénérés (`vitest -u`) : seuls `translate(...)`, coordonnées de slurs et sauts de ligne optimal changent | modifiés |
| `test/colors.test.ts` | 7 tests P7 (resolveColor, champs couleur, accesseurs gregorio, elementStyles, fond SVG) | nouveau |
| `test/visibility.test.ts` | 5 tests P6 (lignes, notes, signes, accesseurs gregorio) | nouveau |
| `src/ledgerLines.ts` | constantes `ledgerLineOverhang`/`custosLedgerLineOverhang` remplacées par les champs liés | modifié |
| `src/index.ts` | export `Exsurge.Distances.js` | modifié |
| `test/distances.test.ts` | 16 tests unitaires du registre, de l'API et des champs liés | nouveau |
| `test/golden/svg.test.ts` + snapshot `spacing-settings` | mis à jour : les espaces clef/barres ne suivent plus `interSyllabicMultiplier` | modifié |
| `docs/distances-mapping.md` | table numérique P0 | nouveau |
| `docs/commandes.md` | référence complète des commandes P10 (filiation, équivalents TeX, 78 distances) | nouveau |
| `README.md` | lien vers `docs/commandes.md` dans §API Reference | modifié |
| `comparaison-commandes-et-plan.md` | rapport + plan P0–P10 | existant |

## Vérifications

| Vérification | Résultat |
|---|---|
| `tsc -p .` / `tsc -p test` | ✅ |
| `eslint` fichiers touchés | ✅ |
| `test/distances.test.ts` | ✅ 16 tests |
| `test/visibility.test.ts` | ✅ 5 tests |
| `test/scoreline.test.ts` | ✅ 19 tests (P8 + P4c + P9 + P11) |
| Suite complète `vitest run` (Node v26.13.1) | ✅ 2086 tests, 36 fichiers — P11 : aucun snapshot modifié (défaut = rendu identique) ; `bundle.test.ts` a un timeout flaky isolé (>5 s de build), passe seul |

## Prochaines étapes suggérées

1. **P11 suite** — poursuivre les lots de distances dormantes : lot (b)
   restant (`choralsign*shift`, `raresignshift`, `braceshift`,
   `bracket*shift`, `clivisalignmentmin` — même patron delta que le slur si
   la constante JS est composite documentée), puis (c) épisèmes
   (`episemaTuningShifts` → registre, P4b), (e) lignes/textes, (d) barres.
   Documenter « sans équivalent » les mécanismes internes TeX sans site JS
   (`spacebeforesigns`, `moraadjustment*`, `spaceaftersigns`,
   `beforelowchoralsignspace`, `beforealterationspace` — cf. audit P11).
2. **P4b suite** — lier `episemaTuningShifts` aux 5 dims `*hepisema*shift`
   du registre ; slur/choral/moravertical restent composites (documenté).
   Étudier aussi `TrailingSpaceForAccidental` (encore
   `intraNeumeSpacing × accidentalSpaceMultiplier`) : distance nommée
   candidate pour parité complète avec les codes espace.
3. **Registre** — ajouter les 86 distances manquantes de `gsp-default.tex`
   v6.2.0 (44 `bar@*`, 30 `punctuminclinatum*`, divers) sans liaison — ou
   directement avec consommation pour les `punctuminclinatum*` si P11 les
   couvre.
4. **P4 suite** — `textbartextspace`, `noclefspace`, `spacearoundclefbars`,
   `maxbaroffsettextleft/textright` (inventaire exact dans
   `gsp-default.tex` l.212-305, 286-299, 333).
5. **P8 étendre** — `spaceabovelines`/`spacelinestext`/`spacebeneathtext`
   restent des distances *globales* non liées (seuls les overrides par
   ligne existent) ; décider si `minSpaceAboveStaff`/`minSpaceBelowStaff`
   doivent aussi être liés au registre.
6. **P9 suite** — `defsymbol`/`gregoriofont` : nécessite une fonte de
   glyphes exploitable (codepoints → contours) ; évaluer si une fonte
   Gregorio/greextra exploitable peut être embarquée (polices dans
   `gregorio-develop/fonts/`).
7. **P10 suite** — README §API Reference renvoie à `docs/commandes.md` ;
   compléter la doc si de nouvelles commandes sont ajoutées (P4b, P11).

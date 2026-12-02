# Avancement — alignement exsurge sur GregorioTeX

Suivi des phases du plan `comparaison-commandes-et-plan.md`.
Dernière mise à jour : après P13 (audit complet du projet — docs↔API, tests, code mort, build, git, sécurité) ; **P0–P13 complets**.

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
| **P3** Unités d'entrée | Chaînes TeX (`"0.24cm plus …"`), `px`, nombres dans les champs de distance liés | ✅ | `src/Exsurge.Distances.ts`, `src/Exsurge.Drawing.ts` | `boundFieldSet` accepte `number \| string` ; tous les champs liés listés dans `docs/commandes.md` §7 acceptent les chaînes (`spaceBetweenSystems` n'est plus lié depuis P8-étendu ; `minSpaceAboveStaff`/`minSpaceBelowStaff`/`spaceBeneathText` le sont). `"Npx"` = taille absolue en unités SVG, nombre nu = intervalles de portée (ou `intraNeumeSpacing` selon le champ). Reste : champs non liés (`neumeSpaceMultipliers`…) |
| **P4** Distances nommées | Lier les constantes de mise en page au registre | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Gabc.ts`, `src/Exsurge.Chant.Signs.ts`, `src/Exsurge.Chant.ChantLine.ts`, `src/Exsurge.Chant.LineBreaking.ts`, `src/ledgerLines.ts` | **Fait (12 liées)** : `intersyllablespacenotes`, `interwordspacenotes`, `alterationspace`, `spaceabovelines`→`spaceBetweenSystems`, `divisiofinalissep`→`divisioFinalisSeparation`, `additionallineswidth`→`ledgerLineOverhang`, `additionalcustoslineswidth`→`custosLedgerLineOverhang`, `spaceafterlineclef`, `clefchangespace` (autour du changement), `spacebeforeeolcustos`, `spacebeforeinlinecustos`, `notebarspace`. **Changement de sémantique** : ces 5 distances sont désormais *indépendantes* de `interSyllabicMultiplier` (auparavant couplées via `DefaultTrailingSpace`) — snapshot `spacing-settings` mis à jour. **P4b partiellement résolu** (dépôt `gregorio-develop` cloné, sources 6.2.0) : `episemaTuningShifts` (`Markings.ts` l.121) est déjà une traduction des dims `hepisemamiddleshift`/`over/underhepisema{low,high}shift` → liaison registre possible (5 dims, écart de conversion fonte↔si à documenter). Slur (`overslurshift`/`underslurshift`) et choral sign (`choralsign*shift`) sont des *hausses* de glyphe TeX, pas les offsets d'accroche JS — composites confirmés. Mora : les `*punctummorashift` TeX sont des kerns **horizontaux** (`gregoriotex-signs.tex` l.2098-2135), sans rapport avec les offsets verticaux JS. **P4c résolu** : mapping vérifié dans `gabc-notes-determination.l` → `gregoriotex-write.c` → `gregoriotex-main.tex` : `/0`→`halfspace`, `/!`→`interglyphspace`, `/`→`interelementspace`, `//`→`largerspace`, ` `→`glyphspace`, `/[n]`→`interelementspace`×n ; variantes `!`-no-break non supportées par exsurge. Défauts TeX ≈ `{ "/0":0,48, "/!":0,96, "/":0,96, "//":1,52, " ":3,05 }` vs JS `{0,5,1,1,2,2}`. **P4c implémenté** : `NeumeSpace` (`Gabc.ts`) prend la distance nommée (`staffInterval × si`) tant que `neumeSpaceMultipliers` a tous ses défauts — `gregorio.changeDim()` les atteint ; dès qu'un multiplicateur est personnalisé, toute la table retombe sur l'ancien comportement (`intraNeumeSpacing × multiplicateur`, rétrocompatibilité). `/[n]` = `interelementspace`×n, `///` = `largerspace` + `interelementspace`×(n−2). **Impact** : 152 snapshots golden mis à jour — diffs uniquement `translate(...)` et géométries de slurs dérivées (parité TeX : ` ` et `//` changent le plus). Tests unitaires ajustés : `core.test.ts` (valeurs en intervalles de portée via `gregorio.distance`), `bugfixes.test.ts` (`//` ≠ 2×`/` mais `largerspace`/`interelementspace` = 1,579), `softAccidentals.test.ts` (comparaison à 0,3 px — le chemin accidentals cachés utilise encore `intraNeumeSpacing`, écart inhérent), `lineBreaking.test.ts` (largeurs de test recalées : 340→430 pour `puer`, le phénomène `finalHyphenDemerits` existe toujours). **Registre complété** : `GREGORIO_SPACES` connaît désormais les **164/164** distances de `gsp-default.tex` v6.2.0 (les 86 ajoutées : 44 `bar@*`, 30 shifts `punctuminclinatum*`/`inclinatumtonobar*`, métriques NABC, `emergencystretch`, divers — toutes non liées, consommées = voir P11). **Clôture P4** : `episemaTuningShifts` consommé via P11 (deltas `*hepisema*shift`) ; les distances de barres (`textbartextspace`, `noclefspace`, `spacearoundclefbars`, `maxbaroffset*`) sont enregistrées mais **sans équivalent** — l'algorithme `\gresetbarspacing` TeX n'a pas de site JS (audit P11d) ; `TrailingSpaceForAccidental` = `alterationspace` via `accidentalSpaceMultiplier` (déjà lié — les réemplois après barre/custos sont des approximations JS sans distance TeX dédiée). Tout `TrailingSpace*` de `Gabc.ts` passe par un champ lié ou une distance nommée |
| **P5** Échelle/épaisseur | `staffSizeFactor` (n/17), `staffLineThickness` persistant | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts` | `gregorio.staffSize` (P2) couvre n/17 ; `staffLineThickness` = facteur sur `staffLineWeight` (défaut 1, SVG inchangé), persistant à travers `setGlyphScaling`/`setStaffHeight`, exposé via `ctxt.gregorio.staffLineThickness` (`\grechangestafflinethickness`) ; `neumeLineWeight`/`dividerLineWeight`/`episemaLineWeight` le suivent |
| **P6** Visibilité | `staffLineVisibility`, `printSigns`, `printNotes` | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Chant.ts`, `src/Exsurge.Chant.Neumes.ts`, `src/Exsurge.Chant.Signs.ts`, `src/Exsurge.Chant.ChantLine.ts`, `src/Exsurge.Distances.ts` | `staffLineVisibility` (`visible`/`invisible`/`phantom`, `\gresetlines`) : les lignes ne sont pas dessinées mais le layout est inchangé (`staffLineCount=0` reste déconseillé). `printNotes`/`printSigns` (`\gresetnotes`/`\greprintsigns`) : mécanisme `printGroup` (`"note"`/`"sign"`) sur les visualizers, filtré dans les 3 boucles de rendu (canvas, SVG, fragment) ; les éléments gardent leur place. Couvert : têtes de notes, accidentals, épisèmes/moras/ictus/accents/choral signs des notes, barres et barres double, parenthèses de barres, épisème de barre. Non couvert (laisse toujours dessiné) : clefs, custodes, lignes de portée elle-mêmes, slurs, NABC, textes — à affiner si besoin |
| **P7** Couleurs | `resolveColor`, `elementStyles`, défauts alignés | ✅ | `src/colors.ts`, `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts`, `src/Exsurge.Chant.ts` | `resolveColor` (noms xcolor TeX → CSS) appliqué aux accesseurs de `neumeLineColor`, `staffLineColor`, `dividerLineColor`, `negativeFillColor`, `textColor`, `rubricColor`, `backgroundColor`. `gregorio.lineColor`/`color`/`textColor`/`backgroundColor` = `\gresetlinecolor`, `\gregoriocolor`, `\grebackgroundcolor`. `elementStyles` + `gregorio.changeStyle(élément, style)`/`resetStyle` = `\grechangestyle` : familles `staffLines`/`neumes`/`dividers`, priorité style > champ historique > défaut ; seule la propriété `color` est comprise (le code TeX arbitraire n'a pas d'équivalent). `backgroundColor` dessine un `<rect>` de fond **seulement s'il est défini** — défaut `""` → SVG transparent, inchangé. Reste : décision produit `#d00`→`#e5352c` (conservé `#d00`) ; `negativeFillColor` ≡ `grebackgroundcolor` documenté dans `comparaison-commandes-et-plan.md` §couleurs |
| **P8** Par ligne | `changenextscorelinedim` (espace au-dessus/texte/sous-texte par `ChantLine`) | ✅ | `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts`, `src/Exsurge.Chant.ts`, `src/Exsurge.Chant.ChantLine.ts` | `gregorio.changeNextScoreLineDim(n, nom, valeur, flag?)` : `n` 1-based, `nom` ∈ `spaceabovelines`/`spacelinestext`/`spacebeneathtext` (les seuls que TeX accepte), valeur = intervalles de portée ou longueur TeX, flag ignoré (les intervalles scalent déjà). Stocké dans `ctxt.pendingScoreLineDims`, consommé **une fois** par le prochain `layoutChantLines` → `score.lineDims` → `ChantLine.spaceAboveLines`/`spaceLinesText`/`spaceBeneathText`. Mapping : `spaceabovelines`→`minSpaceAboveStaff` (marge haute), `spacelinestext`→`minSpaceBelowStaff` au calcul de la baseline texte, `spaceBeneathText`→marge ajoutée sous le contenu (staff+texte ; JS n'avait pas de constante dédiée). Un score avec `lineDims` ne réutilise pas les lignes du layout précédent. `resetNextScoreLineDims()` pour annuler. **P8 étendu** : les 3 distances sont aussi **liées globalement** — `spaceabovelines`→`minSpaceAboveStaff`, `spacelinestext`→`minSpaceBelowStaff`, `spacebeneathtext`→`spaceBeneathText` (nouveau champ, fallback global du par-ligne) ; `changeDim` les atteint donc pour tous les scores. `spaceBetweenSystems` repassé champ simple (l'inter-systèmes TeX est de la glue de paragraphe, pas une distance — la liaison P4 `spaceabovelines`→`spaceBetweenSystems` était sémantiquement fausse). Défauts JS préservés → aucun snapshot modifié |
| **P9** Glyphes/polices | `changeglyph`, `defsymbol`, `gregoriofont` | 🟡 | `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts`, `src/greextraFont.ts` | **Fait** : `ctxt.glyphSubstitutions` + `gregorio.changeGlyph(glyphe, remplacement)`/`resetGlyph`/`glyphSubstitutions` — substitution `GlyphCode → GlyphCode` appliquée dans `GlyphVisualizer.setGlyph` (couvre notes, neumes, signes ; le code substitué est aussi celui lu par le layout, ex. tournants d'inclinatum). **greextra (P9 suite)** : la fonte `greextra.ttf` de GregorioTeX est embarquée en data URI base64 (`src/greextraFont.ts`, SIL OFL) et chargée via `document.fonts`/`FontFace` dans `insertFontsInDoc` ; les commandes de `gregoriotex-symbols.tex` sont reconnues dans `<v>` (insensibles à la casse) : `\greextra{Nom}`, `\grecross`, `\grealtcross`, `\gredagger`, `\greheightstar`, `\gresixstar`, `\GreStar`, `\gothrbar/vbar`, les 30 `\gre{A,R,V}Bar…`, `\greLineOne…Five`, `\greOrnamentOne/Two`, `\greseparator{n}{taille}`, `\greornamentation{n}{taille}` — le `{taille}` est ignoré. **`gregoriofont` (P9 suite)** : `ctxt.gregorio.gregorioFont = "greciliae"|"gregorio"|"granapadano"["-op"]` (`\gresetgregoriofont[op]{nom}`). Pipeline Python (`tools/gregorio-fonts/`) : `extract_font.py` (TTF→JSON via fontTools), `match_glyphs.py`/`raster.py` (matching de formes JS↔fonte), `build_font_module.py` (glyphes→modules TS, échelle = pas de portée TeX 157,5 upm↔100 unités JS, anisage par IoU, 3 tables par spec comme TeX : `glyphs`/`holeGlyphs` cavum/`hollowGlyphs` liquescent). 6 modules générés dans `src/gregorioFonts/` (~27 glyphes base + 15 hole + 7 hollow par spec) ; résolution dans `GlyphVisualizer.setGlyph` via `gregorioGlyph()` — codes sans équivalent TeX (podatus/pes/torculus/porrectus composites, glyphes JS-spécifiques) et métriques de portée inchangés. **Limites** : `\gredefsymbol` personnalisés et `\gresetglyphstyle` (medicaea/hufnagel/mensural) sans équivalent ; `\ABar`/`\RBar`/`\VBar` composites non couverts |
| **P10** Doc | Table de correspondance publique, doc par commande | ✅ | `docs/commandes.md`, `docs/distances-mapping.md`, `README.md` | `docs/commandes.md` : référence complète par sections (distances, dimensions, visibilité, couleurs, par ligne, glyphes, API exsurge) avec filiation exsurge/GregorioTeX, équivalent TeX et description détaillée ; table des distances modifiables (défaut TeX, liaison, consommation) — registre complet 164/164 ; section « sans équivalent » (`defsymbol`, `gregoriofont`, variantes `!`, `\gresetbarspacing`). Lien ajouté dans `README.md` §API Reference |
| **P11** Distances dormantes | Consommer les distances du registre enregistrées mais non lues par le layout | ✅ | `src/Exsurge.Distances.ts`, `src/Exsurge.Chant.Markings.ts`, `src/Exsurge.Drawing.ts`, `src/Exsurge.Chant.ChantLine.ts`, `test/scoreline.test.ts` | **Audit lot (b) signes** (sources `gregorio-develop` 6.2.0) : `spacebeforesigns`/`moraadjustment*`/`spaceaftersigns`/`beforelowchoralsignspace`/`beforealterationspace` sont des mécanismes **internes TeX** (kerns dans `\GrePunctumMora`, `\gre@punctummoraadjustment` des barres, `gre@get@spaceskip` cas 6) sans site JS équivalent. Les `*shift` sont des **hausses de glyphe** (`\advance\gre@dimen@glyphraisevalue`) fondues dans des constantes JS composites → décomposables par delta via **`gregorioShiftDelta(ctxt, nom, défautTeX)`** (helper exporté d'`Exsurge.Distances.ts` = `distance(nom) − texLengthToStaffIntervals(défaut)`, 0 si non enregistrée ; défaut = rendu identique). **Consommées (11)** : `overslurshift`/`underslurshift` (`Slur.pointOnNote`, offsets `0.904`/`-1.375`), `choralsignupshift`/`choralsigndownshift` (`choralSignStaffPosition`, signe ± selon position), `braceshift` (`handleEndBrace`, `y` de l'accolade au-dessus seulement), `curlybraceaccentusshift` (`CurlyBraceVisualizer`, `accent.bounds.y`), `hepisemamiddleshift`/`overhepisemalowshift`/`overhepisemahighshift`/`underhepisemalowshift`/`underhepisemahighshift` (`HorizontalEpisema.tunedY` — vérifié numériquement : chaque constante JS = base commune −0,4445 + shift_si, correspondance 1:1). **Reste lot (b)** : `raresignshift` (cas 6 « signe à hauteur arbitraire », à auditer signe par signe), `clivisalignmentmin` (seuil de choix de glyphe clivis, pas de mécanisme JS), `vepisema*shift` (Ictus = algorithme de collision sans composite documenté). **Audit lot (e) lignes/textes** : TeX accepte **10 noms** dans `\grechangenextscorelinedim` (`gregoriotex-spaces.tex` l.1469) vs 3 en JS. **Consommées (3, total 14)** : `abovelinestextraise` (delta sur le gap `0,5 si` portée↔texte `al`, 2 sites dans `ChantLine`), `annotationraise` (`annotationTop()`, uniquement quand une annotation accompagne une lettrine — seul site JS), `manualinitialwidth` (`lineExtent`, si > 0 remplace la largeur mesurée du drop cap). **Sans équivalent (documenté)** : `abovelinestextheight`/`translationheight` (hauteurs fixes TeX vs mesurées JS), `annotationseparation` (skip TeX vs `textStyles.annotation.separation` en em), `commentaryseparation`/`commentaryraise` (pas de type commentary), `before/afterinitialshift`/`initialraise` (kern TeX de lettrine vs `dropCapPlacement`), `minimalspaceatlinebeginning` (sert `\gre@calculate@bolshift`, absent en JS). **Audit lot (f) NABC** : seules 2 distances NABC sont au registre (`nabcinterelementspace`/`nabclargerspace`) ; les hauteurs (`abovelinesnabcheight`/`raise`, `belowlinesnabcheight`) sont des champs `NabcDimensions` non enregistrés — hors périmètre P11. **Consommées (2, total 16)** : deltas sur `NabcDimensions.interElementSpace`/`largerSpace` dans le constructeur `NabcNeumes`. **Audit lot (g) paragraphe TeX** : `parskip`/`lineskip`/`baselineskip`/`lineskiplimit` sont des paramètres de paragraphes TeX que GregorioTeX sauvegarde/remplace pendant la gravure (`spaces.tex` l.95-105). JS implémente Knuth-Plass (`LineBreaking.ts`) mais avec ses propres constantes (`pretolerance`, `tolerance`…) ; l'empilement des systèmes est `y += hauteur + spaceBetweenSystems` — aucun site pour ces 4 distances → **toutes « sans équivalent »** (documenté dans `commandes.md`). **Audit lot (h) neumes** : `zerowidthspace`/`bitrivirspace`/`bitristrospace` sont des espaces **automatiques** émis par le writer C (`\GreEndOfGlyph{1/4/5}` pour SP_ZERO_WIDTH, bivina/trivina, bistropha/tristropha) — JS n'insère d'espace que via les codes gabc → sans équivalent. `maximumspacewithoutdash` : TeX ajoute un tiret lyrique si l'écart texte > max (`gregoriotex-syllable.lua`) ; connecteurs JS explicites → sans équivalent. `afterclefnospace`/`shortspaceafterlineclef` : variantes TeX #4=0/2 de `\gre@typeclef` sans contexte JS. `noclefspace` : clef fantôme TeX vs `clefVisibility` JS (invisible=0, phantom=largeur pleine). **Consommée (1, total 17)** : `clefflatspace` — `Clef.finishLayout` utilisait `intraNeumeSpacing` (0,5 si) pour le gap clef→bémol ; remplacé par la distance dédiée (≈0,38 si) = **correction de parité**, 36 snapshots régénérés (seuls `translate` et le `x` du `Flat` bougent). **Audit lot (a) syllabes** : `intersyllablespacestretchhyphen`, `interwordspacenotes@euouae`/`@alteration`, `intersyllablespacenotes@alteration`, `interwordspacetext`(+`@euouae`) alimentent tous `minNotesDistance`/`minTextDistance`/`syllablefinalskip` — la **justification TeX** par glue syllabique (`spaces.tex` l.290-340, `gregoriotex-syllable.lua` l.310-325). JS n'a pas de glue syllabique (espacement = `trailingSpace` fixes par code gabc) ; ses zones `<eu>`/euouae ne servent qu'à interdire les coupures → **toutes « sans équivalent »**. **Audit lot (d) barres** : `spacearoundclefbars`, `bar@rubber`, `textbartextspace`, `maxbaroffsettextleft`/`textright` paramètrent l'algorithme `\gresetbarspacing` TeX (`bar@allocation`/`bar@shift`, `syllable.tex` l.1393/1502, `spaces.tex` l.1077-1089/1432) — JS n'a pas d'algorithme de placement des barres (les `Divider` sont des éléments de flux ordinaires) → **toutes « sans équivalent »**. **Fin lot (b)** : `raresignshift` (cas 6 « hauteur arbitraire » — JS `Accent` place par règle fixe `note.staffPosition + 1`, pas de composite), `clivisalignmentmin` (seuil de choix de glyphe clivis, pas de mécanisme JS), `vepisemalowshift`/`vepisemahighshift` (cas 3 `glyphraisevalue` — `Ictus` JS = algorithme de collision propre offsets 0.3/0.4/−0,2, pas de composite TeX) → **toutes « sans équivalent »**. **Bilan P11** : les 78 distances du registre sont désormais toutes soit **consommées (17)** soit **documentées « sans équivalent »** dans `docs/commandes.md` — plus aucune « non consommée ». Consommées : 11 shifts signes/épisèmes (lots b+c), 3 lignes/textes (e), 2 NABC (f), 1 clef (h). Corrections de parité : `clefflatspace` (gap clef→bémol, 36 snapshots). Règle appliquée : consommer seulement si TeX a un comportement réel ET JS un site ; sinon documenter. |
| **P12a** Signes/textes | Consommer les distances de signes et de textes restantes | ✅ | `src/Exsurge.Chant.Markings.ts`, `src/Exsurge.Chant.ts`, `test/scoreline.test.ts`, `docs/commandes.md` | **Consommées (4)** : `raresignshift` (delta sur `Accent` = signes rares TeX accentus/circulus/semicirculus/reversus), `vepisemalowshift`/`vepisemahighshift` (delta sur `bounds.y` de l'`Ictus`, branche choisie par `collisionWithStaffLine` ≈ `isonaline` TeX), `minimalinitialwidth` (plancher de la largeur **auto** de la lettrine dans `lineExtent`, ignoré si `manualinitialwidth` > 0 comme TeX). **Sans équivalent (documenté)** : `clivisalignmentmin` (choix de glyphe clivis par mesure de texte, absent en JS), `noteadditionalspacelinestext` (marge additionnelle sous portée pour notes basses, `gregoriotex.lua` — JS dimensionne par bounds réels), `interwordspacetext@bars*` (4) et `maxbaroffsettext*@nobar/@eol` (4) — tous dans l'algorithme `\gresetbarspacing` nouveau, sans site JS (renvoyé à P12b). Détail : §P12 |
| **P12b** Barres | Consommer les distances de barres (`\gresetbarspacing{new/old}`) | ✅ | `src/Exsurge.Chant.Signs.ts`, `src/Exsurge.Chant.ts`, `src/Exsurge.Drawing.ts`, `src/Exsurge.Distances.ts`, `test/scoreline.test.ts`, `docs/commandes.md` | **Consommées** : les hskips avant/après la barre de `\gre@writebar`. Nouveau réglage `gregorio.barSpacing` (`"new"` défaut → `bar@<type>@standalone@text|notext`, `"old"` → `bar@<type>`) ; mapping des classes JS (virgula/virgulaparen, minimis, minima, maior, dominican, finalis). Mécanisme : `extraTrailingSpace` sur la `Divider` (après) et sur la notation précédente (avant, dans `ChantScore` où les notations sont à plat — les barres seules sont des groupes de syllabe à part) ; le delta `gregorioDistanceDelta` s'ajoute au défaut JS. **Sans équivalent (documenté)** : `@short` (`virgula_far_pitch`), `bar@finalfinalis`, `bar@minor`, `bar@minimaparen`, `bar@rubber`, `bar@allocation`/`bar@shift`, `maxbaroffset*`/`interwordspacetext@bars*`/`spacearoundclefbars`/`textbartextspace` (justification TeX). Détail : §P12 |
| **P12c** Kerns composites | Auditer/consommer les kerns des glyphes composites | ✅ | `src/Exsurge.Chant.Markings.ts`, `test/scoreline.test.ts`, `docs/commandes.md` | **Consommées (2)** : `bracketupshift`/`bracketdownshift` — `NoteBracket` : les constantes `0.209`/`-0.279` si sont exactement les distances TeX converties (0,03/0,04 cm) ; delta `gregorioDistanceDelta` ajouté selon la branche (note basse sur ligne/sous portée → up, dans un espace → down ; cas 17 de `glyphraisevalue`). **Sans équivalent (documenté)** : les ~28 `punctuminclinatum*`/`inclinatumtonobar*` — hskips `\GreEndOfGlyph{cas}` choisis par une analyse à 27 cas shapes/hauteurs dans le writer C ; JS positionne les notes d'un neume par les bornes des glyphes, sans kern automatique fonction de la hauteur. Détail : §P12 |
| **P12d** NABC | Consommer les distances NABC | ✅ | `src/Exsurge.Chant.ChantLine.ts`, `test/scoreline.test.ts`, `docs/commandes.md` | **Consommées (3)** : `abovelinesnabcraise` (baseline du NABC au-dessus), `abovelinesnabcheight` (hauteur réservée → `notationBounds`), `belowlinesnabcheight` (baseline du NABC en dessous) — deltas `gregorioDistanceDelta` dans `layoutNabcLines`. **Sans équivalent (documenté)** : `additionaltopspacenabcthreshold`/`additionalbottomspacenabcthreshold` — compteurs TeX entiers (pas des distances), = `NabcDimensions.aboveThreshold`/`belowThreshold`. Détail : §P12 |
| **P12e** Reliquat | Consommer le reste du registre et clore la doc « sans équivalent » | ✅ | `docs/commandes.md`, `docs/distances-mapping.md`, `site/` | **Audit exhaustif** : les 164 distances du registre croisées avec les sites `src/` (hors `Distances.ts`) et la doc — tout est consommé ou documenté. **Documentés « sans équivalent »** : `emergencystretch` (paramètre de paragraphe TeX sauvegardé/restauré, `spaces.tex` l.86-120 ; la passe d'urgence JS est déjà illimitée — `LineBreaking.plan` seuil `Infinity`) et les 5 `*punctummorashift` (`line`/`space`/`lineporrectus`/`spaceporrectus`/`spaceamonepes` — hausses `glyphraisevalue` cas 4/8/14 des composites `punctummora`/`porrectuspunctummora`/`amonepespunctummora` ; JS = overlay `Mora` sans composite). Note de couverture ajoutée à `commandes.md` §1 et `distances-mapping.md`. **P12 complet** : les ~140 distances restantes sont toutes traitées. Détail : §P12 |
| **P13** Audit complet | Revue globale du projet : cohérence docs↔API, couverture de tests, code mort, bundle, hygiène git | ✅ | `docs/commandes.md`, `package.json`, `package-lock.json`, `src/index.ts`, `vitest.config.mts` | **Fait** : audit des 7 points du périmètre + corrections appliquées — doc complétée (164 distances, §7 « Réglages avancés » ~25 champs), `npm audit fix` (14 vuln. devDeps → 0), métadonnées package.json → fork Eclouf/TexSurge, `tslib` + bloc commenté `index.ts` supprimés, `testTimeout` 20 s (2 timeouts flaky `bundle.test.ts`). Détail : §P13 |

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

## Détail — P12 Distances restantes

Registre complet 164/164 mais ~140 distances sans site de consommation
(les 17 liées + 3 P8 étendu + celles documentées « sans équivalent » en
P11 sont déjà traitées). Découpage en 5 sous-phases :

- **P12a Signes/textes** — ✅ fait : `raresignshift`, `vepisema*shift` et
  `minimalinitialwidth` consommées (voir ligne P12a). Restent sans
  équivalent documenté : `clivisalignmentmin`, `noteadditionalspacelinestext`
  (+ son seuil `noteadditionalspacelinestextthreshold`), les 8 distances
  `interwordspacetext@bars*`/`maxbaroffsettext*@nobar/@eol` de
  l'algorithme `\gresetbarspacing`.
- **P12b Barres** — ✅ fait : hskips `bar@*` de `\gre@writebar` consommés
  via `gregorio.barSpacing` + `extraTrailingSpace` (voir ligne P12b).
  Restent sans équivalent documenté : `@short`, `finalfinalis`, `minor`,
  `minimaparen`, `bar@rubber`, `bar@allocation`/`bar@shift`,
  `maxbaroffset*`/`interwordspacetext@bars*`/`spacearoundclefbars`/
  `textbartextspace`.
- **P12c Kerns composites** — ✅ fait : `bracketupshift`/`bracketdownshift`
  consommées dans `NoteBracket` ; les `punctuminclinatum*`/
  `inclinatumtonobar*` documentés « sans équivalent » (kerns
  `\GreEndOfGlyph` internes aux neumes TeX, pas de site JS — voir ligne
  P12c et `docs/commandes.md` §Kernes de glyphes composites).
- **P12d NABC** — ✅ fait : `abovelinesnabcraise`, `abovelinesnabcheight`
  et `belowlinesnabcheight` consommées par delta `gregorioDistanceDelta`
  dans `layoutNabcLines` (`ChantLine.ts`). Les seuils
  `additionaltopspacenabcthreshold`/`additionalbottomspacenabcthreshold`
  sont des compteurs TeX (intervalles entiers), pas des distances —
  documentés sans `changeDim` (`NabcDimensions.aboveThreshold`/`belowThreshold`).
- **P12e Reliquat** — ✅ fait : audit exhaustif des 164 distances
  (chaque nom du registre croisé avec les sites `src/` et la doc).
  `emergencystretch` et les 5 `*punctummorashift` documentés « sans
  équivalent » dans `docs/commandes.md` ; note de couverture ajoutée
  (les 164 sont consommées ou documentées). Les `*punctummorashift`
  sont des hausses `glyphraisevalue` (cas 4/8/14) des glyphes
  composites `punctummora`/`porrectuspunctummora`/`amonepespunctummora`
  — JS dessine la mora en overlay `Mora`, sans composite.
  **Site synchronisé** : `index.html` (statut P0–P12, ~2180 tests,
  distances actives 66/164 ≈ 40 % d'héritage TeX, 164/164 traitées),
  `doc.html` (tables distances + `gregorio.barSpacing` + §8),
  `test.html` (`CONSUMED_DIMS` +30), `distances.html` (gabarits
  barspace/barspacet/marks/brackets/nabc2, `barSpacing="old"` pour les
  `bar@<type>` nues, stat « héritage TeX possible »),
  `distances-data.js`/`gregorio-distance-names.js` régénérés
  (`tools/build-distances-data.mjs` — parse multi-noms + section
  « Kernes de glyphes composites »), `site/exsurge.min.js` rebuildé.

## Détail — P13 Audit complet

Audit des 7 points du périmètre proposé, avec les corrections appliquées.

### Docs ↔ API

- `docs/commandes.md` §1.4 annonçait « 78 distances » → corrigé en **164**
  (registre complet `gsp-default.tex` v6.2.0, vérifié dans
  `GREGORIO_SPACES`) ; §8 citait « 86 distances absentes du registre » →
  remplacé (toutes enregistrées, non consommées listées « sans équivalent »).
- §7 complété par une sous-section « Réglages avancés » : ~25 champs publics
  de `ChantContext` n'y figuraient pas (`eolCustos`, `modeNumberSystem`,
  `defaultLanguage`, `lyricCentering`, `translationCentering`, `lyricTie`,
  `repeatVerseNumbers`, `italicMeansElision`, `defaultProtrusionFactor`,
  `useExtraTextOnly`, `startExtraTextOnlyFromFirst`, `minNotesLastLine` /
  `minSyllablesLastLine`, `inclinatumLeaning`, `ledgerLineHeuristic`,
  `scaleDefs`, `fontLoadTimeout`, `pixelRatio`, `editable`, `autoColor`,
  `noteIdPrefix`, `defIdPrefix`, `syllableConnector`,
  `setMergeAnnotationWithTextLeft`, `fontDictionary`).

### Tests

- Suite complète : **2182 tests passent**, 239 skipped (reference,
  conditionnels). Toute la surface `ctxt.gregorio` est couverte ; seul le
  getter `glyphSubstitutions` n'a pas de test dédié (accès indirect couvert
  par `changeGlyph`/`resetGlyph`).
- 2 timeouts flaky dans `test/bundle.test.ts` (5 s dépassés sous charge
  parallèle, ~5-6 s ; **passe isolément**) → `testTimeout: 20000` dans
  `vitest.config.mts`.

### Code mort

- `src/index.ts` : ~60 lignes de code legacy commenté (web component
  `chant-visual`, `document.registerElement`) supprimées.
- `tslib` retiré des devDependencies (jamais importé, pas d'`importHelpers`).
- Les scripts orphelins de la racine mentionnés dans le périmètre
  (`debug-*.mjs`, `gen-*.mjs`…) n'existent plus. 4 `TODO` bénins restants.
- 11 `any` résiduels, tous justifiés (`unserializeFromJson`, varargs).

### Build

- `dist/` à jour (postérieur au dernier commit src) ; `site/exsurge.min.js`
  identique à `dist/exsurge.min.js` ; bundle ~527 Ko minifié.
- `dist/` commité dans git (131 fichiers) — assumé (`npm version` ajoute
  `dist/`).

### Git / qualité / sécurité

- Arbre propre ; `GregorioRef-1.pdf` et `prompte.md` ignorés (locaux) ;
  workflows CI/CD volontairement réduits au déploiement Pages.
- `package.json` : `repository`/`bugs`/`homepage` pointaient vers l'upstream
  `bbloomf/exsurge` → corrigés vers `Eclouf/TexSurge`.
- `npm audit fix` : **14 vulnérabilités devDeps → 0** (handlebars, cross-spawn,
  minimist, terser, minimatch…) ; eslint 10.16, typescript-eslint 8.74.
  Aucune dépendance runtime → surface d'attaque nulle.
- `npm run lint` ✅, `npm run test:types` ✅ après les correctifs.

## Fichiers créés / modifiés

| Fichier | Rôle | Statut |
|---|---|---|
| `src/Exsurge.Distances.ts` | Registre + table TeX + API `gregorio` + helpers `gregorioShiftDelta` (P11) et `gregorioDistanceDelta` (P12b) + `gregorio.barSpacing` | nouveau |
| `src/Exsurge.Drawing.ts` | champ `distances`, accesseur `gregorio`, 7 champs liés ; P12b : champ `barSpacing` (`\gresetbarspacing`) + `extraTrailingSpace` sur `ChantNotationElement` | modifié |
| `src/Exsurge.Chant.Signs.ts` | `DoubleBar` utilise `ctxt.divisioFinalisSeparation` ; P12b : `barSpaceBase`/`barSpaceDistanceName`/`barSpaceDeltaPx` + `extraTrailingSpace` des `Divider` | modifié |
| `src/Exsurge.Chant.ChantLine.ts` | sur-largeurs de lignes de portée, `spaceBeforeEolCustos`, `spaceAfterLineClef` (clef de début de ligne) | modifié |
| `src/Exsurge.Chant.LineBreaking.ts` | idem (mesure de ligne et clef de début) | modifié |
| `src/Exsurge.Gabc.ts` | `clefchangespace` autour des changements de clef, `spacebeforeinlinecustos`, `notebarspace` devant les barres | modifié |
| `src/Exsurge.Chant.Neumes.ts` | markings des notes tagués `printGroup="sign"` | modifié |
| `src/Exsurge.Chant.Markings.ts` | `overslurshift`/`underslurshift` (`Slur.pointOnNote`) + 5 `*hepisema*shift` (`HorizontalEpisema.tunedY`) consommées via `gregorioShiftDelta` ; P12a : `raresignshift` (`Accent`) + `vepisema*shift` (`Ictus`) ; P12c : `bracketupshift`/`bracketdownshift` (`NoteBracket`) via `gregorioDistanceDelta` | modifié (P11+P12a+c) |
| `src/Exsurge.Drawing.ts` | `choralsignupshift`/`choralsigndownshift` (`choralSignStaffPosition`) + `curlybraceaccentusshift` (`CurlyBraceVisualizer`) + `nabcinterelementspace`/`nabclargerspace` (`NabcNeumes`) | modifié (P11) |
| `src/Exsurge.Chant.ChantLine.ts` | `braceshift` dans `handleEndBrace` (accolade au-dessus) + `abovelinestextraise` (gap `0,5 si` portée↔texte `al`, 2 sites) | modifié (P11) |
| `src/Exsurge.Chant.ts` | `annotationraise` (`annotationTop`, avec lettrine) + `manualinitialwidth` (`lineExtent`, > 0 = largeur imposée) + `clefflatspace` (`Clef.finishLayout`, remplace `intraNeumeSpacing` — parité) ; P12a : `minimalinitialwidth` (plancher de la largeur auto dans `lineExtent`) ; P12b : `extraTrailingSpace` de la notation avant chaque `Divider` | modifié (P11+P12a+b) |
| `test/scoreline.test.ts` | 30 tests : 5 P8 (dims par ligne, consommation unique, `changeDim` global, override par ligne), 4 P4c (distances nommées, changeDim, repli multiplicateurs, `/[n]`/`///`), 2 P9 (substitution, reset), 11 P11 (signes/épisèmes/lignes/textes/NABC/clef), 3 P12a (raresignshift, vepisema×2 branches, minimalinitialwidth), 3 P12b (bar@notext ×2 côtés, noms de distances, mode old), 2 P12c (bracketupshift/downshift, 2 branches) | nouveau |
| `src/greextraFont.ts` | `greextra.ttf` de GregorioTeX (SIL OFL) en data URI base64, chargé via `FontFace`/`document.fonts` dans `insertFontsInDoc` | nouveau (P9) |
| `test/greextra.test.ts` | 7 tests P9 : commandes `<v>` greextra (barres, filets, ornements, dispatchers, casse), data URI TTF | nouveau |
| `src/gregorioFonts/` | 6 modules générés (`greciliae`, `gregorio`, `granapadano` × `-op`) + `index.ts` (registre) : glyphes des fontes GregorioTeX au format `Glyph` JS, tables `glyphs`/`holeGlyphs`/`hollowGlyphs` | nouveau (P9) |
| `tools/gregorio-fonts/` | `extract_font.py` (TTF→JSON), `raster.py`+`match_glyphs.py` (matching formes), `build_font_module.py` (générateur TS), `build_glyphs.py`/`js_glyph_stats.py` (helpers) | nouveau (P9) |
| `test/gregoriofont.test.ts` | 8 tests P9 : registre 6 specs, `gregorioFont` get/set/refus, rendu SVG par fonte, fallback JS, résolution cavum (-hole) et liquescent (-hollow) | nouveau |
| `test/core.test.ts`, `test/bugfixes.test.ts`, `test/softAccidentals.test.ts`, `test/lineBreaking.test.ts` | attendus mis à jour pour les distances nommées P4c (valeurs en si, ratio `largerspace`/`interelementspace`, tolérance 0,3 px, largeurs recalées) | modifiés |
| `test/golden/__snapshots__/` | 152 snapshots régénérés (`vitest -u`) : seuls `translate(...)`, coordonnées de slurs et sauts de ligne optimal changent | modifiés |
| `test/colors.test.ts` | 7 tests P7 (resolveColor, champs couleur, accesseurs gregorio, elementStyles, fond SVG) | nouveau |
| `test/visibility.test.ts` | 5 tests P6 (lignes, notes, signes, accesseurs gregorio) | nouveau |
| `src/ledgerLines.ts` | constantes `ledgerLineOverhang`/`custosLedgerLineOverhang` remplacées par les champs liés | modifié |
| `src/index.ts` | export `Exsurge.Distances.js` | modifié |
| `test/distances.test.ts` | 17 tests unitaires du registre, de l'API et des champs liés | nouveau |
| `test/golden/svg.test.ts` + snapshot `spacing-settings` | mis à jour : les espaces clef/barres ne suivent plus `interSyllabicMultiplier` | modifié |
| `docs/distances-mapping.md` | table numérique P0 | nouveau |
| `docs/commandes.md` | référence complète des commandes P10 (filiation, équivalents TeX, 78 distances) ; P12a : statuts `raresignshift`/`vepisema*`/`minimalinitialwidth` + lignes `noteadditionalspacelinestext`, `interwordspacetext@bars*`, `maxbaroffsettext*@nobar/@eol` | nouveau |
| `README.md` | lien vers `docs/commandes.md` dans §API Reference | modifié |
| `comparaison-commandes-et-plan.md` | rapport + plan P0–P10 | existant |
| `package.json`, `package-lock.json` | P13 : métadonnées → `Eclouf/TexSurge`, `tslib` retiré, `npm audit fix` (0 vuln.) | modifiés |
| `src/index.ts` | P13 : bloc commenté legacy `chant-visual` supprimé | modifié |
| `vitest.config.mts` | P13 : `testTimeout: 20000` (timeouts flaky `bundle.test.ts`) | modifié |
| `docs/commandes.md` | P13 : 164 distances (§1.4/§8) + §7 « Réglages avancés » (~25 champs) | modifié |

## Vérifications

| Vérification | Résultat |
|---|---|
| `tsc -p .` / `tsc -p test` | ✅ |
| `eslint` fichiers touchés | ✅ |
| `test/distances.test.ts` | ✅ 17 tests |
| `test/visibility.test.ts` | ✅ 5 tests |
| `test/scoreline.test.ts` | ✅ 30 tests (P8 + P4c + P9 + P11 + P12a + P12b + P12c) |
| Suite complète `vitest run` | ✅ 2182 tests, 0 échec (P13 : `testTimeout` 20 s — les 2 timeouts flaky `bundle.test.ts` sont résolus) ; lint + types ✅ après `npm audit fix` |

## Prochaines étapes suggérées

1. ~~**P11 suite**~~ — **fait** : les 78 distances du registre sont toutes
   consommées (17) ou documentées « sans équivalent » ; voir ligne P11.
2. ~~**P4b suite**~~ — **fait** : `episemaTuningShifts` consommé via P11 ;
   `TrailingSpaceForAccidental` = `alterationspace` (déjà lié) ; P4 ✅.
3. ~~**Registre**~~ — **fait** : `GREGORIO_SPACES` = 164/164 distances
   de `gsp-default.tex` v6.2.0 (toutes enregistrées, non liées sauf les
   ~20 à site de consommation — voir P11).
4. ~~**P4 suite**~~ — **fait** : les distances de barres
   (`textbartextspace`, `noclefspace`, `spacearoundclefbars`,
   `maxbaroffsettextleft/textright`) sont enregistrées mais sans équivalent
   JS — l'algorithme `\gresetbarspacing` TeX n'a pas de site (audit P11d).
5. ~~**P8 étendre**~~ — **fait** : `spaceabovelines`→`minSpaceAboveStaff`,
   `spacelinestext`→`minSpaceBelowStaff`, `spacebeneathtext`→`spaceBeneathText`
   (nouveau champ) sont désormais liées globalement ; `spaceBetweenSystems`
   est repassé champ simple (pas de distance TeX pour l'inter-systèmes).
6. ~~**P9 suite — `gregoriofont`**~~ — **fait** (partiel assumé) : les 6
   specs TeX (`greciliae`/`gregorio`/`granapadano` × `-op`) sont
   extraites en modules TS et commutables via
   `gregorio.gregorioFont`. Limites documentées : seuls les glyphes à
   équivalent TeX simple sont remplacés (~49/spec) ; les neumes composites
   et glyphes JS-spécifiques gardent les outlines JS. `defsymbol` : les
   commandes greextra intégrées sont faites ; seules les définitions
   `\gredefsymbol` personnalisées manquent.
7. **P10 suite** — README §API Reference renvoie à `docs/commandes.md` ;
   compléter la doc si de nouvelles commandes sont ajoutées (P4b, P11).
8. ~~**P12e**~~ — **fait** : audit exhaustif des 164 distances ;
   `emergencystretch` et les 5 `*punctummorashift` documentés « sans
   équivalent ». **P12 complet** — toutes les distances du registre sont
   consommées ou documentées.
9. ~~**P13**~~ — **fait** : audit complet du projet (docs↔API, couverture
   tests, code mort, build, qualité, git, sécurité) ; voir §P13. Toutes les
   phases P0–P13 sont livrées.

# Comparaison des commandes : GregorioTeX (TeX) et TexSurge / exsurge (JavaScript)

> **Portée du document.** Le répertoire de travail `TexSurge` contient en réalité le projet **exsurge** (`package.json` : `"name": "exsurge-ts"`, version 2.8.7, dépôt d'origine `github.com/bbloomf/exsurge`), une bibliothèque TypeScript qui rend des partitions de chant grégorien en SVG à partir de la notation **gabc**. Le projet TeX de référence est **GregorioTeX**, le paquet de macros TeX du projet Gregorio (`github.com/gregorio-project/gregorio`).
>
> La comparaison porte donc sur les **commandes et paramètres qui modifient la partition** : commandes TeX `\gre…`, champs et méthodes de l'API JavaScript `ChantContext` / `ChantScore` / `Gabc`, unités, distances, couleurs et points de référence des calculs.

---

## 1. Résumé exécutif

**Contexte.** Les deux projets produisent des partitions de chant grégorien mais par des voies différentes :

- **GregorioTeX** est une couche de macros TeX. Le programme `gregorio` traduit un fichier `.gabc` en un fichier `.gtex` contenant des commandes `\Gre…` ; GregorioTeX interprète ces commandes et les macros `\greset…` / `\grechange…` écrites par l'utilisateur dans le document TeX pour produire du PDF via TeX.
- **TexSurge (exsurge)** est une bibliothèque JavaScript/TypeScript qui parse le gabc directement (`Gabc.createMappingsFromSource`) et produit du SVG DOM, un arbre SVG, une chaîne SVG ou un rendu canvas. Il n'y a pas de couche TeX : les « commandes » sont des champs de `ChantContext`, des propriétés de `ChantScore`, des en-têtes gabc et des instructions `[xx:…]` dans les notes.

**Écarts les plus importants.**

1. **Unités et référence de calcul.** GregorioTeX travaille en points TeX (`sp`, `pt`, `cm`, `ex`) avec un facteur de taille entier (`\grechangestaffsize{n}`, défaut 17) qui met à l'échelle toutes les distances « scalables ». exsurge travaille en unités SVG (≈ px) avec pour référence unique `staffInterval` (distance entre deux lignes de portée), pilotée par `ctxt.setStaffHeight(h)` ou `ctxt.setGlyphScaling(s)`. Il n'existe **aucune conversion exposée** entre les deux mondes pour les distances nominales, sauf `texLengthToStaffIntervals()` (`src/texLengths.ts`), utilisée uniquement pour les longueurs TeX embarquées dans le gabc (longueurs d'accolades, slurs fixes, lignes de ledger, décalages d'épiséma).
2. **Distances nommées.** GregorioTeX expose ~70 distances nommées modifiables (`\grechangedim{interglyphspace}{…}`, etc.) avec valeurs par défaut documentées dans `gsp-default.tex`. exsurge n'a pas d'équivalent nommé : les espacements sont des **multiplicateurs** de `staffInterval` ou d'`intraNeumeSpacing` (`intraNeumeSpacing`, `neumeSpaceMultipliers`, `interSyllabicMultiplier`, `accidentalSpaceMultiplier`, `interVerbalMultiplier`, `minSpaceAboveStaff`, `minSpaceBelowStaff`, `spaceBetweenSystems`, `maxExtraSpaceInStaffIntervals`). Les valeurs par défaut ne correspondent pas une à une aux défauts Gregorio.
3. **Absences côté JavaScript.** Pas d'équivalent pour : modification de distances par ligne de score (`\grechangenextscorelinedim`), fichiers de configuration d'espacements (`\greloadspaceconf`, `\greconffactor`), changement d'épaisseur de ligne de portée indépendant (`\grechangestafflinethickness`), substitution de glyphes ou de polices (`\grechangeglyph`, `\gresetgregoriofont`, `\gredefsymbol`), visibilité des lignes de portée (`\gresetlines`), impression conditionnelle des notes et signes (`\gresetnotes`, `\greprintsigns`), réglages fins de barres (`\gresetbarspacing`, `\gresetshiftaftermora`), et la sémantique « glue » TeX (`plus`/`minus`) des dimensions.
4. **Absences côté TeX.** exsurge ajoute : clefs de sol et Chi-Rho, offsets de position `0`/`9`, hampes et ligatures sur inclinata, plusieurs lignes de lyrics, markup lyrique (`*gras*`, `_italique_`, etc.), pagination, édition incrémentale, sortie canvas/DOM/arbre, pitch de lecture (`getPlaybackPitches`), couleurs CSS directes.
5. **Couleurs.** Les deux projets colorent les mêmes familles d'éléments (lignes de portée, glyphes, barres, rubriques, textes) mais avec des mécanismes différents : noms de couleurs TeX/xcolor + `\grechangestyle{élément}{code TeX}` côté TeX ; chaînes de couleur CSS + `textStyles`/`fontStyleDictionary` côté JavaScript. Les couleurs par défaut diffèrent (ex. rubrique : `RGB 229,53,44` ≈ `#e5352c` en TeX vs `#d00` en exsurge).

**Priorités de transformation suggérées** (détaillées aux §10-12) : (a) centraliser la conversion d'unités et adopter `staffInterval` comme unité interne documentée ; (b) introduire un registre de distances nommé calqué sur les `gsp-*.tex` ; (c) aligner les valeurs par défaut sur `gsp-default.tex` ; (d) ajouter les commandes/paramètres manquants par ordre d'impact (tailles de portée, visibilité des lignes, couleurs nommées, puis distances fines).

---

## 2. Périmètre et méthode

### 2.1 Fichiers et sources examinés

**Côté JavaScript (TexSurge / exsurge) — code source complet :**

| Chemin | Rôle |
|---|---|
| `package.json` | Identité (`exsurge-ts` 2.8.7), scripts build/test |
| `src/index.ts` | Exports publics |
| `src/Exsurge.Core.ts` | `Point`, `Rect` |
| `src/Exsurge.Drawing.ts` | `ChantContext` (tous les paramètres de rendu), `TextMeasuringStrategy`, styles de texte, `QuickSvg`, sorties SVG |
| `src/Exsurge.Gabc.ts` | Parseur gabc, `GabcHeader`, `applyHeader()`, instructions `[xx:…]` |
| `src/Exsurge.Chant.ts` | `ChantScore`, `Note`, `Clef`, `Custos`, pagination, `createSvg*()` |
| `src/Exsurge.Chant.Neumes.ts` / `.Signs.ts` / `.Markings.ts` / `.ChantLine.ts` / `.LineBreaking.ts` | Construction et mise en page des neumes, clés, custodes, silences, accidentals, épisémas, slurs, accolades, lignes de ledger, rupture de lignes |
| `src/Exsurge.Text.ts` | Langues, segmentation des paroles |
| `src/Exsurge.Titles.ts` | Titres, textes gauche/droite |
| `src/Exsurge.Nabc.ts`, `src/nabc/*.ts` | Notation ancienne (NABC St-Gall/Laon) |
| `src/texLengths.ts` | **Conversion de longueurs TeX en intervalles de portée** |
| `test/` (dont `test/golden/cases.ts`, `test/golden/__snapshots__/`) | Tests unitaires et golden SVG confirmant le comportement |
| `docs/gregorio-feature-gap.md` | Inventaire des écarts gabc exsurge↔Gregorio (commit gregorio `b63f074`, post-6.2.0) |
| `docs/exsurge-features-not-in-gregorio.md` | Fonctionnalités exsurge absentes de Gregorio |
| `ANALYSE_EXSURGE.md` | Analyse détaillée du projet (paramètres, flux, unités) |
| `README.md`, `CHANGELOG.md` | API publique et historique |

**Côté TeX (GregorioTeX) :**

- Le dépôt `gregorio-project/gregorio` est désormais cloné localement dans `C:\Users\msergent\Projets\gregorio-develop` (sources 6.2.0+). L'inventaire TeX repose sur :
  - **`tex/gregoriotex-gsp-default.tex`** (v6.2.0, 164 distances nommées — fait autorité pour les défauts) ;
  - **`tex/gregoriotex-main.tex`** (`\GreEndOfElement`/`\GreEndOfGlyph`/`\gre@get@spaceskip`, le mapping code gabc → dimension) ;
  - **`src/gabc/gabc-notes-determination.l`** (lexer gabc : codes espace → `gregorio_space`) ;
  - **`src/gregoriotex/gregoriotex-write.c`** (`SP_*` → `\GreEndOfElement{type}{nobreak}{units}` / `\GreEndOfGlyph{n}`) ;
  - `ANALYSE_GREGORIOTEX.md` (analyse PDF 4.2.0, conservée pour la sémantique) ;
  - `docs/gregorio-feature-gap.md` et `docs/exsurge-features-not-in-gregorio.md` (commit `b63f074`).

**Limites de la méthode :**

- Les numéros de ligne TeX de l'analyse intermédiaire n'ont pas été tous revérifiés ; les noms de commandes et valeurs par défaut sont désormais recoupés dans le code source local (surtout `gsp-default.tex` et `gregoriotex-main.tex`).
- La sémantique « glue » TeX (`plus`/`minus`) n'a pas d'équivalent structurel côté JS ; les comparaisons de distances portent donc sur les valeurs nominales.
- Le PDF `GregorioRef-1.pdf` documente la version 4.2.0 ; des commandes ajoutées en 6.x sont signalées « (6.x) » dans `ANALYSE_GREGORIOTEX.md`.

### 2.2 Méthode

1. Inventaire des « commandes » des deux côtés : macros `\greset…`/`\grechange…`/`\grecreatedim`/`\grechangecount` côté TeX ; champs publics de `ChantContext`, méthodes de `ChantScore`, en-têtes gabc et instructions de decoration côté JS.
2. Comparaison **par fonction réelle**, pas par ressemblance de nom.
3. Grille de notation (§5.0) : la note est un **jugement argumenté**, pas une mesure.

### 2.3 Grille de notation (0-100)

| Critère | Poids | Ce qui est évalué |
|---|---|---|
| Fonction | 40 % | Les deux commandes visent-elles le même effet sur la partition ? |
| Paramètres et syntaxe | 20 % | Nature, nombre et nommage des paramètres |
| Unités et calcul | 20 % | Unité d'entrée/sortie, origine des coordonnées, formule |
| Valeurs par défaut | 10 % | Défauts identiques ou proches |
| Couleur / rendu | 10 % | Formats de couleur et éléments affectés |

La note globale est la moyenne pondérée, arrondie. Une commande « sans équivalent » reçoit 0-10 selon qu'un palliatif partiel existe.

---

## 3. Cartographie des projets

### 3.1 Chemin d'une commande TeX

```text
document .tex  ──►  \gregorioscore / \gregorio…(gabc inline ou \input gabc)
                          │
                          ▼
              programme gregorio (C) : parse gabc → .gtex
                          │   émet des contrôles \Gre… (positions, glyphes, largeurs)
                          ▼
              GregorioTeX (tex/gregoriotex-*.tex) : interprète les contrôles
                          │   et les macros \greset… / \grechange… / \grecreatedim
                          ▼
              boîtes TeX (dimensions en sp/pt/cm/ex, glue plus/minus)
                          ▼
              PDF via TeX
```

Points d'entrée côté TeX : `tex/gregoriotex.sty`, `tex/gregoriotex.tex`, `tex/gregoriotex-main.tex`, `tex/gregoriotex-spaces.tex`, `tex/gregoriotex-gsp-default.tex` (valeurs par défaut des distances), `tex/gregoriotex-signs.tex`. Le point d'entrée utilisateur est le jeu de macros `\greset…` documenté dans `doc/Command_Index_User.tex` et le PDF §2.2.

### 3.2 Chemin d'une « commande » JavaScript

```text
gabc source ──► Gabc.createMappingsFromSource(ctxt, gabc)   [src/Exsurge.Gabc.ts]
                  │  GabcHeader lit les en-têtes name: value;
                  │  parseNotations() produit Note/Neume/Clef/Accidental/…
                  ▼
        ChantMapping[] ──► new ChantScore(ctxt, mappings)   [src/Exsurge.Chant.ts]
                  │  updateNotations() aplatit et indexe
                  ▼
        score.performLayout(ctxt) / performLayoutAsync()    [layoutElementsAsync]
                  │  chaque notation mesure ses glyphes/textes via ChantContext
                  ▼
        score.layoutChantLines(ctxt, width)                 [src/Exsurge.Chant.ts]
                  │  ChantLine + LineBreaking (greedy/optimal), clefs, custodes
                  ▼
        score.createSvg / createSvgNode / createSvgTree /   [src/Exsurge.Chant.ts]
        createSvgForEachLine / paginate()
```

- **Paramètres** : champs publics de `ChantContext` (`src/Exsurge.Drawing.ts`, déclarés ~l.1071-1453, initialisés ~l.1468-1668) et de `ChantScore` (`src/Exsurge.Chant.ts`).
- **Unités et distances** : `staffInterval` calculé dans `setGlyphScaling()` (`Exsurge.Drawing.ts` ~l.2026-2056) ; positions verticales `y = -staffPosition * staffInterval` (`calculateHeightFromStaffPosition`, ~l.2058) ; lignes de portée à `y = staffInterval * i` pour `i` impair (`Exsurge.Chant.ChantLine.ts` ~l.788, ~l.872).
- **Couleurs** : champs `neumeLineColor`, `staffLineColor`, `dividerLineColor`, `negativeFillColor`, `rubricColor`, `textColor` (~l.1479-1568) ; styles texte via `textStyles`, `baseTextStyle`, `fontStyleDictionary`, `markupSymbolDictionary`, `specialCharProperties`, `asteriskProperties`, `plusProperties` ; CSS généré par `createStyleCss()` (~l.1949-1961).
- **Conversion TeX** : `texLengthToStaffIntervals()` (`src/texLengths.ts`) — utilisée pour les longueurs TeX dans les instructions gabc `[ob:…]`, `[us:…]`, `[oh/uh:…]`, lignes de ledger personnalisées (`src/Exsurge.Gabc.ts` ~l.4369, 4426-4476).
- **Tests** : `test/*.test.ts` unitaires ; `test/golden/` (cas + snapshots SVG) ; `test/reference/` (comparaison inter-versions) ; `docs/gregorio-feature-gap.md` documente le comportement attendu par rendu.

---

## 4. Inventaire des commandes

### 4.1 Inventaire TeX (GregorioTeX 4.2.0, additions 6.x signalées)

Source : `ANALYSE_GREGORIOTEX.md` (PDF §2.2 + dépôt). Les valeurs par défaut proviennent de `tex/gregoriotex-gsp-default.tex`.

**Dimensionnement global**

| Commande | Rôle | Paramètre / défaut |
|---|---|---|
| `\grechangestaffsize{n}` | Facteur de taille de toute la portée | `n` entier, défaut **17** ; toutes les distances scalables multipliées par `n/17` |
| `\grechangestafflinethickness{n}` | Épaisseur des lignes de portée | `n` entier, défaut = taille (17) ; peut être rendu non-scalable via `\grescaledim` |

**Distances nommées (mécanisme)**

| Commande | Rôle |
|---|---|
| `\grecreatedim{nom}{valeur}{fixed\|scalable\|inherited}` | Crée une distance |
| `\grechangedim{nom}{valeur}{fixed\|scalable\|inherited}` | Modifie une distance existante |
| `\grechangenextscorelinedim{n}{nom}{valeur}{flag}` | Distance pour la ligne n° n du prochain score (`spaceabovelines`, `spacebeneathtext`, `spacelinestext` seulement) |
| `\grescaledim{nom}{mot-clé}` | Active/coupe la mise à l'échelle d'une distance (`yes/true/on/scalable`) |
| `\grechangecount{nom}{entier}` | Modifie un count ou une pénalité numérique |
| `\greloadspaceconf{id}` | Charge un fichier `gsp-id.tex`, valeurs re-mises à l'échelle |
| `\greconffactor` (count dans le .gsp) | Facteur de taille de référence du fichier (défaut 17) |

**Valeur d'une distance** : chaîne de dimension TeX, ex. `0.06927 cm plus 0.00363 cm minus 0.00363 cm`. Unités : `cm` (défaut quasi général), `ex`, `pt`, `sp`. `plus`/`minus` = glue extensible.

**Distances nommées principales** (164 dans `gsp-default.tex` v6.2.0 — vérifié dans le dépôt local ; détail complet dans `ANALYSE_GREGORIOTEX.md` §3 et `tex/gregoriotex-gsp-default.tex`) : `interglyphspace` (0.06927 cm), `interelementspace` (0.06927 cm), `largerspace` (0.10938 cm), `halfspace` (0.03463 cm), `glyphspace` (0.21877 cm), `zerowidthspace`, `alterationspace` (0.07747 cm), `clefflatspace`, `beforealterationspace`, `spaceafterlineclef`/`shortspaceafterlineclef`, `afterclefnospace`, `noclefspace`, `clefchangespace`, `intersyllablespacenotes` (0.24 cm), `interwordspacenotes` (0.27 cm), `interwordspacetext` (1 ex), variantes `@alteration`/`@euouae`/`@bars`/`@notext`, `bitrivirspace`, `bitristrospace`, `punctuminclinatum*` (12 variantes), `*inclinatumtonobar*` (6), `maximumspacewithoutdash`, `spacebeforesigns`/`spaceaftersigns`, `moraadjustment`, `alterationadjustmentbar`, `additionallineswidth`, `additionalcustoslineswidth`, `spacebeforeinlinecustos`, `spacebeforeeolcustos`, `afterinitialshift`/`beforeinitialshift`, `manualinitialwidth`, `minimalspaceatlinebeginning`, `initialraise`, `annotationseparation`/`annotationraise`, `commentaryseparation`/`commentaryraise`, `choralsigndownshift`/`choralsignupshift`, `translationheight` (0.5 cm), `spaceabovelines` (0.45576 cm), `spacelinestext` (0.60617 cm), `spacebeneathtext`, `abovelinestextraise`, `abovelinestextheight`, `braceshift`, `curlybraceaccentusshift`, `clivisalignmentmin`, `overslurshift`/`underslurshift`, `divisiofinalissep`, `*hepisema*shift` (7), `vepisema*shift`, `linepunctummorashift`/`spacepunctummorashift`/…, `raresignshift`, `parskip`/`lineskip`/`baselineskip`/`lineskiplimit` (pt), `bar@*` (~20 variantes), `bar@finalfinalis`, `spacearoundclefbars`, `bar@rubber`, `textbartextspace`, `notebarspace`, `maxbaroffsettextleft/right`, `nabcinterelementspace`/`nabclargerspace`.

**Couleurs**

| Élément | Mécanisme | Défaut |
|---|---|---|
| `gregoriocolor` | `\definecolor` (xcolor/color) ; texte `<c></c>` gabc, style `nabc` | `RGB 229,53,44` |
| `grebackgroundcolor` | `\definecolor` ; masque les éléments « imprimés mais invisibles » | `RGB 255,255,255` |
| `\gresetlinecolor{nom}` | Nom de couleur → `normalstafflines` | noir |
| `\grechangestyle{élément}{code TeX on}[off]` | Code TeX arbitraire (dont `\color`) sur un élément | styles par défaut |

**Autres commandes d'apparence** (extrait ; liste complète §5 d'`ANALYSE_GREGORIOTEX.md`) : `\gresetlines{visible|invisible|phantom|hphantom}`, `\gresetlinesbehindpunctumcavum`, `\gresetlinesbehindalteration`, `\gresetlinesbehinddottedbar` (6.x), `\gresetgregoriofont[op]{greciliae|gregorio|granapadano}`, `\gresetgregoriofontscaled`, `\grechangeglyph{glyphe}{police}{codepoint}`, `\greresetglyph`, `\gredefsymbol`, `\gredefsizedsymbol`, `\gredefbarredsymbol`, `\gresimpledefbarredsymbol`, `\grelatexsimpledefbarredsymbol`, `\gresetpunctumcavum`, `\gresethepisema`, `\gresetabovelinestext`, `\gresetnoteadditionalspacelinestext` (6.x), `\gresetalterationeffect`, `\gresetnabc`, `\gresetunisonbreakbehavior`, `\gresetinitialposition`, `\gresetinitialanchor`, `\grechangenextscorelinecount`, `\grechangecavumglyph`/`\greresetcavumglyph`, `\greloadholehollowfonts`, `\grebolshiftcleftype`, `\grebracemetapostpreamble`, `\greannotation`, `\grecommentary`, `\greillumination`, `\gresetinitiallines`, `\gresetmodenumbersystem`, `\gresetlyrics`, `\gresetlyriccentering`, `\gresetgabcforcecenters`, `\gresettranslationcentering`, `\gresetannotationby`, `\gresetannotationvalign`, `\gresetsyllablerewriting`, `\gresetlyrictie` (6.x), `\gresetbreakbeforeeuouae`, `\gresetbreakineuouae`, `\gresetbreakintranslation`, `\gresetcustosalteration`, `\greseteolcustos`, `\greseteolcustosbeforeeuouae`, `\greseteolshifts`, `\gresetbolshifts`, `\gresetlastline`, `\gresetunbreakablesyllablenotes{3}`, `\gresetshiftaftermora`, `\gresetbarspacing{new|old}`, `\gresetnotes`, `\greprintsigns{signe}{enable|disable}`, `\gresethyphen`, `\gresetemptyfirstsyllablehyphen`, `\greseteolhyphen`, `\gresethyphenprotrusion{n}`, `\gresetprotrusionfactor` (6.x), `\gresetclef`, `\gresetclivisalignment`, `\gresetbracerendering[type]{metapost|font}`, `\grebarbracewidth` (défaut .58879), `\gresetheadercapture`, `\grebeforeheaders`, `\greafterheaders`, `\gresetnabcfont{police}{taille pt}`, `\gresetnabcalignment`.

### 4.2 Inventaire JavaScript (exsurge-ts 2.8.7)

**Constructeur et mise à l'échelle** (`src/Exsurge.Drawing.ts`)

| Élément | Type | Rôle / défaut |
|---|---|---|
| `new ChantContext(strategy?)` | constructeur | Crée le contexte ; stratégie de mesure `Canvas` (DOM) / `OpenTypeJS` / `Svg` ; police de base `'Palatino Linotype',…` 16 px (`~l.1455-1624`) |
| `ctxt.setStaffHeight(staffHeight, glyphMultiplier=1)` | méthode | `glyphScaling = staffHeight/600` ; `staffInterval = glyphPunctumWidth(=100) × glyphScaling` → pour 4 lignes, hauteur totale des lignes = `staffHeight` (`~l.2022-2024`) |
| `ctxt.setGlyphScaling(staffInterval…, glyphMultiplier=1)` | méthode | Variante directe ; recalcule `staffInterval`, `staffLineWeight = ceil(5·si/8)/5`, `neumeLineWeight`, `dividerLineWeight`, `episemaLineWeight = neume×1.25`, `intraNeumeSpacing = si/2` (`~l.2026-2056`) |
| `ctxt.setScaleDefs(bool)` | méthode | Pré-scale les glyphes dans `<defs>` ou non (`~l.1932`) |
| `ctxt.setFont(family, size, options?)` | méthode | Police/taille/couleur de base des textes |
| `ctxt.setRubricColor(color)` | méthode | Couleur des rubriques ; défaut `#d00` (`~l.1482`) |
| `ctxt.clearTextCache()` | méthode | Vide le cache de mesure |

**Champs de `ChantContext` par domaine** (déclarations ~l.1071-1453, défauts ~l.1468-1668) :

- *Portée/lignes* : `staffLineCount` (4 ; header 2-5 via `applyHeader`), `minSpaceAboveStaff` (2 si), `minSpaceBelowStaff` (1 si), `spaceBetweenSystems` (1.5 si), `staffLineWeight`, `neumeLineWeight`, `dividerLineWeight`, `episemaLineWeight`, `minLedgerSeparation` (0), `ledgerLineHeuristic` (true), `extendLastSystemStaffLines` (sur `ChantScore`, true).
- *Espacements* : `intraNeumeSpacing` (si/2), `maxExtraSpaceInStaffIntervals` (0.5), `condensingTolerance` (0.3), `interSyllabicMultiplier` (2.5), `accidentalSpaceMultiplier` (2), `interVerbalMultiplier` (1), `neumeSpaceMultipliers` (`{"/0":0.5,"/!":1,"/":1,"//":2," ":2}`), `hyphenWidth`, `minLyricWordSpacing`.
- *Ruptures/custodes* : `eolCustos` (`"auto"`/`"manual"`), `clefVisibility` (`"visible"`/`"invisible"`/`"phantom"`), `lineBreaking` (`"greedy"`/`"optimal"`), `finalHyphenDemerits` (0), `minNotesLastLine` (0), `minSyllablesLastLine` (0), `useExtraTextOnly`, `startExtraTextOnlyFromFirst`.
- *Textes* : `textStyles` (tailles relatives à `setFont`), `textColor`, `baseTextStyle`, `fontStyleDictionary` (`b,i,u,ul,c,sc,tt,v,e`), `markupSymbolDictionary` (`*,_,^,%`), `specialCharProperties`, `specialCharMap`, `specials`, `asteriskProperties`, `plusProperties`, `textBeforeSpecialChar`, `textAfterSpecialChar`, `syllableConnector` (`"-"`), `fontLoadTimeout` (3000), `pixelRatio`, `textMeasuringStrategy`, `fontDictionary`, `getFontFilenameForProperties`, `setFontFamilyAttributes`, `defaultLanguage`, `lyricCentering` (`"vowel"`), `italicMeansElision` (true), `lyricTie` (`"space"`/`"undertie"`/`"overtie"`/`"doubletie"`), `repeatVerseNumbers` (true), `firstWordStyle`, `firstSyllableStyle`, `firstSyllableInitialStyle`, `translationCentering` (`"left"`), `defaultProtrusionFactor` (1), `modeNumberSystem` (`"roman-majuscule"`), `mergeAnnotationWithTextLeft`.
- *Lettrine* : `dropCapLines` (1), `dropCapPosition`, `dropCapAnchor`.
- *NABC* : `nabcLines`, `lyricLines`, `nabcFonts` ([]), `nabcSize`, `nabcAlignment` (`"full"`), `nabcVisibility`.
- *Couleurs* : `neumeLineColor` (`#000`), `staffLineColor` (`#000`), `dividerLineColor` (`#000`), `negativeFillColor` (`#fff`), `rubricColor` (`#d00`), `textColor` (`#000`).
- *Divers* : `inclinatumLeaning` (true), `glyphPunctumWidth` (100), `glyphPunctumHeight` (123.438), `glyphMultiplier`, `glyphScaling` (1/16), `staffInterval`, `drawGuides` (false), `drawDebuggingBounds` (true), `editable`, `autoColor`, `defIdPrefix`.

**`ChantScore` / API de partition** (`src/Exsurge.Chant.ts`) : `updateNotations(ctxt)`, `performLayout(ctxt, cb)`, `performLayoutAsync(ctxt, cb)`, `layoutChantLines(ctxt, width, cb?)`, `paginate(height, firstPageHeight?)`, `createSvg`, `createSvgNode`, `createSvgTree(ctxt, zoom?)`, `createSvgForEachLine`, `createSvgNodeForEachLine`, `getPlaybackPitches()`, `staffLineCount`, `annotation`, `titles`, `useDropCap`, `language`, `pages`.

**En-têtes gabc appliqués** (`Gabc.applyHeader`, `src/Exsurge.Gabc.ts` ~l.1894-1965) : `annotation` (2 max), `mode`/`mode-modifier`/`mode-differentia`, `staff-lines` (2-5), `language`, `nabc-lines`, `lyric-line`, options legacy `initial-style`, `centering-scheme`.

**Instructions de decoration lues par le parseur** (extrait, `Exsurge.Gabc.ts`) : `[ob:…]` accolades avec longueurs TeX, `[us:…]` slurs fixes (largeur/hauteur TeX), `[oh:…]`/`[uh:…]` tuning d'épiséma, `[oll:…]`/`[ull:…]` et lignes de ledger personnalisées, `[nv:…]`/`[nh:…]` nudge, `[nc:…]` etc. — valeurs converties par `texLengthToStaffIntervals()`.

---

## 5. Tableau principal de correspondance

### 5.0 Lecture du tableau

Catégories : **Équivalente** / **Très proche** / **Partiellement similaire** / **Éloignée** / **Sans équivalent JS** / **Sans équivalent TeX** / **À vérifier**. Les notes suivent la grille du §2.3.

### 5.1 Dimensionnement et échelle

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Taille générale de la portée | `\grechangestaffsize{n}` (entier, défaut 17, facteur n/17 sur toutes les distances scalables) | `ctxt.setStaffHeight(h, glyphMultiplier=1)` / `ctxt.setGlyphScaling(s, m)` | Partiellement similaire | **50** | TeX : facteur relatif entier, toutes distances scalables suivent. JS : taille absolue en unités SVG (`staffInterval = 100·h/600 = h/6` pour 4 lignes) ; `glyphMultiplier` n'agit que sur les glyphes, pas sur les distances. Pas de facteur « toutes distances scalables » : changer `setStaffHeight` re-clé bien `staffInterval`, mais les champs multiplicateurs (`interSyllabicMultiplier`…) sont relatifs à `intraNeumeSpacing` donc suivent ; les tailles de texte ne suivent pas. | TeX : `ANALYSE_GREGORIOTEX.md` §1 ; JS : `Exsurge.Drawing.ts` ~l.2022-2056 | Ajouter un équivalent « facteur » : `ctxt.staffSizeFactor` ou accepter `setStaffHeight` exprimé en facteur 17. Documenter que `staffHeight` = hauteur totale des lignes pour 4 lignes seulement. |
| Épaisseur des lignes de portée | `\grechangestafflinethickness{n}` (entier, scalable ou non) | `ctxt.staffLineWeight` (calculé `ceil(5·si/8)/5`, pas de setter dédié) ; `neumeLineWeight`, `dividerLineWeight`, `episemaLineWeight` modifiables après `setGlyphScaling` mais sont **recalculés** à chaque appel | Partiellement similaire | **30** | TeX expose un paramètre entier dédié, possiblement non-scalable. JS dérive l'épaisseur de `staffInterval` ; un réglage manuel est écrasé par `setGlyphScaling`. | `Exsurge.Drawing.ts` ~l.2033-2036 | Ajouter `ctxt.staffLineThicknessFactor` ou permettre un override persistant ; aligner la formule sur `stafflinefactor` TeX. |
| Taille de police du texte | — (police du document TeX + `\grechangestyle`) | `ctxt.setFont(family, size)` ; tailles relatives par `textStyles` | Sans équivalent TeX (mécanisme différent) | **—** | TeX utilise la fonte du document ; JS a une fonte et une taille de base dédiées. | `Exsurge.Drawing.ts` ~l.1480 | Conserver ; documenter le mapping taille px ↔ taille TeX. |

### 5.2 Distances nommées et espacements

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Espace entre glyphes d'un même élément | `interglyphspace` = 0.06927 cm ±0.00363 (scalable) | `intraNeumeSpacing = staffInterval/2` (unité de base, non réglable directement) ; pas de distance « inter-glyphes » dédiée | Partiellement similaire | **35** | TeX : dimension absolue en cm, extensible. JS : `intraNeumeSpacing` est une **unité** à laquelle les autres espacements sont multipliés ; sa valeur suit `staffInterval`. Ordre de grandeur : à `staffInterval ≈ 6.25` (défaut), `intraNeumeSpacing ≈ 3.125` unités ≈ 33 px à 96 dpi ? Non : ≈ 3.125 user units. 1 cm TeX ≈ 6.96 intervalles de portée Gregorio (voir §7) — les deux échelles ne sont pas comparables sans conversion. | `Exsurge.Drawing.ts` ~l.2038 ; `texLengths.ts` | Centraliser : exprimer les distances JS en intervalles de portée et fournir des alias TeX (`interglyphspace` → champ nommé). |
| Espace entre éléments / notes | `interelementspace` 0.06927 cm ; `largerspace` 0.10938 cm ; `halfspace` 0.03463 cm ; `glyphspace` 0.21877 cm ; `zerowidthspace` 0 ; `interglyphspace` 0.06927 cm ( **résolu dans le code source** : voir ci-dessous) | `neumeSpaceMultipliers` = `{ "/0":0.5, "/!":1, "/":1, "//":2, " ":2 }` × `intraNeumeSpacing` | Très proche (par fonction) | **55→80** | **Mapping vérifié dans `gabc-notes-determination.l` + `gregoriotex-main.tex`** : `/0`→`SP_HALF_SPACE`→`\GreEndOfGlyph{22}`→`halfspace` ; `/!`→`SP_INTERGLYPH_SPACE`→`\GreEndOfGlyph{0}`→`interglyphspace` ; `/`→`SP_NEUMATIC_CUT`→`\GreEndOfElement{0}`→`interelementspace` ; `//`→`SP_LARGER_SPACE`→`\GreEndOfElement{1}`→`largerspace` ; ` `→`SP_GLYPH_SPACE`→`\GreEndOfElement{2}`→`glyphspace` ; `/[n]`→`interelementspace`×n. Les variantes `!`-préfixées (no-break) n'existent pas côté JS. Défauts JS en multiplicateurs de `intraNeumeSpacing` (≈0,5 si) : `/0`≈0,48 · `/!`≈0,96 · `/`≈0,96 · `//`≈1,52 · ` `≈3,05 — les défauts JS actuels (0,5/1/1/2/2) sont des approximations. | `Exsurge.Gabc.ts` ~l.529 (`NeumeSpace`) ; `Exsurge.Drawing.ts` ~l.1673 | **P4c résolu** : remplacer `neumeSpaceMultipliers` par les distances nommées (`halfspace`, `interglyphspace`, `interelementspace`, `largerspace`, `glyphspace`) via `ctxt.distances` — attention : ` ` passe de 2 à ~3,05 et `//` de 2 à ~1,52 → golden à mettre à jour |
| Espace entre syllabes / mots (notes) | `intersyllablespacenotes` 0.24 cm ; `interwordspacenotes` 0.27 cm (+variantes `@alteration`, `@euouae`) | `interSyllabicMultiplier` = 2.5 × `intraNeumeSpacing` ; `interVerbalMultiplier` = 1 × `intraNeumeSpacing` | Partiellement similaire | **45** | Même fonction (espace mini entre notes de syllabes/mots) ; TeX distingue les variantes alteration/euouae, JS non. Unités différentes (cm vs multiple de `intraNeumeSpacing`). | `Exsurge.Drawing.ts` ~l.1627-1633 | Ajouter les variantes ou documenter l'écart ; exprimer en intervalles. |
| Espace entre mots (texte) | `interwordspacetext` = 1 ex (+variantes) | `minLyricWordSpacing` = `minLyricWordSpacingRatio` × `hyphenWidth` (dérivé de la police) | Éloignée | **30** | TeX : dimension fixe ; JS : espace dérivé de la largeur du glyphe « - » de la police lyrique. Objectif proche (éviter la collision de mots) mais méthode très différente. | `Exsurge.Drawing.ts` ~l.2001-2020 | Investiguer : l'approche JS est plus robuste typographiquement ; documenter comme écart assumé ou ajouter un plancher en intervalles. |
| Distance avant altération | `beforealterationspaces` 0.1 cm ; `alterationspace` 0.07747 cm ; `clefflatspace` 0.05469 cm ; `alterationadjustmentbar` 0.07 cm ; `accidentalSpaceMultiplier` JS = 2 × `intraNeumeSpacing` | `accidentalSpaceMultiplier` (2) | Partiellement similaire | **40** | Même fonction (espace autour des altérations) ; TeX a 4 distances distinctes (avant ligne, glyphe, après clé, après barre), JS un seul multiplicateur. | `Exsurge.Drawing.ts` ~l.1630 | Ajouter des champs distincts `beforeAlterationSpace`, `alterationSpace`, etc. |
| Espace après clé de début / changement de clé | `spaceafterlineclef` 0.27345 cm, `shortspaceafterlineclef`, `afterclefnospace`, `noclefspace` 0.1 cm, `clefchangespace` 0.27345 cm | Pas de champ dédié : la clef est une notation parmi d'autres, espacée par les règles générales | Sans équivalent JS (partiel) | **20** | TeX a 5 distances spécifiques aux clefs, dont une variante « short » selon l'éloignement vertical. JS ne paramètre pas l'espace clef→note. | `ANALYSE_GREGORIOTEX.md` §3 ; `Exsurge.Chant.Signs.ts` | Ajouter des champs `spaceAfterLineClef`, `clefChangeSpace`, etc. |
| Espace avant custodes | `spacebeforeinlinecustos` 0.10938 cm ; `spacebeforeeolcustos` 0.3 cm (6.x : 0.23) | Pas de champ dédié trouvé (custos = notation ordinaire) | Sans équivalent JS | **15** | TeX distingue custos en ligne / fin de ligne. | `ANALYSE_GREGORIOTEX.md` §3 ; `Exsurge.Chant.Signs.ts` | Ajouter. |
| Largeurs de lignes supplémentaires / custos | `additionallineswidth` 0.14584 cm ; `additionalcustoslineswidth` 0.09114 cm | Non déterminé : les lignes de ledger sont dessinées par `ledgerLines.ts`/`Markings` ; aucune constante nommée trouvée | À vérifier | **25** | Le code JS calcule probablement des largeurs fixes en fractions de `staffInterval` ; à vérifier ligne à ligne. | `src/ledgerLines.ts`, `Exsurge.Chant.Markings.ts` | Investiguer puis ajouter si nécessaire. |
| Marges haut/bas de portée | `spaceabovelines` 0.45576 cm ; `spacebeneathtext` 0 ; `spacelinestext` 0.60617 cm ; `abovelinestextraise` −0.1 cm ; `abovelinestextheight` 0.3 cm ; `translationheight` 0.5 cm ; **`\grechangenextscorelinedim`** pour ces 3-là par ligne | `minSpaceAboveStaff` = 2 si ; `minSpaceBelowStaff` = 1 si ; `spaceBetweenSystems` = 1.5 si ; tailles de texte en `textStyles` | Partiellement similaire | **45** | JS couvre « espace mini au-dessus/dessous » en multiples de `staffInterval`, sans variante par ligne ni dimensions texte séparées. TeX distingue espace au-dessus des lignes, entre lignes et texte, sous le texte, hauteur de traduction. | `Exsurge.Drawing.ts` ~l.1544-1546 ; `Exsurge.Chant.ChantLine.ts` ; `ANALYSE_GREGORIOTEX.md` §2-3 | Ajouter `spaceAboveLines`, `spaceLinesText`, `spaceBeneathText`, `translationHeight` en intervalles + équivalent de `changenextscorelinedim`. |
| Espaces autour des barres | **44 distances `bar@*`** dans `gsp-default.tex` v6.2.0 (`bar@virgula`…`bar@finalis` × `@short`/`@standalone@text`/`@standalone@notext`, ~0,12-0,29 cm + `bar@rubber`) ; `bar@finalfinalis` ; `spacearoundclefbars` 0,03645 cm ; `textbartextspace` 0,24611 cm (ancien algorithme) ; `notebarspace` 0,31903 cm ; `maxbaroffsettextleft/right` (+`@nobar`/`@eol`) ; `interwordspacetext@bars*` ; `alterationadjustmentbar` ; `\gresetbarspacing{new\|old}` ; `\gresetshiftaftermora` | `neumeSpaceMultipliers` + `dividerLineWeight` + `notebarspace`/`divisioFinalisSeparation` (liés en P4a) ; pas de distances nommées par type de barre ; pas d'alternance ancien/nouvel algorithme | Partiellement similaire | **35** | TeX a 44 distances de barres et 2 algorithmes (ancien : `bar@*`+`textbartextspace` ; nouveau : `bar@*standalone*`+`maxbaroffset*`). JS place les `Divider` avec les espacements génériques. | `Exsurge.Chant.Signs.ts` ; `tex/gregoriotex-gsp-default.tex` l.212-305 | Inventaire exact des 44 `bar@*` fait — les ajouter au registre `GREGORIO_SPACES` est mécanique ; le mapping vers le placement JS des barres reste à étudier |
| Espaces spécifiques notes | `bitrivirspace`, `bitristrospace` ; **30 distances `punctuminclinatum*`/`ascending*`/`upright*`/`descending*inclinatum*`** (insertes automatiquement par `\gre@get@spaceskip` cas 3-26, pas par des codes gabc) ; `moraadjustment(+bar)` 0,05 cm, `spacebeforesigns` 0,05 cm, `spaceaftersigns` 0,08203 cm (espacements **horizontaux** autour du punctum mora — `tex/gregoriotex-signs.tex` l.2098-2135) ; `line/space/spaceamonepes/lineporrectus/spaceporrectuspunctummorashift` (idem, kern horizontal) ; `maximumspacewithoutdash`, `noteadditionalspacelinestext`, `raresignshift`, `bracketupshift/downshift` | Multiplicateurs génériques ; `episemaTuningShifts` (5 constantes **déjà dérivées** des dims TeX `*hepisema*shift`, `Markings.ts` l.121) ; offsets verticaux mora/ictus composites ; pas de champs nommés pour le reste | Partiellement similaire | **10-20→35** | Les shifts `punctummora*` TeX sont des **kern horizontaux** (décalage de syllabe), pas des offsets verticaux — les offsets JS ±0,75/1,75/0,25 si du mora sont la position verticale du signe (`\raise\gre@dimen@glyphraisevalue` côté TeX, mécanisme différent). Les 30 shifts d'inclinata sont des espacements automatiques autour de glyphes spéciaux : exsurge a `InclinatumGlyphTurn`/`porrectusGlyphCode` qui couvrent partiellement le cas. | `tex/gregoriotex-signs.tex`, `gregoriotex-main.tex` (`\gre@get@spaceskip`) ; `Exsurge.Chant.Markings.ts`, `Neumes.ts` | Priorité basse ; le registre peut absorber les 30+ dims manquantes sans les lier (documenter) |
| Déplacement vertical de signes | `choralsigndownshift`/`upshift`, `overslurshift`/`underslurshift` (0,05/0,01 cm — **hausse** du slur, `gregoriotex-spaces.tex` l.809-811), `*hepisema*shift` (7 : `hepisemamiddleshift`, `over/underhepisema{low,high}shift`), `vepisema*shift` (2), `linepunctummorashift`/`spacepunctummorashift`/… (5), `raresignshift`, `braceshift`, `curlybraceaccentusshift`, `clivisalignmentmin`, `initialraise` | Slur `shift` par marque `[us:oN…]` ; `tuning.nudge` (longueur TeX) pour épiséma ; `episemaTuningShifts` = 5 constantes **déjà calculées depuis les dims TeX** (`Markings.ts` l.116-121 : `hepisemamiddleshift` 0,07206 cm etc., conversion « 70/157,5 unités de fonte ») ; offsets mora/ictus/choral composites ; pas de champs nommés | Partiellement similaire | **40→55** | Précisions du code source : `overslurshift`/`underslurshift` sont des **hausses** (`\advance\gre@dimen@glyphraisevalue`) alors que JS fusionne position d'accroche + décalage (`staffPosition + 0.904/-1.375`) ; `choralsign*shift` idem (raise du glyphe, `spaces.tex` l.791-802) ; les `*hepisema*shift` sont déjà reflétés dans `episemaTuningShifts` (liaison registre possible avec écart documenté car conversion fonte≠si directe) ; `*punctummorashift` = kern **horizontal**, sans rapport avec les offsets verticaux JS. | `Exsurge.Gabc.ts` ~l.4418-4479 ; `Exsurge.Chant.Markings.ts` ~l.116-121,365 | Liaison partielle possible : `episemaTuningShifts` → registre (5 dims) ; slur/choral/moravertical = décomposition de constantes composites, à planifier |
| Justification de ligne (glue) | Dimensions `plus`/`minus` (rubber) sur presque toutes les distances ; `bar@rubber` = glue autour des barres ; coupures TeX avec pénalités | `maxExtraSpaceInStaffIntervals` = 0.5 (plafond d'extension) ; `lineBreaking` greedy/optimal ; `finalHyphenDemerits`, `condensingTolerance` = 0.3 (compression) | Partiellement similaire | **40** | TeX : glue continu avec priorités de coupure. JS : justification bornée par un plafond + algorithme de rupture de lignes. Sémantique proche (étirer sans dépasser) mais pas de glue par dimension. | `Exsurge.Drawing.ts` ~l.1554, 1663-1668 ; `Exsurge.Chant.LineBreaking.ts` ; `ANALYSE_GREGORIOTEX.md` §2.2.4 | Documenter l'écart ; si parité recherchée, introduire des bornes min/plus/moins par distance. |
| Mécanisme générique de distances | `\grecreatedim` / `\grechangedim` / `\grescaledim` / `\grechangecount` / `\greloadspaceconf` / `\greconffactor` | Aucun registre ; champs directs | Sans équivalent JS | **5** | Toute la mécanique « dimension nommée + flag scalable + fichier de config » est absente. | `ANALYSE_GREGORIOTEX.md` §2 | Créer un `DistanceRegistry` (§10). |

### 5.3 Couleurs et styles

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Couleur des lignes de portée | `\gresetlinecolor{nom}` (défaut noir) ; `\grechangestyle{normalstafflines}{…}` | `ctxt.staffLineColor` = `"#000"` (attribut SVG `stroke`) | Très proche | **70** | Même effet ; TeX prend un **nom** de couleur xcolor, JS une chaîne CSS. TeX permet aussi de changer le style complet via `\grechangestyle`. | `Exsurge.Drawing.ts` ~l.1560, 880 ; `ANALYSE_GREGORIOTEX.md` §4 | Accepter les noms de couleurs TeX/xcolor comme alias des chaînes CSS ; ajouter un style complet par élément. |
| Couleur de fond / masque | `grebackgroundcolor` = blanc | `ctxt.negativeFillColor` = `"#fff"` | Équivalente (fonction) | **75** | Même rôle (remplir les contre-espaces des glyphes) ; noms différents, formats différents (nom TeX vs CSS). | `Exsurge.Drawing.ts` ~l.1562-1568 | Aligner le nom (`backgroundColor`/`greBackgroundColor`) et accepter les deux formats. |
| Couleur des glyphes / traits / barres | `gregoriocolor` pour `<c></c>` et NABC ; styles `\grechangestyle` pour le reste | `ctxt.neumeLineColor` (`#000`), `ctxt.dividerLineColor` (`#000`) ; `ctxt.rubricColor` (`#d00`) pour les rubriques | Partiellement similaire | **55** | TeX colore via `gregoriocolor` (texte `<c>`) et `\grechangestyle` par élément ; JS a une couleur « traits » unique pour glyphes+neumes+custodes+barres ? (à vérifier : `dividerLineColor` existe séparément, `neumeLineColor` pour le reste) + `rubricColor`. Défauts différents : `RGB 229,53,44` (≈`#e5352c`) vs `#d00`. | `Exsurge.Drawing.ts` ~l.1482-1487, 1559-1561 | Aligner les défauts sur `gregoriocolor` ; clarifier la granularité (un seul `neumeLineColor` vs styles par élément TeX). |
| Style du texte (gras, italique, taille, couleur par type) | `\grechangestyle{abovelinestext\|translation\|annotation\|commentary\|elision\|firstsyllable\|initial\|modedifferentia\|mode*\|nabc\|…}{code TeX}` | `ctxt.textStyles.<type>` (size, font, color, align, prefix…) ; `baseTextStyle`, `fontStyleDictionary`, `markupSymbolDictionary` | Très proche | **65** | Même famille d'éléments stylables ; TeX exécute du code arbitraire, JS des propriétés CSS structurées. `firstsyllable`/`initial` TeX ↔ `firstWordStyle`/`firstSyllableStyle`/`firstSyllableInitialStyle` JS. | `Exsurge.Drawing.ts` ~l.260-365, 1338-1347, 1514-1531 | Conserver le modèle JS (plus sûr) ; établir une table de correspondance des noms d'éléments. |
| Visibilité des lignes de portée | `\gresetlines{visible\|invisible\|phantom\|hphantom}` + `\gresetlinesbehindpunctumcavum`/`\gresetlinesbehindalteration` | Pas de toggle trouvé ; `staffLineCount` pilote le nombre de lignes (0 = aucune ligne, boucle vide — comportement non garanti) ; `staffLineColor` peut masquer visuellement | Sans équivalent JS | **10** | Aucun équivalent fonctionnel propre. `staffLineCount=0` n'est pas documenté/testé comme « invisible ». | `Exsurge.Chant.ChantLine.ts` ~l.788-795, 872-885 ; `ANALYSE_GREGORIOTEX.md` §5 | Ajouter `ctxt.staffLineVisibility` (`visible`/`invisible`/`phantom`) calqué sur TeX. |
| Impression des notes / signes | `\gresetnotes`, `\greprintsigns{signe}{enable\|disable}` | Pas d'équivalent trouvé | Sans équivalent JS | **5** | — | `ANALYSE_GREGORIOTEX.md` §5 | À étudier selon besoin (brouillons). |

### 5.4 Clés, custodes, rupture de ligne

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Visibilité des clefs | `\gresetclef` | `ctxt.clefVisibility` = `"visible"`/`"invisible"`/`"phantom"` | Très proche | **80** | TeX : probablement on/off ; JS a 3 états. | `Exsurge.Drawing.ts` ~l.1570 ; `Exsurge.Chant.Signs.ts` | Ajouter `phantom` côté TeX ou documenter l'écart. |
| Custos de fin de ligne | `\greseteolcustos`, `\greseteolcustosbeforeeuouae`, `\gresetcustosalteration`, `\greseteolshifts`, `\gresetbolshifts` | `ctxt.eolCustos` = `"auto"`/`"manual"` ; `Custos.automaticStaffPosition` | Très proche | **75** | JS couvre auto/manual ; TeX a des réglages fins supplémentaires (avant euouae, altération, shifts). | `Exsurge.Drawing.ts` ~l.1665 ; `Exsurge.Chant.Signs.ts` ~l.55-65 | Ajouter les variantes manquantes. |
| Prolongation des lignes de la dernière portée | `\gresetlastline` | `score.extendLastSystemStaffLines` (défaut true) | Équivalente (fonction) | **75** | Sens peut-être inversé (à vérifier : TeX `\gresetlastline` prolonge ou non ?). | `ANALYSE_GREGORIOTEX.md` §5 ; `Exsurge.Chant.ts` | Vérifier la sémantique TeX exacte. |
| Rupture de ligne : EUOUAE, traduction, syllabes insécables | `\gresetbreakbeforeeuouae`, `\gresetbreakineuouae`, `\gresetbreakintranslation`, `\gresetunbreakablesyllablenotes{3}`, `\gresetunisonbreakbehavior`, `\gresetgabcforcecenters` | `lineBreaking` (`greedy`/`optimal`), `minNotesLastLine`, `minSyllablesLastLine`, `useExtraTextOnly`, `startExtraTextOnlyFromFirst` | Partiellement similaire | **45** | Les concepts EUOUAE/traduction existent dans le parseur gabc (`<eu>`, `<nlba>`) mais pas de toggles TeX fins ; JS a en plus un mode « optimal » global. | `Exsurge.Drawing.ts` ~l.1667 ; `Exsurge.Chant.LineBreaking.ts` ; `docs/gregorio-feature-gap.md` §9-12 | Ajouter les toggles manquants ; documenter `optimal` comme sur-ensemble. |
| Alignement du clivis | `\gresetclivisalignment` + `clivisalignmentmin` 0.3 cm | Non déterminé (le clivis est un neume fixe) | Sans équivalent JS | **10** | — | `ANALYSE_GREGORIOTEX.md` §5 | Investiguer si le placement du clivis est paramétrable en JS. |

### 5.5 Textes, annotations, initiales

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Annotation / mode / commentaire | `\greannotation`, `\grecommentary`, `\greillumination` ; en-têtes gabc `annotation`, `mode`, `commentary` | `score.annotation` / `Annotations` ; `Gabc.applyHeader` applique `annotation`, `mode`, `mode-modifier`, `mode-differentia` | Très proche | **70** | TeX : commandes par occurrence ; JS : objet `Annotation(s)` + en-têtes. `modeNumberSystem` existe des deux côtés. | `Exsurge.Gabc.ts` ~l.1876-1923 ; `Exsurge.Titles.ts` | Conserver ; documenter le mapping. |
| Centrage des lyrics | `\gresetlyriccentering`, `\gresetgabcforcecenters` | `ctxt.lyricCentering` = `"vowel"`/`"syllable"`/`"firstletter"` ; `language.*.syllabify` | Très proche | **75** | Valeurs enum JS plus typées ; TeX a un forçage gabc en plus. | `Exsurge.Drawing.ts` ~l.1577 ; `Exsurge.Text.ts` | Ajouter `gabcForceCenters` si nécessaire. |
| Centrage traduction / annotation | `\gresettranslationcentering`, `\gresetannotationby`, `\gresetannotationvalign` | `ctxt.translationCentering` = `"left"`/`"center"` ; `mergeAnnotationWithTextLeft` | Très proche | **70** | — | `Exsurge.Drawing.ts` ~l.1584, 1928 | Ajouter `annotationBy`/`valign` si besoin. |
| Lettrine / initiale | `\gresetinitialposition`, `\gresetinitialanchor`, `\gresetinitiallines`, `\grebolshiftcleftype`, `afterinitialshift`/`beforeinitialshift`, `manualinitialwidth`, `initialraise`, `\gresetsyllablerewriting` | `score.useDropCap` ; `ctxt.dropCapLines` (1), `dropCapPosition`, `dropCapAnchor` ; `firstWordStyle`, `firstSyllableStyle`, `firstSyllableInitialStyle` | Partiellement similaire | **55** | JS a une lettrine (`DropCap`) avec position/ancre/lignes ; TeX a position/ancre/lignes + largeurs et shifts nommés. `initial-style` header legacy mappé sur `useDropCap`. | `Exsurge.Drawing.ts` ~l.1572-1574 ; `Exsurge.Chant.ts` ; `Exsurge.Gabc.ts` ~l.1885-1888 | Ajouter `manualInitialWidth`, `initialRaise`, shifts ; aligner les enums. |
| Numérotation du mode | `\gresetmodenumbersystem` | `ctxt.modeNumberSystem` = `"roman-majuscule"` (+ variantes) | Équivalente | **85** | Valeurs enum proches ; TeX : `arabic`/`roman`/etc. — mapping exact à vérifier. | `Exsurge.Drawing.ts` ~l.1571 | Aligner les noms de valeurs sur TeX. |
| Traits d'union / élisions / lyriques liés | `\gresethyphen`, `\gresetemptyfirstsyllablehyphen`, `\greseteolhyphen`, `\gresethyphenprotrusion{n}`, `\gresetprotrusionfactor`, `\gresetlyrictie` (6.x) | `syllableConnector` (`"-"`), `italicMeansElision` (true), `lyricTie` (`"space"`/`"undertie"`/`"overtie"`/`"doubletie"`), `defaultProtrusionFactor` (1) | Partiellement similaire | **60** | Même domaine ; TeX a plus de toggles (hyphen EOL, first-syllable, protrusion facteur). JS `lyricTie` couvre `~`. | `Exsurge.Drawing.ts` ~l.1579, 1585, 1612 | Ajouter les toggles manquants. |
| Titres / en-têtes de page | Commandes TeX du document (`\title`, en-têtes capturés via `\gresetheadercapture`) | `score.titles` (`Exsurge.Titles.ts`) : titre, sous-titre, texte gauche/droit | Sans équivalent TeX (domaine différent) | **—** | TeX délègue au document ; JS a une API dédiée. | `Exsurge.Titles.ts` | Conserver. |

### 5.6 Sources, glyphes, polices

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Police des neumes | `\gresetgregoriofont[op]{greciliae\|gregorio\|granapadano}`, `\gresetgregoriofontscaled` | `gregorio.gregorioFont` : 6 specs (3 fontes × `-op`) extraites des TTF en `src/gregorioFonts/` — glyphes simples seulement (~49/spec + tables hole/hollow) ; composites et glyphes JS inchangés | **Partiel** | **10** | Neumes composites (podatus/pes/torculus) et `\gresetglyphstyle` restent JS ; métriques de portée inchangées. | `src/gregorioFonts/` ; `tools/gregorio-fonts/` | Fait (P9) — parité approchée documentée. |
| Substitution de glyphes | `\grechangeglyph{glyphe}{police}{codepoint\|.variante}`, `\greresetglyph` | `gregorio.changeGlyph`/`resetGlyph`/`glyphSubstitutions` (`GlyphCode → GlyphCode`) | Proche | **5** | TeX nomme fonte+codepoint ; exsurge substitue un autre `GlyphCode`. | `Exsurge.Distances.ts` ; `Drawing.ts` `setGlyph` | Fait (P9). |
| Définition de symboles | `\gredefsymbol`, `\gredefsizedsymbol`, `\gredefbarredsymbol`, `\gresimpledefbarredsymbol`, `\grelatexsimpledefbarredsymbol` | Commandes greextra de `gregoriotex-symbols.tex` dans `<v>` (§6 de `docs/commandes.md`) ; définitions personnalisées absentes | Partiel | **5** | — | `greextraGlyphs.ts` ; `Drawing.ts` | Personnalisées restantes. |
| Notation ancienne (NABC) | `\gresetnabcfont{police}{taille pt}`, `\gresetnabcalignment`, `\gresetnabc` ; distances `nabcinterelementspace`/`nabclargerspace` | `ctxt.nabcFonts` ([0] dessus, [1] dessous), `nabcSize`, `nabcAlignment` (`"full"`/`"neume"`), `nabcVisibility` ; polices `exsurge-ts/nabc-gregall` etc. | Très proche | **80** | Même domaine ; JS charge des fontes de glyphes converties de Gregorio (OFL). | `Exsurge.Drawing.ts` ~l.1156-1183 ; `src/Exsurge.Nabc.ts` ; README | Aligner `nabcSize` (actuellement « équivalent 8 pt Gregorio ») et documenter. |
| Rendu des accolades | `\gresetbracerendering[type]{metapost\|font}`, `\grebarbracewidth` (.58879), `braceshift`, `curlybraceaccentusshift` | `Markings.BracePoint`/`Brace` avec formes fixes ; longueurs TeX via `[ob:…]` | Partiellement similaire | **40** | TeX permet de changer le moteur de rendu (Metapost vs fonte) ; JS a des formes SVG fixes + longueurs. | `Exsurge.Chant.Markings.ts` ~l.574+ ; `Exsurge.Gabc.ts` ~l.4351-4370 | Ajouter `braceWidth`/shifts si besoin. |

### 5.7 En-têtes et capture

| Fonctionnalité | Commande TeX | Commande JavaScript | Catégorie | Proximité | Écarts précis | Preuves | Recommandation |
|---|---|---|---|---|---|---|---|
| Capture des en-têtes gabc | `\gresetheadercapture`, `\grebeforeheaders`, `\greafterheaders` | `GabcHeader` parse `name: value;` ; `Gabc.applyHeader` applique un sous-ensemble ; `header.toString()` conserve les commentaires | Partiellement similaire | **50** | TeX capture pour injection dans le document ; JS expose l'en-tête comme objet et applique les champs connus. | `Exsurge.Gabc.ts` ~l.1870-1965 | Documenter la liste des en-têtes appliqués vs stockés. |
| Configuration d'espacements par projet | `\greloadspaceconf{id}`, `\greconffactor`, fichiers `gsp-*.tex` | Aucun | Sans équivalent JS | **5** | — | `ANALYSE_GREGORIOTEX.md` §2 | Voir §10 (registre de distances). |

---

## 6. Commandes sans équivalent

### 6.1 TeX sans équivalent JavaScript

| Commande TeX | Fonction | Statut en JS | Note |
|---|---|---|---|
| `\grechangenextscorelinedim{n}{…}` | Distance pour une ligne de score donnée | Absent | Nécessite un état « ligne courante » dans le layout |
| `\greloadspaceconf{id}` / `\greconffactor` | Fichiers de configuration d'espacements | Absent | — |
| `\grechangestafflinethickness{n}` | Épaisseur de ligne indépendante | Partiel (`staffLineWeight` calculé, non persistant) | — |
| `\gresetlines{visible\|invisible\|phantom}` (+3 variantes `behind…`) | Visibilité des lignes de portée | Absent (sauf `staffLineCount=0` non garanti) | — |
| `\gresetnotes`, `\greprintsigns` | Masquer notes/signes | Absent | — |
| `\grechangeglyph`, `\greresetglyph` | Substitution de glyphes | `gregorio.changeGlyph`/`resetGlyph` | Fait (P9) |
| `\gredefsymbol`, `\gredef*barredsymbol` | Définition de symboles | Partiel (greextra `<v>` ; personnalisées absentes) | — |
| `\gresetgregoriofont`, `\gresetgregoriofontscaled` | Choix de la fonte de neumes | `gregorio.gregorioFont` (partiel : glyphes simples) | `\gresetgregoriofontscaled` absent |
| `\gresetbarspacing`, `\gresetshiftaftermora` | Algorithme de placement des barres | Absent | — |
| `\gresetclivisalignment` | Alignement du clivis | Absent | — |
| `\gresetsyllablerewriting` | Réécriture des syllabes | Partiel (`language.*.syllabify` pour l'espagnol) | — |
| `\grechangestyle` (forme générale) | Tout code TeX sur un élément | Partiel (`textStyles` structurés) | Le caractère « code arbitraire » n'a pas d'équivalent |
| ~60 distances nommées `*shift`, `bar@*`, `*inclinatum*`, `*hepisema*`, `mora*`, `spacebefore*`… | Micro-réglages | Absentes en tant que champs nommés | Certaines fonctions existent via d'autres champs (nudge TeX, slur shift) |
| Sémantique glue `plus`/`minus` | Élongation/compression continue | Absent (plafonds + pénalités) | — |

### 6.2 JavaScript sans équivalent TeX

| Fonctionnalité JS | Détail | Équivalent TeX approchant |
|---|---|---|
| Clefs de sol, Chi-Rho | `(trebleN)`, `(xpN)` + variantes petites | Aucun (seulement C/F) |
| Offsets de position `0`/`9` | Positions intermédiaires dans un espace | Aucun |
| Hampes/ligatures sur inclinata | `G\|`, `G\|\|` | Aucun |
| Plusieurs lignes de lyrics | `Ky\|Chri(f)`, `lyric-line:` | Uniquement via code TeX manuel |
| Markup lyrique | `*gras*`, `_ital_`, `^couleur^`, `%smallcaps%`, `<u>`, `<font …>` | `\grechangestyle` + markup gabc limité (`<b>`, `<i>`…) |
| Lignes de texte seules supplémentaires | `text()` | — |
| Plusieurs `<alt>` par syllabe | — | Dernier seulement en TeX |
| Sorties SVG/DOM/arbre/canvas | `createSvg*`, `draw()` | PDF via TeX |
| Pagination | `paginate(height)` | Mécanisme de page TeX |
| Édition incrémentale | `Gabc.updateMappingsFromSource`, `score.updateNotations` | Aucun |
| Couleurs CSS directes | `staffLineColor`, `neumeLineColor`, … | Noms xcolor seulement |
| Pitch de lecture | `getPlaybackPitches()`, `note.pitch` | Aucun |
| Mesure de texte multi-stratégie | Canvas / SVG / OpenTypeJS | Mesures TeX natives |
| En-tête comme objet | `GabcHeader.toString()`, commentaires préservés | `\gresetheadercapture` (partiel) |

### 6.3 Absent des deux projets

- **Glissando / traits courbes arbitraires** entre notes (ni TeX ni JS n'exposent de courbe libre ; les slurs sont paramétrables mais pas les glissandi).
- **Polyphonie / plusieurs voix simultanées** sur une même portée (les `{}` « zero-width groups » sont gérés partiellement — voir `docs/gregorio-feature-gap.md` §10).
- **Images externes** dans la partition (TeX pourrait le faire via code arbitraire, mais aucune commande gregorio dédiée ; JS n'a rien).

### 6.4 Cas « à vérifier »

- `staffLineCount = 0` ou `1` : la boucle de dessin (`ChantLine.ts` ~l.788, 872) produirait 0 ou 1 ligne, mais les calculs de bounds (`Chant.ts` ~l.1507, `calculateHeightFromStaffPosition(count*2-1)`) n'ont pas été vérifiés pour ces valeurs. **Non déterminé.**
- `autoColor`, `condensingTolerance` : champs présents, effets exacts dispersés dans `Neumes.ts`/`Signs.ts` — inventaire non exhaustif.
- `\gresetlastline` : la correspondance avec `extendLastSystemStaffLines` suppose des sémantiques identiques ; le sens exact de la commande TeX n'a pas été revérifié dans le code TeX.

---

## 7. Comparaison des distances, unités et coordonnées

### 7.1 Côté TeX (GregorioTeX)

- **Unité interne** : points TeX. `1 sp` = plus petite unité ; `1 pt = 65536 sp` ; `1 cm ≈ 1864680 sp` (via `72.27/2.54`). Les distances nommées sont stockées comme **chaînes de dimensions** (`0.06927 cm plus 0.00363 cm minus 0.00363 cm`) — pas des registers TeX.
- **Facteur de taille** : `\grechangestaffsize{n}`, `n` entier défaut **17**. Toutes les dimensions « scalables » sont multipliées par `n/17` (`\gre@changedimenfactor`). `stafflineheight = 1500 sp × stafflinefactor` ; `interstafflinespace = (30000 + 1500) sp × facteur − 1500 sp × stafflinefactor`.
- **Référence des fichiers gsp** : `\greconffactor` (défaut 17) ; `\greloadspaceconf` re-met les valeurs à l'échelle du facteur courant.
- **Coordonnées** : boîtes TeX horizontales (largeurs en dimensions) ; la verticale est gérée par les positions de glyphes issues du gabc. Le point d'origine est celui de TeX (baseline, x vers la droite, y vers le haut dans le repère TeX).
- **Verre** : `plus`/`minus` = glue ; la justification est celle du paragraphe TeX (badness, pénalités de coupure via `\grechangecount`).

### 7.2 Côté JavaScript (exsurge)

- **Unité interne** : unités utilisateur SVG (≈ px CSS à `pixelRatio = 1`). Pas d'unité « cm » ni « pt » exposée pour les distances de mise en page.
- **Unité de référence** : `staffInterval` = distance entre deux lignes de portée.
  - `glyphPunctumWidth = 100` (largeur du `PunctumQuadratum` dans `Glyphs.ts`) ;
  - `setStaffHeight(h)` → `glyphScaling = h/600` → `staffInterval = 100 × h/600 = h/6` ;
  - pour une portée à 4 lignes, les lignes sont à `y = staffInterval × i` avec `i ∈ {-7,-5,-3,-1}` → hauteur totale = `6 × staffInterval = staffHeight`. **`staffHeight` = hauteur des lignes pour 4 lignes**, pas une hauteur de portée générale.
- **Axe vertical** : `y = -staffPosition × staffInterval` (`calculateHeightFromStaffPosition`, `Exsurge.Drawing.ts` ~l.2058) ; `staffPosition` impair = ligne, pair = espace ; le SVG a `y` vers le bas, d'où le signe moins. Les notes au-dessus de la portée ont des positions plus négatives.
- **Unité de base des espacements** : `intraNeumeSpacing = staffInterval / 2`. Les distances fines sont des **multiplicateurs** : `neumeSpaceMultipliers` (× `intraNeumeSpacing`), `interSyllabicMultiplier` (2.5), `accidentalSpaceMultiplier` (2), `interVerbalMultiplier` (1), `maxExtraSpaceInStaffIntervals` (0.5 si), `minSpaceAboveStaff` (2 si), `minSpaceBelowStaff` (1 si), `spaceBetweenSystems` (1.5 si).
- **Conversion TeX → JS** : `texLengthToStaffIntervals(length)` (`src/texLengths.ts`) convertit une chaîne `"<nombre> <unité TeX> [plus …] [minus …]"` en **intervalles de portée à la taille Gregorio par défaut (facteur 17)** :

  ```
  staffInterval_gregorio_défaut = (30000 sp + 1500 sp) × 17 / 2 = 267 750 sp
  valeur_intervalles = (nombre × texUnits[unité]) / 267750
  ```

  Les consommateurs multiplient ensuite par le `staffInterval` **courant** (ex. `tuning.nudge * ctxt.staffInterval`, `Exsurge.Chant.Markings.ts` ~l.365) — donc une longueur TeX est interprétée comme un nombre d'intervalles à la taille par défaut puis remise à l'échelle par la taille courante (comportement « scalable »).

### 7.3 Exemple numérique vérifiable

Pour `setStaffHeight(90)` (4 lignes) : `glyphScaling = 90/600 = 0.15`, `staffInterval = 100 × 0.15 = 15` unités SVG ; hauteur totale des lignes = `6 × 15 = 90`. ✔

Pour une instruction gabc `[us:o1=1cm;0.5cm]` (slur fixe, `Exsurge.Gabc.ts` ~l.4426) : `1 cm = 65536 × 72.27/2.54 ≈ 1 864 680 sp` → `1864680/267750 ≈ 6.96` intervalles. La hauteur `0.5 cm ≈ 3.48` intervalles. Ces valeurs sont ensuite multipliées par le `staffInterval` courant.

Côté TeX, `spaceabovelines` défaut = `0.45576 cm ≈ 849 600 sp`. À facteur 17, l'`interstafflinespace` ≈ `(30000+1500)×17 − 1500×17 = 510 000 sp` ; l'espace au-dessus des lignes vaut ≈ 1.67 interlignes. Côté JS, `minSpaceAboveStaff = 2` **intervalles** = 1 interligne (puisque `staffInterval` = demi-distance entre lignes). L'ordre de grandeur est cohérent, mais la comparaison fine exige la conversion du §7.2 — non tranchée sans exécution.

> **Précaution** : les comparaisons numériques directes entre `gsp-default.tex` et les multiplicateurs JS ne sont pas établies ; il faut une conversion via `texLengthToStaffIntervals` puis comparaison avec les ratios `staffInterval`/`intraNeumeSpacing`. C'est un point du plan (§11).

### 7.4 Convention cible recommandée

1. **Unité interne unique** : `staffInterval` (distance entre deux lignes de portée), comme aujourd'hui.
2. **Entrées** : accepter (a) les nombres sans unité = intervalles de portée ; (b) les chaînes TeX via `texLengthToStaffIntervals` ; (c) optionnellement `px`/`pt`/`cm`/`mm` convertis en intervalles à la taille courante.
3. **Références** : toutes les distances nommées exprimées en intervalles de portée (float), avec un registre central (§10).
4. **Échelle** : un seul facteur de taille (`staffHeight`/`setGlyphScaling`) ; les distances scalables en sont dérivées, les « fixed » restent en unités absolues (comme TeX).

---

## 8. Comparaison de la gestion des couleurs

### 8.1 Faits relevés

| Aspect | GregorioTeX | exsurge (JS) |
|---|---|---|
| Noms des paramètres | `gregoriocolor`, `grebackgroundcolor`, `\gresetlinecolor{nom}`, `\grechangestyle{élément}{code}` | `neumeLineColor`, `staffLineColor`, `dividerLineColor`, `negativeFillColor`, `rubricColor`, `textColor`, `textStyles.*.color`, `specialCharProperties.fill`, `asteriskProperties`, `plusProperties` |
| Formats acceptés | Noms de couleurs xcolor / `\definecolor` (LaTeX) ou `\color{nom}` (PlainTeX) ; code TeX arbitraire dans `\grechangestyle` | Chaînes de couleur CSS (`#rgb`, `#rrggbb`, nommées CSS, `rgb()`) passées aux attributs SVG `fill`/`stroke` et au CSS généré |
| Défauts | `gregoriocolor` = `RGB 229,53,44` ; `grebackgroundcolor` = blanc ; `\gresetlinecolor` = noir ; styles par défaut TeX | `neumeLineColor`/`staffLineColor`/`dividerLineColor`/`textColor` = `#000` ; `negativeFillColor` = `#fff` ; `rubricColor` = `#d00` |
| Portée des couleurs | Par élément via `\grechangestyle` ; globale via couleurs nommées | Par famille d'éléments via champs `ChantContext` ; par type de texte via `textStyles` ; par balise gabc via `fontStyleDictionary`/`markupSymbolDictionary` |
| Représentation SVG | PDF (couleur device/RGB TeX) | Attributs `fill`/`stroke` sur shapes ; `<style>` scoped `svg.Exsurge .class{fill;color;font-family;font-size}` pour les textes ; `negativeFillColor` requis pour les `<use>` (le CSS n'atteint pas le shadow DOM) |
| Éléments couverts | Lignes de portée, glyphes, barres, custodes, texte (abovelinestext, lyrics, traduction, annotation, commentary, mode, initial, elision, nabc…) | Lignes de portée (`staffLineColor`), glyphes+traits (`neumeLineColor`), barres (`dividerLineColor`), contre-espaces (`negativeFillColor`), rubriques (`rubricColor`), textes (`textColor` + `textStyles`) |

### 8.2 Écarts et risques

- **Défaut rubrique différent** : TeX `RGB 229,53,44` (rouge orangé) vs JS `#d00` (rouge pur). À aligner si parité visuelle recherchée.
- **Pas de nommage TeX** : un utilisateur qui connaît `gregoriocolor` ne peut pas l'utiliser tel quel en JS.
- **`negativeFillColor`** : équivalent fonctionnel de `grebackgroundcolor`, mais sémantiquement c'est la couleur du *fond*, pas du glyphe — à documenter.
- **`\grechangestyle` code arbitraire** : pas d'équivalent JS ; `textStyles` couvre les propriétés utiles mais pas l'imprévu.

### 8.3 Convention commune recommandée (recommandation, non implémentée)

1. Accepter les **noms de couleurs TeX/xcolor courants** (`gregoriocolor`, `grebackgroundcolor`, `black`, `red`, `RGB r,g,b`, `rgb(r,g,b)`) en plus des chaînes CSS, via un module de résolution `resolveColor()`.
2. Aligner les **défauts** sur `gsp-default.tex` / `gregoriocolor` : `rubricColor = #e5352c` (ou garder `#d00` si choix produit — à trancher).
3. Exposer un **style par élément** analogue à `\grechangestyle` : `ctxt.elementStyles = { staffLines: {}, neumes: {}, dividers: {}, abovelinestext: {}, lyrics: {}, translation: {}, annotation: {}, commentary: {}, elision: {}, firstsyllable: {}, initial: {}, mode: {}, nabc: {} }` fusionné avec les champs historiques (priorité : style élément > champ historique > défaut).
4. Documenter que `negativeFillColor` ≡ `grebackgroundcolor` et `staffLineColor` ≡ `\gresetlinecolor`.

---

## 9. Remarques et risques

**Faits**

- exsurge (TexSurge) est déjà partiellement aligné sur Gregorio : `texLengths.ts` convertit les longueurs TeX des instructions gabc ; `docs/gregorio-feature-gap.md` mesure l'écart gabc par rendu ; `nabc-*` sont des fontes converties de Gregorio sous OFL.
- `Gabc.applyHeader` applique désormais `annotation`, `mode`, `staff-lines`, `language` — l'écart documenté dans `docs/gregorio-feature-gap.md` §1 (écrit à un commit antérieur) est **corrigé dans le code actuel**.
- Les défauts JS des espacements (`2.5`, `2`, `1`, `0.5`, `2`, `1`, `1.5` intervalles) ne sont pas dérivés des valeurs `gsp-default.tex` ; aucune table de correspondance n'existe.

**Hypothèses**

- `staffLineCount = 0` ou `1` produit probablement 0 ou 1 ligne de portée, mais les bounds/pagination n'ont pas été vérifiés — **à tester avant de l'exposer** comme équivalent de `\gresetlines{invisible}`.
- Les largeurs de barres JS sont probablement des fractions de `staffInterval` codées en dur dans `Exsurge.Chant.Signs.ts` — non vérifié ligne à ligne.

**Risques de régression**

- Toute introduction d'un `DistanceRegistry` doit préserver les valeurs actuelles par défaut (les golden tests `test/golden/__snapshots__/` les figent).
- `setGlyphScaling` recalcule `staffLineWeight` etc. à chaque appel : un override d'épaisseur doit survivre aux changements d'échelle ou être explicitement relative.
- Les couleurs : `negativeFillColor` ne peut pas être remplacé par du CSS externe (commentaire `Exsurge.Drawing.ts` ~l.1562-1568) — la convention « couleur nommée » doit aboutir à une chaîne CSS résolue, pas à un nom TeX brut dans le SVG.
- `pagnate(height)` attend des unités SVG, pas des mm/cm — documenter pour éviter les conversions implicites.

**Informations manquantes**

- Dépôt gregorio non cloné : numéros de ligne TeX non revérifiés ; certaines commandes 6.x uniquement dans `doc/Command_Index_User.tex`.
- Table de correspondance numérique distances TeX ↔ multiplicateurs JS non établie (nécessite conversion + rendu comparatif).

---

## 10. Proposition de méthode cible

Objectif : que le projet JS expose des « commandes » calquées sur GregorioTeX là où c'est pertinent, sans casser l'API existante.

### 10.1 Noms et conventions

- Conserver les **champs camelCase** existants (`staffLineColor`, `eolCustos`…) comme API principale.
- Ajouter un **espace de noms optionnel** `ctxt.gregorio` (ou `ctxt.tex`) exposant les alias TeX : `ctxt.gregorio.staffSize`, `ctxt.gregorio.changedim("interglyphspace", "0.06927cm")`, `ctxt.gregorio.lineColor("black")`. Cela évite de polluer le cœur et rend la provenance TeX explicite.
- Les noms de distances reprennent **exactement** ceux de `gsp-*.tex` (`interglyphspace`, `spaceabovelines`, `bar@virgula`…) pour permettre la documentation croisée.

### 10.2 Structure et types des paramètres

- `DistanceSpec = { value: number; unit?: "staffInterval" | "intraNeumeSpacing" | "tex"; scalable: boolean }` — `value` en intervalles de portée par défaut ; `unit:"tex"` déclenche `texLengthToStaffIntervals`.
- Les flags `fixed|scalable|inherited` de `\grecreatedim` deviennent `scalable: boolean` + `inheritFrom?: string`.
- `\grechangecount` → `ctxt.gregorio.setCount(name, int)` pour les pénalités/compteurs (à mapper sur `minNotesLastLine`, `condensingTolerance`, etc.).

### 10.3 Unités communes

- Interne : **intervalles de portée** (`staffInterval`), floats.
- Entrées acceptées : nombre nu (= intervalles), chaîne TeX (`"0.24cm plus 0.15cm minus 0.05cm"` → `texLengthToStaffIntervals`, le `plus`/`minus` est ignoré ou stocké comme `{min, base, max}` pour la justification), suffixes `px`/`pt`/`cm`/`mm` convertis à la taille courante.
- Centraliser dans `texLengths.ts` (renommé `units.ts` ?) toutes les conversions.

### 10.4 Origine des coordonnées

- Conserver le repère SVG actuel : origine coin supérieur gauche du `<svg>`, `y` vers le bas, `staffPosition` entier (impair = ligne) ; `y = -staffPosition × staffInterval`.
- Documenter que le repère TeX (baseline, y vers le haut) n'est **pas** exposé ; les distances verticales TeX (shifts) sont converties en intervalles puis appliquées dans le repère JS.

### 10.5 Méthode commune de calcul des distances

- Remplacer les constantes en dur par un registre `ctxt.distances` calqué sur `gsp-default.tex`, valeurs converties en intervalles à facteur 17.
- `\grechangestaffsize{n}` ≡ `ctxt.setStaffHeight` exprimé en facteur : `staffHeight_px = base × n/17` où `base` = hauteur à facteur 17 (à déterminer par rendu de référence — **non déterminé** sans exécution).
- `\grescaledim{nom}{scalable}` → `distances[nom].scalable` ; `scalable` = multiplié par `staffInterval` courant / intervalle à facteur 17 ; `fixed` = valeur absolue en unités SVG.

### 10.6 Conversions à centraliser

- `texLengthToStaffIntervals()` (existant) — à étendre pour retourner aussi `{min, base, max}` si le `plus`/`minus` doit nourrir la justification.
- Table `texUnits` (existant) — source unique.
- `gregorioStaffIntervalInSp = 267750` (existant) — documenter comme « intervalle à facteur 17 ».

### 10.7 Couleurs et priorités

- `resolveColor()` : CSS d'abord, noms TeX/xcolor ensuite.
- Priorité : `elementStyles[élément]` > champ historique (`staffLineColor`…) > défaut (`gsp-default`).
- Défauts alignés sur `gregoriocolor`/`gsp-default` (§8.3).

### 10.8 Comportement par défaut

- Inchangé par défaut (rétrocompatibilité) ; le mode « Gregorio strict » est opt-in (`ctxt.gregorio.strict = true` ou options de `createMappingsFromSource`).

### 10.9 Stratégie de compatibilité

- Les champs existants restent prioritaires sur les alias TeX sauf en mode strict.
- `Gabc.applyHeader` continue d'appliquer les en-têtes ; ajouter la lecture d'éventuels en-têtes `gregorio-*` si besoin.

### 10.10 Documentation et tests

- Chaque distance du registre documentée : nom TeX, défaut TeX, valeur JS, unité, scalable.
- Tests : golden SVG par distance modifiée (un cas par domaine), tests unitaires de `texLengthToStaffIntervals` (cas `plus`/`minus`, unités ex/pt/sp), test de non-régression des snapshots existants.

---

## 11. Plan de transformation

| Phase | Objectif | Fichiers probables | Dépendances | Tests | Critères de fin | Risques |
|---|---|---|---|---|---|---|
| **P0 — Mesure** | Établir la table numérique distances TeX ↔ JS | `src/texLengths.ts`, `src/Exsurge.Drawing.ts`, `docs/` | — | Script de conversion + rendu comparatif (harnais `test/golden/harness.ts`) | Table `nom TeX → champ JS → valeur intervalle` validée par rendu | Aucun (lecture seule) |
| **P1 — Registre de distances** | Créer `DistanceRegistry` avec les distances les plus utilisées | nouveau `src/Exsurge.Distances.ts`, `Exsurge.Drawing.ts` | P0 | Unit tests du registre ; golden inchangés | Les champs existants lisent/écrivent via le registre sans changer le SVG | Régression visuelle si défauts changent — garder valeurs actuelles |
| **P2 — API `ctxt.gregorio`** | Alias TeX : `changestaffsize`, `changedim`, `changecount`, `scaledim`, `createdim`, `loadspaceconf` (JSON embarqué) | `src/Exsurge.Drawing.ts`, nouveau module | P1 | Tests d'alias ; golden pour `staffsize` | Commandes TeX de dimensionnement fonctionnelles | Sémantique `n/17` à caler sur rendu de référence |
| **P3 — Unités d'entrée** | Accepter chaînes TeX + `px/pt/cm/mm` dans les champs de distance | `src/texLengths.ts`, `Exsurge.Drawing.ts` | P1 | Tests de parsing (`plus`/`minus`, `ex`, `true`) | `setDistance("spaceabovelines", "0.45576cm")` fonctionne | `ex`/`em` dépendent de la fonte TeX — documenter l'approximation cmr10 |
| **P4 — Distances nommées manquantes** | Ajouter `spaceAfterLineClef`, `spaceBeforeCustos`, `bar@*`, `*shift`… par domaine | `Exsurge.Drawing.ts`, `Exsurge.Chant.Signs.ts`, `Exsurge.Chant.Markings.ts`, `Exsurge.Chant.Neumes.ts` | P1-P3 | Golden par distance | Chaque distance a un champ + test | Placement actuel en dur à débusquer |
| **P5 — Échelle et épaisseur** | `staffSizeFactor` (équivalent `n/17`), `staffLineThickness` persistant | `Exsurge.Drawing.ts` | P2 | Tests d'échelle ; golden | `setStaffHeight` et facteur cohérents | `setGlyphScaling` recalcule tout — orchestrer |
| **P6 — Visibilité lignes / notes / signes** | `staffLineVisibility`, `printSigns`, `printNotes` | `Exsurge.Chant.ChantLine.ts`, `Signs.ts`, `Markings.ts`, `Drawing.ts` | — | Golden invisible/phantom | `\gresetlines` couvert | `staffLineCount=0` non fiable — implémenter proprement |
| **P7 — Couleurs** | `resolveColor`, `elementStyles`, alignement défauts | `Exsurge.Drawing.ts`, nouveau `src/colors.ts` | — | Tests de résolution ; golden `colors` | Noms TeX acceptés ; `gregoriocolor` = défaut rubrique | Changer `#d00`→`#e5352c` casse des snapshots — décision produit |
| **P8 — Par ligne** | `changenextscorelinedim` (espace au-dessus/de texte/sous texte par ligne) | `Exsurge.Chant.ChantLine.ts`, `Exsurge.Chant.ts` | P4 | Golden multi-lignes | Distance variable par `ChantLine` | Layout global doit propager |
| **P9 — Glyphes/polices** | `changeglyph`, `defsymbol`, `gregoriofont` | `Exsurge.Glyphs.ts`, `Drawing.ts` (defs) | P1 | Golden par substitution | Substitution de glyphe possible | Complexe : `<defs>`/`<use>` partagés — `defIdPrefix` aide |
| **P10 — Doc & non-régression** | Table de correspondance publique, doc par commande | `docs/`, `README.md` | toutes | `npm test` complet | Doc à jour, snapshots verts | — |

---

## 11bis. Addendum — sources Gregorio locales : résolution des blocages P4

Depuis que `gregorio-develop` est cloné (`C:\Users\msergent\Projets\gregorio-develop`, sources 6.2.0+), les trois blocages P4 ont des réponses vérifiées dans le code :

### P4c — micro-distances de neumes : **implémenté**

`NeumeSpace` (`Exsurge.Gabc.ts`) consomme désormais les distances nommées : tant que `ctxt.neumeSpaceMultipliers` a tous ses défauts, chaque code prend `ctxt.staffInterval × gregorio.distance(nom)` — donc `gregorio.changeDim()` atteint les espaces gabc. Dès qu'un multiplicateur est personnalisé, toute la table retombe sur l'ancien comportement (`intraNeumeSpacing × multiplicateur`) pour préserver la sémantique relative. `///` = `largerspace` + `interelementspace`×(n−2), `/[n]` = `interelementspace`×n. Impact assumé : 152 snapshots golden régénérés (diffs `translate(...)` + slurs dérivés + quelques sauts de ligne optimaux).

Chaîne complète vérifiée : `src/gabc/gabc-notes-determination.l` (lexer) → `gregorio_space` → `src/gregoriotex/gregoriotex-write.c` (`\GreEndOfElement`/`\GreEndOfGlyph`) → `tex/gregoriotex-main.tex` (`\gre@get@spaceskip`).

| Code gabc | `gregorio_space` | Écriture TeX | Dimension |
|---|---|---|---|
| `/0` | `SP_HALF_SPACE` | `\GreEndOfGlyph{22}` | `halfspace` (0,03463 cm) |
| `/!` | `SP_INTERGLYPH_SPACE` | `\GreEndOfGlyph{0}` | `interglyphspace` (0,06927 cm) |
| `/` | `SP_NEUMATIC_CUT` | `\GreEndOfElement{0}` | `interelementspace` (0,06927 cm) |
| `//` | `SP_LARGER_SPACE` | `\GreEndOfElement{1}` | `largerspace` (0,10938 cm) |
| ` ` | `SP_GLYPH_SPACE` | `\GreEndOfElement{2}` | `glyphspace` (0,21877 cm) |
| `/[n]` | `SP_AD_HOC_SPACE` | `\GreAdHocSpaceEndOfElement` | `interelementspace` × n |

Notes : les préfixes `!` (variantes no-break `SP_*_NB`) ne sont **pas** supportés par le parseur exsurge ; `/0` et `/!` sont des espaces *glyph-level* (à l'intérieur d'un neume), `/`, `//` et ` ` des espaces *element-level* (entre neumes) — exsurge aplatit les deux niveaux dans `neumeSpaceMultipliers`. Les défauts TeX en multiplicateurs de `intraNeumeSpacing` (0,5 si) valent ≈ `{ "/0":0,48, "/!":0,96, "/":0,96, "//":1,52, " ":3,05 }` ; les anciens défauts JS `{0,5, 1, 1, 2, 2}` étaient des approximations — désormais remplacés par les distances nommées.

### P4b — shifts de signes : **partiellement résolu**

- **`episemaTuningShifts`** (`Markings.ts` l.121) est **déjà** une traduction des dims TeX `hepisemamiddleshift`, `overhepisemalowshift`, `overhepisemahighshift`, `underhepisemalowshift`, `underhepisemahighshift` (commentaire l.116-120 : conversion « 70/157,5 unités de fonte »). Liaison registre possible pour ces 5 dims, avec l'écart de conversion documenté.
- **Slur** : `overslurshift`/`underslurshift` (0,05/0,01 cm) sont des *hausses* de la courbe (`gregoriotex-spaces.tex` l.809-811), pas des positions d'accroche — l'offset JS `0,904/-1,375` reste composite.
- **Choral sign** : `choralsigndownshift`/`upshift` (0,00911/0,04556 cm) sont aussi des *hausses* de glyphe (`spaces.tex` l.791-802) — même conclusion.
- **Mora** : les `*punctummorashift` TeX (5 dims) sont des **kern horizontaux** de syllabe (`gregoriotex-signs.tex` l.2098-2135), sans rapport avec les offsets verticaux JS ±0,75/1,75/0,25 si (position du signe via `\raise\gre@dimen@glyphraisevalue`).
- **`vepisema*shift`** (2 dims) : candidats pour `VerticalEpisema` si exsurge les sépare un jour ; les offsets actuels sont axés collision.

### P4 suite — inventaire complété

`gsp-default.tex` v6.2.0 contient **164 distances nommées** ; `GREGORIO_SPACES` n'en connaît que 78. Les **86 manquantes** sont : les 44 `bar@*`, les 30 shifts `punctuminclinatum*`/`inclinatumtonobar*`, `bracketup/downshift`, `raresignshift`, `noteadditionalspacelinestext`, `maxbaroffset*@nobar/@eol`, `interwordspacetext@bars*`, `emergencystretch`, `minimalinitialwidth`, `abovelinesnabc*`, `belowlinesnabcheight`, `spaceamonepes/lineporrectus/spaceporrectuspunctummorashift`, `descending*inclinatum*`, `ascending*inclinatum*`. Elles sont entrées au registre sans liaison (API `gregorio.distance/changeDim` les rend pilotables) — couverture 164/164.

## 12. Ordre de priorité

1. **P0-P1** (registre + mesure) : fondation, sans changement visuel.
2. **P2-P3** (API TeX + unités) : couvre `\grechangestaffsize`, `\grechangedim`, `\grechangecount`, `\grescaledim`, `\grecreatedim`, `\greloadspaceconf` — le cœur du mécanisme TeX.
3. **P5** (échelle/épaisseur) : `\grechangestaffsize`, `\grechangestafflinethickness` — fort impact visuel, faible complexité.
4. **P7** (couleurs) : `\gresetlinecolor`, `gregoriocolor`, `grebackgroundcolor`, `\grechangestyle` — impact utilisateur immédiat.
5. **P4** (distances nommées) : par domaine — d'abord clefs/custodes/barres (P4a), puis shifts de signes (P4b), puis micro-distances (P4c).
6. **P6** (visibilité) : `\gresetlines`, `\gresetnotes`, `\greprintsigns`.
7. **P8** (par ligne) : `\grechangenextscorelinedim`.
8. **P9** (glyphes) : le plus complexe, à planifier séparément.
9. **P10** : documentation continue dès P2.

Dépendances : P2 dépend de P1 ; P4 dépend de P1-P3 ; P8 dépend de P4 (les 3 distances concernées) ; P9 est indépendant mais bénéficie de P1.

---

## 13. Questions ouvertes

1. **Échelle de référence** : quelle hauteur de portée JS correspond à `\grechangestaffsize{17}` ? Non déterminé sans rendu de référence (les fontes et métriques diffèrent).
2. **`\gresetlastline`** : sens exact (prolonger ou non les lignes de la dernière portée) — la correspondance avec `extendLastSystemStaffLines` est supposée, non vérifiée dans le code TeX.
3. **Valeurs des distances JS** : les multiplicateurs actuels (`2.5`, `2`, `1`, `0.5`…) ont-ils été calibrés sur Gregorio ou sur d'autres références ? Non documenté dans le code.
4. **`bar@*` et placement des barres JS** : algorithmique exacte non lue ligne à ligne ; la distinction ancien/nouvel algorithme TeX n'a pas d'équivalent connu.
5. **`autoColor`** : champ présent dans `ChantContext`, effet exact non déterminé (dispersé dans les visualiseurs).
6. **Couleur rubrique** : `#d00` (JS) vs `RGB 229,53,44` (TeX) —aligner ou assumer l'écart ? Décision produit.
7. **`staffLineCount` hors 2-5** : `0`, `1`, `>5` — comportement des bounds/pagination non vérifié.
8. **`ex`/`em` TeX** : `texUnits` utilise les métriques cmr10 (`ex = 65536×4.30554`) ; GregorioTeX peut tourner sous d'autres fontes — écart possible non quantifié.
9. **Commandes 6.x** : `doc/Command_Index_User.tex` est présent dans le dépôt local — la vérification reste à faire mais n'est plus bloquée.

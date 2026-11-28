# Commandes et réglages d'exsurge

Référence complète des commandes exposées par TexSurge (exsurge-ts), regroupées
par section. Chaque commande indique sa **filiation** :

- **exsurge** — API JavaScript d'origine de la bibliothèque (champs de
  `ChantContext`, méthodes de `ChantScore`, etc.).
- **GregorioTeX** — commande calquée sur une primitive du langage TeX de
  Gregorio (`\gre…`, `\greset…`), exposée via `ctxt.gregorio` ou liée à une
  distance nommée du registre.

Les distances nommées forment un registre (`ctxt.distances`, voir
`src/Exsurge.Distances.ts`) qui reprend `gsp-default.tex` de GregorioTeX
(v6.2.0). Une distance peut être **liée** à un champ de `ChantContext`
(colonne « Liaison ») : la modifier par `changeDim` modifie alors le
comportement de mise en page, et inversement.

---

## 1. Distances nommées (registre)

### 1.1 Commandes du registre — filiation GregorioTeX

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.changeDim(nom, valeur, flag?)` | `\grechangedim{nom}{valeur}{flag}` | Change la valeur d'une distance **existante** du registre. `valeur` accepte un nombre (intervalles de portée, ou px pour une distance `fixed`), une chaîne TeX (`"0.24cm plus …"`, glue `plus`/`minus` ignoré) ou `"Npx"` (taille absolue). `flag` : `"fixed"`/`"scalable"`/`"inherited"` — voir §1.3. |
| `ctxt.gregorio.createDim(nom, valeur, flag?)` | `\grecreatedim{nom}{valeur}{flag}` | Crée une distance (ou change une existante). Une valeur peut être le **nom d'une autre distance** pour en hériter la valeur. |
| `ctxt.gregorio.scaleDim(nom, on)` | `\grescaledim{nom}{on}` | Bascule une distance entre mode « scalable » (suit la taille de la portée) et « non scalable » (taille fixe en px). |
| `ctxt.gregorio.distance(nom)` | — | Valeur actuelle de la distance, en **intervalles de portée** à la taille de portée courante (`undefined` si inconnue). |
| `ctxt.gregorio.distanceSpec(nom)` | — | `{ value, scalable, bound }` : valeur en intervalles de portée, mode de scalabilité, et si la distance est **liée** à un champ de `ChantContext`. |
| `ctxt.gregorio.distanceNames()` | — | Liste triée des noms de distances connus du registre. |
| `ctxt.gregorio.registerSpaceConf(id, dims)` | — | Enregistre une configuration d'espacements sous un identifiant, pour `loadSpaceConf`. |
| `ctxt.gregorio.loadSpaceConf(id)` | `\greloadspaceconf{id}` | Applique une configuration enregistrée. `"gsp-default"` charge les défauts TeX de `gsp-default.tex` — **change le rendu** là où les défauts JS différaient. Retourne `false` si l'id est inconnu. |

### 1.2 Compteurs — filiation GregorioTeX

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.changeCount(nom, entier)` | `\grechangecount{nom}{entier}` | Définit un compteur Gregorio (entier). Le registre conserve les valeurs ; les compteurs réellement consommés par la mise en page sont ceux lus via `getCount` — aujourd'hui la surface est surtout celle des démerites de coupure (`finalHyphenDemerits` reste un champ `ChantContext` propre, voir §7). |
| `ctxt.gregorio.getCount(nom)` | — | Valeur d'un compteur défini par `changeCount`, ou `undefined`. |

### 1.3 Flags des distances (`fixed` / `scalable` / `inherited`)

- **`scalable`** (défaut) : la distance est exprimée en intervalles de portée et
  suit `staffSize`/`setStaffHeight` — comme les `\gre@dimen` scalables de TeX.
- **`fixed`** : la distance est une taille absolue en px (équivalent des
  distances `fixed` TeX, non multipliées par `\gre@factor`). Quand on la lit
  avec `distance()`, sa taille px est divisée par l'intervalle de portée
  courant pour être comparée.
- **`inherited`** : la valeur est un **alias** vers une autre distance
  (`createDim("b", "a", "inherited")` : `b` prend la valeur de `a`).

### 1.4 Inventaire des distances modifiables

Les 78 distances du registre, avec la valeur TeX par défaut
(`gsp-default.tex`) et la liaison éventuelle. « Consommée » indique où la
distance agit dans la mise en page ; « — » = enregistrée mais pas encore
lue par le layout (modifiable, sans effet visible pour l'instant).

#### Espaces entre notes et syllabes

| Distance | Défaut TeX | JS par défaut | Liaison / consommation |
|---|---|---|---|
| `intersyllablespacenotes` | 0,24 cm | 1,25 si | → `interSyllabicMultiplier` — espace entre syllabes |
| `interwordspacenotes` | 0,27 cm + | 0,5 si | → `interVerbalMultiplier` — espace entre mots |
| `alterationspace` | 0,07747 cm | 1,0 si | → `accidentalSpaceMultiplier` — espace des altérations |
| `intersyllablespacestretchhyphen` | 0 cm + 0,05 cm | — | non consommée |
| `interwordspacetext` | 1ex + 0,15 cm − 0,05 cm | — | non consommée |
| `intersyllablespacenotes@alteration` | 0,1 cm | — | non consommée |
| `interwordspacenotes@alteration` | 0,1 cm + 0,07 cm − 0,01 cm | — | non consommée |
| `interwordspacenotes@euouae` | 0,19 cm + 0,1 cm − 0,05 cm | — | non consommée |
| `interwordspacetext@euouae` | 0,8ex + 0,1 cm − 0,05 cm | — | non consommée |

#### Espaces de neumes (codes gabc — P4c)

Consommées par `NeumeSpace` dans `Exsurge.Gabc.ts` : `/0`, `/!`, `/`, `//`,
` `, `/[n]`, `///`…

| Distance | Défaut TeX | Consommée par |
|---|---|---|
| `halfspace` | 0,03463 cm | `/0` (espace demi, dans le neume) |
| `interglyphspace` | 0,06927 cm | `/!` (espace inter-glyphes, sans coupure) |
| `interelementspace` | 0,06927 cm | `/`, `/[n]` (coupure de neume, ×n) |
| `largerspace` | 0,10938 cm | `//` et au-delà |
| `glyphspace` | 0,21877 cm | ` ` (espace gabc dans les parenthèses) |
| `zerowidthspace` | 0 cm | non consommée |
| `bitrivirspace` | 0,06927 cm | non consommée |
| `bitristrospace` | 0,06927 cm | non consommée |
| `maximumspacewithoutdash` | 0 cm | non consommée |

#### Clefs et custodes

| Distance | Défaut TeX | JS par défaut | Liaison / consommation |
|---|---|---|---|
| `spaceafterlineclef` | 0,27345 cm + | 1,25 si | → `spaceAfterLineClef` — après la clef de début de ligne |
| `shortspaceafterlineclef` | 0,2 cm + | — | non consommée |
| `afterclefnospace` | 0 cm + 0,27345 cm | — | non consommée |
| `noclefspace` | 0,1 cm | — | non consommée |
| `clefchangespace` | 0,27345 cm + | 1,25 si | → `clefChangeSpace` — autour d'un changement de clef |
| `clefflatspace` | 0,05469 cm | — | non consommée |
| `spacebeforeinlinecustos` | 0,10938 cm + | 1,25 si | → `spaceBeforeInlineCustos` — avant un custos en ligne |
| `spacebeforeeolcustos` | 0,3 cm | 0 si | → `spaceBeforeEolCustos` — avant le custos de fin de ligne |
| `additionallineswidth` | 0,14584 cm | 1,0157 si | → `ledgerLineOverhang` — sur-largeur des lignes de portée |
| `additionalcustoslineswidth` | 0,09114 cm | 0,6347 si | → `custosLedgerLineOverhang` — idem pour le custos |

#### Barres et séparations

| Distance | Défaut TeX | JS par défaut | Liaison / consommation |
|---|---|---|---|
| `divisiofinalissep` | 0,1094 cm | 1,0 (×`intraNeumeSpacing`) | → `divisioFinalisSeparation` — écart des deux traits du `::` |
| `notebarspace` | 0,31903 cm + | 1,25 si | → `noteBarSpace` — espace note↔barre |
| `spacearoundclefbars` | 0,03645 cm + | — | non consommée |
| `bar@rubber` | 0 cm + 0,22787 cm − 0,02 cm | — | non consommée (rubber des barres) |
| `textbartextspace` | 0,24611 cm + | — | non consommée (ancien algorithme de barres) |
| `maxbaroffsettextleft` | 0,6 cm | — | non consommée (nouvel algorithme) |
| `maxbaroffsettextright` | 0 cm | — | non consommée |

#### Signes et markings

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `spacebeforesigns` | 0,05 cm + | non consommée — kern interne à l'assemblage des glyphes `\GrePunctumMora`, pas de site JS |
| `spaceaftersigns` | 0,08203 cm + | non consommée — cas 6 de `gre@get@spaceskip` (algorithme d'espacement des barres TeX) |
| `moraadjustment` | 0,05 cm | non consommée — `gre@punctummoraadjustment`, espacement des barres TeX |
| `moraadjustmentbar` | 0 cm | non consommée — idem |
| `alterationadjustmentbar` | 0,07 cm | non consommée — idem |
| `beforealterationspace` | 0,1 cm | non consommée — espace minimal clef↔altération au changement de clef TeX |
| `beforelowchoralsignspace` | 0,04556 cm | non consommée — skip TeX avant choral sign bas, le signe JS est un overlay sans espacement propre |
| `raresignshift` | 0,18302 cm | non consommée |
| `choralsigndownshift` | 0,00911 cm | consommée — abaisse un choral sign sous la note (`choralSignStaffPosition`) |
| `choralsignupshift` | 0,04556 cm | consommée — relève un choral sign au-dessus (`choralSignStaffPosition`) |
| `overslurshift` | 0,05 cm | consommée — accent d'accroche du slur au-dessus (`Slur.pointOnNote`, décalage par rapport au défaut TeX) |
| `underslurshift` | 0,01 cm | consommée — idem pour le slur en dessous |
| `braceshift` | 0 cm | consommée — abaisse l'accolade au-dessus des notes (`handleEndBrace`, seulement `isAbove`) |
| `curlybraceaccentusshift` | −0,05 cm | consommée — hausse de l'accent de l'accolade courbe (`CurlyBraceVisualizer`) |
| `clivisalignmentmin` | 0,3 cm | non consommée — seuil de choix de glyphe clivis (`\gre@handleclivisspecialalignment`), pas de mécanisme JS équivalent |

#### Épisèmes et moras (shifts TeX)

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `overhepisemalowshift` | 0,02287 cm | consommée — position `ol` de `HorizontalEpisema.tunedY` (`[oh:…]`/`[uh:…]`) |
| `overhepisemahighshift` | 0,10066 cm | consommée — position `oh` |
| `underhepisemalowshift` | 0,02763 cm | consommée — position `ul` |
| `underhepisemahighshift` | 0,10981 cm | consommée — position `uh` |
| `hepisemamiddleshift` | 0,07206 cm | consommée — position `m` |
| `vepisemalowshift` | −0,01262 cm | non consommée — épisème vertical (`Ictus`), algorithme de collision JS sans composite documenté |
| `vepisemahighshift` | 0,06634 cm | non consommée — idem |

#### Lignes, textes et annotations

| Distance | Défaut TeX | Liaison / consommation |
|---|---|---|
| `spaceabovelines` | 0,45576 cm + | → `spaceBetweenSystems` — marge au-dessus de la portée (aussi `spaceAboveLines` par ligne, §6) |
| `spacelinestext` | 0,60617 cm | override par ligne via `changeNextScoreLineDim` (§6) |
| `spacebeneathtext` | 0 cm | override par ligne (§6) |
| `abovelinestextraise` | −0,1 cm | Consommée — delta sur le gap `0,5 si` entre portée et texte `al` (`altLineBaseline`/`altLineTextRect`) |
| `abovelinestextheight` | 0,3 cm | sans équivalent — TeX réserve une hauteur fixe, JS mesure la hauteur réelle des glypes |
| `translationheight` | 0,5 cm | sans équivalent — même raison (hauteur mesurée en JS) |
| `annotationseparation` | 0,05 cm | sans équivalent — skip TeX entre annotation et contenu ; JS utilise `textStyles.annotation.separation` (en em, entre lettres) et `padding` |
| `annotationraise` | 0 cm | Consommée — `annotationTop()` quand une annotation accompagne une lettrine |
| `commentaryseparation` | 0,05 cm | sans équivalent — pas de type « commentary » dans JS |
| `commentaryraise` | 0,2 cm | sans équivalent — idem |
| `afterinitialshift` | 0,2457 cm | sans équivalent — kern TeX autour de la lettrine ; JS positionne le drop cap via `dropCapPlacement` |
| `beforeinitialshift` | 0,2457 cm | sans équivalent — idem |
| `manualinitialwidth` | 0 cm | Consommée — si > 0, remplace la largeur mesurée de la lettrine dans `lineExtent` |
| `minimalspaceatlinebeginning` | 0,05 cm | sans équivalent — sert à `\gre@calculate@bolshift` (algorithme TeX de décalage en début de ligne), absent en JS |
| `initialraise` | 0 cm | sans équivalent — composante du positionnement TeX de l'initiale |

#### NABC et paramètres de paragraphe

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `nabcinterelementspace` | 0,06927 cm + | Consommée — delta sur `NabcDimensions.interElementSpace` dans `NabcNeumes` (espace `/` entre glyphes NABC) |
| `nabclargerspace` | 0,10938 cm + | Consommée — delta sur `NabcDimensions.largerSpace` (espace `//`) |
| `parskip` | 0pt + 1pt | paramètre TeX, non scalable — non consommé |
| `lineskip` | 1pt | idem |
| `baselineskip` | 14,5pt | idem |
| `lineskiplimit` | 0pt | idem |

> **Registre incomplet** : `gsp-default.tex` v6.2.0 déclare **164** distances ;
> le registre n'en connaît que 78. Les 86 manquantes (44 `bar@*`, 30 shifts
> `punctuminclinatum*`, `bracket*shift`, `maxbaroffset*@nobar/@eol`, etc.)
> sont listées dans `comparaison-commandes-et-plan.md` §11bis — elles peuvent
> être ajoutées à `GREGORIO_SPACES` sans liaison.

---

## 2. Dimensions et compteurs — filiation GregorioTeX

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.staffSize` (get/set) | `\grechangestaffsize{n}` | Taille de la portée en « dix-septièmes » : `17` = taille par défaut exsurge. Le setter recalcule `glyphScaling`/`staffInterval` et redessine les glyphes (comme `setGlyphScaling`/`setStaffHeight` d'exsurge). |
| `ctxt.gregorio.setStaffSize(n)` | idem | Variante qui fixe le rapport explicitement. |
| `ctxt.gregorio.staffLineThickness` (get/set) | `\grechangestafflinethickness{n}` | Facteur multiplicatif sur `staffLineWeight` (défaut `1` = rendu inchangé). **Persistant** : `setGlyphScaling()`/`setStaffHeight()` le réappliquent au lieu de l'écraser. `neumeLineWeight`, `dividerLineWeight`, `episemaLineWeight` en dérivent. |

---

## 3. Visibilité — filiation GregorioTeX

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.staffLineVisibility` (`"visible"`/`"invisible"`/`"phantom"`) | `\gresetlines{…}` | Visibilité des lignes de portée. `"invisible"`/`"phantom"` : les lignes ne sont pas dessinées mais **le layout est inchangé** (le staff garde sa hauteur — `staffLineCount = 0` reste déconseillé). |
| `ctxt.gregorio.printNotes` (booléen) | `\gresetnotes{…}` | Affiche ou masque les têtes de notes. `false` = sémantique « phantom » : les notes gardent leur place et leur espacement. |
| `ctxt.gregorio.printSigns` (booléen) | `\greprintsigns{…}` | Affiche ou masque les signes : accidentals, épisèmes, moras, ictus, accents, choral signs, barres (toutes), parenthèses de barres, épisème de barre. Les éléments masqués gardent leur place. |

Couvert par `printSigns` : markings des notes, `DividerLineVisualizer` (toutes
les barres), parenthèses et épisème de barre. **Non couvert** (toujours
dessinés) : clefs, custodes, slurs, NABC, textes — à affiner si besoin.

---

## 4. Couleurs — filiation GregorioTeX

`resolveColor` (`src/colors.ts`) traduit les noms xcolor TeX en CSS
(`red`→`#ff0000`, `darkgray`→`#a9a9a9`, ~25 noms épinglés) ; `#hex`, `rgb()`,
`hsl()` et les noms CSS inconnus passent tels quels. Les champs couleur de
`ChantContext` (`neumeLineColor`, `staffLineColor`, `dividerLineColor`,
`negativeFillColor`, `textColor`, `rubricColor`, `backgroundColor`) acceptent
donc les noms TeX à l'affectation directe.

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.lineColor` | `\gresetlinecolor{couleur}` | Couleur des lignes de portée → `staffLineColor`. |
| `ctxt.gregorio.color` | `\gregoriocolor{couleur}` | Couleur des traits de neumes → `neumeLineColor`. |
| `ctxt.gregorio.textColor` | — | Couleur des textes (paroles, rubriques…) → `textColor`. |
| `ctxt.gregorio.backgroundColor` | `\grebackgroundcolor{couleur}` | Couleur de fond. **Défaut `""` = SVG transparent** (comportement historique préservé) ; si défini, un `<rect>` de fond couvrant tout le `viewBox` est inséré en tête du SVG dans les 3 modes de sortie (`createSvgNode`, `createSvgTree`, `createSvg`). `negativeFillColor` (`#fff`) reste l'équivalent fonctionnel pour le *masquage* des contre-espaces de glyphes. |
| `ctxt.gregorio.elementStyles` (get) | — | Styles par élément `{ staffLines, neumes, dividers } → { color? }`. |
| `ctxt.gregorio.changeStyle(élément, style)` | `\grechangestyle{élément}{code}` | Définit le style d'une famille d'éléments. `style` = `"red"` ou `{ color: "…" }`. **Priorité** : `elementStyles` > champ historique > défaut. Seule la propriété `color` est comprise (le code TeX arbitraire n'a pas d'équivalent). |
| `ctxt.gregorio.resetStyle(élément)` | — | Retire le style d'une famille (retour au champ historique). |

---

## 5. Par ligne — filiation GregorioTeX

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.changeNextScoreLineDim(n, nom, valeur, flag?)` | `\grechangenextscorelinedim{n}{nom}{valeur}{flag}` | Change une distance **pour la n-ième ligne du prochain score** (`n` 1-based). `nom` ∈ `spaceabovelines` / `spacelinestext` / `spacebeneathtext` — les seules que TeX accepte (les autres lèvent une erreur). `valeur` = intervalles de portée ou longueur TeX ; `flag` accepté mais ignoré (les intervalles scalent déjà avec la portée). Consommé **une seule fois** par le prochain `layoutChantLines` (`ctxt.pendingScoreLineDims` → `score.lineDims` → `ChantLine.spaceAboveLines`/`spaceLinesText`/`spaceBeneathText`) ; un score avec `lineDims` ne réutilise pas les lignes du layout précédent. |
| `ctxt.gregorio.resetNextScoreLineDims()` | — | Annule les dims en attente. |

Correspondances : `spaceabovelines`→marge haute (`minSpaceAboveStaff`),
`spacelinestext`→espace portée↔texte, `spacebeneathtext`→marge sous le
contenu (JS n'avait pas de constante dédiée pour ce dernier).

---

## 6. Glyphes — filiation GregorioTeX (partiel)

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.changeGlyph(glyphe, remplacement)` | `\grechangeglyph{glyphe}{remplacement}` (approché) | Substitue un `GlyphCode` par un autre dans **tous** les rendus : notes, neumes et signes. Appliqué dans `GlyphVisualizer.setGlyph` — le code substitué est aussi celui que le layout lit (tournants d'inclinatum, stropha). `ctxt.invalidateNotationLayout()` est appelé. |
| `ctxt.gregorio.resetGlyph(glyphe)` | — | Oublie une substitution. |
| `ctxt.gregorio.glyphSubstitutions` (get) | — | Table de substitution courante `{ GlyphCode: GlyphCode }`. |

**Limites** : TeX nomme une *fonte* + un *codepoint* ; les glyphes exsurge
sont des chemins SVG sans fonte de neumes exploitable — le remplacement est
un autre `GlyphCode` (ex. `PunctumQuadratum`→`PunctumInclinatum`).
`defsymbol`/`gregoriofont` n'ont pas d'équivalent tant qu'aucune fonte de
glyphes n'est embarquable (`greextraGlyphs` ne fournit que des caractères
PUA pour les textes, pas des contours de neumes).

---

## 7. API exsurge d'origine (filiation exsurge)

Commandes et champs qui existaient avant l'alignement GregorioTeX — pas de
commande TeX directe, ou seulement une correspondance approximative.

### Contexte et fonte

| Champ / méthode | Description |
|---|---|
| `ctxt.setFont(famille, taille, styles?, fontes?)` | Définit la fonte des textes et la taille de base ; recalcule `glyphScaling`/`staffInterval`. Accepte un objet `font` factice pour les tests. |
| `ctxt.setGlyphScaling(échelle)` | Échelle globale des glyphes et de l'espacement (`staffInterval` en découle). |
| `ctxt.setStaffHeight(px)` | Hauteur de la portée en px ; réapplique `staffLineThickness` et `glyphScaling`. |
| `ctxt.textStyles` / styles par `TextType` | Taille, fonte, couleur de chaque type de texte (paroles, rubriques, traductions, annotations…). `setFont` les réinitialise sauf `textStyles.dropCap.size`. |
| `ctxt.fontStyleDictionary` | Styles spéciaux (ex. `specialCharProperties` pour les caractères rubriques). |

### Espacement et mise en page (champs non liés)

| Champ | Défaut | Description |
|---|---|---|
| `ctxt.intraNeumeSpacing` | `staffInterval / 2` | Unité de base des micro-espacements (`TrailingSpaceMultiple`, `neumeSpaceMultipliers` en mode repli, `accidentalSpaceMultiplier`…) |
| `ctxt.neumeSpaceMultipliers` | `{ "/0":0.5, "/!":1, "/":1, "//":2, " ":2 }` | Multiplicateurs de repli pour les codes espace — **actifs seulement si la table est customisée** (sinon distances nommées, §1.4) |
| `ctxt.interSyllabicMultiplier` | 2,5 | **Lié** à `intersyllablespacenotes` — espace par défaut entre syllabes |
| `ctxt.interVerbalMultiplier` | 1 | **Lié** à `interwordspacenotes` — espace entre mots |
| `ctxt.accidentalSpaceMultiplier` | 2 | **Lié** à `alterationspace` — espace après un accidental |
| `ctxt.minSpaceAboveStaff` | 2 si | Marge au-dessus de la portée (aussi cible de `spaceabovelines` par ligne) |
| `ctxt.minSpaceBelowStaff` | 1 si | Marge sous la portée |
| `ctxt.spaceBetweenSystems` | 1,5 si | **Lié** à `spaceabovelines` — entre systèmes/portées |
| `ctxt.maxExtraSpaceInStaffIntervals` | 0,5 si | Espace max condensable |
| `ctxt.condensingTolerance` | 0,3 | Tolérance de condensation des espaces |
| `ctxt.hyphenWidth` / `ctxt.minLyricWordSpacing` | — | Largeur de trait d'union et espacement minimal des mots de paroles |
| `ctxt.finalHyphenDemerits` | 0 | Démerites TeX pour couper dans un mot en dernière ligne (`5000` = comportement Gregorio) |
| `ctxt.lineBreaking` | `"greedy"` | `"optimal"` = coupure de lignes par démerites (comme TeX/`LineBreaker`) |

### Couleurs et styles (champs historiques)\n
| Champ | Défaut | Description |
|---|---|---|
| `ctxt.neumeLineColor` | `"#000"` | Couleur des traits de neumes — prioritaire *sous* `elementStyles.neumes` |
| `ctxt.staffLineColor` | `"#000"` | Couleur des lignes de portée — sous `elementStyles.staffLines` |
| `ctxt.dividerLineColor` | `"#000"` | Couleur des barres — sous `elementStyles.dividers` |
| `ctxt.negativeFillColor` | `"#fff"` | Remplissage des contre-espaces de glyphes (masquage) |
| `ctxt.textColor` | `"#000"` | Couleur des textes |
| `ctxt.rubricColor` | `"#d00"` | Couleur des rubriques (décision produit : `#d00` conservé vs `#e5352c` TeX en attente) |
| `ctxt.backgroundColor` | `""` | Fond SVG — voir §4 |

### Portée, lignes et NABC

| Champ / méthode | Description |
|---|---|
| `ctxt.staffLineCount` | Nombre de lignes de portée (défaut 4) — **ne pas** mettre 0 pour masquer : utiliser `staffLineVisibility` |
| `ctxt.nabcFonts` | Fonts NABC (St. Gall/Laon) — `nabcFonts[0]` au-dessus, `[1]` en dessous |
| `ctxt.nabcSize`, `ctxt.nabcAlignment`, `ctxt.nabcVisibility` | Taille, alignement (`"full"`/`"neume"`), visibilité par voix du NABC — équivalents `\gresetnabcfont`, `\gresetnabcalignment`, `\gresetnabc` |
| `ctxt.drawGuides` | Dessine les guides de debug |
| `ctxt.drawDebuggingBounds` | Dessine les boîtes de debug |
| `ctxt.minLedgerSeparation` | Séparation minimale des lignes de portée supplémentaires (×`staffInterval`) |
| `ctxt.custosLedgerLineOverhang` | **Lié** à `additionalcustoslineswidth` |
| `ctxt.ledgerLineOverhang` | **Lié** à `additionallineswidth` |

### Score et rendu

| Méthode | Description |
|---|---|
| `score.performLayout(ctxt)` | Calcule glyphes, hauteurs, `trailingSpace` |
| `score.layoutChantLines(ctxt, largeur)` | Découpe en `ChantLine` (consomme `pendingScoreLineDims` et `lineDims`) |
| `score.createSvg(ctxt)` / `createSvgNode` / `createSvgTree` | SVG complet / nœud DOM / arbre — avec `<rect>` de fond si `backgroundColor` défini |
| `score.createDrawable(ctxt)` | Fragment HTML pour insertion DOM |
| `ctxt.invalidateNotationLayout()` | Force le recalcul du layout des notations (appelé par `changeGlyph`, `changeStyle`…) |

---

## 8. Commandes GregorioTeX connues mais **sans équivalent**

Documenté dans `comparaison-commandes-et-plan.md` — pas (encore) implémenté :

- `defsymbol`, `gregoriofont` — fontes de glyphes/symboles définissables.
- `\greprintsigns` complet — clefs, custodes, slurs, NABC et textes restent toujours dessinés.
- Variantes no-break des codes espace (`/0!`, `//!`…) — le parseur gabc
  n'expose pas les préfixes `!` de `gregorio_space`.
- Les 86 distances de `gsp-default.tex` absentes du registre (§1.4) —
  ajoutables sans liaison.
- `\gresetbarspacing{new|old}` — les deux algorithmes de barres TeX
  (`bar@*` vs `bar@*standalone*` + `maxbaroffset*`) ne sont pas couverts.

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

Les 164 distances du registre (toutes celles de `gsp-default.tex` v6.2.0),
avec la valeur TeX par défaut et la liaison éventuelle. « Consommée »
indique où la distance agit dans la mise en page ; « sans équivalent » =
enregistrée pour compatibilité des noms, sans site de consommation dans le
layout JS (modifiable, sans effet visible pour l'instant).

#### Espaces entre notes et syllabes

| Distance | Défaut TeX | JS par défaut | Liaison / consommation |
|---|---|---|---|
| `intersyllablespacenotes` | 0,24 cm | 1,25 si | → `interSyllabicMultiplier` — espace entre syllabes |
| `interwordspacenotes` | 0,29 cm + | 0,5 si | → `interVerbalMultiplier` — espace entre mots |
| `alterationspace` | 0,07747 cm | 1,0 si | → `accidentalSpaceMultiplier` — espace des altérations |
| `intersyllablespacestretchhyphen` | 0 cm + 0,05 cm | — | sans équivalent — stretch de justification TeX ajouté au `syllablefinalskip` des syllabes avec tiret (`gregoriotex-syllable.lua`) ; JS n'a pas de glue syllabique |
| `interwordspacetext` | 0,17 cm + 0,05 cm − 0,05 cm | — | sans équivalent — `minTextDistance` de l'algorithme de justification TeX (`spaces.tex`) |
| `intersyllablespacenotes@alteration` | 0,1 cm | — | sans équivalent — `minNotesDistance` TeX en contexte altération (justification) |
| `interwordspacenotes@alteration` | 0,1 cm + 0,07 cm − 0,01 cm | — | sans équivalent — idem, frontière de mot + altération |
| `interwordspacenotes@euouae` | 0,23 cm + 0,1 cm − 0,05 cm | — | sans équivalent — `minNotesDistance` TeX en zone euouae ; JS connaît `<eu>` mais seulement pour interdire les coupures, pas pour l'espacement |
| `interwordspacetext@euouae` | 0,21 cm + 0,1 cm − 0,05 cm | — | sans équivalent — `minTextDistance` TeX en zone euouae |
| `interwordspacetext@bars` (+ `@euouae`, `@notext`, `@notext@euouae`) | 0,18–0,19 cm | — | sans équivalent — `minTextDistance`/`syllablefinalskip`/`text@requirement` de l'algorithme `\gresetbarspacing` nouveau (`spaces.tex` l.283-293, 1027-1041) ; JS n'a pas de placement texte↔barre |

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
| `zerowidthspace` | 0 cm | sans équivalent — espace glyphique `SP_ZERO_WIDTH`/repli de glyphes fusionnés TeX (`\GreEndOfGlyph{1}`) ; JS n'a pas de code espace à largeur nulle |
| `bitrivirspace` | 0,06927 cm | sans équivalent — espace automatique après bivirga/trivirga (`\GreEndOfGlyph{4}` émis par le writer C) ; JS n'insère d'espace que via les codes gabc |
| `bitristrospace` | 0,06927 cm | sans équivalent — idem après bistropha/tristropha (`\GreEndOfGlyph{5}`) |
| `maximumspacewithoutdash` | 0 cm | sans équivalent — TeX ajoute un trait d'union quand l'écart entre fragments de texte dépasse cette valeur (`gregoriotex-syllable.lua`) ; les connecteurs JS sont explicites |

#### Kernes de glyphes composites (P12c)

En TeX, le writer C émet `\GreEndOfGlyph{cas}` — un hskip horizontal choisi
par une analyse à 27 cas (`get_punctum_inclinatum_space_case` /
`get_punctum_inclinatum_to_nobar_space_case` dans `gregoriotex-write.c`,
 shapes et intervales de hauteur des notes voisines) — entre les glyphes
d'un neume. JS positionne les notes d'un neume par les bornes de leurs
glyphes, sans kern automatique fonction de la hauteur : ces distances
n'ont pas de site de consommation.

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `punctuminclinatumshift`, `punctuminclinatumanddebilisshift`, `punctuminclinatumdebilisshift`, `beforepunctainclinatashift`, `punctuminclinatumbigshift`, `punctuminclinatummaxshift`, `punctuminclinatumunisonshift`, `ascendingpunctuminclinatum*` (4), `descendingpunctuminclinatumascendingshift`, `ascendingpunctuminclinatumdescendingshift`, `uprightpunctuminclinatumshift` | −0,08 à 0,18 cm + | sans équivalent — kerns `\GreEndOfGlyph{3,7-15,22-26}` entre notes d'un neume (cf. ci-dessus) |
| `descendinginclinatumtonobar{,big,max}shift`, `ascendinginclinatumtonobar{,big,max}shift` | −0,02 à 0,24 cm + | sans équivalent — idem `\GreEndOfGlyph{16-21}` (ponctum inclinatum → glyphe sans hampe, liquescent) |
| `bracketupshift` | 0,03 cm | **Consommée** — `NoteBracket` : +delta quand la note basse est sur une ligne ou sous la portée (cas 17 « relevé » de `glyphraisevalue`) |
| `bracketdownshift` | 0,04 cm | **Consommée** — `NoteBracket` : −delta quand elle est dans un espace (cas 17 « abaissé ») |

#### Clefs et custodes

| Distance | Défaut TeX | JS par défaut | Liaison / consommation |
|---|---|---|---|
| `spaceafterlineclef` | 0,23 cm + | 1,25 si | → `spaceAfterLineClef` — après la clef de début de ligne |
| `shortspaceafterlineclef` | 0,18 cm + | — | sans équivalent — variante TeX #4=2 pour les petites clefs intra-ligne ; JS utilise `clefChangeSpace`/`spaceAfterLineClef` |
| `afterclefnospace` | 0 cm + 0,27345 cm − 0 cm | — | sans équivalent — variante TeX #4=0 (sans espace après clef) ; JS n'a pas ce contexte |
| `noclefspace` | 0,1 cm | — | sans équivalent — largeur du clef fantôme TeX (`\ifgre@showclef` faux) ; JS `clefVisibility` : invisible = 0, phantom = largeur pleine, pas de mode « petit espace fixe » |
| `clefchangespace` | 0,27345 cm + | 1,25 si | → `clefChangeSpace` — autour d'un changement de clef |
| `clefflatspace` | 0,05469 cm | ≈0,38 si | Consommée — gap clef→bémol dans `Clef.finishLayout` (remplace `intraNeumeSpacing` : correction de parité, snapshots régénérés) |
| `spacebeforeinlinecustos` | 0,10938 cm + | 1,25 si | → `spaceBeforeInlineCustos` — avant un custos en ligne |
| `spacebeforeeolcustos` | 0,23 cm + | 0 si | → `spaceBeforeEolCustos` — avant le custos de fin de ligne |
| `additionallineswidth` | 0,14584 cm | 1,0157 si | → `ledgerLineOverhang` — sur-largeur des lignes de portée |
| `additionalcustoslineswidth` | 0,09114 cm | 0,6347 si | → `custosLedgerLineOverhang` — idem pour le custos |

#### Barres et séparations

| Distance | Défaut TeX | JS par défaut | Liaison / consommation |
|---|---|---|---|
| `divisiofinalissep` | 0,1094 cm | 1,0 (×`intraNeumeSpacing`) | → `divisioFinalisSeparation` — écart des deux traits du `::` |
| `notebarspace` | 0,31903 cm + | 1,25 si | → `noteBarSpace` — espace note↔barre |
| `spacearoundclefbars` | 0,03645 cm + | — | sans équivalent — skip de l'algorithme `\gresetbarspacing` TeX (`signs.tex` l.440/505) ; JS n'a pas d'algorithme de placement des barres |
| `bar@rubber` | 0 cm + 0,025 cm − 0,025 cm | — | sans équivalent — composante rubber du calcul `bar@allocation`/`bar@shift` (`syllable.tex` l.1393/1502, `spaces.tex` l.1432) |
| `bar@<type>` et `bar@<type>@standalone@text|notext` (familles virgula, virgulaparen, minimis, minima, dominican, maior, finalis) | 0,1823–0,29169 cm + | **Consommées** — les hskips avant/après la barre de `\gre@writebar` : la `Divider` ajoute à son `extraTrailingSpace` le delta `gregorioDistanceDelta` de sa distance, et la notation précédente aussi (dans `ChantScore`, où les notations sont à plat). La distance choisie dépend de `gregorio.barSpacing` (`\gresetbarspacing` : `"new"` → variante `standalone`, `text` si la barre a une parole ; `"old"` → `bar@<type>`), du type (`,`/`` ` `` → virgula/virgulaparen, `^` → minimis, `;` → minima, `:` → maior, `::` → finalis, `;N`/`,N` → dominican) et du parenthésage. **Non couvertes** : `bar@minor`, `bar@minimaparen` (pas de barre mineure ni de minima parenthésée en gabc JS), les variantes `@short` (le « loin » de `virgula_far_pitch` TeX), `bar@finalfinalis` (`::` final de la portée non distingué) |
| `textbartextspace` | 0,24611 cm + | — | sans équivalent — ancien algorithme de barres TeX (`main.tex` l.1382/1388) |
| `maxbaroffsettextleft` | 0,3 cm | — | sans équivalent — décalage max du texte par rapport à la barre, nouvel algorithme (`spaces.tex` l.1077-1089) |
| `maxbaroffsettextright` | 0,15 cm | — | sans équivalent — idem côté droit |
| `maxbaroffsettext*@nobar` / `*@eol` (4 distances) | 12 / 12 / 0 / 0 cm | — | sans équivalent — variantes sans barre / fin de ligne des limites ci-dessus (`spaces.tex` l.1077-1089) ; 12 cm = « pas de limite » |

#### Signes et markings

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `spacebeforesigns` | 0,05 cm | sans équivalent — kern interne à l'assemblage des glyphes `\GrePunctumMora`, pas de site JS |
| `spaceaftersigns` | 0,08203 cm + | sans équivalent — cas 6 de `gre@get@spaceskip` (algorithme d'espacement des barres TeX) |
| `moraadjustment` | 0,05 cm | sans équivalent — `gre@punctummoraadjustment`, espacement des barres TeX |
| `moraadjustmentbar` | 0,05 cm | sans équivalent — idem |
| `alterationadjustmentbar` | 0,07 cm | sans équivalent — idem |
| `beforealterationspace` | 0,1 cm | sans équivalent — espace minimal clef↔altération au changement de clef TeX |
| `beforelowchoralsignspace` | 0,04556 cm | sans équivalent — skip TeX avant choral sign bas, le signe JS est un overlay sans espacement propre |
| `raresignshift` | 0,18302 cm | consommée — hausse des signes rares (`Accent` : accentus, circulus, semicirculus et reversus, cas 6 de `glyphraisevalue`) ; JS n'a pas de composite calqué, le delta s'ajoute à la règle `note.staffPosition + 1` |
| `choralsigndownshift` | 0,00911 cm | consommée — abaisse un choral sign sous la note (`choralSignStaffPosition`) |
| `choralsignupshift` | 0,04556 cm | consommée — relève un choral sign au-dessus (`choralSignStaffPosition`) |
| `overslurshift` | 0,05 cm | consommée — accent d'accroche du slur au-dessus (`Slur.pointOnNote`, décalage par rapport au défaut TeX) |
| `underslurshift` | 0,01 cm | consommée — idem pour le slur en dessous |
| `braceshift` | 0 cm | consommée — abaisse l'accolade au-dessus des notes (`handleEndBrace`, seulement `isAbove`) |
| `curlybraceaccentusshift` | −0,05 cm | consommée — hausse de l'accent de l'accolade courbe (`CurlyBraceVisualizer`) |
| `clivisalignmentmin` | 0,3 cm | sans équivalent — seuil de choix de glyphe clivis (`\gre@handleclivisspecialalignment`), pas de mécanisme JS équivalent |

#### Épisèmes et moras (shifts TeX)

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `overhepisemalowshift` | 0,02287 cm | consommée — position `ol` de `HorizontalEpisema.tunedY` (`[oh:…]`/`[uh:…]`) |
| `overhepisemahighshift` | 0,10066 cm | consommée — position `oh` |
| `underhepisemalowshift` | 0,02763 cm | consommée — position `ul` |
| `underhepisemahighshift` | 0,10981 cm | consommée — position `uh` |
| `hepisemamiddleshift` | 0,07206 cm | consommée — position `m` |
| `vepisemalowshift` | −0,01262 cm | consommée — delta sur l'offset vertical de l'`Ictus` quand il ne tombe pas sur une ligne (cas 3 de `glyphraisevalue`) |
| `vepisemahighshift` | 0,06634 cm | consommée — idem quand l'ictus tombe sur une ligne ou une ligne de ledger |
| `linepunctummorashift`, `spacepunctummorashift` | −0,06314 / −0,02013 cm | sans équivalent — hausses `glyphraisevalue` TeX du glyphe composite `punctummora` (cas 4, branches `isonaline` : `spaces.tex` l.742-746) ; JS dessine la mora comme overlay `Mora` positionné par ses propres règles (`Markings.ts`), sans composite de neume |
| `lineporrectuspunctummorashift`, `spaceporrectuspunctummorashift` | 0,04575 / 0 cm | sans équivalent — idem pour `porrectuspunctummora` (cas 8, `spaces.tex` l.767-771) |
| `spaceamonepespunctummorashift` | 0,00183 cm | sans équivalent — idem pour la mora d'un ames pes en espace (cas 14, `spaces.tex` l.807) |

#### Lignes, textes et annotations

| Distance | Défaut TeX | Liaison / consommation |
|---|---|---|
| `spaceabovelines` | 0 cm | **Liée** → `minSpaceAboveStaff` — marge au-dessus de la portée (aussi `spaceAboveLines` par ligne, §6) ; c'est un *minimum* : le contenu au-dessus de la portée peut le dépasser |
| `spacelinestext` | 3,48471ex (fixe) | **Liée** → `minSpaceBelowStaff` — espace portée↔texte (TeX : fixe `3.48471ex`, JS reste en intervalles de portée) ; aussi override par ligne (§6) |
| `spacebeneathtext` | 0 cm | **Liée** → `spaceBeneathText` — marge sous le texte ; aussi override par ligne (§6) |
| `noteadditionalspacelinestext` | 0,14413 cm | sans équivalent — pas *par ligne* : espace additionnel sous la portée proportionnel à la profondeur des notes basses (`gregoriotex.lua` l.831-856, seuil `noteadditionalspacelinestextthreshold`) ; JS dimensionne par les bounds réels des glyphes, sans marge additionnelle |
| `abovelinestextraise` | 0,17351 cm | Consommée — delta sur le gap `0,5 si` entre portée et texte `al` (`altLineBaseline`/`altLineTextRect`) |
| `abovelinestextheight` | 0,3 cm | sans équivalent — TeX réserve une hauteur fixe, JS mesure la hauteur réelle des glypes |
| `translationheight` | 0,5 cm | sans équivalent — même raison (hauteur mesurée en JS) |
| `annotationseparation` | 0,05 cm | Consommée — espace entre les annotations empilées d'un `Annotations` (`Annotations.recalculateMetrics`, entre les lettres ou la boîte de ligne) ; remplace `textStyles.annotation.separation` (en em, sans effet) |
| `annotationraise` | −0,2 cm | Consommée — décalage vertical de l'annotation, avec ou sans lettrine (`ChantLine` pour la position par défaut, `annotationTop()` à côté d'une lettrine) |
| `commentaryseparation` | 0,05 cm | sans équivalent — pas de type « commentary » dans JS |
| `commentaryraise` | 0,17351 cm | sans équivalent — idem |
| `afterinitialshift` | 0,2 cm | sans équivalent — kern TeX autour de la lettrine ; JS positionne le drop cap via `dropCapPlacement` |
| `beforeinitialshift` | 0,2 cm | sans équivalent — idem |
| `manualinitialwidth` | 0 cm | Consommée — si > 0, remplace la largeur mesurée de la lettrine dans `lineExtent` |
| `minimalinitialwidth` | 0 cm | Consommée — plancher de la largeur **automatique** de la lettrine dans `lineExtent` ; ignorée si `manualinitialwidth` > 0, comme TeX (`gregoriotex-main.tex` l.353) |
| `minimalspaceatlinebeginning` | 0,05 cm | sans équivalent — sert à `\gre@calculate@bolshift` (algorithme TeX de décalage en début de ligne), absent en JS |
| `initialraise` | 0 cm | sans équivalent — composante du positionnement TeX de l'initiale |

#### NABC et paramètres de paragraphe

| Distance | Défaut TeX | Consommation |
|---|---|---|
| `nabcinterelementspace` | 0,06927 cm + | Consommée — delta sur `NabcDimensions.interElementSpace` dans `NabcNeumes` (espace `/` entre glyphes NABC) |
| `nabclargerspace` | 0,10938 cm + | Consommée — delta sur `NabcDimensions.largerSpace` (espace `//`) |
| `abovelinesnabcraise` | 0,17351 cm | Consommée — delta ajouté à `NabcDimensions.aboveLinesRaise` dans `layoutNabcLines` (baseline du NABC au-dessus de la portée) |
| `abovelinesnabcheight` | 0,3 cm | Consommée — delta sur `NabcDimensions.aboveLinesHeight` (hauteur réservée au-dessus de la baseline, `ChantLine.ts`) |
| `belowlinesnabcheight` | 0,6 cm | Consommée — delta sur `NabcDimensions.belowLinesHeight` (baseline du NABC sous la portée) |
| `parskip` | 1pt + 1pt | sans équivalent — espace *entre paragraphes* TeX ; un score = un paragraphe, JS rend un score à la fois |
| `lineskip` | 0pt + 1pt | sans équivalent — colle interligne TeX de secours quand les boîtes sont hautes ; JS empile par hauteur + `spaceBetweenSystems` |
| `baselineskip` | 55pt + 5pt − 5pt | sans équivalent — distance baseline-à-baseline TeX ; JS n'a pas de baseline de système, l'espacement est `spaceBetweenSystems` (réglage exsurge sans distance TeX) |
| `lineskiplimit` | 0pt | sans équivalent — seuil TeX pour basculer sur `lineskip` |
| `emergencystretch` | 0pt | sans équivalent — paramètre de paragraphe TeX sauvegardé/remplacé le temps de la gravure (`spaces.tex` l.86-120) ; la passe d'urgence du retour à la ligne JS est déjà illimitée (`LineBreaking.plan`, seuil `Infinity` dans la boucle `pretolerance`/`tolerance`) |

> Les seuils `additionaltopspacenabcthreshold`/`additionalbottomspacenabcthreshold`
> sont des **compteurs** TeX (intervalles de portée entiers), pas des distances :
> ils correspondent aux constantes `NabcDimensions.aboveThreshold` (4) et
> `belowThreshold` (1), sans équivalent `changeDim`.

> **Registre complet** : `gsp-default.tex` v6.2.0 déclare **164** distances et
> `GREGORIO_SPACES` les connaît toutes. Depuis P12, chacune est soit
> **consommée** (liaison de champ ou delta `gregorioShiftDelta`/
> `gregorioDistanceDelta`) soit **documentée « sans équivalent »** dans les
> tableaux ci-dessus — voir le détail par domaine dans
> `docs/distances-mapping.md` et `docs/commandes.md` §1.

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
| `ctxt.gregorio.barSpacing` (`"new"`/`"old"`) | `\gresetbarspacing{…}` | Famille de distances `bar@*` utilisée autour des barres : `"new"` (défaut) → `bar@<type>@standalone@text|notext`, `"old"` → `bar@<type>`. L'effet passe par `changeDim` sur ces distances (voir §Barres). |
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

Correspondances : `spaceabovelines`→marge haute (`minSpaceAboveStaff`,
**liée** — `changeDim` l'atteint aussi globalement), `spacelinestext`→espace
portée↔texte (`minSpaceBelowStaff`, liée), `spacebeneathtext`→marge sous le
contenu (`spaceBeneathText`, liée). La valeur par ligne **remplace** la
globale pour sa ligne seulement, comme en TeX.

---

## 6. Glyphes — filiation GregorioTeX (partiel)

| Commande JS | Équivalent TeX | Description |
|---|---|---|
| `ctxt.gregorio.changeGlyph(glyphe, remplacement)` | `\grechangeglyph{glyphe}{remplacement}` (approché) | Substitue un `GlyphCode` par un autre dans **tous** les rendus : notes, neumes et signes. Appliqué dans `GlyphVisualizer.setGlyph` — le code substitué est aussi celui que le layout lit (tournants d'inclinatum, stropha). `ctxt.invalidateNotationLayout()` est appelé. |
| `ctxt.gregorio.resetGlyph(glyphe)` | — | Oublie une substitution. |
| `ctxt.gregorio.glyphSubstitutions` (get) | — | Table de substitution courante `{ GlyphCode: GlyphCode }`. |

**Symboles greextra dans le texte** (`<v>…</v>`) : la fonte `greextra`
de GregorioTeX est embarquée (`src/greextraFont.ts`, data URI base64,
SIL OFL) et chargée via `document.fonts` (`FontFace`) à la création du
`ChantContext`. Les commandes de `gregoriotex-symbols.tex` sont
reconnues, insensibles à la casse comme TeX : `\greextra{Nom}`,
`\grecross`, `\grealtcross`, `\gredagger`, `\greheightstar`,
`\gresixstar`, `\GreStar`, `\gothrbar`, `\gothvbar`, les 30 symboles de
barres `\gre{A,R,V}Bar…` (Slant, SC, Small, Caption, Alt), les filets
`\greLineOne`…`\greLineFive`, les ornements `\greOrnamentOne/Two`, et
les dispatchers `\greseparator{n}{taille}` / `\greornamentation{n}{taille}`.
Le `{taille}` des symboles dimensionnés est **ignoré** (taille du texte
courant). Limites : `\ABar`/`\RBar`/`\VBar` (lettres barrées composites
lettre + barre kernée) et `\gredefsymbol{…}{…}{…}` (définitions
personnalisées) n'ont pas d'équivalent.

**`gregoriofont`** : `ctxt.gregorio.gregorioFont = "greciliae"` (défaut
TeX) ou `"gregorio"`/`"granapadano"`, suffixe `"-op"` admis
(`\gresetgregoriofont[op]{nom}`). Les glyphes à équivalent TeX simple
(têtes de notes, accidentals, mora, épisème, custodes, clefs C/F — ~49 par
spec, tables `glyphs`/`holeGlyphs`/`hollowGlyphs` comme les fontes
`-hole`/`-hollow` de TeX) sont extraits des TTF GregorioTeX en chemins SVG
(`src/gregorioFonts/`, générés par `tools/gregorio-fonts/`). Les neumes
composites (podatus/pes, torculus, porrectus…) et les glyphes
JS-spécifiques gardent les outlines JS ; les métriques de portée sont
inchangées. Défaut `undefined` = glyphes JS intégrés (pas `greciliae`
comme TeX — choix pour préserver les rendus existants).

**Limites** : TeX nomme une *fonte* + un *codepoint* ; les glyphes exsurge
sont des chemins SVG — le remplacement `changeGlyph` est un autre
`GlyphCode`. `defsymbol` est partiellement couvert par les commandes
grextra ci-dessus ; `\gredefsymbol` personnalisés sans équivalent.

---

## 7. API exsurge d'origine (filiation exsurge)

Commandes et champs qui existaient avant l'alignement GregorioTeX — pas de
commande TeX directe, ou seulement une correspondance approximative.

### Contexte et fonte

| Champ / méthode | Description |
|---|---|
| `ctxt.setFont(famille, taille=16, baseStyle?, fontDictionary?)` | Définit la fonte des textes et la taille de base ; recalcule `glyphScaling`/`staffInterval`. `baseStyle` → `ctxt.baseTextStyle` (propriétés CSS communes à tout le texte) ; `fontDictionary` → mesure OpenType JS (`textMeasuringStrategy = OpenTypeJS`). Accepte un objet `font` factice pour les tests. |
| `ctxt.textStyles` / styles par `TextType` | Taille, fonte, couleur de chaque type de texte — **10 types** : `supertitle`, `title`, `subtitle`, `leftRight`, `annotation`, `dropCap`, `al` (above staff), `choralSign`, `lyric`, `translation`. `setFont` les réinitialise sauf `textStyles.dropCap.size`. |
| `ctxt.fontStyleDictionary` | Styles CSS par tag de balisage : `b` (gras), `i` (italique), `u`/`ul` (souligné), `c` (rubrique), `sc` (**petites capitales**, `font-variant: small-caps`), `tt` (monospace), `v`, `e` (italique 90 %). |
| `ctxt.markupSymbolDictionary` | Mappe un symbole de balisage vers un tag `fontStyleDictionary` : `*`→`b`, `_`→`i`, `^`→`c`, `%`→`sc` — le markup `%…%` du gabc donne du texte en petites capitales. |
| `ctxt.specialCharMap` / `ctxt.specialCharText` / `ctxt.specialCharProperties` | Ce que `℣`, `℟`, `*` et `+` affichent, et leurs propriétés (ex. `℣`→`ut`). |
| `ctxt.specials` / `ctxt.asteriskProperties` / `ctxt.plusProperties` / `ctxt.textBeforeSpecialChar` / `ctxt.textAfterSpecialChar` | Affichage des caractères spéciaux `<sp>…</sp>`, et propriétés du `*`/`+` des paroles. |
| `ctxt.setRubricColor(couleur)` | Change la couleur des rubriques (`ctxt.rubricColor`, aussi `fontStyleDictionary.c`) — voir §4. |
| `ctxt.clearTextCache()` | Oublie les mesures de texte et styles fusionnés ; à appeler après avoir modifié `fontStyleDictionary`, `specialCharProperties`, `asteriskProperties`, `plusProperties` ou `specials` directement. |
| `ctxt.measureCanvasText` / `layoutFontkitText` / `measureOpenTypeText` | Mesure du texte (canvas, fontkit, OpenType) — `layoutFontkitText`/`measureOpenTypeText` prennent un paramètre `smallCaps` qui active la fonction OpenType `smcp`. |
| `ctxt.setFontFamilyAttributes` | Flag : applique les attributs de famille de fonte aux `<text>` SVG (cf. `Drawing.ts` ~l.4929). |
| `ctxt.setGlyphScaling(échelle)` | Échelle globale des glyphes et de l'espacement (`staffInterval` en découle). |
| `ctxt.setStaffHeight(px)` | Hauteur de la portée en px ; réapplique `staffLineThickness` et `glyphScaling`. |
| `ctxt.hasDefaultDropCapSize()` | `true` tant que `textStyles.dropCap.size` est la taille donnée par `setFont()` (×4 des paroles). |

### Espacement et mise en page (champs non liés)

| Champ | Défaut | Description |
|---|---|---|
| `ctxt.intraNeumeSpacing` | `staffInterval / 2` | Unité de base des micro-espacements (`TrailingSpaceMultiple`, `neumeSpaceMultipliers` en mode repli, `accidentalSpaceMultiplier`…) |
| `ctxt.neumeSpaceMultipliers` | `{ "/0":0.5, "/!":1, "/":1, "//":2, " ":2 }` | Multiplicateurs de repli pour les codes espace — **actifs seulement si la table est customisée** (sinon distances nommées, §1.4) |
| `ctxt.interSyllabicMultiplier` | 2,5 | **Lié** à `intersyllablespacenotes` — espace par défaut entre syllabes |
| `ctxt.interVerbalMultiplier` | 1 | **Lié** à `interwordspacenotes` — espace entre mots |
| `ctxt.accidentalSpaceMultiplier` | 2 | **Lié** à `alterationspace` — espace après un accidental (aussi après une barre et un custos inline : approximation JS, TeX n'a pas de distance dédiée pour ces cas) |
| `ctxt.minSpaceAboveStaff` | 2 si | **Lié** à `spaceabovelines` — marge minimum au-dessus de la portée |
| `ctxt.minSpaceBelowStaff` | 1 si | **Lié** à `spacelinestext` — espace portée↔texte / marge sous la portée |
| `ctxt.spaceBeneathText` | 0 si | **Lié** à `spacebeneathtext` — marge sous le texte |
| `ctxt.spaceBetweenSystems` | 1,5 si | Espace entre systèmes/portées — réglage exsurge sans distance TeX (TeX utilise la glue de paragraphe) |
| `ctxt.maxExtraSpaceInStaffIntervals` | 0,5 si | Espace max condensable |
| `ctxt.condensingTolerance` | 0,3 | Tolérance de condensation des espaces |
| `ctxt.hyphenWidth` / `ctxt.minLyricWordSpacing` | — | Largeur de trait d'union et espacement minimal des mots de paroles |
| `ctxt.finalHyphenDemerits` | 0 | Démerites TeX pour couper dans un mot en dernière ligne (`5000` = comportement Gregorio) |
| `ctxt.lineBreaking` | `"greedy"` | `"optimal"` = coupure de lignes par démerites (comme TeX/`LineBreaker`) |

### Couleurs et styles (champs historiques)
| Champ | Défaut | Description |
|---|---|---|
| `ctxt.neumeLineColor` | `"#000"` | Couleur des traits de neumes — prioritaire *sous* `elementStyles.neumes` |
| `ctxt.staffLineColor` | `"#000"` | Couleur des lignes de portée — sous `elementStyles.staffLines` |
| `ctxt.dividerLineColor` | `"#000"` | Couleur des barres — sous `elementStyles.dividers` |
| `ctxt.negativeFillColor` | `"#fff"` | Remplissage des contre-espaces de glyphes (masquage) |
| `ctxt.textColor` | `"#000"` | Couleur des textes |
| `ctxt.rubricColor` | `"#d00"` | Couleur des rubriques (décision produit : `#d00` conservé vs `#e5352c` TeX en attente) |
| `ctxt.backgroundColor` | `""` | Fond SVG — voir §4 |

### Lettrines et premiers mots

| Champ / méthode | Description |
|---|---|
| `new ChantScore(ctxt, mappings?, useDropCap?)` | `useDropCap` active la lettrine sur la première ligne ; le header gabc `initial-style` (valeurs `0`/`1`/`2`, legacy) le pilote aussi (`1`/`2` = lettrine, `0` = aucune). |
| `ctxt.dropCapLines` | Nombre de lignes que couvre la lettrine (défaut `1`) ; une fraction compte pour une ligne entière inférieure ; `0` désactive la lettrine. |
| `ctxt.dropCapPosition` | Où placer la lettrine : `"firsttop"` \| `"firstbaseline"` \| `"lastbaseline"` (défaut) \| `"lastbottom"` — équivalent de `\gresetinitialposition`. |
| `ctxt.dropCapAnchor` | Quelle partie de la lettrine va à `dropCapPosition` : `"top"` \| `"baseline"` (défaut) \| `"bottom"` — équivalent de `\gresetinitialanchor`. |
| `ctxt.textStyles.dropCap` | Style de la lettrine : taille ×4 des paroles par défaut (`defaultSize`), `padding` 1 si minimum de chaque côté ; `setFont()` n'écrase la taille que si elle n'a pas été fixée (`hasDefaultDropCapSize()`). |
| `score.dropCap` / `score.dropCapOnFirstLine(ctxt)` / `score.linesBesideDropCap()` | L'élément `DropCap` généré (première lettre majuscule du premier mot, sauf si balisée `%…%` petites capitales), la condition de placement, et le nombre de lignes à côté de la lettrine. |
| `ctxt.mergeAnnotationWithTextLeft` | Fonction optionnelle : fusionne l'annotation dans le texte de gauche/droite (sauf si une lettrine est présente). |
| `ctxt.firstWordStyle` / `firstSyllableStyle` / `firstSyllableInitialStyle` | Propriétés CSS appliquées au **premier mot** des paroles, à la **première syllabe** (après la lettrine éventuelle) et à l'**initiale de la première syllabe** — équivalent JS des styles TeX `firstsyllable`/`initial` de `\grechangestyle`. |
| `%…%` dans le gabc | Balisage exsurge de **petites capitales** (`fontStyleDictionary.sc`) — `Lyric.generateDropCap()` le détecte pour garder la lettrine en minuscules. |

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

### Réglages avancés

Champs publics de `ChantContext` sans commande TeX directe (ou équivalent
approché indiqué) :

| Champ / méthode | Défaut | Description |
|---|---|---|
| `ctxt.eolCustos` | `"auto"` | `"auto"` : un custos en fin de chaque ligne ayant des notes après ; `"manual"` : seulement après `z+`/`Z+` — équivalent `\greseteolcustos` |
| `ctxt.modeNumberSystem` | `"roman-majuscule"` | Format du numéro de mode dans le header : `"roman-majuscule"` (`VIII`), `"roman-minuscule"` (`viii`) ou `"arabic"` (`8`) — `\gresetmodenumbersystem` |
| `ctxt.defaultLanguage` | `language.latin` | Langue utilisée pour le centrage des voyelles et la segmentation des paroles quand une ligne de lyrics n'en précise pas |
| `ctxt.lyricCentering` | `"vowel"` | Sur quoi chaque lyric est centré sous sa notation : `"vowel"` (segment voyelle de la langue), `"syllable"`, `"firstletter"` — `\gresetlyriccentering` ; le centrage marqué dans le gabc (`{…}`) prime |
| `ctxt.translationCentering` | `"left"` | `"left"` : la traduction commence au bord gauche de la syllabe ; `"center"` : centrée sous son lyric — `\gresettranslationcentering` |
| `ctxt.lyricTie` | `"space"` | Rendu du `~` des paroles : `"space"` (espace insécable), `"undertie"`, `"overtie"`, `"doubletie"` (traits de liaison, comme `<sp>ut/ot/dt</sp>`) |
| `ctxt.repeatVerseNumbers` | `true` | Répète le numéro de verset (`<verseNum>`) sur chaque ligne de paroles d'une portée, comme la première ligne d'un hymne |
| `ctxt.italicMeansElision` | `true` | Les syllabes finissant en italique sont traitées comme élisions |
| `ctxt.defaultProtrusionFactor` | `1` | Fraction (0–1) du texte après `<pr>` sans facteur propre pouvant dépasser le bord droit de la portée — `\gresetprotrusionfactor{default}` |
| `ctxt.useExtraTextOnly` | `true` | Autorise les notations « texte seul » (`TextOnly`) dans une ligne |
| `ctxt.startExtraTextOnlyFromFirst` | `undefined` | `true` : les lignes de texte-seul commencent après le dernier lyric de la ligne plutôt qu'au début de celle-ci |
| `ctxt.minNotesLastLine` / `minSyllablesLastLine` | `0` | Indications de coupure de lignes : minimum de notes / syllabes sur la dernière ligne (aident `LineBreaking` en mode optimal) |
| `ctxt.lastLineJustified` | `false` | `true` : la dernière ligne est justifiée même sans barre finale, sans le plafond `maxExtraSpaceInStaffIntervals` — `\gresetlastline{justified}` (défaut TeX `ragged` ; `trimmed` = ragged + rognage des lignes de portée, sans équivalent JS) |
| `ctxt.inclinatumLeaning` | `true` | Les puncta inclinata penchent selon le gabc (`G0`/`G1`/`G2`) ou le contexte des notes voisines ; `false` = tous verticaux |
| `ctxt.ledgerLineHeuristic` | `true` | Heuristique Gregorio (`\gresetledgerlineheuristic`) : un épizema près d'une ligne de ledger est rapproché de la note quand il n'y a pas de ligne de ledger à cet endroit ; `false` = toujours placé comme s'il y en avait une |
| `ctxt.scaleDefs` / `setScaleDefs(on)` | `true` | `true` : les glyphes sont pré-redimensionnés dans `<defs>` et référencés par `<use x y>` ; `false` : redimensionnés à chaque `<use transform="scale(…)">` |
| `ctxt.fontLoadTimeout` | `3000` | Durée (ms) que `performLayoutAsync` attend une fonte de lyrics avant de mettre en page quand même |
| `ctxt.pixelRatio` | `devicePixelRatio` | Facteur de densité pour le rendu canvas |
| `ctxt.editable` | `undefined` | Drapeau exposé aux clients pour un mode éditable ; sans effet sur le rendu |
| `ctxt.autoColor` | `true` | Teinte les paroles de type directive (`LyricType.Directive`) avec `rubricColor` |
| `ctxt.noteIdPrefix` | `"note-"` | Préfixe des `id` des éléments `<note>` du SVG — à changer quand plusieurs scores coexistent dans une page |
| `ctxt.defIdPrefix` | `""` | Préfixe des `id`/`class` des defs et du `<style>` des SVG — requis pour inline plusieurs scores de tailles différentes dans une même page (voir le commentaire du champ) |
| `ctxt.syllableConnector` | `"-"` | Caractère reliant les syllabes d'un mot dans les textes |
| `ctxt.setMergeAnnotationWithTextLeft(on)` | — | `true` : fusionne l'annotation avec le texte de gauche via `__mergeAnnotationWithTextLeft` (sauf lettrine présente) ; `mergeAnnotationWithTextLeft` est le champ résultant |
| `ctxt.getFontFilenameForProperties` / `fontDictionary` | — | Fonctions/fournies pour la mesure OpenType JS (`TextMeasuringStrategy.OpenTypeJS`) |

---

## 8. Commandes GregorioTeX connues mais **sans équivalent**

Documenté dans `comparaison-commandes-et-plan.md` — pas (encore) implémenté :

- `gregoriofont` — **partiel** : `gregorio.gregorioFont` commute les 6
  specs (`greciliae`/`gregorio`/`granapadano` × `-op`) pour les glyphes à
  équivalent TeX simple (§6) ; neumes composites et glyphes JS-spécifiques
  inchangés. `\gresetglyphstyle` (medicaea/hufnagel/mensural) reste sans
  équivalent. `defsymbol` est partiellement couvert : les commandes
  greextra de `gregoriotex-symbols.tex` sont supportées dans `<v>` (§6),
  mais les définitions `\gredefsymbol` personnalisées ne le sont pas.
- `\greprintsigns` complet — clefs, custodes, slurs, NABC et textes restent toujours dessinés.
- Variantes no-break des codes espace (`/0!`, `//!`…) — le parseur gabc
  n'expose pas les préfixes `!` de `gregorio_space`.
- Le registre connaît les 164 distances de `gsp-default.tex` v6.2.0 ; celles
  sans site de consommation sont listées « sans équivalent » en §1.4.
- `\gresetbarspacing{new|old}` — partiellement couvert : `gregorio.barSpacing`
  choisit la famille `bar@*` vs `bar@*standalone*` (voir §Barres), mais
  l'algorithme de justification TeX (`maxbaroffset*`, `interwordspacetext@bars*`,
  `bar@allocation`, `spacearoundclefbars`) reste sans équivalent.

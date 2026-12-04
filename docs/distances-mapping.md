# Table de correspondance numérique — distances GregorioTeX ↔ exsurge

Document produit pour la phase **P0** du plan
`comparaison-commandes-et-plan.md`. Il donne, pour chaque distance nommée de
GregorioTeX (`tex/gregoriotex-gsp-default.tex`), sa valeur par défaut convertie
en **intervalles de portée** (staff intervals, « si »), la valeur actuelle
d'exsurge, et si les deux sont liées via `ctxt.distances` / `ctxt.gregorio`.

## Méthode de conversion

`texLengthToStaffIntervals()` (`src/texLengths.ts`) convertit une longueur TeX
en intervalles de portée à la taille de portée par défaut de Gregorio
(`\gre@factor 17`) :

```
1 intervalle de portée TeX = (30000 + 1500) * 17 / 2 = 267 750 sp
1 cm   = 1 864 567 sp  →  6,9625 si
1 pt   =    65 536 sp  →  0,2447 si
1 ex   =   282 215 sp  →  1,0539 si   (ex de cmr10)
```

Côté exsurge, `staffInterval` vaut 6,25 unités SVG par défaut (pour une
portée de 4 lignes) ; les valeurs « JS » ci-dessous sont exprimées dans la même
unité relative (multiples de `staffInterval`), de sorte que les deux colonnes
sont directement comparables.

> Les `plus`/`minus` (glue TeX) sont ignorés : exsurge n'a pas de modèle de
> justification horizontale. Seule la valeur de base est convertie.

## Distances liées (champs existants)

| Distance TeX | Défaut TeX | TeX (si) | JS (si) | Champ exsurge | Unité champ |
|---|---:|---:|---:|---|---|
| `intersyllablespacenotes` | 0.24cm | 1,671 | 1,25 | `interSyllabicMultiplier` | `intraNeumeSpacing` (×2,5) |
| `interwordspacenotes` | 0.29cm +glue | 2,019 | 0,50 | `interVerbalMultiplier` | `intraNeumeSpacing` (×1) |
| `alterationspace` | 0.07747cm | 0,539 | 1,00 | `accidentalSpaceMultiplier` | `intraNeumeSpacing` (×2) |
| `spaceabovelines` | 0cm | 0 | 2,00 | `minSpaceAboveStaff` | `staffInterval` |
| `spacelinestext` | 3.48471ex (fixe) | 3,672 | 1,00 | `minSpaceBelowStaff` | `staffInterval` |
| `spacebeneathtext` | 0cm | 0 | 0,00 | `spaceBeneathText` | `staffInterval` |
| `divisiofinalissep` | 0.1094cm | 0,762 | 1,00 | `divisioFinalisSeparation` | `intraNeumeSpacing` (×2) |

Notes :

- `divisiofinalissep` est la séparation des deux barres d'un divisio finalis
  (`::` en gabc, classe `Signs.DoubleBar`). La valeur JS historique
  (`intraNeumeSpacing * 2`) est conservée comme défaut ; TeX vaudrait ~1,52
  `intraNeumeSpacing`.
- `spaceabovelines` est le `\vskip` TeX *au-dessus des lignes de chaque
  système* ; il est lié à `minSpaceAboveStaff`, la marge haute des lignes JS
  (un minimum : le contenu au-dessus de la portée peut la dépasser).
  `spacelinestext` (espace lignes↔texte, `fixed` en TeX 6.2.0 comme en JS :
  taille absolue, indépendante de l'interligne) est
  lié à `minSpaceBelowStaff`, `spacebeneathtext` à `spaceBeneathText`.
  `spaceBetweenSystems` n'a **pas** d'équivalent TeX : l'espacement entre
  systèmes y est de la glue de paragraphe (`baselineskip`/`lineskip`).
- Les valeurs JS par défaut diffèrent volontairement des défauts TeX : le SVG
  historique d'exsurge est préservé. `ctxt.gregorio.loadSpaceConf("gsp-default")`
  applique les valeurs TeX (opt-in).

## Distances enregistrées mais non encore consommées par le layout

> **Statut** : ce document date de P0. Depuis P11–P12, chaque distance du
> registre est soit consommée (liaison ou delta), soit documentée
> « sans équivalent » — voir `docs/commandes.md` §1 pour le statut à jour.
> Les tableaux ci-dessous restent utiles pour les équivalences numériques.

Registre complet dans `GREGORIO_SPACES` (`src/Exsurge.Distances.ts`).
Principales distances par domaine, avec leur équivalent TeX en si :

### Espacement interne des neumes (aujourd'hui : `neumeSpaceMultipliers`)

| Distance TeX | TeX (si) | Usage TeX |
|---|---:|---|
| `interglyphspace` | 0,482 | espace entre glyphes d'une note |
| `interelementspace` | 0,482 | entre éléments (tête/queue) |
| `largerspace` | 0,762 | espace « large » (`//` en gabc) |
| `halfspace` | 0,241 | demi-espace (`/0`) |
| `glyphspace` | 1,524 | espace de glyphe additionnel |
| `spacebeforesigns` | 0,348 | avant les signes épais |
| `spaceaftersigns` | 0,571 | après les signes épais |
| `bitrivirspace` / `bitristrospace` | 0,482 | bielles de liquescence |

Repères JS actuels (`neumeSpaceMultipliers`, en `intraNeumeSpacing` = 0,5 si) :
`"/0"`→0,25 si · `"/!"`→0,5 si · `"/"`→0,5 si · `"//"`→1,0 si · `" "`→1,0 si.
Les valeurs TeX équivalentes approchées : `/0`≈`halfspace` (0,24), `/`≈`interglyphspace` (0,48), `//`≈`largerspace` (0,76), espace mot≈`intersyllablespacenotes`-like.

### Custodes

| Distance TeX | TeX (si) | Remarque |
|---|---:|---|
| `spacebeforeeolcustos` | 1,601 | espace avant le custos de fin de ligne |
| `spacebeforeinlinecustos` | 0,762 | avant un custos en milieu de ligne |
| `additionalcustoslineswidth` | 0,635 | sur-largeur des lignes du custos |
| `additionallineswidth` | 1,016 | sur-largeur des lignes d'annotations |

JS : le custos utilise `leadingSpace`/`trailingSpace` calculés par la boucle
de césure (`Exsurge.Chant.ChantLine.ts`) — aucune constante nommée dédiée ;
à lier en P4b.

### Clefs et changements de clef

| Distance TeX | TeX (si) | Remarque |
|---|---:|---|
| `clefchangespace` | 1,904 | espace autour d'un changement de clef |
| `spaceafterlineclef` | 1,601 | après la clef de début de ligne |
| `shortspaceafterlineclef` | 1,253 | variante courte |
| `noclefspace` | 0,696 | quand la ligne n'a pas de clef |
| `afterclefnospace` | 0 (+glue) | après clef sans espace |
| `spacearoundclefbars` | 0,254 | autour des barres de clef |

JS : pas de champ dédié — l'espace après clef vient du `leadingSpace` de la
notation clef et des règles de `neumeSpaceMultipliers`. À lier en P4a.

### Barres et texte

| Distance TeX | TeX (si) | Remarque |
|---|---:|---|
| `divisiofinalissep` | 0,762 | **lié** → `divisioFinalisSeparation` |
| `notebarspace` | 2,222 | espace note↔barre |
| `textbartextspace` | 1,714 | entre texte et barre |
| `maxbaroffsettextleft` / `…textright` | 2,089 / 1,044 | décalage max des barres |

JS : `DivisioMinimis`/`HalfBar`/`FullBar`/`DominicanBar` n'ont pas de champ
d'espacement dédié (barres collées au contexte). À lier en P4a.

### Shifts verticaux de signes (P4b)

| Distance TeX | TeX (si) |
|---|---:|
| `overslurshift` / `underslurshift` | 0,348 / 0,070 |
| `annotationseparation` / `annotationraise` | 0,348 / −1,393 |
| `commentaryseparation` / `commentaryraise` | 0,348 / 1,208 |
| `choralsignupshift` / `choralsigndownshift` | 0,317 / 0,063 |
| `beforelowchoralsignspace` | 0,317 |
| `overhepisema*shift` (4 distances) | 0,159–0,765 |
| `underhepisema*shift` (4 distances) | 0,192–0,765 |
| `hepisemamiddleshift` | 0,502 |
| `vepisemalowshift` / `vepisemahighshift` | −0,088 / 0,462 |
| `raresignshift` | 1,275 |
| `braceshift` / `curlybraceaccentusshift` | 0 / −0,348 |

JS : les shifts sont codés en dur dans les classes de `Exsurge.Chant.Signs.ts`
(p. ex. `addInParentheses` : `staffInterval/8` d'écart, hauteur
`staffInterval*1.5`). Aucun n'est encore lié au registre.

### Système / texte

| Distance TeX | TeX (si) | Remarque |
|---|---:|---|
| `spaceabovelines` | 0 | **lié** → `minSpaceAboveStaff` (marge haute, minimum) |
| `spacelinestext` / `spacebeneathtext` | 3,672 / 0 | **liées** → `minSpaceBelowStaff` / `spaceBeneathText` |
| `abovelinestextheight` / `abovelinestextraise` | 2,089 / 1,208 | zone de texte |
| `translationheight` | 3,482 | hauteur de traduction |
| `clivisalignmentmin` | 2,089 | alignement minimal des clivis |
| `minimalspaceatlinebeginning` | 0,348 | marge de début de ligne |
| `initialraise` / `manualinitialwidth` | 0 / 0 | initiales ornementales |
| `afterinitialshift` / `beforeinitialshift` | 1,393 | shifts d'initiale |

JS : `minSpaceAboveStaff`=2 si (**lié** `spaceabovelines`),
`minSpaceBelowStaff`=1 si (**lié** `spacelinestext`),
`spaceBeneathText`=0 si (**lié** `spacebeneathtext`),
`spaceBetweenSystems`=1,5 si (non lié — pas de distance TeX).
`maxExtraSpaceInStaffIntervals`=0,5 si
et `minLedgerSeparation`=0 n'ont pas d'équivalent TeX direct.

### NABC

| Distance TeX | TeX (si) |
|---|---:|
| `nabcinterelementspace` | 0,482 |
| `nabclargerspace` | 0,762 |

### Divers / non-distance

| Distance TeX | Valeur TeX | Conversion | Remarque |
|---|---|---:|---|
| `parskip` | 1pt +1pt | 0,245 (+0,245 si) | glue seule |
| `lineskip` | 0pt +1pt | 0 | spacing TeX des lignes |
| `baselineskip` | 55pt +5pt −5pt | 13,459 | interligne de base |
| `lineskiplimit` | 0pt | 0 | — |
| `moraadjustment` / `moraadjustmentbar` | 0,05cm / 0,05cm | 0,348 / 0,348 | ajustement des moras |
| `alterationadjustmentbar` | 0,07cm | 0,488 | ajustement des altérations |
| `beforealterationspace` | 0,1cm | 0,696 | avant altérations |
| `clefflatspace` | 0,05469cm | 0,381 | espace bémol de clef |
| `zerowidthspace` / `maximumspacewithoutdash` | 0 | 0 | — |
| `intersyllablespacestretchhyphen` | 0 +0,05cm glue | 0 | glue du trait d'union |

## Écarts structurels à connaître

- **Glue TeX ignoré** : `plus`/`minus` sont supprimés au parsing
  (`texLengthToStaffIntervals`). exsurge n'a pas de justification ; si un
  jour elle est ajoutée, il faudra stocker `stretch`/`shrink` dans
  `DistanceSpec`.
- **Unité de référence** : la colonne « TeX (si) » est à la taille de portée
  `\gre@factor 17`. `ctxt.gregorio.staffSize` reproduit ce facteur
  (`staffInterval` ∝ n/17).
- **`ex`/`em`** : convertis avec la fonte cmr10 de TeX
  (`ex`=4,30554pt, `em`=10pt) — approximation documentée, la fonte réelle
  du document TeX peut différer.

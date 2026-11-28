# Commandes GregorioTeX modifiant l'apparence d'une partition

Analyse fondée sur le PDF `GregorioRef-1.pdf` (GregorioTeX **4.2.0**, 2016) et le dépôt `gregorio-project/gregorio` (actuellement **6.2.0** — les commandes ajoutées depuis la 4.2.0 sont signalées « (6.x) »).

Sources :

- PDF : `C:\Users\msergent\Downloads\GregorioRef-1.pdf` (sections citées §x.y)
- Dépôt : `https://github.com/gregorio-project/gregorio` — fichiers `tex/gregoriotex-*.tex`, `tex/gregoriotex-gsp-default.tex`, `doc/Command_Index_User.tex`

---

## 1. Dimensionnement global

| Commande | Ce qu'elle modifie | Calcul / valeur par défaut | Unité | Couleur | Références |
|---|---|---|---|---|---|
| `\grechangestaffsize{n}` | Taille générale de la portée (toutes les distances « scalables ») | `n` entier, défaut **17**. Toutes les distances scalables sont multipliées par `n/17` via `\gre@changedimenfactor` → `\gre@changeonedimenfactor` (nouveau = ancien × nouveau facteur / ancien facteur, en arithmétique entière). La hauteur des lignes de portée dérive des métriques de la fonte en points TeX : `stafflineheight = 1500sp × stafflinefactor`, `interstafflinespace = (30000sp + 1500sp) × facteur − 1500sp × stafflinefactor` | Entier sans unité (facteur relatif) ; le résultat physique est en `sp`/`pt` TeX | — | PDF §2.2.3 ; `tex/gregoriotex-main.tex` (~L1699-1722, L1974), `tex/gregoriotex-spaces.tex` (~L169-197, L1994) |
| `\grechangestafflinethickness{n}` | Épaisseur des lignes de portée | `n` entier sur la même échelle que le facteur de taille ; défaut = taille (17). Affecte `stafflinefactor` ; peut être rendu non-scalable via `\grescaledim{stafflinefactor}{...}` | Entier sans unité | — | PDF §2.2.3, §2.2.4 ; `tex/gregoriotex-gsp-default.tex` (~L101), `tex/gregoriotex-spaces.tex` (~L196-206) |

## 2. Distances nommées (mécanisme général)

Toutes les distances listées en §3 se modifient avec les commandes suivantes. La valeur est une **chaîne de dimension TeX** (pas un register) : ex. `0.06927 cm plus 0.00363 cm minus 0.00363 cm` ; `plus`/`minus` = glue extensible (« rubber »). Défauts majoritairement en **cm** (conversion non arrondie d'anciens « small points »), quelques-unes en `ex` ou `pt`.

| Commande | Rôle | Unité / format | Références |
|---|---|---|---|
| `\grecreatedim{nom}{valeur}{fixed\|scalable\|inherited}` | Crée une distance (utilisé dans les fichiers `gsp-*.tex`) | Chaîne de dimension TeX ; `scalable` = mise à l'échelle avec le facteur de taille, `inherited` = reprend la valeur d'une autre distance | PDF §2.2.4 ; `tex/gregoriotex-spaces.tex` (~L1562) |
| `\grechangedim{nom}{valeur}{fixed\|scalable\|inherited}` | Modifie une distance existante | Idem | PDF §2.2.4 ; `tex/gregoriotex-spaces.tex` |
| `\grechangenextscorelinedim{n}{nom}{valeur}{flag}` | Modifie une distance **uniquement pour la ligne n° n** du prochain score inclus ; ne concerne que `spaceabovelines`, `spacebeneathtext`, `spacelinestext` | `n` entier ; valeur = chaîne TeX | PDF §2.2.4 ; `tex/gregoriotex-spaces.tex` |
| `\grescaledim{nom}{mot-clé}` | Active/coupe la mise à l'échelle d'une distance avec la taille de portée ; `stafflinefactor` accepté en 1er argument | `yes/true/on/scalable` ou toute autre chaîne = pas de scaling | PDF §2.2.4 ; `tex/gregoriotex-spaces.tex` |
| `\grechangecount{nom}{entier}` | Modifie un count ou une pénalité (valeurs numériques : espacements min., pénalités de coupure) | Entier | PDF §2.2.4, §2.3, §2.5 ; `tex/gregoriotex-spaces.tex` |
| `\greloadspaceconf{id}` | Charge un fichier de configuration `gsp-id.tex` ; les valeurs sont **re-mises à l'échelle** du facteur courant | `id` = identifiant du fichier | PDF §2.2.4 ; `tex/gregoriotex-spaces.tex` (~L1617) |
| `\greconffactor` (count, dans le .gsp) | Indique le facteur de taille pour lequel les valeurs du fichier sont données (défaut **17**) ; sert de référence au re-scaling | Entier | PDF §2.2.4 ; `tex/gregoriotex-gsp-default.tex` (~L95) |

## 3. Noms de distances modifiables (arguments des commandes ci-dessus)

Unité : **chaîne de dimension TeX**, quasi toujours `cm` par défaut (rubber `plus/minus` éventuel). Référence des défauts : `tex/gregoriotex-gsp-default.tex` ; documentation : PDF §2.4 (+§2.4.1 pour les barres).

| Distance | Défaut (4.2.0) | Rôle |
|---|---|---|
| `interglyphspace` | 0.06927 cm ±0.00363 | Espace entre glyphes d'un même élément |
| `interelementspace` | 0.06927 cm +0.00182 −0.00363 | Espace entre éléments |
| `largerspace` | 0.10938 cm +0.01822 −0.00911 | Espace élargi entre éléments |
| `halfspace` | 0.03463 cm +0.00091 −0.00182 | Demi-espace |
| `glyphspace` | 0.21877 cm +0.01822 −0.01822 | Espace de la taille d'une note |
| `zerowidthspace` | 0 cm | Espace nul |
| `alterationspace` | 0.07747 cm | Altération (bémol/#) → glyphe suivant |
| `clefflatspace` | 0.05469 cm ±0.00638 | Clé → bémol |
| `beforealterationspace` | 0.1 cm | Début de ligne → altération initiale |
| `beforelowchoralsignspace` | 0.04556 cm ±0.00638 | Avant un choral signe bas |
| `spaceafterlineclef` / `shortspaceafterlineclef` | 0.27345 cm +0.14584 −0.01367 / 0.2 cm +0.2 −0.01367 | Après une clé en tête de ligne (variante « short » si note éloignée verticalement) |
| `afterclefnospace` | 0 cm +0.27345 | Espace extensible en début de ligne sans clé |
| `noclefspace` | 0.1 cm | Début de ligne sans clé |
| `clefchangespace` | 0.27345 cm +0.14584 −0.01367 | Autour d'un changement de clé |
| `intersyllablespacenotes` / `interwordspacenotes` | 0.24 cm / 0.27 cm +0.15 −0.05 | Min. entre notes de syllabes / de mots différents |
| `intersyllablespacestretchhyphen` | 0 cm +0.05 | Stretch ajouté à la césure auto |
| `interwordspacetext` | **1 ex** +0.15 −0.05 | Min. entre textes de mots différents |
| `interwordspacenotes@alteration`, `intersyllablespacenotes@alteration` | 0.1 cm (+0.07 −0.01) / 0.1 cm | Variantes si la 2ᵉ syllabe commence par une altération |
| `interwordspacenotes@euouae`, `interwordspacetext@euouae` | 0.19 cm +0.1 −0.05 / **0.8 ex** +0.1 −0.05 | Blocs EUOUAE |
| `bitrivirspace`, `bitristrospace` | 0.06927 cm +0.00182 −0.00546 | Entre notes d'une bivirga/trivirga, bistropha/tristropha |
| `punctuminclinatum*` (12 variantes : shift, unisonshift, bigshift, maxshift, anddebilis, big/max, ascendingshift, descendingshift, inclinatumbig/max…) | ≈ −0.079 à +0.179 cm (voir PDF) | Espacements fins entre puncta inclinata selon ambitus/monte-descente |
| `*inclinatumtonobar*` (6 variantes shift/bigshift/maxshift, desc./asc.) | ≈ −0.025 à +0.239 cm | Ponctum inclinatum → glyph sans hampe |
| `maximumspacewithoutdash` | 0 cm | Espace max. sans tiret entre syllabes |
| `spacebeforesigns` / `spaceaftersigns` | 0.05 cm ±0.004 / 0.08203 cm +0.0082 −0.0082 | Autour de punctum mora / augmentum duplex |
| `moraadjustment`, `moraadjustmentbar` | 0.05 cm / 0 cm | Décalage d'une syllabe après un punctum mora (variante « bar ») |
| `alterationadjustmentbar` | 0.07 cm | Décalage d'une altération après une barre |
| `additionallineswidth`, `additionalcustoslineswidth` | 0.14584 cm / 0.09114 cm | Largeur des lignes supplémentaires / du custos |
| `spacebeforeinlinecustos`, `spacebeforeeolcustos` | 0.10938 cm +0.01822 −0.00911 / 0.3 cm (6.x : 0.23 cm) | Avant custos en ligne / en fin de ligne |
| `afterinitialshift`, `beforeinitialshift` | 0.2457 cm | Autour de l'initiale |
| `manualinitialwidth` | 0 cm | Force la largeur de l'initiale (ignoré si 0) |
| `minimalspaceatlinebeginning` | 0.05 cm | Espace mini devant les lyrics en début de ligne |
| `initialraise` | 0 cm | Relèvement de l'initiale |
| `annotationseparation`, `annotationraise` | 0.05 cm / 0 cm | Entre lignes d'annotation / relèvement de l'annotation |
| `commentaryseparation`, `commentaryraise` | 0.05 cm / 0.2 cm | Idem pour le commentaire (réf. biblique) |
| `choralsigndownshift`, `choralsignupshift` | 0.00911 cm / 0.04556 cm | Décalages verticaux des choral signes |
| `translationheight` | 0.5 cm | Hauteur réservée à la traduction |
| `spaceabovelines` | 0.45576 cm +0.36461 −0.09114 | Espace au-dessus de la portée |
| `spacelinestext` | 0.60617 cm | Entre lignes de portée et bas du texte |
| `spacebeneathtext` | 0 cm | Sous le texte |
| `abovelinestextraise` | −0.1 cm | Hauteur du texte au-dessus des lignes |
| `abovelinestextheight` (6.x : +`noteadditionalspacelinestext`) | 0.3 cm | Seuil de hauteur du texte au-dessus des lignes |
| `braceshift`, `curlybraceaccentusshift` | 0 cm / −0.05 cm | Décalage d'accolade / d'accentus d'accolade |
| `clivisalignmentmin` | 0.3 cm | Seuil de l'alignement du clivis |
| `nabcinterelementspace`, `nabclargerspace` | idem interelement/largerspace | Notation ancienne |
| `overslurshift`, `underslurshift` | 0.05 / 0.01 cm | Relèvement des ligatures sur/sous notes |
| `divisiofinalissep` | 0.1094 cm | Séparation des deux barres d'un divisio finalis |
| `overhepisemalowshift`, `overhepisemahighshift`, `underhepisemalowshift`, `underhepisemahighshift`, `hepisemamiddleshift` | 0.02287 / 0.10066 / 0.02763 / 0.10981 / 0.07206 cm | Placements verticaux des épizemata |
| `vepisemalowshift`, `vepisemahighshift` | −0.01262 / 0.06634 cm | Épizemata verticaux |
| `linepunctummorashift`, `spacepunctummorashift`, `spaceamonepespunctummorashift`, `lineporrectuspunctummorashift`, `spaceporrectuspunctummorashift` | −0.063 à +0.046 cm | Hauteur du point d'orgue selon position |
| `raresignshift` | 0.18302 cm | Signe « rare » |
| `parskip`, `lineskip`, `baselineskip`, `lineskiplimit` | 0pt+1pt / 1pt / 14.5pt / 0pt | Interlignes internes à la partition (pt) |
| `bar@virgula`, `bar@virgula@short`, `bar@minima`, `bar@minima@short`, `bar@minor`, `bar@dominican`, `bar@maior`, `bar@finalis` (+ variantes `@standalone@text/notext`, `@short`, et en 6.x `bar@minimis*`, `bar@virgulaparen*`, `bar@minimaparen*`) | ≈0.16–0.29 cm + rubber | Espaces autour des barres (algorithme ancien : dans la syllabe ; nouveau : standalone) |
| `bar@finalfinalis` (+`@standalone@text/notext`) | 0.29169 cm +0.07292 −0.27345 | Avant le divisio finalis final |
| `spacearoundclefbars` | 0.03645 cm +0.00455 −0.0009 | Autour des barres entre custos et clé |
| `bar@rubber` | 0 cm +0.22787 −0.02 | Glue ajouté des deux côtés des barres standalone (doit garder une base 0) |
| `textbartextspace`, `notebarspace` | 0.24611 cm +0.13672 −0.04921 / 0.31903 cm +0.27345 −0.02824 | Texte↔barre, note↔barre (ancien algo) |
| `maxbaroffsettextleft/right` (+`@nobar`, `@eol`) | 0.6 / 0 cm ; 12 cm (@nobar) ; 0 (@eol) | Écart max. centre barre ↔ centre texte (nouvel algo) |
| `interwordspacetext@bars` (+`@euouae`, `@notext`, `@notext@euouae`) | 0.7–1 **ex** | Espace texte quand une syllabe ne contient qu'une barre |

## 4. Couleurs

| Élément / commande | Valeur par défaut | Format accepté | Références |
|---|---|---|---|
| `gregoriocolor` (couleur nommée) | `RGB 229,53,44` (rouge) | Redéfinissable par `\definecolor{gregoriocolor}{...}` (xcolor en LaTeX, color en PlainTeX). Utilisée pour le texte des balises `<c></c>` du gabc (`\GreColored`) et le style `nabc` (notation ancienne) | PDF §2.6 ; `tex/gregoriotex.sty` L100, `tex/gregoriotex.tex` L103,135,273 |
| `grebackgroundcolor` | `RGB 255,255,255` (blanc) | Idem `\definecolor` ; sert à « masquer » les éléments imprimés mais non visibles (ligne de portée traversant un punctum cavum, etc.) | PDF §2.6 ; `tex/gregoriotex.tex` L102 ; `tex/gregoriotex-signs.tex` (~L2454, 2681) |
| `\gresetlinecolor{nom}` | noir (défaut) ; usage courant : `gregoriocolor` ou `black` | **Nom de couleur** : en LaTeX `\color[named]{#1}` (couleur définie via `\definecolor` ou nom prédéfini) ; en PlainTeX `\color{#1}`. Agit sur `normalstafflines` | PDF §2.2.5 ; `tex/gregoriotex.sty` L139, `tex/gregoriotex.tex` L152 |
| `\grechangestyle{élément}{code TeX on}[code off]` | styles par défaut (liste : `normalstafflines`, `translation`, `abovelinestext`, `annotation`, `commentary`, `elision`, `firstsyllable`, `initial`, `modedifferentia`, `mode*`, `nabc`, `additionalstafflines`, etc.) | Tout code TeX, y compris `\color{...}`/`\definecolor` — permet de colorer n'importe quel élément de la partition | PDF §2.2.10 ; `tex/gregoriotex.sty` L172-176 |

## 5. Autres commandes d'apparence

| Commande | Effet | Références |
|---|---|---|
| `\gresetlines{visible\|invisible}` (+`phantom`/`hphantom` en 6.x) | Affiche/masque les lignes de portée | PDF §2.2.5 |
| `\gresetlinesbehindpunctumcavum`, `\gresetlinesbehindalteration` (+`\gresetlinesbehinddottedbar` en 6.x) | Lignes de portée visibles derrière punctum cavum / altérations / barres pointées | PDF §2.2.5 |
| `\gresetgregoriofont[op]{greciliae\|gregorio\|granapadano}` | Police des neumes ; `op` = jeu dominicain | PDF §2.2.6 ; `tex/gregoriotex-main.tex` (~L1707) |
| `\gresetgregoriofontscaled[op]{police}{facteur}` | Idem + facteur d'échelle de fonte (100000 = 1× ; sert aux polices tierces) | PDF §2.2.6 |
| `\grechangeglyph{glyphe}{police}{codepoint\|.variante}` / `\greresetglyph{glyphe}` | Substitution de glyphes (sauf `*` = toutes polices) | PDF §2.2.7 |
| `\gredefsymbol`, `\gredefsizedsymbol`, `\gredefbarredsymbol`, `\gresimpledefbarredsymbol`, `\grelatexsimpledefbarredsymbol` | Définit de nouveaux symboles/glyphes (TEX ou image) | PDF §2.2.7-2.2.9 |
| `\gresetpunctumcavum`, `\gresethepisema`, `\gresetabovelinestext`, `\gresetnoteadditionalspacelinestext`, `\gresetalterationeffect`, `\gresetnabc`, `\gresetunisonbreakbehavior`, `\gresetinitialposition`, `\gresetinitialanchor`, `\grechangenextscorelinecount`, `\grechangecavumglyph`/`\greresetcavumglyph`, `\greloadholehollowfonts`, `\grebolshiftcleftype`/`\grelocalbolshiftcleftype`, `\grebracemetapostpreamble` | Réglages fins ajoutés en 6.x (comportements du punctum cavum, épizema, position de l'initiale, comptage de lignes, etc.) — non présents dans le PDF 4.2.0 ; voir `doc/Command_Index_User.tex` du dépôt | Dépôt `doc/` |
| `\grechangestyle` (voir §4) et styles d'éléments | Graisse/italique/taille/couleur du texte, annotations, traduction, etc. | PDF §2.2.10 |
| `\greannotation`, `\grecommentary`, `\greillumination`, `\gresetinitiallines`, `\gresetmodenumbersystem`, `\gresetlyrics` | Éléments textuels au-dessus/autour de la portée | PDF §2.2.11 |
| `\gresetlyriccentering`, `\gresetgabcforcecenters`, `\gresettranslationcentering`, `\gresetannotationby`, `\gresetannotationvalign`, `\gresetsyllablerewriting`, `\gresetlyrictie` (6.x) | Alignement des lyrics/traductions/annotations | PDF §2.2.12 |
| `\gresetbreakbeforeeuouae`, `\gresetbreakineuouae`, `\gresetbreakintranslation`, `\gresetcustosalteration`, `\greseteolcustos`, `\greseteolcustosbeforeeuouae`, `\greseteolshifts`, `\gresetbolshifts`, `\gresetlastline`, `\gresetunbreakablesyllablenotes{3 entiers}` | Comportement des sauts de ligne, custos, tirets | PDF §2.2.13 |
| `\gresetshiftaftermora`, `\gresetbarspacing{new\|old}` | Espacement autour des barres / algorithme de placement des barres | PDF §2.2.14 |
| `\gresetnotes`, `\greprintsigns{signe}{enable\|disable}` | Visibilité des notes et des signes rythmiques (épizema, point d'orgue) | PDF §2.2.15 |
| `\gresethyphen`, `\gresetemptyfirstsyllablehyphen`, `\greseteolhyphen`, `\gresethyphenprotrusion{n}` (+`\gresetprotrusionfactor` en 6.x) | Césure et débordement des traits d'union | PDF §2.2.16 |
| `\gresetclef`, `\gresetclivisalignment` | Visibilité des clés ; alignement du clivis | PDF §2.2.17-2.2.18 |
| `\gresetbracerendering[brace\|underbrace\|curlybrace\|barbrace]{metapost\|font}`, `\grebarbracewidth` (défaut .58879, valeur « em-relative » adimensionnelle) | Rendu des accolades | PDF §2.2.19 |
| `\gresetheadercapture`, `\grebeforeheaders`, `\greafterheaders` | Capture des en-têtes gabc et injection de code TeX | PDF §2.2.20 |
| `\gresetnabcfont{police}{taille pt}` | Police/taille de la notation ancienne | PDF §2.2.21 |

## Remarques

- Les « Gregorio Controls » (`\Gre…`, CamelCase) et les macros internes `gre@…` sont écrits par l'outil `gregorio` dans les `.gtex` — le PDF déconseille de les modifier directement (§3-4 du PDF).
- Écarts de version : le PDF documente la 4.2.0 ; le dépôt (6.2.0) ajoute des distances (`bar@minimis*`, `bar@virgulaparen*`, `minimalinitialwidth`, `bracketupshift/downshift`, `uprightpunctuminclinatumshift`, `noteadditionalspacelinestext`) et des commandes listées « (6.x) » ci-dessus.

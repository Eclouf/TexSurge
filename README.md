<p align="center">
  <img src="assets/img/logo.svg" alt="TexSurge" width="120">
</p>

<h1 align="center">TexSurge-ts</h1>

<p align="center">
  <em>Rendu de chant grégorien en notation carrée — JavaScript / TypeScript,
  aligné sur GregorioTeX.</em>
</p>

<p align="center">
  <strong>TexSurge</strong> = contraction de <strong>GregorioTeX</strong> et
  <strong>exsurge</strong> : le TeX et l'existant JS réunis dans une seule
  bibliothèque. <strong>TexSurge-ts</strong> est le nom de ce projet — le fork
  TypeScript d'<a href="https://github.com/bbloomf/exsurge">exsurge</a>
  (exsurge-ts), qui rend le chant grégorien en SVG à partir de code
  <a href="https://gregorio-project.github.io">gabc</a>.
</p>

<p align="center">
  <strong>Statut : Bêta</strong> — le rendu est fonctionnel et vérifié par
  ~2100 tests ; l'alignement sur GregorioTeX est en cours (voir
  <a href="avancement.md">avancement.md</a>).
</p>

---

## Le site

Un mini-site statique dans [`site/`](site/) permet d'essayer la bibliothèque
dans le navigateur (aucune installation) :

| Page | Contenu |
|---|---|
| [`site/index.html`](site/index.html) | Présentation du projet et état d'avancement par phase (P0–P12 livrés, P13 proposée) |
| [`site/doc.html`](site/doc.html) | Référence des commandes : distances nommées, visibilité, couleurs, glyphes, convertisseur TeX→exsurge, API d'origine — avec volet latéral |
| [`site/test.html`](site/test.html) | Banc d'essai : chaque commande `ctxt.gregorio` testable en direct, une par une, avec aperçu SVG immédiat |
| [`site/distances.html`](site/distances.html) | Les 164 distances nommées : description, commande TeX, héritage exsurge, plage conseillée et aperçu SVG live par distance — régénérer les données avec `node tools/build-distances-data.mjs` |
| [`site/convert.html`](site/convert.html) | Convertisseur GregorioTeX → exsurge en ligne : collez le `.tex` et les `.gabc`, obtenez `config.js`, `report.md` et un aperçu SVG |

Pour le lancer : `npx serve site` (ou n'importe quel serveur statique) puis
ouvrir `index.html`. `site/exsurge.min.js` est une copie du build UMD —
le régénérer avec `npm run build:umd` puis copier `dist/exsurge.min.js` et
son `.map` dans `site/`.

## Fonctionnalités

- **Rendu gabc → SVG** (ou canvas, ou nœud DOM) : portées, neumes, épisses,
  moras, ictus, lyriques, traductions, NABC, pagination, custodes, clefs.
- **API `ctxt.gregorio`** : alignement sur les commandes GregorioTeX —
  **164 distances nommées** (`\grechangedim`, `\grecreatedim`, `\grescaledim`,
  `\greloadspaceconf`), échelle de portée (`\grechangestaffsize`),
  épaisseur et visibilité des lignes, `printNotes`/`printSigns`, couleurs
  (`\gresetlinecolor`, `\gregoriocolor`, `\grebackgroundcolor`), styles par
  élément, dimensions par ligne (`\grechangenextscorelinedim`), compteurs et
  substitutions de glyphes.
- **Distances liées** : les ~20 distances consommées par le layout agissent sur
  les champs de `ChantContext` (`interSyllabicMultiplier`,
  `spaceAfterLineClef`, `divisioFinalisSeparation`…) — les modifier par
  `changeDim` modifie le rendu, et inversement. Les autres distances restent
  enregistrées pour compatibilité des noms (voir `docs/commandes.md` §8).
- **Fontes de neumes** : `gregorio.gregorioFont` commute les 6 specs TeX
  (`greciliae`/`gregorio`/`granapadano` × `-op`) pour les glyphes simples —
  extraites des TTF GregorioTeX par `tools/gregorio-fonts/` ; la fonte
  `greextra` (ornements `<v>`) est embarquée en data URI.
- **Convertisseur TeX → exsurge** : `tools/tex2texsurge` traduit le préambule
  `.tex` d'une partition GregorioTeX en `config.js` (distances, styles,
  couleurs, `\gresetspecial`…) et copie le `.gabc` ; le même moteur tourne
  dans le navigateur sur `site/convert.html`.
- **NABC** : neumes de Saint-Gall et de Laon (gregall, gresgmodern, grelaon)
  convertis depuis les fontes de Gregorio.

La référence complète des commandes et réglages est dans
[docs/commandes.md](docs/commandes.md) ; le suivi détaillé de
l'alignement GregorioTeX est dans [avancement.md](avancement.md) et
[comparaison-commandes-et-plan.md](comparaison-commandes-et-plan.md).

## Synopsis

TexSurge-ts permet aux développeurs de créer des images SVG de notation
carrée à partir de code gabc. Ces SVG peuvent être insérés dans le DOM ou
utilisés pour la présentation.

### Exemple de code

D'abord, créer un `ChantContext` qui contient les réglages de rendu :

```javascript
var ctxt = new exsurge.ChantContext();
```

Puis, créer un `ChantScore` depuis du code gabc :

```javascript
var gabc = "(f3) EC(ce!fg)CE(f) *(,) ad(fe~)vé(f!gwhf)nit(f) (,)"
var mappings = exsurge.Gabc.createMappingsFromSource(ctxt, gabc);
var score = new exsurge.ChantScore(ctxt, mappings, true);
```

Enfin, laisser le `ChantScore` gérer la mise en page et utiliser le SVG :

```javascript
// perform layout on the chant
score.performLayout(ctxt, function() {
  score.layoutChantLines(ctxt, 1000, function() {

    // render the score to svg code
    var svgNode = document.createElement('div');
    var innerHtml = score.createDrawable(ctxt);
    svgNode.innerHTML = innerHtml;
    document.body.appendChild(svgNode);
  });
});
```

### Commandes GregorioTeX

Les commandes `ctxt.gregorio` reprennent la syntaxe TeX de Gregorio. Par
exemple, `\grechangestaffsize{20}` en TeX correspond à :

```javascript
ctxt.gregorio.staffSize = 20;   // taille de portée en 17èmes (17 = défaut)
```

et `\grechangedim{largerspace}{0.3cm}` à :

```javascript
ctxt.gregorio.changeDim("largerspace", "0.3cm");
```

Les valeurs acceptées sont les intervalles de portée (nombres), les longueurs
TeX (`"0.3cm"`, `"14.5pt"`, `"1ex"` — glue `plus`/`minus` ignoré) et les
longueurs absolues `"12px"` pour les distances fixes.

### Neumes NABC (Saint-Gall / Laon)

TexSurge-ts dessine le NABC de Gregorio — les neumes de Saint-Gall ou de Laon
que le gabc avec un en-tête `nabc-lines` place après les `|` dans les notes,
au-dessus de la portée (et une seconde ligne en dessous), à condition de lui
donner une fonte. Les fontes sont converties de Gregorio : gregall et
gresgmodern pour les neumes de Saint-Gall, grelaon pour ceux de Laon. Elles
sont sous licence SIL Open Font License (voir plus bas), donc absentes du
bundle : importez-les depuis `exsurge-ts/nabc-gregall`,
`exsurge-ts/nabc-gresgmodern` ou `exsurge-ts/nabc-grelaon`, ou chargez
`dist/nabc-gregall.min.js` (et ainsi de suite) après exsurge, ce qui définit
`exsurgeNabcGregall` (et ainsi de suite).

```javascript
import { gregall } from "exsurge-ts/nabc-gregall";

ctxt.nabcFonts = [gregall];
var gabc = "nabc-lines: 1;\n%%\n(f3) AL(ef~|ta>)le(fg/hggf|peclhgpi)lú(ef~|ta>)ia.(f.|ta-) (,)";
```

`ctxt.nabcSize`, `ctxt.nabcAlignment` et `ctxt.nabcVisibility` changent sa
taille, son alignement avec les notes et la visibilité de chaque ligne, comme
les `\gresetnabcfont`, `\gresetnabcalignment` et `\gresetnabc` de Gregorio.

## Motivation

Très peu de logiciels de gravure de chant conviennent aux développeurs.
TexSurge-ts permet aux développeurs web d'insérer du chant soigné dans leur
workflow avec la simplicité d'un peu de JavaScript — et d'aligner le résultat
sur GregorioTeX, la référence.

## Stack technique

- **TypeScript** (~6.0) — toute la bibliothèque dans `src/`.
- **Rollup** + `@rollup/plugin-typescript` + `@rollup/plugin-terser` — bundle
  UMD minifié (`dist/exsurge.min.js`) ; `tsc` produit les modules ES et les
  typages (`dist/esm/`).
- **Vitest** + **jsdom** — tests unitaires et golden tests SVG/canvas.
- **ESLint** + **typescript-eslint** — lint.
- **fontkit** / **opentype.js** — mesure des largeurs de texte et conversion
  des fontes NABC (`tools/convert-nabc-font.mjs`).
- **Python + fontTools** — extraction des glyphes des fontes GregorioTeX
  (`tools/gregorio-fonts/`) et conversion TTF → modules TS.
- **tslib**, **conventional-changelog-cli** — runtime helpers et génération
  du CHANGELOG.
- Site statique (`site/`) sans framework : HTML/CSS/JS vanilla, dont le
  moteur de conversion `site/tex2texsurge-core.js` partagé avec
  `tools/tex2texsurge`.

## Installation développeur

TexSurge-ts est écrit en TypeScript dans `src/`. Après avoir récupéré le
dépôt, un simple `npm` suffit à le construire :

```
npm install
npm run build
```

Cela produit :

- `dist/esm/` : modules ES avec leurs typages, pointés par `module` et `types`
- `dist/exsurge.min.js` : bundle UMD minifié, pointé par `main` (et
  `dist/exsurge.js`, le même non minifié)
- `dist/nabc-gregall.min.js`, `dist/nabc-gresgmodern.min.js` et
  `dist/nabc-grelaon.min.js` (et `dist/esm/nabc/`) : les glyphes du NABC de
  Gregorio, hors du bundle principal, pointés par les entry points
  `exsurge-ts/nabc-*` (voir la licence ci-dessous)

`src/nabc/` est converti depuis les fontes de
[Gregorio](https://github.com/gregorio-project/gregorio) par
`tools/convert-nabc-font.mjs`.

Alternativement, `npm run dev` surveille et reconstruit le bundle UMD à
chaque sauvegarde. `test/index.html` est une page pour essayer TexSurge-ts
dans un navigateur une fois construit ; `site/test.html` est le banc d'essai
moderne (recommandé).

## Référence API

La référence complète des commandes et réglages — l'API JavaScript
d'origine et les commandes alignées GregorioTeX (`\grechangedim`,
`\gresetlines`, couleurs, dimensions par ligne, glyphes…) — est dans
[docs/commandes.md](docs/commandes.md), avec la table complète des 164
distances nommées modifiables, et résumée dans
[site/doc.html](site/doc.html).

### Hauteurs chantées lors des changements de clef

`score.getPlaybackPitches()` retourne une `Map<Note, number>` de la hauteur
chantée de chaque note, en demi-tons. Les clients de lecture devraient
l'utiliser pour le son comme pour la tessiture, plutôt que le `pitch.toInt()`
écrit des notes : les deux diffèrent d'une octave après un changement entre
clef de C et clef de F.

La notation ne dit pas comment les octaves des deux clefs se rapportent ; le
custos avant le changement le fait. La première note après le premier tel
changement d'un score est donc chantée là où ce custos la montre, sous la clef
avec laquelle le custos est dessiné :

- là où un custos explicite (`(a+::f3)`) est écrit, s'il est sur cette note ;
- sinon là où un custos automatique (`z0`) est placé, qu'il soit écrit ou non.
  C'est la position de portée de la note elle-même (le Fa de la clef de F
  étant compté comme celui au-dessus du Do de la clef de C, comme Gregorio le
  compte), ou une octave plus proche quand cela dépasse l'endroit où un custos
  est dessiné.

Le custos d'un changement est le dernier avant lui. Un custos automatique
après un explicite est celui du changement : l'explicite d'avant, qui sert à
autre chose, n'est pas regardé — dans `(::h+) <nlba>*~Et introíbit.</nlba>()
(Zz0f3)`, `h+` montre où commence le retour, et le verset après lui est chanté
là où le `z0` montre sa première note.

Chaque type de clef garde ensuite son octave lors des changements suivants,
si bien qu'un antienne qui revient après son verset est chanté comme avant,
sauf si un custos explicite montre une autre octave. Les changements entre
clefs de même type, et vers d'autres clefs, sont chantés tels qu'écrits.

Rien n'est modifié dans le score : notes écrites, altérations et custodes sont
ce qu'ils seraient sinon, et les hauteurs n'ont besoin d'aucune mise en page.
Rappeler la méthode après `Gabc.updateMappingsFromSource()` et
`score.updateNotations()`.

## Tests

`npm test` lint le code, vérifie les types et lance les tests (avec
[Vitest](https://vitest.dev)). `npm run test:watch` relance les tests à
chaque changement de fichier.

Les golden tests (`test/golden/`) dessinent un ensemble de gabc — chaque genre
de notation, de signe et de texte, et les réglages qui changent la mise en
page — de toutes les façons dont TexSurge-ts peut dessiner : la chaîne svg,
l'arbre svg, les nœuds DOM svg et sur canvas. Ils comparent le rendu aux
snapshots de `test/golden/__snapshots__/`, de même que les tests du bundle
minifié et des modules ES (`test/bundle.test.ts`), qui construisent
TexSurge-ts tel qu'il est publié. Après un changement qui modifie le rendu,
relire les changements de snapshots et les mettre à jour avec
`npx vitest -u`.

`npm run test:reference` compare ce que la source dessine avec ce qu'une
autre version dessinait, sur les golden tests à d'autres largeurs et sur du
gabc aléatoire, ex. `EXSURGE_REFERENCE=v1.30.1 npm run test:reference`.

`npm run bench` mesure le temps de parsing, de mise en page et de dessin d'un
svg.

## Contributeurs

Ce projet est un fork de [bbloomf/exsurge](https://github.com/bbloomf/exsurge)
par Benjamin Bloomfield, avec ajout de l'API d'alignement GregorioTeX
(`ctxt.gregorio`), du registre de distances nommées et du site de test.

## Licence

Licence MIT : http://adampritchard.mit-license.org/ ou voir
[le fichier `LICENSE`](LICENSE) — couvre tout le code de TexSurge-ts.

Les glyphes du NABC dans `src/nabc/` (et ce qui en est construit :
`dist/esm/nabc/`, les bundles `dist/nabc-*.min.js` et les entry points
`exsurge-ts/nabc-*`) sont convertis des fontes gregall, gresgmodern et
grelaon de Gregorio, copyright © 2014–2026 Jakub Jelinek et
© 2011 Association Saint-Benoît, Notre-Dame de Bellaigue, et sont sous
licence SIL Open Font License 1.1, pas sous licence MIT : voir
[le fichier `LICENSE-OFL.txt`](LICENSE-OFL.txt). Le texte complet de l'OFL est
aussi en en-tête de chaque fichier `src/nabc/*.ts`, et `package.json` déclare
`"license": "MIT AND OFL-1.1"`.

Même régime pour `src/gregorioFonts/` : les contours de glyphes des modules
`greciliae`, `gregorio` et `granapadano` (et variantes `-op`, tables
`hole`/`hollow`) sont **extraits** des fontes TTF GregorioTeX par
`tools/gregorio-fonts/` (fontTools) — même licence OFL-1.1 que les fontes
sources ; `src/greextraFont.ts` embarque la fonte `greextra.ttf` en data URI
sous la même licence.

Côté GregorioTeX : seules des **données factuelles** ont été reprises pour
l'API `ctxt.gregorio` — les noms de distances et leurs valeurs par défaut
issues de `gsp-default.tex`, ainsi que la sémantique des commandes `\gre…`.
Aucun code TeX n'est copié dans le dépôt ; les valeurs numériques ne sont pas
une expression protégeable. GregorioTeX est lui-même sous licence GPL, mais
ces faits ne créent pas d'obligation de copyleft sur TexSurge-ts.

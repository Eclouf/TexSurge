<p align="center">
  <img src="assets/img/logo.svg" alt="TexSurge" width="120">
</p>

<h1 align="center">TexSurge-ts</h1>

<p align="center">
  <em>Rendering Gregorian chant in square notation — JavaScript / TypeScript,
  aligned with GregorioTeX.</em>
</p>

<p align="center">
  <strong>TexSurge</strong> = contraction of <strong>GregorioTeX</strong> and
  <strong>exsurge</strong>: the TeX and the existing JS brought together in a
  single library. <strong>TexSurge-ts</strong> is the name of this project —
  the TypeScript fork of <a href="https://github.com/bbloomf/exsurge">exsurge</a>
  (exsurge-ts), which renders Gregorian chant as SVG from
  <a href="https://gregorio-project.github.io">gabc</a> code.
</p>

<p align="center">
  <strong>Status: Beta</strong> — rendering is functional and verified by
  2188 tests; GregorioTeX 6.2.0 distance defaults and annotation spacing
  are aligned (see <a href="avancement.md">avancement.md</a>).
</p>

---

## The site

A small static site in [`site/`](site/) lets you try the library in the
browser (no installation required):

| Page | Content |
|---|---|
| [`site/index.html`](site/index.html) | Project overview and per-phase progress status (P0–P13 delivered) |
| [`site/doc.html`](site/doc.html) | Command reference: named distances, visibility, colors, glyphs, TeX→exsurge converter, original API — with a sidebar |
| [`site/test.html`](site/test.html) | Test bench: every `ctxt.gregorio` command testable live, one by one, with immediate SVG preview |
| [`site/distances.html`](site/distances.html) | The 164 named distances: description, TeX command, exsurge binding, recommended range and live SVG preview per distance — regenerate the data with `node tools/build-distances-data.mjs` (and `node tools/build-distances-data-en.mjs` for English) |
| [`site/convert.html`](site/convert.html) | Online GregorioTeX → exsurge converter: paste the `.tex` and `.gabc` files, get `config.js`, `report.md` and an SVG preview |

To run it: `npx serve site` (or any static server) then open `index.html`.
`site/texsurge.min.js` is a copy of the UMD build — regenerate it with
`npm run build` then `npm run site:sync` (or copy `dist/texsurge.min.js`
and its `.map` into `site/`).

The whole site is available in French and English: the language is detected
from `?lang=`, `localStorage` or the browser locale (French fallback), and a
switcher is injected into each page's navigation.

## Features

- **gabc → SVG rendering** (or canvas, or DOM node): staves, neumes, episemata,
  morae, ictus, lyrics, translations, NABC, pagination, custodes, clefs.
- **`ctxt.gregorio` API**: alignment with GregorioTeX commands —
  **164 named distances** (`\grechangedim`, `\grecreatedim`, `\grescaledim`,
  `\greloadspaceconf`), staff scale (`\grechangestaffsize`),
  line thickness and visibility, `printNotes`/`printSigns`, colors
  (`\gresetlinecolor`, `\gregoriocolor`, `\grebackgroundcolor`), per-element
  styles, per-line dimensions (`\grechangenextscorelinedim`), counters and
  glyph substitutions.
- **Bound distances**: the ~20 distances consumed by the layout act on
  `ChantContext` fields (`interSyllabicMultiplier`,
  `spaceAfterLineClef`, `divisioFinalisSeparation`…) — changing them via
  `changeDim` changes the rendering, and vice versa. The other distances
  remain registered for name compatibility (see `docs/commandes.md` §8).
- **Neume fonts**: `gregorio.gregorioFont` switches the 6 TeX specs
  (`greciliae`/`gregorio`/`granapadano` × `-op`) for simple glyphs —
  extracted from the GregorioTeX TTFs by `tools/gregorio-fonts/`; the
  `greextra` font (ornaments `<v>`) is embedded as a data URI.
- **TeX → exsurge converter**: `tools/tex2texsurge` translates the `.tex`
  preamble of a GregorioTeX score into a `config.js` (distances, styles,
  colors, `\gresetspecial`…) and copies the `.gabc`; the same engine runs
  in the browser on `site/convert.html`.
- **NABC**: St. Gall and Laon neumes (gregall, gresgmodern, grelaon)
  converted from Gregorio's fonts.

The full reference of commands and settings is in
[docs/commandes.md](docs/commandes.md); the detailed GregorioTeX alignment
tracking is in [avancement.md](avancement.md) and
[comparaison-commandes-et-plan.md](comparaison-commandes-et-plan.md).

## Synopsis

TexSurge-ts lets developers create square-notation SVG images from gabc
code. These SVGs can be inserted into the DOM or used for presentation.

### Code example

First, create a `ChantContext` holding the rendering settings:

```javascript
var ctxt = new exsurge.ChantContext();
```

Then, create a `ChantScore` from gabc code:

```javascript
var gabc = "(f3) EC(ce!fg)CE(f) *(,) ad(fe~)vé(f!gwhf)nit(f) (,)"
var mappings = exsurge.Gabc.createMappingsFromSource(ctxt, gabc);
var score = new exsurge.ChantScore(ctxt, mappings, true);
```

Finally, let the `ChantScore` handle layout and use the SVG:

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

### GregorioTeX commands

The `ctxt.gregorio` commands mirror Gregorio's TeX syntax. For example,
`\grechangestaffsize{20}` in TeX corresponds to:

```javascript
ctxt.gregorio.staffSize = 20;   // staff size in seventeenths (17 = default)
```

and `\grechangedim{largerspace}{0.3cm}` to:

```javascript
ctxt.gregorio.changeDim("largerspace", "0.3cm");
```

Accepted values are staff intervals (numbers), TeX lengths
(`"0.3cm"`, `"14.5pt"`, `"1ex"` — `plus`/`minus` glue ignored) and absolute
`"12px"` lengths for fixed distances.

### NABC neumes (St. Gall / Laon)

TexSurge-ts draws Gregorio's NABC — the St. Gall or Laon neumes that gabc
with a `nabc-lines` header places after the `|` in notes, above the staff
(and a second line below), provided it is given a font. The fonts are
converted from Gregorio: gregall and gresgmodern for the St. Gall neumes,
grelaon for the Laon ones. They are under the SIL Open Font License (see
below), so they are absent from the bundle: import them from
`texsurge/nabc-gregall`, `texsurge/nabc-gresgmodern` or
`texsurge/nabc-grelaon`, or load `dist/nabc-gregall.min.js` (and so on)
after texsurge, which defines `exsurgeNabcGregall` (and so on).

```javascript
import { gregall } from "texsurge/nabc-gregall";

ctxt.nabcFonts = [gregall];
var gabc = "nabc-lines: 1;\n%%\n(f3) AL(ef~|ta>)le(fg/hggf|peclhgpi)lú(ef~|ta>)ia.(f.|ta-) (,)";
```

`ctxt.nabcSize`, `ctxt.nabcAlignment` and `ctxt.nabcVisibility` change its
size, its alignment with the notes and the visibility of each line, like
Gregorio's `\gresetnabcfont`, `\gresetnabcalignment` and `\gresetnabc`.

## Motivation

Very few chant engraving tools suit developers. TexSurge-ts lets web
developers insert polished chant into their workflow with the simplicity of
a little JavaScript — and align the result with GregorioTeX, the reference.

## Tech stack

- **TypeScript** (~6.0) — the whole library in `src/`.
- **Rollup** + `@rollup/plugin-typescript` + `@rollup/plugin-terser` —
  minified UMD bundle (`dist/texsurge.min.js`); `tsc` produces the ES
  modules and typings (`dist/esm/`).
- **Vitest** + **jsdom** — unit tests and SVG/canvas golden tests.
- **ESLint** + **typescript-eslint** — lint.
- **fontkit** / **opentype.js** — text width measurement and NABC font
  conversion (`tools/convert-nabc-font.mjs`).
- **Python + fontTools** — glyph extraction from the GregorioTeX fonts
  (`tools/gregorio-fonts/`) and TTF → TS module conversion.
- **tslib**, **conventional-changelog-cli** — runtime helpers and CHANGELOG
  generation.
- Static site (`site/`) with no framework: vanilla HTML/CSS/JS, including
  the `site/tex2texsurge-core.js` conversion engine shared with
  `tools/tex2texsurge`.

## Developer installation

TexSurge-ts is written in TypeScript in `src/`. After cloning the
repository, a plain `npm` is enough to build it:

```
npm install
npm run build
```

This produces:

- `dist/esm/` : ES modules with their typings, pointed to by `module` and `types`
- `dist/texsurge.min.js` : minified UMD bundle, pointed to by `main` (and
  `dist/texsurge.js`, the same unminified)
- `dist/nabc-gregall.min.js`, `dist/nabc-gresgmodern.min.js` and
  `dist/nabc-grelaon.min.js` (and `dist/esm/nabc/`) : Gregorio's NABC
  glyphs, outside the main bundle, pointed to by the `texsurge/nabc-*`
  entry points (see the license below)

`src/nabc/` is converted from
[Gregorio](https://github.com/gregorio-project/gregorio)'s fonts by
`tools/convert-nabc-font.mjs`.

Alternatively, `npm run dev` watches and rebuilds the UMD bundle on every
save. `test/index.html` is a page to try TexSurge-ts in a browser once
built; `site/test.html` is the modern test bench (recommended).

## API reference

The full reference of commands and settings — the original JavaScript API
and the GregorioTeX-aligned commands (`\grechangedim`, `\gresetlines`,
colors, per-line dimensions, glyphs…) — is in
[docs/commandes.md](docs/commandes.md), with the complete table of the 164
modifiable named distances, and summarized in [site/doc.html](site/doc.html).

### Sung pitches on clef changes

`score.getPlaybackPitches()` returns a `Map<Note, number>` of each note's
sung pitch, in semitones. Playback clients should use it for both sound and
tessitura rather than the written `pitch.toInt()`: the two differ by an
octave after a change between C clef and F clef.

Notation does not say how the octaves of the two clefs relate; the custos
before the change does. The first note after the first such change in a
score is therefore sung where that custos shows it, under the clef with
which the custos is drawn:

- where an explicit custos (`(a+::f3)`) is written, if it is on that note;
- otherwise where an automatic custos (`z0`) is placed, whether written or
  not. That is the staff position of the note itself (the F of the F clef
  being counted as the one above the C of the C clef, as Gregorio counts
  it), or an octave closer when that goes beyond where a custos is drawn.

The custos of a change is the last one before it. An automatic custos after
an explicit one is that of the change: the earlier explicit one, which
serves another purpose, is not looked at — in `(::h+) <nlba>*~Et
introíbit.</nlba>() (Zz0f3)`, `h+` shows where the return begins, and the
verse after it is sung where the `z0` shows its first note.

Each clef type then keeps its octave on later changes, so an antiphon that
returns after its verse is sung as before, unless an explicit custos shows
another octave. Changes between clefs of the same type, and to other clefs,
are sung as written.

Nothing is modified in the score: written notes, accidentals and custodes
are what they would otherwise be, and the pitches need no layout. Call the
method again after `Gabc.updateMappingsFromSource()` and
`score.updateNotations()`.

## Tests

`npm test` lints the code, checks the types and runs the tests (with
[Vitest](https://vitest.dev)). `npm run test:watch` reruns the tests on
every file change.

The golden tests (`test/golden/`) draw a set of gabc — every kind of
notation, sign and text, and the settings that change the layout — in all
the ways TexSurge-ts can draw: the svg string, the svg tree, the svg DOM
nodes and on canvas. They compare the rendering against the snapshots in
`test/golden/__snapshots__/`, as do the tests of the minified bundle and ES
modules (`test/bundle.test.ts`), which build TexSurge-ts as it is
published. After a change that alters the rendering, review the snapshot
diffs and update them with `npx vitest -u`.

`npm run test:reference` compares what the source draws with what another
version drew, on the golden tests at other widths and on random gabc, e.g.
`EXSURGE_REFERENCE=v1.30.1 npm run test:reference`.

`npm run bench` measures the time to parse, lay out and draw an svg.

## Contributors

This project is a fork of [bbloomf/exsurge](https://github.com/bbloomf/exsurge)
by Benjamin Bloomfield, with the addition of the GregorioTeX alignment API
(`ctxt.gregorio`), the named-distance registry and the test site.

## License

MIT license: http://adampritchard.mit-license.org/ or see
[the `LICENSE` file](LICENSE) — covers all of TexSurge-ts's code.

The NABC glyphs in `src/nabc/` (and what is built from them:
`dist/esm/nabc/`, the `dist/nabc-*.min.js` bundles and the
`texsurge/nabc-*` entry points) are converted from Gregorio's gregall,
gresgmodern and grelaon fonts, copyright © 2014–2026 Jakub Jelinek and
© 2011 Association Saint-Benoît, Notre-Dame de Bellaigue, and are under the
SIL Open Font License 1.1, not the MIT license: see
[the `LICENSE-OFL.txt` file](LICENSE-OFL.txt). The full OFL text is also at
the top of each `src/nabc/*.ts` file, and `package.json` declares
`"license": "MIT AND OFL-1.1"`.

Same regime for `src/gregorioFonts/`: the glyph outlines of the
`greciliae`, `gregorio` and `granapadano` modules (and `-op` variants,
`hole`/`hollow` tables) are **extracted** from the GregorioTeX TTF fonts by
`tools/gregorio-fonts/` (fontTools) — same OFL-1.1 license as the source
fonts; `src/greextraFont.ts` embeds the `greextra.ttf` font as a data URI
under the same license.

On the GregorioTeX side: only **factual data** was taken for the
`ctxt.gregorio` API — the distance names and their default values from
`gsp-default.tex`, along with the semantics of the `\gre…` commands. No TeX
code is copied into the repository; the numeric values are not a
copyrightable expression. GregorioTeX itself is under the GPL license, but
these facts create no copyleft obligation on TexSurge-ts.

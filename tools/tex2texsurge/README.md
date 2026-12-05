# tex2texsurge

Convertit le préambule d'une partition **GregorioTeX** (`.tex`) en module de
configuration **exsurge** (`config.js`). La notation `.gabc` — déjà au format
qu'exsurge parse — est copiée telle quelle.

Le moteur de conversion vit dans `site/tex2texsurge-core.js` (ESM pur, sans
API Node) : `convert.mjs` n'est qu'une fine couche CLI, et la page
`site/convert.html` l'utilise directement dans le navigateur.

## Usage

```
node tools/tex2texsurge/convert.mjs <score.tex> [--out dossier] [--score n]
```

Sortie (dans `--out`, défaut `<dossier du .tex>/tex2texsurge-out`) :

| Fichier | Contenu |
|---|---|
| `config.js` | `apply(ctxt, score)` + exports `fonts`, `colors`, `smallCapsFonts`, `warnings`, `gabc` |
| `*.gabc` | la/les fichiers de notation référencés par `\gregorioscore` |
| `report.md` | toutes les commandes traduites et les avertissements |

## Côté exsurge

```js
import * as exsurge from "exsurge";
import { apply } from "./tex2texsurge-out/config.js";

const ctxt = new exsurge.ChantContext();
apply(ctxt);                       // applique distances, styles, couleurs…
const mappings = exsurge.Gabc.createMappingsFromSource(ctxt, gabcText);
const score = new exsurge.ChantScore(ctxt, mappings, true);
```

## Couverture

- **Distances** : `\grechangedim` / `\grecreatedim` / `\grescaledim` →
  `ctxt.gregorio.changeDim/createDim/scaleDim` (les 164 noms du registre
  passent tels quels).
- **Réglages** : `\gresetlyriccentering`, `\gresetmodenumbersystem`,
  `\gresettranslationcentering`, `\gresetinitiallines/position/anchor`
  (→ `dropCapLines/Position/Anchor`), `\gresetgregoriofont`,
  `\gresetclef`, `\gresetlines`, `\grechangestaffsize` (facteur/17 →
  `setGlyphScaling`), `\grechangestafflinethickness` (facteur/17 →
  `staffLineThickness`).
- **Styles** : `\grechangestyle{élément}{code}` → `textStyles.*`
  (taille en px, fonte, couleur) ou `firstWordStyle`/`firstSyllableStyle`/
  `firstSyllableInitialStyle` (CSS brut) ou `elementStyles.staffLines`
  (couleur seule). Le code TeX analysé couvre `\fontsize`, `\selectfont`,
  `\color`, les fontes `\newfontfamily` (dont `Letters=SmallCaps` →
  `font-variant: small-caps`) et les shapes `\itshape`/`\bfseries`/`\scshape`…
- **Couleurs** : `\definecolor` (rgb, cmyk, HTML, modèles composés `RGB/cmyk`),
  `\gresetlinecolor`, `\gresettextcolor`, `\gregoriocolor`.
- **Texte** : `\gresetspecial` → `ctxt.specials` (balisage TeX retiré,
  symboles `\textdagger`… convertis), `\greannotation` →
  `score.annotation = new exsurge.Annotations(ctxt, …)`, `\greillumination`
  → avertissement (lettrine ornée sans équivalent JS).
- **Non couvert** (avertissements dans `report.md`) : `\gresetbarspacing`,
  `\gredefsymbol`/`\grechangeglyph` personnalisés,
  `\gresetlastline{trimmed}` (seule la variante `trimmed` sans équivalent ;
  `justified`/`ragged` émettent `ctxt.lastLineJustified`),
  `\gresetlineheightexpansion`, `\gresetannotationby/valign`, et le reste
  des `\greset*` sans champ JS — la liste exacte est dans le rapport.

## Limites connues

- Le préambule est lu de façon **ligne/commande** : les `\g*` placés dans des
  arguments d'autres commandes (ex. `\newcommand` custom) ne sont pas vus.
- Les fontes déclarées par `\newfontfamily` sont des noms **TeX** : il faut
  fournir les fichiers web correspondants (woff2) ou accepter le fallback —
  `fonts`/`smallCapsFonts` sont exportés pour faciliter le branchement.
- `\grechangestaffsize{N}` → `setGlyphScaling(N/17)` : approximation
  (le facteur TeX met à l'échelle toutes les dimensions, comme
  `glyphScaling` côté JS).

/* convert.html — dictionnaire i18n de la page (FR/EN).
 *
 * Chargé dans <head> avant le <script type="module"> : pose
 * window.TEX_I18N_PAGE avant que i18n.js n'applique les data-i18n*.
 * Les chaînes générées dynamiquement passent par TexI18n.t("conv.*").
 */
window.TEX_I18N_PAGE = {
  fr: {
    "conv.meta.title": "TexSurge-ts — convertir GregorioTeX",
    "conv.meta.desc":
      "Convertit un préambule GregorioTeX (.tex) en module de configuration exsurge, dans le navigateur",
    "conv.header.title": "TexSurge-ts — convertir GregorioTeX",
    "conv.intro":
      'Collez ou déposez un fichier <code>.tex</code> GregorioTeX (preamble +\n' +
      '      <code>\\gregorioscore</code>) et les <code>.gabc</code> référencés.\n' +
      '      La conversion — même moteur que <code>tools/tex2texsurge</code> — produit\n' +
      '      un <code>config.js</code> exsurge, un rapport de couverture et un\n' +
      '      <strong>aperçu SVG</strong> du chant rendu avec la configuration\n' +
      '      traduite. Tout se passe dans le navigateur, rien n\'est envoyé.',
    "conv.sec.tex": "1 · Fichier .tex",
    "conv.hint.tex": "preamble GregorioTeX — les commandes \\gre* sont traduites",
    "conv.btn.example": "exemple",
    "conv.btn.clear": "vider",
    "conv.sec.gabc": "2 · Fichiers .gabc",
    "conv.hint.gabc": "notation — les fichiers cités par \\gregorioscore sont recherchés ici",
    "conv.gabc.placeholder":
      "Notation de secours : si \\gregorioscore{X.gabc} ne correspond à aucun fichier chargé, ce contenu est utilisé pour X.gabc",
    "conv.hint.gabcFallback":
      "Le contenu du champ sert de notation « X.gabc » quand aucun fichier du même nom n'est fourni.",
    "conv.convert": "Convertir",
    "conv.score.label": "score :",
    "conv.sec.preview": "Aperçu SVG",
    "conv.rendering": "rendu…",
    "conv.sec.config": "config.js généré",
    "conv.dl.config": "télécharger config.js",
    "conv.dl.report": "télécharger report.md",
    "conv.sec.report": "Rapport de conversion",
    "conv.report.showSrc": "voir la source",
    "conv.report.showPreview": "voir l'aperçu",
    "conv.sec.gabcOut": "Fichiers .gabc copiés",
    "conv.sec.warnings": "Avertissements & non couvert",
    "conv.stat.decls": "déclarations appliquées",
    "conv.stat.warnings": "avertissements",
    "conv.stat.gabc": "fichiers .gabc",
    "conv.stat.fonts": "polices",
    "conv.stat.colors": "couleurs",
    "conv.lines": "{n} lignes",
    "conv.download": "télécharger",
    "conv.preview": "aperçu",
    "conv.bytes": "{n} o",
    "conv.remove": "retirer",
    "conv.errNoTex": "Collez d'abord un fichier .tex (ou cliquez « exemple »).",
    "conv.fileNotFound": "fichier introuvable : ",
    "conv.statusOk": "conversion OK",
    "conv.noGabc":
      "aucune notation .gabc trouvée pour « {name} » — ajoutez le fichier correspondant.",
    "conv.previewFail": "aperçu impossible : ",
    "conv.pvCount": "({n} déclarations appliquées)"
  },
  en: {
    "conv.meta.title": "TexSurge-ts — convert GregorioTeX",
    "conv.meta.desc":
      "Converts a GregorioTeX preamble (.tex) into an exsurge configuration module, in the browser",
    "conv.header.title": "TexSurge-ts — convert GregorioTeX",
    "conv.intro":
      'Paste or drop a GregorioTeX <code>.tex</code> file (preamble +\n' +
      '      <code>\\gregorioscore</code>) and the referenced <code>.gabc</code> files.\n' +
      '      The conversion — same engine as <code>tools/tex2texsurge</code> — produces\n' +
      '      an exsurge <code>config.js</code>, a coverage report and an\n' +
      '      <strong>SVG preview</strong> of the chant rendered with the translated\n' +
      '      configuration. Everything happens in the browser, nothing is sent.',
    "conv.sec.tex": "1 · .tex file",
    "conv.hint.tex": "GregorioTeX preamble — \\gre* commands are translated",
    "conv.btn.example": "example",
    "conv.btn.clear": "clear",
    "conv.sec.gabc": "2 · .gabc files",
    "conv.hint.gabc": "notation — files referenced by \\gregorioscore are looked up here",
    "conv.gabc.placeholder":
      "Fallback notation: if \\gregorioscore{X.gabc} matches no loaded file, this content is used for X.gabc",
    "conv.hint.gabcFallback":
      "The field content is used as the \"X.gabc\" notation when no file of the same name is provided.",
    "conv.convert": "Convert",
    "conv.score.label": "score:",
    "conv.sec.preview": "SVG preview",
    "conv.rendering": "rendering…",
    "conv.sec.config": "generated config.js",
    "conv.dl.config": "download config.js",
    "conv.dl.report": "download report.md",
    "conv.sec.report": "Conversion report",
    "conv.report.showSrc": "view source",
    "conv.report.showPreview": "view preview",
    "conv.sec.gabcOut": "Copied .gabc files",
    "conv.sec.warnings": "Warnings & not covered",
    "conv.stat.decls": "declarations applied",
    "conv.stat.warnings": "warnings",
    "conv.stat.gabc": ".gabc files",
    "conv.stat.fonts": "fonts",
    "conv.stat.colors": "colors",
    "conv.lines": "{n} lines",
    "conv.download": "download",
    "conv.preview": "preview",
    "conv.bytes": "{n} B",
    "conv.remove": "remove",
    "conv.errNoTex": "Paste a .tex file first (or click \"example\").",
    "conv.fileNotFound": "file not found: ",
    "conv.statusOk": "conversion OK",
    "conv.noGabc":
      "no .gabc notation found for \"{name}\" — add the matching file.",
    "conv.previewFail": "preview failed: ",
    "conv.pvCount": "({n} declarations applied)"
  }
};

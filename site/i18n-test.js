/* TexSurge-ts — dictionnaire i18n de la page test.html (FR/EN).
 * Les sections JS sont reconstruites à chaque "texsurge:langchange" via
 * buildSections() ; les data-i18n-* du HTML généré sont appliqués par
 * TexI18n.apply(#sections) à la fin de chaque rebuild.
 */
window.TEX_I18N_PAGE = {
  fr: {
    // ---- meta / statique ----
    "test.meta.title": "TexSurge-ts — test des commandes gregorio",
    "test.meta.desc":
      "Test en direct des commandes ctxt.gregorio d'exsurge (alignement GregorioTeX)",
    "test.header.sub":
      '— banc d\'essai : toutes les commandes <span class="badge-tex" style="margin-left:4px">TeX</span> = GregorioTeX, sans pastille = API exsurge',
    "test.nav.doc": "Doc",
    "test.sec.gabc": "Source GABC",
    "test.btn.expand": "tout déplier",
    "test.btn.collapse": "tout replier",
    "test.console.title": "Journal des commandes",
    "test.btn.clear": "effacer",
    "test.btn.reset": "Réinitialiser tous les paramètres",
    "test.empty": "Aucun rendu pour le moment.",

    // ---- barre d'état / badge de distance ----
    "test.state.thickness": "épaisseur",
    "test.state.lines": "lignes",
    "test.state.notes": "notes",
    "test.state.signs": "signes",
    "test.dim.active": "active",
    "test.dim.inactive": "inactive",
    "test.dim.activeTip": "cette distance est lue par la mise en page",
    "test.dim.inactiveTip":
      "enregistrée mais pas encore consommée par le layout — modifiable, sans effet visible (voir docs/commandes.md)",
    "test.dim.inactiveSuffix": "  (inactive)",

    // ---- titres de sections ----
    "test.sec.staff": "Échelle & traits de portée",
    "test.sec.visibility": "Visibilité des éléments",
    "test.sec.colors": "Couleurs",
    "test.sec.colorsTex": "\\gresetlinecolor · \\gregoriocolor · texte · fond",
    "test.sec.styles": "Styles par élément",
    "test.sec.stylesTex": "\\grechangestyle{élément}{code}",
    "test.sec.dims": "Distances nommées",
    "test.sec.linedims": "Dimensions par ligne de portée",
    "test.sec.counts": "Compteurs",
    "test.sec.glyphs": "Glyphes & fontes",
    "test.sec.context": "Contexte & fonte",
    "test.sec.spacing": "Espacement & césure",
    "test.sec.spacingTex":
      "champs ctxt.* — certaines distances TeX sont liées (§ doc)",
    "test.sec.stafflines": "Portée, lignes & clefs",
    "test.sec.lyrics": "Paroles, césure & mode",
    "test.sec.dropcap": "Lettrine (drop cap)",
    "test.sec.colors2": "Couleurs (champs historiques)",
    "test.sec.colors2Tex":
      "sous elementStyles — priorité : style > champ > défaut",
    "test.sec.nabcTex":
      "champs ctxt.* — les fontes nabcFonts se chargent via nabc-*.min.js",
    "test.sec.measure": "Texte & mesure",
    "test.sec.debug": "Rendu & debug",
    "test.sec.advanced": "Avancé (JSON)",
    "test.sec.advancedTex":
      "objets ctxt.* remplacés en entier — exporter la valeur avant d'éditer",

    // ---- placeholders / title ----
    "test.ph.color": "black, #rrggbb, red…",
    "test.ph.default": "(défaut)",
    "test.ph.transparent": "(transparent)",
    "test.ph.styleColor": "red, #e5352c, rgb(…)",
    "test.ph.dimValue": "0.5 ou 0.3cm",
    "test.ph.dimFilter": "filtrer les 164 distances…",
    "test.ph.texLen": "0.3cm",
    "test.ph.counterName": "nom du compteur",
    "test.ph.jsGlyphs": "(glyphes JS)",
    "test.tt.size": "taille",

    // ---- libellés d'actions ----
    "test.act.apply": "appliquer",
    "test.act.viewStyles": "voir styles",
    "test.act.registerEx": "register ex.",
    "test.act.setNextLine": "set (ligne suivante)",

    // ---- logs & erreurs ----
    "test.log.errParse": "ERR parse gabc — {msg}",
    "test.log.errJson": "✗ JSON invalide — {msg}",
    "test.log.registered": "enregistré: {name}",
    "test.log.lineSet": "ligne {n} {name} = {v}",
    "test.log.pendingCleared": "pending annulés",
    "test.log.jsDefault": "(défaut JS)",
    "test.log.jsGlyphs": "glyphes JS",
    "test.log.ready":
      "Prêt — {n} distances connues. Modifiez les paramètres à gauche : le chant se met à jour en direct.",
    "test.err.staffHeight": "hauteur px requise",
    "test.err.noScore": "aucun score",
    "test.err.unknownLang": "langue inconnue: {name}",

    // ---- hints ----
    "test.hint.staffLineThickness": "\\grechangestafflinethickness{n} — facteur",
    "test.hint.notesSigns":
      "notes et signes gardent leur place mais ne sont pas dessinés",
    "test.hint.lineColor": "\\gresetlinecolor — lignes de portée",
    "test.hint.neumeColor": "\\gregoriocolor — traits de neumes & signes",
    "test.hint.textColorDesc": "couleur des textes (lyrics, rubriques…)",
    "test.hint.bgColor":
      "\\grebackgroundcolor — fond du score (vide = transparent)",
    "test.hint.onlyColor": 'seule la propriété "color" est comprise',
    "test.hint.dimValue":
      'valeur = intervalles de portée, nombre, ou longueur TeX ("0.3cm", "12px") ; flag ignored si hérité',
    "test.hint.spaceConf": '"gsp-default" = défauts TeX de Gregorio',
    "test.hint.nextLineDim":
      "consommé une fois par le prochain layout — n est 1-based",
    "test.hint.glyphReplace":
      "le remplacement est un autre GlyphCode exsurge (Punctum, PunctumCavum, PodatusLower…)",
    "test.hint.gregorioFont":
      "\\gresetgregoriofont — fonte de glyphes TeX ; vide = glyphes JS intégrés",
    "test.hint.setFont":
      "setFont réinitialise les textStyles (sauf dropCap.size)",
    "test.hint.baseUnit": "unité de base des micro-espacements",
    "test.hint.linked": "lié à {name}",
    "test.hint.linkedX": "lié à {name} — en × intraNeumeSpacing",
    "test.hint.neumeSpaceMult":
      "codes /0 · /! · / · // · espace — actif seulement si la table est customisée",
    "test.hint.spaceBetweenSystems":
      "entre systèmes — pas de distance TeX (glue de paragraphe)",
    "test.hint.maxExtraSpace": "espace max condensable",
    "test.hint.condensingTol": "tolérance de condensation",
    "test.hint.hyphenWidth": "largeur du trait d'union",
    "test.hint.minWordSpacing": "espacement minimal des mots",
    "test.hint.finalHyphenDemerits":
      "coupure dans un mot en dernière ligne — 5000 = Gregorio",
    "test.hint.lineBreaking": "coupure des lignes de portée",
    "test.hint.linkedShort": "lié",
    "test.hint.glyphPunctumWidth":
      "largeur du glyphe de référence — staffInterval = × glyphScaling (via setGlyphScaling)",
    "test.hint.glyphPunctumHeight": "hauteur du glyphe de référence",
    "test.hint.staffLineCount":
      "nombre de lignes de portée — préférer staffLineVisibility pour masquer",
    "test.hint.clefVisibility": "visibilité des clefs",
    "test.hint.minLedgerSeparation":
      "séparation min des lignes supplémentaires (× staffInterval)",
    "test.hint.ledgerHeuristic": "heuristique des lignes supplémentaires",
    "test.hint.staffLineWeight":
      "épaisseur portée en px — recalculée par setStaffHeight/setGlyphScaling",
    "test.hint.neumeLineWeight": "poids des traits de neumes — idem",
    "test.hint.dividerLineWeight": "poids des barres — idem",
    "test.hint.episemaLineWeight": "poids des épisémas — idem",
    "test.hint.lyricCentering": "centrage des paroles",
    "test.hint.lyricTie": "liaison entre syllabes",
    "test.hint.translationCentering": "centrage des traductions",
    "test.hint.syllableConnector": "connecteur de syllabe (trait d'union)",
    "test.hint.eolCustos": "custos en fin de ligne",
    "test.hint.modeNumberSystem": "chiffres du mode",
    "test.hint.minNotesLastLine": "minimum de notes en dernière ligne",
    "test.hint.minSyllablesLastLine": "minimum de syllabes en dernière ligne",
    "test.hint.lastLineJustified": "justifier la dernière ligne (\\gresetlastline{justified})",
    "test.hint.lyricLines": "nombre de lignes de paroles réservées",
    "test.hint.defaultProtrusion":
      "facteur de protrusion par défaut des glyphes",
    "test.hint.repeatVerseNumbers": "répéter les numéros de verset",
    "test.hint.italicElision": "l'italique marque une élision",
    "test.hint.inclinatumLeaning": "inclinaison des puncta inclinata",
    "test.hint.dropCapLines": "nombre de lignes occupées par la lettrine",
    "test.hint.dropCapPosition": "ancrage vertical",
    "test.hint.dropCapAnchor": "point d'ancrage",
    "test.hint.neumeLineColor": "traits de neumes",
    "test.hint.staffLineColor": "lignes de portée",
    "test.hint.dividerLineColor": "barres",
    "test.hint.negativeFillColor":
      "remplissage des contre-espaces (masquage)",
    "test.hint.textsColor": "textes",
    "test.hint.rubricColor": "rubriques — défaut #d00",
    "test.hint.backgroundColor": "fond — vide = transparent",
    "test.hint.nabcLines":
      "lignes NABC (0 = désactivé ; aussi lu depuis l'en-tête nabc-lines:)",
    "test.hint.nabcSize": "taille NABC",
    "test.hint.nabcAlignment": "alignement",
    "test.hint.nabcVisibility":
      "visibilité par voix (tableau visible/invisible/phantom)",
    "test.hint.textMeasuring": "mesure du texte",
    "test.hint.fontLoadTimeout": "attente max des fontes web (ms)",
    "test.hint.pixelRatio": "ratio de pixels pour le canvas",
    "test.hint.scaleDefs": "defs SVG à l'échelle glyphScaling",
    "test.hint.autoColor": "couleur automatique des directives",
    "test.hint.useExtraTextOnly": "n'utiliser que les textes supplémentaires",
    "test.hint.startExtraTextOnly": "textes supplémentaires dès la 1re ligne",
    "test.hint.setFontFamilyAttributes": "attributs de famille de fonte",
    "test.hint.defaultLanguage":
      "langue par défaut (segmentation des voyelles, césure…)",
    "test.hint.drawGuides": "guides de debug",
    "test.hint.drawDebuggingBounds": "boîtes de debug",
    "test.hint.textStyles":
      "tailles/fontes/couleurs de chaque type de texte",
    "test.hint.fontStyleDictionary":
      "styles spéciaux (ex. specialCharProperties)",
    "test.hint.firstWordStyle": "style CSS du premier mot",
    "test.hint.firstSyllableStyle": "style CSS de la première syllabe",
    "test.hint.firstSyllableInitialStyle":
      "style CSS de l'initiale de la 1re syllabe",
    "test.hint.baseTextStyle": "style de base de tout le texte",
    "test.hint.specialCharProperties":
      "style CSS des caractères spéciaux",
    "test.hint.asteriskProperties": "style CSS des *",
    "test.hint.plusProperties": "style CSS des +",
    "test.hint.specialCharMap": "caractère → code de glyphe spécial",
    "test.hint.specials": "nom → caractère spécial",
    "test.hint.markupSymbolDictionary": "symbole de balisage → caractère",
    "test.hint.textBeforeSpecialChar":
      "texte avant un caractère spécial",
    "test.hint.textAfterSpecialChar": "texte après un caractère spécial"
  },
  en: {
    // ---- meta / static ----
    "test.meta.title": "TexSurge-ts — gregorio command test bench",
    "test.meta.desc":
      "Live test of exsurge's ctxt.gregorio commands (GregorioTeX alignment)",
    "test.header.sub":
      '— test bench: all <span class="badge-tex" style="margin-left:4px">TeX</span> commands = GregorioTeX, no badge = exsurge API',
    "test.nav.doc": "Docs",
    "test.sec.gabc": "GABC source",
    "test.btn.expand": "expand all",
    "test.btn.collapse": "collapse all",
    "test.console.title": "Command log",
    "test.btn.clear": "clear",
    "test.btn.reset": "Reset all parameters",
    "test.empty": "No rendering yet.",

    // ---- state bar / distance badge ----
    "test.state.thickness": "thickness",
    "test.state.lines": "lines",
    "test.state.notes": "notes",
    "test.state.signs": "signs",
    "test.dim.active": "active",
    "test.dim.inactive": "inactive",
    "test.dim.activeTip": "this distance is read by the layout",
    "test.dim.inactiveTip":
      "registered but not yet consumed by the layout — editable, no visible effect (see docs/commandes.md)",
    "test.dim.inactiveSuffix": "  (inactive)",

    // ---- section titles ----
    "test.sec.staff": "Staff scale & lines",
    "test.sec.visibility": "Element visibility",
    "test.sec.colors": "Colors",
    "test.sec.colorsTex": "\\gresetlinecolor · \\gregoriocolor · text · background",
    "test.sec.styles": "Per-element styles",
    "test.sec.stylesTex": "\\grechangestyle{element}{code}",
    "test.sec.dims": "Named distances",
    "test.sec.linedims": "Per-staff-line dimensions",
    "test.sec.counts": "Counters",
    "test.sec.glyphs": "Glyphs & fonts",
    "test.sec.context": "Context & font",
    "test.sec.spacing": "Spacing & hyphenation",
    "test.sec.spacingTex":
      "ctxt.* fields — some TeX distances are linked (§ doc)",
    "test.sec.stafflines": "Staff, lines & clefs",
    "test.sec.lyrics": "Lyrics, hyphenation & mode",
    "test.sec.dropcap": "Drop cap",
    "test.sec.colors2": "Colors (legacy fields)",
    "test.sec.colors2Tex":
      "under elementStyles — priority: style > field > default",
    "test.sec.nabcTex":
      "ctxt.* fields — nabcFonts fonts are loaded via nabc-*.min.js",
    "test.sec.measure": "Text & measuring",
    "test.sec.debug": "Rendering & debug",
    "test.sec.advanced": "Advanced (JSON)",
    "test.sec.advancedTex":
      "ctxt.* objects replaced as a whole — export the value before editing",

    // ---- placeholders / title ----
    "test.ph.color": "black, #rrggbb, red…",
    "test.ph.default": "(default)",
    "test.ph.transparent": "(transparent)",
    "test.ph.styleColor": "red, #e5352c, rgb(…)",
    "test.ph.dimValue": "0.5 or 0.3cm",
    "test.ph.dimFilter": "filter the 164 distances…",
    "test.ph.texLen": "0.3cm",
    "test.ph.counterName": "counter name",
    "test.ph.jsGlyphs": "(JS glyphs)",
    "test.tt.size": "size",

    // ---- action labels ----
    "test.act.apply": "apply",
    "test.act.viewStyles": "view styles",
    "test.act.registerEx": "register ex.",
    "test.act.setNextLine": "set (next line)",

    // ---- logs & errors ----
    "test.log.errParse": "gabc parse ERR — {msg}",
    "test.log.errJson": "✗ invalid JSON — {msg}",
    "test.log.registered": "registered: {name}",
    "test.log.lineSet": "line {n} {name} = {v}",
    "test.log.pendingCleared": "pending cleared",
    "test.log.jsDefault": "(JS default)",
    "test.log.jsGlyphs": "JS glyphs",
    "test.log.ready":
      "Ready — {n} known distances. Change the parameters on the left: the chant updates live.",
    "test.err.staffHeight": "px height required",
    "test.err.noScore": "no score",
    "test.err.unknownLang": "unknown language: {name}",

    // ---- hints ----
    "test.hint.staffLineThickness": "\\grechangestafflinethickness{n} — factor",
    "test.hint.notesSigns":
      "notes and signs keep their space but are not drawn",
    "test.hint.lineColor": "\\gresetlinecolor — staff lines",
    "test.hint.neumeColor": "\\gregoriocolor — neume strokes & signs",
    "test.hint.textColorDesc": "text color (lyrics, rubrics…)",
    "test.hint.bgColor":
      "\\grebackgroundcolor — score background (empty = transparent)",
    "test.hint.onlyColor": 'only the "color" property is supported',
    "test.hint.dimValue":
      'value = staff intervals, number, or TeX length ("0.3cm", "12px"); flag ignored if inherited',
    "test.hint.spaceConf": '"gsp-default" = Gregorio TeX defaults',
    "test.hint.nextLineDim":
      "consumed once by the next layout — n is 1-based",
    "test.hint.glyphReplace":
      "the replacement is another exsurge GlyphCode (Punctum, PunctumCavum, PodatusLower…)",
    "test.hint.gregorioFont":
      "\\gresetgregoriofont — TeX glyph font; empty = built-in JS glyphs",
    "test.hint.setFont":
      "setFont resets textStyles (except dropCap.size)",
    "test.hint.baseUnit": "base unit of micro-spacings",
    "test.hint.linked": "linked to {name}",
    "test.hint.linkedX": "linked to {name} — in × intraNeumeSpacing",
    "test.hint.neumeSpaceMult":
      "codes /0 · /! · / · // · space — active only if the table is customized",
    "test.hint.spaceBetweenSystems":
      "between systems — no TeX distance (paragraph glue)",
    "test.hint.maxExtraSpace": "max condensable space",
    "test.hint.condensingTol": "condensing tolerance",
    "test.hint.hyphenWidth": "hyphen width",
    "test.hint.minWordSpacing": "minimum word spacing",
    "test.hint.finalHyphenDemerits":
      "break inside a word on the last line — 5000 = Gregorio",
    "test.hint.lineBreaking": "staff line breaking",
    "test.hint.linkedShort": "linked",
    "test.hint.glyphPunctumWidth":
      "reference glyph width — staffInterval = × glyphScaling (via setGlyphScaling)",
    "test.hint.glyphPunctumHeight": "reference glyph height",
    "test.hint.staffLineCount":
      "number of staff lines — prefer staffLineVisibility to hide",
    "test.hint.clefVisibility": "clef visibility",
    "test.hint.minLedgerSeparation":
      "min separation of additional lines (× staffInterval)",
    "test.hint.ledgerHeuristic": "additional-lines heuristic",
    "test.hint.staffLineWeight":
      "staff line weight in px — recomputed by setStaffHeight/setGlyphScaling",
    "test.hint.neumeLineWeight": "neume stroke weight — same",
    "test.hint.dividerLineWeight": "bar weight — same",
    "test.hint.episemaLineWeight": "episema weight — same",
    "test.hint.lyricCentering": "lyric centering",
    "test.hint.lyricTie": "syllable tie",
    "test.hint.translationCentering": "translation centering",
    "test.hint.syllableConnector": "syllable connector (hyphen)",
    "test.hint.eolCustos": "custos at end of line",
    "test.hint.modeNumberSystem": "mode numbers",
    "test.hint.minNotesLastLine": "minimum notes on last line",
    "test.hint.minSyllablesLastLine": "minimum syllables on last line",
    "test.hint.lastLineJustified": "justify the last line (\\gresetlastline{justified})",
    "test.hint.lyricLines": "reserved lyric lines",
    "test.hint.defaultProtrusion": "default glyph protrusion factor",
    "test.hint.repeatVerseNumbers": "repeat verse numbers",
    "test.hint.italicElision": "italics mark an elision",
    "test.hint.inclinatumLeaning": "inclinata leaning",
    "test.hint.dropCapLines": "lines occupied by the drop cap",
    "test.hint.dropCapPosition": "vertical anchoring",
    "test.hint.dropCapAnchor": "anchor point",
    "test.hint.neumeLineColor": "neume strokes",
    "test.hint.staffLineColor": "staff lines",
    "test.hint.dividerLineColor": "bars",
    "test.hint.negativeFillColor":
      "counter-space fill (masking)",
    "test.hint.textsColor": "texts",
    "test.hint.rubricColor": "rubrics — default #d00",
    "test.hint.backgroundColor": "background — empty = transparent",
    "test.hint.nabcLines":
      "NABC lines (0 = disabled; also read from the nabc-lines: header)",
    "test.hint.nabcSize": "NABC size",
    "test.hint.nabcAlignment": "alignment",
    "test.hint.nabcVisibility":
      "per-voice visibility (visible/invisible/phantom array)",
    "test.hint.textMeasuring": "text measuring",
    "test.hint.fontLoadTimeout": "max web font wait (ms)",
    "test.hint.pixelRatio": "pixel ratio for canvas",
    "test.hint.scaleDefs": "SVG defs at glyphScaling scale",
    "test.hint.autoColor": "automatic directive colors",
    "test.hint.useExtraTextOnly": "use extra texts only",
    "test.hint.startExtraTextOnly": "extra texts from the 1st line",
    "test.hint.setFontFamilyAttributes": "font family attributes",
    "test.hint.defaultLanguage":
      "default language (vowel segmentation, hyphenation…)",
    "test.hint.drawGuides": "debug guides",
    "test.hint.drawDebuggingBounds": "debug boxes",
    "test.hint.textStyles":
      "sizes/fonts/colors of each text type",
    "test.hint.fontStyleDictionary":
      "special styles (e.g. specialCharProperties)",
    "test.hint.firstWordStyle": "CSS style of the first word",
    "test.hint.firstSyllableStyle": "CSS style of the first syllable",
    "test.hint.firstSyllableInitialStyle":
      "CSS style of the first syllable's initial",
    "test.hint.baseTextStyle": "base style of all text",
    "test.hint.specialCharProperties":
      "CSS style of special characters",
    "test.hint.asteriskProperties": "CSS style of *",
    "test.hint.plusProperties": "CSS style of +",
    "test.hint.specialCharMap": "character → special glyph code",
    "test.hint.specials": "name → special character",
    "test.hint.markupSymbolDictionary": "markup symbol → character",
    "test.hint.textBeforeSpecialChar": "text before a special character",
    "test.hint.textAfterSpecialChar": "text after a special character"
  }
};

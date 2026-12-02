/* TexSurge-ts — dictionnaire i18n de la page index.html (FR/EN). */
window.TEX_I18N_PAGE = {
  fr: {
    "index.hero.sub": "chant grégorien en notation carrée — JS/TypeScript",
    "index.hero.p":
      '<strong>TexSurge</strong> est la contraction de <strong>GregorioTeX</strong> et ' +
      '<strong>exsurge</strong> — le TeX et l\'existant JS réunis dans une seule ' +
      'bibliothèque. Ce projet, <strong>TexSurge-ts</strong>, est le fork TypeScript ' +
      'd\'<strong>exsurge</strong> (bbloomf/exsurge) : rendu du <strong>chant grégorien ' +
      'en notation carrée</strong> (neumes, clefs, custodes, paroles, traductions), ' +
      'avec une API d\'alignement sur GregorioTeX — distances nommées, commandes ' +
      '<code>\\grechange…</code>, couleurs, visibilité et glyphes.',
    "index.hero.badge": "Bêta — alignement GregorioTeX en cours",
    "index.btn.test": "Ouvrir le banc d'essai",
    "index.btn.doc": "Lire la documentation",
    "index.btn.repo": "Repo org",
    "index.card1.t": "Rendu",
    "index.card1.d":
      'Code <strong>gabc</strong> → SVG (ou canvas) : portées, neumes, épisses, moras, ' +
      'ictus, lyriques, traductions, NABC, pagination.',
    "index.card2.t": "API GregorioTeX",
    "index.card2.d":
      '<code>ctxt.gregorio</code> expose ~70 distances nommées, l\'échelle de portée, ' +
      'les couleurs, la visibilité et les substitutions de glyphes.',
    "index.card3.t": "Banc d'essai",
    "index.card3.d":
      "Chaque commande est testable en direct, une par une, avec aperçu SVG " +
      "immédiat et journal des résultats.",
    "index.card4.t": "Distances",
    "index.card4.d":
      'Les 164 distances GregorioTeX cartographiées : description, commande TeX, ' +
      'liaison exsurge, bornes conseillées et <strong>aperçu SVG live</strong> ' +
      'par distance.',
    "index.card5.t": "Convertisseur",
    "index.card5.d":
      'Convertit un préambule <code>.tex</code> GregorioTeX en module de ' +
      'configuration exsurge, entièrement dans le navigateur — même moteur ' +
      'que <code>tools/tex2texsurge</code>.',
    "index.progress.h2": "État d'avancement",
    "index.progress.p":
      'Alignement sur GregorioTeX (suivi détaillé dans <code>avancement.md</code>). ' +
      'Statut global : <strong>Bêta</strong> — P0–P12 livrés et vérifiés par ' +
      '~2180 tests ; P9 et P10 restent partiels, P13 est proposée ' +
      '(voir <code>avancement.md</code>).',
    "index.progress.label": "Alignement GregorioTeX (estimation)",
    "index.chip1": 'distances actives : <b>66 / 164</b>',
    "index.chip2": 'sans équivalent documenté : <b>98</b>',
    "index.chip3": 'distances traitées : <b>164 / 164</b>',
    "index.chip4": 'héritage TeX possible : <b>≈ 40 %</b>',
    "index.th.phase": "Phase",
    "index.th.content": "Contenu",
    "index.th.status": "Statut",
    "index.row.p0": "Table numérique TeX ↔ JS des distances",
    "index.row.p1":
      'Registre <code>DistanceStore</code> + <code>GREGORIO_SPACES</code>',
    "index.row.p2":
      'API <code>ctxt.gregorio</code> (changeDim, staffSize, couleurs…)',
    "index.row.p3": "Unités d'entrée : longueurs TeX, px, intervalles de portée",
    "index.row.p4":
      'Distances nommées liées au layout (registre complet 164/164 ; codes espace via <code>NeumeSpace</code>)',
    "index.row.p5":
      'Échelle et épaisseur (<code>staffSize</code>, <code>staffLineThickness</code>)',
    "index.row.p6":
      'Visibilité (<code>staffLineVisibility</code>, <code>printNotes</code>, <code>printSigns</code>)',
    "index.row.p7":
      'Couleurs (<code>resolveColor</code>, <code>elementStyles</code>, fond SVG)',
    "index.row.p8":
      'Distances par ligne de portée (<code>changeNextScoreLineDim</code>) + liaison globale des 3 distances',
    "index.row.p9":
      'Glyphes (<code>changeGlyph</code> ; symboles greextra dans <code>&lt;v&gt;</code> avec la fonte embarquée ; <code>gregorioFont</code> : 6 specs TeX pour les glyphes à équivalent simple)',
    "index.row.p10":
      'Documentation (<code>docs/commandes.md</code>, cette page — évolue en continu)',
    "index.row.p11":
      'Distances dormantes : 17 consommées (shifts de slur, choral signs, accolades, épisémas, lignes/textes, NABC, clef→bémol) ; le reste documenté « sans équivalent » — plus aucune distance inactive',
    "index.row.p12":
      'Distances restantes — <strong>fait</strong> en 5 sous-phases : P12a signes/textes (4 consommées), P12b barres <code>bar@*</code> via <code>gregorio.barSpacing</code> (<code>\\gresetbarspacing</code>), P12c kerns composites (<code>bracket*shift</code>), P12d NABC (3 hauteurs), P12e reliquat — les 164 distances sont toutes consommées ou documentées « sans équivalent »',
    "index.row.p13":
      'Audit complet : cohérence docs↔API, couverture de tests, code mort, build, hygiène git',
    "index.st.done": "✅ fait",
    "index.st.part": "🟡 partiel",
    "index.st.todo": "⬜ proposé",
    "index.footer":
      'TexSurge-ts — fork de <a href="https://github.com/bbloomf/exsurge/" style="color:var(--accent)">bbloomf/exsurge</a> ' +
      "(exsurge-ts est le nom de la bibliothèque d'origine) " +
      "· licence MIT / OFL-1.1"
  },
  en: {
    "index.hero.sub": "Gregorian chant in square notation — JS/TypeScript",
    "index.hero.p":
      '<strong>TexSurge</strong> is the contraction of <strong>GregorioTeX</strong> and ' +
      '<strong>exsurge</strong> — TeX and the existing JS combined in a single ' +
      'library. This project, <strong>TexSurge-ts</strong>, is the TypeScript ' +
      'fork of <strong>exsurge</strong> (bbloomf/exsurge): rendering of ' +
      '<strong>Gregorian chant in square notation</strong> (neumes, clefs, custodes, ' +
      'lyrics, translations), with an alignment API on GregorioTeX — named ' +
      'distances, <code>\\grechange…</code> commands, colors, visibility and glyphs.',
    "index.hero.badge": "Beta — GregorioTeX alignment in progress",
    "index.btn.test": "Open the test bench",
    "index.btn.doc": "Read the documentation",
    "index.btn.repo": "Source repo",
    "index.card1.t": "Rendering",
    "index.card1.d":
      '<strong>gabc</strong> code → SVG (or canvas): staves, neumes, ligatures, moras, ' +
      'ictus, lyrics, translations, NABC, pagination.',
    "index.card2.t": "GregorioTeX API",
    "index.card2.d":
      '<code>ctxt.gregorio</code> exposes ~70 named distances, staff scale, ' +
      'colors, visibility and glyph substitutions.',
    "index.card3.t": "Test bench",
    "index.card3.d":
      "Every command is testable live, one by one, with immediate SVG preview " +
      "and a results log.",
    "index.card4.t": "Distances",
    "index.card4.d":
      'The 164 GregorioTeX distances mapped: description, TeX command, ' +
      'exsurge binding, recommended bounds and <strong>live SVG preview</strong> ' +
      'per distance.',
    "index.card5.t": "Converter",
    "index.card5.d":
      'Converts a GregorioTeX <code>.tex</code> preamble into an exsurge ' +
      'configuration module, entirely in the browser — same engine ' +
      'as <code>tools/tex2texsurge</code>.',
    "index.progress.h2": "Progress status",
    "index.progress.p":
      'Alignment with GregorioTeX (detailed tracking in <code>avancement.md</code>). ' +
      'Overall status: <strong>Beta</strong> — P0–P12 delivered and verified by ' +
      '~2180 tests; P9 and P10 remain partial, P13 is proposed ' +
      '(see <code>avancement.md</code>).',
    "index.progress.label": "GregorioTeX alignment (estimate)",
    "index.chip1": 'active distances: <b>66 / 164</b>',
    "index.chip2": 'no documented equivalent: <b>98</b>',
    "index.chip3": 'distances handled: <b>164 / 164</b>',
    "index.chip4": 'TeX inheritance possible: <b>≈ 40 %</b>',
    "index.th.phase": "Phase",
    "index.th.content": "Content",
    "index.th.status": "Status",
    "index.row.p0": "Numeric TeX ↔ JS table of distances",
    "index.row.p1":
      '<code>DistanceStore</code> registry + <code>GREGORIO_SPACES</code>',
    "index.row.p2":
      '<code>ctxt.gregorio</code> API (changeDim, staffSize, colors…)',
    "index.row.p3": "Input units: TeX lengths, px, staff intervals",
    "index.row.p4":
      'Named distances bound to layout (full 164/164 registry; space codes via <code>NeumeSpace</code>)',
    "index.row.p5":
      'Scale and thickness (<code>staffSize</code>, <code>staffLineThickness</code>)',
    "index.row.p6":
      'Visibility (<code>staffLineVisibility</code>, <code>printNotes</code>, <code>printSigns</code>)',
    "index.row.p7":
      'Colors (<code>resolveColor</code>, <code>elementStyles</code>, SVG background)',
    "index.row.p8":
      'Per-staff-line distances (<code>changeNextScoreLineDim</code>) + global binding of the 3 distances',
    "index.row.p9":
      'Glyphs (<code>changeGlyph</code>; greextra symbols in <code>&lt;v&gt;</code> with the embedded font; <code>gregorioFont</code>: 6 TeX specs for glyphs with a simple equivalent)',
    "index.row.p10":
      'Documentation (<code>docs/commandes.md</code>, this page — continuously evolving)',
    "index.row.p11":
      'Dormant distances: 17 consumed (slur shifts, choral signs, braces, episemata, lines/texts, NABC, clef→flat); the rest documented as "no equivalent" — no inactive distance remains',
    "index.row.p12":
      'Remaining distances — <strong>done</strong> in 5 sub-phases: P12a signs/texts (4 consumed), P12b <code>bar@*</code> bars via <code>gregorio.barSpacing</code> (<code>\\gresetbarspacing</code>), P12c composite kerns (<code>bracket*shift</code>), P12d NABC (3 heights), P12e remainder — all 164 distances are consumed or documented as "no equivalent"',
    "index.row.p13":
      'Full audit: docs↔API consistency, test coverage, dead code, build, git hygiene',
    "index.st.done": "✅ done",
    "index.st.part": "🟡 partial",
    "index.st.todo": "⬜ proposed",
    "index.footer":
      'TexSurge-ts — fork of <a href="https://github.com/bbloomf/exsurge/" style="color:var(--accent)">bbloomf/exsurge</a> ' +
      "(exsurge-ts is the name of the original library) " +
      "· MIT / OFL-1.1 license"
  }
};

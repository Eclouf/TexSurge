/* TexSurge-ts — dictionnaire i18n de la page distances.html (FR/EN).
 * Chargé après i18n.js ; alimente window.TEX_I18N_PAGE pour TexI18n.t().
 * Les contenus générés en JS (cartes, stats, groupes) passent aussi par
 * TexI18n.t() — la page reconstruit toute la liste sur "texsurge:langchange".
 */
window.TEX_I18N_PAGE = {
  fr: {
    "dist.meta.title": "TexSurge-ts — distances nommées",
    "dist.meta.desc":
      "Les 164 distances GregorioTeX d'exsurge : description, équivalent TeX, héritage exsurge et aperçu en direct",
    "dist.header.sub": "— les 164 distances nommées GregorioTeX",
    "dist.intro":
      "Chaque distance de <code>gsp-default.tex</code> a sa fiche : ce qu'elle modifie, " +
      "sa commande TeX (<code>\\grechangedim</code> / <code>\\grecreatedim</code>), son " +
      "héritage exsurge (<code>→ champ ctxt.*</code> quand elle est liée) et un " +
      "<b>aperçu SVG en direct</b> — bougez le curseur pour voir l'effet. " +
      "Le badge <b>actif</b> signifie que la mise en page JS lit réellement la " +
      "distance. Seules les distances actives ont une fiche interactive ; les " +
      "autres (enregistrées pour la compatibilité des noms TeX) sont listées " +
      "en bas de page. Chaque aperçu utilise un exemple gabc qui montre " +
      "l'aspect concerné — la ligne <b>⚠</b> indique les conditions d'effet " +
      "(contexte requis) ; aucune borne numérique n'est appliquée aux valeurs.",
    "dist.search.placeholder": "filtrer par nom, description ou catégorie…",
    "dist.filter.all": "toutes les catégories",

    // badges et méta des cartes
    "dist.badge.exsurge": "exsurge → ",
    "dist.badge.fixed": "fixe (ne scale pas)",
    "dist.meta.default": "défaut",
    "dist.meta.texEditable": "modifiable en TeX via",
    "dist.meta.recommendedRange": "plage conseillée",
    "dist.meta.apiBeyond": "(l'API accepte au-delà)",
    "dist.unit.staffIntervals": "intervalles de portée",
    "dist.btn.reset": "réinit.",

    // aperçus
    "dist.preview.loading": "aperçu…",
    "dist.preview.failed": "aperçu impossible : ",
    "dist.preview.lazy": "aperçu au premier affichage…",
    "dist.warn.clamped":
      "plage conseillée {lo} – {hi} si — valeur bornée (l'API accepte au-delà)",

    // stats
    "dist.stats.registry": "{n} distances au registre",
    "dist.stats.activeFiches": "{n} fiches actives",
    "dist.stats.grouped": "({n} distances groupées)",
    "dist.stats.linked": "{n} liées à un champ exsurge",
    "dist.stats.inert": "{n} inertes — listées en bas",
    "dist.stats.texInheritance":
      "{p} d'héritage TeX possible (distances agissant sur le rendu)",
    "dist.inert.title":
      "Distances inertes — enregistrées, pas encore lues par le layout",

    // groupes synthétiques (curseur réglant plusieurs distances à la fois)
    "dist.group.choral.desc":
      "Cale les choral signs `[cs:]` par rapport à la note : " +
      "`choralsignupshift` relève ceux placés au-dessus, " +
      "`choralsigndownshift` abaisse ceux placés en dessous — " +
      "même mécanisme (`choralSignStaffPosition`). " +
      "Le curseur règle les deux distances à la fois.",
    "dist.group.choral.limit": "nécessite un choral sign [cs:]",
    "dist.group.choral.category": "Signes et markings",
    "dist.group.slur.desc":
      "Cale les liures : `overslurshift` décale les liures " +
      "au-dessus `[oslur:]`, `underslurshift` celles " +
      "en dessous `[uslur:]`. Le curseur règle les deux " +
      "distances à la fois.",
    "dist.group.slur.limit": "nécessite une liure [oslur:]/[uslur:]",
    "dist.group.slur.category": "Signes et markings",
    "dist.group.episema.desc":
      "Cale les épisémas accordés `[oh:…]`/`[uh:…]` " +
      "selon leur position : `hepisemamiddleshift` (m), " +
      "`overhepisemalowshift` (ol), `overhepisemahighshift` (oh), " +
      "`underhepisemalowshift` (ul), `underhepisemahighshift` (uh). " +
      "Le curseur règle les cinq distances à la fois.",
    "dist.group.episema.limit": "nécessite des épisémas accordés, toutes positions",
    "dist.group.episema.category": "Épisèmes et moras"
  },

  en: {
    "dist.meta.title": "TexSurge-ts — named distances",
    "dist.meta.desc":
      "The 164 GregorioTeX distances of exsurge: description, TeX equivalent, exsurge inheritance and live preview",
    "dist.header.sub": "— the 164 named GregorioTeX distances",
    "dist.intro":
      "Every distance in <code>gsp-default.tex</code> has its own card: what it changes, " +
      "its TeX command (<code>\\grechangedim</code> / <code>\\grecreatedim</code>), its " +
      "exsurge inheritance (<code>→ ctxt.* field</code> when linked) and a " +
      "<b>live SVG preview</b> — move the slider to see the effect. " +
      "The <b>active</b> badge means the JS layout actually reads the " +
      "distance. Only active distances have an interactive card; the " +
      "others (registered for TeX name compatibility) are listed " +
      "at the bottom of the page. Each preview uses a gabc example showing " +
      "the aspect concerned — the <b>⚠</b> line indicates the effect conditions " +
      "(required context); no numeric bound is applied to values.",
    "dist.search.placeholder": "filter by name, description or category…",
    "dist.filter.all": "all categories",

    "dist.badge.exsurge": "exsurge → ",
    "dist.badge.fixed": "fixed (does not scale)",
    "dist.meta.default": "default",
    "dist.meta.texEditable": "editable in TeX via",
    "dist.meta.recommendedRange": "recommended range",
    "dist.meta.apiBeyond": "(the API accepts beyond)",
    "dist.unit.staffIntervals": "staff intervals",
    "dist.btn.reset": "reset",

    "dist.preview.loading": "preview…",
    "dist.preview.failed": "preview failed: ",
    "dist.preview.lazy": "preview on first display…",
    "dist.warn.clamped":
      "recommended range {lo} – {hi} si — value clamped (the API accepts beyond)",

    "dist.stats.registry": "{n} distances in the registry",
    "dist.stats.activeFiches": "{n} active cards",
    "dist.stats.grouped": "({n} grouped distances)",
    "dist.stats.linked": "{n} linked to an exsurge field",
    "dist.stats.inert": "{n} inert — listed at the bottom",
    "dist.stats.texInheritance":
      "{p} possible TeX inheritance (distances acting on rendering)",
    "dist.inert.title": "Inert distances — registered, not yet read by the layout",

    "dist.group.choral.desc":
      "Positions choral signs `[cs:]` relative to the note: " +
      "`choralsignupshift` raises those placed above, " +
      "`choralsigndownshift` lowers those placed below — " +
      "same mechanism (`choralSignStaffPosition`). " +
      "The slider adjusts both distances at once.",
    "dist.group.choral.limit": "requires a [cs:] choral sign",
    "dist.group.choral.category": "Signs and markings",
    "dist.group.slur.desc":
      "Positions slurs: `overslurshift` shifts slurs " +
      "above `[oslur:]`, `underslurshift` those " +
      "below `[uslur:]`. The slider adjusts both " +
      "distances at once.",
    "dist.group.slur.limit": "requires an [oslur:]/[uslur:] slur",
    "dist.group.slur.category": "Signs and markings",
    "dist.group.episema.desc":
      "Positions accorded episemas `[oh:…]`/`[uh:…]` " +
      "by position: `hepisemamiddleshift` (m), " +
      "`overhepisemalowshift` (ol), `overhepisemahighshift` (oh), " +
      "`underhepisemalowshift` (ul), `underhepisemahighshift` (uh). " +
      "The slider adjusts all five distances at once.",
    "dist.group.episema.limit": "requires accorded episemas, all positions",
    "dist.group.episema.category": "Episemas and moras"
  }
};

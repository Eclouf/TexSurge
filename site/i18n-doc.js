/* TexSurge-ts — dictionnaire i18n de la page doc.html (FR/EN).
 * Chargé après i18n.js ; définit window.TEX_I18N_PAGE avant DOMContentLoaded.
 * Les valeurs « fr » reproduisent le innerHTML français présent dans doc.html ;
 * « en » est la traduction. Le markup (code, command names, distances) est
 * identique dans les deux langues.
 */
window.TEX_I18N_PAGE = {
  fr: {
    "doc.title": "TexSurge-ts — référence des commandes",
    "doc.desc": "Référence complète des commandes et réglages de TexSurge-ts : distances nommées GregorioTeX, visibilité, couleurs, glyphes et API d'origine",

    // ---- volet latéral ----
    "doc.toc.title": "Référence",
    "doc.toc.units": "Unités & calculs",
    "doc.toc.s1": "1. Distances nommées",
    "doc.toc.s1cmd": "Commandes du registre",
    "doc.toc.s1count": "Compteurs",
    "doc.toc.s1flags": "Flags fixed/scalable/inherited",
    "doc.toc.s1inv": "Inventaire des 164 distances",
    "doc.toc.s2": "2. Dimensions & compteurs",
    "doc.toc.s3": "3. Visibilité",
    "doc.toc.s4": "4. Couleurs & styles",
    "doc.toc.s5": "5. Par ligne",
    "doc.toc.s6": "6. Glyphes",
    "doc.toc.s7": "7. API exsurge d'origine",
    "doc.toc.s7ctx": "Contexte & fonte",
    "doc.toc.s7esp": "Espacement & mise en page",
    "doc.toc.s7col": "Couleurs & styles",
    "doc.toc.s7portee": "Portée, lignes & NABC",
    "doc.toc.s7score": "Score & rendu",
    "doc.toc.s8": "8. Sans équivalent TeX",
    "doc.toc.s9": "9. Convertisseur",

    // ---- intro ----
    "doc.main.h1": "Commandes et réglages de TexSurge-ts",
    "doc.main.p1": `Référence complète des commandes exposées par TexSurge (exsurge-ts),
      regroupées par section — miroir de <code>docs/commandes.md</code>.
      Chaque commande indique sa <strong>filiation</strong> :
      <span class="fil greg">GregorioTeX</span> = commande calquée sur une
      primitive TeX de Gregorio (via <code>ctxt.gregorio</code>) ;
      <span class="fil ex">exsurge</span> = API JavaScript d'origine.`,
    "doc.main.p2": `Les distances nommées forment un registre (<code>ctxt.distances</code>)
      qui reprend <code>gsp-default.tex</code> de GregorioTeX (v6.2.0). Une
      distance <strong>liée</strong> agit sur un champ de
      <code>ChantContext</code> : la modifier par <code>changeDim</code>
      modifie le layout, et inversement.`,

    // ---- unités ----
    "doc.units.h2": "Unités et calculs",
    "doc.units.staffint.h3": `L'intervalle de portée (<code>staffInterval</code>)`,
    "doc.units.staffint.p": `Les distances sont stockées en <strong>intervalles de portée</strong>
      (staff intervals, « si ») — la moitié de la distance entre deux lignes de
      portée. Une distance « scalable » suit automatiquement la taille de la
      portée.`,
    "doc.units.staffint.pre": `staffInterval    = glyphPunctumWidth × glyphScaling   <span class="c">// 100 × 1/16 = 6,25 par défaut</span>
intraNeumeSpacing = staffInterval / 2                  <span class="c">// 3,125</span>`,
    "doc.units.staffsize.h3": `Taille de portée — <code>\\grechangestaffsize{n}</code>`,
    "doc.units.staffsize.p": `GregorioTeX compte la taille en <strong>17 pour la taille par défaut</strong>.
      <code>gregorio.staffSize = n</code> applique un facteur <code>n/17</code>
      sur l'échelle des glyphes.`,
    "doc.units.staffsize.pre": `<span class="c">// équivalent :</span>
ctxt.gregorio.staffSize = 20;        <span class="c">// portée × 20/17 ≈ ×1,176</span>`,
    "doc.units.formats.h3": "Formats de valeur acceptés",
    "doc.units.formats.table": `<table>
      <tr><th>Entrée</th><th>Interprétation</th><th>Exemple</th></tr>
      <tr><td>nombre</td><td>intervalles de portée (si)</td><td><code>changeDim("interglyphspace", 0.5)</code></td></tr>
      <tr><td>chaîne TeX</td><td>longueur TeX → si (staff size 17), glue ignoré</td><td><code>"0.3cm"</code>, <code>"14.5pt"</code>, <code>"1ex"</code></td></tr>
      <tr><td>chaîne px</td><td>taille absolue en px SVG (distances fixes)</td><td><code>"12px"</code></td></tr>
      <tr><td>chaîne nombre</td><td>nombre d'intervalles de portée</td><td><code>"2"</code></td></tr>
      <tr><td>drapeau</td><td><code>"fixed"</code> | <code>"scalable"</code> | <code>"inherited"</code></td><td>comportement d'échelle</td></tr>
    </table>`,
    "doc.units.formats.note": `Pour les <strong>champs liés</strong>, un nombre nu est exprimé dans
      l'unité du champ (<code>staffIntervals</code> ou
      <code>intraNeumeSpacing</code>) — ex.
      <code>ctxt.interSyllabicMultiplier = 4</code> = 4 × intraNeumeSpacing.`,
    "doc.units.texconv.h3": `Conversion TeX → intervalles de portée`,
    "doc.units.texconv.p": `<code>texLengthToStaffIntervals()</code> convertit vers
      l'intervalle de portée exsurge (<code>staffInterval</code> = 6,25 unités,
      1/96 pouce — pas l'intervalle TeX de GregorioTeX, 267 750 sp) ; le glue
      <code>plus</code>/<code>minus</code> est ignoré (pas de justification
      horizontale en exsurge).`,
    "doc.units.texconv.table": `<table>
      <tr><th>Unité TeX</th><th>Points TeX (sp)</th><th>si</th></tr>
      <tr><td>1 cm</td><td>1 864 567</td><td>6,047</td></tr>
      <tr><td>1 pt</td><td>65 536</td><td>0,2125</td></tr>
      <tr><td>1 ex (cmr10)</td><td>282 215</td><td>0,9151</td></tr>
      <tr><td>1 intervalle exsurge</td><td>308 352</td><td>1</td></tr>
    </table>`,
    "doc.units.scalable.h3": "Scalable vs fixe",
    "doc.units.scalable.ul": `<li><strong>scalable</strong> (défaut) : valeur en si → suit la taille de portée.</li>
      <li><strong>fixed</strong> : taille absolue en px mémorisée → ne suit pas le redimensionnement.</li>
      <li><strong>inherited</strong> : alias vers une autre distance (sa valeur courante).</li>
      <li><code>scaleDim(nom, on)</code> = <code>\\grescaledim</code> : bascule scalable ↔ fixe en conservant la taille actuelle.</li>`,

    // ---- 1. distances ----
    "doc.s1.h2": `<span class="num">1.</span>Distances nommées (registre)`,
    "doc.s1.cmds": `<h3 id="s1-commandes">1.1 Commandes du registre</h3>
    <table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeDim(nom, valeur, flag?)</code></td>
        <td><code>\\grechangedim{nom}{valeur}{flag}</code></td>
        <td>Change la valeur d'une distance <strong>existante</strong>. <code>valeur</code> : nombre (si, ou px pour une distance <code>fixed</code>), chaîne TeX (<code>"0.24cm plus …"</code>, glue ignoré) ou <code>"Npx"</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.createDim(nom, valeur, flag?)</code></td>
        <td><code>\\grecreatedim{nom}{valeur}{flag}</code></td>
        <td>Crée une distance (ou change une existante) ; la valeur peut être le nom d'une autre distance pour en hériter.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.scaleDim(nom, on)</code></td>
        <td><code>\\grescaledim{nom}{on}</code></td>
        <td>Bascule scalable ↔ taille fixe en px.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.distance(nom)</code></td>
        <td>—</td>
        <td>Valeur actuelle en intervalles de portée (<code>undefined</code> si inconnue).</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.distanceSpec(nom)</code></td>
        <td>—</td>
        <td><code>{ value, scalable, bound }</code> — valeur, mode, et si la distance est liée à un champ.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.distanceNames()</code></td>
        <td>—</td>
        <td>Liste triée des noms de distances connus.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.registerSpaceConf(id, dims)</code></td>
        <td>—</td>
        <td>Enregistre une configuration d'espacements pour <code>loadSpaceConf</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.loadSpaceConf(id)</code></td>
        <td><code>\\greloadspaceconf{id}</code></td>
        <td>Applique une configuration enregistrée. <code>"gsp-default"</code> charge les défauts TeX — <strong>change le rendu</strong> là où les défauts JS différaient. Retourne <code>false</code> si inconnu.</td>
      </tr>
    </table>`,
    "doc.s1.counts": `<h3 id="s1-compteurs">1.2 Compteurs</h3>
    <table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeCount(nom, entier)</code></td>
        <td><code>\\grechangecount{nom}{entier}</code></td>
        <td>Définit un compteur Gregorio. Les compteurs consommés par le layout sont ceux lus via <code>getCount</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.getCount(nom)</code></td>
        <td>—</td>
        <td>Valeur d'un compteur, ou <code>undefined</code>.</td>
      </tr>
    </table>`,
    "doc.s1.flags": `<h3 id="s1-flags">1.3 Flags des distances</h3>
    <ul>
      <li><strong><code>scalable</code></strong> (défaut) : en si, suit <code>staffSize</code>/<code>setStaffHeight</code> — comme les <code>\\gre@dimen</code> scalables TeX.</li>
      <li><strong><code>fixed</code></strong> : taille absolue en px (comme les distances fixes TeX, non multipliées par <code>\\gre@factor</code>) ; <code>distance()</code> la redivise par l'intervalle courant pour comparaison.</li>
      <li><strong><code>inherited</code></strong> : alias vers une autre distance — <code>createDim("b", "a", "inherited")</code> : <code>b</code> prend la valeur de <code>a</code>.</li>
    </ul>`,
    "doc.s1.inv.h3": `1.4 Inventaire des distances modifiables`,
    "doc.s1.inv.p": `Les <strong>164 distances</strong> du registre (= les 164 de
      <code>gsp-default.tex</code> v6.2.0), avec la valeur TeX par défaut
      et la liaison éventuelle.
      « Consommée » indique où la distance agit ; « sans équivalent » =
      auditée : TeX a un comportement mais JS n'a pas de site équivalent.`,
    "doc.s1.inv.spaces": `<h4>Espaces entre notes et syllabes</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>JS par défaut</th><th>Liaison / consommation</th></tr>
      <tr><td><code>intersyllablespacenotes</code></td><td>0,24 cm</td><td>1,25 si</td><td>→ <code>interSyllabicMultiplier</code> — espace entre syllabes</td></tr>
      <tr><td><code>interwordspacenotes</code></td><td>0,27 cm +</td><td>0,5 si</td><td>→ <code>interVerbalMultiplier</code> — espace entre mots</td></tr>
      <tr><td><code>alterationspace</code></td><td>0,07747 cm</td><td>1,0 si</td><td>→ <code>accidentalSpaceMultiplier</code> — espace des altérations</td></tr>
      <tr><td><code>intersyllablespacestretchhyphen</code></td><td>0 cm + 0,05 cm</td><td>—</td><td class="tag">sans équivalent — stretch de justification TeX (<code>syllablefinalskip</code>) ; JS sans glue syllabique</td></tr>
      <tr><td><code>interwordspacetext</code></td><td>1ex + 0,15 cm − 0,05 cm</td><td>—</td><td class="tag">sans équivalent — <code>minTextDistance</code> de la justification TeX</td></tr>
      <tr><td><code>intersyllablespacenotes@alteration</code></td><td>0,1 cm</td><td>—</td><td class="tag">sans équivalent — <code>minNotesDistance</code> en contexte altération</td></tr>
      <tr><td><code>interwordspacenotes@alteration</code></td><td>0,1 cm + 0,07 cm − 0,01 cm</td><td>—</td><td class="tag">sans équivalent — idem, frontière de mot + altération</td></tr>
      <tr><td><code>interwordspacenotes@euouae</code></td><td>0,19 cm + 0,1 cm − 0,05 cm</td><td>—</td><td class="tag">sans équivalent — <code>minNotesDistance</code> en zone euouae (JS : <code>&lt;eu&gt;</code> interdit les coupures, pas l'espacement)</td></tr>
      <tr><td><code>interwordspacetext@euouae</code></td><td>0,8ex + 0,1 cm − 0,05 cm</td><td>—</td><td class="tag">sans équivalent — <code>minTextDistance</code> en zone euouae</td></tr>
    </table>`,
    "doc.s1.inv.neumes": `<h4>Espaces de neumes (codes gabc — P4c)</h4>
    <p>
      Consommées par <code>NeumeSpace</code> (<code>Exsurge.Gabc.ts</code>) :
      <code>/0</code>, <code>/!</code>, <code>/</code>, <code>//</code>,
      <code> </code>, <code>/[n]</code>, <code>///</code>…
    </p>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>Consommée par</th></tr>
      <tr><td><code>halfspace</code></td><td>0,03463 cm</td><td><code>/0</code> (espace demi, dans le neume)</td></tr>
      <tr><td><code>interglyphspace</code></td><td>0,06927 cm</td><td><code>/!</code> (inter-glyphes, sans coupure)</td></tr>
      <tr><td><code>interelementspace</code></td><td>0,06927 cm</td><td><code>/</code>, <code>/[n]</code> (coupure de neume, ×n)</td></tr>
      <tr><td><code>largerspace</code></td><td>0,10938 cm</td><td><code>//</code> et au-delà</td></tr>
      <tr><td><code>glyphspace</code></td><td>0,21877 cm</td><td><code> </code> (espace gabc dans les parenthèses)</td></tr>
      <tr><td><code>zerowidthspace</code></td><td>0 cm</td><td class="tag">sans équivalent — espace automatique du writer C, JS n'a que les codes gabc</td></tr>
      <tr><td><code>bitrivirspace</code></td><td>0,06927 cm</td><td class="tag">sans équivalent — idem (bivina/trivina)</td></tr>
      <tr><td><code>bitristrospace</code></td><td>0,06927 cm</td><td class="tag">sans équivalent — idem (bistropha/tristropha)</td></tr>
      <tr><td><code>maximumspacewithoutdash</code></td><td>0 cm</td><td class="tag">sans équivalent — tiret lyrique automatique TeX vs connecteurs JS explicites</td></tr>
    </table>`,
    "doc.s1.inv.clefs": `<h4>Clefs et custodes</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>JS par défaut</th><th>Liaison / consommation</th></tr>
      <tr><td><code>spaceafterlineclef</code></td><td>0,27345 cm +</td><td>1,25 si</td><td>→ <code>spaceAfterLineClef</code> — après la clef de début de ligne</td></tr>
      <tr><td><code>shortspaceafterlineclef</code></td><td>0,2 cm +</td><td>—</td><td class="tag">sans équivalent — variante TeX de <code>\\gre@typeclef</code></td></tr>
      <tr><td><code>afterclefnospace</code></td><td>0 cm + 0,27345 cm</td><td>—</td><td class="tag">sans équivalent — idem</td></tr>
      <tr><td><code>noclefspace</code></td><td>0,1 cm</td><td>—</td><td class="tag">sans équivalent — clef fantôme TeX vs <code>clefVisibility</code> JS</td></tr>
      <tr><td><code>clefchangespace</code></td><td>0,27345 cm +</td><td>1,25 si</td><td>→ <code>clefChangeSpace</code> — autour d'un changement de clef</td></tr>
      <tr><td><code>clefflatspace</code></td><td>0,05469 cm</td><td>consommée — gap clef→bémol dans <code>Clef.finishLayout</code></td></tr>
      <tr><td><code>spacebeforeinlinecustos</code></td><td>0,10938 cm +</td><td>1,25 si</td><td>→ <code>spaceBeforeInlineCustos</code></td></tr>
      <tr><td><code>spacebeforeeolcustos</code></td><td>0,3 cm</td><td>0 si</td><td>→ <code>spaceBeforeEolCustos</code></td></tr>
      <tr><td><code>additionallineswidth</code></td><td>0,14584 cm</td><td>1,0157 si</td><td>→ <code>ledgerLineOverhang</code></td></tr>
      <tr><td><code>additionalcustoslineswidth</code></td><td>0,09114 cm</td><td>0,6347 si</td><td>→ <code>custosLedgerLineOverhang</code></td></tr>
    </table>`,
    "doc.s1.inv.bars": `<h4>Barres et séparations</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>JS par défaut</th><th>Liaison / consommation</th></tr>
      <tr><td><code>divisiofinalissep</code></td><td>0,1094 cm</td><td>1,0 (×<code>intraNeumeSpacing</code>)</td><td>→ <code>divisioFinalisSeparation</code> — écart des deux traits du <code>::</code></td></tr>
      <tr><td><code>notebarspace</code></td><td>0,31903 cm +</td><td>1,25 si</td><td>→ <code>noteBarSpace</code> — espace note↔barre</td></tr>
      <tr><td><code>spacearoundclefbars</code></td><td>0,03645 cm +</td><td>—</td><td class="tag">sans équivalent — skip de l'algorithme <code>\\gresetbarspacing</code> TeX</td></tr>
      <tr><td><code>bar@rubber</code></td><td>0 cm + 0,22787 cm − 0,02 cm</td><td>—</td><td class="tag">sans équivalent — <code>bar@allocation</code>/<code>bar@shift</code></td></tr>
      <tr><td><code>bar@&lt;type&gt;</code> et <code>bar@&lt;type&gt;@standalone@text|notext</code></td><td>0,18–0,29 cm +</td><td>consommée — hskips avant/après la barre de <code>\\gre@writebar</code> : la <code>Divider</code> ajoute le delta <code>gregorioDistanceDelta</code> des deux côtés via <code>extraTrailingSpace</code>. La famille est choisie par <code>gregorio.barSpacing</code> (<code>\\gresetbarspacing</code> : <code>"new"</code> → variante <code>standalone</code>, <code>"old"</code> → <code>bar@&lt;type&gt;</code>). Types : virgula/virgulaparen (<code>,</code>/\`\` \`\`), minimis (<code>^</code>), minima (<code>;</code>), maior (<code>:</code>), finalis (<code>::</code>), dominican (<code>;N</code>/<code>,N</code>). Non couvertes : variantes <code>@short</code>, <code>bar@minor</code>, <code>bar@minimaparen</code>, <code>bar@finalfinalis</code></td></tr>
      <tr><td><code>textbartextspace</code></td><td>0,24611 cm +</td><td>—</td><td class="tag">sans équivalent — ancien algorithme de barres TeX</td></tr>
      <tr><td><code>maxbaroffsettextleft</code></td><td>0,6 cm</td><td>—</td><td class="tag">sans équivalent — décalage max texte/barre, nouvel algorithme</td></tr>
      <tr><td><code>maxbaroffsettextright</code></td><td>0 cm</td><td>—</td><td class="tag">sans équivalent — idem côté droit</td></tr>
      <tr><td><code>maxbaroffsettext*@nobar/@eol</code> (4)</td><td>12 / 0 cm</td><td>—</td><td class="tag">sans équivalent — variantes sans barre / fin de ligne des limites ci-dessus</td></tr>
      <tr><td><code>interwordspacetext@bars*</code> (4)</td><td>0,18–0,19 cm</td><td>—</td><td class="tag">sans équivalent — <code>minTextDistance</code>/<code>syllablefinalskip</code> de l'algorithme <code>\\gresetbarspacing</code> nouveau</td></tr>
    </table>`,
    "doc.s1.inv.signs": `<h4>Signes et markings</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>Consommation</th></tr>
      <tr><td><code>spacebeforesigns</code></td><td>0,05 cm +</td><td class="tag">sans équivalent — kern interne à l'assemblage <code>\\GrePunctumMora</code>, pas de site JS</td></tr>
      <tr><td><code>spaceaftersigns</code></td><td>0,08203 cm +</td><td class="tag">sans équivalent — cas 6 de <code>gre@get@spaceskip</code> (espacement des barres TeX)</td></tr>
      <tr><td><code>moraadjustment</code></td><td>0,05 cm</td><td class="tag">sans équivalent — <code>gre@punctummoraadjustment</code>, espacement des barres TeX</td></tr>
      <tr><td><code>moraadjustmentbar</code></td><td>0 cm</td><td class="tag">sans équivalent — idem</td></tr>
      <tr><td><code>alterationadjustmentbar</code></td><td>0,07 cm</td><td class="tag">sans équivalent — idem</td></tr>
      <tr><td><code>beforealterationspace</code></td><td>0,1 cm</td><td class="tag">sans équivalent — espace minimal clef↔altération au changement de clef TeX</td></tr>
      <tr><td><code>beforelowchoralsignspace</code></td><td>0,04556 cm</td><td class="tag">sans équivalent — skip TeX ; le signe JS est un overlay sans espacement propre</td></tr>
      <tr><td><code>raresignshift</code></td><td>0,18302 cm</td><td>consommée — hausse des signes rares (<code>Accent</code> : accentus, circulus, semicirculus et reversus, cas 6 de <code>glyphraisevalue</code>) ; delta sur la règle <code>note.staffPosition + 1</code></td></tr>
      <tr><td><code>choralsigndownshift</code></td><td>0,00911 cm</td><td>consommée — abaisse un choral sign sous la note (<code>choralSignStaffPosition</code>)</td></tr>
      <tr><td><code>choralsignupshift</code></td><td>0,04556 cm</td><td>consommée — relève un choral sign au-dessus (<code>choralSignStaffPosition</code>)</td></tr>
      <tr><td><code>overslurshift</code></td><td>0,05 cm</td><td>consommée — accent d'accroche du slur au-dessus (<code>Slur.pointOnNote</code>)</td></tr>
      <tr><td><code>underslurshift</code></td><td>0,01 cm</td><td>consommée — idem pour le slur en dessous</td></tr>
      <tr><td><code>braceshift</code></td><td>0 cm</td><td>consommée — abaisse l'accolade au-dessus des notes (<code>handleEndBrace</code>, seulement <code>isAbove</code>)</td></tr>
      <tr><td><code>curlybraceaccentusshift</code></td><td>−0,05 cm</td><td>consommée — hausse de l'accent de l'accolade courbe (<code>CurlyBraceVisualizer</code>)</td></tr>
      <tr><td><code>clivisalignmentmin</code></td><td>0,3 cm</td><td class="tag">sans équivalent — seuil de choix de glyphe clivis (<code>\\gre@handleclivisspecialalignment</code>), pas de mécanisme JS</td></tr>
    </table>`,
    "doc.s1.inv.episemes": `<h4>Épisèmes et moras (shifts TeX)</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>Consommation</th></tr>
      <tr><td><code>overhepisemalowshift</code></td><td>0,02287 cm</td><td>consommée — position <code>ol</code> de <code>HorizontalEpisema.tunedY</code> (<code>[oh:…]</code>/<code>[uh:…]</code>)</td></tr>
      <tr><td><code>overhepisemahighshift</code></td><td>0,10066 cm</td><td>consommée — position <code>oh</code></td></tr>
      <tr><td><code>underhepisemalowshift</code></td><td>0,02763 cm</td><td>consommée — position <code>ul</code></td></tr>
      <tr><td><code>underhepisemahighshift</code></td><td>0,10981 cm</td><td>consommée — position <code>uh</code></td></tr>
      <tr><td><code>hepisemamiddleshift</code></td><td>0,07206 cm</td><td>consommée — position <code>m</code></td></tr>
      <tr><td><code>vepisemalowshift</code></td><td>−0,01262 cm</td><td>consommée — delta sur l'offset vertical de l'<code>Ictus</code> quand il ne tombe pas sur une ligne (cas 3 de <code>glyphraisevalue</code>)</td></tr>
      <tr><td><code>vepisemahighshift</code></td><td>0,06634 cm</td><td>consommée — idem quand l'ictus tombe sur une ligne ou une ligne de ledger</td></tr>
      <tr><td><code>linepunctummorashift</code>, <code>spacepunctummorashift</code></td><td>−0,063 / −0,020 cm</td><td class="tag">sans équivalent — hausses <code>glyphraisevalue</code> du composite <code>punctummora</code> (cas 4) ; JS = overlay <code>Mora</code> sans composite</td></tr>
      <tr><td><code>lineporrectuspunctummorashift</code>, <code>spaceporrectuspunctummorashift</code></td><td>0,046 / 0 cm</td><td class="tag">sans équivalent — idem pour <code>porrectuspunctummora</code> (cas 8)</td></tr>
      <tr><td><code>spaceamonepespunctummorashift</code></td><td>0,00183 cm</td><td class="tag">sans équivalent — idem pour la mora d'un ames pes en espace (cas 14)</td></tr>
    </table>`,
    "doc.s1.inv.glyphs": `<h4>Glyphes composites (kerns TeX)</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>Consommation</th></tr>
      <tr><td><code>punctuminclinatum*</code> / <code>inclinatumtonobar*</code> (~28)</td><td>−0,08 à 0,24 cm +</td><td class="tag">sans équivalent — hskips <code>\\GreEndOfGlyph{cas}</code> choisis par une analyse à 27 cas (shapes + hauteurs, <code>gregoriotex-write.c</code>) entre les glyphes d'un neume ; JS positionne les notes par les bornes des glyphes, sans kern automatique</td></tr>
      <tr><td><code>bracketupshift</code></td><td>0,03 cm</td><td>consommée — <code>NoteBracket</code> : +delta quand la note basse est sur une ligne ou sous la portée (cas 17 « relevé » de <code>glyphraisevalue</code>)</td></tr>
      <tr><td><code>bracketdownshift</code></td><td>0,04 cm</td><td>consommée — <code>NoteBracket</code> : −delta quand elle est dans un espace (cas 17 « abaissé »)</td></tr>
    </table>`,
    "doc.s1.inv.lines": `<h4>Lignes, textes et annotations</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>Liaison / consommation</th></tr>
      <tr><td><code>spaceabovelines</code></td><td>0,45576 cm +</td><td><strong>Liée</strong> → <code>minSpaceAboveStaff</code> — marge minimum au-dessus de la portée (aussi <code>spaceAboveLines</code> par ligne, §5)</td></tr>
      <tr><td><code>spacelinestext</code></td><td>0,60617 cm</td><td><strong>Liée</strong> → <code>minSpaceBelowStaff</code> — espace portée↔texte ; aussi override par ligne (§5)</td></tr>
      <tr><td><code>spacebeneathtext</code></td><td>0 cm</td><td><strong>Liée</strong> → <code>spaceBeneathText</code> — marge sous le texte ; aussi override par ligne (§5)</td></tr>
      <tr><td><code>abovelinestextraise</code></td><td>−0,1 cm</td><td>consommée — delta sur le gap <code>0,5 si</code> portée↔texte <code>al</code> (<code>altLineBaseline</code>/<code>altLineTextRect</code>)</td></tr>
      <tr><td><code>abovelinestextheight</code></td><td>0,3 cm</td><td class="tag">sans équivalent — TeX réserve une hauteur fixe, JS mesure la hauteur réelle des glypes</td></tr>
      <tr><td><code>translationheight</code></td><td>0,5 cm</td><td class="tag">sans équivalent — même raison (hauteur mesurée)</td></tr>
      <tr><td><code>annotationseparation</code></td><td>0,05 cm</td><td class="tag">sans équivalent — JS utilise <code>textStyles.annotation.separation</code> (en em)</td></tr>
      <tr><td><code>annotationraise</code></td><td>0 cm</td><td>consommée — <code>annotationTop()</code> quand une annotation accompagne une lettrine</td></tr>
      <tr><td><code>commentaryseparation</code></td><td>0,05 cm</td><td class="tag">sans équivalent — pas de type « commentary »</td></tr>
      <tr><td><code>commentaryraise</code></td><td>0,2 cm</td><td class="tag">sans équivalent — idem</td></tr>
      <tr><td><code>noteadditionalspacelinestext</code></td><td>0,14413 cm</td><td class="tag">sans équivalent — espace additionnel sous la portée proportionnel à la profondeur des notes basses (<code>gregoriotex.lua</code>) ; JS dimensionne par les bounds réels</td></tr>
      <tr><td><code>afterinitialshift</code></td><td>0,2457 cm</td><td class="tag">sans équivalent — kern TeX de lettrine ; JS positionne le drop cap via <code>dropCapPlacement</code></td></tr>
      <tr><td><code>beforeinitialshift</code></td><td>0,2457 cm</td><td class="tag">sans équivalent — idem</td></tr>
      <tr><td><code>manualinitialwidth</code></td><td>0 cm</td><td>consommée — si &gt; 0, remplace la largeur mesurée de la lettrine dans <code>lineExtent</code></td></tr>
      <tr><td><code>minimalinitialwidth</code></td><td>0 cm</td><td>consommée — plancher de la largeur <strong>automatique</strong> de la lettrine dans <code>lineExtent</code> ; ignorée si <code>manualinitialwidth</code> &gt; 0, comme TeX</td></tr>
      <tr><td><code>minimalspaceatlinebeginning</code></td><td>0,05 cm</td><td class="tag">sans équivalent — sert <code>\\gre@calculate@bolshift</code>, absent en JS</td></tr>
      <tr><td><code>initialraise</code></td><td>0 cm</td><td class="tag">sans équivalent — positionnement TeX de l'initiale</td></tr>
    </table>`,
    "doc.s1.inv.nabc": `<h4>NABC et paramètres de paragraphe</h4>
    <table>
      <tr><th>Distance</th><th>Défaut TeX</th><th>Consommation</th></tr>
      <tr><td><code>nabcinterelementspace</code></td><td>0,06927 cm +</td><td>consommée — <code>NabcDimensions.interElementSpace</code> dans <code>Exsurge.Drawing.ts</code> (delta via <code>gregorioShiftDelta</code>)</td></tr>
      <tr><td><code>nabclargerspace</code></td><td>0,10938 cm +</td><td>consommée — idem pour <code>largerSpace</code></td></tr>
      <tr><td><code>abovelinesnabcraise</code></td><td>0,17351 cm</td><td>consommée — delta sur la baseline du NABC au-dessus de la portée (<code>layoutNabcLines</code>)</td></tr>
      <tr><td><code>abovelinesnabcheight</code></td><td>0,3 cm</td><td>consommée — hauteur réservée au-dessus de la baseline → <code>notationBounds</code></td></tr>
      <tr><td><code>belowlinesnabcheight</code></td><td>0,6 cm</td><td>consommée — baseline du NABC sous la portée</td></tr>
      <tr><td><code>parskip</code></td><td>0pt + 1pt</td><td class="tag">sans équivalent — espace entre paragraphes TeX ; un score = un paragraphe</td></tr>
      <tr><td><code>lineskip</code></td><td>1pt</td><td class="tag">sans équivalent — colle interligne TeX ; JS empile par hauteur + <code>spaceBetweenSystems</code></td></tr>
      <tr><td><code>baselineskip</code></td><td>14,5pt</td><td class="tag">sans équivalent — baseline-à-baseline TeX ; JS n'a pas de baseline de système</td></tr>
      <tr><td><code>lineskiplimit</code></td><td>0pt</td><td class="tag">sans équivalent — seuil TeX pour basculer sur <code>lineskip</code></td></tr>
      <tr><td><code>emergencystretch</code></td><td>0pt</td><td class="tag">sans équivalent — paramètre de paragraphe TeX sauvegardé/restauré pendant la gravure ; la passe d'urgence du retour à la ligne JS est déjà illimitée</td></tr>
    </table>`,
    "doc.s1.inv.thresholds": `Les seuils <code>additionaltopspacenabcthreshold</code> /
      <code>additionalbottomspacenabcthreshold</code> sont des
      <strong>compteurs</strong> TeX (intervalles de portée entiers), pas des
      distances : ils correspondent aux constantes
      <code>NabcDimensions.aboveThreshold</code> (4) et
      <code>belowThreshold</code> (1), sans équivalent <code>changeDim</code>.`,
    "doc.s1.inv.note": `<strong>Registre complet</strong> : <code>gsp-default.tex</code> v6.2.0
      déclare <strong>164 distances</strong> et <code>GREGORIO_SPACES</code>
      les connaît toutes — <code>changeDim()</code>/<code>createDim()</code>
      acceptent tous les noms TeX. Depuis P12, chacune est soit
      <strong>consommée</strong> (liaison de champ ou delta
      <code>gregorioShiftDelta</code>/<code>gregorioDistanceDelta</code>,
      ~67 distances agissant sur le rendu ≈ 40 % d'héritage TeX possible)
      soit <strong>documentée « sans équivalent »</strong> dans les
      tableaux ci-dessus (kerns <code>punctuminclinatum*</code>/
      <code>inclinatumtonobar*</code> des composites, justification
      <code>\\gresetbarspacing</code>, paramètres de paragraphe…).
      Voir la page <a href="distances.html">Distances</a> pour une fiche
      interactive par distance (description, équivalent TeX, aperçu SVG live).`,

    // ---- 2. dimensions ----
    "doc.s2.h2": `<span class="num">2.</span>Dimensions et compteurs`,
    "doc.s2.table": `<table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.staffSize</code> (get/set)</td>
        <td><code>\\grechangestaffsize{n}</code></td>
        <td>Taille de la portée en « dix-septièmes » : <code>17</code> = défaut. Le setter recalcule <code>glyphScaling</code>/<code>staffInterval</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.setStaffSize(n)</code></td>
        <td>idem</td>
        <td>Variante qui fixe le rapport explicitement.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.staffLineThickness</code> (get/set)</td>
        <td><code>\\grechangestafflinethickness{n}</code></td>
        <td>Facteur sur <code>staffLineWeight</code> (défaut 1). <strong>Persistant</strong> à travers <code>setGlyphScaling</code>/<code>setStaffHeight</code> ; <code>neumeLineWeight</code>, <code>dividerLineWeight</code>, <code>episemaLineWeight</code> en dérivent.</td>
      </tr>
    </table>`,

    // ---- 3. visibilité ----
    "doc.s3.h2": `<span class="num">3.</span>Visibilité`,
    "doc.s3.table": `<table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.staffLineVisibility</code> (<code>"visible"</code>/<code>"invisible"</code>/<code>"phantom"</code>)</td>
        <td><code>\\gresetlines{…}</code></td>
        <td>Visibilité des lignes de portée. <code>"invisible"</code>/<code>"phantom"</code> : non dessinées mais <strong>layout inchangé</strong> (<code>staffLineCount = 0</code> déconseillé).</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.printNotes</code> (booléen)</td>
        <td><code>\\gresetnotes{…}</code></td>
        <td>Têtes de notes. <code>false</code> = sémantique « phantom » : les notes gardent place et espacement.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.printSigns</code> (booléen)</td>
        <td><code>\\greprintsigns{…}</code></td>
        <td>Signes : accidentals, épisèmes, moras, ictus, accents, choral signs, barres (toutes), parenthèses de barres, épisème de barre. Les éléments masqués gardent leur place.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.barSpacing</code> (<code>"new"</code>/<code>"old"</code>)</td>
        <td><code>\\gresetbarspacing{…}</code></td>
        <td>Famille de distances <code>bar@*</code> lue autour des barres : <code>"new"</code> (défaut) → <code>bar@&lt;type&gt;@standalone@text|notext</code>, <code>"old"</code> → <code>bar@&lt;type&gt;</code>. L'effet passe par <code>changeDim</code> sur ces distances.</td>
      </tr>
    </table>`,
    "doc.s3.p": `Couvert par <code>printSigns</code> : markings des notes,
      <code>DividerLineVisualizer</code> (toutes les barres), parenthèses et
      épisème de barre. <strong>Non couvert</strong> (toujours dessinés) :
      clefs, custodes, slurs, NABC, textes.`,

    // ---- 4. couleurs ----
    "doc.s4.h2": `<span class="num">4.</span>Couleurs &amp; styles`,
    "doc.s4.p": `<code>resolveColor</code> (<code>src/colors.ts</code>) traduit les noms
      xcolor TeX en CSS (<code>red</code>→<code>#ff0000</code>,
      <code>darkgray</code>→<code>#a9a9a9</code>, ~25 noms épinglés) ;
      <code>#hex</code>, <code>rgb()</code>, <code>hsl()</code> et les noms CSS
      inconnus passent tels quels. Les champs couleur de
      <code>ChantContext</code> (<code>neumeLineColor</code>,
      <code>staffLineColor</code>, <code>dividerLineColor</code>,
      <code>negativeFillColor</code>, <code>textColor</code>,
      <code>rubricColor</code>, <code>backgroundColor</code>) acceptent donc les
      noms TeX à l'affectation directe.`,
    "doc.s4.table": `<table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr><td><code>ctxt.gregorio.lineColor</code></td><td><code>\\gresetlinecolor{couleur}</code></td><td>Couleur des lignes de portée → <code>staffLineColor</code>.</td></tr>
      <tr><td><code>ctxt.gregorio.color</code></td><td><code>\\gregoriocolor{couleur}</code></td><td>Couleur des traits de neumes → <code>neumeLineColor</code>.</td></tr>
      <tr><td><code>ctxt.gregorio.textColor</code></td><td>—</td><td>Couleur des textes (paroles, rubriques…) → <code>textColor</code>.</td></tr>
      <tr>
        <td><code>ctxt.gregorio.backgroundColor</code></td>
        <td><code>\\grebackgroundcolor{couleur}</code></td>
        <td>Fond. <strong>Défaut <code>""</code> = SVG transparent</strong> ; si défini, un <code>&lt;rect&gt;</code> de fond couvre tout le <code>viewBox</code> dans les 3 modes de sortie. <code>negativeFillColor</code> (<code>#fff</code>) reste l'équivalent fonctionnel pour le masquage des contre-espaces.</td>
      </tr>
      <tr><td><code>ctxt.gregorio.elementStyles</code> (get)</td><td>—</td><td>Styles par élément <code>{ staffLines, neumes, dividers } → { color? }</code>.</td></tr>
      <tr>
        <td><code>ctxt.gregorio.changeStyle(élément, style)</code></td>
        <td><code>\\grechangestyle{élément}{code}</code></td>
        <td>Style d'une famille : <code>"red"</code> ou <code>{ color: "…" }</code>. <strong>Priorité</strong> : elementStyles &gt; champ historique &gt; défaut. Seule <code>color</code> est comprise.</td>
      </tr>
      <tr><td><code>ctxt.gregorio.resetStyle(élément)</code></td><td>—</td><td>Retire le style d'une famille.</td></tr>
    </table>`,

    // ---- 5. par ligne ----
    "doc.s5.h2": `<span class="num">5.</span>Par ligne`,
    "doc.s5.table": `<table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeNextScoreLineDim(n, nom, valeur, flag?)</code></td>
        <td><code>\\grechangenextscorelinedim{n}{nom}{valeur}{flag}</code></td>
        <td>Distance <strong>pour la n-ième ligne du prochain score</strong> (<code>n</code> 1-based). <code>nom</code> ∈ <code>spaceabovelines</code> / <code>spacelinestext</code> / <code>spacebeneathtext</code> — les seules que TeX accepte. <code>valeur</code> = si ou longueur TeX ; <code>flag</code> ignoré. Consommé <strong>une seule fois</strong> par le prochain <code>layoutChantLines</code> ; un score avec <code>lineDims</code> ne réutilise pas les lignes précédentes.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.resetNextScoreLineDims()</code></td>
        <td>—</td>
        <td>Annule les dims en attente.</td>
      </tr>
    </table>`,
    "doc.s5.p": `Correspondances : <code>spaceabovelines</code>→marge haute
      (<code>minSpaceAboveStaff</code>), <code>spacelinestext</code>→espace
      portée↔texte (<code>minSpaceBelowStaff</code>),
      <code>spacebeneathtext</code>→marge sous le texte
      (<code>spaceBeneathText</code>). Les trois sont aussi <strong>liées
      globalement</strong> (§1.4, §7) : <code>changeDim</code> les atteint pour
      tous les scores, et la valeur par ligne <strong>remplace</strong> la
      globale pour sa ligne seulement, comme en TeX.`,

    // ---- 6. glyphes ----
    "doc.s6.h2": `<span class="num">6.</span>Glyphes <span class="tag">(partiel)</span>`,
    "doc.s6.table": `<table>
      <tr><th>Commande JS</th><th>Équivalent TeX</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeGlyph(glyphe, remplacement)</code></td>
        <td><code>\\grechangeglyph{glyphe}{remplacement}</code> (approché)</td>
        <td>Substitue un <code>GlyphCode</code> par un autre dans <strong>tous</strong> les rendus (notes, neumes, signes) via <code>GlyphVisualizer.setGlyph</code> — le code substitué est aussi celui que le layout lit. Appelle <code>ctxt.invalidateNotationLayout()</code>.</td>
      </tr>
      <tr><td><code>ctxt.gregorio.resetGlyph(glyphe)</code></td><td>—</td><td>Oublie une substitution.</td></tr>
      <tr><td><code>ctxt.gregorio.glyphSubstitutions</code> (get)</td><td>—</td><td>Table de substitution courante <code>{ GlyphCode: GlyphCode }</code>.</td></tr>
    </table>`,
    "doc.s6.syms.h3": `Symboles greextra dans le texte <code>&lt;v&gt;</code>`,
    "doc.s6.syms.p": `La fonte <code>greextra</code> de GregorioTeX est embarquée
      (<code>src/greextraFont.ts</code>, data URI base64, SIL OFL) et chargée
      via <code>document.fonts</code>/<code>FontFace</code>. Les commandes de
      <code>gregoriotex-symbols.tex</code> sont reconnues dans le texte verbatim
      TeX <code>&lt;v&gt;…&lt;/v&gt;</code>, <strong>insensibles à la casse</strong> :`,
    "doc.s6.syms.ul": `<li><code>\\greextra{Nom}</code> — glyphe greextra par nom ;</li>
      <li><code>\\grecross</code>, <code>\\grealtcross</code>, <code>\\gredagger</code>, <code>\\greheightstar</code>, <code>\\gresixstar</code>/<code>\\GreStar</code>, <code>\\gothrbar</code>, <code>\\gothvbar</code> ;</li>
      <li>les 30 symboles de barres <code>\\gre{A,R,V}Bar…</code> (Slant, SC, Small, Caption, Alt) ;</li>
      <li>les filets <code>\\greLineOne</code>…<code>\\greLineFive</code> et les ornements <code>\\greOrnamentOne</code>/<code>\\greOrnamentTwo</code> ;</li>
      <li>les dispatchers <code>\\greseparator{n}{taille}</code> et <code>\\greornamentation{n}{taille}</code> — le <code>{taille}</code> est ignoré (taille du texte courant).</li>`,
    "doc.s6.syms.limits": `<strong>Limites</strong> : TeX nomme une <em>fonte</em> + un
      <em>codepoint</em> ; les glyphes exsurge sont des chemins SVG — le
      remplacement est un autre <code>GlyphCode</code> (les formes
      « cavum » sont des codes séparés, ex. <code>PunctumCavum</code>).
      <code>\\ABar</code>/<code>\\RBar</code>/<code>\\VBar</code> (composites
      lettre+barre) et <code>\\gredefsymbol{…}{…}{…}</code> personnalisés
      n'ont pas d'équivalent ; <code>gregoriofont</code> non plus (pas de
      fonte de neumes commutable — <code>changeGlyph</code> reste
      l'équivalent approché).`,

    // ---- 7. API exsurge ----
    "doc.s7.h2": `<span class="num">7.</span>API exsurge d'origine`,
    "doc.s7.p": `Commandes et champs qui existaient avant l'alignement GregorioTeX —
      pas de commande TeX directe, ou seulement une correspondance
      approximative.`,
    "doc.s7.ctx": `<h3 id="s7-contexte">Contexte et fonte</h3>
    <table>
      <tr><th>Champ / méthode</th><th>Description</th></tr>
      <tr><td><code>ctxt.setFont(famille, taille, styles?, fontes?)</code></td><td>Fonte des textes et taille de base ; recalcule <code>glyphScaling</code>/<code>staffInterval</code>. Accepte un objet <code>font</code> factice pour les tests.</td></tr>
      <tr><td><code>ctxt.setGlyphScaling(échelle)</code></td><td>Échelle globale des glyphes et de l'espacement.</td></tr>
      <tr><td><code>ctxt.setStaffHeight(px)</code></td><td>Hauteur de la portée en px ; réapplique <code>staffLineThickness</code>.</td></tr>
      <tr><td><code>ctxt.textStyles</code> / styles par <code>TextType</code></td><td>Taille, fonte, couleur de chaque type de texte. <code>setFont</code> les réinitialise sauf <code>textStyles.dropCap.size</code>.</td></tr>
      <tr><td><code>ctxt.fontStyleDictionary</code></td><td>Styles spéciaux (ex. <code>specialCharProperties</code>).</td></tr>
    </table>`,
    "doc.s7.esp": `<h3 id="s7-espacement">Espacement et mise en page (champs non liés)</h3>
    <table>
      <tr><th>Champ</th><th>Défaut</th><th>Description</th></tr>
      <tr><td><code>ctxt.intraNeumeSpacing</code></td><td><code>staffInterval / 2</code></td><td>Unité de base des micro-espacements (repli <code>neumeSpaceMultipliers</code>, <code>accidentalSpaceMultiplier</code>…)</td></tr>
      <tr><td><code>ctxt.neumeSpaceMultipliers</code></td><td><code>{"/0":0.5,"/!":1,"/":1,"//":2," ":2}</code></td><td>Multiplicateurs de repli pour les codes espace — <strong>actifs seulement si la table est customisée</strong> (sinon distances nommées, §1.4)</td></tr>
      <tr><td><code>ctxt.interSyllabicMultiplier</code></td><td>2,5</td><td><strong>Lié</strong> à <code>intersyllablespacenotes</code></td></tr>
      <tr><td><code>ctxt.interVerbalMultiplier</code></td><td>1</td><td><strong>Lié</strong> à <code>interwordspacenotes</code></td></tr>
      <tr><td><code>ctxt.accidentalSpaceMultiplier</code></td><td>2</td><td><strong>Lié</strong> à <code>alterationspace</code></td></tr>
      <tr><td><code>ctxt.minSpaceAboveStaff</code></td><td>2 si</td><td><strong>Lié</strong> à <code>spaceabovelines</code> — marge <em>minimum</em> au-dessus de la portée</td></tr>
      <tr><td><code>ctxt.minSpaceBelowStaff</code></td><td>1 si</td><td><strong>Lié</strong> à <code>spacelinestext</code> — espace portée↔texte</td></tr>
      <tr><td><code>ctxt.spaceBeneathText</code></td><td>0 si</td><td><strong>Lié</strong> à <code>spacebeneathtext</code> — marge sous le texte (repli global du par-ligne)</td></tr>
      <tr><td><code>ctxt.spaceBetweenSystems</code></td><td>1,5 si</td><td>Espace entre systèmes/portées — réglage exsurge sans distance TeX (TeX utilise la glue de paragraphe)</td></tr>
      <tr><td><code>ctxt.maxExtraSpaceInStaffIntervals</code></td><td>0,5 si</td><td>Espace max condensable</td></tr>
      <tr><td><code>ctxt.condensingTolerance</code></td><td>0,3</td><td>Tolérance de condensation des espaces</td></tr>
      <tr><td><code>ctxt.hyphenWidth</code> / <code>ctxt.minLyricWordSpacing</code></td><td>—</td><td>Largeur de trait d'union et espacement minimal des mots</td></tr>
      <tr><td><code>ctxt.finalHyphenDemerits</code></td><td>0</td><td>Démérites pour couper dans un mot en dernière ligne (<code>5000</code> = Gregorio)</td></tr>
      <tr><td><code>ctxt.lineBreaking</code></td><td><code>"greedy"</code></td><td><code>"optimal"</code> = coupure par démerites (comme TeX/<code>LineBreaker</code>)</td></tr>
      <tr><td><code>ctxt.lastLineJustified</code></td><td><code>false</code></td><td><code>true</code> : la dernière ligne est justifiée même sans barre finale, sans le plafond d'espacement — <code>\\gresetlastline{justified}</code> (<code>ragged</code> = défaut TeX, <code>trimmed</code> sans équivalent)</td></tr>
    </table>`,
    "doc.s7.col": `<h3 id="s7-couleurs">Couleurs et styles (champs historiques)</h3>
    <table>
      <tr><th>Champ</th><th>Défaut</th><th>Description</th></tr>
      <tr><td><code>ctxt.neumeLineColor</code></td><td><code>"#000"</code></td><td>Traits de neumes — sous <code>elementStyles.neumes</code></td></tr>
      <tr><td><code>ctxt.staffLineColor</code></td><td><code>"#000"</code></td><td>Lignes de portée — sous <code>elementStyles.staffLines</code></td></tr>
      <tr><td><code>ctxt.dividerLineColor</code></td><td><code>"#000"</code></td><td>Barres — sous <code>elementStyles.dividers</code></td></tr>
      <tr><td><code>ctxt.negativeFillColor</code></td><td><code>"#fff"</code></td><td>Remplissage des contre-espaces de glyphes (masquage)</td></tr>
      <tr><td><code>ctxt.textColor</code></td><td><code>"#000"</code></td><td>Textes</td></tr>
      <tr><td><code>ctxt.rubricColor</code></td><td><code>"#d00"</code></td><td>Rubriques (<code>#d00</code> conservé vs <code>#e5352c</code> TeX en attente)</td></tr>
      <tr><td><code>ctxt.backgroundColor</code></td><td><code>""</code></td><td>Fond SVG — voir §4</td></tr>
    </table>`,
    "doc.s7.portee": `<h3 id="s7-portee">Portée, lignes et NABC</h3>
    <table>
      <tr><th>Champ / méthode</th><th>Description</th></tr>
      <tr><td><code>ctxt.staffLineCount</code></td><td>Nombre de lignes de portée (défaut 4) — <strong>ne pas</strong> mettre 0 pour masquer : utiliser <code>staffLineVisibility</code></td></tr>
      <tr><td><code>ctxt.nabcFonts</code></td><td>Fonts NABC — <code>nabcFonts[0]</code> au-dessus, <code>[1]</code> en dessous</td></tr>
      <tr><td><code>ctxt.nabcSize</code>, <code>ctxt.nabcAlignment</code>, <code>ctxt.nabcVisibility</code></td><td>Taille, alignement (<code>"full"</code>/<code>"neume"</code>), visibilité par voix — équivalents <code>\\gresetnabcfont</code>, <code>\\gresetnabcalignment</code>, <code>\\gresetnabc</code></td></tr>
      <tr><td><code>ctxt.drawGuides</code></td><td>Guides de debug</td></tr>
      <tr><td><code>ctxt.drawDebuggingBounds</code></td><td>Boîtes de debug</td></tr>
      <tr><td><code>ctxt.minLedgerSeparation</code></td><td>Séparation minimale des lignes supplémentaires (×<code>staffInterval</code>)</td></tr>
      <tr><td><code>ctxt.custosLedgerLineOverhang</code></td><td><strong>Lié</strong> à <code>additionalcustoslineswidth</code></td></tr>
      <tr><td><code>ctxt.ledgerLineOverhang</code></td><td><strong>Lié</strong> à <code>additionallineswidth</code></td></tr>
    </table>`,
    "doc.s7.score": `<h3 id="s7-score">Score et rendu</h3>
    <table>
      <tr><th>Méthode</th><th>Description</th></tr>
      <tr><td><code>score.performLayout(ctxt)</code></td><td>Calcule glyphes, hauteurs, <code>trailingSpace</code></td></tr>
      <tr><td><code>score.performLayoutAsync(ctxt, cb)</code></td><td>Version asynchrone (UI thread)</td></tr>
      <tr><td><code>score.layoutChantLines(ctxt, largeur)</code></td><td>Découpe en <code>ChantLine</code> (consomme <code>pendingScoreLineDims</code> et <code>lineDims</code>)</td></tr>
      <tr><td><code>score.createSvg(ctxt)</code> / <code>createSvgNode</code> / <code>createSvgTree</code></td><td>SVG chaîne / nœud DOM / arbre — avec <code>&lt;rect&gt;</code> de fond si <code>backgroundColor</code> défini</td></tr>
      <tr><td><code>score.createDrawable(ctxt)</code></td><td>Fragment HTML pour insertion DOM</td></tr>
      <tr><td><code>ctxt.invalidateNotationLayout()</code></td><td>Force le recalcul du layout des notations (appelé par <code>changeGlyph</code>, <code>changeDim</code>, <code>staffSize</code>…)</td></tr>
      <tr><td><code>Gabc.applyHeader(score, ctxt, new GabcHeader(src), opts)</code></td><td>Applique l'en-tête gabc : <code>annotation</code>, <code>mode</code>, <code>staff-lines</code>, <code>language</code>, <code>legacy</code> (<code>initial-style</code>, <code>centering-scheme</code>)</td></tr>
      <tr><td><code>score.titles.setTitle/setSupertitle/setSubtitle/setTextLeft/setTextRight</code></td><td>Titres et textes de la page</td></tr>
    </table>`,

    // ---- 8. sans équivalent ----
    "doc.s8.h2": `<span class="num">8.</span>Commandes GregorioTeX connues mais <strong>sans équivalent</strong>`,
    "doc.s8.ul": `<li><code>gregoriofont</code> — fontes de glyphes de neumes commutables (les glyphes exsurge sont des chemins SVG). <code>defsymbol</code> est partiellement couvert : les commandes greextra de <code>gregoriotex-symbols.tex</code> sont supportées dans <code>&lt;v&gt;</code> (§6), mais pas les définitions <code>\\gredefsymbol</code> personnalisées.</li>
      <li><code>\\greprintsigns</code> complet — clefs, custodes, slurs, NABC et textes restent toujours dessinés.</li>
      <li>Variantes no-break des codes espace (<code>/0!</code>, <code>//!</code>…) — le parseur gabc n'expose pas les préfixes <code>!</code> de <code>gregorio_space</code>.</li>
      <li>Les distances de <code>gsp-default.tex</code> documentées « sans équivalent » (§1.4) — acceptées par <code>changeDim</code>/<code>createDim</code> mais sans effet sur le rendu (kerns des glyphes composites, justification <code>\\gresetbarspacing</code>, paramètres de paragraphe TeX…).</li>
      <li><code>\\gresetbarspacing</code> partiellement couvert — <code>gregorio.barSpacing</code> choisit la famille <code>bar@*</code> lue autour des barres (§3), mais les variantes <code>@short</code>, <code>bar@minor</code>/<code>minimaparen</code>/<code>finalfinalis</code> et l'algorithme de justification TeX (<code>bar@allocation</code>/<code>bar@shift</code>, <code>maxbaroffset*</code>, <code>interwordspacetext@bars*</code>) ne sont pas couverts.</li>
      <li><code>\\definecolor</code> / <code>\\color{nom}</code> — couleurs custom non résolues.</li>`,

    // ---- 9. convertisseur ----
    "doc.s9.h2": `<span class="num">9.</span>Convertisseur GregorioTeX → exsurge`,
    "doc.s9.p": `L'outil <code>tools/tex2texsurge</code> traduit le préambule d'une
      partition GregorioTeX (<code>.tex</code>) en module de configuration
      exsurge (<code>config.js</code>) : distances (<code>\\grechangedim</code>,
      <code>\\grecreatedim</code>, <code>\\grescaledim</code>), réglages
      (<code>\\greset*</code>), styles (<code>\\grechangestyle</code>), couleurs
      (<code>\\definecolor</code>, <code>\\color</code>) et textes
      (<code>\\gresetspecial</code>, <code>\\greannotation</code>).`,
    "doc.s9.ul": `<li><strong>En ligne</strong> : la page <a href="convert.html">Convertir</a>
        exécute le même moteur dans le navigateur — collez le <code>.tex</code>
        et les <code>.gabc</code>, obtenez <code>config.js</code>,
        <code>report.md</code> (aperçu rendu + téléchargement) et un aperçu
        SVG du chant traduit.</li>
      <li><strong>En ligne de commande</strong> :
        <code>node tools/tex2texsurge/convert.mjs score.tex [--out dir]</code>.</li>
      <li>Le moteur partagé vit dans <code>site/tex2texsurge-core.js</code>
        (ESM pur) ; les commandes non couvertes sont listées dans
        <code>report.md</code> et dans la page (avertissements groupés).</li>
      <li>Limites : préambule lu ligne/commande (les <code>\\g*</code> dans des
        arguments de <code>\\newcommand</code> ne sont pas vus), fontes
        <code>\\newfontfamily</code> = noms TeX (fournir les woff2 ou accepter le
        fallback), <code>\\greillumination</code> sans équivalent JS.</li>`,
    "doc.s9.sources": `Sources : <code>docs/commandes.md</code>, <code>src/Exsurge.Distances.ts</code>,
      <code>src/Exsurge.Drawing.ts</code>, <code>src/texLengths.ts</code>,
      <code>avancement.md</code>.`
  },

  en: {
    "doc.title": "TexSurge-ts — command reference",
    "doc.desc": "Complete reference of TexSurge-ts commands and settings: named GregorioTeX distances, visibility, colors, glyphs and the original API",

    // ---- sidebar ----
    "doc.toc.title": "Reference",
    "doc.toc.units": "Units & calculations",
    "doc.toc.s1": "1. Named distances",
    "doc.toc.s1cmd": "Registry commands",
    "doc.toc.s1count": "Counters",
    "doc.toc.s1flags": "Flags fixed/scalable/inherited",
    "doc.toc.s1inv": "Inventory of the 164 distances",
    "doc.toc.s2": "2. Dimensions & counters",
    "doc.toc.s3": "3. Visibility",
    "doc.toc.s4": "4. Colors & styles",
    "doc.toc.s5": "5. Per line",
    "doc.toc.s6": "6. Glyphs",
    "doc.toc.s7": "7. Original exsurge API",
    "doc.toc.s7ctx": "Context & font",
    "doc.toc.s7esp": "Spacing & layout",
    "doc.toc.s7col": "Colors & styles",
    "doc.toc.s7portee": "Staff, lines & NABC",
    "doc.toc.s7score": "Score & rendering",
    "doc.toc.s8": "8. No TeX equivalent",
    "doc.toc.s9": "9. Converter",

    // ---- intro ----
    "doc.main.h1": "TexSurge-ts commands and settings",
    "doc.main.p1": `Complete reference of the commands exposed by TexSurge (exsurge-ts),
      grouped by section — a mirror of <code>docs/commandes.md</code>.
      Each command indicates its <strong>lineage</strong>:
      <span class="fil greg">GregorioTeX</span> = command modeled on a
      Gregorio TeX primitive (via <code>ctxt.gregorio</code>);
      <span class="fil ex">exsurge</span> = original JavaScript API.`,
    "doc.main.p2": `Named distances form a registry (<code>ctxt.distances</code>)
      reproducing GregorioTeX's <code>gsp-default.tex</code> (v6.2.0). A
      <strong>bound</strong> distance acts on a <code>ChantContext</code>
      field: modifying it via <code>changeDim</code> changes the layout,
      and vice versa.`,

    // ---- units ----
    "doc.units.h2": "Units and calculations",
    "doc.units.staffint.h3": `The staff interval (<code>staffInterval</code>)`,
    "doc.units.staffint.p": `Distances are stored in <strong>staff intervals</strong>
      (« si ») — half the distance between two staff lines. A « scalable »
      distance automatically follows the staff size.`,
    "doc.units.staffint.pre": `staffInterval    = glyphPunctumWidth × glyphScaling   <span class="c">// 100 × 1/16 = 6.25 by default</span>
intraNeumeSpacing = staffInterval / 2                  <span class="c">// 3.125</span>`,
    "doc.units.staffsize.h3": `Staff size — <code>\\grechangestaffsize{n}</code>`,
    "doc.units.staffsize.p": `GregorioTeX counts the size as <strong>17 for the default size</strong>.
      <code>gregorio.staffSize = n</code> applies an <code>n/17</code>
      factor to the glyph scale.`,
    "doc.units.staffsize.pre": `<span class="c">// equivalent:</span>
ctxt.gregorio.staffSize = 20;        <span class="c">// staff × 20/17 ≈ ×1.176</span>`,
    "doc.units.formats.h3": "Accepted value formats",
    "doc.units.formats.table": `<table>
      <tr><th>Input</th><th>Interpretation</th><th>Example</th></tr>
      <tr><td>number</td><td>staff intervals (si)</td><td><code>changeDim("interglyphspace", 0.5)</code></td></tr>
      <tr><td>TeX string</td><td>TeX length → si (staff size 17), glue ignored</td><td><code>"0.3cm"</code>, <code>"14.5pt"</code>, <code>"1ex"</code></td></tr>
      <tr><td>px string</td><td>absolute size in SVG px (fixed distances)</td><td><code>"12px"</code></td></tr>
      <tr><td>number string</td><td>number of staff intervals</td><td><code>"2"</code></td></tr>
      <tr><td>flag</td><td><code>"fixed"</code> | <code>"scalable"</code> | <code>"inherited"</code></td><td>scaling behavior</td></tr>
    </table>`,
    "doc.units.formats.note": `For <strong>bound fields</strong>, a bare number is expressed in
      the field's unit (<code>staffIntervals</code> or
      <code>intraNeumeSpacing</code>) — e.g.
      <code>ctxt.interSyllabicMultiplier = 4</code> = 4 × intraNeumeSpacing.`,
    "doc.units.texconv.h3": `TeX → staff interval conversion`,
    "doc.units.texconv.p": `<code>texLengthToStaffIntervals()</code> converts to
      the exsurge staff interval (<code>staffInterval</code> = 6.25 units,
      1/96 inch — not GregorioTeX's TeX interval, 267,750 sp); <code>plus</code>/<code>minus</code>
      glue is ignored (no horizontal justification in exsurge).`,
    "doc.units.texconv.table": `<table>
      <tr><th>TeX unit</th><th>TeX points (sp)</th><th>si</th></tr>
      <tr><td>1 cm</td><td>1,864,567</td><td>6.047</td></tr>
      <tr><td>1 pt</td><td>65,536</td><td>0.2125</td></tr>
      <tr><td>1 ex (cmr10)</td><td>282,215</td><td>0.9151</td></tr>
      <tr><td>1 exsurge interval</td><td>308,352</td><td>1</td></tr>
    </table>`,
    "doc.units.scalable.h3": "Scalable vs fixed",
    "doc.units.scalable.ul": `<li><strong>scalable</strong> (default): value in si → follows the staff size.</li>
      <li><strong>fixed</strong>: absolute size in px remembered → does not follow resizing.</li>
      <li><strong>inherited</strong>: alias to another distance (its current value).</li>
      <li><code>scaleDim(name, on)</code> = <code>\\grescaledim</code>: toggles scalable ↔ fixed while keeping the current size.</li>`,

    // ---- 1. distances ----
    "doc.s1.h2": `<span class="num">1.</span>Named distances (registry)`,
    "doc.s1.cmds": `<h3 id="s1-commandes">1.1 Registry commands</h3>
    <table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeDim(name, value, flag?)</code></td>
        <td><code>\\grechangedim{name}{value}{flag}</code></td>
        <td>Changes the value of an <strong>existing</strong> distance. <code>value</code>: number (si, or px for a <code>fixed</code> distance), TeX string (<code>"0.24cm plus …"</code>, glue ignored) or <code>"Npx"</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.createDim(name, value, flag?)</code></td>
        <td><code>\\grecreatedim{name}{value}{flag}</code></td>
        <td>Creates a distance (or changes an existing one); the value may be the name of another distance to inherit from.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.scaleDim(name, on)</code></td>
        <td><code>\\grescaledim{name}{on}</code></td>
        <td>Toggles scalable ↔ fixed size in px.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.distance(name)</code></td>
        <td>—</td>
        <td>Current value in staff intervals (<code>undefined</code> if unknown).</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.distanceSpec(name)</code></td>
        <td>—</td>
        <td><code>{ value, scalable, bound }</code> — value, mode, and whether the distance is bound to a field.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.distanceNames()</code></td>
        <td>—</td>
        <td>Sorted list of known distance names.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.registerSpaceConf(id, dims)</code></td>
        <td>—</td>
        <td>Registers a spacing configuration for <code>loadSpaceConf</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.loadSpaceConf(id)</code></td>
        <td><code>\\greloadspaceconf{id}</code></td>
        <td>Applies a registered configuration. <code>"gsp-default"</code> loads the TeX defaults — <strong>changes the rendering</strong> where JS defaults differed. Returns <code>false</code> if unknown.</td>
      </tr>
    </table>`,
    "doc.s1.counts": `<h3 id="s1-compteurs">1.2 Counters</h3>
    <table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeCount(name, integer)</code></td>
        <td><code>\\grechangecount{name}{integer}</code></td>
        <td>Sets a Gregorio counter. The counters consumed by the layout are those read via <code>getCount</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.getCount(name)</code></td>
        <td>—</td>
        <td>Value of a counter, or <code>undefined</code>.</td>
      </tr>
    </table>`,
    "doc.s1.flags": `<h3 id="s1-flags">1.3 Distance flags</h3>
    <ul>
      <li><strong><code>scalable</code></strong> (default): in si, follows <code>staffSize</code>/<code>setStaffHeight</code> — like scalable TeX <code>\\gre@dimen</code>s.</li>
      <li><strong><code>fixed</code></strong>: absolute size in px (like fixed TeX distances, not multiplied by <code>\\gre@factor</code>); <code>distance()</code> re-divides it by the current interval for comparison.</li>
      <li><strong><code>inherited</code></strong>: alias to another distance — <code>createDim("b", "a", "inherited")</code>: <code>b</code> takes the value of <code>a</code>.</li>
    </ul>`,
    "doc.s1.inv.h3": `1.4 Inventory of modifiable distances`,
    "doc.s1.inv.p": `The <strong>164 distances</strong> of the registry (= the 164 of
      <code>gsp-default.tex</code> v6.2.0), with the default TeX value
      and any binding.
      « Consumed » indicates where the distance acts; « no equivalent » =
      audited: TeX has a behavior but JS has no equivalent site.`,
    "doc.s1.inv.spaces": `<h4>Spaces between notes and syllables</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>JS default</th><th>Binding / consumption</th></tr>
      <tr><td><code>intersyllablespacenotes</code></td><td>0.24 cm</td><td>1.25 si</td><td>→ <code>interSyllabicMultiplier</code> — space between syllables</td></tr>
      <tr><td><code>interwordspacenotes</code></td><td>0.27 cm +</td><td>0.5 si</td><td>→ <code>interVerbalMultiplier</code> — space between words</td></tr>
      <tr><td><code>alterationspace</code></td><td>0.07747 cm</td><td>1.0 si</td><td>→ <code>accidentalSpaceMultiplier</code> — accidental space</td></tr>
      <tr><td><code>intersyllablespacestretchhyphen</code></td><td>0 cm + 0.05 cm</td><td>—</td><td class="tag">no equivalent — TeX justification stretch (<code>syllablefinalskip</code>); JS has no syllabic glue</td></tr>
      <tr><td><code>interwordspacetext</code></td><td>1ex + 0.15 cm − 0.05 cm</td><td>—</td><td class="tag">no equivalent — TeX justification <code>minTextDistance</code></td></tr>
      <tr><td><code>intersyllablespacenotes@alteration</code></td><td>0.1 cm</td><td>—</td><td class="tag">no equivalent — <code>minNotesDistance</code> in alteration context</td></tr>
      <tr><td><code>interwordspacenotes@alteration</code></td><td>0.1 cm + 0.07 cm − 0.01 cm</td><td>—</td><td class="tag">no equivalent — ditto, word boundary + alteration</td></tr>
      <tr><td><code>interwordspacenotes@euouae</code></td><td>0.19 cm + 0.1 cm − 0.05 cm</td><td>—</td><td class="tag">no equivalent — <code>minNotesDistance</code> in euouae zone (JS: <code>&lt;eu&gt;</code> forbids breaks, not spacing)</td></tr>
      <tr><td><code>interwordspacetext@euouae</code></td><td>0.8ex + 0.1 cm − 0.05 cm</td><td>—</td><td class="tag">no equivalent — <code>minTextDistance</code> in euouae zone</td></tr>
    </table>`,
    "doc.s1.inv.neumes": `<h4>Neume spaces (gabc codes — P4c)</h4>
    <p>
      Consumed by <code>NeumeSpace</code> (<code>Exsurge.Gabc.ts</code>):
      <code>/0</code>, <code>/!</code>, <code>/</code>, <code>//</code>,
      <code> </code>, <code>/[n]</code>, <code>///</code>…
    </p>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>Consumed by</th></tr>
      <tr><td><code>halfspace</code></td><td>0.03463 cm</td><td><code>/0</code> (half space, inside the neume)</td></tr>
      <tr><td><code>interglyphspace</code></td><td>0.06927 cm</td><td><code>/!</code> (inter-glyph, no break)</td></tr>
      <tr><td><code>interelementspace</code></td><td>0.06927 cm</td><td><code>/</code>, <code>/[n]</code> (neume break, ×n)</td></tr>
      <tr><td><code>largerspace</code></td><td>0.10938 cm</td><td><code>//</code> and beyond</td></tr>
      <tr><td><code>glyphspace</code></td><td>0.21877 cm</td><td><code> </code> (gabc space inside parentheses)</td></tr>
      <tr><td><code>zerowidthspace</code></td><td>0 cm</td><td class="tag">no equivalent — automatic space of the C writer; JS only has gabc codes</td></tr>
      <tr><td><code>bitrivirspace</code></td><td>0.06927 cm</td><td class="tag">no equivalent — ditto (bivina/trivina)</td></tr>
      <tr><td><code>bitristrospace</code></td><td>0.06927 cm</td><td class="tag">no equivalent — ditto (bistropha/tristropha)</td></tr>
      <tr><td><code>maximumspacewithoutdash</code></td><td>0 cm</td><td class="tag">no equivalent — automatic TeX lyric dash vs explicit JS connectors</td></tr>
    </table>`,
    "doc.s1.inv.clefs": `<h4>Clefs and custodes</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>JS default</th><th>Binding / consumption</th></tr>
      <tr><td><code>spaceafterlineclef</code></td><td>0.27345 cm +</td><td>1.25 si</td><td>→ <code>spaceAfterLineClef</code> — after the line-start clef</td></tr>
      <tr><td><code>shortspaceafterlineclef</code></td><td>0.2 cm +</td><td>—</td><td class="tag">no equivalent — TeX variant of <code>\\gre@typeclef</code></td></tr>
      <tr><td><code>afterclefnospace</code></td><td>0 cm + 0.27345 cm</td><td>—</td><td class="tag">no equivalent — ditto</td></tr>
      <tr><td><code>noclefspace</code></td><td>0.1 cm</td><td>—</td><td class="tag">no equivalent — TeX ghost clef vs JS <code>clefVisibility</code></td></tr>
      <tr><td><code>clefchangespace</code></td><td>0.27345 cm +</td><td>1.25 si</td><td>→ <code>clefChangeSpace</code> — around a clef change</td></tr>
      <tr><td><code>clefflatspace</code></td><td>0.05469 cm</td><td>consumed — clef→flat gap in <code>Clef.finishLayout</code></td></tr>
      <tr><td><code>spacebeforeinlinecustos</code></td><td>0.10938 cm +</td><td>1.25 si</td><td>→ <code>spaceBeforeInlineCustos</code></td></tr>
      <tr><td><code>spacebeforeeolcustos</code></td><td>0.3 cm</td><td>0 si</td><td>→ <code>spaceBeforeEolCustos</code></td></tr>
      <tr><td><code>additionallineswidth</code></td><td>0.14584 cm</td><td>1.0157 si</td><td>→ <code>ledgerLineOverhang</code></td></tr>
      <tr><td><code>additionalcustoslineswidth</code></td><td>0.09114 cm</td><td>0.6347 si</td><td>→ <code>custosLedgerLineOverhang</code></td></tr>
    </table>`,
    "doc.s1.inv.bars": `<h4>Bars and separators</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>JS default</th><th>Binding / consumption</th></tr>
      <tr><td><code>divisiofinalissep</code></td><td>0.1094 cm</td><td>1.0 (×<code>intraNeumeSpacing</code>)</td><td>→ <code>divisioFinalisSeparation</code> — gap of the two strokes of <code>::</code></td></tr>
      <tr><td><code>notebarspace</code></td><td>0.31903 cm +</td><td>1.25 si</td><td>→ <code>noteBarSpace</code> — note↔bar space</td></tr>
      <tr><td><code>spacearoundclefbars</code></td><td>0.03645 cm +</td><td>—</td><td class="tag">no equivalent — skip of the TeX <code>\\gresetbarspacing</code> algorithm</td></tr>
      <tr><td><code>bar@rubber</code></td><td>0 cm + 0.22787 cm − 0.02 cm</td><td>—</td><td class="tag">no equivalent — <code>bar@allocation</code>/<code>bar@shift</code></td></tr>
      <tr><td><code>bar@&lt;type&gt;</code> and <code>bar@&lt;type&gt;@standalone@text|notext</code></td><td>0.18–0.29 cm +</td><td>consumed — hskips before/after the bar of <code>\\gre@writebar</code>: the <code>Divider</code> adds the <code>gregorioDistanceDelta</code> delta on both sides via <code>extraTrailingSpace</code>. The family is chosen by <code>gregorio.barSpacing</code> (<code>\\gresetbarspacing</code>: <code>"new"</code> → <code>standalone</code> variant, <code>"old"</code> → <code>bar@&lt;type&gt;</code>). Types: virgula/virgulaparen (<code>,</code>/\`\` \`\`), minimis (<code>^</code>), minima (<code>;</code>), maior (<code>:</code>), finalis (<code>::</code>), dominican (<code>;N</code>/<code>,N</code>). Not covered: <code>@short</code> variants, <code>bar@minor</code>, <code>bar@minimaparen</code>, <code>bar@finalfinalis</code></td></tr>
      <tr><td><code>textbartextspace</code></td><td>0.24611 cm +</td><td>—</td><td class="tag">no equivalent — old TeX bar algorithm</td></tr>
      <tr><td><code>maxbaroffsettextleft</code></td><td>0.6 cm</td><td>—</td><td class="tag">no equivalent — max text/bar offset, new algorithm</td></tr>
      <tr><td><code>maxbaroffsettextright</code></td><td>0 cm</td><td>—</td><td class="tag">no equivalent — ditto on the right side</td></tr>
      <tr><td><code>maxbaroffsettext*@nobar/@eol</code> (4)</td><td>12 / 0 cm</td><td>—</td><td class="tag">no equivalent — no-bar / end-of-line variants of the above limits</td></tr>
      <tr><td><code>interwordspacetext@bars*</code> (4)</td><td>0.18–0.19 cm</td><td>—</td><td class="tag">no equivalent — <code>minTextDistance</code>/<code>syllablefinalskip</code> of the new <code>\\gresetbarspacing</code> algorithm</td></tr>
    </table>`,
    "doc.s1.inv.signs": `<h4>Signs and markings</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>Consumption</th></tr>
      <tr><td><code>spacebeforesigns</code></td><td>0.05 cm +</td><td class="tag">no equivalent — kern internal to the <code>\\GrePunctumMora</code> assembly, no JS site</td></tr>
      <tr><td><code>spaceaftersigns</code></td><td>0.08203 cm +</td><td class="tag">no equivalent — case 6 of <code>gre@get@spaceskip</code> (TeX bar spacing)</td></tr>
      <tr><td><code>moraadjustment</code></td><td>0.05 cm</td><td class="tag">no equivalent — <code>gre@punctummoraadjustment</code>, TeX bar spacing</td></tr>
      <tr><td><code>moraadjustmentbar</code></td><td>0 cm</td><td class="tag">no equivalent — ditto</td></tr>
      <tr><td><code>alterationadjustmentbar</code></td><td>0.07 cm</td><td class="tag">no equivalent — ditto</td></tr>
      <tr><td><code>beforealterationspace</code></td><td>0.1 cm</td><td class="tag">no equivalent — minimal clef↔accidental space on TeX clef change</td></tr>
      <tr><td><code>beforelowchoralsignspace</code></td><td>0.04556 cm</td><td class="tag">no equivalent — TeX skip; the JS sign is an overlay with no spacing of its own</td></tr>
      <tr><td><code>raresignshift</code></td><td>0.18302 cm</td><td>consumed — raises rare signs (<code>Accent</code>: accentus, circulus, semicirculus and reversus, case 6 of <code>glyphraisevalue</code>); delta on the <code>note.staffPosition + 1</code> rule</td></tr>
      <tr><td><code>choralsigndownshift</code></td><td>0.00911 cm</td><td>consumed — lowers a choral sign below the note (<code>choralSignStaffPosition</code>)</td></tr>
      <tr><td><code>choralsignupshift</code></td><td>0.04556 cm</td><td>consumed — raises a choral sign above (<code>choralSignStaffPosition</code>)</td></tr>
      <tr><td><code>overslurshift</code></td><td>0.05 cm</td><td>consumed — slur attachment accent above (<code>Slur.pointOnNote</code>)</td></tr>
      <tr><td><code>underslurshift</code></td><td>0.01 cm</td><td>consumed — ditto for the slur below</td></tr>
      <tr><td><code>braceshift</code></td><td>0 cm</td><td>consumed — lowers the brace above the notes (<code>handleEndBrace</code>, <code>isAbove</code> only)</td></tr>
      <tr><td><code>curlybraceaccentusshift</code></td><td>−0.05 cm</td><td>consumed — raises the curly brace accent (<code>CurlyBraceVisualizer</code>)</td></tr>
      <tr><td><code>clivisalignmentmin</code></td><td>0.3 cm</td><td class="tag">no equivalent — clivis glyph choice threshold (<code>\\gre@handleclivisspecialalignment</code>), no JS mechanism</td></tr>
    </table>`,
    "doc.s1.inv.episemes": `<h4>Episemata and moras (TeX shifts)</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>Consumption</th></tr>
      <tr><td><code>overhepisemalowshift</code></td><td>0.02287 cm</td><td>consumed — <code>ol</code> position of <code>HorizontalEpisema.tunedY</code> (<code>[oh:…]</code>/<code>[uh:…]</code>)</td></tr>
      <tr><td><code>overhepisemahighshift</code></td><td>0.10066 cm</td><td>consumed — <code>oh</code> position</td></tr>
      <tr><td><code>underhepisemalowshift</code></td><td>0.02763 cm</td><td>consumed — <code>ul</code> position</td></tr>
      <tr><td><code>underhepisemahighshift</code></td><td>0.10981 cm</td><td>consumed — <code>uh</code> position</td></tr>
      <tr><td><code>hepisemamiddleshift</code></td><td>0.07206 cm</td><td>consumed — <code>m</code> position</td></tr>
      <tr><td><code>vepisemalowshift</code></td><td>−0.01262 cm</td><td>consumed — delta on the <code>Ictus</code> vertical offset when it does not fall on a line (case 3 of <code>glyphraisevalue</code>)</td></tr>
      <tr><td><code>vepisemahighshift</code></td><td>0.06634 cm</td><td>consumed — ditto when the ictus falls on a line or a ledger line</td></tr>
      <tr><td><code>linepunctummorashift</code>, <code>spacepunctummorashift</code></td><td>−0.063 / −0.020 cm</td><td class="tag">no equivalent — <code>glyphraisevalue</code> raises of the <code>punctummora</code> composite (case 4); JS = <code>Mora</code> overlay without composite</td></tr>
      <tr><td><code>lineporrectuspunctummorashift</code>, <code>spaceporrectuspunctummorashift</code></td><td>0.046 / 0 cm</td><td class="tag">no equivalent — ditto for <code>porrectuspunctummora</code> (case 8)</td></tr>
      <tr><td><code>spaceamonepespunctummorashift</code></td><td>0.00183 cm</td><td class="tag">no equivalent — ditto for the mora of an ames pes in space (case 14)</td></tr>
    </table>`,
    "doc.s1.inv.glyphs": `<h4>Composite glyphs (TeX kerns)</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>Consumption</th></tr>
      <tr><td><code>punctuminclinatum*</code> / <code>inclinatumtonobar*</code> (~28)</td><td>−0.08 to 0.24 cm +</td><td class="tag">no equivalent — <code>\\GreEndOfGlyph{case}</code> hskips chosen by a 27-case analysis (shapes + heights, <code>gregoriotex-write.c</code>) between the glyphs of a neume; JS positions notes by glyph bounds, with no automatic kern</td></tr>
      <tr><td><code>bracketupshift</code></td><td>0.03 cm</td><td>consumed — <code>NoteBracket</code>: +delta when the low note is on a line or below the staff (case 17 « raised » of <code>glyphraisevalue</code>)</td></tr>
      <tr><td><code>bracketdownshift</code></td><td>0.04 cm</td><td>consumed — <code>NoteBracket</code>: −delta when it is in a space (case 17 « lowered »)</td></tr>
    </table>`,
    "doc.s1.inv.lines": `<h4>Lines, texts and annotations</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>Binding / consumption</th></tr>
      <tr><td><code>spaceabovelines</code></td><td>0.45576 cm +</td><td><strong>Bound</strong> → <code>minSpaceAboveStaff</code> — minimum margin above the staff (also per-line <code>spaceAboveLines</code>, §5)</td></tr>
      <tr><td><code>spacelinestext</code></td><td>0.60617 cm</td><td><strong>Bound</strong> → <code>minSpaceBelowStaff</code> — staff↔text space; also per-line override (§5)</td></tr>
      <tr><td><code>spacebeneathtext</code></td><td>0 cm</td><td><strong>Bound</strong> → <code>spaceBeneathText</code> — margin below the text; also per-line override (§5)</td></tr>
      <tr><td><code>abovelinestextraise</code></td><td>−0.1 cm</td><td>consumed — delta on the <code>0.5 si</code> staff↔text <code>al</code> gap (<code>altLineBaseline</code>/<code>altLineTextRect</code>)</td></tr>
      <tr><td><code>abovelinestextheight</code></td><td>0.3 cm</td><td class="tag">no equivalent — TeX reserves a fixed height; JS measures the actual glyph height</td></tr>
      <tr><td><code>translationheight</code></td><td>0.5 cm</td><td class="tag">no equivalent — same reason (measured height)</td></tr>
      <tr><td><code>annotationseparation</code></td><td>0.05 cm</td><td class="tag">no equivalent — JS uses <code>textStyles.annotation.separation</code> (in em)</td></tr>
      <tr><td><code>annotationraise</code></td><td>0 cm</td><td>consumed — <code>annotationTop()</code> when an annotation accompanies an initial</td></tr>
      <tr><td><code>commentaryseparation</code></td><td>0.05 cm</td><td class="tag">no equivalent — no « commentary » type</td></tr>
      <tr><td><code>commentaryraise</code></td><td>0.2 cm</td><td class="tag">no equivalent — ditto</td></tr>
      <tr><td><code>noteadditionalspacelinestext</code></td><td>0.14413 cm</td><td class="tag">no equivalent — extra space below the staff proportional to low-note depth (<code>gregoriotex.lua</code>); JS sizes by real bounds</td></tr>
      <tr><td><code>afterinitialshift</code></td><td>0.2457 cm</td><td class="tag">no equivalent — TeX initial kern; JS positions the drop cap via <code>dropCapPlacement</code></td></tr>
      <tr><td><code>beforeinitialshift</code></td><td>0.2457 cm</td><td class="tag">no equivalent — ditto</td></tr>
      <tr><td><code>manualinitialwidth</code></td><td>0 cm</td><td>consumed — if &gt; 0, replaces the measured initial width in <code>lineExtent</code></td></tr>
      <tr><td><code>minimalinitialwidth</code></td><td>0 cm</td><td>consumed — floor of the <strong>automatic</strong> initial width in <code>lineExtent</code>; ignored if <code>manualinitialwidth</code> &gt; 0, as in TeX</td></tr>
      <tr><td><code>minimalspaceatlinebeginning</code></td><td>0.05 cm</td><td class="tag">no equivalent — used by <code>\\gre@calculate@bolshift</code>, absent in JS</td></tr>
      <tr><td><code>initialraise</code></td><td>0 cm</td><td class="tag">no equivalent — TeX initial positioning</td></tr>
    </table>`,
    "doc.s1.inv.nabc": `<h4>NABC and paragraph parameters</h4>
    <table>
      <tr><th>Distance</th><th>TeX default</th><th>Consumption</th></tr>
      <tr><td><code>nabcinterelementspace</code></td><td>0.06927 cm +</td><td>consumed — <code>NabcDimensions.interElementSpace</code> in <code>Exsurge.Drawing.ts</code> (delta via <code>gregorioShiftDelta</code>)</td></tr>
      <tr><td><code>nabclargerspace</code></td><td>0.10938 cm +</td><td>consumed — ditto for <code>largerSpace</code></td></tr>
      <tr><td><code>abovelinesnabcraise</code></td><td>0.17351 cm</td><td>consumed — delta on the NABC baseline above the staff (<code>layoutNabcLines</code>)</td></tr>
      <tr><td><code>abovelinesnabcheight</code></td><td>0.3 cm</td><td>consumed — height reserved above the baseline → <code>notationBounds</code></td></tr>
      <tr><td><code>belowlinesnabcheight</code></td><td>0.6 cm</td><td>consumed — NABC baseline below the staff</td></tr>
      <tr><td><code>parskip</code></td><td>0pt + 1pt</td><td class="tag">no equivalent — TeX inter-paragraph space; one score = one paragraph</td></tr>
      <tr><td><code>lineskip</code></td><td>1pt</td><td class="tag">no equivalent — TeX interline glue; JS stacks by height + <code>spaceBetweenSystems</code></td></tr>
      <tr><td><code>baselineskip</code></td><td>14.5pt</td><td class="tag">no equivalent — TeX baseline-to-baseline; JS has no system baseline</td></tr>
      <tr><td><code>lineskiplimit</code></td><td>0pt</td><td class="tag">no equivalent — TeX threshold to switch to <code>lineskip</code></td></tr>
      <tr><td><code>emergencystretch</code></td><td>0pt</td><td class="tag">no equivalent — TeX paragraph parameter saved/restored during engraving; the JS line-break emergency pass is already unlimited</td></tr>
    </table>`,
    "doc.s1.inv.thresholds": `The <code>additionaltopspacenabcthreshold</code> /
      <code>additionalbottomspacenabcthreshold</code> thresholds are TeX
      <strong>counters</strong> (whole staff intervals), not distances: they
      correspond to the <code>NabcDimensions.aboveThreshold</code> (4) and
      <code>belowThreshold</code> (1) constants, with no <code>changeDim</code>
      equivalent.`,
    "doc.s1.inv.note": `<strong>Full registry</strong>: <code>gsp-default.tex</code> v6.2.0
      declares <strong>164 distances</strong> and <code>GREGORIO_SPACES</code>
      knows them all — <code>changeDim()</code>/<code>createDim()</code>
      accept every TeX name. Since P12, each is either
      <strong>consumed</strong> (field binding or
      <code>gregorioShiftDelta</code>/<code>gregorioDistanceDelta</code>
      delta, ~67 distances affecting rendering ≈ 40% TeX inheritance
      possible) or <strong>documented « no equivalent »</strong> in the
      tables above (composite-glyph <code>punctuminclinatum*</code>/
      <code>inclinatumtonobar*</code> kerns, <code>\\gresetbarspacing</code>
      justification, TeX paragraph parameters…).
      See the <a href="distances.html">Distances</a> page for an interactive
      card per distance (description, TeX equivalent, live SVG preview).`,

    // ---- 2. dimensions ----
    "doc.s2.h2": `<span class="num">2.</span>Dimensions and counters`,
    "doc.s2.table": `<table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.staffSize</code> (get/set)</td>
        <td><code>\\grechangestaffsize{n}</code></td>
        <td>Staff size in « seventeenths »: <code>17</code> = default. The setter recomputes <code>glyphScaling</code>/<code>staffInterval</code>.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.setStaffSize(n)</code></td>
        <td>same</td>
        <td>Variant that sets the ratio explicitly.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.staffLineThickness</code> (get/set)</td>
        <td><code>\\grechangestafflinethickness{n}</code></td>
        <td>Factor on <code>staffLineWeight</code> (default 1). <strong>Persistent</strong> across <code>setGlyphScaling</code>/<code>setStaffHeight</code>; <code>neumeLineWeight</code>, <code>dividerLineWeight</code>, <code>episemaLineWeight</code> derive from it.</td>
      </tr>
    </table>`,

    // ---- 3. visibility ----
    "doc.s3.h2": `<span class="num">3.</span>Visibility`,
    "doc.s3.table": `<table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.staffLineVisibility</code> (<code>"visible"</code>/<code>"invisible"</code>/<code>"phantom"</code>)</td>
        <td><code>\\gresetlines{…}</code></td>
        <td>Staff-line visibility. <code>"invisible"</code>/<code>"phantom"</code>: not drawn but <strong>layout unchanged</strong> (<code>staffLineCount = 0</code> discouraged).</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.printNotes</code> (boolean)</td>
        <td><code>\\gresetnotes{…}</code></td>
        <td>Note heads. <code>false</code> = « phantom » semantics: notes keep their place and spacing.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.printSigns</code> (boolean)</td>
        <td><code>\\greprintsigns{…}</code></td>
        <td>Signs: accidentals, episemata, moras, ictus, accents, choral signs, bars (all), bar parentheses, bar episema. Hidden elements keep their place.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.barSpacing</code> (<code>"new"</code>/<code>"old"</code>)</td>
        <td><code>\\gresetbarspacing{…}</code></td>
        <td><code>bar@*</code> distance family read around bars: <code>"new"</code> (default) → <code>bar@&lt;type&gt;@standalone@text|notext</code>, <code>"old"</code> → <code>bar@&lt;type&gt;</code>. The effect goes through <code>changeDim</code> on these distances.</td>
      </tr>
    </table>`,
    "doc.s3.p": `Covered by <code>printSigns</code>: note markings,
      <code>DividerLineVisualizer</code> (all bars), bar parentheses and
      bar episema. <strong>Not covered</strong> (always drawn): clefs,
      custodes, slurs, NABC, texts.`,

    // ---- 4. colors ----
    "doc.s4.h2": `<span class="num">4.</span>Colors &amp; styles`,
    "doc.s4.p": `<code>resolveColor</code> (<code>src/colors.ts</code>) translates TeX
      xcolor names into CSS (<code>red</code>→<code>#ff0000</code>,
      <code>darkgray</code>→<code>#a9a9a9</code>, ~25 pinned names);
      <code>#hex</code>, <code>rgb()</code>, <code>hsl()</code> and unknown
      CSS names pass through unchanged. The color fields of
      <code>ChantContext</code> (<code>neumeLineColor</code>,
      <code>staffLineColor</code>, <code>dividerLineColor</code>,
      <code>negativeFillColor</code>, <code>textColor</code>,
      <code>rubricColor</code>, <code>backgroundColor</code>) therefore
      accept TeX names on direct assignment.`,
    "doc.s4.table": `<table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr><td><code>ctxt.gregorio.lineColor</code></td><td><code>\\gresetlinecolor{color}</code></td><td>Staff-line color → <code>staffLineColor</code>.</td></tr>
      <tr><td><code>ctxt.gregorio.color</code></td><td><code>\\gregoriocolor{color}</code></td><td>Neume-stroke color → <code>neumeLineColor</code>.</td></tr>
      <tr><td><code>ctxt.gregorio.textColor</code></td><td>—</td><td>Text color (lyrics, rubrics…) → <code>textColor</code>.</td></tr>
      <tr>
        <td><code>ctxt.gregorio.backgroundColor</code></td>
        <td><code>\\grebackgroundcolor{color}</code></td>
        <td>Background. <strong>Default <code>""</code> = transparent SVG</strong>; if set, a background <code>&lt;rect&gt;</code> covers the whole <code>viewBox</code> in all 3 output modes. <code>negativeFillColor</code> (<code>#fff</code>) remains the functional equivalent for counter-space masking.</td>
      </tr>
      <tr><td><code>ctxt.gregorio.elementStyles</code> (get)</td><td>—</td><td>Per-element styles <code>{ staffLines, neumes, dividers } → { color? }</code>.</td></tr>
      <tr>
        <td><code>ctxt.gregorio.changeStyle(element, style)</code></td>
        <td><code>\\grechangestyle{element}{code}</code></td>
        <td>Style of a family: <code>"red"</code> or <code>{ color: "…" }</code>. <strong>Priority</strong>: elementStyles &gt; legacy field &gt; default. Only <code>color</code> is understood.</td>
      </tr>
      <tr><td><code>ctxt.gregorio.resetStyle(element)</code></td><td>—</td><td>Removes a family's style.</td></tr>
    </table>`,

    // ---- 5. per line ----
    "doc.s5.h2": `<span class="num">5.</span>Per line`,
    "doc.s5.table": `<table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeNextScoreLineDim(n, name, value, flag?)</code></td>
        <td><code>\\grechangenextscorelinedim{n}{name}{value}{flag}</code></td>
        <td>Distance <strong>for the n-th line of the next score</strong> (<code>n</code> 1-based). <code>name</code> ∈ <code>spaceabovelines</code> / <code>spacelinestext</code> / <code>spacebeneathtext</code> — the only ones TeX accepts. <code>value</code> = si or TeX length; <code>flag</code> ignored. Consumed <strong>only once</strong> by the next <code>layoutChantLines</code>; a score with <code>lineDims</code> does not reuse previous lines.</td>
      </tr>
      <tr>
        <td><code>ctxt.gregorio.resetNextScoreLineDims()</code></td>
        <td>—</td>
        <td>Cancels pending dims.</td>
      </tr>
    </table>`,
    "doc.s5.p": `Mappings: <code>spaceabovelines</code>→top margin
      (<code>minSpaceAboveStaff</code>), <code>spacelinestext</code>→
      staff↔text space (<code>minSpaceBelowStaff</code>),
      <code>spacebeneathtext</code>→margin below the text
      (<code>spaceBeneathText</code>). All three are also <strong>globally
      bound</strong> (§1.4, §7): <code>changeDim</code> reaches them for
      every score, and the per-line value <strong>replaces</strong> the
      global one for its line only, as in TeX.`,

    // ---- 6. glyphs ----
    "doc.s6.h2": `<span class="num">6.</span>Glyphs <span class="tag">(partial)</span>`,
    "doc.s6.table": `<table>
      <tr><th>JS command</th><th>TeX equivalent</th><th>Description</th></tr>
      <tr>
        <td><code>ctxt.gregorio.changeGlyph(glyph, replacement)</code></td>
        <td><code>\\grechangeglyph{glyph}{replacement}</code> (approximate)</td>
        <td>Substitutes one <code>GlyphCode</code> for another in <strong>all</strong> renderings (notes, neumes, signs) via <code>GlyphVisualizer.setGlyph</code> — the substituted code is also the one the layout reads. Calls <code>ctxt.invalidateNotationLayout()</code>.</td>
      </tr>
      <tr><td><code>ctxt.gregorio.resetGlyph(glyph)</code></td><td>—</td><td>Forgets a substitution.</td></tr>
      <tr><td><code>ctxt.gregorio.glyphSubstitutions</code> (get)</td><td>—</td><td>Current substitution table <code>{ GlyphCode: GlyphCode }</code>.</td></tr>
    </table>`,
    "doc.s6.syms.h3": `greextra symbols in <code>&lt;v&gt;</code> text`,
    "doc.s6.syms.p": `GregorioTeX's <code>greextra</code> font is embedded
      (<code>src/greextraFont.ts</code>, base64 data URI, SIL OFL) and loaded
      via <code>document.fonts</code>/<code>FontFace</code>. The commands of
      <code>gregoriotex-symbols.tex</code> are recognized in TeX verbatim
      text <code>&lt;v&gt;…&lt;/v&gt;</code>, <strong>case-insensitive</strong>:`,
    "doc.s6.syms.ul": `<li><code>\\greextra{Name}</code> — greextra glyph by name;</li>
      <li><code>\\grecross</code>, <code>\\grealtcross</code>, <code>\\gredagger</code>, <code>\\greheightstar</code>, <code>\\gresixstar</code>/<code>\\GreStar</code>, <code>\\gothrbar</code>, <code>\\gothvbar</code>;</li>
      <li>the 30 bar symbols <code>\\gre{A,R,V}Bar…</code> (Slant, SC, Small, Caption, Alt);</li>
      <li>the rules <code>\\greLineOne</code>…<code>\\greLineFive</code> and ornaments <code>\\greOrnamentOne</code>/<code>\\greOrnamentTwo</code>;</li>
      <li>the dispatchers <code>\\greseparator{n}{size}</code> and <code>\\greornamentation{n}{size}</code> — the <code>{size}</code> argument is ignored (current text size).</li>`,
    "doc.s6.syms.limits": `<strong>Limits</strong>: TeX names a <em>font</em> + a
      <em>codepoint</em>; exsurge glyphs are SVG paths — the replacement is
      another <code>GlyphCode</code> (« cavum » forms are separate codes,
      e.g. <code>PunctumCavum</code>). <code>\\ABar</code>/<code>\\RBar</code>/<code>\\VBar</code>
      (letter+bar composites) and custom <code>\\gredefsymbol{…}{…}{…}</code>
      have no equivalent; neither does <code>gregoriofont</code> (no
      switchable neume font — <code>changeGlyph</code> remains the
      approximate equivalent).`,

    // ---- 7. exsurge API ----
    "doc.s7.h2": `<span class="num">7.</span>Original exsurge API`,
    "doc.s7.p": `Commands and fields that existed before the GregorioTeX
      alignment — no direct TeX command, or only an approximate
      correspondence.`,
    "doc.s7.ctx": `<h3 id="s7-contexte">Context and font</h3>
    <table>
      <tr><th>Field / method</th><th>Description</th></tr>
      <tr><td><code>ctxt.setFont(family, size, styles?, fonts?)</code></td><td>Text font and base size; recomputes <code>glyphScaling</code>/<code>staffInterval</code>. Accepts a dummy <code>font</code> object for tests.</td></tr>
      <tr><td><code>ctxt.setGlyphScaling(scale)</code></td><td>Global scale of glyphs and spacing.</td></tr>
      <tr><td><code>ctxt.setStaffHeight(px)</code></td><td>Staff height in px; re-applies <code>staffLineThickness</code>.</td></tr>
      <tr><td><code>ctxt.textStyles</code> / per-<code>TextType</code> styles</td><td>Size, font, color of each text type. <code>setFont</code> resets them except <code>textStyles.dropCap.size</code>.</td></tr>
      <tr><td><code>ctxt.fontStyleDictionary</code></td><td>Special styles (e.g. <code>specialCharProperties</code>).</td></tr>
    </table>`,
    "doc.s7.esp": `<h3 id="s7-espacement">Spacing and layout (unbound fields)</h3>
    <table>
      <tr><th>Field</th><th>Default</th><th>Description</th></tr>
      <tr><td><code>ctxt.intraNeumeSpacing</code></td><td><code>staffInterval / 2</code></td><td>Base unit of micro-spacings (<code>neumeSpaceMultipliers</code>, <code>accidentalSpaceMultiplier</code>… fallback)</td></tr>
      <tr><td><code>ctxt.neumeSpaceMultipliers</code></td><td><code>{"/0":0.5,"/!":1,"/":1,"//":2," ":2}</code></td><td>Fallback multipliers for space codes — <strong>active only if the table is customized</strong> (otherwise named distances, §1.4)</td></tr>
      <tr><td><code>ctxt.interSyllabicMultiplier</code></td><td>2.5</td><td><strong>Bound</strong> to <code>intersyllablespacenotes</code></td></tr>
      <tr><td><code>ctxt.interVerbalMultiplier</code></td><td>1</td><td><strong>Bound</strong> to <code>interwordspacenotes</code></td></tr>
      <tr><td><code>ctxt.accidentalSpaceMultiplier</code></td><td>2</td><td><strong>Bound</strong> to <code>alterationspace</code></td></tr>
      <tr><td><code>ctxt.minSpaceAboveStaff</code></td><td>2 si</td><td><strong>Bound</strong> to <code>spaceabovelines</code> — <em>minimum</em> margin above the staff</td></tr>
      <tr><td><code>ctxt.minSpaceBelowStaff</code></td><td>1 si</td><td><strong>Bound</strong> to <code>spacelinestext</code> — staff↔text space</td></tr>
      <tr><td><code>ctxt.spaceBeneathText</code></td><td>0 si</td><td><strong>Bound</strong> to <code>spacebeneathtext</code> — margin below the text (global fallback of the per-line setting)</td></tr>
      <tr><td><code>ctxt.spaceBetweenSystems</code></td><td>1.5 si</td><td>Space between systems/staves — exsurge setting with no TeX distance (TeX uses paragraph glue)</td></tr>
      <tr><td><code>ctxt.maxExtraSpaceInStaffIntervals</code></td><td>0.5 si</td><td>Max condensable space</td></tr>
      <tr><td><code>ctxt.condensingTolerance</code></td><td>0.3</td><td>Space condensing tolerance</td></tr>
      <tr><td><code>ctxt.hyphenWidth</code> / <code>ctxt.minLyricWordSpacing</code></td><td>—</td><td>Hyphen stroke width and minimum word spacing</td></tr>
      <tr><td><code>ctxt.finalHyphenDemerits</code></td><td>0</td><td>Demerits for breaking inside a word on the last line (<code>5000</code> = Gregorio)</td></tr>
      <tr><td><code>ctxt.lineBreaking</code></td><td><code>"greedy"</code></td><td><code>"optimal"</code> = demerit-based breaking (like TeX/<code>LineBreaker</code>)</td></tr>
      <tr><td><code>ctxt.lastLineJustified</code></td><td><code>false</code></td><td><code>true</code>: the last line is justified even without a final bar, without the spacing cap — <code>\\gresetlastline{justified}</code> (<code>ragged</code> = TeX default, <code>trimmed</code> has no equivalent)</td></tr>
    </table>`,
    "doc.s7.col": `<h3 id="s7-couleurs">Colors and styles (legacy fields)</h3>
    <table>
      <tr><th>Field</th><th>Default</th><th>Description</th></tr>
      <tr><td><code>ctxt.neumeLineColor</code></td><td><code>"#000"</code></td><td>Neume strokes — under <code>elementStyles.neumes</code></td></tr>
      <tr><td><code>ctxt.staffLineColor</code></td><td><code>"#000"</code></td><td>Staff lines — under <code>elementStyles.staffLines</code></td></tr>
      <tr><td><code>ctxt.dividerLineColor</code></td><td><code>"#000"</code></td><td>Bars — under <code>elementStyles.dividers</code></td></tr>
      <tr><td><code>ctxt.negativeFillColor</code></td><td><code>"#fff"</code></td><td>Fill of glyph counter-spaces (masking)</td></tr>
      <tr><td><code>ctxt.textColor</code></td><td><code>"#000"</code></td><td>Texts</td></tr>
      <tr><td><code>ctxt.rubricColor</code></td><td><code>"#d00"</code></td><td>Rubrics (<code>#d00</code> kept vs TeX <code>#e5352c</code> pending)</td></tr>
      <tr><td><code>ctxt.backgroundColor</code></td><td><code>""</code></td><td>SVG background — see §4</td></tr>
    </table>`,
    "doc.s7.portee": `<h3 id="s7-portee">Staff, lines and NABC</h3>
    <table>
      <tr><th>Field / method</th><th>Description</th></tr>
      <tr><td><code>ctxt.staffLineCount</code></td><td>Number of staff lines (default 4) — do <strong>not</strong> set 0 to hide: use <code>staffLineVisibility</code></td></tr>
      <tr><td><code>ctxt.nabcFonts</code></td><td>NABC fonts — <code>nabcFonts[0]</code> above, <code>[1]</code> below</td></tr>
      <tr><td><code>ctxt.nabcSize</code>, <code>ctxt.nabcAlignment</code>, <code>ctxt.nabcVisibility</code></td><td>Size, alignment (<code>"full"</code>/<code>"neume"</code>), per-voice visibility — equivalents of <code>\\gresetnabcfont</code>, <code>\\gresetnabcalignment</code>, <code>\\gresetnabc</code></td></tr>
      <tr><td><code>ctxt.drawGuides</code></td><td>Debug guides</td></tr>
      <tr><td><code>ctxt.drawDebuggingBounds</code></td><td>Debug boxes</td></tr>
      <tr><td><code>ctxt.minLedgerSeparation</code></td><td>Minimum separation of extra lines (×<code>staffInterval</code>)</td></tr>
      <tr><td><code>ctxt.custosLedgerLineOverhang</code></td><td><strong>Bound</strong> to <code>additionalcustoslineswidth</code></td></tr>
      <tr><td><code>ctxt.ledgerLineOverhang</code></td><td><strong>Bound</strong> to <code>additionallineswidth</code></td></tr>
    </table>`,
    "doc.s7.score": `<h3 id="s7-score">Score and rendering</h3>
    <table>
      <tr><th>Method</th><th>Description</th></tr>
      <tr><td><code>score.performLayout(ctxt)</code></td><td>Computes glyphs, heights, <code>trailingSpace</code></td></tr>
      <tr><td><code>score.performLayoutAsync(ctxt, cb)</code></td><td>Asynchronous version (UI thread)</td></tr>
      <tr><td><code>score.layoutChantLines(ctxt, width)</code></td><td>Splits into <code>ChantLine</code>s (consumes <code>pendingScoreLineDims</code> and <code>lineDims</code>)</td></tr>
      <tr><td><code>score.createSvg(ctxt)</code> / <code>createSvgNode</code> / <code>createSvgTree</code></td><td>SVG string / DOM node / tree — with background <code>&lt;rect&gt;</code> if <code>backgroundColor</code> is set</td></tr>
      <tr><td><code>score.createDrawable(ctxt)</code></td><td>HTML fragment for DOM insertion</td></tr>
      <tr><td><code>ctxt.invalidateNotationLayout()</code></td><td>Forces notation layout recomputation (called by <code>changeGlyph</code>, <code>changeDim</code>, <code>staffSize</code>…)</td></tr>
      <tr><td><code>Gabc.applyHeader(score, ctxt, new GabcHeader(src), opts)</code></td><td>Applies the gabc header: <code>annotation</code>, <code>mode</code>, <code>staff-lines</code>, <code>language</code>, <code>legacy</code> (<code>initial-style</code>, <code>centering-scheme</code>)</td></tr>
      <tr><td><code>score.titles.setTitle/setSupertitle/setSubtitle/setTextLeft/setTextRight</code></td><td>Page titles and texts</td></tr>
    </table>`,

    // ---- 8. no equivalent ----
    "doc.s8.h2": `<span class="num">8.</span>Known GregorioTeX commands with <strong>no equivalent</strong>`,
    "doc.s8.ul": `<li><code>gregoriofont</code> — switchable neume glyph fonts (exsurge glyphs are SVG paths). <code>defsymbol</code> is partially covered: the greextra commands of <code>gregoriotex-symbols.tex</code> are supported in <code>&lt;v&gt;</code> (§6), but not custom <code>\\gredefsymbol</code> definitions.</li>
      <li>Full <code>\\greprintsigns</code> — clefs, custodes, slurs, NABC and texts remain always drawn.</li>
      <li>No-break variants of space codes (<code>/0!</code>, <code>//!</code>…) — the gabc parser does not expose the <code>!</code> prefixes of <code>gregorio_space</code>.</li>
      <li>The <code>gsp-default.tex</code> distances documented « no equivalent » (§1.4) — accepted by <code>changeDim</code>/<code>createDim</code> but with no effect on rendering (composite-glyph kerns, <code>\\gresetbarspacing</code> justification, TeX paragraph parameters…).</li>
      <li><code>\\gresetbarspacing</code> partially covered — <code>gregorio.barSpacing</code> chooses the <code>bar@*</code> family read around bars (§3), but the <code>@short</code> variants, <code>bar@minor</code>/<code>minimaparen</code>/<code>finalfinalis</code> and the TeX justification algorithm (<code>bar@allocation</code>/<code>bar@shift</code>, <code>maxbaroffset*</code>, <code>interwordspacetext@bars*</code>) are not covered.</li>
      <li><code>\\definecolor</code> / <code>\\color{name}</code> — custom colors not resolved.</li>`,

    // ---- 9. converter ----
    "doc.s9.h2": `<span class="num">9.</span>GregorioTeX → exsurge converter`,
    "doc.s9.p": `The <code>tools/tex2texsurge</code> tool translates the preamble of a
      GregorioTeX score (<code>.tex</code>) into an exsurge configuration
      module (<code>config.js</code>): distances (<code>\\grechangedim</code>,
      <code>\\grecreatedim</code>, <code>\\grescaledim</code>), settings
      (<code>\\greset*</code>), styles (<code>\\grechangestyle</code>), colors
      (<code>\\definecolor</code>, <code>\\color</code>) and texts
      (<code>\\gresetspecial</code>, <code>\\greannotation</code>).`,
    "doc.s9.ul": `<li><strong>Online</strong>: the <a href="convert.html">Convert</a>
        page runs the same engine in the browser — paste the <code>.tex</code>
        and the <code>.gabc</code>, get <code>config.js</code>,
        <code>report.md</code> (rendered preview + download) and an SVG
        preview of the translated chant.</li>
      <li><strong>Command line</strong>:
        <code>node tools/tex2texsurge/convert.mjs score.tex [--out dir]</code>.</li>
      <li>The shared engine lives in <code>site/tex2texsurge-core.js</code>
        (pure ESM); uncovered commands are listed in
        <code>report.md</code> and on the page (grouped warnings).</li>
      <li>Limits: preamble read line/command (<code>\\g*</code> inside
        <code>\\newcommand</code> arguments are not seen),
        <code>\\newfontfamily</code> fonts = TeX names (provide the woff2 or
        accept the fallback), <code>\\greillumination</code> has no JS
        equivalent.</li>`,
    "doc.s9.sources": `Sources: <code>docs/commandes.md</code>, <code>src/Exsurge.Distances.ts</code>,
      <code>src/Exsurge.Drawing.ts</code>, <code>src/texLengths.ts</code>,
      <code>avancement.md</code>.`
  }
};

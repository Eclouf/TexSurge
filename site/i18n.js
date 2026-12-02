/* TexSurge-ts — moteur i18n du site statique (FR/EN).
 *
 * Contrat :
 *   <script src="i18n.js"></script> avant les scripts de page.
 *   Attributs dans le HTML :
 *     data-i18n="cle"          → textContent
 *     data-i18n-html="cle"     → innerHTML (le HTML de la valeur est inséré tel quel)
 *     data-i18n-placeholder="cle" → attribut placeholder
 *     data-i18n-title="cle"    → attribut title
 *     data-i18n-aria="cle"     → attribut aria-label
 *   Dans le JS : TexI18n.t("cle") ou TexI18n.t("cle", {var: valeur}).
 *   Changement de langue : TexI18n.setLang("en") — persiste dans localStorage,
 *   ré-applique data-i18n*, met à jour <html lang> et <title>, puis dispatche
 *   l'événement "texsurge:langchange" sur document pour le contenu dynamique.
 *   Résolution de la langue au chargement : ?lang= > localStorage >
 *   navigator.language (préfixes fr / en) > "fr".
 *   Un sélecteur de langue est injecté automatiquement à la fin du premier
 *   <nav> trouvé (header nav ou nav) — ne pas en ajouter un autre.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "texsurge-lang";
  var SUPPORTED = ["fr", "en"];

  // ------------------------------------------------------------------
  //  Dictionnaires — les pages ajoutent leurs clés dans TEX_I18N_PAGE
  //  avant d'appeler TexI18n.init() (ou dans i18n-<page>.js chargé avant).
  // ------------------------------------------------------------------
  var DICT = {
    fr: {
      // ---- commun ----
      "nav.home": "Accueil",
      "nav.doc": "Documentation",
      "nav.test": "Banc d'essai",
      "nav.distances": "Distances",
      "nav.convert": "Convertir",
      "lang.name.fr": "Français",
      "lang.name.en": "English",
      "meta.title.index": "TexSurge-ts — chant grégorien en notation carrée",
      "meta.desc.index":
        "TexSurge-ts : bibliothèque JavaScript/TypeScript de rendu de chant grégorien, alignée sur GregorioTeX"
    },
    en: {
      "nav.home": "Home",
      "nav.doc": "Documentation",
      "nav.test": "Test bench",
      "nav.distances": "Distances",
      "nav.convert": "Convert",
      "lang.name.fr": "Français",
      "lang.name.en": "English",
      "meta.title.index": "TexSurge-ts — Gregorian chant in square notation",
      "meta.desc.index":
        "TexSurge-ts: JavaScript/TypeScript library for rendering Gregorian chant, aligned with GregorioTeX"
    }
  };

  // dictionnaire de la page : window.TEX_I18N_PAGE = { fr: {...}, en: {...} }
  function pageDict() {
    return (typeof window !== "undefined" && window.TEX_I18N_PAGE) || {};
  }

  function lookup(lang, key) {
    var pd = pageDict();
    if (pd[lang] && pd[lang][key] !== undefined) return pd[lang][key];
    if (pd.fr && pd.fr[key] !== undefined) return pd.fr[key];
    if (DICT[lang] && DICT[lang][key] !== undefined) return DICT[lang][key];
    if (DICT.fr && DICT.fr[key] !== undefined) return DICT.fr[key];
    return key;
  }

  var current = "fr";

  function interpolate(str, vars) {
    if (!vars) return str;
    return String(str).replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] !== undefined ? String(vars[k]) : m;
    });
  }

  var TexI18n = {
    get lang() {
      return current;
    },
    t: function (key, vars) {
      return interpolate(lookup(current, key), vars);
    },
    // chaîne « clé|fallback » : retourne la traduction de la clé, ou le
    // fallback si la clé est absente des DEUX dictionnaires
    tf: function (key, fallback) {
      var pd = pageDict();
      var has =
        (pd[current] && pd[current][key] !== undefined) ||
        (pd.fr && pd.fr[key] !== undefined) ||
        (DICT[current] && DICT[current][key] !== undefined) ||
        (DICT.fr && DICT.fr[key] !== undefined);
      return has ? this.t(key) : fallback;
    },
    detect: function () {
      try {
        var q = new URLSearchParams(window.location.search).get("lang");
        if (q && SUPPORTED.indexOf(q) >= 0) return q;
      } catch (e) { /* ignore */ }
      try {
        var saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved && SUPPORTED.indexOf(saved) >= 0) return saved;
      } catch (e) { /* ignore */ }
      var nav = (navigator.language || "fr").toLowerCase();
      if (nav.indexOf("en") === 0) return "en";
      return "fr";
    },
    setLang: function (lang) {
      if (SUPPORTED.indexOf(lang) < 0) return;
      if (lang === current) return;
      current = lang;
      try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
      try {
        var u = new URL(window.location.href);
        u.searchParams.set("lang", lang);
        window.history.replaceState(null, "", u.toString());
      } catch (e) { /* ignore */ }
      this.apply(document);
      var sel = document.querySelector("select.texi18n-lang");
      if (sel) sel.value = lang;
      document.dispatchEvent(new CustomEvent("texsurge:langchange", { detail: { lang: lang } }));
    },
    apply: function (root) {
      root = root || document;
      var nodes;
      try {
        nodes = root.querySelectorAll(
          "[data-i18n],[data-i18n-html],[data-i18n-placeholder],[data-i18n-title],[data-i18n-aria]"
        );
      } catch (e) {
        nodes = [];
      }
      Array.prototype.forEach.call(nodes, function (el) {
        var k;
        if ((k = el.getAttribute("data-i18n-html"))) el.innerHTML = TexI18n.t(k);
        else if ((k = el.getAttribute("data-i18n"))) el.textContent = TexI18n.t(k);
        if ((k = el.getAttribute("data-i18n-placeholder")))
          el.setAttribute("placeholder", TexI18n.t(k));
        if ((k = el.getAttribute("data-i18n-title")))
          el.setAttribute("title", TexI18n.t(k));
        if ((k = el.getAttribute("data-i18n-aria")))
          el.setAttribute("aria-label", TexI18n.t(k));
      });
      // <title> et <html lang>
      var titleEl = document.querySelector("title[data-i18n], title[data-i18n-html]");
      if (titleEl) {
        var tk = titleEl.getAttribute("data-i18n-html") || titleEl.getAttribute("data-i18n");
        titleEl.textContent = TexI18n.t(tk);
      }
      document.documentElement.setAttribute("lang", current);
      var metaDesc = document.querySelector('meta[name="description"][data-i18n-content]');
      if (metaDesc) metaDesc.setAttribute("content", TexI18n.t(metaDesc.getAttribute("data-i18n-content")));
    },
    injectLangSelect: function () {
      if (document.querySelector("select.texi18n-lang")) return;
      var nav = document.querySelector("header nav") || document.querySelector("nav");
      if (!nav) return;
      var sel = document.createElement("select");
      sel.className = "texi18n-lang";
      sel.setAttribute("aria-label", "Language / Langue");
      sel.style.cssText =
        "background:var(--panel-2,#1e2740);color:var(--text,#e6eaf5);" +
        "border:1px solid var(--border,#2a3454);border-radius:6px;" +
        "padding:4px 8px;font-size:0.78rem;cursor:pointer;margin-left:6px";
      SUPPORTED.forEach(function (l) {
        var o = document.createElement("option");
        o.value = l;
        o.textContent = TexI18n.t("lang.name." + l);
        sel.appendChild(o);
      });
      sel.value = current;
      sel.addEventListener("change", function () { TexI18n.setLang(sel.value); });
      nav.appendChild(sel);
    },
    init: function () {
      current = this.detect();
      var self = this;
      function boot() {
        self.injectLangSelect();
        self.apply(document);
      }
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
      } else {
        boot();
      }
    }
  };

  window.TexI18n = TexI18n;
  // auto-init si la page ne le fait pas explicitement
  if (!window.TEX_I18N_NO_AUTO_INIT) TexI18n.init();
})();

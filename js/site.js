/* Karmi site: live version, language menu, platform hint, community links.
   Every language has its own page, /karmi/<lang>/, pre-filled in that language with its own share tags
   (tools/build_pages.py from js/i18n/<lang>.json). The address bar therefore always says which language
   is on screen, and a copied or shared link opens in that language. The root /karmi/ only chooses a
   language (?lang=, then the saved choice, then the browser, then English) in a small script in <head>. */
(function () {

  var REPO = "eccbaby-ux/karmi-releases";
  // Downloads go through the download counter (Cloudflare Worker, website/dl-counter): it counts one
  // download by country and page language, keeps no IP, then sends the visitor on to the newest file on GitHub.
  var COUNTER = "https://karmi-dl.dl-counter.workers.dev/";
  // Baked fallback = release v0.1.0-26112722 (2026-11-27); the live call below replaces it.
  var REL = { name: "0.1.0", code: "26112722", pc: 1204621378, apk: 831464886, date: "2026-11-27" };

  // The game's 11 languages, largest by number of speakers first.
  var LANGS = [
    { c: "en", n: "English" }, { c: "zh", n: "中文" }, { c: "es", n: "Español" }, { c: "ar", n: "العربية", rtl: true },
    { c: "fr", n: "Français" }, { c: "pt", n: "Português" }, { c: "ru", n: "Русский" }, { c: "de", n: "Deutsch" },
    { c: "ja", n: "日本語" }, { c: "pl", n: "Polski" }, { c: "he", n: "עברית", rtl: true }
  ];
  var lang = document.documentElement.lang || "en";
  // Community links: paste each address here when the account exists. An empty one stays "coming soon".
  var LINKS = { discord: "", whatsapp: lang === "he" ? "https://chat.whatsapp.com/HjeC4guNKvhDaCUSSGif28" : "", youtube: "" };
  // Site root, from this script's own address (…/karmi/js/site.js), so language pages work from any folder.
  // The accessibility statement page (<lang>/accessibility.html): the language menu opens the same page in the other language.
  var SUB = document.documentElement.hasAttribute("data-statement") ? "accessibility.html" : "";
  var ROOT = ((document.currentScript && document.currentScript.src) || "").replace(/js\/site\.js(\?.*)?$/, "");

  function size(n) {
    var big = n >= 1e9, v = big ? n / 1e9 : Math.round(n / 1e6);
    var num = big ? v.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(v);
    var u = { fr: ["Go", "Mo"], ru: ["ГБ", "МБ"] }[lang] || ["GB", "MB"];
    return num + " " + (big ? u[0] : u[1]);
  }
  function verFill() {
    document.querySelectorAll("[data-ver]").forEach(function (el) {
      var k = el.getAttribute("data-ver");
      el.textContent = k === "name" ? REL.name : k === "code" ? REL.code : k === "pc" ? size(REL.pc) : k === "apk" ? size(REL.apk)
        : k === "date" ? new Date(REL.date).toLocaleDateString(lang === "he" ? "he-IL" : lang, { day: "numeric", month: "short", year: "numeric" }) : "";
    });
  }

  // language menu: each choice goes to that language's own page and keeps the place on the page (#…)
  var menu = document.querySelector(".langmenu"), btn = document.querySelector("[data-lang-open]");
  if (menu) {
    menu.innerHTML = LANGS.map(function (l) {
      return '<li><a href="' + ROOT + l.c + '/' + SUB + '" data-lang="' + l.c + '" lang="' + l.c + '" dir="' + (l.rtl ? "rtl" : "ltr") + '" hreflang="' + l.c + '"'
        + (l.c === lang ? ' aria-current="page"' : "") + ">" + l.n + "</a></li>";
    }).join("");
  }
  function openMenu(o) { if (!menu) return; menu.hidden = !o; btn.setAttribute("aria-expanded", o); }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-lang-open]")) { openMenu(menu.hidden); return; }
    var b = e.target.closest(".langmenu [data-lang]");
    if (b) {
      e.preventDefault();
      try { localStorage.setItem("karmi.lang", b.getAttribute("data-lang")); } catch (x) {}
      location.href = ROOT + b.getAttribute("data-lang") + "/" + SUB + location.hash; return;
    }
    if (menu && !menu.hidden && !e.target.closest(".langmenu")) openMenu(false);
    var t = e.target.closest("[data-tab]");
    if (t) selectTab(t);
    if (e.target.closest('.cc[aria-disabled="true"], [data-link][aria-disabled="true"]')) e.preventDefault();
  });
  function selectTab(t, focus) {
    var g = t.getAttribute("data-tab-group") || "inst";
    document.querySelectorAll('[data-tab-group="' + g + '"]').forEach(function (x) {
      x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); x.tabIndex = x === t ? 0 : -1;
    });
    document.querySelectorAll('[data-pane-group="' + g + '"]').forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== t.getAttribute("data-tab"); });
    if (focus) t.focus();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu && !menu.hidden) { openMenu(false); btn.focus(); }
    // tabs: arrows move between them (mirrored in right-to-left pages), Home/End jump to the ends
    var t = e.target.closest && e.target.closest('[role="tab"]');
    if (t) {
      var all = Array.prototype.slice.call(t.parentNode.querySelectorAll('[role="tab"]')), i = all.indexOf(t), rtl = document.documentElement.dir === "rtl";
      var step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
      var j = step ? (i + step + all.length) % all.length : e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : -1;
      if (j >= 0) { e.preventDefault(); selectTab(all[j], true); }
    }
  });

  // Fixed always-latest links (through the counter): the site never needs editing per release.
  // The channel a visitor came from (hub #15, 2026-12-16): ?src= on the link (also kept by the root page before it
  // moves to a language), else the name of the outside site that linked here. Kept in this browser for 7 days, only
  // to pass on to the download counter; no cookie, nothing personal. Downloads work the same with or without it.
  var SRC = (function () {
    function clean(v) { return String(v || "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40); }
    var v = "", m = /[?&]src=([^&#]*)/.exec(location.search);
    try { if (m) v = clean(decodeURIComponent(m[1])); } catch (e) {}
    if (!v) try { var r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; if (r && r !== location.hostname) v = clean("ref-" + r); } catch (e) {}
    if (!v) try { var k = JSON.parse(localStorage.getItem("karmi.src") || "null"); if (k && Date.now() - k.t < 7 * 864e5) return k.v; } catch (e) {}
    if (v) try { localStorage.setItem("karmi.src", JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
    return v;
  })();
  document.querySelectorAll("[data-dl]").forEach(function (a) { a.href = COUNTER + (a.getAttribute("data-dl") === "pc" ? "pc" : "apk") + "?l=" + lang + (SRC ? "&src=" + encodeURIComponent(SRC) : ""); });

  Object.keys(LINKS).forEach(function (k) {
    if (!LINKS[k]) {   // not open yet: says "coming soon" and does nothing
      document.querySelectorAll('[data-link="' + k + '"]').forEach(function (a) { a.setAttribute("aria-disabled", "true"); });
      return;
    }
    document.querySelectorAll('[data-link="' + k + '"]').forEach(function (a) {
      a.href = LINKS[k]; a.target = "_blank"; a.rel = "noopener";
      var b = a.querySelector("[data-soon]"); if (b) b.remove();
    });
  });

  // Accessibility menu: text size, high contrast, underlined links, plain font, no animation. Kept per visitor.
  var A = { z: 0, contrast: false, links: false, font: false, still: false }, root = document.documentElement;
  try { var sv = JSON.parse(localStorage.getItem("karmi.a11y") || "null"); if (sv) Object.keys(A).forEach(function (k) { if (k in sv) A[k] = sv[k]; }); } catch (e) {}
  var wbox = document.querySelector("[data-a11y]"), wbtn = wbox && wbox.querySelector("[data-a11y-open]"), wpan = wbox && wbox.querySelector(".a11yp");
  function a11yApply(save) {
    root.classList.remove("a11y-z1", "a11y-z2", "a11y-z3");
    if (A.z) root.classList.add("a11y-z" + A.z);
    ["contrast", "links", "font", "still"].forEach(function (k) { root.classList.toggle("a11y-" + k, !!A[k]); });
    if (wbox) {
      wbox.querySelectorAll("[data-a11y-opt]").forEach(function (b) { b.setAttribute("aria-pressed", !!A[b.getAttribute("data-a11y-opt")]); });
      wbox.querySelectorAll("[data-a11y-zoom]").forEach(function (b) { var d = +b.getAttribute("data-a11y-zoom"); b.setAttribute("aria-disabled", (d > 0 ? A.z >= 3 : A.z <= 0) ? "true" : "false"); });
    }
    if (save) try { localStorage.setItem("karmi.a11y", JSON.stringify(A)); } catch (e) {}
  }
  function a11yOpen(o) { if (!wpan) return; wpan.hidden = !o; wbtn.setAttribute("aria-expanded", o); }
  a11yApply(false);
  if (wbox) {
    wbox.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-a11y-open")) { a11yOpen(wpan.hidden); if (!wpan.hidden) wpan.querySelector("[data-a11y-zoom]").focus(); return; }
      if (b.hasAttribute("data-a11y-close")) { a11yOpen(false); wbtn.focus(); return; }
      if (b.hasAttribute("data-a11y-zoom")) A.z = Math.max(0, Math.min(3, A.z + +b.getAttribute("data-a11y-zoom")));
      else if (b.hasAttribute("data-a11y-opt")) { var k = b.getAttribute("data-a11y-opt"); A[k] = !A[k]; }
      else if (b.hasAttribute("data-a11y-reset")) A = { z: 0, contrast: false, links: false, font: false, still: false };
      a11yApply(true);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && wpan && !wpan.hidden) { a11yOpen(false); wbtn.focus(); } });
    document.addEventListener("click", function (e) { if (wpan && !wpan.hidden && !e.target.closest("[data-a11y]")) a11yOpen(false); });
  }

  // Phones see Android first.
  if (/Android/i.test(navigator.userAgent)) document.documentElement.classList.add("is-android");

  // Live version. manifest.json has no CORS header on the release CDN, so read the GitHub API (tag v<name>-<code>).
  // Kept for an hour per visitor (the API allows 60 calls an hour per address).
  verFill();
  var cached = null; try { cached = JSON.parse(localStorage.getItem("karmi.rel") || "null"); } catch (e) {}
  if (cached && Date.now() - cached.t < 3600e3) { REL = cached.r; verFill(); }
  else fetch("https://api.github.com/repos/" + REPO + "/releases/latest").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.tag_name) return;
    var m = /^v?([\d.]+)-(\d+)$/.exec(j.tag_name); if (m) { REL.name = m[1]; REL.code = m[2]; }
    (j.assets || []).forEach(function (a) { if (a.name === "Karmi_PC.zip") REL.pc = a.size; if (a.name === "Karmi.apk") REL.apk = a.size; });
    if (j.published_at) REL.date = j.published_at;
    try { localStorage.setItem("karmi.rel", JSON.stringify({ t: Date.now(), r: REL })); } catch (e) {}
    verFill();
  }).catch(function () {});
})();

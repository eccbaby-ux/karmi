/* Karmi site: 11 languages (the game's set), live version, platform hint, community links.
   Text lives in js/i18n/<lang>.json; index.html ships pre-filled in Hebrew (tools/prefill.py), so only
   another language costs a fetch. Elements carry data-i18n="key" (text, or trusted markup when the string
   has tags), data-i18n-html="key", data-i18n-aria="key" (aria-label) and data-i18n-alt="key" (img alt). */
(function () {
  // Community links: paste each address here when the account exists. An empty one stays "coming soon".
  var LINKS = { discord: "", whatsapp: "https://chat.whatsapp.com/HjeC4guNKvhDaCUSSGif28", youtube: "" };

  var REPO = "eccbaby-ux/karmi-releases";
  var DL = "https://github.com/" + REPO + "/releases/latest/download/";
  // Baked fallback = release v0.1.0-26112721 (2026-11-27); the live call below replaces it.
  var REL = { name: "0.1.0", code: "26112721", pc: 1205527154, apk: 831557826, date: "2026-11-27" };

  // The game's 11 languages, in the order of the in-game picker. f = extra Google Fonts for that script.
  var LANGS = [
    { c: "he", n: "עברית", rtl: true },
    { c: "en", n: "English" },
    { c: "ar", n: "العربية", rtl: true, f: "Amiri:wght@700&family=Noto+Sans+Arabic:wght@400;500;700" },
    { c: "ru", n: "Русский", f: "Cormorant+SC:wght@700&family=Noto+Sans:wght@400;500;700" },
    { c: "de", n: "Deutsch" },
    { c: "es", n: "Español" },
    { c: "fr", n: "Français" },
    { c: "pt", n: "Português" },
    { c: "pl", n: "Polski", f: "Noto+Sans:wght@400;500;700" },
    { c: "zh", n: "中文", f: "Noto+Serif+SC:wght@900&family=Noto+Sans+SC:wght@400;500;700" },
    { c: "ja", n: "日本語", f: "Noto+Serif+JP:wght@900&family=Noto+Sans+JP:wght@400;500;700" }
  ];
  var BY = {}; LANGS.forEach(function (l) { BY[l.c] = l; });
  var cache = {}, lang = "he";

  function pick() {
    var q = /[?&]lang=([a-z]{2})/.exec(location.search); if (q && BY[q[1]]) return q[1];
    try { var s = localStorage.getItem("karmi.lang"); if (BY[s]) return s; } catch (e) {}
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i]).toLowerCase().slice(0, 2); if (c === "iw") c = "he";
      if (BY[c]) return c;
    }
    return "he";
  }

  function size(n) {
    var big = n >= 1e9, v = big ? n / 1e9 : Math.round(n / 1e6);
    var num = big ? v.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(v);
    var u = { fr: ["Go", "Mo"], ru: ["ГБ", "МБ"] }[lang] || ["GB", "MB"];
    return num + " " + (big ? u[0] : u[1]);
  }

  function fonts(l) {
    if (!l.f || document.getElementById("f-" + l.c)) return;
    var k = document.createElement("link"); k.id = "f-" + l.c; k.rel = "stylesheet";
    k.href = "https://fonts.googleapis.com/css2?family=" + l.f + "&display=swap"; document.head.appendChild(k);
  }

  function fill(d) {
    var l = BY[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = l.rtl ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) { var k = el.getAttribute("data-i18n"); if (d[k] != null) { if (d[k].indexOf("<") >= 0) el.innerHTML = d[k]; else el.textContent = d[k]; } });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { var k = el.getAttribute("data-i18n-aria"); if (d[k] != null) el.setAttribute("aria-label", d[k].replace(/<[^>]+>/g, "")); });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { var k = el.getAttribute("data-i18n-alt"); if (d[k] != null) el.setAttribute("alt", d[k]); });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) { var k = el.getAttribute("data-i18n-html"); if (d[k] != null) el.innerHTML = d[k]; });
    var nm = d["hero.title"].charAt(0) + d["hero.title"].slice(1).toLowerCase();   // KARMI -> Karmi, КАРМИ -> Карми
    document.title = (lang === "he" ? "קארמי · Karmi" : nm) + ": " + d["hero.tag"];
    document.querySelectorAll("video[data-src]").forEach(function (v) {
      var src = v.getAttribute("data-src").replace("{lang}", lang); if (v.getAttribute("src") !== src) v.setAttribute("src", src);
    });
    document.querySelectorAll("[data-langname]").forEach(function (el) { el.textContent = l.n; });
    document.querySelectorAll(".langmenu [data-lang]").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-lang") === lang); });
    verFill();
  }

  function verFill() {
    document.querySelectorAll("[data-ver]").forEach(function (el) {
      var k = el.getAttribute("data-ver");
      el.textContent = k === "name" ? REL.name : k === "code" ? REL.code : k === "pc" ? size(REL.pc) : k === "apk" ? size(REL.apk)
        : k === "date" ? new Date(REL.date).toLocaleDateString(lang === "he" ? "he-IL" : lang, { day: "numeric", month: "short", year: "numeric" }) : "";
    });
  }

  function setLang(c, save) {
    if (!BY[c]) return;
    lang = c; fonts(BY[c]);
    if (save) { try { localStorage.setItem("karmi.lang", c); } catch (e) {} }
    if (cache[c]) { fill(cache[c]); return; }
    fetch("js/i18n/" + c + ".json").then(function (r) { return r.json(); }).then(function (d) { cache[c] = d; if (lang === c) fill(d); }).catch(function () {});
  }

  // language menu
  var menu = document.querySelector(".langmenu"), btn = document.querySelector("[data-lang-open]");
  if (menu) {
    menu.innerHTML = LANGS.map(function (l) { return '<li><button type="button" role="option" data-lang="' + l.c + '" lang="' + l.c + '" dir="' + (l.rtl ? "rtl" : "ltr") + '">' + l.n + "</button></li>"; }).join("");
  }
  function openMenu(o) { if (!menu) return; menu.hidden = !o; btn.setAttribute("aria-expanded", o); }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-lang-open]")) { openMenu(menu.hidden); return; }
    var b = e.target.closest(".langmenu [data-lang]");
    if (b) { setLang(b.getAttribute("data-lang"), true); openMenu(false); btn.focus(); return; }
    if (menu && !menu.hidden && !e.target.closest(".langmenu")) openMenu(false);
    var t = e.target.closest("[data-tab]");
    if (t) {
      var g = t.getAttribute("data-tab-group") || "inst";
      document.querySelectorAll('[data-tab-group="' + g + '"]').forEach(function (x) { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
      document.querySelectorAll('[data-pane-group="' + g + '"]').forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== t.getAttribute("data-tab"); });
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu && !menu.hidden) { openMenu(false); btn.focus(); } });

  // Fixed always-latest links: the site never needs editing per release.
  document.querySelectorAll("[data-dl]").forEach(function (a) { a.href = DL + (a.getAttribute("data-dl") === "pc" ? "Karmi_PC.zip" : "Karmi.apk"); });

  Object.keys(LINKS).forEach(function (k) {
    if (!LINKS[k]) return;
    document.querySelectorAll('[data-link="' + k + '"]').forEach(function (a) {
      a.href = LINKS[k]; a.target = "_blank"; a.rel = "noopener";
      var b = a.querySelector("[data-soon]"); if (b) b.remove();
    });
  });

  // Phones see Android first.
  if (/Android/i.test(navigator.userAgent)) document.documentElement.classList.add("is-android");

  var first = pick();
  if (first === "he") { lang = "he"; document.querySelectorAll("[data-langname]").forEach(function (el) { el.textContent = BY.he.n; }); }
  else setLang(first, false);

  // Live version. manifest.json has no CORS header on the release CDN, so read the GitHub API (tag v<name>-<code>).
  // Kept for an hour per visitor (the API allows 60 calls an hour per address).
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

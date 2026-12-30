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
  // Baked fallback = release v0.1.0-26122922 (2026-12-30); the live call below replaces it.
  var REL = { name: "0.1.0", code: "26122922", pc: 1238268191, apk: 711523910, date: "2026-12-30" };

  // The game's 11 languages, largest by number of speakers first.
  var LANGS = [
    { c: "en", n: "English" }, { c: "zh", n: "中文" }, { c: "es", n: "Español" }, { c: "ar", n: "العربية", rtl: true },
    { c: "fr", n: "Français" }, { c: "pt", n: "Português" }, { c: "ru", n: "Русский" }, { c: "de", n: "Deutsch" },
    { c: "ja", n: "日本語" }, { c: "pl", n: "Polski" }, { c: "he", n: "עברית", rtl: true }
  ];
  var lang = document.documentElement.lang || "en";
  // Community links: paste each address here when the account exists. An empty one is not shown at all.
  var LINKS = { discord: "", whatsapp: lang === "he" ? "https://chat.whatsapp.com/HjeC4guNKvhDaCUSSGif28" : "", youtube: "" };
  // Site root, from this script's own address (…/karmi/js/site.js), so language pages work from any folder.
  // The accessibility statement page (<lang>/accessibility.html): the language menu opens the same page in the other language.
  var SUB = document.documentElement.hasAttribute("data-statement") ? "accessibility.html" : "";
  var ROOT = ((document.currentScript && document.currentScript.src) || "").replace(/js\/site\.js(\?.*)?$/, "");
  document.querySelectorAll("[data-a11y-page]").forEach(function (a) { a.href = ROOT + lang + "/accessibility.html"; });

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
    if (!LINKS[k]) {   // not open yet: not shown (a row of "coming soon" looks like an empty place; 2026-12-30)
      document.querySelectorAll('[data-link="' + k + '"]').forEach(function (a) { var li = a.closest("li"); (li || a).remove(); });
      return;
    }
    document.querySelectorAll('[data-link="' + k + '"]').forEach(function (a) {
      a.href = LINKS[k]; a.target = "_blank"; a.rel = "noopener";
      var b = a.querySelector("[data-soon]"); if (b) b.remove();
    });
  });

  var comm = document.querySelector("#community .comm"); if (comm && !comm.querySelector(".cc")) comm.style.display = "none";

  // A link to a part of the page (…/en/#download, from the other pages) lands on that part: the page's smooth scrolling lost
  // the browser's own jump while the page was loading (2026-12-30).
  if (location.hash.length > 1) {
    var moved = false, go = function () { var h = document.getElementById(location.hash.slice(1)); if (h && !moved) h.scrollIntoView({ behavior: "instant", block: "start" }); };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (n) { addEventListener(n, function () { moved = true; }, { passive: true, once: true }); });
    if (document.readyState === "complete") go(); else addEventListener("load", go);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  }

  // Screenshots open large: a click, a tap or Enter; Escape, a click or the x closes.
  var shots = document.querySelectorAll(".gallery img");
  if (shots.length && window.HTMLDialogElement) {
    var css = document.createElement("style");
    css.textContent = ".gallery img{cursor:zoom-in}.shotbox{border:0;padding:0;margin:auto;background:none;max-width:none;max-height:none}.shotbox::backdrop{background:rgba(8,5,3,.92)}"
      + ".shotbox img{display:block;width:min(96vw,calc(88vh*16/9),1440px);height:auto;border-radius:8px;box-shadow:0 0 0 1px rgba(216,178,90,.6);cursor:zoom-out}"
      + ".shotbox button{position:absolute;top:8px;inset-inline-end:8px;width:44px;height:44px;border-radius:50%;border:1px solid #d8b25a;background:rgba(17,11,7,.85);color:#f6e09a;font-size:24px;line-height:1;cursor:pointer}";
    document.head.appendChild(css);
    var dlg = document.createElement("dialog"), big = document.createElement("img"), cl = document.createElement("button"), xb = document.querySelector("[data-a11y-close]");
    dlg.className = "shotbox"; cl.type = "button"; cl.textContent = "\u00d7"; cl.setAttribute("aria-label", (xb && xb.getAttribute("aria-label")) || "Close");
    dlg.appendChild(big); dlg.appendChild(cl); document.body.appendChild(dlg);
    dlg.addEventListener("click", function () { dlg.close(); });
    shots.forEach(function (im) {
      im.tabIndex = 0; im.setAttribute("role", "button");
      function open() { big.src = im.currentSrc || im.src; big.alt = im.alt; dlg.setAttribute("aria-label", im.alt); dlg.showModal(); }
      im.addEventListener("click", open);
      im.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
  }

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

/* Karmi site: "Call a rival" (invite a friend).
   1. A card in the community section, in the same style as "Need help installing?".
   2. One slim bar beside the accessibility button, after a download button is pressed. It never covers the page.
   Each has one button: the phone's own share menu, or "copy link" where the browser has no share menu.
   Every invite link carries ?src=friend-<lang>, so the download counter shows how many people came from a friend.
   Nothing is sent or stored here: the visitor chooses whom to send it to. */
(function () {
  var home = document.querySelector("#community .comm"), dl = document.querySelectorAll("[data-dl]");
  if (!home || !dl.length) return;                       // only on the game page, not on the legal pages
  var lang = document.documentElement.lang || "en";
  // t card title · d card text · q bar text · b button · m the message a friend gets · c copy · k copied · x close
  var T = {
    en: { t: "Call a rival", d: "Karmi is best against someone you know. Invite a friend, open an online match and give them your code.", q: "Better with a rival you know", b: "Invite a friend", m: "Found a free strategy game called Karmi. PC and phone play in the same match. Download it and play against me:", c: "Copy link", k: "Copied", x: "Close" },
    zh: { t: "召唤对手", d: "和认识的人对战，Karmi 才最好玩。邀请朋友，开一局联机对战，再把房间代码发过去。", q: "和朋友对战更好玩", b: "邀请朋友", m: "发现一款免费策略游戏 Karmi，电脑和手机可以在同一局对战。下载来和我打一局：", c: "复制链接", k: "已复制", x: "关闭" },
    es: { t: "Reta a un rival", d: "Karmi se disfruta más contra alguien que conoces. Invita a un amigo, abre una partida online y dale tu código.", q: "Mejor contra un amigo", b: "Invitar", m: "Encontré un juego de estrategia gratis, Karmi. PC y móvil juegan en la misma partida. Descárgalo y juega contra mí:", c: "Copiar enlace", k: "Copiado", x: "Cerrar" },
    ar: { t: "تحدَّ خصمًا", d: "كارمي أمتع أمام شخص تعرفه. ادعُ صديقًا، وافتح مباراة أونلاين وأعطه الرمز.", q: "اللعب أمتع ضد صديق", b: "ادعُ صديقًا", m: "وجدت لعبة استراتيجية مجانية اسمها كارمي، والكمبيوتر والهاتف يلعبان في المباراة نفسها. حمّلها والعب ضدي:", c: "نسخ الرابط", k: "تم النسخ", x: "إغلاق" },
    fr: { t: "Défiez un rival", d: "Karmi est encore meilleur contre quelqu'un que vous connaissez. Invitez un ami, ouvrez une partie en ligne et donnez-lui votre code.", q: "Plus fun contre un ami", b: "Inviter", m: "J'ai trouvé un jeu de stratégie gratuit, Karmi. PC et téléphone jouent dans la même partie. Télécharge-le et joue contre moi :", c: "Copier le lien", k: "Copié", x: "Fermer" },
    pt: { t: "Chame um rival", d: "Karmi é melhor contra alguém que você conhece. Convide um amigo, abra uma partida online e passe o seu código.", q: "Melhor contra um amigo", b: "Convidar", m: "Achei um jogo de estratégia grátis, o Karmi. PC e celular jogam na mesma partida. Baixe e jogue contra mim:", c: "Copiar link", k: "Copiado", x: "Fechar" },
    ru: { t: "Позови соперника", d: "В Karmi интереснее играть против знакомых. Пригласи друга, создай онлайн-матч и дай ему свой код.", q: "С другом интереснее", b: "Пригласить", m: "Есть бесплатная стратегия Karmi: ПК и телефон играют в одном матче. Скачивай и сыграй против меня:", c: "Копировать", k: "Скопировано", x: "Закрыть" },
    de: { t: "Rivalen einladen", d: "Karmi macht gegen Bekannte am meisten Spaß. Lade einen Freund ein, öffne ein Online-Match und gib deinen Code weiter.", q: "Besser gegen Freunde", b: "Einladen", m: "Ich habe ein kostenloses Strategiespiel gefunden: Karmi. PC und Handy spielen im selben Match. Lade es herunter und spiel gegen mich:", c: "Link kopieren", k: "Kopiert", x: "Schließen" },
    ja: { t: "ライバルを呼ぼう", d: "Karmiは知っている人との対戦がいちばん楽しい。友だちを招待し、オンライン対戦を開いてコードを伝えよう。", q: "友だちと対戦しよう", b: "招待する", m: "Karmiという無料の戦略ゲームを見つけたよ。PCとスマホが同じ試合で戦える。ダウンロードして対戦しよう：", c: "リンクをコピー", k: "コピー済み", x: "閉じる" },
    pl: { t: "Wezwij rywala", d: "W Karmi najlepiej gra się przeciw komuś znajomemu. Zaproś znajomych, otwórz mecz online i podaj swój kod.", q: "Najlepiej grać ze znajomymi", b: "Zaproś", m: "Jest darmowa gra strategiczna Karmi: PC i telefon grają w tym samym meczu. Pobierz i zagraj przeciwko mnie:", c: "Kopiuj link", k: "Skopiowano", x: "Zamknij" },
    he: { t: "קראו ליריב", d: "הכי כיף לשחק בקארמי מול מישהו שמכירים. הזמינו חבר, פתחו משחק אונליין ותנו לו את הקוד.", q: "הכי כיף מול חבר", b: "הזמנת חבר", m: "מצאתי משחק אסטרטגיה חינמי, קארמי. מחשב וטלפון משחקים באותו קרב. להוריד ולשחק נגדי:", c: "העתקת קישור", k: "הועתק", x: "סגירה" }
  };
  var S = T[lang] || T.en, url = "https://eccbaby-ux.github.io/karmi/" + (T[lang] ? lang : "en") + "/?src=friend-" + (T[lang] ? lang : "en");

  var css = document.createElement("style");
  css.textContent =
    "#invite{margin:0 0 30px}#invite>div{flex:1 1 320px}#invite .gbtn{cursor:pointer;background:none}" +
    ".invbar{position:fixed;z-index:60;bottom:16px;inset-inline-end:16px;box-sizing:border-box;height:52px;max-width:calc(100vw - 100px);display:flex;align-items:center;gap:10px;padding:0 14px;padding-inline-end:4px;border-radius:12px;background:#1a110b;border:1px solid var(--gold-dk);box-shadow:0 8px 22px rgba(0,0,0,.55);color:var(--ink);font:500 14px/1.25 var(--body)}" +
    ".invbar[hidden]{display:none}.invbar p{margin:0;flex:1 1 auto;min-width:0}" +
    ".invbar .go{flex:none;min-height:36px;padding:0 14px;border:0;border-radius:8px;background:linear-gradient(180deg,var(--gold-hi),var(--gold));color:#23160a;font:700 14px/1 var(--body);white-space:nowrap;cursor:pointer}" +
    ".invbar .x{flex:none;width:36px;height:44px;border:0;padding:0;background:none;color:var(--muted);font:400 22px/1 system-ui,sans-serif;cursor:pointer}" +
    "@media(max-width:860px){.invbar{bottom:12px;height:46px;inset-inline:68px 12px;max-width:none;gap:8px;padding-inline-start:12px;padding-inline-end:0;font-size:13px}.invbar .go{padding:0 11px;font-size:13px;min-height:34px}.invbar .x{width:32px}}" +
    ".a11y-contrast .invbar{background:#000}";
  document.head.appendChild(css);

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text) e.textContent = text;
    return e;
  }
  function button(cls) {
    var b = el("button", { type: "button", "class": cls, "aria-live": "polite" }), t = el("span", {}, navigator.share ? S.b : S.c);
    b.appendChild(t);
    b.addEventListener("click", function () {
      if (navigator.share) { navigator.share({ title: "Karmi", text: S.m, url: url }).catch(function () {}); return; }
      function ok() { t.textContent = S.k; setTimeout(function () { t.textContent = S.c; }, 2000); }
      function old() {
        var a = el("textarea", { readonly: "", style: "position:fixed;opacity:0" }); a.value = url; document.body.appendChild(a); a.select();
        try { if (document.execCommand("copy")) ok(); } catch (e) {} a.remove(); b.focus();
      }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, old); else old();
    });
    return b;
  }

  var card = el("div", { "class": "help plate", id: "invite" }), txt = el("div");
  txt.appendChild(el("h3", {}, S.t)); txt.appendChild(el("p", {}, S.d));
  card.appendChild(txt); card.appendChild(button("gbtn sm"));
  home.parentNode.insertBefore(card, home);

  var bar = el("div", { "class": "invbar", role: "region", "aria-label": S.t, hidden: "" }), from = null, shown = false;
  var x = el("button", { type: "button", "class": "x", "aria-label": S.x }, "\u00d7");
  bar.appendChild(el("p", {}, S.q)); bar.appendChild(button("go")); bar.appendChild(x);
  document.body.appendChild(bar);
  function close() { if (bar.hidden) return; bar.hidden = true; if (from) from.focus({ preventScroll: true }); }
  x.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  if (location.hash === "#invite-bar") bar.hidden = false;   // look at the bar without pressing a download link (a press is counted)
  // Never touches the download itself: the link works as before, the bar only appears beside it, once per visit.
  dl.forEach(function (a) {
    a.addEventListener("click", function () { if (shown) return; shown = true; from = a; setTimeout(function () { bar.hidden = false; }, 900); });
  });
})();

/* Karmi site: "Send myself the link", for visitors who can't download right now. Shown only where it helps:
   1. iPhone, iPad and Mac: Karmi has no version for them, so in the top buttons this one takes the place of the two downloads.
   2. Android on mobile data: one text line under the buttons, to keep the link for Wi-Fi.
   Everyone else sees no change. The link carries ?src=later-<lang>, so the counter shows who came back.
   Nothing is sent or stored here: it opens the device's own share menu, or copies the link. */
(function () {
  var cta = document.querySelectorAll(".cta"); if (!cta.length) return;
  var n = navigator, ua = n.userAgent, q = /[?&]later=(apple|cell)/.exec(location.search);
  var kind = q ? q[1] : /iPhone|iPad|iPod|Macintosh/.test(ua) ? "apple" : /Android/i.test(ua) && n.connection && n.connection.type === "cellular" ? "cell" : "";
  if (!kind) return;
  // b button · c copy · k copied · n note on Apple devices · w line on mobile data · m the message
  var T = {
    en: { b: "Send myself the link", c: "Copy link", k: "Copied", n: "Karmi plays on Windows PCs and Android phones. Send yourself the link and download it there.", w: "On mobile data? Save the link for Wi-Fi", m: "Karmi, a free strategy game for Windows PC and Android. Download it here:" },
    zh: { b: "把链接发给自己", c: "复制链接", k: "已复制", n: "Karmi 支持 Windows 电脑和安卓手机。把链接发给自己，到那台设备上下载。", w: "正在用流量？先保存链接，连上 Wi-Fi 再下载", m: "Karmi，免费策略游戏，支持 Windows 电脑和安卓手机。下载：" },
    es: { b: "Enviarme el enlace", c: "Copiar enlace", k: "Copiado", n: "Karmi funciona en PC con Windows y en móviles Android. Envíate el enlace y descárgalo allí.", w: "¿Usas datos móviles? Guarda el enlace para el wifi", m: "Karmi, un juego de estrategia gratis para PC con Windows y Android. Descárgalo aquí:" },
    ar: { b: "أرسل الرابط لنفسي", c: "نسخ الرابط", k: "تم النسخ", n: "تعمل كارمي على أجهزة ويندوز وهواتف أندرويد. أرسل الرابط إلى نفسك وحمّلها هناك.", w: "تستخدم بيانات الهاتف؟ احفظ الرابط إلى أن تتصل بالواي فاي", m: "كارمي، لعبة استراتيجية مجانية لويندوز وأندرويد. حمّلها من هنا:" },
    fr: { b: "M'envoyer le lien", c: "Copier le lien", k: "Copié", n: "Karmi se joue sur PC Windows et sur téléphone Android. Envoyez-vous le lien et téléchargez le jeu là-bas.", w: "En données mobiles ? Gardez le lien pour le Wi-Fi", m: "Karmi, un jeu de stratégie gratuit pour PC Windows et Android. À télécharger ici :" },
    pt: { b: "Enviar o link para mim", c: "Copiar link", k: "Copiado", n: "Karmi roda em PC com Windows e em celulares Android. Envie o link para você e baixe por lá.", w: "Usando dados móveis? Guarde o link para o Wi-Fi", m: "Karmi, um jogo de estratégia grátis para PC com Windows e Android. Baixe aqui:" },
    ru: { b: "Отправить ссылку себе", c: "Копировать", k: "Скопировано", n: "Karmi работает на ПК с Windows и телефонах Android. Отправь ссылку себе и скачай игру там.", w: "Мобильный интернет? Сохрани ссылку до Wi-Fi", m: "Karmi, бесплатная стратегия для ПК с Windows и Android. Скачать здесь:" },
    de: { b: "Link an mich senden", c: "Link kopieren", k: "Kopiert", n: "Karmi läuft auf Windows-PCs und Android-Handys. Schick dir den Link und lade das Spiel dort herunter.", w: "Mobile Daten? Link für später im WLAN sichern", m: "Karmi, ein kostenloses Strategiespiel für Windows-PC und Android. Hier herunterladen:" },
    ja: { b: "自分にリンクを送る", c: "リンクをコピー", k: "コピー済み", n: "KarmiはWindows PCとAndroidで遊べます。自分にリンクを送って、そちらでダウンロードしてください。", w: "モバイル通信中？リンクを保存してWi-Fiで", m: "Karmi、Windows PCとAndroid向けの無料戦略ゲーム。ダウンロードはこちら：" },
    pl: { b: "Wyślij sobie link", c: "Kopiuj link", k: "Skopiowano", n: "Karmi działa na PC z Windows i telefonach z Androidem. Wyślij sobie link i pobierz grę tam.", w: "Dane komórkowe? Zachowaj link na Wi-Fi", m: "Karmi, darmowa gra strategiczna na PC z Windows i Androida. Pobierz tutaj:" },
    he: { b: "שליחת הקישור אליי", c: "העתקת קישור", k: "הועתק", n: "קארמי עובד על מחשב Windows ועל טלפון אנדרואיד. שלחו לעצמכם את הקישור והורידו משם.", w: "גולשים בלי Wi-Fi? שמרו את הקישור לאחר כך", m: "קארמי, משחק אסטרטגיה חינמי למחשב Windows ולאנדרואיד. להורדה:" }
  };
  var lang = document.documentElement.lang; if (!T[lang]) lang = "en";
  var S = T[lang], url = "https://eccbaby-ux.github.io/karmi/" + lang + "/?src=later-" + lang;
  var css = document.createElement("style");
  css.textContent = ":lang(ja) .latern{word-break:auto-phrase}.later-apple .cta [data-dl]{display:none}.later-apple .cta .gbtn{cursor:pointer;background:none}" +
    ".latern{max-width:460px;margin:14px auto 0;padding-inline:12px;color:#e2d4b6;font-size:16px;line-height:1.55;text-align:center;text-wrap:balance;text-shadow:0 1px 8px #000}" +
    ".laterw{display:block;margin:10px auto 0;padding:10px 12px;border:0;background:none;color:var(--ink);font:500 15px/1.5 var(--body);text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:4px;text-shadow:0 1px 8px #000;text-wrap:balance;cursor:pointer}";
  document.head.appendChild(css);
  if (kind === "apple") document.documentElement.classList.add("later-apple");
  cta.forEach(function (box) {
    var b = document.createElement("button"), t = document.createElement("span"), first = kind === "cell" ? S.w : n.share ? S.b : S.c;
    b.type = "button"; b.setAttribute("aria-live", "polite"); t.textContent = first; b.appendChild(t);
    b.className = kind === "cell" ? "laterw" : "gbtn";
    if (kind === "cell") box.after(b);
    else { var p = document.createElement("p"); p.className = "latern"; p.textContent = S.n; box.appendChild(b); box.after(p); }
    b.addEventListener("click", function () {
      if (n.share) { n.share({ title: "Karmi", text: S.m, url: url }).catch(function () {}); return; }
      function ok() { t.textContent = S.k; setTimeout(function () { t.textContent = first; }, 2000); }
      function old() {
        var a = document.createElement("textarea"); a.readOnly = true; a.style.cssText = "position:fixed;opacity:0"; a.value = url; document.body.appendChild(a); a.select();
        try { if (document.execCommand("copy")) ok(); } catch (e) {} a.remove(); b.focus();
      }
      if (n.clipboard) n.clipboard.writeText(url).then(ok, old); else old();
    });
  });
})();

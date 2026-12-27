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
/* Karmi site: "Call a rival" (invite a friend).
   1. A card in the community section, always there.
   2. A small sheet that opens after a download button is pressed, while the file downloads.
   Every invite link carries ?src=friend-<lang>, so the download counter shows how many people came from a friend.
   Nothing is sent or stored here: the buttons only open the visitor's own app with a ready text, and they choose
   whom to send it to. */
(function () {
  var home = document.querySelector("#community .comm"), dl = document.querySelectorAll("[data-dl]");
  if (!home || !dl.length) return;                       // only on the game page, not on the legal pages
  var lang = document.documentElement.lang || "en";
  // t title · d card text · w sheet title · m the message a friend gets · s share · c copy · k copied · x close
  var T = {
    en: { t: "Call a rival", d: "Karmi is best against someone you know. Send a friend the link. When they have the game, open an online match and give them your code.", w: "While it downloads, call a rival", m: "Found a free strategy game called Karmi. PC and phone play in the same match. Download it and play against me:", s: "Share", c: "Copy link", k: "Copied", x: "Close" },
    zh: { t: "召唤对手", d: "和认识的人对战，Karmi 才最好玩。把链接发给朋友，等对方装好游戏，开一局联机对战，再把房间代码发过去。", w: "下载的同时，召唤一个对手", m: "发现一款免费策略游戏 Karmi，电脑和手机可以在同一局对战。下载来和我打一局：", s: "分享", c: "复制链接", k: "已复制", x: "关闭" },
    es: { t: "Reta a un rival", d: "Karmi se disfruta más contra alguien que conoces. Envíale el enlace a un amigo. Cuando tenga el juego, abre una partida online y dale tu código.", w: "Mientras se descarga, reta a un rival", m: "Encontré un juego de estrategia gratis, Karmi. PC y móvil juegan en la misma partida. Descárgalo y juega contra mí:", s: "Compartir", c: "Copiar enlace", k: "Copiado", x: "Cerrar" },
    ar: { t: "تحدَّ خصمًا", d: "كارمي أمتع أمام شخص تعرفه. أرسل الرابط إلى صديق، وعندما تصبح اللعبة لديه افتح مباراة أونلاين وأعطه الرمز.", w: "أثناء التحميل، تحدَّ خصمًا", m: "وجدت لعبة استراتيجية مجانية اسمها كارمي، والكمبيوتر والهاتف يلعبان في المباراة نفسها. حمّلها والعب ضدي:", s: "مشاركة", c: "نسخ الرابط", k: "تم النسخ", x: "إغلاق" },
    fr: { t: "Défiez un rival", d: "Karmi est encore meilleur contre quelqu'un que vous connaissez. Envoyez le lien à un ami. Quand il a le jeu, ouvrez une partie en ligne et donnez-lui votre code.", w: "Pendant le téléchargement, défiez un rival", m: "J'ai trouvé un jeu de stratégie gratuit, Karmi. PC et téléphone jouent dans la même partie. Télécharge-le et joue contre moi :", s: "Partager", c: "Copier le lien", k: "Copié", x: "Fermer" },
    pt: { t: "Chame um rival", d: "Karmi é melhor contra alguém que você conhece. Envie o link a um amigo. Quando ele tiver o jogo, abra uma partida online e passe o seu código.", w: "Enquanto baixa, chame um rival", m: "Achei um jogo de estratégia grátis, o Karmi. PC e celular jogam na mesma partida. Baixe e jogue contra mim:", s: "Compartilhar", c: "Copiar link", k: "Copiado", x: "Fechar" },
    ru: { t: "Позови соперника", d: "В Karmi интереснее играть против знакомых. Отправь другу ссылку. Когда он установит игру, создай онлайн-матч и дай ему свой код.", w: "Пока идёт загрузка, позови соперника", m: "Есть бесплатная стратегия Karmi: ПК и телефон играют в одном матче. Скачивай и сыграй против меня:", s: "Поделиться", c: "Скопировать ссылку", k: "Скопировано", x: "Закрыть" },
    de: { t: "Fordere einen Rivalen heraus", d: "Karmi macht gegen Bekannte am meisten Spaß. Schick den Link an einen Freund. Sobald das Spiel installiert ist, öffne ein Online-Match und gib deinen Code weiter.", w: "Fordere beim Herunterladen einen Rivalen heraus", m: "Ich habe ein kostenloses Strategiespiel gefunden: Karmi. PC und Handy spielen im selben Match. Lade es herunter und spiel gegen mich:", s: "Teilen", c: "Link kopieren", k: "Kopiert", x: "Schließen" },
    ja: { t: "ライバルを呼ぼう", d: "Karmiは知っている人との対戦がいちばん楽しい。友だちにリンクを送り、相手の準備ができたらオンライン対戦を開いてコードを伝えよう。", w: "ダウンロード中にライバルを呼ぼう", m: "Karmiという無料の戦略ゲームを見つけたよ。PCとスマホが同じ試合で戦える。ダウンロードして対戦しよう：", s: "共有", c: "リンクをコピー", k: "コピーしました", x: "閉じる" },
    pl: { t: "Wezwij rywala", d: "W Karmi najlepiej gra się przeciw komuś znajomemu. Wyślij link. Gdy druga osoba ma już grę, otwórz mecz online i podaj swój kod.", w: "Zanim się pobierze, wezwij rywala", m: "Jest darmowa gra strategiczna Karmi: PC i telefon grają w tym samym meczu. Pobierz i zagraj przeciwko mnie:", s: "Udostępnij", c: "Kopiuj link", k: "Skopiowano", x: "Zamknij" },
    he: { t: "קראו ליריב", d: "הכי כיף לשחק בקארמי מול מישהו שמכירים. שלחו קישור לחבר, וכשהמשחק אצלו פתחו משחק אונליין ותנו לו את הקוד.", w: "עד שזה יורד, קראו ליריב", m: "מצאתי משחק אסטרטגיה חינמי, קארמי. מחשב וטלפון משחקים באותו קרב. להוריד ולשחק נגדי:", s: "שיתוף", c: "העתקת קישור", k: "הועתק", x: "סגירה" }
  };
  var S = T[lang] || T.en;
  var url = "https://eccbaby-ux.github.io/karmi/" + (T[lang] ? lang : "en") + "/?src=friend-" + (T[lang] ? lang : "en");
  var E = encodeURIComponent, both = S.m + " " + url;
  var APPS = {
    WhatsApp: "https://wa.me/?text=" + E(both),
    Telegram: "https://t.me/share/url?url=" + E(url) + "&text=" + E(S.m),
    LINE: "https://line.me/R/share?text=" + E(both)
  };
  var order = lang === "ja" ? ["LINE"] : lang === "zh" ? ["LINE", "WhatsApp", "Telegram"] : ["WhatsApp", "Telegram"];

  var css = document.createElement("style");
  css.textContent =
    ".inv{margin-top:30px;text-align:center;padding:8px 6px}" +
    ".inv h3,.invs h3{font:400 26px var(--display);color:var(--gold-hi);margin:0}" +
    ".inv p{color:var(--muted);max-width:640px;margin:8px auto 0}" +
    ".invb{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:16px}" +
    ".invb a,.invb button{font:600 15px var(--body);min-height:44px;padding:0 18px;display:inline-flex;align-items:center;border-radius:10px;border:1px solid var(--gold-dk);background:var(--wood2);color:var(--ink);cursor:pointer;text-decoration:none}" +
    ".invb a:hover,.invb button:hover{border-color:var(--gold);color:var(--gold-hi)}" +
    ".invs{position:fixed;inset-inline:0;bottom:0;z-index:60;margin:0 auto;max-width:560px;box-sizing:border-box;padding:22px 20px calc(22px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#25180e,#170f09);border:1px solid var(--gold-dk);border-bottom:0;border-radius:16px 16px 0 0;box-shadow:0 -16px 40px rgba(0,0,0,.6);text-align:center}" +
    "@media(max-width:720px){.invs{padding-bottom:calc(84px + env(safe-area-inset-bottom))}}" +   // clears the accessibility button
    ".invs[hidden]{display:none}.invs h3{padding-inline:40px}" +
    ".invx{position:absolute;top:8px;inset-inline-end:8px;width:44px;height:44px;border:0;background:none;color:var(--muted);font-size:26px;line-height:1;cursor:pointer}" +
    ".a11y-contrast .invs,.a11y-contrast .invb a,.a11y-contrast .invb button{background:#000}";
  document.head.appendChild(css);

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text) e.textContent = text;
    return e;
  }
  function buttons() {
    var row = el("div", { "class": "invb" });
    if (navigator.share) {
      var s = el("button", { type: "button" }, S.s);
      s.addEventListener("click", function () { navigator.share({ title: "Karmi", text: S.m, url: url }).catch(function () {}); });
      row.appendChild(s);
    }
    order.forEach(function (n) { row.appendChild(el("a", { href: APPS[n], target: "_blank", rel: "noopener" }, n)); });
    var c = el("button", { type: "button", "aria-live": "polite" }, S.c);
    c.addEventListener("click", function () {
      function ok() { c.textContent = S.k; setTimeout(function () { c.textContent = S.c; }, 2000); }
      function old() {
        var t = el("textarea", { readonly: "", style: "position:fixed;opacity:0" }); t.value = url; document.body.appendChild(t); t.select();
        try { if (document.execCommand("copy")) ok(); } catch (e) {} t.remove(); c.focus();
      }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, old); else old();
    });
    row.appendChild(c);
    return row;
  }

  var card = el("div", { "class": "inv plate", id: "invite" });
  card.appendChild(el("h3", {}, S.t)); card.appendChild(el("p", {}, S.d)); card.appendChild(buttons());
  home.parentNode.insertBefore(card, home);
  home.style.marginTop = "30px";

  var sheet = el("div", { "class": "invs", role: "region", "aria-labelledby": "invs-t", hidden: "" }), from = null;
  var x = el("button", { type: "button", "class": "invx", "aria-label": S.x }, "×");
  sheet.appendChild(x); sheet.appendChild(el("h3", { id: "invs-t" }, S.w)); sheet.appendChild(buttons());
  document.body.appendChild(sheet);
  function close() { if (sheet.hidden) return; sheet.hidden = true; if (from) from.focus({ preventScroll: true }); }
  x.addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  if (location.hash === "#invite-sheet") sheet.hidden = false;   // look at the sheet without pressing a download link (a press is counted)
  // Never touches the download itself: the link works as before, the sheet only opens beside it, once per visit.
  var shown = false;
  dl.forEach(function (a) {
    a.addEventListener("click", function () { if (shown) return; shown = true; from = a; setTimeout(function () { sheet.hidden = false; }, 900); });
  });
})();

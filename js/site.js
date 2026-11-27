/* Karmi site: text (he/en), language toggle, live version, platform hint, community links.
   Elements carry data-i18n="key" (text, or trusted markup when the string has tags), data-i18n-html="key",
   data-i18n-aria="key" (aria-label) and data-i18n-alt="key" (img alt). index.html ships pre-filled in Hebrew
   (tools/prefill.py), so the page reads right before this script runs. */
(function () {
  // Community links: paste each address here when the account exists. An empty one stays "coming soon".
  var LINKS = { discord: "", whatsapp: "", youtube: "" };

  var REPO = "eccbaby-ux/karmi-releases";
  var DL = "https://github.com/" + REPO + "/releases/latest/download/";
  // Baked fallback = release v0.1.0-26112721 (2026-11-27); the live call below replaces it.
  var REL = { name: "0.1.0", code: "26112721", pc: 1205527154, apk: 831557826, date: "2026-11-27" };

  var T = {
    he: {
      "nav.world": "העולם", "nav.trailer": "הסיפור", "nav.download": "הורדה", "nav.install": "התקנה",
      "nav.reqs": "דרישות", "nav.community": "קהילה", "nav.play": "שחקו עכשיו", "lang": "EN", "lang.aria": "English", "alt.shot": "צילום מסך מתוך קארמי",
      "hero.kicker": "אסטרטגיה בזמן אמת · PC ואנדרואיד",
      "hero.title": "קארמי",
      "hero.tag": "פקדו על הגיבור. כבשו את הארץ.",
      "hero.sub": "ארבע ממלכות, ארץ אחת. שחקו מול בוטים או אונליין עם עד ארבעה שחקנים. חינם, ב־11 שפות.",
      "cta.pc": "הורדה למחשב", "cta.android": "הורדה לאנדרואיד", "cta.trailer": "לצפייה בסיפור",
      "ver.label": "גרסה", "ver.build": "בנייה", "ver.updated": "עודכן",
      "ver.auto": "אחרי ההתקנה המשחק מעדכן את עצמו",
      "dl.kicker": "הורדה", "dl.title": "בחרו פלטפורמה",
      "dl.sub": "תמיד הגרסה האחרונה. אותו משחק, אותו עולם, ואפשר לשחק יחד בין מחשב לטלפון.",
      "dl.pc.name": "Windows", "dl.pc.note": "64 ביט · Windows 10 או 11 · קובץ ZIP",
      "dl.android.name": "Android", "dl.android.note": "Android 10 ומעלה · קובץ APK",
      "dl.btn": "הורדה", "dl.qr": "סרקו בטלפון להורדת ה־APK",
      "dl.all": "כל הגרסאות הקודמות",
      "inst.kicker": "התקנה", "inst.title": "שלושה צעדים ואתם בפנים",
      "inst.pc": "Windows", "inst.android": "Android",
      "pc.1.t": "הורידו", "pc.1.d": "הורידו את Karmi_PC.zip (בערך <bdi>1.2 GB</bdi>).",
      "pc.2.t": "חלצו", "pc.2.d": "קליק ימני על הקובץ ← <b>חלץ הכל</b>, לתיקייה חדשה. צריך בערך <bdi>4 GB</bdi> פנויים.",
      "pc.3.t": "הפעילו", "pc.3.d": "הפעילו את <b>Karmi.exe</b>. אם מופיע המסך הכחול של Windows, לחצו <b><bdi>More info</bdi></b> (מידע נוסף) ואז <b><bdi>Run anyway</bdi></b> (הפעל בכל זאת).",
      "an.1.t": "הורידו", "an.1.d": "פתחו את האתר בטלפון והורידו את Karmi.apk (בערך <bdi>830 MB</bdi>, עדיף ב־Wi‑Fi).",
      "an.2.t": "אשרו", "an.2.d": "פתחו את הקובץ. אם הטלפון שואל, אפשרו <b>התקנה ממקור זה</b> לדפדפן או למנהל הקבצים.",
      "an.3.t": "שחקו", "an.3.d": "לחצו <b>התקנה</b> ופתחו את קארמי.",
      "inst.auto": "מעכשיו העדכונים מגיעים מתוך המשחק. לא צריך לחזור לאתר.",
      "inst.why": "למה Windows מזהיר? המשחק עוד לא חתום בתעודה בתשלום, ולכן SmartScreen לא מכיר אותו. הקובץ מגיע ישר מדף ההורדות הרשמי של המשחק.",
      "req.kicker": "דרישות מערכת", "req.title": "על מה זה רץ",
      "req.col.min": "מינימום", "req.col.tested": "נבדק על",
      "req.os": "מערכת", "req.cpu": "מעבד", "req.gpu": "גרפיקה", "req.ram": "זיכרון", "req.disk": "אחסון", "req.net": "רשת",
      "req.pc.os": "64 ביט · Windows 10 או 11", "req.pc.gpu": "כרטיס עם DirectX 11", "req.pc.gpu.t": "NVIDIA RTX 3050 (4 GB)",
      "req.pc.ram": "8 GB", "req.pc.disk": "<bdi>4 GB</bdi> פנויים (הורדה <bdi>1.2 GB</bdi>, אחרי חילוץ <bdi>2.4 GB</bdi>)",
      "req.an.os": "Android 10 ומעלה · ‏64 ביט (ARM64)", "req.an.gpu": "Vulkan או OpenGL ES 3",
      "req.an.ram": "6 GB", "req.an.ram.t": "8 GB ומעלה", "req.an.disk": "<bdi>2 GB</bdi> פנויים",
      "req.an.dev": "Xiaomi 14T · realme GT2 Pro",
      "req.net.v": "אינטרנט למשחק אונליין ולעדכונים", "req.est": "הערכה",
      "req.note": "שורות עם הסימון \"הערכה\" עוד לא נמדדו על מכשירים חלשים. השאר נמדד על הגרסה הנוכחית.",
      "world.kicker": "העולם", "world.title": "ארבע ממלכות. רק אחת תשלוט.",
      "world.sub": "ארבע ממלכות חולקות את דרום קארמי. בחרו ממלכה, הובילו את הגיבור שלה וכבשו שטחים. מי שמחזיק הכי הרבה ארץ מנצח.",
      "k.manibo": "מאניבו", "k.manibo.land": "חוף הזהב · חרב ומגן", "k.manibo.hero": "רובליוס הגדול", "k.manibo.role": "מנהיג השבט הברברי · מייסד מאניבו",
      "k.aramos": "אראמוס", "k.aramos.land": "הר הלבה · פטיש הכאוס", "k.aramos.hero": "גומא הכוהן", "k.aramos.role": "כוהן הכאוס · מנהיג המלחמה של אראמוס",
      "k.sprakdat": "ספרקדט", "k.sprakdat.land": "היערות · קשת וקריסטל", "k.sprakdat.hero": "אטלק מגן הקריסטל", "k.sprakdat.role": "מגן הקריסטל · מנהיג צבא ספרקדט",
      "k.gerka": "גרקא", "k.gerka.land": "הקניונים · גרזן ושריון", "k.gerka.hero": "הגנרל שאבוק", "k.gerka.role": "אדון הגרזן · גנרל גרקא",
      "servi.name": "סרבי הנווד", "servi.d": "משוטט בארץ ומעניק קלף מתנה למי שכובש ראשון את השטח שבו הוא עומד.",
      "feat.1.t": "גיבור וצבא", "feat.1.d": "שולטים בגיבור ישירות, ומפקדים על לוחמים, שומרים ובנאים.",
      "feat.2.t": "כיבוש שטחים", "feat.2.d": "כל שטח נותן כוח לכל הממלכה. בנו חומות, החזיקו את הקו.",
      "feat.3.t": "עד 4 שחקנים", "feat.3.d": "אונליין בין מחשב לטלפון, או מול בוטים בארבע רמות קושי.",
      "feat.4.t": "11 שפות", "feat.4.d": "עברית, אנגלית, ערבית, רוסית, ספרדית, צרפתית, גרמנית ועוד.",
      "trailer.kicker": "הסיפור", "trailer.title": "איך התחילה המלחמה", "trailer.sub": "חץ אחד, שבועה אחת, ארבע ממלכות. 90 שניות.",
      "gal.kicker": "מתוך המשחק", "gal.title": "צילומי מסך",
      "com.kicker": "קהילה", "com.title": "הצטרפו לשבט",
      "com.sub": "מצאו יריבים לקרב, שתפו רגעים מהמשחק וספרו לנו מה לשפר. כל גרסה חדשה נבנית גם ממה שאתם כותבים.",
      "com.discord": "דיסקורד", "com.discord.d": "צ'אט, חיפוש יריבים ודיווח באגים",
      "com.whatsapp": "וואטסאפ", "com.whatsapp.d": "עדכונים על גרסאות חדשות",
      "com.youtube": "יוטיוב", "com.youtube.d": "טריילרים ומדריכים",
      "com.soon": "בקרוב",
      "help.title": "צריכים עזרה בהתקנה?", "help.d": "המשחק לא נפתח, האנטי־וירוס חוסם או הטלפון לא מתקין? כתבו לנו בדיסקורד.",
      "foot.play": "שחקו", "foot.game": "המשחק", "foot.comm": "קהילה",
      "foot.pc": "הורדה למחשב", "foot.android": "הורדה לאנדרואיד", "foot.install": "עזרה בהתקנה", "foot.releases": "כל הגרסאות",
      "foot.world": "העולם", "foot.trailer": "הסיפור", "foot.reqs": "דרישות מערכת",
      "ch.1": "פרק א׳", "ch.2": "פרק ב׳", "ch.3": "פרק ג׳", "ch.4": "פרק ד׳", "ch.5": "פרק ה׳", "ch.6": "פרק ו׳",
      "n.1": "א", "n.2": "ב", "n.3": "ג", "seal.free": "חינם", "cap.oath": "שבועת רובליוס · מתוך סיפור המלחמה",
      "stat.k": "ממלכות", "stat.p": "שחקנים אונליין", "stat.l": "שפות", "stat.b": "רמות קושי לבוטים", "c.land": "ארץ", "c.hero": "גיבור", "dl.or": "או", "scroll": "גללו",
      "foot.copy": "© 2026 קארמי · משחק עצמאי",
      "foot.free": "קארמי הוא משחק חינמי."
    },
    en: {
      "nav.world": "World", "nav.trailer": "Story", "nav.download": "Download", "nav.install": "Install",
      "nav.reqs": "Requirements", "nav.community": "Community", "nav.play": "Play now", "lang": "עב", "lang.aria": "עברית", "alt.shot": "Screenshot from Karmi",
      "hero.kicker": "Real-time strategy · PC & Android",
      "hero.title": "KARMI",
      "hero.tag": "Command your hero. Conquer the land.",
      "hero.sub": "Four kingdoms, one land. Play against bots or online with up to four players. Free, in 11 languages.",
      "cta.pc": "Download for Windows", "cta.android": "Download for Android", "cta.trailer": "Watch the story",
      "ver.label": "Version", "ver.build": "build", "ver.updated": "Updated",
      "ver.auto": "After you install it, the game updates itself",
      "dl.kicker": "Download", "dl.title": "Choose your platform",
      "dl.sub": "Always the latest version. Same game, same world, and PC and phone players can play together.",
      "dl.pc.name": "Windows", "dl.pc.note": "Windows 10 / 11 · 64-bit · ZIP file",
      "dl.android.name": "Android", "dl.android.note": "Android 10 or newer · APK file",
      "dl.btn": "Download", "dl.qr": "Scan with your phone to get the APK",
      "dl.all": "All earlier versions",
      "inst.kicker": "Install", "inst.title": "Three steps and you're in",
      "inst.pc": "Windows", "inst.android": "Android",
      "pc.1.t": "Download", "pc.1.d": "Download Karmi_PC.zip (about 1.2 GB).",
      "pc.2.t": "Extract", "pc.2.d": "Right-click the file → <b>Extract All</b>, into a new folder. You need about 4 GB free.",
      "pc.3.t": "Launch", "pc.3.d": "Run <b>Karmi.exe</b>. If the blue Windows screen appears, click <b>More info</b>, then <b>Run anyway</b>.",
      "an.1.t": "Download", "an.1.d": "Open this site on your phone and download Karmi.apk (about 830 MB, Wi‑Fi is best).",
      "an.2.t": "Allow", "an.2.d": "Open the file. If the phone asks, turn on <b>Allow from this source</b> for your browser or file manager.",
      "an.3.t": "Play", "an.3.d": "Tap <b>Install</b> and open Karmi.",
      "inst.auto": "From now on, updates come from inside the game. You don't need to come back here.",
      "inst.why": "Why does Windows warn you? The game isn't signed with a paid certificate yet, so SmartScreen doesn't know it. The file comes straight from the game's official download page.",
      "req.kicker": "System requirements", "req.title": "What it runs on",
      "req.col.min": "Minimum", "req.col.tested": "Tested on",
      "req.os": "System", "req.cpu": "CPU", "req.gpu": "Graphics", "req.ram": "Memory", "req.disk": "Storage", "req.net": "Network",
      "req.pc.os": "Windows 10 / 11, 64-bit", "req.pc.gpu": "DirectX 11 graphics card", "req.pc.gpu.t": "NVIDIA RTX 3050 (4 GB)",
      "req.pc.ram": "8 GB", "req.pc.disk": "4 GB free (1.2 GB download, 2.4 GB once extracted)",
      "req.an.os": "Android 10 or newer, 64-bit (ARM64)", "req.an.gpu": "Vulkan or OpenGL ES 3",
      "req.an.ram": "6 GB", "req.an.ram.t": "8 GB or more", "req.an.disk": "2 GB free",
      "req.an.dev": "Xiaomi 14T · realme GT2 Pro",
      "req.net.v": "Internet for online play and updates", "req.est": "estimate",
      "req.note": "Rows marked \"estimate\" haven't been measured on low-end devices yet. Everything else is measured on the current version.",
      "world.kicker": "The world", "world.title": "Four kingdoms. Only one will rule.",
      "world.sub": "Four kingdoms share South Karmi. Pick one, lead its hero and take territory. Whoever holds the most land wins.",
      "k.manibo": "Ma'anibo", "k.manibo.land": "Gold Coast · Sword and Shield", "k.manibo.hero": "Rubelyus the Great", "k.manibo.role": "Leader of the Barbarian tribe · founder of Ma'anibo",
      "k.aramos": "Aramos", "k.aramos.land": "Lava Mountain · Hammer of Chaos", "k.aramos.hero": "Gome the Priest", "k.aramos.role": "Priest of Chaos · war leader of Aramos",
      "k.sprakdat": "Sprakdat", "k.sprakdat.land": "The Forests · Bow and Crystal", "k.sprakdat.hero": "Atelk, Crystal Shield", "k.sprakdat.role": "Crystal Shield · army leader of Sprakdat",
      "k.gerka": "Gerka", "k.gerka.land": "The Canyons · Axe and Armor", "k.gerka.hero": "General Shabok", "k.gerka.role": "Lord of the Axe · general of Gerka",
      "servi.name": "Servi the Wanderer", "servi.d": "Roams the land and gives a gift card to whoever first conquers the ground he stands on.",
      "feat.1.t": "Hero and army", "feat.1.d": "Control your hero directly and command warriors, guards and builders.",
      "feat.2.t": "Take territory", "feat.2.d": "Every territory makes the whole kingdom stronger. Build walls, hold the line.",
      "feat.3.t": "Up to 4 players", "feat.3.d": "Online across PC and phone, or against bots at four difficulty levels.",
      "feat.4.t": "11 languages", "feat.4.d": "Hebrew, English, Arabic, Russian, Spanish, French, German and more.",
      "trailer.kicker": "The story", "trailer.title": "How the war began", "trailer.sub": "One arrow, one oath, four kingdoms. 90 seconds.",
      "gal.kicker": "From the game", "gal.title": "Screenshots",
      "com.kicker": "Community", "com.title": "Join the tribe",
      "com.sub": "Find opponents, share moments from your matches and tell us what to improve. Every new version is built partly from what you write.",
      "com.discord": "Discord", "com.discord.d": "Chat, find opponents, report bugs",
      "com.whatsapp": "WhatsApp", "com.whatsapp.d": "News about new versions",
      "com.youtube": "YouTube", "com.youtube.d": "Trailers and guides",
      "com.soon": "Coming soon",
      "help.title": "Need help installing?", "help.d": "Game won't open, antivirus blocks it, or the phone won't install? Ask us on Discord.",
      "foot.play": "Play", "foot.game": "The game", "foot.comm": "Community",
      "foot.pc": "Download for Windows", "foot.android": "Download for Android", "foot.install": "Install help", "foot.releases": "All versions",
      "foot.world": "World", "foot.trailer": "Story", "foot.reqs": "Requirements",
      "ch.1": "Chapter I", "ch.2": "Chapter II", "ch.3": "Chapter III", "ch.4": "Chapter IV", "ch.5": "Chapter V", "ch.6": "Chapter VI",
      "n.1": "I", "n.2": "II", "n.3": "III", "seal.free": "FREE", "cap.oath": "Rubelyus's oath · from the war story",
      "stat.k": "kingdoms", "stat.p": "players online", "stat.l": "languages", "stat.b": "bot difficulty levels", "c.land": "Land", "c.hero": "Hero", "dl.or": "or", "scroll": "Scroll",
      "foot.copy": "© 2026 Karmi · an independent game",
      "foot.free": "Karmi is free to play."
    }
  };

  function gb(n) { return n >= 1e9 ? (n / 1e9).toFixed(2) + " GB" : Math.round(n / 1e6) + " MB"; }
  function getLang() {
    var q = /[?&]lang=(he|en)/.exec(location.search); if (q) return q[1];
    try { var s = localStorage.getItem("karmi.lang"); if (s === "he" || s === "en") return s; } catch (e) {}
    return (navigator.language || "he").slice(0, 2) === "he" ? "he" : (navigator.language || "").slice(0, 2) ? "en" : "he";
  }
  var lang = getLang();

  function fill() {
    var d = T[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach(function (el) { var k = el.getAttribute("data-i18n"); if (d[k] != null) { if (d[k].indexOf("<") >= 0) el.innerHTML = d[k]; else el.textContent = d[k]; } });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) { var k = el.getAttribute("data-i18n-aria"); if (d[k] != null) el.setAttribute("aria-label", d[k]); });
    document.querySelectorAll("[data-i18n-alt]").forEach(function (el) { var k = el.getAttribute("data-i18n-alt"); if (d[k] != null) el.setAttribute("alt", d[k]); });
    document.title = lang === "he" ? "קארמי · Karmi: אסטרטגיה בזמן אמת ל־PC ולאנדרואיד" : "Karmi: real-time strategy for PC and Android";
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) { var k = el.getAttribute("data-i18n-html"); if (d[k] != null) el.innerHTML = d[k]; });
    document.querySelectorAll("video[data-src-he]").forEach(function (v) {
      var src = v.getAttribute("data-src-" + lang); if (v.getAttribute("src") !== src) { v.setAttribute("src", src); }
    });
    document.querySelectorAll("[data-ver]").forEach(function (el) {
      var k = el.getAttribute("data-ver");
      el.textContent = k === "name" ? REL.name : k === "code" ? REL.code : k === "pc" ? gb(REL.pc) : k === "apk" ? gb(REL.apk) : k === "date" ? new Date(REL.date).toLocaleDateString(lang === "he" ? "he-IL" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-lang-toggle]");
    if (b) { lang = lang === "he" ? "en" : "he"; try { localStorage.setItem("karmi.lang", lang); } catch (x) {} fill(); }
    var t = e.target.closest("[data-tab]");
    if (t) {
      var g = t.getAttribute("data-tab-group") || "inst";
      document.querySelectorAll('[data-tab-group="' + g + '"]').forEach(function (x) { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t); });
      document.querySelectorAll('[data-pane-group="' + g + '"]').forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== t.getAttribute("data-tab"); });
    }
  });

  // Fixed always-latest links: the site never needs editing per release.
  document.querySelectorAll("[data-dl]").forEach(function (a) { a.href = DL + (a.getAttribute("data-dl") === "pc" ? "Karmi_PC.zip" : "Karmi.apk"); });
  document.querySelectorAll("[data-releases]").forEach(function (a) { a.href = "https://github.com/" + REPO + "/releases"; });

  Object.keys(LINKS).forEach(function (k) {
    if (!LINKS[k]) return;
    document.querySelectorAll('[data-link="' + k + '"]').forEach(function (a) {
      a.href = LINKS[k]; a.target = "_blank"; a.rel = "noopener";
      var b = a.querySelector("[data-soon]"); if (b) b.remove();
    });
  });

  // Phones see Android first.
  if (/Android/i.test(navigator.userAgent)) document.documentElement.classList.add("is-android");

  fill();

  // Live version. manifest.json has no CORS header on the release CDN, so read the GitHub API (tag v<name>-<code>).
  fetch("https://api.github.com/repos/" + REPO + "/releases/latest").then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.tag_name) return;
    var m = /^v?([\d.]+)-(\d+)$/.exec(j.tag_name); if (m) { REL.name = m[1]; REL.code = m[2]; }
    (j.assets || []).forEach(function (a) { if (a.name === "Karmi_PC.zip") REL.pc = a.size; if (a.name === "Karmi.apk") REL.apk = a.size; });
    if (j.published_at) REL.date = j.published_at;
    fill();
  }).catch(function () {});
})();

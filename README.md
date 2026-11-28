# Karmi website

The download and community site for **Karmi**, a real-time strategy game for Windows and Android.
It's a static page (HTML, CSS and one small script) served by GitHub Pages.

- Downloads always point to the latest release in `eccbaby-ux/karmi-releases`, so nothing here changes per release.
- The version line reads the GitHub API when the page loads. The numbers already in `index.html` are the fallback.
- 11 languages, the same set as the game: עברית, English, العربية, Русский, Deutsch, Español, Français, Português, Polski, 中文 and 日本語.
  The page picks the visitor's browser language, with Hebrew as the fallback. The globe menu opens the chosen language's page and remembers the choice; `?lang=xx` also works.
  The story trailer plays dubbed in the chosen language, and only that language's video loads, only when it plays.

**Community links:** when the Discord, WhatsApp or YouTube account exists, paste its address into `LINKS` at the top of `js/site.js`. The "coming soon" badge goes away by itself.

Each language has its own page, `/<lang>/` (for example `/en/` or `/ja/`). Its text and sharing preview are in that language, so a shared link opens in the language it was shared in. The root `/` sends each visitor to the right one (`?lang=`, then their saved choice, then their browser language, then Hebrew).

Text lives in `js/i18n/<lang>.json`. The game's own names and terms come from its translation tables (`tools/i18n_make.py` in the game repo). After editing text or `index.html`, run `tools/build_pages.py` from the game repo; it rebuilds every language page.

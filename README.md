# Karmi website

The download and community site for **Karmi**, a real-time strategy game for Windows and Android.
It's a static page (HTML, CSS and one small script) served by GitHub Pages.

- Downloads always point to the latest release in `eccbaby-ux/karmi-releases`, so nothing here changes per release.
- The version line reads the GitHub API when the page loads. The numbers already in `index.html` are the fallback.
- 11 languages, the same set as the game, listed largest first: English, 中文, Español, العربية, Français, Português, Русский, Deutsch, 日本語, Polski and עברית.
  The page picks the visitor's browser language, with English as the fallback. The globe menu opens the chosen language's page and remembers the choice; `?lang=xx` also works.
  The game trailer plays with its words in the page's language: `media/trailer-<lang>.mp4` (1080p); English has `media/trailer.mp4` and `media/trailer-720.mp4` (narrow screens).
  The story trailer plays dubbed in the chosen language, and only that language's video loads, only when it plays.

**Community links:** when the Discord or YouTube account exists, paste its address into `LINKS` in `js/site.js`. Its card then appears by itself; while the address is empty nothing is shown.

Each language has its own page, `/<lang>/` (for example `/en/` or `/ja/`). Its text and sharing preview are in that language, so a shared link opens in the language it was shared in. The root `/` sends each visitor to the right one (`?lang=`, then their saved choice, then their browser language, then English).

Text lives in `js/i18n/<lang>.json`. The game's own names and terms come from its translation tables (`tools/i18n_make.py` in the game repo). After editing text or `index.html`, run `tools/build_pages.py` from the game repo; it rebuilds every language page.

**Accessibility** (WCAG 2.1 AA): skip link, landmarks, real tabs, a link-list language menu, picture descriptions, captions and readable text for the story film (`media/captions/`, made by `tools/make_captions.py`), contrast-checked colours, and an accessibility menu (text size, high contrast, underlined links, plain font, no animation; `js/site.js`). Each language has a statement page, `/<lang>/accessibility.html`, linked in the footer and the menu. Texts: `tools/a11y_strings.py`. Reports go to this repository's Issues.

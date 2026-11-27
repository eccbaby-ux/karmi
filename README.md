# Karmi website

The download and community site for **Karmi**, a real-time strategy game for Windows and Android.
It's a static page (HTML, CSS and one small script) served by GitHub Pages.

- Downloads always point to the latest release in `eccbaby-ux/karmi-releases`, so nothing here changes per release.
- The version line reads the GitHub API when the page loads. The numbers already in `index.html` are the fallback.
- Hebrew is the default; the EN button switches to English (and `?lang=en` forces it).

**Community links:** when the Discord, WhatsApp or YouTube account exists, paste its address into `LINKS` at the top of `js/site.js`. The "coming soon" badge goes away by itself.

Text lives in `js/site.js` (`he` and `en`). After editing the Hebrew text, run `tools/prefill.py` from the game repo so `index.html` matches.

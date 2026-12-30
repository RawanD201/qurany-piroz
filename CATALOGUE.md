# The app's catalogue (/catalogue/)

Every feature of the Qurany Piroz app for iPhone and iPad, one by one and with pictures, down to each row of its Settings page.
The home page links to it under the app's description (`index.catalogue` in `/i18n.js` and `/i18n/`).

- **What it lists:** `scripts/catalogue/content.py`, in the page's own order. A feature is one line: its wording, its
  pictures and its options.
- **Wording:** the app's own, taken from its `Localizable.strings`, so the page speaks the app's 22 languages in the
  app's own words. The few texts the app does not have are in `scripts/catalogue/own.json`, in all 22.
- **Nothing left out:** the build stops if a step of the app's guide (`TutorialCatalog.swift`) is neither listed nor
  named in `LEFT_OUT`, if a text is missing, or if a picture is.
- **Rebuilding:**
  - `python3 scripts/build-catalogue.py` writes the page again.
  - `--app <the app's project folder>` first takes the wording and the list of the guide's steps again. Do this when
    the app gains a feature; the build then names what has no line yet.
  - `--shots <folder of PNG screenshots>` first makes the pictures again (needs `cwebp`). A picture's name is its file
    name in `content.py`.
- **Pictures:** WebP, 828 px wide in `catalogue/images/` and 414 px in `catalogue/thumbs/`, twice that for one taken
  sideways. They were taken in the iOS simulator (iPhone 17; `ipad` and `right-click` on an iPad Pro) with the app in
  Central Kurdish; no reader's name or comment is in them.
- **Without a picture:** the Mac, its size setting, Android and Windows, progress in tajweed, the notice before a
  picture is sent to the world map, and the maker's messages. Each needs another device or a real reader's data.
- **`moon-eclipse`** was taken with the simulator on UTC: east of Greenwich the app marks a lunar eclipse a day late
  (`EclipseCalculator` compares UTC days with a local midnight).
- **Languages:** the page is written in Central Kurdish; `catalogue.js` puts in `/catalogue/i18n/<code>.json` for
  every other language, when `/i18n.js` says so.
- **Headers:** `vercel.json` gives `/catalogue/` the same security headers as `/hevi/`, and a week of caching for its
  pictures.

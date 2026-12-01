# The Hevi dictionary (/hevi/)

The home page's "فەرهەنگی ڕیشەناسیی هێڤی" card, the first in the list, opens the Qur'anic root
dictionary «فەرهەنگی هێڤی» by ئەلەند کاوە عەلی: every finished volume, and a search over all of it.
The dictionary is written letter by letter, so this page grows with it.

- **Source:** the dictionary is kept outside this repository, in
  `~/Documents/AI and Books/My Books/Religious Ones/Redesigned/فەرهەنگی هێڤی/`: the books
  (`فەرهەنگی هێڤی - بەرگی <n>.html` and `.pdf`) and, in its hidden `.سەرچاوەکان/` folder, the
  entries and the builder. Its own hand-off brief (`پرۆمپتی بەردەوامبوون.md`) explains how the
  books are made.
- **Updating:** after new roots or volumes are delivered there, run
  `python3 scripts/build-hevi.py` (`--sources <path to .سەرچاوەکان>` if it is elsewhere,
  `--delivered` to take each volume from `hevi/delivered_v<n>.html` instead of the book files).
  It rewrites everything under `hevi/` except `hevi/index.html`:
  - `hevi/v<n>/index.html`: each volume as the book's own HTML, minus the in-page editor (it saves
    only next to the book on the author's Mac), plus a small script that opens the book at a root
    (`/hevi/v<n>/#r-<root number>`, after the book has laid itself out) and a link back to the search.
  - `hevi/data/roots.json`: one row per root (number, root, letter, volume, short meanings,
    section headings, the Qur'anic word forms, the Qur'an count) and the list of volumes and letters.
  - `hevi/data/text-<n>.json`: the plain text of every root of volume n, for the full-text search.
  The script stops if a volume's HTML lacks any of its roots (rebuild the books first).
- **The page:** `hevi/index.html` is written by hand and only reads `data/`. The root list loads
  at once (about 0.5 MB); the article texts (about 8 MB, much less compressed) are fetched the
  first time a search needs them. The search ignores vowel marks, kashida, hamza seats, Hebrew and
  Syriac pointing, and the Kurdish/Arabic letter pairs (ی/ي، ک/ك، ە/ه/ة، ڕ/ر، ڵ/ل، ۆ/و، ێ/ي); it
  can be narrowed to roots and Qur'anic words, meanings and headings, or the article text, and to
  one letter; `"…"` or «…» searches a phrase. The query is kept in the URL (`?q=…&s=…&l=…`) and
  for the session, so the volumes' back link returns to the same results.
- **Language:** the page is in Central Kurdish only, like the dictionary. The home-page card is
  translated into the site's languages (`index.hevi`, `index.heviNote`); Syriac (`syr`, `syc`)
  falls back to the Kurdish title.
- **PDFs:** the volumes' PDFs (about 23 MB each) are not part of the site.
- **Headers:** `vercel.json` gives `/hevi/` the same security headers as `/album/`, and an hour of
  caching for its data.

# The Hevi dictionary (/hevi/)

The home page's "فەرهەنگی ڕیشەناسیی هێڤی" button, the first of the site's sections, opens the Qur'anic root
dictionary «فەرهەنگی هێڤی» by ئەلەند کاوە عەلی as a website: a search page, and one article per root.
The dictionary is written letter by letter, so this section grows with it. The books themselves
(the paged HTML volumes and their PDFs) are not published here.

- **Source:** the dictionary is kept outside this repository, in
  `~/Documents/AI and Books/My Books/Religious Ones/Redesigned/فەرهەنگی هێڤی/`: the books
  (`فەرهەنگی هێڤی - بەرگی <n>.html`) and, in its hidden `.سەرچاوەکان/` folder, the entries and the
  builder. Its own hand-off brief (`پرۆمپتی بەردەوامبوون.md`) explains how the books are made.
- **Updating:** after new roots are delivered there, run `python3 scripts/build-hevi.py`
  (`--sources <path to .سەرچاوەکان>` if it is elsewhere, `--delivered` to read each volume from
  `hevi/delivered_v<n>.html` instead of the book files). It rewrites everything under `hevi/` except
  `hevi/index.html` and `hevi/assets/`, and stops if a root is missing from the volumes (rebuild the
  books first):
  - `hevi/<root>/index.html`, one article per root (`/hevi/ذكر/`). The text is the finished text the
    dictionary's builder put in the volumes, so an article says exactly what the book says, including
    edits made in the book's page editor: the meanings, the Qur'an box, the sections (with a table of
    contents), the quotations with their Kurdish meanings and sources, the verses, the pictures, and
    the sources as numbered notes (hover a number to read its note). The book's «وتاری «…»» pointers
    become links to the other articles, and each article links to the previous and next root.
  - `hevi/data/roots.json`: one row per root for the search page (number, root, letter, volume,
    short meanings, section headings, the Qur'anic word forms, the Qur'an count).
  - `hevi/data/text-<n>.json`: the plain text of the roots of volume n, for the full-text search.
  Pages it wrote before for roots that are no longer there are removed (it only removes pages that
  carry its `generator` mark).
- **No mark before «و»:** `waw()` in the script takes out a comma before the conjunction «و» in the Kurdish text, and
  after a mark that must stay (؛ … ؟ !) goes on with «هەروەها»; `WAW` holds the places worded by hand. Arabic
  quotations keep theirs. The books may still have these marks, so here an article can differ from the book. It also writes
  «چیڕۆک» with ڕ, as the whole site does.
- **Search page:** `hevi/index.html` is written by hand and only reads `data/`. The root list loads
  at once (about 0.5 MB); the article texts (about 8 MB, much less compressed) are fetched the first
  time a search needs them. The search ignores vowel marks, kashida, hamza seats, Hebrew and Syriac
  pointing, and the Kurdish/Arabic letter pairs (ی/ي، ک/ك، ە/ه/ة، ڕ/ر، ڵ/ل، ۆ/و، ێ/ي); it can be
  narrowed to roots and Qur'anic words, meanings and headings, or the article text, and to one letter;
  `"…"` or «…» searches a phrase. The query is kept in the URL (`?q=…&s=…&l=…`) and for the session.
  `/hevi/?l=ذ` with no query lists one letter's roots (the articles' breadcrumb uses it).
- **Dropdowns:** beside the search scopes, a letter dropdown (each letter with its count of roots) sets
  the letter, and a roots dropdown opens the article of the root picked: it lists the chosen letter's
  roots, or every root under its letter. Where the arrow keys or typing change a closed dropdown at
  once (Windows, Firefox), the roots dropdown waits for Enter instead of leaving the page.
- **Introductory topics:** above the index of roots, «سەرەتایەک بۆ ڕیشەناسی» holds five small folded
  sections (`<details>`), written by hand in `hevi/index.html`: «ڕیشەناسی چییە؟» (`#etymology`),
  «گرنگیی ڕیشەناسی» (`#importance`), «مێژووی ڕیشەناسی» (`#history`), «زمانە سامییەکان» (`#semitic`)
  and «مێژوو و بنەچەی زمانی عەرەبی» (`#arabic`). They follow the disputes' adversarial method: the
  strongest case of each side, then each claim with a verdict badge in the disputes' colours
  (سەلمێنراوە، ئەگەری هەیە، ناسەلمێنرێت، ڕەتکراوەتەوە), then the sources. An address with one of those
  ids (`/hevi/#semitic`) opens that topic and does not bring back the session's last search. The topics
  hide while a search or a letter is shown.
- **Articles opened from the search** get the query (`/hevi/ذكر/?q=نێر`): `hevi/assets/article.js`
  marks the words in the article, shows the first, and a small bar steps through the rest.
  `hevi/assets/article.css` is the articles' shared style.
- **Folding:** `hevi/assets/article.js` also folds each article, as on the disputes articles: every `h2`
  of the body becomes a button over the text under it, and the notes fold under their heading. All start
  closed; the folded headings replace the table of contents, and a button above them opens or closes all
  the sections. A link or an address into a folded part (`#s3`, `#n-2`, a note's «↩») opens it first, and
  so does stepping to a search match. Closed parts are `hidden="until-found"`, so Chrome's find in page
  searches them; printing opens everything; without JavaScript nothing folds. The script folds only when
  `article.css` sets `--hevi-fold: 1`, so a browser holding an older copy of the style (the site lets
  browsers keep these files for four hours) never gets folded sections without their look.
- **Fonts:** Vazirmatn as on the rest of the site, and Amiri Quran (`fonts/amiri-quran/`, OFL; see
  ASSETS_LICENSES.md) for the Qur'anic verses. The pictures are hot-linked from Wikimedia Commons, as
  in the books; their credits are among each article's notes.
- **Language:** the section is in Central Kurdish only, like the dictionary. The home-page button is
  translated into the site's languages (`index.hevi`, `index.heviNote`); Syriac (`syr`, `syc`) falls
  back to the Kurdish title.
- **Headers:** `vercel.json` gives `/hevi/` the same security headers as `/album/`, and an hour of
  caching for its data.
- **In the two apps:** the word sheet of the iOS app (Swift) and of the Flutter app has a segment
  «ڕوونکردنەوەی پتر» that shows these articles offline, with the same folding. They read a pack built
  from the pages here: `python3 scripts/build-hevi-app-pack.py OUT.db [OUT2.db …]` writes
  `HeviArticles.db` (table `articles`: each root's `<main>`, raw-DEFLATE compressed; `aliases`; `meta`,
  which also carries the app style and script from `scripts/hevi-app/`). Links to other roots become
  `hevi-root:<root>`, which the apps open themselves. After the dictionary changes, rebuild the pack
  into both apps: the iOS app's `Files/Database and Related/Main DB/HeviArticles.db` and the Flutter
  app's `assets/db/HeviArticles.db`, then rebuild the apps. The pictures stay online-only; an article
  drops a picture that cannot load.
- **The data is for the site's own pages:** the first redirects of `vercel.json` give `hevi/data/`, `mosques/data/`,
  `catalogue/i18n/` and the `.dat` files of `mushaf/data/` only to a request that a page of this site makes
  (`Sec-Fetch-Site: same-origin`, or this site as the referrer in older browsers) or a search engine; anyone else is sent
  to the page itself. Programs that copy whole websites, known by the name they give (HTTrack, SiteSucker, wget, curl …),
  are sent to `/privacy`, so a check with curl needs another `-A`. That rule leaves out the files that Cloudflare keeps
  (pictures, scripts, styles): a redirect must never be kept in their place. `node haram-src/scripts/serve-site.mjs`
  follows the same rules. They stop the easy ways only: what a browser can show, a person who knows how can copy.

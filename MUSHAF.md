# The reader's own mushaf (/mushaf/)

A page that makes the Quran as a book, as a PDF or for Word, the way its reader wants it, and shows it while it is being
chosen. The home page has a button of its own for it, drawn as a جامانە band (`index.mushaf` and `index.mushafNote`).

- **Made in the browser:** nothing is made or kept on a server. `mushaf/book/worker.js` lays the whole book at every
  change (about a tenth of a second on a Mac) and draws one page of it; the button makes the file from the same pages.
- **What can be chosen:** the text alone, Hevi beneath each ayah, or Hevi beside it; his hard words as footnotes; the
  sections' titles, with their rule under them or over them; one volume or three; the readings as وەسڵ or وەقف or none, in Kurdish letters or with the Arabic
  ones, in any colour; A5, B5, A4 or A3; four font sizes; five spaces (between
  the lines of each text, between an ayah and what it says, from one ayah to the next, and from a section's title to its
  ayah); how the lines of each text stand; whether the rule between the two columns runs down the whole page or stops at each ayah; the app's nine
  bands and fourteen page frames.
- **Three volumes:** surahs 1–9, 10–29 and 30–114 (`VOLUMES` in `book.js`), whole surahs and a third of the text each.
  Each is a file of its own with its own cover, index and page numbers.
- **Where a surah begins:** the band with «سوورەتی "…"», and under it its number, meaning, ayat and city, parted with an em
  dash. The line over the other pages is not on that one, and a band at the head of its page is as far from the frame as
  at its sides (`crown`). In Word the head of a page is the same in all of a section, so there a white box, set with the
  surah's name, lies over it (`veil` in `word.js`), and only the first surah's band is that near to the frame: nobody knows
  before Word lays the pages which of the others come to the head of one.
- **Before the surahs:** the cover, whose the book is (nobody may sell it or trade in it without its owner's leave), then
  «پێشەکی», «سپاسنامە» and «ژیاننامەی نووسەر» word for word from `AboutHevi` in Hevi's database, how the book is to be read,
  and the index. In a set of three the writer's own texts are in the first volume only. None of it can be switched off.
- **The pieces of `mushaf/book/`** (ES modules, nothing from elsewhere):
  - `book.js`: the choices, the measures that follow from them, and the words.
  - `layout.js`: words into lines, lines onto pages, each note at the foot of its word's page.
  - `pdf.js`, `draw.js`: the same pages as a PDF and on a canvas. `word.js`: the book for Word, which lays its own pages.
    In Word a reading is one letter of a font made for the book, set after its word and without a width of its own, so that no
    line end can part the two; the writer's own texts are not justified there, as some programs stretch the letters to do it.
  - `art.js`: the bands and the frames, from the app's own numbers; six bands are the app's pictures (`PRINTED`), put in
    `data/` by `scripts/mushaf/bands.py`. `ttf.js`, `zip.js`: fonts and the .docx itself.
- **After a change to any file in `/mushaf/`** except `index.html`: raise the number in `/mushaf/v1/` in `index.html`.
  Browsers keep those files for a year, and `vercel.json` sends every number to the same files.
- **The data:** `scripts/mushaf/data.py` writes `mushaf/data/` and `mushaf/fonts/` from Hevi's database and the app's
  reading tables; each word is shaped there once, so the browser needs no shaper. Run it when Hevi's text changes.
  The two `.dat` files are packed and mixed (`pack` there, `unpack` in `book.js`), and the site gives them to its own pages
  only (see «The data is for the site's own pages» in HEVI.md). Both make copying harder; neither makes it impossible.
  The Kurdish of the book's first pages is in `scripts/mushaf/front.py`.
- **Without the page:** `node scripts/mushaf/make.mjs OUT.pdf '{"kind":"beneath","paper":"a5"}' 1,2:1-22` makes the same
  book, or a part of it (`.docx` too, which needs `rsvg-convert`).
- **Fonts:** the Uthmanic face is King Fahd Complex's and is embedded whole and unchanged. The readings are drawn from
  Vazirmatn (OFL).
- **Browsers:** needs OffscreenCanvas and CompressionStream (Safari 16.4, Chrome 80, Firefox 113); older ones are told so.

# The groups (/sects/) and the shared points (/common/)

Two buttons of the home page's «بەشەکانی ماڵپەڕەکە» panel, after the disputes:

- **«مەزهەبەکان» → `/sects/`**: the schools, sects, churches and movements of Islam, Judaism and
  Christianity, living and extinct. The list holds every name; clicking one opens its card.
  `/sects/#its-id` and `/common/#its-id` open a card directly, so a card can be shared.
- **«هاوبەشەکان» → `/common/`**: what the Qur'an shares with the Torah, the Prophets and Psalms, the
  gospels (canonical and not), the Mishnah, the Talmud, the midrash and other old books. Two lists go
  with it: `/common/gospels/` (every known gospel) and `/common/books/`.

Central Kurdish only. Everything is plain HTML made by a script; no page is edited by hand.

## Evidence

Every sentence carries at least one source and the exact words of that source that support it. On the
page they are the small numbers after a sentence: each opens the source with those words highlighted
(`#:~:text=`), or the plain page where that does not work (quran.com, Sefaria, sunnah.com, PDFs).

```json
{"t": "the Kurdish sentence", "e": [["source key", "exact words on that page"]]}
```

- A number or a year in a sentence has to be in the quoted words.
- Where the sources disagree, the sentence says who says what. A group is described by what it says of
  itself, and what its opponents said of it is marked as theirs.
- `/common/` always says what is different as well as what is shared, and dates the text when scholars
  date it, because some of these texts are later than the Qur'an.
- «هەموو» has a limit: Christianity alone has tens of thousands of registered denominations. The list has
  the groups that could be documented; the page says so.

## Hadiths

Hadiths stand beside the Qur'an in the shared points (`"book": "hadith"`). Al-Bukhari and Muslim come first; of the other
collections, those graded sahih or hasan. A weak one is used only where the likeness is remarkable, and the card says so.
`python3 -B scripts/faiths/grade.py scripts/faiths/data/common-*.json` writes the grade of each beside it, with the names of the scholars,
from the open hadith-api dataset. Where only the quoted words of a hadith are graded differently, `HAND` in grade.py says so. A hadith cited from anywhere else than sunnah.com needs its `grade` written by hand, as the cited page
gives it. What a Companion or a tafsir tells is not a hadith of the Prophet and has a book of its own, `athar`.
Files with `"kind": "common-add"` add texts and claims to a point of another file with the same `id`.

## Explained words

A word with a dotted line under it opens a small window that says what it means, with its source. The first time
it comes in a card, `build-faiths.py` marks:

- the words of `scripts/faiths/data/glossary.json` (people, places, books, events, ideas). Each has `forms` (the
  spellings, without endings), `about` (claims with evidence, like everywhere else) and `cls`. `bare` keeps the word
  from being met before an ezafe («پۆڵسی سومەیساتی» is another Paul). `in` and `out` limit it to groups whose id begins
  so («ئەشعەری» is the author in the early sects, the school elsewhere). `/sects/words/` shows them all.
- the names of the other groups; the window shows the first lines of their card and a link to it.

The window is filled from those same pages, so the words also work as plain links where the script does not run.
A group whose name is an everyday word as well («سلێمانی», «نووسەران») goes into `NOT_A_TERM` in `words.py`. After a
change, run the build with `--terms`: it says how often each word was marked, and which were never met.

## Files

| Path | What it is |
|------|------------|
| `scripts/faiths/data/*.json` | the content, one file per field; `kind` is `sects`, `common`, `common-add`, `gospels`, `books` or `glossary` |
| `scripts/faiths/words.py` | the words of the interface, the names and order of the groups, categories and books |
| `scripts/build-faiths.py` | makes `sects/` and `common/` from the two above |
| `scripts/faiths/verify.py` | checks the content: every quoted phrase is on its page, links, fields, spelling |
| `scripts/faiths/fetch.py` | downloads a page politely, once, into `.cache/faiths/` (not in git) |
| `faiths/faiths.css`, `faiths/faiths.js` | the design, the search, the filters and the cards; on top of `fiqh/` (see DIVORCE.md) |

## Changing something

```bash
python3 -B scripts/faiths/verify.py scripts/faiths/data/*.json   # ERRORS must be 0
python3 -B scripts/build-faiths.py
```

The first run downloads every cited page again and takes long. After changing `faiths.css` or `faiths.js`,
change `V` in `build-faiths.py`. The build stops when a group, category or book has no name in `words.py`,
and it only deletes pages it made itself.

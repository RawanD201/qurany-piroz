# The preservation of the Qur'an (/preservation/)

The home page's button «پاراستن» leads to `/preservation/`, «پاراستنی قورئان»: what preservation means, how the
Qur'an was preserved, what the oldest manuscripts show, and whether it is really preserved. One page, in Central
Kurdish only, in the design of `/divorce/` and `/inheritance/` (`fiqh/pages.css`, `fiqh/fold.js`).

## What the page keeps apart

- **What history can test and what is belief.** «ئایا بەڕاستی پارێزراوە؟» asks four questions with four different
  answers: the text since about 700 (proven), since 'Uthman's copies about 650 (strong evidence, which Shoemaker
  disputes), from the Prophet to those copies (reports, no manuscript that is surely of those years), and that God
  Himself preserves it (belief). Do not merge them into one «yes».
- **The hard questions stay in**: the lower text of Sanaa, Ibn Mas'ud, the verses said to be withdrawn, the burning
  of the other copies, the differences between the cities, Hafs and Warsh, the Shia. So do weak arguments of both sides.
- Long treatments are elsewhere: `/disputes/quran-compilation/` and `/disputes/hafs-warsh/`. Keep the page in agreement
  with them.

## Evidence

In `scripts/preservation/content.py` the evidence stands right after the words it supports: `[[source|exact phrase]]`.
On the page it is a small number that opens the source list, where the phrase is quoted and linked. `--check` looks for
every phrase on its source's page; a phrase is 25 words at most, and shorter from anything under copyright.

## Files

| Path | What it is |
|------|------------|
| `scripts/preservation/content.py` | all the text, the sources, the chart's numbers and the places on the maps |
| `scripts/build-preservation.py` | makes `preservation/index.html`; `--check` checks the evidence |
| `scripts/sourced_page.py` | what it shares with `/scriptures/`: notes, sources, pictures, maps, the frame, the check |
| `scripts/preservation/make-land.py`, `land.json` | the coastlines of the maps of both pages, from Natural Earth |
| `preservation/preservation.css`, `.js` | the diagrams, the maps, and the picture that opens over the page |
| `preservation/img/` | the pictures; licences in `ASSETS_LICENSES.md` |

After a change: `python3 -B scripts/build-preservation.py && python3 -B scripts/build-preservation.py --check`, and the
Kurdish linter. When the CSS or JS changes, change `V` in the build script as well.

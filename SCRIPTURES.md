# How much the Torah and the Gospels have changed (/scriptures/)

The home page's button «تەورات و ئینجیل» leads to `/scriptures/`, «تەورات و ئینجیل چەندە گۆڕاون؟»: how much the books of
Judaism and Christianity have changed, what became what, and how far each can be trusted. One page, in Central Kurdish
only, in the design of `/preservation/`, whose styles and script it uses.

## What the page keeps apart

- **Two kinds of trust.** The text since the oldest manuscripts («دەق») and the author and origin («سەرەتا»). A book can
  be strong in the first and weak in the second, as the Torah is. The grades are this page's own judgement, and the page
  says so; the reasons stand under each book.
- **What a manuscript can show and what is belief.** «کەواتە، جێی متمانەن؟» asks four questions, from «the same text as
  the old manuscripts» (yes) to «word for word from Moses, Jesus or God» (history cannot show it). Do not merge them.
- **Disputed examples are called disputed**: Mount Gerizim or Ebal (the fragment that would settle it may be a forgery),
  the sweat like blood in Luke 22, and Abraham standing before God, where no manuscript has the «older» words.
- The Qur'an stands in the same table and on the same chart, with its own open question.
- It must agree with `/disputes/tahrif/` (the verses and the Muslim scholars at length) and with `/preservation/`.

## Evidence

As on `/preservation/`: in `scripts/scriptures/content.py` each `[[source|exact phrase]]` stands right after the words it
supports, and `--check` looks for every phrase on its source's page. Much of it is Wikipedia; Britannica and several
others refuse automatic reading. Hebrew and Greek verses are put into Kurdish from English, and shortened.

## Files

| Path | What it is |
|------|------------|
| `scripts/scriptures/content.py` | all the text, the sources, the numbers of the charts and the places on the maps |
| `scripts/build-scriptures.py` | makes `scriptures/index.html`; `--check` checks the evidence |
| `scripts/sourced_page.py` | what it shares with `/preservation/`: notes, sources, pictures, maps, the frame, the check |
| `scripts/scriptures/land.json` | the coastlines, made by `scripts/preservation/make-land.py` |
| `scriptures/scriptures.css` | the bars, the timeline, the table of books, the before and after |
| `scriptures/img/` | the pictures; licences in `ASSETS_LICENSES.md` |

After a change: `python3 -B scripts/build-scriptures.py && python3 -B scripts/build-scriptures.py --check`, and the Kurdish
linter. After a change to `sourced_page.py`, build `/preservation/` too. When the CSS changes, change `V`.

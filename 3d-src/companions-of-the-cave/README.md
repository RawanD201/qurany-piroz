# The Companions of the Cave

An interactive 3D experience based on the account of the People of the Cave in
the Quran, **Surah Al-Kahf 18:9–26**: the young men's faith, their retreat to
the cave, their sleep under God's protection, the passage of an extraordinary
period of time, their awakening, and how their story became known — with the
Quranic discussion of their number (18:22) and the duration of their stay
(18:25–26).

Route: **`/companions-of-the-cave/`** · Vite + TypeScript + Three.js (WebGL 2) ·
no runtime services, no API keys.

## What you can do

* **Guided account** — six chapters with narration, key verses (Arabic +
  English) and directed camera shots:
  1. The young men and their faith (18:9, 18:13–15)
  2. The retreat to the cave (18:10, 18:16)
  3. Sleep and protection in the cave (18:11, 18:17–18)
  4. The passage of time (18:11–12, 18:19, 18:25–26) — split view, inside vs outside
  5. The awakening (18:19–20)
  6. Made known: their number and the duration (18:21–26)
* **Free exploration** — walk the terrace, the cave (passage, chamber, cleft)
  and the mountain path down to the city; viewpoints; clickable points of
  interest (cave entrance, sleepers, cleft, dog, sunlight, timeline, the old
  tree, path, city, valley) and a *Places & topics* list (number, duration,
  al-Raqīm, the coin, proposed locations, …). Rock, houses, trees, bushes and
  boulders stop the visitor and every camera, each as large as it is in the
  year that is shown (`controls/Collision.ts`, `controls/solid/`).
* **Timeline** — scrub or play the 309 years by *days*, *seasons* or
  *centuries*; **compare inside and outside** side by side (top/bottom in
  portrait). Days and seasons are averaged when time runs fast, so nothing
  flickers.
* **Read without 3D** — the whole account as text with every verse and a
  simple timeline; also the fallback when WebGL 2 is unavailable.

Shortcuts: T timeline · X compare · Space pause · N/B next/previous · R replay
· V verses · C chapters · M mute · H help · P menu.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Content principles

* The Quran is the primary source. Every statement is labelled **Quranic
  statement** (with references), **Interpretation**, **Later sources** or
  **Artistic reconstruction**. Quotations are verbatim Pickthall (1930) and
  checked by tests.
* **No number is shown**: the travelling group and the draped forms of the
  sleepers are deliberately indistinct (18:22: “My Lord is Best Aware of their
  number”).
* No names, place, date or identities are invented; proposed sites (Ephesus,
  near Amman, …) appear only as *later sources*, never as established.
* The sleepers are peaceful, faceless, draped forms, never shown closely; a
  respectful distance is kept in free exploration. The faint light near them is
  labelled as **artistic lighting**, not a Quranic statement.
* The time-lapse is labelled as an **artistic visualisation**, not a
  measurement of time or of what the sleepers experienced.

See [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md).

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, chapter narration, information panels, timeline and split-screen compare labels,
the 18:22 and 18:25 cards, viewpoints and the *Read without 3D* text version are translated;
Kurdish and Arabic are laid out right to left with the Vazirmatn font and Arabic-Indic digits.
The four labels (Quranic statement / Interpretation / Later sources / Artistic reconstruction)
are kept in every language, no number of sleepers is shown, and proposed sites stay qualified.

| Language | Verses shown with | Quotes in the narration |
| --- | --- | --- |
| English | Pickthall (1930) | “…” verbatim Pickthall |
| کوردی | وەرگێڕانی هێڤی — the Hevi translation by Aland Kawa Ali Ahmad (used with the translator's permission) | «…» verbatim Hevi |
| العربية | the verse itself, with al-Tafsir al-Muyassar labelled as tafsir (shown once for verses it explains together) | ﴿…﴾ from the Quran text |

The language comes from `?lang=en|ckb|ar`, then the visitor's earlier choice (stored in this
browser and shared with the other simulations on the site), then the browser's languages. The
picker is on the intro screen and in Settings; choosing a language reloads the page.

The Kurdish and Arabic verse texts are generated for exactly the bundled verses by
`node scripts/fetch-locale-quran.mjs [--db path/to/E_Hevi.db]` (default `~/Downloads/E_Hevi.db`;
al-Muyassar is downloaded from Tanzil and cached in `.quran-cache/`). `tests/locales.test.ts`
checks that every locale is complete, keeps the classifications and references of the English
text, quotes the verses verbatim, shows no number of sleepers outside the 18:22 claims, invents
no names and qualifies every proposed site.

## Development

```bash
npm ci
npm run dev          # http://localhost:5272/companions-of-the-cave/
npm run check        # type-check, lint, unit tests, content validation
npm run build        # production build in dist/
npm run preview      # http://localhost:4272/companions-of-the-cave/
npm run quran:verify # re-check the bundled verses against Quran.com and AlQuran.cloud
npm run build:standalone   # single-file copy in ../standalone/companions-of-the-cave/
```

## Documentation

* [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — modules, the cave's distance field, lighting, time model
* [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md) — verses, translation, classification, what is reconstructed
* [docs/ASSETS-AND-LICENSES.md](docs/ASSETS-AND-LICENSES.md) — dependencies and licences (everything else is generated in code)
* [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — build options, server headers, CSP
* [docs/IMPLEMENTATION-REPORT.md](docs/IMPLEMENTATION-REPORT.md) — what was built and how it was tested

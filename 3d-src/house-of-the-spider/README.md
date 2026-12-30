# The Spider’s House — a Quranic 3D experience

An interactive, real-time 3D experience of the likeness in **Quran 29:41**
(Al-ʿAnkabut): “The likeness of those who choose other patrons than Allah is as
the likeness of the spider when she taketh unto herself a house, and lo! the
frailest of all houses is the spider's house, if they but knew.” A corner of a
garden at the scale of a spider: an orb web spun thread by thread, what it can
and cannot hold, and the lessons the **Hevi commentary** on 29:41 draws from it.
Built with Three.js (WebGL 2), TypeScript and Vite. It is a separate project
from the other simulations in this folder and shares no code with them at run
time (it was started as a copy of `ruined-town-and-restoration`).

Every statement is labelled **From the Quran**, **Interpretation** (including
the Hevi commentary), **Biology** or **Visual reconstruction**. Biology is
never presented as something the verse states. The deaths the commentary
speaks of (the fly, the male, the mother) are shown only as silk parcels and a
fading shape. See [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md).

## Quick start

```bash
npm install
npm run dev        # http://localhost:5241/house-of-the-spider/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4241/house-of-the-spider/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Vitest: Quran data and verse phrases, narration and panels, the Hevi note, the web and the cameras, that nothing passes through anything, director, settings |
| `npm run validate:content` | Content integrity only (verbatim quotations, references, classifications) |
| `npm run check` | typecheck + lint + tests + content validation |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/house-of-the-spider/` |

Requires Node.js ≥ 20.19 (the Kurdish data script uses `node:sqlite`, Node 22.5+).

## Route / entry point

The build is configured for **`/house-of-the-spider/`**; on qurany-piroz.com it
is built into `/3d/house-of-the-spider/` by the website's
`scripts/sync-3d-simulations.mjs` (which passes `--base`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **The web** — a procedural orb web after the European garden spider
  (*Araneus diadematus*): a bridge thread, a frame of five threads tied to a
  fence post, two twigs and a dry grass stalk, 30 spokes, a hub with a free
  zone, a temporary spiral and 34 turns of sticky spiral beaded with glue and
  dew, and a signal thread to her retreat. Threads are drawn as screen-space
  ribbons with fibre highlights (silk is far thinner than a pixel); dew drops as
  tiny lenses. The wind bellies the web and plucks travel through it; the
  spiders, the fly and the parcels ride the same motion (`src/world/webMath.ts`).
* **The spinning** — the web is laid in the order an orb weaver works it
  (bridge, frame, spokes, hub, temporary spiral outwards, sticky spiral inwards
  while the temporary one is taken away, signal thread); she walks every step.
* **The spiders** — a female and a male built in code (carapace, abdomen with
  the white cross, eight eyes, fangs, palps, eight legs on two-bone IK that
  plant their feet and step in two alternating groups), spiderlings, a fly, silk
  parcels, an egg sac, a curled-leaf retreat.
* **Guided account** — eight chapters: the likeness → she takes a house → a
  thread and a trap → the frailest of houses → the suitor → after the mating →
  the mother and her young → if they but knew. Each phrase of 29:41 is shown in
  Arabic with the translation; the account ends on 29:43.
* **Free exploration** — circle around the web (the Haram
  explorer’s controls, see Controls: dragging or A D circles, W S comes closer) with three moments: *the finished web*, *after the storm*, *the mother
  and the young*; eight viewpoints; “Watch her spin it”.
* **The Hevi commentary** — the footnote on 29:41, verbatim in Kurdish and
  translated in full into English and Arabic, from the menu, the intro and the
  end screen; with a link to the verse's page on qurany-piroz.com.
* **Text version / fallback**, **sound** (quiet procedural garden sounds only),
  **settings** and **accessibility** as in the sibling simulations.

## Languages

* **English** — the verse in Arabic with M. M. Pickthall's translation.
* **کوردی** (Central Kurdish, Sorani) — the verse with the **Hevi translation**
  (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the translator's
  permission, and the Hevi footnote on 29:41 verbatim.
* **العربية** — the verse itself, with **al-Tafsir al-Muyassar** as a labelled
  explanation.

`?lang=en|ckb|ar` chooses the language (then the visitor's earlier choice under
`quran-3d:language`, shared by all the simulations, then the browser's).

The Kurdish and Arabic texts are generated by
`HEVI_DB=<path to Hevi.db> node scripts/fetch-locale-quran.mjs`; besides
`ckb.hevi.json`, `ar.muyassar.json` and `ar.simple.json` it writes
`ckb.hevi-notes.json`, the Hevi footnote on 29:41 (table `Footnotes`). Use the
iOS repository's `Main DB/Hevi.db`, the current one.

## Documentation

* [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md) — sources, what is Quran / interpretation / biology / reconstruction, depiction
* [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — code structure, story state, rendering
* [docs/ASSETS-AND-LICENSES.md](docs/ASSETS-AND-LICENSES.md) — assets, data and licences
* [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — build, route, hosting, headers
* [docs/IMPLEMENTATION-REPORT.md](docs/IMPLEMENTATION-REPORT.md) — what was built and how it was tested

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.


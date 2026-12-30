# Hudaybiyyah — The Treaty and the Pledge

An interactive, real-time 3D experience of the events at al-Hudaybiyyah
(Dhul-Qa‘dah 6 AH / early 628 CE): the believers' journey for ‘umrah, the halt
at al-Hudaybiyyah, the envoys, the pledge beneath the tree (Bay‘at al-Ridwan),
the treaty with Quraysh, the immediate reaction, and the promise fulfilled.
Surat al-Fath (Quran 48:1–29) is the primary source; details the Quran does not
give come from cited hadith and historical (sirah) reports. Built with Three.js
(WebGL 2), TypeScript and Vite. It is an independent project and shares no code
at run time with the other simulations in this folder.

Every statement is labelled as **Quran**, **Hadith / historical report** (with
a citation), **Scholarly interpretation**, or **Artistic reconstruction**. The
Prophet ﷺ is **not depicted**: a soft, abstract light only marks where the
reports place him in a scene; it is a symbol and does not imply that he emitted
light. Other people appear only as faceless silhouettes. No words of the treaty
are invented, and there is no dialogue, voice acting or music.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5290/hudaybiyyah-treaty-and-pledge/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4290/hudaybiyyah-treaty-and-pledge/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, citations, layout, column, collision, director, settings; `solid.test.ts` plays the whole story and `shapes.test.ts` compares with what is drawn, to see that nothing goes through anything |
| `npm run validate:content` | Content integrity only (verbatim quotations, classifications, citations, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract Surat al-Fath from the Tanzil files (writes `src/content/quran/data/`) |
| `node scripts/fetch-locale-quran.mjs` | Regenerate the Kurdish (Hevi) and Arabic (al-Muyassar) verse texts |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/hudaybiyyah-treaty-and-pledge/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/hudaybiyyah-treaty-and-pledge/`** (for example
`https://qurany-piroz.com/hudaybiyyah-treaty-and-pledge/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account** — ten chapters: the journey towards Makkah → halted at
  al-Hudaybiyyah → envoys between the camp and Makkah → the pledge under the
  tree → the treaty is written → the immediate reaction (Abu Jandal, ‘Umar's
  questions) → sacrifice and shaving (Umm Salamah's counsel) → the return and
  the revelation of Surat al-Fath (by night) → the promise fulfilled →
  reflecting on the surah's themes. Each chapter has directed camera shots,
  narration lines tagged with their classification and citation chips, key
  verses in Arabic with Pickthall's translation, pause / resume / replay /
  previous / next, a chapter list, auto-advance and "Explore from here".
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls)
  across the valley, the camp, the pit, the tree, the meeting place, the
  sacrificial animals, the route from the north and the road towards Makkah.
  Five scenes (the camp by day, the pledge, the envoys at the meeting place,
  evening, the empty valley) and eight viewpoints. No tasks, scores or sides.
* **Clickable places and people** — markers, tents, the tree, the meeting
  shade, people, camels and the light open panels with classified statements,
  verse references, source citations (linked to sunnah.com where available)
  and related notes: the terms of the treaty, "a signal victory" and its
  interpretations, those who stayed behind, where al-Hudaybiyyah was, and what
  followed.
* **The surah** — all 29 verses of Surat al-Fath in Arabic (Tanzil Uthmani,
  verbatim; the basmalah shown separately above 48:1) with Pickthall's
  translation, in four sections.
* **Sound** — optional, procedurally generated natural sound only (occasional
  gusts, birds, night insects, camp sounds, camels, footsteps, campfires). No
  continuous noise bed, no music, no voices. Mute from the intro screen, the
  HUD, the M key or Settings.
* **Settings** — quality (auto/low/medium/high), resolution scale, adaptive
  resolution, shadows, volumes, reduced motion, larger text, Arabic on key
  verses, narration voice (device text-to-speech, narrator text only),
  auto-advance, look sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
hudaybiyyah-treaty-and-pledge/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain, routes, camp, tents, places, placements (pure, tested)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── textures.ts        procedural tent fabrics, ground detail, ground map
│   │   ├── environment/       sky, time of day, terrain, acacias and vegetation
│   │   ├── camp/              tents, the pit, the meeting shade, campfires, the tree
│   │   └── characters/        silhouettes, column logic, companions, camels, envoys, the light
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker
│   │   └── solid/             the camera's and everyone's way round what `Collision.ts` lists, and round each other
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, locales (en, ckb, ar), sources registry, Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

* **English** — verses with M. M. Pickthall's translation.
* **کوردی** (Central Kurdish, Sorani, `ckb`) — the whole interface, narration,
  panels and citations in Kurdish; verses with the **Hevi translation**
  (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the translator's
  permission.
* **العربية** (Arabic, `ar`) — the whole interface, narration, panels and
  citations in Arabic; each verse is followed by **al-Tafsir al-Muyassar**,
  labelled «التفسير الميسر:» as an explanation (tafsir), not a translation.

The language is taken from `?lang=en|ckb|ar` in the address, then the visitor's
earlier choice (stored in this browser under `quran-3d:language`, shared by
all the simulations), then the browser's languages, then English. It can be
changed from the intro screen or Settings (the page reloads). Kurdish and
Arabic use right-to-left layout, Arabic-Indic digits and the Vazirmatn font.

The Kurdish and Arabic verse texts (`src/content/quran/data/ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json`, which the tests use to check Arabic
quotations) are generated with `node scripts/fetch-locale-quran.mjs` (reads the
Hevi database at `~/Downloads/E_Hevi.db` or `--db <path>`, and Tanzil's
`ar.muyassar` file, cached in `.quran-cache/`). The locale bundles live in
`src/content/locales/{en,ckb,ar}/`; `tests/locales.test.ts` checks that they
are complete, keep the English classifications, references and citations,
and quote the Quran verbatim.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* Far fewer people and animals are drawn than took part (the reports give
  about 1,300–1,500 companions); this is stated in the panels.
* The site, the camp's layout, the tree and the meeting place are
  reconstructions, not surveys or archaeological replicas.
* Changing the quality *level* reloads the page (geometry density depends on it).
* Tested in desktop Chromium (including mobile-size emulation). Not tested on
  physical iPhone/iPad/Android devices or in Safari/Firefox — see
  docs/IMPLEMENTATION-REPORT.md.

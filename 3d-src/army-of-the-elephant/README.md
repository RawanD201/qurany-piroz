# The Army of the Elephant

An interactive, real-time 3D experience of **Surah Al-Fil (Quran 105:1–5)**:
the Sacred House in its valley, the approach of an army with its elephants,
birds in flocks, stones of baked clay, and the aftermath. Built with Three.js
(WebGL 2), TypeScript and Vite. It is a separate project from the other
simulations in this folder and shares no code with them.

Everything shown is labelled as **Quran**, **interpretation**, **traditional
account** or **artistic reconstruction**. The identification of the army with
Abraha's expedition in the "Year of the Elephant" is presented as a traditional
historical account — it is not part of the Quranic text. The Prophet is not
depicted, people appear only as faceless silhouettes, and the Sacred House is
shown plainly and cannot be damaged or altered.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5240/army-of-the-elephant/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4240/army-of-the-elephant/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, layout, height grid, event timeline, formation, flocks, collision, director, settings; `solid.test.ts` plays the whole story and `shapes.test.ts` compares with what is drawn, to see that nothing goes through anything |
| `npm run validate:content` | Content integrity only (references, verbatim quotations, labelling of traditional claims, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/army-of-the-elephant/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/army-of-the-elephant/`** (for example
`https://qurany-piroz.com/army-of-the-elephant/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account** — seven chapters: the Sacred House (establishing view) →
  the army appears (its encampment far to the east) → the advance towards the
  House (the march; the Makkans watch from the mountains; the elephant kneels —
  a traditional report) → birds in flocks (105:3) → stones of baked clay (105:4)
  → like green crops devoured (105:5) → the Lord of this House (with Surah
  Quraysh). Directed camera, narrator text with references, key verses in Arabic
  with Pickthall's translation (Hevi in Kurdish, al-Muyassar in Arabic), pause / resume / replay / previous / next,
  chapter list, auto-advance and "Explore from here".
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls)
  through the valley of Makkah, the gorge, the plain where the army halted and
  the encampment. Switch between **the time before** (the army halted in the
  valley, the Makkans on the mountainside) and **the aftermath**; watch the
  birds and the stones again; jump between seven viewpoints.
* **Interactive objects** — markers, the Sacred House, the well of Zamzam, the
  dwellings, the tents, the army's formations, the elephants, the birds, the
  people, the stones and the ground open a panel with a description, the
  object's role, classified statements with verse references, and the verses.
* **Surah Al-Fil** — the whole surah in Arabic (with the basmala) and English,
  plus related verses on the Sacred House (2:125–127, 3:96–97, 5:97, 14:37) and
  Surah Quraysh (106:1–4).
* **The army** — 30 blocks of faceless foot soldiers (1,080 / 1,920 / 3,000 by
  quality) with standards, and nine elephants with riders, animated on the GPU.
  Numbers and appearance are reconstructions, and labelled as such.
* **The event** — 14 flocks (420–1,500 birds) come from the west group after
  group, circle over the army and let small clay stones fall; the blocks fall
  into disorder from front to rear and the dust settles. Shown from a distance,
  without injury or graphic detail; nothing fiery or fantastical.
* **Sound** — optional, procedurally generated, never loud, off until you start:
  sparse gusts, distant daily-life sounds, the army's footfalls, an elephant's
  call, wingbeats and bird calls, small stone impacts. No music, no voices, no
  continuous noise beds. Mute button, quick volume slider in the top bar, and
  master / environment / effects volumes in Settings.
* **Settings** — quality (auto/low/medium/high), resolution scale, adaptive
  resolution, shadows, volumes, reduced motion, larger text, Arabic on key
  verses, narration voice (device speech, narrator only), auto-advance, look
  sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
army-of-the-elephant/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain, valleys, route, dwellings, tents, scenery (pure, tested)
│   │   ├── event.ts           the birds-and-stones timeline (pure, tested)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── textures.ts        procedural walls, ground detail, ground map
│   │   ├── environment/       sky, time of day, terrain, vegetation
│   │   ├── sanctuary/         the Sacred House, Zamzam, the dwellings
│   │   ├── army/              formation, GPU soldiers, elephants, the encampment
│   │   ├── birds/             flock flight (pure) and the GPU bird swarm
│   │   ├── characters/        faceless figures, the people of Makkah
│   │   └── effects/           GPU particles, falling stones, dust, aftermath debris
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, English/Kurdish/Arabic locales (UI, chapters, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

* **English** — verses with M. M. Pickthall's translation (1930).
* **کوردی (Central Kurdish, Sorani)** — interface, narration and panels in
  Kurdish; verses with the **Hevi translation** (وەرگێڕانی هێڤی) by Aland Kawa
  Ali Ahmad, used with the translator's permission.
* **العربية (Arabic)** — interface, narration and panels in Arabic; the verses
  themselves, each with **al-Tafsir al-Muyassar** (King Fahd Complex, via
  Tanzil), labelled as tafsir (explanation), not as a translation.

The language is chosen by `?lang=en|ckb|ar` in the address, then the visitor's
earlier choice (stored in this browser under `quran-3d:language`, shared by all
the simulations), then the browser's languages, then English. The language
buttons on the intro screen and in Settings save the choice and reload the page.
Kurdish and Arabic are right-to-left, use Arabic-Indic digits and the Vazirmatn
font. The basmala is shown once, in Arabic, above Surah Al-Fil in every language
(the Arabic, Hevi and al-Muyassar texts of 105:1 do not include it).

The Kurdish and Arabic verse texts (`ckb.hevi.json`, `ar.muyassar.json`, and
`ar.simple.json`, which the tests use to check Arabic quotations) are generated
for exactly the bundled verses by

```bash
node scripts/fetch-locale-quran.mjs   # needs ~/Downloads/E_Hevi.db (or --db <path>)
```

Locale bundles live in `src/content/locales/{en,ckb,ar}/`; `tests/locales.test.ts`
checks that every string is translated, that classifications and references
match English, and that quotations are verbatim from the cited verses.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* Verified in desktop Chromium (headless, software rendering) at 1280×800 and in
  an iPhone-sized (390×844) touch emulation, using the production build and the
  single-file build. Not yet tested on physical iPhone/iPad/Android devices or in
  Safari/Firefox — please check there before publishing.
* The event is a stylised visualisation (GPU animation and particles), not a
  physical simulation. Distances are greatly shortened.
* Everything solid is listed in `controls/Collision.ts` (houses, tents, trees, rocks,
  elephants); you cannot enter buildings or tents, and you cannot touch or enter the
  Sacred House. The story camera goes round the same things (`controls/solid/guard.ts`)
  or cuts where there is no way, and people go round them and each other (`throng.ts`).

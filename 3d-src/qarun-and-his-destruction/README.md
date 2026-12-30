# Qarun and the Sinking of His Dwelling — A Quranic 3D Experience

An interactive, real-time 3D experience of the Quranic account of Qarun's
wealth, arrogance and destruction (**Quran 28:76–82**, with 28:83, 29:39–40 and
40:23–24). Built with Three.js (WebGL 2), TypeScript and Vite. It is a separate
project from the other simulations in `../` and shares no code with them at run
time.

Everything shown is labelled as a **Quranic statement**, an **interpretation**,
a **later source**, or an **artistic reconstruction**. Prophets are not
depicted; Qarun is represented only by a closed litter. The Quran gives no
figure for his wealth, no description of his dwelling and no location — none is
claimed. It is not a game: nothing can be collected.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5265/qarun-and-his-destruction/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4265/qarun-and-his-destruction/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, layout, terrace and ramp, hollow map, sinking timeline, collision, director, settings; nothing passes through anything (`solid`, `shapes`) |
| `npm run validate:content` | Content integrity only (references, verbatim quotations, classifications, no wealth figures or places as fact) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `node scripts/fetch-locale-quran.mjs` | Regenerate the Kurdish (Hevi) and Arabic (al-Muyassar) verse texts |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/qarun-and-his-destruction/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/qarun-and-his-destruction/`** (for example
`https://qurany-piroz.com/qarun-and-his-destruction/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account** — six stages, each with directed camera shots, narrator
  text with clickable references, key verses in Arabic with Pickthall's
  translation, pause / resume / replay / previous / next, auto-advance,
  "Explore from here", and a **stage timeline** to revisit any stage:
  1. **Qarun's wealth** (28:76) — the town, the dwelling and a walk into a
     storeroom; "Exult not".
  2. **The counsel, and his reply** (28:76–78) — his people before his gate;
     seek the Hereafter, keep your portion of the world, do good, avoid
     corruption; "only on account of knowledge I possess"; the reminder of
     earlier generations (symbolic ruins on a hill).
  3. **The display of wealth** (28:79) — the procession leaves through the
     gateway and passes along the main street.
  4. **Two ways of seeing** (28:79–80) — those who desired this world and those
     given knowledge, marked by warm and pale rings.
  5. **The earth swallows the dwelling** (28:81) — the ground trembles, opens
     and gives way, and the dwelling sinks; shown from a distance, without
     people; the town stands.
  6. **The morning after** (28:82–83) — onlookers at the edge of the hollow;
     reflection.
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls)
  through the town, the square, the dwelling's gateway, forecourt, courts,
  garden and **walk-in storerooms**, and up the hill. Switch between the
  dwelling standing and the aftermath; watch the swallowing again; jump
  between eight viewpoints; jump to any stage from the timeline.
* **Interactive objects** — markers, buildings, the dwelling's gate, forecourt,
  hall, storerooms, treasures and garden, the procession and the litter, each
  group of people, the hill ruins, the broken ground and the hollow open a
  panel with a description, the object's role, classified statements with verse
  references, and the full verses (also linked to Quran.com).
* **Sound** — procedurally generated, sparse environmental sound only
  (occasional gusts, distant everyday sounds, birds, the procession's footfalls
  and small bells, low tonal rumbling and cracks when the ground gives way). No
  music, no voices, no continuous noise bed. Optional device text-to-speech
  reads the narrator text only.
* **Settings** — quality (auto/low/medium/high), resolution scale, adaptive
  resolution, shadows, volumes, reduced motion, larger text, Arabic on key
  verses, narration voice, auto-advance, look sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
qarun-and-his-destruction/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain, streets, houses, the dwelling's plan, procession route (pure, tested)
│   │   ├── destruction.ts     sinking timeline + baked hollow (JS/GLSL twins)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── ruins.ts           fragments left at the rim (pure)
│   │   ├── textures.ts        procedural plaster, ground detail, ground map
│   │   ├── environment/       sky, time of day, terrain, vegetation
│   │   ├── settlement/        town and dwelling with GPU sinking, storeroom goods
│   │   ├── characters/        silhouettes, townspeople groups, the procession
│   │   └── effects/           GPU particles (dust, smoke)
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker;
│   │                          solid/ keeps people and the story's camera out of things and one another
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             stages, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, locales en/ckb/ar (UI, narration, panels), Quran data
│   └── ui/                    safe DOM helpers, UI (incl. stage timeline), styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, narration, information panels and stage timeline are translated; Kurdish and
Arabic are laid out right to left with the Vazirmatn font and Arabic-Indic digits.

| Language | Verses shown with | Quotes in the narration |
| --- | --- | --- |
| English | Pickthall (1930) | “…” verbatim Pickthall |
| کوردی | وەرگێڕانی هێڤی — the Hevi translation by Aland Kawa Ali Ahmad (used with the translator's permission) | «…» verbatim Hevi |
| العربية | the verse itself, with al-Tafsir al-Muyassar labelled as tafsir | ﴿…﴾ from the Quran text |

The language comes from `?lang=en|ckb|ar`, then the visitor's earlier choice (stored in this
browser and shared with the other simulations on the site), then the browser's languages. The
picker is on the intro screen and in Settings; choosing a language reloads the page.

The Kurdish and Arabic verse texts are generated for exactly the bundled verses by
`node scripts/fetch-locale-quran.mjs [--db path/to/E_Hevi.db]` (default `~/Downloads/E_Hevi.db`;
al-Muyassar is downloaded from Tanzil and cached in `.quran-cache/`). `tests/locales.test.ts`
checks that every locale is complete, keeps the classifications and references of the English
text, and quotes the verses verbatim.

To add another language, copy `src/content/locales/en/`, translate the values, register it in
`src/content/locales/index.ts` and `LANGUAGES`, and add its verse text in
`src/content/quran/quran.ts`. Never present a machine paraphrase as a translation of the Quran.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* Performance varies between devices. "Auto" quality is conservative on
  phones; adaptive resolution lowers the pixel ratio when the frame rate drops.
  Changing the quality *level* reloads the page.
* The sinking is a stylised, real-time visualisation (vertex animation,
  particles), not a physical simulation.
* The hall and the household rooms cannot be entered; the forecourt, courts,
  garden and the five storerooms can.
* Tested in desktop Chrome (headless, 1440×900) and in a 390×844 touch/mobile
  emulation. Not tested on physical iPhone/iPad/Android devices or in
  Safari/Firefox.
* Kurdish and Arabic were checked in headless Chrome only; the licence notes in the
  About panel's source list come from the data files and stay in English.

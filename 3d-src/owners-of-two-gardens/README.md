# The Owners of the Two Gardens — A Quranic 3D Experience

An interactive, real-time 3D experience of the Quranic parable of the two men
and the two gardens in **Surah Al-Kahf 18:32–44** (with 18:28–31 and 18:45–46
for context). Built with Three.js (WebGL 2), TypeScript and Vite. It is a
separate project from the other simulations in this folder and shares no code
with them.

Every statement is labelled as **Quranic account**, **interpretation** or
**artistic reconstruction**. The two men are shown only as symbolic, faceless
figures; they are given no names, place or period, and their words appear only
as the verses that report them.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5210/owners-of-two-gardens/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4210/owners-of-two-gardens/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content accuracy, layout, collision, ruin timing, director, settings |
| `npm run validate:content` | Content integrity only (references, verbatim quotations, speakers, classifications, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract 18:28–46 from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/owners-of-two-gardens/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/owners-of-two-gardens/`** (for example
`https://qurany-piroz.com/owners-of-two-gardens/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account — five stages**, each with directed camera shots, narration
  with references, key verses in Arabic with Pickthall's translation, pause /
  resume / replay / previous / next, auto-advance and "Explore from here":
  1. **The two gardens** (18:32–33) — an aerial approach over the dry plain, the
     estate from the south, a glide along the river and a walk under the vines.
  2. **Wealth and pride** (18:34–36) — the owner and his companion walk into the
     west garden; the owner's words are shown as the verses, labelled
     *"The owner of the gardens speaks — as the Quran reports"*.
  3. **The conversation** (18:37–41) — the companion's reply, verse by verse,
     with restrained gestures.
  4. **The destruction of the gardens** (18:42–43) — over a stormy evening and
     into the morning, the fruit shrivels and drops, the leaves turn and fall,
     the water sinks, walls and channel banks slump and the trellises collapse;
     then the owner, alone, turns his palms over in regret.
  5. **Reflection** (18:44, then 18:45–46) — from the kneeling owner up over
     both ruined gardens.
* **Stage timeline** at the top of the screen: jump to any stage at any time.
* **Free exploration** — first-person walking (WASD/arrows + mouse with pointer
  lock or drag-to-look; touch joystick + drag-to-look on phones and tablets)
  under the vine arbor, between the trellised rows, along the palms, the
  channels, the tillage, the river and the bridge, to the spring and the hill
  overlook. Nothing solid lets the visitor or any camera through: walls,
  trellises (also where they have fallen), trunks, posts, rocks and people
  (`src/controls/solid/`). A **Gardens slider** moves the whole estate between flourishing and
  ruined (the ruined river bed becomes walkable); eight viewpoints.
* **The gardens** — two walled vineyards (~130 × 205 m) with trellised rows
  and an overhead arbor along each avenue, ringed with date palms bearing
  dates, the tillage (grain) between them, the river from a spring passing
  through their midst, raised mud-lined channels with sluices, a footbridge,
  and the dry, stony land and hills around. All procedural; ~3,300 trellis
  segments, ~300 palms, ~15,000 grain tufts at the "high" level.
* **Interactive objects** — markers, vines, the arbor, palms, crops, river,
  channels, gateways, bridge, spring, overlook, the two men and the labourers
  open a panel with a description, its role, classified statements with
  clickable verse references, and the full verses. In the ruined state the same
  scenery opens panels about the fallen trellises, withered palms, the lost
  water and the barren ground.
* **Sound** — procedurally generated, sparse natural sound only: birds, water
  droplets near the river, an occasional bee, insects at night, gusts that fade
  in and out, wood creaking and trellises falling in the destruction, and
  footsteps on earth, paths, grass, the bridge and dry leaves. No music, no
  voices, no continuous noise bed. Optional device text-to-speech reads the
  narrator's text only.
* **Settings** — quality (auto/low/medium/high), resolution scale, adaptive
  resolution, shadows, volumes, reduced motion, larger text, Arabic on key
  verses, narration voice, auto-advance, look sensitivity, invert Y.
* **Fallbacks** — no WebGL 2: an explanatory screen that still shows the
  parable (18:32–44) in Arabic and English; a lost graphics context or a
  start-up failure shows a reload dialog with the verses.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

| | Desktop | Touch |
| --- | --- | --- |
| Walk | W A S D or the arrow keys; Shift, or “Walk faster”, to go faster | The joystick at the lower left; “Walk faster” |
| Look | Drag, or mouse look (its button; Esc releases) | Drag anywhere else |
| Zoom | Wheel, trackpad pinch, + / − or the buttons | Pinch, or the buttons |
| Go to a place | Double-click the ground | — |
| Inspect | Click a marker, plant, the river or a figure; or E / Enter | Tap |
| Shortcuts | P menu · Space pause narration · N / B next / previous stage · R replay · V verses · C stages · M mute · H help | Buttons |

## Project structure

```
owners-of-two-gardens/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          gardens, rows, palms, river, channels, paths, terrain (pure, tested)
│   │   ├── sharedUniforms.ts  uRuin and friends; itemRuin (JS/GLSL twins)
│   │   ├── textures.ts        procedural leaf, frond, grain, mud-brick and ground textures
│   │   ├── environment/       sky, time of day, terrain, waterways
│   │   ├── garden/            vines + arbor, palms, crops + scrub, walls/bridge, plant materials
│   │   ├── characters/        faceless articulated figures, the two men, the labourers
│   │   └── effects/           falling leaves, birds
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker
│   │   └── solid/             what is solid and how high, who stands where, the camera's guard
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             stages, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, locales en/ckb/ar (UI, stages, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, stage narration, information panels, stage timeline, Gardens slider and
viewpoints are translated; Kurdish and Arabic are laid out right to left with the Vazirmatn
font and Arabic-Indic digits. The three labels (Quranic account / Interpretation / Artistic
reconstruction) are kept in every language, and the two men stay unnamed.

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
text, quotes the verses verbatim and never names the two men.

To add another language, copy `src/content/locales/en/`, translate the values, register it in
`src/content/locales/index.ts` and `LANGUAGES`, and add its verse text in
`src/content/quran/quran.ts`. Never present a machine paraphrase as a translation of the Quran.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get the explanatory screen with the verses.
* Performance varies between devices. "Auto" quality is conservative on
  phones; adaptive resolution lowers the pixel ratio when the frame rate drops.
  Changing the quality *level* reloads the page.
* The withering and collapse are stylised real-time visualisations (shader and
  instance animation), not simulations.
* Tested in desktop Chrome (headless, Apple M1 GPU) at 1280×800 and in a
  390×844 touch/mobile emulation. Not tested on physical iPhone/iPad/Android
  devices or in Safari/Firefox.
* Kurdish and Arabic were checked in headless Chrome only (intro, guided stages, verses, panels, phone width).

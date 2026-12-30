# The People of ʿĀd and the Devastating Wind

An interactive, real-time 3D experience of the Quranic account of the people
of ʿĀd and the wind sent against them, built on the Quran's own passages —
primarily **41:15–16, 46:21–25 and 69:6–8**, with supporting verses 7:65–72,
11:50–60, 26:123–140, 29:38, 46:26, 51:41–42, 54:18–21 and 89:6–8. Built with
Three.js (WebGL 2), TypeScript and Vite. It is a separate project from the other
simulations in this folder and shares no code with them at run time.

Every statement is labelled as **Quranic account**, **Interpretation** or
**Artistic reconstruction**. Prophet Hud is not depicted; people appear only as
small, faceless silhouettes and are never shown being harmed. The settlement is
not identified with any real site.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5220/people-of-ad-and-devastating-wind/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload (exposes `window.__app`) |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4220/people-of-ad-and-devastating-wind/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): Quran data, verbatim quotations, labelling, storm timeline (eight days / seven nights), wind field, sand drifts, damage, layout, collision, director, settings |
| `npm run validate:content` | Content integrity only |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/people-of-ad-and-devastating-wind/` |

Requires Node.js ≥ 20.19.

## Route

The build is configured for **`/people-of-ad-and-devastating-wind/`** (for
example `https://qurany-piroz.com/people-of-ad-and-devastating-wind/`). Change
it with `BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a
relocatable build. "Return to the website" links to `/`; set
`VITE_WEBSITE_URL` to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account — seven chapters** covering the six stages: (1) the
  settlement of ʿĀd; (2) a warning is rejected; (3) the sky darkens; (4) the
  devastating wind; (5) seven nights and eight days; (6) the aftermath;
  (7) reflection. Directed cameras, narration in which every line carries its
  label, key verses in Arabic with Pickthall's translation, clickable
  references, pause / resume / replay / previous / next, chapter list,
  auto-advance and "Explore from here" (also in the middle of the storm).
* **Free exploration** — walk the settlement and its surroundings and switch
  between **Before**, **The storm** and **Aftermath**. "The storm" runs the
  whole sequence live while you walk: watch the cloud approach from the dunes,
  the walls or a high place, stand in the streets as it arrives, and pause or
  resume it at any time. Walking into the wind is slower. Nothing solid lets
  the visitor, the people, the herd or any camera through, also not while the
  settlement falls (`src/controls/solid/`).
* **The settlement (reconstruction)** — a walled town with four gateways,
  341 deterministic buildings (225 tower houses, 4 palaces, 33 courtyard houses, 79 low houses) with
  procedural windows, a paved plaza with market stalls, a hall of fifty
  columns, monuments on six high places (26:128), a stronghold on a hill
  (26:129), an oasis with palms, fields, springs and a cistern (26:134), a
  herd (26:133), wind-curved dunes (46:21) and a distant mountain horizon.
* **The storm (artistic visualisation)** — haze on the horizon, a towering
  wall of dust rolling in over the dunes and hiding the sun, then
  wind-driven sand streaks, dust, billows and debris (GPU particles that
  follow a moving wind field), sand streaming across the ground, fog that
  pulses with the gusts, palms bending, stripped and uprooted, crops
  flattening, cloths, jars and baskets carried off, parapets, upper storeys,
  tower tops and columns giving way with dust and rubble, and sand piling
  against walls. The **seven nights and eight days (69:7)** are counted on
  screen (Day 1 of 8 … Night 7 of 7 … Day 8 of 8) and clearly marked as
  shortened. Afterwards: settled dust, a muted morning, empty half-buried
  streets, standing dwellings (46:25), fallen columns and fallen palms.
* **Interaction** — markers, buildings, walls, columns, monuments, the
  stronghold, the oasis, the herd, the people, the approaching cloud and,
  inside the storm, the air itself open a panel with a description, its role,
  labelled statements with references and the full verses.
* **Sound (optional)** — synthesised environmental sound only: sparse daily
  sounds and birds, occasional gusts, a distant rumble as the cloud nears,
  howling pitched wind voices, irregular low buffeting, sparse sand ticks,
  creaks, flapping cloth and distant collapses, then near silence. No
  continuous noise bed, no music, no voices. Sound starts only after a click
  or tap, fades in gently, and can be muted (M) or adjusted in Settings.
* **Settings** — quality (auto/low/medium/high), resolution, adaptive
  resolution, shadows, volumes, mute, reduced motion (no camera buffeting,
  fainter dust veil, gentler camera), larger text, Arabic on key verses,
  narration voice (device text-to-speech, narrator only), auto-advance, look
  sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

| | Desktop | Touch |
| --- | --- | --- |
| Move | W A S D or the arrow keys; Shift, or “Walk faster”, to go faster | The joystick at the lower left; “Walk faster” |
| Look | Drag, or mouse look (its button; Esc releases) | Drag anywhere else |
| Zoom | Wheel, trackpad pinch, + / − or the buttons | Pinch, or the buttons |
| Go to a place | Double-click the ground | — |
| Inspect | Click, or E / Enter at the middle of the view | Tap |
| Close / menu | Esc, P | ✕ / menu button |
| Guided | Space pause, N / B next / previous, R replay, V verses, C chapters | On-screen buttons |
| Storm (free) | Space pauses / resumes the storm | Pause button on the storm chip |

## Project structure

```
people-of-ad-and-devastating-wind/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain, dunes, hills, streets, buildings, walls, hall, oasis (pure, tested)
│   │   ├── storm.ts           storm timeline, wind field, sand drifts (JS/GLSL twins, pure, tested)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── textures.ts        procedural plaster, ground detail, ground map
│   │   ├── environment/       sky, time of day + storm light, terrain, vegetation
│   │   ├── settlement/        merged settlement mesh with per-unit collapse, rubble, water
│   │   ├── characters/        silhouettes, townspeople, herd, how they go round each other
│   │   └── effects/           storm particles, dust wall, loose objects, dust veil, bursts
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker
│   │   └── solid/             what is solid and how high, who stands where, the camera's guard
│   ├── interaction/           picking (incl. the cloud and the wind), hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, English locale (UI, narration, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, narration (every line keeps its label), information panels, reflection, storm
counter (with Arabic-Indic digits and the "shortened" mark) and free-mode states are translated;
Kurdish and Arabic are laid out right to left with the Vazirmatn font and Arabic-Indic digits.

| Language | Verses shown with | Quotes in the narration |
| --- | --- | --- |
| English | Pickthall (1930) | “…” verbatim Pickthall |
| کوردی | وەرگێڕانی هێڤی — the Hevi translation by Aland Kawa Ali Ahmad (used with the translator's permission) | «…» verbatim Hevi |
| العربية | the verse itself, with al-Tafsir al-Muyassar labelled as tafsir (`التفسير الميسر:`) | ﴿…﴾ from the Quran text |

The language comes from `?lang=en|ckb|ar`, then the visitor's earlier choice (stored in this
browser and shared with the other simulations on the site), then the browser's languages. The
picker is on the intro screen and in Settings; choosing a language reloads the page.

The Kurdish and Arabic verse texts (`ckb.hevi.json`, `ar.muyassar.json`, and `ar.simple.json`,
which the tests use to check Arabic quotations) are generated for exactly the bundled verses with
`node scripts/fetch-locale-quran.mjs` (reads `~/Downloads/E_Hevi.db`, or `--db <path>`; al-Muyassar
comes from Tanzil and is cached in `.quran-cache/`). `tests/locales.test.ts` checks that every
string is translated, labels and references match English, references resolve and quotations are
verbatim.

## Adding a language

Copy `src/content/locales/en/` to a new folder, translate the values (UI
strings, narration lines — keeping each line's label — information panels,
viewpoints and labels), register it in `src/content/locales/index.ts` (and `LANGUAGES`), and add
a verse translation in `src/content/quran/quran.ts` if wanted. Right-to-left
locales are supported through the bundle's `dir` and `digits` fields. Never present a
machine paraphrase as a translation of the Quran.

## Known limitations

See [docs/IMPLEMENTATION-REPORT.md](docs/IMPLEMENTATION-REPORT.md).

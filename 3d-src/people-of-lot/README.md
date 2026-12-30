# The People of Lot: A Quranic Account

An interactive, real-time 3D experience of the Quranic account of Prophet Lot
and his people (7:80–84, 11:69–83, 15:51–77, 21:74–75, 26:160–175, 27:54–58,
29:28–35, 37:133–138, 51:24–37, 53:53–54, 54:33–39, 66:10, 69:9). Built with
Three.js (WebGL 2), TypeScript and Vite. It is a separate project from
`../noahs-flood` and `../crossing-of-the-sea` and shares no code with them.

Everything shown is labelled as a **Quranic statement**, an **interpretation**,
a **later source / tradition**, or an **artistic reconstruction**. Prophets and
angels are not depicted. The Quran does not name the township; "Sodom and
Gomorrah" appears only as a qualified, traditional identification.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5190/people-of-lot/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4190/people-of-lot/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, layout, height grid, destruction timeline, collision, director, settings; nothing passes through anything (`solid`, `shapes`) |
| `npm run validate:content` | Content integrity only (references, verbatim quotations, classifications, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/people-of-lot/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/people-of-lot/`** (for example
`https://qurany-piroz.com/people-of-lot/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account** — ten chapters: entering the township → Lot's message
  (and the people's reply) → the arrival of the messengers (first to Abraham) →
  Lot's concern for his visitors → the townspeople approach → the instruction
  to depart → the departure by night → the destruction at sunrise → the
  aftermath → reviewing the account. Each chapter has directed camera shots,
  narrator text with references, key verses in Arabic with Pickthall's
  translation, pause / resume / replay / previous / next, a chapter list,
  auto-advance and "Explore from here". Works offline once loaded.
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls)
  through streets, courtyards, the gathering place, Lot's dwelling (exterior),
  the fields, the departure route and the ridge. Switch between the standing
  township and the explorable aftermath; watch the destruction again; jump
  between eight viewpoints. Buildings, compound walls and the enclosure block
  movement; courtyards are open.
* **The township** — ~330 procedurally generated (deterministic) flat-roofed
  houses and courtyard compounds of plastered mud brick, an enclosure wall with
  gateways, a well, daily-life props, fields, a palm grove, hills, a ridge with
  a pass and an open western horizon.
* **People** — faceless, distant silhouettes only. The messengers are shown
  only as an abstract light. Lot is never singled out in the departing group;
  one silhouette remains at the doorway to represent "those who stayed behind".
* **The destruction** — a darkening cloud over the township, the Cry at
  sunrise (a shockwave of dust and a deep sound), the ground heaving and every
  building tilting and sinking ("its highest part its lowest"), stones falling
  with impacts, dust, then a quiet, overturned landscape. Shown from a
  distance, without people or injury; camera shake is off with reduced motion.
* **Interactive objects** — markers, buildings, courtyards, Lot's house, the
  road, fields, the route, the pass, the townspeople, the household, the light
  and the ruins open a panel with a description, the object's role, classified
  statements with verse references, and the full verses.
* **Sound** — procedurally generated environmental sound only (occasional
  gusts, distant daily-life sounds, birds, night insects, torches, the crowd's
  footsteps, the Cry, rumbling, the boom of stones and of the falling land). No music,
  no voices. Optional device text-to-speech reads the narrator text only.
* **Settings** — quality (auto/low/medium/high), resolution scale, adaptive
  resolution, shadows, volumes, reduced motion, larger text, Arabic on key
  verses, narration voice, auto-advance, look sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
people-of-lot/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain, streets, buildings, route, fields (pure, tested)
│   │   ├── destruction.ts     destruction timeline + baked overturned-ground map (JS/GLSL twins)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── ruins.ts           aftermath fragments (pure)
│   │   ├── textures.ts        procedural plaster, ground detail, ground map
│   │   ├── environment/       sky, time of day, terrain, vegetation
│   │   ├── settlement/        merged buildings with GPU overturning, ruins, props
│   │   ├── characters/        silhouettes, townspeople, household, the messengers' light
│   │   └── effects/           GPU particles, stones, cloud, shockwave
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker;
│   │                          solid/ keeps people, animals and the story's camera out of things and one another
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, English locale (UI, chapters, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, narration and information panels are translated; Kurdish and Arabic are laid out
right to left with the Vazirmatn font and Arabic-Indic digits.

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
al-Muyassar is downloaded from Tanzil). `tests/locales.test.ts` checks that every locale is
complete, keeps the classifications and references of the English text, and quotes the verses
verbatim.

To add another language, copy `src/content/locales/en/`, translate the values, register it in
`src/content/locales/index.ts` and `LANGUAGES`, and add its verse text in
`src/content/quran/quran.ts`. Never present a machine paraphrase as a translation of the Quran.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* Performance varies between devices. "Auto" quality is conservative on
  phones; adaptive resolution lowers the pixel ratio when the frame rate drops.
  Changing the quality *level* reloads the page (geometry density depends on it).
* The overturning is a stylised, real-time visualisation (vertex animation,
  particles), not a physical simulation.
* Collision uses building footprints; you cannot enter roofed rooms.
* Tested in desktop Chromium (the app's built-in browser, including a 375×812
  mobile emulation). Not tested on physical iPhone/iPad/Android devices or in
  Safari/Firefox.
* Only English is provided so far.

# The Crossing of the Sea

An interactive, real-time 3D experience of the crossing of the sea in the time
of Moses, following the Quranic account (2:49–50, 7:103–137, 10:75–92,
20:77–79, 26:52–68, 44:17–24). Built with Three.js (WebGL 2), TypeScript and
Vite. It is a separate project from `../noahs-flood` and shares no code with it.

Everything shown is labelled as a **Quranic statement**, an **interpretation**,
or an **artistic reconstruction**. Prophets are not depicted.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5180/crossing-of-the-sea/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4180/crossing-of-the-sea/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): sea math, terrain, collision, director, settings, content; `solid` and `shapes`: nothing goes through anything |
| `npm run validate:content` | Content integrity only (verse references, classifications, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-download the Arabic text and translation from Tanzil (writes `src/content/quran/data/`) |
| `node scripts/fetch-locale-quran.mjs` | Rebuild the Kurdish (Hevi) and Arabic (al-Muyassar) verse files |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |

Requires Node.js ≥ 20.19.

### Opening from disk (no server)

The source `index.html` cannot be opened directly (it loads TypeScript through
Vite). For a double-clickable copy, run `npm run build:standalone` (or, from the
`3D Simulations` folder, `node standalone/build-standalone.mjs` to build every
simulation) and open `../standalone/index.html`. See `../standalone/README.md`.

## Route / entry point

The build is configured for the path **`/crossing-of-the-sea/`** (for example
`https://qurany-piroz.com/crossing-of-the-sea/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. “Return to website” links to `/` by default; set `VITE_WEBSITE_URL` at
build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided journey** — ten scripted chapters (Moses and Pharaoh → the signs →
  the departure by night → approaching the sea → the sea opens → entering the
  passage → the crossing → Pharaoh’s pursuit → the waters close → after the
  crossing). Each chapter has directed camera shots, narrator text, key verses
  in Arabic with the Pickthall translation (Hevi in Kurdish, al-Muyassar in
  Arabic), and verse references. Pause,
  resume, replay, previous/next, chapter list, auto-advance and “Explore from
  here” at any moment. Works offline once loaded.
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls). Part the sea, walk down into the passage between the walls of
  water, replay the opening, calm the sea, and jump between six viewpoints
  (camp, shore, hill overlook, inside the passage, far shore, far-shore hill).
  Collision keeps you out of deep water and away from the water walls.
* **Nothing passes through anything** — neither the visitor, nor the camera, nor people
  and animals go through walls, tents, trees, stones or each other
  (`src/controls/solid/`). What is solid is measured from what is drawn.
* **The sea** — a 3 km crossing in a sea that runs to the horizon. Its depth
  follows published figures for the Gulf of Suez, the traditional identification
  (about 40 m on average, about 70 m at most; compressed from the real 19–32 km
  width). When parted, the passage floor shelves gently to about 70 m below sea
  level between walls of churning water about 104 m high, with spray, falling
  droplets, mist, cascades down the heaped water and a violent surge when the
  waters close (no one is shown drowning).
* **Interactive objects** — glowing markers and most scenery (the sea, walls,
  passage floor, shore, camp, people, pursuers, city, distant landscape, the
  rising sun) open an information panel with a description, the object’s role,
  classified statements and verse references.
* **Verses** — every cited passage can be read in full (Arabic + translation)
  with source attribution.
* **Sound** — procedurally generated natural sound only (wind, surf, roar of the
  walls, the opening and closing, fire, footsteps, distant pursuers, rain). No
  music, no voices. Optional device text-to-speech reads the narrator text.
* **Settings** — graphics quality (auto/low/medium/high), resolution scale,
  adaptive resolution, shadows, volumes, reduced motion, larger text, Arabic on
  key verses, narration voice, auto-advance, look sensitivity, invert Y.
  Settings persist in local storage when available.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
crossing-of-the-sea/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data download + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/                 layout & terrain function, sea-state math, shared uniforms, GLSL chunks
│   │   ├── environment/       sky, time of day, terrain, props (tents, palms, rocks, city)
│   │   ├── water/             sea controller, ocean surface, water walls
│   │   ├── effects/           GPU particles: spray, droplets, mist, surge, rain, swarm, embers
│   │   └── characters/        silhouettes, routes, travelling community, pursuers
│   ├── controls/              input (keyboard/mouse/touch), collision, what is solid, first-person player
│   ├── interaction/           semantic picking, hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, locales (en, ckb, ar: UI, chapters, hotspots), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md),
[docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md) and
[docs/ASSETS-AND-LICENSES.md](docs/ASSETS-AND-LICENSES.md).

## Languages

* **English** — verses with M. M. Pickthall’s translation (1930).
* **کوردی (Central Kurdish, Sorani)** — the whole interface, narration and
  information panels; verses with the **Hevi translation** (وەرگێڕانی هێڤی) by
  Aland Kawa Ali Ahmad, used with the translator’s permission.
* **العربية (Arabic)** — the whole interface, narration and information
  panels; verses in Arabic with **al-Tafsir al-Muyassar**, shown with the label
  “التفسير الميسر:” as an explanation (tafsir), not a translation.

The language is chosen by `?lang=en|ckb|ar` in the address, then the visitor’s
earlier choice (stored in this browser under `quran-3d:language`, shared by all
the simulations), then the browser’s preferred languages, then English. The
picker is on the intro screen and in Settings; changing it reloads the page.
Kurdish and Arabic are right-to-left, use Arabic-Indic digits and the
Vazirmatn font.

Regenerate the Kurdish and Arabic verse data (`ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json` which is used only by the tests) with
`node scripts/fetch-locale-quran.mjs` (reads `~/Downloads/E_Hevi.db`, or
`--db <path>` / `HEVI_DB`; downloads al-Muyassar from Tanzil once into
`.quran-cache/`). `tests/locales.test.ts` checks that every key is
translated, references resolve, and quotations are verbatim.

## Adding a language

Copy `src/content/locales/en/` to a new folder, translate the values (UI
strings, chapter narration, hotspot texts, viewpoint and classification
names), register it in `src/content/locales/index.ts` (and `LANGUAGES`), and —
if needed — add a translation file for the verses in
`src/content/quran/quran.ts`. Right-to-left locales are supported through the
bundle’s `dir` and `digits` fields.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* Performance varies widely between devices. “Auto” quality is conservative on
  phones; adaptive resolution lowers the pixel ratio when frame rate drops.
  First load builds the terrain and compiles shaders (a few seconds).
* The water is an artistic, real-time approximation (displaced meshes,
  procedural shaders and particles), not a fluid simulation. Very close up,
  the wall surface reveals its procedural nature; looking along the passage at
  grazing angles some streaking is unavoidable.
* Picking of crowds uses ray–mesh tests on instanced silhouettes; very distant
  figures may be easier to inspect through the “Places” list.
* Text-to-speech availability and voice quality depend on the device.
* The optional narration voice depends on the device having a voice for the
  chosen language (Kurdish voices are rare).

# The Story of Moses

The whole story of Moses in 3D, from the river to the end of his story, as the
Quran tells it and from the Quran alone. Built with Three.js (WebGL 2),
TypeScript and Vite. It grew out of `../crossing-of-the-sea`, whose sea was
rebuilt for the chapters of the crossing; the two are separate projects.

Moses is shown with a face that is only light, without features or a voice. The
other prophets and the angels are not shown. See
[docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md) for the verses of each chapter
and for what is an artist’s picture.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5180/story-of-moses/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4180/story-of-moses/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): sea math, terrain, collision, director, settings, content, quotations; `solid` and `shapes`: nothing goes through anything |
| `npm run validate:content` | Content integrity only (verse references, classifications, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-download the Arabic text and translation from Tanzil (writes `src/content/quran/data/`) |
| `node scripts/fetch-locale-quran.mjs` | Rebuild the Kurdish (Hevi) verses and the spelling used by the tests |
| `node scripts/relief/build.mjs` | Fetch and pack the relief of the three lands again |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |

Requires Node.js ≥ 20.19.

### Opening from disk (no server)

The source `index.html` cannot be opened directly (it loads TypeScript through
Vite). For a double-clickable copy, run `npm run build:standalone` (or, from the
`3D Simulations` folder, `node standalone/build-standalone.mjs` to build every
simulation) and open `../standalone/index.html`. See `../standalone/README.md`.

## Route / entry point

The build is configured for the path **`/story-of-moses/`** (for example
`https://qurany-piroz.com/story-of-moses/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. “Return to website” links to `/` by default; set `VITE_WEBSITE_URL` at
build time to change it. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **The story** — 23 chapters in seven parts (youth, Madyan, Egypt, the sea, the
  wilderness, three accounts of their own, and the peace upon Moses), about 27
  minutes. Each chapter has its own scene, camera, narration, key verses and
  verse references. One timeline runs through all of it and can be dragged to any
  second; there is a list of chapters, pause, previous/next and “Explore from
  here”. During a chapter the view can be turned by
  dragging and zoomed, and swings back by itself.
* **Free walking** — on foot from any chapter, or by the sea, where the sea can be
  parted, closed and calmed.
* **Places** — four: the river city and the shore, Madyan, the mount and the
  wilderness.
* **Nothing passes through anything** — neither the visitor, nor the camera, nor people
  and animals go through walls, trees, stones or each other (`src/controls/solid/`). What
  is solid is measured from what is drawn; in the scenes everybody follows the line he is
  given and goes round what stands there (`src/story/Choreo.ts`).
* **The sea** — opens from the shore outwards and closes from the far shore, 3 km
  long, between falling walls of water about 46 m high. The bed is dry (20:77).
* **Verses** — every passage can be read in full, with its source.
* **Sound** — natural sound made in code, fitted to what is seen. No music, no
  voices; the device voice can read the narrator’s text.
* **Settings** — quality (auto/low/medium/high), resolution, adaptive resolution,
  shadows, volumes, reduced motion, larger text and more, kept in this browser.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
story-of-moses/
├── index.html, vite.config.ts
├── scripts/                   Quran data, relief of the lands
├── src/
│   ├── app/                   App, settings, quality and adaptive resolution
│   ├── core/                  shared types, math, noise, events, disposal
│   ├── narrative/             director, camera rig; story/ the chapters' shots and times
│   ├── story/                 stages, scenes, people at their places, props
│   ├── world/                 the sea, the shore and the river city; land/ the other lands
│   ├── figures/ plants/ build/ gfx/   people and animals, plants, buildings, sky, light, water
│   ├── controls/ interaction/ walking, looking, picking
│   ├── audio/                 procedural sound
│   ├── content/               languages (en, ckb, ar) and the verses
│   └── ui/                    interface
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and
[docs/ASSETS-AND-LICENSES.md](docs/ASSETS-AND-LICENSES.md).

## Languages

* **English** — verses with M. M. Pickthall’s translation (1930).
* **کوردی (Central Kurdish, Sorani)** — the whole interface, narration and
  information panels; verses with the **Hevi translation** (وەرگێڕانی هێڤی) by
  Aland Kawa Ali Ahmad, used with the translator’s permission.
* **العربية (Arabic)** — the whole interface, narration and information panels;
  the verses alone, without a tafsir.

The language is chosen by `?lang=en|ckb|ar` in the address, then the visitor’s
earlier choice (stored in this browser under `quran-3d:language`, shared by all
the simulations), then the browser’s preferred languages, then English. The
picker is on the intro screen and in Settings; changing it reloads the page.
Kurdish and Arabic are right-to-left, use Arabic-Indic digits and the
Vazirmatn font.

Regenerate the Kurdish verses (`ckb.hevi.json`) and `ar.simple.json`, which only
the tests use, with `node scripts/fetch-locale-quran.mjs` (reads
`~/Downloads/E_Hevi.db`, or `--db <path>` / `HEVI_DB`). `tests/locales.test.ts`
checks that every key is translated, references resolve and quotations are
verbatim.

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

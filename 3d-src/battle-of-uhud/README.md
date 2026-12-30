# The Battle of Uhud — a Quranic learning experience

An interactive, real-time 3D experience of the Battle of Uhud as the Quran
reflects on it in **Surah Al ʿImran 3:121–180**. Built with Three.js (WebGL 2),
TypeScript and Vite. It is a separate project from the other simulations in
`../` and shares no code with them.

Every text is labelled as **Quran** (Arabic + Pickthall's translation, with
clickable references), **Historical report** (with its source),
**Interpretation** (a commentator's reading, with its source) or
**Reconstruction** (made for this experience). The Prophet Muhammad ﷺ is never
depicted — a soft, abstract light marks where he is reported to have been, as a
symbol only (it can be hidden). Everyone else is a faceless silhouette. The
battle is shown from a distance as movement and dust: no fighting, no injuries,
nothing to win.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5285/battle-of-uhud/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload (`window.__app` is exposed for inspection) |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4285/battle-of-uhud/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, sources, world, formations, director, settings; `solid.test.ts` plays the whole story and `shapes.test.ts` compares with what is drawn, to see that nothing goes through anything |
| `npm run validate:content` | Content tests only (verbatim quotations, labels, references, sources) |
| `npm run check` | Typecheck + lint + tests + content validation |
| `npm run quran:fetch` | Re-extract 3:121–180 from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/battle-of-uhud/` |

Requires Node.js ≥ 20.19.

## Route

The build is configured for **`/battle-of-uhud/`** (for example
`https://qurany-piroz.com/battle-of-uhud/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. Upload the contents of `dist/` to that path; no
rewrites are needed. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account — ten chapters**, following the six parts of the brief:
  1. *Mount Uhud* — the land and the context (3:121, 3:123, 3:137)
  2. *Setting out* — consultation (3:159), the march, those who turned back (3:167) and the two parties who almost fell away (3:122)
  3. *Taking positions* — the mountain behind, fifty archers on the hill (3:121, 3:124–126)
  4. *The first encounter* — "when ye routed them by His leave" (3:152, 3:160)
  5. *The archers' hill* — disagreement and disobedience; "some of you desired the world" (3:152)
  6. *The reversal* — the horsemen from behind, confusion, the climbing and the call (3:153), the cry about the Prophet (3:144)
  7. *Grief, then security* — slumber and security, vicissitudes, forgiveness (3:139–142, 3:153–155)
  8. *Those who were slain* — the resting place at Uhud (3:156–158, 3:168–171)
  9. *Answering the call* — the march to Ḥamrāʾ al-Asad (3:172–175)
  10. *Reflection* — perseverance, sincerity and accountability (3:139, 3:146, 3:152, 3:159, 3:165–166, 3:179–180)

  Each chapter has directed camera shots, labelled narration lines with source
  chips, key-verse cards (Arabic + translation + Quran.com link), pause /
  replay / previous / next, a chapter list for revisiting any scene,
  auto-advance and "Explore from here".
* **Free exploration** — walk the plain, the wadi, the archers' hill, the gorge
  and the slopes of Uhud with the Haram explorer’s controls (see Controls). **Moments** shows the
  forces as they were at six points of the account; **Viewpoints** jumps to
  nine places. Steep rock, tents and houses block movement.
* **Interactive places and groups** — 13 floating markers (mountain, gorge,
  hill, position, plain, wadi, camp, horsemen's route, road, al-Shawt, Medina,
  the resting place of the fallen, the road to Ḥamrāʾ al-Asad); the ground, the
  groups and the light can also be clicked or tapped. Panels separate Quran,
  historical reports, interpretation and reconstruction.
* **Verse reader** — the whole passage 3:121–180 in Arabic (Tanzil Uthmani,
  Amiri Quran font, RTL) with Pickthall's translation, in six parts, each verse
  linked to Quran.com. **Sources** lists every hadith, biography and commentary
  cited, with links.
* **World** — the measured land of Medina (shared with `../madinah-yathrib`, see
  `../shared-madinah`): Mount Uhud with its gorge, the bed of Qanāh, basalt lava
  fields; the low hill of the archers is modelled. Acacias and shrubs, the Quraysh camp
  (tents, camels, horses, fires at night), the quarters of Medina with their
  towers and palm groves about 3.9 km to the south (its mosque is not shown), a procedural sky with sun, moon and stars, ten times of day,
  restrained dust. Silhouettes keep the reported proportions (about 700
  believers, 50 archers, 300 who turned back, 3,000 Quraysh); each stands for
  4–8 people depending on the quality level.
* **Sound** — quiet, procedural: occasional gusts, birds, insects at night,
  footsteps of moving groups, hoof beats, a low tonal swell. No music, no
  voices, no weapons. Optional device text-to-speech reads the narrator only.
* **Settings** — quality (auto/low/medium/high), resolution, adaptive
  resolution, shadows, volumes, reduced motion, larger text, Arabic on key
  verses, the symbolic light, narration voice, auto-advance, look sensitivity,
  invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
battle-of-uhud/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain function, places, routes, formations, placements (pure, tested)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── environment/       sky, times of day, terrain, vegetation
│   │   ├── characters/        silhouettes, horses, the crowd system, the forces, the symbolic light
│   │   ├── settlement/        the Quraysh camp, Medina, the resting place of the fallen
│   │   └── effects/           GPU dust particles
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker
│   │   └── solid/             the camera's and everyone's way round what `Collision.ts` lists, and round each other
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             chapters, hotspots/viewpoints/moments, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, locales (en, ckb, ar), Quran data, bibliography
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

* **English** — Pickthall's translation of the verses.
* **کوردی (Central Kurdish, Sorani)** — the verses in the **Hevi translation**
  (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the translator's
  permission; Kurdish quotations of the Quran are verbatim Hevi in «…».
* **العربية (Arabic)** — the Arabic verse with **al-Tafsir al-Muyassar**, shown
  under the label «التفسير الميسر:» as an explanation (tafsir), never as a
  translation; Arabic quotations of the Quran are in ﴿…﴾.

Kurdish and Arabic are right-to-left (Vazirmatn font, Arabic-Indic digits).
Every narration line, panel statement, source chip and label is translated
with the same classification, references and sources as in English (tested in
`tests/locales.test.ts`). The language is chosen by `?lang=en|ckb|ar`, then the
visitor's earlier choice (stored in this browser under `quran-3d:language`,
shared by all the simulations), then the browser's languages, then English. The
picker is on the intro screen and in Settings; changing it reloads the page.

Bundles live in `src/content/locales/<code>/` (UI strings, chapters, panels,
bibliography texts). The verse texts `ckb.hevi.json`, `ar.muyassar.json` and
`ar.simple.json` (the last only for tests) are generated from the bundled Arabic
verse keys:

```bash
node scripts/fetch-locale-quran.mjs   # reads ~/Downloads/E_Hevi.db (or --db / HEVI_DB) and the Tanzil al-Muyassar file
```

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* The land has its true size and heights (SRTM, taken every 160 m here),
  so the archers' hill and all finer rocks are modelled; roads, houses and
  groves are reconstructions.
* Changing the quality *level* reloads the page (geometry density and the
  number of silhouettes depend on it).
* Tested in desktop Chrome (headless, Apple M1 GPU) at 1280×800 and in a
  390×844 iPhone emulation. Not yet tested on physical iPhone/iPad/Android
  devices or in Safari/Firefox — see docs/IMPLEMENTATION-REPORT.md.

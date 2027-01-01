# The Battle of the Trench — a Quranic 3D experience

An interactive, respectful 3D experience of the Battle of the Trench
(al-Khandaq, the Battle of the Clans) based on the Quran, **Surah Al-Ahzab
33:9–27**. Built with Three.js; runs in any browser with WebGL 2 — Safari on
iPhone, iPad and macOS, Chrome/Edge/Firefox on desktop and Android.

Every text is labelled **Quran**, **Quranic summary**, **Historical report**,
**Interpretation** or **Reconstruction**, and every historical report cites
its source. The Prophet Muhammad (peace be upon him) is not depicted in any
form, the unseen hosts are given no appearance, and there is no combat. See
[docs/CONTENT-POLICY.md](docs/CONTENT-POLICY.md) and
[docs/SOURCES.md](docs/SOURCES.md).

## Route

`/battle-of-the-trench/` → `index.html` (a single page, no rewrites).

## Run locally

Requires Node.js 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5287/battle-of-the-trench/ (the dev server serves the
experience at its production path). Append `?debug` to expose a development
handle as `window.__trench` (always available in dev).

## Build and deploy

```bash
npm run check     # typecheck + lint + tests + production build
npm run preview   # serve dist/ at http://localhost:4287/battle-of-the-trench/
```

Upload the contents of `dist/` to the site's `/battle-of-the-trench/` path.
Change the path with `TRENCH_BASE_PATH` and the "Return to the main website"
link with `VITE_MAIN_SITE_URL`. Hosting, caching and security headers:
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A single-file, open-from-disk copy:
`npm run build:standalone`.

## What's inside

- **Guided journey** — seven stages: the threat; preparing the defences (the
  trench is dug, section by section; the hard rock breaks); the clans
  surround Madinah; fear and hardship (a night siege; the group of 33:13
  turns back); the wind and the unseen hosts (tents blown down, fires put
  out); the clans turn back (they leave before dawn; the plain is empty at
  sunrise); the strongholds and the land (33:26–27, shown without people).
  Scripted cameras, verse-referenced captions with citations, pause / replay
  / previous / next / "Explore here".
- **Stage timeline** — a strip at the top of the screen to revisit any stage
  (also keys 1–7 and the Stages panel).
- **The real land of Madinah** — true size, measured heights, the quarters,
  gardens, valleys and lava of *Madinah (Yathrib)*, with the trench on the line
  al-Waqidi gives (`src/world/yathrib/`, a copy made by `../shared-madinah/`).
- **Free exploration** — walk the bank, go down a ramp into the trench, visit
  the believers' camp at Mount Salʿ, the confederate camps, the lava fields,
  the town, the mosque, the fortified towers and the strongholds. The controls
  are the Haram explorer’s (see Controls); E, a click or a tap inspects, and G or its
  button opens Places.
- **Information points** — 19 places and objects (three trench sections, the
  camps, the wind, the unseen hosts, the strongholds, Uhud…) with labelled
  sections, clickable verse references and source links.
- **Verse reader** — Arabic (Tanzil Uthmani, Amiri Quran font, RTL) with
  Pickthall's translation, a quran.com link for every verse.
- **Sources panel** and **Reflection** panel.
- **Settings** — graphics quality, sound and volume, reduced motion, look
  sensitivity and inversion, markers, the stage timeline, text size.
- **Fallback** — without WebGL 2 the whole account and the verses are shown
  as text.

## Languages

- **English** — the verses with M. M. Pickthall's translation (1930).
- **کوردی** (Central Kurdish, Sorani, `ckb`) — the verses with the **Hevi
  translation** (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the
  translator's permission.
- **العربية** (Arabic, `ar`) — the verses with **al-Tafsir al-Muyassar**
  (King Fahd Glorious Quran Printing Complex, via Tanzil), shown with the label
  «التفسير الميسر:» as an explanation, not a translation.

Kurdish and Arabic are right to left (Vazirmatn font) with Arabic-Indic digits
and references such as "(الأحزاب: ٩)". Choose the language on the intro screen
or in Settings, or with `?lang=en|ckb|ar`; the choice is saved in the browser
(`quran-3d:language`, shared by the other simulations) and otherwise follows the
browser's languages. Texts live in `src/i18n/<lang>/` (including the citation
texts for `src/content/sources.ts`); `tests/locales.test.ts` checks that every
string exists, that Quran excerpts are verbatim (Hevi for Kurdish, the Quran
itself for Arabic), that every reference resolves, that every report names its
source and that the depiction and no-combat caveats are kept. Hadith are
paraphrased in every language.

The Kurdish and Arabic verse files (`src/content/quran/ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json` used only by the tests) are generated
for exactly the bundled verses by:

```bash
node scripts/fetch-locale-quran.mjs   # reads ~/Downloads/E_Hevi.db (or --db / HEVI_DB); caches al-Muyassar in .quran-cache/
```

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.
Whoever walks against something goes on along it, at whatever angle it stands (`src/controls/slide.ts`).
Only on steep ground this leads nowhere, or one would slip down into the trench (`PlayerController.tryMove`).

Nothing goes through anything (`src/controls/solid/`, a copy of `../shared-controls/solid/` with
`crowd.ts` added): the visitor, every camera and everyone who walks keep out of houses, walls,
tents, fires, palms, stones and one another.

## Project layout

```
index.html, vite.config.ts, package.json, tsconfig.json, eslint.config.js
public/favicon.svg
scripts/build_quran_data.py   # verifies and generates src/content/quran/*
scripts/quran-source/         # saved source texts used for verification
src/main.ts                   # entry
src/app/                      # App orchestrator, guided camera
src/core/                     # types, math, noise, env tracks, settings, quality, uniforms
src/content/                  # stages, objects/reflection/places, sources, verified Quran data
src/i18n/                     # locale registry, English UI and narrative text
src/narrative/                # timeline
src/world/yathrib/            # the map of Madinah, made by ../shared-madinah: do not change it here
src/world/                    # terrain, trench, settlement, camps, people, animals, vegetation, effects, layout
src/env/                      # sky, light, fog, wind
src/audio/                    # procedural sound
src/controls/                 # first-person controls, joystick
src/interaction/              # picking and markers
src/ui/, src/styles/          # interface (textContent-only DOM), CSS
tests/                        # content and world tests; `solid` and `shapes`: nothing goes through anything
docs/                         # architecture, content policy, sources, deployment, assets, implementation report
```

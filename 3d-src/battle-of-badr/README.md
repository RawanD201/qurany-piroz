# The Battle of Badr — a Quranic 3D experience

An interactive, historically inspired 3D learning experience on the Battle of
Badr (Ramadan, 2 AH / March 624 CE) as the Quran presents it — primarily
**Al ʿImran 3:123–127** and **Al-Anfal 8:5–19**, with supporting verses 3:13,
8:26, 8:30, 8:41–48, 22:39–40 and 54:45 — together with clearly labelled
historical reports. Built with Three.js; runs in any browser with WebGL 2, on
desktop, tablet and phone. It is a learning experience, **not a combat
simulator**: nothing can be played as fighting, and no injury is ever shown.

Every text carries one of six labels — **Quran**, **Quranic summary**,
**Historical report**, **Interpretation**, **Reconstruction**, **Symbolic** —
and every historical report or interpretation names its source. See
[docs/CONTENT-POLICY.md](docs/CONTENT-POLICY.md).

## Run locally

Requires Node.js 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5280/battle-of-badr/ (the dev server serves the
experience at its production path). Append `?debug` to expose a development
handle as `window.__badr` (also always available in dev).

## Build and deploy

```bash
npm run check     # typecheck + lint + tests + production build
npm run preview   # serve dist/ at http://localhost:4280/battle-of-badr/
```

Upload the contents of `dist/` to the site's `/battle-of-badr/` path. Change
the path with `BADR_BASE_PATH` and the "Return to the main website" link with
`VITE_MAIN_SITE_URL`. Hosting, caching and security headers:
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A single-file, open-from-disk copy:
`npm run build:standalone`.

## Route

`/battle-of-badr/` → `index.html`. A single page; no rewrites.

## What's inside

- **Guided journey** (~11 minutes) — eight chapters in the five stages the
  account asks for: *Context* (1 Before Badr) · *Setting out* (2) · *The forces
  approach* (3 Two Hosts Draw Near, 4 Rain and Rest) · *The battle and divine
  support* (5 Ranks and Supplication, 6 The Encounter) · *Outcome and
  reflection* (7 The Outcome, 8 Faith, Steadfastness, Gratitude). Scripted
  cameras, a continuous environment (afternoon → sunset → a rainy night → dawn
  → noon → sunset), verse-referenced captions with named sources, play /
  pause / replay / previous / next / "Explore here", and a viewing choice
  before the encounter (from a distance, narration only with the camera on the
  camp, or skip).
- **Timeline** — a strip at the bottom groups the chapters under the five
  stages and shows progress; click any chapter to revisit it (or press 1–8,
  or open the Timeline panel with T).
- **Free exploration** — walk the valley, the wells, the shelter on its rise,
  both camps, the dune, the field and the roads. The controls are
  the Haram explorer’s (see Controls); E, a click or a tap inspects.
- **Information points** — 15 places, groups and phenomena (the valley, the
  caravan, the believers, the army of Quraysh, the wells, the shelter, both
  camps, the dune, the rain, the promised help, the field, clothing and
  equipment, the two roads), each with labelled sections, named sources linked
  to sunnah.com where applicable, and "Read the verses".
- **Verse reader** — Arabic (Tanzil Uthmani, Amiri Quran font, RTL) with
  Pickthall's translation, per-verse links to quran.com; this chapter's verses,
  the main passages or the supporting verses.
- **About & sources** — the labels, the depiction policy, how Quran and
  history are kept apart, and a bibliography of every historical and
  exegetical source cited.
- **Depiction** — the Prophet Muhammad is not depicted; a soft, featureless
  light marks his presence (an artistic convention, labelled, not a claim that
  he gave off light). Angels are not depicted; a pale light from above is a
  labelled symbol of the help promised in 8:9. People are faceless
  silhouettes; the encounter is shown only from afar as ranks and dust.
- **Environment** — procedural valley with rocky hills and three passes, the
  coastal plain and the caravan below it, wells and a basin, two camps with
  tents and fires, acacias and palms, a dune, rain at night, dust; quiet
  procedural sound without voices, music or weapons.
- **Settings** — graphics quality, sound and volume, reduced motion, look
  sensitivity and inversion, markers, text size, and the encounter viewing
  choice.

## Languages

- **English** — the verses with M. M. Pickthall's translation (1930).
- **کوردی** (Central Kurdish, Sorani, `ckb`) — the verses with the **Hevi
  translation** (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the
  translator's permission.
- **العربية** (Arabic, `ar`) — the verses with **al-Tafsir al-Muyassar**
  (King Fahd Glorious Quran Printing Complex, via Tanzil), shown with the label
  «التفسير الميسر:» as an explanation, not a translation.

Kurdish and Arabic are right to left (Vazirmatn font) with Arabic-Indic digits
and references such as "(الأنفال: ٩)". Choose the language on the intro screen
or in Settings, or with `?lang=en|ckb|ar`; the choice is saved in the browser
(`quran-3d:language`, shared by the other simulations) and otherwise follows the
browser's languages. Texts live in `src/i18n/<lang>/`; `tests/locales.test.ts`
checks that every string exists, that Quran excerpts are verbatim (Hevi for
Kurdish, the Quran itself for Arabic), that every reference resolves and that
every report names its source. Hadith are paraphrased in every language.

The Kurdish and Arabic verse files (`src/content/quran/ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json` used only by the tests) are generated
for exactly the bundled verses by:

```bash
node scripts/fetch-locale-quran.mjs --keys-from src/content/quran/arabic.ts   # reads ~/Downloads/E_Hevi.db (or --db / HEVI_DB); caches al-Muyassar in .quran-cache/
```

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.
Whoever walks against something goes on along it, at whatever angle it stands (`src/controls/slide.ts`).

Nothing goes through anything (`src/controls/solid/`, a copy of `../shared-controls/solid/` with
`crowd.ts` added): the visitor, every camera and everyone who walks keep out of tents, wells,
baggage, trees, stones and one another.

## Project layout

```
index.html, vite.config.ts, package.json, tsconfig.json, eslint.config.js
public/favicon.svg
scripts/build_quran_data.py   # verifies and generates src/content/quran/*
scripts/quran-source/         # saved source texts used for verification
src/main.ts                   # entry
src/app/                      # App orchestrator, guided camera
src/core/                     # types, math, noise, env tracks, settings, quality, uniforms
src/content/                  # chapters, information points, sources, verified Quran data
src/i18n/                     # locale registry; English, Kurdish and Arabic UI and narrative text
src/narrative/                # timeline
src/world/                    # layout, terrain, camps, vegetation, armies, caravan, effects, figures, animals
src/env/                      # sky, light, fog, wind, clouds
src/audio/                    # procedural sound
src/controls/                 # first-person controls, joystick
src/interaction/              # picking and markers
src/ui/, src/styles/          # interface (textContent-only DOM), CSS
tests/                        # content and world tests; `solid` and `shapes`: nothing goes through anything
docs/                         # architecture, content policy, deployment, assets, implementation report
```

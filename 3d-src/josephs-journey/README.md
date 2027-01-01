# Joseph's Journey — From the Well to Reunion

An interactive 3D experience of the account of Prophet Yusuf (Joseph), peace be
upon him, in the Quran — Surah Yusuf 12:4–101. Built with Three.js; runs in any
browser with WebGL 2, on desktop, tablet and phone.

The Quran is the narrative authority. Every text is labelled **Quran**,
**Quranic summary**, **Interpretation** or **Reconstruction**; Quran quotes are
verbatim (Pickthall) and every reference opens the Arabic text (Tanzil) with its
translation. Prophet Yusuf is shown only as a dignified, faceless silhouette —
from behind or at a distance, with a soft outline of light (a design convention,
not a claim that he emitted light); Prophet Ya'qub likewise. See
[docs/CONTENT-POLICY.md](docs/CONTENT-POLICY.md).

## Run locally

Requires Node.js 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5377/josephs-journey/ (the dev server serves the
experience at its production path). Append `?debug` to expose a development
handle as `window.__joseph` (always available in dev).

## Build and deploy

```bash
npm run check     # typecheck + lint + tests + production build
npm run preview   # serve dist/ at http://localhost:4377/josephs-journey/
```

Upload the contents of `dist/` to the site's `/josephs-journey/` path. Change
the path with `JOSEPH_BASE_PATH` and the "Return to the main website" link with
`VITE_MAIN_SITE_URL`. Hosting, caching and security headers:
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A single-file, open-from-disk copy:
`npm run build:standalone`.

## Route

`/<base>/` → `index.html` (default `/josephs-journey/`). A single page; no
rewrites.

## What's inside

- **Ten chapters, 44 shots** — the dream; the brothers and the well; the
  caravan; the Egyptian household; the trials and the prison; the king's dream;
  release and recognition; authority and the storehouses; the brothers return;
  the family reunion. Scripted cameras, cuts through black between shots,
  labelled and referenced captions, a status chip for the years of plenty and
  hardship.
- **Navigation** — a story timeline of the ten chapters (click any chapter, or
  keys 1–9, 0), previous / play-pause / replay / next, "Explore here" and
  "Watch this chapter", chapter list, pause menu, completion screen.
- **Free exploration** — each chapter opens its place: the encampment, the well,
  the road to Egypt, the household, the prison, the court, the king's dream, the
  fields and storehouses, the town gates, the reunion terrace. The
  controls are the Haram explorer’s (see Controls); E, a click or a tap inspects.
- **The king's dream explorer** — the four images of 12:43 (and only these):
  select one to see the verse, Joseph's answer (12:47–48) and how commentators
  read it, with his answer laid out year by year (7 + 7 + 1, 12:47–49).
- **Inspectable objects** — 34 objects and places with labelled sections and
  clickable verse references.
- **Verse reader** — Arabic (Tanzil Uthmani, Amiri Quran font, RTL) with
  Pickthall's translation: this chapter, all of 12:4–101, or a section.
- **Figures and animals** — original procedural faceless figures with poses
  (sitting, kneeling, prostrating, weeping, praying, walking...), camels, fat and
  lean cows, sheep and birds, all generated in the browser.
- **Sound** — quiet, procedural, sparse (no noise beds, no voices, no music).
- **Settings** — graphics quality, sound and volume, reduced motion, look
  sensitivity and inversion, markers, text size.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.
Whoever walks against something goes on along it, at whatever angle it stands (`src/controls/slide.ts`).

## Project layout

```
index.html, vite.config.ts, package.json, tsconfig.json, eslint.config.js
public/favicon.svg
scripts/build_quran_data.py   # verifies and generates src/content/quran/* (Arabic, Pickthall)
scripts/fetch-locale-quran.mjs # generates the Kurdish (Hevi) and Arabic (al-Muyassar) verse files
scripts/quran-source/         # saved source texts (Tanzil, alquran.cloud, quran.com, 1930 scans)
src/main.ts                   # entry
src/app/                      # App orchestrator, camera director
src/core/                     # types, math, noise, env tracks, settings, quality, uniforms
src/content/                  # chapters (shots), objects, verified Quran data
src/i18n/                     # locale registry; English, Kurdish and Arabic UI and narrative text
src/narrative/                # timeline, blocking (figures), their ways around things, camera paths
src/controls/solid/           # what stands in the way of visitor, camera and figures
src/world/stages/             # the ten places: pure layouts + renderers
src/world/kit/                # terrain, surfaces, architecture, props, plants, water, effects, dream lights, birds
src/world/creatures/          # faceless figures (rig, poses), camels, cows, sheep
src/env/                      # sky, light, fog
src/audio/                    # procedural sound
src/controls/                 # first-person controls, joystick
src/interaction/              # picking and markers
src/ui/, src/styles/          # interface (textContent-only DOM), CSS
tests/                        # content, staging, depiction, collision and locale tests
docs/                         # architecture, content policy, deployment, assets, implementation report
```

Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Assets and licences:
[docs/ASSETS.md](docs/ASSETS.md). Implementation report:
[docs/IMPLEMENTATION-REPORT.md](docs/IMPLEMENTATION-REPORT.md).

## Languages

- **English** — the verses with M. M. Pickthall's translation (1930).
- **کوردی** (Central Kurdish, Sorani, `ckb`) — the verses with the **Hevi
  translation** (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the
  translator's permission.
- **العربية** (Arabic, `ar`) — the verses with **al-Tafsir al-Muyassar**
  (King Fahd Glorious Quran Printing Complex, via Tanzil), shown with the label
  «التفسير الميسر:» as an explanation, not a translation. Quran captions in
  Arabic are the Quran text itself.

Kurdish and Arabic are right to left (Vazirmatn font) with Arabic-Indic digits
and references such as "(يوسف: ٤٣)". Choose the language on the intro screen
or in Settings, or with `?lang=en|ckb|ar`; the choice is saved in the browser
(`quran-3d:language`, shared by the other simulations) and otherwise follows the
browser's languages. Texts live in `src/i18n/<lang>/`; `tests/locales.test.ts`
checks that every string exists, that Quran excerpts are verbatim (Hevi for
Kurdish, the Quran itself for Arabic), that every reference resolves, that
interpretations are attributed, and that no unnamed person is named and no date
or well location is given in any language. The three corrections listed in the
About panel concern Pickthall's English only and are shown only in English.

The Kurdish and Arabic verse files (`src/content/quran/ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json` used only by the tests) are generated
for exactly the bundled verses by:

```bash
node scripts/fetch-locale-quran.mjs   # reads ~/Downloads/E_Hevi.db (or --db / HEVI_DB); caches al-Muyassar in .quran-cache/
```

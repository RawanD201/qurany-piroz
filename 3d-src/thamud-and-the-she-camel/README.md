# Thamud and the She-Camel — an interactive Quranic simulation

An immersive, navigable 3D experience of the account of Prophet Salih (peace be
upon him), the she-camel and the people of Thamud, based on the Quran
(Al-A'raf 7:73–79, Hud 11:61–68, Ash-Shu'ara 26:141–159, An-Naml 27:45–53,
Al-Qamar 54:23–31, Ash-Shams 91:11–15, with supporting verses 15:80–84,
41:17–18, 51:43–45, 69:4–5, 89:9). Built with Three.js; runs in any browser
with WebGL 2, on desktop, tablet and phone.

Every text is labelled **Quran**, **Quranic summary**, **Interpretation** or
**Reconstruction**. Prophet Salih is not depicted. The she-camel's killing is
shown only at a distance and can be avoided. See
[docs/CONTENT-POLICY.md](docs/CONTENT-POLICY.md).

## Run locally

Requires Node.js 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5200/thamud-and-the-she-camel/ (the dev server serves the
experience at its production path). Append `?debug` to expose a development
handle as `window.__thamud` (also always available in dev).

## Build and deploy

```bash
npm run check     # typecheck + lint + tests + production build
npm run preview   # serve dist/ at http://localhost:4200/thamud-and-the-she-camel/
```

Upload the contents of `dist/` to the site's `/thamud-and-the-she-camel/` path.
Change the path with `THAMUD_BASE_PATH` and the "Return to the main website"
link with `VITE_MAIN_SITE_URL`. Hosting, caching and security headers:
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A single-file, open-from-disk copy:
`npm run build:standalone`.

## Route

`/<base>/` → `index.html` (default `/thamud-and-the-she-camel/`). A single page;
no rewrites.

## What's inside

- **Guided journey** — ten chapters (the settlement; Salih's message; the people
  respond; the she-camel, a sign; the water shared; the she-camel is hamstrung;
  three days; the punishment; empty dwellings; a portent) with scripted
  cameras, a continuous environment timeline, verse-referenced captions, a day
  chip for the water days and the three days, pause / resume / replay /
  previous / next / skip / "Explore here", and a notice before chapter 6
  (watch from a distance, narration only with the camera looking away, or skip).
- **Free exploration** — walk the valley, the square, the well, the gardens,
  the pasture, and up the steps into four carved dwellings. Desktop:
  the Haram explorer’s controls (see Controls); E, a click or a tap inspects.
- **The she-camel** — an original procedural model (≈15–43 k triangles by
  quality) with a 28-bone skeleton: walking with planted feet (pacing gait),
  turning, head and neck motion, drinking at the trough, grazing, chewing, a
  look toward a nearby viewer, and a restrained sinking pose.
- **Inspectable places** — 14 objects and places with labelled sections and a
  "Read the verses" link (the sky becomes inspectable as the punishment nears).
- **Verse reader** — Arabic (Tanzil Uthmani, Amiri Quran font, RTL) with
  Pickthall's translation; this chapter's verses, the main passages or the
  supporting verses.
- **Reflection panel** — what the account emphasises, as labelled summaries.
- **Environment** — procedural sandstone massifs with carved facades, terrain,
  palms, fields, settlement and ruins, sky with sun, moon and stars, dust,
  the dread, a single photosensitivity-limited flash, earthquake shake, falling
  stones; quiet procedural sound with a deep boom for the Cry.
- **Settings** — graphics quality, sound and volume, reduced motion, look
  sensitivity and inversion, markers, text size, and the chapter-6 viewing choice.

## Languages

- **English** — the verses with M. M. Pickthall's translation (1930).
- **کوردی** (Central Kurdish, Sorani, `ckb`) — the verses with the **Hevi
  translation** (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the
  translator's permission.
- **العربية** (Arabic, `ar`) — the verses with **al-Tafsir al-Muyassar**
  (King Fahd Glorious Quran Printing Complex, via Tanzil), shown with the label
  «التفسير الميسر:» as an explanation, not a translation.

Kurdish and Arabic are right to left (Vazirmatn font) with Arabic-Indic digits
and references such as "(هود: ٦٥)". Choose the language on the intro screen or
in Settings, or with `?lang=en|ckb|ar`; the choice is saved in the browser
(`quran-3d:language`, shared by the other simulations) and otherwise follows the
browser's languages. Texts live in `src/i18n/<lang>/`; `tests/locales.test.ts`
checks that every string exists, that Quran excerpts are verbatim (Hevi for
Kurdish, the Quran itself for Arabic) and that every reference resolves.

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

Nothing goes through anything (`src/controls/solid/`, a copy of `../shared-controls/solid/` with
`crowd.ts` added): the visitor, every camera, the people, the flocks and the she-camel keep out of
houses, rock, walls, trees, stones and one another. The she-camel waits while somebody stands in her way.

## Project layout

```
index.html, vite.config.ts, package.json, tsconfig.json, eslint.config.js
public/favicon.svg
scripts/build_quran_data.py   # verifies and generates src/content/quran/* (Arabic, English)
scripts/fetch-locale-quran.mjs # generates the Kurdish (Hevi) and Arabic (al-Muyassar) verse files
scripts/quran-source/         # saved source texts used for verification
src/main.ts                   # entry
src/app/                      # App orchestrator, guided camera
src/core/                     # types, math, noise, env tracks, settings, quality, uniforms
src/content/                  # chapters, objects/reflection, verified Quran data
src/i18n/                     # locale registry; en, ckb and ar UI and narrative text
src/narrative/                # timeline
src/world/                    # terrain, rocks & dwellings, settlement, vegetation, people, she-camel, effects, layout
src/env/                      # sky, light, fog, wind
src/audio/                    # procedural sound
src/controls/                 # first-person controls, joystick
src/interaction/              # picking and markers
src/ui/, src/styles/          # interface (textContent-only DOM), CSS
tests/                        # content, locale, world and camel tests; `solid` and `shapes`: nothing goes through anything
docs/                         # architecture, content policy, deployment, assets, implementation report
```

Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Assets and licences:
[docs/ASSETS.md](docs/ASSETS.md). Implementation report:
[docs/IMPLEMENTATION-REPORT.md](docs/IMPLEMENTATION-REPORT.md).

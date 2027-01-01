# The Night Journey — Al-Isra: a Quranic 3D experience

A quiet, interactive 3D reflection on the Night Journey of the Prophet Muhammad
(peace be upon him) as told in **Quran 17:1** — from al-Masjid al-Haram in
Makkah to al-Masjid al-Aqsa in Jerusalem, by night. Built with Three.js; runs
in any browser with WebGL 2 on desktop, tablet and phone (Safari on iPhone,
iPad and macOS, Chrome/Edge/Firefox, Android browsers).

Only the verse is presented as Quran. Every other text is labelled **Hadith**
(with collection and number), **Commentary** (with the commentator or the early
biography), **History**, **What the verse says** (a plain summary) or
**Artistic reconstruction**. The Prophet is never depicted: a soft light with no
face or features marks the journey — an artistic choice of this website, not a
claim that the verse describes him as light. See
[docs/CONTENT-POLICY.md](docs/CONTENT-POLICY.md) and [docs/SOURCES.md](docs/SOURCES.md).

## Run locally

Requires Node.js 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5310/night-journey-al-isra/ (the dev server serves the
experience at its production path). Append `?debug` to expose a development
handle as `window.__nightJourney` (always available in dev).

## Build and deploy

```bash
npm run check     # typecheck + lint + tests + production build
npm run preview   # serve dist/ at http://localhost:4310/night-journey-al-isra/
```

Upload the contents of `dist/` to the site's `/night-journey-al-isra/` path.
Change the path with `NIGHT_JOURNEY_BASE_PATH` and the "Return to the main
website" link with `VITE_MAIN_SITE_URL`. Hosting, caching and security headers:
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A single-file, open-from-disk copy:
`npm run build:standalone`.

## Route

`/<base>/` → `index.html` (default `/night-journey-al-isra/`). A single page; no
rewrites.

## What's inside

- **The verse first** — the intro shows 17:1 in Arabic (Tanzil Uthmani text,
  Amiri Quran font, right-to-left) and in English (Pickthall, 1930). A verse
  panel shows the whole verse with the Basmala as the surah heading, the verse
  phrase by phrase (each linked to its chapter), the related verses (17:60,
  53:13–18, clearly marked as not part of 17:1) and a link to listen to
  recitations on quran.com.
- **Guided journey** — seven chapters, one per phrase of the verse: the night in
  Makkah; from the Inviolable Place of Worship; by night; to the Far distant
  place of worship; whose surroundings We have blessed; that We might show him of
  Our tokens; the Hearer, the Seer (back in Makkah before dawn). The chapter card
  always shows the phrase of 17:1 being reflected on, in Arabic and English.
  Captions are timed for reading, each chapter **waits for the visitor** at its
  end (or continues automatically, in Settings), there is a slower narration pace,
  and the journey pauses whenever a panel is open.
- **Calm exploration** — walk in the whole valley of Makkah, in Yathrib and the
  other towns on the way, and on the platform in Jerusalem (up its ramp). The
  list of places (key L) names 33 towns, the seas and mountains around them and
  the 69 numbered places of the map of Makkah, each with a note and a button that
  takes the visitor there. The controls are the Haram
  explorer’s (see Controls); E, a click or a tap inspects.
- **Journey bar** — the seven chapters strung from al-Masjid al-Haram to
  al-Masjid al-Aqsa and back, with progress; click or tap to go anywhere (keys 1–7).
- **Inspectable places** — 15 places (the Kaaba, al-Hijr, Zamzam, the sanctuary,
  Makkah, the night sky, the light itself, the path, the way north, al-Aqsa, the
  rock, Jerusalem, the olive groves, the later buildings, the ascension). The
  land and the sky can be tapped anywhere. Every panel lists its sources, with
  links to sunnah.com for each hadith.
- **Places** — Makkah after Binimad Al-Ateeqi's map of the town around 600 CE
  (the Kaaba under its cloth covering with its raised door, al-Hijr, Zamzam, some
  1,180 houses and tents, yards, markets, the graves of al-Maʿlah, its mountains
  and passes); the country between from real elevations, about 1/100 of the
  distance, with the towns of the time at their true positions; Jerusalem around 620 CE (the great
  platform standing largely empty and in ruins, the rock outcrop, the walled city,
  olive groves on the Mount of Olives). Outlines of the Dome of the Rock and the
  al-Aqsa Mosque, built decades later, can be shown as an orientation aid.
- **Night** — a turning star field with the Milky Way, the moon, moonlight, oil
  lamps in a few windows, fog, and dawn only in the last chapter.
- **Sound (optional)** — quiet, procedural night sounds only: cricket trills, a
  distant owl, rare soft gusts, birds at dawn, and a very soft tonal swell when
  the light departs, arrives and rises. No music, no voices, no recitation. A
  mute button is always in the HUD (key M).
- **Settings** — Arabic in captions, narration pace, wait/continue at chapter
  ends, text size, sound and volume, the light as a soft upright form or only a
  point of light, later-buildings outlines, markers, reduced motion, look
  sensitivity and inversion, graphics quality.
- **Fallback** — without WebGL 2, the verse and the full text of every chapter
  are shown as a readable page.

## Languages

- **English** — the verse in Arabic with Pickthall's translation (1930).
- **کوردی (Central Kurdish, Sorani)** — the interface and all narration in
  Kurdish; the verse in Arabic with the **Hevi translation** (وەرگێڕانی هێڤی) by
  Aland Kawa Ali Ahmad, used with the translator's permission.
- **العربية (Arabic)** — the interface and all narration in Arabic; the verse
  itself, with **al-Tafsir al-Muyassar** shown under a visible
  «التفسير الميسر:» label as an explanation (tafsir), never as a translation.

Choose a language with the buttons on the intro screen or in Settings (the page
reloads), or with `?lang=en`, `?lang=ckb` or `?lang=ar`. Otherwise the visitor's
saved choice (`quran-3d:language`, shared by all simulations on the site), then
the browser's languages, then English. Kurdish and Arabic are laid out right to
left with the Vazirmatn font. Texts: `src/i18n/<lang>/`; checks:
`tests/locales.test.ts`.

The Kurdish and Arabic verse data (`src/content/quran/ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json` used by the tests) is generated for
exactly the bundled verses with `node scripts/fetch-locale-quran.mjs` (reads
`~/Downloads/E_Hevi.db`, or `--db <path>`; al-Muyassar comes from Tanzil and is
cached in `.quran-cache/`).

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.
Whoever walks against something goes on along it, at whatever angle it stands (`src/controls/slide.ts`).

## Project layout

```
index.html, vite.config.ts, package.json, tsconfig.json, eslint.config.js
public/favicon.svg
scripts/build_quran_data.py    # verifies and generates src/content/quran/* (Arabic, English)
scripts/fetch-locale-quran.mjs # generates the Kurdish (Hevi) and Arabic (al-Muyassar) companion texts
scripts/quran-source/          # saved Quran source texts used for verification
scripts/hadith-source/         # hadith texts used to check every citation
src/main.ts                    # entry
src/app/                       # App orchestrator, guided camera
src/core/                      # types, math, noise, env tracks, settings, quality, uniforms
src/content/                   # chapters, inspectable places, sources, verified Quran data
src/i18n/                      # locale registry; English, Kurdish and Arabic interface and narrative text
src/narrative/                 # timeline
src/world/                     # layout, terrain, Makkah, Jerusalem, vegetation, lamps, the light and its path, walking
src/env/                       # sky, stars, moon, light, fog, dawn
src/audio/                     # procedural sound
src/controls/                  # first-person controls, joystick; what is solid, for visitor and camera (solid/)
src/interaction/               # picking, regions and markers
src/ui/, src/styles/           # interface (textContent-only DOM), CSS
tests/                         # content, locale and world tests; nothing passes through anything
docs/                          # architecture, content policy, sources, assets, deployment, implementation report
```

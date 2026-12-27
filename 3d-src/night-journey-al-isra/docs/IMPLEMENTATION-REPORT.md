# Implementation report — The Night Journey (Al-Isra)

Date: 2026-10-10. Route: `/night-journey-al-isra/` (configurable with
`NIGHT_JOURNEY_BASE_PATH`). Dev server: port 5310; preview: port 4310
(`.claude/launch.json`: `night-journey-dev`, `night-journey-preview`).

## What was built

A self-contained Vite + TypeScript + Three.js project in
`night-journey-al-isra/`, following the structure of the sibling simulations
(nothing shared at runtime with other projects).

- Seven guided chapters, one per phrase of Quran 17:1, with the phrase shown in
  Arabic and English on the chapter card; timed captions labelled Quran / What
  the verse says / Hadith / Commentary / History / Artistic reconstruction, each
  clickable for its full citation.
- Calm exploration (all of Makkah, the towns, an overlook on the way, the
  Jerusalem platform via its ramp); keyboard/mouse with pointer lock and drag
  fallback; touch joystick, drag-to-look, tap-to-inspect.
- A journey bar from al-Masjid al-Haram to al-Masjid al-Aqsa and back (keys 1–7).
- 15 inspectable places plus ground regions and the sky, each with labelled
  sections and source links.
- The verse panel (whole verse with the Basmala as heading, phrase by phrase,
  related verses), a sources panel, settings, help, about, pause menu,
  completion screen, no-WebGL fallback with the full text.
- Reading comfort: chapters wait at their end by default ("Continue"), a slower
  pace option, the journey pauses whenever a panel is open, reduced motion.
- Optional, quiet procedural sound with a mute button (M).

## Representation decisions

- The Prophet is never depicted. A soft, featureless upright light (or, in
  Settings, only a point of light) marks the journey; captions and panels say it
  is an artistic symbol and not a claim that 17:1 describes him as light.
- Al-Buraq, Gabriel, the earlier prophets and the heavens are not shown; the
  hadith mentioning them are paraphrased with citations. The ascension is shown
  only as the light rising and fading among ordinary stars.
- Jerusalem is shown as around 620 CE — the platform largely empty, with no
  Dome of the Rock or al-Aqsa building; their outlines can be shown as a labelled
  orientation aid.

## Sources and verification

- Quran 17:1 (and 17:60, 53:13–18): Tanzil Uthmani XML (17:1 without the
  Basmala, which is a separate attribute there) + Pickthall; both verified
  against api.alquran.cloud and quran.com by `scripts/build_quran_data.py`
  (three-way match for all 8 verses).
- Nine hadith citations checked against their texts (sunnah.com numbering):
  Bukhari 349, 3886, 3887, 3888, 4709; Muslim 162a, 172, 173, 177a.
- Commentaries (al-Tabari, Ibn Kathir, al-Zamakhshari), the sira of Ibn Ishaq,
  and historical points are attributed in the text. Details in `docs/SOURCES.md`.
- No recitation is bundled; the verse panel links to quran.com/17/1.

## Test results

- `npm run check` (typecheck + ESLint + Vitest + production build): **passes**.
  - 45 tests in `tests/content.test.ts` (23) and `tests/world.test.ts` (22).
  - Production bundle: `index-*.js` 739 KB (199 KB gzip), CSS 25 KB, Amiri
    Quran font 46 KB (woff2).
- Standalone single file: `standalone/night-journey-al-isra/index.html` (0.9 MB),
  listed in the launcher.
- Visual checks in headless Chrome (muted), using the standalone copy with
  `?debug` and `__nightJourney.freeze(chapter, t)`:
  - every chapter at several moments (Makkah, departure, flight, arrival,
    blessed surroundings, ascension sky, return and dawn);
  - the intro verse card, the verse panel (highlighted phrase), phrase-by-phrase
    tab, a place panel, the citation panel (sunnah.com links), the chapter-end
    "Continue" state;
  - free exploration in Makkah (inspect prompt), at the overlook (open horizon)
    and in Jerusalem with the later-building outlines;
  - a phone viewport (390 × 844, touch emulation): no horizontal scroll, touch
    class set, joystick shown in exploration, captions and Arabic readable,
    verse panel as a bottom sheet;
  - audio unlocked after "Begin" (state `running`, Chrome muted), the M key mutes
    and the choice persists; no console errors or exceptions in any run;
  - no-WebGL fallback (`--disable-webgl`): the verse and all 7 chapters' labelled
    text (38 blocks).
- Issues found and fixed during testing: Arabic in a test retyped by hand
  differed in combining-mark order (the test now compares with the saved Tanzil
  file); an unattributed commentary caption; captions too short to read; a ramp
  too steep; an overexposed, grey "dusk" look (darker, bluer moonlight; brighter
  stars); jagged distant mountains (rounded ridges); a flight camera pressed
  against a mountain and an S-loop in the path (a smooth arc that clears every
  ridge); the overlook knoll lower than its surroundings; the Kaaba's shadowed
  faces rendering as pure black; the phone journey bar overflowing beside the
  joystick.

## Not verified here

- Real Safari (iPhone, iPad, macOS) and Android devices were not available;
  compatibility rests on WebGL 2 + ES2020 targets (Safari 15+), touch/pointer
  events, `webkitAudioContext` fallback and safe-area insets, as in the sibling
  projects.
- The production `dist/` build was not served in a browser (the folder already
  had the maximum number of dev servers running for other sessions); the same
  code was exercised through the standalone copy, which differs only by having
  its scripts inlined and no CSP meta tag.
- Sound was checked for errors only, not listened to.

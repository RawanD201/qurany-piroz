# Implementation report — The Army of the Elephant

Date: 2026-10-09/10. Route: **`/army-of-the-elephant/`**.

## Repository inspection

`3D Simulations/` holds independent Vite + TypeScript + Three.js projects, one
per simulation (no shared root package, no framework, each deployed under its
own path, see `../README.md`). This experience follows the same conventions and
is isolated in `army-of-the-elephant/`. Its application shell (UI, input,
director, camera rig, picking, settings, Quran data pipeline and tests) began as
a copy of `../people-of-lot` and was adapted; the world, content, audio and
tests are new. No other project's files were changed. Shared files touched:
`../README.md` (table row), `../standalone/build-standalone.mjs` (project entry),
`../standalone/README.md` (list entry), `../.claude/launch.json` (dev/preview
entries on ports 5240/4240), and the generated `../standalone/index.html`.

## Files

New project folder `army-of-the-elephant/` (all files). Key new or rewritten
modules:

* `src/core/types.ts`, `src/core/modules.ts` — contracts for the army, birds,
  event, Makkans, chapters and hotspots.
* `src/world/layout.ts`, `heightGrid.ts`, `event.ts`, `textures.ts`,
  `MeshBuilder.ts`, `sharedUniforms.ts`.
* `src/world/environment/` — terrain shader, six lighting presets, cloud sky,
  acacias.
* `src/world/sanctuary/Sanctuary.ts` — the Sacred House, Zamzam, dwellings.
* `src/world/army/` — `formation.ts`, `soldiers.ts` (GPU soldiers),
  `elephantModel.ts`, `Army.ts`, `Camp.ts`.
* `src/world/birds/` — `flight.ts`, `Birds.ts`.
* `src/world/effects/Effects.ts`; `src/world/characters/Makkans.ts`.
* `src/controls/Collision.ts`, `src/interaction/Picker.ts`,
  `src/narrative/chapters.ts`, `src/narrative/hotspots.ts`,
  `src/audio/AudioManager.ts`, `src/app/App.ts`.
* `src/content/locales/en/*` — narration, panels and interface text.
* `src/content/quran/data/*` — 16 verses (Tanzil Uthmani + Pickthall).
* `scripts/fetch-quran-data.mjs` (ranges; basmala handling),
  `scripts/verify-quran-data.mjs` (basmala-aware comparison).
* `tests/content.test.ts`, `tests/world.test.ts`, `tests/director.test.ts`.
* `docs/*`, `README.md`, `index.html`, `vite.config.ts`, `public/favicon.svg`.

## Quranic sources

Primary: **105:1–5** (Al-Fil). Context: 2:125–127, 3:96–97, 5:97, 14:37,
106:1–4. Arabic: Tanzil Uthmani 1.1 (CC BY 3.0, verbatim; basmala stored
separately). English: Pickthall (1930). See
[CONTENT-SOURCES.md](CONTENT-SOURCES.md).

## Asset licences

All models, textures and sounds are generated in code for this project. Bundled
libraries: three.js (MIT), Amiri Quran font (SIL OFL 1.1). See
[ASSETS-AND-LICENSES.md](ASSETS-AND-LICENSES.md). No secrets or keys exist in
the client; client-side code can be inspected and copied, and the app says so.

## Test results

| Check | Result |
| --- | --- |
| `npm run check` (typecheck, ESLint, Vitest, content validation) | Pass — 4 test files, 36 tests; content validation 15 tests |
| `npm run build` | Pass — `dist/` ≈ 240 KB app JS + 562 KB three.js (≈ 80 + 141 KB gzip), 20 KB CSS, Arabic font subset |
| `npm run quran:verify` (Quran.com + AlQuran.cloud) | Pass — 16 verses, 0 letter-level Arabic differences, 0 Pickthall differences (23 informational mark/encoding differences) |
| Production route `/army-of-the-elephant/` with CSP (headless Chrome via a temporary local server) | Loads, intro shown, guided account starts on a real click; no console errors or CSP violations |
| Single-file build (`../standalone/army-of-the-elephant/index.html`, `file://`) | Loads and runs all seven chapters, free mode, both world states, viewpoints, panels, Surah reader, completion screen |
| Scene transitions | Every chapter started directly, played and advanced; the event started part-way for "Stones of baked clay"; completion reached after the last chapter |
| Controls | Free mode entered by a real (CDP) mouse click; viewpoints teleport correctly; collision keeps a margin around the House and blocks standing formations and elephants (unit-tested) |
| Object interactions | Picking verified in the scene: Sacred House → `kaaba`, lead elephant → `elephant`, plain → `halt`, tents → `camp`, aftermath field → `aftermath`; flocks are pickable as spheres |
| Audio | After a real click the context unlocks; trumpet, kneel, impacts and UI cues run without errors (headless Chrome was muted) |
| Arabic text | Renders with Amiri Quran in key-verse cards, the Surah reader (with basmala) and verse lists |
| Mobile layout | 390×844 touch emulation: auto quality = Low, joystick, compact HUD, top-sheet info panel, readable narration and Surah reader |

Issues found and fixed during testing: a GLSL ES 3.0 reserved word (`flat`) in
the terrain shader; camera targets given in absolute heights where the valley
floor is 10–25 m up; over-bright, explosion-like dust and fiery stone trails
(re-lit to match the scene, dull thin streaks); faceted "boulder" look of fallen
figures (smooth normals, settling into dust) and a too-close aftermath shot
(pulled back); a bird shot clipping into a mountain; the Surah reader opening
scrolled to the bottom; a duplicate HUD icon; strike times overrunning the
pelting window; wall texture reading as brick.

## Not verified here

Physical iPhone/iPad (Safari) and Android devices, desktop Safari and Firefox,
real GPU frame rates (tests ran with software rendering), and audible sound
quality (the test browser was muted). Recommended before publishing: open the
route on an iPhone, an iPad and an Android phone, run the guided account once,
walk in free mode with the joystick, and listen with sound on.

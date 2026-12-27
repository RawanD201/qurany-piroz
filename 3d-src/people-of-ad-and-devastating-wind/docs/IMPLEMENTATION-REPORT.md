# Implementation report — The People of ʿĀd and the Devastating Wind

Built 2026-10-09/10 as a new, self-contained project in
`3D Simulations/people-of-ad-and-devastating-wind/`, following the structure of
the sibling simulations (Vite + TypeScript + Three.js; it started from a copy of
`people-of-lot`'s infrastructure — input, picking, director, camera rig, UI
framework, Quran data pipeline — and replaces the world, storm, narrative,
content and audio).

## 1. Files

**Created (this project):**

```
people-of-ad-and-devastating-wind/
  index.html, package.json, package-lock.json, vite.config.ts, tsconfig*.json, eslint.config.js, .gitignore
  public/favicon.svg
  scripts/fetch-quran-data.mjs, scripts/verify-quran-data.mjs
  src/main.ts
  src/app/App.ts, capabilities.ts, quality.ts, settings.ts
  src/audio/AudioManager.ts
  src/content/i18n.ts, content/locales/index.ts, content/locales/en/{index,ui,chapters,hotspots}.ts
  src/content/quran/quran.ts, content/quran/data/{quran-uthmani,en.pickthall}.json
  src/controls/Collision.ts, InputManager.ts, PlayerController.ts, controls.css
  src/core/types.ts, modules.ts, math.ts, noise.ts, events.ts, dispose.ts
  src/interaction/Picker.ts, HotspotMarkers.ts
  src/narrative/chapters.ts, hotspots.ts, Director.ts, CameraRig.ts
  src/ui/UI.ts, dom.ts, ui.css, base.css
  src/world/layout.ts, storm.ts, heightGrid.ts, textures.ts, sharedUniforms.ts
  src/world/environment/{Environment,Sky,TimeOfDay,Terrain,Vegetation}.ts
  src/world/settlement/{Settlement,MeshBuilder}.ts
  src/world/characters/{figures,Townspeople,Herd}.ts
  src/world/effects/{StormEffects,StormParticles,DustWall,LooseObjects,ScreenDust,Particles}.ts
  tests/{content,world,director,settings}.test.ts
  docs/{ARCHITECTURE,CONTENT-SOURCES,ASSETS-AND-LICENSES,DEPLOYMENT,IMPLEMENTATION-REPORT}.md
  README.md
```

**Modified outside the project (one line / entry each, nothing removed):**
`3D Simulations/README.md` (table row), `.claude/launch.json`
(`people-of-ad-dev`, `people-of-ad-preview`), `standalone/build-standalone.mjs`
(registry entry), `standalone/README.md` (list entry), and the generated
`standalone/people-of-ad-and-devastating-wind/index.html` (single file, 1.0 MB)
plus the regenerated `standalone/index.html` launcher.

## 2. Route

`/people-of-ad-and-devastating-wind/` (configurable with `BASE_PATH`). Dev:
`npm run dev` → http://localhost:5220/people-of-ad-and-devastating-wind/;
preview: port 4220.

## 3. Controls and modes

* **Guided account** (7 chapters for the 6 requested stages; stage 4 spans
  "The devastating wind" and "Seven nights and eight days"): pause / resume,
  previous / next, replay, chapter list, auto-advance (optional), "Explore
  from here", narration with a label on every line, key verses (Arabic +
  translation), clickable references, Quran.com links.
* **Free exploration**: Before / The storm / Aftermath; the storm runs live
  and can be paused; viewpoints (west gate, avenue, plaza, among the columns,
  oasis, dunes, stronghold, high place).
* **Desktop**: WASD / arrows, Shift, mouse look (pointer lock or drag), click
  or E / Enter to inspect, Esc to close panels / open the menu, P, Space, N, B,
  R, V, C, M, H.
* **Touch**: virtual joystick (lower left), drag to look, tap to inspect;
  panels become a top sheet in portrait; the lower-left corner stays free.
* No tasks, collectables or points gate the narrative.

## 4. Quranic references

Primary: **41:15–16, 46:21–25, 69:6–8**. Supporting: 7:65–72, 11:50–60,
26:123–140, 29:38, 46:26, 51:41–42, 54:18–21, 89:6–8 (58 verses). Details and
how each is used: [CONTENT-SOURCES.md](CONTENT-SOURCES.md).

## 5. Assets and licensing

Everything visual and audible is generated in code; three.js (MIT) and the
Amiri Quran font (OFL 1.1) are the only runtime dependencies; Quran text from
Tanzil (CC BY 3.0, verbatim) and Pickthall (1930, public domain). No external
services, tracking or keys. See [ASSETS-AND-LICENSES.md](ASSETS-AND-LICENSES.md).

## 6. Tests performed (actual results)

| Test | Result |
| --- | --- |
| `npm run typecheck` (app + Vite config) | pass |
| `npm run lint` (incl. ban on `innerHTML` & co.) | pass, 0 problems |
| `npm test` — 43 tests: Quran data (ranges, Tanzil notice, key verses verbatim, Quran.com links), seven chapters ↔ narration timings, every narration line labelled, every quotation verbatim from the cited verses and only in Quranic lines, primary passages cited, 69:7 duration + "shortened" disclosure, 46:25 aftermath and the disclaimer about modern disasters, no measured-weather units and only qualified geographic identifications, panels classified with resolvable refs, layout (buildings clear of streets/plaza/hall, walls, 50 columns, a monument on every high place, dunes upwind), height grid, storm phases, front motion, **exactly 8 days / 7 nights alternating**, smooth nights (no flashes), determinism and value ranges, controller, wind field, sand drifts, collapse direction, collision, director, settings | 43/43 pass |
| `npm run quran:verify` (Quran.com + AlQuran.cloud) | 58 verses: **0** Arabic letter-level mismatches, **0** Pickthall mismatches |
| `npm run build` | pass (JS ≈ 294 kB + three.js 553 kB, ≈ 235 kB gzipped; CSS 21 kB; Arabic font subset) |
| Visual checks in headless Chrome (ANGLE/Metal) at 1400×860: intro; free mode before / storm / aftermath; the approach from the street, the gate tower, the north-east and a high place; arrival; streets, the hall and the oasis in the storm; a storm night; the aftermath (streets, hall, oasis, overview); all seven guided chapters at 3–4 moments each | rendered correctly after fixes (see below) |
| Phone layout (375×812, touch emulation, auto → low quality): intro, free mode with joystick, information sheet, guided card with storm chip, verse reader | fits; controls usable |
| Interaction (scripted in headless Chrome): W key walks the player (5 m in 1.5 s); Esc closes an open panel; picking returns **cloud** during the approach (looking at the dust wall), **wind** inside the storm, **emptyStreets** in the aftermath; audio context starts after a gesture, stays at zero gain while muted, wind voices/buffeting follow the storm when unmuted, mute ramps down at once | pass |
| Standalone build (`node standalone/build-standalone.mjs people-of-ad-and-devastating-wind`) | pass — 1.0 MB single file, listed in the launcher |
| Console | no errors or warnings from the app after fixes |

Fixed during testing: a GLSL name clash with three.js's instancing chunk
(shrubs, loose objects); fallen upper storeys toppled as huge slabs that read as
floating — masonry now collapses and sinks, with rubble heaps; sand streaks and
the screen veil read as glowing streaks / rain — toned down and kept
horizontal; dust bursts were too bright; the storm was too bright overall —
darker light, deeper nights, less exposure boost; aerial views in the storm were
an opaque wall of fog — dust fog thins for high cameras; the dust wall first
read as a flat curtain, then as "bubbles" — now billowing sheets with relief
lighting and a rolling skirt; a seam between the dust sky and fogged land;
cone-shaped hills — now mesas with scarps and scree; awkward framings in
chapters 2 and 3; the terrain mesh was too dense (≈1.7 M triangles in total) —
reduced; 46:21–26 listed twice in the passages reader; "Places" missing from
the menu on phones; muting faded out over a second or two — now immediate.

## 7. Remaining limitations

* **Devices**: tested in desktop Chromium (headless, Apple M1) and a 375×812
  touch emulation. Not tested on physical iPhone / iPad / Android devices or in
  Safari / Firefox. The code avoids WebGPU and newer APIs and uses
  iOS-specific touch handling, but frame rates on older phones are unknown;
  "auto" picks low quality on small screens and adaptive resolution lowers the
  pixel ratio when slow.
* **Load**: the high-quality scene draws ~1.3–1.4 M triangles including the
  shadow pass (settlement, palms, terrain); low quality is far lighter.
* **Visual simplifications**: the dust wall is layered sheets and sprites, not
  a volumetric simulation; sand drifts are pre-baked and grow with the storm;
  buildings collapse by a scripted per-unit animation, not physics; fallen
  pieces other than columns do not block walking; flying objects can pass
  through walls.
* **Sound** was verified to start, mute and follow the storm without errors,
  but its character could only be judged by its design, not by listening.
  It avoids continuous noise beds (per earlier feedback on the Lot simulation);
  if the storm's howl is still unwelcome, lower "Wind and environment" or mute.
* **Language**: English only (the locale structure supports adding Kurdish or
  others).

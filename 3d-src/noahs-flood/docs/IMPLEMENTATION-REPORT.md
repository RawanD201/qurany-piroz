# Implementation report — The Flood of Noah

Date: 2026-10-09

## Repository situation

The working folder (`3D Simulations/`) was empty: no existing framework,
routing or build to integrate with. The experience was therefore built as a
self-contained, statically deployable project in `noahs-flood/`, served at
`/noahs-flood/` by default, so that a future `moses-sea/` sibling stays fully
independent. No existing files were modified.

## Files and folders created

```
3D Simulations/
  README.md                       folder convention for simulations
  .claude/launch.json             dev/preview server definitions for the Claude desktop browser pane
  noahs-flood/
    package.json, package-lock.json, tsconfig.json, vite.config.ts, eslint.config.js, .gitignore
    index.html, public/favicon.svg
    README.md
    docs/ ARCHITECTURE.md, CONTENT-POLICY.md, DEPLOYMENT.md, ASSETS.md, IMPLEMENTATION-REPORT.md
    scripts/ build_quran_data.py, quran-source/*.json, bible-source/*.json
    src/ main.ts
         app/ App.ts, CameraDirector.ts
         core/ types.ts, math.ts, noise.ts, env.ts, events.ts, settings.ts, quality.ts, uniforms.ts
         content/ chapters.ts, objects.ts, quran/{arabic,translation-en-pickthall,index,types}.ts, bible/genesis-kjv.ts
         i18n/ index.ts, en/ui.ts, en/content.ts
         narrative/ Timeline.ts
         world/ layout.ts, terrainHeight.ts, heightTexture.ts, arkPose.ts, Terrain.ts, Vegetation.ts,
                Settlement.ts, Figures.ts, Ark.ts, Landmarks.ts, ark/{hull,site}.ts
         env/ waves.ts, Atmosphere.ts, Water.ts, BigWave.ts, Springs.ts, water/waterShader.ts
         audio/ AudioEngine.ts
         controls/ PlayerController.ts, controls.css
         interaction/ Interactions.ts
         ui/ UI.ts, dom.ts
         styles/ app.css, ui.css
    tests/ content.test.ts, world.test.ts
```

About 13,000 lines of TypeScript/CSS/GLSL. Dependencies: `three` and the
`@fontsource/amiri-quran` font only (plus dev tooling).

## How to run, build and deploy

```bash
cd noahs-flood
npm install
npm run dev        # http://localhost:5173/noahs-flood/
npm run check      # typecheck + lint + tests + production build → dist/
npm run preview    # http://localhost:4173/noahs-flood/
```

Deploy the contents of `dist/` to `/noahs-flood/` on the website. Configure the
base path with `NOAH_BASE_PATH` and the "Return to the main website" target with
`VITE_MAIN_SITE_URL`. See `docs/DEPLOYMENT.md` for caching and security headers.

**Route / entry point:** `/noahs-flood/` → `index.html` (single page).

## Implemented

- **Quranic content**: 70 verses (Arabic verified against two independent
  digitisations; Pickthall translation verified against two copies), nine
  guided chapters with 58 timed captions, 14 inspectable objects, every text
  labelled Quran / Quranic summary / Interpretation / Bible (Genesis) /
  Reconstruction with references. Tests enforce verbatim quotations.
- **The ark (per the project owner's instruction)**: proportions and features from
  Genesis 6:14–16 (300 × 50 × 30 cubits → 137 × 23 × 14 m, rooms, pitch, a
  one-cubit window under the roof, a side door, three storeys), clearly labelled
  "Bible (Genesis)", with an interpretation note that the Quran gives no
  dimensions. Built progressively during the construction chapter, floats on the
  rising water, rides the swell, and settles on the mountain ledge.
- **Environment**: procedural terrain, river, vegetation, settlement, figures
  (faceless silhouettes; Noah never depicted), animated sky, rain, fog,
  photosensitivity-limited lightning, Gerstner water with depth tint and foam,
  springs, the great wave of 11:43, receding water.
- **Guided mode**: scripted cameras, continuous environment timeline, captions,
  play/pause, replay, previous/next, chapter navigator, "Explore here",
  completion screen.
- **Free exploration**: keyboard + mouse (pointer lock or drag), touch joystick +
  drag look + tap to inspect, walking on terrain and through all three storeys,
  roof and ramp of the moving ark; collision, deep-water and edge limits;
  automatic rescue onto the ark if the flood overtakes the player.
- **Interface**: loading, intro with source legend, HUD, verse reader (Arabic in
  Amiri Quran + translation, chapter or full passages), object panels, chapters,
  settings (quality, sound, reduced motion, sensitivity, invert Y, markers, text
  size), help, about & sources (with the Tanzil notice), pause menu, toasts,
  completion and a text-only fallback when WebGL 2 is unavailable.
- **Audio**: procedural soundscape (wind, rain, swell, river, crowd murmur,
  birds, construction knocks, hull creaks, thunder, the great wave).
- **Robustness and performance**: quality presets with automatic selection,
  dynamic resolution, chunked/instanced/merged geometry, shader pre-compilation,
  loop and audio stop when paused or hidden, context-loss screen,
  orientation/resize handling, guarded storage, full disposal.
- **Security**: no secrets or external services; production CSP meta tag;
  DOM built with `textContent` only (lint rule forbids `innerHTML`); external
  links use `rel="noopener noreferrer"`.

## Tests performed and their actual results

Automated (all passing on the final build):

- `npm run typecheck` — no errors.
- `npm run lint` — no errors or warnings.
- `npm test` — 22/22 tests passed: Quran data integrity (70 verses, no Basmala
  in 71:1, translation source), every reference valid, every Quran and Genesis
  quote verbatim, cue timing, chapter-to-chapter environment continuity, camera
  key ordering, the ark never sliding across dry ground, the son visible only
  above water, ground spawns dry, and spawn points clear of buildings/trees at
  low and high quality.
- `vite build` — succeeds: JS 792 KB (218 KB gzip), CSS 19 KB, Arabic font 46 KB.

Manual, in the Claude desktop app's built-in Chromium browser (dev server and
production preview):

- Intro → guided journey; HUD, captions with badges/references, transport bar.
- Verse reader: Uthmani Arabic renders in Amiri Quran with verse markers; tabs.
- Info panels: settlement (summary + reconstruction); ark (Quran + Genesis + interpretation + reconstruction).
- Free mode: keyboard walking (6.4 m in 1.5 s), crosshair focus, E to inspect, look hint.
- Walking on the ark: roof → hatch stair → third storey; second storey → door → landing → ramp → ground.
- Pause menu (P), restart chapter, Space play/pause, N next, completion screen,
  explore after completion, main menu.
- Visual checks of every chapter state, including the son on the hill, the
  great wave, and the ark resting on the ledge.
- Mobile emulation (375 × 812, touch): intro and HUD layout, joystick (synthetic
  touch events moved the player 8.2 m), drag-to-look (25° for an 80 px drag).
- WebGL 2 unavailable (stubbed): fallback screen with the full text-only story.
- Production preview: no Content-Security-Policy violations, no console errors;
  the font loads from the site itself.
- Audio: AudioContext starts on the first click; layer gains follow the storm.
  Output was not listened to.
- Performance probe (desktop, high profile, pixel ratio 2): 69–93 draw calls,
  0.74–0.85 M triangles, < 1 ms CPU per frame. GPU frame time was not measurable
  in this environment.

Not performed:

- No testing on physical iPhone, iPad or Android devices, or in Safari or
  Firefox. Touch and pointer lock were exercised only with synthetic events in
  Chromium emulation; real pointer-lock acquisition was not verified.
- No long-session memory profiling (disposal paths are implemented but were not
  measured with heap snapshots).

## Known limitations

- Scale, timing, weather and the look of places and people are artistic
  choices (all labelled). The water is opaque and approximate; the great wave is
  a staged effect.
- Terrain/vegetation detail is fixed at load; higher-quality changes fully apply
  after a reload.
- The ark interior's lighting is approximate on low quality (no shadows).
- Captions only; no voice narration. English, Central Kurdish (Hevi) and Arabic (with al-Tafsir al-Muyassar).
- The raycast against the merged houses mesh is unaccelerated (fine at current
  sizes; a proxy or BVH would help if the settlement grows).

## Revision 2 (2026-10-09) — feedback on the ending and the animals

Feedback: the water remained around the ark when it rested; no animals were seen
entering; none were seen in the ark during the flood.

Changes:

- **Water subsides**: chapter 8 now ends with the ark settling on the ledge; in
  chapter 9 the water falls below the ledge within ~18 s and drains back to a
  swollen river by the end, uncovering muddy land; the town reappears only as
  low ruins.
- **The procession**: ten animal kinds (camel, cattle, horse, donkey, sheep, goat,
  gazelle, lion, bear, elephant), exactly two of each, built procedurally with a
  leg-swing gait shader; they gather on the terrace as the flood begins, walk in a
  column along the hull, up the ramp and through the door, followed by the
  believers (chapter 5 lengthened to 76 s with new camera framing). Birds fly in
  through the window gap.
- **Inside the ark**: each pair rests in its own room on the door-level storey
  (and blocks walkers there in free mode). Chapter 6 now opens inside the ark,
  travelling down the aisle past the rooms, up the ramps and stair to the roof.
- **Leaving the ark** (11:48): once the ledge is dry, the believers and then the
  pairs come down the ramp and spread over the ledge (new `disembark` timeline
  key); birds fly out.
- Camera: view directions are interpolated (instead of look-at points), removing
  overshoot between shots with very different target distances.
- New captions/labels: a reconstruction note on life inside the ark; updated notes
  that the ten kinds are symbolic and that the procession out is an artistic
  depiction.

Tests after the change: typecheck and lint clean; 24/24 tests pass (two new
staging tests: the column stays on dry ground; the ark rests through chapter 9,
nobody disembarks before the ledge is dry, and the water drains below 4 m);
production build succeeds. Verified in the built-in browser: the procession on
the terrace and the ramp, the elephants at the door, the pairs in their rooms
during chapter 6, the dry ledge with the ramp lowered, the disembarkation, the
drained plain with ruins, and that a walker is stopped by a resting pair. The
standalone file (`standalone/noahs-flood/index.html`) was rebuilt with the other
session's script and checked over a local HTTP server (the browser pane cannot
open `file://` URLs); not re-tested from `file://` itself.

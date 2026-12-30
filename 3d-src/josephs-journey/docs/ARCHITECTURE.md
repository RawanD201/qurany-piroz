# Architecture — Joseph's Journey (Three.js)

A Vite + TypeScript single-page experience rendered with Three.js (r186,
WebGL 2), following the structure of the sibling simulations. No framework, no
game engine, no external assets: geometry, shading and sound are generated in
the browser.

## 1. Principles

1. **Quran first, everything else labelled.** Narrative text lives only in
   `src/i18n/<lang>/content.ts`; structure in `src/content/`. Quran excerpts are
   verbatim (tested). See `docs/CONTENT-POLICY.md`.
2. **Depiction.** Prophet Yusuf and Prophet Ya'qub are faceless silhouettes,
   seen from behind, from the side or at a distance (tested for every shot).
3. **Pure staging.** Everything that moves is a pure function of (chapter, shot,
   time): environment keyframes, blocking (figures) and the camera path. Guided
   playback, chapter jumps, free exploration and the tests all evaluate the same
   functions.
4. **Mobile first.** One stage visible at a time, instancing and merged
   geometry, no post-processing, one shadow-casting light, a fixed rig of two
   point lights, quality presets and dynamic resolution, the loop stops while
   paused or hidden.
5. **Clean disposal.** Every module frees its GPU resources and listeners.

## 2. Chapters, shots and stages

```
ChapterDef ─ shots: ShotDef[] ─ stage: StageId          (one of 10 environments)
                               ├ duration (s)           (fits the captions)
                               ├ env: EnvKeyframe[]     (light, props, dream symbols...)
                               ├ actors: Record<id, ActorKey[]>   (blocking)
                               ├ camera: CameraKey[]    (guided camera)
                               └ cues: NarrationCue[]   (labelled captions)
```

- `content/chapters.ts` — the ten chapters (44 shots, about 31 minutes). `seq()` lays captions out
  back to back, never shorter than their reading time; `shot()` extends the shot
  to fit them.
- `narrative/Timeline.ts` — chapter time → shot index and normalised shot time,
  the evaluated `EnvState`, the active caption and the **cut** (a 0.55 s dip to
  black on each side of a change of shot; the stage switches at the midpoint).
- `core/env.ts` — monotone-cubic keyframe tracks per env key; keys a shot does
  not mention keep their defaults.
- `narrative/blocking.ts` — marks (named positions with a facing) and paths per
  stage. An actor walks between keys (along a path when both keys are on it),
  faces where it walks, turns to its mark's facing or a `face` mark, blends poses
  over 1.2 s, fades in/out, can grow (`scale`) and can travel in time-lapse.
  Groups keep a loose formation, each member slightly out of step.
- `narrative/cameraPath.ts` — Catmull-Rom through camera keys (world positions
  or offsets from an actor), looking at points or at an actor's head.
- `app/CameraDirector.ts` — applies the path, keeps the camera above the ground
  and out of everything that stands or moves on the stage (`controls/solid/guard.ts`),
  adds a subtle hand-held drift (not with reduced motion).
- `narrative/ways.ts` — once for a shot, the figures' straight lines are led
  around what stands there, the animals and each other.
- `world/stages/standing.ts` — what is solid: every part a geometry builder or a
  plant puts up records itself, so nothing has to be listed twice; plus door
  leaves, people and animals as they are at that moment.

## 3. Stages (`src/world/stages/<id>/`)

Each stage has a pure `layout.ts` (ground function, marks, paths, cast,
obstacles, walk bounds, camera keep-out solids — used by the renderer, the
walking model and the tests) and a renderer class extending `BaseStage`.

| Stage | Chapters | Contents |
| --- | --- | --- |
| `homeland` | 1, 2, 9, 10 | Goat-hair tents (Jacob's open at the front), fold with sheep, hearth, olive trees, hills, the dream's lights in the western sky, the two shirts, the brothers' camels |
| `well` | 2, 3 | Rocky wilderness, stone well head with a real shaft and water, frame, rope and pail, acacia, caravan |
| `road` | 3 | Gravel plains and dunes (time-lapse caravan), river valley with palms, reeds and a small market |
| `household` | 4, 5 | Walled compound: courtyard and pool, papyrus columns, east wing with three doors, banquet hall, growing garden, neighbouring houses |
| `prison` | 5, 6, 7 | Stone hall, heavy door, barred window with a sun-following shaft and motes, the two dreams as symbolic images with birds |
| `court` | 6, 7, 8 | Columned hall with clerestory shafts, dais and throne under a canopy, braziers, painted bands |
| `dream` | 6 | Twilight meadow by still water in mist: exactly seven fat cows, seven lean cows, seven green ears, seven dry ears |
| `storehouses` | 8 | Irrigated plots (stalks near, a crop canopy far) driven by growth/ripeness/dryness, canal and river, domed granaries, heaps and sacks, sheaves, birds |
| `market` | 9, 10 | Town wall with three gates and towers, distribution court with colonnade and raised seat, measures and heaps, houses, camels, saddlebags and the cup |
| `reunion` | 10 | Terrace at dusk with dais, pergola and braziers, river valley, city, the dream's lights returning |

`world/StageManager.ts` builds all ten at load (with progress), shows one at a
time, applies its light preset and copies its lamp requests into a fixed rig of
two point lights so the light count — and therefore every shader — never
changes on a switch. Shaders of every stage are compiled during loading.

## 4. The kit (`src/world/kit/`, `src/world/creatures/`)

| Module | Role |
| --- | --- |
| `surface.ts` | Procedural shading presets patched into `MeshStandardMaterial`: ground, rock, plaster (mud-brick), dressed stone, cloth, wood (world-space noise albedo + derivative bump) |
| `terrain.ts` | Height grids from a stage's ground function (vertex colours, optional holes), distant horizon bands |
| `geo.ts`, `architecture.ts`, `props.ts`, `rocks.ts` | Merged geometry: walls with openings and lintels, flat roofs, papyrus columns, steps, door leaves; jars, sacks, rugs, couches, lamps, braziers, the shirts, saddlebags, coins, the cup, measures, sheaves, bread, grapes |
| `plants.ts` | Instanced palms, olives, acacias, sycamore figs, pomegranates, shrubs, tufts, reeds, grain (growth, ripeness, dryness, glow uniforms; wind sway) |
| `water.ts` | Fresnel sky reflection, glint, ripples, flow |
| `effects.ts` | Lamp flames, soft glows, fake volumetric light shafts, mist, dust motes |
| `dreamBodies.ts` | The eleven stars, the sun and the moon: appear one by one, then incline and sink |
| `birds.ts` | Instanced birds with flapping wings |
| `creatures/figure.ts` | Faceless robed figures: 7 geometry variants, a 13-bone procedural rig, 14 poses, walk cycle, idle motion, dithered fades, a rim "outline of light" for the two prophets, the torn shirt |
| `creatures/quadruped.ts` | Camels (plain/loaded), fat and lean cows, sheep — signed-distance primitives meshed with Surface Nets at load, instanced with a GPU gait (hip swing, knee bend, grazing) |

## 5. Frame order (`app/App.ts`)

1. `Timeline.update(dt)` → shot, shot time, env, caption, cut.
2. Camera: free (`PlayerController`), guided (`CameraDirector`), dream explorer
   (frames the selected symbol), or the intro orbit.
3. `syncFrame`: env (overridden while the dream explorer is open), activate the
   stage, evaluate blocking → figure states, atmosphere, stage update, light rig.
4. Audio (sparse, event-driven), markers and inspect focus, captions and chip,
   cut fade, render, dynamic resolution.

## 6. Modes and navigation

Intro → guided (chapters play in order; transport bar: previous, play/pause,
replay, next, "Explore here"; the story timeline jumps to any chapter; keys 1–9,
0) ↔ free exploration (each chapter has its own place and spawn; "Watch this
chapter") → completion (explore, restart, read all verses, reflection).
Chapter jumps fade through black. Panels pause the guided journey.

## 7. Interaction

`interaction/Interactions.ts` raycasts the active stage's pick proxies (ground
occludes), shows constant-size markers (brighter for the chapter's focus
objects), and reports what the screen centre points at in free mode. 34
inspectable objects (`content/objects.ts`) open panels with labelled sections
and clickable references. The king's dream symbols open the dream explorer in
chapter 6.

## 8. Sound

`audio/AudioEngine.ts` — Web Audio synthesis, quiet by design: no continuous
noise beds. Sparse cricket trills at night, birds by day, an occasional sheep or
camel, rare soft gusts, drips in the well and the prison, and story events:
doors closing, the pail and its splash, the cup's clink, grain poured, soft
chimes as the dream's lights appear and as the king's dream unfolds. No voices,
no music.

## 9. Tests (`npm test`)

- `tests/content.test.ts` — the 98 verses, no Basmala, the three documented
  corrections and nothing else, sections without gaps; ten chapters in order;
  reading ranges cover 12:4–101 once each; captions fit, do not overlap, are
  readable in time; Quran captions and panel sections verbatim; summaries cite
  verses; interpretations are attributed; exactly four dream symbols of seven;
  no invented names, no dates, no claimed location of the well.
- `tests/world.test.ts` — grounds finite; spawns on open ground; marks and paths
  resolve; walls block and doorways and gates let one through; every actor and
  camera reference exists and evaluates; **the two prophets are never framed
  face-on from close by**; cameras out of walls and pillars; cuts dip to black
  and every shot plays in order; captions only in guided mode.
- `tests/solid.test.ts` — plays every shot on the built stages: camera, people and
  animals go through nothing. `tests/shapes.test.ts` holds the solids against the
  triangles that are really drawn.

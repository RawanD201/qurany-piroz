# Architecture — Thamud and the She-Camel (Three.js)

A Vite + TypeScript single-page experience rendered with Three.js (r186,
WebGL 2), following the structure of the sibling `noahs-flood` project. No
framework, no game engine, no external assets: geometry, textures and sound are
generated in the browser.

## 1. Principles

1. **Quran first, everything else labelled.** Narrative text lives only in
   `src/i18n/<lang>/content.ts`; structure in `src/content/`. Quran excerpts
   are verbatim (tests). See `docs/CONTENT-POLICY.md`.
2. **Depiction.** Prophet Salih is never depicted. People are faceless
   silhouettes. The attack on the she-camel is distant and can be avoided.
3. **Environment-driven.** Every time-varying visual and sound derives from the
   per-frame `EnvState` (`src/core/types.ts`) — never from chapter ids — so
   guided playback, free exploration and chapter jumps stay consistent. The
   she-camel's position is a pure function of `env.camelPath`.
4. **Mobile first.** Quality presets, dynamic resolution, instancing/merging,
   no post-processing, one shadow-casting light, no per-frame allocations in
   hot paths, the renderer stops while paused or hidden.
5. **Clean disposal.** Every module frees its geometries, materials, textures
   and listeners in `dispose()`; the app disposes everything on exit/pagehide.

## 2. Coordinates and layout

Metres, `+Y` up, north = `-Z`, east = `+X`, origin = the settlement square.
Everything placed in the story is in `src/world/layout.ts`: the square and its
ledge, the well and three troughs, fields, spring, grove, fold, pasture, ten
houses, 20 rock massifs (3 carved, 10 uncarved near, 7 on the skyline) with 17
facades (4 enterable), worn paths, the she-camel's route (`CAMEL_ROUTE`, with
named stops: square, trough, pasture, attack) and the believers' road.

`terrainHeight(x, z)` (`world/terrainHeight.ts`) is the single ground function:
flat valley floor, swells, dunes, distant hills and sand banked against the
rocks (not in front of facades).

## 3. Rock massifs and carved dwellings

`world/rock/massifShape.ts` defines each massif analytically as a star-shaped
solid `r(θ, y)`: elliptical, lobed footprint; taper and undercut base; height-
varying lumps; vertical runnels; irregular eroded strata; talus apron; variable
wall height and a rounded crown. A carved facade flattens the wall onto a plane
recessed behind the natural rock (rock flanks remain on either side).

`world/Rocks.ts` builds a (θ, row) grid per massif, cuts the grid away over
each facade panel and replaces it with an exact panel (doorway, reveal, steps
or ledge, mouldings in three styles), a glowing recess (warm at night while the
town lives) or an **enterable room** (baked door light + lamp light in a custom
shader). Rubble grows and stones fall with `env.ruin`. The same shape functions
drive walking collision (`blocked`, `floorAt`, `indoors`), the camera's
keep-out test, the terrain banks and the tests.

Procedural surface shading (`world/shaders.ts`) patches `MeshStandardMaterial`:
world-space sandstone (strata, colour bands, desert varnish, sand on ledges),
sand (ripples near the viewer, furrows in fields), plaster/stone courses; a
derivative bump; the post-event dust coat and the blast flash.

## 4. The she-camel

| File | Role |
| --- | --- |
| `world/camel/camelShape.ts` | 28 bones; ~45 signed-distance primitives (ellipsoids, tapered capsules) smoothly unioned, each bound to a bone and a coat colour |
| `world/camel/surfaceNets.ts` | Naive Surface Nets polygoniser (block-skipping far from the surface) |
| `world/camel/camelModel.ts` | Mesh + gradient normals + skin weights (top 4 bones by distance falloff) + vertex colours; skeleton in bind pose |
| `world/camel/CamelRig.ts` | Procedural animation: pacing gait with planted feet (lateral pairs step together, body rolls to the supporting side), sliding shoulder/hip, two-bone IK per leg with a leaning, tucking cannon bone; neck poses solved numerically (drink, graze, rest); look-at, chewing, tail; the fall (hind legs first, then front, then head) |
| `world/camelPose.ts` | Position/heading/speed from `env.camelPath` along `CAMEL_ROUTE` |
| `world/Camel.ts` | SkinnedMesh, hair shading, dithered fade, terrain pitch, pick proxy, footfall events |

Mesh size: ~15 k (low) / 27 k (medium) / 43 k (high) triangles, built in
0.2–0.5 s at load.

## 5. Frame order (`app/App.ts`)

1. `Timeline.update(dt)` → `EnvState` (monotone-cubic tracks; smooth blend on
   forward chapter changes, fade-to-black + snap otherwise), then the viewing
   choice for chapter 6 is applied (`syncEnv`).
2. `CamelPoseSolver.update()` → `CamelPose` (she waits while the visitor stands
   in her way, and then catches up with the story).
3. Camera: `PlayerController` (free), `CameraDirector` (guided: world- or
   camel-relative keys, gentle path for chapter 6 when chosen; kept out of
   everything solid; a blend takes an open way, or the fade), or the intro
   orbit above the rock (`app/orbit.ts`); then earthquake shake (reduced with reduced motion).
4. Shared uniforms (`uTime`, `uQuake`, `uRuin`, `uLife`, `uDust`); the
   atmosphere writes sun/sky/fog/wind/daylight/night/flash.
5. Modules: atmosphere, terrain, rocks, settlement, vegetation, camel, people,
   effects; audio; interactions (markers, crosshair focus); captions and the day
   chip; render; dynamic resolution.

## 6. Modules

| Area | Files |
| --- | --- |
| App shell | `main.ts`, `app/App.ts`, `app/CameraDirector.ts`, `app/orbit.ts` |
| Core | `core/*` — types, math, noise, env tracks, settings (guarded storage), quality + dynamic resolution, uniforms, events, dispose |
| Content | `content/chapters.ts`, `content/objects.ts` (+ reflection), `content/quran/*` |
| i18n | `i18n/index.ts` (language choice, digits, separators), `i18n/{en,ckb,ar}/ui.ts`, `i18n/{en,ckb,ar}/content.ts` |
| Narrative | `narrative/Timeline.ts` |
| World | `world/layout.ts`, `terrainHeight.ts`, `Terrain.ts`, `rock/massifShape.ts`, `Rocks.ts`, `Settlement.ts`, `Vegetation.ts`, `People.ts` (+ `people/animals.ts`), `Camel.ts` (+ `camel/*`), `camelPose.ts`, `Effects.ts`, `walkWorld.ts`, `shaders.ts`, `waterMaterial.ts`, `geo.ts`, `path.ts` |
| Environment | `env/Atmosphere.ts` |
| Audio | `audio/AudioEngine.ts` |
| Controls | `controls/PlayerController.ts`, `controls/controls.css`, `controls/solid/*` (what is solid, the camera's guard, the crowd) |
| Interaction | `interaction/Interactions.ts` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `styles/*.css` |

## 7. Walking

Positions are tested against the rock (radial shape test with exceptions for
carved passages and rooms) and one grid of circles and boxes with heights
(`controls/solid/solids.ts`): houses, courtyard walls, stairs, troughs, well,
stalls, fold, palms, acacias, large shrubs and stones, the carvings and shelves
of the dwellings, and after the event what is left of the houses and the stones
before the rock. The camera asks the same list, and so do the figures: the
`Crowd` (`controls/solid/crowd.ts`) takes people and flocks round all of it,
round the visitor, round the she-camel and round one another. The visitor stops
at figures and is led out of what comes to lie, or appears, on the very spot.
Movement slides along obstacles axis by axis; the
floor comes from `floorAt` (steps and room floors) or the terrain; steps up to
0.6 m are climbed; the play radius is 430 m.

## 8. Sound

`audio/AudioEngine.ts` — procedural Web Audio, quiet by design (no continuous
noise beds): wind only in occasional gusts, occasional everyday sounds near the
town, a very low crowd bed under shuffling footsteps, short insect trills,
pours and splashes at the well, birds, the she-camel's footfalls and grumbles,
a low rumble and falling stones during the earthquake, a low tone with the
dread, and the Cry: a deep boom with a long roar and reverberation (the same
synthesis as the boom in the people-of-lot simulation).

## 9. Performance (measured, headless Chrome, 1280×800)

| Preset | Draw calls | Triangles (incl. shadow pass) | Camel |
| --- | --- | --- | --- |
| low | 29–41 | 0.29–0.40 M | 15.5 k |
| medium | 49–61 | 0.88–1.04 M | 27.7 k |
| high | 51–62 | 1.26–1.53 M | 43.3 k |

Geometry and texture counts stay constant across chapter jumps.

## 10. Tests (`npm test`)

- `tests/content.test.ts` — 70 verses bundled (57 main + 13 supporting), the
  passages named in the brief, no Basmala, sources identified; chapter order,
  valid references, complete and continuous keyframes, cue timing, camera keys,
  the sensitive chapter; narrative events (forward-only, walking-pace camel;
  drinking on her day and grazing on theirs; the attack ending with her gone;
  three days and three sunsets; the believers gone before the Cry; morning,
  ruin and no life afterwards; an empty, settling aftermath); verbatim Quran
  quotes in captions and panels; attributed interpretations; no miraculous
  origin presented as Quranic.
- `tests/world.test.ts` — at low and high quality: spawns on open ground, the
  she-camel's route and the believers' road walkable, every enterable dwelling
  reachable up its steps with solid walls, rock and the well blocking; facades
  never overlap; rooms inside solid rock; the she-camel faces into her trough;
  terrain finite and flat in the valley; camera keys outside the rock.
- `tests/solid.test.ts` — plays the whole story: neither the camera nor anyone
  who moves goes through a thing or a figure; the camera's way is open at every
  quality; the she-camel waits for the visitor, who is never shut in.
  `tests/shapes.test.ts` — what is really drawn is also in the list of obstacles.
- `tests/camel.test.ts` — Surface Nets on a sphere; camel proportions,
  normalised skin weights, triangle budget; planted feet stay within 5 cm while
  walking and return home at rest; drinking reaches the trough; the fall
  brings body, knees and head down.

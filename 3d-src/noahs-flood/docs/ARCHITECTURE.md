# Architecture — Noah's Flood (Three.js)

A Vite + TypeScript single-page experience rendered with Three.js (r186, WebGL 2).
No framework, no game engine, no external assets: geometry, textures and sound are
generated in the browser.

## 1. Principles

1. **Quran first, everything else labelled.** Narrative text lives only in
   `src/i18n/<lang>/content.ts`. Quran and Genesis excerpts are verbatim (tests).
   See `docs/CONTENT-POLICY.md`.
2. **Depiction.** Prophet Noah is never depicted. Other people are shown
   without faces, in undyed wool and linen; animals are symbolic pairs.
3. **Environment-driven.** Every time-varying visual and sound derives from the
   per-frame `EnvState` (`src/core/types.ts`) and `ArkPose` — never from chapter
   ids — so guided playback, free exploration and chapter jumps stay consistent.
4. **Mobile first.** Quality profiles, dynamic resolution, instancing/merging,
   post-processing on medium and high only, at most one shadow-casting light, no per-frame
   allocations in update paths.
5. **Clean disposal.** Every module frees its geometries, materials, textures
   and listeners in `dispose()`.

## 2. Coordinates

- Metres, `+Y` up, north = `-Z`, east = `+X`. Terrain disc radius 800 m plus a far
  ring to 4.5 km; water to 6 km.
- `terrainHeight(x, z)` (`world/terrainHeight.ts`) is the single analytic ground
  function used by the mesh, placement, walking, the camera and the ark.
- `env.covered` (0..1) is how far the flood has hidden the land. Beyond the
  ground the story uses, terrain, plants and water depth are drawn sunk by
  `landSink(env)` (`LAND_SINK_GLSL` in shaders), so no mountain shows in the heart
  of the flood. `terrainHeight` itself never changes; use `seenHeight` for what a
  viewer sees.
- **Ark-local space**: origin = centre of the hull bottom, `+Z` toward the bow
  end, `+Y` up. With heading `yaw`, local `+X` → world `(cos yaw, 0, −sin yaw)`.
  The door and boarding ramp are on local `−X`.
- Key places (`world/layout.ts`): settlement (60, 40); construction terrace
  (−150, −10) at 11 m; son's hill (170, −170) ≈ 45 m; mountain peak (110, −690);
  ledge (110, −478) at 100 m where the ark rests.

## 3. The ark (Genesis 6:14–16)

`ARK` in `world/layout.ts`: 300 × 50 × 30 cubits at 0.4572 m → 137.2 × 22.9 ×
13.7 m; draft 6 m; three storeys (floors at 0.6, 4.8, 9.0 m); a one-cubit window
gap under the roof; a side door at second-storey level; rooms along both sides.
`world/Ark.ts` builds it from slabs (`world/ark/hull.ts`), reveals it with
`env.arkBuild` (keel → frames → walls → floors → pitch → roof), and exposes walk
surfaces (roof, stair, three floors, interior ramps, doorway, landing, ramp),
every part as a solid thing for as long as it is shown (`parts`) and
interactables. `world/arkPose.ts` places it every frame: along `ARK_PATH` by
`env.arkPath`, at `max(ground under keel, water − draft + swell)`, with pitch and
roll from the shared wave model.

## 4. Frame order (`app/App.ts`)

1. `Timeline.update(dt)` → `EnvState` (monotone-cubic keyframe tracks, including
   `boarding` and `disembark` for the procession; smooth
   blend on forward chapter changes, fade-to-black + snap otherwise)
2. `ArkPoseSolver.update()` → `ArkPose`
3. Camera: `PlayerController` (free), `CameraDirector` (guided/complete; keys may be
   in world or ark space; views are interpolated as compass bearing and height, so a
   shot pans along the horizon and can travel through the ark's interior) or the intro orbit.
   The guided camera glides to another moment only where a way there is open
   (`CameraDirector.open`, `app/scout.ts`), and fades over otherwise
4. App writes shared uniforms (`uTime`, `uWaterLevel`, `uWaves`, `uArk*`, and
   `uMudLine`, which darkens ground the receding flood has uncovered)
5. Modules update (atmosphere first: it writes sun/sky/fog/wind/wetness uniforms)
6. Audio, interactions and UI; `PostFX.render()` (or `renderer.render()` on low);
   dynamic resolution

## 5. Modules

| Area | Files | Notes |
| --- | --- | --- |
| App shell | `main.ts`, `app/App.ts`, `app/CameraDirector.ts` | boot, WebGL probe, loading, modes, pause, fades, resize, visibility, context loss, cleanup |
| Core | `core/*` | types, math, seeded noise, env tracks, settings (guarded storage), quality presets + dynamic resolution, shared uniforms, events |
| Content | `content/chapters.ts`, `content/objects.ts`, `content/quran/*`, `content/bible/*` | language-independent structure; verified texts |
| i18n | `i18n/index.ts`, `i18n/{en,ckb,ar}/ui.ts`, `i18n/{en,ckb,ar}/content.ts` | all text in English, Central Kurdish and Arabic; language from `?lang=`, the saved choice (`quran-3d:language`) or the browser; `num()`/`sep()`/`joinList()` for digits and separators; add a language by adding a folder with the same shapes |
| Narrative | `narrative/Timeline.ts` | chapter clock, env evaluation, active cue |
| Graphics | `gfx/*` | generated detail textures, shared GLSL, height fog, warm light inside the ark, HDR pipeline (`PostFX.ts`: MSAA, bloom, light sharpening, grading), body sculpting (`sculpt.ts`) |
| Terrain | `world/Terrain.ts`, `world/terrainHeight.ts` | rounded ridges cut by downhill gullies (`crests` and `erosion` in `core/noise.ts`); disc + far ring with grass, soil, layered rock and mud blended per pixel; ground heights for water depth |
| Vegetation | `world/Vegetation.ts`, `world/plants/*`, `world/clearings.ts` | instanced palms, trees, shrubs, river reeds, grass with drifts of flowers, rocks in spatial chunks with a near and a far shape; wind sway; hidden once deep under water |
| Settlement | `world/Settlement.ts`, `world/settlement/*` | merged mud-brick blocks, compounds, plaza, well, stalls, five plain standing stones; low ruins once the flood has passed |
| Figures | `world/Figures.ts`, `world/figures/*` | sculpted animals with coats, and people without faces in undyed clothes; the procession (ten animal kinds × 2 with planted feet, then the believers) along an ark-local route — gathering, boarding, one pair per room on the door storey, leaving onto the ledge; birds; dithered fades |
| Walking | `world/figures/gait.ts`, `world/figures/Footprints.ts` | one set of formulas for the shader and the CPU: a foot stays where it was set down (62% of the stride), rolls off the toe and swings on, with the knee or hock following from hip and foot; each foot takes the height of the ground, ramp or deck below it; every new step presses a print (sandal, cloven, hoof, paw, pad, camel) into the earth, faded with time, cleared on a jump; checked in `tests/gait.test.ts` |
| Ark | `world/Ark.ts`, `world/ark/*`, `world/arkPose.ts` | see §3 |
| Landmarks | `world/Landmarks.ts` | pick proxies for the mountain and the son's hill |
| Atmosphere | `env/Atmosphere.ts` | sky dome with fbm clouds, sun + hemisphere light, camera-following shadows, fog, GPU rain, lightning (≥ 1.2 s apart, capped brightness) |
| Water | `env/Water.ts`, `env/water/waterShader.ts`, `env/waves.ts` | camera-centred polar grid; Gerstner waves matching the CPU model; derivative-based anti-aliasing; depth tint, foam; calm zone and discard inside the hull |
| Great wave | `env/BigWave.ts` | breaking-wave sheet + spray driven by `env.bigWave`; a depth-only copy of the sheet is drawn first so that the sea and land it hides are not shaded |
| Springs | `env/Springs.ts` | gushing columns, droplets, foam rings |
| Audio | `audio/AudioEngine.ts` | procedural Web Audio layers and events |
| Controls | `controls/PlayerController.ts`, `controls/controls.css` | keyboard/mouse (pointer lock or drag), touch joystick + drag look, walking on terrain and on the moving ark |
| Interaction | `interaction/Interactions.ts` | raycast picking with terrain occlusion, water/sky targets, hotspot markers |
| UI | `ui/UI.ts`, `ui/dom.ts`, `styles/ui.css` | screens, HUD, captions, dialogs (focus-trapped), toasts; DOM via `textContent` only |

## 6. Walking model

The player is either in **world space** (terrain) or **ark space** (riding the
ark: the ark-local position is stored and transformed by `ArkPose.matrix` every
frame; the view turns with the ark but never rolls). On each sub-step the
highest enabled ark surface within +0.65 / −1.25 m of the feet is chosen, which
handles stairs, ramps over floors and stepping off edges.

`world/SolidWorld.ts` knows everything one could run into: the town or its ruins,
plants and rocks, the building site, the ark's parts (in the ark's own space) and
the people and animals (`world/figures/crowd.ts`). The lists are taken from the
geometry as it is built (`controls/solid/outline.ts`), so what is drawn is what is
solid; grass and reeds give way. The visitor slides along it and can always step
out of somebody's way; `CameraGuard` keeps the guided camera out of it; the
townspeople and the procession go round it, round each other, and wait for the
visitor. Deep water (> 1.1 m),
slopes steeper than ~46° and the play radius block movement; if the flood
overtakes a player on the ground the app fades them onto the ark.

## 7. Performance

- High profile ≈ 70–95 draw calls and 0.75–0.85 M triangles (including shadows);
  low profile disables shadows, halves vegetation and rain, and caps the pixel
  ratio at 1. `DynamicResolution` lowers the pixel ratio when frames exceed ~24 ms.
- Only the camera-following sky, water, rain and figure meshes disable frustum
  culling; vegetation is chunked (260 m cells) so culling works, and each chunk
  switches to simpler shapes beyond 130 m.
- Shader compilation happens behind the loading screen (`compileAsync`).
- The render loop stops while paused or hidden; audio is suspended.

## 8. Tests (`npm test`)

- `tests/content.test.ts` — 70 verses present; no Basmala in 71:1; every
  reference valid; every Quran and Genesis excerpt verbatim; cue timing; chapter
  continuity; the ark never drags across dry ground; the son is visible only
  above the water; the boarding column stays on dry ground; the ark rests on the
  mountain throughout the last chapter, nobody leaves before the ledge is dry, and
  the water drains back toward the river; ground spawns stay dry.
- `tests/jumps.test.ts` — after a jump in the story the townspeople are in their
  places on the next frame; otherwise they walk there.
- `tests/solid.test.ts` — plays the whole story: the camera, its glides, the people,
  animals and birds, the visitor and the floating ark pass through nothing.
- `tests/shapes.test.ts` — compares that with the triangles that are really drawn.
  Both run at the low level; `LEVEL=high npx vitest run …` checks the high one.
- `tests/world.test.ts` — builds the real settlement and vegetation and checks
  every ground spawn point is clear of obstacles (low and high quality).

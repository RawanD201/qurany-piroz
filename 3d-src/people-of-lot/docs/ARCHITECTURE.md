# Architecture — The People of Lot

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this folder.

## Principles

* **Respect.** Prophets and angels are never depicted. People are faceless
  silhouettes; the messengers are an abstract light (`world/characters/Messengers.ts`).
* **Honesty about sources.** Every statement is classified (Quran /
  interpretation / later sources / artistic). Quran text is verbatim (Tanzil +
  Pickthall) and tested.
* **Offline-capable core.** The guided narrative is scripted locally.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  build DOM with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every class has `dispose()`; the App releases listeners, timers,
  GPU resources and the audio context. Shared textures carry `userData.shared`.
* **No new dependencies** beyond `three` and the Amiri Quran font.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, the township's centre at `(0, 0)`; north is `-z`, east `+x`.
Camera yaw `0` looks north; positive yaw turns left (Euler `YXZ`).

* `terrainHeight(x, z)` — analytic standing ground (plain, hills, eastern ridge
  with a saddle, far mountains, flattened township platform, road cut).
* Streets (`STREETS`), the departure route (`DEPARTURE_ROUTE`, from Lot's door
  through the east gate to the pass), the west road and field tracks.
* `buildings()` — deterministic generation (seeded RNG): houses and courtyard
  compounds aligned with the nearest street, separated by alleys, clear of
  streets, the square and gates. `buildings()[0]` is Lot's dwelling.
* `enclosure()`, `fields()`, scenery placements, `groundKind()` for picking.

## Terrain grid (`src/world/heightGrid.ts`)

A rectilinear grid: uniform spacing over ±320 m (the township and the area that
is overturned), then geometric growth to ±7 km. The terrain mesh is built from
it, and collision samples it with the **same triangle split**, so the walker
follows what is drawn.

## What is solid (`src/controls/`)

`Collision.ts` is the one list of what stands there, in both states of the
world. `TownBuilder` notes down every piece it builds, `Vegetation`, `Settlement`
and `Plate` do the same for plants, rocks and ruins (shapes: `obstacles.ts`).
`solid/throng.ts` holds the room that every person and animal takes up. The
visitor, the townspeople, the flock and `solid/guard.ts` (which keeps the story's
camera out of things) ask both. The household keeps its order, and waits when a
visitor stands in its way.

## Destruction (`src/world/destruction.ts`)

* `destructionAt(t)` — pure timeline: gathering → the Cry → overturning →
  stones → settling → done. Values: `gather`, `crySince`, `upheave`, `lift`
  (metres), `turn` (radians), `pit`, `looseSince`, `landedSince`, `overturn`,
  `stones`, `dust`, `ruin`, `progress`.
* `world/plate.ts` — the land that is turned over: its ragged outline
  (`plateDistance`), its position (`plateMatrix(lift, turn)`), and the pieces
  thrown out as it strikes (`ejecta`, `ejectaAt`: thrown, bouncing, at rest).
  `settlement/Plate.ts` draws it: one group carries the standing township, the
  plants and the ground surface, over a shell of layered earth that shatters
  into blocks. About four in ten houses break loose while it hangs.
* The fall is free fall; the lower edge strikes first and the rest slams down
  after it (`SLAM_SECONDS`). A wave then runs out through the ground (`uStruck`).
* `ruinShape(x, z)` — final, deterministic overturned ground (basin, rim,
  tilted slabs), baked by `ruinMap()` into an RGBA float texture (height,
  gradient, ash). The terrain vertex shader samples it with `GLSL_RUIN` using
  exactly the same bilinear scheme as `sampleRuin()` on the CPU.
* `DestructionController` is the only writer; the App mirrors its state into
  shared uniforms (`uRuin`, `uUpheave`, `uOverturn`, `uShake`, `uDust`, `uGather`).

## Moving along the timeline

`Director.seek(chapter, seconds)` applies the chapter's snapshot, then lets every
event happen in its order; `WorldControl.pass()` moves the world on between them
in coarse, silent steps. Any moment can therefore be reached in about 0.1 s.

## Rendering

* Buildings are merged by material (`settlement/TownBuilder.ts`); each part
  carries a pivot, an axis and a number of its own (`settlement/units.ts`), so
  that the vertex shader can let it break away and tumble (`uLoose`), with a
  matching `customDepthMaterial`. Windows carry `aGlow` for night lighting.
* Ruins and fallen stones are revealed as the overturning completes (fallen
  stones accumulate while stones fall). Blocks of the turned land
  (`ruinBlocks()`) lie with their layers upside down.
* Terrain: `MeshStandardMaterial` + `onBeforeCompile` (ground map for streets,
  paving and fields; detail noise; ruin deformation; ash).
* The ground is cut into squares so that those out of view are not drawn; it is
  drawn after what stands on it. Grass is left out when seen from high above.
* Post-processing (`gfx/PostFX.ts`): ambient occlusion, bloom, sun shafts, a
  light grade and dithering; left out at low quality.
* Sky: procedural dome (`gfx/Sky.ts`) matched to `FogExp2`.
  `TimeOfDay` blends presets and drives lights, fog, exposure and sky uniforms.
* Effects: GPU particle ring buffer (`gfx/puffs.ts`, only spawning
  touches the CPU), instanced stones with trails, the gathering cloud, the
  shockwave ring.
* Shadows: one directional key light; its frustum follows the walker, or covers
  the whole township when the camera is far away.
* Tone mapping ACES Filmic, sRGB output; custom shaders end with tone mapping +
  colour-space chunks.

## Frame order (App)

1. `input.consume()`; guided: `director.update()` (camera rig), free:
   `player.update()`.
2. `destruction.update(dt)` → shared uniforms; camera tremor (not with reduced motion).
3. Shadow focus; `env`, vegetation, settlement, townspeople, household,
   messengers, effects, markers update.
4. Hover picking (desktop, throttled), audio update, adaptive resolution,
   `renderer.render()`.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data | `world/layout.ts`, `heightGrid.ts`, `destruction.ts`, `ruins.ts`, `textures.ts`, `sharedUniforms.ts` |
| Environment | `world/environment/*` |
| Settlement | `world/settlement/*` |
| Characters | `world/characters/*` |
| Effects | `world/effects/*` |
| Controls | `controls/InputManager.ts`, `Collision.ts`, `obstacles.ts`, `PlayerController.ts`, `solid/*` |
| Interaction | `interaction/Picker.ts` (analytic boxes + ground march + raycast of small objects), `HotspotMarkers.ts` |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts`; `audio/blast.ts` (crack, blow, roar, rubble; the falling stones), `audio/crash.ts` (the land striking the ground), both computed once in `audio/render.worker.ts` |
| Content | `content/i18n.ts`, `content/locales/en/*`, `content/quran/*` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## DOM and layering

`#viewport` (canvas, `touch-action: none`), `#touch-controls` (joystick), `#ui`
(overlay). The lower-left 200 × 200 px stay free for the joystick on touch
devices; info panels become a top sheet in portrait. Buttons are ≥ 44 px.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. Interactive checks via `npm run dev`
(http://localhost:5190/people-of-lot/). In development, `window.__app.step(s)`
advances the world deterministically for inspection.

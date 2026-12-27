# Architecture — The Army of the Elephant

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this folder;
nothing is shared with the sibling simulations (the application shell — UI,
input, director, camera rig, picking, Quran data pipeline — started as a copy of
`../people-of-lot` and was adapted).

## Principles

* **The Quran first, tradition labelled.** Surah Al-Fil is the source; every
  statement is classified (Quran / interpretation / traditional account /
  artistic). Quran text is verbatim (Tanzil + Pickthall) and tested.
* **Respect.** The Prophet is not depicted; people are faceless silhouettes; the
  Sacred House is plain and cannot be damaged, entered or altered; the army's
  end is shown from a distance without graphic detail.
* **Deterministic.** Layout, formation, the event timeline and the flocks' flight
  are pure functions of seeds and time, so chapters replay and skip exactly.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule).
* **Cleanup.** Every class has `dispose()`; the App releases listeners, timers,
  GPU resources and the audio context.
* **No new dependencies** beyond `three`, the Amiri Quran font and the Vazirmatn
  font (Kurdish and Arabic interface).

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, the Sacred House at `(0, 0)`; north is `-z`, east `+x`. Camera
yaw `0` looks north; positive yaw turns left.

* `terrainHeight(x, z)` — valley floors (`openness`) between ridged-noise granite
  mountains: the basin around the House, the western valley, and the army's
  `ROUTE` east through a gorge to the plain where it halts (`HALT_U`, ~1.3 km)
  and the encampment (`CAMP_U`, ~2.4 km). A flattened `SHELF` on the
  mountainside is where the Makkans watch. Distances are shortened.
* `houses()` — ~190 deterministic dwellings in the basin, clear of the open
  ground (`SANCTUARY_RADIUS`) and the lanes. `tents()` — the encampment.
* Scenery placements (acacias, shrubs, boulders), `groundKind()` for picking.

## Terrain grid (`src/world/heightGrid.ts`)

A rectilinear grid with a fine core around the sanctuary, medium bands over the
valley (to x = 3 km) and geometric growth to ±8 km. Collision and the camera
sample it with the **same triangle split** as the mesh.

## The army (`src/world/army/`)

* `formation.ts` (pure) — 30 blocks (5 × 6) of soldiers behind nine elephants;
  `placeOnRoute(headU, back, side)` places any member along the route, facing
  the House. Soldiers per block depend on quality (36 / 64 / 100).
* `soldiers.ts` — faceless soldier geometry and `GLSL_SOLDIER`: every soldier is
  positioned **on the GPU** from per-block uniforms (`uUnitA` = x, y, z,
  heading; `uUnitB` = ground slope, march speed, seconds since struck). Walking,
  turning to flee, running back and falling are computed in the vertex shader,
  with a matching shadow-depth material. The CPU only updates 30 blocks.
* `elephantModel.ts` — procedural elephant (body, head, tapered trunk, ears,
  tusks, four legs, saddle cloth) with `GLSL_ELEPHANT` for the gait, trunk and
  ear motion and the kneeling pose.
* `Army.ts` — formation state (`camp`, `march`, `halt`, `struck`, `aftermath`),
  marches between route positions, the lead elephant's kneeling, riders, unit
  boxes for collision/picking. `Camp.ts` — tents and fire places.

## The event (`src/world/event.ts`, `src/world/birds/`, `src/world/effects/`)

* `eventAt(t)` — pure timeline: arrival (0–40 s) → pelting (38–72 s) →
  departure (66–84 s) → settling (→ 94 s). `EventController` is the only writer
  of the live `EventState`; chapters can start it part-way (`from`).
* `unitStrikeTimes()` — when the stones reach each block, front to rear.
* `birds/flight.ts` (pure) — 14 flocks: paths from the west over the valleys,
  circling above the part of the army being reached, then leaving.
  `Birds.ts` animates ~420–1500 birds on the GPU (flapping, gliding, banking,
  three small stones each that disappear as they are let fall; distant birds are
  enlarged so flocks stay visible).
* `effects/Effects.ts` — falling stones aimed at the blocks being reached (CPU
  pool, dull streaks), impact dust, the haze over the army, marching dust, camp
  smoke, stones on the ground and debris in the aftermath. `Particles.ts` is a
  GPU particle ring buffer lit consistently with the scene.

## Sanctuary and people

* `sanctuary/Sanctuary.ts` — the House (stone base course, plain dark covering
  with soft folds in the shader), Zamzam, and all dwellings merged into one mesh.
* `characters/Makkans.ts` — townspeople (`town`, `withdrawn` on the shelf,
  `returning`), CPU-instanced faceless figures.

## Rendering

* Tone mapping ACES Filmic, sRGB output. One directional key light whose shadow
  frustum follows what the camera looks at (wider when high or far).
* Terrain: `MeshStandardMaterial` + `onBeforeCompile` (ground map, detail noise).
* Sky: procedural dome with self-shadowed clouds and cirrus (`environment/Sky.ts`),
  matched to `FogExp2`; `TimeOfDay` blends six presets (dawn, morning, day,
  hazy, golden, dusk) and thickens the haze with the event's dust.

## Frame order (App)

1. `input.consume()`; guided: `director.update()` (camera rig), free:
   `player.update()`.
2. `event.update(dt)` → army strike times, birds, shared dust uniforms.
3. Shadow focus; environment, army, Makkans, birds, effects, markers update.
4. Hover picking (desktop, throttled), audio, adaptive resolution, render.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data (pure) | `world/layout.ts`, `heightGrid.ts`, `event.ts`, `army/formation.ts`, `birds/flight.ts` |
| Environment | `world/environment/*`, `world/textures.ts`, `world/MeshBuilder.ts` |
| Sanctuary | `world/sanctuary/Sanctuary.ts` |
| Army | `world/army/*` |
| Birds & effects | `world/birds/*`, `world/effects/*` |
| People | `world/characters/*` |
| Controls | `controls/InputManager.ts`, `Collision.ts`, `PlayerController.ts` |
| Interaction | `interaction/Picker.ts`, `HotspotMarkers.ts` |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/{en,ckb,ar}/*`, `content/quran/*` (Hevi and al-Muyassar via `scripts/fetch-locale-quran.mjs`) |
| UI | `ui/UI.ts`, `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## Performance

Triangles drawn per frame, measured at the "halt" viewpoint (army, elephants
and terrain in view; High includes the soldiers' shadow pass):

| | Low | Medium | High |
| --- | --- | --- | --- |
| Soldiers | 1,080 (131 k triangles) | 1,920 (278 k) | 3,000 (502 k) |
| Terrain grid | 147 k | 314 k | 636 k |
| Total rendered | ≈ 0.38 M | ≈ 0.83 M | ≈ 2.0 M |
| Birds (during the event) | 420 | 900 | 1,500 |

Quality "auto" picks Low on phones, Medium on tablets and small laptops, High on
desktops; adaptive resolution lowers the pixel ratio when the frame rate drops.
Only WebGL 2 is required (no WebGPU). Changing the quality level reloads the page.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. Interactive checks via `npm run dev`
(http://localhost:5240/army-of-the-elephant/). In development (or with `?debug`),
`window.__app.step(s)` advances the world deterministically for inspection.

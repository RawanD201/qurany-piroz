# Architecture — The People of ʿĀd and the Devastating Wind

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this
folder; the project follows the same structure as `../people-of-lot`.

## Principles

* **Respect.** Prophet Hud is never depicted. People are faceless silhouettes,
  go indoors when the wind arrives and are not shown again. No bodies, no
  injuries; the Quran's comparison to palm trunks (54:20, 69:7) is conveyed only
  through the ruined oasis and the empty streets, and labelled as such.
* **Honesty about sources.** Every statement — information panels and every
  narration line — is labelled Quranic account / Interpretation / Artistic
  reconstruction. Quran text is verbatim (Tanzil + Pickthall) and tested.
* **No invented measurements.** The storm is a visual timeline, not a weather
  model; no speeds, temperatures or pressures are shown or claimed.
* **Determinism.** The storm is a pure function of its clock, so every chapter
  can be replayed or skipped to and always shows the same state.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  build DOM with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every class has `dispose()`; the App releases listeners, timers,
  GPU resources and the audio context.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, the settlement's centre at `(0, 0)`; north is `-z`, east `+x`.
Camera yaw `0` looks north; positive yaw turns left (Euler `YXZ`).

* `WIND_DIR` — the wind blows from the west-south-west towards the
  east-north-east (an artistic choice). `windAlong` / `windAcross` give
  coordinates in the wind frame.
* `terrainHeight(x, z)` — desert floor, ridges to the north and east, six
  mesa-like **high places** carrying monuments (26:128), the stronghold's hill
  (26:129), the wadi, and **wind-curved transverse/crescent dunes** (46:21)
  shaped along the wind (long windward slopes, steep slip faces).
* Streets: main avenue (west–east), southern and northern avenues, lanes
  around the hall, a grid of secondary streets and a ring lane.
* `buildings()` — deterministic generation: four palaces at the plaza; tower
  houses (3–7 storeys, taller towards the centre), courtyard houses and low
  houses aligned with the nearest street, clear of streets, plaza, hall and gates.
* `cityWall()`, `hallColumns()`, `monuments()`, `stronghold()`, `CISTERN`,
  `SPRINGS`, `fields()`, placements for palms, shrubs, rocks, crop tufts and stalls.

## The storm (`src/world/storm.ts`)

* `stormAt(t)` → `StormState`: `phase` (calm → approach → arrival → storm →
  abating → settling → done), the leading edge's along-wind position `front`,
  `windPre` (ahead of the edge), `windIn` (behind it), `gust`, `dust`, `haze`,
  `dark`, `night`, `damage`, `sand`, `strip`, `settle`, and `period`.
* The edge reaches the west wall at ~48 s and the centre at 52 s. From then the
  **eight days and seven nights** alternate (D1 N1 … N7 D8), `PERIOD_SECONDS`
  each (105 s in all), with smooth 1.8 s transitions (no flashes); then the
  wind abates and the dust settles (aftermath at ~193 s).
* Wind field: `stormFactor(x, z, front)`, `gustBands`, `windAt` — CPU
  functions with an identical GLSL twin (`GLSL_WIND`) used by vegetation,
  particles, water, ground streaks and loose objects.
* Sand drifts: `driftMap()` bakes final drift heights (sheet, banks against
  windward faces, lee tails, a high bank outside the windward city wall) into a
  float texture; `sampleDrift` (CPU) and `GLSL_DRIFT` (GPU) use the same
  bilinear scheme, so the walker and the rendered ground agree.
* `StormController` owns the clock (`setTime`, `play`, `pause`, `setCalm`,
  `setDone`, phase events).

## Rendering

* **Settlement** (`settlement/Settlement.ts`, `MeshBuilder.ts`): one merged,
  non-indexed mesh with per-vertex `aPivot`/`aFall` (fall direction, tilt,
  delay, drop) and `aFace` (window pattern). Windows, frames and lime bands are
  drawn procedurally in the fragment shader. Parapets, upper storeys, tower
  tops, wall sections and monument tops **collapse** (lean downwind and sink
  into the structure); columns and windward courtyard walls **topple**. A
  matching depth material keeps shadows correct. Rubble heaps (instanced) grow
  as their units give way. Water surfaces (cistern, springs) are separate and
  choke with sand.
* **Terrain**: `MeshStandardMaterial` + `onBeforeCompile` (ground map, detail,
  drift displacement with re-derived normals, sand streaks moving with the
  wind, sand cover with ripples).
* **Vegetation**: instanced palms (wind bend, frond streaming, stripping,
  uprooting — with a matching shadow material), shrubs, crop tufts (flatten,
  get buried) and rocks.
* **Sky & light** (`environment/Sky.ts`, `TimeOfDay.ts`): presets (afternoon,
  golden, aftermath) with the storm layered on top — haze, the sun fading, a
  dust band on the upwind horizon matched to the dust wall, a sky of moving
  dust inside the storm (equal to the fog colour at the horizon), dust-coloured
  `FogExp2` that thickens with the gusts (thinned for high cameras), dark
  storm nights. Shadows are skipped while the sun is hidden.
* **Effects** (`effects/`): `StormParticles` (four camera-local GPU layers:
  sand streaks, fine dust, billows, debris — positions are a pure function of
  time; the CPU updates only uniforms), `DustWall` (billowing sheets with
  relief lighting and a rolling base skirt), `LooseObjects` (cloths, banners,
  jars, baskets, crates; flight is a function of the storm clock),
  `Particles` (dust bursts at collapses), `ScreenDust` (a faint veil of
  streaks drawn after the scene).
* Tone mapping ACES Filmic, sRGB output.

## Frame order (App)

1. `input.consume()`; guided: `director.update()` (events may start the storm).
2. `storm.update(dt)` → shared uniforms; free: `player.update()` (headwind).
3. Storm values at the camera → `TimeOfDay`; camera buffeting (not with
   reduced motion); shadow focus.
4. Environment, settlement (collapse events → bursts + sound), people, herd,
   effects, sky dust band, markers, storm chip.
5. Hover picking (desktop), audio, adaptive resolution, render, dust veil.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data | `world/layout.ts`, `storm.ts`, `heightGrid.ts`, `textures.ts`, `sharedUniforms.ts` |
| Environment | `world/environment/*` |
| Settlement | `world/settlement/*` |
| Characters | `world/characters/*` |
| Effects | `world/effects/*` |
| Controls | `controls/InputManager.ts`, `Collision.ts`, `PlayerController.ts` |
| Interaction | `interaction/Picker.ts` (objects, boxes, ground march, the cloud and the wind), `HotspotMarkers.ts` |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/en/*`, `content/quran/*` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. In development, `window.__app.step(seconds)` advances the
world deterministically and `window.__app.setStormTime(t)` jumps the storm
clock, for inspection and screenshots (also with `?debug` in production).

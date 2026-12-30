# Architecture — Talut, Jalut and Dawud

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this folder;
the infrastructure (core, controls, director, camera rig, UI shell, Quran data
tooling) started from a copy of `../people-of-lot` and was adapted.

## Principles

* **Respect.** Prophets and angels are never depicted. The prophet of 2:246
  and Dawud are `SymbolicLight`s; the angels bearing the ark are a column of
  light (`world/characters/Ark.ts`). Dawud's agent in Talut's army is a
  permanent *ghost* (`Crowd.setGhost`) — it moves, but is never drawn.
* **Honesty about sources.** Every statement is classified (Quran /
  interpretation / later sources / artistic). Quran text is verbatim (Tanzil +
  Pickthall), cross-verified, and quotations are tested.
* **No combat.** The confrontation is a scripted, distant moment; the rout is a
  withdrawal. The traditional depiction is opt-in and always captioned.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule).
* **Cleanup.** Every class has `dispose()`; the App releases listeners, GPU
  resources and the audio context. Shared textures carry `userData.shared`.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, north is `-z`, east `+x`. Camera/agent yaw `0` looks north,
`+π/2` west, `-π/2` east. The account runs west → east:

| Place | Where |
| --- | --- |
| Settlement (oval, houses forming its wall; gathering place by the east gate; the prophet's house; the ark's platform) | x ≈ −890 … −670 |
| Talut's camp and muster ground | x ≈ −520 … −420 |
| The river (flows south; `riverX(z)` centre line, half-width 13 m) and the ford (`z ≈ 0`, ~0.45 m deep) | x ≈ −170 … −140 |
| The field (valley between northern and southern ridges): company line `x = 360/432/520`, Jalut's line `x = 652` | x ≈ 150 … 820 |
| Jalut's camp | x ≈ 850 … 960 |

`terrainHeight(x, z)` = natural ground (upland, hills, the valley ridges, far
mountains) shaped by the settlement mound, the levelled camps, the floodplain,
the banks and the channel. `heightGrid.ts` builds an adaptive grid (uniform
over the walkable area, geometric growth to ±7 km) used by both the terrain
mesh and collision with the same triangle split.

## Characters

* `figures.ts` — faceless figure geometry (full / lite) and a material whose
  vertex shader applies walking sway and a pose (`aPose` = bend, crouch) for
  kneeling to drink, scooping a handful and resting; a matching depth material
  keeps shadows correct.
* `Crowd.ts` — one instanced mesh per crowd, with spears and plain banners.
  Each agent runs a small **action queue** (`walk`, `face`, `pose`, `wait`,
  `show`, `hide`, `wander`, `fall`, `drop`). Plans can be fast-forwarded for
  chapter snapshots. Picking is analytic (ray vs. vertical axis), cheap for
  thousands of figures. Matrices are rewritten only for agents that changed.
* `formations.ts` — pure functions that turn a story state into plans:
  townspeople (`daily`, `assembly`, `turnAway`, `awaiting`, `gathered`,
  `kingship`), Talut's army (`camp`, `march`, `atRiver`, `divided`, `company`,
  `field`, `victory`), Jalut's hosts (`camp`, `ranks`, `routed`, `gone`), Talut
  and Jalut. `talutRoles` decides deterministically who are “the few”, who
  takes a handful, who carries a banner, and which agent is Dawud.
* `SymbolicLight.ts`, `Ark.ts` — the lights and the ark.
* `Cast.ts` — everybody together, and what a snapshot or an event makes them do.

## What is solid

`controls/Collision.ts` is the one list of what stands there (houses, tents, fires,
trees, rocks, the ark's platform); `controls/solid/throng.ts` holds the room that
everybody takes up who is about. Both are asked by the visitor, by everybody who
walks, and by `controls/solid/guard.ts`, which keeps the story's camera out of
things: between two chapters it goes by a way that touches nothing, or cuts.

## Story state and the Director

`narrative/chapters.ts` defines ten chapters in six parts: a `WorldSnapshot`
(time of day and the state of every actor), camera shots, timed events
(formations, the confrontation, captions, key verses, sound cues) and
narration timings. `Director` applies the snapshot, fires events and drives the
`CameraRig`. The App implements `WorldControl`; scheduled moments (Jalut's fall,
the dust puff) run on world time so they pause with the account.

Free exploration applies one of four `MOMENTS` snapshots (settlement, river,
battlefield, aftermath). Markers are filtered by moment.

## Rendering

* Terrain: `MeshStandardMaterial` + `onBeforeCompile` (ground map: roads,
  trampled ground, fields; detail noise; wet banks).
* River: one strip mesh at the water level with a custom shader (flowing
  ripples, muted sky reflection, depth-tinted body, white water at the ford,
  manual fog).
* Settlement: one merged geometry with stone/plaster textures and vertex
  colours. Tents: two instanced meshes (one per camp, hidden until the army
  exists). Vegetation: instanced, wind sway in the vertex shader.
* Sky: procedural dome; `TimeOfDay` blends presets and drives lights, fog,
  exposure, sky and shared uniforms (incl. horizon/zenith for the water).
* Effects: GPU particle ring buffer (dust on dry ground, splashes at the ford,
  campfire smoke, a puff where Jalut falls) and the optional sling arc.
* Shadows: one directional key light whose frustum follows what the camera
  looks at (wider when high). Crowds cast shadows on high quality only.

## Frame order (App)

1. `input.consume()`; guided: `director.update()`; free: `player.update()`.
2. Scheduled moments; shared uniforms; shadow focus.
3. Environment, settlement, camps, the cast (Dawud's light follows his ghost
   agent), effects, markers, caption.
4. Hover picking (desktop, throttled), audio, adaptive resolution, render.

## DOM and layering

`#viewport` (canvas, `touch-action: none`), `#touch-controls` (joystick), `#ui`
(overlay). On wide screens the key verse sits at the upper left and captions
at the upper right; on narrow screens the verse card is capped (30 % of the
height) and captions sit just above the narration card (its height is tracked
with a `ResizeObserver`). In short landscape the narration and verse sit side
by side. The first touch anywhere switches a desktop-reported device to touch
controls. Buttons are ≥ 44 px.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. In development, `window.__app.step(seconds)` advances the
world deterministically; screenshots for review were taken with headless
Chrome over CDP (see IMPLEMENTATION-REPORT.md).

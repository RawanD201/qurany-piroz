# Architecture — The Battle of Uhud

A real-time Three.js (r186, WebGL 2) experience in vanilla TypeScript + Vite.
No UI framework, no game engine, no runtime services, no external assets:
geometry, textures and sound are generated in the browser. The structure
follows the sibling `people-of-lot` project; nothing is shared at run time.

## Principles

* **Quran first, every statement labelled.** Narration lines and panel
  statements carry one of four labels — Quran, Historical report,
  Interpretation, Reconstruction — and Quran quotations are verbatim
  (`tests/content.test.ts`). Historical and interpretive statements name their
  sources (`src/content/sources.ts`).
* **Depiction.** The Prophet ﷺ is represented only by an abstract light
  (`world/characters/SymbolicLight.ts`) that can be hidden; people are faceless
  silhouettes; the battle is never shown as fighting.
* **Not a game.** Movement of the forces is scripted outline; there is no
  combat, score or objective.
* **Mobile first.** Quality presets (terrain density, silhouettes per person,
  scenery, particles, shadows), adaptive resolution, instancing, one shadow
  light, the renderer pauses with the tab.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  DOM is built with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every module has `dispose()`; the App releases listeners,
  timers, GPU resources and the audio context.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, north `-z`, east `+x`; the origin is the archers' hill, which
lies at `ORIGIN` on the map of "Madinah (Yathrib)" (`here()` turns a place of
that map into one of this world). `world/yathrib/` holds that map; it is made by
`node ../shared-madinah/share.mjs` and never edited here:

* `terrainHeight(x, z)` — the shared `landHeight` (without its own small hill of
  the archers) with the finer rocks of Uhud, `hillHeight` (the low archers' hill,
  modelled), `wadiDepth` (the bed of Qanāh), lava fields (`harraMask`), the
  gorge `GORGE` as the measured land has it,
  outcrops, the flattened oasis of Medina and distant ranges.
* Places (`LOCATIONS`): the believers' ranks with the mountain behind them,
  the place behind the ranks (the light, 3:153), the advance, the gorge, the
  resting place of the fallen, the Quraysh line and camp, al-Shawt, Medina.
* Routes: `MARCH_ROUTE` (Medina → Uhud), `CAVALRY_ROUTE` (round the far side
  of the hill to the believers' rear), `DEPART_ROUTE`, `HAMRA_ROAD`.
* Formation slot generators (`rankSlots`, `scatterSlots`, `hillSlots`,
  `gorgeSlots`, `gatheredSlots`, `columnSlot`) and memoised scenery placements.
* `groundKind(x, z)` names the ground for picking and footsteps.

## Terrain grid (`world/heightGrid.ts`)

Squares of 32 × 32 cells, from 4 m cells where the story happens to 128 m cells
at the edge (16 × 20 km in all); a finer square's edge is laid onto its coarser
neighbour, so there is no step (tested). The terrain mesh is built from it, one
piece for each square, and collision samples it with the same triangle split, so the walker and the silhouettes stand exactly
on what is drawn.

## The forces (`world/characters/`)

| File | Role |
| --- | --- |
| `figures.ts` | Original low-poly models: the faceless robed figure, an upright spear, a horse with rider, a camel; instanced materials with walking sway and a leg-swing gait in the vertex shader |
| `Crowd.ts` | A group of instanced agents that walk along paths, stand, mill about and fade in/out; writes instance matrices and gait attributes |
| `Forces.ts` | The believers, those who turned back, the archers, the Quraysh and their horsemen; one planner per formation (`march`, `deployed`, `advance`, `disorder`, `gorge`, `gathered`, `hamra`; `turnBack`; `atFoot`, `onHill`, `descend`, `scattered`; `camp`, `deployed`, `fallBack`, `regroup`, `depart`; `wing`, `sweep`, `field`, `depart`) |
| `Banner.ts` | Plain standards (no writing or emblem) carried by one figure of each side |
| `SymbolicLight.ts` | The abstract light: a soft cylindrical-billboard glow and a faint ground halo, never a figure |

Every group uses the same people-per-silhouette ratio (`menPerFigure`: 4 high,
5 medium, 8 low), so the reported proportions are kept (`REPORTED` in
`Forces.ts`: 700 / 50 / 300 / 3,000).

## Rendering

* Terrain: `MeshStandardMaterial` + `onBeforeCompile` — vertex colours for
  granite, basalt, sand and the oasis; detail texture, rock streaks and dykes
  on steep faces, the ground map (tracks, sandy wadi bed, trampled earth).
* Sky: procedural dome (`environment/Sky.ts`); `TimeOfDay` blends ten presets
  (afternoon, night, predawn, dawn, morning, midday, dusty, late afternoon,
  dusk, golden) and drives lights, fog, exposure and the sky.
* Effects: GPU particle ring buffer (`effects/Particles.ts`) for dust raised by
  hurrying feet and hooves and a haze over the plain.
* Settlements: instanced tents, camels and horses; merged houses for Medina;
  instanced stones for the resting place of the fallen; camp fires at night.
* Shadows: one directional key light; its frustum follows the walker, or covers
  the battlefield when the camera is high or far away.

## Frame order (App)

1. `input.consume()`; guided: `director.update()` (camera rig), free:
   `player.update()`.
2. Shared uniforms (time, dust, camera); shadow focus.
3. Environment, settlements, forces, the light (following the column when
   marching), effects, markers.
4. Hover picking (desktop, throttled), audio, adaptive resolution, render.

## Narrative

`narrative/chapters.ts` holds ten chapters: an initial `WorldSnapshot`
(time of day, every group's formation, the light, the memorial, dust), camera
shots (static, path, orbit, follow), timed events (formation changes, dust,
audio cues, key verses), narration timings, verse references and sources.
`Director` applies the snapshot, fires events and reports narration;
`CameraRig` plays and blends shots (gentler with reduced motion).
`narrative/hotspots.ts` defines markers, viewpoints and the six free-mode
**moments** (`FREE_SCENES`).

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data | `world/layout.ts`, `world/town.ts` (houses, walls, palms: drawn and solid alike), `world/yathrib/*`, `heightGrid.ts`, `textures.ts`, `geo.ts`, `sharedUniforms.ts` |
| Environment | `world/environment/*` |
| Forces & light | `world/characters/*` |
| Camp, Medina, memorial | `world/settlement/Settlements.ts` |
| Effects | `world/effects/*` |
| Controls | `controls/InputManager.ts`, `Collision.ts`, `PlayerController.ts` |
| Interaction | `interaction/Picker.ts`, `HotspotMarkers.ts` |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/en/*`, `content/quran/*`, `content/sources.ts` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## Walking (`controls/Collision.ts`)

The walk area is an ellipse from the crest of Uhud to Medina. Ground steeper
than `MAX_SLOPE` (1.05) blocks like a wall, so the granite faces are not
climbable while the gorge, the talus and the hill are. Everything solid that is
drawn blocks movement (axis-separated sliding), and people and horses stop
whoever walks into them. `controls/solid/guard.ts` leads the story camera round
the same things, or lets it cut where there is no way; `throng.ts` leads people
and horses round them and round each other.

## Testing

`npm run check` (typecheck, lint, Vitest incl. content validation) and
`npm run build`. In development `window.__app` exposes the App; `__app.step(s)`
advances the world deterministically, `__app.actions` drives the UI.

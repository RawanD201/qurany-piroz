# Architecture — Qarun and the Sinking of His Dwelling

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this folder
and shares no code at run time with the sibling simulations (it was started from
the same project template as `../people-of-lot`).

## Principles

* **Respect.** Prophets are never depicted. People are faceless silhouettes;
  Qarun is represented only by the closed litter of the procession.
* **Honesty about sources.** Every statement is classified (Quran /
  interpretation / later sources / artistic). Quran text is verbatim (Tanzil +
  Pickthall) and tested. No wealth figures, places or mechanisms are claimed.
* **Not a game.** Nothing can be collected; possessions are only looked at.
* **Offline-capable core.** The guided narrative is scripted locally.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  DOM is built with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every class has `dispose()`; the App releases listeners, timers,
  GPU resources and the audio context.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, the town's square at `(0, 0)`; north is `-z`, east `+x`.
Camera yaw `0` looks north; positive yaw turns left.

* `ESTATE` / `PLAN` — Qarun's dwelling: an 88 × 72 m walled estate on a raised
  terrace east of the square (centre `x = 118`), with a gateway between two
  towers in its west wall, a forecourt with colonnades and a pool, the hall
  (with an upper storey and a portico), five walk-in storerooms along the north
  wall (`storeroomWalls`, `storeroomStacks`, `storeroomInterior`), household
  rooms along the south wall and a garden with beds, palms, a fountain and a
  pavilion.
* `terrainHeight(x, z)` — plain, ring of hills (open to the west), the hill
  with older remains (`oldRuins()`, symbolic reminder of 28:78), the town
  platform, the dwelling's terrace and the ramp to its gate.
* Streets (`STREETS`, `MAIN_STREET` from the west gate through the square to
  the dwelling's gateway), `PROCESSION_ROUTE` (forecourt → gate → square → west).
* `buildings()` — deterministic ordinary houses and courtyard compounds, kept
  clear of streets, the square and the ground that later gives way.
* `estateSdf()` / `estateArea()` / `groundKind()` for shading, picking and sound.

## The sinking (`src/world/destruction.ts`)

* `destructionAt(t)` — pure timeline: tremor → opening (fissures spread out
  from under the dwelling) → sinking → settling → done. Values: `tremor`,
  `crack`, `sink`, `dust`, `ruin`, `progress`.
* `ruinShape(x, z)` — final ground: a hollow (rounded rectangle 6 m beyond the
  outer wall, ~9.5 m deep, steep crumbling banks, churned floor, slumped lip),
  zero everywhere else — the town is untouched. Baked by `ruinMap()` into an
  RGBA float texture (height, gradient, bare soil), sampled by the terrain
  vertex shader with `GLSL_RUIN` using exactly the same bilinear scheme as
  `sampleRuin()` on the CPU (collision, markers, people at the rim).
* `DestructionController` is the only writer; the App mirrors its state into
  shared uniforms (`uRuin`, `uSink`, `uCrack`, `uShake`, `uDust`).

## Rendering

* Town and dwelling are merged, non-indexed geometries built by
  `settlement/MeshBuilder.ts` with per-vertex `aPivot` and `aOver` (axis, tilt,
  delay, sink). `GLSL_SINK_PARS` lowers each unit of the dwelling below the
  ground with a slight lean, staggered from the hall outwards; town units have
  `sink = 0` and only tremble near the dwelling (`tremorShape`). Separate
  materials share the same vertex code: worn plaster (town), smooth plaster
  (dwelling), metallic gold (with a prefiltered `RoomEnvironment` map), water,
  and painted decor (palms, cloth, beds). Matching `customDepthMaterial`s keep
  shadows correct while sinking. Windows carry `aGlow` (lit at dusk; the
  dwelling's go dark as it sinks).
* One `PointLight` follows the storeroom nearest the camera, so interiors are
  warmly lit without adding lights per room.
* Terrain: `MeshStandardMaterial` + `onBeforeCompile` (ground map for streets,
  paving and fields; the dwelling's two-tone limestone floor and garden lawn;
  a Voronoi fissure network revealed outwards by `uCrack`; bare subsoil and
  churned earth from the ruin map).
* Characters: `characters/Townspeople.ts` (instanced silhouettes with groups —
  townspeople, advisers, admirers, knowledgeable, onlookers — picked per
  instance; soft group rings), `characters/Procession.ts` (instanced figures in
  rich robes plus instanced props: standards, parasols, chests on poles, trays
  and the closed litter, moving along `PROCESSION_ROUTE`).
* What is solid: `controls/Collision.ts` is the one list of what stands there (in
  both states of the world); `controls/solid/throng.ts` holds the room that
  everybody takes up. The visitor, the townspeople and `controls/solid/guard.ts`
  (which keeps the story's camera out of things) ask both. The procession keeps
  its order, goes round the pool in the forecourt, and waits when a visitor
  stands in its way.
* Effects: GPU particle ring buffer (`effects/Particles.ts`) for dust shaken
  from walls, dust jets from opening fissures, dust as each unit sinks,
  drifting dust afterwards, hearth smoke. No fire, lava or explosions.
* Sky / time of day: procedural sky dome, `FogExp2`, presets `morning`,
  `afternoon`, `golden`, `gloom` (dusty late light during the sinking),
  `aftermath` (subdued, overcast morning — 28:82).
* Tone mapping ACES Filmic, sRGB output.

## Frame order (App)

1. `input.consume()`; guided: `director.update()` (camera rig), free:
   `player.update()`.
2. `destruction.update(dt)` → shared uniforms; camera tremor near the dwelling
   (not with reduced motion).
3. Shadow focus; environment, settlement (storeroom light, gold reflections),
   townspeople, procession, effects, markers.
4. Hover picking (desktop, throttled), audio, adaptive resolution, render.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data | `world/layout.ts`, `heightGrid.ts`, `destruction.ts`, `ruins.ts` (rim fragments), `textures.ts`, `sharedUniforms.ts` |
| Environment | `world/environment/*` |
| Settlement | `world/settlement/Settlement.ts`, `MeshBuilder.ts` |
| Characters | `world/characters/figures.ts`, `Townspeople.ts`, `Procession.ts` |
| Effects | `world/effects/*` |
| Controls | `controls/InputManager.ts`, `Collision.ts`, `PlayerController.ts`, `solid/*` |
| Interaction | `interaction/Picker.ts` (raycast of figures/props with per-instance groups, analytic boxes for buildings and the dwelling's parts, ground march), `HotspotMarkers.ts` |
| Narrative | `narrative/chapters.ts` (6 stages), `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts` (`t`, `num`, `sep`, `joinList`), `content/locales/{en,ckb,ar}/*` + `locales/index.ts` (`resolveLanguage`, `chooseLanguage`), `content/quran/*` (`formatRef`, `verseLabel`, `sharesNextExplanation`) |
| UI | `ui/UI.ts` (incl. the stage timeline), `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## DOM and layering

`#viewport` (canvas, `touch-action: none`), `#touch-controls` (joystick), `#ui`
(overlay). CSS classes use the `qrn-` prefix. The stage timeline sits in the
narration card (guided) and under the HUD (free); on narrow screens it shows
numbers only. Buttons and timeline segments are ≥ 44 px tall.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. Interactive checks via `npm run dev`
(http://localhost:5265/qarun-and-his-destruction/). In development,
`window.__app.step(s)` advances the world deterministically for inspection.

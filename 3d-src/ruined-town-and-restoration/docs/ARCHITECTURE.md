# Architecture — The Man Who Passed by a Ruined Town

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite, built
on the same structure as the sibling `people-of-lot` project (copied, not
shared: nothing outside this folder is imported). No UI framework, no game
engine, no runtime services, no external assets.

## Principles

* **Quran 2:259 first.** Verse text is bundled verbatim (Tanzil + Pickthall)
  and verified; on-screen phrases are cut from the verified text by word
  position. Every statement is classified (Quran / interpretation /
  attributed tradition / visual reconstruction). See `docs/CONTENT-SOURCES.md`.
* **Respect.** The man is never named and is shown only as a faceless figure;
  his death is never shown; the donkey’s restoration is abstract.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  DOM is built with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every class has `dispose()`; the App releases listeners,
  timers, GPU resources and the audio context on `pagehide`.
* **Mobile first.** Quality presets, adaptive resolution, merged and instanced
  geometry, one shadow-casting light, no post-processing.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, north `-z`, east `+x`, origin = the town’s square. Camera yaw
`0` looks north; positive yaw turns left.

* `terrainHeight(x, z)` — the town’s plateau (≈ 12 m), the valley, the
  north-west rise, hills carved along the roads, mountains on the horizon.
* `STREETS`, `ROAD_SW` (past the resting place to the south-west gate), `ROAD_NE`.
* `buildings()` — deterministic (seeded) houses, courtyard houses and one large
  hall, aligned with the nearest street, doors opening onto free ground.
* `wallPieces()` — every standing wall fragment: each wall line is split into
  short pieces with an irregular, broken height profile (corners survive best);
  plus the ruined town wall with gates, breaches and tower stumps, and low
  dry-stone field walls. Shared by rendering, collision and picking.
* `roofDebris()` — fallen beams and roof slabs inside every building (the
  commentators’ reading of *khāwiyatun ʿalā ʿurūshihā*).
* `rubbleStones()`, `potteryShards()`, `fields()`, plant placements,
  `groundKind()` and the story places in `LOCATIONS` (the question spot, the
  resting place, the old tree, the sapling, the basket and jug, the donkey).

## Story state (`src/core/types.ts`, `src/app/App.ts`)

A `StorySnapshot` holds: time of day, the traveller’s state, the donkey’s
state, whether the provisions are set down, `years` (0–100) and `life` (0–1).
Guided chapters apply a snapshot, then fire timed events (`timeOfDay`,
`traveller`, `donkey`, `provisions`, `timelapse`, `life`, `audio`,
`keyVerse`). Free exploration offers three snapshots: *the ruins*, *after a
hundred years*, *life given back*.

The App advances what runs on its own (`updateStory`):

* **The hundred years** (`timelapse`): `years` eases 0 → 100; `TimeOfDay`
  follows a smooth day/night cycle (one every 3.6 s; disabled with reduced
  motion); seasons green and fade (`life`); at 12 % the donkey starts to fade.
* **Life returning**: `life` tweens to 1 (shared uniform `uLife`).

## Characters

| File | What |
| --- | --- |
| `world/characters/Traveller.ts` | A faceless robed figure built from simple parts on a small joint hierarchy; poses (stand, ask, sit, lie, risen) blend smoothly; a walk cycle; walks the road, then into the shade; fades out when veiled (alpha-hash dithering, no sorting issues) and back in when revived. |
| `world/characters/Donkey.ts` | An original procedural donkey (body, neck, head, ears, legs, tail, blanket, panniers) with a four-beat walk, grazing, ear flicks and tail swish; follows the man’s trail; tethered with a lead rope. A dissolve shader (`uReveal`) fades its form during the hundred years and fills it in from the core outward during the restoration. The “bones” are 15 instanced smooth capsules: lying half-buried in sand, then rising and assembling into the standing outline (positions read from the rig). A warm point light (always present, intensity 0 except during the restoration) and additive motes accompany it. |
| `world/props/Provisions.ts` | Woven basket of figs and grapes, covered clay jug and cup. |

## Rendering

* Terrain (`environment/Terrain.ts`): adaptive grid (uniform ±260 m, growing
  to ±7 km), vertex colours, a ground map (streets/roads, abandoned fields,
  paving, drift mask), detail noise; greens with `uLife`; sand drifts around
  the resting place with `uYears`.
* Ruins (`ruins/RuinedTown.ts` + `ruins/MeshBuilder.ts`): one merged masonry
  mesh (procedural limestone texture + normal map, world-space UVs), one
  merged roof-debris mesh, instanced rubble and pottery.
* Vegetation (`environment/Vegetation.ts`): instanced olive trees (three
  variants), shrubs, grass tufts, flowers (hidden until life returns), rocks;
  foliage shrinks/dries or fills/greens with `uLife`; the sapling grows with
  `years`. Each plant material has its own program cache key.
* Sky (`environment/Sky.ts`) and `TimeOfDay` presets (morning, midday,
  afternoon, golden, dusk, night, dawn) plus the hundred-years cycle.
* Birds (`effects/Birds.ts`): two birds of prey over the ruins; small birds
  appear with `life`.
* Tone mapping ACES Filmic, sRGB output.

## Frame order (`App.tick`)

1. Input → director (guided) or player (free; dynamic obstacles refreshed).
2. `updateStory(dt)` → shared uniforms (`uLife`, `uYears`), sapling growth, birds.
3. Shadow focus; environment; traveller; donkey (leader, rope target);
   provisions; birds; markers.
4. Hover picking (desktop, throttled), audio, adaptive resolution, render.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data | `world/layout.ts`, `heightGrid.ts`, `textures.ts`, `sharedUniforms.ts` |
| Environment | `world/environment/*` |
| Ruins | `world/ruins/*` |
| Characters & props | `world/characters/*`, `world/props/*` |
| Effects | `world/effects/Birds.ts` |
| Controls | `controls/InputManager.ts` (keyboard, mouse look with pointer lock or drag, touch joystick + drag look, taps), `Collision.ts`, `PlayerController.ts` |
| Interaction | `interaction/Picker.ts` (raycast small objects, box test walls, ray-march ground), `HotspotMarkers.ts` (gold = places, pale = narrative moments) |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/en/*`, `content/quran/*` (incl. `segments.ts`) |
| UI | `ui/UI.ts` (HUD, narration, verse cards with Quran.com links, years counter, scene selector, panels, dialogs, text version), `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## Fallback without 3D

`app/capabilities.ts` checks WebGL 2 before anything else. Without it (or after
a lost context) the UI shows an explanation and a **text version** of the
account: the verse in Arabic and English, every chapter’s narration with its
phrase of the verse, and every information panel with its labels.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. `npm run quran:verify` cross-checks the bundled verses
online. In development, `window.__app` exposes the App (e.g.
`__app.step(seconds)` advances the world deterministically).

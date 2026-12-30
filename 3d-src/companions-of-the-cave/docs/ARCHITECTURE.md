# Architecture — The Companions of the Cave

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this
folder; nothing is shared with the sibling simulations.

## Principles

* **Respect and honesty.** No number of companions is shown; the sleepers are
  indistinct draped forms seen from a distance; every statement is classified
  (Quran / interpretation / later sources / artistic) and Quran text is
  verbatim (Tanzil + Pickthall), checked by tests.
* **Offline-capable core.** The guided account is scripted locally.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  DOM is built with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every system has `dispose()`.
* **No new dependencies** beyond `three` and the Amiri Quran font.

## Coordinates (`src/world/layout.ts`)

Metres, `+y` up, north `-z`, east `+x`. The cave's mouth is at the origin on a
terrace at `TERRACE_Y = 140`, facing north over a valley; the city is ~1.1 km
north at `(70, -1080)`. `terrainHeight()` combines a north–south profile, the
mountain range, ridged noise, the cliff around the mouth, the terrace, the cut
of the mountain path (`MOUNTAIN_PATH`) and the level ground of the city.

`heightGrid.ts` builds a rectilinear grid — fine (0.8–1.4 m) around the cliff,
uniform (5–11 m) over the valley, growing towards the horizon. The terrain is
built from it in **tiles** (frustum- and shadow-culled), and walking samples it
with exactly the same triangle split.

## The cave (`src/world/cave/*`)

* `caveShape.ts` — the cave as a **signed distance field**: an elliptical
  capsule (the passage), the chamber, the cleft (*fajwa*) and an alcove, joined
  with a smooth union, displaced by 3D value noise, and cut by an analytic floor
  (with the ledge in the cleft). The integer hash and noise have a **GLSL twin**
  (`GLSL_CAVE_SDF`) that is bit-compatible (32-bit integer maths), so the
  terrain shader can discard exactly the cave's open space at the mouth.
* `surfaceNets.ts` — meshes the field (one vertex per crossed cell, one quad per
  crossed edge; front faces point into the open space). Normals come from the
  field's gradient; per-vertex ambient occlusion is sampled from the field.
* `Cave.ts` — the rock shell. A small half-float height texture of the local
  terrain lets the shell's shader cut itself exactly at the ground surface, so
  shell and terrain meet without gaps.
* `caveLighting.ts` — custom lighting (no shadow maps, identical on all
  devices): direct sun only where the ray towards the sun passes through **both**
  the mouth and the end of the passage (two elliptical apertures facing north);
  sky light as the **form factor** of the mouth; light reflected from the sunlit
  passage floor; and a faint **artistic** light near the sleepers. A CPU twin
  (`sunVisibility`) is used by tests to show that direct sun never reaches the
  sleepers over a year of days.
* `Sleepers.ts` — one continuous drape over overlapping forms (smooth maximum),
  so their number cannot be read; morphs very slowly between two "turned"
  shapes over the years (18:18; rhythm artistic) and lifts slightly on waking.
* `Dog.ts` — a low-detail dog lying on the threshold, forelegs stretched out
  (18:18); a walking variant with a vertex-shader gait for chapter 2.

## Time (`src/world/time.ts`, `environment/Atmosphere.ts`, `environment/Sky.ts`)

`TimeController` holds the clock in days since the night they entered
(tweens for the guided account, playback for the timeline) and measures its
own smoothed rate. `blurFactors(rate)` averages **days** above ~0.14–0.7
days/s and **seasons** above the same in years/s: the sky then draws the sun's
daily path as a long-exposure band (widening to all paths of the year), and
lighting uses a mean day — no strobing. The sun direction is computed for an
assumed latitude of 36°N; the start is in early summer (artistic). Seasons
(`seasonAt`) drive grass, deciduous leaves, autumn colour and snow.

`Atmosphere` maps sun elevation to colour stops (sky, fog, key/hemisphere
lights, exposure), blends to the averaged look, and writes shared uniforms.

## The changing world

* `environment/Vegetation.ts` — trees (pine, cypress, oak, olive), shrubs and
  boulders, instanced in spatial chunks. Each plant has `born`/`died` years;
  the vertex shader grows, fells and decays it for the current year, and
  deciduous crowns follow the seasons. The old tree on the terrace falls and a
  young one replaces it (symbol of generations).
* `city/City.ts` — one merged mesh; every building has built/gone years and a
  style (old town, later quarters, latest). The vertex shader raises or lowers
  each building; the old wall disappears and a wider one appears.
* Fields (`textures.ts` ground map) carry the year they were first worked.

## Characters

Faceless figures (`characters/figures.ts`): the travelling group or the one
sent to the city (`Companions.ts`, hidden once inside the cave), and the
people of the city (`Crowd.ts`, walking the streets or gathered at the
terrace). They walk round each other (`traffic.ts`). `overlays/BuildingOutline.ts` shows only a faint symbolic outline
while 18:21 is narrated.

## Interaction

* `controls/Collision.ts` — the cave's floor, walls and roof come from the same
  distance field; a **respectful distance** around the sleepers; the dog;
  steep cliffs; and the `solids` that the city and the vegetation list, as they
  are in the current year (`controls/solid/solids.ts`).
* `controls/solid/guard.ts` — keeps the story's camera out of all this and
  leads its blends round it, or cuts where there is no open way.
* `controls/PlayerController.ts` — first-person walker that chooses the cave
  floor or the hill above it from its feet height.
* `interaction/Picker.ts` — semantic picking: raycast of small objects, then a
  ray march through "solid" space (below the terrain and outside the cave's
  open space), classified into hotspots (sunlit patches → *sunlight*, the cleft,
  the entrance, the path, the city, …).

## Rendering and performance

ACES tone mapping, sRGB output. Exposure adapts to the inside of the cave
(strong by day, mild at night). The split "compare" view renders two scissored
viewports; the inside view skips the landscape. Terrain tiles and vegetation
chunks are culled for the camera and for the shadow map. Quality presets
(`app/quality.ts`) scale grid density, cave cell size, vegetation, people and
shadows; adaptive resolution lowers the pixel ratio when frames are slow.
Typical frame on desktop "high": ~0.7–2 M triangles, 100–250 draw calls; phone
"low": ~0.2–0.6 M triangles, 30–90 draw calls.

## Frame order (App)

1. Input → director (guided) or player (free).
2. `TimeController.update` → `uYear`; shadow focus.
3. Environment (atmosphere, sky), cave, sleepers, companions, dog, crowd,
   outline, markers.
4. Hover picking, read-outs, audio, adaptive resolution, render (single or split).

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| Time & sun | `world/time.ts`, `environment/Atmosphere.ts`, `environment/Sky.ts` |
| Land | `world/layout.ts`, `heightGrid.ts`, `textures.ts`, `environment/Terrain.ts`, `environment/Vegetation.ts` |
| Cave | `world/cave/*` |
| City & people | `world/city/City.ts`, `world/characters/*`, `world/overlays/*` |
| Controls & picking | `controls/*`, `interaction/*` |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/en/*`, `content/quran/*` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## Testing

`npm run check` (typecheck, lint, Vitest incl. content validation) and
`npm run build`. In development, `window.__app` exposes `step(seconds)` and
`debugState()` for automated inspection (headless Chrome over CDP).

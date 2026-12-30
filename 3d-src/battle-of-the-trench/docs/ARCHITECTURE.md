# Architecture — The Battle of the Trench (Three.js)

A Vite + TypeScript single-page experience rendered with Three.js (r186,
WebGL 2), following the structure of the sibling simulations (the
`thamud-and-the-she-camel` project in particular). No framework, no game
engine, no external assets: geometry, textures and sound are generated in the
browser.

## 1. Principles

1. **Quran first, everything else labelled and cited.** Narrative text lives
   only in `src/i18n/<lang>/content.ts`; structure in `src/content/`. Quran
   excerpts are verbatim; historical reports and interpretations carry
   citations from `src/content/sources.ts` (tests). See `docs/CONTENT-POLICY.md`.
2. **Depiction.** The Prophet Muhammad is never depicted. People are faceless
   silhouettes. The unseen hosts are not given an appearance. No combat.
3. **Environment-driven.** Every time-varying visual and sound derives from
   the per-frame `EnvState` (`src/core/types.ts`) — never from stage ids — so
   guided playback, free exploration and stage jumps stay consistent. Tent
   pitching/flapping/falling/striking, the dig, fires going out and the people
   are pure functions of the env (plus the clock).
4. **Mobile first.** Quality presets, dynamic resolution, instancing/merging,
   no post-processing, one shadow-casting light, no per-frame allocations in
   hot paths, the renderer stops while paused or hidden.
5. **Clean disposal.** Every module frees its geometries, materials and
   listeners in `dispose()`; the app disposes everything on exit/pagehide.

## 2. Coordinates and layout

Metres, `+Y` up, north = `-Z`, east = `+X`, true size.

The land is that of the simulation *Madinah (Yathrib)* (`../madinah-yathrib`):
`src/world/yathrib/` holds a copy of its map — heights measured from space, the
beds of the valleys, the lava, the quarters with their houses, towers, gardens
and ways, and the line of the trench. The files there are made by
`../shared-madinah/share.mjs`; change the map in `madinah-yathrib` and run that
script, never the copies. `ORIGIN` in `src/world/layout.ts` says where this
simulation's origin (the middle of the trench, north of Mount Salʿ) lies on the
map, whose own origin is the site of the Prophet's Mosque: 1000 m to the east
and 1500 m to the south of here.

`src/world/layout.ts` takes from the map what the story needs — the smooth line
`trenchZ(x)` of the trench in its two parts (it breaks off at the bed of
Buthan), Mount Salʿ, Dhubab and Uhud, houses, towers, gardens, paths — and adds
what belongs to the story alone: three ramps (also the inspectable sections),
the hard rock, the strongholds beside the quarter of Banu Qurayza, the three
camps, the confederates' routes, the horsemen's line along the trench and the
route of the group of 33:13. `beyondPlay(x, z)` says how far a point lies
outside the land one can walk: the trench and the camps, the way to the town,
and the way on to the strongholds.

`world/terrainHeight.ts` is the single ground function:
`groundHeight(x, z, dig) = baseHeight(x, z) + trenchOffset(x, z, dig)`.
The trench profile (steep north wall, south wall or ramp, spoil bank on the
Madinah side, tapering ends) is scaled per section by `digFraction(x, dig)`,
so different work sections finish at different times.

## 3. The trench and the terrain

- `world/Terrain.ts`: a quadtree of squares with 32 × 32 cells each, from 4 m
  a cell at the trench to 128 m at the horizon, with skirts that hide the seams.
  The trench corridor is cut out. Ways, gardens and beds are too narrow for the
  coarse cells: the shader draws them from one picture of the map (`coverPixels`
  in `yathrib/land.ts`). Heights are reckoned once per point of a 2 m grid and
  kept (`baseHeight`), because the walking code, the figures and the camera ask
  for them all the time.
- `world/Trench.ts`: one strip mesh of cross-sections along the trench, wide
  enough to cover the cut. Each vertex stores its full-depth offset, its
  section pace and end taper; the vertex shader digs it to `uDig` with the
  same formula as the walking code, and blends between base and dug normals.
  Dug earth is shaded as earth, the rest exactly like the surrounding ground
  (same vertex colours and shader), so the seam is invisible. Also: marking
  pegs, the hard rock that breaks up, pick proxies.

## 4. Camps, people and the wind

- `world/Camps.ts`: instanced tents (A-frame cloth, round pavilions, low black
  goat-hair tents), banners, pots, fires (flame billboards + ground glow),
  hearth stones, horses and camels, ash. Per-instance thresholds (`aTent`)
  drive pitching (`uPitch`), being blown down (`uFall`) and being struck
  (`uStrike`); cloth flaps with `uGust`. Flames light and go out per fire.
- `world/People.ts`: pools of instanced figures (standing, bent over a tool),
  baskets, tools, horses, camels and riders, all placed every frame from the
  env: townspeople and their move into the towers, diggers and carriers,
  guards, the camp, the group of 33:13, confederates around their fires,
  columns arriving and leaving at walking/riding pace, horsemen along the far
  side, lookouts on the strongholds.
- `env/Atmosphere.ts`: winter sky, cloud, stars and moon, the storm's racing
  cloud, light and fog; the wind vector (`uWind`, from the east) and storm
  strength (`uStorm`) shared with plants, tents, flames, motes and smoke.
- `world/Effects.ts`: motes that turn into blown sand, hearth and camp smoke
  bent by the wind, embers torn from dying fires, dust sheets racing across
  the plain, column dust, the dust of the breaking rock.

## 5. Frame order (`app/App.ts`)

1. `Timeline.update(dt)` → `EnvState` (monotone-cubic tracks; smooth blend on
   forward stage changes, fade-to-black + snap otherwise).
2. Camera: `PlayerController` (free), `CameraDirector` (guided, kept above the
   ground as dug and out of everything solid; a blend takes an open way, or the
   fade), or the intro orbit.
3. Shared uniforms (`uTime`, `uDig`, `uCamps`, `uCollapse`, `uWithdraw`,
   `uDust`); the atmosphere writes sun/sky/fog/wind/storm/daylight/night.
4. Modules: atmosphere, terrain, trench, settlement, camps, vegetation,
   people, effects, landmarks; audio; interactions (markers, crosshair focus);
   captions and the status chip; render; dynamic resolution.

## 6. Modules

| Area | Files |
| --- | --- |
| App shell | `main.ts`, `app/App.ts`, `app/CameraDirector.ts` |
| Core | `core/*` — types, math, noise, env tracks, settings (guarded storage), quality + dynamic resolution, uniforms, events, dispose |
| Content | `content/chapters.ts`, `content/objects.ts` (+ reflection, places), `content/sources.ts`, `content/quran/*` |
| i18n | `i18n/index.ts`, `i18n/en/ui.ts`, `i18n/en/content.ts` |
| Narrative | `narrative/Timeline.ts` |
| World | `world/layout.ts`, `terrainHeight.ts`, `Terrain.ts`, `Trench.ts`, `Settlement.ts`, `Camps.ts`, `animals.ts`, `People.ts`, `Vegetation.ts`, `Effects.ts`, `Landmarks.ts`, `walkWorld.ts`, `shaders.ts`, `geo.ts`, `path.ts` |
| Environment | `env/Atmosphere.ts` |
| Audio | `audio/AudioEngine.ts` |
| Controls | `controls/PlayerController.ts`, `controls/controls.css` |
| Interaction | `interaction/Interactions.ts` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `styles/*.css` |

## 7. Walking

Positions are tested against one grid of circles and boxes with heights
(`controls/solid/solids.ts`): houses, yard walls and shades, the mosque's walls,
columns and roofs, towers, the strongholds' walls and gate, palms, acacias,
large shrubs and stones, and whatever stands in the camps at that moment
(tents while pitched, their heaps once blown down, fires, banners, tethered
animals). The camera asks the same grid, and so do the figures: the `Crowd`
(`controls/solid/crowd.ts`) takes people, columns and horsemen round all of it,
round the visitor and round one another. Movement slides along obstacles
axis by axis. The floor is `groundHeight(x, z, env.dig)`. A step may rise or
fall by at most max(0.6 m, 1.05 × its length) — so the trench walls are
barriers both ways; the three ramps on the Madinah side lead down to the
floor, the floor connects to them, and the trench shallows out at the ends of
its two parts (all tested). `beyondPlay` bounds the land one can walk. The Places
panel moves the walker straight to a place.

## 8. Sound

`audio/AudioEngine.ts` — procedural Web Audio, quiet by design (no
continuous noise beds): a breeze only in occasional gusts; town sounds,
birds, insects; digging strokes and stones; the rock breaking; hooves; horses
and camels; fire crackle near the camps. The storm is built from overlapping
gusts on two alternating layers with a resonant howl and low buffeting, plus
cloth flapping near tents; it dies away as the clans leave.

## 9. Tests (`npm test`)

- `tests/content.test.ts` — exactly 33:9–27 bundled, Arabic and translation
  spot checks, no Basmala, sources identified; seven stages in order, valid
  references, complete first keyframes, cue timing and reading speed,
  progress keys never running backwards (within and across stages), values in
  range; the narrative events (nothing dug in stage 1; dug from nothing to
  complete with diggers working; the clans arriving and the families
  sheltering; a night siege with the group of 33:13 turning back; the wind
  blowing the tents down and putting the fires out at night; the departure
  before sunrise and the empty plain; the strongholds empty and open);
  verbatim Quran quotes; citations for every historical report and
  interpretation; no trench/tribes claimed as Quranic; depiction statements.
- `tests/world.test.ts` — the trench profile, monotone digging, bank on the
  south side only, tapered ends; walking rules at the trench (walls block,
  ramps work, floor reaches a ramp, ends open); spawn and visit points free
  and level at low and high quality; the strongholds' gate; guided cameras
  above the ground; layout checks (houses clear of the trench, the camp
  between Salʿ and the trench, Quraysh west and Ghatafan east, camps off the
  lava fields, finite ground).
- `tests/solid.test.ts` — plays the whole story: neither the camera nor anyone
  who moves goes through a thing or a figure. `tests/shapes.test.ts` — what is
  really drawn is also in the list of obstacles.

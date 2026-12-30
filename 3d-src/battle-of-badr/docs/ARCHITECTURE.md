# Architecture — The Battle of Badr (Three.js)

A Vite + TypeScript single-page experience rendered with Three.js (r186,
WebGL 2), following the structure of the sibling simulations (Thamud and the
She-Camel, Noah's Flood). No framework, no game engine, no external assets:
geometry, shading and sound are generated in the browser.

## 1. Principles

1. **Quran first, history labelled, everything else marked.** Narrative text
   lives only in `src/i18n/<lang>/content.ts`; structure in `src/content/`.
   Quran excerpts are verbatim; historical reports and interpretations name
   their sources (`content/sources.ts`). See `docs/CONTENT-POLICY.md`.
2. **Depiction.** The Prophet is never depicted (a labelled symbolic light);
   angels are not depicted (a labelled symbolic light); people are faceless
   silhouettes; the encounter is distant, with no injury, and never playable.
3. **Environment-driven.** Every time-varying visual and sound derives from the
   per-frame `EnvState` (`src/core/types.ts`) — never from chapter ids — so
   guided playback, free exploration and chapter jumps stay consistent. Every
   figure's position is a pure function of the environment and the clock.
4. **Mobile first.** Quality presets (figure counts, terrain resolution,
   particles, shadows), dynamic resolution, instancing, no post-processing, one
   shadow-casting light, no per-frame allocations in hot paths, the renderer
   stops while paused or hidden.
5. **Clean disposal.** Every module frees its geometries, materials and
   listeners in `dispose()`; the app disposes everything on exit/pagehide.

## 2. Coordinates and layout (`world/layout.ts`)

Metres, `+Y` up, north = `-Z`, east = `+X`, origin = the middle of the valley.

| Element | Where |
| --- | --- |
| Hills | a ring from ~600 m, with passes to the NNE (Medina road), SSE (Mecca road) and W (coastal plain) |
| Believers' side ("near bank") | north: camp around (-30, -305), shelter on a rise at (-95, -262), main well and basin at (-12, -205) |
| Meccan side ("yonder bank") | south: the dune from (-90, 214) to (330, 192), camp behind it around (130, 300) |
| Lines | believers at z = -122 facing south (3 rows); Quraysh at z = 38 facing north (6 rows, horsemen on the flanks); the field between |
| Caravan | the coastal plain ~1.4 km west, 25 m lower, north → south |

`terrainHeight(x, z)` (`world/terrainHeight.ts`) is the single ground function
used by the mesh, placement, walking, the camera and picking. Columns are
staged along the roads with `columnHead()` so that a column has the same length
at every quality level.

## 3. Environment keys (`core/types.ts`)

`sunElevation`, `sunAzimuth`, `haze`, `cloud`, `rain`, `wet`, `caravan`,
`caravanPath`, `march`, `camp`, `qMarch`, `qCamp`, `fires`, `rest`, `ranks`,
`advance`, `clash`, `rout`, `gather`, `light`, `support`, `dust`. Each chapter
defines keyframes; `core/env.ts` interpolates every key with monotone cubic
splines (no overshoot — columns never walk backwards).

## 4. Frame order (`app/App.ts`)

1. `Timeline.update(dt)` → `EnvState` (smooth blend on forward chapter changes,
   fade-to-black + snap otherwise).
2. Camera: `PlayerController` (free), `CameraDirector` (guided; the gentle path
   for the encounter when chosen) or the intro orbit.
3. Shared uniforms (`uTime`, `uWet`, `uDust`); the atmosphere writes
   sun/sky/fog/wind/daylight/night.
4. Modules: atmosphere, terrain, camps, vegetation, armies, caravan, effects;
   audio; interactions (markers, crosshair focus); captions and the status
   chip; render; dynamic resolution.

## 5. Modules

| Area | Files |
| --- | --- |
| App shell | `main.ts`, `app/App.ts`, `app/CameraDirector.ts` |
| Core | `core/*` — types, math, noise, env tracks, settings (guarded storage), quality + dynamic resolution, uniforms, events, dispose |
| Content | `content/chapters.ts`, `content/objects.ts` (+ reflection), `content/sources.ts`, `content/quran/*` |
| i18n | `i18n/index.ts` (language choice, digits, RTL), `i18n/{en,ckb,ar}/ui.ts`, `i18n/{en,ckb,ar}/content.ts` |
| Narrative | `narrative/Timeline.ts` |
| World | `world/layout.ts`, `terrainHeight.ts`, `Terrain.ts`, `Camps.ts`, `Vegetation.ts`, `Armies.ts`, `Caravan.ts`, `Effects.ts`, `figures.ts`, `animals/builder.ts`, `walkWorld.ts`, `shaders.ts`, `geo.ts`, `path.ts` |
| Environment | `env/Atmosphere.ts` |
| Audio | `audio/AudioEngine.ts` |
| Controls | `controls/PlayerController.ts`, `controls/controls.css` |
| Interaction | `interaction/Interactions.ts` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `styles/*.css` |

## 6. The forces (`world/Armies.ts`)

Believers 120 / Quraysh 360 figures at high quality (96/288 medium, 66/198
low), always 1:3. Each figure has a column slot, a camp spot, a night spot
(lying, sitting by a fire or on watch), a rank slot and an after-battle spot.
Its target position blends these by `march/qMarch`, `rest`/`fires`, `ranks`,
`advance`, `clash` (milling of the front rows), `rout` (the Meccan force over
the dune, fading beyond 300 m) and `gather`; figures walk toward the target at
a capped speed and face where they walk or what they watch. The `Crowd`
(`controls/solid/crowd.ts`) takes them round tents, wells, trees, the visitor
and one another. One instanced mesh
each for bodies, spears, shields, caps, banners, riders, camels and horses;
invisible instanced boxes are the pick proxies.

## 7. Symbols (`world/Effects.ts`)

- The Prophet's presence: one cylindrical-billboard glow (no form) plus a soft
  ground glow, travelling with the believers' column and later at the shelter.
- The promised help: seven tall, softly flickering shafts (normal blending,
  capped alpha) and slowly falling motes over the believers' lines.
- The HUD's status chip labels both whenever they are visible.

## 8. Sound (`audio/AudioEngine.ts`)

Procedural Web Audio, quiet by design (no continuous noise beds — see the
sibling projects): occasional gusts; raindrops as scattered ticks; a single
distant thunder roll; footsteps near a moving column; camel grumbles, a horse's
snort, fire crackles near the camps; insects at night, birds by day; during
the encounter a low tonal rumble and dull thuds heard from afar. No voices, no
music, no weapon sounds.

## 9. Tests (`npm test`)

- `tests/content.test.ts` — 34 verses bundled (20 main + 14 supporting), the
  passages named in the brief, no Basmala, sources identified; eight chapters
  in the five stages; continuity, cue timing and readability, camera keys,
  the encounter's gentle camera; narrative staging (columns at a marching
  pace, the caravan only before the meeting, rain only at night while the
  believers rest, ranks before advance before encounter, the symbol of the
  help only after 8:9, the withdrawal and gathering at the end); verbatim Quran
  text everywhere; named sources for every historical report and
  interpretation; no numbers or dates in non-historical labels; symbols say
  what is not depicted; a bibliography entry for every source.
- `tests/world.test.ts` — terrain finite and gentle in the valley, hills with
  low passes, the caravan's route on the plain; camera keys above ground; at
  low and high quality: spawns open, roads/field/lines clear, wells and the
  shelter usable, the 1:3 proportion, and the forces' staging at each stage
  (nobody before the march, both camps at nightfall, the believers resting in
  the rain, the lines formed, the Meccan force gone and nobody lying on the
  field at the end).
- `tests/solid.test.ts` — plays the whole story: neither the camera nor anyone
  who moves goes through a thing or a figure. `tests/shapes.test.ts` — what is
  really drawn is also in the list of obstacles.

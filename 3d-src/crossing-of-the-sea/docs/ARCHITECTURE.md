# Architecture — Crossing of the Sea

An interactive, real-time Three.js (WebGL2) experience of the crossing of the
sea in the time of Moses, following the Quranic narrative. Vanilla TypeScript +
Vite, no UI framework, no game engine. Everything lives in this folder.

## Principles (apply to every module)

* **Respect.** Prophets (Moses and Aaron) are **never depicted** as identifiable
  figures. The travelling community, the townspeople and Pharaoh's forces are
  shown without faces, in plain undyed clothes, and no individual stands out.
  No one carries a staff, so that no one can be taken for Moses. Pharaoh is not
  depicted as an individual either. No faces, no weapons, no gore. The
  striking of the sea is represented only by its effect (a soft light pulse and
  ripple at the shoreline), never by a figure holding a staff.
* **No music.** Natural sound only (wind, sea, water, fire, footsteps, distant
  movement). No voice acting; optional device text-to-speech reads the English
  *narrator* text only, never verses and never as a prophet.
* **Honesty about sources.** Every statement in the UI is classified as a
  Quranic statement, an interpretation, or an artistic reconstruction.
  Geometry, heights, widths, speeds, the location and the appearance of people
  and places are artistic choices.
* **Offline-capable core.** The guided narrative is scripted locally; no network
  service is required after the page loads.
* **Safe DOM.** Never assign `innerHTML`/`outerHTML` or use
  `insertAdjacentHTML` (ESLint enforces this). Build DOM with
  `document.createElement` / the helpers in `src/ui/dom.ts` and set
  `textContent`.
* **Cleanup.** Every class has `dispose()` that removes listeners, stops timers,
  disposes geometries/materials/textures (see `src/core/dispose.ts`; shared
  textures carry `userData.shared = true` and must not be disposed by consumers).
* **No new npm dependencies.** Use `three` (and `three/examples/jsm/*` addons if
  truly needed), the platform, and the files in `src/core`.

## Coordinate system and layout (`src/world/layout.ts`)

* Metres; `+y` up; sea level `y = 0`.
* The passage runs from the departure shore at `z = 0` to the far shore at
  `z = -PASSAGE_LENGTH` (3000). The along-passage coordinate is `s = -z`.
* Departure land (camp, overlook hill, pursuers' approach, and beyond the hills
  the river valley with the city) is at
  `s < 0` (`z > 0`). The far shore, rest area, far overlook and mountains are at
  `s > PASSAGE_LENGTH`. The sea extends to the horizon along `±x`.
* `terrainHeight(x, z)` is the analytic ground (land, beaches, sea bed and the
  smooth passage floor). Use it for placement, collision and routes.
* Passage centre-line: `corridorCenterX(s)` (a gentle bow). Passage floor:
  `passageFloorY(s)`. Camp tents: `campTentLayout()`. Fires: `CAMPFIRES`.
  Routes: `israeliteRoute()`, `pursuerRoute()`, `CAMP_PATH`, `FAR_PATH`.
* Key places: `LOCATIONS` (camp, strikePoint, southShore, southOverlook,
  northShore, restArea, northOverlook, pursuerStart, city).
* Camera yaw convention: yaw `0` looks towards `-z` (across the sea); positive
  yaw turns left (counter-clockwise seen from above), i.e. three.js Euler `YXZ`.

## Sea state (`src/world/seaMath.ts` ↔ `GLSL_SEA` in `src/world/shaders/chunks.ts`)

Two travelling fronts describe the parting and the closing:

* `openFront` (metres along `s`): open behind it. `0` → `PASSAGE_LENGTH+OPEN_BAND`.
* `closeFront` (metres from the far shore back towards the start): closed behind
  it. `0` → `PASSAGE_LENGTH+CLOSE_BAND`. When fully closed, the controller resets
  both fronts to 0 (calm) — seamless, because a fully closed passage and a calm
  sea have identical geometry.
* `turbulence` 0..1: extra swell after the waters close.

Derived functions (identical in JS and GLSL): `seaOpen(s)`, `seaClose(s)`,
`shoreRamp(s)`, `corridorHalfWidth(s)`, `wallTopY(s)`, `ridgeHeight(s, lateral)`.
`SeaController` (water module) is the only writer of the sea uniforms.

## Shared uniforms (`src/world/sharedUniforms.ts`)

One `SharedUniforms` object is created by the App and passed to every world
module. Spread it into `ShaderMaterial.uniforms` (or `Object.assign` into
`shader.uniforms` in `onBeforeCompile`) so one update per frame reaches every
material. Owners:

| Uniforms | Written by |
| --- | --- |
| `uTime`, `uCameraPos`, `uCorridorFactor`, `uQuality`, `uHeightTex`, `uHeightBounds` | App |
| `uOpenFront`, `uCloseFront`, `uTurbulence`, `uRipple` | SeaController (water) |
| sky / light / fog / wind (`uSunDir` … `uWind`) | TimeOfDay (environment) |

## Rendering conventions

* `WebGLRenderer` (WebGL2 required; three r186 has no WebGL1 path),
  `toneMapping = ACESFilmicToneMapping`, `outputColorSpace = SRGBColorSpace`.
* Custom `ShaderMaterial`s work in **linear** space and end with
  `GLSL_OUTPUT` (`tonemapping_fragment` + `colorspace_fragment`).
* Fog: `scene.fog` is a `THREE.FogExp2` owned by TimeOfDay. Custom shaders use
  `applyFog()` from `GLSL_FOG`, which matches FogExp2 exactly.
* Reflections use `skyColor(dir, 0.0)` from `GLSL_SKY` so the water always
  reflects the same sky the dome shows.
* Render order (set `renderOrder`): sky `-1000`; opaque terrain/props/figures `0`;
  sea surface `10` (transparent near shore); water walls `20`; particles `30+`;
  hotspot markers `40`.
* Shadows: only the key directional light (sun/moon) casts shadow-map shadows,
  and only when `quality.shadows`. Water walls do not cast shadow-map shadows;
  the terrain shader computes the walls' shadow on the passage floor
  analytically (works on every quality level).
* `frustumCulled = false` for meshes whose vertices are displaced far from their
  bind positions in the vertex shader (walls, displaced water).

## Quality (`QualityProfile` in `src/core/types.ts`)

The App picks `low | medium | high` (auto: touch / small screens → low or
medium). Modules read counts and spacings from the profile at construction and
in `setQuality()` (rebuild if needed). Shaders may branch on `uQuality`.

## Frame order (App)

1. `realDt` from the clock; world `dt = paused ? 0 : min(realDt, 0.1)`.
2. `input.consume()`.
3. Guided: `director.update(realDt, camera)` (camera rig writes the camera), then
   `eye.keep(realDt)` (out of whatever stands there).
   Free: `player.update(dt, input, reducedMotion)`.
4. Shared uniforms: `uTime`, `uCameraPos`, `uCorridorFactor`.
5. `water.update(ctx)` (advances `SeaController`), `environment.update(ctx)`,
   `effects.update(ctx)`, the people of the city, `crowd.update(ctx)`,
   `pursuers.update(ctx)` (each makes room for those before it), `markers.update(ctx)`.
6. `audio.update(params, realDt)`.
7. `post.render(scene, camera, frame)`: HDR target, ambient occlusion, bloom,
   sun shafts, grading. Low quality renders directly instead.

The timeline seeks by restarting a chapter and running the world forward in
coarse steps without drawing (`App.seek`).

**Solid things**: `src/controls/solid/` measures every piece that is drawn (`fit.ts`),
keeps what stands in a grid (`solids.ts`), knows where everybody is (`present` in
`bodies.ts`), moves people round each other (`crowding.ts`) and keeps the camera out of
all of it (`eye.ts`). `tests/solid.test.ts` plays the whole story and
`tests/shapes.test.ts` compares with what is really drawn.

## DOM structure and layering

```
#app
├── #viewport          canvas container (touch-action: none; receives look/joystick/tap input)
├── #touch-controls    joystick + touch buttons (controls module), pointer-events only on its widgets
└── #ui                overlay (UI module), pointer-events: none except on its widgets
```

CSS custom properties for stacking (defined by the UI module in `:root`):
`--z-markers: 5; --z-touch: 15; --z-hud: 20; --z-panel: 30; --z-modal: 40; --z-toast: 50; --z-loading: 60`.

Touch layout rules:

* The joystick lives bottom-left (about 170 × 170 px plus safe-area insets).
  **No UI may cover the bottom-left 200 × 200 px area in free mode on touch.**
* Info panels on touch: portrait → top sheet, `max-height: 46vh`; landscape →
  right-hand panel, `width: min(420px, 46vw)`. Buttons ≥ 44 × 44 px.
* Use `env(safe-area-inset-*)` paddings; use `100dvh` with a `100vh` fallback.

## i18n

All user-facing text comes from the locale bundle (`src/content/i18n.ts`):
`t(key)` for UI strings (`src/content/locales/en/ui.ts`), and
`getLocale().chapters / .hotspots / .viewpoints / .classifications` for content.
Quran text comes from `src/content/quran/quran.ts` (Arabic: Tanzil Uthmani,
verbatim; translation: Pickthall 1930 via Tanzil). Never paraphrase a verse and
present it as a translation.

Three locales are registered in `src/content/locales/index.ts`: `en`, `ckb`
(Central Kurdish; verses with the Hevi translation) and `ar` (Arabic; verses
with al-Tafsir al-Muyassar, labelled as tafsir). `resolveLanguage()` picks the
language (`?lang=`, saved choice under `quran-3d:language`, browser languages,
English) before the UI is built, and sets `<html lang dir>`; `chooseLanguage()`
saves and reloads. Kurdish and Arabic are right-to-left (`dir`) with
Arabic-Indic digits (`digits`); use `num()`, `sep()` and `joinList()` from
`i18n.ts` for numbers and separators the interface inserts, and logical CSS
properties in `ui.css`.

## Water rendering in brief

* `Ocean` — one static adaptive grid (fine near the passage and shores, coarse
  towards the horizon), cut into tiles so that squares out of view are skipped. Vertex shader: wind waves (shoaling with depth from the
  baked height map), heaped water beside the passage (`ridgeHeight`), closing
  surge, post-closing swell, strike ripple. Fragment shader: discards the
  passage, sky reflection, sun glitter, depth colour, shore foam, cascades on
  the heaped water (streaks aligned with the slope), whitecaps.
* `WaterWalls` — two vertical strips built entirely in the vertex shader from
  the sea state, and a rounded face at each end (`caps`) that tears into foam
  when the sea swallows it (`slumpLength`); churning displacement; fragment shader with a turbulent
  up/down flow field, lacy foam, parallax bubble layers, light transmission,
  analytic wall shadow and derivative bump mapping.
* `Effects` — GPU particles (no CPU work per particle) in a camera-centred,
  world-anchored window along the passage.

## Modules and ownership

| Area | Files | Public class (interface) |
| --- | --- | --- |
| Core contracts | `src/core/*`, `src/world/layout.ts`, `seaMath.ts`, `sharedUniforms.ts`, `heightTexture.ts`, `shaders/chunks.ts` | — |
| Water | `src/world/water/*` | `Water` (`IWater`), `SeaController` (`ISeaController`) |
| Environment | `src/world/environment/*` | `Environment` (`IEnvironment`), `TimeOfDay` (`ITimeOfDay`) |
| Effects | `src/world/effects/*` | `Effects` (`IEffects`) |
| City | `src/world/city/*` (plan, houses, palace, river, boats, townspeople) | `City` |
| Figures and plants (shared kit) | `src/figures/*`, `src/plants/*`, `src/build/*`, `src/gfx/*` | `Company`, `Flora`, `Grass`, `PostFX`, `Sky` |
| Characters | `src/world/characters/*` | `Crowd` (`ICrowd`), `Pursuers` (`IPursuers`) |
| Controls & interaction | `src/controls/*`, `src/interaction/*` | `InputManager`, `Collision`, `PlayerController`, `Picker`, `HotspotMarkers` |
| Audio | `src/audio/*` | `AudioManager` (`IAudio`) |
| UI | `src/ui/*`, `src/content/locales/en/ui.ts` | `UI` (`IUI`) |
| Narrative runtime | `src/narrative/Director.ts`, `src/narrative/CameraRig.ts` | `Director` (`IDirector`), `CameraRig` (`ICameraRig`) |
| Narrative content | `src/narrative/chapters.ts`, `hotspots.ts`, `src/content/locales/en/{index,chapters,hotspots}.ts` | data |
| App | `src/main.ts`, `src/app/*`, `index.html` | `App` |

Constructor signatures are fixed in `docs/ARCHITECTURE.md` § Constructors.

## Constructors

```ts
new Water({ shared, quality })
new Environment({ shared, quality, renderer, scene })
new Effects({ shared, quality, getSeaState })
new Crowd({ shared, quality })
new Pursuers({ shared, quality, getSeaState })
new InputManager({ element /* #viewport */, overlay /* #touch-controls */ })
new Collision(getSeaState, solid)
new PlayerController(camera, collision)
new Picker({ getSeaState, getObjects /* () => Object3D[] with userData.hotspot */, getSunDir /* () => Vector3 */ })
new HotspotMarkers({ shared, defs /* HOTSPOTS */, getSeaState })
new AudioManager()
new UI(options: UIOptions)
new CameraRig({ groundHeight, getFocus, way })
new Director({ chapters, world /* WorldControl */, rig })
```

`getSeaState: () => Readonly<SeaState>` returns the live state from the SeaController.

## Testing

* `npm run typecheck`, `npm run lint`, `npm test` (vitest, node environment —
  only pure logic is unit-tested), `npm run validate:content`, `npm run build`.
* Interactive checks are done in a browser via `npm run dev`
  (http://localhost:5180/crossing-of-the-sea/).

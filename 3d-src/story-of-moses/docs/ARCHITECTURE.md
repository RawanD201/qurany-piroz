# Architecture — The Story of Moses

An interactive, real-time Three.js (WebGL2) telling of the whole story of Moses,
from the river to the end of his story, following the Quran alone. Vanilla
TypeScript + Vite, no UI framework, no game engine. Everything lives in this
folder. It grew out of `../crossing-of-the-sea`: the sea chapters are that
simulation, with a sea that opens and closes anew.

## Principles (apply to every module)

* **The Quran alone.** What happens comes from the verses each chapter names. No
  hadith, tafsir or historical report, and no name the Quran does not give.
* **Respect.** Moses is shown, as the site's owner wishes, as a figure whose face
  is only light (`src/gfx/faceLight.ts`, `src/figures/musa.ts`): no features, no
  voice. Aaron, the other prophets, the angels and the servant of God of 18:65
  are not shown; an empty place, light or the camera stands for them. Everyone
  else is without features. The calf is seen only from afar and dimly. The
  drowning and the man who was struck are not shown closely.
* **Undyed clothes and cloth**; Pharaoh and his court only in finer, paler linen.
* **No music.** Natural sound only. No voice acting; the optional device voice
  reads the narrator's text only, never verses and never as anyone in the story.
* **Honesty about sources.** Statements are classified as a Quranic statement, an
  interpretation of the wording, or an artist's picture.
* **Works offline** once loaded; no network service is used.
* **Safe DOM.** Never assign `innerHTML`/`outerHTML` or use
  `insertAdjacentHTML` (ESLint enforces this). Build DOM with
  `document.createElement` / the helpers in `src/ui/dom.ts`.
* **Cleanup.** Every class has `dispose()` (see `src/core/dispose.ts`; shared
  textures carry `userData.shared = true` and must not be disposed by consumers).
* **No new npm dependencies.**

## Stages, scenes and chapters

* A **stage** is a place: `egypt` (the river city, the shore and the sea, in
  `src/world`), `madyan`, `mount` and `wild` (`src/story/LandStage.ts`, with the
  ground of `src/world/land`). `Stages.ts` builds a land when it is first needed
  and shows one at a time.
* The three lands stand on **real relief** (`src/world/land/data/*.ts`, packed by
  `scripts/relief/build.mjs`): a plain below granite mountains in southern Sinai,
  a valley in north-west Arabia, and hills between Sinai and the Negev. The Quran
  does not say where these places were; the relief only makes the land look true.
* A **scene** (`src/story/scenes/*`, base class `Scene.ts`) is what stands and
  happens in one chapter: people with their walks and turns (`Troupe.ts`), props
  (`src/story/props/*`), flames, puffs, lights (`LightPool.ts`) and
  `scene.sound`. Everything in it is a function of the chapter's own time, so
  going to any second of the timeline is exact. Only how people make room for each
  other, for things and for the visitor is played on from a few seconds before
  (`Choreo.ts`).
* **Solid things**: `src/controls/solid/` measures every piece that is drawn
  (`fit.ts`), keeps what stands in a grid (`solids.ts`), knows where everybody is
  (`present` in `bodies.ts`), moves people round each other (`crowding.ts`) and keeps
  the camera out of all of it (`eye.ts`). `tests/solid.test.ts` plays the whole story
  and `tests/shapes.test.ts` compares with what is really drawn.
* A **chapter** (`src/narrative/story/*`) gives the stage, the scene, the time of
  day, the camera's shots, the times of the narration and its verses. There are
  23 in seven parts, about 24 minutes, or 27 with the pauses between them.
* `src/gfx`, `src/figures`, `src/plants` and `src/build` are the shared kit.
  Far figures and animals are drawn from thinned models (`src/figures/thin.ts`).

## The sea and its shores (`src/world/layout.ts`)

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

`AdaptiveResolution` (`src/app/quality.ts`) draws fewer pixels when frames take too
long, and goes back up when there is room; if fewer pixels do not help, it stays.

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
   `effects.update(ctx)`, the scene, the people of the city, `crowd.update(ctx)`,
   `pursuers.update(ctx)` (each makes room for those before it), `markers.update(ctx)`.
6. `audio.update(params, realDt)` (the scene's own sounds: `SceneSounds`).
7. `post.render(scene, camera, frame)`: HDR target, ambient occlusion, bloom,
   sun shafts, grading. Low quality renders directly instead.

The timeline seeks by restarting a chapter and running the world forward in
coarse steps without drawing (`App.seek`).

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
(Central Kurdish; verses with the Hevi translation) and `ar` (Arabic; the verses
alone, without a tafsir). `resolveLanguage()` picks the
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
| Story | `src/story/*` | `Stages`, `LandStage`, `Scene`, `Troupe`, `Kit` |
| Narrative content | `src/narrative/story/*`, `chapters.ts`, `hotspots.ts`, `src/content/locales/en/{index,chapters,hotspots}.ts` | data |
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
  (http://localhost:5180/story-of-moses/).

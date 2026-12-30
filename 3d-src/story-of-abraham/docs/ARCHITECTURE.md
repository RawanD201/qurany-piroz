# Architecture — The Story of Abraham

An interactive, real-time Three.js (WebGL2) telling of the whole story of Abraham,
following the Quran alone. Vanilla TypeScript + Vite, no UI framework, no game
engine. Everything lives in this folder. Its kit comes from `../story-of-moses`.

## Principles (apply to every module)

* **The Quran alone.** What happens comes from the verses each chapter names. No
  hadith, tafsir or historical report, and no name the Quran does not give.
* **Respect.** Abraham is shown as a figure whose face is only light
  (`src/gfx/faceLight.ts`, `src/figures/ibrahim.ts`): no features, no voice.
  `IBRAHIM_SHOWN = false` leaves him out everywhere. The other prophets, the son of
  the sacrifice and the guests are not shown; an empty place or the camera stands
  for them. Everyone else is without features. The sacrifice is not shown.
* **Undyed clothes and cloth.**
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

* A **stage** is a place: `town` (his people's town, the court of the images, the
  king's hall and the plain), `hills` (the blessed land, with the town of Lot's
  people far below) and `valley` (the valley of the House), in
  `src/story/LandStage.ts` with the ground of `src/world/land` and the houses of
  `src/world/town`. `Stages.ts` builds a land when it is first needed and shows one
  at a time.
* The lands stand on **real relief** (`src/world/land/data/*.ts`, packed by
  `scripts/relief/build.mjs`): a plain in Upper Mesopotamia, hills in the south of
  the Levant, and the valley of Makkah. Except for the last, the Quran does not say
  where these places were; the relief only makes the land look true.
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
  16 in seven parts, about 16 minutes.
* `src/gfx`, `src/figures`, `src/plants` and `src/build` are the shared kit.
  Far figures and animals are drawn from thinned models (`src/figures/thin.ts`).

## Coordinates

* Metres; `+y` up, `x` east, `z` south. The middle of each land is `(0, 0)`.
* Places are named in `src/world/land/lands.ts` (`HILLS`, `VALLEY`) and
  `src/world/town/plan.ts` (the court, the hall, the place of the fire).
* Camera yaw: `0` looks towards `-z`, positive turns left (three.js Euler `YXZ`).
  A figure's heading `0` looks towards `+z`; `facing(azimuth)` in
  `src/story/scenes/people.ts` turns a compass direction into one.

## Shared uniforms (`src/world/sharedUniforms.ts`)

One `SharedUniforms` object is created by the App and passed to every world
module. Spread it into `ShaderMaterial.uniforms` (or `Object.assign` into
`shader.uniforms` in `onBeforeCompile`) so one update per frame reaches every
material. Owners:

| Uniforms | Written by |
| --- | --- |
| `uTime`, `uCameraPos`, `uQuality`, `uHeightTex`, `uHeightBounds` | App |
| sky / light / fog / wind (`uSunDir` … `uWind`) | TimeOfDay (environment) |

## Rendering conventions

* `WebGLRenderer` (WebGL2 required; three r186 has no WebGL1 path),
  `toneMapping = ACESFilmicToneMapping`, `outputColorSpace = SRGBColorSpace`.
* Custom `ShaderMaterial`s work in **linear** space and end with
  `GLSL_OUTPUT` (`tonemapping_fragment` + `colorspace_fragment`).
* Fog: `scene.fog` is a `THREE.FogExp2` owned by TimeOfDay. Custom shaders use
  `applyFog()` from `GLSL_FOG`, which matches FogExp2 exactly.
* Render order (set `renderOrder`): sky `-1000`; opaque terrain/props/figures `0`; particles `30+`;
  hotspot markers `40`.
* Shadows: only the key directional light (sun/moon) casts shadow-map shadows,
  and only when `quality.shadows`.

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
4. Shared uniforms: `uTime`, `uCameraPos`.
5. `stages.update(ctx)`, `environment.update(ctx)`, `markers.update(ctx)`.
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

## Testing

* `npm run typecheck`, `npm run lint`, `npm test` (vitest, node environment —
  only pure logic is unit-tested), `npm run validate:content`, `npm run build`.
* Interactive checks are done in a browser via `npm run dev`
  (http://localhost:5180/story-of-abraham/).

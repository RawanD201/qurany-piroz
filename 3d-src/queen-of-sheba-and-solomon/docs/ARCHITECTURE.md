# Architecture — The Queen of Sheba and Prophet Solomon

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services. Everything lives in this folder.

## Principles

* **Respect.** Prophet Solomon is never depicted with a face: he is a
  featureless figure of light (`world/characters/SolomonLight.ts`). No jinn is
  depicted. People are faceless silhouettes; the Queen is a stylised figure
  without features (`world/characters/Queen.ts`).
* **Honesty about sources.** Every statement is classified (Quran /
  interpretation / tradition & history / artistic). Quran text is verbatim
  (Tanzil + Pickthall) and tested; narration quotes are checked against the
  cited verses.
* **No invented dialogue.** The hoopoe's report, the letter and the Queen's
  statement are shown as the verses themselves (passage cards).
* **No claimed mechanism.** The throne's transfer is a soft light and a fade,
  explicitly labelled as a visual sign only.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  DOM is built with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every class has `dispose()`; the App releases listeners, timers,
  GPU resources and the audio context.
* **No new dependencies** beyond `three`, the Amiri Quran font and the
  Vazirmatn interface font (Kurdish and Arabic).
* **Languages.** `src/content/locales/{en,ckb,ar}` hold every visible string;
  `src/content/locales/index.ts` resolves the language (`?lang=`, the shared
  `quran-3d:language` choice, the browser, English), sets `<html lang dir>` and
  the title. `num()`, `sep()` and `joinList()` in `src/content/i18n.ts` write
  Arabic-Indic digits and right-to-left separators; `formatRef()` writes
  references as `النمل: ٢٢–٢٦`. The UI uses logical CSS properties, with a
  right-to-left block at the end of `src/ui/ui.css`.

## Two places in one scene (`src/world/layout.ts`)

Metres, `+y` up, north is `-z`, east `+x`. The two places are built 10 km
apart, each with a local origin: the Queen's palace at world `x = SHEBA_X`
(−5000) and Solomon's court at `x = COURT_X` (+5000). Only the place the camera
is in is drawn (`locationAt(x)`); the camera rig cuts (never sweeps) between
them and the UI shows a short fade.

* `shebaTerrain`, `courtTerrain` — analytic terrain (highlands around an
  irrigated valley; a levelled hilltop with terraced slopes and a road).
* `shebaFloor`, `courtFloor`, `walkHeight` — built floors: podium, grand stair,
  terrace, daises and their steps (as ramps), the raised hall.
* `SHEBA`, `COURT` — plans of every structure (halls, pillars, benches,
  colonnades, the hall of glass and its glass rectangle…), used by the meshes,
  collision and picking alike.
* `towerHouses()`, `shebaTrees()`, `courtTrees()` — deterministic (seeded).
* `PLACES`, paths — story positions (thrones, seats, perches, the threshold of
  the glass), the hoopoe's flights, the procession and the envoys' route.

## Rendering

* Architecture is merged per material by `architecture/Batch.ts` (boxes,
  cylinders, bands) with metre-scaled planar UVs, so each palace is ~12 draw
  calls. Textures (ashlar, polished floors, cedar, plaster, ibex and palmette
  friezes) are drawn on canvases at load (`world/textures.ts`).
* Polished floors, gold, bronze and water reflect a small PMREM environment
  regenerated from the current sky colours (`environment/Environment.ts`).
* The glass floor (`architecture/GlassFloor.ts`) is a planar `Reflector`
  (medium/high quality) whose shader blends the mirror image with a deep,
  water-like tint and a moving gleam; on low quality it is an environment-mapped
  surface. The commentators' reading fades the glass to partly transparent and
  shows a basin with water and fish beneath.
* The thrones (`characters/Throne.ts`) are two instances; a noise dissolve with
  a glowing edge, a soft column of light and slow sparkles mark the transfer;
  the disguise lerps colours and swaps the crest emblem.
* People are instanced silhouettes with a vertex-shader walk and bow
  (`characters/figures.ts`, `Crowds.ts`); camels, the hoopoe (wing beats and a
  crest that opens) and the letter are small procedural models; birds are
  instanced with shader wing flaps.
* Sky: procedural dome (`environment/Sky.ts`); `TimeOfDay` blends presets
  (dawn … dusk) and drives the sun, hemisphere and ambient light, fog and
  exposure. One shadow-casting sun whose frustum follows the viewer.
* Tone mapping ACES Filmic, sRGB output.

## Frame order (App)

1. `input.consume()`; guided: `director.update()` (camera rig); free:
   `player.update()`.
2. Cut detection (fade), location change, free-mode transfer countdown.
3. Shadow focus; environment, thrones, Queen, light figure, hoopoe, letter,
   crowds, birds, vegetation, glass, effects, markers.
4. Hover picking (desktop, throttled), audio, adaptive resolution, render.

## Narrative

`narrative/chapters.ts` defines each scene: initial world snapshot, camera
shots (static / path / orbit / follow), timed events (time of day, Queen,
light figure, hoopoe, letter, throne actions, groups, glass gleam, sound, verse
and passage cards), narration timings, references, an "explore" spawn and the
end state used by the timeline's "Explore this moment". `Director` plays them;
`CameraRig` blends from one chapter to the next, round what stands between, and
cuts across places and where no open way leads there.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. Interactive checks via `npm run dev`. In development,
`window.__app` is exposed; `__app.step(seconds)` advances the world
deterministically, and setting `__app.running = false` freezes the real-time
loop so captures are exact.

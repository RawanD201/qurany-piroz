# Architecture

The project follows the structure of the other simulations in this folder
(Vite + TypeScript + Three.js, one self-contained project per route). Generic
modules — input, director, camera rig, DOM helpers, settings, quality
detection, UI shell — were copied from `people-of-lot/` and adapted, so the
projects stay independent.

## Flow

```
main.ts ──▶ App ──┬─ Environment (Sky, TimeOfDay, Terrain, Vegetation)
                  ├─ Camp (tents, pit, meeting shade, campfires, tree of the pledge)
                  ├─ Column (shared walking route logic)
                  ├─ Companions · Herd (camels) · Herd (hady) · Envoys · ProphetLight
                  ├─ HotspotMarkers · Picker · Collision · PlayerController · InputManager
                  ├─ Director ─▶ CameraRig        (guided chapters)
                  ├─ AudioManager                 (procedural Web Audio)
                  └─ UI                           (DOM overlay, built with safe helpers)
```

* **`world/layout.ts`** is pure data and functions (no three.js): the terrain
  height function, the route from the north and the road towards Makkah, the
  places (camp, pit, tree, meeting place, hady ground, passes), deterministic
  tent placement and every slot list (camp, pledge crowd, watchers, camels).
  Rendering, collision, picking and the tests all use it.
* **`world/heightGrid.ts`** builds one adaptive grid (fine near the camp,
  coarser towards the horizon). The terrain mesh and collision use the same
  triangle interpolation, so the walker stands exactly on what is drawn.
* **`world/characters/column.ts`** moves a travelling column along a polyline.
  People, camels, the sacrificial animals and the light ask it for their pose
  by "rank" (metres behind the head), so they stay together in the journey,
  the departure by night, and the next year's ‘umrah.
* **Characters** are instanced meshes updated each frame: faceless
  silhouettes (standing and seated variants), camels with a pacing gait and a
  kneeling pose in the vertex shader, envoys on camels or on foot. Formations
  change instantly at camera cuts or by walking between slots. `crowd.ts` moves
  them all together (`controls/solid/throng.ts`): they go round what
  `controls/Collision.ts` lists, round each other and round the visitor.
* **`ProphetLight`** is a round additive glow with motes and a soft point
  light — deliberately without any human outline. Its states only choose a
  place (front of the column, the camp, beneath the tree, the meeting place,
  the hady).
* **`narrative/chapters.ts`** defines each chapter's world snapshot, camera
  shots (static, path, orbit, follow), timed events and narration timings. The
  text lives in `content/locales/<code>/` (en, ckb, ar), where each narration
  line carries its classification and citations. `content/locales/index.ts`
  picks the language (`?lang=`, saved choice, browser) and sets `<html lang dir>`.
* **`content/sources.ts`** is the registry of cited works; the UI renders
  citation chips (linked to sunnah.com when the work is online) and full
  citations in the panels and the About dialog; the Kurdish and Arabic bundles
  localise each citation's text (`sourceText()`), keeping its numbers and link.

## Performance

* Quality profiles (`app/quality.ts`) scale the number of people, camels,
  tents and plants, the terrain grid spacing, texture sizes, shadows and the
  pixel ratio. "Auto" picks low on phones, medium on tablets and touch
  laptops, high on desktops; adaptive resolution lowers the pixel ratio when
  the frame rate drops.
* One shadow-casting directional light whose shadow frustum follows the
  walker, the column or the camp. Campfires use two point lights moved to the
  fires nearest the camera.
* All vegetation, people, animals and tents are instanced; tent matrices are
  rewritten only while tents are being raised or struck.

## Safety and privacy

* The UI uses `textContent` and DOM APIs only (ESLint bans `innerHTML`,
  `outerHTML`, `insertAdjacentHTML`, `document.write`).
* The production build injects a strict Content-Security-Policy; nothing is
  fetched from other origins at run time.
* Settings are stored in `localStorage` when available and validated on load.

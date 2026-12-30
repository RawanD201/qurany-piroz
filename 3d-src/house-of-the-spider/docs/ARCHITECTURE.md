# Architecture — The Spider’s House

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite, built
on the structure of the sibling `ruined-town-and-restoration` project (copied,
not shared: nothing outside this folder is imported). No UI framework, no game
engine, no runtime services, no external assets.

## Principles

* **Quran 29:41 first.** Verse text is bundled verbatim (Tanzil + Pickthall)
  and verified; on-screen phrases are cut from the verified text by word
  position. Every statement is classified (Quran / interpretation / biology /
  visual reconstruction). See `docs/CONTENT-SOURCES.md`.
* **Biology is not exegesis.** What spiders do is labelled ‘Biology’ with the
  species it is true of, and is never said to be stated by the verse.
* **Respect.** No dialogue; the deaths in nature the commentary speaks of are
  shown only as silk parcels and a fading shape.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule).
* **Cleanup, mobile first** — as in the sibling projects.

## Units and layout (`src/world/layout.ts`)

Centimetres, `+y` up; the web hangs in the plane `z = 0` and is seen from the
front at `+z`. The hub is at (0, 70). `FRAME` is the frame polygon (its top
side runs along the `BRIDGE`), `ANCHORS` / `ANCHOR_LINES` tie it to the fence
post (`POST_FACE_X`), two twigs (the ends of `STEMS[0]` and `STEMS[1]`) and a
dry grass stalk (`STALK`). `TEARS` are the two holes the storm opens,
`LEAF_PATH` the falling leaf (it crosses the web at the first tear),
`RETREAT`/`RETREAT_MOUTH` the curled leaf, `HOME`/`HOME_WINDOW` the house the
last chapter ends on, and `LOCATIONS` the story's places.

Because the scene spans half a millimetre to a hundred metres, the camera's
near plane follows its distance from the web (`App.fitNearPlane`).

## The web (`src/world/web/OrbWeb.ts`, `src/world/webMath.ts`)

`planSpinning()` produces the spinning as a list of moves (the spider goes from
a to b, laying a thread of a kind or walking), each with a share of the build
time. Threads carry the build progress at which they appear (and, for the
temporary spiral, when the sticky spiral takes them away). One mesh of
screen-space ribbons draws every thread: the vertex shader clips to the near
plane and widens each segment by a fixed number of pixels; the fragment shader
reveals threads by `uBuild`, cuts the tears (each thread breaks at its own
distance: a ragged edge), and shades silk as a thin fibre (Kajiya–Kay
highlight, faint diffraction colours), fading with distance. Dew and glue drops
are billboards shaded as tiny lenses. `builderAt(t)` gives her position while
spinning; `classify(x, y)` names the part of the web a point belongs to.

`webOffset()` (CPU) and `GLSL_WEB_MOTION` (GPU) are the same function: the
wind bellies the web (zero at the anchors, most at the hub) and two pluck slots
send vibrations through it. Uniforms: `uBillow`, `uPluck0`, `uPluck1`.

## Story state (`src/core/types.ts`, `src/world/WebStory.ts`)

A `StorySnapshot` holds the light, `build`, `damage`, `dew`, `rain`, the
female's, the male's, the prey's and the young's states, and `homeLit`.
Guided chapters apply a snapshot, then fire timed events (`build`, `damage`,
`dew`, `rain`, `gust`, `leaf`, `female`, `male`, `prey`, `young`, `home`,
`timeOfDay`, `audio`, `keyVerse`). `WebStory` owns the actors and turns states
into paths and animation: hunting runs her to the fly and wraps it; sheltering
walks her up the signal thread into the leaf; seizing wraps the male; consumed
lets the young climb over her before she fades.

## Characters

| File | What |
| --- | --- |
| `world/characters/Spider.ts` | Female or male orb weaver: abdomen with a painted canvas texture (folium, white cross), carapace, eight eyes, fangs, palps (bulbs on the male), spinnerets; eight legs on two-bone IK to feet planted on the web, stepping in two alternating groups, cycling quickly while she spins; wrapping and plucking poses; sheen for hair; fading by alpha-hash. |
| `world/characters/Spiderlings.ts` | The young, one instanced mesh, wiggling legs in the shader; they hatch, gather on the sac, climb onto their mother, scatter. |
| `world/characters/Fly.ts` | The fly: flight path, sticking, struggling (sends plucks). |
| `world/props/Silk.ts` | Silk parcels (the fly, the male) and the egg sac. |

## Scene

`environment/Garden.ts` (fence, bush stems and instanced leaves, grass,
daisies, the stalk, the curled-leaf retreat, the falling leaf),
`environment/Backdrop.ts` (ground, the house and its lit windows, trees,
hills), `environment/Sky.ts` and `TimeOfDay.ts` (dawn, morning, overcast,
storm, golden, dusk, night), `effects/Rain.ts`.

## Controls

`controls/InputManager.ts` (keyboard, mouse drag, wheel, touch stick, drag,
pinch) and `controls/OrbitController.ts`: free exploration circles around a
target; viewpoints place the camera and the target.

No camera passes through anything (`controls/Collision.ts`): the plants, the
fence, the house and the trees record their bodies where they are drawn
(`world/solids.ts`), the web is a sheet that swings with the wind and is open
where it is torn (`world/web/webSolid.ts`), and the spiders, the fly and the
parcels are where they are at the time. The room kept around a camera grows with
its distance from the web, as its near plane does. The visitor's circle widens,
narrows or rises around what is in its way and stops where there is no way round;
the story flies into a chapter only where the way is open, and else cuts. Only
grass and rain brush past a camera.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World | `world/layout.ts`, `webMath.ts`, `sharedUniforms.ts`, `textures.ts`, `WebStory.ts`, `web/*`, `characters/*`, `props/*`, `environment/*`, `effects/*` |
| Interaction | `interaction/Picker.ts` (raycast solid things; the web by its plane), `HotspotMarkers.ts` |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/{en,ckb,ar}/*`, `content/quran/*` |
| UI | `ui/UI.ts` (HUD, narration, verse cards, the commentary, panels, dialogs, text version) |
| App | `main.ts`, `app/*`, `index.html` |

## Testing

`npm run check` and `npm run build`. In development, `window.__app` exposes the
App: `__app.step(seconds)` advances the world deterministically,
`__app.startGuided(i)` opens a chapter, and `__app.debugCam = { pos, target }`
holds the camera. `tests/solid.test.ts` plays the story and circles the garden
without a renderer; `tests/shapes.test.ts` compares the bodies with what is drawn.

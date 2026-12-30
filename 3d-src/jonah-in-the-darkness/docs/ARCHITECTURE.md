# Architecture — Jonah in the Darkness

A real-time Three.js (WebGL 2) experience in vanilla TypeScript + Vite. No UI
framework, no game engine, no runtime services, no network requests after
loading. Everything lives in this folder.

## Principles

* **Respect.** Yunus is never depicted — only a symbolic light
  (`world/creatures/LuminousLight.ts`), always labelled as a symbol. The
  sailors are faceless silhouettes. The moment he leaves the ship and the
  moment he comes onto the shore are kept at a distance or behind a fade,
  because the Quran does not describe them.
* **Honesty about sources.** Every statement is classified (Quran /
  interpretation / tradition & later sources / artistic). Quran text is
  verbatim (Tanzil + Pickthall) and tested.
* **Deterministic story.** Everything that moves is a pure function of
  (scene, seconds) — `world/story.ts` — so pause, replay and skip are exact,
  and the end states can be unit-tested against the verses.
* **Safe DOM.** No `innerHTML`/`outerHTML`/`insertAdjacentHTML` (ESLint rule);
  build DOM with `src/ui/dom.ts` and `textContent`.
* **Cleanup.** Every class has `dispose()`; the App releases listeners, timers,
  GPU resources and the audio context.
* **No new dependencies** beyond `three` and the Amiri Quran font.

## Coordinates and layout (`src/world/layout.ts`)

Metres, `+y` up, sea level `y = 0`, north `-z`, east `+x`. Camera yaw `0`
looks north; positive yaw turns left (Euler `YXZ`).

* `coastX(z)` — the waterline (the sea is west, the land east).
* `terrainHeight(x, z)` — beach, dunes and bare hills inland; offshore a
  gentle shelf, a steeper slope and the drop to the deep (~ -300 m).
* `HARBOR_*`, `TOWN`, `JETTY`, `MOORING` (north), `SHORE_*`, `REST` (south),
  `OPEN_SEA` (the night scenes, ~900 m offshore over deep water).

## The story (`src/world/story.ts`)

`evaluateStory(scene, t, waveT, state)` fills a `StoryState`: the ship's pose
(riding the CPU twin of the waves), the great fish's pose (nose paths with
timed control points, or straight courses for the scenes inside), the light
(phase, world position, local position when inside the fish, intensity,
warmth, motes), the gourd plant's growth, "hope", town lamps, sea amplitude,
the glow of the light under the water and bubbles. Scenes: `harbor`,
`open-sea`, `the-deep`, `darkness`, `supplication`, `deliverance`, `shore`,
`free-night`, `free-dawn`. Timings (`HARBOR_T`, `SEA_T`, `DEEP_T`,
`DELIVER_T`, `SUPPLICATION_T`) are shared with the chapters' events.

The fish's local frame: head towards `+z` (nose at `z = +15`), the enclosed
space (`CAVITY`) an ellipsoid at `z ≈ 2`. `whaleLocalToWorld` /
`worldToWhaleLocal` / `insideCavity` are used by the camera, the explorer and
the medium test.

## Rendering

* **Sea** (`ocean/`): a camera-centred radial grid displaced by eight Gerstner
  waves (`waves.ts` holds the CPU function and generates the GLSL twin).
  Waves fade with distance (no aliasing) and calm down in the shallows (a
  baked half-float depth map of the shore). Above: Fresnel sky reflection
  (shared `skyColor` GLSL), moon or sun glitter, crest and shore foam, the
  warm glow of the light after it enters the water. Below: Snell's window and
  total internal reflection. Fog is applied in output space, like three.js
  scene fog, so the water, the sky dome and every material meet without seams.
* **Sky** (`environment/Sky.ts`): procedural dome — gradient, sun glow, moon,
  stars, thin clouds; under water and within the darkness it shows the water
  colour instead. `TimeOfDay` blends four presets (dusk, night, dawn,
  morning) and drives lights, fog, water colours and exposure.
* **The great fish** (`creatures/Whale.ts`): one merged mesh (lofted body,
  flukes, pectoral fins, dorsal fin), every vertex carrying `aS` (0 at the
  nose) for a vertical swimming stroke in the vertex shader (normals bent to
  match). Countershaded, mottled skin, a mouth line that darkens as the mouth
  "opens", faint light from above on the back (so the silhouette reads in the
  dark), and the warm glow of the light within. The enclosed space is a
  back-faced, softly folded ellipsoid with the same stroke, lit only by the
  light; it is drawn only when the camera is near.
* **The symbolic light** (`creatures/LuminousLight.ts`): an upright billboard
  glow (kept vertical on screen), rising motes, a warm point light; attenuated
  by fog/water and softened at close range. From outside the fish only the
  fish's own inner glow is shown.
* **The ship** (`objects/Ship.ts`): lofted hull with plank texture, deck,
  timbers, rigging, a billowing square sail, cargo jars and bales, lanterns,
  and seven faceless sailors who gather around the mast for the lots.
* **Gourd plant** (`objects/Gourd.ts`): vines (tubes revealed along their
  length) and instanced lobed leaves and flowers that unfold with growth.
* **Town** (`objects/Town.ts`): instanced houses with lit windows at dusk,
  the jetty, lamp points.
* **Particles** (`effects/Particles.ts`): marine snow wrapped around the
  camera under water (GPU only), bubbles where the light sinks.
* No shadows; ACES Filmic tone mapping; sRGB output; a CSS vignette and a
  black fade overlay (`#vignette`) for transitions.

## Media (App)

Each frame the App decides where the camera is — **air**, **water** (below
the wave height at that point) or **belly** (inside the fish's enclosed space)
— and sets fog, background, light levels and exposure accordingly. Within the
darkness the moon and the ambient light are switched off: only the symbolic
light shines.

## Frame order (App)

1. `input.consume()`; `evaluateStory(scene, sceneTime)`.
2. Guided: `director.update()` (events + camera rig). Free: `swim.update()`.
3. Medium test → fog / background / lights / exposure.
4. Systems take their poses from the story (ship, fish, light, plant, town,
   ocean uniforms, particles); markers; hover picking (desktop, throttled);
   audio; adaptive resolution; `renderer.render()`.
5. Battery saver (and idle menus) limit rendering to ~30 fps; hidden tabs
   stop rendering (requestAnimationFrame) and suspend audio.

## Camera rig (`narrative/CameraRig.ts`)

Static, path, orbit and follow shots. Shots may be expressed in the fish's
moving frame (`frame: 'whale'`) — this is how the camera starts within the
darkness and pulls back through the body, the deep sea and the surface in one
move (with short fades where it passes the body and the water surface).
Large jumps between chapters cut instead of blending, and so do ways on which
something solid lies: every chapter begins in black, so the cut is not seen.
`controls/solid/guard.ts` finds the open ways and keeps the camera out of
whatever would come too near. Reduced motion holds gentle near-static framings.

## Free exploration (`controls/SwimController.ts`)

Swim where you look under water, hover above the sea, walk on land
(ground-following); Space/Q and Z (or ▲ ▼ on touch) rise and sink. "Enter the
darkness" switches to the fish's local frame, constrained inside the
enclosed space.

Nothing solid lets the visitor through (`controls/Collision.ts`): they slide
along it. Rocks, houses, the jetty, the plant and the ship record their bodies
where they are drawn (`world/solids.ts`; the ship in its own frame, with its
sail and ropes, its laden deck closed as a whole), the fish's body bends with
its stroke (`creatures/fishShape.ts`), and the ground is the mesh as it is drawn
(`Terrain.heightAt`). One goes round the light, too. The fish waits for a visitor
who is before it.

## Sound

`audio/AudioManager.ts` — Web Audio synthesis only. Deliberately **no
continuous noise bed** (a steady filtered "shhh" reads as surf and becomes
tiring). Sparse, discrete sounds tied to what is on screen: water slapping the
hull and creaking timbers within ~70 m of the ship; an occasional passing
swell at open sea; rare distant everyday sounds from the town at dusk; a very
quiet low tonal pressure under water (sine tones, not noise); distant, long,
soft low calls of the creature every 26–52 s; near-silence within the
darkness and during the supplication; an occasional wave washing up the
shore and a few seabirds at dawn; soft steps on sand. Cues: a soft entry into
the water (no crash), a deep gentle displacement when the fish takes the
light in, the fish breaking the surface. No music, voices or recitation.

## Modules

| Area | Files |
| --- | --- |
| Contracts & helpers | `src/core/*` |
| World data | `world/layout.ts`, `world/story.ts`, `world/ocean/waves.ts` |
| Environment | `world/environment/*`, `world/ocean/Ocean.ts` |
| Creatures & objects | `world/creatures/*`, `world/objects/*`, `world/effects/*` |
| Controls | `controls/InputManager.ts`, `controls/SwimController.ts` |
| Interaction | `interaction/Picker.ts` (raycast + ground/water march), `HotspotMarkers.ts` (anchored to moving objects) |
| Narrative | `narrative/chapters.ts`, `hotspots.ts`, `Director.ts`, `CameraRig.ts` |
| Audio | `audio/AudioManager.ts` |
| Content | `content/i18n.ts`, `content/locales/{en,ckb,ar}/*` (language chosen by `?lang=`, saved choice, browser; RTL for ckb/ar), `content/quran/*` |
| UI | `ui/UI.ts`, `ui/dom.ts`, `ui/*.css` |
| App | `main.ts`, `app/*`, `index.html` |

## DOM and layering

`#viewport` (canvas, `touch-action: none`), `#vignette` (vignette and fades),
`#touch-controls` (joystick, rise / sink buttons), `#ui` (overlay). The
lower-left corner stays free for the joystick on touch devices; info panels
become a top sheet in portrait. Buttons are ≥ 44 px. The supplication card,
key-verse card, captions and narration never overlap.

## Testing

`npm run check` (typecheck, lint, Vitest, content validation) and
`npm run build`. In development, `window.__app` exposes the App; `__app.step(s)`
advances the world deterministically and `__app.debugCam` places the camera,
for inspection. `tests/solid.test.ts` plays the story and explores without a
renderer and `tests/shapes.test.ts` compares the bodies with what is drawn, so
that nothing passes through anything.

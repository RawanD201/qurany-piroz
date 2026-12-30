# Architecture — The Night Journey (Three.js)

A Vite + TypeScript single-page experience rendered with Three.js (r186,
WebGL 2), following the structure of the sibling simulations in this folder
(e.g. `thamud-and-the-she-camel`). No framework, no game engine, no external
assets: geometry, textures and sound are generated in the browser.

## 1. Principles

1. **The verse first, everything else labelled.** Narrative text lives only in
   `src/i18n/<lang>/content.ts`; structure (timing, labels, references, sources)
   in `src/content/`. Quran excerpts are verbatim in English and Arabic; hadith,
   commentary and history are attributed (tests). See `docs/CONTENT-POLICY.md`.
   Locales: `en`, `ckb` (Hevi translation) and `ar` (al-Tafsir al-Muyassar,
   labelled as tafsir), registered in `src/i18n/index.ts` (`resolveLanguage`,
   `chooseLanguage`, `num`, `sep`, `quoteQuran`); the source citations are
   localised through `content.sources`, the phrases of 17:1 through
   `content.phrases`. Kurdish and Arabic are right to left (logical CSS
   properties and an RTL block at the end of `src/styles/ui.css`).
2. **Depiction.** The Prophet is never depicted. A soft, featureless light marks
   the journey; it is explained as an artistic symbol.
3. **Environment-driven.** Every time-varying visual and sound derives from the
   per-frame `EnvState` (`src/core/types.ts`) — the night's clock, the light's
   visibility and position along its path, the ascent, the trail, stars,
   moonlight, lamps, haze, glow — never from chapter ids. The light's pose is a
   pure function of the environment (`world/journeyPath.ts`). Guided playback,
   free exploration and chapter jumps therefore stay consistent.
4. **Calm by default.** Slow cameras, captions timed for reading, a wait at the
   end of each chapter, a slower pace option, pausing whenever a panel is open,
   reduced motion.
5. **Mobile first.** Quality presets, dynamic resolution, merged/instanced
   geometry, no post-processing, one shadow-casting light, no per-frame
   allocations in hot paths, the renderer stops while paused or hidden.
6. **Clean disposal.** Every module frees its geometries, materials and
   listeners; the app disposes everything on exit/pagehide.

## 2. Coordinates and layout (`world/layout.ts`)

Metres, `+Y` up, north = `-Z`, east = `+X`, origin = the centre of the Kaaba at
sanctuary level. Jerusalem lies in its true direction (bearing −21.7°) at a
compressed 12 km. The platform has its own coordinates (u east, v south,
rotated 5°). Everything placed in the story is here: the Kaaba (corners toward
the cardinal directions, door on the north-east face), al-Hijr, Zamzam, the
sanctuary radius and lanes, the platform, ramp, rock and landing point, the
overlook, the explorable areas and the detailed terrain patches.

`world/geography.ts` turns latitude and longitude into the scene: kilometres
along and across the great circle Makkah–Jerusalem, about ten metres each, with
three "lenses" (Makkah, Yathrib, Jerusalem) inside which the scale grows and
beyond which everything is back in its true place.

`terrainHeight(x, z)` (`world/terrainHeight.ts`) is the single ground function:
real relief between the cities (`world/relief.ts`, grids of ETOPO1 heights packed by
`scripts/relief/`: every 2.5 km along the way and in the Jordan rift, 5 km beside
them and 24 km beyond), sharpened with eroded ridges, lava fields and their cones, dunes, sandstone towers and shorelines, and level ground under each town;
blended with Makkah after its map (`world/makkahGround.ts`), Yathrib (Uhud, Salʿ,
ʿAyr, the lava tracts) and Jerusalem (exactly flat platform, wall band, ramp, the
valleys and the Mount of Olives).

`world/makkahMap.ts` holds what was traced from the map of Makkah by
`scripts/makkah-map/` (the picture itself is not in this repository): rock,
lanes, about 1,180 houses and tents with place, size and direction, yard walls,
the cemetery wall and trees. `world/makkahPlaces.ts` lists its 69 numbered
places, `world/townSites.ts` the 33 towns, `world/places.ts` everything that can
carry a name; their texts are in `src/i18n/<lang>/makkahPlaces.ts` and
`places.ts`. `ui/Names.ts` shows the names, `world/viewpoints.ts` finds where to
stand for "Go there", `world/areas.ts` where one may walk.

## 3. Rendering

| Module | Content |
| --- | --- |
| `world/Terrain.ts` | Detailed patches (Makkah, Yathrib, Jerusalem, overlook; cells by quality, with skirts) and a coarse, route-aligned corridor mesh whose spacing grows toward the horizon (it sinks out of sight under the patches) |
| `world/Makkah.ts`, `world/town/` | Kaaba, door, al-Hijr, Zamzam; the houses, tents, yards, pens, graves and stalls of the map, built from walls, beams and cloth and merged by distance; lamps, pick proxies |
| `world/Towns.ts` | Yathrib with its tower-houses and palm groves and the other towns: ring walls, forts, chapels, the rock tombs of al-Hijr |
| `world/Sea.ts` | The Red Sea and its gulfs, the Mediterranean, the Dead Sea and Lake Tiberias at their own levels, with shallows, reefs, surf and a rim of salt; the Jordan between the lakes (its line and level are in `world/jordan.ts`) |
| `world/Jerusalem.ts` | Platform walls, parapets, gateway, ramp walls, rock, ruins, city houses, churches, city wall and towers, lamps, outlines of later buildings (toggle), pick proxies |
| `world/Vegetation.ts` | Instanced olive trees, cypresses, acacias |
| `world/LightForm.ts` | The symbolic light (one camera-facing quad: upright when standing, round when travelling, with a minimum on-screen size), halo, the trail ribbon along the path (revealed between its anchor and the light), the ascent beam |
| `env/Atmosphere.ts` | Sky dome (gradient, moon glow, dawn band, Milky Way), stars on a celestial sphere turning about the pole with `env.hour`, the moon (phase from the sun's direction), moonlight (shadows on medium/high), hemisphere light, fog, exposure |


Custom shaders tone-map and colour-convert like built-in materials. Depth
precision: the camera's near plane grows with height above the ground.

Everything drawn is solid: each builder lists its pieces as it draws them
(`solids`, `controls/solid/`), and `world/walkWorld.ts` answers from these lists
for the visitor on foot and for the story's camera. A glide with no open way
becomes a cut behind the fade.

## 4. Frame order (`app/App.ts`)

1. `Timeline.update(dt)` (× narration pace) → `EnvState` (monotone-cubic tracks;
   smooth blend on forward chapter changes, fade-to-black + snap otherwise and
   for the change of place before chapter 7).
2. At a chapter's end: wait for the visitor (Continue) or move on (setting).
3. `LightPoseSolver.update(env)` → position, heading, height, visibility, upright.
4. Camera: `PlayerController` (free), `CameraDirector` (guided: world or
   light-relative keys, blended, kept above ground and out of everything solid),
   or the intro orbit; near plane.
5. Shared uniforms (`uTime`, `uLamps`, `uLightPos`, `uLightGlow`); the
   atmosphere writes the moon, sun, sky, fog and dawn.
6. Modules; audio; interactions (markers, crosshair focus, captions, progress);
   render; dynamic resolution.

## 5. Interface (`ui/UI.ts`)

Text-only DOM (no `innerHTML`, enforced by lint). The HUD's chapter card shows
the phrase of 17:1 being reflected on (Arabic + English). Captions carry a
source badge, the Arabic words for Quran captions (setting), and a citation line;
clicking opens the full citation with links. The journey bar strings the seven
chapters from al-Masjid al-Haram to al-Masjid al-Aqsa. Dialogs: place info, the
verse (whole verse / phrase by phrase / related verses), citation, sources,
chapters, settings, help, about, pause. Focus is trapped in dialogs; Esc closes;
captions and toasts are `aria-live`.

## 6. Controls and interaction

`controls/PlayerController.ts` (shared design with the sibling projects):
WASD/arrows, Shift, pointer-lock mouse look with drag fallback, E/click to
inspect; touch joystick, drag to look, tap to inspect. `world/walkWorld.ts`:
ground = terrain; obstacles in a grid (houses, Kaaba, al-Hijr, Zamzam, ruins,
walls, trees); the platform's walls and parapets block except at the ramp's
gateway; three explorable areas. `interaction/Interactions.ts`: raycast proxies,
heightfield occlusion, then the ground by region and the open sky.

## 7. Sound (`audio/AudioEngine.ts`)

Optional and quiet: no continuous noise bed. Cricket trills near the ground, a
distant owl near Jerusalem, rare gusts that fade in and out, birds at dawn, and a
soft low swell when the light appears, departs, arrives and rises. A compressor
and a short synthetic reverb. Mute button in the HUD (M).

## 8. Tests (`npm test`)

- `tests/content.test.ts` — the 8 bundled verses; the exact text of 17:1 in
  Arabic and English; no Basmala in verse 1; the seven phrases rebuild the verse
  and map one-to-one to chapters; every Quran text verbatim in English and
  Arabic; hadith texts name their number; commentary attributed; no hadith
  details in Quran/summary texts; the light never claimed to be in the verse;
  An-Najm labelled as not 17:1; sunnah.com links; chapter order, continuity,
  reading time for every caption, camera keys; the story's order (light appears,
  departs, reaches al-Aqsa, rises, returns; night until the last chapter).
- `tests/world.test.ts` — true bearing and compressed distance; Kaaba
  orientation; the light starts in al-Hijr; terrain finite; level sanctuary;
  mountains around Makkah; flat platform raised on its walls; gentle ramp; the
  path starts and ends correctly and clears the ground; light pose; the path
  visible from the overlook; spawns walkable; Kaaba, al-Hijr and Zamzam block;
  walkable ring; ramp walkable but walls not; city clear of the platform; areas;
  regions; dawn only at the end; camera keys above ground; the return visible
  from Makkah.
- `tests/solid.test.ts` — the story's camera, every skip between chapters and
  moments, and the start screen fly through nothing.
- `tests/shapes.test.ts` — the same measured against the drawn triangles, and
  wherever a visitor may stand.

# Architecture

A Vite + TypeScript + three.js (WebGL 2) single-page app with no server-side
code. Everything — geometry, textures, sound — is generated at start-up.

```
main.ts ─► App ─┬─ Environment ── Sky, TimeOfDay (lights, fog, presets), Terrain, Waterways
                ├─ Vines (rows, arbor, stocks, grapes)   ┐
                ├─ Palms (fronds, trunks, dates)          │ the gardens — all read the
                ├─ Crops (tillage, scrub, rocks)          │ shared uniform uRuin
                ├─ Structures (walls, gates, bridge)      ┘
                ├─ Characters (owner, companion: articulated Figures; labourers: baked)
                ├─ Effects (falling leaves, birds)
                ├─ HotspotMarkers, Picker, Collision, PlayerController, InputManager
                ├─ Director + CameraRig (guided stages from narrative/chapters.ts)
                ├─ AudioManager (procedural Web Audio)
                └─ UI (DOM overlay: HUD, stage timeline, narration, verse cards, panels, dialogs)
```

## One value for the whole story: `ruin`

`SharedUniforms.uRuin` (0 = flourishing, 1 = ruined) drives every garden
material and system. Each item has its own random `aRand`, and
`itemRuin(ruin, r)` (identical in TypeScript and GLSL) staggers when it
changes, so the decline spreads through the gardens unevenly rather than all at
once. The phases are ordered after 18:42:

| Phase (global ruin) | What changes | Where |
| --- | --- | --- |
| 0 – 0.42 | grapes shrivel, darken and drop; dates fall | `Vines` (grape LOD), `Palms` shader |
| 0.08 – 0.78 | vine leaves yellow, brown and fall (per-leaf ids in the texture alpha); some dead leaves stay | `Vines` shader, `Effects` |
| 0.2 – 0.92 | channels then the river sink, turn murky and disappear; banks slump | `Waterways` |
| 0.3 – 1 | palm fronds brown, droop and shed leaflets; grain lodges and greys | `Palms`, `Crops` |
| 0.42 – 0.97 | trellises and the arbor collapse as a parallelogram shear (posts lean from their bases, roofs drop) | `Vines.applyRuin` (instance matrices) |
| patchy, 0 – 1 | soil and banks become pale, cracked, leaf-strewn ground; walls slump outward | `Terrain`, `Structures` shaders |

The guided destruction animates `ruin` with timed `ruin` events; free
exploration sets it directly from the **Gardens** slider. While `ruin` is
changing, the App raises storm cloud ("gloom"), wind and the falling-leaf rate.

Foliage materials are made by `createPlantMaterials`, which builds a
`MeshStandardMaterial` **and a matching depth material** with the same vertex
animation and alpha thinning, so shadows follow the withering and swaying.
Double-sided foliage keeps one (upward-biased) normal on both faces.

## Guided stages

`narrative/chapters.ts` holds the five stages: initial world snapshot, camera
shots (static, path, orbit, follow), timed events (time of day, ruin, actor
actions, labourers, key verses with an optional *speaker*), narration times and
references. `Director` plays them deterministically; `CameraRig` blends into
each stage and cuts between shots. The UI's stage timeline lets visitors jump
to any stage at any time; "Explore from here" hands over to free movement in
the current state.

## Interaction

* `Picker` raycasts markers and figures, tests walls / rows / palms / arbor /
  bridge as simple volumes and marches the ground for zones (`groundKind`).
  In the ruined state, scenery opens the "ruined" panels (fallen trellises,
  withered palms, the water lost, barren ground).
* `Collision`: walls (gaps at the gateways), vine rows, palm trunks, arbor
  posts and the river (except the bridge; the dry river bed becomes walkable
  in the ruin). The bridge deck raises the ground height.

## Performance

Instancing everywhere (one draw call per kind of plant/part); grapes are drawn
only near the viewer (binned, ~0.15 s refresh); quality levels change grid
spacing, palm rows, crop density, particle counts, shadow casters and texture
sizes; adaptive resolution lowers the pixel ratio when frames are slow; shadows
follow the viewer (70 m) or cover the estate from the air. Triangles drawn at
the "high" level are roughly 0.6–0.8 M (plus shadow passes).

## Content and i18n

All user-facing text is in `content/locales/en/`, `ckb/` and `ar/` (UI strings, stage narration,
information panels) and `content/quran/` (verbatim Arabic and translation
JSON). `tests/content.test.ts` checks references, verbatim quotations, speaker
attribution, classifications and that the men are never named.

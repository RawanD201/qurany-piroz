# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
terrain, hills and mountains; the ground map (streets, paving, fields);
plaster / mud-brick and ground detail textures (canvas noise); the houses,
courtyard compounds, Lot's dwelling, the enclosure wall, the well and all
household props; palms, shrubs and rocks; the sky, sun, moon and clouds;
the faceless people and the flock; the light that represents the messengers; the
dust, smoke, stones, cloud and shockwave effects; the land that is overturned; the ruins; the hotspot
markers, the UI icons (simple SVG paths) and the favicon; and all sounds (Web
Audio synthesis from noise and oscillators). Only the stars and the Milky Way are
taken from outside (see Content). No photographs, recordings, film
footage, textures or 3D models from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani) | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| The stars (`src/gfx/stars/starData.ts`) | Yale Bright Star Catalogue, 5th revised edition; colours from SIMBAD (CDS, Strasbourg); from magnitude 6.5 to 7.4 Gaia DR3 (ESA/Gaia/DPAC) | Catalogue freely distributed, credit asked for; Gaia CC BY-SA 3.0 IGO; named under “About & sources” |
| The Milky Way (`src/gfx/stars/milky-way.jpg`) | Gaia DR3 flux maps (ESA/Gaia/DPAC; maps by CDS, Strasbourg) | ODbL 1.0; named under “About & sources” |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Copy protection

The production build is minified and bundled, which discourages casual
copying, but client-side JavaScript and shaders cannot be made impossible to
copy. No obfuscation or anti-debugging measures are used, so that Safari,
Android and normal browser behaviour are not affected.

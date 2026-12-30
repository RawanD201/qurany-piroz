# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
terrain and coastlines, sea surface and water walls (GLSL shaders), sky, sun,
moon and clouds, rocks, shrubs, palms, acacias, tents, belongings, fire
pits and flames, the river city with its palace, houses, gardens and boats, the
human and animal figures, the detail textures of ground, rock and water, all
particle effects (spray, droplets, mist, surge, dust, rain, swarm, embers), the
hotspot markers, the UI icons (simple SVG paths) and the favicon, and all sounds
(Web Audio synthesis from noise and oscillators). Only the relief of
three landscapes, the stars and the Milky Way are taken from outside (see Content). No photographs, recordings,
film footage, textures or 3D models from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |
| @fontsource/vazirmatn | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Kurdish and Arabic interface text (Vazirmatn by Saber Rastikerdar) — only the Arabic-script subset (400, 700) is shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani) | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| Central Kurdish translation | Hevi translation (وەرگێڕانی هێڤی), Aland Kawa Ali Ahmad | © the translator; used with permission, not to be copied separately |
| Heights of the land (`src/world/land/data`) | Terrain Tiles (Mapzen/Tilezen) on AWS Open Data, https://registry.opendata.aws/terrain-tiles/ | NASA SRTM heights, public domain; the source is named under “About & sources” |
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

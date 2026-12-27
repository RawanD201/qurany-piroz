# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
the terrain, hills and mountains; the ground map (paths, cultivated soil, green
banks, vine-row ridges, the tillage); ground detail and crack textures; the
mud-brick wall texture; the grape-leaf, palm-frond and grain textures (drawn on
a canvas); the vines, trellises, arbor, grape bunches, date palms and dates,
grain, shrubs and rocks; the river, spring pool and irrigation channels; the
walls, gateways, footbridge and sluices; the sky, sun, moon, stars and clouds;
the faceless figures and the labourers with their baskets; falling leaves and
birds; the hotspot markers, the UI icons (simple SVG paths) and the favicon;
and all sounds (Web Audio synthesis from noise and oscillators). No
photographs, recordings, film footage, textures or 3D models from other works
are used, so there are no third-party asset licences to track.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani), Al-Kahf 18:28–46 | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Secrets

The experience uses no API keys, accounts or third-party services, and the
production build contacts no external origin (enforced by the Content Security
Policy). There is nothing secret in the client code.

## Copy protection

The production build is bundled and minified, which discourages casual
copying, but anything delivered to a browser — JavaScript, shaders, text — can
be inspected and extracted. No claim is made otherwise, and no obfuscation or
anti-debugging measures are used, so that Safari, Android and normal browser
behaviour are not affected.

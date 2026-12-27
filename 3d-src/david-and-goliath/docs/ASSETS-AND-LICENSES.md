# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
terrain, ridges and mountains; the river surface; the ground map (roads,
tracks, trampled camp ground, fields); stone-and-plaster, woven-cloth and
ground-detail textures (canvas noise); the houses, the well and the ark's
platform; the tents and campfires; olive trees, terebinths, tamarisks, reeds,
shrubs and rocks; the sky, sun, moon, stars and clouds; the faceless human
figures, spears and plain banners; the ark; the symbolic lights; the dust,
splash and smoke particles and the abstract sling trail; the hotspot markers,
the UI icons (simple SVG paths) and the favicon; and all sounds (Web Audio
synthesis from noise and oscillators). No photographs, recordings, film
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
| Biblical references | Cited by chapter and verse only (no Bible text is reproduced) | — |

## Credentials and network

The app needs no account, API key or token and makes no network requests after
loading; nothing secret is in the client bundle. The only network use is in
the developer scripts `npm run quran:fetch` (Tanzil downloads, cached in
`.quran-cache/`) and `npm run quran:verify` (public Quran.com and AlQuran.cloud
APIs, no keys).

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

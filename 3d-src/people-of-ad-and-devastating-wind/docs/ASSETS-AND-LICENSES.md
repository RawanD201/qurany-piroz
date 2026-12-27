# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
terrain, dunes, hills and mountains; the ground map (streets, paving, fields);
plaster / mud-brick and ground detail textures (canvas noise); the tower
houses, palaces, courtyard houses, city wall, gates, columned hall, monuments,
stronghold, cistern, springs, rubble and procedural windows; market stalls,
cloths, banners, jars, baskets and crates; palms, shrubs, crops and rocks; the
faceless human silhouettes and the herd; the sky, sun, clouds, haze and dust
sky; the dust wall, sand and dust particles, debris and the dust veil; the
hotspot markers, the UI icons (simple SVG paths) and the favicon; and all sounds
(Web Audio synthesis from noise and oscillators). No photographs, recordings,
film footage, textures or 3D models from other works are used.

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

No Quran recitation audio is included. If one is added later, it must be a
properly sourced, licensed recording with its own play / pause controls, and
must stay optional.

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Copy protection

The production build is minified and bundled, which discourages casual
copying, but client-side JavaScript and shaders cannot be made impossible to
copy. No obfuscation or anti-debugging measures are used, so that Safari,
Android and normal browser behaviour are not affected.

## Privacy and services

No external services, CDNs, fonts, analytics, tracking or API keys. The only
external links are to tanzil.net and quran.com (opened by the user in a new
tab). Settings are stored in `localStorage` if available.

# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
the terrain, valley, hills and mountains; the ground map (tracks and trampled
ground); ground detail and tent fabric textures (canvas noise); the goat-hair
and cloth tents, baggage, campfire stones, the pit, the meeting shade and mats;
the acacias (including the tree of the pledge), shrubs and boulders; the sky,
sun, moon, stars and clouds; the faceless human silhouettes (in ihram and in
robes, standing and seated); the camels (riding, baggage and garlanded
sacrificial animals); the light that marks the Prophet ﷺ; the flames; the
hotspot markers, the UI icons (simple SVG paths) and the favicon; and all
sounds (Web Audio synthesis from noise and oscillators). No photographs,
recordings, film footage, textures or 3D models from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny), also used as a fallback for the ﷺ sign — only the Arabic subset files are shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani), Surat al-Fath | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| Hadith and sirah details | Cited works (see CONTENT-SOURCES.md) | Paraphrased in the project's own words; no translation of a hadith collection is reproduced. Citation chips link to sunnah.com, which is not bundled |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Secrets and copy protection

The app uses no API keys, accounts or third-party services, so there are no
secrets in the client code. The production build is minified and bundled,
which discourages casual copying, but client-side JavaScript, shaders and data
can always be read by a determined visitor — nothing shipped to a browser can
be made impossible to copy. No obfuscation or anti-debugging measures are used,
so that Safari, Android and normal browser behaviour are not affected.

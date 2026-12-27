# Assets and licences

## Generated in code (original, no external files)

Created procedurally at run time by this project: the sea surface and waves,
the sky (sun, moon, stars, clouds), the coast, beach, dunes, hills and seabed,
the rocks, the town's houses, the jetty and lamps, the laden ship (hull,
deck, timbers, sail, rigging, steering oars, cargo jars and bales, lanterns),
the faceless sailor silhouettes, the whale-like great fish and the enclosed
space within it, the symbolic light, the gourd plant, the marine snow and
bubbles, the plank / sail-cloth / wall textures (canvas noise), the hotspot
markers, the UI icons (simple SVG paths), the favicon, and all sounds (Web
Audio synthesis from noise and oscillators). No photographs, recordings, film
footage, textures or 3D models from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |
| @fontsource/vazirmatn | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Interface font for Kurdish and Arabic (Vazirmatn by Saber Rastikerdar) — only the Arabic-script subset files (400, 700) are shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani; Simple for 21:87) | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notices kept in the data files and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| Hadith reference (one labelled statement) | Jami‘ at-Tirmidhi 3505 | Paraphrased with reference; no translation text is reproduced |

No Quran recitation is included. If one is added, use a recording whose
licence permits it, credit the reciter and source, keep it optional and
pausable, and never autoplay it.

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Copy protection

The production build is minified and bundled, which discourages casual
copying, but client-side JavaScript, shaders and generated geometry can always
be extracted; no obfuscation or encryption can make that impossible, and none
is claimed. No anti-debugging measures are used, so Safari, Android and normal
browser behaviour are not affected. There are no secrets, API keys, accounts,
analytics or tracking in the code.

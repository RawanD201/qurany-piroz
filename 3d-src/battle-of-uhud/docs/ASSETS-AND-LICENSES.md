# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
the terrain's drawing (its heights and places: see below) and the archers' hill; the ground detail texture and ground map; acacias,
shrubs, boulders and palms; the Quraysh tents, camels and horses; Medina's
houses; the stones at the resting place of the fallen; the faceless figures,
spears, horses with riders and plain standards; the symbolic light; the sky,
sun, moon, stars and clouds; the dust particles and camp fires; the hotspot
markers, the UI icons (simple SVG paths) and the favicon; and all sounds (Web
Audio synthesis from noise and oscillators). No photographs, recordings, film
footage, textures or 3D models from other works are used.

## Data of the land (`src/world/yathrib/`, shared with `../madinah-yathrib`)

| Data | Source | Terms |
| --- | --- | --- |
| Heights of the land (`reliefData.ts`) | SRTM, NASA, read through opentopodata.org; smoothed where the modern city has changed the land | Public domain |
| Mountains, al-ʿAqiq, Qanāh and the places still known (`geography.ts`) | © OpenStreetMap contributors | ODbL 1.0; credited in the About panel |
| Quarters, the older valley courses, the edge of the lava | Compared between scholars' maps, none copied: see the README of `../madinah-yathrib` | Own drawing |

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset is shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani), 3:121–180 | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain; Tanzil distributes its translations for non-commercial use |
| Historical reports | Hadith collections, Ibn Isḥāq, Ibn Kathīr, Saudipedia (see CONTENT-SOURCES.md) | Cited and paraphrased with links; no translation text is reproduced |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Credentials

The app has no server component and uses no API keys, tokens or accounts. The
Quran data is fetched only by the developer scripts in `scripts/` (public
endpoints, no keys) and bundled at build time.

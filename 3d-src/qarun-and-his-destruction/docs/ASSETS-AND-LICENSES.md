# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
terrain, hills and mountains; the ground map (streets, paving, fields); the
dwelling's polished floors, garden lawn and the fissures and hollow (terrain
shader); plaster / mud-brick and ground detail textures (canvas noise); the
town's houses, courtyard compounds, enclosure wall, well and household props;
Qarun's dwelling — gate towers, banners, colonnades, pool, hall, upper storey,
storerooms, household rooms, garden beds, fountain and pavilion; every
possession in the storerooms (chests, ingots, jars, cloth bales, gold and
silver vessels, shelving); the procession (figures, standards, parasols,
chests on poles, trays, the closed litter); palms, shrubs and rocks; the
remains on the hill; the sky, sun, moon, stars and clouds; the faceless human
silhouettes and the ground rings; the dust and smoke effects; the hotspot
markers, the UI icons (simple SVG paths) and the favicon; and all sounds (Web
Audio synthesis from noise and oscillators). No photographs, recordings, film
footage, textures or 3D models from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering, incl. `BufferGeometryUtils` and `RoomEnvironment` (a procedural, neutral reflection environment for gold and water) from `three/examples/jsm` |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |
| @fontsource/vazirmatn | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Interface font for Kurdish and Arabic (Vazirmatn by Saber Rastikerdar) — Arabic subset, weights 400 and 700 |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani) | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| Central Kurdish translation | Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, from the translator's database (`E_Hevi.db`, table `Ayats`, column `hevi`) | © the translator; used with his permission (do not copy without it) |
| Arabic tafsir | al-Tafsir al-Muyassar (King Fahd Glorious Quran Printing Complex), Tanzil file `ar.muyassar` | Tanzil offers it for non-commercial use with attribution; shown labelled as tafsir, never as a translation |
| External links | Quran.com (`https://quran.com/<surah>/<from>-<to>`) | Plain links that open in a new tab; nothing is loaded from Quran.com by the app |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Secrets and copy protection

The app uses no API keys, tokens, accounts or server-side code, so there are no
secrets to expose. The production build is minified and bundled, which
discourages casual copying, but anything delivered to a browser — JavaScript,
shaders, fonts, the Quran data — can always be downloaded and inspected by a
visitor; nothing here claims otherwise. No obfuscation or anti-debugging
measures are used, so that Safari, Android and normal browser behaviour are
not affected.

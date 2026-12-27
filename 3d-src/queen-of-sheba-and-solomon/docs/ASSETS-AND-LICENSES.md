# Assets and licences

## Generated in code (original, no external files)

All of the following are created procedurally at run time by this project:
the terrain of both places; the masonry, polished floor, cedar, plaster and
ground-detail textures and the ibex / palmette friezes (canvas drawings); the
Queen's palace, gateway, hall, dais, canopy, sun disc, benches, burners, sun
terrace and stele; the tower houses; the gardens, channels and processional way;
Solomon's court, walls, gate, courtyard, colonnades, hall of audience, seat,
lampstands, passage and hall of glass; the glass floor shader and the optional
basin; both thrones and the transfer light; the Queen, the light figure, the
silhouettes, camels, the hoopoe, the letter and the birds; palms, fruit trees,
cypresses, olives and shrubs; the sky; incense, flames and dust motes; the
markers, UI icons (simple SVG paths) and favicon; and all sounds (Web Audio
synthesis). No photographs, recordings, film footage, textures or 3D models
from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` and `Reflector` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |
| @fontsource/vazirmatn | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Interface font for Kurdish and Arabic (Vazirmatn by Saber Rastikerdar) — Arabic-script subset, weights 400 and 700 |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani) | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| Central Kurdish translation | وەرگێڕانی هێڤی (Hevi translation) by Aland Kawa Ali Ahmad, from the translator's database `E_Hevi.db` (`ckb.hevi.json`) | © the translator; used in this experience with his permission — do not copy without it |
| Arabic tafsir | al-Tafsir al-Muyassar (King Fahd Glorious Quran Printing Complex), Tanzil file `ar.muyassar` (`ar.muyassar.json`) | Distributed by Tanzil for non-commercial use with attribution; shown as tafsir, not as a translation |
| Arabic Simple text (tests only) | Tanzil Simple text, from `E_Hevi.db` column `arQuran` (`ar.simple.json`) | CC BY 3.0; not displayed |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Copying

The production build is minified and bundled, which discourages casual copying,
but client-side JavaScript, shaders and data **cannot** be made impossible to
copy. No obfuscation or anti-debugging measures are used, so that Safari,
Android and normal browser behaviour are not affected. No credentials, API keys
or private services are used anywhere in the project.

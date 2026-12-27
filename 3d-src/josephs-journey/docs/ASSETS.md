# Assets, data and licences

## Generated in the browser (no files)

| What | How |
| --- | --- |
| Terrain and distant hills of all ten places | `world/kit/terrain.ts` with each stage's ground function (seeded simplex noise) |
| Tents, walls, roofs, columns, doors, granaries, wells, terraces, town walls | `world/kit/architecture.ts`, stage files, `world/kit/geo.ts` |
| Surfaces (earth, rock, plaster, stone, cloth, wood) | `world/kit/surface.ts` — procedural shader patches, no textures |
| Props (pottery, textiles, furniture, lamps, the shirts, coins, the cup, measures, grain) | `world/kit/props.ts` |
| Plants (palms, olives, acacias, sycamore figs, pomegranates, shrubs, reeds, grain) | `world/kit/plants.ts` (palm, acacia, shrub and tuft builders adapted from the Thamud project) |
| Faceless figures and their rig and poses | `world/creatures/figure.ts` (original) |
| Camels, cows (fat and lean), sheep | `world/creatures/quadruped.ts` — signed-distance primitives meshed with Surface Nets (`surfaceNets.ts`, from the Thamud project) |
| Birds | `world/kit/birds.ts` |
| Sky, sun, moon, stars, the dream's eleven stars, sun and moon, fog | `env/Atmosphere.ts`, `world/kit/dreamBodies.ts` |
| Water, flames, glows, light shafts, mist, motes | `world/kit/water.ts`, `world/kit/effects.ts` |
| All sound | `audio/AudioEngine.ts` (Web Audio synthesis) |
| Icons | `ui/dom.ts` (inline SVG paths, from the Thamud project) |

No third-party 3D models, textures, images or sound files are used.

## Bundled third-party files

| Asset | Source | Licence |
| --- | --- | --- |
| Amiri Quran font (Arabic subset, woff2/woff) | `@fontsource/amiri-quran` 5.3.0 (Amiri project by Khaled Hosny) | SIL Open Font License 1.1 |
| Vazirmatn font (Arabic-script subset, 400/700) for the Kurdish and Arabic interface | `@fontsource/vazirmatn` 5.3.0 (Saber Rastikerdar) | SIL Open Font License 1.1 |

## Text data

| Data | Source | Licence / status |
| --- | --- | --- |
| Arabic Quran text, Surah Yusuf 12:4–101 (98 verses) | Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net; cross-checked with api.alquran.cloud and api.quran.com | CC BY 3.0, verbatim copies only; notice reproduced in `src/content/quran/arabic.ts` and the About panel |
| English translation | M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) — tanzil.net; cross-checked with api.alquran.cloud and quran.com (id 19), and with two archive.org scans of the 1930 printing (dli.ministry.16944, MN40248ucmf_9); three digitisation errors corrected | Public domain |
| Kurdish translation (`ckb.hevi.json`) | Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, from the translator's database `E_Hevi.db` via `scripts/fetch-locale-quran.mjs` | © the translator; used with permission |
| Arabic tafsir (`ar.muyassar.json`) | al-Tafsir al-Muyassar (King Fahd Glorious Quran Printing Complex), Tanzil translation file `ar.muyassar` | Non-commercial use with attribution |
| Arabic simple text (`ar.simple.json`, tests only) | Tanzil Quran Text (Simple), from `E_Hevi.db` column `arQuran` | CC BY 3.0 |
| Commentary (paraphrased, attributed) | al-Tabari, Ibn Kathir | Brief paraphrase; no text reproduced |

Raw sources used for verification are kept in `scripts/quran-source/` (not
shipped in the build).

## npm dependencies

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | rendering |
| @fontsource/amiri-quran | 5.3.0 | OFL-1.1 (font), MIT (package) | Arabic font |
| @fontsource/vazirmatn | 5.3.0 | OFL-1.1 (font), MIT (package) | Kurdish/Arabic interface font |
| vite | 8.3.0 | MIT | dev server / build (dev only) |
| typescript | 6.0.3 | Apache-2.0 | type checking (dev only) |
| vitest | 5.0.1 | MIT | tests (dev only) |
| eslint, @eslint/js, typescript-eslint, globals | 10.10.0, 10.0.1, 8.70.1, 17.12.0 | MIT | linting (dev only) |
| @types/three, @types/node | 0.186.0, 24.13.6 | MIT | types (dev only) |

Versions are pinned exactly (the same set as the sibling projects).

## About protecting the code

Everything delivered to a browser can be inspected and copied. The production
build is bundled and minified, which only makes copying more laborious; it does
not prevent it. No secrets, keys or private endpoints are used anywhere in the
client code.

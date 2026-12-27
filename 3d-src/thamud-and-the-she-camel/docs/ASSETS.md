# Assets, data and licences

## Generated in the browser (no files)

| What | How |
| --- | --- |
| Terrain, dunes, hills, paths, fields | `world/terrainHeight.ts`, `world/Terrain.ts` (seeded simplex noise, vertex colours, shader detail) |
| Sandstone massifs, carved facades, rooms, rubble | `world/rock/massifShape.ts`, `world/Rocks.ts`, procedural rock shading in `world/shaders.ts` |
| Houses, ruins, well, troughs, fold, stalls, jars, ledge | `world/Settlement.ts`, `world/geo.ts` |
| Date palms, acacias, shrubs, reeds, grass, boulders | `world/Vegetation.ts` |
| **The she-camel** (original model, skeleton and animation) | `world/camel/*` — signed-distance primitives meshed with Surface Nets at load time, procedural rig |
| People (faceless silhouettes), goats, sheep, donkeys | `world/People.ts`, `world/people/animals.ts` (adapted from the noahs-flood project) |
| Sky, sun, moon, stars, fog, flash | `env/Atmosphere.ts` |
| Water surfaces | `world/waterMaterial.ts` |
| Dust, smoke, falling stones | `world/Effects.ts`, `world/Rocks.ts` |
| All sound | `audio/AudioEngine.ts` (Web Audio synthesis; the Cry uses the same recipe as the people-of-lot simulation) |
| Icons | `ui/dom.ts` (inline SVG paths) |

No third-party 3D models, textures, images or sound files are used.

## Bundled third-party files

| Asset | Source | Licence |
| --- | --- | --- |
| Amiri Quran font (Arabic subset, woff2/woff) | `@fontsource/amiri-quran` 5.3.0 (Amiri project by Khaled Hosny) | SIL Open Font License 1.1 |

## Text data

| Data | Source | Licence / status |
| --- | --- | --- |
| Arabic Quran text, 70 verses | Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net; cross-checked with api.alquran.cloud and api.quran.com | CC BY 3.0, verbatim copies only; notice reproduced in `src/content/quran/arabic.ts` and the About panel |
| English translation | M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) — tanzil.net; cross-checked with api.alquran.cloud and quran.com (id 19) | Public domain |
| Hadith references (paraphrased) | Sahih al-Bukhari 3379, 3380 (sunnah.com numbering) | Paraphrase with attribution; no translation text reproduced |

Raw sources used for verification are kept in `scripts/quran-source/` (not
shipped in the build).

## npm dependencies

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | rendering |
| @fontsource/amiri-quran | 5.3.0 | OFL-1.1 (font), MIT (package) | Arabic font |
| vite | 8.3.0 | MIT | dev server / build (dev only) |
| typescript | 6.0.3 | Apache-2.0 | type checking (dev only) |
| vitest | 5.0.1 | MIT | tests (dev only) |
| eslint, @eslint/js, typescript-eslint, globals | 10.10.0, 10.0.1, 8.70.1, 17.12.0 | MIT | linting (dev only) |
| @types/three, @types/node | 0.186.0, 24.13.6 | MIT | types (dev only) |

Versions are pinned exactly (the same set as the noahs-flood project).

## About protecting the code

Everything delivered to a browser can be inspected and copied. The production
build is bundled and minified, which only makes copying more laborious. No
secrets, keys or private endpoints are used.

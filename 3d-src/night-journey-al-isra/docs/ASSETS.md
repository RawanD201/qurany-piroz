# Assets, data and licences

## Generated in the browser (no files)

| What | How |
| --- | --- |
| Terrain: Makkah's valley and mountains, the compressed country, Jerusalem's hills and platform | `world/terrainHeight.ts`, `world/Terrain.ts` (seeded simplex noise, vertex colours, shader detail) |
| The Kaaba, al-Hijr, Zamzam, Makkah's houses | `world/Makkah.ts`, `world/geo.ts` |
| The platform walls, ramp, rock, ruins, city, churches, city wall; outlines of later buildings | `world/Jerusalem.ts` |
| Olive trees, cypresses, acacias | `world/Vegetation.ts` (instanced, procedural shapes) |
| Lamp glows | `world/Lamps.ts` |
| The symbolic light, its trail and the ascent beam | `world/LightForm.ts`, `world/journeyPath.ts` |
| Sky, moon, moonlight, dawn, fog | `env/Atmosphere.ts` |
| Surface detail (sand, rock, ashlar, plaster, cloth) | `world/shaders.ts` (GLSL value noise in world space) |
| All sound | `audio/AudioEngine.ts` (Web Audio synthesis) |
| Icons | `ui/dom.ts` (inline SVG paths) |
| Favicon | `public/favicon.svg` (hand-written SVG) |

Apart from the stars and the Milky Way (below), no third-party 3D models, textures,
images, audio files or recitations are used.

## Bundled third-party files

| Asset | Source | Licence |
| --- | --- | --- |
| Amiri Quran font (Arabic subset, woff2/woff) | `@fontsource/amiri-quran` 5.3.0 (Amiri project by Khaled Hosny) | SIL Open Font License 1.1 |
| Stars (`src/env/starData.ts`) | Yale Bright Star Catalogue, 5th revised edition; colours from SIMBAD (CDS, Strasbourg); from magnitude 6.5 to 7.4 Gaia DR3 (ESA/Gaia/DPAC) | Catalogue freely distributed, credit asked for; Gaia CC BY-SA 3.0 IGO; named in the About panel |
| Milky Way (`src/env/milky-way.jpg`) | Gaia DR3 flux maps (ESA/Gaia/DPAC; maps by CDS, Strasbourg) | ODbL 1.0; named in the About panel |

## Text data

| Data | Source | Licence / status |
| --- | --- | --- |
| Arabic Quran text, 8 verses (17:1, 17:60, 53:13–18) and the Basmala of surah 17 | Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net; cross-checked with api.alquran.cloud and api.quran.com | CC BY 3.0, verbatim copies only; notice reproduced in `src/content/quran/arabic.ts` and the About panel |
| English translation | M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) — tanzil.net; cross-checked with api.alquran.cloud and quran.com (id 19) | Public domain |
| Hadith citations (paraphrased) | Sahih al-Bukhari 349, 3886, 3887, 3888, 4709; Sahih Muslim 162a, 172, 173, 177a (sunnah.com numbering) | Paraphrase with attribution; no translation text is reproduced in the experience. `scripts/hadith-source/` keeps the texts used for checking (open hadith-api dataset) and is not shipped. |
| Commentary, biography and history references | See `docs/SOURCES.md` | Paraphrase with attribution |

Raw sources used for verification are kept in `scripts/` and are not part of the
build.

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

Versions are pinned exactly (the same set as the sibling simulations).

## External links (not loaded, only offered)

- https://tanzil.net — the Arabic text's source (required by its licence)
- https://quran.com/17/1 — to listen to recitations of the verse
- https://sunnah.com/… — each cited hadith

## About protecting the code

Everything delivered to a browser can be inspected and copied; the production
build is only bundled and minified. No secrets, keys or private endpoints are
used, and nothing is sent anywhere.

# Assets, data and licences

## Generated in the browser (no files)

| What | How |
| --- | --- |
| Terrain, mountains, river | `world/terrainHeight.ts` (seeded simplex noise) + detail textures generated in `gfx/textures.ts` |
| Trees, palms, shrubs, reeds, grass, flowers, rocks | `world/Vegetation.ts`, `world/plants/*` (procedural geometry, instanced) |
| Houses, plaza, well, stalls, jars, standing stones | `world/Settlement.ts`, `world/settlement/*` |
| The ark, scaffolding, site props | `world/Ark.ts`, `world/ark/*` (procedural planked wood `DataTexture`) |
| People (without faces), animals, birds | `world/Figures.ts`, `world/figures/*` (bodies sculpted in `gfx/sculpt.ts`) |
| Sky, clouds, rain, lightning | `env/Atmosphere.ts` (shaders) |
| Water, great wave, springs | `env/Water.ts`, `env/BigWave.ts`, `env/Springs.ts` (shaders) |
| All sound | `audio/AudioEngine.ts` (Web Audio synthesis) |
| Icons | `ui/dom.ts` (inline SVG paths) |

No third-party 3D models, textures, images or sound files are used.

## Bundled third-party files

| Asset | Source | Licence |
| --- | --- | --- |
| Amiri Quran font (Arabic subset, woff2/woff) | `@fontsource/amiri-quran` 5.3.0 (Amiri project by Khaled Hosny) | SIL Open Font License 1.1 |

## Text data

| Data | Source | Licence / status |
| --- | --- | --- |
| Arabic Quran text, 70 verses | Tanzil Quran Text (Uthmani), https://tanzil.net — via api.alquran.cloud; cross-checked with api.quran.com | CC BY 3.0, verbatim copies only; notice reproduced in `src/content/quran/arabic.ts` and the About panel |
| English translation | M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) — via Tanzil/alquran.cloud; cross-checked with quran.com | Public domain |
| Genesis 6:14–16 | King James Version (1611) — bible-api.com, cross-checked with getbible.net | Public domain |

Raw API responses used for verification are kept in `scripts/quran-source/` and
`scripts/bible-source/` (not shipped in the build).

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

Versions are pinned exactly in `package.json`; each was at least two weeks old
when chosen.

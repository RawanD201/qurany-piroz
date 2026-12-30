# Assets, data and licences

## Generated in the browser (no files)

| What | How |
| --- | --- |
| Terrain: plain, Mount Salʿ, lava fields, watercourse, Uhud, far hills | `world/terrainHeight.ts`, `world/Terrain.ts` (measured heights and seeded simplex noise, vertex colours, procedural shading) |
| The trench and its dig animation, marking pegs, the hard rock | `world/Trench.ts` (profile in `world/terrainHeight.ts`) |
| Houses, the mosque, fortified towers, the strongholds and their gate | `world/Settlement.ts`, `world/geo.ts` |
| Tents (ridge tents, pavilions, black goat-hair tents), banners, pots, fires, ash | `world/Camps.ts` |
| Horses, camels, riders, faceless figures, baskets, tools | `world/animals.ts`, `world/People.ts` |
| Date palms, acacias, shrubs, grass, basalt boulders | `world/Vegetation.ts` |
| Sky, sun, moon, stars, cloud, fog, wind | `env/Atmosphere.ts` |
| Dust, blown sand, smoke, embers | `world/Effects.ts` |
| All sound | `audio/AudioEngine.ts` (Web Audio synthesis) |
| Icons | `ui/dom.ts` (inline SVG paths) |

No third-party 3D models, textures, images or sound files are used, so there
are no asset licences to track beyond the font below.

## Bundled third-party files

| Asset | Source | Licence |
| --- | --- | --- |
| Amiri Quran font (Arabic subset, woff2/woff) | `@fontsource/amiri-quran` 5.3.0 (Amiri project by Khaled Hosny) | SIL Open Font License 1.1 |

## Text data

| Data | Source | Licence / status |
| --- | --- | --- |
| Arabic Quran text, 33:9–27 (19 verses) | Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net; cross-checked with api.alquran.cloud and api.quran.com | CC BY 3.0, verbatim copies only; notice reproduced in `src/content/quran/arabic.ts` and the About panel |
| English translation | M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) — tanzil.net; cross-checked with api.alquran.cloud and quran.com (id 19) | Public domain |
| Historical reports (paraphrased, cited) | Sahih al-Bukhari and Sahih Muslim (sunnah.com numbering), Ibn Ishaq (tr. Guillaume), al-Waqidi, Ibn Saʿd, al-Tabari, al-Zamakhshari, Ibn Kathir, al-Samhudi — see `docs/SOURCES.md` | Paraphrase with attribution; no translation text reproduced |

Raw sources used for verification are kept in `scripts/quran-source/` (not
shipped in the build).

## Map data

| Data | Source | Licence / status |
| --- | --- | --- |
| Heights of the land (`world/yathrib/reliefData.ts`) | SRTM, NASA, read through opentopodata.org; smoothed where the modern city has changed the land | Public domain |
| Mountains, al-ʿAqiq, Qanat and the places still known (`world/yathrib/geography.ts`) | © OpenStreetMap contributors | ODbL 1.0; credited in the About panel |
| Quarters, the older valley courses, the edge of the lava | Compared between scholars' maps, none copied: see the README of `../madinah-yathrib` | Own drawing |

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

## Credentials

The experience uses no API keys, tokens or private endpoints; nothing secret is
shipped to the browser. External links (quran.com, sunnah.com, tanzil.net) are
ordinary links opened in a new tab.

# Assets and licences

## Generated in code (original, no external files)

Created procedurally at run time by this project: the terrain, mountains,
cliff and terrace; the cave (a signed distance field meshed with surface nets)
and its rock colouring; the drape over the sleepers; the dog; the faceless
figures; the trees, shrubs and boulders; the city's buildings and walls; the
ground detail, path and field maps (canvas / data textures); the sky, sun path,
moon, stars and clouds; the dust motes; the symbolic outline; the hotspot
markers, UI icons (simple SVG paths) and favicon; and all sounds (Web Audio
synthesis from noise and oscillators). No photographs, recordings, film
footage, textures or 3D models from other works are used.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset is shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani), 18:9–26 | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Secrets

The app uses no API keys, tokens or third-party services; nothing secret is
present in the client code. The Quran data is fetched only at development time
by `scripts/fetch-quran-data.mjs` (public Tanzil files) and checked by
`scripts/verify-quran-data.mjs` (public Quran.com / AlQuran.cloud APIs).

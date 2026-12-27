# Assets and licences

## Generated in code (original, no external files)

Everything visible or audible is created procedurally at run time by this
project's own code: the terrain, valleys and mountains; the ground map (lanes,
the army's road, packed sand, gravel channels); the stone-and-clay wall texture
and ground detail (canvas noise); the Sacred House and its plain covering; the
well of Zamzam; the dwellings; the encampment's tents and fire places; acacias,
shrubs and boulders; the sky, sun and clouds; the faceless human silhouettes;
the soldiers, standards, elephants and riders; the birds; the stones, trails,
dust, smoke and debris; the hotspot markers, the UI icons (simple SVG paths)
and the favicon; and every sound (Web Audio synthesis from noise and
oscillators — no recordings). No photographs, recordings, film footage,
textures or 3D models from other works are used, so there are no third-party
asset licences to observe.

## Runtime dependencies (bundled into the build)

| Package | Version | Licence | Use |
| --- | --- | --- | --- |
| three | 0.186.1 | MIT | WebGL rendering (incl. `BufferGeometryUtils` from `three/examples/jsm`) |
| @fontsource/amiri-quran | 5.3.0 | SIL Open Font License 1.1 (font); MIT (package) | Arabic Quranic text (Amiri Quran by Khaled Hosny) — only the Arabic subset files are shipped |

## Content

| Content | Source | Licence / terms |
| --- | --- | --- |
| Arabic Quran text (Uthmani) | Tanzil Project, https://tanzil.net | CC BY 3.0, verbatim copies only, attribution + link required (notice kept in the data file and shown in the app) |
| English translation | M. M. Pickthall (1930), Tanzil file `en.pickthall` | Public domain (see CONTENT-SOURCES.md); Tanzil translations are offered for non-commercial use |
| Narration and panels | Written for this project | Summaries in the project's own words; quotations are verbatim Pickthall with references |

## Development dependencies (not shipped)

TypeScript (Apache-2.0), Vite (MIT), Vitest (MIT), ESLint (MIT),
typescript-eslint (MIT/BSD-2-Clause), @eslint/js (MIT), globals (MIT),
@types/three (MIT), @types/node (MIT).

## Secrets and copying

* The app uses no API keys, tokens, accounts or third-party services; there is
  nothing secret in the client code.
* The production build is minified and bundled, but client-side JavaScript,
  shaders and data delivered to a browser can always be inspected and copied.
  No obfuscation or anti-debugging is used (it would not prevent copying and
  could break Safari or accessibility tools). The About panel says so plainly.

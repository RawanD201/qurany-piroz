# Implementation report — The Battle of Badr

**Folder:** `battle-of-badr/` · **Route:** `/battle-of-badr/` (configurable with
`BADR_BASE_PATH`) · **Dev:** http://localhost:5280/battle-of-badr/ ·
**Preview:** http://localhost:4280/battle-of-badr/ · **Standalone:**
`standalone/battle-of-badr/index.html`

## Repository inspection

The `3D Simulations` folder holds independent Vite + TypeScript + Three.js
projects, one per simulation, each deployed under its own path with nothing
shared at the root. This project follows that architecture (closest sibling:
`thamud-and-the-she-camel`, whose generic shell — core helpers, timeline,
controls, DOM-only UI, verified Quran pipeline — was adapted). Shared files
touched, by anchored insertion only: `README.md` (table row),
`.claude/launch.json` (two entries), `standalone/build-standalone.mjs` and
`standalone/README.md` (one entry each). No other project was modified.

## Files

New project: `battle-of-badr/` — `index.html`, `vite.config.ts`,
`package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.js`,
`.gitignore`, `public/favicon.svg`, `README.md`, `docs/*` (ARCHITECTURE,
CONTENT-POLICY, ASSETS, DEPLOYMENT, this report), `scripts/build_quran_data.py`
and `scripts/quran-source/*`, `src/**` (≈30 modules; new world, content and
audio code; adapted shell), `tests/content.test.ts`, `tests/world.test.ts`.

## Quranic sources

Main passages **3:123–127** and **8:5–19**; supporting **22:39–40, 8:26, 8:30,
8:41–48, 3:13, 54:45** — 34 verses. Arabic: Tanzil Uthmani v1.1 (CC BY 3.0),
cross-verified against api.alquran.cloud and api.quran.com (all 34 match).
English: Pickthall (1930, public domain), three copies compared. Every Quran
caption/section is a verbatim excerpt (tested); every verse links to quran.com.

## Historical sources

Sahih al-Bukhari 2915 (4875), 3951, 3952, 3957–3959, 3986 (3039); Sahih Muslim
1763 (texts checked on 2026-10-09; sunnah.com links in the app); Ibn Isḥāq, *Sīrat
Rasūl Allāh* (tr. Guillaume, 1955); al-Ṭabarī, *Jāmiʿ al-Bayān*; Ibn Kathīr,
*Tafsīr*. Each historical/interpretive text names its source; differences
between reports are stated (310-odd vs 319; the date; Badr vs Uhud for
3:124–125; the weak chain of the al-Ḥubāb report).

## Requirements → implementation

| Requirement | Where |
| --- | --- |
| Landscape, hills, paths, camps, wells; not claimed exact | `world/*`; first caption, valley info point, About |
| Five-stage narrative | 8 chapters grouped in 5 stages (`content/chapters.ts`) |
| Prophet only as a symbolic light, labelled as convention | `world/Effects.ts`; captions, chip, info, About |
| No portraits of prophets | none depicted |
| Arabic + translation + clickable references | verse reader; refs in captions and panels open it |
| Quran vs history vs reconstruction distinguished | six labels; tests enforce rules |
| Angels/unseen: restrained, sourced symbolism | shafts + motes, *Symbolic* label, chip |
| Desktop & touch controls, joystick | `controls/PlayerController.ts` |
| Guided + free exploration, info points, timeline | App modes; 15 info points; timeline strip + panel + keys 1–8 |
| Not a combat simulator; no graphic violence, no scoring | distant ranks and dust only; viewing choice; nothing playable |
| Cinematic lighting, clothing/equipment, restrained sound | Atmosphere, figures, AudioEngine (no noise beds, voices, music or weapons) |
| Safari/Android/desktop, mobile optimisation, WebGL fallback | WebGL 2 (Safari 15+), quality presets, dynamic resolution; text fallback |
| Licensed assets documented; no secrets | `docs/ASSETS.md`; no keys, no runtime network requests; CSP |

## Test results

- `npm run check`: typecheck ✓, lint ✓, **42/42 tests** ✓ (31 content, 11
  world), production build ✓ (`index-*.js` 782 kB / 214 kB gzip; CSS 22 kB).
- Headless Chrome (desktop 1280×800 and phone 390×844 with touch emulation),
  standalone build:
  - all eight chapters rendered and inspected (columns, camps, sunset arrival,
    night rain with sleepers and fires, the light at the shelter, the
    symbolic shafts, the distant encounter, the withdrawal over the dune, the
    gathering at the wells, sunset reflection);
  - free mode: WASD walking (≈6 m in 1.5 s), joystick shown on touch,
    timeline strip hidden on phones in free mode (no overlap);
  - info panels (wells, shelter) with labels and source links; verse reader
    with Arabic in Amiri Quran, `dir=rtl`, ayah marks, quran.com links;
  - timeline jumps in guided and free modes; route-relative base works;
  - no-WebGL fallback (`--disable-3d-apis`): text account of all 8 chapters
    with 30 Quran blocks.
- Draw calls 35–45; ≈2.1 M triangles at high quality including the shadow
  pass (fewer figures, no shadows and lower terrain detail at low quality).

## Known limitations

- Not tested on physical iPhone/iPad/Android hardware in this session; Safari
  support relies on WebGL 2 (Safari 15+) and the same patterns as the sibling
  projects.
- Movement of the columns and the forming of the lines is time-compressed
  (up to ~6 m/s) so that each chapter stays about a minute long.
- The in-app preview could not be used (server limit held by other sessions);
  verification used a headless Chrome against the standalone build.

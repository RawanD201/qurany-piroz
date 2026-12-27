# Implementation report — Jonah in the Darkness

## Where it lives

* Project folder: `3D Simulations/jonah-in-the-darkness/` (self-contained Vite +
  TypeScript + Three.js project, like the other simulations; nothing shared at
  run time).
* Route: **`/jonah-in-the-darkness/`** (`BASE_PATH` to change it). Dev server
  port 5355, preview 4355 (`.claude/launch.json`: `jonah-dev`, `jonah-preview`).
* Standalone, double-clickable copy: `standalone/jonah-in-the-darkness/index.html`
  (rebuild with `npm run build:standalone`).

## Files

Created: everything under `jonah-in-the-darkness/` (see the README's project
structure). Changed outside it (anchored additions only): the table row in
`3D Simulations/README.md`, the entry in `standalone/README.md`, the project
entry in `standalone/build-standalone.mjs`, two configurations in
`.claude/launch.json`; the generated `standalone/index.html` launcher.

## The seven stages

| # | Chapter | Scene | Key verses |
| --- | --- | --- | --- |
| 1 | Yunus and his departure | dusk harbour, the light hurries along the jetty and boards | 37:139–140, 21:87, 10:98, 6:86, 4:163 |
| 2 | The ship and the sea | night sea, sailors gather for the lots, the light leaves the deck for the water | 37:140–141 |
| 3 | The great fish | underwater; the creature comes from the dark and takes the light in | 37:142, 68:48, 21:87 |
| 4 | The threefold darkness | within → the deep sea → the night above (captions: interpretation) | 21:87 |
| 5 | The supplication | near-total darkness; Arabic, transliteration, Pickthall, word by word; warmth of hope (labelled) | 21:87, 37:143–144 |
| 6 | Deliverance and mercy | dawn; the creature rises near the shore; after a fade the light rests on the sand; the gourd plant grows | 21:88, 37:145–146, 68:49–50 |
| 7 | Reflection | the shore, the coast and the town; the closing verses | 37:147–148, 10:98, 68:48–50, 21:88 |

## Tests and checks run

| Check | Result |
| --- | --- |
| `npm run typecheck` (app + Vite config) | passed |
| `npm run lint` | passed (0 problems) |
| `npm test` — 4 files, 49 tests (content, supplication, story end states, layout, waves, fish frame, director, settings, viewpoints) | passed |
| `npm run validate:content` — 24 tests | passed |
| `npm run quran:verify` — 18 Uthmani verses vs Quran.com and AlQuran.cloud, Pickthall vs AlQuran.cloud, Simple 21:87 vs AlQuran.cloud | 0 letter-level and 0 translation mismatches |
| `npm run build` | passed (≈ 220 KB gzip JS+CSS, plus the Arabic font) |
| Production bundle with its CSP, relocatable build, headless Chrome | loads, guided account and text reader work, no console errors |
| WebGL disabled (`--disable-webgl --disable-3d-apis`) | explanatory screen + full text reader with Arabic |
| Visual review, headless Chrome (software WebGL), 1280×800: intro, every chapter at several moments, free mode (all viewpoints, inside the darkness, supplication, info panel) | reviewed; issues found were fixed (below) |
| Phone emulation 390×844 with touch: intro, guided chapters, supplication card, free mode with joystick and ▲ ▼, info panel as top sheet | reviewed and fixed |
| Standalone copy opened from disk | loads, free mode works |

Issues found during review and fixed: the camera start points too close to
the enclosed space's wall; fades placed before the camera actually crossed
the body and the surface; the fish not quite breaking the surface; a seam
between the sea seen from below and the fog (fog now applied in output space
as three.js does); underwater too dark for the fish's silhouette to read;
streaky, too-bright walls within the darkness (now near-total darkness);
the light under the water too large; dawn too dark for a low sun; ripple
moiré on the sea; gourd leaves seen edge-on; oversized dark rocks on the
skyline; glare of the light through the verse card in the supplication;
captions hidden behind the narration card; the key-verse card overlapping the
HUD and the symbol label; the supplication card overflowing; tools under the
info panel; a toast covering the supplication; a GLSL reserved word (`patch`).

## Not tested / limitations

* **Not tested on physical devices or other engines**: real iPhone, iPad and
  Android devices, Safari (macOS/iOS) and Firefox have not been run. The app
  uses WebGL 2 only, half-float (not float) textures, standard pointer events
  with a touch joystick, safe-area insets and `100dvh`; please test on real
  devices before release, especially frame rate on older phones ("Auto" picks
  the low profile on small screens; adaptive resolution and battery saver help).
* **Sound was not listened to** in testing (headless Chrome, muted); the
  synthesis code ran without errors. Levels may need tuning by ear.
* Interactive dev-server preview in the app's browser pane was not possible
  in this session (the folder already had the maximum number of dev servers
  from other sessions); verification used the production and debug bundles in
  headless Chrome instead.
* No recitation audio (none was provided); see ASSETS-AND-LICENSES.md for how
  to add one properly.
* The suggested modern translation was not used as a translation because it is
  close to a copyrighted one; its meanings appear as a labelled word-by-word
  study aid next to Pickthall (public domain). See CONTENT-SOURCES.md.
* Only English.

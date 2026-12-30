# Jonah in the Darkness: A Quranic Experience

An interactive, real-time 3D reflection on the Quranic account of Prophet
Yunus (Jonah): the laden ship, the drawing of lots, the great fish, his call
from within the darkness, and his deliverance onto the shore (21:87–88,
37:139–148, 10:98, 68:48–50; also 4:163 and 6:86). Built with Three.js
(WebGL 2), TypeScript and Vite. It is a separate project from the other
simulations in `../` and shares no code with them at run time.

Everything shown is labelled as a **Quranic statement**, an
**interpretation**, a **tradition or later source**, or an **artistic
reconstruction**. Yunus is never depicted: he is represented only by a soft,
upright golden-white light, labelled on screen as a symbol — not a
description of how he looked, and not a claim that he gave off light.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5355/jonah-in-the-darkness/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4355/jonah-in-the-darkness/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, story end states, waves, layout, that nothing passes through anything, director, settings |
| `npm run validate:content` | Content integrity only (references, verbatim quotations, classifications, Quran data, the supplication) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:fetch-locales` | Re-extract the Kurdish (Hevi) and Arabic (al-Muyassar) texts for the bundled verses |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/jonah-in-the-darkness/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/jonah-in-the-darkness/`** (for example
`https://qurany-piroz.com/jonah-in-the-darkness/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set
`VITE_WEBSITE_URL` at build time to change it. See
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account** — seven chapters, about seven minutes: *Yunus and his
  departure* (dusk, the town and the jetty, the light hurries to the laden
  ship) → *The ship and the sea* (night swell, lantern-lit sail, the sailors
  gather for the drawing of lots, the light leaves the deck for the water) →
  *The great fish* (underwater, the whale-like creature comes out of the dark
  and takes the light in) → *The threefold darkness* (the camera starts within
  the enclosed space, passes out through the body into the deep sea and rises
  to the night above, with captions for the three darknesses as commentators
  explain them) → *The supplication* (near-total darkness; the Arabic text,
  transliteration, Pickthall's translation and word-by-word meanings; the
  light slowly grows warmer, labelled as an artistic image of hope) →
  *Deliverance and mercy* (the creature rises towards a calm shore at dawn;
  after a fade the light is at the waterline and rests on the bare sand; a
  gourd plant grows over it) → *Reflection* (the shore, the coast towards the
  town, the closing verses). Pause, replay, previous / next, chapter list,
  auto-advance (optional) and "Explore from here" at any moment; nothing has to
  be completed to continue.
* **Free exploration** — first person. Under water you swim where you look;
  above it you hover over the sea; on land you walk. Two worlds: *the night
  sea* (the laden ship hove to, the great fish swimming a slow loop in the deep
  with the light faintly visible through its body, the town's lamps far away)
  and *the shore at dawn* (the bare beach, the grown gourd plant over the
  resting light, the coast). "Enter the darkness" places you within the fish,
  where you can move inside the enclosed space. Eight viewpoints.
* **Interactive objects** — golden markers and the objects themselves (the
  ship, the drawing of lots, the sea, the great fish, the light, the
  supplication, the walls of the darkness, the shore, the gourd plant, the
  town) open an accessible panel: description, role, classified statements
  with clickable references, the full verses (Arabic + translation), and links
  to Quran.com. Everything is also reachable from the "Objects" list without
  using the 3D view.
* **The supplication** — لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ,
  taken verbatim from the Tanzil Simple text of 21:87 (the first word written
  without the shadda it carries where it joins the previous word), with
  transliteration, Pickthall's translation (1930) and word-by-word meanings
  (labelled as a study aid). The full verse is always one tap away.
* **Text reader** — the whole account as text with every key verse; also the
  fallback when WebGL is unavailable.
* **Sound** — optional, quiet and sparse (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#sound)):
  water against the hull and creaking timbers near the ship, a few distant low
  calls in the deep, silence within the darkness, an occasional wave on the
  shore. No continuous noise bed, no music, no voices, no recitation. Nothing
  plays before the visitor starts; there is a sound on/off switch on the first
  screen, a mute button (and M key) everywhere, and three volume sliders.
  Optional device text-to-speech reads the narrator text only, never verses.
* **Settings** — quality (auto/low/medium/high), resolution, adaptive
  resolution, battery saver (30 fps), volumes, reduced motion (also follows
  the system preference), larger text, Arabic with key verses, word-by-word
  meanings, narration voice, auto-advance, look sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

| | Desktop | Touch (phones, tablets) |
| --- | --- | --- |
| Move | W A S D or the arrow keys (under water: where you look) | The joystick at the lower left |
| Look | Drag, or mouse look (its button; Esc releases) | Drag anywhere else |
| Zoom | Wheel, trackpad pinch, + / − or the buttons | Pinch, or the buttons |
| Rise / sink | Space or Q / Z | ▲ ▼ buttons |
| Faster | Shift, or “Walk faster” | “Walk faster” |
| Go to a place | Double-click it | — |
| Inspect | Click a marker or object, or E / Enter | Tap |
| Shortcuts | P menu · Space pause narration · N / B next / previous · R replay · V verses · C chapters · M mute · H help | — |

## Project structure

```
jonah-in-the-darkness/
├── index.html                 entry page (#viewport, #vignette, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          coast, seabed, beach, harbour, jetty, town, shore (pure, tested)
│   │   ├── story.ts           the choreography of every scene as pure functions of time (tested)
│   │   ├── ocean/             Gerstner waves (CPU/GPU twins), the sea surface
│   │   ├── environment/       sky, time of day, terrain and rocks
│   │   ├── creatures/         the great fish (and the space within), the symbolic light
│   │   ├── objects/           the laden ship and sailors, the gourd plant, the town, textures
│   │   └── effects/           marine snow, bubbles
│   ├── controls/              input (keyboard/mouse/touch), the swimming/walking explorer
│   ├── interaction/           picking, markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, English / Kurdish / Arabic locales (UI, chapters, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, narration, information panels, captions, viewpoints and the touch controls are
translated; Kurdish and Arabic are laid out right to left with the Vazirmatn font and
Arabic-Indic digits.

| Language | Verses shown with | Quotes in the narration | The supplication (21:87) |
| --- | --- | --- | --- |
| English | Pickthall (1930) | “…” verbatim Pickthall | Arabic, transliteration, Pickthall, English word-by-word study aid |
| کوردی | وەرگێڕانی هێڤی — the Hevi translation by Aland Kawa Ali Ahmad (used with the translator's permission) | «…» verbatim Hevi | Arabic, transliteration, Hevi's own rendering cut verbatim from 21:87, Kurdish word glosses labelled as a study aid |
| العربية | the verse itself, with al-Tafsir al-Muyassar labelled as tafsir (`التفسير الميسر:`) | ﴿…﴾ from the Quran text | Arabic only, with brief Arabic word explanations labelled as a study aid |

Hevi renders ذا النون in 21:87 as ”زەننون“; the Kurdish narration explains that this is the
same person as یونس. al-Muyassar often explains two verses together (37:139–140, 37:143–144,
37:147–148, 68:48–50); the shared explanation is shown once, after the last verse of the group.

The language comes from `?lang=en|ckb|ar`, then the visitor's earlier choice (stored in this
browser under `quran-3d:language` and shared with the other simulations on the site), then the
browser's languages, then English. The picker is on the intro screen and in Settings; choosing a
language reloads the page.

The Kurdish and Arabic verse texts are generated for exactly the bundled verses by
`npm run quran:fetch-locales` (= `node scripts/fetch-locale-quran.mjs [--db path/to/E_Hevi.db]`;
default `~/Downloads/E_Hevi.db`; al-Muyassar is downloaded from Tanzil and cached in
`.quran-cache/`). It writes `ckb.hevi.json`, `ar.muyassar.json` and `ar.simple.json` (the last is
used only by the tests) in `src/content/quran/data/`. `tests/locales.test.ts` checks that every
locale is complete, keeps the classifications and references of the English text, quotes the
verses verbatim, and that the Kurdish supplication is Hevi's own wording.

To add another language, copy `src/content/locales/en/`, translate the values, register it in
`src/content/locales/index.ts` and `LANGUAGES`, and add its verse text in
`src/content/quran/quran.ts`. Never present a machine paraphrase as a translation of the Quran.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); without it the page
  explains this and offers the full text reader.
* Tested in Chrome (headless, software rendering) at 1280×800 and in a
  390×844 phone emulation with touch. **Not yet tested on physical iPhone,
  iPad or Android devices, or in Safari and Firefox.** The code avoids
  features those browsers lack (no WebGPU, no float-texture filtering, no
  pointer-lock dependence on touch), but please check on real devices.
* No Quran recitation audio is included. A properly licensed recording can be
  added later as an optional, pausable control.
* The sea, the creature and its movement are a stylised real-time rendering,
  not a physical simulation. Shadows are not used (night and dawn scenes,
  battery).
* Changing the quality *level* reloads the page (geometry density depends on it).

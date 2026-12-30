# Talut, Jalut and Dawud: A Quranic Account

An interactive, real-time 3D experience of the account of Talut's army, Jalut
and Dawud — known in English as Saul, Goliath and David — in **Surah
Al-Baqarah 2:246–251**. Built with Three.js (WebGL 2), TypeScript and Vite. It
is a separate project from its sibling folders and shares no code with them.

Everything shown is labelled as a **Quranic statement** (with references), an
**interpretation**, a **later source** (the Bible, hadith reports, traditional
identifications) or an **artistic reconstruction**. Prophets and angels are not
depicted: the unnamed prophet of 2:246 and Dawud are represented only by a
soft light, a symbolic convention — not a claim that they shone.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5250/david-and-goliath/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload (port 5250) |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4250/david-and-goliath/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, terrain/river, settlement, collision, formations, director, settings; nothing passes through anything (`solid`, `shapes`) |
| `npm run validate:content` | Content integrity only (references, verbatim quotations, classifications, Quran data) |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/david-and-goliath/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/david-and-goliath/`** (for example
`https://qurany-piroz.com/david-and-goliath/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account — six parts, ten chapters** (the parts follow the requested
  outline):
  1. *The request for a king* — the leaders ask a prophet of theirs for a king
     (2:246); his question, their answer, and “they turned away, all save a few
     of them” (most of the gathering leaves, a few remain).
  2. *Talut and the sign of the ark* — Talut is appointed, the people object,
     the prophet answers (2:247); the ark arrives in a column of light, “the
     angels bearing it” (2:248).
  3. *The test at the river* — the army marches out; at the river most kneel
     and drink their fill, some take a handful, some do not drink (2:249).
  4. *The encounter* — Talut and those who believed cross at the ford; the two
     answers on the far bank; the little company goes into the field and prays
     (2:249–250).
  5. *Dawud and Jalut* — the light of Dawud goes out before the ranks; Jalut
     falls (seen from afar, without any fight shown); the hosts are routed
     (2:251).
  6. *Reflection* — kingship and wisdom (2:251; 38:20), the closing reflection
     of 2:251 and 2:252, and three threads: faith, perseverance, Allah's will.

  Each chapter has directed camera shots, narrator text with clickable
  references, key verses in Arabic with Pickthall's translation, short
  on-screen captions explaining symbolic conventions, pause / resume / replay /
  previous / next, a part-grouped chapter list, auto-advance and “Explore from
  here”.
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls) through the settlement, the gathering place, Talut's
  camp, the road, the river and its ford (the only place that can be waded),
  the field and Jalut's camp. **Four moments** place the people and armies as
  at that point of the account: the settlement and the camp, at the river, the
  armies face each other, after the victory. Nine viewpoints; “Watch Dawud and
  Jalut” replays chapter 9.
* **Interactive locations and people** — glowing markers, houses, tents, the
  ark, the two lights, Talut, Jalut and the soldiers (the few, those who drank,
  Jalut's hosts) open verse-linked information panels; a comparison panel sets
  the Quranic account beside 1 Samuel 8–17 and Judges 7.
* **Traditional depiction (off by default)** — the familiar sling and stone
  and Goliath's great height (1 Samuel 17) can be switched on in Settings or
  from the chapter card; whenever they are visible a “Later sources” caption
  says so. Quran 2:251 does not say how Dawud killed Jalut.
* **Scale** — up to 1,600 soldiers in Talut's army (240 “few”) and 2,200 in
  Jalut's hosts on high quality (fewer on medium and low), drawn as instanced,
  faceless figures with plain spears and banners without emblems. Numbers are
  not a count.
* **Sound** — procedurally generated, sparse environmental sound only
  (occasional gusts, birds, discrete river trickles, footfalls of the marching
  army, campfire crackle, a muffled distant fall and the receding rout). No
  music, no voices; optional device text-to-speech reads the narrator only.
* **Settings** — quality (auto/low/medium/high), resolution scale, adaptive
  resolution, shadows, volumes, traditional depiction, reduced motion, larger
  text, Arabic on key verses, narration voice, auto-advance, look sensitivity,
  invert Y.

There is no playable fighting, no combat choreography, no gore and no score.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
david-and-goliath/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap and WebGL 2 check
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          terrain, river and ford, settlement, camps, roads, battle lines (pure, tested)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── textures.ts        procedural stone/plaster, cloth, ground detail, ground map
│   │   ├── environment/       sky, time of day, terrain, river, vegetation
│   │   ├── settlement/        houses, well, the ark's platform; the two camps
│   │   ├── characters/        figures, instanced crowds, formations, symbolic lights, the ark
│   │   └── effects/           GPU particles (dust, splashes, smoke), the traditional sling arc
│   ├── controls/              input (keyboard/mouse/touch), collision, first-person walker;
│   │                          solid/ keeps people and the story's camera out of things and one another
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio soundscape
│   ├── content/               i18n, locales (en, ckb, ar: UI, chapters, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
The interface, narration, information panels, parts, moments, captions and viewpoints are
translated; Kurdish and Arabic are laid out right to left with the Vazirmatn font and
Arabic-Indic digits.

| Language | Verses shown with | Quotes in the narration |
| --- | --- | --- |
| English | Pickthall (1930) | “…” verbatim Pickthall |
| کوردی | وەرگێڕانی هێڤی — the Hevi translation by Aland Kawa Ali Ahmad (used with the translator's permission) | «…» verbatim Hevi |
| العربية | the verse itself, with al-Tafsir al-Muyassar labelled as tafsir (التفسير الميسر) | ﴿…﴾ from the Quran text |

Hevi writes the names as تاڵووت، جالووت و داوود, the ark as تابووت and the Children of Israel
as نەوەکانی ئیسرائیل; the Kurdish texts follow that terminology. The traditional sling
depiction stays off by default in every language and is always captioned as a later source
(سەرچاوەی دواتر / مصادر لاحقة).

The language comes from `?lang=en|ckb|ar`, then the visitor's earlier choice (stored in this
browser and shared with the other simulations on the site), then the browser's languages. The
picker is on the intro screen and in Settings; choosing a language reloads the page.

The Kurdish and Arabic verse texts are generated for exactly the bundled verses by
`node scripts/fetch-locale-quran.mjs [--db path/to/E_Hevi.db]` (or `npm run quran:fetch-locales`;
default `~/Downloads/E_Hevi.db`; al-Muyassar is downloaded from Tanzil). `tests/locales.test.ts`
checks that every locale is complete, keeps the classifications and references of the English
text, and quotes the verses verbatim.

To add another language, copy `src/content/locales/en/`, translate the values, register it in
`src/content/locales/index.ts` and `LANGUAGES`, and add its verse text in
`src/content/quran/quran.ts`. Never present a machine paraphrase as a translation of the Quran.

## Known limitations

* WebGL 2 is required (three.js r186 has no WebGL 1 path); unsupported devices
  get an explanatory screen.
* Performance varies between devices. “Auto” quality is conservative on
  phones (low on small screens: 640 + 760 soldiers); adaptive resolution lowers
  the pixel ratio when the frame rate drops. Changing the quality *level*
  reloads the page (geometry density and crowd sizes depend on it).
* Crowds are scripted (action queues); on their way they go round one another
  and whatever stands there (`controls/solid/throng.ts`). Reeds, grass and
  standards lying on the ground are walked through.
* Tested in headless desktop Chrome (1280×800, 390×844 and 844×390 with touch
  emulation) on macOS. Not tested on physical iPhone/iPad/Android devices or in
  Safari/Firefox; see docs/IMPLEMENTATION-REPORT.md.

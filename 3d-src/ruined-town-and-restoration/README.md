# The Man Who Passed by a Ruined Town — a Quranic 3D experience

An interactive, real-time 3D experience of the account in **Quran 2:259**
(Al-Baqarah): a man who passed by a town in ruins and asked how Allah would
give it life after its death; his death for a hundred years and his revival;
his food and drink, unchanged; his donkey, restored before his eyes; and his
acknowledgement, “I know now that Allah is Able to do all things.” Built with
Three.js (WebGL 2), TypeScript and Vite. It is a separate project from the
other simulations in this folder and shares no code with them at run time.

Every statement is labelled **From the Quran**, **Interpretation**,
**Attributed tradition** or **Visual reconstruction**. The man is not named
and is shown only as a faceless figure; the town is not named or located; his
death is not shown; the donkey’s restoration is shown symbolically, without
anatomical detail. See [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md).

## Quick start

```bash
npm install
npm run dev        # http://localhost:5230/ruined-town-and-restoration/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4230/ruined-town-and-restoration/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Vitest: Quran data and verse phrases, narration and panels, layout and walking, director, settings |
| `npm run validate:content` | Content integrity only (verbatim quotations, references, classifications, attributions) |
| `npm run check` | typecheck + lint + tests + content validation |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/ruined-town-and-restoration/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/ruined-town-and-restoration/`** (for example
`https://qurany-piroz.com/ruined-town-and-restoration/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. “Return to the website” links to `/` by default; set
`VITE_WEBSITE_URL` at build time to change it. See
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **The ruined town** — a deterministic, procedurally built ruin of about 40
  stone houses, courtyard houses and one large hall on a low plateau: broken,
  stepped walls; roof beams and slabs fallen inside, with stones from the walls
  on top of them (the commentators’ reading of *khāwiyatun ʿalā ʿurūshihā*);
  rubble, broken pottery, empty streets, a dry well, a ruined town wall with two
  gates, abandoned fields, terraces and dry olive trees. Every house can be
  entered through its doorway.
* **Guided account** — eight chapters in the order of the verse: the ruined
  town → a man passes by → the question → a hundred years → brought back to
  life → his food and drink → the donkey → recognition. Directed camera shots,
  narration with references, each phrase of 2:259 shown in Arabic and English
  with a clickable reference (opens the verse; “Quran.com ↗” opens
  quran.com/2/259), pause / resume / replay / previous / next, a chapter list,
  auto-advance and “Explore from here”.
* **The hundred years** — his form veiled (his death is not shown), a years
  counter, slow and smooth days and nights, seasons, drifting sand, a sapling
  growing into a tree, the donkey fading to a few pale abstract fragments, the
  food and drink untouched. No flashing; with “reduce motion” the light holds.
* **The restoration** — the fragments rise and come together in the donkey’s
  outline; its form fills in from a soft light; it lifts its head and flicks
  its ears. At the end the land turns green and birds return — a symbolic image
  linked to 30:50, clearly labelled.
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls) with
  three moments: *the ruins*, *after a hundred years*, *life given back*; eight
  viewpoints; “Watch the restoration”. Nothing solid lets the visitor or any
  camera through (`src/controls/solid/`); one climbs over mounds of rubble and
  over walls that are nearly gone.
* **Clickable objects** — gold markers for places (the town, fallen roofs,
  streets, gate, well, large building, fields, the land), pale markers for
  moments of the account (the question, the resting place, recognition), and
  the man, the donkey, the bones, the food, the drink and the trees. Each panel
  separates what comes from Quran 2:259 from interpretation, attributed
  tradition and visual reconstruction.
* **“Who was he? Which town?”** — the reported identifications (ʿUzayr,
  Armiyā; Jerusalem) presented only as attributed traditions.
* **Text version / fallback** — without WebGL 2 (or after a lost graphics
  context) the account is offered as text, with the verse and all panels.
* **Sound** — quiet procedural natural sound only: occasional gusts, a distant
  bird of prey, a pebble settling, night insects, birds when life returns,
  hooves and footsteps, soft swells at the veil, the revival and the
  restoration. No music, no voices, no continuous noise bed.
* **Settings** — quality (auto/low/medium/high), resolution, adaptive
  resolution, shadows, volumes, mute, reduced motion, larger text, Arabic on/off,
  optional device voice for the narrator, auto-advance, look sensitivity and
  inversion.

## Languages

* **English** — the verse in Arabic with M. M. Pickthall's translation.
* **کوردی** (Central Kurdish, Sorani) — the verse in Arabic with the **Hevi
  translation** (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the
  translator's permission. Each phrase of 2:259 is paired with the matching
  verbatim excerpt of Hevi.
* **العربية** — the verse itself, with **al-Tafsir al-Muyassar**, shown with the
  label «التفسير الميسر:» as an explanation (tafsir), not a translation. Each
  phrase of 2:259 is paired with the matching verbatim excerpt of al-Muyassar.

Kurdish and Arabic are right to left, with Arabic-Indic digits and the
Vazirmatn font. The language is chosen by `?lang=en|ckb|ar`, then the
visitor's earlier choice (stored in this browser under `quran-3d:language`,
shared by all the simulations), then the browser's languages, then English. A
language picker is on the intro screen and in Settings; changing it reloads the
page. Interface text lives in `src/content/locales/<code>/`.

The Kurdish and Arabic verse texts are generated from the bundled verse keys:
`node scripts/fetch-locale-quran.mjs` (reads `~/Downloads/E_Hevi.db`, or
`--db <path>`; downloads al-Muyassar from Tanzil once into `.quran-cache/`). It
writes `ckb.hevi.json`, `ar.muyassar.json` and `ar.simple.json` (used only by
the tests to check Arabic quotations) in `src/content/quran/data/`.

## Compatibility

Safari 15+ on iPhone, iPad and macOS; Chrome, Edge and Firefox on Android and
desktop. WebGL 2 is required for 3D (otherwise the text version is offered).
Quality is chosen automatically (low on phones), with adaptive resolution.
Touch layout: joystick in the lower left, information panels as a top sheet in
portrait, buttons ≥ 44 px; guided shots widen the field of view on portrait
screens so the framing survives.

## Documentation

* [docs/CONTENT-SOURCES.md](docs/CONTENT-SOURCES.md) — sources, verification, what is Quran / interpretation / tradition / reconstruction, depiction
* [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — code structure, story state, rendering
* [docs/ASSETS-AND-LICENSES.md](docs/ASSETS-AND-LICENSES.md) — assets, data and licences
* [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — build, route, hosting, headers
* [docs/IMPLEMENTATION-REPORT.md](docs/IMPLEMENTATION-REPORT.md) — what was built and how it was tested

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.


# The Queen of Sheba and Prophet Solomon

An interactive, real-time 3D experience of the Quranic account in Surah An-Naml
(27:20–44): the hoopoe's report, Solomon's letter, the Queen's consultation with
her chieftains, the present, her throne, her arrival and the hall of glass.
Built with Three.js (WebGL 2), TypeScript and Vite. It is a separate project from
the other simulations in `../` and shares no code with them.

Everything shown is labelled as a **Quranic statement**, an **interpretation**,
a **tradition / historical identification**, or an **artistic reconstruction**.
Prophet Solomon is never shown with a face: a featureless figure of light stands
for him (an artistic convention, not a claim that he emitted light). The Queen is
a stylised figure without features; the Quran does not name her, and "Bilqis"
appears only as a labelled later tradition. No jinn is depicted.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5335/queen-of-sheba-and-solomon/
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build into `dist/` |
| `npm run preview` | Serve the production build (http://localhost:4335/queen-of-sheba-and-solomon/) |
| `npm run typecheck` | TypeScript (app + Vite config) |
| `npm run lint` | ESLint (also bans `innerHTML` and similar unsafe DOM APIs) |
| `npm test` | Unit tests (Vitest): content, locales, verbatim quotations, layout, collision, picking, director, settings; `solid` and `shapes` play the whole story and check that nothing passes through anything |
| `npm run validate:content` | Content integrity only |
| `npm run check` | All of the above except the build |
| `npm run quran:fetch` | Re-extract the cited verses from the Tanzil files (writes `src/content/quran/data/`) |
| `npm run quran:locale` | Regenerate the Kurdish (Hevi) and Arabic (al-Muyassar, Simple text) companion files for the bundled verses |
| `npm run quran:verify` | Cross-check the bundled verses against Quran.com and AlQuran.cloud (needs network) |
| `npm run build:standalone` | Single-file, double-clickable copy in `../standalone/queen-of-sheba-and-solomon/` |

Requires Node.js ≥ 20.19.

## Route / entry point

The build is configured for **`/queen-of-sheba-and-solomon/`** (for example
`https://qurany-piroz.com/queen-of-sheba-and-solomon/`). Change it with
`BASE_PATH=/other/path/ npm run build`, or `BASE_PATH=./` for a relocatable
build. "Return to the website" links to `/` by default; set `VITE_WEBSITE_URL`
at build time to change it. Adding `?text` to the URL opens the text version.
See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What is in the experience

* **Guided account** — eight scenes in the order of 27:20–44: the hoopoe's
  report → the letter → the consultation → the present → the throne → the
  Queen's arrival → the hall of glass → her recognition. Directed camera shots,
  narrator text with references, key-verse cards and titled passage cards
  (Arabic + Pickthall) — the hoopoe's report (27:22–26), the letter (27:29–31)
  and her statement (27:44) are shown as the verses themselves, with no invented
  dialogue. Pause / resume / replay / previous / next, auto-advance, "Explore
  from here", and a clickable **timeline** of scenes under the narration.
* **Timeline** — every scene can be watched again or explored "as it is at that
  moment" (the world is set to the end of that scene).
* **Free exploration** — first-person walking 
  with the Haram explorer’s controls (see Controls) in
  two places: the Queen's palace in Sheba (gardens, stair, monolithic gateway,
  pillared hall, dais and throne, council benches, sun terrace, tower houses)
  and Solomon's court (gate, garden courtyard, colonnades, hall of audience, the
  passage and the hall of glass). Ten viewpoints; travel between the places.
* **The throne's transfer** — a restrained visual event: the throne fades from
  the Queen's dais in a soft light and appears before Solomon's dais (27:40),
  then is altered (27:41). In free mode "Watch the throne being brought" plays it
  from wherever you stand, so it can be seen from any angle in either place.
* **The hall of glass** — a perfectly still, polished glass floor that mirrors
  the hall like water; the Queen gathers up her hem at its edge, a slow gleam
  shows it is solid, and she walks onto it. An opt-in, labelled
  **commentators' reading** shows water and fish beneath the glass.
* **Interactive objects** — markers, the hoopoe, the letter, both thrones, the
  Queen, the light that represents Solomon, the chieftains, the envoys and
  their present, the birds, the halls and gardens open panels with classified
  statements and verse references; some panels offer actions (read the report
  or the letter, watch the transfer, toggle the glass reading).
* **Sound** — procedurally generated and deliberately sparse: no music, no
  voices, no continuous noise bed; birds, footsteps, the hoopoe's soft call,
  parchment, a quiet low swell for the throne, light steps on glass.
* **Text version / fallback** — without WebGL 2 the whole account (scenes,
  narration, verses and panels) is shown as text; it can also be opened from the
  intro and the menu ("Read as text").
* **Settings** — quality, resolution, adaptive resolution, shadows, volumes,
  reduced motion, larger text, Arabic on verse cards, narration voice,
  auto-advance, look sensitivity, invert Y.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project structure

```
queen-of-sheba-and-solomon/
├── index.html                 entry page (#viewport, #touch-controls, #ui)
├── vite.config.ts             base path, production CSP, chunking
├── scripts/                   Quran data extraction + cross-verification
├── src/
│   ├── main.ts                bootstrap, WebGL 2 check / text fallback
│   ├── app/                   App orchestrator, settings, quality, capabilities
│   ├── core/                  shared types/contracts, math, noise, events, disposal
│   ├── world/
│   │   ├── layout.ts          both places: terrain, floors, stairs, structures, story positions (pure, tested)
│   │   ├── heightGrid.ts      adaptive terrain grid shared by rendering and collision
│   │   ├── textures.ts        procedural masonry, floors, cedar, plaster, friezes
│   │   ├── environment/       sky, time of day, terrain, vegetation, reflections
│   │   ├── architecture/      Sheba palace, Solomon's court, the glass floor, materials
│   │   ├── characters/        Queen, light figure, hoopoe & letter, thrones, crowds, birds
│   │   └── effects/           incense, lamp flames, dust motes
│   ├── controls/              input (keyboard/mouse/touch), first-person walker, collision
│   │                          (walls, furniture, trees and people, with heights; the story's camera asks it too)
│   ├── interaction/           picking, hotspot markers
│   ├── narrative/             chapters, hotspots & viewpoints, director, camera rig
│   ├── audio/                 procedural Web Audio
│   ├── content/               i18n, English locale (UI, narration, panels), Quran data
│   └── ui/                    safe DOM helpers, UI, styles
├── tests/                     Vitest unit tests
└── docs/                      architecture, sources, licences, deployment, report
```

## Languages

The experience is available in **English**, **Central Kurdish (کوردی)** and **Arabic (العربية)**.
Everything a visitor reads is translated — interface, loading, intro notices,
narration, verse and passage cards, information panels, timeline, viewpoints,
places, toasts, errors, help, about and the text version (`?text`). Kurdish and
Arabic are laid out right to left with the Vazirmatn font and Arabic-Indic
digits. The four labels (Quranic statement / Interpretation / Tradition & history /
Artistic reconstruction) are kept in every language; "Bilqis" and "Makeda" appear
only as qualified traditions; Solomon remains a featureless figure of light (not
a claim that he emitted light), and the water and fish beneath the glass remain
the labelled commentators' reading.

| Language | Verses shown with | Quotes in the narration |
| --- | --- | --- |
| English | Pickthall (1930) | “…” verbatim Pickthall |
| کوردی | وەرگێڕانی هێڤی — the Hevi translation by Aland Kawa Ali Ahmad (used with the translator's permission) | «…» verbatim Hevi |
| العربية | the verse itself, with al-Tafsir al-Muyassar labelled as tafsir (shown once for verses it explains together) | ﴿…﴾ from the Quran text |

The language comes from `?lang=en|ckb|ar`, then the visitor's earlier choice
(stored in this browser and shared with the other simulations on the site), then
the browser's languages, then English. The picker is on the intro screen and in
Settings; choosing a language reloads the page.

The Kurdish and Arabic verse texts are generated for exactly the bundled verses by
`npm run quran:locale` (= `node scripts/fetch-locale-quran.mjs [--db path/to/E_Hevi.db]`;
default `~/Downloads/E_Hevi.db`; al-Muyassar is downloaded from Tanzil and cached
in `.quran-cache/`). It writes `ckb.hevi.json`, `ar.muyassar.json` and
`ar.simple.json` (the Simple Arabic text, used only by tests) to
`src/content/quran/data/`. `tests/locales.test.ts` checks that every locale is
complete, keeps the classifications and references of the English text, quotes
the verses verbatim, qualifies the names Bilqis and Makeda, and keeps the notes
on Solomon's depiction and on the glass.

To add another language, copy `src/content/locales/en/`, translate the values,
register it in `src/content/locales/index.ts` and `LANGUAGES`, and add its verse
text in `src/content/quran/quran.ts`. Never present a machine paraphrase as a
translation of the Quran.

## Known limitations

* WebGL 2 is required for 3D (three.js r186); otherwise the text version is shown.
* Changing the quality *level* reloads the page (geometry density depends on it).
* The figures are simple and stylised; the Queen's movements are scripted poses.
* You cannot climb the tower houses or enter rooms other than the halls.
* Tested in desktop Chrome (headless, GPU) at 1280×800 and with an emulated
  iPhone (390×844 and 844×390, touch). Not tested on physical iPhone / iPad /
  Android devices or in Safari / Firefox.

# The Flood of Noah — an interactive Quranic simulation

An immersive, navigable 3D experience of the account of the flood in the time of
Prophet Noah (peace be upon him), based on the Quran (Hud 11:25–49, Al-Mu'minun
23:23–30, Al-Qamar 54:9–15, Nuh 71:1–28, Al-'Ankabut 29:14–15). Built with
Three.js; runs in any browser with WebGL 2, on desktop, tablet and phone.

Everything the Quran does not describe is labelled. The ark's proportions and
features follow Genesis 6:14–16 (the Quran gives none) and are labelled
"Bible (Genesis)". Prophet Noah is not depicted. See
[docs/CONTENT-POLICY.md](docs/CONTENT-POLICY.md).

## Run locally

Requires Node.js 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5173/noahs-flood/ (the dev server serves the experience at
its production path). Append `?debug` to expose a development handle as
`window.__noah` (also always available in dev).

## Build and deploy

```bash
npm run check     # typecheck + lint + tests + production build
npm run preview   # serve dist/ at http://localhost:4173/noahs-flood/
```

Upload the contents of `dist/` to the site's `/noahs-flood/` path. Change the
path with `NOAH_BASE_PATH` and the "Return to the main website" link with
`VITE_MAIN_SITE_URL`. Hosting, caching and security headers:
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Route

`/<base>/` → `index.html` (default `/noahs-flood/`). A single page; no rewrites.

## What's inside

- **Guided journey** — nine chapters (Noah's message, the rejection, building
  the ark, the flood begins, boarding, the rising waters, Noah and his son, the
  end of the flood, resting on al-Judi) with scripted cameras, a continuous
  environmental timeline, and captions labelled Quran / Quranic summary /
  Interpretation / Bible (Genesis) / Reconstruction, each with references.
  Pause, resume, replay, previous/next, a timeline to drag or click (←/→ jump
  5 seconds), chapter navigator, "Explore here".
- **Free exploration** — walk the settlement, the construction site, the
  floodwaters and every storey of the ark (riding it as it floats). Everything
  drawn is solid, people and animals too; deep water and the edge stop one as well. The controls are the
  Haram explorer’s (see Controls); E, a click or a tap inspects.
- **Inspectable places** — 14 objects and places with labelled explanations and
  a "Read the verses" link; the sky (rain) and the water are inspectable too.
- **Verse reader** — the Arabic (Tanzil Uthmani, Amiri Quran font, RTL) with
  Pickthall's translation (Hevi in Kurdish, al-Muyassar in Arabic); this
  chapter's verses or all five passages.
- **Environment** — procedural terrain, vegetation, settlement and ark (built
  progressively), sky with clouds, rain, lightning, fog, Gerstner-wave water with
  depth and foam, springs, the great wave of 11:43, the ark settling on the
  mountain ledge while the water subsides back to the river, leaving mud and the
  ruins of the town. Procedural sound.
- **The pairs** — ten kinds of sculpted animal, two of each, walk (animated legs) in a
  column up the ramp and through the side door, followed by the believers; each
  pair is kept in its own room during the flood (the guided camera passes through
  them) and they come down onto the mountain at the end.
- **Settings** — graphics quality (auto/low/medium/high + dynamic resolution),
  sound and volume, reduced motion, look sensitivity, invert Y, markers, text size.
- **Robustness** — WebGL 2 check with a text-only fallback of the whole story,
  context-loss screen, pause on tab switch, orientation/resize handling,
  graceful audio unlocking (iOS), all storage access guarded.

## Languages

- **English** — verses with M. M. Pickthall's translation (1930).
- **کوردی** (Central Kurdish, Sorani) — verses with the **Hevi translation**
  (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, used with the translator's permission.
- **العربية** (Arabic) — the verses with **al-Tafsir al-Muyassar**, shown with the
  label «التفسير الميسر:» as an explanation (tafsir), not a translation.

Kurdish and Arabic are right-to-left, use Arabic-Indic digits and the Vazirmatn
font; the Genesis passages about the ark are paraphrased (not quoted) and keep
the label "Bible (Genesis)" (کتێبی پیرۆز (پەیدابوون) / الكتاب المقدس (سفر التكوين)).
Choose a language on the intro screen or in Settings (the page reloads), or with
`?lang=en|ckb|ar`; the choice is remembered in the browser
(`quran-3d:language`, shared by all the simulations), otherwise the browser's
languages decide.

The Kurdish and Arabic verse texts (`src/content/quran/ckb.hevi.json`,
`ar.muyassar.json`, and `ar.simple.json` used by the tests) are generated for the
bundled verses with:

```bash
node scripts/fetch-locale-quran.mjs   # reads ~/Downloads/E_Hevi.db (or --db / HEVI_DB) and Tanzil's ar.muyassar
```

Interface and narration texts are in `src/i18n/<lang>/`; `tests/locales.test.ts`
checks they are complete and quote the verses verbatim.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.

## Project layout

```
noahs-flood/
  index.html, vite.config.ts, tsconfig.json, eslint.config.js, package.json
  public/            favicon
  src/
    main.ts          entry
    app/             App (orchestration), CameraDirector (guided camera)
    core/            types, math, noise, env tracks, settings, quality, uniforms
    content/         chapters, objects, quran/ (verified data), bible/ (Genesis 6:14–16)
    i18n/            locale registry + en/, ckb/, ar/ (ui.ts, content.ts)
    narrative/       Timeline
    gfx/             generated textures, shared shaders, fog, HDR pipeline, sculpting
    world/           layout, terrain, vegetation, settlement, figures, ark, landmarks
    env/             atmosphere, water, great wave, springs, wave model
    audio/           procedural audio
    controls/        first-person controls (desktop + touch)
    interaction/     picking + hotspot markers
    ui/              DOM interface
    styles/          app.css, ui.css
  tests/             content, locale and world integrity tests
  scripts/           Quran data build/verification + raw source responses
  docs/              ARCHITECTURE, CONTENT-POLICY, DEPLOYMENT, ASSETS, IMPLEMENTATION-REPORT
```

## Known limitations

- Visual scale and timing are artistic (see the content policy). The water is a
  real-time approximation; the great wave is a staged effect, not fluid simulation.
- Water is opaque (no refraction); the ark's interior is lit artificially.
- Terrain and vegetation detail are fixed at load; changing quality to a higher
  level applies fully after a reload (lighting, shadows, rain and water update live).
- No voice narration (captions only, by design).
- Tested in desktop Chromium (including mobile/touch emulation). Not yet tested on
  physical iPhone/iPad/Android devices or desktop Safari/Firefox.

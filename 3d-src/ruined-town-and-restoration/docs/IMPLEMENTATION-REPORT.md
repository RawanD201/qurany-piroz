# Implementation report — The Man Who Passed by a Ruined Town

Folder `ruined-town-and-restoration/`, route `/ruined-town-and-restoration/`.
An independent Vite + TypeScript + Three.js project following the structure of
the sibling `people-of-lot` project (copied infrastructure: core contracts,
input, picking, markers, director, camera rig, UI shell, settings, quality,
Quran data scripts). No other project was modified; the only shared files
touched are one added row/entry each in the root `README.md`,
`.claude/launch.json` (`ruined-town-dev` 5230, `ruined-town-preview` 4230),
`standalone/build-standalone.mjs` and `standalone/README.md`.

## What was built

| Brief item | Implementation |
| --- | --- |
| Quiet deserted landscape with a ruined town | Plateau town of ≈40 deterministic stone buildings + a large hall, ≈2,000 broken wall fragments, fallen beams and roof slabs inside every building, rubble and pottery, empty streets and square, dry well, ruined town wall with gates, breaches and tower stumps, abandoned fields, terraces, dry olive trees, hills and mountains |
| Explore before the question | Chapter 1 and free mode (“The ruins”); every house enterable through its doorway (tested) |
| The question | Chapter 3 at a spot on the road below the gate; verse phrase in Arabic + English |
| Death and restoration, restrained | He lies down in the shade; his form is veiled (fades) — death never shown; a hundred years pass symbolically (years counter, slow smooth day/night, seasons, drifting sand, sapling → tree); he reappears and sits up |
| Food and drink | Basket of figs and grapes and a covered jug, unchanged through the years; close-up chapter; clickable, each with its own panel |
| The donkey | Procedural animated donkey; during the years it fades to smooth, pale, abstract fragments; restoration: fragments rise and assemble into the outline, warm light and motes, the form fills in (dissolve), no anatomy, no gore |
| Recognition | “I know now that Allah is Able to do all things”; the land greens and birds return (symbolic, labelled, linked to 30:50) |
| Quranic accuracy | 2:259 primary; 2:258, 2:260 context; 30:50 thematic. Tanzil Arabic + Pickthall, cross-verified; phrases cut from the verified text; quotes verbatim (tested); man and town never named/located except as attributed traditions (tested); no mechanism claimed |
| Arabic, translation, clickable reference | Verse cards and reader: Arabic (Amiri Quran, RTL), Pickthall, “Al-Baqarah 2:259” chip (opens the verse) and “Quran.com ↗” link |
| Panels: Quran vs reconstruction | Every panel lists statements under From the Quran / Interpretation / Attributed tradition / Visual reconstruction, with a legend |
| Interactivity | Desktop keys + mouse (pointer lock or drag), touch joystick + drag look + tap, guided and free modes, clickable ruins / food / drink / donkey / bones / man / trees, gold place markers and pale narrative markers, viewpoints, three free moments, “Watch the restoration” |
| Compatibility & fallback | WebGL 2 check; text version of the whole account when 3D is unavailable or the context is lost; quality auto (low on phones), adaptive resolution; portrait FOV adaptation for guided shots; reduced-motion setting |
| Licensed assets | Everything generated in code; three.js (MIT); Amiri Quran (OFL); Tanzil (CC BY 3.0, verbatim); Pickthall (public domain). See `ASSETS-AND-LICENSES.md` |

## Verification

### Automated (`npm run check`, `npm run build`)

* TypeScript (app + config): no errors. ESLint: no errors (incl. the unsafe-DOM rules).
* Vitest: **37 tests in 4 files, all passing**
  * `content.test.ts` (19): bundled verses exactly 2:258–260 and 30:50; Tanzil
    notice; 2:259 equals the generated Tanzil file; Arabic checked letter by
    letter at key points; Quran.com URLs; strict reference parsing; the 12
    phrases cover 2:259 contiguously, their Arabic is a verbatim excerpt and
    their English joins back into Pickthall’s full verse; chapters in the
    verse’s order; timings and references valid; every reference in any text
    bundled; every “double-quoted” Quran quotation verbatim from its cited
    verse; veil → hundred years → revival → restoration order; every panel has
    Quran and reconstruction statements; requested clickable objects present;
    names/places (ʿUzayr, Armiyā, Ezra, Jeremiah, Jerusalem, Nebuchadnezzar)
    appear only as qualified attributed traditions; the man never named elsewhere.
  * `world.test.ts` (11): terrain finite, plateau above the valley; grid
    matches analytic ground; buildings inside the wall and clear of streets;
    walls ruined (> 25 % of house masonry lost), fallen roofs in every
    building; every house enterable through its doorway; walls block, low
    fragments step-over; the road walkable from the valley through the gate to
    the square; viewpoints and chapter spawns on open ground; resting place off
    the road, question spot on it with a clear sightline to the ruins.
  * `director.test.ts` (5), `settings.test.ts` (2).
* Production build: `dist/` ≈ 0.79 MB before compression (JS ≈ 216 KB gzipped
  including three.js; Arabic font 46 KB woff2).
* `npm run quran:verify` (network): 4 verses — **0** Arabic letter-level
  mismatches against Quran.com and AlQuran.cloud (8 informational differences in
  optional marks only), **0** Pickthall mismatches.

### Interactive (headless Chrome over CDP, audio muted)

The Browser pane was hidden, so checks used a headless Chrome driver
(screenshots + DOM/JS evaluation; `__app.step()` for deterministic time).

* Intro, loading, free mode at the gate, the square, the resting place in all
  three moments, the overlook — rendered without console errors.
* Every guided chapter captured at key moments: verse phrases (Arabic RTL with
  the Amiri Quran font, English, chips), the walk with the donkey, the question,
  sitting and lying in the shade, the time-lapse with the years counter, the
  revival, the food and drink close-up, the remains, the fragments assembling,
  the form filling in, the restored donkey, the green land at the end.
* Phone layout (390 × 844, touch emulation): intro, joystick, stacked scene
  selector, information panel as a top sheet, verse card, years shown inline in
  the narration header, verse reader.
* No-WebGL fallback (Chrome with 3D APIs disabled): explanation + text version
  (8 chapters, 13 verse phrases, 18 labelled panels; Arabic RTL).
* Production build at the final route `/ruined-town-and-restoration/` with the
  CSP meta tag active: loads, guided account runs, no CSP violations, Quran.com
  link resolves to `https://quran.com/2/259`.
* Render cost (desktop, high): ≈ 32 draw calls, ≈ 1.3 M triangles incl. the
  shadow pass, 18 geometries, 7 textures.

Issues found and fixed during testing: plant materials shared one compiled
shader (identical `onBeforeCompile` source) — grass floated and flowers showed
before life returned (fixed with per-option program cache keys); several close
shots aimed below the ground (now ground-relative); the town gates were closed
by wall segments (gap threshold); one house door faced a wall (doors now open
onto free ground); walls and gate towers looked too intact (more broken
profiles, stepped tower stumps); the man disappeared off portrait screens
(guided FOV now widens on portrait).

### Not tested here

Real devices (iPhone/iPad Safari, Android Chrome, macOS Safari) were not
available; Safari-specific behaviour (audio unlock, pointer lock, WebGL 2) relies
on the same code paths as the sibling projects. Sound was not listened to (the
headless browser was muted); the soundscape is sparse by design with no
continuous noise bed.

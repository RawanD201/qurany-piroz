# The Quranic 3D simulations (/3d/)

The home page's "بگەڕە سێ-ڕەهەندییەکان" button opens a sheet with the Haram explorer (`/haram/`),
Makkah in the 6th century, Madinah (Yathrib) and the Quranic 3D simulations, each served from `/3d/<id>/`.

- **Source:** the simulations are separate Vite + three.js projects, worked on in
  `~/Documents/3D Simulations/`. Their build output is in `3d/`, and a copy of their source is in
  `3d-src/`, with the same folders inside. The copy is not deployed (`.vercelignore`). It leaves out
  `node_modules/`, builds, the downloaded Quran texts (`.quran-cache/`), old backups and the offline
  copies in `standalone/`, all of which can be made again. Change the projects in Documents, not the
  copy: the sync script replaces the copy.
- **List:** `simulations.js` holds the order, the titles (English, Central Kurdish, Arabic), the
  main passage and the group of each. The sheet is built from it, and the sync script builds what
  it lists. Bump its `?v=` in `index.html` when it changes.
- **Makkah (6th century):** `/3d/makkah-sixth-century/` is a free walk through the town of about
  600 CE, not an account from the Quran, so it has a button of its own beside the Haram. Its id is
  in `QPPlaces`, and its words are `index.makkah` and `index.makkahNote` in `i18n.js` and `i18n/`.
  It has two times (`?era=before` and `?era=after`): before the Prophet's mission, with the idols inside the
  Kaaba and around it, and after him, without any idol, which is shown first.
- **Madinah (Yathrib):** `/3d/madinah-yathrib/` is the same kind of walk through the oasis on the eve of
  the Hijrah, about 622 CE: its clans, tower-houses, palm gardens, lava fields and valleys. No map of that
  century is known, so where the clans lived is put together from scholars' maps and the old descriptions,
  and each place says how sure it is; houses, gardens and lanes are invented. The Prophet's Mosque is not
  there yet, only the ground it was built on. `?era=after` shows the same oasis about 630 CE, with the
  Prophet's Mosque and the rooms of his family beside it, rebuilt after the old descriptions and shown
  empty, the emigrants' houses, the new market, the cemetery of al-Baqiʿ and the trench. `README.md` in the project names the sources. Its id is in
  `QPPlaces` too, and its words are `index.madinah` and `index.madinahNote`.
- **Layout:** the Haram, Makkah and Madinah are three banners at the top, and the accounts follow in three groups
  (`QPSimulationGroups`). A computer shows five cards to a row, so groups of five or ten fill
  their rows, and a group of eleven has six and five (`sims-group__grid--eleven`); on phones and
  small tablets the first card of a group widens to fill what is left over. Every story has a card
  of the same kind, however long it is.
  Each card's picture is the simulation's own `favicon.svg`.
- **Controls:** walking, looking and zooming are the same in every simulation, and the same as in the
  Haram explorer: the same buttons in the same places, speeds, sensitivities, keys, words and settings.
  The code is in `3d-src/shared-controls/` beside the projects, and each project has a copy in
  `src/controls/haram/`. A wheel or two fingers on a trackpad zoom, and dragging turns the view. If the
  Haram's controls change (`haram-src/`), change them there too; its README says how.
- **Solid things:** the visitor, the cameras of the stories, people and animals do not go through walls, houses,
  trees, rocks or each other. The code is in `3d-src/shared-controls/solid/`, with a copy in every
  story's `src/controls/solid/` (Makkah and Madinah have `src/world/solids.ts`); `tests/solid.test.ts` in each plays the story through and checks it.
- **Madinah's map:** the Battle of the Trench and the Battle of Uhud stand on the map of Madinah (Yathrib),
  in its true size. Change it there and run `node 3d-src/shared-madinah/share.mjs`; its README says how.
- **Rebuilding:** after changing a simulation, run
  `node scripts/sync-3d-simulations.mjs <id>` (or no id for all; `--src <path>` if the projects
  are elsewhere). Each is built with `--base /3d/<id>/`, and its "Return to the website" link
  goes to `/`. The script also brings the simulation's source in `3d-src/` up to date;
  `--sources-only` does that without building. On a computer without the projects, run
  `npm install` in `3d-src/<id>/` and build with `--src 3d-src`.
- **Languages:** the simulations are in English, Central Kurdish (verses from the Hevi
  translation) and Arabic (verse with al-Tafsir al-Muyassar; the stories of Abraham and Moses
  show the verses alone, because they are told from the Quran only). The sheet opens them with
  `?lang=` set from this page's language: `ckb`, `ar` and `en` as they are, Badini and Hawrami
  as Central Kurdish, and every other language as English.
- **Kurdish style:** no mark (، ؛ : . — …) before the conjunction «و», and «تەنیا», not «تەنها». A sentence that
  must go on after a mark goes on with «هەروەها». The verses are the Hevi translation as it
  stands, but for 2:259, where the translator chose «— هەروەها تا بتکەینە» for «— و تا بتکەینە» (2026-12-28); until
  the database has it too, `fetch-locale-quran.mjs` brings the old wording back.
- **The story of Abraham:** `/3d/story-of-abraham/` tells the whole story in 16 chapters, from the
  Quran alone. Abraham is shown with light in place of his face; `IBRAHIM_SHOWN` in the project's
  `src/figures/ibrahim.ts` leaves him out.
- **The story of Moses:** `/3d/story-of-moses/` tells the whole story in 23 chapters. Its chapters
  of the sea are a rebuilt "Crossing of the Sea", so the older one has no card any more. Its page
  `/3d/crossing-of-the-sea/` stays (`QPUnlisted` in `simulations.js`), because articles in
  `/disputes/` link to it.
- **Picture quality:** every project chooses its level in `device.ts` (in `src/core/` or `src/app/`; one
  file, the same in all 24, so change them together). A phone gets "medium", not "low", and draws up to two
  pixels for each point of its screen; the resolution then goes down only if the frames are too slow. "Low"
  is for chips known to be weak, and for a phone whose browser closed the page while it was drawing.
- **Shared drawing code:** eight simulations (Makkah, Madinah, Moses, Noah, Lot, the crossing, Abraham, the night
  journey) have light effects of their own. The other 16 use `src/gfx/PostFX.ts`. Where they are used,
  these files are the same in every project, too:
  - `src/gfx/relief.ts`: grain, stones and bark on ground, walls and plants, without picture files. Call
    `addRelief` after the material's own `onBeforeCompile` is set.
  - `src/gfx/robed.ts`: people in undyed clothes, without faces.
  - `src/gfx/whole.ts`: `perPoint` moves the points of a round solid without tearing it. Solids such as
    `IcosahedronGeometry` have separate corners for every face, so moving each corner at random leaves
    loose triangles.
  - `src/gfx/shadowOffset.ts` (all but Jonah, which has no shadows): `fitShadowOffset` ties the shadow's
    offset to the size of its pixels, so shadows touch the feet that cast them. `fitCasters` makes shadows
    follow what a material does to its points (walking legs, swaying trees, tents being pitched). Call it
    once the whole scene is built, just before `renderer.compile`.
- **Ground, plants and sky of Makkah, Madinah, Noah and Lot** (January 2027; the other projects still have the
  older versions of these files):
  - `src/gfx/detailTextures.ts` (`textures.ts` in Noah) draws real broken stones into the ground texture: its
    alpha is 0 between stones and a stone's own tone (0.35 to 1) on it. Relief is scaled by the size of the
    texture, so 256 and 512 look equally deep.
  - `src/gfx/ground.ts` (Makkah, Madinah, Lot): before `gdSoil`, set `gdGravel` (how stony), `gdRipple` (wind
    ripples in sand) and `gdStoneD`/`gdStoneP` (darkest and palest stone).
  - `src/gfx/Pebbles.ts` lays loose stones around the viewer. Give it the height of the ground **as it is drawn**
    (`terrain.surface`), not `terrainHeight`, or they float. None are laid on "low".
  - `plants/palmBark.ts` belongs to the bent trunk of `buildPalm`: change the bend in both.
  - `sky/SkyLight.ts` (Makkah, Madinah) adds the light that is scattered many times after sunset; without it
    the evening sky is black above a glaring rim.
  - In Noah, `env/waves.ts` gives the waves their sharp crests (`steepness`), and `env/Splashes.ts` the drops
    that the rain throws up.
  - A noise texture stretched along a wall, or used as its relief at less than 0.1 tiles a metre, shows single
    texels as ruled lines. Read it with a blur (third argument of `texture2D`) or use a wave instead.
- **Wells and other round walls:** `LatheGeometry` faces outward only where its outline goes up, so the
  outline runs from the outer foot, over the rim and down inside. The other way round, the near wall is
  invisible and the far one shows through, which is how the well of Zamzam once looked broken. The ground
  is kept out of the shaft by a lid that is only seen by the depth buffer.
- **The stars are real** in Makkah, Moses, Lot, the crossing, Abraham and the night journey: 22,104 catalogue stars drawn as points, with the Milky Way from Gaia's
  measurements. `scripts/stars/build.mjs` in Makkah's project packs both from the data of the author's star app
  (zriwe). Brightness follows the magnitudes, so do not make faint stars larger: a sky of dots of one size
  is what looked false before. Makkah's sky is calculated from the clock. In the others no date is known, so
  `SkyTurn` (in `TimeOfDay.ts`; `STAR_TIME` in the night journey) sets which stars stand overhead. When you
  change it, keep the moon near the ecliptic: `tests/stars.test.ts` checks that.
- **`fwidth` before any early `return`:** in `moonDisc` it stood after one, and a ring of white pixels
  appeared around the moon. Now fixed in all six.
- **The iPhone simulator is darker than an iPhone:** its graphics layer does not compare shadow depths, so
  everything in reach of the shadow map looks shaded. Judge shadows in a desktop browser or on a real phone.
- **Headers:** `vercel.json` gives `/3d/` the same security headers as the rest of the site, and
  long-term caching for each simulation's hashed `assets/`.

# AllMosques (/mosques/)

The home page's "نوێژ هەرگیز ناوەستێت" button opens AllMosques: a 3D Earth with the world's
mosques that shows each of the five prayers is always being prayed somewhere.

- **Source:** a separate Vite + three.js project kept outside this repository (by default in
  `../AllMosques`, next to this site's folder). Only its build output is committed here.
- **Rebuilding:** after changing it, run `node scripts/sync-allmosques.mjs` (`--src <path>` if the
  project is elsewhere). It is built with `--base /mosques/`, and its "Return to the website" link
  goes to `/`.
- **Languages:** English, Central Kurdish and Arabic, opened with `?lang=` the same way as the
  simulations.
- **Data:** `mosques/data/more-mosques.json` (about 11 MB, 3 MB compressed) is fetched only when a
  reader ticks "More mosques". The Earth pictures in `mosques/earth/` (NASA Blue Marble and
  relief, 3.3 MB in all) load smallest first: 1K, then 4K, then 8K on computers. `vercel.json`
  caches both for a day, and the hashed `assets/` for good.

## The sections on the home page

The site's sections (Hevi, the disputes, inheritance, divorce, the album, the lineage, the 3D window
and AllMosques) are eight small buttons in the "بەشەکانی ماڵپەڕەکە" panel of `index.html`, always in view.

- **A short name** (`index.<key>Short`) stands under each button, on every device.
- **With a mouse** a tooltip also gives the full name (`index.<key>`) and what is in the section
  (`index.<key>Note`). A keyboard gets the tooltip as well, and Escape puts it away. A phone or tablet,
  where nothing can be hovered over, has no tooltip.
- The buttons are four to a row, and eight to a row from 720 to 1079px. **A new section** needs those
  three strings in `i18n.js` and `i18n/`, and the tooltip rules in `index.html` count the buttons
  (`:nth-child`), so check that every tooltip still opens inside the page.

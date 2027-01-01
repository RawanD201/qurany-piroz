# Makkah (6th century): a free walk through the town

Makkah about 600 CE, to walk through or fly over as one likes: the Kaaba in its
valley, 69 numbered places, the lanes, markets, houses, tents, pens and mountains, by
day and by night. Built with Three.js; runs in any browser with WebGL 2.

It has **two times**, and the visitor changes between them on the opening screen, in the
settings or in the menu, without loading the page again (`src/core/era.ts`, `?era=before|after`):

- **Before the Prophet’s mission** (about 605 CE): with the idols inside the Kaaba and around
  it, by Zamzam, on al-Safa and al-Marwa and in the lower part of the town.
- **After the Prophet** (as it has been since 630 CE): the same town without any idol. This is
  the first one shown.

- **The town** follows the map "Makkah in 600 CE" by Binimad Al-Ateeqi, from the book
  *Makkah at the Time of Prophet Muhammad (PBUH)*, in its Kurdish edition translated by
  Aland Kawa Ali. Mountains, lanes, houses, tents, courtyards, trees and markets were
  read from the picture (`scripts/makkah-map/`), and every numbered place keeps its number.
- **The land around it** has its real heights (SRTM, NASA, through opentopodata.org), with
  Jabal al-Nur (Hira) and Jabal Thawr in their true directions.
- **The sky is the real one.** Sun, moon (with its phase) and stars are computed for the
  Kaaba's position and Makkah's time. The stars are a catalogue's, down to those the eye can
  just see, and the Milky Way is its light as Gaia measured it (`scripts/stars/`). "Now" follows the present moment; "Day" and "Night"
  set an hour of the same date; the slider goes through the 24 hours and the play button
  lets the day pass.
- **Nobody gets lost.** "Show me the way" in a place's panel leads there by an arrow, along the
  lanes and round the walls (`src/world/guide.ts`, `wayfinding.ts`; a test walks to the places by
  the arrow alone). The search knows a name in all three languages and on any keyboard
  (`src/i18n/search.ts`). The last place and hour are kept in the browser, and nowhere else, so that
  one can go on from there after a reload or a change of language (`src/core/visit.ts`).
- **What it is not:** nobody knows exactly what the houses looked like. Their shapes are an
  artistic reconstruction, and the simulation says so.

## Content rules

- The Prophet ﷺ, his Companions and the angels are never shown. The people in the streets
  are nobody in particular and have no faces; the sanctuary is left empty of people
  (tested). House panels tell whose house stood there, never show who lived in it.
- Idols stand only in the time before the Prophet’s mission, and nobody is shown worshipping
  them. The number (360) and the names, places and gifts come from Sahih al-Bukhari (2478, 4287,
  4288), Ibn al-Kalbi and al-Azraqi. What most of them looked like is not known: their shapes are a
  reconstruction from the standing stones and figures of Arabia, and the texts say so.
- The pictures that were in the Kaaba, which the reports say showed prophets and angels, are left
  out in both times.
- No weapons. The arrows before Hubal are the lots that Ibn al-Kalbi describes. Clothes, tents and
  awnings keep the natural colours of wool, linen, hair and hide.
- Nothing passes through anything solid: neither the visitor, nor the camera, nor people and
  animals (`src/world/solids.ts`, tested in both times).
- Reports are attributed (al-Bukhari with number, Ibn Ishaq, al-Azraqi and others).

## Languages

English, Central Kurdish and Arabic: `src/i18n/<en|ckb|ar>/`. `?lang=` in the address or
the visitor's choice decides. Tests check that all three have the same entries. `earlier.ts` holds
what is said instead when the idols stand.

## Run, check, build

Node.js 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:5320/makkah-sixth-century/
npm run check      # typecheck, lint, tests and production build
```

`MAKKAH_BASE_PATH` changes the path it is served from, `VITE_MAIN_SITE_URL` the link back
to the website. The build adds a strict Content-Security-Policy with no outside origins;
`frame-ancestors` can only be set as an HTTP header by the server. On the website it is
built by `scripts/sync-3d-simulations.mjs makkah-sixth-century` into `/3d/`, and
`npm run build:standalone` makes the single file that opens without a server.

## Where things are

| Folder | What it holds |
|---|---|
| `src/world/makkahMap.ts` | Everything read from the map, in metres from the Kaaba |
| `src/world/makkahPlaces.ts`, `places.ts` | The named places, their kinds and numbers |
| `src/world/idolPlan.ts`, `Idols.ts` | Where the idols stand, and how they are made |
| `src/world/solids.ts`, `walkWorld.ts` | What nobody can pass through |
| `src/world/town/` | Houses, tents, pens, markets, wells built from the map |
| `src/world/terrainHeight.ts`, `reliefData.ts` | The land: the map's mountains and the real heights beyond |
| `src/sky/` | Astronomy, stars, the clock and the light of the moment |
| `src/life/` | Townspeople, animals, caravans and birds, and the ways they take |
| `src/figures/`, `src/plants/` | People, animals and plants |
| `src/ui/` | Interface, map and sky dial |
| `scripts/random-visitor.js` | A visitor who presses anything, and every fault found so far, step by step |
| `tests/` | The three languages, the sky, the world and its solid things; `*.before.test.ts` run the same tests with the idols |

Axes: `+x` is east, `-z` is north, one unit is a metre, and the middle of the Kaaba is the
origin. The map draws the town at about half its true length, and the town here keeps the
map's size.

In development `window.__makkah` has helpers for looking around (`hour(h)`, `goTo(id, way)`,
`view(from, to)`). Add `?debug` to the address to have them in a built page.

What the tests cannot see (the picture, the panels, the keys) is attacked in the page itself: open it
in development and follow the first lines of `scripts/random-visitor.js`. Its rules have to hold
whatever is pressed. A fault that is found gets its steps in `known()`, and has to fail there before it
is mended.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.
Whoever walks against something goes on along it, at whatever angle it stands (`src/controls/slide.ts`).


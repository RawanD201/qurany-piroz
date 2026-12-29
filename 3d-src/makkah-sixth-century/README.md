# Makkah (6th century): a free walk through the town

Makkah about 600 CE, to walk through or fly over as one likes: the Kaaba in its
valley, 69 numbered places, the lanes, markets, houses, tents, pens and mountains, by
day and by night. Built with Three.js; runs in any browser with WebGL 2.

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
- **What it is not:** nobody knows exactly what the houses looked like. Their shapes are an
  artistic reconstruction, and the simulation says so.

## Content rules

- The Prophet ﷺ, his Companions and the angels are never shown. The people in the streets
  are nobody in particular and have no faces; the sanctuary is left empty of people
  (tested). House panels tell whose house stood there, never show who lived in it.
- No idols and no weapons. Clothes, tents and awnings keep the natural colours of wool,
  linen, hair and hide.
- Reports are attributed (al-Bukhari with number, Ibn Ishaq, al-Azraqi and others).

## Languages

English, Central Kurdish and Arabic: `src/i18n/<en|ckb|ar>/`. `?lang=` in the address or
the visitor's choice decides. Tests check that all three have the same entries.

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
| `src/world/town/` | Houses, tents, pens, markets, wells built from the map |
| `src/world/terrainHeight.ts`, `reliefData.ts` | The land: the map's mountains and the real heights beyond |
| `src/sky/` | Astronomy, stars, the clock and the light of the moment |
| `src/life/` | Townspeople, animals, caravans and birds, and the ways they take |
| `src/figures/`, `src/plants/` | People, animals and plants |
| `src/ui/` | Interface, map and sky dial |
| `tests/` | The three languages, the sky and the world |

Axes: `+x` is east, `-z` is north, one unit is a metre, and the middle of the Kaaba is the
origin. The map draws the town at about half its true length, and the town here keeps the
map's size.

In development `window.__makkah` has helpers for looking around (`hour(h)`, `goTo(id, way)`,
`view(from, to)`). Add `?debug` to the address to have them in a built page.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.


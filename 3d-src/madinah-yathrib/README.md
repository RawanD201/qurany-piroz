# Madinah (Yathrib), about 622 and 630 CE: a free walk through the oasis

The oasis of Yathrib, to walk through or fly over as one likes: 33 quarters of
clans living apart, their houses and tower-houses, wells, markets and palm gardens, the
valleys between them, the two fields of black lava and the mountains, by day and by night.
69 numbered places, and 74 in the later time. Built with Three.js; runs in any browser with WebGL 2. It is the
counterpart of `../makkah-sixth-century/`, from which its sky, controls and interface come.

It has **two times**, and the visitor changes between them on the opening screen, in the settings
or in the menu (`src/core/era.ts`, `?era=before|after`). Ways, houses and gardens are laid out once
for one of them, so the page loads again, at the same spot and hour:

- **Before the Prophet came** (about 622 CE): Yathrib just before the Hijrah. This is the first
  one shown.
- **After the Prophet’s arrival** (about 630 CE): the Prophet’s Mosque with the rooms of his family,
  houses of the emigrants around it, the new market, al-Baqiʿ as the cemetery, the trench of 627 CE past Jabal Salʿ,
  and the quarters of Banu Qaynuqaʿ, Banu al-Nadir and Banu Qurayza as they were left.

- **No map of that century is known.** The quarters were placed by comparing modern scholars'
  maps with one another and with what the sources say; none of the maps was copied or traced
  (see "Sources"). Every place carries how sure its position is: `known`, `near` or `guess`
  (`src/world/map/geography.ts`), and its panel says so.
- **The land** has its real heights (SRTM, NASA, through opentopodata.org), smoothed where the
  modern city has changed them. Mountains, al-ʿAqiq, Qanat and the places that are still known
  stand where OpenStreetMap has them. One unit is one metre, and distances are true.
- **The sky is the real one.** Sun, moon (with its phase) and stars are computed for Madinah.
  "Now" follows the present moment; "Day" and "Night" set an hour of the same date; the slider
  goes through the 24 hours and the play button lets the day pass.
- **What is invented:** how the lanes ran, where each house, garden and field lay, and what the
  buildings looked like in detail. The simulation says so.

## Content rules

- The Prophet ﷺ, his family and his Companions are never shown, nor is anyone at worship. The
  people are nobody in particular and have no faces.
- Before the Hijrah there is only a floor for drying dates where the Prophet's Mosque was built,
  with palms, old graves and ruins (Sahih al-Bukhari 428, 3906). Tested.
- After it, **the Prophet's Mosque stands there, empty** (see below). The rooms of his family are
  closed and seen only from outside. The mosques of Quba and of the quarters are not drawn. Tested.
- No house stands between that floor and Jabal Salʿ (Sahih al-Bukhari 1014).
- No idols and no weapons. Clothes and awnings keep the natural colours of wool, linen and hair.
- Nothing passes through anything solid: neither the visitor, nor the camera, nor people and
  animals (`src/world/solids.ts`, tested in both times).
- Hadith numbers were checked on sunnah.com, those of the mosque in the `hadith-api` collection of
  fawazahmed0 and on amrayn.com. What is weak is called weak; histories are named.

## The Prophet's Mosque

As it stood after it was enlarged in 628 CE, following Khaybar: `src/world/map/mosque.ts` holds its
measures, `src/world/town/mosque.ts` builds it. One cubit is taken as half a metre. The numbers of
the hadiths stand in the comments beside each part.

| Part | From | Reconstructed |
|---|---|---|
| About 100 by 100 cubits, walls 7 cubits high and 1½ thick, mud brick on stone | al-Samhudi, *Khulasat al-Wafa*, ch. 4, after Ibn Zabala, Yahya and others; al-Bukhari 446 | the kind of stone, how the wall has weathered |
| Palm trunks 9.6 cubits apart, three aisles, a roof of fronds with a little mud that let the rain through | al-Samhudi; al-Bukhari 446, 669, 2018 | beams, ties and laths |
| Three doors, their posts of stone | al-Samhudi; al-Bukhari 428 | width and height |
| Pulpit of tamarisk with three steps, two cubits high, close to the wall | al-Bukhari 497, 917; Muslim 544; al-Samhudi | its knobs and rails in detail |
| Suffa: a roof at the back; dates hung between two columns | al-Bukhari 442, 6452; al-Tirmidhi 2987; Ibn Majah 1822 | its length, mats and jars |
| Rooms of brick or of fronds under hair-cloth, with small enclosures | al-Adab al-Mufrad 451, 776; Ibn Saʿd in al-Samhudi | their row and the size of each |

It had no minaret, dome or niche then. No lamps are drawn: the report of the first one is very weak
(Ibn Majah 760). Where reports differ (which way the door of ʿAʾisha's house faced, how high the
rooms were) one of them is followed, and the comments say which.

## Sources

| For | Used |
|---|---|
| Quarters | "The Community of Yathrib" and other maps of the Madinah Research and Studies Center; the atlases of M. S. Makki (1985) and H. Mu'nis (1987); M. Lecker, *Muslims, Jews and Pagans* and his article on Yathrib; M. Esmaeili's comparison of such maps; Sirah Atlas; the CC0 map of 627 CE on Wikimedia Commons |
| Descriptions | Ibn Ishaq (Ibn Hisham), al-Waqidi (the trench), Ibn Shabba, al-Samhudi (*Wafaʾ al-Wafa*, *Khulasat al-Wafa*), the hadith collections |
| Known places | OpenStreetMap (© contributors, ODbL) |
| Heights | SRTM, NASA (public domain) |
| Stars | Yale Bright Star Catalogue, SIMBAD, Gaia DR3; Milky Way ESA/Gaia/DPAC (see `scripts/stars/`) |

Links and licences: `ASSETS_LICENSES.md` of the website.

## Languages

English, Central Kurdish and Arabic: `src/i18n/<en|ckb|ar>/`. `?lang=` in the address or
the visitor's choice decides. Tests check that all three have the same entries and name the
same verses and hadiths. `later.ts` holds what is said instead after the Prophet's arrival.

## Run, check, build

Node.js 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:5321/madinah-yathrib/
npm run check      # typecheck, lint, tests and production build
```

`MADINAH_BASE_PATH` changes the path it is served from, `VITE_MAIN_SITE_URL` the link back
to the website. The build adds a strict Content-Security-Policy with no outside origins;
`frame-ancestors` can only be set as an HTTP header by the server. On the website it is
built by `scripts/sync-3d-simulations.mjs madinah-yathrib` into `/3d/`, and
`npm run build:standalone` makes the single file that opens without a server.

## Where things are

| Folder | What it holds |
|---|---|
| `src/world/map/geography.ts` | Quarters, valleys, lava, wells, markets, hills and roads, in metres, with how sure each is |
| `src/world/map/plan.ts` | Lays out lanes, towers, houses, gardens and fields from it, always the same way |
| `src/world/cover.ts` | What covers the ground (lava, beds, ways, gardens), as pictures the ground's shader reads |
| `src/world/places.ts` | The named places, their kinds and numbers |
| `src/world/map/mosque.ts` | The measures of the Prophet's Mosque and of the rooms beside it |
| `src/world/town/` | Houses, towers, wells, market stalls, walls, the bridge, the mosque |
| `src/world/terrainHeight.ts`, `reliefData.ts` | The land; `scripts/relief/` made the data |
| `src/sky/` | Astronomy, stars, the clock and the light of the moment |
| `src/life/` | People, animals, caravans and birds, and the ways they take |
| `src/figures/`, `src/plants/` | People, animals and plants |
| `src/ui/` | Interface, map and sky dial |
| `tests/` | The three languages, the sky, the world and its solid things; `*.after.test.ts` run the same tests in the later time |

Axes: `+x` is east, `-z` is north, one unit is a metre, and the origin is 24.4672° N,
39.6111° E, where the Prophet's Mosque was soon built.

In development `window.__madinah` has helpers for looking around (`hour(h)`, `goTo(id, way)`,
`view(from, to)`). Add `?debug` to the address to have them in a built page.

## Controls

Walking, looking and zooming are the Haram explorer’s own (`/haram/`), the same in every
simulation: `src/controls/haram/` is a copy of `../shared-controls/haram/`, whose README lists the
keys and gestures and says how to change them everywhere at once.
Whoever walks against something goes on along it, at whatever angle it stands (`src/controls/slide.ts`).

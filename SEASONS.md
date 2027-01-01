# The site's icon and the season's effects

Blossom in spring, lanterns in Ramadan, snow while it snows: `seasons.js` draws them on every page of
the site, with a cursor to match, and `app-icon.js` gives the site the icon that goes with them.
Nobody sets either by hand. Everything on the page is drawn in code, so there are no pictures to load.

- **Loading:** every page loads `app-icon.js`, and it loads the other three, in order:
  `season-rules.js` (which theme), `season-weather.js` (the weather) and `seasons.js` (the drawing).
  After changing one of the three, change `SEASONS_V` in `app-icon.js`; no page has to be rebuilt.
- **Which theme:** the first of these that holds, in `season-rules.js`, and the same in both apps:
  1. an occasion by its date: the first day of an Eid; Newroz, 21 March (`kurdistan-sun`, the sun of
     the flag); Kurdistan's flag day, 17 December (`kurdistan`); the Hijri new year
     (`hijri-new-year`); Isra and Mi'raj, 27 Rajab (`isra`); the last ten nights of Ramadan (`qadr`);
     `ramadan`; the rest of `eid-fitr`; `hajj`, 8 and 9 Dhul Hijja; the rest of `eid-adha`;
  2. the weather where the visitor is now: `thunder`, `snow` or `rain`;
  3. `friday`, which keeps the season's particles and adds eight-pointed stars;
  4. the season by the Kurdish year: `spring` from 21 March, `summer` from 22 June, `autumn` from
     23 September, `winter` from 22 December. Winter is a few flakes; snow that lies on things is `snow`.
- **Hijri dates** are Umm al-Qura's, from a table that runs to 2077, as in both apps. They can be a day
  away from the announced one.
- **The weather** is that of the place the visitor is at now (`season-weather.js`). On the first visit,
  after three seconds, the browser asks for the place, and a note beside it says what it is for. Where
  that is allowed for good, the place is looked at again on every page and every five minutes, and is
  good for an hour; in a browser that asks at every look (Safari), once a day. A visitor who says no is
  not asked again; the cloud in the corner asks, and turns it off. Rounded to two decimals, it goes to
  MET Norway from the visitor's own browser, at most every three hours for one place.
  Which folders may ask is in `vercel.json` (`Permissions-Policy`): the front pages, `/album/`,
  `/hevi/`, `/lineage/` and `/disputes/`. The others use the place one of those has kept. Nothing is
  asked by itself inside an app's web view, with the effects off, or with `?theme=`.
- **The icon** follows the weather more slowly than the page: only when it is to last three hours, and
  six hours apart.
- **Previewing:** add `?theme=` to any page: `winter`, `snow`, `spring`, `summer`, `autumn`, `rain`,
  `thunder`, `ramadan`, `qadr`, `eid-fitr`, `eid-adha`, `hajj`, `isra`, `hijri-new-year`, `friday`,
  `kurdistan`, `kurdistan-sun`.
- **What can be played with:** a tap or click bursts, and pushes what is near it away; the pointer is
  a breeze and leaves a trail; Ramadan's lanterns swing and light up, and lighting them all (or
  tapping the crescent) brings down a shower of stars.
- **Snow on the page:** while it snows, snow settles on the logo, buttons, cards and letters. Clicking a
  block shakes it off, the pointer brushes it away, and it gathers again. It never lies on a verse
  or a quotation (`VERSE`), on ک and گ (a strip over ک reads as گ), or on the marks above letters.
- **Reading comes first:** the particles are behind the page and fade behind text, and the pages made
  for reading get fewer of them.
- **Turning it off:** the round button in the corner, remembered in `localStorage` (`qp-effects`). It
  starts off for a reader whose device asks for reduced motion or saves data.
- **Not on:** the 3D pages (`/haram/`, `/3d/`, `/mosques/`). They are full-screen scenes with their own
  cursor, taps and weather, and their files are replaced by the sync scripts. Nor on any page whose `<html>`
  has `data-effects="off"`: `/divorce/`, `/inheritance/`, `/sects/`, `/common/`, `/preservation/` and `/scriptures/`, where nothing should move or cover the text.
- **Lightning** in `thunder` is one soft flash at a time, nine seconds apart or more, where there are no
  words; never on a page made for reading, nor where the device asks for reduced motion.
- **Tests:** `node scripts/test-seasons.js` holds the rules to `scripts/season_cases.json`, the same file
  the apps are held to. `scripts/season-cases.js` makes it; change all three together.

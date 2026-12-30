# The season's effects (seasons.js)

Snow in winter, blossom in spring, lanterns in Ramadan: `seasons.js` draws them on every page of the
site, with a cursor to match. Everything is drawn in code, so there are no pictures to load.

- **Loading:** `app-icon.js` loads it, and every page already loads `app-icon.js`. After changing
  `seasons.js`, change `SEASONS_V` in `app-icon.js`; no page has to be rebuilt.
- **Which theme:** the same answer the apps give for their icon. A key Hevi Edit has set in the
  `app_icon` row wins. While the row says `original`, the reader's own date decides: Ramadan, its last
  ten nights (`qadr`), Eid al-Fitr's three days, Friday, then the season by the Kurdish year (spring
  from 21 March, summer from 22 June, autumn from 23 September, winter from 22 December). Friday
  keeps the season's particles and adds eight-pointed stars.
- **An open tab** asks for the row again when it is looked at, once a minute at most (`askAgain` in
  `app-icon.js`), so a change in Hevi Edit reaches it without a reload.
- **Hijri dates** use the apps' tabular calendar, so they can be a day away from the announced one.
- **Previewing:** add `?theme=` to any page: `winter`, `spring`, `summer`, `autumn`, `rain`, `flood`,
  `ramadan`, `qadr`, `eid-fitr`, `eid-adha`, `hajj`, `friday`, `isra`, `kurdistan`, `kurdistan-sun`,
  `newroz`, `dark`.
- **What can be played with:** a tap or click bursts, and pushes what is near it away; the pointer is
  a breeze and leaves a trail; Ramadan's lanterns swing and light up, and lighting them all (or
  tapping the crescent) brings down a shower of stars.
- **Snow on the page:** in winter, snow settles on the logo, buttons, cards and letters. Clicking a
  block shakes it off, the pointer brushes it away, and it gathers again. It never lies on a verse
  or a quotation (`VERSE`), on ک and گ (a strip over ک reads as گ), or on the marks above letters.
- **Reading comes first:** the particles are behind the page and fade behind text, and the pages made
  for reading get fewer of them.
- **Turning it off:** the round button in the corner, remembered in `localStorage` (`qp-effects`). It
  starts off for a reader whose device asks for reduced motion or saves data.
- **Not on:** the 3D pages (`/haram/`, `/3d/`, `/mosques/`). They are full-screen scenes with their own
  cursor, taps and weather, and their files are replaced by the sync scripts. Nor on any page whose `<html>`
  has `data-effects="off"`: `/divorce/`, `/inheritance/`, `/sects/`, `/common/`, `/preservation/` and `/scriptures/`, where nothing should move or cover the text.
- **Tests:** `node scripts/test-seasons.js` checks the calendar against the days the Flutter app
  expects (`test/app_icon_service_test.dart` there). Change both together.

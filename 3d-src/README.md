# 3D Simulations

Each simulation is a self-contained project in its own folder, with its own
dependencies, build and deployable output, so they can be developed and released
independently:

| Folder | Simulation | Default route |
| --- | --- | --- |
| [`noahs-flood/`](noahs-flood/README.md) | The flood in the time of Prophet Noah | `/noahs-flood/` |
| [`story-of-abraham/`](story-of-abraham/README.md) | The Story of Abraham — the whole story in 16 chapters, from the Quran alone (As-Saffat 37:83–113 and other passages) | `/story-of-abraham/` |
| [`story-of-moses/`](story-of-moses/README.md) | The Story of Moses — the whole story in 23 chapters, from the Quran alone (Al-Qasas 28:3–43 and other passages); its sea chapters are a rebuilt crossing | `/story-of-moses/` |
| [`crossing-of-the-sea/`](crossing-of-the-sea/README.md) | Moses and the crossing of the sea | `/crossing-of-the-sea/` |
| [`people-of-lot/`](people-of-lot/README.md) | The People of Lot: A Quranic Account | `/people-of-lot/` |
| [`thamud-and-the-she-camel/`](thamud-and-the-she-camel/README.md) | Prophet Salih, the she-camel and the people of Thamud | `/thamud-and-the-she-camel/` |
| [`people-of-ad-and-devastating-wind/`](people-of-ad-and-devastating-wind/README.md) | The People of ʿĀd and the devastating wind | `/people-of-ad-and-devastating-wind/` |
| [`hudaybiyyah-treaty-and-pledge/`](hudaybiyyah-treaty-and-pledge/README.md) | Hudaybiyyah — The Treaty and the Pledge (Surat al-Fath 48:1–29) | `/hudaybiyyah-treaty-and-pledge/` |
| [`owners-of-two-gardens/`](owners-of-two-gardens/README.md) | The Owners of the Two Gardens — the parable in Al-Kahf 18:32–44 | `/owners-of-two-gardens/` |
| [`battle-of-the-trench/`](battle-of-the-trench/README.md) | The Battle of the Trench — a Quranic 3D experience (Al-Ahzab 33:9–27) | `/battle-of-the-trench/` |
| [`qarun-and-his-destruction/`](qarun-and-his-destruction/README.md) | Qarun and the Sinking of His Dwelling (Al-Qasas 28:76–82) | `/qarun-and-his-destruction/` |
| [`ruined-town-and-restoration/`](ruined-town-and-restoration/README.md) | The Man Who Passed by a Ruined Town (Al-Baqarah 2:259) | `/ruined-town-and-restoration/` |
| [`house-of-the-spider/`](house-of-the-spider/README.md) | The Spider’s House — the likeness of the spider and the frailest of houses (Al-ʿAnkabut 29:41) | `/house-of-the-spider/` |
| [`battle-of-uhud/`](battle-of-uhud/README.md) | The Battle of Uhud — a Quranic learning experience (Al ʿImran 3:121–180) | `/battle-of-uhud/` |
| [`night-journey-al-isra/`](night-journey-al-isra/README.md) | The Night Journey — Al-Isra, a Quranic 3D experience (Al-Isra 17:1) | `/night-journey-al-isra/` |
| [`army-of-the-elephant/`](army-of-the-elephant/README.md) | The Army of the Elephant — Surah Al-Fil (105:1–5) | `/army-of-the-elephant/` |
| [`david-and-goliath/`](david-and-goliath/README.md) | Talut, Jalut and Dawud (David and Goliath) — a Quranic account (Al-Baqarah 2:246–251) | `/david-and-goliath/` |
| [`queen-of-sheba-and-solomon/`](queen-of-sheba-and-solomon/README.md) | The Queen of Sheba and Prophet Solomon (An-Naml 27:20–44) | `/queen-of-sheba-and-solomon/` |
| [`battle-of-badr/`](battle-of-badr/README.md) | The Battle of Badr — a Quranic 3D experience (Al ʿImran 3:123–127, Al-Anfal 8:5–19) | `/battle-of-badr/` |
| [`companions-of-the-cave/`](companions-of-the-cave/README.md) | The Companions of the Cave — a Quranic 3D experience (Al-Kahf 18:9–26) | `/companions-of-the-cave/` |
| [`jonah-in-the-darkness/`](jonah-in-the-darkness/README.md) | Jonah in the Darkness — Yunus, the great fish and the supplication (Al-Anbiya' 21:87–88, As-Saffat 37:139–148) | `/jonah-in-the-darkness/` |
| [`josephs-journey/`](josephs-journey/README.md) | Joseph’s Journey — from the well to the reunion (Surah Yusuf 12:4–101) | `/josephs-journey/` |
| [`makkah-sixth-century/`](makkah-sixth-century/README.md) | Makkah (6th century) — a free walk through the town of about 600 CE, with the idols or after they were gone, by day and by night | `/makkah-sixth-century/` |
| [`madinah-yathrib/`](madinah-yathrib/README.md) | Madinah (Yathrib) — a free walk through the oasis of about 622 or 630 CE, by day and by night | `/madinah-yathrib/` |

Every simulation is available in English, Central Kurdish (کوردی, with the Hevi
translation of the verses) and Arabic (العربية, with al-Tafsir al-Muyassar; the stories
of Abraham and Moses show the verses alone). Open
one with `?lang=en`, `?lang=ckb` or `?lang=ar`, or use the picker on its intro
screen; the choice is remembered across simulations. Each project's README has a
"Languages" section, and `scripts/fetch-locale-quran.mjs` in each project rebuilds
its Kurdish and Arabic verse texts.

To add a simulation, create a sibling folder with the same structure (Vite +
TypeScript + Three.js) and give it its own base path. Nothing is loaded from the
root, so changes to one simulation cannot break another.

Walking, looking and zooming are the same in all of them, as in the Haram explorer on
the website. The master copy of that code is in
[`shared-controls/`](shared-controls/README.md); every simulation has its own copy of it in
`src/controls/haram/`.

Nothing passes through anything: neither the visitor, nor the camera of a story, nor the
people and animals go through walls, houses, trees, rocks or each other. The master copy of
that code is in `shared-controls/solid/`; each story has its own copy in
`src/controls/solid/` (Makkah and Madinah have `src/world/solids.ts`), and its `tests/solid.test.ts` plays the whole story and walks the
world on foot to find whatever would.

The simulations set in Madinah (the Trench, Uhud and *Madinah (Yathrib)* itself) stand on one
map, in its true size: see [`shared-madinah/`](shared-madinah/README.md).

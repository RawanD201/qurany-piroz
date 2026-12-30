# The map of Madinah, shared

*Madinah (Yathrib)* (`../madinah-yathrib`) has the one map of the oasis: measured
heights, the valleys, the lava, the clans' quarters with their houses, towers,
gardens and ways, and the line of the trench. The simulations that are set there
stand on the same map, so a mountain or a quarter is in the same place, at its
true size, in all of them:

- `../battle-of-the-trench` (627 CE)
- `../battle-of-uhud` (625 CE)

The simulations are built one by one and share no code at run time. So each has
its own copy of the map in `src/world/yathrib/`.

## Changing the map

Change it in `../madinah-yathrib/src/world/map/` (or `src/world/reliefData.ts`),
never in the copies. Then:

```bash
node shared-madinah/share.mjs            # from 3d-src/: makes yathrib/ here and copies it into both
node shared-madinah/share.mjs --no-copy  # only makes yathrib/ here, to look at it first
```

Run the tests of both simulations afterwards. Their `tests/solid.test.ts` plays the
whole story and finds everyone, and every camera, that would now go through a house,
a wall or a palm.

## What is in `yathrib/`

| File | What | Made from |
| --- | --- | --- |
| `geography.ts` | hills, beds of the valleys, edge of the lava, quarters, roads, the trench | `madinah-yathrib/src/world/map/geography.ts` |
| `reliefData.ts` | the measured heights (SRTM, NASA) | copied |
| `noise.ts` | the noise the ground is made with | `madinah-yathrib/src/core/` |
| `land.ts` | `landHeight(x, z)`, `lavaAt`, `bedAt`, `wayEdge`, `gardenAt`, `quarterAt`, `coverPixels()` | `land.ts` here: change it here |
| `plan.ts` | every house, ruin, tower, garden, field and way as numbers | the plan that *Madinah (Yathrib)* makes for the time after the Hijrah (`plan-entry.ts`) |

Metres from the site of the Prophet's Mosque, `+x` east, `-z` north. Each simulation
has an origin of its own and says in its `src/world/layout.ts` where that lies on the
map. `landHeight` costs a few microseconds a call: keep the heights you ask for often.

Mountains and known places come from OpenStreetMap (© OpenStreetMap contributors,
ODbL), so every simulation with this map names it in its "About" panel.

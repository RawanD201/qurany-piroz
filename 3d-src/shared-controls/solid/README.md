# Nothing passes through anything

In every simulation neither the camera nor anybody or anything that moves goes through a wall, a
house, a tree, a rock, a person or an animal. These are the pieces for it. Each simulation has its
own copy of those it needs, in `src/controls/solid/` (Makkah and Madinah, where they were made
first, have them in `src/world/solids.ts` and `src/life/`), and `shapes.ts` in `tests/`.

| File | What it is for |
| --- | --- |
| `solids.ts` | The list of what is solid, with heights: `hit` (on foot), `hitAt` (in the air), `top` |
| `guard.ts` | Keeps a camera out of all that, whoever moves it, and finds an open way for a glide |
| `bodies.ts` | The room that people and animals take up, and whether two of them touch |
| `detour.ts` | A way round whatever stands in the way; a whole route led clear of it |
| `shapes.ts` | For the tests: what is really drawn, triangle by triangle, so that a thing missing from the list is found |

How they walk among one another (keeping to the right, stepping aside, waiting, turning back) is in
`madinah-yathrib/src/life/traffic.ts`.

Every simulation has two tests: `tests/solid.test.ts` follows the camera and everybody who moves
through all chapters, and `tests/shapes.test.ts` compares the list with what is drawn.

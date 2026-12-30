# The shared controls

Walking, looking and zooming in every simulation, the same as in the Masjid al-Haram explorer
(`/haram/` on qurany-piroz.com, whose source is `haram-src/` in the website's repository): the same
buttons in the same places, the same speeds, sensitivities, words and settings.

`haram/` is the master copy. Each simulation has it, unchanged, as `src/controls/haram/`.

| | Mouse and keyboard | Phone or tablet |
| --- | --- | --- |
| Move | W A S D or the arrow keys, 3.2 m/s | The joystick at the lower left |
| Faster | Shift, 7 m/s | “Walk faster” |
| Look | Drag; or mouse look, with its button (Esc releases) | Drag anywhere else |
| Zoom | Wheel, trackpad pinch or two fingers, + / −, the buttons | Pinch, or the buttons |
| Normal view | The number between − and + | The same |
| Go to a place | Double-click the ground: a ring marks it, and one walks there | — |

- **Two fingers on a trackpad zoom**, as in the Haram; they do not turn the view.
- **A click** opens what is under it a quarter of a second later, since it may be the first of a double click.
- **In a story** the view can be turned and zoomed too, and goes back by itself (`story-look.ts`).
- **Settings:** walking speed (0.5–1.6), look sensitivity (0.4–2.2) and the drag direction.

## Where it differs

- **Jonah in the Darkness:** one swims. Space or Q rises and Z sinks (two buttons on phones), and a
  double-click swims to what one sees.
- **House of the Spider:** the visitor circles the web, and a double-click goes closer to what one sees.
- **Makkah (6th century) and Madinah (Yathrib):** one can fly as well. Space rises and C sinks (two buttons on phones), and a
  double-click in the air glides towards the point.
- **Noah's Flood:** the ground can be the deck of the ark, which moves.

## Changing them

1. Change `haram/` here (and `haram-src/` too, if the Haram should change with it).
2. Copy it over `src/controls/haram/` in every simulation:
   `for d in ../*/src/controls/haram; do cp haram/* "$d"/; done`
3. In each simulation run `npm run typecheck`, `npm run lint` and `npm test`, then rebuild the pages with
   the website's `scripts/sync-3d-simulations.mjs`.

`tools/` and `fixes/` are the scripts that put the controls into the simulations in December 2026, kept as a
record of what was changed in each. They cannot be run a second time on the changed sources.

# Implementation report — The Companions of the Cave

Built 2026-10-09/10 as a new, self-contained project in `companions-of-the-cave/`
(route `/companions-of-the-cave/`), following the architecture of the sibling
simulations (it started from `people-of-lot`'s shell: input, director, camera
rig, UI and Quran tooling, adapted; the world, time model, cave, content and
tests are new). No other project was modified; shared root files received only
an added row/entry (root `README.md`, `.claude/launch.json`,
`standalone/build-standalone.mjs`, `standalone/README.md`).

## Delivered

* **Narrative** — six guided chapters exactly as briefed (faith; retreat; sleep
  and protection; passage of time; awakening; made known with the number and
  duration), with narration, key verses in Arabic and English, clickable
  references and a reader for the whole passage 18:9–26.
* **Environment** — a mountain valley with a city, a long slope and a winding
  path to a rock terrace, and a cave in the cliff (passage, chamber, cleft,
  ledge) generated from a signed distance field; boulders, trees, shrubs.
* **Time** — a clock with day/season averaging (no strobing), the sun's real
  daily/seasonal path for an assumed latitude, seasons (grass, leaves, autumn,
  snow), plant lifecycles, a growing and rebuilt city, fields worked over the
  centuries, the old tree that falls (symbol of generations); a free-mode
  timeline (scrub, play by days/seasons/centuries, jumps) and a split-screen
  **inside vs outside** comparison; a year read-out in chapter 4.
* **Inside the cave** — custom lighting through a north-facing mouth: slanting
  sunlight only at sunrise/sunset in summer, never on the cleft (tested over a
  year of days); sky light by form factor; a faint labelled artistic light near
  the sleepers; dust motes in the sun; eye adaptation; silence.
* **Depiction** — indistinct draped forms (no faces, no number), the dog on the
  threshold, faceless silhouettes for people, a respectful walking distance, a
  symbolic outline only for 18:21.
* **Interactivity** — keyboard/mouse with pointer lock or drag, touch joystick
  and drag-look, tap/click picking (markers, the drape, the dog, figures,
  sunlit patches, ground and rock by region), viewpoints, places & topics,
  settings (quality, resolution, shadows, volumes, reduced motion, large text,
  Arabic on/off, narration voice, auto-advance, look sensitivity).
* **Fallback** — “Read without 3D” (also offered from the intro and menu).
* **Audio** — quiet and sparse (no noise beds): gusts, birds by day, short
  insect trills at night, a rare drip, footsteps with cave reverb, a cloth
  rustle on waking, a small coin clink.

## Sources

Arabic: Tanzil Uthmani 1.1 (CC BY 3.0, verbatim, attribution shown). English:
Pickthall (1930, public domain), via Tanzil. Cross-checked on 2026-10-09
against Quran.com and AlQuran.cloud: 0 letter-level Arabic differences, 0
translation differences (18 verses). See CONTENT-SOURCES.md.

## Tests and checks

* `npm run typecheck` — clean.
* `npm run lint` (ESLint incl. the safe-DOM rules) — clean.
* `npm test` — 41 tests in 4 files, all passing:
  * Quran data: exactly 18:9–26 bundled, Tanzil notice kept, key verses
    verbatim (Arabic checked letter by letter).
  * Narrative: six chapters in the briefed order; timings, shots and
    references valid; focus verses covered; every quotation verbatim from the
    cited verses (narration, Quranic statements, 18:22 claims, timeline note);
    the time-lapse ends at exactly 309 years and waking follows it.
  * Accuracy safeguards: no number presented as certain outside the 18:22
    claims; no traditional names or dates; proposed sites only as qualified
    later sources; artistic light and time-lapse labelled.
  * World: sun rises east / culminates south / sets west; summer sunrise north
    of east; day/season averaging; seasons; cave open space; surface-nets mesh;
    **no direct sun on the sleepers in a year of days** while light does slant
    into the mouth; walking from the terrace into the chamber; respectful
    distance and the dog; the cliff not climbable; the path's grade; the city
    grows and is rebuilt; the old tree falls and a young one grows.
  * Director and settings behaviour.
* Production build (`vite build`) and the standalone single file — see the
  final report in the conversation for sizes.
* **Visual checks** in headless Chrome (muted) over CDP, driving
  `window.__app.step()` in development: intro, terrace, threshold, chamber,
  mouth view, ridge, valley; every guided chapter at key moments (city,
  path at dusk, sunrise light in the passage, chamber, split time-lapse at year
  ~90 and ~274, waking, the messenger, the changed city, the gathered people,
  18:22 claims card, 18:25–26 duration card); free timeline with compare;
  info panel; text reader; phone portrait (390×844, touch emulation, iPhone
  UA) for free mode, timeline + compare and chapter 4; WebGL disabled →
  fallback dialog → text reader.
* Performance (from `renderer.info`): desktop “high” ≈ 0.6–2.2 M triangles and
  60–250 draw calls per frame (incl. the shadow pass); phone “low” ≈ 0.2–0.6 M
  triangles and 33–84 draw calls. Fixed during testing: vegetation and terrain
  were first drawn unculled (7.5 M triangles/frame); both are now chunked.

## Known limitations

* The cave walls are soft at close range (procedural detail only, no image
  textures) and the cliff rock is procedural; the look is restrained rather than
  photographic.
* Real devices (iPhone/iPad Safari, Android) were emulated (viewport, touch,
  user agent) in desktop Chrome, not tested on hardware.
* The machine was heavily loaded by parallel sessions during development, so
  frame rates measured there are not meaningful; triangle and draw-call counts
  are reported instead.

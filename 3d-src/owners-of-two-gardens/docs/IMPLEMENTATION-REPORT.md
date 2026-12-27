# Implementation report

## Scope delivered

* A complete, separate Vite + TypeScript + three.js project at
  `owners-of-two-gardens/`, served at **`/owners-of-two-gardens/`**, following the
  structure and conventions of the sibling simulations (safe DOM UI, locale
  bundles, verified Quran data, labelled statements, procedural assets, CSP,
  standalone build).
* Five guided stages (18:32–33, 34–36, 37–41, 42–43, 44–46) with directed camera
  shots, narration, key verses (with speaker labels for the two men's words),
  and a clickable stage timeline; free first-person exploration with desktop
  and touch controls; 21 information panels; a flourishing ↔ ruined slider.
* Procedural world: two walled vineyards with trellised rows and an arbor,
  palms with dates, grain tillage, a river from a spring, raised irrigation
  channels with sluices, a footbridge, walls and gateways, dry land and hills,
  symbolic faceless figures and labourers, falling leaves and birds, a sparse
  procedural soundscape.
* A gradual ruin driven by one value: fruit first, then leaves, water, palms,
  and finally the trellises collapsing (shear), patchy barren ground and
  slumping walls/banks.

## Testing performed

* `npm run typecheck`, `npm run lint`, `npm test` (35 tests: content accuracy,
  verbatim quotations, speaker attribution, no names for the men, layout,
  collision, ruin ordering, director, settings) and `npm run build` — all pass.
* `npm run quran:verify` — 19 verses, 0 letter-level differences against
  Quran.com and AlQuran.cloud; Pickthall identical to AlQuran.cloud.
* Production build served by `vite preview`: loads under the injected
  Content-Security-Policy with no console errors; the Amiri Quran font loads;
  the guided account starts; the dev-only debug hook is absent.
* No-WebGL fallback (WebGL disabled by script injection): shows the
  explanatory screen with the parable 18:32–44 in Arabic and English.
* Standalone single-file copy (`../standalone/owners-of-two-gardens/index.html`,
  0.9 MB) built and listed in the launcher.
* In headless Chrome (Apple M1 GPU, audio muted) via the DevTools protocol:
  every stage captured at several moments; free exploration (arbor, rows,
  tillage, aerial, ruined and half-ruined states); picking and information
  panels; passage reader with Arabic; a 390×844 touch/mobile emulation
  (intro, guided, free with joystick).

## Known limitations

See the README. Not tested on physical iOS/Android devices or in Safari or
Firefox.

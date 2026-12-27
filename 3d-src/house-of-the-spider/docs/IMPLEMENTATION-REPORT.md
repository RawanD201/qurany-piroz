# Implementation report

## What was built

* A garden corner at the scale of a spider, in centimetres, with a procedural
  orb web (≈1,370 threads, a few thousand dew and glue drops depending on
  quality), spun in the real order of an orb weaver and drawn as screen-space
  silk ribbons; wind and plucks move it, and everything on it moves with it.
* A female and a male spider with IK legs that plant their feet and step in
  alternating groups; spiderlings; a fly; silk parcels; an egg sac; a curled
  leaf retreat; a falling leaf that tears the web.
* Eight guided chapters following the phrases of 29:41 and the Hevi
  commentary, free exploration that circles the web, eight viewpoints and three
  moments, the Hevi footnote in all three languages, a text version.
* English, Central Kurdish (Hevi) and Arabic (al-Muyassar), right-to-left with
  Arabic-Indic digits.

## How it was tested

* `npm run check`: TypeScript, ESLint, 61 Vitest tests — verbatim Quran text and
  phrases (Arabic, Pickthall, Hevi, al-Muyassar), quotations in every language
  checked against the cited verses, references resolvable, classifications
  (biology never quoted as Quran; the Hevi commentary only as interpretation),
  the Hevi footnote verbatim, the web's layout (anchors on real supports, the
  leaf through the first tear, the wind still at the anchors), the spinning
  plan (continuous, ends at the hub), picking, camera positions above ground,
  and the last chapter's flight through the torn hole.
* `npm run build`, and every chapter and the three free moments checked in a
  browser (English and Kurdish), including the spinning, the storm and the
  tear, the fly, the male, the young and the house at the end.

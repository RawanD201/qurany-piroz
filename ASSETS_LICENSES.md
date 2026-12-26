# Asset licences — Masjid al-Haram 3D Explorer (`/haram`)

## Summary

The 3D model and almost every texture are generated in code by this project (see
`haram-src/src/world/`). The exceptions are **photographs of the real kiswah** used for its
belt (hizam) and door curtain (sitara), and the **plan of the mosque and the buildings around
it**, derived from OpenStreetMap data — both listed below with their licences — and one
font, **Vazirmatn**, for Arabic-script text (also used by the main pages), and the **flag of
Kurdistan** in the "Made in Kurdistan" dialog. No third-party 3D models are used, and
no third-party audio except the music on the lineage page (see "Music"). The
only external code shipped to visitors is three.js.

## The flag of Kurdistan

| File in the explorer | Source | Creator | Licence | Changes made | Where used |
| --- | --- | --- | --- | --- | --- |
| `haram-src/src/assets/flag-of-kurdistan.svg` | [Flag of Kurdistan.svg](https://commons.wikimedia.org/wiki/File:Flag_of_Kurdistan.svg) (Wikimedia Commons, drawn to the [Kurdish Institute of Paris's specification](https://www.institutkurde.org/en/kurdorama/the_national_flag_of_kurdistan.php); obtained October 2026) | Unknown author | Public domain | None | The "Made in Kurdistan" dialog, opened from the sun in the sky |

## Photographs of the kiswah

All were obtained from Wikimedia Commons (October 2026), with the site owner's approval, and
processed by `haram-src/scripts/process-kiswah-photos.swift` (crop, scale, combine; WebP).

| File in the explorer | Source image | Creator | Licence | Attribution / conditions | Changes made | Where used |
| --- | --- | --- | --- | --- | --- | --- |
| `haram-src/src/assets/kiswah/weave.webp` | [Kiswah fragment, Rarities of Muslim culture (2021-07-06) 01](https://commons.wikimedia.org/wiki/File:Kiswah_fragment,_Rarities_of_Muslim_culture_(2021-07-06)_01.jpg) | Vyacheslav Kirillin | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Credit the author, link the licence, indicate changes; adaptations under the same licence | The woven letters extracted by local contrast, one repeat of the pattern sampled along its lattice (the two chevrons averaged), grayscale, 768 × 1205 (`scripts/process-kiswah-weave.py`) | The calligraphy woven into the kiswah's black silk |
| `haram-src/src/assets/kiswah/sitara.webp` | [Kiswah of the Golden Door of Kaaba - 2016](https://commons.wikimedia.org/wiki/File:Kiswah_of_the_Golden_Door_of_Kaaba_-_2016.jpg) (originally from Pixabay) | Abdullah Shakoor | CC0 1.0 (public domain) | None required; credited anyway | Cropped to the curtain, scaled to 768 × 1500 | The door curtain (sitara) texture |
| `haram-src/src/assets/kiswah/hizam-atlas.webp`, row 3 | [Kiswah, Kaaba - 7 May 2016 (cropped-01)](https://commons.wikimedia.org/wiki/File:Kiswah,_Kaaba_-_7_May_2016_(cropped-01).jpg) | Abdullah Shakoor | CC0 1.0 (public domain) | None required; credited anyway | Scaled; combined into the belt atlas | The belt's dedication panel (door wall) |
| `haram-src/src/assets/kiswah/hizam-atlas.webp`, row 1 | [Khalili Collection Hajj and Arts of Pilgrimage txt 0039a](https://commons.wikimedia.org/wiki/File:Khalili_Collection_Hajj_and_Arts_of_Pilgrimage_txt_0039a.jpg) — "Panel from the Hizam (or Belt) of the Ka'bah" | Khalili Collections | [CC BY-SA 3.0 IGO](https://creativecommons.org/licenses/by-sa/3.0/igo/) | Credit "© Khalili Collections", link the licence, indicate changes; adaptations under the same licence | Cropped to the panel, scaled, combined | Belt panels |
| `haram-src/src/assets/kiswah/hizam-atlas.webp`, row 2 | [Khalili Collection Hajj and Arts of Pilgrimage txt 0251pan](https://commons.wikimedia.org/wiki/File:Khalili_Collection_Hajj_and_Arts_of_Pilgrimage_txt_0251pan.jpg) — "Section from the Hizam (or Belt) of the Ka'bah" | Khalili Collections | [CC BY-SA 3.0 IGO](https://creativecommons.org/licenses/by-sa/3.0/igo/) | As above | Cropped, scaled, combined | Belt panels |

**ShareAlike:** because the belt atlas (`hizam-atlas.webp`) is an adaptation including CC BY-SA
images, that file is itself licensed **CC BY-SA 3.0 IGO**; likewise the weave tile
(`weave.webp`), an adaptation of a CC BY-SA 4.0 photograph, is licensed **CC BY-SA 4.0**.
A second photograph of the same fragment ("… 02.jpg", same author and licence) was used only
to measure the pattern's proportions. It cannot be treated as protected
content; anyone may reuse it under that licence. This does not affect the rest of the explorer.

**Attribution in the explorer:** the Help panel lists each photograph with a link to its source
page (and to the licence for the CC BY-SA images). Keep these credits if the files are kept.

A fifth image, "Door of the Kaaba, Makkah" (CC BY-SA 3.0), was downloaded for evaluation but
**not used**: the CC0 photograph shows the whole curtain and made it unnecessary.

## Map data

| File in the explorer | Source | Licence | Attribution / conditions | Changes made | Where used |
| --- | --- | --- | --- | --- | --- |
| `haram-src/src/data/plan-data.ts` (generated by `haram-src/scripts/osm/make-plan.py`) | [OpenStreetMap](https://www.openstreetmap.org/relation/1472531) — Masjid al-Haram and the features and buildings mapped around it, fetched through the Overpass API | [Open Database Licence (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/) | Credit "© OpenStreetMap contributors" with a link to <https://www.openstreetmap.org/copyright>; a derived database used publicly must be offered under the ODbL | Converted to metres around the Kaaba, outlines simplified and rounded, selected features only | The plan of the mosque, its gates and minarets, the Kaaba's orientation, the clock tower's position and the surrounding buildings |

**ODbL:** `plan-data.ts` is a derived database of OpenStreetMap data and is therefore available
under the **ODbL 1.0** (it is in the public repository). The 3D view built from it is a
"produced work"; its attribution is in the explorer's Help panel ("Credits"), linking to the
OpenStreetMap copyright page and the licence. Keep both if the plan is kept.

## Fonts

| File | Font | Creator | Source | Licence | Conditions | Changes made | Where used |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `haram-src/src/assets/fonts/Vazirmatn-v33.003-wght.woff2` (built into `haram/assets/`) and `fonts/vazirmatn/Vazirmatn-v33.003-wght.woff2` | Vazirmatn v33.003, variable (weights 100–900) | Saber Rastikerdar — "The Vazirmatn Project Authors" | <https://github.com/rastikerdar/vazirmatn> (tag v33.003, `fonts/webfonts/Vazirmatn[wght].woff2`) | [SIL Open Font License 1.1](https://openfontlicense.org) — no Reserved Font Name | Keep the copyright notice and licence with every copy; the font may not be sold on its own | None — the official file, renamed to carry its version | Arabic-script text (Central Kurdish, Badini, Hawrami, Arabic, Persian, Urdu) in the explorer and on the main pages, and the explorer's Arabic place names and recitations in every language. The licence and author list are served beside the main pages' copy (`fonts/vazirmatn/OFL.txt`, `AUTHORS.txt`) and kept beside the explorer's source copy (`Vazirmatn-OFL.txt`); the copyright and licence are also in the font file itself. |
| `fonts/amiri-quran/AmiriQuran-arabic-400-fontsource-5.3.0.woff2` | Amiri Quran, regular, Arabic subset | Khaled Hosny — "The Amiri Project Authors" | <https://github.com/aliftype/amiri>, as packaged by Fontsource (`@fontsource/amiri-quran` 5.3.0, `files/amiri-quran-arabic-400-normal.woff2`) | [SIL Open Font License 1.1](https://openfontlicense.org) | Keep the copyright notice and licence with every copy; the font may not be sold on its own | None — Fontsource's file, renamed to carry its version | The Qur'anic verses in the Hevi dictionary's articles (`/hevi/<root>/`, see HEVI.md), and the ﷺ sign on the line of Muhammad ﷺ (`/lineage/`, see LINEAGE.md), which Vazirmatn does not have. The licence is served beside it (`fonts/amiri-quran/OFL.txt`); the copyright and licence are also in the font file itself. |

## Music

| File | Creator | Source | Licence | Changes made | Where used |
| --- | --- | --- | --- | --- | --- |
| `lineage/audio/adam.m4a`, `abraham.m4a`, `both-ltr.m4a`, `both-rtl.m4a` | **Not known** | The soundtracks of the "From Adam to Muhammad", "From Abraham to Muhammad" and "From Adam to Muhammad and Jesus" videos, whose music comes from a reference video | **Not confirmed** | The reference's own ticks removed and whole bars repeated to fit the line's length; this project's ticks added at each birth | The lines of Muhammad ﷺ and Jesus (`/lineage/`, see LINEAGE.md) |

The owner of this music has not been identified, so there is no licence to rely on, and the owner may
ask for it to be taken down. To replace it, put a licensed track of the same length in the same files,
with a tick at each birth. To remove it, delete the files: the page then makes its ticks itself.

## Third-party components shipped to the browser

| Component | Creator | Source | Licence | Attribution required | Restrictions | Where used |
| --- | --- | --- | --- | --- | --- | --- |
| three.js r186 (`three` npm package) | three.js authors | <https://threejs.org> · <https://github.com/mrdoob/three.js> | MIT | Keep the copyright and licence notice with copies of the code | None beyond keeping the notice | The 3D engine (`haram/assets/*.js`). Its `@license` header is preserved in the built bundle, and it is credited in the explorer's Help panel. |

Build-time tools (Vite, TypeScript, ESLint, Vitest) are not shipped to visitors.

## Project-owned assets

| Asset | Owner | Where used |
| --- | --- | --- |
| Qurany Piroz app icon (`apple-touch-icon.png`, copied to `haram-src/src/assets/logo-180.png`) | Qurany Piroz | Loading screen |
| Site favicons and `logo.png` (Open Graph image) | Qurany Piroz | Page metadata |
| All procedural geometry and textures (`haram-src/src/world/*`), including the abstract corner panels of the kiswah and its plain-silk fallback, the Black Stone's fragments, Maqam Ibrahim's grille, and everything inside the Kaaba (marble, cloth, carved plaques, gilded doors and bands, the matcaps for wood and metal) | Created for Qurany Piroz | The 3D environment |

Apart from Vazirmatn (above), typography uses the visitor's system fonts. The photographs of
the inside of the Kaaba, of the Black Stone and of Maqam Ibrahim that the models follow were
used only as visual references; none of them is copied or shipped.

## External assets that were evaluated and not used

The brief asked to prefer an existing, legally reusable model of Masjid al-Haram. These were
found and assessed (October 2026):

| Asset | Creator | Source | Licence | Why it was not used |
| --- | --- | --- | --- | --- |
| "Masjid Al Haram" | farhad.Guli | [Sketchfab](https://sketchfab.com/3d-models/c3b26f8c1d424daf9343c1b7d837b32d) | CC BY 4.0 (as declared by the uploader) | Downloads require a Sketchfab account (the download API refused unauthenticated access), so it could not be obtained here; provenance of the uploaded model could not be verified. |
| "Masjid al-Haram (Great Mosque of Mecca)" | alfinann | [Sketchfab](https://sketchfab.com/3d-models/329bb58e51c94ea28382053a8d11d8d9) | CC BY 4.0 (as declared by the uploader) | ~465,000 faces — too heavy for phones; account required to download. |
| Several "Kaaba" models (e.g. by agrees_putra, Cubic_Studio, menarzuw) | various | Sketchfab | CC BY 4.0 (as declared) | Account required; unverified provenance; inconsistent proportions. |
| "Shrine" | Aidan K McLaughlin | [Poly Pizza](https://poly.pizza/m/a68qNnAC4m-) | CC BY 3.0 | Stylised low-poly object; not a faithful or respectful representation for this purpose. |

Why generated geometry was chosen instead:

- **Licensing is certain.** "CC BY" on a user-upload site is the uploader's declaration; whether
  the uploader had the right to grant it cannot be checked. Generated geometry has no such
  question.
- **Accuracy can be controlled.** The Kaaba and the features around it are built from the
  published approximate dimensions in `SOURCES.md`, instead of inheriting someone else's
  unknown approximations.
- **Performance.** The whole environment is about 100,000 triangles and needs no model download
  at all.
- **Harder to lift.** There is no ready-made model file to download (see `HARAM.md`, "Security
  and copy protection").

## Adding a third-party asset later

1. Confirm the licence on the creator's own page, and that commercial/website use is allowed
   (CC0, CC BY, or similar). "Free to download" is not a licence.
2. Add a row to the table above: name, creator, source URL, licence, required attribution,
   restrictions, and where it is used.
3. If attribution is required, also credit it in the explorer's Help panel
   (`help.creditsBody` in `haram-src/src/i18n/strings.ts`). Never hide required attribution.
4. ShareAlike (CC BY-SA) assets require derived versions of that asset to carry the same
   licence; avoid them for anything you also want to protect.

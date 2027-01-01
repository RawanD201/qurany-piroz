# Asset licences — Masjid al-Haram 3D Explorer (`/haram`)

## Summary

The 3D model and almost every texture are generated in code by this project (see
`haram-src/src/world/`). The exceptions are **photographs of the real kiswah** used for its
woven silk, its door curtain (sitara) and its dedication panel, and the **plan of the mosque and the buildings around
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
processed by `haram-src/scripts/process-kiswah-photos.swift` (crop, scale; WebP).

| File in the explorer | Source image | Creator | Licence | Attribution / conditions | Changes made | Where used |
| --- | --- | --- | --- | --- | --- | --- |
| `haram-src/src/assets/kiswah/weave.webp` | [Kiswah fragment, Rarities of Muslim culture (2021-07-06) 01](https://commons.wikimedia.org/wiki/File:Kiswah_fragment,_Rarities_of_Muslim_culture_(2021-07-06)_01.jpg) | Vyacheslav Kirillin | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Credit the author, link the licence, indicate changes; adaptations under the same licence | The woven letters extracted by local contrast, one repeat of the pattern sampled along its lattice (the two chevrons averaged), grayscale, 768 × 1205 (`scripts/process-kiswah-weave.py`) | The calligraphy woven into the kiswah's black silk |
| `haram-src/src/assets/kiswah/sitara.webp` | [Kiswah of the Golden Door of Kaaba - 2016](https://commons.wikimedia.org/wiki/File:Kiswah_of_the_Golden_Door_of_Kaaba_-_2016.jpg) (originally from Pixabay) | Abdullah Shakoor | CC0 1.0 (public domain) | None required; credited anyway | Cropped to the curtain, scaled to 768 × 1500 | The door curtain (sitara) texture |
| `haram-src/scripts/kiswah-dedication.webp`, drawn into `haram-src/src/assets/kiswah/embroidery.webp` | [Kiswah, Kaaba - 7 May 2016 (cropped-01)](https://commons.wikimedia.org/wiki/File:Kiswah,_Kaaba_-_7_May_2016_(cropped-01).jpg) | Abdullah Shakoor | CC0 1.0 (public domain) | None required; credited anyway | Cropped, scaled; placed among the pieces made for this project | The dedication panel under the belt (door wall) |

**The rest of the embroidery** (`embroidery.webp`: the belt's sixteen pieces, the verse panels, the
lanterns, the corner squares, the «الله أكبر» pieces, the edgings and the Mizab's piece) is **made for
this project** by `haram-src/scripts/make-kiswah-embroidery.sh`. The words are verses of the Quran and
short praises of Allah; their arrangement and the ornament are drawn by the script. The letters are set in *Diwan Thuluth*, a font
installed with macOS (its embedding permission is "installable"); only the finished picture is
shipped, never the font. Photographs of today's kiswah were looked at to see which words stand
where; nothing was copied from them. Two historical belt panels from the Khalili Collection
(CC BY-SA 3.0 IGO), which the first version used, are **no longer used**.

**ShareAlike:** the weave tile (`weave.webp`), an adaptation of a CC BY-SA 4.0 photograph, is itself
licensed **CC BY-SA 4.0**. A second photograph of the same fragment ("… 02.jpg", same author and
licence) was used only to measure the pattern's proportions. The tile cannot be treated as protected
content; anyone may reuse it under that licence. This does not affect the rest of the explorer.

**Attribution in the explorer:** the Help panel lists each photograph with a link to its source
page (and to the licence for the CC BY-SA image). Keep these credits if the files are kept.

A fifth image, "Door of the Kaaba, Makkah" (CC BY-SA 3.0), was downloaded for evaluation but
**not used**: the CC0 photograph shows the whole curtain and made it unnecessary.

## The night sky of seven simulations (Makkah, Madinah, Moses, Lot, the crossing of the sea, Abraham, the Night Journey)

Built by `3d-src/makkah-sixth-century/scripts/stars/build.mjs`. The two files are the same in all seven: in `src/sky/` (Makkah and Madinah), `src/env/` (the Night Journey) and `src/gfx/stars/` (the other four). Each page credits the sources in its "About" panel.

| File | Source | Licence | Changes made |
| --- | --- | --- | --- |
| `starData.ts`, stars to magnitude 6.5 | Yale Bright Star Catalogue, 5th revised edition (Hoffleit & Warren 1991, ADC V/50); colours from SIMBAD (Wenger et al. 2000, CDS, Strasbourg) | Freely distributed; credit asked for | Place, magnitude and colour only, rounded |
| `starData.ts`, stars from 6.5 to 7.4 | Gaia DR3 (ESA/Gaia/DPAC) | [CC BY-SA 3.0 IGO](https://creativecommons.org/licenses/by-sa/3.0/igo/); credit ESA/Gaia/DPAC | Turned into visual magnitudes, rounded |
| `milky-way.jpg` | Gaia DR3 flux maps (ESA/Gaia/DPAC; maps by T. Boch, CDS, Strasbourg) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) | The light of the stars fainter than G 8.5, drawn as a picture in galactic coordinates |

## Madinah (Yathrib) (`/3d/madinah-yathrib/`)

| What | Source | Licence | Changes made |
| --- | --- | --- | --- |
| The land's heights, `src/world/reliefData.ts` (made by `scripts/relief/`) | SRTM, NASA, through [Open Topo Data](https://www.opentopodata.org) | Public domain | Smoothed where the modern city has changed the ground |
| Where mountains, valleys and still-known places stand, in `src/world/map/geography.ts` | [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/); credited in the page's "About" panel | A few points each, simplified, in metres |

**Read for facts only, none of their drawing copied or traced:** "The Community of Yathrib", an exhibition map
([photograph](https://www.flickr.com/photos/noushadali/5913303905/)); [maps of the Madinah Research and Studies
Center](https://eoic.org/posts/wvncwcj); the atlases of M. S. Makki (1985) and H. Mu'nis (1987), as shown in
[M. Esmaeili's study](https://jhr.ui.ac.ir/article_29106.html);
[M. Lecker](https://www.degruyterbrill.com/document/doi/10.31826/9781463237387-001/html);
[Sirah Atlas](https://sirah-atlas.com/en/ancient-madinah); the CC0
[map of Medina in 627 CE](https://commons.wikimedia.org/wiki/File:Battle_of_the_Trench_(al-Khandaq)_map,_Medina_627_CE.svg);
[al-Samhudi](https://ablibrary.net/book_content/b/8794/131), and for the measures of the Prophet's Mosque
his *Khulasat al-Wafa*, chapter 4, in the text of [OpenITI](https://github.com/OpenITI).

## The preservation of the Qur'an (`/preservation`)

All pictures are from Wikimedia Commons; the page credits each one under «سەرچاوەکان».

| File | Source | Creator or holder | Licence | Changes made | Where used |
| --- | --- | --- | --- | --- | --- |
| `preservation/img/birmingham-today.webp` | [مقارنة مخطوط برمنغهام بالقرآن الكريم.jpg](https://commons.wikimedia.org/wiki/File:%D9%85%D9%82%D8%A7%D8%B1%D9%86%D8%A9_%D9%85%D8%AE%D8%B7%D9%88%D8%B7_%D8%A8%D8%B1%D9%85%D9%86%D8%BA%D9%87%D8%A7%D9%85_%D8%A8%D8%A7%D9%84%D9%82%D8%B1%D8%A2%D9%86_%D8%A7%D9%84%D9%83%D8%B1%D9%8A%D9%85.jpg) | Muhammad ibn Shams al-Din (user on Wikimedia Commons) | CC0 1.0 | resized, WebP | `/preservation/` |
| `preservation/img/sanaa.webp` | [Sana'a1 Stanford '07 recto.jpg](https://commons.wikimedia.org/wiki/File:Sana%27a1_Stanford_%2707_recto.jpg) | unknown scribe; published by Sadeghi's team | public domain | resized, WebP | `/preservation/` |
| `preservation/img/parisino.webp` | [Codex Parisino-petropolitanus, first leaf recto.jpg](https://commons.wikimedia.org/wiki/File:Codex_Parisino-petropolitanus%2C_first_leaf_recto.jpg) | Bibliothèque nationale de France, Gallica | public domain | resized, WebP | `/preservation/` |
| `preservation/img/mail.webp` | [Page from the Ma’il Qur’an (BL Or 2165, f.76v).jpg](https://commons.wikimedia.org/wiki/File:Page_from_the_Ma%E2%80%99il_Qur%E2%80%99an_%28BL_Or_2165%2C_f.76v%29.jpg) | British Library, Or. 2165 | public domain | resized, WebP | `/preservation/` |
| `preservation/img/topkapi.webp` | [Topkapi 92.8-93.6.png](https://commons.wikimedia.org/wiki/File:Topkapi_92.8-93.6.png) | Topkapı Palace Museum | public domain | resized, WebP | `/preservation/` |
| `preservation/img/samarkand.webp` | [Khalili Collection Islamic Art kfq 0096.jpg](https://commons.wikimedia.org/wiki/File:Khalili_Collection_Islamic_Art_kfq_0096.jpg) | Khalili Collections, KFQ 96 | [CC BY-SA 3.0 IGO](https://creativecommons.org/licenses/by-sa/3.0/igo/): the collection is named and the licence linked under the page's sources; the changed picture keeps the licence | resized, WebP | `/preservation/` |
| `preservation/img/red-dots.webp` | [Folio from a Koran (8th-9th century).jpg](https://commons.wikimedia.org/wiki/File:Folio_from_a_Koran_%288th-9th_century%29.jpg) | Freer Gallery of Art, F1930.62 | public domain | resized, WebP | `/preservation/` |
| `preservation/img/amiri.webp` | [Amiri moshaf 1.jpg](https://commons.wikimedia.org/wiki/File:Amiri_moshaf_1.jpg) | Bulaq Press, Cairo | public domain | resized, WebP | `/preservation/` |
| `preservation/img/reading.webp` | [Men reading the Koran in Umayyad Mosque, Damascus, Syria.jpg](https://commons.wikimedia.org/wiki/File:Men_reading_the_Koran_in_Umayyad_Mosque%2C_Damascus%2C_Syria.jpg) | Erik Albers | CC0 1.0 | cropped to the reader seen from behind and the shelves, resized, WebP | `/preservation/` |
| `scripts/preservation/land.json`, drawn into `preservation/index.html` | [Natural Earth 1:50m land](https://www.naturalearthdata.com/) | Natural Earth | public domain | cut to two maps and simplified by `scripts/preservation/make-land.py` | the two maps |

## How much the Torah and the Gospels have changed (`/scriptures`)

All from Wikimedia Commons, except the coastlines. The page names each under its sources.

| File | Source | Author | Licence | Changes | Used on |
|---|---|---|---|---|---|
| `scriptures/img/qumran.webp` | [Qumran.jpeg](https://commons.wikimedia.org/wiki/File:Qumran.jpeg) | Effi Schweizer | public domain | resized, WebP | `/scriptures/` |
| `scriptures/img/gap.webp` | [Codex Sangallensis 48 348.jpg](https://commons.wikimedia.org/wiki/File:Codex_Sangallensis_48_348.jpg) | Abbey Library of Saint Gall, Cod. Sang. 48 | public domain | resized, WebP | `/scriptures/` |
| `scriptures/img/comma.webp` | [Cod. Sangallensis 63 (277).jpg](https://commons.wikimedia.org/wiki/File:Cod._Sangallensis_63_%28277%29.jpg) | Abbey Library of Saint Gall, Cod. Sang. 63 | public domain | cropped to the foot of the page, resized, WebP | `/scriptures/` |
| `scriptures/img/timothy.webp` | [Cod. Sinaiticus 1 Tim 3,16.jpg](https://commons.wikimedia.org/wiki/File:Cod._Sinaiticus_1_Tim_3%2C16.jpg) | Codex Sinaiticus | public domain | converted, WebP | `/scriptures/` |
| `scriptures/img/samaritan.webp` | [Samaritan High Priest and Old Pentateuch, 1905.png](https://commons.wikimedia.org/wiki/File:Samaritan_High_Priest_and_Old_Pentateuch%2C_1905.png) | Keystone View Company | public domain | resized, WebP | `/scriptures/` |
| `scriptures/img/isaiah-fix.webp` | [1 QIsa example of cancellation marks.jpg](https://commons.wikimedia.org/wiki/File:1_QIsa_example_of_cancellation_marks.jpg) | Jb344tul (user on Wikimedia Commons) | CC0 1.0 | cropped to the lines, resized, WebP | `/scriptures/` |
| `scriptures/img/aleppo.webp` | [Aleppo Codex (Deut).jpg](https://commons.wikimedia.org/wiki/File:Aleppo_Codex_%28Deut%29.jpg) | Aleppo Codex | public domain | resized, WebP | `/scriptures/` |
| `scriptures/img/p52.webp` | [JRL19071950.jpg](https://commons.wikimedia.org/wiki/File:JRL19071950.jpg) | The John Rylands Library | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): the library is named and the licence linked under the page's sources; the changed picture keeps the licence | cropped to the papyrus, resized, WebP | `/scriptures/` |
| `scripts/scriptures/land.json` | [Natural Earth, 1:50m land](https://www.naturalearthdata.com/) | Natural Earth | public domain | cut and simplified | the two maps |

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
| `mushaf/fonts/quran.ttf` | KFGQPC Uthmanic Script HAFS, version 09 | King Fahd Glorious Quran Printing Complex | The app's `UthmanicHafs1Ver09.otf` | The Complex's own terms | Not to be modified | None: the whole file, renamed | The Quran in the books of `/mushaf/` |
| `mushaf/fonts/hevi.ttf` | Rabar_009 | Rabar | The app's `Rabar_009.ttf` | None is stated in the file | — | None: the whole file, renamed | The Kurdish in the books of `/mushaf/` |
| `mushaf/fonts/readings.ttf` | Vazirmatn, regular | Saber Rastikerdar — "The Vazirmatn Project Authors" | <https://github.com/rastikerdar/vazirmatn> | [SIL Open Font License 1.1](https://openfontlicense.org) | Keep the copyright notice and licence with every copy | Only the letters the readings use, by `scripts/mushaf/data.py` | The readings over the words in the books of `/mushaf/` |

## The bands of the reader's own mushaf (`/mushaf/`)

| File | Source | Creator | Licence | Changes made | Where used |
| --- | --- | --- | --- | --- | --- |
| `mushaf/data/arabesque.png` | The app's `surah_frame.png`, the band over a surah in the printed Madinah mushaf | King Fahd Glorious Quran Printing Complex | The Complex's own terms | Laid on white | The blue band, and the two arabesque page frames |
| `mushaf/data/band-{cream,night,green,sepia,teal}.png` | The app's `surah_frame_*.png` | The same engraving, recoloured for the app | As above | Laid on white | The other five bands of that pattern |

The three جامانە bands are the app's own drawings (`mushaf/book/art.js`).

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
| All procedural geometry and textures (`haram-src/src/world/*`), including the kiswah's embroidery and its plain stand-in, the mosque's façades, gates, minarets, the Mas'a with Safa and Marwah, the miqats, the pilgrim and the cloths of ihram, the Black Stone's fragments, Maqam Ibrahim's grille, and everything inside the Kaaba (marble, cloth, carved plaques, gilded doors and bands, the matcaps for wood and metal) | Created for Qurany Piroz | The 3D environment |

Apart from Vazirmatn (above), typography uses the visitor's system fonts. The photographs of
the inside of the Kaaba, the Black Stone, Maqam Ibrahim, the kiswah, the gates, the Mas'a, the
minarets, the clock tower and the miqats that the models follow were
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
- **Performance.** The environment needs no model download at all, and its detail follows the
  device's quality tier.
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

# The line of Muhammad ﷺ (/lineage/)

The home page's "ڕەچەڵەکی موحەممەد (د.خ)" card, after the photo album, opens an interactive line of
the Prophet's lineage, drawn generation by generation, as Ibn Ishaq recorded it (through Ibn Hisham).
It is the same picture as the "From Adam to Muhammad" and "From Abraham to Muhammad" videos, drawn
live in the browser so it can be played, paused, scrubbed and tapped.

## Files

- `lineage/index.html`: the page. It holds the layout, the page's words in three languages, and the
  player: play and pause, previous and next generation, speed (1×, 1.5×, 2×, 0.5×), a timeline
  coloured by era, the card for a tapped person, and the list of every generation beside the line
  (below it on a phone).
- `lineage/data.js` (`window.QPLineageData`): the people, the captions and every reference. The main
  chain (`GEN`) has 50 generations, Adam to Muhammad ﷺ. `EXTRA` holds the brothers and the other
  lines, `INFO` the notes on the main line, and `CAPTIONS` the captions drawn over the line. Each one
  carries its references, which `cite()` writes out in the reader's language. Quran references link
  to `/ayat/<surah>/<ayah>`. `build('adam' | 'abraham')` makes either version.
- `lineage/engine.js` (`window.QPLineageEngine`): draws the line at any moment on a canvas. The
  timeline, the births, and where every line runs are worked out once, when the engine is made
  (about 60 ms on a laptop). After that, drawing a moment takes about 1 ms. The "other sons and
  daughters" lines are random, but from a fixed seed, so the picture is the same on every visit. It
  also records what was drawn where, so a tap can find the person under it.

## Behaviour

- **Versions:** `?from=abraham` starts the line at Abraham (31 generations), as in the second video.
  The two tabs in the header switch between the versions. The Abraham version leaves out what is
  only about the line from Adam (the Bukhari 3557 note), as its video does.
- **Links:** `#12` opens on generation 12 with its card. Choosing a generation from the list or on
  the line puts its number in the address, so the link can be shared.
- **Tapping:** a tap on a name or a node pauses the line and opens that person's card: the
  generation number ("~" where the names are disputed), the Arabic name, whose son or daughter they
  are, the notes, and the sources. A tap anywhere else plays or pauses.
- **Keys:** Space plays or pauses, the arrow keys move a generation (in the reading direction), and
  Escape closes the card. On the timeline, the arrows, Page Up/Down, Home and End move by
  generation.
- **Sound:** a short glassy tick at each birth on the main line, and a chime at the last one, as in
  the videos. It is made in the browser (Web Audio), so nothing is downloaded. The sound button
  turns it off, and the choice is kept (`localStorage` key `qp-lineage-sound`).
- **Languages:** Central Kurdish, Arabic and English. The home page passes `?lang=` the same way as
  for the album and the 3D simulations. Opened directly, the page uses the language last picked on
  the site, or Kurdish.
- **No dates:** the sources give no years. The length of each line only sets the drawing's pace.
  The one time reference is "~1400 years ago", at Muhammad ﷺ.
- **Honorifics:** as in the videos, each prophet's name carries an honorific: (PBUH) in English,
  (عليه السلام) in Arabic, or (عليهما السلام) for two named together, and (د.خ) in Kurdish.
  Muhammad keeps ﷺ.
  - **Who:** `PROPHETS` in `data.js` lists them: Adam, Noah, Abraham, Ishmael, Isaac and Jacob.
  - **Where:** their names get it wherever they are shown: on the line, in the card, in the list and
    in the tabs.
  - **Small form:** in strings, `\u0001…\u0002` marks an honorific drawn smaller than the name. The
    engine draws it on the canvas, and `rich()` writes it into the page.
  - **Inline form:** notes and captions carry it inline at full size.
  - **Not inside quotations:** none is added inside a Quran or hadith quotation, or in a caption that
    renders one.
  - **Enoch:** not marked, because Ibn Ishaq only says "so they claim" that he is Idris.
  - **Phones:** the English tab labels are the longest, so on a phone they drop their numbers and the
    logo to fit.

## Sources

The full notes behind every name, caption and edition are in "From Adam to Muhammad - Sources.md",
which was made with the videos and is kept with them, outside this repository. In short:

- **The main chain:** Ibn Hisham, *al-Sira al-Nabawiyya*, ed. al-Saqqa, al-Abyari and Shalabi,
  vol. 1 (from 1:1–5).
- **Adam to Abraham:** also Genesis 5 and 11 (Masoretic text). al-Tabari's second Kenan is noted
  but not counted.
- **Ishmael to Adnan:** marked as disputed, with a dashed line, "~" numbers, and a dotted line
  through Kedar (al-Tabari, Leiden I, 1112–23; Ibn Sa'd 1:48).
- **Adnan to Muhammad ﷺ:** agreed by the genealogists (Zad al-Ma'ad 1:53; al-Isti'ab 1:25–26;
  al-Bidaya 3:360).
- **Hadith numbering:** Fu'ad Abd al-Baqi for Bukhari and Muslim, and al-Risala for Musnad Ahmad.

The Kurdish wording follows the videos, including «من نزای ئیبراهیمی باوکمم» and
«پەروەردگارمان، ...».

## Fonts

Arabic script uses Vazirmatn, the site's font. Vazirmatn has no ﷺ (U+FDFA), so the page declares
Amiri Quran (already in `fonts/amiri-quran/`) as `QPSalawat` for that one character. English text
on the line uses Helvetica Neue/Arial, with Georgia for the captions. See ASSETS_LICENSES.md.

## Headers

`vercel.json` gives `/lineage/` the same security headers as `/album/` and `/hevi/`. The scripts
are loaded with `?v=` (currently `20261206b`). Bump it in `lineage/index.html` whenever `data.js`
or `engine.js` changes.

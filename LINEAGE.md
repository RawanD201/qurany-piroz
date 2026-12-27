# The lines of Muhammad ﷺ and Jesus (/lineage/)

The home page's "ڕەچەڵەکی موحەممەد (د.خ) و عیسا (د.خ)" button, after the photo album, opens an
interactive lineage, drawn generation by generation: one trunk from Adam to Abraham, then two lines
side by side, through Ishmael to Muhammad ﷺ and through Isaac to Jesus, as Ibn Ishaq (through Ibn
Hisham and al-Tabari) and al-Tabari recorded them. It is the same picture as the "From Adam to
Muhammad and Jesus" video, and as the earlier "From Adam to Muhammad" and "From Abraham to Muhammad"
videos, drawn live in the browser so it can be played, paused, scrubbed and tapped.

## Files

- `lineage/index.html`: the page. It holds the layout, the page's words in three languages, and the
  player: play and pause, previous and next generation, speed (1×, 1.5×, 2×, 0.5×), the music, a
  timeline coloured by era, the card for a tapped person, and the list of every generation beside
  the line (below it on a phone).
- `lineage/data.js` (`window.QPLineageData`): the people, the captions and every reference. The main
  chain (`GEN`) has 50 generations, Adam to Muhammad ﷺ. `EXTRA` holds the brothers and the other
  lines, `INFO` the notes on the main line, and `CAPTIONS` the captions drawn over the line. Each one
  carries its references, which `cite()` writes out in the reader's language. Quran references link
  to `/ayat/<surah>/<ayah>`. `build('both' | 'adam' | 'abraham')` makes each version. What only the
  two-line version has is in `GEN_J` (Jesus's 32 generations after Abraham, numbered 21 to 52),
  `INFO_J`, `EXTRA_J`, `CAPTIONS_BOTH` and `T_BOTH` (the births on Muhammad's side, in seconds).
- `lineage/engine.js` (`window.QPLineageEngine`): draws the line at any moment on a canvas. The
  timeline, the births, and where every line runs are worked out once, when the engine is made
  (about 60 ms on a laptop). After that, drawing a moment takes about 1 ms. The "other sons and
  daughters" lines are random, but from a fixed seed, so the picture is the same on every visit. It
  also records what was drawn where, so a tap can find the person under it. It draws one column, or
  two when the data has `J`. `MAIN` lists the people of the lines (Muhammad's, then Jesus's), and
  `STEPS` the same people in the order they are born, which is what "next" and "previous" follow.
- `lineage/audio/`: the soundtracks of the videos, one for each version. See "Sound".

## Behaviour

- **Versions:** the two lines side by side are the default. `?from=adam` shows Muhammad's ﷺ line
  alone (50 generations), and `?from=abraham` starts it at Abraham (31). The three tabs in the
  header switch between them. The Abraham version leaves out what is only about the line from Adam
  (the Bukhari 3557 note), as its video does.
- **Two lines:** Muhammad's column is on the side where reading starts, as in the videos: left in
  English, right in Kurdish and Arabic. The timeline has two lanes after Abraham, Muhammad's above
  and Jesus's below. The list shows one line at a time after Abraham, with a switch that follows the
  person picked.
- **Links:** `#12` opens on generation 12 with its card, and `#j33` on generation 33 of Jesus's line.
  Choosing a generation from the list or on the line puts it in the address, so the link can be
  shared.
- **Tapping:** a tap on a name or a node pauses the line and opens that person's card: the
  generation number ("~" where the names are disputed), the Arabic name, whose son or daughter they
  are, the notes, and the sources. A tap anywhere else plays or pauses.
- **Keys:** Space plays or pauses, the arrow keys move a generation (in the reading direction), and
  Escape closes the card. On the timeline, the arrows, Page Up/Down, Home and End move by
  generation.
- **Sound:** the soundtrack of the video of the same version: the music, with a glassy tick at each
  birth. The page's timeline is the video's, so they run together: second 40 of the page is second
  40 of the file.
  - **Files:** `adam.m4a`, `abraham.m4a`, and `both-ltr.m4a` (English) and `both-rtl.m4a` (Kurdish
    and Arabic), which differ only in the side each column's ticks lean to. If a video's timing ever
    changes, its file and the times in `data.js` have to change together.
  - **Loading:** a file (1.4 to 2 MB) is downloaded only when the line is played with the sound on.
  - **Without the music:** until the file can play, or if it cannot, the page makes the ticks itself
    (Web Audio). Jesus's line ticks a fifth lower and a little softer, as in the video.
  - **The button:** it turns the music and the ticks off together, and the choice is kept
    (`localStorage` key `qp-lineage-sound`).
  - **Rights:** the owner of the music is not known. See ASSETS_LICENSES.md.
- **Languages:** Central Kurdish, Arabic and English. The home page passes `?lang=` the same way as
  for the album and the 3D simulations. Opened directly, the page uses the language last picked on
  the site, or Kurdish.
- **No dates:** the sources give no years. The length of each line only sets the drawing's pace.
  The one time reference is "~1400 years ago", at Muhammad ﷺ.
- **Honorifics:** as in the videos, each prophet's name carries an honorific: (PBUH) in English,
  (عليه السلام) in Arabic, or (عليهما السلام) for two named together, and (د.خ) in Kurdish.
  Muhammad keeps ﷺ.
  - **Who:** `PROPHETS` in `data.js` lists them: Adam, Noah, Abraham, Ishmael, Isaac, Jacob,
    Joseph, Moses, Aaron, David, Solomon and Jesus.
  - **Where:** their names get it wherever they are shown: on the line, in the card, in the list and
    in the tabs.
  - **Small form:** in strings, `\u0001…\u0002` marks an honorific drawn smaller than the name. The
    engine draws it on the canvas, and `rich()` writes it into the page.
  - **Inline form:** notes and captions carry it inline at full size.
  - **Not inside quotations:** none is added inside a Quran or hadith quotation, or in a caption that
    renders one.
  - **Enoch:** not marked, because Ibn Ishaq only says "so they claim" that he is Idris.
  - **Mary and Imran:** not marked, as in the video.
  - **Phones:** the three tab labels drop their numbers and take two lines, so that all three fit.

## Sources

The full notes behind every name, caption and edition are in "From Adam to Muhammad - Sources.md"
and "From Adam to Muhammad and Jesus - Sources.md", which were made with the videos and are kept with
them, outside this repository. In short:

- **The main chain:** Ibn Hisham, *al-Sira al-Nabawiyya*, ed. al-Saqqa, al-Abyari and Shalabi,
  vol. 1 (from 1:1–5).
- **Adam to Abraham:** also Genesis 5 and 11 (Masoretic text). al-Tabari's second Kenan is noted
  but not counted.
- **Ishmael to Adnan:** marked as disputed, with a dashed line, "~" numbers, and a dotted line
  through Kedar (al-Tabari, Leiden I, 1112–23; Ibn Sa'd 1:48).
- **Adnan to Muhammad ﷺ:** agreed by the genealogists (Zad al-Ma'ad 1:53; al-Isti'ab 1:25–26;
  al-Bidaya 3:360).
- **Isaac to David:** al-Tabari, Leiden I, 559, with no chain of narrators. The names are those of
  Ruth 4:18–22.
- **Solomon to Josiah:** Ibn Ishaq's list in al-Tabari, Leiden I, 712, the same as 1 Chronicles 3.
  Matthew 1 skips three kings, and Luke 3 goes through Nathan (a dotted line).
- **Imran to Jesus:** the same list leaps some six centuries from Josiah to Imran, so that stretch is
  dashed and the numbers are "~". Another chain, in Ibn Asakir, follows Matthew (al-Bidaya 2:418).
- **Hadith numbering:** Fu'ad Abd al-Baqi for Bukhari and Muslim, and al-Risala for Musnad Ahmad.

The Kurdish wording follows the videos, including «من نزای ئیبراهیمی باوکمم» and
«پەروەردگارمان، ...».

## Fonts

Arabic script uses Vazirmatn, the site's font. Vazirmatn has no ﷺ (U+FDFA), so the page declares
Amiri Quran (already in `fonts/amiri-quran/`) as `QPSalawat` for that one character. English text
on the line uses Helvetica Neue/Arial, with Georgia for the captions. See ASSETS_LICENSES.md.

## Headers

`vercel.json` gives `/lineage/` the same security headers as `/album/` and `/hevi/`. The scripts
are loaded with `?v=` (currently `20261226a`). Bump it in `lineage/index.html` whenever `data.js`
or `engine.js` changes.

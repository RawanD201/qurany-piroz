# Content and sources

## Primary source

The narrative follows the Quran, Surah An-Naml 27:20–44. Bundled passages
(31 verses):

| Surah | Verses | Used for |
| --- | --- | --- |
| An-Naml (27) | 15–19 | Context: knowledge given to David and Solomon; "taught the language of birds" (27:16); his hosts of jinn, humankind and birds (27:17) |
| An-Naml (27) | 20–28 | Solomon reviews the birds; the hoopoe's absence; its report from Sheba (27:22–26); "We shall see…" and the letter (27:27–28) |
| An-Naml (27) | 29–31 | The Queen receives the letter; its opening and message |
| An-Naml (27) | 32–35 | The consultation; the chieftains' answer; her reasoning; the present |
| An-Naml (27) | 36–37 | Solomon declines the present and sends the envoy back |
| An-Naml (27) | 38–41 | The request for the throne; the offer of a stalwart of the jinn; "one with whom was knowledge of the Scripture"; the throne set in his presence; Solomon's thanks; the disguise |
| An-Naml (27) | 42–43 | "Is thy throne like this?" — "(It is) as though it were the very one." |
| An-Naml (27) | 44 | The hall of glass; her statement |
| Saba' (34) | 15 | The two gardens of Sheba (used only for the gardens, labelled as describing Sheba in general) |

### Arabic text

Tanzil Quran Text (Uthmani, version 1.1, with pause marks, sajdah and
rub-el-hizb signs), reproduced **verbatim** from https://tanzil.net under the
Creative Commons Attribution 3.0 licence and Tanzil's terms (no changes
allowed; source and link must be shown). The Tanzil copyright block is stored
in `src/content/quran/data/quran-uthmani.json`, and the attribution with a link
is shown with every verse list in the app.

**Verification** (`npm run quran:verify`, run on 2026-10-09): all 31 verses
were compared with the Quran.com API (`text_uthmani`) and AlQuran.cloud
(`quran-uthmani`). After removing diacritics, pause marks and annotation signs
and normalising the two encodings of hamza — **0 letter-level differences**
against both sources (38 source comparisons differ only in optional marks or
encoding — informational). All 31 translated verses matched the AlQuran.cloud
copy of Pickthall exactly.

### Translation

M. M. Pickthall, *The Meaning of the Glorious Koran* (first published 1930),
from the Tanzil translation file `en.pickthall`. The 1930 translation is in the
public domain in the United States and in countries with a term of life + 70
years or less (the translator died in 1936). Tanzil distributes its translation
files for non-commercial use; this project is educational and non-commercial.
The app always labels the translation and states that a translation conveys
meaning and cannot replace the Arabic text. Where Pickthall adds words in
brackets (for example "(Solomon) said" in 27:44, where the Arabic has only
"he said"), the panels say so.

## Narration policy

* Narration is in the narrator's own words, summarises the verses and gives
  references. It is **not** a translation and is labelled "Narrator".
* No dialogue is invented for Solomon, the Queen, the hoopoe, the chieftains,
  the envoys or anyone else. Where the Quran reports speech, the narration
  paraphrases it with a reference or quotes Pickthall **verbatim** in double
  quotation marks; `tests/content.test.ts` checks every quotation against the
  cited verses.
* The hoopoe's report, the letter and the Queen's statement are presented as
  passage cards showing the verses themselves.
* The optional device voice reads only the narrator text — never verses.

## Classification of statements

* **Quranic statement** — stated in the Quran; always with verse references
  (enforced by tests).
* **Interpretation** — e.g. the meaning of *ṣarḥ*, *mumarrad* and *qawārīr*;
  that water lay beneath the glass; why the letter was called noble; the purpose
  of the present; what was changed in the disguise; "with Solomon" as submitting
  alongside him; the bracketed "(Solomon)" in Pickthall.
* **Tradition & history** — the name **Bilqis** (later Muslim tradition) and
  **Makeda** (Ethiopian tradition); the queen of Sheba in the Bible (1 Kings 10;
  2 Chronicles 9); the identification of Sheba with the Sabaean kingdom of Yemen
  and Ma'rib; Sabaean temples and their popular names; Sabaean deities; the
  placing of Solomon's court in Jerusalem; the name Asaf son of Barkhiya for the
  one with knowledge of the Scripture; Biblical descriptions of cedar and an
  ivory throne. Always marked as not stated in the Quran. A test checks that
  "Bilqis" and "Makeda" never appear in narration or in a Quranic statement.
* **Artistic reconstruction** — everything made for the experience.

## The Queen's name

The title and narration call her "the Queen of Sheba" / "the Queen". The Quran
calls her "a woman ruling over them" (27:23) and names her country Sheba
(27:22). "Bilqis" appears only in panels labelled *Tradition & history*, in the
intro notice and the About text, always qualified as a later identification.

## The throne's transfer

The Quran states that the one with knowledge of the Scripture offered to bring
the throne "before thy gaze returneth unto thee" and that Solomon "saw it set in
his presence" (27:40). It describes no mechanism. The experience shows only a
soft column of light and a fade, and says in the narration and the panel that
this marks the moment and explains nothing. A test checks that no technology or
mechanism is claimed.

## What is an artistic reconstruction

* Both places: landscape, city, gardens, palaces, halls, materials and
  decoration; the dais, canopy, sun-disc relief, ibex and palmette friezes; the
  sun terrace, altar and stele.
* The throne's form, gilding, cushions and gems; the changes of the disguise.
* All people, their number, clothing and movements; the Queen's appearance and
  gestures (including gathering her hem, shown modestly); the envoys, the
  chests and camels; the birds assembled in the courtyard.
* The light figure that stands for Solomon.
* The hoopoe's flights and perches; the letter's form (a sealed scroll).
* The hall of glass beyond its smooth glass floor: its size, walls, columns,
  open roof and light; the gleam.
* Times of day (the Quran gives none for these scenes) and all sounds.

## Depiction and respect

* Prophet Solomon is not depicted: a featureless figure of light stands for him,
  explained in the intro, the panel and the About text as an artistic
  convention, not a claim that he emitted light.
* The jinn and "the one with knowledge of the Scripture" are not depicted.
* People are featureless silhouettes; the Queen is a stylised figure whose face
  is a plain, featureless surface framed by a veil.
* No music; restrained effects; camera moves become gentle with "Reduce motion".

## Reviewing content

* UI strings: `src/content/locales/en/ui.ts`
* Narration: `src/content/locales/en/chapters.ts`
* Information panels: `src/content/locales/en/hotspots.ts`
* Passage titles, places, viewpoints, labels: `src/content/locales/en/index.ts`
* Kurdish and Arabic: the same files under `src/content/locales/ckb/` and
  `src/content/locales/ar/` (see "Kurdish and Arabic" below)
* Scene timing, camera shots, events and references: `src/narrative/chapters.ts`

## Kurdish and Arabic

* **Kurdish (ckb):** verses in the Hevi translation (وەرگێڕانی هێڤی) by Aland
  Kawa Ali Ahmad, used with the translator's permission. Narration and panels
  follow Hevi's terms: سولەیمان، داوود، هودهود، شاژن، بەرزەتەخت (throne),
  پیاوماقوڵان (al-malaʾ), نووسراو / نامە (letter), کۆشکی هەوابڕ (aṣ-ṣarḥ),
  شووشە (glass), ئاوکۆ (pool), عیفریت، جن. The country is شەبا (Hevi's name for
  surah 34 and in its notes); the verses themselves read سەبەئ. Quotations in
  «…» are verbatim Hevi; other quoted words use ”…“.
* **Arabic (ar):** the verse itself, with al-Tafsir al-Muyassar labelled
  «التفسير الميسر:» as tafsir (explanation), never as a translation; where it
  explains several verses together it is shown once, after the last of them.
  Quotations in ﴿…﴾ are checked against the Tanzil Simple text.
* Statements *about* Pickthall's wording (the bracketed "(Solomon)" in 27:42 and
  27:44) are kept as plain facts about the English translation, without quotation.
* References read `(النمل: ٤٤)`, `(سبإ: ١٥)`; Bible references are written in
  words with Arabic-Indic numbers (یەکەمی پاشایان ١٠ / سفر الملوك الأول ١٠).


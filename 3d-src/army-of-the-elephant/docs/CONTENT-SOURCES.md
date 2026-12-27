# Content and sources

## Primary source: Surah Al-Fil (105:1–5)

| Verse | Pickthall (1930) | Used for |
| --- | --- | --- |
| 105:1 | Hast thou not seen how thy Lord dealt with the owners of the Elephant? | The question that frames the account; "the owners of the Elephant" (chapters 1, 2, 7) |
| 105:2 | Did He not bring their stratagem to naught, | The army's plan comes to nothing (chapter 3) |
| 105:3 | And send against them swarms of flying creatures, | Birds in flocks (chapter 4) |
| 105:4 | Which pelted them with stones of baked clay, | The stones (chapter 5) |
| 105:5 | And made them like green crops devoured (by cattle)? | The aftermath (chapter 6) |

The surah is shown in full (Arabic with the basmala, translation, reference) from
the **Surah Al-Fil** button, and verse by verse in the key-verse cards.

## Related verses (context only)

| Reference | Used for |
| --- | --- |
| Al-Baqarah 2:125–127 | The House "a resort for mankind and sanctuary"; Abraham and Ishmael raise its foundations |
| Al 'Imran 3:96–97 | "the first Sanctuary appointed for mankind" at Becca; "whosoever entereth it is safe" |
| Al-Ma'idah 5:97 | "the Ka'bah, the Sacred House" |
| Ibrahim 14:37 | "an uncultivable valley near unto Thy holy House" |
| Quraysh 106:1–4 | "the Lord of this House"; read with Al-Fil by many commentators (labelled *interpretation*) |

### Arabic text

Tanzil Quran Text (Uthmani, version 1.1, with pause marks, sajdah and
rub-el-hizb signs), reproduced **verbatim** from https://tanzil.net under the
Creative Commons Attribution 3.0 licence and Tanzil's terms (no changes allowed;
source and link must be shown). The Tanzil copyright block is stored in
`src/content/quran/data/quran-uthmani.json`; the attribution with a link is shown
with every verse list in the app.

**Basmala.** Tanzil's text files prefix verse 1 of every surah except 1 and 9
with the basmala, which is not counted as part of that verse (it is numbered
only in Al-Fatiha). `scripts/fetch-quran-data.mjs` removes this prefix from
105:1 and 106:1 — checking that it is exactly the expected sequence — and
stores the basmala once in the metadata; the app shows it as the opening line of
the surah. The verse text is otherwise unchanged. This matches Quran.com, which
also does not include the basmala in verse 1.

**Verification** (`npm run quran:verify`, run on 2026-10-09): all 16 bundled
verses were compared with the Quran.com API (`text_uthmani`) and AlQuran.cloud
(`quran-uthmani`, whose basmala prefix on verse 1 is allowed for). After
removing diacritics, pause marks and annotation signs: **0 letter-level
differences** against both sources. 23 comparisons differ only in optional marks
or their encoding (informational). The bundled Pickthall text matched
AlQuran.cloud's `en.pickthall` for all 16 verses (**0 differences**).

### Translation

M. M. Pickthall, *The Meaning of the Glorious Koran* (first published 1930),
from the Tanzil translation file `en.pickthall`. The 1930 translation is in the
public domain in the United States and in countries with a term of life + 70
years or less (the translator died in 1936). Tanzil distributes its translation
files for non-commercial use; this project is educational and non-commercial.
Narration never presents its own wording as a translation: text in double
quotation marks is verbatim Pickthall and always carries a reference (checked by
`tests/content.test.ts`).

### Kurdish and Arabic texts

* **Kurdish (ckb):** the Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali
  Ahmad, read from the translator's database (`E_Hevi.db`, table `Ayats`,
  column `hevi`) and used with his permission (`ckb.hevi.json`). Kurdish
  narration quotes Hevi verbatim inside «…»; the tests check every quotation
  against the cited verses. Hevi's text of 105:1 and 106:1 has no basmala,
  matching the Uthmani text above.
* **Arabic (ar):** the verse itself, with al-Tafsir al-Muyassar (King Fahd
  Glorious Quran Printing Complex; Tanzil file `ar.muyassar`) shown under the
  label «التفسير الميسر:» as an explanation, never as a translation
  (`ar.muyassar.json`). al-Muyassar explains 105:3–4 and 106:1–2 together; the
  shared explanation is shown once, after the last verse of the group. Note that
  al-Muyassar on 105:1 itself names Abraha — this appears only inside the
  labelled tafsir, never in a statement labelled *Quran*. Arabic narration
  quotes the Quran inside ﴿…﴾ in Tanzil's Simple spelling (`ar.simple.json`,
  used only by the tests).
* All three files are generated for exactly the bundled verses by
  `scripts/fetch-locale-quran.mjs`.

## How statements are labelled

| Label | Meaning | Examples |
| --- | --- | --- |
| **Quran** | Stated in the Quran, always with references | "the owners of the Elephant" (105:1); stones of baked clay (105:4) |
| **Interpretation** | How commentators explain the words | *abābīl* = in flocks, group after group; *sijjīl* = baked or hardened clay; *ʿaṣf maʾkūl* = eaten, scattered straw or leaves; reading Al-Fil with Quraysh |
| **Traditional account** | Later historical sources, not the Quran | Abraha and his expedition; the Year of the Elephant (c. 570 CE); the elephant Mahmud and its kneeling; Abd al-Muttalib; the Makkans withdrawing to the mountains; al-Mughammis and the valley of Muhassir; the birds coming from the sea, three stones each |
| **Artistic reconstruction** | Made for this simulation | The landscape and distances, the House's size and covering, the dwellings, the army's numbers, dress and formation, nine elephants, the kind, number and flight of the birds, the size and fall of the stones, the times of day, all effects and sounds |

The traditional identification is kept separate from the Quranic text
throughout: a test fails if any mention of Abraha, the Year of the Elephant,
Mahmud, al-Mughammis, Muhassir or 570 appears in a statement labelled *Quran*,
or appears in narration or interface text without being qualified as a
traditional/historical claim — in English, Kurdish and Arabic.

## Later historical sources referred to

The traditional account is summarised (never quoted at length) from the early
Muslim historical literature — principally Ibn Ishaq's biography of the Prophet
(as transmitted by Ibn Hisham, and in A. Guillaume's English translation, *The
Life of Muhammad*, 1955) and the commentators who rely on it. Points used, all
labelled *traditional account*:

* Abraha al-Ashram, the Abyssinian (Aksumite) ruler of Yemen, built a church in
  San'a and set out to destroy the Ka'bah, bringing one or more elephants.
* The army camped at al-Mughammis near Makkah and seized livestock, including
  camels of Abd al-Muttalib, who went to Abraha to ask for them and entrusted
  the House to its Lord; the Quraysh withdrew to the mountains.
* The leading elephant, named Mahmud, knelt when turned towards Makkah.
* Birds came from the sea, each carrying three stones; the army fled, many died,
  and Abraha died after turning back.
* The event happened in the year of the Prophet's birth, the Year of the
  Elephant, conventionally about 570 CE.
* Many associate the place of the event with the valley of Muhassir between
  Muzdalifah and Mina.

Modern scholarship (e.g. on the South Arabian inscriptions of Abraha, such as
the Murayghan inscription dated to 552 CE) discusses an earlier date; the app
says only that the date is debated and claims no certainty.

**What is deliberately not claimed:** the number of soldiers, elephants or
birds; the species of bird; the size, colour or material analysis of the stones;
how they struck; flight paths; the exact location; the House's exact form in the
sixth century.

## Depiction and respect

* The Prophet is never depicted, and no named person (Abraha, Abd al-Muttalib)
  is represented by any figure.
* People are faceless, distant silhouettes.
* The Sacred House is a plain cube under a plain dark covering — no inscriptions,
  ornament or door — and cannot be damaged, entered or altered; there is no
  destructive gameplay of any kind.
* The army's end is shown from a distance without injury, blood or close-ups;
  the fallen settle into the dust. No voices, cries or music are used.

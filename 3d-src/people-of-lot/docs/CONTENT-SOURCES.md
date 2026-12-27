# Content and sources

## Primary source

The narrative follows the Quran. Bundled passages (109 verses):

| Surah | Verses | Used for |
| --- | --- | --- |
| Al-A'raf (7) | 80–84 | Lot's reproach; the people's reply ("turn them out of your township"); rescue of his household except his wife; the rain upon them |
| Hud (11) | 69–83 | The messengers with Abraham; Abraham pleads; the messengers come to Lot, his distress (11:77); the people come hurrying (11:78); "travel with thy people in a part of the night … save thy wife … their tryst is the morning" (11:81); overturned, stones of clay (11:82–83) |
| Al-Hijr (15) | 51–77 | Abraham's guests; "folk unknown" (15:62); travel by night, follow their backs, let none turn round (15:65); the people of the city came rejoicing (15:67); the Cry at sunrise (15:73); overturned, stones (15:74); "upon a road still uneffaced" (15:76) |
| Al-Anbiya (21) | 74–75 | Judgment and knowledge given to Lot; brought into mercy |
| Ash-Shu'ara (26) | 160–175 | Lot's call ("their brother Lot"); the threat of expulsion; his prayer; saved with his household except an old woman; the rain; a portent |
| An-Naml (27) | 54–58 | The reproach, the reply, the rescue, the rain |
| Al-'Ankabut (29) | 28–35 | Waylaying travellers and wrongdoing in their meetings (29:29); the messengers with Abraham and with Lot; a fury from the sky (29:34); a clear sign (29:35) |
| As-Saffat (37) | 133–138 | Lot among the messengers; "ye verily pass by (the ruin of) them" |
| Adh-Dhariyat (51) | 24–37 | Abraham's honoured guests; stones of clay, marked; one household of believers (51:36); a portent |
| An-Najm (53) | 53–54 | Al-Mu'tafikah (for the identification note) |
| Al-Qamar (54) | 33–39 | Rescue "in the last watch of the night" (54:34); a storm of stones; "We blinded their eyes" (54:37); "early in the morning" (54:38) |
| At-Tahrim (66) | 10 | The wife of Lot as an example |
| Al-Haqqah (69) | 9 | The overturned communities (for the identification note) |

### Arabic text

Tanzil Quran Text (Uthmani, version 1.1, with pause marks, sajdah and
rub-el-hizb signs), reproduced **verbatim** from https://tanzil.net under the
Creative Commons Attribution 3.0 licence and Tanzil's terms (no changes
allowed; source and link must be shown). The Tanzil copyright block is stored
in `src/content/quran/data/quran-uthmani.json`, and the attribution with a link
is shown with every verse list in the app.

**Verification** (`npm run quran:verify`, run on 2026-10-09): all 109 verses
were compared with the Quran.com API (`text_uthmani`) and AlQuran.cloud
(`quran-uthmani`). After removing diacritics, pause marks and annotation signs
and normalising the two encodings of hamza — **0 letter-level differences**
against both sources. 106 verses differ only in optional marks or encoding
(informational). One verse (66:10) was first flagged because AlQuran.cloud adds
an optional small low meem (U+06ED, an iqlab recitation mark) which Unicode
normalisation moved between the tatweel and the hamza; the verifier's
normalisation was corrected to allow for it — the letters are identical, and
Quran.com matches the bundled text exactly.

### Translation

M. M. Pickthall, *The Meaning of the Glorious Koran* (first published 1930),
from the Tanzil translation file `en.pickthall`. The 1930 translation is in the
public domain in the United States (works published in 1930 entered the US
public domain on 1 January 2026) and in countries with a term of life + 70
years or less (the translator died in 1936). Tanzil distributes its translation
files for non-commercial use; this project is educational and non-commercial.
All 109 translated verses matched the AlQuran.cloud copy of the same
translation exactly.

The app always labels the translation and states that a translation conveys
meaning and cannot replace the Arabic text. No AI-generated paraphrase is
presented as a translation. Where Pickthall's rendering differs notably from
the literal Arabic, the information panel says so (for example 11:82 *ja'alna
'aliyaha safilaha* — literally "We made its highest part its lowest" —
rendered by Pickthall as "We overthrew (that township)").

## Narration policy

* Narration is written in the narrator's own words, summarises the verses and
  always gives references. It is **not** a translation and is labelled
  "Narrator".
* No dialogue is invented for Lot, Abraham, the messengers, Lot's wife or the
  townspeople. Where the Quran reports speech, the narration paraphrases it
  with a reference, or quotes Pickthall **verbatim** in double quotation marks.
  `tests/content.test.ts` checks that every quotation appears verbatim in the
  cited verses.
* The people's conduct is described only as far as the verses state it, in
  plain, non-explicit language.
* The optional device voice reads only the narrator text — never verses — and
  never speaks as a prophet or angel.

## Classification of statements

Every information panel lists statements under four labels:

* **Quranic statement** — stated in the Quran; always carries verse references
  (enforced by tests).
* **Interpretation** — an interpretation of the verses or a view of
  commentators, e.g. "my daughters" in 11:78 understood as the women of his
  community; the two readings of the exception "save thy wife" (11:81); the
  meaning of *sijjil* and *musawwama*; the messengers identified as angels;
  *al-mu'tafikat* understood as the towns of Lot's people.
* **Later sources** — claims of later historical, religious or archaeological
  sources: the names Sodom and Gomorrah (Genesis 18–19), the pillar of salt
  (Genesis 19:26), the well-watered plain (Genesis 13:10), the association with
  the Dead Sea (Bahr Lut), proposed archaeological sites and proposed natural
  causes. Always marked as not stated in the Quran.
* **Artistic reconstruction** — everything made for the simulation.

## Sodom and Gomorrah

The simulation is titled "The People of Lot: A Quranic Account". The Quran
does not name the township. The names Sodom and Gomorrah appear only in
panels labelled "Later sources" and in the intro / About texts, always
qualified as a traditional identification. No archaeological site (e.g. Bab
edh-Dhra, Numeira, Tall el-Hammam) and no natural mechanism (earthquake,
cosmic airburst, etc.) is presented as established; they are mentioned only as
disputed proposals. A test checks that these names never appear in narration
or in a "Quranic statement".

## The township's shape (checked 2026-12-26)

The Quran does not describe the township's plan. The only hint about its place
is that it lies "upon a road still uneffaced" (15:76). An earlier version of
this simulation drew it as a circle; nothing supports that, so the plan is now
irregular. No site has been shown to be the town of Lot's people; the places
below were read only to learn what towns of that region and age looked like:

* **Bab edh-Dhra** (Jordan): about 4–5 ha on the edge of a wadi, walls following
  the ground on the west, south and east, a gate with two towers in the
  north-east. https://en.wikipedia.org/wiki/Bab_edh-Dhra,
  https://www.bibleplaces.com/babedhdhra/
* **Numeira** (Jordan): under 1 ha, partly lost to the wadi, gates in the east
  and west, a stone and mud-brick wall built in short straight lengths.
  https://en.wikipedia.org/wiki/Numeira
* **Arad** (for comparison): a horseshoe-shaped wall that follows the ridge.
  https://holylandphotos.org/browse/arad-early-bronze

What was taken from them (artistic reconstruction): a long, irregular outline
with one side cut by a wadi, a wall in straight lengths with towers, two gates,
close-set rectangular houses, and lanes that end blind.

## The overturning

What is shown in chapter 8, and what it rests on:

| Shown | Basis | Label |
| --- | --- | --- |
| The Cry at sunrise | 15:73 | Quranic statement |
| The township is turned upside down | "We made its highest part its lowest", 11:82, 15:74; "al-mu'tafikah … He cast down", 53:53 | Quranic statement |
| Stones of baked clay | 11:82–83, 15:74 | Quranic statement |
| The land is first raised high, then turned over | Reports from Mujahid, Qatadah and as-Suddi in al-Tabari on 11:83 (https://quran.ksu.edu.sa/tafseer/tabary/sura11-aya83.html); also al-Baghawi on 11:82 (https://quran.ksu.edu.sa/tafseer/baghawy/sura11-aya82.html) | Interpretation (reports) |
| The stones come after the turning | One order given by al-Tabari's reports; al-Baghawi mentions it as a variant | Interpretation |
| Height, speed, layers of earth, breaking, dust, sound | — | Artistic reconstruction |

Ibn Kathir (on 11:82 and 53:53), as-Saadi and at-Tafsir al-Wasit speak of the
overturning without the raising; Ibn Ashur understands it as a sinking of the
ground. Because the Quran itself does not say how it happened, the narration
and the information panel say so, and name the reports the raising comes from.
**No angel is shown.** The fall itself follows free fall (about 190 m in 6.2 s,
g = 9.8 m/s²).

## What is an artistic reconstruction

* The township's name (not given), location, size, plan, enclosure, buildings,
  materials, fields and landscape; Lot's dwelling and its place in the town.
* The number, clothing and appearance of all people; the size of the departing
  group (the Quran gives no number; 51:36 says one household of believers).
* The light that represents the messengers (their appearance, number and route
  are not described).
* The route of the departure, its length and destination.
* Times of day other than those stated (departure by night, 11:81, 15:65, 54:34;
  the Cry at sunrise, 15:73; the morning, 11:81, 54:38).
* The appearance and sequence of the destruction: the dark cloud, the
  shockwave, how high and how fast the land is raised and turned, the way it breaks, the stones'
  size, colour and glowing trails, the dust, and the shape of the ruins.
* All sounds.

## Depiction and respect

* Prophets (Lot, Abraham) and the messengers/angels are never depicted.
  The departing group contains no figure that represents Lot.
* People are small, featureless silhouettes; no faces or individual features.
* The scene at Lot's door is shown only from a distance, with no depiction of
  violence; the crowd's dispersal follows 54:37 without showing how.
* The destruction is shown without people, injury or death: the townspeople
  are not visible during it.
* No music; natural and environmental sounds only. Camera shake is gentle and
  disabled with "Reduce motion"; there are no strobing flashes.

## Reviewing content

* UI strings: `src/content/locales/en/ui.ts`
* Chapter narration: `src/content/locales/en/chapters.ts`
* Information panels: `src/content/locales/en/hotspots.ts`
* Chapter timing, camera shots, events and references: `src/narrative/chapters.ts`

# Content and sources

## The only source of the story

The Quran. No hadith, tafsir, historical report or biblical detail is used, and
no name the Quran does not give (the Pharaoh, the date, the sea and the place of
the crossing are unnamed; so are Moses’ mother, sister, wife and companion).
398 verses are bundled, and every chapter names the ones it follows:

| Chapter | Verses |
| --- | --- |
| The child in the river | 28:4–7, 28:11, 20:38–39 |
| In the house of Pharaoh | 28:8–13, 20:39–40 |
| The man who was struck | 28:14–21 |
| The water of Madyan | 28:22–24 |
| The years in Madyan | 28:25–28, 20:40 |
| The fire and the call | 28:29–35, 20:9–36, 27:7–12 |
| Before Pharaoh | 20:42–55, 26:16–37, 7:103–112 |
| The magicians | 20:56–73, 26:36–51, 7:111–126 |
| The signs | 28:38, 40:36–37, 43:46–51, 7:127–135 |
| The departure by night | 26:52–58, 44:23–26, 20:77 |
| The two hosts | 26:60–62 |
| The sea parts | 26:63, 2:50, 20:77 |
| The crossing | 20:77, 10:90, 26:64–65 |
| The waters close | 20:78, 26:66–68, 10:90–92 |
| Clouds, manna and twelve springs | 2:57, 2:60–61, 7:160 |
| The forty nights | 7:142–145 |
| The calf | 7:148, 20:85–98 |
| The raised mountain | 7:154–155, 7:171, 2:63–64 |
| The holy land | 5:20–26 |
| The cow | 2:67–73 |
| Qarun | 28:76–82 |
| The meeting of the two seas | 18:60–82 |
| Peace be upon Moses and Aaron | 37:114–122, 19:51, 33:69 |

The Quran does not say when the cow, Qarun and the meeting of the two seas took
place; they stand after the journey, and the narration says so. It does not tell
of the death of Moses, so it is not told here.

### Arabic text

Tanzil Quran Text (Uthmani, version 1.1, with pause marks, sajdah and
rub-el-hizb signs), reproduced **verbatim** from https://tanzil.net under the
Creative Commons Attribution 3.0 licence and Tanzil’s terms (no changes
allowed; source and link must be shown). The Tanzil copyright block is stored
in `src/content/quran/data/quran-uthmani.json` and the attribution is shown
with every verse in the app. `npm run quran:verify` compares the bundled verses
with Quran.com and AlQuran.cloud.

### Translations

* **English:** M. M. Pickthall, *The Meaning of the Glorious Koran* (1930), from
  the Tanzil file `en.pickthall`. Public domain in the United States and where
  the term is life + 70 years or less; Tanzil offers its files for
  non-commercial use. The app says that a translation cannot replace the Arabic.
* **Central Kurdish:** the Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali
  Ahmad, read verbatim from the translator’s database (`E_Hevi.db`, table
  `Ayats`, column `hevi`) and used with the translator’s permission.
* **Arabic:** the verses alone, without a tafsir.
* `ar.simple.json` (the same verses in Tanzil’s Simple spelling) is used only by
  the tests, to check the Arabic quotations.
  `scripts/fetch-locale-quran.mjs` makes it and the Kurdish file.

## Narration

* In the narrator’s own words: it sums up the verses and always names them. It is
  not a translation. Quotations are verbatim: Hevi in «…» in Kurdish, the verse
  itself in ﴿…﴾ in Arabic (`tests/locales.test.ts` checks them).
* No words are invented for anyone. Where the Quran reports speech, the
  narration retells it with its verse, and the verse card shows the verse.
* The optional device voice reads only the narrator’s text, never verses.

## Kinds of statements

* **Quranic statement**: always with verses (`tests/content.test.ts`).
* **Interpretation**: an inference from the wording of the verses.
* **Artist’s picture**: everything made for the simulation.

## What is an artist’s picture

* All landscapes, the city, houses, tents, plants and animals the verses do not
  mention, clothes, numbers of people, colours and sounds, and the light where
  the verses do not give the time.
* Where the places were. The Quran does not say; the land of Madyan, the mount
  and the wilderness takes its shape from real relief (NASA SRTM) of southern
  Sinai, north-west Arabia and the hills between Sinai and the Negev.
* The width of the path (72 m), the length of the crossing (3 km), the height of
  the water (about 46 m above the sea), the depth of the bed and how fast the sea
  opens and closes. That the path was dry is stated (20:77).
* The figure of Moses.

## Depiction and respect

* Moses is shown with a face that is only light, without features or a voice.
  This is the wish of the site’s owner. Aaron, the other prophets, the angels and
  the servant of God of 18:65 are not shown.
* Other people have no features. The calf is seen only from afar and dimly. The
  drowning of Pharaoh’s forces, the boy of 18:74 and the man of 28:15 are not
  shown closely.
* No music; natural sound only.

## Reviewing content

* UI strings: `src/content/locales/<language>/ui.ts`
* Narration: `src/content/locales/<language>/chapters.ts`
* Information panels: `src/content/locales/<language>/hotspots.ts`
* Timing, camera and verses of the chapters: `src/narrative/story/*.ts`

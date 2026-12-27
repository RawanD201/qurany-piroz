# Content and sources

## The only source of the story

The Quran. No hadith, tafsir, historical report or biblical detail is used, and
no name the Quran does not give: his people’s town, the king who argued with him,
his wife and the son of the sacrifice are unnamed there, and so they are here.
210 verses are bundled, and every chapter names the ones it follows:

| Chapter | Verses |
| --- | --- |
| The star, the moon and the sun | 6:75–83, 21:51 |
| His father | 19:41–48, 6:74, 9:114, 60:4, 43:26–28 |
| The images | 21:51–56, 26:69–82, 37:85–87, 29:16–17 |
| The broken images | 37:88–93, 21:57–58 |
| “Ask them” | 21:59–67, 37:94–96 |
| The fire | 21:68–70, 37:97–98, 29:24 |
| The one who argued | 2:258 |
| He leaves them | 19:48–49, 60:4–6, 29:24–27, 37:99, 21:71 |
| The four birds | 2:260, 21:71 |
| The valley without crops | 14:35–41, 2:126 |
| The clear test | 37:100–111 |
| The honoured guests | 51:24–30, 11:69–73, 15:51–56 |
| Abraham and the people of Lot | 11:74–76, 29:31–32, 51:31–37, 15:57–60 |
| The House | 22:26, 2:125–129, 3:96–97 |
| The call | 22:27–29, 2:125 |
| Peace be upon Abraham | 37:108–111, 2:130–132, 16:120–123, 26:83–89, 3:65–68, 4:125 |

The Quran does not give one unbroken order. The order of the chapters is a choice,
and the “About” panel says so.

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

* All landscapes, the town, the court of the images and the king’s hall, houses,
  tents, plants and animals the verses do not mention, clothes, numbers of people,
  colours and sounds, and the light where the verses do not give the time.
* Where his people’s town and the blessed land were. The Quran does not say; they
  take their shape from real relief (NASA SRTM) of a plain in Upper Mesopotamia and
  of hills in the south of the Levant. The valley of the House is the real relief
  of Makkah (3:96, 14:37), without the later city.
* The shape and size of the images, of the structure built for the fire (37:97)
  and of the House and its stones.
* Where the sacrifice was to be, and which four birds and which four hills.
* That the flames turn pale: the Quran says that the fire was coolness and safety
  (21:69), not how it looked.
* The figure of Abraham.

## Depiction and respect

* Abraham is shown with a face that is only light, without features or a voice.
  One switch, `IBRAHIM_SHOWN` in `src/figures/ibrahim.ts`, leaves him out
  everywhere.
* Ishmael, Isaac, Jacob, Lot, the son of the sacrifice and the guests, who were
  angels, are not shown: an empty place stands for them. The sacrifice itself is
  not shown.
* Other people have no features.
* No music; natural sound only.

## Reviewing content

* UI strings: `src/content/locales/<language>/ui.ts`
* Narration: `src/content/locales/<language>/chapters.ts`
* Information panels: `src/content/locales/<language>/hotspots.ts`
* Timing, camera and verses of the chapters: `src/narrative/story/*.ts`

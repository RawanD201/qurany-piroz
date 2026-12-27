# Content and sources

## Primary source

The narrative follows **Surah Al-Baqarah 2:246–251** (with 2:252, the verse
that closes the account). Supporting verses about Dawud are bundled for the
information panels and the last chapter only.

| Surah | Verses | Used for |
| --- | --- | --- |
| Al-Baqarah (2) | 246 | The leaders after Moses ask a prophet of theirs for a king; his question; their answer; “they turned away, all save a few of them” |
| Al-Baqarah (2) | 247 | Talut appointed; their objection; Allah chose him and “increased him abundantly in wisdom and stature” |
| Al-Baqarah (2) | 248 | The sign: the ark, with peace of reassurance and a remnant of the houses of Moses and Aaron, “the angels bearing it” |
| Al-Baqarah (2) | 249 | Setting out; the test of the river; most drank; the crossing; the two answers on the far bank |
| Al-Baqarah (2) | 250 | Going out into the field; the prayer for endurance, a sure foothold and help |
| Al-Baqarah (2) | 251 | “So they routed them by Allah's leave and David slew Goliath”; kingship and wisdom; the reflection on Allah repelling some people by others |
| Al-Baqarah (2) | 252 | “These are the portents of Allah…” — the close of the passage |
| An-Nisa' (4) | 163 | Dawud given the Psalms (Dawud panel) |
| Al-Anbiya' (21) | 78–80 | Judgment and knowledge; hills and birds praising with him; garments of mail (Dawud panel) |
| Saba' (34) | 10–11 | Iron made supple; coats of mail (Dawud panel) |
| Sad (38) | 17–20 | Dawud's kingdom made strong; wisdom and decisive speech (chapter 10, Dawud panel) |

17 verses in all.

### Arabic text

Tanzil Quran Text (Uthmani, version 1.1, with pause marks, sajdah and
rub-el-hizb signs), reproduced **verbatim** from https://tanzil.net under the
Creative Commons Attribution 3.0 licence and Tanzil's terms (no changes
allowed; source and link must be shown). The Tanzil copyright block is stored
in `src/content/quran/data/quran-uthmani.json`, and the attribution with a link
is shown with every verse list in the app. The data was extracted by
`npm run quran:fetch` from the Tanzil files cached in `.quran-cache/`.

**Verification** (`npm run quran:verify`, run on 2026-10-10): all 17 verses
were compared with the Quran.com API (`text_uthmani`) and AlQuran.cloud
(`quran-uthmani`). After removing diacritics, pause marks and annotation signs
and normalising the two encodings of hamza — **0 letter-level differences**
against both sources. 25 of the 34 comparisons differ only in optional marks
or encoding (informational). The Arabic names are checked by the tests:
طَالُوتَ (2:247), جَالُوتَ and دَاوُۥدُ (2:251).

### Translation

M. M. Pickthall, *The Meaning of the Glorious Koran* (first published 1930),
from the Tanzil translation file `en.pickthall`. The 1930 translation is in the
public domain in the United States and in countries with a term of life + 70
years or less (the translator died in 1936). Tanzil distributes its
translation files for non-commercial use. **All 17 verses matched the
AlQuran.cloud copy of the same translation exactly.**

Pickthall renders the names Talut, Jalut and Dawud as “Saul”, “Goliath” and
“David”, following the biblical names. The app uses the Arabic names in its own
text, gives the English ones in brackets, keeps Pickthall's wording unchanged
inside quotations, and explains this in the verse attribution and the About
panel. A translation conveys meaning and cannot replace the Arabic text; the
app says so wherever verses are shown.

### Kurdish translation and Arabic tafsir

* **Central Kurdish (ckb):** the Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa
  Ali Ahmad, read from the translator's database (`E_Hevi.db`, table `Ayats`,
  column `hevi`) and used with the translator's permission
  (`src/content/quran/data/ckb.hevi.json`). Hevi uses the Arabic names
  تاڵووت، جالووت، داوود.
* **Arabic (ar):** the verse itself, with al-Tafsir al-Muyassar (King Fahd
  Glorious Quran Printing Complex, Tanzil file `ar.muyassar`) shown under the
  label «التفسير الميسر:» as an explanation — never called a translation
  (`ar.muyassar.json`). Where al-Muyassar repeats one explanation for several
  verses (38:18–19) it is shown once, after the last verse of the group.
* `ar.simple.json` (Tanzil Simple text) is used only by `tests/locales.test.ts`
  to check that Arabic quotations ﴿…﴾ match the verses.

All three files are generated for exactly the bundled verses by
`npm run quran:fetch-locales` (`scripts/fetch-locale-quran.mjs`). Kurdish
narration quotes Hevi verbatim in «…»; the tests check every quotation.

## Narration policy

* Narration is in the narrator's own words, summarises the verses and always
  gives references. It is **not** a translation and is labelled “Narrator”.
* No dialogue is invented for anyone — the prophet, Talut, the leaders, the
  soldiers, Jalut or Dawud. Where the Quran reports speech, the narration
  paraphrases it with a reference or quotes Pickthall **verbatim** in double
  quotation marks. `tests/content.test.ts` checks that every quotation in the
  narration, in Quranic statements, in captions and in interface texts that
  cite a verse appears verbatim in the cited verses.
* The optional device voice reads only the narrator text — never verses.

## Classification of statements

Every information panel lists statements under four labels:

* **Quranic statement** — stated in the Quran; always with verse references
  (enforced by tests).
* **Interpretation** — an interpretation of the verses or a view of
  commentators: the river identified with the Jordan; the test explained as
  obedience and self-restraint; what became of those who drank (stayed behind,
  or crossed and lost heart); *sakina*; the remnant in the ark; how the ark
  came; *basṭatan fi-l-ʿilmi wa-l-jism* as knowledge and physique; Dawud as a
  young man in the army; the treatment of Isra'iliyyat.
* **Later sources** — the Bible and other non-Quranic sources, always marked
  as not stated in the Quran: Samuel as the prophet (1 Samuel 8–10); Saul's
  height (1 Samuel 9:2); the ark of the covenant and its return on a cart
  (Exodus 25; 1 Samuel 4–6); the drinking test of Gideon (Judges 7:4–7); the
  Valley of Elah and the Philistines (1 Samuel 17:1–3); Goliath's height,
  armour and spear (1 Samuel 17:4–7); David's sling and five stones
  (1 Samuel 17:40–50); David's later kingship (2 Samuel 2:4; 5:3); the hadith
  report of al-Bara' ibn ʿAzib that those who crossed with Talut numbered
  “three hundred and ten-odd” (Sahih al-Bukhari, Book of Military Expeditions,
  nos. 3957–3959 in the common numbering).
* **Artistic reconstruction** — everything made for the simulation.

A test checks that no Quranic statement mentions Samuel, Exodus, Judges,
Bukhari, the Philistines, Elah or Shamwil, and that the sling, the five stones
and “six cubits” never appear as Quranic statements.

## Battle representation

* The armies are shown at a broad scale (up to 1,600 and 2,200 figures),
  without combat. The Quran gives no numbers; the figures are not a count, and
  the hadith number is cited only as a report.
* The order “Dawud killed Jalut, then the rout” follows the familiar telling;
  the narration says that 2:251 does not give an order.
* **By default** the moment of 2:251 is staged only as the light of Dawud
  brightening and Jalut falling, seen at a distance; nothing of a fight is
  shown. Jalut is not shown afterwards; the field keeps only dropped banners.
* **Traditional depiction (optional, off by default):** a circling trail and a
  stone's arc, and Jalut drawn taller (1 Samuel 17:4, 17:49). While any of it is
  visible a caption labelled “Later sources” says “Traditional depiction
  (1 Samuel 17) … Not stated in the Quran (2:251)”, with a link to the panel
  “The sling: a traditional depiction”.
* No weapons or armour are claimed for either side. Soldiers carry plain
  spears and banners without emblems, labelled as generic reconstruction.

## Depiction and respect

* Prophets are never depicted. The prophet of 2:246 is a soft light at a
  doorway; Dawud is a soft light among the few (his place in the ranks is never
  drawn as a figure). Captions in the chapters and the panels say these lights
  are a symbolic convention, not a claim that either shone.
* The angels bearing the ark (2:248) are not depicted; a column of light
  around the ark stands for them.
* Talut and Jalut are faceless figures (Talut taller, following 2:247; Jalut
  taller only with the traditional depiction). All people are faceless
  silhouettes.
* No music; natural and environmental sounds only. No strobing; reduced motion
  shortens camera moves.

## What is an artistic reconstruction

The landscape and every place in it (settlement, gathering place, houses,
camps, road, river, ford, field, ridges); all buildings and tents; the number,
clothing, equipment, positions and movements of all people; Talut's mantle;
the ark's appearance (its size loosely follows Exodus 25:10) and platform; the
lights; the times of day (the passage states none); the routes, timings and
camera work of every scene; the dust and splashes; and all sounds.

## Reviewing content

* UI strings: `src/content/locales/en/ui.ts`
* Chapter narration: `src/content/locales/en/chapters.ts`
* Information panels: `src/content/locales/en/hotspots.ts`
* Parts, moments and captions: `src/content/locales/en/index.ts`
* Kurdish and Arabic: the same files under `src/content/locales/ckb/` and
  `src/content/locales/ar/` (checked by `tests/locales.test.ts`)
* Chapter timing, camera shots, events and references: `src/narrative/chapters.ts`

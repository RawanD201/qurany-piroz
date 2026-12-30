# Content and Source Policy

This experience presents the Battle of the Trench (al-Khandaq, also called the
Battle of the Clans, al-Aḥzāb) as recalled in the Quran, Surah Al-Ahzab
33:9–27. It is an educational, respectful visualisation — not a battle
simulation, and not an archaeological reconstruction of Madinah.

## 1. Primary source

The Quran is the primary narrative authority. The bundled passage is
**Al-Ahzab 33:9–27** (19 verses), shown in full in the verse reader with the
Arabic text, Pickthall's translation and a link to each verse on quran.com.

What the passage itself states, and how the experience stages it:

| Verses | What the passage says | Stage |
| --- | --- | --- |
| 33:9 | Remember Allah's favour when hosts came against you; We sent against them a great wind and hosts you could not see | 1, 5 |
| 33:10–11 | They came from above you and from below you; eyes grew wild, hearts reached the throats; the believers were sorely tried and shaken | 3, 4 |
| 33:12–13 | The hypocrites said the promise was a delusion; a party said "O folk of Yathrib, turn back"; some asked leave, saying their homes lay open | 4 |
| 33:14–20 | Those who held back: broken oaths, flight that cannot avert death, sharp tongues, the wish to be far away | 4 (summary) |
| 33:21 | In the messenger of Allah you have a good example | 2 |
| 33:22 | The true believers saw the clans and said: this is what Allah and His messenger promised us | 3 |
| 33:23–24 | Men true to their covenant | 6 |
| 33:25 | Allah repulsed the disbelievers; they gained no good; Allah averted their attack from the believers | 6 |
| 33:26–27 | Those of the People of the Scripture who supported them were brought down from their strongholds; the land, houses and wealth inherited | 7 |

The passage does **not** mention the trench, Salman al-Farisi, numbers, names
of tribes or leaders, the camps, the exact date or the layout of the town. All
of these come from the hadith collections and the biographies, and are
labelled so.

## 2. Texts used

- **Arabic**: Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net, Creative
  Commons Attribution 3.0, verbatim copies only. Copied from the tanzil.net
  download and **cross-verified verse by verse** against a second copy
  (api.alquran.cloud) and the King Fahd Glorious Quran Printing Complex text
  (api.quran.com) by comparing the consonantal skeleton of each verse. All 19
  verses match. The range does not start at ayah 1, so no Basmala is involved.
  The Tanzil notice is reproduced in `src/content/quran/arabic.ts` and in the
  About panel.
- **English**: M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) —
  public domain. Three digital copies (tanzil.net, api.alquran.cloud,
  quran.com id 19) compared; all match. Shown exactly as published, including
  his bracketed additions and archaic forms ("therefor", "ye").
- `scripts/build_quran_data.py` reproduces the verification offline from the
  saved sources in `scripts/quran-source/`.

No AI-generated translation is presented as a translation.

## 3. Five kinds of text, always labelled

| Label | Meaning | Rule (enforced by `tests/content.test.ts`) |
| --- | --- | --- |
| **Quran** | Excerpt of the Pickthall translation | Verbatim substring of the cited verse |
| **Quranic summary** | Plain restatement of what cited verses say | Must cite verses; adds nothing the verses do not state; never mentions the trench, tents or tribes as if the Quran did |
| **Historical report** | What a named hadith collection or early biography relates | Paraphrased; must name the source in the text and cite it (sources list with links) |
| **Interpretation** | A view of named commentators or historians | Must say whose view it is and cite it |
| **Reconstruction** | Artistic choice made for the simulation | Used for everything visual not described by the sources |

## 4. Historical sources

Hadith (Sahih al-Bukhari, Sahih Muslim; sunnah.com numbering, each linked):
the cold mornings and hunger of the digging (Bukhari 4099, 4100), the Prophet
carrying earth (2837, 4106), the hard rock (4101), 33:10 referring to the
Trench (4103), the delayed afternoon prayer (596, 4112), the east wind
(1035, 4105), Hudhayfa's night mission (Muslim 1788), "from now on we will go
to them" (4110), Saʿd ibn Muʿadh wounded and the march to Banu Qurayza (4122),
Saʿd's judgement (3043, 4121).

Biographies and later scholarship (cited by work): Ibn Ishaq's *Sira* (in Ibn
Hisham's recension, tr. Guillaume), al-Waqidi's *Maghazi*, Ibn Saʿd's
*Tabaqat*, the commentaries of al-Tabari, al-Zamakhshari and Ibn Kathir, and
al-Samhudi's history of Madinah. See [SOURCES.md](SOURCES.md).

Where reports differ the captions say so: the date (Ibn Ishaq: Shawwal 5 AH;
Musa ibn ʿUqba, quoted by al-Bukhari: a year earlier), the numbers (Ibn Ishaq:
about 10,000 and 3,000, "approximate"), the time taken to dig (al-Waqidi: about
six days; others longer), and the meaning of "above you and below you" and of
"land ye have not trodden" (commentators' views named).

## 5. Depiction policy

- **The Prophet Muhammad (peace be upon him) is not depicted in any form** —
  no figure, silhouette, light or voice. The brief allowed a symbolic light
  silhouette; the more conservative option was chosen, consistent with the
  sibling simulations. His words and deeds appear only in attributed,
  paraphrased reports. No scene singles anyone out (e.g. at the hard rock the
  rock simply breaks while the diggers work).
- Other people appear only as faceless, robed silhouettes; no individual
  (companion, leader or opponent) is identified on screen. The believers and
  the confederates differ only in robe colours; those who turned back (33:13)
  look like everyone else.
- **The hosts "ye could not see"** (33:9) are given no appearance at all. An
  information point in the sky above the plain opens a panel with the verse and
  the commentators' view (angels, per al-Tabari and Ibn Kathir) and states
  that nothing in the scene represents them.
- **The wind** is shown only through effects named in the reports — tents
  blown down, fires put out, pots overturned, dust and cold (Ibn Ishaq;
  Sahih Muslim 1788). It blows from the east (al-ṣabā, Bukhari 1035/4105).
- No narration voice, no music; captions only.

## 6. No combat, no graphic content

There are no playable or depicted fights, injuries or deaths. Arrows,
the horsemen's attempt at a narrow place and Saʿd's wound are mentioned in
text only. The confederates' horsemen are shown riding along the far side of
the trench, finding no way across.

Stage 7 refers to 33:26 ("Some ye slew, and ye made captive some") and to the
reports about Banu Qurayza. It opens with a note; the strongholds are seen only
from outside: watchers on the towers during the siege, afterwards empty walls
and an open gate. The historical report states plainly what Sahih al-Bukhari
relates about Saʿd ibn Muʿadh's judgement, and that the numbers in the
biographies differ and have been discussed by historians. Nothing of it is
visualised.

## 7. What is reconstruction

The land is the real one in its true size: measured heights, mountains and beds
where they are, quarters and lava where scholars' maps have them (right to a few
hundred metres; see the README of `../madinah-yathrib`). The trench follows the
line al-Waqidi gives: from the land of Banu Salima past Dhubab to Ratij.

Reconstruction are: the exact line, length, width (≈9 m) and depth (≈4.4 m) of
the trench, its spoil bank and ramps, the marking pegs; the houses, lanes,
gardens and towers within each quarter, the mosque's details and the
strongholds; all tents, banners, animals, fires and camp layouts, and the places
of the confederates' camps, which stand closer to the trench than the reports
say (Quraysh near Ruma, about 2 km farther out; Ghatafan beside Uhud, whose foot
is about 3 km from the trench); clothing; the routes of the columns; numbers of
people shown; weather, timing and light.

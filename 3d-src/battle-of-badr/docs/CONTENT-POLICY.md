# Content and Source Policy

This experience presents the Battle of Badr as the Quran gives it, with the
historical reports that surround the account clearly labelled and kept apart
from the Quranic text. It is an educational, respectful visualisation — not a
historical survey of the battlefield and not a combat simulator.

## 1. Primary source: the Quran

| Surah | Verses | Role |
| --- | --- | --- |
| Al ʿImran | 3:123–127 | main passage |
| Al-Anfal | 8:5–19 | main passage |
| Al-Hajj | 22:39–40 | supporting (permission to fight; driven from their homes) |
| Al-Anfal | 8:26 | supporting (few and feeble; refuge and help; gratitude) |
| Al-Anfal | 8:30 | supporting (the plot in Mecca before the emigration) |
| Al-Anfal | 8:41–48 | supporting (the Day of Discrimination; the near and yonder bank; the dream; steadfastness; those who came out boastfully) |
| Al ʿImran | 3:13 | supporting (the two hosts which met) |
| Al-Qamar | 54:45 | supporting (recited by the Prophet at Badr, Sahih al-Bukhari 2915) |

34 verses in all. No range starts at ayah 1, so no Basmala is involved.

### Texts used

- **Arabic**: Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net, Creative
  Commons Attribution 3.0, verbatim copies only. Cross-verified verse by verse
  against a second copy (api.alquran.cloud) and the King Fahd Complex text
  (api.quran.com) by comparing the consonantal skeleton of each verse. All 34
  match. The Tanzil notice is reproduced in `src/content/quran/arabic.ts` and in
  the About panel.
- **English**: M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) —
  public domain. Three digital copies (tanzil.net, api.alquran.cloud,
  quran.com id 19) compared; all match. Shown exactly as published, including
  his bracketed additions and archaic forms.
- Each verse in the reader links to quran.com for other translations and
  recitation.

`scripts/build_quran_data.py` reproduces the verification offline from the
saved sources in `scripts/quran-source/`. No AI-generated translation is
presented as a translation; captions quoting the Quran are verbatim excerpts
of Pickthall (enforced by `tests/content.test.ts`).

## 2. Six kinds of text, always labelled

| Label | Meaning | Rule (tested) |
| --- | --- | --- |
| **Quran** | Excerpt of the Pickthall translation | Verbatim substring of the cited verse |
| **Quranic summary** | Plain restatement of what cited verses say | Must cite verses; adds nothing they do not state; no numbers or dates |
| **Historical report** | What a hadith collection or early biography reports | Must name the source in the text and link it; differences between reports stated |
| **Interpretation** | Views of named Quran commentators | Must name the commentators |
| **Reconstruction** | Artistic choice for the simulation | Used for everything visual not described by the sources; no troop numbers, dates or casualty figures |
| **Symbolic** | A symbol for something not depicted | Must say that the Prophet / the angels are not depicted |

## 3. Historical and exegetical sources

| Source | Cited for |
| --- | --- |
| Sahih al-Bukhari 2915 (also 4875), Ibn ʿAbbās | The Prophet's prayer in a tent on the day of Badr; his reciting 54:45 |
| Sahih al-Bukhari 3951, Kaʿb ibn Mālik | He went out for the caravan; God brought them and their enemy together without an appointment |
| Sahih al-Bukhari 3952, Ibn Masʿūd | Al-Miqdād ibn al-Aswad's words of support |
| Sahih al-Bukhari 3957–3959, al-Barāʾ | "Over three hundred and ten" |
| Sahih al-Bukhari 3986 (also 3039), al-Barāʾ | Seventy of the Meccan force killed and seventy captured |
| Sahih Muslim 1763, ʿUmar ibn al-Khaṭṭāb | A thousand against 319; the supplication facing the qibla; 8:9 revealed; seventy killed and seventy captured; the consultation about the captives |
| Ibn Isḥāq, *Sīrat Rasūl Allāh* (recension of Ibn Hishām; tr. A. Guillaume, *The Life of Muhammad*, OUP 1955) | The caravan and Abu Sufyan; camels ridden in turns and few horses; 900–1000 Meccans; the two sides of the valley and al-ʿAqanqal; the wells and al-Ḥubāb's advice (chain weak — stated); the shelter (ʿarīsh); Friday 17 Ramadan; the rain's effect on the ground; fourteen believers killed |
| al-Ṭabarī, *Jāmiʿ al-Bayān* | 22:39 as the first permission to fight; the two bands of 8:7; *murdifīn* (8:9); the rain (8:11); the handful of dust (8:17); the Day of Discrimination (8:41); 3:13; the debate on 3:124–125 (Badr or Uhud) |
| Ibn Kathīr, *Tafsīr al-Qurʾān al-ʿAẓīm* | 22:39; 8:7; 8:17; 8:41; 3:13 |

Hadith numbers follow sunnah.com; the hadith texts were checked against a
published dataset of the collections on 2026-10-09. Hadith are paraphrased (two
short quoted phrases are attributed), and no hadith translation is reproduced
at length.

Where sources differ, the text says so: the number of believers ("over 310" in
al-Bukhari, 319 in Muslim), the date (Ibn Ishaq's 17 Ramadan; other reports
give other days), and whether the promises of 3:124–125 concern Badr or Uhud.

## 4. What is NOT presented as Quranic

The Quran does not give troop numbers, the date, formations, the course of
the fighting, names, dialogue or the layout of the valley. These appear only
as labelled historical reports or reconstruction. The only numbers presented
as Quranic are those in the verses themselves (a thousand angels, 8:9; three
and five thousand, 3:124–125), always quoted verbatim.

## 5. Depiction policy

- **The Prophet Muhammad** is never depicted: no figure, face, silhouette or
  voice. A soft, vertical light without any human form marks his presence
  (travelling with the believers' column; at the shelter on the morning of
  the battle). It is labelled *Symbolic* wherever it appears (caption, status
  chip, information panel) as an artistic convention — not a Quranic claim and
  not a claim that he gave off light. His words appear only in attributed
  reports. No other prophet appears.
- **Angels** are not depicted. When the help promised in 8:9 and 8:12 is
  evoked, pale shafts of light and slowly falling motes over the believers'
  lines serve as a labelled symbol ("Symbol of the promised help (8:9) —
  angels are not depicted"). The Quran says the help was "only as good
  tidings" and that "victory cometh only by the help of Allah" (8:10, 3:126);
  the captions say so.
- **People** appear only as faceless, robed silhouettes; no individual is
  identified or shown speaking. Fewer figures are drawn than the reports give;
  the proportion (about 1:3) is kept.
- **The encounter** is shown only from a distance as advancing ranks, milling
  front rows and rising dust; spears stay upright and lean slightly forward,
  no weapon is used, nobody falls, and no injury, body or captive is shown. The
  Meccan force is seen withdrawing over the dune and out of sight. A notice
  before the chapter offers: watch from a distance, narration only (camera on
  the camp and the sky), or skip. Nothing in the experience is playable as
  combat and there is no score.
- **Sound** has no voices, no music and no weapon sounds; the encounter is a
  low, distant rumble with dull thuds.

## 6. Location and reconstruction

Badr lies about 130 km south-west of Medina, near the Red Sea coast. The valley
here is an artistic reconstruction *inspired* by descriptions (a plain with
wells on the caravan route; the near and yonder bank of 8:42; the caravan below
on the coastal plain; Ibn Ishaq's al-ʿAqanqal). Its shape, distances, wells,
dune and camp positions are invented or compressed, and the experience says so
in the first caption, the valley's information point and the About panel.
Directions follow geography: Medina to the north-north-east, Mecca to the
south-south-east, the coast to the west.

Also reconstruction: the tents, clothing, equipment (spears, round shields,
plain iron caps, plain banners without emblems), the shelter's form, the
basin, the palms and acacias, the weather other than the rain of 8:11, the
timing, and the light.

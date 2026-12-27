# Content and Source Policy

This experience reflects on the Night Journey (al-Isra) as told in Quran 17:1.
It is an educational, respectful visualisation — not a historical record, and
not a claim that any image shows what happened.

## 1. The verse is the primary source

> Glorified be He Who carried His servant by night from the Inviolable Place of
> Worship to the Far distant place of worship the neighbourhood whereof We have
> blessed, that We might show him of Our tokens! Lo! He, only He, is the Hearer,
> the Seer. — Al-Isra 17:1, tr. M. M. Pickthall (1930)

What the verse itself states, and what the experience therefore presents as
Quran or as "What the verse says":

- that Allah is glorified, and that He carried "His servant" (the verse does not
  name him);
- by night;
- from al-Masjid al-Haram ("the Inviolable Place of Worship");
- to al-Masjid al-Aqsa ("the Far distant place of worship");
- whose surroundings Allah has blessed;
- in order to show him some of Allah's signs (āyāt) — the verse does not list them;
- and that Allah is the Hearer, the Seer.

Everything else — al-Buraq, the angel Gabriel, prayer at Jerusalem, the
earlier prophets, the ascension (al-Miʿraj), the seven heavens, the Lote Tree,
the prescription of the prayers, the reaction of the Quraysh, Abu Bakr's
affirmation, the date, the moon — comes from hadith, the early biography,
commentators or history, and is labelled as such wherever it appears. Tests
(`tests/content.test.ts`) check that no Quran or summary text mentions these
details.

## 2. Texts used

- **Arabic**: Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net, Creative
  Commons Attribution 3.0, verbatim copies only. Taken from the Tanzil XML
  download, in which the Basmala that opens a surah is a separate attribute, so
  verse 17:1 is exactly as published without it; the Basmala is shown separately
  as the surah heading and labelled as not part of verse 1. Cross-verified verse
  by verse (consonantal skeleton) against api.alquran.cloud and the King Fahd
  Complex text (api.quran.com). The Tanzil notice is reproduced in
  `src/content/quran/arabic.ts` and in the About panel.
- **English**: M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) —
  public domain. Three digital copies compared (tanzil.net, api.alquran.cloud,
  quran.com id 19); all match. Shown exactly as published.
- **Phrases**: the seven phrases of 17:1 are verbatim excerpts of the Arabic
  (split on the published word boundaries, never retyped) and of the English.
  Their alignment is described in the interface as a reading aid, not a
  word-for-word translation.
- **Related verses** (offered in their own tab, never presented as part of 17:1):
  17:60 and An-Najm 53:13–18, with the reports that connect them to the journey.

No AI-generated translation is presented as a translation. `scripts/build_quran_data.py`
reproduces the verification offline from `scripts/quran-source/`.

## 3. Six kinds of text, always labelled

| Label | Meaning | Rule (tested) |
| --- | --- | --- |
| **Quran** | Words of the verse | Verbatim excerpt of the cited verse in English **and** Arabic |
| **What the verse says** | Plain summary of 17:1 | Cites the verse; adds nothing; never mentions hadith details |
| **Hadith** | Paraphrase of a report | Names its collection and number in the text; links to sunnah.com |
| **Commentary** | A commentator's view or the early biography | Names the commentator or work |
| **History** | Information about the places | Cites the historical source group |
| **Artistic reconstruction** | Choice made for this experience | Used for everything visual not described by the sources |

Each caption can be clicked to open its full citation; each place panel lists
its sources; the Sources panel lists every source used.

## 4. The Prophet's representation

- The Prophet Muhammad (peace be upon him) is never depicted: no figure, face,
  silhouette of a body, or voice.
- The journey is marked by a **soft light**: standing, a gentle upright glow that
  tapers at both ends, with no head, limbs or features; travelling, a point of
  light. Settings can show it only as a point of light.
- The light is explained wherever it matters (chapter 1, the light's own panel,
  the intro, About) as an artistic symbol chosen for this website, **not a claim
  that verse 17:1 describes the Prophet as emitting light**.
- Al-Buraq, the angel Gabriel, the earlier prophets and the heavens are not
  depicted; the hadith that mention them are paraphrased with citations.
- No person is shown anywhere; the night in both cities is quiet.

## 5. Places

- **Makkah, around 620 CE**: the Kaaba under a dark cloth covering, its door
  raised above the ground; the low semicircular wall of al-Hijr (ground left
  outside the Kaaba when the Quraysh rebuilt it around 605 CE); the well of
  Zamzam; an open sanctuary closely ringed by houses — the colonnades of later
  centuries did not exist, and the first enclosing wall is attributed to Umar
  (17 AH / 638 CE). Left out: the idols that Islamic sources say stood around the
  Kaaba until 630 CE. Sizes, colours and houses are a reconstruction.
- **Where the journey began**: Sahih al-Bukhari 3887 (al-Hatim/al-Hijr) and 349
  (his house) differ; both are cited, and the light is placed in al-Hijr because
  of the first.
- **Makkah** follows Binimad Al-Ateeqi's map of the town around 600 CE (Kurdish
  edition translated by Aland Kawa Ali), traced house by house. Places are the
  map's; the look of each building is a reconstruction. Notes on the 69 places
  stay short, name their source where they rest on a single report, and describe
  opponents of the Prophet without abuse.
- **The way north**: towns, seas and mountains at their real positions, with real
  heights, compressed about a hundredfold (about 1,240 km in a straight line) and
  enlarged a little around Makkah, Yathrib and Jerusalem. The verse says nothing
  of the way and no report says that he passed over each town; the narration says
  so.
- **No stops are shown.** The report of stops at Taybah, Mount Sinai and Bethlehem
  (Sunan al-Nasa'i 450) is mentioned together with Ibn Kathir's judgement on it
  ("وفيها غرابة ونكارة جدا", on 17:1).
- **Uncertain towns**: where the size or even the existence of a settlement around
  620 CE is not established (Yanbuʿ, Tabuk, Qurh in Wadi al-Qura), its note says so.
- No person is shown in any town. Cloth is undyed: cream, brown and black hair.
- **Jerusalem, around 620 CE**: the great platform standing largely empty and in
  ruins; no mosque building stood there yet (a simple mosque after 638 CE; the
  Dome of the Rock completed 691–692 CE; the first large al-Aqsa Mosque in the
  early 8th century). Commentators identify al-Masjid al-Aqsa with this
  sanctuary (Bayt al-Maqdis); "masjid" means a place of prostration, not
  necessarily a building. The later buildings can be shown as faint outlines,
  explicitly labelled as later. The walled city, its generic churches and the
  olive groves are a reconstruction; no building copies a real one.
- **The ascension**: shown only as the light rising and fading among ordinary
  stars. Nothing represents the heavens. Later tradition that associates the
  rock with the ascension is labelled as such.

## 6. Time, sky and sound

- The Quran does not date the journey; dates in later sources differ (27 Rajab is
  widely commemorated, as one view). The moon's phase and course are artistic.
- The whole account happens at night; dawn begins only in the last chapter.
- Sound is optional and quiet: night sounds only, no music, no voices and no
  recitation. Recitation of the verse is offered only as a link to quran.com.

## Kurdish and Arabic

The same rules apply in every language. In Kurdish, Quran excerpts are verbatim
stretches of the Hevi translation inside «…» (where Hevi's word order puts
another phrase inside a stretch, the omitted words are marked “…”); in Arabic
they are the Quran itself, shown in the verified Uthmani text. Arabic mode shows
al-Tafsir al-Muyassar only under its «التفسير الميسر:» label, never as a
translation. Hadith are paraphrased and cited by number in both languages, the
light is explained with the same caveat (not a claim that the verse describes
the Prophet as light), and every statement keeps its label. `tests/locales.test.ts`
checks this.

# Content and sources — The Man Who Passed by a Ruined Town

This experience visualises the account in **Quran 2:259** (Al-Baqarah). It is an
educational, respectful artistic visualisation — not a historical,
archaeological or scientific reconstruction.

## 1. Primary source and bundled verses

| Verse | Role | Shown where |
| --- | --- | --- |
| **2:259** | **Primary source** — the whole account | Phrase by phrase in the guided account; in full in the verse reader and the text version |
| 2:258 | Context — 2:259 opens with “Or (bethink thee of) the like of him”, linking it to the account of the king who disputed with Abraham about who gives life and death | Verse reader; chapter 3 narration; the “question” panel |
| 2:260 | Context — the next verse: Abraham asks to be shown how Allah gives life to the dead | Verse reader; chapter 8 narration |
| 30:50 | Related verse — the same words, *yuḥyī … baʿda mawtihā*, said of the earth | Chapter 8 (symbolic greening of the land); the “life returning” panel |

### Texts

- **Arabic**: Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net — CC BY 3.0,
  verbatim copies only. Extracted by `scripts/fetch-quran-data.mjs` from the
  Tanzil download (kept in `.quran-cache/`, not shipped) and cross-checked by
  `scripts/verify-quran-data.mjs` against Quran.com (API v4, `text_uthmani`) and
  AlQuran.cloud (`quran-uthmani`): **0 letter-level mismatches** for all 4
  verses (the remaining differences are only optional marks/encoding). The
  Tanzil notice is kept in `src/content/quran/data/quran-uthmani.json` and shown
  in the verse reader and the About panel.
- **English**: M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) —
  public domain; Tanzil digitisation `en.pickthall`, cross-checked against
  AlQuran.cloud (`en.pickthall`): **0 mismatches**. Shown exactly as published
  (e.g. “Look at thine ass!”, “cover them with flesh”).
- **Clickable reference**: every verse card and verse group has a chip that
  opens the full verse inside the experience and a “Quran.com ↗” link
  (`https://quran.com/2/259`) that opens in a new tab.
- No AI-generated translation is presented as a translation.

### Verse phrases

The guided account shows 2:259 one phrase at a time
(`src/content/quran/segments.ts`). The Arabic of each phrase is **cut from the
verified Tanzil text by word position** (so it cannot drift from the source,
pause marks included); the English is the matching verbatim excerpt of
Pickthall. Tests check that the 12 phrases are contiguous and, joined, give
back the whole verse exactly.

## 2. Four kinds of statement, always labelled

| Label (UI) | Meaning | Rule |
| --- | --- | --- |
| **From the Quran** | What 2:259 (or a cited verse) says | Must cite verses; text in “double quotes” is a verbatim excerpt of Pickthall (tested) |
| **Interpretation** | An explanation of the verse’s words or a commentators’ view | Must say it is the commentators’ view; glosses of Arabic words use ‘single quotes’ |
| **Attributed tradition** | Later reports: names, places, details | Must be qualified as a report and never presented as the Quran (tested) |
| **Visual reconstruction** | Choices made for this simulation | Every information panel has one (tested) |

## 3. What comes directly from Quran 2:259

- A man passed by a township that had fallen into ruin (*khāwiyatun ʿalā ʿurūshihā*).
- He exclaimed: “How shall Allah give this township life after its death?”
- Allah made him die a hundred years, then brought him back to life.
- He was asked how long he had stayed; he said “a day or part of a day”; he was
  told “a hundred years”.
- He was told to look at his food and drink, which had not rotted
  (*lam yatasannah*).
- He was told to look at his donkey.
- “That We may make thee a token unto mankind.”
- He was told to look at the bones, how they are set in place and covered with flesh.
- When it became clear to him, he said: “I know now that Allah is Able to do all things.”

## 4. Interpretations included (labelled)

- *khāwiyatun ʿalā ʿurūshihā*: roofs fallen in and walls collapsed on top of
  them; emptied of its people (this is how the ruined houses are built).
- His question read as wonder at the scale of the ruin (the verse records only the question).
- The speaker of “How long hast thou tarried?” is not named in the verse;
  commentators differ.
- “A day or part of a day”: explained by some commentators as death early in
  the day and revival before sunset — **the lighting follows this
  explanation** (morning arrival, late-afternoon revival), labelled as such.
- *lam yatasannah*: ‘has not changed with the passing years’.
- *nunshizuhā* (‘We raise them and set them in place’; Pickthall “adjust”) and
  the other recognised reading *nunshiruhā* (‘We bring them back to life’).
- Whose bones: most commentators say the donkey’s, some his own — the verse
  does not specify; the visual follows the first view and says so.
- *aʿlamu* (“I know”) and the recognised reading *iʿlam* (‘Know that…’, said to him).
- The match between 2:259 *yuḥyī hādhihi Allāhu baʿda mawtihā* and 30:50
  *yuḥyī al-arḍa baʿda mawtihā*.

## 5. Attributed traditions (never presented as the Quran)

- **The man**: classical commentaries (e.g. al-Ṭabarī, Ibn Kathīr) report
  several names — most often ʿUzayr (Ezra), also Armiyā (Jeremiah), and others.
- **The town**: most often identified with Jerusalem (Bayt al-Maqdis) after its
  destruction by Nebuchadnezzar (Bukhtanaṣṣar); other places are named.
- **Food and drink**: figs or grapes; juice or milk.
- **The town rebuilt** during the hundred years: some reports; not in the Quran.

These appear only in panels labelled *Attributed tradition* and in the About
note “Who was he? Which town?”. The man is never given a name in narration or
in any Quranic statement, and the town is never located (both tested).

## 6. Depiction

- **The man** is not named and is shown only as a generic, faceless, robed
  silhouette, mostly at a distance (some reports identify him with a prophet;
  the series never depicts prophets with faces). No dialogue is invented: his
  words appear only as verse quotations.
- **His death is not shown.** He lies down in the shade; his form is veiled
  (fades away) as the hundred years begin, and returns when he is brought back
  to life, then sits up.
- **The hundred years** are marked only symbolically: slow, smooth day/night
  cycles (about one every 3.6 s — no flashing; none with “reduce motion”),
  seasons greening and fading, drifting sand, and a sapling growing into a tree,
  with a years counter. The Quran does not describe that time.
- **The food and drink** stay exactly as they were.
- **The donkey** fades like dust during the hundred years, leaving a few
  **smooth, pale, abstract fragments** half-buried in sand — no skeleton, skull,
  wound or decay. Its restoration: the fragments rise and come together in the
  animal’s outline, a soft warm light, then its form fills in. No gore and
  nothing anatomical; how it happened is not described in the Quran and is not
  claimed.
- **The land coming to life** at the end (grass, flowers, trees in leaf, birds)
  is a symbolic image tied to the words of 30:50 — 2:259 does not say the town
  or the land was restored, and the panels say so.
- No music, no voices; quiet procedural natural sounds only.

## 7. Reconstruction

The town (plan, stone houses, fallen roofs, wall, gates, well, the large
building), the road, fields, terraces, olive trees, the resting place (tree,
wall, shade), the man’s appearance and actions, the donkey’s appearance and
tack, the basket and jug, the times of day (beyond the labelled
interpretation), the signs of time passing, the restoration imagery and all
sounds. The landscape is a generic ancient Near Eastern hill country and copies
no real site.

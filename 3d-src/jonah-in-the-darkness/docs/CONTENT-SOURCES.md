# Content and sources

## Primary source

The narrative follows the Quran. Bundled passages (18 verses):

| Surah | Verses | Used for |
| --- | --- | --- |
| Al-Anbiya' (21) | 87–88 | Dhu'n-Nun went off in anger; he cried out "in the darkness(es)" — the supplication; "Then we heard his prayer and saved him from the anguish. Thus we save believers." |
| As-Saffat (37) | 139–148 | Jonah among the messengers; he fled to the laden ship; the drawing of lots; the fish swallowed him; had he not glorified God he would have stayed in its belly; cast on the bare shore while sick; the gourd plant; sent to a hundred thousand or more, who believed |
| Yunus (10) | 98 | His people: the community that believed in time, and the punishment of disgrace was lifted from them |
| Al-Qalam (68) | 48–50 | "him of the fish", who cried out in despair; favour from his Lord; chosen and placed among the righteous |
| An-Nisa' (4) | 163 | Named among those to whom revelation was given (introduction only) |
| Al-An'am (6) | 86 | Named with Ishmael, Elisha and Lot (introduction only) |

### Arabic text

Tanzil Quran Text (Uthmani, version 1.1, with pause marks, sajdah and
rub-el-hizb signs and superscript alef), reproduced **verbatim** from
https://tanzil.net under CC BY 3.0 and Tanzil's terms (no changes allowed;
source and link shown). For the supplication, the **Tanzil Quran Text
(Simple, version 1.1)** of 21:87 is also bundled. Both copyright blocks are
stored in the data files, and the attribution with a link is shown with every
verse list in the app.

**Verification** (`npm run quran:verify`, run on 2026-10-09/10): all 18
Uthmani verses compared with the Quran.com API (`text_uthmani`) and
AlQuran.cloud (`quran-uthmani`): **0 letter-level differences** against both
(20 comparisons differ only in optional marks or their encoding —
informational). The Simple 21:87 matched AlQuran.cloud's `quran-simple`
letter for letter. All 18 Pickthall verses matched AlQuran.cloud's
`en.pickthall` exactly.

### The supplication

Displayed as لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ.
It is derived in code (`SUPPLICATION` in `src/content/quran/quran.ts`) from
the Tanzil Simple text of 21:87: the words after أَن ("that"). In the verse the
first word is written لَّا, with a shadda, because it joins أَن; standing
alone it is written لَا — the only change. Tests check that the result is the
verse's ending (with that one change), that it has the same letters as the
Uthmani verse, and that it equals the text given in the brief after Unicode
normalisation (the Tanzil file stores the shadda before the vowel; the brief
had the vowel first — the same text, encoded in a different order).

Translation shown: Pickthall's own words from 21:87, "There is no Allah save
Thee. Be Thou Glorified! Lo! I have been a wrong-doer." The brief suggested a
modern rendering ("There is no deity except You; glory be to You. Indeed, I
have been among the wrongdoers."). That wording is close to Saheeh
International, which is under copyright, so it is **not** presented as a
translation. Instead the same meanings are given as a **word-by-word study
aid** (لَا إِلَٰهَ — there is no deity; إِلَّا أَنتَ — except You; سُبْحَانَكَ —
glory be to You; إِنِّي كُنتُ — indeed, I have been; مِنَ الظَّالِمِينَ — among
the wrongdoers), labelled "a study aid, not a published translation". If the
website has permission to use another translation, add it in
`src/content/quran/quran.ts` and the locale bundle.

No recitation audio is included.

### Translation

M. M. Pickthall, *The Meaning of the Glorious Koran* (1930), from the Tanzil
translation file `en.pickthall`. The 1930 translation is in the public domain
in the United States (works published in 1930 entered the US public domain on
1 January 2026) and in countries with a term of life + 70 years or less (the
translator died in 1936). Tanzil distributes its translation files for
non-commercial use; this project is educational and non-commercial. The app
always labels the translation and states that a translation conveys meaning
and cannot replace the Arabic text.

### Kurdish and Arabic

* **Central Kurdish (ckb)** — وەرگێڕانی هێڤی, the Hevi translation by Aland Kawa Ali Ahmad,
  read verbatim from the translator's database (`E_Hevi.db`, table `Ayats`, column `hevi`) and
  used with his permission (`src/content/quran/data/ckb.hevi.json`). Kurdish narration quotes it
  verbatim in «…». In the supplication card the Kurdish rendering is Hevi's own words, cut from
  his text of 21:87 (the part between « and »): «هیچ پەرستراوێک نییە بەدەر لە تۆ، بێگەردیی
  تەواوەتی بۆ تۆ! بەڕاستی لە زاڵمان بووم.» The Kurdish word-by-word glosses follow Hevi's wording
  where it maps to each Arabic word group and are labelled as a study aid, not a translation.
  Hevi writes ذا النون (21:87) as ”زەننون“; the narration explains that this is Yunus.
* **Arabic (ar)** — the verse itself, with **al-Tafsir al-Muyassar** (King Fahd Glorious Quran
  Printing Complex; Tanzil file `ar.muyassar`) shown with the visible label `التفسير الميسر:` as
  an explanation, never as a translation (`ar.muyassar.json`). Arabic narration quotes the
  verses in ﴿…﴾ in the Tanzil Simple spelling (`ar.simple.json`, used only by the tests). The
  supplication is shown in Arabic only, with brief Arabic word explanations labelled as a study
  aid; the Latin transliteration is hidden.
* Both files are produced by `scripts/fetch-locale-quran.mjs` for exactly the bundled verse keys.
* The Tirmidhi hadith is paraphrased and cited in Kurdish and Arabic, never quoted.

## Other sources cited (labelled, never as Quran)

* **Hadith** — Jami‘ at-Tirmidhi no. 3505 (Chapters on Supplication), narrated
  by Sa‘d ibn Abi Waqqas: these words are "the supplication of Dhu'n-Nun in
  the belly of the fish", and a Muslim who calls on God with them for anything
  is answered; graded sahih by Ahmad Shakir and al-Albani. Paraphrased (not
  quoted), shown only in the supplication's information panel, labelled
  "Tradition & later sources" and "a hadith report, not a verse of the Quran".
  It is not used in the narration. Hadith also name him Yunus ibn Matta (e.g.
  Sahih al-Bukhari).
* **Commentaries (tafsir)** — the "three darknesses" (the night, the sea, the
  belly of the fish) as reported from Ibn Mas‘ud and Ibn ‘Abbas in the
  commentaries of al-Tabari and Ibn Kathir; his anger being with his people;
  abaqa ("fled", like a runaway servant); al-fulk al-mashhun (loaded to
  capacity); the lots deciding who would leave an endangered ship; yaqtin as
  the gourd; al-‘ara’ as open, bare land; the image of his weakness; the
  differing views on 37:147. Always labelled "Interpretation".
* **The Bible, Book of Jonah** — Joppa and Tarshish (1:3), the storm (1:4),
  the sailors' lots (1:7), the "great fish" and "three days and three nights"
  (1:17), dry land (2:10), Nineveh (1:2; 3:3), the qiqayon plant (4:6); Jonah
  son of Amittai (1:1; 2 Kings 14:25). Always labelled "Tradition & later
  sources" and marked as not stated in the Quran.

## Narration policy

* Narration is written in the narrator's own words, summarises the verses and
  always gives references. It is **not** a translation and is labelled
  "Narrator".
* No dialogue is invented. Text in double quotation marks is Pickthall
  verbatim; `tests/content.test.ts` checks every quotation against the cited
  verses (in narration and in Quranic statements).
* The optional device voice reads only the narrator text — never verses.

## Classification of statements

* **Quranic statement** — stated in the Quran; always carries verse references
  (enforced by tests).
* **Interpretation** — an interpretation of the verses or a view of
  commentators.
* **Tradition & later sources** — hadith reports, the Bible's Book of Jonah,
  identifications such as Nineveh. Never presented as Quranic (a test checks
  that whale, storm, Nineveh, three days, Joppa and Tarshish never appear in a
  Quranic statement).
* **Artistic reconstruction** — everything made for the experience.

## What is an artistic reconstruction

* The town, the harbour, the jetty, the coast, the shore and their positions;
  the ship, its cargo, rigging and sailors.
* The night sea and the dawn (the Quran gives no times of day; the night
  follows the common interpretation of the darknesses).
* The form, size (~30 m), colour and movement of the great fish (the Quran
  says only al-hut, "the fish"), and the enclosed space within it.
* **The light that represents Yunus** — a symbol chosen for this experience;
  not a description of his appearance and not a claim that he gave off light.
  Its warming during the supplication is an image of hope, not a miracle.
* The paths, timings and camera work; the fades where the Quran is silent (how
  he left the ship, how he came onto the shore).
* The gourd plant's shape and growth; all sounds.

## Depiction and respect

* Yunus is never depicted; the sailors are faceless silhouettes.
* No graphic detail: the creature has no teeth, its mouth is suggested only by
  a darkening line, the enclosed space is abstract and dark.
* No jump scares, sudden loud sounds, strobing or exaggerated supernatural
  effects. Camera moves are slow; reduced motion makes them gentler still.

## Reviewing content

* UI strings: `src/content/locales/en/ui.ts`
* Chapter narration: `src/content/locales/en/chapters.ts`
* Information panels: `src/content/locales/en/hotspots.ts`
* Captions, viewpoint and classification names: `src/content/locales/en/index.ts`
* The supplication and word-by-word meanings: `src/content/quran/quran.ts`
* Chapter timing, camera shots, events and references: `src/narrative/chapters.ts`

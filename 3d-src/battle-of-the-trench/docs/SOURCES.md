# Sources

## Quran (primary source)

| Text | Source | Licence |
| --- | --- | --- |
| Arabic, Al-Ahzab 33:9–27 | Tanzil Quran Text (Uthmani, v1.1), https://tanzil.net — verified against api.alquran.cloud (quran-uthmani) and api.quran.com (King Fahd Complex Uthmani) | CC BY 3.0, verbatim |
| English | M. M. Pickthall, *The Meaning of the Glorious Koran* (1930) — tanzil.net, verified against api.alquran.cloud (en.pickthall) and quran.com (translation 19) | Public domain |
| Central Kurdish (`ckb`) | Hevi translation (وەرگێڕانی هێڤی) by Aland Kawa Ali Ahmad, from the translator's database (`E_Hevi.db`, table `Ayats`) via `scripts/fetch-locale-quran.mjs` | © the translator; used with permission |
| Arabic explanation (`ar`) | al-Tafsir al-Muyassar (King Fahd Glorious Quran Printing Complex), Tanzil `ar.muyassar`, via `scripts/fetch-locale-quran.mjs`; labelled as tafsir, not translation | Tanzil terms, with attribution |

Every verse in the reader links to `https://quran.com/33/<ayah>` for other
translations and commentary.

## Hadith (cited by number, sunnah.com numbering; paraphrased)

| Reference | Used for |
| --- | --- |
| [Sahih al-Bukhari 4099](https://sunnah.com/bukhari:4099) (Anas) | Digging on a cold morning without servants; the prayer for the Ansar and the Emigrants |
| [Sahih al-Bukhari 4100](https://sunnah.com/bukhari:4100) (Anas) | Carrying the earth; the pledge verses; barley cooked in old fat for the hungry |
| [Sahih al-Bukhari 4101](https://sunnah.com/bukhari:4101) (Jabir) | The hard rock; three days without food; the stone tied over the stomach |
| [Sahih al-Bukhari 4106](https://sunnah.com/bukhari:4106), [2837](https://sunnah.com/bukhari:2837) (al-Baraʾ) | The Prophet carrying earth; the verses of Ibn Rawaha |
| [Sahih al-Bukhari 4103](https://sunnah.com/bukhari:4103) (ʿAʾisha) | 33:10 refers to the day of the Trench |
| [Sahih al-Bukhari 596](https://sunnah.com/bukhari:596), [4112](https://sunnah.com/bukhari:4112) (Jabir) | The afternoon prayer delayed until after sunset |
| [Sahih al-Bukhari 1035](https://sunnah.com/bukhari:1035), [4105](https://sunnah.com/bukhari:4105) (Ibn ʿAbbas) | Victory given by al-ṣabā, the east wind |
| [Sahih Muslim 1788](https://sunnah.com/muslim:1788) (Hudhayfa) | The night of violent wind and cold; Abu Sufyan warming his back at a fire |
| [Sahih al-Bukhari 4110](https://sunnah.com/bukhari:4110) (Sulayman ibn Surad) | "From now on we will go to them, and they will not come to us" |
| [Sahih al-Bukhari 4122](https://sunnah.com/bukhari:4122) (ʿAʾisha) | Saʿd ibn Muʿadh wounded at the Trench; the march to Banu Qurayza |
| [Sahih al-Bukhari 3043](https://sunnah.com/bukhari:3043), [4121](https://sunnah.com/bukhari:4121) (Abu Saʿid al-Khudri) | The judgement of Saʿd ibn Muʿadh |

The hadith numbers and wording were checked against the public
fawazahmed0/hadith-api dataset (which uses the same Bukhari numbering) and, for
Muslim 1788, against sunnah.com search results.

## Biographies and later scholarship (cited by work)

- **Ibn Ishaq** (d. c. 767), *Sirat Rasul Allah*, recension of Ibn Hisham;
  English: A. Guillaume, *The Life of Muhammad* (Oxford University Press, 1955).
  Used for: the date; the Banu al-Nadir leaders rallying Quraysh and Ghatafan;
  the figures (about 10,000 and 3,000); the camps (Quraysh where the
  watercourses meet near Ruma, Ghatafan beside Uhud, the believers with their
  backs to Salʿ); women and children in the fortified houses; the horsemen
  finding the trench a stratagem unknown to the Arabs; Huyayy ibn Akhtab and
  Kaʿb ibn Asad; the siege of twenty-odd nights; Nuʿaym ibn Masʿud; the wind on
  cold nights and Abu Sufyan's words; the siege of Banu Qurayza (twenty-five
  nights).
- **al-Waqidi** (d. 823), *Kitab al-Maghazi* — Salman's proposal; about six
  days of digging.
- **Ibn Saʿd** (d. 845), *al-Tabaqat al-Kubra* — Salman's proposal.
- **al-Tabari** (d. 923), *Jamiʿ al-Bayan* on 33:9–27 — "from every side";
  the unseen hosts as angels; views on "land ye have not trodden".
- **al-Zamakhshari** (d. 1144), *al-Kashshaf* on 33:10 — Ghatafan from the
  upper (eastern) side, Quraysh from the lower (western) side.
- **Ibn Kathir** (d. 1373), *Tafsir al-Qurʾan al-ʿAzim* on 33:9–27 — the
  leaders (Abu Sufyan, ʿUyayna ibn Hisn), the strongholds south-east of
  Madinah, the angels. [quran.com](https://quran.com/33:9/tafsirs/en-tafisr-ibn-kathir)
- **al-Samhudi** (d. 1506), *Wafaʾ al-Wafa* — the topography of Madinah and
  the line of the trench between the lava fields.

## What is not from any source

Everything visual that the sources do not describe is labelled
**Reconstruction** in the experience (see CONTENT-POLICY.md §7).

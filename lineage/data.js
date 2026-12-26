// The lineage of Muhammad ﷺ and of Jesus for /lineage/ (see LINEAGE.md): the people, the captions and
// every source.
//
// Jesus's line (GEN_J) leaves the main chain at Abraham. It joins two passages of al-Tabari's Tarikh:
// Isaac to David (Leiden I, 559) and, from Ibn Ishaq, Solomon to Mary (Leiden I, 712).
//
// The main chain is Ibn Ishaq's, as preserved by Ibn Hisham, al-Sira al-Nabawiyya, ed. al-Saqqa,
// al-Abyari and Shalabi, vol. 1 ("IH" below; references are vol:page). Index 0 = Adam
// (generation 1). Each person and caption carries the references it rests on; cite() turns a
// reference into the reader's language, and a Quran reference into a link to /ayat/.
//
// GEN rows: [English, Arabic, Central Kurdish, seconds the line spends on this generation, era, options].
// The seconds and the line lengths ("life") are only the animation's pacing: the sources give no
// lifespans, and the page shows no dates.
(function () {
  'use strict';

  // Prophets' names carry an honorific, as in the videos: (PBUH) in English, (عليه السلام) in Arabic
  // and (د.خ) in Kurdish; Muhammad keeps ﷺ. A name given here gets it wherever it is shown (on the
  // line, in the card, in the list). Text that names a prophet carries it inline, except inside a
  // Quran or hadith quotation or a caption that renders one. Between \u0001 and \u0002 it is drawn
  // smaller than the name. Enoch is not marked: Ibn Ishaq only says "so they claim" he is Idris.
  var PROPHETS = ['ADAM', 'NOAH', 'ABRAHAM', 'ISHMAEL', 'ISAAC', 'JACOB', 'JOSEPH', 'MOSES', 'AARON', 'DAVID', 'SOLOMON', 'JESUS'];
  var HON = { en: '(pbuh)', ar: '(عليه السلام)', ckb: '(د.خ)' };

  var ERAS = {
    shith:   { c: [186, 180, 246], en: 'LINE OF SETH',    ar: 'نسل شيث',     ckb: 'نەوەی شیس' },
    sam:     { c: [124, 212, 192], en: 'LINE OF SHEM',    ar: 'نسل سام',     ckb: 'نەوەی سام' },
    ismail:  { c: [228, 186, 112], en: 'LINE OF ISHMAEL \u0001(PBUH)\u0002', ar: 'نسل إسماعيل \u0001(عليه السلام)\u0002', ckb: 'نەوەی ئیسماعیل \u0001(د.خ)\u0002' },
    adnan:   { c: [236, 146, 116], en: 'LINE OF ADNAN',   ar: 'نسل عدنان',   ckb: 'نەوەی عەدنان' },
    kinana:  { c: [236, 146, 116], en: 'BANU KINANAH',    ar: 'بنو كنانة',   ckb: 'بەنو کینانە' },
    quraysh: { c: [240, 152, 128], en: 'QURAYSH',         ar: 'قريش',        ckb: 'قوڕەیش' },
    hashim:  { c: [246, 206, 124], en: 'BANU HASHIM',     ar: 'بنو هاشم',    ckb: 'بەنو هاشم' },
    // Jesus's side: these bands are reading aids, not ancient categories.
    isaac:   { c: [150, 204, 248], en: 'LINE OF ISAAC \u0001(PBUH)\u0002', ar: 'نسل إسحاق \u0001(عليه السلام)\u0002', ckb: 'نەوەی ئیسحاق \u0001(د.خ)\u0002' },
    judah:   { c: [122, 174, 250], en: 'TRIBE OF JUDAH',  ar: 'سبط يهوذا',   ckb: 'تیرەی یەهووزا' },
    david:   { c: [170, 166, 250], en: 'HOUSE OF DAVID \u0001(PBUH)\u0002', ar: 'آل داود \u0001(عليه السلام)\u0002', ckb: 'بنەماڵەی داود \u0001(د.خ)\u0002' },
    imran:   { c: [202, 190, 250], en: 'FAMILY OF IMRAN', ar: 'آل عمران',    ckb: 'بنەماڵەی عیمران' }
  };

  var GEN = [
    ['ADAM', 'آدم', 'ئادەم', 4.6, 'shith'],
    ['SETH', 'شيث', 'شیس', 2.4, 'shith'],
    ['ENOSH', 'يانش', 'یانیش', 2.4, 'shith'],
    ['KENAN', 'قينن', 'قەینەن', 1.4, 'shith'],
    ['MAHALALEL', 'مهليل', 'مەهلیل', 1.3, 'shith'],
    ['JARED', 'يرد', 'یەرد', 1.3, 'shith'],
    ['ENOCH', 'أخنوخ', 'ئەخنووخ', 3.0, 'shith'],
    ['METHUSELAH', 'متوشلخ', 'مەتووشەلەخ', 1.3, 'shith'],
    ['LAMECH', 'لمك', 'لەمک', 1.4, 'shith'],
    ['NOAH', 'نوح', 'نووح', 2.0, 'shith', { life: 3.0, survivor: true }],
    ['SHEM', 'سام', 'سام', 4.6, 'sam', { survivor: true }],
    ['ARPHAXAD', 'أرفخشذ', 'ئەرفەخشەز', 1.3, 'sam'],
    ['SHELAH', 'شالخ', 'شالیخ', 1.3, 'sam'],
    ['EBER', 'عيبر', 'عەیبەر', 2.8, 'sam'],
    ['PELEG', 'فالخ', 'فالیخ', 1.3, 'sam'],
    ['REU', 'راعو', 'ڕاعوو', 1.2, 'sam'],
    ['SERUG', 'ساروغ', 'سارووغ', 1.2, 'sam'],
    ['NAHOR', 'ناحور', 'ناحوور', 1.2, 'sam'],
    ['TERAH', 'تارح', 'تارەح', 1.5, 'sam'],
    ['ABRAHAM', 'إبراهيم', 'ئیبراهیم', 3.0, 'sam'],
    ['ISHMAEL', 'إسماعيل', 'ئیسماعیل', 4.8, 'ismail'],
    ['NEBAIOTH', 'نابت', 'نابیت', 4.6, 'ismail', { disputed: true }],
    ['YASHJUB', 'يشجب', 'یەشجوب', 1.4, 'ismail', { disputed: true }],
    ["YA'RUB", 'يعرب', 'یەعروب', 2.6, 'ismail', { disputed: true }],
    ['TAYRAH', 'تيرح', 'تەیرەح', 1.3, 'ismail', { disputed: true }],
    ['NAHOR', 'ناحور', 'ناحوور', 2.6, 'ismail', { disputed: true }],
    ['MUQAWWAM', 'مقوّم', 'موقەووەم', 1.3, 'ismail', { disputed: true }],
    ['UDD', 'أُدّ', 'ئود', 1.3, 'ismail', { disputed: true }],
    ['ADNAN', 'عدنان', 'عەدنان', 3.4, 'adnan'],
    ["MA'ADD", 'معدّ', 'مەعەد', 1.15, 'adnan'],
    ['NIZAR', 'نزار', 'نیزار', 1.15, 'adnan'],
    ['MUDAR', 'مضر', 'موزەر', 1.15, 'adnan'],
    ['ILYAS', 'إلياس', 'ئیلیاس', 1.15, 'adnan'],
    ['MUDRIKAH', 'مدركة', 'مودریکە', 1.15, 'adnan'],
    ['KHUZAYMAH', 'خزيمة', 'خوزەیمە', 1.15, 'adnan'],
    ['KINANAH', 'كنانة', 'کینانە', 2.9, 'kinana'],
    ['AL-NADR', 'النضر', 'نەزر', 2.9, 'quraysh'],
    ['MALIK', 'مالك', 'مالیک', 1.1, 'quraysh'],
    ['FIHR', 'فهر', 'فیهر', 1.1, 'quraysh'],
    ['GHALIB', 'غالب', 'غالیب', 1.1, 'quraysh'],
    ["LU'AYY", 'لؤيّ', 'لوئەی', 1.15, 'quraysh'],
    ["KA'B", 'كعب', 'کەعب', 1.2, 'quraysh'],
    ['MURRAH', 'مرّة', 'مورڕە', 2.8, 'quraysh'],
    ['KILAB', 'كلاب', 'کیلاب', 2.8, 'quraysh'],
    ['QUSAYY', 'قصيّ', 'قوسەی', 2.8, 'quraysh'],
    ['ABD MANAF', 'عبد مناف', 'عەبدومەناف', 2.8, 'quraysh'],
    ['HASHIM', 'هاشم', 'هاشم', 2.8, 'hashim', { life: 1.35 }],          // died while his son was a boy: IH 1:137
    ['ABD AL-MUTTALIB', 'عبد المطلب', 'عەبدولموتەلیب', 2.0, 'hashim'],
    ['ABDULLAH', 'عبد الله', 'عەبدوڵڵا', 3.0, 'hashim', { life: 1.0 }], // died before the birth: IH 1:158
    ['MUHAMMAD ﷺ', 'محمد ﷺ', 'محەممەد ﷺ', 4.4, 'hashim', { life: 99, prophet: true }]
  ];

  // Genesis chapter:verse for generations 1–21 (Masoretic text).
  var GENESIS = ['5:1–3', '5:3', '5:6', '5:9', '5:12', '5:15', '5:18', '5:21', '5:25', '5:28–29', '5:32',
    '11:10', '11:12', '11:14', '11:16', '11:18', '11:20', '11:22', '11:24', '11:26', '16:15'];

  // Notes on the main line, by index (text and the references it rests on). The Kurdish keeps the
  // wording of the videos this page was made with, where they say the same thing.
  var INFO = {
    0: [{ t: { en: 'Adam (pbuh) is created from clay', ar: 'خلق الله آدم (عليه السلام) من طين', ckb: 'خوا ئادەمی (د.خ) لە قوڕ دروست کرد' }, r: [['Q', 38, '71–72']] }],
    6: [{ t: { en: 'Ibn Ishaq: he is the prophet Idris (pbuh), “so they claim, and God knows best”', ar: '«وهو إدريس النبي فيما يزعمون، والله أعلم»', ckb: 'ئەخنووخ: «دەڵێن ئیدریسی پێغەمبەرە»' }, r: [['IH', '1:3'], ['Q', 19, '56–57']] }],
    9: [{ t: { en: 'The Flood. His descendants survive', ar: 'الطوفان ﴿وَجَعَلْنَا ذُرِّيَّتَهُ هُمُ الْبَاقِينَ﴾', ckb: 'تۆفانەکە. تەنیا نەوەکانی ئەو مانەوە' }, r: [['Q', 37, '77']] }],
    11: [{ t: { en: 'al-Tabari adds a second Kenan (Qaynan) after him, as the Greek Septuagint does. Ibn Ishaq and the Hebrew text do not', ar: 'يزيد الطبري بعده «قينان» ثانيًا كما في الترجمة السبعينية اليونانية، ولا يذكره ابن إسحاق ولا النص العبري', ckb: 'تەبەری لە دوای ئەم «قەینان»ێکی تر زیاد دەکات، وەک وەرگێڕانی یۆنانیی حەفتایی. ئیبن ئیسحاق و دەقی عیبری ناوی ناهێنن' }, r: [['T', '1:205']] }],
    13: [{ t: { en: 'His other son Joktan is Qahtan, in Ibn Ishaq’s view', ar: 'وابنه يقطن هو قحطان عند ابن إسحاق', ckb: 'یەقتەنی کوڕی، بەپێی ئیبن ئیسحاق، هەمان قەحتانە' }, r: [['IH', '1:5']] }],
    18: [{ t: { en: 'He is Azar in the Quran, Terah to the genealogists', ar: 'هو آزر في القرآن، وتارح عند النسّابين', ckb: 'لە قورئاندا ئازەر، لای ڕەچەڵەکناسان تارەح' }, r: [['Q', 6, '74'], ['IH', '1:2']] }],
    19: [{ t: { en: 'Abraham and Ishmael raise the House', ar: '﴿وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ﴾', ckb: 'ئیبراهیم و ئیسماعیل بناغەی ماڵەکە (کەعبە) بەرز دەکەنەوە' }, r: [['Q', 2, '127']] }],
    20: [
      { t: { en: 'Ishmael and Isaac, granted in old age', ar: '﴿وَهَبَ لِي عَلَى الْكِبَرِ إِسْمَاعِيلَ وَإِسْحَاقَ﴾', ckb: 'ئیسماعیل و ئیسحاق لە پیریدا پێی بەخشران' }, r: [['Q', 14, '39']] },
      { t: { en: 'Ishmael (pbuh) has twelve sons', ar: 'لإسماعيل (عليه السلام) اثنا عشر ولدًا', ckb: 'ئیسماعیل (د.خ) دوازدە کوڕی هەبوو' }, r: [['IH', '1:4–5'], ['GEN', '25:13–15']] }
    ],
    21: [{ t: { en: 'The eldest son of Ishmael (pbuh). Many trace the line through Kedar, not Nebaioth', ar: 'أكبر ولد إسماعيل (عليه السلام)، وكثيرون يجعلون النسب من ولد قيذر لا نابت', ckb: 'گەورەترین کوڕی ئیسماعیل (د.خ). زۆرێک زنجیرەکە بە قەیزەردا دەبەن، نەک بە نابیتدا' }, r: [['IH', '1:4'], ['GEN', '25:13'], ['IS', '1:48']] }],
    27: [{ t: { en: 'Also given as Udad', ar: 'ويقال: أُدَد', ckb: 'بە «ئودەد»یش ناو براوە' }, r: [['IH', '1:1']] }],
    28: [{ t: { en: 'From Adnan to Muhammad ﷺ, the genealogists agree', ar: 'من عدنان إلى محمد ﷺ نسبٌ متّفقٌ عليه', ckb: 'لە عەدنانەوە تا محەممەد ﷺ، ڕەچەڵەکناسان کۆکن' }, r: [['ZAD', '1:53'], ['ISTIAB', '1:25–26'], ['BIDAYA', '3:360']] }],
    33: [{ t: { en: 'His name was Amir', ar: 'واسمه عامر', ckb: 'ناوی خۆی عامیر بوو' }, r: [['IH', '1:1']] }],
    35: [{ t: { en: '“God chose Kinanah from the children of Ishmael”', ar: '«إِنَّ اللَّهَ اصْطَفَى كِنَانَةَ مِنْ وَلَدِ إِسْمَاعِيلَ»', ckb: '«خوا کینانەی لە نەوەی ئیسماعیل هەڵبژارد»' }, r: [['MUSLIM', '2276']] }],
    36: [{ t: { en: 'Quraysh: descendants of al-Nadr, or, some say, of Fihr', ar: 'قريش: ولد النضر بن كنانة، ويقال: فهر بن مالك', ckb: 'قوڕەیش: نەوەی نەزرن؛ هەندێک دەڵێن نەوەی فیهرن' }, r: [['IH', '1:93']] }],
    43: [{ t: { en: 'Both parents of Muhammad ﷺ descend from Kilab', ar: 'أبوا محمد ﷺ كلاهما من ولد كلاب', ckb: 'دایک و باوکی محەممەد ﷺ هەردووکیان لە نەوەی کیلابن' }, r: [['IH', '1:104, 110']] }],
    44: [
      { t: { en: 'His name was Zayd', ar: 'واسمه زيد', ckb: 'ناوی خۆی زەید بوو' }, r: [['IH', '1:1']] },
      { t: { en: 'Qusayy gathers Quraysh into Mecca', ar: 'قصيّ يجمع قريشًا في مكة فسُمّي «مُجمِّعًا»', ckb: 'قوسەی قوڕەیشی لە مەککەدا کۆ کردەوە' }, r: [['IH', '1:124–125']] }
    ],
    45: [{ t: { en: 'His name was al-Mughirah', ar: 'واسمه المغيرة', ckb: 'ناوی خۆی موغیرە بوو' }, r: [['IH', '1:1']] }],
    46: [
      { t: { en: 'His name was Amr. He died at Gaza, on a trading journey', ar: 'واسمه عمرو، ومات بغزّة تاجرًا', ckb: 'ناوی خۆی عەمر بوو. لە غەززە، لە گەشتێکی بازرگانیدا مرد' }, r: [['IH', '1:1'], ['IH', '1:137']] },
      { t: { en: '“…and chose Banu Hashim from Quraysh”', ar: '«وَاصْطَفَى مِنْ قُرَيْشٍ بَنِي هَاشِمٍ»', ckb: '«...و لە قوڕەیشیش بەنو هاشمی هەڵبژارد»' }, r: [['MUSLIM', '2276']] }
    ],
    47: [{ t: { en: 'His name was Shaybah. He had ten sons', ar: 'واسمه شيبة، وله عشرة بنين', ckb: 'ناوی خۆی شەیبە بوو. دە کوڕی هەبوو' }, r: [['IH', '1:1'], ['IH', '1:108']] }],
    48: [{ t: { en: 'He died while Aminah was pregnant with Muhammad ﷺ', ar: 'هلك وأمّ رسول الله ﷺ حاملٌ به', ckb: 'کاتێک مرد کە ئامینە بە محەممەد ﷺ دووگیان بوو' }, r: [['IH', '1:158']] }],
    49: [
      { t: { en: 'Muhammad ﷺ is born', ar: 'وُلد محمد ﷺ', ckb: 'محەممەد ﷺ لەدایک بوو' }, r: [['IH', '1:158']] },
      { t: { en: 'Adam (pbuh) to Muhammad ﷺ: “generation after generation”', ar: '«بُعِثْتُ مِنْ خَيْرِ قُرُونِ بَنِي آدَمَ، قَرْنًا فَقَرْنًا»', ckb: 'لە ئادەمەوە (د.خ) تا محەممەد ﷺ: «نەوە دوای نەوە»' }, r: [['BUKHARI', '3557']], adamOnly: true },
      { t: { en: '“I am the prayer of my father Abraham”', ar: '«أَنَا دَعْوَةُ أَبِي إِبْرَاهِيمَ»', ckb: '«من نزای ئیبراهیمی باوکمم»' }, r: [['IH', '1:166'], ['AHMAD', '17150'], ['Q', 2, '129']] }
    ]
  };

  // Other people. g = the main-line index of the brother they are born beside (so their father is
  // GEN[g - 1]); p = the id of their parent instead. dt = birth offset from that brother's birth.
  // kind: named (labelled), unl (unlabelled), alt (the alternative chain), drown, maternal.
  // r = references; d = a note for the card; f = female.
  var R_ISH = [['IH', '1:4–5'], ['GEN', '25:13–15']]; // Ishmael's twelve sons
  var EXTRA = [
    { g: 1, dt: -0.70, en: 'CAIN', ar: 'قابيل', ckb: 'قابیل', kind: 'named', life: 3.2, ghosts: 4, r: [['Q', 5, '27–30'], ['T', '1:137']],
      d: { en: 'The two sons of Adam (pbuh): one kills the other', ar: 'ابنا آدم (عليه السلام): قتل أحدُهما الآخر', ckb: 'دوو کوڕەکەی ئادەم (د.خ): یەکێکیان ئەوی تریانی کوشت' } },
    { g: 1, dt: -0.58, en: 'ABEL', ar: 'هابيل', ckb: 'هابیل', kind: 'named', end: 0.80, ghosts: 0, r: [['Q', 5, '27–30'], ['T', '1:137']],
      d: { en: 'The two sons of Adam (pbuh): one kills the other', ar: 'ابنا آدم (عليه السلام): قتل أحدُهما الآخر', ckb: 'دوو کوڕەکەی ئادەم (د.خ): یەکێکیان ئەوی تریانی کوشت' } },
    { g: 10, dt: -0.22, en: 'HAM', ar: 'حام', ckb: 'حام', kind: 'named', life: 2.4, ghosts: 4, survivor: true, r: [['T', '1:173']] },
    { g: 10, dt: -0.10, kind: 'drown', life: 1.0, ghosts: 0, r: [['Q', 11, '42–43']],
      d: { en: 'A son of Noah (pbuh) who drowned in the Flood', ar: 'ابنٌ لنوح (عليه السلام) غرق في الطوفان', ckb: 'کوڕێکی نووح (د.خ) کە لە تۆفانەکەدا خنکا' } },
    { g: 10, dt: 0.18, en: 'JAPHETH', ar: 'يافث', ckb: 'یافیس', kind: 'named', life: 2.4, ghosts: 4, survivor: true, r: [['T', '1:173']] },
    { g: 14, dt: 0.22, en: 'JOKTAN', ar: 'يقطن', ckb: 'یەقتەن', kind: 'named', life: 2.2, ghosts: 3, r: [['IH', '1:5']],
      d: { en: 'Ibn Ishaq: he is Qahtan', ar: 'وهو قحطان عند ابن إسحاق', ckb: 'بەپێی ئیبن ئیسحاق، هەمان قەحتانە' } },
    { g: 20, dt: 0.30, id: 'isaac', en: 'ISAAC', ar: 'إسحاق', ckb: 'ئیسحاق', kind: 'named', life: 2.4, ghosts: 1, r: [['Q', 14, '39']],
      d: { en: 'Ishmael and Isaac, granted in old age', ar: '﴿وَهَبَ لِي عَلَى الْكِبَرِ إِسْمَاعِيلَ وَإِسْحَاقَ﴾', ckb: 'ئیسماعیل و ئیسحاق لە پیریدا پێی بەخشران' } },
    { p: 'isaac', b: 21.35, en: 'JACOB', ar: 'يعقوب', ckb: 'یەعقووب', kind: 'named', life: 2.2, ghosts: 4, r: [['Q', 29, '27']] },
    { g: 21, dt: 0.12, en: 'KEDAR', ar: 'قيذر', ckb: 'قەیزەر', kind: 'alt', end: 28.0, converge: [25.2, 28.0, 0], r: [['IH', '1:4'], ['IS', '1:48']],
      d: { en: 'Many trace the line through Kedar, not Nebaioth', ar: 'وكثيرون يجعلونه من ولد قيذر لا نابت', ckb: 'زۆرێک زنجیرەکە بە قەیزەردا دەبەن، نەک بە نابیتدا' } },
    { g: 21, dt: -0.30, kind: 'unl', life: 1.6, ghosts: 1, r: R_ISH }, { g: 21, dt: -0.18, kind: 'unl', life: 2.0, ghosts: 1, r: R_ISH },
    { g: 21, dt: 0.24, kind: 'unl', life: 1.8, ghosts: 1, r: R_ISH }, { g: 21, dt: 0.33, kind: 'unl', life: 1.5, ghosts: 1, r: R_ISH },
    { g: 21, dt: 0.40, kind: 'unl', life: 2.1, ghosts: 1, r: R_ISH }, { g: 21, dt: 0.47, kind: 'unl', life: 1.7, ghosts: 1, r: R_ISH },
    { g: 21, dt: 0.55, kind: 'unl', life: 1.9, ghosts: 1, r: R_ISH }, { g: 21, dt: 0.62, kind: 'unl', life: 1.6, ghosts: 1, r: R_ISH },
    { g: 21, dt: 0.70, kind: 'unl', life: 2.0, ghosts: 1, r: R_ISH }, { g: 21, dt: 0.78, kind: 'unl', life: 1.8, ghosts: 1, r: R_ISH },
    { g: 29, dt: 0.22, en: 'AKK', ar: 'عكّ', ckb: 'عەک', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:8']] },
    { g: 30, dt: -0.22, en: "QUDA'AH", ar: 'قضاعة', ckb: 'قوزاعە', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:10']] },
    { g: 30, dt: 0.25, en: 'QUNUS', ar: 'قنص', ckb: 'قونوس', kind: 'named', life: 1.6, ghosts: 1, r: [['IH', '1:10']] },
    { g: 31, dt: -0.22, en: "RABI'AH", ar: 'ربيعة', ckb: 'ڕەبیعە', kind: 'named', life: 2.0, ghosts: 3, r: [['IH', '1:73']] },
    { g: 31, dt: 0.28, en: 'ANMAR', ar: 'أنمار', ckb: 'ئەنمار', kind: 'named', life: 1.6, ghosts: 2, r: [['IH', '1:73']] },
    { g: 32, dt: 0.22, en: 'AYLAN', ar: 'عيلان', ckb: 'عەیلان', kind: 'named', life: 2.0, ghosts: 3, r: [['IH', '1:75']] },
    { g: 33, dt: -0.22, en: 'TABIKHAH', ar: 'طابخة', ckb: 'تابیخە', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:75']] },
    { g: 33, dt: 0.26, en: "QAMA'AH", ar: 'قمعة', ckb: 'قەمەعە', kind: 'named', life: 1.6, ghosts: 1, r: [['IH', '1:75']] },
    { g: 34, dt: 0.22, en: 'HUDHAYL', ar: 'هذيل', ckb: 'هوزەیل', kind: 'named', life: 1.9, ghosts: 2, r: [['IH', '1:92']] },
    { g: 35, dt: -0.22, en: 'ASAD', ar: 'أسد', ckb: 'ئەسەد', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:92–93']] },
    { g: 35, dt: 0.20, kind: 'unl', life: 1.4, ghosts: 0, r: [['IH', '1:92–93']] },
    { g: 35, dt: 0.30, en: 'AL-HUN', ar: 'الهون', ckb: 'هوون', kind: 'named', life: 1.6, ghosts: 1, r: [['IH', '1:92–93']] },
    { g: 36, dt: -0.25, en: 'MALIK', ar: 'مالك', ckb: 'مالیک', kind: 'named', life: 1.6, ghosts: 1, r: [['IH', '1:93']] },
    { g: 36, dt: 0.20, en: 'ABD MANAT', ar: 'عبد مناة', ckb: 'عەبدومەنات', kind: 'named', life: 1.6, ghosts: 1, r: [['IH', '1:93']] },
    { g: 36, dt: 0.34, en: 'MILKAN', ar: 'ملكان', ckb: 'میلکان', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:93']] },
    { g: 37, dt: 0.22, en: 'YAKHLUD', ar: 'يخلد', ckb: 'یەخلود', kind: 'named', life: 1.4, ghosts: 1, r: [['IH', '1:94']] },
    { g: 39, dt: -0.22, en: 'MUHARIB', ar: 'محارب', ckb: 'موحاریب', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:95']] },
    { g: 39, dt: 0.20, en: 'AL-HARITH', ar: 'الحارث', ckb: 'حاریس', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:95']] },
    { g: 39, dt: 0.33, kind: 'unl', life: 1.3, ghosts: 0, r: [['IH', '1:95']] },
    { g: 40, dt: 0.22, en: 'TAYM AL-ADRAM', ar: 'تيم الأدرم', ckb: 'تەیمی ئەدرەم', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:95']] },
    { g: 41, dt: -0.22, en: 'AMIR', ar: 'عامر', ckb: 'عامیر', kind: 'named', life: 1.6, ghosts: 1, r: [['IH', '1:96–100']] },
    { g: 41, dt: 0.20, en: 'SAMAH', ar: 'سامة', ckb: 'سامە', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:96–100']] },
    { g: 41, dt: 0.33, en: 'AWF', ar: 'عوف', ckb: 'عەوف', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:96–100']] },
    { g: 42, dt: -0.22, en: 'ADI', ar: 'عديّ', ckb: 'عەدی', kind: 'named', life: 2.4, ghosts: 3, hl: true, r: [['IS', '3:201'], ['IH', '1:103']],
      d: { en: 'Forefather of Umar’s clan', ar: 'جدّ بني عديّ، قوم عمر', ckb: 'باپیرە گەورەی هۆزەکەی عومەر' } },
    { g: 42, dt: 0.25, en: 'HUSAYS', ar: 'هصيص', ckb: 'هوسەیس', kind: 'named', life: 1.7, ghosts: 1, r: [['IH', '1:103']] },
    { g: 43, dt: -0.22, en: 'TAYM', ar: 'تيم', ckb: 'تەیم', kind: 'named', life: 2.4, ghosts: 3, hl: true, r: [['IH', '1:103, 249']],
      d: { en: 'Forefather of Abu Bakr’s clan', ar: 'جدّ بني تيم، قوم أبي بكر', ckb: 'باپیرە گەورەی هۆزەکەی ئەبوبەکر' } },
    { g: 43, dt: 0.25, en: 'YAQAZAH', ar: 'يقظة', ckb: 'یەقەزە', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:103']] },
    { g: 44, dt: 0.22, id: 'zuhrah', en: 'ZUHRAH', ar: 'زهرة', ckb: 'زوهرە', kind: 'maternal', life: 2.4, ghosts: 1, r: [['IH', '1:104, 110']],
      d: { en: 'Forefather of Aminah, the mother of Muhammad ﷺ', ar: 'جدّ آمنة أمّ محمد ﷺ', ckb: 'باپیرە گەورەی ئامینە، دایکی محەممەد ﷺ' } },
    { p: 'zuhrah', b: 45.40, id: 'abdmanafz', en: 'ABD MANAF', ar: 'عبد مناف', ckb: 'عەبدومەناف', unl: true, kind: 'maternal', life: 2.3, ghosts: 1, r: [['IH', '1:110']],
      d: { en: 'Grandfather of Aminah', ar: 'جدّ آمنة', ckb: 'باپیرەی ئامینە' } },
    { p: 'abdmanafz', b: 46.65, id: 'wahb', en: 'WAHB', ar: 'وهب', ckb: 'وەهب', kind: 'maternal', life: 2.2, ghosts: 1, converge: [46.85, 48.4, 150], r: [['IH', '1:110']],
      d: { en: 'Father of Aminah', ar: 'والد آمنة', ckb: 'باوکی ئامینە' } },
    { p: 'wahb', b: 47.95, id: 'aminah', en: 'AMINAH', ar: 'آمنة', ckb: 'ئامینە', f: true, kind: 'maternal', end: 49.40, converge: [48.0, 48.85, 62], r: [['IH', '1:110']],
      d: { en: 'Mother of Muhammad ﷺ', ar: 'أمّ محمد ﷺ', ckb: 'دایکی محەممەد ﷺ' } },
    { g: 45, dt: -0.22, en: 'ABD AL-DAR', ar: 'عبد الدار', ckb: 'عەبدوددار', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:105–106']] },
    { g: 45, dt: 0.20, en: "ABD AL-'UZZA", ar: 'عبد العزّى', ckb: 'عەبدولعوززا', kind: 'named', life: 1.8, ghosts: 2, r: [['IH', '1:105–106']] },
    { g: 45, dt: 0.33, kind: 'unl', life: 1.3, ghosts: 0, r: [['IH', '1:105–106']] },
    { g: 46, dt: -0.22, en: 'ABD SHAMS', ar: 'عبد شمس', ckb: 'عەبدوشەمس', kind: 'named', life: 2.0, ghosts: 3, r: [['IH', '1:106']] },
    { g: 46, dt: 0.20, en: 'AL-MUTTALIB', ar: 'المطلب', ckb: 'موتەلیب', kind: 'named', life: 1.9, ghosts: 1, r: [['IH', '1:106']] },
    { g: 46, dt: 0.33, en: 'NAWFAL', ar: 'نوفل', ckb: 'نەوفەل', kind: 'named', life: 1.7, ghosts: 1, r: [['IH', '1:106']] },
    { g: 47, dt: -0.22, en: 'ASAD', ar: 'أسد', ckb: 'ئەسەد', kind: 'named', life: 1.5, ghosts: 1, r: [['IH', '1:107']] },
    { g: 47, dt: 0.20, en: 'ABU SAYFI', ar: 'أبو صيفي', ckb: 'ئەبو سەیفی', kind: 'named', life: 1.5, ghosts: 0, r: [['IH', '1:107']] },
    { g: 47, dt: 0.30, en: 'NADLAH', ar: 'نضلة', ckb: 'نەزلە', kind: 'named', life: 1.4, ghosts: 0, r: [['IH', '1:107']] },
    // Abd al-Muttalib's ten sons (IH 1:108): five are named here, Abdullah is the main line.
    { g: 48, dt: -0.36, kind: 'unl', life: 1.6, ghosts: 1, r: [['IH', '1:108']] },
    { g: 48, dt: -0.22, en: 'ABU TALIB', ar: 'أبو طالب', ckb: 'ئەبو تالیب', kind: 'named', life: 1.9, ghosts: 1, r: [['IH', '1:108']] },
    { g: 48, dt: -0.10, kind: 'unl', life: 1.6, ghosts: 0, r: [['IH', '1:108']] },
    { g: 48, dt: 0.16, en: 'ABU LAHAB', ar: 'أبو لهب', ckb: 'ئەبو لەهەب', kind: 'named', life: 1.8, ghosts: 1, r: [['IH', '1:108']] },
    { g: 48, dt: 0.26, kind: 'unl', life: 1.4, ghosts: 0, r: [['IH', '1:108']] },
    { g: 48, dt: 0.32, kind: 'unl', life: 1.4, ghosts: 0, r: [['IH', '1:108']] },
    { g: 48, dt: 0.38, kind: 'unl', life: 1.4, ghosts: 0, r: [['IH', '1:108']] },
    { g: 48, dt: 0.74, en: 'HAMZAH', ar: 'حمزة', ckb: 'حەمزە', kind: 'named', life: 1.9, ghosts: 0, r: [['IH', '1:108']] },
    { g: 48, dt: 0.82, en: 'AL-ABBAS', ar: 'العباس', ckb: 'عەبباس', kind: 'named', life: 2.0, ghosts: 1, r: [['IH', '1:108']] }
  ];

  // Where the line meets the Flood, in generations.
  var S_FLOOD = 10.45;

  // Captions over the line. seg = the generation whose segment it starts in; at = seconds into
  // that segment (or 'flood'); pos: 'low' (default) or 'high' (the closing ones, above the node).
  var CAPTIONS = [
    { seg: 0, at: 0.5, dur: 2.3,
      en: ['Adam (pbuh) is created from clay', 'QURAN 38:71–72'],
      ar: ['خلق الله آدم (عليه السلام) من طين', 'سورة ص: ٧١–٧٢'],
      ckb: ['خوا ئادەمی (د.خ) لە قوڕ دروست کرد', 'سورەتی ص: ٧١–٧٢'] },
    { seg: 0, at: 2.95, dur: 2.5,
      en: ['The two sons of Adam (pbuh): one kills the other', 'QURAN 5:27–30'],
      ar: ['ابنا آدم (عليه السلام): قتل أحدُهما الآخر', 'سورة المائدة: ٢٧–٣٠'],
      ckb: ['دوو کوڕەکەی ئادەم (د.خ): یەکێکیان ئەوی تریانی کوشت', 'سورەتی مائیدە: ٢٧–٣٠'] },
    { seg: 1, at: 0.6, dur: 2.6,
      en: ['From the two of them, many men and women', 'QURAN 4:1'],
      ar: ['﴿وَبَثَّ مِنْهُمَا رِجَالًا كَثِيرًا وَنِسَاءً﴾', 'سورة النساء: ١'],
      ckb: ['لەو دووانەوە پیاو و ئافرەتێکی زۆری بڵاو کردەوە', 'سورەتی نیسا: ١'] },
    { seg: 2, at: 0.55, dur: 2.9,
      en: ['Each line is one generation, as Ibn Ishaq recorded it', 'IBN HISHAM, AL-SIRA 1:1–3'],
      ar: ['كل خطٍّ جيلٌ، كما رواه ابن إسحاق', 'سيرة ابن هشام ١/١–٣'],
      ckb: ['هەر هێڵێک نەوەیەکە، وەک ئیبن ئیسحاق تۆماری کردووە', 'سیرەی ئیبن هیشام ١/١–٣'] },
    { seg: 6, at: 0.15, dur: 2.9,
      en: ['Enoch: the prophet Idris (pbuh), “so they claim”', 'IBN HISHAM 1:3 · QURAN 19:56–57'],
      ar: ['أخنوخ: «وهو إدريس النبي فيما يزعمون»', 'سيرة ابن هشام ١/٣ · سورة مريم: ٥٦–٥٧'],
      ckb: ['ئەخنووخ: «دەڵێن ئیدریسی پێغەمبەرە»', 'سیرەی ئیبن هیشام ١/٣ · سورەتی مەریەم: ٥٦–٥٧'] },
    { seg: 10, at: 'flood', dur: 3.0,
      en: ['The Flood. His descendants survive', 'QURAN 37:77'],
      ar: ['الطوفان ﴿وَجَعَلْنَا ذُرِّيَّتَهُ هُمُ الْبَاقِينَ﴾', 'سورة الصافات: ٧٧'],
      ckb: ['تۆفانەکە. تەنیا نەوەکانی ئەو مانەوە', 'سورەتی سافات: ٧٧'] },
    { seg: 13, at: 0.1, dur: 2.8,
      en: ['These names mirror Genesis 5 and 11, in Arabic form', 'IBN HISHAM 1:2–3 · GENESIS 11:10–26'],
      ar: ['هذه الأسماء بصيغتها العربية تقابل ما في سفر التكوين ٥ و١١', 'سيرة ابن هشام ١/٢–٣ · التكوين ١١: ١٠–٢٦'],
      ckb: ['ئەم ناوانە بە شێوەی عەرەبی لە پەیدابوون ٥ و ١١ یشدا هاتوون', 'سیرەی ئیبن هیشام ١/٢–٣ · پەیدابوون ١١: ١٠–٢٦'] },
    { seg: 19, at: 0.2, dur: 2.7,
      en: ['His father: Azar in the Quran, Terah to the genealogists', 'QURAN 6:74 · IBN HISHAM 1:2'],
      ar: ['أبوه: آزر في القرآن، وتارح عند النسّابين', 'سورة الأنعام: ٧٤ · سيرة ابن هشام ١/٢'],
      ckb: ['باوکی: لە قورئاندا ئازەر، لای ڕەچەڵەکناسان تارەح', 'سورەتی ئەنعام: ٧٤ · سیرەی ئیبن هیشام ١/٢'] },
    { seg: 20, at: 0.1, dur: 2.3,
      en: ['Ishmael and Isaac, granted in old age', 'QURAN 14:39'],
      ar: ['﴿وَهَبَ لِي عَلَى الْكِبَرِ إِسْمَاعِيلَ وَإِسْحَاقَ﴾', 'سورة إبراهيم: ٣٩'],
      ckb: ['ئیسماعیل و ئیسحاق لە پیریدا پێی بەخشران', 'سورەتی ئیبراهیم: ٣٩'] },
    { seg: 20, at: 2.5, dur: 2.3,
      en: ['Abraham and Ishmael raise the House', 'QURAN 2:127'],
      ar: ['﴿وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ﴾', 'سورة البقرة: ١٢٧'],
      ckb: ['ئیبراهیم و ئیسماعیل بناغەی ماڵەکە (کەعبە) بەرز دەکەنەوە', 'سورەتی بەقەرە: ١٢٧'] },
    { seg: 21, at: 0.1, dur: 2.2,
      en: ['Ishmael (pbuh) has twelve sons', 'IBN HISHAM 1:4–5 · GENESIS 25:13–15'],
      ar: ['لإسماعيل (عليه السلام) اثنا عشر ولدًا', 'سيرة ابن هشام ١/٤–٥ · التكوين ٢٥: ١٣–١٥'],
      ckb: ['ئیسماعیل (د.خ) دوازدە کوڕی هەبوو', 'سیرەی ئیبن هیشام ١/٤–٥ · پەیدابوون ٢٥: ١٣–١٥'] },
    { seg: 21, at: 2.4, dur: 2.6,
      en: ['Between Ishmael (pbuh) and Adnan, the names are disputed', 'AL-TABARI, TARIKH I, 1112–13 (LEIDEN)'],
      ar: ['ما بين إسماعيل (عليه السلام) وعدنان مختلَفٌ فيه', 'تاريخ الطبري ١/١١١٢–١١١٣ (ط. ليدن)'],
      ckb: ['لەسەر ناوەکانی نێوان ئیسماعیل (د.خ) و عەدنان ناکۆکی هەیە', 'تاریخی تەبەری ١/١١١٢–١١١٣ (چاپی لایدن)'] },
    { seg: 23, at: 0.1, dur: 2.7,
      en: ['Ibn Ishaq gives seven names; other lists, nearly forty', 'IBN HISHAM 1:1–2 · AL-TABARI I, 1114–23'],
      ar: ['ابن إسحاق يذكر سبعة آباء، وقوائم أخرى نحو أربعين', 'سيرة ابن هشام ١/١–٢ · تاريخ الطبري ١/١١١٤–١١٢٣'],
      ckb: ['ئیبن ئیسحاق حەوت ناو دەهێنێت؛ لیستەکانی تر نزیکەی چل', 'سیرەی ئیبن هیشام ١/١–٢ · تاریخی تەبەری ١/١١١٤–١١٢٣'] },
    { seg: 25, at: 0.1, dur: 2.7,
      en: ['Many trace the line through Kedar, not Nebaioth', "IBN SA'D, AL-TABAQAT 1:48"],
      ar: ['وكثيرون يجعلونه من ولد قيذر لا نابت', 'طبقات ابن سعد ١/٤٨'],
      ckb: ['زۆرێک زنجیرەکە بە قەیزەردا دەبەن، نەک بە نابیتدا', 'تەبەقاتی ئیبن سەعد ١/٤٨'] },
    { seg: 28, at: 0.2, dur: 3.0,
      en: ['From Adnan to Muhammad ﷺ, the genealogists agree', "AL-ISTI'AB 1:25 · AL-TABARI I, 1112"],
      ar: ['من عدنان إلى محمد ﷺ نسبٌ متّفقٌ عليه', 'الاستيعاب ١/٢٥ · تاريخ الطبري ١/١١١٢'],
      ckb: ['لە عەدنانەوە تا محەممەد ﷺ، ڕەچەڵەکناسان کۆکن', 'الاستیعاب ١/٢٥ · تاریخی تەبەری ١/١١١٢'] },
    { seg: 35, at: 0.2, dur: 2.6,
      en: ['“God chose Kinanah from the children of Ishmael”', 'SAHIH MUSLIM 2276'],
      ar: ['«إِنَّ اللَّهَ اصْطَفَى كِنَانَةَ مِنْ وَلَدِ إِسْمَاعِيلَ»', 'صحيح مسلم ٢٢٧٦'],
      ckb: ['«خوا کینانەی لە نەوەی ئیسماعیل هەڵبژارد»', 'سەحیحی موسلیم ٢٢٧٦'] },
    { seg: 36, at: 0.2, dur: 2.6,
      en: ['Quraysh: descendants of al-Nadr, or, some say, of Fihr', 'IBN HISHAM 1:93'],
      ar: ['قريش: ولد النضر بن كنانة، ويقال: فهر بن مالك', 'سيرة ابن هشام ١/٩٣'],
      ckb: ['قوڕەیش: نەوەی نەزرن؛ هەندێک دەڵێن نەوەی فیهرن', 'سیرەی ئیبن هیشام ١/٩٣'] },
    { seg: 42, at: 0.2, dur: 2.5,
      en: ["Adi, brother of Murrah: forefather of Umar's clan", "IBN SA'D 3:201 · IBN HISHAM 1:103"],
      ar: ['عديّ أخو مرّة: جدّ بني عديّ، قوم عمر', 'طبقات ابن سعد ٣/٢٠١ · سيرة ابن هشام ١/١٠٣'],
      ckb: ['عەدی، برای مورڕە: باپیرە گەورەی هۆزەکەی عومەر', 'تەبەقاتی ئیبن سەعد ٣/٢٠١ · سیرەی ئیبن هیشام ١/١٠٣'] },
    { seg: 43, at: 0.2, dur: 2.5,
      en: ["Taym, brother of Kilab: forefather of Abu Bakr's clan", 'IBN HISHAM 1:103, 249'],
      ar: ['تيم أخو كلاب: جدّ بني تيم، قوم أبي بكر', 'سيرة ابن هشام ١/١٠٣، ٢٤٩'],
      ckb: ['تەیم، برای کیلاب: باپیرە گەورەی هۆزەکەی ئەبوبەکر', 'سیرەی ئیبن هیشام ١/١٠٣، ٢٤٩'] },
    { seg: 44, at: 0.2, dur: 2.5,
      en: ['Zuhrah, brother of Qusayy: forefather of his mother', 'IBN HISHAM 1:104, 110'],
      ar: ['زهرة أخو قصيّ: جدّ أمّه آمنة', 'سيرة ابن هشام ١/١٠٤، ١١٠'],
      ckb: ['زوهرە، برای قوسەی: باپیرە گەورەی دایکی', 'سیرەی ئیبن هیشام ١/١٠٤، ١١٠'] },
    { seg: 45, at: 0.2, dur: 2.5,
      en: ['Qusayy gathers Quraysh into Mecca', 'IBN HISHAM 1:124–125'],
      ar: ['قصيّ يجمع قريشًا في مكة فسُمّي «مُجمِّعًا»', 'سيرة ابن هشام ١/١٢٤–١٢٥'],
      ckb: ['قوسەی قوڕەیشی لە مەککەدا کۆ کردەوە', 'سیرەی ئیبن هیشام ١/١٢٤–١٢٥'] },
    { seg: 46, at: 0.2, dur: 2.5,
      en: ['“…and chose Banu Hashim from Quraysh”', 'SAHIH MUSLIM 2276'],
      ar: ['«وَاصْطَفَى مِنْ قُرَيْشٍ بَنِي هَاشِمٍ»', 'صحيح مسلم ٢٢٧٦'],
      ckb: ['«...و لە قوڕەیشیش بەنو هاشمی هەڵبژارد»', 'سەحیحی موسلیم ٢٢٧٦'] },
    { seg: 48, at: 0.25, dur: 2.7,
      en: ['Both his parents descend from Kilab', 'IBN HISHAM 1:104, 110'],
      ar: ['أبواه كلاهما من ولد كلاب', 'سيرة ابن هشام ١/١٠٤، ١١٠'],
      ckb: ['دایک و باوکی هەردووکیان لە نەوەی کیلابن', 'سیرەی ئیبن هیشام ١/١٠٤، ١١٠'] },
    { seg: 49, at: 0.3, dur: 3.6,
      en: ['Muhammad ﷺ is born', 'IBN HISHAM 1:158'],
      ar: ['وُلد محمد ﷺ', 'سيرة ابن هشام ١/١٥٨'],
      ckb: ['محەممەد ﷺ لەدایک بوو', 'سیرەی ئیبن هیشام ١/١٥٨'] },
    { seg: 50, at: 0.7, dur: 3.4, pos: 'high',
      en: ['Adam (pbuh) to Muhammad ﷺ: “generation after generation”', 'SAHIH AL-BUKHARI 3557'],
      ar: ['«بُعِثْتُ مِنْ خَيْرِ قُرُونِ بَنِي آدَمَ، قَرْنًا فَقَرْنًا»', 'صحيح البخاري ٣٥٥٧'],
      ckb: ['لە ئادەمەوە (د.خ) تا محەممەد ﷺ: «نەوە دوای نەوە»', 'سەحیحی بوخاری ٣٥٥٧'] },
    { seg: 50, at: 4.35, dur: 3.7, pos: 'high',
      en: ['“I am the prayer of my father Abraham”', 'IBN HISHAM 1:166 · MUSNAD AHMAD 17150 · QURAN 2:129'],
      ar: ['«أَنَا دَعْوَةُ أَبِي إِبْرَاهِيمَ»', 'سيرة ابن هشام ١/١٦٦ · مسند أحمد ١٧١٥٠ · سورة البقرة: ١٢٩'],
      ckb: ['«من نزای ئیبراهیمی باوکمم»', 'سیرەی ئیبن هیشام ١/١٦٦ · موسنەدی ئەحمەد ١٧١٥٠ · سورەتی بەقەرە: ١٢٩'] }
  ];

  // ---- Jesus's line ------------------------------------------------------------------------------

  // When each generation is born in the version with both lines, in seconds: the trunk and
  // Muhammad's line, then the end of his segment. They are the times of the ticks in the video's
  // soundtrack (lineage/audio/both-*.m4a), so the picture and the sound fall together.
  var T_BOTH = [2.1, 6.7, 9.1, 11.5, 12.9, 14.2, 15.5, 18.5, 19.8, 21.2, 23.2, 27.8, 29.1, 30.4, 33.2, 34.5, 35.7, 36.9, 38.1, 39.6,
    42.6, 46.8, 50.2, 51.8, 54.2, 55.6, 58.0, 59.4, 60.8, 62.15, 63.5, 64.85, 66.2, 67.55, 68.9, 70.25, 72.25, 74.25, 76.25, 78.25,
    80.25, 82.25, 84.25, 86.25, 88.25, 90.25, 92.6, 95.0, 98.4, 102.6, 106.5];

  // Generations 21 to ~52, Isaac to Jesus: [English, Arabic, Central Kurdish, second of the birth,
  // era, options, the verse of the Bible that has the name]. The Arabic forms are al-Tabari's, so some
  // kings look unlike their form in an Arabic Bible. options: f = female, ghosts = how many unnamed
  // brothers and sisters are drawn (none beside Imran, Mary and Jesus), c = a colour of its own.
  var J_FROM = 20; // GEN_J[0] is index 20 of his line, as Ishmael is of Muhammad's
  var GEN_J = [
    ['ISAAC', 'إسحاق', 'ئیسحاق', 43.5, 'isaac', {}, ['GEN', '21:3']],
    ['JACOB', 'يعقوب', 'یەعقووب', 46.5, 'isaac', {}, ['GEN', '25:26']],
    ['JUDAH', 'يهوذا', 'یەهووزا', 49.1, 'judah', {}, ['GEN', '29:35']],
    ['PEREZ', 'فارص', 'فاریس', 50.9, 'judah', {}, ['RUTH', '4:18']],
    ['HEZRON', 'حصرون', 'حەسروون', 52.3, 'judah', {}, ['RUTH', '4:18']],
    ['RAM', 'رام', 'ڕام', 53.7, 'judah', {}, ['RUTH', '4:19']],
    ['AMMINADAB', 'عمي نادب', 'عەممی نادەب', 55.1, 'judah', {}, ['RUTH', '4:19–20']],
    ['NAHSHON', 'نحشون', 'نەحشوون', 56.6, 'judah', {}, ['RUTH', '4:20']],
    ['SALMON', 'سلمون', 'سەلموون', 58.1, 'judah', {}, ['RUTH', '4:20–21']],
    ['BOAZ', 'باعز', 'باعەز', 59.7, 'judah', {}, ['RUTH', '4:21']],
    ['OBED', 'عويد', 'عوەید', 61.3, 'judah', {}, ['RUTH', '4:21–22']],
    ['JESSE', 'إيشى', 'ئیشا', 62.9, 'judah', {}, ['RUTH', '4:22']],
    ['DAVID', 'داود', 'داود', 65.0, 'david', {}, ['RUTH', '4:22']],
    ['SOLOMON', 'سليمان', 'سولەیمان', 68.6, 'david', {}, ['CHR', '3:5, 10']],
    ['REHOBOAM', 'رحبعم', 'ڕەحبەعەم', 71.0, 'david', { ghosts: 2 }, ['CHR', '3:10']],
    ['ABIJAH', 'أبيا', 'ئەبیا', 71.78, 'david', { ghosts: 2 }, ['CHR', '3:10']],
    ['ASA', 'أسا', 'ئەسا', 72.56, 'david', { ghosts: 2 }, ['CHR', '3:10']],
    ['JEHOSHAPHAT', 'يهشافاط', 'یەهشافات', 73.34, 'david', { ghosts: 2 }, ['CHR', '3:10']],
    ['JEHORAM', 'يارم', 'یارەم', 74.12, 'david', { ghosts: 2 }, ['CHR', '3:11']],
    ['AHAZIAH', 'أحزيهو', 'ئەحزیهوو', 74.9, 'david', { ghosts: 2 }, ['CHR', '3:11']],
    ['JOASH', 'ياوش', 'یاوەش', 75.68, 'david', { ghosts: 2 }, ['CHR', '3:11']],
    ['AMAZIAH', 'أمصيا', 'ئەمسیا', 76.46, 'david', { ghosts: 2 }, ['CHR', '3:12']],
    ['AZARIAH', 'عزريا', 'عەزەریا', 77.24, 'david', { ghosts: 2 }, ['CHR', '3:12']],
    ['JOTHAM', 'يوثام', 'یووسام', 78.02, 'david', { ghosts: 2 }, ['CHR', '3:12']],
    ['AHAZ', 'أحزيق', 'ئەحزیق', 78.8, 'david', { ghosts: 2 }, ['CHR', '3:13']],
    ['HEZEKIAH', 'حزقيا', 'حیزقیا', 79.58, 'david', { ghosts: 2 }, ['CHR', '3:13']],
    ['MANASSEH', 'منشا', 'مەنشا', 80.36, 'david', { ghosts: 2 }, ['CHR', '3:13']],
    ['AMON', 'أمون', 'ئەموون', 81.14, 'david', { ghosts: 2 }, ['CHR', '3:14']],
    ['JOSIAH', 'ياشهم', 'یاشهەم', 81.92, 'david', { ghosts: 2 }, ['CHR', '3:14']],
    ['IMRAN', 'عمران', 'عیمران', 83.1, 'imran', { disputed: true, ghosts: 0 }],
    ['MARY', 'مريم', 'مەریەم', 86.5, 'imran', { f: true, ghosts: 0, life: 4.5, c: [240, 168, 188] }, ['LUKE', '1:27']],
    ['JESUS', 'عيسى', 'عیسا', 92.8, 'imran', { ghosts: 0, life: 99, c: [208, 224, 252] }, ['LUKE', '2:7']]
  ];
  var J_APPROX = 49; // from Imran on, the numbers are approximate

  var NOT_IN_MATTHEW = { t: { en: 'Not in Matthew’s list', ar: 'لا يذكره متّى في سلسلته', ckb: 'لە لیستەکەی مەتادا نییە' }, r: [['MATT', '1:8']] };

  // Notes on Jesus's line, by index (Isaac = 20).
  var INFO_J = {
    20: [{ t: { en: 'Ishmael and Isaac, granted in old age', ar: '﴿وَهَبَ لِي عَلَى الْكِبَرِ إِسْمَاعِيلَ وَإِسْحَاقَ﴾', ckb: 'ئیسماعیل و ئیسحاق لە پیریدا پێی بەخشران' }, r: [['Q', 14, '39']] }],
    21: [
      { t: { en: 'Good news of Isaac, and after Isaac, Jacob', ar: '﴿فَبَشَّرْنَاهَا بِإِسْحَاقَ وَمِنْ وَرَاءِ إِسْحَاقَ يَعْقُوبَ﴾', ckb: 'مژدەی ئیسحاقمان پێ دا و لە دوای ئیسحاقیش یەعقووب' }, r: [['Q', 11, '71']] },
      { t: { en: 'Jacob (pbuh), who is Israel, had twelve sons, Joseph (pbuh) among them', ar: 'ليعقوب (عليه السلام)، وهو إسرائيل، اثنا عشر ابنًا، منهم يوسف (عليه السلام)', ckb: 'یەعقووب (د.خ)، کە ئیسرائیلە، دوازدە کوڕی هەبوو، یووسفیش (د.خ) یەکێکیان' }, r: [['TL', '354–355'], ['GEN', '35:22–26']] }
    ],
    22: [{ t: { en: 'From Judah to David (pbuh), the names follow Ruth 4', ar: 'من يهوذا إلى داود (عليه السلام)، الأسماء كما في سفر راعوث', ckb: 'لە یەهووزاوە تا داود (د.خ)، ناوەکان وەک ئەوانەی کتێبی ڕائووسن' }, r: [['TL', '559'], ['RUTH', '4:18–22']] }],
    32: [{ t: { en: '“To David We gave the Psalms”', ar: '﴿وَآتَيْنَا دَاوُودَ زَبُورًا﴾', ckb: '«زەبوورمان بە داود بەخشی»' }, r: [['Q', 4, '163']] }],
    34: [{ t: { en: 'The kings of Judah, father to son; Matthew skips three', ar: 'ملوك يهوذا، الابن بعد الأب؛ ومتّى يُسقط ثلاثةً منهم', ckb: 'پاشاکانی یەهووزا، کوڕ لە دوای باوک؛ مەتا سێیانی تێدا نییە' }, r: [['CHR', '3:10–14'], ['MATT', '1:8']] }],
    39: [NOT_IN_MATTHEW], 40: [NOT_IN_MATTHEW], 41: [NOT_IN_MATTHEW],
    48: [{ t: { en: 'al-Tabari has “Yashham”. That he is Josiah is the reading of his translator', ar: '«ياشهم» عند الطبري، ومترجمه يرى أنه يوشيا', ckb: 'تەبەری ناوی بە «یاشهەم» دەهێنێت، وەرگێڕەکەی دەڵێت ئەمە یۆشیایە' }, r: [['TL', '712']] }],
    49: [{ t: { en: 'From Josiah, the list leaps some six centuries to Imran', ar: 'من ياشهم تقفز السلسلة نحو ستة قرون إلى عمران', ckb: 'لە یاشهەمەوە زنجیرەکە نزیکەی شەش سەدە باز دەدات بۆ عیمران' }, r: [['TL', '712'], ['MATT', '1:11–16']] }],
    50: [
      { t: { en: '“I have named her Mary”', ar: '﴿وَإِنِّي سَمَّيْتُهَا مَرْيَمَ﴾', ckb: '«ناوم نا مەریەم»' }, r: [['Q', 3, '36']] },
      { t: { en: '“No one disputes that she descends from David”', ar: '«ولا خلاف أنها من سلالة داود»', ckb: '«هیچ ناکۆکییەک نییە کە ئەو لە نەوەی داودە»' }, r: [['BIDAYA', '2:418']] }
    ],
    51: [
      { t: { en: 'He was born without a father, so his line is his mother’s', ar: 'وُلد من غير أب، فنسبه من جهة أمّه', ckb: 'بێ باوک لەدایک بووە، بۆیە ڕەچەڵەکی لە دایکییەوەیە' }, r: [['Q', 3, '47'], ['Q', 19, '20']] },
      { t: { en: '“Jesus, before God, is like Adam: He created him from dust”', ar: '﴿إِنَّ مَثَلَ عِيسَىٰ عِنْدَ اللَّهِ كَمَثَلِ آدَمَ ۖ خَلَقَهُ مِنْ تُرَابٍ﴾', ckb: '«نموونەی عیسا لای خوا وەک نموونەی ئادەمە: لە خۆڵ دروستی کرد»' }, r: [['Q', 3, '59']] },
      { t: { en: '“…a messenger to come after me, whose name is Ahmad”', ar: '﴿وَمُبَشِّرًا بِرَسُولٍ يَأْتِي مِنْ بَعْدِي اسْمُهُ أَحْمَدُ﴾', ckb: '«…مژدەدەرم بە پێغەمبەرێک کە لە دوای من دێت و ناوی ئەحمەدە»' }, r: [['Q', 61, '6']] }
    ]
  };

  // The side lines on Jesus's side, written as EXTRA is, with g and b counted along his line (c: 'J').
  // hide = the name is in the card but not on the line. Moses's and Aaron's descent has one
  // generation more than Exodus 6 (Izhar), as Ibn Ishaq gives it.
  var R_JAC = [['TL', '354–355'], ['GEN', '35:22–26']]; // Jacob's twelve sons
  var R_LEVI = [['TL', '442–443'], ['EXOD', '6:16–20']];
  var D_LEVI = { en: 'Moses (pbuh) and Aaron (pbuh) descend from Levi', ar: 'موسى وهارون (عليهما السلام) من ذرية لاوي', ckb: 'مووسا (د.خ) و هاروون (د.خ) لە نەوەی لاوین' };
  var EXTRA_J = [
    { c: 'J', g: 21, dt: -0.16, side: 1, en: 'ESAU', ar: 'العيص', ckb: 'عیس', kind: 'named', life: 2.2, ghosts: 2, r: [['TL', '354'], ['GEN', '25:24–26']] },
    { c: 'J', g: 22, dt: -0.34, side: -1, kind: 'unl', life: 1.9, ghosts: 1, r: R_JAC }, { c: 'J', g: 22, dt: -0.24, side: 1, kind: 'unl', life: 1.7, ghosts: 0, r: R_JAC },
    { c: 'J', g: 22, dt: -0.12, side: -1, id: 'levi', en: 'LEVI', ar: 'لاوي', ckb: 'لاوی', kind: 'named', life: 2.4, ghosts: 0, r: R_JAC, d: D_LEVI },
    { c: 'J', g: 22, dt: 0.12, side: 1, kind: 'unl', life: 1.9, ghosts: 1, r: R_JAC }, { c: 'J', g: 22, dt: 0.20, side: 1, kind: 'unl', life: 1.6, ghosts: 0, r: R_JAC },
    { c: 'J', g: 22, dt: 0.28, side: 1, kind: 'unl', life: 2.0, ghosts: 1, r: R_JAC }, { c: 'J', g: 22, dt: 0.36, side: 1, kind: 'unl', life: 1.7, ghosts: 0, r: R_JAC },
    { c: 'J', g: 22, dt: 0.44, side: -1, kind: 'unl', life: 1.8, ghosts: 1, r: R_JAC }, { c: 'J', g: 22, dt: 0.52, side: 1, kind: 'unl', life: 1.6, ghosts: 0, r: R_JAC },
    { c: 'J', g: 22, dt: 0.64, side: 1, en: 'JOSEPH', ar: 'يوسف', ckb: 'یووسف', kind: 'named', life: 2.4, ghosts: 1, r: R_JAC },
    { c: 'J', g: 22, dt: 0.76, side: 1, kind: 'unl', life: 1.7, ghosts: 1, r: R_JAC },
    { c: 'J', p: 'levi', b: 23.5, side: -1, id: 'kohath', en: 'KOHATH', ar: 'قاهث', ckb: 'قاهیس', hide: true, kind: 'named', life: 2.2, ghosts: 0, r: R_LEVI },
    { c: 'J', p: 'kohath', b: 24.7, side: -1, id: 'izhar', en: 'IZHAR', ar: 'يصهر', ckb: 'یەسهەر', hide: true, kind: 'named', life: 2.0, ghosts: 0, r: [['TL', '442–443']],
      d: { en: 'In Exodus he is Amram’s brother; Ibn Ishaq makes him his father', ar: 'هو في سفر الخروج أخو عمران، وعند ابن إسحاق أبوه', ckb: 'لە دەرچووندا برای عیمرانە، بەڵام لای ئیبن ئیسحاق باوکیەتی' } },
    { c: 'J', p: 'izhar', b: 25.8, side: -1, id: 'amram', en: 'AMRAM', ar: 'عمران', ckb: 'عیمران', kind: 'named', life: 2.0, ghosts: 0, r: R_LEVI,
      d: { en: 'Father of Moses (pbuh) and Aaron (pbuh); not the Imran who is Mary’s father', ar: 'والد موسى وهارون (عليهما السلام)، وهو غير عمران والد مريم', ckb: 'باوکی مووسا (د.خ) و هاروونە (د.خ)، جیایە لە عیمرانی باوکی مەریەم' } },
    { c: 'J', p: 'amram', b: 27.0, side: 1, en: 'AARON', ar: 'هارون', ckb: 'هاروون', kind: 'named', hl: true, life: 2.0, ghosts: 0, r: R_LEVI, d: D_LEVI },
    { c: 'J', p: 'amram', b: 27.2, side: -1, id: 'moses', en: 'MOSES', ar: 'موسى', ckb: 'مووسا', kind: 'named', hl: true, life: 2.0, ghosts: 0, r: R_LEVI, d: D_LEVI },
    // Four lines stand for Jesse's other sons: seven sons in 1 Chronicles 2, eight in 1 Samuel 16.
    { c: 'J', g: 32, dt: -0.46, side: -1, kind: 'unl', life: 1.7, ghosts: 1, r: [['CHR', '2:13–15']] }, { c: 'J', g: 32, dt: -0.36, side: 1, kind: 'unl', life: 1.9, ghosts: 1, r: [['CHR', '2:13–15']] },
    { c: 'J', g: 32, dt: -0.26, side: -1, kind: 'unl', life: 1.6, ghosts: 0, r: [['CHR', '2:13–15']] }, { c: 'J', g: 32, dt: -0.16, side: 1, kind: 'unl', life: 1.8, ghosts: 0, r: [['CHR', '2:13–15']] },
    // Luke's line. Where it joins Mary's is a way to draw it, not a view on whose genealogy it is.
    { c: 'J', g: 33, dt: -0.30, side: -1, en: 'NATHAN', ar: 'ناثان', ckb: 'ناتان', kind: 'alt', end: 50.5, converge: [49.3, 50.5, 0], r: [['LUKE', '3:23–31'], ['CHR', '3:5']],
      d: { en: 'Luke traces Jesus (pbuh) through Nathan, another son of David (pbuh)', ar: 'ولوقا يسوق نسب عيسى (عليه السلام) من ناثان، ابنٍ آخر لداود (عليه السلام)', ckb: 'لۆقا ڕەچەڵەکی عیسا (د.خ) بە ناتاندا دەبات، کوڕێکی تری داود (د.خ)' } }
  ];

  // The captions of the version with both lines. t = the second it starts; col = the line it is
  // written under ('M' or 'J'; none = the full width); from = the caption of CAPTIONS it repeats, as
  // [segment, which of that segment's].
  var CAPTIONS_BOTH = [
    { t: 2.6, dur: 2.3, from: [0, 0] },
    { t: 5.4, dur: 2.4, from: [0, 1] },
    { t: 8.3, dur: 3.3,
      en: ['God chose Adam, Noah, the family of Abraham and the family of Imran', 'QURAN 3:33'],
      ar: ['﴿إِنَّ اللَّهَ اصْطَفَىٰ آدَمَ وَنُوحًا وَآلَ إِبْرَاهِيمَ وَآلَ عِمْرَانَ﴾', 'سورة آل عمران: ٣٣'],
      ckb: ['خوا ئادەم و نووح و بنەماڵەی ئیبراهیم و بنەماڵەی عیمرانی هەڵبژارد', 'سورەتی ئال عیمران: ٣٣'] },
    { t: 12.2, dur: 2.9, from: [2, 0] },
    { t: 15.7, dur: 2.9, from: [6, 0] },
    { t: 25.2, dur: 3.0, from: [10, 0] },
    { t: 30.5, dur: 2.8, from: [13, 0] },
    { t: 39.8, dur: 2.8,
      en: ['“We placed prophethood and the Book among his descendants”', 'QURAN 29:27'],
      ar: ['﴿وَجَعَلْنَا فِي ذُرِّيَّتِهِ النُّبُوَّةَ وَالْكِتَابَ﴾', 'سورة العنكبوت: ٢٧'],
      ckb: ['پێغەمبەرایەتی و کتێبمان لە نەوەکانیدا دانا', 'سورەتی عەنکەبووت: ٢٧'] },
    { t: 43.1, dur: 2.3, from: [20, 0] },
    { t: 45.9, dur: 2.5, col: 'M', from: [20, 1] },
    { t: 48.9, dur: 2.5, col: 'J',
      en: ['Good news of Isaac, and after Isaac, Jacob', 'QURAN 11:71'],
      ar: ['﴿فَبَشَّرْنَاهَا بِإِسْحَاقَ وَمِنْ وَرَاءِ إِسْحَاقَ يَعْقُوبَ﴾', 'سورة هود: ٧١'],
      ckb: ['مژدەی ئیسحاقمان پێ دا و لە دوای ئیسحاقیش یەعقووب', 'سورەتی هوود: ٧١'] },
    { t: 51.9, dur: 2.8, col: 'J',
      en: ['Jacob (pbuh), who is Israel, had twelve sons, Joseph (pbuh) among them', 'AL-TABARI I, 354–55 · GENESIS 35:22–26'],
      ar: ['ليعقوب (عليه السلام)، وهو إسرائيل، اثنا عشر ابنًا، منهم يوسف (عليه السلام)', 'تاريخ الطبري ١/٣٥٤–٣٥٥ · التكوين ٣٥: ٢٢–٢٦'],
      ckb: ['یەعقووب (د.خ)، کە ئیسرائیلە، دوازدە کوڕی هەبوو، یووسفیش (د.خ) یەکێکیان', 'تاریخی تەبەری ١/٣٥٤–٣٥٥ · پەیدابوون ٣٥: ٢٢–٢٦'] },
    { t: 55.2, dur: 2.9, col: 'M', from: [21, 1] },
    { t: 58.6, dur: 2.6, col: 'J',
      en: ['Moses (pbuh) and Aaron (pbuh) descend from Levi', 'AL-TABARI I, 442–43 · EXODUS 6:16–20'],
      ar: ['موسى وهارون (عليهما السلام) من ذرية لاوي', 'تاريخ الطبري ١/٤٤٢–٤٤٣ · الخروج ٦: ١٦–٢٠'],
      ckb: ['مووسا (د.خ) و هاروون (د.خ) لە نەوەی لاوین', 'تاریخی تەبەری ١/٤٤٢–٤٤٣ · دەرچوون ٦: ١٦–٢٠'] },
    { t: 61.7, dur: 2.7, col: 'M', from: [28, 0] },
    { t: 64.9, dur: 2.8, col: 'J',
      en: ['From Judah to David (pbuh), the names follow Ruth 4', 'AL-TABARI I, 559 · RUTH 4:18–22'],
      ar: ['من يهوذا إلى داود (عليه السلام)، الأسماء كما في سفر راعوث', 'تاريخ الطبري ١/٥٥٩ · راعوث ٤: ١٨–٢٢'],
      ckb: ['لە یەهووزاوە تا داود (د.خ)، ناوەکان وەک ئەوانەی کتێبی ڕائووسن', 'تاریخی تەبەری ١/٥٥٩ · ڕائووس ٤: ١٨–٢٢'] },
    { t: 68.2, dur: 2.3, col: 'J',
      en: ['“To David We gave the Psalms”', 'QURAN 4:163'],
      ar: ['﴿وَآتَيْنَا دَاوُودَ زَبُورًا﴾', 'سورة النساء: ١٦٣'],
      ckb: ['«زەبوورمان بە داود بەخشی»', 'سورەتی نیسا: ١٦٣'] },
    { t: 71.0, dur: 2.8, col: 'M', from: [35, 0] },
    { t: 74.3, dur: 2.7, col: 'J',
      en: ['The kings of Judah, father to son; Matthew skips three', '1 CHRONICLES 3:10–14 · MATTHEW 1:8'],
      ar: ['ملوك يهوذا، الابن بعد الأب؛ ومتّى يُسقط ثلاثةً منهم', 'أخبار الأيام الأول ٣: ١٠–١٤ · متى ١: ٨'],
      ckb: ['پاشاکانی یەهووزا، کوڕ لە دوای باوک؛ مەتا سێیانی تێدا نییە', 'یەکەم پوختەی مێژوو ٣: ١٠–١٤ · مەتا ١: ٨'] },
    { t: 77.5, dur: 2.6, col: 'M', from: [36, 0] },
    { t: 80.6, dur: 2.7, col: 'J',
      en: ['Luke traces Jesus (pbuh) through Nathan, another son of David (pbuh)', 'LUKE 3:23–31'],
      ar: ['ولوقا يسوق نسب عيسى (عليه السلام) من ناثان، ابنٍ آخر لداود (عليه السلام)', 'لوقا ٣: ٢٣–٣١'],
      ckb: ['لۆقا ڕەچەڵەکی عیسا (د.خ) بە ناتاندا دەبات، کوڕێکی تری داود (د.خ)', 'لۆقا ٣: ٢٣–٣١'] },
    { t: 83.8, dur: 3.0, col: 'J',
      en: ['From Josiah, the list leaps some six centuries to Imran', 'AL-TABARI I, 712 · MATTHEW 1:11–16'],
      ar: ['من ياشهم تقفز السلسلة نحو ستة قرون إلى عمران', 'تاريخ الطبري ١/٧١٢ · متى ١: ١١–١٦'],
      ckb: ['لە یاشهەمەوە زنجیرەکە نزیکەی شەش سەدە باز دەدات بۆ عیمران', 'تاریخی تەبەری ١/٧١٢ · مەتا ١: ١١–١٦'] },
    { t: 87.3, dur: 2.5, col: 'J',
      en: ['“I have named her Mary”', 'QURAN 3:36'],
      ar: ['﴿وَإِنِّي سَمَّيْتُهَا مَرْيَمَ﴾', 'سورة آل عمران: ٣٦'],
      ckb: ['«ناوم نا مەریەم»', 'سورەتی ئال عیمران: ٣٦'] },
    { t: 90.3, dur: 2.8, col: 'J',
      en: ['“No one disputes that she descends from David”', 'IBN KATHIR, AL-BIDAYA 2:418'],
      ar: ['«ولا خلاف أنها من سلالة داود»', 'البداية والنهاية ٢/٤١٨'],
      ckb: ['«هیچ ناکۆکییەک نییە کە ئەو لە نەوەی داودە»', 'ئەلبیدایە وەننیهایە ٢/٤١٨'] },
    { t: 93.6, dur: 3.2, col: 'J',
      en: ['“Jesus, before God, is like Adam: He created him from dust”', 'QURAN 3:59'],
      ar: ['﴿إِنَّ مَثَلَ عِيسَىٰ عِنْدَ اللَّهِ كَمَثَلِ آدَمَ ۖ خَلَقَهُ مِنْ تُرَابٍ﴾', 'سورة آل عمران: ٥٩'],
      ckb: ['«نموونەی عیسا لای خوا وەک نموونەی ئادەمە: لە خۆڵ دروستی کرد»', 'سورەتی ئال عیمران: ٥٩'] },
    { t: 97.3, dur: 2.4, col: 'M', from: [46, 0] },
    { t: 100.2, dur: 2.8, col: 'J',
      en: ['“…a messenger to come after me, whose name is Ahmad”', 'QURAN 61:6'],
      ar: ['﴿وَمُبَشِّرًا بِرَسُولٍ يَأْتِي مِنْ بَعْدِي اسْمُهُ أَحْمَدُ﴾', 'سورة الصف: ٦'],
      ckb: ['«…مژدەدەرم بە پێغەمبەرێک کە لە دوای من دێت و ناوی ئەحمەدە»', 'سورەتی سەف: ٦'] },
    { t: 103.5, dur: 3.1, col: 'M', from: [49, 0] },
    { t: 107.2, dur: 3.7, pos: 'high',
      en: ['“I am the prayer of my father Abraham, and the good news of Jesus”', 'IBN HISHAM 1:166 · MUSNAD AHMAD 22261'],
      ar: ['«أَنَا دَعْوَةُ أَبِي إِبْرَاهِيمَ، وَبُشْرَى عِيسَى»', 'سيرة ابن هشام ١/١٦٦ · مسند أحمد ٢٢٢٦١'],
      ckb: ['«من نزای ئیبراهیمی باوکمم و مژدەی عیسام»', 'سیرەی ئیبن هیشام ١/١٦٦ · موسنەدی ئەحمەد ٢٢٢٦١'] },
    { t: 111.4, dur: 3.9, pos: 'high',
      en: ['“The prophets are brothers: their mothers differ, their religion is one”', 'SAHIH AL-BUKHARI 3443'],
      ar: ['«وَالْأَنْبِيَاءُ إِخْوَةٌ لِعَلَّاتٍ، أُمَّهَاتُهُمْ شَتَّى، وَدِينُهُمْ وَاحِدٌ»', 'صحيح البخاري ٣٤٤٣'],
      ckb: ['«پێغەمبەران برای یەکترن: دایکیان جیاوازە و ئایینیان یەکە»', 'سەحیحی بوخاری ٣٤٤٣'] }
  ];

  // Text drawn on the line in the version with both lines, beside what strings() gives. title is in two
  // lines; col is the heading of each column; star explains the mark of the prophets.
  var STR_BOTH = {
    en: { title: ['Adam \u0001(pbuh)\u0002 to Muhammad ﷺ', 'and Jesus \u0001(pbuh)\u0002'], sub: 'TWO LINES FROM ONE FATHER · AS IBN ISHAQ AND AL-TABARI RECORDED THEM',
      header: 'FROM ADAM \u0001(PBUH)\u0002 TO MUHAMMAD ﷺ AND JESUS \u0001(PBUH)\u0002', col: ['MUHAMMAD ﷺ', 'JESUS \u0001(PBUH)\u0002'],
      agoJ: '~2000 years ago', genAtJ: 'GENERATION ~52', star: 'PROPHET NAMED IN THE QURAN' },
    ar: { title: ['من آدم \u0001(عليه السلام)\u0002 إلى', 'محمد ﷺ وعيسى \u0001(عليه السلام)\u0002'], sub: 'سلسلتان من أبٍ واحد · كما رواهما ابن إسحاق والطبري',
      header: 'من آدم \u0001(عليه السلام)\u0002 إلى محمد ﷺ وعيسى \u0001(عليه السلام)\u0002', col: ['محمد ﷺ', 'عيسى \u0001(عليه السلام)\u0002'],
      agoJ: 'قبل نحو ٢٠٠٠ عام', genAtJ: 'الجيل: نحو ٥٢', star: 'نبيٌّ ذُكر اسمه في القرآن' },
    ckb: { title: ['لە ئادەمەوە \u0001(د.خ)\u0002 بۆ', 'محەممەد ﷺ و عیسا \u0001(د.خ)\u0002'], sub: 'دوو زنجیرە لە یەک باوکەوە · بەپێی ئیبن ئیسحاق و تەبەری',
      header: 'لە ئادەمەوە \u0001(د.خ)\u0002 بۆ محەممەد ﷺ و عیسا \u0001(د.خ)\u0002', col: ['محەممەد ﷺ', 'عیسا \u0001(د.خ)\u0002'],
      agoJ: 'نزیکەی ٢٠٠٠ ساڵ لەمەوبەر', genAtJ: 'نەوەی نزیکەی ٥٢', star: 'پێغەمبەرێک کە ناوی لە قورئاندا هاتووە' }
  };

  // Text drawn on the line. genAt is the label at the last generation; ago replaces its number.
  function strings(fromAbraham, n) {
    return {
      en: { title: 'The line of Muhammad ﷺ', sub: (fromAbraham ? 'FROM ABRAHAM' : 'FROM ADAM') + ' \u0001(PBUH)\u0002 · AS RECORDED BY IBN ISHAQ',
        header: 'THE LINE OF MUHAMMAD ﷺ', gen: 'GENERATION', pre: '~', ago: '~1400 years ago', genAt: 'GENERATION ~' + n, flood: 'THE FLOOD' },
      ar: { title: 'نسب محمد ﷺ', sub: (fromAbraham ? 'من إبراهيم' : 'من آدم') + ' \u0001(عليه السلام)\u0002 · كما رواه ابن إسحاق',
        header: 'سلسلة نسب محمد ﷺ', gen: 'الجيل', pre: 'نحو', ago: 'قبل نحو ١٤٠٠ عام', genAt: 'الجيل: نحو ' + arDigits(n), flood: 'الطوفان' },
      ckb: { title: 'ڕەچەڵەکی محەممەد ﷺ', sub: (fromAbraham ? 'لە ئیبراهیمەوە' : 'لە ئادەمەوە') + ' \u0001(د.خ)\u0002 · بەپێی گێڕانەوەی ئیبن ئیسحاق',
        header: 'زنجیرەی ڕەچەڵەکی محەممەد ﷺ', gen: 'نەوە', pre: 'نزیکەی', ago: 'نزیکەی ١٤٠٠ ساڵ لەمەوبەر', genAt: 'نەوەی نزیکەی ' + arDigits(n), flood: 'تۆفان' }
    };
  }

  var AD = '٠١٢٣٤٥٦٧٨٩';
  function arDigits(s) { return String(s).replace(/[0-9]/g, function (d) { return AD[+d]; }); }

  // ---- References ------------------------------------------------------------------------------

  var SURAH = {
    2: ['البقرة', 'بەقەرە'], 3: ['آل عمران', 'ئال عیمران'], 4: ['النساء', 'نیسا'], 5: ['المائدة', 'مائیدە'], 6: ['الأنعام', 'ئەنعام'],
    11: ['هود', 'هوود'], 14: ['إبراهيم', 'ئیبراهیم'], 19: ['مريم', 'مەریەم'], 29: ['العنكبوت', 'عەنکەبووت'],
    37: ['الصافات', 'سافات'], 38: ['ص', 'ص'], 61: ['الصف', 'سەف'], 66: ['التحريم', 'تەحریم']
  };

  // [English, Arabic, Kurdish, how the location is written: 'vp' vol/page, 'cv' chapter: verse, 'n' a
  // number, 'tl' a page of the Leiden al-Tabari's first series]
  var WORKS = {
    IH: ['Ibn Hisham, al-Sira', 'سيرة ابن هشام', 'سیرەی ئیبن هیشام', 'vp'],
    T: ['al-Tabari, Tarikh', 'تاريخ الطبري', 'تاریخی تەبەری', 'vp'],
    IS: ["Ibn Sa'd, al-Tabaqat", 'طبقات ابن سعد', 'تەبەقاتی ئیبن سەعد', 'vp'],
    GEN: ['Genesis', 'التكوين', 'پەیدابوون', 'cv'],
    EXOD: ['Exodus', 'الخروج', 'دەرچوون', 'cv'],
    RUTH: ['Ruth', 'راعوث', 'ڕائووس', 'cv'],
    CHR: ['1 Chronicles', 'أخبار الأيام الأول', 'یەکەم پوختەی مێژوو', 'cv'],
    MATT: ['Matthew', 'متى', 'مەتا', 'cv'],
    LUKE: ['Luke', 'لوقا', 'لۆقا', 'cv'],
    MUSLIM: ['Sahih Muslim', 'صحيح مسلم', 'سەحیحی موسلیم', 'n'],
    BUKHARI: ['Sahih al-Bukhari', 'صحيح البخاري', 'سەحیحی بوخاری', 'n'],
    AHMAD: ['Musnad Ahmad', 'مسند أحمد', 'موسنەدی ئەحمەد', 'n'],
    ZAD: ["Ibn al-Qayyim, Zad al-Ma'ad", 'زاد المعاد', 'زادولمەعاد', 'vp'],
    ISTIAB: ["Ibn Abd al-Barr, al-Isti'ab", 'الاستيعاب', 'الاستیعاب', 'vp'],
    BIDAYA: ['Ibn Kathir, al-Bidaya wa-l-Nihaya', 'البداية والنهاية', 'ئەلبیدایە وەننیهایە', 'vp'],
    TL: ['al-Tabari, Tarikh (Leiden) I,', 'تاريخ الطبري (ط. ليدن)', 'تاریخی تەبەری (چاپی لایدن)', 'tl']
  };

  // A reference in the reader's language: { text, href } (href only for the Quran, to /ayat/).
  function cite(ref, lang) {
    var li = lang === 'en' ? 0 : (lang === 'ar' ? 1 : 2);
    if (ref[0] === 'Q') {
      var s = ref[1], v = ref[2], first = String(v).split('–')[0];
      var href = '/ayat/' + s + '-' + first;
      if (li === 0) return { text: 'Quran ' + s + ':' + v, href: href };
      return { text: (li === 1 ? 'سورة ' + SURAH[s][0] : 'سورەتی ' + SURAH[s][1]) + ': ' + arDigits(v), href: href };
    }
    var w = WORKS[ref[0]], loc = ref[1];
    if (li === 0) return { text: w[0] + ' ' + loc };
    if (w[3] === 'vp') loc = loc.replace(/:/g, '/').replace(/, /g, '، ');
    else if (w[3] === 'tl') loc = '١/' + loc; // Leiden series I, as the captions write it
    else if (w[3] === 'cv') loc = loc.replace(/:/g, ': ').replace(/, /g, '، ');
    return { text: w[li] + ' ' + arDigits(loc) };
  }

  // "ABD AL-'UZZA" -> "Abd al-'Uzza", for English prose.
  function titleCase(name) {
    return name.split(' ').map(function (w) {
      if (w === 'ﷺ') return w;
      var pre = '';
      if (/^AL-/.test(w)) { pre = 'al-'; w = w.slice(3); }
      var lower = w.toLowerCase();
      var i = lower.search(/[a-z]/);
      return pre + (i < 0 ? lower : lower.slice(0, i) + lower[i].toUpperCase() + lower.slice(i + 1));
    }).join(' ');
  }

  // ---- The versions ------------------------------------------------------------------------------

  // The parts of the chain, for the list beside the line: [first index, last index, key].
  var PARTS_ADAM = [[0, 20, 'early'], [21, 27, 'disputed'], [28, 49, 'agreed']];

  // from: 'both' (Muhammad's line and Jesus's side by side), 'adam' (Muhammad's whole chain, 50
  // generations) or 'abraham' (31, starting at Abraham).
  function build(from) {
    var copy = function (o) { return JSON.parse(JSON.stringify(o)); };
    var gen = copy(GEN), extra = copy(EXTRA), caps = copy(CAPTIONS);
    if (from === 'both') {
      var str = strings(false, 50);
      for (var l in str) for (var key in STR_BOTH[l]) str[l][key] = STR_BOTH[l][key];
      return { from: 'both', OFF: 0, GEN: gen, J: copy(GEN_J), J_FROM: J_FROM, J_APPROX: J_APPROX, T: T_BOTH, DURATION: 117.5,
        // Isaac and Jacob are on Jesus's line here, not side lines
        EXTRA: extra.filter(function (e) { return e.id !== 'isaac' && e.p !== 'isaac'; }).concat(copy(EXTRA_J)),
        CAPTIONS: CAPTIONS_BOTH.map(function (c) {
          var src = c.from ? caps.filter(function (x) { return x.seg === c.from[0]; })[c.from[1]] : c;
          return { t: c.t, dur: c.dur, col: c.col, pos: c.pos, en: src.en, ar: src.ar, ckb: src.ckb };
        }),
        ERAS: ERAS, STR: str, PROPHETS: PROPHETS, S_FLOOD: S_FLOOD, SIDE_OFF: 0, APPROX_FROM: 21,
        PARTS: [[0, 19, 'trunk'], [20, 27, 'disputed'], [28, 49, 'agreed']],
        PARTS_J: [[20, 32, 'isaac'], [33, 48, 'david'], [49, 51, 'imran']] };
    }
    if (from !== 'abraham') {
      return { from: 'adam', OFF: 0, GEN: gen, EXTRA: extra, ERAS: ERAS, CAPTIONS: caps, STR: strings(false, 50), PROPHETS: PROPHETS,
        S_FLOOD: S_FLOOD, SIDE_OFF: 0, APPROX_FROM: 21, PARTS: PARTS_ADAM };
    }
    var OFF = 19; // GEN[19] = Abraham
    var G = gen.slice(OFF);
    G[0][3] = 6.0; // Abraham's opening segment holds two captions
    var sh = function (v) { return v - OFF; };
    var E = extra.filter(function (e) { return e.p !== undefined || e.g - 1 >= OFF; }).map(function (e) {
      if (e.g !== undefined) e.g = e.g - OFF;
      if (e.b !== undefined) e.b = sh(e.b);
      if (e.end !== undefined) e.end = sh(e.end);
      if (e.converge) e.converge = [sh(e.converge[0]), sh(e.converge[1]), e.converge[2]];
      return e;
    });
    var N = G.length;
    var keep = caps.filter(function (c) { return c.seg >= OFF + 1 && c.seg < 50; }).map(function (c) { c.seg -= OFF; return c; });
    var azar = caps.filter(function (c) { return c.seg === OFF; })[0];
    azar.seg = 0; azar.at = 3.6;
    var open = { seg: 0, at: 0.5, dur: 2.6,
      en: ['Each line is one generation, as Ibn Ishaq recorded it', 'IBN HISHAM, AL-SIRA 1:1–2'],
      ar: ['كل خطٍّ جيلٌ، كما رواه ابن إسحاق', 'سيرة ابن هشام ١/١–٢'],
      ckb: ['هەر هێڵێک نەوەیەکە، وەک ئیبن ئیسحاق تۆماری کردووە', 'سیرەی ئیبن هیشام ١/١–٢'] };
    var outro = [
      { seg: N, at: 0.7, dur: 3.4, pos: 'high',
        en: ['“Our Lord, send among them a messenger from themselves”', 'QURAN 2:129'],
        ar: ['﴿رَبَّنَا وَابْعَثْ فِيهِمْ رَسُولًا مِنْهُمْ﴾', 'سورة البقرة: ١٢٩'],
        ckb: ['«پەروەردگارمان، لەناویاندا پێغەمبەرێکیان لە خۆیان بۆ بنێرە»', 'سورەتی بەقەرە: ١٢٩'] },
      { seg: N, at: 4.35, dur: 3.7, pos: 'high',
        en: ['“I am the prayer of my father Abraham”', 'IBN HISHAM 1:166 · MUSNAD AHMAD 17150'],
        ar: ['«أَنَا دَعْوَةُ أَبِي إِبْرَاهِيمَ»', 'سيرة ابن هشام ١/١٦٦ · مسند أحمد ١٧١٥٠'],
        ckb: ['«من نزای ئیبراهیمی باوکمم»', 'سیرەی ئیبن هیشام ١/١٦٦ · موسنەدی ئەحمەد ١٧١٥٠'] }
    ];
    return { from: 'abraham', OFF: OFF, GEN: G, EXTRA: E, ERAS: ERAS, CAPTIONS: [open, azar].concat(keep, outro), PROPHETS: PROPHETS,
      STR: strings(true, N), S_FLOOD: 1e9, SIDE_OFF: OFF, APPROX_FROM: 21 - OFF,
      PARTS: [[0, 1, 'early'], [2, 8, 'disputed'], [9, 30, 'agreed']] };
  }

  // The notes and references for main-line person i of a version (i counted within that version).
  function mainInfo(D, i) {
    var full = i + D.OFF;
    var base = full <= 20 ? [['IH', '1:2–3'], ['GEN', GENESIS[full]]] : (full <= 27 ? [['IH', '1:1–2']] : [['IH', '1:1']]);
    // The version from Abraham leaves out what is about the line from Adam, as its video does.
    var notes = (INFO[full] || []).filter(function (n) { return !(n.adamOnly && D.from === 'abraham'); });
    return { notes: notes, refs: base };
  }

  // The same for a person on Jesus's line, by index (Isaac = 20).
  function jInfo(i) {
    var bible = GEN_J[i - J_FROM][6], refs;
    if (i <= 32) refs = [['TL', '559']];
    else if (i <= 48) refs = [['TL', '712']];
    else if (i === 49) refs = [['TL', '712'], ['Q', 66, '12']];
    else refs = [['Q', 3, i === 50 ? '36' : '45']];
    return { notes: INFO_J[i] || [], refs: bible ? refs.concat([bible]) : refs };
  }

  window.QPLineageData = { build: build, cite: cite, titleCase: titleCase, mainInfo: mainInfo, jInfo: jInfo, arDigits: arDigits,
    PROPHETS: PROPHETS, HON: HON };
})();

"""The text of /scriptures/ («تەورات و ئینجیل چەندە گۆڕاون؟»). scripts/build-scriptures.py makes the page from it.

Evidence:  [[source|the exact words on that page]] straight after the words it supports.
Arabic:    ⟦…⟧.   Link inside the site:  {/path|words}.
"""
W = 'https://en.wikipedia.org/wiki/'
SEF = 'https://www.sefaria.org/'
NA = 'https://www.newadvent.org/'
TA = 'https://tafsir.app/'
WP = 'ویکیپیدیا: '

SOURCES = {
    # the Hebrew Bible
    'dss': (WP + 'Dead Sea Scrolls', W + 'Dead_Sea_Scrolls'),
    'mt': (WP + 'Masoretic Text', W + 'Masoretic_Text'),
    'imj': ('مۆزەخانەی ئیسرائیل: The Great Isaiah Scroll', 'http://dss.collections.imj.org.il/isaiah'),
    'isa': (WP + 'Isaiah Scroll', W + 'Isaiah_Scroll'),
    'isabook': (WP + 'Book of Isaiah', W + 'Book_of_Isaiah'),
    'comp': (WP + 'Composition of the Torah', W + 'Composition_of_the_Torah'),
    'tov': ('TheTorah.com: Do We Know the Original Text of the Torah?', 'https://www.thetorah.com/article/do-we-know-the-original-text-of-the-torah'),
    'sam': (WP + 'Samaritan Pentateuch', W + 'Samaritan_Pentateuch'),
    'ebal': ('TheTorah.com: An Altar on Mt Ebal or Mt Gerizim?', 'https://www.thetorah.com/article/an-altar-on-mt-ebal-or-mt-gerizim-the-torah-in-the-sectarian-debate'),
    'sons': (WP + 'Sons of God', W + 'Sons_of_God'),
    'logos32': ('Logos: ‘Sons of Israel’ or ‘Sons of God’ in Deuteronomy 32:8?', 'https://www.logos.com/grow/sons-of-israel-or-sons-of-god-in-deuteronomy-32-8-9/'),
    'goliath': (WP + 'Goliath', W + 'Goliath'),
    's2119': ('Sefaria: دووەم ساموئێل ٢١:١٩', SEF + 'II_Samuel.21.19'),
    'c205': ('Sefaria: یەکەم پوختەی مێژوو ٢٠:٥', SEF + 'I_Chronicles.20.5'),
    'ps145': (WP + 'Psalm 145', W + 'Psalm_145'),
    'jer': (WP + 'Book of Jeremiah', W + 'Book_of_Jeremiah'),
    'tikkun': (WP + 'Tikkun soferim', W + 'Tikkun_soferim'),
    'br49': ('Sefaria: Bereshit Rabbah 49:7', SEF + 'Bereshit_Rabbah.49.7'),
    'tanh': ('Sefaria: Midrash Tanchuma, Beshalach 16', SEF + 'Midrash_Tanchuma,_Beshalach.16'),
    'taan': ('Sefaria: Jerusalem Talmud Taanit 4:2', SEF + 'Jerusalem_Talmud_Taanit.4.2'),
    'kid30': ('Sefaria: Kiddushin 30a', SEF + 'Kiddushin.30a'),
    'bb15': ('Sefaria: Bava Batra 15a', SEF + 'Bava_Batra.15a'),
    'rambam': ('Sefaria: Rambam on Mishnah Sanhedrin 10:1', SEF + 'Rambam_on_Mishnah_Sanhedrin.10.1'),
    'gen36': ('Sefaria: پەیدابوون ٣٦:٣١', SEF + 'Genesis.36.31'),
    'dt42': ('Sefaria: دواوتار ٤:٢', SEF + 'Deuteronomy.4.2'),
    'jer88': ('Sefaria: یەرمیا ٨:٨', SEF + 'Jeremiah.8.8'),
    'ezra1': ('Sefaria: Ibn Ezra on Deuteronomy 1:2', SEF + 'Ibn_Ezra_on_Deuteronomy.1.2'),
    'joseph': ('جۆزێفوس: Against Apion (Project Gutenberg)', 'https://www.gutenberg.org/files/2849/2849-h/2849-h.htm'),
    'lenin': (WP + 'Leningrad Codex', W + 'Codex_Leningradensis'),
    'aleppo': (WP + 'Aleppo Codex', W + 'Aleppo_Codex'),
    'engedi': (WP + 'En-Gedi Scroll', W + 'En-Gedi_Scroll'),
    'ketef': (WP + 'Ketef Hinnom scrolls', W + 'Ketef_Hinnom_scrolls'),
    'hcanon': (WP + 'Development of the Hebrew Bible canon', W + 'Development_of_the_Hebrew_Bible_canon'),
    'esdras': (WP + '2 Esdras', W + '2_Esdras'),
    # the New Testament
    'tvnt': (WP + 'Textual variants in the New Testament', W + 'Textual_variants_in_the_New_Testament'),
    'wallace': ('Logos: Is the New Testament Reliable? (Daniel Wallace)', 'https://www.logos.com/grow/witw-new-testament-reliability/'),
    'alex': (WP + 'Alexandrian text-type', W + 'Alexandrian_text-type'),
    'ehrman': (WP + 'Misquoting Jesus (Bart Ehrman)', W + 'Misquoting_Jesus'),
    'bibms': (WP + 'Biblical manuscript', W + 'Biblical_manuscript'),
    'sinai': (WP + 'Codex Sinaiticus', W + 'Codex_Sinaiticus'),
    'vatic': (WP + 'Codex Vaticanus', W + 'Codex_Vaticanus'),
    'p52': (WP + 'Rylands Library Papyrus P52', W + 'Rylands_Library_Papyrus_P52'),
    'p137': (WP + 'Papyrus 137', W + 'Papyrus_137'),
    'p46': (WP + 'Papyrus 46', W + 'Papyrus_46'),
    'bezae': (WP + 'Codex Bezae', W + 'Codex_Bezae'),
    'mark16': (WP + 'Mark 16', W + 'Mark_16'),
    'usjn8': ('USCCB (ئینجیلی کاتۆلیکی ئەمریکا): یۆحەنا ٨', 'https://bible.usccb.org/bible/john/8'),
    'peric': (WP + 'Jesus and the woman taken in adultery', W + 'Jesus_and_the_woman_taken_in_adultery'),
    'sg48': (WP + 'Codex Sangallensis 48', W + 'Codex_Sangallensis_48'),
    'comma': (WP + 'Johannine Comma', W + 'Johannine_Comma'),
    'sg63': (WP + 'Codex Sangallensis 63', W + 'Codex_Sangallensis_63'),
    'cejohn': ('ئینسایکلۆپیدیای کاتۆلیکی: Epistles of Saint John', NA + 'cathen/08435a.htm'),
    'tr': (WP + 'Textus Receptus', W + 'Textus_Receptus'),
    'lk22': (WP + 'Luke 22:43–44', W + 'Luke_22:43%E2%80%9344'),
    'omit': (WP + 'New Testament verses not included in modern English translations', W + 'List_of_New_Testament_verses_not_included_in_modern_English_translations'),
    'byu': ('BYU: Textual Criticism of the New Testament', 'https://rsc.byu.edu/new-testament-history-culture-society/textual-criticism-new-testament'),
    'cetext': ('ئینسایکلۆپیدیای کاتۆلیکی: Biblical Criticism (Textual)', NA + 'cathen/14530a.htm'),
    'dv': ('ڤاتیکان: Dei Verbum', 'https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_const_19651118_dei-verbum_en.html'),
    'wcf': ('Westminster Confession of Faith', 'https://opc.org/wcf.html'),
    'chicago': ('Chicago Statement on Biblical Inerrancy', 'https://learn.ligonier.org/articles/chicago-statement'),
    'celsus': ('ئۆریجین: Contra Celsum, II', NA + 'fathers/04162.htm'),
    'jerome': ('جێرۆم: پێشەکی بۆ چوار ئینجیلەکە', NA + 'fathers/3002.htm'),
    'marcion': (WP + 'Marcion of Sinope', W + 'Marcion_of_Sinope'),
    'gospel': (WP + 'Gospel', W + 'Gospel'),
    'paul': (WP + 'Authorship of the Pauline epistles', W + 'Authorship_of_the_Pauline_epistles'),
    'paulus': (WP + 'Paul the Apostle', W + 'Paul_the_Apostle'),
    'pauldates': (WP + 'Pauline epistles', W + 'Pauline_epistles'),
    'peter2': ('USCCB (ئینجیلی کاتۆلیکی ئەمریکا): پێشەکیی دووەمی پەترۆس', 'https://bible.usccb.org/bible/2peter/0'),
    'aram': (WP + 'Language of Jesus', W + 'Language_of_Jesus'),
    'canon': (WP + 'Biblical canon', W + 'Biblical_canon'),
    'tewa': (WP + 'Orthodox Tewahedo biblical canon', W + 'Orthodox_Tewahedo_biblical_canon'),
    'pesh': (WP + 'Peshitta', W + 'Peshitta'),
    'nicaea': (WP + 'First Council of Nicaea', W + 'First_Council_of_Nicaea'),
    'ntcanon': (WP + 'Development of the New Testament canon', W + 'Development_of_the_New_Testament_canon'),
    'barn': (WP + 'Gospel of Barnabas', W + 'Gospel_of_Barnabas'),
    # the Mishnah, the Talmud and the Zohar
    'mishnah': (WP + 'Mishnah', W + 'Mishnah'),
    'kauf': (WP + 'Kaufmann Manuscript', W + 'Kaufmann_Manuscript'),
    'jtalmud': (WP + 'Jerusalem Talmud', W + 'Jerusalem_Talmud'),
    'talmud': (WP + 'Talmud', W + 'Talmud'),
    'munich': (WP + 'Munich Codex Hebraica 95', W + 'Munich_Codex_Hebraica_95'),
    'hadran': ('Hadran: Banned Books', 'https://hadran.org.il/beyond-the-daf/banned-books/'),
    'san43': ('Sefaria: Sanhedrin 43a', SEF + 'Sanhedrin.43a'),
    'woe': ('The Seforim Blog: Woe Is Unto Whom?', 'https://seforimblog.com/2010/01/woe-is-unto-who/'),
    'jetal': ('Jewish Encyclopedia: Talmud', 'https://www.jewishencyclopedia.com/articles/14213-talmud'),
    'burn': ('Encyclopaedia Judaica: Talmud, Burning of', 'https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/talmud-burning'),
    'zohar': (WP + 'Zohar', W + 'Zohar'),
    'jvl': ('Jewish Virtual Library: The Zohar', 'https://www.jewishvirtuallibrary.org/zohar'),
    # the Muslim scholars, and the Qur'an for comparison
    'razi': ('تەفسیری ڕازی: المائدة ١٣', TA + 'alrazi/5/13'),
    'alusi': ('تەفسیری ئالووسی: البقرة ٧٥', TA + 'alaloosi/2/75'),
    'kash13': ('تەفسیری زەمەخشەری: المائدة ١٣', TA + 'kashaf/5/13'),
    'ashur': ('تەفسیری ئیبن عاشوور: البقرة ٧٩', TA + 'ibn-aashoor/2/79'),
    'tab48': ('تەفسیری تەبەری: المائدة ٤٨', TA + 'tabari/5/48'),
    'qayyim': ('ئیبن قەییم: إغاثة اللهفان', 'https://ar.wikisource.org/wiki/%D8%A5%D8%BA%D8%A7%D8%AB%D8%A9_%D8%A7%D9%84%D9%84%D9%87%D9%81%D8%A7%D9%86/%D8%A7%D9%84%D8%A8%D8%A7%D8%A8_%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB_%D8%B9%D8%B4%D8%B1/34'),
    'b7363': ('سەحیحی بوخاری ٧٣٦٣', 'https://sunnah.com/bukhari:7363'),
    'b4485': ('سەحیحی بوخاری ٤٤٨٥', 'https://sunnah.com/bukhari:4485'),
    'birm': (WP + 'Birmingham Quran manuscript', W + 'Birmingham_Quran_manuscript'),
    'topk': (WP + 'Topkapi manuscript', W + 'Topkapi_manuscript'),
}

# --------------------------------------------------------------------------- the short answer
SHORT = [
    ('گۆڕاون؟', 'بەڵێ. هیچ یەکێک لەم کتێبانە بەبێ گۆڕان نەگەیشتووەتە دەستمان. زۆربەی گۆڕانەکان هەڵەی نووسینەوە و ڕێنووسن، بەڵام هەندێکیان بە ئەنقەست کراون و چەند بڕگەیەکیش دواتر زیاد کراون.'),
    ('چەند؟', 'لە نێوان دەستنووسەکانی پەیمانی نوێدا نزیکەی نیو ملیۆن جیاوازی هەیە، بەبێ جیاوازیی ڕێنووس.[[tvnt|puts the number of non-spelling variants among New Testament manuscripts around 500,000]] ئەوانەی واتا دەگۆڕن و ڕەنگە ڕەسەن بن، بە ڕای توێژەری مەسیحی دانیێڵ واڵەس، نزیکەی ١٥٠٠ـن.[[wallace|less than one-tenth of 1 percent of all variants, around 1,500 in total]] تەوراتی جوولەکە و تەوراتی سامیرییەکان نزیکەی ٦٠٠٠ جیاوازییان هەیە.[[sam|Some 6,000 differences exist between the Samaritan and the Jewish Masoretic Text]]'),
    ('جێی متمانەن؟', 'بۆ ناسینی ئەو دەقەی لە دەستنووسە کۆنەکاندایە، بەگشتی بەڵێ. بەڵام هیچ دەستنووسێک ناتوانێت بیسەلمێنێت کە وشە بە وشە قسەی مووسا یان عیسان و زۆربەی توێژەرانی ئەمڕۆش وای نابینن.'),
]

# --------------------------------------------------------------------------- 1. how much, and of what kind
KINDS_INTRO = 'وشەی «گۆڕان» چەند شتێکی زۆر جیاواز دەگرێتەوە. هەڵەی پیتێک و زیادکردنی چیرۆکێک وەک یەک نین:'
KINDS = [  # name, what it is, the example's id and words
    ('ڕێنووس', 'هەمان وشەیە و بە شێوەیەکی تر نووسراوە. زۆربەی جیاوازییەکان لەم جۆرەن.[[wallace|These make up most variants]]', None, ''),
    ('هەڵەی نووسینەوە', 'نووسەر وشەیەک یان دێڕێکی لەبیر کردووە، یان دووبارەی کردووەتەوە.', 'nun', 'دێڕێک لە زەبوور ١٤٥'),
    ('یەکخستن', 'نووسەر دوو شوێنی لێکچووی کردووە بە یەک. زۆربەی ئەو ئایەتانەی لە چاپە نوێیەکاندا لابراون، هاوشێوەیان لە شوێنێکی تری ئینجیلدا هەیە.[[omit|is very similar to the verse that was omitted because of its doubtful provenance]]', None, ''),
    ('گۆڕین بە ئەنقەست', 'وشەیەک گۆڕدراوە لەبەر ڕێزگرتن لە خوا یان لەبەر بیروباوەڕ.', 'sons', 'دواوتار ٣٢:٨'),
    ('زیادکردن', 'ڕستەیەک یان چیرۆکێک دواتر خراوەتە ناو دەقەکەوە.', 'mark', 'کۆتاییی مەرقۆس'),
    ('سانسۆر', 'دەسەڵاتێک بڕگەیەکی سڕیوەتەوە یان گۆڕیویەتی.', 'censor', 'تەلموود'),
    ('ناوی کەسێکی تر', 'کتێبێک نووسراوە و بە ناوی کەسێکی بەناوبانگەوە بڵاو کراوەتەوە.', 'zohar-q', 'زوهار'),
]
ESTIMATES = {
    'title': 'پەیمانی نوێ: مەزەندەی ژمارەی جیاوازییەکان لە نێوان دەستنووسەکاندا',
    'rows': [  # who, low, high, evidence
        ('میڵ، ١٧٠٧', 30000, 30000, '[[tvnt|was estimated to contain some 30,000 variants]]'),
        ('نێستلە، ١٨٩٧', 150000, 200000, '[[tvnt|estimated this number in 1897 as 150,000–200,000 variants]]'),
        ('ئێرمان، ٢٠٠٥', 200000, 400000, '[[tvnt|reported estimates from 200,000 to 400,000 variants]]'),
        ('ئێپ، ٢٠١٤', 0, 750000, '[[tvnt|raised the estimate as high as 750,000]]'),
        ('گوری، ٢٠١٦*', 500000, 500000, '[[tvnt|around 500,000, though he acknowledges his estimate is higher than all previous ones]]'),
    ],
    'note': 'ژمارەکە زیاد دەکات چونکە دەستنووسی زیاتر دەدۆزرێتەوە و بەراورد دەکرێت،[[wallace|More witnesses naturally produce more disagreements]] نەک چونکە دەقەکە هێشتا دەگۆڕدرێت. میڵ نزیکەی ١٠٠ دەستنووسی لەبەردەستدا بوو،[[tvnt|which was based on "nearly 100 [Greek] manuscripts."]] ئێرمان باس لە ٥٧٠٠ دەستنووسی یۆنانی دەکات.[[tvnt|based on 5,700 Greek and 10,000 Latin manuscripts]] * گوری جیاوازیی ڕێنووسی نەژماردووە.',
}
KINDS_END = [
    'هەمان شت بۆ تەوراتیش ڕاستە. زۆربەی ئەو ٦٠٠٠ جیاوازییەی نێوان تەوراتی جوولەکە و سامیرییەکان، ڕێنووس یان ڕێزمانن.[[sam|Most are minor variations in the spelling of words or grammatical constructions]] تۆماری گەورەی ئیشایا زیاتر لە ٢٦٠٠ جیاوازیی لەگەڵ دەقی باودا هەیە[[isa|more than 2600 textual variants when compared with the Masoretic codex]] و زۆربەیان بچووکن.[[isa|Most variants are more minor]]',
    'لە بەرانبەردا، ژمارەی کەم واتای «هیچ گرنگ نییە» نییە. هەندێک لەو جیاوازییە کەمانە لەسەر بابەتی گەورەن، وەک خوایەتیی عیسا یان شوێنی پەرستگا. نموونەکان لە {#examples|بەشی «چی بووە بە چی؟»}دان. هەندێک نوسخەش بەگشتی درێژترن: کرداری نێردراوان لە نوسخەی بێزادا نزیکەی ٨٪ زیاترە.[[bezae|the text of Acts is nearly 8% longer than the generally received text]]',
]

# --------------------------------------------------------------------------- 2. each book
BOOKS_INTRO = [
    'متمانە دوو پرسیاری جیاوازە. یەکەم: لە کۆنترین دەستنووسەوە تا ئەمڕۆ، دەقەکە چەند باش ماوەتەوە؟ دووەم: دەزانین کێ نووسیویەتی و چەند نزیک بووە لە ڕووداوەکان؟ کتێبێک دەتوانێت لە یەکەمدا بەهێز بێت و لە دووەمدا لاواز.',
]
WORDS = {1: 'لاواز', 2: 'مامناوەند', 3: 'بەهێز'}
BOOKS = [  # id, name, the text 1-3, the author 1-3, why
    ('torah', 'تەورات (پێنج کتێبەکە)', 3, 1, [
        'کۆنترین پارچەکان هی کۆتاییی سەدەی سێیەم یان سەرەتای سەدەی دووەمی پێش زایینن.[[comp|date to the late third or early second centuries BCE]] لەوە کۆنتر تەنیا دوو پارچە زیوی بچووک هەن، نزیکەی ساڵی ٦٠٠ـی پێش زایین، کە چەند دێڕێکیان تێدایە.[[ketef|the oldest surviving texts currently known from the Hebrew Bible, dated to c. 600 BCE]] توێژەرێک دەڵێت بە بەراوردکردن دەکرێت بگەینەوە دەقێکی سەدەی سێیەمی پێش زایین،[[tov|arrive at a 3rd century B.C.E. archetype]] بەڵام پێش ئەوە زانستەکە یارمەتییەکی ئەوتۆمان نادات.[[tov|offers little help in understanding what the text of the Torah looked like at an earlier stage]]',
        'بە نەریت مووسا نووسیویەتی. توێژەرانی نوێ لە سەدەی حەڤدەهەمەوە ئەمە ڕەت دەکەنەوە[[comp|since the 17th century modern scholars have rejected Mosaic authorship]] و زۆربەیان دەڵێن لە سەردەمی فارسەکاندا تەواو کراوە، نزیکەی ٤٥٠ تا ٣٥٠ پێش زایین.[[comp|completed Torah as a product of the time of the Persian Achaemenid Empire (probably 450–350 BCE)]] وردەکارییەکەی هێشتا جێی ناکۆکییە.[[comp|remain hotly contested]] لە خودی دەقەکەشدا نیشانەی نووسەری دواتر هەیە: «پێش ئەوەی هیچ پاشایەک فەرمانڕەوایی نەوەی ئیسرائیل بکات.»[[gen36|before any king reigned over the Israelites]]',
    ]),
    ('prophets', 'کتێبەکانی تری پەیمانی کۆن', 2, 1, [
        'لە کتێبێکەوە بۆ کتێبێک دەگۆڕێت. ئیشایا بەباشی ماوەتەوە: تۆمارە کۆنەکەی بەگشتی لەگەڵ دەقی باودا یەک دەگرێتەوە.[[imj|generally in agreement with the Masoretic or traditional version]] بەڵام یەرمیا بە دوو وەشان ماوەتەوە و یەکێکیان نزیکەی هەشتیەکێک کورتترە.[[jer|The Greek version is shorter than the Hebrew by about one eighth and arranges the material differently]]',
        'زۆرجار نەزانراوە یان چەند کەسێکن. بۆ نموونە ئیشایا خۆی لە سەدەی هەشتەمی پێش زایینە، بەڵام بەشێکی زۆری کتێبەکە لە سەردەمی دوورخستنەوە بۆ بابل و دوای ئەوە نووسراوە.[[isabook|there is evidence that much of it was composed during the Babylonian captivity and later]]',
    ]),
    ('gospels', 'چوار ئینجیلەکە', 3, 2, [
        'زیاتر لە ٥٠٠٠ دەستنووسی یۆنانیی پەیمانی نوێ هەن.[[tvnt|based on 5,700 Greek and 10,000 Latin manuscripts]] کۆنترین نوسخەی تەواو لە سەدەی چوارەمە.[[bibms|the earliest complete copy of the New Testament, the Codex Sinaiticus, dates to the 4th century]] دەستنووسە کۆنە سەرەکییەکان لانی کەم ٨٥٪ یەک دەگرنەوە.[[alex|at least 85% identical]] چەند بڕگەیەک زیاد کراون، بەڵام دەناسرێنەوە.',
        'ناوی مەتا، مەرقۆس، لووقا و یۆحەنا لە نەریتەوە هاتوون و خودی دەقەکان بێ ناون.[[gospel|Despite the traditional ascriptions, all four are anonymous]] هەندێک توێژەر بەرگری لە ناوی لووقا و یۆحەنا دەکەن.[[gospel|have defended the attributions to Luke and John]] نزیکەی ٤٠ تا ٧٠ ساڵ دوای عیسا نووسراون: مەرقۆس نزیکەی ٧٠ و یۆحەنا ٩٠ تا ١٠٠.[[gospel|The Gospel of Mark probably dates from around AD 70, Matthew and Luke around AD 80–90, and John AD 90–100]]',
    ]),
    ('paul', 'حەوت نامەکەی پۆڵس', 3, 3, [
        'کۆنترین دەستنووسیان نزیکەی ساڵی ٢٠٠ـە.[[p46|dated to between 175 and 225]]',
        'توێژەران بەگشتی کۆکن کە پۆڵس خۆی نووسیونی،[[paul|There is strong consensus in modern New Testament scholarship on a core group of authentic Pauline epistles]] لە نێوان ساڵانی ٤٨ و ٦٢ـدا.[[pauldates|Seven letters (with consensus dates) considered genuine by most scholars]] بەڵام پۆڵس لە ژیانی عیسادا نەیناسیبوو.[[paulus|did not know Jesus during his lifetime]]',
    ]),
    ('letters', 'نامەکانی تر بە ناوی پۆڵس و پەترۆس', 3, 1, [
        'لەگەڵ باقیی پەیمانی نوێدا ماونەتەوە.',
        'زۆربەی توێژەرانی ڕەخنەگر دەڵێن ئەفەسۆس، دوو نامەکەی تیمۆساوس و نامەی تیتۆس، پۆڵس نەینووسیون.[[paul|have been labeled pseudepigraphical works by most critical scholars]] لەبارەی دووەمی پەترۆسیش، پێشەکیی ئینجیلی کاتۆلیکی خۆی دەڵێت بە ناوی کەسێکی ترەوە نووسراوە.[[peter2|there is wide agreement that 2 Peter is a pseudonymous work]]',
    ]),
    ('talmud', 'میشنا و تەلموود', 2, 2, [
        'دەستنووسی کۆن کەمە. تەنیا یەک دەستنووسی تەواوی تەلموودی بابلی ماوە، لە ساڵی ١٣٤٢ـەوە،[[talmud|The only complete manuscript of the Talmud, Munich Codex Hebraica 95, dates from 1342]] و یەکێک لە تەلموودی ئۆرشەلیم، لە ساڵی ١٢٨٩ـەوە.[[jtalmud|today the only surviving complete manuscript of the Jerusalem Talmud. It was copied in 1289]] چاپەکانیش سانسۆر کراون.',
        'میشنا و تەلموود خۆیان بە وتەی زانایان دادەنرێن، نەک وەحییەکی وشە بە وشە. میشنا لە دەوروبەری ساڵی ٢٠٠ـدا کۆ کرایەوە،[[mishnah|until the compilation of the Mishnah in the late second or early third century CE]] بەڵام هەندێک زیادکردنی دواتری تێدا دەردەکەوێت.[[mishnah|the received text appears to contain some later additions]]',
    ]),
    ('quran', 'قورئان، بۆ بەراورد', 3, 3, [
        'تەمەنی پێستی دەستنووسی بێرمینگهام بە کاربۆن لە نێوان ٥٦٨ و ٦٤٥ـدایە.[[birm|between 568 and 645]]',
        'لە نێوان کۆچی دواییی پێغەمبەر ﷺ و نوسخەکانی عوسماندا تەنیا پانزە تا بیست ساڵ هەیە و ئەو ماوەیەش بە گێڕانەوە پڕ دەکرێتەوە، نەک بە دەستنووس. بەڵگە و ڕەخنەکانی لە {/preservation/|پەڕەی پاراستنی قورئان}دان.',
    ]),
]
BOOKS_NOTE = 'ئەم پلانە هەڵسەنگاندنی ئەم پەڕەیەن، نەک هی سەرچاوەیەک. هۆکاری هەر یەکەیان لەژێر ناوەکەیدایە. پلەکان باسی مێژوو دەکەن و ناڵێن کام کتێب لە خواوەیە.'
CANON = {
    'title': 'تەنانەت لەسەر ژمارەی کتێبەکانیش کۆک نین',
    'rows': [
        ('جوولەکە', '٢٤ کتێب', '[[hcanon|Rabbinic Judaism recognizes the twenty-four books of the Masoretic Text]]'),
        ('کاتۆلیک', '٧٣ کتێب', '[[canon|explicitly laid out the 73-book canon for the Catholic Church]]'),
        ('ئۆرتۆدۆکسی ئەسیوپی', '٨١ کتێب', '[[tewa|At 81 books, it is the largest and most varied biblical canon in traditional Christendom]]'),
        ('سریانیی کۆن', 'پەیمانی نوێ بەبێ ٥ کتێب', '[[pesh|This New Testament excludes certain books (2 Peter, 2 John, 3 John, Jude, Revelation)]]'),
    ],
    'note': 'هەندێک لەم جیاوازییە تەنیا جیاوازیی ژماردنە: ٢٤ کتێبەکەی جوولەکە هەمان ٣٩ کتێبەکەی پەیمانی کۆنی پڕۆتستانتەکانن، کە بە شێوەیەکی تر دابەش کراون.[[canon|the 24 books of the Hebrew Bible divided into 39 (Protestant)]]',
}

# --------------------------------------------------------------------------- 3. what became what
EX_INTRO = 'ئەمانە ناسراوترین نموونەکانن. لە هەر یەکەیاندا کۆنترین دەقی ناسراو و دەقی دواتر لە تەنیشت یەکترن. وەرگێڕانە کوردییەکان کورت کراونەتەوە.'
EXAMPLES = [
    # id, title, kind, sure?, (label, words) before, (label, words) after, text, picture name, alt, caption, wide
    ('G', 'ئینجیل و نامەکان', [
        ('mark', 'کۆتاییی ئینجیلی مەرقۆس (١٦:٩–٢٠)', 'زیادکردن', 'نزیکەی هەموو توێژەران لەسەری کۆکن',
         ('کۆنترین نوسخەکان', 'ژنەکان لە گۆڕەکە هەڵدێن و لە ترسدا بە کەس ناڵێن. ئینجیلەکە لێرەدا تەواو دەبێت.'),
         ('نوسخەی دواتر', 'دوازدە ئایەتی تر: عیسا دەردەکەوێت، قوتابییەکانی دەنێرێت و بۆ ئاسمان بەرز دەبێتەوە.'),
         ['دوو کۆنترین نوسخەی تەواو ئەو دوازدە ئایەتەیان تێدا نییە.[[mark16|do not contain the last twelve verses, 16:9–20]] توێژەران نزیکەی بەگشتی دەڵێن مەرقۆس نەینووسیون.[[mark16|scholars almost universally reject Mark 16:9–20]] باسی بینینی عیسا دوای مردن لە ئینجیلەکانی تر و نامەکانی پۆڵسیشدا هەیە، کەواتە باوەڕەکە لەم ئایەتانەوە نەهاتووە.'],
         None),
        ('adultery', 'ژنە زیناکارەکە (یۆحەنا ٧:٥٣–٨:١١)', 'زیادکردن', 'زۆربەی توێژەران لەسەری کۆکن',
         ('کۆنترین نوسخەکان', 'چیرۆکەکەیان تێدا نییە.'),
         ('نوسخەی دواتر', '«ئەوەی لە ئێوە بێ گوناهە، با یەکەم بەردی تێ بگرێت.»'),
         ['ئینجیلی کاتۆلیکی ئەمریکا خۆی دەنووسێت کە ئەمە لێرەدا زیادکراوێکی دواترە و لە هەموو دەستنووسە یۆنانییە کۆنەکاندا نییە.[[usjn8|is a later insertion here, missing from all early Greek manuscripts]] هەندێک توێژەر پێیان وایە ڕووداوەکە خۆی ڕوویداوە، هەرچەندە یۆحەنا نەینووسیوە.[[peric|conclude that the story does record an actual event in the life of]]'],
         ('gap', 'پەڕەیەکی دەستنووسی یۆنانی و لاتینی کە نیوەی خوارەوەی بەتاڵە', 'دەستنووسێکی سەدەی نۆیەم.[[sg48|usually dated to the 9th century CE]] نووسەرەکە چیرۆکەکەی نەنووسیوە و جێگاکەی بە بەتاڵی هێشتووەتەوە.[[sg48|is omitted, but a blank space was left for the remainder of the 348th page]]', '')),
        ('trinity', 'سێ شایەتیدەرەکەی ئاسمان (یەکەمی یۆحەنا ٥:٧)', 'زیادکردن', 'نزیکەی هەموو توێژەران لەسەری کۆکن',
         ('کۆنترین نوسخەکان', '«سێ شایەتیدەر هەن: ڕۆح، ئاو و خوێن.»'),
         ('نوسخەی دواتر', '«سێ شایەتیدەر لە ئاسماندا هەن: باوک، وشە و ڕۆحی پیرۆز و ئەم سیانە یەکن.»'),
         ['ئەمە ڕوونترین دەقی سێیانەیە لە هەموو ئینجیلدا، بەڵام لە زۆربەی هەرە زۆری دەستنووسە یۆنانییەکاندا نییە[[comma|absent from the vast majority of Greek manuscripts]] و کۆنترین دەستنووسی یۆنانی کە تێیدا هاتبێت، لە سەدەی چواردەهەمەوەیە.[[comma|the earliest Greek manuscript being from the 14th century]] ئینسایکلۆپیدیا کاتۆلیکییە کۆنەکەش دەڵێت تەنیا لە چوار دەستنووسی یۆنانیی درەنگدا هەیە.[[cejohn|found in no uncial Greek manuscripts and in only four rather recent cursives]] مەسیحییەکان بۆ سێیانە پشت بە دەقی تریش دەبەستن.'],
         ('comma', 'خوارەوەی پەڕەیەکی لاتینی؛ لە پەراوێزەکەیدا دێڕێک بە دەستێکی تر نووسراوە', 'دەستنووسێکی لاتینیی سەدەی نۆیەم. دێڕەکەی خوارەوە ئەو ڕستەیەیە کە دەستێکی دواتر زیادی کردووە.[[sg63|it was added by a later hand on the bottom margin]]', 'pic--wide')),
        ('god', '«ئەوەی» بوو بە «خوا» (یەکەمی تیمۆساوس ٣:١٦)', 'گۆڕینی وشەیەک', 'زۆربەی توێژەران لەسەری کۆکن',
         ('کۆنترین نوسخەکان', '«ئەوەی لە جەستەدا دەرکەوت»'),
         ('نوسخەی دواتر', '«خوا لە جەستەدا دەرکەوت»'),
         ['لە یۆنانیدا جیاوازییەکە تەنیا چەند هێڵێکە: ΟΣ واتە «ئەوەی» و ΘΣ کورتکراوەی «خوا»یە. لە نوسخەی سیناییدا دەقی سەرەکی «ئەوەی»ـە و «خوا» دواتر لە سەرەوەی زیاد کراوە.[[tr|The main text reads "hos", while the reading "theos" was added above it]] نازانین بە هەڵە بووە یان بە ئەنقەست.'],
         ('timothy', 'سێ دێڕی یۆنانیی نوسخەی سینایی، بە چەند پیتێکی بچووک لە سەرەوەی دێڕی ناوەڕاست', 'نوسخەی سینایی، سەدەی چوارەم. پیتە بچووکەکانی سەرەوە (θε) بە دەستێکی دواتر زیاد کراون.', '')),
        ('sweat', 'ئارەقەی خوێن (لووقا ٢٢:٤٣–٤٤)', 'زیادکردن یان سڕینەوە', 'توێژەران کۆک نین',
         ('هەندێک نوسخەی کۆن', 'ئەم دوو ئایەتەیان تێدا نییە.'),
         ('نوسخەکانی تر', 'فریشتەیەک هێز بە عیسا دەدات و ئارەقەکەی وەک دڵۆپی خوێن دەکەوێتە سەر زەوی.'),
         ['لە هەندێک لە کۆنترین و باشترین نوسخەکاندا نین،[[lk22|These verses are absent from some of the oldest and best witnesses]] بەڵام هەندێک توێژەر بەڵگەی باشیان هەیە کە ڕەسەنن.[[lk22|There is thus good reason for taking these verses as original to Luke]] ئەمە نموونەیەکە لەوەی کە هەموو جارێک نازانین.'],
         None),
    ]),
    ('T', 'تەورات و پەیمانی کۆن', [
        ('mountain', 'قوربانگاکە لەسەر کام شاخ؟ (دواوتار ٢٧:٤)', 'گۆڕین بە ئەنقەست', 'یەکێکیان گۆڕدراوە؛ لەسەر کامیان کۆک نین',
         ('تەوراتی جوولەکە', '«ئەو بەردانە لەسەر شاخی عێبال دابنێن.»'),
         ('تەوراتی سامیری', '«ئەو بەردانە لەسەر شاخی گەریزیم دابنێن.»'),
         ['گەریزیم شاخی پیرۆزی سامیرییەکانە. ئەم وشەیە بنەمای ناکۆکیی دوو کۆمەڵەکەیە.[[sam|Another important difference is in Deuteronomy 27:4]] لەمێژە جوولەکەکان دەڵێن سامیرییەکان گۆڕیویانە، بەڵام هەندێک توێژەر دەڵێن ڕەنگە «گەریزیم» ڕەسەن بێت.[[sam|the reading Gerizim may actually be the original reading]] پارچەیەکیش دەرکەوت کە پشتگیریی ئەمە دەکات، بەڵام گومان لە ڕەسەنایەتییەکەی هەیە.[[ebal|Doubts have been raised, however, about the authenticity of that fragment]]'],
         ('samaritan', 'سەرۆک کاهینێکی سامیری لە تەنیشت تۆماری کۆنی تەوراتەکەیان، ١٩٠٥', 'سەرۆک کاهینی سامیرییەکان و تۆماری کۆنی تەوراتەکەیان، ساڵی ١٩٠٥.', '')),
        ('sons', 'کوڕانی خوا یان کوڕانی ئیسرائیل؟ (دواوتار ٣٢:٨)', 'گۆڕین بە ئەنقەست', 'زۆربەی توێژەران لەسەری کۆکن',
         ('دەستنووسەکانی قومران', '«سنووری گەلانی دانا، بەپێی ژمارەی کوڕانی خوا»'),
         ('تەوراتی باو', '«سنووری گەلانی دانا، بەپێی ژمارەی کوڕانی ئیسرائیل»'),
         ['لە دوو دەستنووسی قومراندا «کوڕانی خوا» هاتووە[[sons|in two Dead Sea Scrolls (4QDtj and 4QDtq)]] و وەرگێڕانە یۆنانییەکەش زۆرجار «فریشتەکانی خوا»ی نووسیوە.[[sons|mostly "angels of God"]] پەڕەیەکی مەسیحی دەڵێت ئەمە نموونەی ئەو گۆڕانانەیە کە نووسەران بۆ «پاراستنی» ناوبانگی خوا کردوویانن.[[logos32|a textbook example of how later scribes sometimes changed the biblical text]]'],
         None),
        ('stood', 'کێ لە بەردەم کێ وەستابوو؟ (پەیدابوون ١٨:٢٢)', 'گۆڕین لەبەر ڕێز', 'زانایانی جوولەکە خۆیان کۆک نین',
         ('بە گێڕانەوەی میدراش', '«خوا هێشتا لە بەردەم ئیبراهیم وەستابوو.»'),
         ('تەوراتی باو', '«ئیبراهیم هێشتا لە بەردەم خوا وەستابوو.»'),
         ['ئەمە لە خودی سەرچاوە جوولەکەکانەوەیە. میدراش دەڵێت: «ئەمە چاکسازیی نووسەرانە.»[[br49|This is a scribal emendation, as it was [actually] the Divine Presence that was waiting for Abraham]] نزیکەی ١٨ شوێنی لەم جۆرە دەژمێرن.[[tikkun|total of about 18 tiqqunei soferim]] میدراشێکی تر ناوی «نووسەرانی کۆڕی گەورە» دەهێنێت.[[tanh|the text was modified by the scribes of the Great Synagogue]] بەڵام زۆر ڕاڤەکاری جوولەکە دەڵێن هیچ نەگۆڕدراوە و نووسەرەکە خۆی لە سەرەتاوە وشەیەکی بەڕێزتری هەڵبژاردووە.[[tikkun|acted like one who corrects a text for reasons of honoring God]] هیچ دەستنووسێکیش بە دەقە «کۆنەکە» نەدۆزراوەتەوە.'],
         None),
        ('goliath', 'کێ جالووتی کوشت و چەند بەرز بوو؟', 'دوو گێڕانەوەی جیاواز', 'لەسەر بەرزییەکە زۆربەیان کۆکن',
         ('نوسخە کۆنەکان', 'بەرزیی جالووت: چوار باڵ و بستێک (نزیکەی ٢ مەتر).'),
         ('دەقی باو', 'شەش باڵ و بستێک (نزیکەی ٣ مەتر).'),
         ['دەستنووسی قومران، جۆزێفوس و وەرگێڕانی یۆنانی هەر سێکیان ژمارە بچووکەکەیان تێدایە.[[goliath|all give Goliath\'s height as "four cubits and a span"]]',
          'ناکۆکییەکی تریش هەیە: دووەم ساموئێل دەڵێت ئێلحانان جالووتی کوشت، نەک داوود.[[s2119|killed Goliath the Gittite, whose spear had a shaft like a weaver\'s bar]] کتێبی پوختەی مێژوو، کە دواتر نووسراوە، دەڵێت ئێلحانان «برای جالووت»ی کوشت.[[c205|killed Lahmi, the brother of Goliath the Gittite]] زۆر توێژەر ئەمە بە چارەسەرێکی دواتر دادەنێن.[[goliath|explains the second Goliath by saying that Elhanan]]'],
         None),
        ('nun', 'دێڕێکی ونبوو (زەبوور ١٤٥)', 'هەڵەی نووسینەوە', 'زۆربەیان لەسەری کۆکن',
         ('دەستنووسی قومران', 'هەموو پیتەکانی ئەلفبێی عیبری هەن، «نوون»یش.'),
         ('دەقی باو', 'دێڕی پیتی «نوون» نییە.'),
         ['هەر دێڕێکی ئەم زەبوورە بە پیتێک دەست پێ دەکات. لە دەقی باودا دێڕی «نوون» نییە،[[ps145|in the Masoretic Text there is no verse beginning with the letter nun]] بەڵام لە دەستنووسی قومراندا ماوەتەوە.[[ps145|The Dead Sea Scrolls version also preserves a line beginning with the letter nun]] ئەمە وا دەردەکەوێت کە نووسەرێک لەبیری کردبێت.[[ps145|omitted by a copyist\'s error]]'],
         None),
        ('jeremiah', 'دوو وەشانی یەرمیا', 'دوو وەشانی یەک کتێب', 'زۆربەی توێژەران لەسەری کۆکن',
         ('وەشانی کورت', 'بنەمای وەرگێڕانە یۆنانییەکەیە.'),
         ('وەشانی درێژ', 'پەیمانی کۆنی عیبریی ئەمڕۆ، بە ڕیزبەندییەکی تر.'),
         ['هەردوو وەشانەکە لە قومران دۆزراونەتەوە.[[jer|Equivalents of both versions were found among the Dead Sea Scrolls]] زۆربەی توێژەران وەشانە کورتەکە بە کۆنتر دادەنێن.[[jer|Most scholars hold that the Hebrew text underlying the Septuagint version is older than the Masoretic text]] واتە کتێبەکە دوای بڵاوبوونەوەی هێشتا گەورەتر کراوە.'],
         None),
    ]),
    ('M', 'تەلموود', [
        ('censor', 'سانسۆر لە چاپی بازلدا', 'سانسۆر', 'سەلمێنراوە',
         ('دەستنووسەکان', 'باسی عیسا و ڕەخنە لە مەسیحییەت تێیاندایە.'),
         ('زۆربەی چاپەکان', 'ئەو بڕگانە سڕاونەتەوە یان گۆڕدراون.'),
         ['لە ١٢٤٢ـدا ٢٤ عەرەبانە کتێبی جوولەکە لە پاریس سووتێنران.[[burn|In June 1242, 24 wagon loads of books totaling thousands of volumes]] دواتر چاپی سانسۆرکراوی بازل بوو بە بنەمای زۆربەی چاپەکان.[[jetal|The first edition of the expurgated Talmud, on which most subsequent editions were based, appeared at Basel]] تەنانەت ڕستەیەک لەبارەی دوورخستنەوەی جوولەکەش بە داوای سانسۆری مەسیحی گۆڕدرا و بەو شێوەیە مایەوە.[[woe|at the behest of the Christian censors, and this change was retained in subsequent versions]]',
          'ئەمڕۆ بڕگە سڕاوەکان لە دەستنووسەکانەوە دەگەڕێنرێنەوە.[[talmud|restore passages that in earlier editions were modified or excised by censorship]] بەڵام زۆربەی چاپەکان هێشتا نەیانگەڕاندوونەتەوە.[[hadran|most texts of the Gemara still do NOT include the censored passages]] بۆ نموونە بڕگەی کوشتنی «عیسای ناسیری».[[san43|On Passover Eve they hung the corpse of Jesus the Nazarene]]'],
         None),
    ]),
]

# --------------------------------------------------------------------------- 4. the oldest manuscripts
MSS_INTRO = [
    'نووسینی یەکەمی هیچ یەکێک لەم کتێبانە نەماوە.[[bibms|The original manuscripts of the New Testament books are not known to have survived]] ئەوەی هەمانە نوسخەی نوسخەیە. بۆیە دوو ماوە گرنگن: لە نووسینەوە تا کۆنترین پارچە و لە نووسینەوە تا کۆنترین نوسخەی تەواو.',
]
GAP = {
    'title': 'لە نووسینەوە تا کۆنترین دەستنووس',
    'rows': [  # name, written a-b, oldest piece a-b, oldest complete a-b, words
        ('تەورات', (-450, -350), (-225, -175), (1008, 1009), 'پارچە: دوای نزیکەی ٢٠٠ ساڵ. تەواو: دوای نزیکەی ١٤٠٠ ساڵ.[[comp|date to the late third or early second centuries BCE]][[lenin|made in Cairo in AD 1008 (or possibly 1009)]]'),
        ('نامەکانی پۆڵس', (48, 62), (175, 225), (325, 360), 'پارچە: دوای نزیکەی ١٥٠ ساڵ. تەواو: دوای نزیکەی ٣٠٠ ساڵ.[[p46|dated to between 175 and 225]][[sinai|contains the oldest complete copy of the New Testament]]'),
        ('ئینجیلی مەرقۆس', (65, 75), (150, 250), (325, 360), 'پارچە: دوای نزیکەی ١٣٠ ساڵ. تەواو: دوای نزیکەی ٢٧٠ ساڵ.[[p137|the earliest surviving manuscript of the Gospel of Mark]]'),
        ('ئینجیلی یۆحەنا', (90, 100), (125, 175), (325, 360), 'پارچە: دوای نزیکەی ٥٠ ساڵ. تەواو: دوای نزیکەی ٢٥٠ ساڵ.[[p52|generally accepted as the earliest extant record of a canonical New Testament text]]'),
        ('میشنا', (190, 220), (500, 700), (900, 1300), 'پارچە: دوای نزیکەی ٤٠٠ ساڵ. تەواو: دوای ٧٠٠ ساڵ یان زیاتر.[[mishnah|The oldest surviving physical fragments are from the 6th to 7th centuries]][[kauf|It was written in the 10th or 11th century]][[mishnah|Italy 12th–13th C.]]'),
        ('تەلموودی بابلی', (500, 600), (675, 800), (1342, 1342), 'پارچە: دوای نزیکەی ٢٠٠ ساڵ. تەواو: دوای نزیکەی ٨٠٠ ساڵ.[[talmud|earliest ones from the late 7th or 8th century]][[munich|He completed his copying task in 1342]]'),
        ('قورئان', (610, 632), (568, 645), (730, 770), 'پارچە: لە هەمان سەردەمدا. نزیکەی تەواو: دوای نزیکەی ١٢٠ ساڵ.[[birm|between 568 and 645]][[topk|H.S. 32 currently contains about 97.78% of the text of the Qur\'ān]]'),
    ],
    'note': 'ساڵەکان مەزەندەن. بۆ تەورات، ساڵی نووسین ئەوەیە کە زۆربەی توێژەران دەیڵێن؛ بەپێی نەریت مووسا چەند سەدەیەک پێش ئەوە نووسیویەتی و ئەو کات ماوەکە زۆر درێژتر دەبێت. تەمەنی پارچەکەی یۆحەناش هێشتا جێی مشتومڕە.[[p52|the dating of the papyrus is still debated]]',
}
QUMRAN = {
    'title': 'دەستنووسەکانی قومران: هەمان دەق نەبوون',
    'intro': 'لە قومران، دوو هەزار ساڵ لەمەوبەر، چەند جۆرە دەقێکی پەیمانی کۆن لە تەنیشت یەکتر بەکار هاتوون.[[imj|there were several concurrent versions of the biblical text]] دوو توێژەر، ئیمانوێل تۆڤ و لۆرێنس شیفمان، بەم شێوەیە دابەشیان کردوون:',
    'rows': [  # kind, low %, high %
        ('نزیک لە دەقی باوی ئەمڕۆ', 40, 60),
        ('بە شێوازی نووسەرانی قومران', 20, 25),
        ('سەربەخۆ، لە هیچیان نزیک نییە', 10, 25),
        ('نزیک لە تەوراتی سامیری', 5, 5),
        ('نزیک لە بنەمای وەرگێڕانی یۆنانی', 5, 5),
    ],
    'note': 'سەرچاوەی ژمارەکان: تۆڤ[[sam|Qumran scribe type c. 25%, proto-Masoretic Text c. 40%, pre-Samaritan texts c. 5%]] و شیفمان[[mt|60% can be classed as being of proto-Masoretic type]]',
}
MSS = [  # id, name, where, image, alt, facts
    ('isaiah', 'تۆماری گەورەی ئیشایا', 'قومران، سەدەی دووەمی پێش زایین', 'isaiah-fix', 'چەند دێڕێکی تۆماری ئیشایا، دوو وشە لە سەرەوەی دێڕەکان نووسراون',
     ['نزیکەی هەزار ساڵ لەو نوسخانە کۆنترە کە پێش دۆزینەوەی دەمانناسین.[[imj|some one thousand years older than the oldest manuscripts of the Hebrew Bible known to us before the scrolls\' discovery]] هەر ٦٦ بەشەکەی بە هەمان ڕیز تێدایە.[[isa|preserves all sixty-six chapters of the Hebrew version in the same sequence]] ئەمە بەهێزترین بەڵگەیە کە دەقەکە لەو کاتەوە بەباشی گوازراوەتەوە.',
      'لە وێنەکەدا نووسەر خۆی هەڵەکانی ڕاست کردووەتەوە: خاڵی لەژێر وشەکە داناوە و وشەی ڕاستی لە سەرەوە نووسیوە.[[isa|cancellation marks (dots) below the text and corrections made above it]]']),
    ('aleppo', 'نوسخەی حەلەب', 'تەبەرییە، نزیکەی ٩٢٠', 'aleppo', 'پەڕەیەکی سێ ستوونیی نوسخەی حەلەب بە خەتی عیبری',
     ['بە وردترین نوسخەی پەیمانی کۆن دادەنرێت، بەڵام نزیکەی ٤٠٪ـی، لەوانە زۆربەی تەورات، لەناوچوو.[[aleppo|roughly 40% of the manuscript—including the majority of the Torah section—was missing]] بۆیە کۆنترین نوسخەی تەواوی عیبری ئەوەی لێنینگرادە، لە ساڵی ١٠٠٨ یان ١٠٠٩ـەوە.[[lenin|oldest known complete manuscript of the Hebrew Bible in Hebrew]]']),
    ('sinai', 'نوسخەی سینایی', 'سینا، سەدەی چوارەم', None, '',
     ['کۆنترین نوسخەی تەواوی پەیمانی نوێیە. یەکێکە لەو دەستنووسانەی زۆرترین ڕاستکردنەوەیان تێدا کراوە،[[sinai|one of the most corrected manuscripts in existence]] نزیکەی ٢٣ هەزار.[[sinai|the full codex has about 23,000 corrections]] هەر ئەم ڕاستکردنەوانە نیشانی دەدەن نووسەران هەوڵیان داوە هەڵەکان بدۆزنەوە.']),
    ('p52', 'پارچەی یۆحەنا (P52)', 'میسر، نزیکەی ١٢٥–١٧٥', 'p52', 'پارچەیەکی بچووکی پاپیرۆس بە حەوت دێڕی یۆنانیی ناتەواو',
     ['بە کۆنترین پارچەی ناسراوی پەیمانی نوێ دادەنرێت.[[p52|generally accepted as the earliest extant record of a canonical New Testament text]] هێندەی کارتێکی بانکە[[bibms|a business-card-sized fragment from the Gospel of John]] و تەنیا چەند وشەیەکی تێدایە، بۆیە زۆر شت لەبارەی باقیی کتێبەکە ناڵێت.']),
]
MAP_FOUND = {
    'title': 'دەستنووسەکان لە کوێ دۆزرانەوە یان نووسران؟',
    'alt': 'نەخشەی میسر، سینا، فەلەستین و سووریا بە پێنج شوێنەوە؛ ناوەکان لە لیستی خوارەوەدان',
    'seas': [(30, 33.6, 'دەریای ناوەڕاست'), (36.2, 26.2, 'دەریای سوور')],
    'places': [  # lon, lat, place, what
        (35.4, 31.75, 'دەوروبەری دەریای مردوو', 'تۆمارەکانی قومران[[isa|first discovered by Bedouin shepherds in 1947 from Qumran Cave 1]] و تۆماری سووتاوی عەین گەدی، کە لەگەڵ دەقی ئەمڕۆدا یەکە[[engedi|identical to what was to become, during the Middle Ages, the standard text of the Hebrew Bible]]'),
        (37.16, 36.2, 'حەلەب', 'نوسخەی حەلەب، پێنج سەدە لەوێ پارێزرا[[aleppo|kept for five centuries in the Central Synagogue of Aleppo]]'),
        (33.98, 28.56, 'سینا', 'نوسخەی سینایی، لە دێری سانت کاترین[[sinai|at Saint Catherine\'s Monastery in the Sinai Peninsula]]'),
        (31.24, 30.04, 'قاهیرە', 'نوسخەی لێنینگراد لێرە نووسرا[[lenin|made in Cairo in AD 1008 (or possibly 1009)]]'),
        (30.65, 28.54, 'ئۆکسیڕینخۆس', 'پارچەی مەرقۆس (P137)[[p137|has been published in the Oxyrhynchus papyrus series]]'),
    ],
}
MAP_NOW = {
    'title': 'ئەمڕۆ لە کوێن؟',
    'alt': 'نەخشەی ئەوروپا و ڕۆژهەڵاتی دەریای ناوەڕاست بە حەوت شارەوە؛ ناوەکان لە لیستی خوارەوەدان',
    'seas': [(19, 35.2, 'دەریای ناوەڕاست'), (34.5, 43.3, 'دەریای ڕەش')],
    'places': [
        (35.2, 31.78, 'ئۆرشەلیم', 'تۆماری ئیشایا و نوسخەی حەلەب[[aleppo|on display in the Shrine of the Book at the Israel Museum]]'),
        (30.3, 59.93, 'سانت پێترسبورگ', 'نوسخەی لێنینگراد[[lenin|housed at the National Library of Russia in Saint Petersburg since 1863]]'),
        (-0.1, 51.5, 'لەندەن', 'زۆربەی نوسخەی سینایی[[sinai|most of the manuscript is held today in the British Library in London]]'),
        (12.45, 41.9, 'ڤاتیکان', 'نوسخەی ڤاتیکان، ٣٠٠–٣٥٠[[vatic|Date c. 300-350AD Script Greek Now at Vatican Library]]'),
        (4.49, 52.16, 'لەیدن', 'تەلموودی ئۆرشەلیم، ١٢٨٩[[jtalmud|it is held at Leiden University Libraries]]'),
        (11.58, 48.14, 'میونشن', 'تەلموودی بابلی، ١٣٤٢[[munich|Bavarian State Library, Cod. Heb. 95]]'),
        (19.04, 47.5, 'بوداپێست', 'میشنای کاوفمان[[kauf|Library of the Hungarian Academy of Sciences in Budapest]]'),
    ],
}

# --------------------------------------------------------------------------- 5. what the three religions say
VIEWS_INTRO = 'هەر سێ ئایینەکە لە ناوخۆیاندا زیاتر لە یەک ڕایان هەیە:'
VIEWS = [  # who, text
    ('جوولەکە', [
        'بنەمای باوەڕ، بە وتەی ئیبن مەیموون: هەموو تەورات لە زاری خواوەیە.[[rambam|is completely from the mouth of the Almighty]] جۆزێفوس لە سەدەی یەکەمدا دەیگوت کەس نەیوێراوە هیچی لێ زیاد یان کەم بکات.[[joseph|no one has been so bold as either to add any thing to them, to take any thing from them]]',
        'بەڵام تەلموود خۆی دەڵێت لە ڕێنووسی وشەکاندا شارەزا نین[[kid30|We are not experts in this regard]] و دەگێڕێتەوە کە لە پەرستگادا سێ تۆماری جیاواز دۆزرانەوە و زۆرینەیان هەڵبژارد.[[taan|They confirmed the two and annulled the one]] هەروەها ڕایەک دەڵێت هەشت ئایەتی کۆتایی یەشوع نووسیویەتی، نەک مووسا.[[bb15|Joshua wrote his own book and eight verses of the Torah]] ئیبن عەزرا، زانای سەدەی دوازدەهەم، بە «نهێنییەک» ئاماژەی بۆ چەند ئایەتێکی لەم جۆرە کردووە.[[ezra1|If you understand the secret of the twelve]]',
    ]),
    ('مەسیحی', [
        'کڵێسای کاتۆلیک دەڵێت کتێبەکان ئەو ڕاستییەیان بێ هەڵە تێدایە کە خوا بۆ ڕزگاری ویستوویەتی.[[dv|without error that truth which God wanted put into sacred writings]] ئینسایکلۆپیدیا کاتۆلیکییەکە دەڵێت پاراستنی هەموو نووسەرێک لە هەڵە پێویستی بە چاودێرییەکی تایبەت بوو و خوا نەیویستووە وا بکات.[[cetext|a very special providence would have been necessary, and it has not been the will of God to exercise this providence]]',
        'پڕۆتستانتە کۆنەکان دەیانگوت خوا دەقەکەی «لە هەموو سەردەمێکدا پاک ڕاگرتووە».[[wcf|by his singular care and providence, kept pure in all ages]] ئینجیلییەکانی ئەمڕۆ دەڵێن وەحی تەنیا بۆ دەقی یەکەمە.[[chicago|inspiration, strictly speaking, applies only to the autographic text of Scripture]] ئەو دەقەش ون بووە.',
    ]),
    ('موسڵمان', [
        'ڕای یەکەم: وشەکانیان گۆڕیوە. ئالووسی ئەمە بە ڕای زۆرینە دادەنێت.[[alusi|والجمهور على أن تحريفها بتبديل كلام من تلقائهم]] لە سەحیحی بوخاریشدا ئیبن عەباس دەڵێت کتێبی خوایان گۆڕیوە.[[b7363|changed their scripture and distorted it]] ئیبن عاشووریش دەڵێت شتێکیان نووسیوە کە لە پێغەمبەرەکانیانەوە نەهاتووە.[[ashur|يكتبون شيئا لم يأتهم من رسلهم بل يضعونه ويبتكرونه]]',
        'ڕای دووەم: تەنیا واتاکەیان شێواندووە. ڕازی دەڵێت کتێبێک کە بە کۆمەڵ گوازرابێتەوە، گۆڕینی وشەکانی ئاسان نییە.[[razi|الكتاب المنقول بالتواتر لا يتأتى فيه تغيير اللفظ]]',
        'ڕای سێیەم: کەمێکی گۆڕاوە و زۆربەی وەک خۆی ماوە. ئیبن قەییم ئەمەی گێڕاوەتەوە.[[qayyim|قد زيد فيها وغير ألفاظ يسيرة ولكن أكثرها باق على ما أنزل عليه]] پێغەمبەریش ﷺ فەرموویەتی: «نە بە ڕاستیان دابنێن و نە بە درۆ.»[[b4485|Do not believe the people of the Scripture or disbelieve them]]',
    ]),
]
VIEWS_END = 'دەستنووسەکان لەگەڵ ڕای سێیەمدا زیاتر دەگونجێن: گۆڕانیان تێدایە، بەڵام زۆربەی دەقەکە ماوەتەوە. ئایەتەکانی قورئان و وردەکارییەکە لە {/disputes/tahrif/|بابەتی تەحریف}دان.'

# --------------------------------------------------------------------------- 6. so, can they be trusted?
LEVELS_INTRO = 'وەڵامەکە بە پرسیارەکەوە بەستراوە. هەرچەندە زیاتر بەرەو ڕابردوو بچین، بەڵگەکە کەمتر دەبێت:'
LEVELS = [
    ('ئایا ئەمە هەمان ئەو دەقەیە کە دەستنووسە کۆنەکان تێیاندایە؟', 4, 'بەڵێ، جگە لە چەند بڕگەیەک',
     'پەیمانی کۆن لە سەدەی دووەمی پێش زایینەوە بە سەقامگیرییەکی باش گوازراوەتەوە،[[dss|transmitted with remarkable overall stability from the 2nd century BCE onward]] پەیمانی نوێش بەلانی کەم لە سەدەی چوارەمەوە.[[sinai|contains the oldest complete copy of the New Testament]] زۆربەی ئەو بڕگانەی زیاد کراون دەناسرێنەوە و چاپە نوێیەکان نیشانیان دەکەن.'),
    ('ئایا هەمان ئەوەیە کە نووسەرەکە لە سەرەتادا نووسیویەتی؟', 2, 'تا ڕادەیەک، بەڵام پشتڕاست نییە',
     'بۆ پەیمانی نوێ ماوەیەکی نزیکەی ٥٠ تا ١٥٠ ساڵ بێ دەستنووسە. توێژەرێکی مەسیحی دەڵێت نزیکبوونەوە لە دەقی کۆن، هەمان گەڕاندنەوەی دەقی یەکەم نییە.[[byu|That is not the same as recovering the original text exactly]] بۆ تەورات ماوەکە درێژترە و دەقەکە پێش نزیکەی ساڵی ١٠٠ـی زایینی هێشتا جێگیر نەبووبوو.[[dss|a fluid biblical-textual tradition before standardization around 100 CE]]'),
    ('ئایا ئەو کەسە نووسیویەتی کە ناوی لەسەریەتی؟', 1, 'زۆرجار نەخێر',
     'جگە لە حەوت نامەکەی پۆڵس، ناوی نووسەری زۆربەی کتێبەکان لە نەریتەوە هاتوون یان جێی گومانن.[[gospel|Despite the traditional ascriptions, all four are anonymous]] ئەمە بەو واتایە نییە کە هەموو ناوەڕۆکیان هەڵەیە، بەڵکو نازانین کێ گێڕاویەتەوە.'),
    ('ئایا وشە بە وشە قسەی مووسا یان عیسایە، یان وەحیی خوایە؟', 0, 'بە مێژوو ناسەلمێنرێت',
     'ئینجیلەکان بە یۆنانین، بەڵام عیسا زیاتر بە ئارامی قسەی کردووە.[[aram|often spoke and taught in Aramaic]] کەواتە زۆربەی قسەکانی وەرگێڕدراون. ئەوەی ئایا وەحیی خوان، باوەڕە و دەستنووس وەڵامی ناداتەوە.'),
]
VERDICT = 'کورتەکەی: ئەم کتێبانە بۆ ناسینی ئەوەی جوولەکە و مەسیحییەکان دوو هەزار ساڵە چی دەخوێننەوە، جێی متمانەن. بۆ سەلماندنی ئەوەی مووسا و عیسا وشە بە وشە چییان گوتووە، بەس نین.'

# --------------------------------------------------------------------------- 7. the hard questions
HARD_INTRO = 'دەست لەسەر هەر پرسیارێک دابنێ:'
HARD = [
    ('when', 'ئەگەر گۆڕدراون، کەی؟', [
        'زۆربەی گۆڕانە گەورەکان پێش سەدەی چوارەمی زایینی ڕوویان داوە، واتە سەدان ساڵ پێش ئیسلام. یەرمیا پێش زایین دوو وەشانی هەبوو و نوسخەکانی سەدەی چوارەم کۆتاییی درێژی مەرقۆسیان تێدا نییە.',
        'کەواتە قسەی «دوای هاتنی قورئان گۆڕدران» ڕاست نییە: نوسخەکانی پێش ئیسلام ماون[[bibms|the earliest complete copy of the New Testament, the Codex Sinaiticus, dates to the 4th century]] و لە ناوەڕۆکدا هەمان کتێبەکانی ئەمڕۆن. هەندێک گۆڕانیش درەنگترن، وەک ڕستەی سێیانە لە نوسخە یۆنانییەکاندا و سانسۆری تەلموود.',
    ]),
    ('ezra', 'عەزرا تەوراتی سەرلەنوێ نووسییەوە؟', [
        'کتێبێکی جوولەکە بە ناوی عەزراوە، کە لە پەیمانی کۆنی عیبریدا نییە، دەگێڕێتەوە خوا فەرمانی پێ کرد شەریعەت بگەڕێنێتەوە[[esdras|God appears to Ezra in a bush and commands him to restore the Law]] و ٩٤ کتێبی بە ئیلهام نووسی.[[esdras|Ezra produces the 94 books]] ئەمە گێڕانەوەیەکی ئایینییە و بەڵگەی مێژوویی نییە. بەڵام نیشانی دەدات هەندێک جوولەکەی کۆن باوەڕیان وا بووە کە تەورات جارێک لەناوچووە.',
    ]),
    ('nicaea-q', 'کۆنگرەی نیقیە ئینجیلەکانی هەڵبژارد؟', [
        'نەخێر. هیچ تۆمارێک نییە کە لەوێ باسی لیستی کتێبەکان کرابێت.[[nicaea|There is no record of any discussion of the biblical canon at the council]] لیستەکە بە هێواشی دروست بوو. یەکەم لیستێک کە ڕێک هەمان ٢٧ کتێبەکەی ئەمڕۆیە، لە نامەیەکی ئەتاناسیۆسدایە لە ساڵی ٣٦٧.[[ntcanon|In his Easter letter of 367, Athanasius]]',
    ]),
    ('barnabas', 'ئینجیلی بەرنابا ئینجیلە ڕاستەقینەکەیە؟', [
        'نەخێر. لە کۆتاییی سەدەکانی ناوەڕاستدا نووسراوە،[[barn|written during the Late Middle Ages]] واتە زیاتر لە هەزار ساڵ دوای بەرنابا. بەکارهێنانی وەک بەڵگە دژی ئینجیلەکان، بەڵگەکە لاواز دەکات.',
    ]),
    ('zohar-q', 'زوهار لە سەدەی دووەمەوەیە؟', [
        'بە نەریت دەدرێتە پاڵ ڕابی شیمعۆن لە سەدەی دووەم، بەڵام توێژەرانی نوێ ئەمە ڕەت دەکەنەوە.[[zohar|This claim is universally rejected by modern scholars]] هیچ بەشێکی ناتوانرێت بباتەوە پێش ساڵی ١٢٧٠.[[jvl|it is impossible to uncover any section that was written before 1270]]',
    ]),
    ('marcion-q', 'لە سەردەمی کۆندا کەس باسی گۆڕینی ئینجیلی کردووە؟', [
        'بەڵێ. سێلسۆس، فەیلەسووفێکی سەدەی دووەم، دەیگوت مەسیحییەکان ئینجیلەکەیان چەند جار داڕشتووەتەوە.[[celsus|remodelled it, so that they might be able to answer objections]] ئۆریجین وەڵامی دایەوە کە تەنیا هەندێک گرووپ، وەک لایەنگرانی مارسیۆن، ئەمەیان کردووە.[[celsus|I know of no others who have altered the Gospel, save the followers of Marcion]] زۆربەی توێژەرانی ئەمڕۆش دەڵێن مارسیۆن دەقەکەی بۆ بیروباوەڕی خۆی دەستکاری کردووە.[[marcion|were intentionally edited by Marcion to match his theological views, and most modern scholars agree]]',
        'جێرۆم لە سەدەی چوارەمدا گلەیی دەکرد کە نوسخە لاتینییەکان نزیکەی هێندەی ژمارەی خۆیان شێوەی جیاوازیان هەیە.[[jerome|there are almost as many forms of texts as there are copies]]',
    ]),
    ('which', 'قورئان باسی کام تەورات و ئینجیل دەکات؟', [
        'قورئان باسی کتێبێک دەکات کە بە مووسا درا و ئینجیلێک کە بە عیسا درا. ئەوەی ئەمڕۆ «ئینجیل»ـی پێ دەگوترێت، چوار کتێبە کە کەسانی تر لەبارەی عیساوە نووسیویانن. هیچ دەستنووسێک لە کتێبێک کە عیسا خۆی نووسیبێتی یان هێنابێتی، نەدۆزراوەتەوە. ئەمە نە بوونی دەسەلمێنێت و نە ڕەتی دەکاتەوە.',
        'هەندێک ئایەت داوایان لێ دەکەن بە کتێبەکانی خۆیان حوکم بکەن و هەندێکی تر باسی گۆڕین دەکەن؛ هەموویان لە {/disputes/tahrif/|بابەتی تەحریف}دان. تەبەری دەڵێت قورئان شایەتە کە لە خواوەن و پارێزەریانە.[[tab48|وشهيدا عليها أنها حق من عند الله، أمينا عليها، حافظا لها]] زەمەخشەری دەڵێت بەشێکیان لەبیر چووەتەوە.[[kash13|وفسدت فحرفوا التوراة وزالت أشياء منها عن حفظهم]]',
    ]),
    ('scale', 'ئەگەر قورئانیش بەم تەرازووە بکێشین؟', [
        'قورئانیش بە دەست نووسراوەتەوە و دەستنووسەکانی جیاوازیی بچووکیان تێدایە. جیاوازییە سەرەکییەکە لە ماوەکەدایە: لە نێوان پێغەمبەر ﷺ و کۆنترین دەستنووسەکاندا چەند دەیەیەک هەیە، نەک چەند سەدەیەک، زمانەکەش هەمان زمانە. بەڵام کۆکردنەوەکەی لە سەردەمی عوسماندا پرسیاری خۆی هەیە. هەموویان لە {/preservation/|پەڕەی پاراستنی قورئان}دان.',
    ]),
]

# --------------------------------------------------------------------------- 8. arguments not to lean on
WEAK_INTRO = 'ئەم قسانە زۆر دەگوترێنەوە، بەڵام بەهێز نین:'
WEAK = [
    ('«نیو ملیۆن جیاوازی هەیە، کەواتە هیچی ڕاست نییە.»', 'زۆربەیان ڕێنووس یان هەڵەی ڕوونن. بارت ئێرمان، ناسراوترین ڕەخنەگری ئەم بوارە، دەڵێت ڕای ئەو لەگەڵ ئەوەدا ناکۆک نییە کە باوەڕە سەرەکییەکانی مەسیحییەت بەم جیاوازییانە ناگۆڕێن.[[ehrman|essential Christian beliefs are not affected by textual variants in the manuscript tradition of the New Testament]]'),
    ('«هەزاران دەستنووس هەیە، کەواتە دەقەکە بێ گومانە.»', 'زۆربەیان زۆر درەنگن. ژمارەی زۆری نوسخەی درەنگ ئەو ماوەیە پڕ ناکاتەوە کە هیچ نوسخەیەکی لێ نەماوە.[[bibms|over 80% of all manuscripts, the majority comparatively very late in the tradition]]'),
    ('«تۆمارەکانی قومران سەلماندیان یەک پیتیش نەگۆڕاوە.»', 'نەخێر. سەقامگیریی دەقەکەیان نیشان دا، بەڵام جیاوازیی زۆریشیان ئاشکرا کرد.[[dss|revealing substantial textual variation]]'),
    ('«لە تەوراتدا نووسراوە هیچی لێ زیاد مەکەن، کەواتە نەگۆڕاوە.»', 'ئەمە فەرمانە،[[dt42|You shall not add anything to what I command you or take anything away from it]] نەک بەڵگەی ئەوەی کە جێبەجێ کراوە.'),
    ('«یەرمیا ٨:٨ دانپێدانانە بە گۆڕینی تەورات.»', 'یەرمیا دەڵێت پێنووسی نووسەران بە خۆڕایی کاری کردووە.[[jer88|for naught has the pen labored]] ڕوون نییە مەبەستی گۆڕینی دەقە یان ڕاڤەی هەڵە.'),
]

MORE = [
    ('/disputes/tahrif/', 'تەورات و ئینجیل چۆن «تەحریف» کران، وەک قورئان دەڵێت؟', 'ئایەتەکان، ڕای زانایان و ڕەخنەکان بە درێژی'),
    ('/preservation/', 'پاراستنی قورئان', 'هەمان پرسیار، بۆ قورئان'),
    ('/common/', 'خاڵە هاوبەشەکانی قورئان و کتێبەکانی تر', 'لەگەڵ تەورات، ئینجیل، میشنا و تەلموود'),
    ('/sects/', 'مەزهەب و گرووپەکان', 'ئیسلام، یەهوودییەت و مەسیحییەت'),
]

CAVEAT = 'ئەم پەڕەیە بە یارمەتیی زیرەکیی دەستکرد نووسراوە و هێشتا زانایەک پێیدا نەچووەتەوە. دەقی هەر بەڵگەیەک بە بەرنامە لەگەڵ پەڕەی سەرچاوەکەیدا بەراورد کراوە. زۆربەی زانیاریی دەستنووسەکان لە ویکیپیدیاوە وەرگیراوە. دەقە عیبری و یۆنانییەکان لە وەرگێڕانی ئینگلیزییەوە کراون بە کوردی.'

PD = 'موڵکی گشتی'
PICTURES = [  # file, what, creator/holder, licence, licence url, Commons title
    ('gap', 'نوسخەی سانت گالن ٤٨، پەڕەی ٣٤٨', 'کتێبخانەی سانت گالن', PD, None, 'Codex Sangallensis 48 348.jpg'),
    ('comma', 'نوسخەی سانت گالن ٦٣، پەڕەی ٢٧٧', 'کتێبخانەی سانت گالن', PD, None, 'Cod. Sangallensis 63 (277).jpg'),
    ('timothy', 'نوسخەی سینایی، یەکەمی تیمۆساوس ٣:١٦', 'نوسخەی سینایی', PD, None, 'Cod. Sinaiticus 1 Tim 3,16.jpg'),
    ('samaritan', 'سەرۆک کاهینی سامیری، ١٩٠٥', 'Keystone View Company', PD, None, 'Samaritan High Priest and Old Pentateuch, 1905.png'),
    ('isaiah-fix', 'ڕاستکردنەوە لە تۆماری ئیشایادا (وێنەی کۆپییەکە)', 'Jb344tul', 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/', '1 QIsa example of cancellation marks.jpg'),
    ('aleppo', 'نوسخەی حەلەب، دواوتار', 'مۆزەخانەی ئیسرائیل', PD, None, 'Aleppo Codex (Deut).jpg'),
    ('p52', 'پاپیرۆسی P52', 'کتێبخانەی جۆن ڕایلاندز', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/', 'JRL19071950.jpg'),
    ('qumran', 'ئەشکەوتەکانی قومران', 'Effi Schweizer', PD, None, 'Qumran.jpeg'),
]

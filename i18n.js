// Which of the site's languages a reader gets, and the strings for them.
//
// The site was written in Kurdish (Sorani) and still is: every page carries its Kurdish text
// in the HTML itself, so a reader with no JavaScript — or one whose language is Kurdish
// anyway — sees a complete page with nothing swapped. The other languages are applied over
// that markup, keyed by the data-i18n attributes below. They are the Qurany Piroz app's
// languages: six are in this file, and the rest are in /i18n/<code>.js, loaded only for a
// reader who needs one (see "The languages kept in /i18n/").
//
// The language is decided in this order, first answer wins:
//
//   1. ?lang=en on the URL — for testing, and so a link can be shared in a chosen language.
//   2. A choice the reader made with the switcher before (localStorage).
//   3. Where the reader is: the device's own IANA time zone, which follows the phone or
//      computer's location setting. Pakistan -> Urdu, the mainly English-speaking countries ->
//      English, the Arab states -> Arabic, Afghanistan -> Persian.
//   4. For the four countries where more than one of these languages is genuinely spoken —
//      Iraq, Iran, Turkey, Syria — the browser's language list picks between that country's
//      own candidates, and only decides nothing if it names none of them.
//   5. The browser's language list on its own, for a location the map doesn't name.
//   6. Kurdish.
//
// Time zone rather than an IP lookup on purpose: it needs no network round trip (so nothing
// flashes in the wrong language while a request is in flight), it works on file:// and behind
// any host, and it sends the reader's address to nobody. It is also the more honest signal of
// the two — a VPN moves the IP but not the clock.

(function () {
  'use strict';

  var STORAGE_KEY = 'qp-lang';

  // The language every page is authored in. Anything the tables below leave out falls back to
  // this one rather than showing a bare key.
  var DEFAULT_LANG = 'ckb';

  // Bumped with every change to this file or to the tables in /i18n/ (the pages load this file
  // as /i18n.js?v=… with the same value, and it loads the tables with it).
  var VERSION = '20261231o';

  // Menu order: the app's own — Kurdish and its dialects first, then the other languages the
  // app is available in.
  var ORDER = ['ckb', 'kmr', 'sdh', 'ku', 'en', 'ar', 'tr', 'fa', 'ur', 'syr', 'syc', 'he',
    'de', 'fr', 'es', 'sv', 'ru', 'hi', 'bn', 'ms', 'zh-Hans', 'ja'];

  var LANGS = {
    // Endonyms — a language is always offered in its own name, so a reader who can't read the
    // current one can still find theirs.
    //
    // Two sets of Arabic-Indic numerals are in play: ٠١٢… (U+0660) for Kurdish and Arabic, and
    // ۰۱۲… (U+06F0) for Urdu and Persian. Same digits to look at, different code points, and a
    // language shown the wrong set looks foreign in a way a reader notices.
    //
    // The six languages above the line are in this file; the rest are in /i18n/<code>.js and
    // loaded only for a reader who needs one (`external`). `tag` is the page's lang attribute
    // where the app's own code is not a standard one (Badini is Kurmanji in Arabic script,
    // Kurmancî is Kurmanji in Latin script).
    ckb: { label: 'کوردیی ناوەندی', dir: 'rtl', digits: '٠١٢٣٤٥٦٧٨٩' },
    en:  { label: 'English', dir: 'ltr', digits: null },
    ar:  { label: 'العربية', dir: 'rtl', digits: '٠١٢٣٤٥٦٧٨٩' },
    fa:  { label: 'فارسی', dir: 'rtl', digits: '۰۱۲۳۴۵۶۷۸۹' },
    tr:  { label: 'Türkçe', dir: 'ltr', digits: null },
    ur:  { label: 'اردو', dir: 'rtl', digits: '۰۱۲۳۴۵۶۷۸۹' },
    // ----
    kmr: { label: 'کوردیی بادینانی', dir: 'rtl', digits: '٠١٢٣٤٥٦٧٨٩', tag: 'kmr-Arab', external: true, fallback: 'ckb' },
    sdh: { label: 'کوردیی هەورامانی', dir: 'rtl', digits: '٠١٢٣٤٥٦٧٨٩', external: true, fallback: 'ckb' },
    ku:  { label: 'Kurdî (Kurmancî)', dir: 'ltr', digits: null, tag: 'kmr-Latn', external: true, fallback: 'en' },
    syr: { label: 'ܣܘܪܝܬ', dir: 'rtl', digits: null, external: true, fallback: 'en' },
    syc: { label: 'ܟܬܒܢܝܐ', dir: 'rtl', digits: null, external: true, fallback: 'en' },
    he:  { label: 'עברית', dir: 'rtl', digits: null, external: true, fallback: 'en' },
    de:  { label: 'Deutsch', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    fr:  { label: 'Français', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    es:  { label: 'Español', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    sv:  { label: 'Svenska', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    ru:  { label: 'Русский', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    hi:  { label: 'हिन्दी', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    bn:  { label: 'বাংলা', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    ms:  { label: 'Bahasa Melayu', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    'zh-Hans': { label: '简体中文', dir: 'ltr', digits: null, external: true, fallback: 'en' },
    ja:  { label: '日本語', dir: 'ltr', digits: null, external: true, fallback: 'en' }
  };

  // ---- The font for Arabic script --------------------------------------------------------------
  //
  // Six of the languages are written in Arabic script: Central Kurdish, Badini, Hawrami, Arabic,
  // Persian and Urdu. Left to the system, each device draws them in whatever it has — Geeza
  // Pro, Segoe UI, Tahoma, Noto Naskh — so the same page looks different on every phone, and
  // macOS and iOS hand Urdu to Noto Nastaliq Urdu, whose steep calligraphic lines need roughly
  // twice the height this site gives a paragraph and collide at 16px/1.7.
  //
  // So they all get Vazirmatn (Saber Rastikerdar, SIL Open Font License 1.1 — see
  // /fonts/vazirmatn/OFL.txt and ASSETS_LICENSES.md): a screen typeface with every letter these
  // languages use (ڕ ڵ ێ ۆ ە ڤ for Kurdish, پ چ ژ گ for Persian, ٹ ڈ ڑ ں ے for Urdu) and a
  // flat baseline that fits the layout as it stands. It is served from this site, so no
  // third party sees who reads which page.
  //
  // Each page names Vazirmatn first in its font stack; loadArabicFont declares it, for a reader
  // whose language is written in Arabic script, and starts the download at once rather than
  // once the page has been laid out. Nobody else is sent it: every page is authored in
  // Kurdish, so declaring it for all would download it for an English reader too, for Kurdish
  // text they never see (the page lays it out, hidden, until it is translated). The
  // unicode-range keeps Latin text in the system font.
  //
  // The file name carries the font's version, so it can be cached for good (vercel.json).
  var ARABIC_FONT_URL = '/fonts/vazirmatn/Vazirmatn-v33.003-wght.woff2';

  var ARABIC_FONT_CSS = [
    '@font-face {',
    '  font-family: "Vazirmatn";',
    '  src: url("' + ARABIC_FONT_URL + '") format("woff2");',
    '  font-weight: 100 900;',
    '  font-style: normal;',
    '  font-display: swap;',
    '  unicode-range: U+0600-06FF, U+0750-077F, U+0870-08FF, U+FB50-FDFF, U+FE70-FEFC, U+200C-200D;',
    '}'
  ].join('\n');

  var ARABIC_SCRIPT = { ckb: true, kmr: true, sdh: true, ar: true, fa: true, ur: true };

  function loadArabicFont(lang) {
    if (!ARABIC_SCRIPT[lang] || document.getElementById('qp-arabic-font')) return;
    var face = document.createElement('style');
    face.textContent = ARABIC_FONT_CSS;
    document.head.appendChild(face);
    var link = document.createElement('link');
    link.id = 'qp-arabic-font';
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.href = ARABIC_FONT_URL;
    // Fonts are always fetched in CORS mode; without this the preload is not reused.
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  }

  // ---- Where the reader is ------------------------------------------------------------------

  // Countries with one clear answer. Everything else falls through to the browser's language
  // list, which is a better guess than any default we could pick here.
  var COUNTRY_LANG = {
    PK: 'ur',
    GB: 'en', US: 'en', IE: 'en', CA: 'en', AU: 'en', NZ: 'en', ZA: 'en',
    SA: 'ar', AE: 'ar', EG: 'ar', JO: 'ar', KW: 'ar', QA: 'ar', BH: 'ar', OM: 'ar',
    LB: 'ar', YE: 'ar', LY: 'ar', DZ: 'ar', MA: 'ar', TN: 'ar', SD: 'ar', PS: 'ar',
    AF: 'fa'
  };

  // The four countries where more than one of the site's languages is genuinely somebody's own.
  // Picking a national language outright would hand Kurdish to every Iraqi Arab and Turkish to
  // every Kurd in Turkey, so here the browser's language list decides — but only between that
  // country's own candidates, so a phone set to English in Erbil still gets Kurdish rather than
  // English. `fallback` is for a browser that names none of them.
  //
  // Iraq falls back to Kurdish rather than Arabic: it is where the app comes from and where most
  // of its readers are, and an Iraqi Arab reader's browser almost always says so.
  var MIXED_COUNTRIES = {
    IQ: { candidates: ['ckb', 'ar'], fallback: 'ckb' },
    IR: { candidates: ['fa', 'ckb'], fallback: 'fa' },
    TR: { candidates: ['tr', 'ckb'], fallback: 'tr' },
    SY: { candidates: ['ar', 'ckb'], fallback: 'ar' }
  };

  // IANA zone -> country, for the countries above. Zones are listed rather than pattern-matched
  // because "America/*" also covers Canada, Mexico and South America, and "Asia/*" covers most
  // of the world — a prefix would put whole continents in the wrong language.
  var ZONE_COUNTRY = {
    'Asia/Karachi': 'PK',

    'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Jersey': 'GB',
    'Europe/Guernsey': 'GB', 'Europe/Isle_of_Man': 'GB', 'GB': 'GB', 'GB-Eire': 'GB',

    'America/New_York': 'US', 'America/Detroit': 'US', 'America/Chicago': 'US',
    'America/Denver': 'US', 'America/Boise': 'US', 'America/Phoenix': 'US',
    'America/Los_Angeles': 'US', 'America/Anchorage': 'US', 'America/Juneau': 'US',
    'America/Sitka': 'US', 'America/Metlakatla': 'US', 'America/Yakutat': 'US',
    'America/Nome': 'US', 'America/Adak': 'US', 'America/Menominee': 'US',
    'Pacific/Honolulu': 'US',

    'Europe/Dublin': 'IE',

    'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA',
    'America/Winnipeg': 'CA', 'America/Halifax': 'CA', 'America/St_Johns': 'CA',
    'America/Regina': 'CA',

    'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU',
    'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Hobart': 'AU',
    'Australia/Darwin': 'AU',

    'Pacific/Auckland': 'NZ',
    'Africa/Johannesburg': 'ZA',

    'Asia/Baghdad': 'IQ', 'Asia/Erbil': 'IQ',
    'Asia/Tehran': 'IR',
    'Asia/Damascus': 'SY',
    'Europe/Istanbul': 'TR', 'Asia/Istanbul': 'TR',

    'Asia/Riyadh': 'SA', 'Asia/Dubai': 'AE', 'Africa/Cairo': 'EG', 'Asia/Amman': 'JO',
    'Asia/Kuwait': 'KW', 'Asia/Qatar': 'QA', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM',
    'Asia/Beirut': 'LB', 'Asia/Aden': 'YE', 'Africa/Tripoli': 'LY', 'Africa/Algiers': 'DZ',
    'Africa/Casablanca': 'MA', 'Africa/El_Aaiun': 'MA', 'Africa/Tunis': 'TN',
    'Africa/Khartoum': 'SD', 'Asia/Gaza': 'PS', 'Asia/Hebron': 'PS',

    'Asia/Kabul': 'AF'
  };

  // The three US zone families that live one level deeper, plus the legacy "US/Eastern" names
  // some systems still report. Both are unambiguous prefixes, unlike "America/" itself.
  var US_ZONE_PREFIXES = ['America/Indiana/', 'America/Kentucky/', 'America/North_Dakota/', 'US/'];

  function countryFromTimeZone() {
    var zone;
    try {
      zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch (err) {
      return null;
    }
    if (!zone) return null;

    if (ZONE_COUNTRY[zone]) return ZONE_COUNTRY[zone];

    for (var i = 0; i < US_ZONE_PREFIXES.length; i++) {
      if (zone.indexOf(US_ZONE_PREFIXES[i]) === 0) return 'US';
    }
    return null;
  }

  // A language tag's primary subtag ("en-GB" -> "en") mapped to one of the site's six. Matched
  // whole rather than by prefix: "ar" as a prefix also swallows "arn", which is Mapudungun.
  // "ku" and "kmr" are Kurmanji, which browsers write in Latin script; "sdh" (Southern
  // Kurdish) is closest to Sorani of the site's languages.
  var NAV_LANG = {
    ckb: 'ckb', sdh: 'ckb', ku: 'ku', kmr: 'ku',
    en: 'en',
    ar: 'ar', arb: 'ar', arz: 'ar', ary: 'ar',
    fa: 'fa', fas: 'fa', per: 'fa', prs: 'fa',
    tr: 'tr', tur: 'tr',
    ur: 'ur', urd: 'ur',
    syr: 'syr', he: 'he', iw: 'he',
    de: 'de', fr: 'fr', es: 'es', sv: 'sv', ru: 'ru',
    hi: 'hi', bn: 'bn', ms: 'ms', zsm: 'ms', ja: 'ja', zh: 'zh-Hans'
  };

  // The reader's languages, in their own order of preference, narrowed to the ones this site
  // has and with duplicates dropped. A language the site doesn't have is skipped rather than
  // guessed at, so a reader whose first choice is missing still gets their second.
  function navigatorLangs() {
    var tags = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ''];

    var found = [];
    for (var i = 0; i < tags.length; i++) {
      var tag = String(tags[i]).toLowerCase();
      // Traditional Chinese readers are not shown the Simplified Chinese text.
      if (/^zh-(hant|tw|hk|mo)/.test(tag)) continue;
      var lang = NAV_LANG[tag.split('-')[0]];
      if (lang && found.indexOf(lang) < 0) found.push(lang);
    }
    return found;
  }

  function langFromNavigator() {
    return navigatorLangs()[0] || null;
  }

  // The same list, but answering only with one of `candidates` — what a mixed country asks, so
  // that a browser set to some unrelated language does not override where the reader is.
  function langFromNavigatorAmong(candidates) {
    var listed = navigatorLangs();
    for (var i = 0; i < listed.length; i++) {
      if (candidates.indexOf(listed[i]) >= 0) return listed[i];
    }
    return null;
  }

  function storedLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      return LANGS[saved] ? saved : null;
    } catch (err) {
      // Private mode in some browsers throws on access rather than returning null.
      return null;
    }
  }

  function queryLang() {
    var match = /[?&]lang=([^&]+)/.exec(window.location.search);
    if (!match) return null;
    var asked = decodeURIComponent(match[1]);
    return LANGS[asked] ? asked : null;
  }

  function detect() {
    var chosen = queryLang() || storedLang();
    if (chosen) return chosen;

    var country = countryFromTimeZone();
    if (country) {
      var mixed = MIXED_COUNTRIES[country];
      if (mixed) return langFromNavigatorAmong(mixed.candidates) || mixed.fallback;
      if (COUNTRY_LANG[country]) return COUNTRY_LANG[country];
    }

    return langFromNavigator() || DEFAULT_LANG;
  }

  var STRINGS = {};

  // ---- Kurdish (Sorani) ---------------------------------------------------------------------
  //
  // The site's own text, lifted out of the pages verbatim so the tables below have something to
  // be translations *of*. The same words are still in the HTML as the no-JavaScript fallback,
  // which is why nothing here should be reworded without changing the markup to match.

  STRINGS.ckb = {
    'common.langGroup': 'زمان',
    'common.appName': 'قورئانی پیرۆز — پەڕتووکی خودا',
    'common.appShort': 'قورئانی پیرۆز',
    'common.logoAlt': 'لۆگۆی ئەپی قورئانی پیرۆز',
    'common.download': 'دابارکردن (Download)',
    'common.unsupported': 'ئەم بەرنامەیە تەنیا بۆ ئەندرۆید و ئایئۆئێس و ویندۆز بەردەستە.',
    'common.footer': '© {year} قورئانی پیرۆز — پەڕتووکی خودا. هەموو مافەکان پارێزراوە.',
    'common.footerLinked': '© {year} <a href="/">قورئانی پیرۆز — پەڕتووکی خودا</a>',

    'index.pageTitle': 'قورئانی پیرۆز — پەڕتووکی خودا',
    'index.metaDescription': 'بەرنامەی مۆبایلیی \'قورئانی پیرۆز — پەڕتووکی خودا\' بەرنامەیەکی کوردییە بە شازدە زمانی جیهان و بە ٤٧ تەفسیری جیهانییەوە لەپێناو گرتنەبەری گەشتێکی پڕ لە تێگەیشتن بەنێو ئایەتەکانی قورئان بە هەبوونی دەیان تایبەتمەندێتیی پێویست و بێوێنە.',
    'index.metaKeywords': 'قورئان, قورئانی پیرۆز, کوردی, تەفسیر, پەڕتووکی خودا, Quran, Kurdish',
    'index.ogDescription': 'بەرنامەی مۆبایلیی بۆ گرتنەبەری گەشتێکی پڕ لە تێگەیشتنە بەنێو ئایەتەکانی قورئان بە زمانی شیرینی کوردی',
    'index.description': 'بەرنامەی مۆبایلیی \'قورئانی پیرۆز — پەڕتووکی خودا\' بەرنامەیەکی کوردییە بە شازدە زمانی جیهان و بە ٤٧ تەفسیری جیهانییەوە لەپێناو گرتنەبەری گەشتێکی پڕ لە تێگەیشتن بەنێو ئایەتەکانی قورئان بە هەبوونی دەیان تایبەتمەندێتیی پێویست و بێوێنە.',
    'index.donations': '🤍 بەخشین',
    'index.catalogue': 'هەموو تایبەتمەندییەکانی بەرنامەکە ببینە، بە وێنەوە',
    'index.dengejin': 'دەنگەژین',
    'index.dengejinNote': 'خوێندنەوەی قورئان بۆ شاشەی ناو سەیارە',
    'index.haram': 'بە حەرەمدا بگەڕێ',
    'index.haramNote': 'سوجدەگای حەرام بە سێڕەهەندی، لە وێبگەڕەکەتدا',
    'index.makkah': 'مەککە (سەدەی ٦)',
    'index.makkahNote': 'شارەکە لە نزیکەی ساڵی ٦٠٠ی زایینیدا، بە ڕۆژ و بە شەو',
    'index.madinah': 'مەدینە (یەسریب)',
    'index.madinahNote': 'یەسریب و باخە خورماکانی لە نزیکەی ساڵانی ٦٢٢ و ٦٣٠ی زایینیدا، بە ڕۆژ و بە شەو',
    'index.explore3d': 'بگەڕە سێ-ڕەهەندییەکان',
    'index.explore3dNote': 'حەرەم و گێڕانەوەکانی قورئان بە سێڕەهەندی، لە وێبگەڕەکەتدا',
    'index.explore3dShort': 'سێ-ڕەهەندی',
    'index.album': 'ئەلبومی وێنەکان',
    'index.albumNote': 'وێنەکانی پێغەمبەران موحەممەد (د.خ)، عیسا (د.خ) و مووسا (د.خ)',
    'index.albumShort': 'ئەلبوم',
    'index.mosques': 'نوێژ هەرگیز ناوەستێت',
    'index.mosquesNote': 'مزگەوتەکانی جیهان و کاتەکانی نوێژ بە سێڕەهەندی، لە وێبگەڕەکەتدا',
    'index.mosquesShort': 'مزگەوتەکان',
    'index.lineage': 'ڕەچەڵەکی موحەممەد (د.خ) و عیسا\u00A0(د.خ)',
    'index.lineageNote': 'نەوە بە نەوە لە ئادەمەوە، وەک ئیبن ئیسحاق و تەبەری تۆماریان کردووە، لەگەڵ سەرچاوەی هەر ناوێک',
    'index.lineageShort': 'ڕەچەڵەک',
    'index.hevi': 'فەرهەنگی ڕیشەناسیی هێڤی',
    'index.heviNote': 'ڕیشەکانی قورئان بە کوردی: هەموو بەرگەکان و گەڕانێکی تەواو',
    'index.heviShort': 'فەرهەنگ',
    'index.mushaf': 'موسحەفەکەی خۆت دروست بکە',
    'index.mushafNote': 'پیدیئێف یان وۆرد، بە خوێندنەوە و وەرگێڕانی کوردییەوە',
    'index.disputes': 'پرسیارە باوەکان لەبارەی ئایەتەکانەوە',
    'index.disputesNote': 'پرسیاری قورس لەبارەی قورئانەوە، بە بێلایەنی و لەگەڵ سەرچاوەی هەر بانگەشەیەک',
    'index.disputesShort': 'پرسیارەکان',
    'index.inheritance': 'میرات',
    'index.inheritanceNote': 'کێ میرات دەبات و چەند؟ نەخشەی هەنگاو بە هەنگاو و ژمێرەری بەشەکان، بە ئایەت و بەڵگەوە',
    'index.inheritanceShort': 'میرات',
    'index.divorce': 'تەڵاق',
    'index.divorceNote': 'جۆرەکانی تەڵاق، عیددە، گەڕانەوە، مارەیی و بەخێوکردنی منداڵ، بە نەخشەی هەنگاو بە هەنگاو و بەڵگەوە',
    'index.divorceShort': 'تەڵاق',
    'index.sects': 'مەزهەب و فیرقەکان',
    'index.sectsNote': 'مەزهەب و فیرقە و کڵێساکانی ئیسلام، یەهوودییەت و مەسیحییەت: مێژوو و باوەڕیان، لەگەڵ سەرچاوەی هەر ڕستەیەک',
    'index.sectsShort': 'مەزهەبەکان',
    'index.common': 'خاڵە هاوبەشەکانی کتێبەکان',
    'index.commonNote': 'قورئان و فەرموودە لە تەنیشت تەورات، هەموو ئینجیلەکان، میشنا، تەلموود و کتێبە کۆنەکانی تر، لەگەڵ دەق و سەرچاوەی هەر خاڵێک',
    'index.commonShort': 'هاوبەشەکان',
    'index.preservation': 'پاراستنی قورئان',
    'index.preservationNote': 'پاراستن واتە چی، قورئان چۆن پارێزراوە و دەستنووسە کۆنەکان چی دەڵێن؟ بە وێنە، نەخشە و سەرچاوەوە',
    'index.preservationShort': 'پاراستن',
    'index.scriptures': 'تەورات و ئینجیل چەندە گۆڕاون؟',
    'index.scripturesNote': 'کتێبەکانی جوولەکە و مەسیحییەکان چەند گۆڕاون و تا چەند جێی متمانەن؟ بە دەستنووس، نموونە، نەخشە و سەرچاوەوە',
    'index.scripturesShort': 'تەورات و ئینجیل',
    'index.sections': 'بەشەکانی ماڵپەڕەکە',
    'sims.title': 'سێ-ڕەهەندییەکان',
    'sims.accounts': 'گێڕانەوەکانی قورئان',
    'sims.langNote': 'گێڕانەوەکان بە کوردی، عەرەبی و ئینگلیزی بەردەستن.',

    'link.openHint': 'ئەگەر بەرنامەکەت دامەزراندبێت، بەشێوەی ئاسایی بەستەرەکە خۆی بەرنامەکە دەکاتەوە. ئەگەر ئەوە ڕووی نەدا، دوگمەی سەرەوە دابگرە.',
    'link.brokenLabel': 'بەستەرەکە کارا نییە',

    'ayat.pageTitle': 'ئایەتێک — قورئانی پیرۆز',
    'ayat.metaDescription': 'ئەم بەستەرە ڕاستەوخۆ ئەم ئایەتە لە بەرنامەی «قورئانی پیرۆز — پەڕتووکی خودا» دەکاتەوە.',
    'ayat.heading': 'ئایەتێکت بۆ هاتووە',
    'ayat.subtitle': 'ئەم بەستەرە ڕاستەوخۆ ئەم ئایەتە لە بەرنامەکەدا دەکاتەوە.',
    'ayat.targetLabel': 'سوورەت و ئایەت',
    'ayat.openButton': 'کردنەوە لە بەرنامەکەدا',
    'ayat.appNote': 'بەرنامەی «قورئانی پیرۆز — پەڕتووکی خودا» — قورئان بە زمانی کوردی، بە سیازدە تەفسیرەوە.',
    'ayat.suratLabel': 'سوورەتی {ku} ({ar})',
    'ayat.ayatLabel': 'ئایەتی {n}',
    'ayat.docTitle': '{surat} {ayat} — قورئانی پیرۆز',
    'ayat.broken': 'ئەم ئایەتە نەدۆزرایەوە. ڕەنگە بەستەرەکە بەتەواوی کۆپی نەکرابێت.',

    'quiz.pageTitle': 'بانگهێشتی تاقیکردنەوە — قورئانی پیرۆز',
    'quiz.metaDescription': 'بانگهێشتێک بۆ تاقیکردنەوەی سەرهێڵی قورئان لە بەرنامەی «قورئانی پیرۆز — پەڕتووکی خودا».',
    'quiz.heading': 'بانگهێشتی تاقیکردنەوەی قورئان',
    'quiz.subtitle': 'هاوڕێیەکت بانگهێشتی کردوویت بۆ تاقیکردنەوەیەکی سەرهێڵ. ئەم بەستەرە ڕاستەوخۆ دەتباتە نێو تاقیکردنەوەکە — پێویست ناکات کۆدەکە بنووسیت.',
    'quiz.codeLabel': 'کۆدی تاقیکردنەوە',
    'quiz.openButton': 'چوونە نێو تاقیکردنەوە',
    'quiz.note': 'تێبینی: تاقیکردنەوەکە تەنیا پێش دەستپێکردنی دەکرێت بەشداری تێدا بکەیت. ئەگەر خانەخوێکە پێشتر دەستی پێکردبێت، داوای کۆدێکی نوێی لێ بکە.',
    'quiz.docTitle': 'بانگهێشتی تاقیکردنەوە {code} — قورئانی پیرۆز',
    'quiz.broken': 'کۆدی تاقیکردنەوە نەخوێندرایەوە. ڕەنگە بەستەرەکە بەتەواوی کۆپی نەکرابێت.',

    'donations.pageTitle': 'بەخشین — قورئانی پیرۆز',
    'donations.metaDescription': 'بەشی بەخشین بۆ ئەپی «قورئانی پیرۆز — پەڕتووکی خودا»: خەزێنە، داواکارییە چالاکەکان، بەخشەران و خەرجییەکان — بە ڕاستەقینە کاتی و نوێبوونەوەی خۆکار.',
    'donations.logoAlt': 'لۆگۆی قورئانی پیرۆز',
    'donations.back': '‹ گەڕانەوە',
    'donations.heading': 'بەخشین',
    'donations.loading': 'بارکردن...',
    'donations.currency': 'د.ع',
    'donations.treasuryLabel': 'خەزێنەی ئێستای بەرنامە',
    'donations.description': 'ڕوونکردنەوە',
    'donations.remaining': 'ماوە: {amount}',
    'donations.target': 'ئامانج: {amount}',
    'donations.fromTreasury': 'لە خەزێنەوە دراوە: {amount}',
    'donations.howTitle': 'چۆن ببەخشیت؟',
    'donations.howBody': 'دەتوانیت بڕی پارەکە بنێریت بۆ ژمارەی دیاریکراو لە ڕێگەی FIB، Qi، Fastpay یان AsiaPayـەوە. تکایە بڕی پارەکە و مەبەستی ناردنەکە بنووسە تاوەکو بتوانرێت وەک بەخشین تۆمار بکرێت.',
    'donations.donors': 'بەخشەران',
    'donations.spontaneous': 'بەخشینی خۆبەخشانە',
    'donations.spontaneousEmpty': 'هیچ بەخشینێکی خۆبەخشانە نییە بۆ ئەم مانگە',
    'donations.monthLabel': 'مانگ هەڵبژێرە',
    'donations.donorsTotals': 'بەخشەران (بە کۆی بەخشینەکانیشیانەوە)',
    'donations.noDonations': 'هیچ بەخشینێک نەدۆزرایەوە',
    'donations.total': 'کۆی گشتی',
    'donations.close': 'داخستن',
    'donations.expenses': 'خەرجییەکانی خەزێنە',
    'donations.campaigns': 'داواکارییەکان',
    'donations.status.active': 'چالاکە',
    'donations.status.fulfilled': 'تەواوبووە',
    'donations.status.ended': 'کۆتایی هاتووە',
    'donations.status.upcoming': 'داهاتوو',
    'donations.copied': 'ژمارەکە لەبەرگیرایەوە.',
    'posters.name': 'پۆستەری {n}',
    'posters.download': 'دابەزاندن',
    'donations.posters': 'پۆستەرەکانی بەخشین',
    'donations.postersBody': 'پۆستەرێک دابەزێنە، بە A3 یان A4 چاپی بکە و لە شوێنکارەکەت دایبنێ. کیوئاڕکۆدەکەی ئەم پەڕەیە دەکاتەوە.',
    'index.posters': 'پۆستەرەکانی بەرنامەکە',
    'index.postersBody': 'پۆستەرێک دابەزێنە، چاپی بکە و لە شوێنێکی گشتی دایبنێ. کیوئاڕکۆدەکەی ئەم پەڕەیە دەکاتەوە، تا خەڵک لێرەوە بەرنامەکە دابەزێنن.',
    'stickers.name': 'ستیکەری {n}',
    'index.stickers': 'ستیکەرەکانی بەرنامەکە',
    'index.stickersBody': 'هەر فایلێک پەڕەیەکی A4ـە و پڕە لە یەک ستیکەر. لەسەر کاغەزی ستیکەر چاپی بکە، بەسەر هێڵەکاندا بیبڕە و بیلکێنە.',
    'donations.months': [
      'کانوونی دووەم', 'شوبات', 'ئازار', 'نیسان', 'ئایار', 'حوزەیران',
      'تەمووز', 'ئاب', 'ئەیلوول', 'تشرینی یەکەم', 'تشرینی دووەم', 'کانوونی یەکەم'
    ],
    'donations.monthYear': '{month} {year}'
  };

  // ---- English ------------------------------------------------------------------------------
  //
  // "Qurany Piroz" is kept as the app's name rather than translated away — it is what the app
  // is called in both stores, and a reader who searches for it has to find the same words.
  // Only the subtitle ("پەڕتووکی خودا" — the Book of God) is carried over in meaning.

  STRINGS.en = {
    'common.langGroup': 'Language',
    'common.appName': 'Qurany Piroz — The Book of God',
    'common.appShort': 'Qurany Piroz',
    'common.logoAlt': 'Qurany Piroz app logo',
    'common.download': 'Download',
    'common.unsupported': 'This app is available for Android, iOS and Windows only.',
    'common.footer': '© {year} Qurany Piroz — The Book of God. All rights reserved.',
    'common.footerLinked': '© {year} <a href="/">Qurany Piroz — The Book of God</a>',

    'index.pageTitle': 'Qurany Piroz — The Book of God',
    'index.metaDescription': 'The “Qurany Piroz — The Book of God” mobile app is a Kurdish app in sixteen of the world’s languages, with 47 tafsirs from around the world, for a journey full of understanding through the verses of the Quran — with dozens of essential and one-of-a-kind features.',
    'index.metaKeywords': 'Quran, Qurany Piroz, Kurdish Quran, tafsir, Book of God, Sorani, Badini, Hawrami',
    'index.ogDescription': 'A mobile app for a journey of understanding through the verses of the Quran in Kurdish',
    'index.description': 'The “Qurany Piroz — The Book of God” mobile app is a Kurdish app in sixteen of the world’s languages, with 47 tafsirs from around the world, for a journey full of understanding through the verses of the Quran — with dozens of essential and one-of-a-kind features.',
    'index.donations': '🤍 Donate',
    'index.catalogue': 'See everything the app can do, with pictures',
    'index.dengejin': 'Dengejin',
    'index.dengejinNote': 'Qur’an recitation for the screen in your car',
    'index.haram': 'Explore the Haram',
    'index.haramNote': 'Masjid al-Haram in 3D, in your web browser',
    'index.makkah': 'Makkah (6th century)',
    'index.makkahNote': 'The town about 600 CE in 3D, by day and by night',
    'index.madinah': 'Madinah (Yathrib)',
    'index.madinahNote': 'The oasis about 622 and 630 CE in 3D, by day and by night',
    'index.explore3d': 'Explore in 3D',
    'index.explore3dNote': 'The Haram and the Quran’s accounts in 3D, in your web browser',
    'index.explore3dShort': '3D',
    'index.album': 'Photo Album',
    'index.albumNote': 'Pictures of the Prophets Muhammad, Jesus and Moses',
    'index.albumShort': 'Album',
    'index.mosques': 'Prayer Never Stops',
    'index.mosquesNote': 'The world’s mosques and prayer times in 3D, in your web browser',
    'index.mosquesShort': 'Mosques',
    'index.lineage': 'The Lines of Muhammad and Jesus',
    'index.lineageNote': 'Generation by generation from Adam, as Ibn Ishaq and al-Tabari recorded them, with the source of every name',
    'index.lineageShort': 'Lineage',
    'index.hevi': 'Hevi Etymological Dictionary',
    'index.heviNote': 'The Qur’an’s Arabic roots, explained in Kurdish: every volume, fully searchable',
    'index.heviShort': 'Dictionary',
    'index.mushaf': 'Make your own mushaf',
    'index.mushafNote': 'PDF or Word, with Kurdish readings and translation',
    'index.disputes': 'Common Questions About the Verses',
    'index.disputesNote': 'Hard questions about the Qur’an, weighed impartially in Kurdish, with the source of every claim',
    'index.disputesShort': 'Questions',
    'index.inheritance': 'Inheritance',
    'index.inheritanceNote': 'Who inherits and how much: step-by-step charts and a share calculator, in Kurdish, with the evidence for every rule',
    'index.inheritanceShort': 'Inheritance',
    'index.divorce': 'Divorce',
    'index.divorceNote': 'Kinds of divorce, the waiting period, return, mahr and custody: step-by-step charts in Kurdish, with the evidence for every rule',
    'index.divorceShort': 'Divorce',
    'index.sects': 'Sects and Schools',
    'index.sectsNote': 'The schools, sects and churches of Islam, Judaism and Christianity: their history and beliefs, in Kurdish, with the source of every sentence',
    'index.sectsShort': 'Sects',
    'index.common': 'What the Scriptures Share',
    'index.commonNote': 'The Qur’an and hadiths beside the Torah, all the gospels, the Mishnah, the Talmud and other old books, in Kurdish, with the text and source of every point',
    'index.commonShort': 'Shared',
    'index.preservation': 'How the Qur’an Was Preserved',
    'index.preservationNote': 'What preservation means, how memory and writing kept the text, and what the oldest manuscripts show, in Kurdish, with pictures, maps and sources',
    'index.preservationShort': 'Preservation',
    'index.scriptures': 'How Much Have the Torah and the Gospels Changed?',
    'index.scripturesNote': 'How far the Jewish and Christian scriptures changed and how far they can be trusted, in Kurdish, with manuscripts, examples, maps and sources',
    'index.scripturesShort': 'Scriptures',
    'index.sections': 'On this website',
    'sims.title': 'In 3D',
    'sims.accounts': 'Accounts from the Quran',
    'sims.langNote': 'The accounts are available in English, Kurdish and Arabic.',

    'link.openHint': 'If you already have the app, the link normally opens it by itself. If that did not happen, tap the button above.',
    'link.brokenLabel': 'This link does not work',

    'ayat.pageTitle': 'A verse — Qurany Piroz',
    'ayat.metaDescription': 'This link opens this verse directly in the “Qurany Piroz — The Book of God” app.',
    'ayat.heading': 'A verse was shared with you',
    'ayat.subtitle': 'This link opens the verse directly in the app.',
    'ayat.targetLabel': 'Surah and verse',
    'ayat.openButton': 'Open in the app',
    'ayat.appNote': 'The “Qurany Piroz — The Book of God” app — the Quran in Kurdish, with thirteen tafsirs.',
    'ayat.suratLabel': 'Surah {en} ({ar})',
    'ayat.ayatLabel': 'verse {n}',
    'ayat.docTitle': '{surat} {ayat} — Qurany Piroz',
    'ayat.broken': 'This verse could not be found. The link may not have been copied in full.',

    'quiz.pageTitle': 'Quiz invitation — Qurany Piroz',
    'quiz.metaDescription': 'An invitation to an online Quran quiz in the “Qurany Piroz — The Book of God” app.',
    'quiz.heading': 'Quran quiz invitation',
    'quiz.subtitle': 'A friend has invited you to an online quiz. This link takes you straight into it — you do not need to type the code.',
    'quiz.codeLabel': 'Quiz code',
    'quiz.openButton': 'Join the quiz',
    'quiz.note': 'Note: you can only join a quiz before it starts. If the host has already started it, ask them for a new code.',
    'quiz.docTitle': 'Quiz invitation {code} — Qurany Piroz',
    'quiz.broken': 'The quiz code could not be read. The link may not have been copied in full.',

    'donations.pageTitle': 'Donations — Qurany Piroz',
    'donations.metaDescription': 'The donations section of the “Qurany Piroz — The Book of God” app: the treasury, active campaigns, donors and expenses — live, and updated automatically.',
    'donations.logoAlt': 'Qurany Piroz logo',
    'donations.back': '‹ Back',
    'donations.heading': 'Donations',
    'donations.loading': 'Loading…',
    'donations.currency': 'IQD',
    'donations.treasuryLabel': 'The app’s current treasury',
    'donations.description': 'Details',
    'donations.remaining': 'Remaining: {amount}',
    'donations.target': 'Goal: {amount}',
    'donations.fromTreasury': 'Covered from the treasury: {amount}',
    'donations.howTitle': 'How to donate',
    'donations.howBody': 'You can send the amount to the number shown, through FIB, Qi, Fastpay or AsiaPay. Please note the amount and the purpose of the transfer, so it can be recorded as a donation.',
    'donations.donors': 'Donors',
    'donations.spontaneous': 'Spontaneous donations',
    'donations.spontaneousEmpty': 'No spontaneous donations for this month',
    'donations.monthLabel': 'Choose a month',
    'donations.donorsTotals': 'Donors (with their totals)',
    'donations.noDonations': 'No donations found',
    'donations.total': 'Total',
    'donations.close': 'Close',
    'donations.expenses': 'Treasury expenses',
    'donations.campaigns': 'Campaigns',
    'donations.status.active': 'Active',
    'donations.status.fulfilled': 'Completed',
    'donations.status.ended': 'Ended',
    'donations.status.upcoming': 'Upcoming',
    'donations.copied': 'The number has been copied.',
    'posters.name': 'Poster {n}',
    'posters.download': 'Download',
    'donations.posters': 'Donation posters',
    'donations.postersBody': 'Download a poster, print it in A3 or A4 and put it up where you work. Its QR code opens this page. The posters are in Kurdish.',
    'index.posters': 'Posters of the app',
    'index.postersBody': 'Download a poster, print it and put it up in a public place. Its QR code opens this page, where people can download the app. The posters are in Kurdish.',
    'stickers.name': 'Sticker {n}',
    'index.stickers': 'Stickers of the app',
    'index.stickersBody': 'Each file is an A4 sheet filled with one sticker. Print it on sticker paper, cut along the lines and stick them up. The stickers are in Kurdish.',
    'donations.months': [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    'donations.monthYear': '{month} {year}'
  };

  // ---- Urdu (Pakistan) ------------------------------------------------------------------------
  //
  // Right-to-left like Kurdish, and written in the same Arabic script, so the pages need no
  // layout changes for it — only the numerals differ (see LANGS.ur.digits above). Surah names
  // are the Arabic ones an Urdu reader already knows, so the /ayat/ page uses those directly
  // rather than a transliteration.

  STRINGS.ur = {
    'common.langGroup': 'زبان',
    'common.appName': 'قرآنِ پیروز — اللہ کی کتاب',
    'common.appShort': 'قرآنِ پیروز',
    'common.logoAlt': 'قرآنِ پیروز ایپ کا لوگو',
    'common.download': 'ڈاؤن لوڈ',
    'common.unsupported': 'یہ ایپ صرف اینڈرائیڈ، iOS اور ونڈوز کے لیے دستیاب ہے۔',
    'common.footer': '© {year} قرآنِ پیروز — اللہ کی کتاب۔ جملہ حقوق محفوظ ہیں۔',
    'common.footerLinked': '© {year} <a href="/">قرآنِ پیروز — اللہ کی کتاب</a>',

    'index.pageTitle': 'قرآنِ پیروز — اللہ کی کتاب',
    'index.metaDescription': 'موبائل ایپ «قرآنِ پیروز — اللہ کی کتاب» ایک کُردی ایپ ہے جو دنیا کی سولہ زبانوں میں، دنیا بھر کی ۴۷ تفاسیر کے ساتھ، قرآن کی آیات کے درمیان فہم و بصیرت سے بھرپور سفر کے لیے بنائی گئی ہے — درجنوں ضروری اور بے مثال خصوصیات کے ساتھ۔',
    'index.metaKeywords': 'قرآن, قرآنِ پیروز, کُردی قرآن, تفسیر, اللہ کی کتاب, Quran, Kurdish',
    'index.ogDescription': 'کُردی زبان میں قرآن کی آیات کے ذریعے فہم و بصیرت کے سفر کے لیے ایک موبائل ایپ',
    'index.description': 'موبائل ایپ «قرآنِ پیروز — اللہ کی کتاب» ایک کُردی ایپ ہے جو دنیا کی سولہ زبانوں میں، دنیا بھر کی ۴۷ تفاسیر کے ساتھ، قرآن کی آیات کے درمیان فہم و بصیرت سے بھرپور سفر کے لیے بنائی گئی ہے — درجنوں ضروری اور بے مثال خصوصیات کے ساتھ۔',
    'index.donations': '🤍 عطیہ',
    'index.catalogue': 'ایپ کی تمام خصوصیات تصویروں کے ساتھ دیکھیں',
    'index.dengejin': 'دەنگەژین',
    'index.dengejinNote': 'گاڑی کی اسکرین کے لیے قرآن کی تلاوت',
    'index.haram': 'حرم کی سیر کریں',
    'index.haramNote': 'مسجد الحرام 3D میں، آپ کے ویب براؤزر میں',
    'index.makkah': 'مکہ (چھٹی صدی)',
    'index.makkahNote': 'تقریباً 600ء کا شہر 3D میں، دن اور رات میں',
    'index.madinah': 'مدینہ (یثرب)',
    'index.madinahNote': 'تقریباً 622ء اور 630ء کا نخلستان 3D میں، دن اور رات میں',
    'index.explore3d': '3D میں سیر کریں',
    'index.explore3dNote': 'حرم اور قرآن کے واقعات 3D میں، آپ کے ویب براؤزر میں',
    'index.explore3dShort': '3D',
    'index.album': 'تصویری البم',
    'index.albumNote': 'انبیا محمد، عیسیٰ اور موسیٰ کی تصاویر',
    'index.albumShort': 'البم',
    'index.mosques': 'نماز کبھی نہیں رکتی',
    'index.mosquesNote': 'دنیا کی مساجد اور نماز کے اوقات 3D میں، آپ کے ویب براؤزر میں',
    'index.mosquesShort': 'مساجد',
    'index.lineage': 'محمد اور عیسیٰ کا نسب',
    'index.lineageNote': 'آدم سے نسل در نسل، جیسا کہ ابن اسحاق اور طبری نے درج کیا، ہر نام کے ماخذ کے ساتھ',
    'index.lineageShort': 'نسب',
    'index.hevi': 'ہیوی اشتقاقی لغت',
    'index.heviNote': 'قرآن کے عربی مادّے کردی زبان میں: تمام جلدیں، مکمل تلاش کے ساتھ',
    'index.heviShort': 'لغت',
    'index.mushaf': 'اپنا مصحف خود تیار کریں',
    'index.mushafNote': 'پی ڈی ایف یا ورڈ، کردی تلفظ اور ترجمے کے ساتھ',
    'index.disputes': 'آیات کے بارے میں عام سوالات',
    'index.disputesNote': 'قرآن کے بارے میں مشکل سوالات، کردی زبان میں غیر جانبداری سے، ہر دعوے کے ماخذ کے ساتھ',
    'index.disputesShort': 'سوالات',
    'index.inheritance': 'وراثت',
    'index.inheritanceNote': 'کون وارث ہے اور کتنا؟ مرحلہ وار چارٹ اور حصوں کا کیلکولیٹر، کردی زبان میں، ہر حکم کی دلیل کے ساتھ',
    'index.inheritanceShort': 'وراثت',
    'index.divorce': 'طلاق',
    'index.divorceNote': 'طلاق کی اقسام، عدت، رجوع، مہر اور بچوں کی پرورش: کردی زبان میں مرحلہ وار چارٹ، ہر حکم کی دلیل کے ساتھ',
    'index.divorceShort': 'طلاق',
    'index.sects': 'مسالک اور فرقے',
    'index.sectsNote': 'اسلام، یہودیت اور مسیحیت کے مسالک، فرقے اور کلیسیائیں: تاریخ اور عقائد، کردی زبان میں، ہر جملے کے ماخذ کے ساتھ',
    'index.sectsShort': 'فرقے',
    'index.common': 'کتابوں کے مشترک نکات',
    'index.commonNote': 'قرآن و حدیث کے ساتھ تورات، تمام اناجیل، مشنا، تلمود اور دوسری قدیم کتابیں، کردی زبان میں، ہر نکتے کے متن اور ماخذ کے ساتھ',
    'index.commonShort': 'مشترکات',
    'index.preservation': 'قرآن کی حفاظت',
    'index.preservationNote': 'حفاظت کا مطلب، حفظ اور کتابت سے متن کیسے محفوظ رہا اور قدیم ترین مخطوطات کیا بتاتے ہیں، کردی زبان میں، تصاویر، نقشوں اور ماخذ کے ساتھ',
    'index.preservationShort': 'حفاظت',
    'index.scriptures': 'تورات و انجیل میں کتنی تبدیلی ہوئی؟',
    'index.scripturesNote': 'یہودی اور مسیحی کتابیں کتنی بدلیں اور کس حد تک قابلِ اعتماد ہیں، کردی زبان میں، مخطوطات، مثالوں، نقشوں اور حوالوں کے ساتھ',
    'index.scripturesShort': 'تورات و انجیل',
    'index.sections': 'اس ویب سائٹ پر',
    'sims.title': '3D',
    'sims.accounts': 'قرآن کے واقعات',
    'sims.langNote': 'یہ واقعات انگریزی، کردی اور عربی میں دستیاب ہیں۔',

    'link.openHint': 'اگر ایپ پہلے سے موجود ہے تو لنک عام طور پر خود ہی ایپ کھول دیتا ہے۔ اگر ایسا نہ ہو تو اوپر والا بٹن دبائیں۔',
    'link.brokenLabel': 'یہ لنک کام نہیں کرتا',

    'ayat.pageTitle': 'ایک آیت — قرآنِ پیروز',
    'ayat.metaDescription': 'یہ لنک اس آیت کو براہِ راست «قرآنِ پیروز — اللہ کی کتاب» ایپ میں کھولتا ہے۔',
    'ayat.heading': 'کسی نے آپ کے ساتھ ایک آیت شیئر کی ہے',
    'ayat.subtitle': 'یہ لنک اس آیت کو براہِ راست ایپ میں کھولتا ہے۔',
    'ayat.targetLabel': 'سورت اور آیت',
    'ayat.openButton': 'ایپ میں کھولیں',
    'ayat.appNote': '«قرآنِ پیروز — اللہ کی کتاب» ایپ — کُردی زبان میں قرآن، تیرہ تفاسیر کے ساتھ۔',
    'ayat.suratLabel': 'سورۃ {ar}',
    'ayat.ayatLabel': 'آیت {n}',
    'ayat.docTitle': '{surat} {ayat} — قرآنِ پیروز',
    'ayat.broken': 'یہ آیت نہیں ملی۔ ممکن ہے لنک پورا کاپی نہ ہوا ہو۔',

    'quiz.pageTitle': 'کوئز کی دعوت — قرآنِ پیروز',
    'quiz.metaDescription': '«قرآنِ پیروز — اللہ کی کتاب» ایپ میں آن لائن قرآن کوئز کی دعوت۔',
    'quiz.heading': 'قرآن کوئز کی دعوت',
    'quiz.subtitle': 'ایک دوست نے آپ کو آن لائن کوئز میں مدعو کیا ہے۔ یہ لنک آپ کو سیدھا کوئز میں لے جاتا ہے — کوڈ لکھنے کی ضرورت نہیں۔',
    'quiz.codeLabel': 'کوئز کوڈ',
    'quiz.openButton': 'کوئز میں شامل ہوں',
    'quiz.note': 'نوٹ: کوئز میں صرف اس کے شروع ہونے سے پہلے شامل ہوا جا سکتا ہے۔ اگر میزبان پہلے ہی شروع کر چکا ہو تو ان سے نیا کوڈ طلب کریں۔',
    'quiz.docTitle': 'کوئز کی دعوت {code} — قرآنِ پیروز',
    'quiz.broken': 'کوئز کوڈ پڑھا نہیں جا سکا۔ ممکن ہے لنک پورا کاپی نہ ہوا ہو۔',

    'donations.pageTitle': 'عطیات — قرآنِ پیروز',
    'donations.metaDescription': '«قرآنِ پیروز — اللہ کی کتاب» ایپ کا عطیات کا حصہ: خزانہ، جاری مہمات، عطیہ دہندگان اور اخراجات — براہِ راست اور خودکار طور پر تازہ۔',
    'donations.logoAlt': 'قرآنِ پیروز کا لوگو',
    'donations.back': '‹ واپس',
    'donations.heading': 'عطیات',
    'donations.loading': 'لوڈ ہو رہا ہے…',
    'donations.currency': 'IQD',
    'donations.treasuryLabel': 'ایپ کا موجودہ خزانہ',
    'donations.description': 'تفصیل',
    'donations.remaining': 'باقی: {amount}',
    'donations.target': 'ہدف: {amount}',
    'donations.fromTreasury': 'خزانے سے ادا شدہ: {amount}',
    'donations.howTitle': 'عطیہ کیسے دیں؟',
    'donations.howBody': 'آپ رقم دیے گئے نمبر پر FIB، Qi، Fastpay یا AsiaPay کے ذریعے بھیج سکتے ہیں۔ براہِ کرم رقم اور بھیجنے کا مقصد بھی لکھیں تاکہ اسے عطیہ کے طور پر درج کیا جا سکے۔',
    'donations.donors': 'عطیہ دہندگان',
    'donations.spontaneous': 'رضاکارانہ عطیات',
    'donations.spontaneousEmpty': 'اس مہینے کوئی رضاکارانہ عطیہ نہیں',
    'donations.monthLabel': 'مہینہ منتخب کریں',
    'donations.donorsTotals': 'عطیہ دہندگان (کل رقم کے ساتھ)',
    'donations.noDonations': 'کوئی عطیہ نہیں ملا',
    'donations.total': 'کل رقم',
    'donations.close': 'بند کریں',
    'donations.expenses': 'خزانے کے اخراجات',
    'donations.campaigns': 'مہمات',
    'donations.status.active': 'فعال',
    'donations.status.fulfilled': 'مکمل',
    'donations.status.ended': 'ختم ہو گئی',
    'donations.status.upcoming': 'آنے والی',
    'donations.copied': 'نمبر کاپی ہو گیا۔',
    'posters.name': 'پوسٹر {n}',
    'posters.download': 'ڈاؤن لوڈ',
    'donations.posters': 'عطیات کے پوسٹر',
    'donations.postersBody': 'کوئی پوسٹر ڈاؤن لوڈ کریں، اسے A3 یا A4 پر پرنٹ کریں اور اپنے کام کی جگہ پر لگائیں۔ اس کا QR کوڈ یہی صفحہ کھولتا ہے۔ پوسٹر کردی زبان میں ہیں۔',
    'index.posters': 'ایپ کے پوسٹر',
    'index.postersBody': 'کوئی پوسٹر ڈاؤن لوڈ کریں، اسے پرنٹ کریں اور کسی عوامی جگہ پر لگائیں۔ اس کا QR کوڈ یہی صفحہ کھولتا ہے، جہاں سے لوگ ایپ ڈاؤن لوڈ کر سکتے ہیں۔ پوسٹر کردی زبان میں ہیں۔',
    'stickers.name': 'اسٹیکر {n}',
    'index.stickers': 'ایپ کے اسٹیکر',
    'index.stickersBody': 'ہر فائل A4 کا ایک صفحہ ہے جو ایک ہی اسٹیکر سے بھرا ہے۔ اسے اسٹیکر پیپر پر پرنٹ کریں، لکیروں پر کاٹیں اور چپکا دیں۔ اسٹیکر کردی زبان میں ہیں۔',
    'donations.months': [
      'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
      'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'
    ],
    'donations.monthYear': '{month} {year}'
  };

  // ---- Arabic -------------------------------------------------------------------------------
  //
  // The month names are the Levantine/Iraqi set (كانون الثاني، شباط، آذار…) rather than the
  // Egyptian one, to match the Kurdish months this page already shows and the country the
  // donations themselves are counted in.

  STRINGS.ar = {
    'common.langGroup': 'اللغة',
    'common.appName': 'قرآني بيروز — كتاب الله',
    'common.appShort': 'قرآني بيروز',
    'common.logoAlt': 'شعار تطبيق قرآني بيروز',
    'common.download': 'تنزيل',
    'common.unsupported': 'هذا التطبيق متاح لأنظمة أندرويد و iOS وويندوز فقط.',
    'common.footer': '© {year} قرآني بيروز — كتاب الله. جميع الحقوق محفوظة.',
    'common.footerLinked': '© {year} <a href="/">قرآني بيروز — كتاب الله</a>',

    'index.pageTitle': 'قرآني بيروز — كتاب الله',
    'index.metaDescription': 'تطبيق «قرآني بيروز — كتاب الله» للهواتف تطبيقٌ كرديٌّ بستّ عشرة لغةً من لغات العالم، ومعه ٤٧ تفسيرًا من أنحاء العالم، لرحلةٍ مليئةٍ بالفهم بين آيات القرآن، مع عشرات الميزات الضرورية والفريدة.',
    'index.metaKeywords': 'القرآن, قرآني بيروز, القرآن بالكردية, تفسير, كتاب الله, سوراني, باديني, هورامي',
    'index.ogDescription': 'تطبيق للهواتف لرحلة فهم بين آيات القرآن باللغة الكردية',
    'index.description': 'تطبيق «قرآني بيروز — كتاب الله» للهواتف تطبيقٌ كرديٌّ بستّ عشرة لغةً من لغات العالم، ومعه ٤٧ تفسيرًا من أنحاء العالم، لرحلةٍ مليئةٍ بالفهم بين آيات القرآن، مع عشرات الميزات الضرورية والفريدة.',
    'index.donations': '🤍 تبرّع',
    'index.catalogue': 'شاهد كل ميزات التطبيق بالصور',
    'index.dengejin': 'دەنگەژین',
    'index.dengejinNote': 'تلاوة القرآن على شاشة السيارة',
    'index.haram': 'استكشف الحرم',
    'index.haramNote': 'المسجد الحرام ثلاثي الأبعاد، في متصفحك',
    'index.makkah': 'مكة (القرن السادس)',
    'index.makkahNote': 'المدينة نحو سنة 600م ثلاثية الأبعاد، نهارًا وليلًا',
    'index.madinah': 'المدينة (يثرب)',
    'index.madinahNote': 'يثرب وبساتين نخلها نحو سنتي 622م و630م ثلاثية الأبعاد، نهارًا وليلًا',
    'index.explore3d': 'استكشف بالأبعاد الثلاثية',
    'index.explore3dNote': 'الحرم وقصص القرآن ثلاثية الأبعاد، في متصفحك',
    'index.explore3dShort': 'ثلاثي الأبعاد',
    'index.album': 'ألبوم الصور',
    'index.albumNote': 'صور الأنبياء محمد وعيسى وموسى',
    'index.albumShort': 'الصور',
    'index.mosques': 'الصلاة لا تتوقف',
    'index.mosquesNote': 'مساجد العالم وأوقات الصلاة ثلاثية الأبعاد، في متصفحك',
    'index.mosquesShort': 'المساجد',
    'index.lineage': 'نسب محمد وعيسى',
    'index.lineageNote': 'جيلًا بعد جيل من آدم، كما رواه ابن إسحاق والطبري، مع مصدر كل اسم',
    'index.lineageShort': 'النسب',
    'index.hevi': 'معجم هيڤي الاشتقاقي',
    'index.heviNote': 'جذور القرآن العربية مشروحةً بالكردية: جميع المجلدات مع بحث شامل',
    'index.heviShort': 'المعجم',
    'index.mushaf': 'اصنع مصحفك الخاص',
    'index.mushafNote': 'PDF أو Word، مع القراءة والترجمة بالكردية',
    'index.disputes': 'أسئلة شائعة عن الآيات',
    'index.disputesNote': 'أسئلة صعبة عن القرآن، تُوزن بحياد وبالكردية، مع مصدر كل دعوى',
    'index.disputesShort': 'الأسئلة',
    'index.inheritance': 'المواريث',
    'index.inheritanceNote': 'من يرث وكم؟ مخططات خطوة بخطوة وحاسبة للأنصبة، بالكردية، مع دليل كل حكم',
    'index.inheritanceShort': 'المواريث',
    'index.divorce': 'الطلاق',
    'index.divorceNote': 'أنواع الطلاق والعدة والرجعة والمهر والحضانة: مخططات خطوة بخطوة بالكردية، مع دليل كل حكم',
    'index.divorceShort': 'الطلاق',
    'index.sects': 'المذاهب والفرق',
    'index.sectsNote': 'مذاهب الإسلام واليهودية والمسيحية وفرقها وكنائسها: تاريخها وعقائدها، بالكردية، مع مصدر كل جملة',
    'index.sectsShort': 'المذاهب',
    'index.common': 'النقاط المشتركة بين الكتب',
    'index.commonNote': 'القرآن والحديث إلى جانب التوراة وجميع الأناجيل والمشنا والتلمود وكتب قديمة أخرى، بالكردية، مع نص كل نقطة ومصدرها',
    'index.commonShort': 'المشتركات',
    'index.preservation': 'كيف حُفظ القرآن',
    'index.preservationNote': 'معنى الحفظ، وكيف حُفظ النص في الصدور وفي السطور، وما تقوله أقدم المخطوطات، بالكردية، مع صور وخرائط ومصادر',
    'index.preservationShort': 'حفظ القرآن',
    'index.scriptures': 'كم تغيّرت التوراة والإنجيل؟',
    'index.scripturesNote': 'كم تغيّرت كتب اليهود والمسيحيين وإلى أي حد يوثق بها، بالكردية، مع مخطوطات وأمثلة وخرائط ومصادر',
    'index.scripturesShort': 'التوراة والإنجيل',
    'index.sections': 'في هذا الموقع',
    'sims.title': 'ثلاثي الأبعاد',
    'sims.accounts': 'قصص من القرآن',
    'sims.langNote': 'القصص متاحة بالعربية والكردية والإنجليزية.',

    'link.openHint': 'إذا كان التطبيق مثبتًا لديك، فالرابط يفتحه عادةً من تلقاء نفسه. وإن لم يحدث ذلك، فاضغط الزر أعلاه.',
    'link.brokenLabel': 'هذا الرابط لا يعمل',

    'ayat.pageTitle': 'آية — قرآني بيروز',
    'ayat.metaDescription': 'يفتح هذا الرابط هذه الآية مباشرةً في تطبيق «قرآني بيروز — كتاب الله».',
    'ayat.heading': 'شارَكك أحدهم آية',
    'ayat.subtitle': 'يفتح هذا الرابط الآية مباشرةً في التطبيق.',
    'ayat.targetLabel': 'السورة والآية',
    'ayat.openButton': 'افتح في التطبيق',
    'ayat.appNote': 'تطبيق «قرآني بيروز — كتاب الله» — القرآن باللغة الكردية، مع ثلاثة عشر تفسيرًا.',
    'ayat.suratLabel': 'سورة {ar}',
    'ayat.ayatLabel': 'الآية {n}',
    'ayat.docTitle': '{surat} {ayat} — قرآني بيروز',
    'ayat.broken': 'لم يُعثر على هذه الآية. ربما لم يُنسخ الرابط كاملًا.',

    'quiz.pageTitle': 'دعوة إلى مسابقة — قرآني بيروز',
    'quiz.metaDescription': 'دعوة إلى مسابقة قرآنية على الإنترنت في تطبيق «قرآني بيروز — كتاب الله».',
    'quiz.heading': 'دعوة إلى مسابقة قرآنية',
    'quiz.subtitle': 'دعاك صديق إلى مسابقة على الإنترنت. يأخذك هذا الرابط إليها مباشرةً — لا حاجة إلى كتابة الرمز.',
    'quiz.codeLabel': 'رمز المسابقة',
    'quiz.openButton': 'انضم إلى المسابقة',
    'quiz.note': 'ملاحظة: لا يمكن الانضمام إلى المسابقة إلا قبل بدئها. فإذا كان المضيف قد بدأها، فاطلب منه رمزًا جديدًا.',
    'quiz.docTitle': 'دعوة إلى مسابقة {code} — قرآني بيروز',
    'quiz.broken': 'تعذّرت قراءة رمز المسابقة. ربما لم يُنسخ الرابط كاملًا.',

    'donations.pageTitle': 'التبرعات — قرآني بيروز',
    'donations.metaDescription': 'قسم التبرعات في تطبيق «قرآني بيروز — كتاب الله»: الخزينة والحملات النشطة والمتبرعون والمصروفات — مباشرةً ومحدَّثة تلقائيًا.',
    'donations.logoAlt': 'شعار قرآني بيروز',
    'donations.back': '‹ رجوع',
    'donations.heading': 'التبرعات',
    'donations.loading': 'جارٍ التحميل…',
    'donations.currency': 'د.ع',
    'donations.treasuryLabel': 'خزينة التطبيق الحالية',
    'donations.description': 'التفاصيل',
    'donations.remaining': 'المتبقي: {amount}',
    'donations.target': 'الهدف: {amount}',
    'donations.fromTreasury': 'مغطّى من الخزينة: {amount}',
    'donations.howTitle': 'كيف تتبرّع؟',
    'donations.howBody': 'يمكنك إرسال المبلغ إلى الرقم المذكور عبر FIB أو Qi أو Fastpay أو AsiaPay. يُرجى كتابة المبلغ والغرض من الإرسال حتى يمكن تسجيله كتبرّع.',
    'donations.donors': 'المتبرعون',
    'donations.spontaneous': 'تبرعات تطوعية',
    'donations.spontaneousEmpty': 'لا توجد تبرعات تطوعية لهذا الشهر',
    'donations.monthLabel': 'اختر شهرًا',
    'donations.donorsTotals': 'المتبرعون (مع مجموع تبرعاتهم)',
    'donations.noDonations': 'لم يُعثر على أي تبرّع',
    'donations.total': 'المجموع',
    'donations.close': 'إغلاق',
    'donations.expenses': 'مصروفات الخزينة',
    'donations.campaigns': 'الحملات',
    'donations.status.active': 'نشطة',
    'donations.status.fulfilled': 'مكتملة',
    'donations.status.ended': 'انتهت',
    'donations.status.upcoming': 'قادمة',
    'donations.copied': 'تم نسخ الرقم.',
    'posters.name': 'الملصق {n}',
    'posters.download': 'تحميل',
    'donations.posters': 'ملصقات التبرع',
    'donations.postersBody': 'حمّل ملصقًا واطبعه بمقاس A3 أو A4 وعلّقه في مكان عملك. رمز QR الموجود عليه يفتح هذه الصفحة. الملصقات باللغة الكردية.',
    'index.posters': 'ملصقات التطبيق',
    'index.postersBody': 'حمّل ملصقًا واطبعه وعلّقه في مكان عام. رمز QR الموجود عليه يفتح هذه الصفحة ليحمّل الناس التطبيق منها. الملصقات باللغة الكردية.',
    'stickers.name': 'الملصق الصغير {n}',
    'index.stickers': 'ملصقات صغيرة للتطبيق',
    'index.stickersBody': 'كل ملف صفحة A4 مليئة بنسخ من ملصق صغير واحد. اطبعها على ورق لاصق وقصّها على الخطوط ثم ألصقها. الملصقات باللغة الكردية.',
    'donations.months': [
      'كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران',
      'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'
    ],
    'donations.monthYear': '{month} {year}'
  };

  // ---- Persian ------------------------------------------------------------------------------
  //
  // Persian names the surats with their Arabic names, as Urdu does, so it needs no name table of
  // its own — QP_SURATS already carries them. The months are the Gregorian ones in Persian,
  // because the dates being labelled come out of the database as Gregorian.

  STRINGS.fa = {
    'common.langGroup': 'زبان',
    'common.appName': 'قرآنی پیروز — کتاب خدا',
    'common.appShort': 'قرآنی پیروز',
    'common.logoAlt': 'نشان برنامهٔ قرآنی پیروز',
    'common.download': 'دانلود',
    'common.unsupported': 'این برنامه تنها برای اندروید، iOS و ویندوز در دسترس است.',
    'common.footer': '© {year} قرآنی پیروز — کتاب خدا. همهٔ حقوق محفوظ است.',
    'common.footerLinked': '© {year} <a href="/">قرآنی پیروز — کتاب خدا</a>',

    'index.pageTitle': 'قرآنی پیروز — کتاب خدا',
    'index.metaDescription': 'برنامهٔ موبایل «قرآنی پیروز — کتاب خدا» برنامه‌ای کُردی است به شانزده زبان دنیا و با ۴۷ تفسیر از سراسر جهان، برای سفری سرشار از فهم در میان آیات قرآن، با ده‌ها ویژگی ضروری و بی‌همتا.',
    'index.metaKeywords': 'قرآن, قرآنی پیروز, قرآن کُردی, تفسیر, کتاب خدا, سورانی, بادینی, هورامی',
    'index.ogDescription': 'برنامه‌ای موبایلی برای سفری در فهم آیات قرآن به زبان کُردی',
    'index.description': 'برنامهٔ موبایل «قرآنی پیروز — کتاب خدا» برنامه‌ای کُردی است به شانزده زبان دنیا و با ۴۷ تفسیر از سراسر جهان، برای سفری سرشار از فهم در میان آیات قرآن، با ده‌ها ویژگی ضروری و بی‌همتا.',
    'index.donations': '🤍 کمک مالی',
    'index.catalogue': 'همهٔ ویژگی‌های برنامه را با تصویر ببینید',
    'index.dengejin': 'دەنگەژین',
    'index.dengejinNote': 'تلاوت قرآن برای صفحه‌نمایش خودرو',
    'index.haram': 'حرم را کاوش کنید',
    'index.haramNote': 'مسجدالحرام به‌صورت سه‌بعدی، در مرورگر شما',
    'index.makkah': 'مکه (سدهٔ ششم)',
    'index.makkahNote': 'شهر در حدود سال ۶۰۰ میلادی به‌صورت سه‌بعدی، در روز و شب',
    'index.madinah': 'مدینه (یثرب)',
    'index.madinahNote': 'یثرب و نخلستان‌هایش در حدود سال‌های ۶۲۲ و ۶۳۰ میلادی به‌صورت سه‌بعدی، در روز و شب',
    'index.explore3d': 'کاوش سه‌بعدی',
    'index.explore3dNote': 'حرم و داستان‌های قرآن به‌صورت سه‌بعدی، در مرورگر شما',
    'index.explore3dShort': 'سه‌بعدی',
    'index.album': 'آلبوم تصاویر',
    'index.albumNote': 'تصاویر پیامبران محمد، عیسی و موسی',
    'index.albumShort': 'آلبوم',
    'index.mosques': 'نماز هرگز متوقف نمی‌شود',
    'index.mosquesNote': 'مساجد جهان و اوقات نماز به‌صورت سه‌بعدی، در مرورگر شما',
    'index.mosquesShort': 'مساجد',
    'index.lineage': 'نسب محمد و عیسی',
    'index.lineageNote': 'نسل به نسل از آدم، چنان‌که ابن اسحاق و طبری ثبت کرده‌اند، با منبع هر نام',
    'index.lineageShort': 'نسب',
    'index.hevi': 'فرهنگ ریشه‌شناسی هیوی',
    'index.heviNote': 'ریشه‌های عربی قرآن به زبان کردی: همهٔ جلدها با جست‌وجوی کامل',
    'index.heviShort': 'فرهنگ',
    'index.mushaf': 'مصحف خودت را بساز',
    'index.mushafNote': 'پی‌دی‌اف یا ورد، با خوانش و ترجمهٔ کردی',
    'index.disputes': 'پرسش‌های رایج دربارهٔ آیات',
    'index.disputesNote': 'پرسش‌های دشوار دربارهٔ قرآن، بی‌طرفانه و به زبان کردی، با منبع هر ادعا',
    'index.disputesShort': 'پرسش‌ها',
    'index.inheritance': 'ارث',
    'index.inheritanceNote': 'چه کسی ارث می‌برد و چقدر؟ نمودارهای گام‌به‌گام و ماشین‌حساب سهم‌ها، به زبان کردی، با دلیل هر حکم',
    'index.inheritanceShort': 'ارث',
    'index.divorce': 'طلاق',
    'index.divorceNote': 'انواع طلاق، عده، رجوع، مهریه و حضانت: نمودارهای گام‌به‌گام به زبان کردی، با دلیل هر حکم',
    'index.divorceShort': 'طلاق',
    'index.sects': 'مذاهب و فرقه‌ها',
    'index.sectsNote': 'مذاهب، فرقه‌ها و کلیساهای اسلام، یهودیت و مسیحیت: تاریخ و باورهایشان، به زبان کردی، با منبع هر جمله',
    'index.sectsShort': 'مذاهب',
    'index.common': 'اشتراکات کتاب‌ها',
    'index.commonNote': 'قرآن و حدیث در کنار تورات، همهٔ انجیل‌ها، میشنا، تلمود و کتاب‌های کهن دیگر، به زبان کردی، با متن و منبع هر نکته',
    'index.commonShort': 'اشتراکات',
    'index.preservation': 'قرآن چگونه محفوظ ماند',
    'index.preservationNote': 'معنای محفوظ ماندن، نقش حافظه و نوشتار در نگهداری متن و آنچه کهن‌ترین دست‌نویس‌ها نشان می‌دهند، به زبان کردی، با تصویر، نقشه و منبع',
    'index.preservationShort': 'صیانت قرآن',
    'index.scriptures': 'تورات و انجیل چقدر تغییر کرده‌اند؟',
    'index.scripturesNote': 'کتاب‌های یهودیان و مسیحیان چقدر تغییر کرده‌اند و تا چه اندازه قابل اعتمادند، به زبان کردی، با دست‌نویس‌ها، نمونه‌ها، نقشه‌ها و منابع',
    'index.scripturesShort': 'تورات و انجیل',
    'index.sections': 'در این وب‌سایت',
    'sims.title': 'سه‌بعدی',
    'sims.accounts': 'داستان‌های قرآن',
    'sims.langNote': 'داستان‌ها به انگلیسی، کردی و عربی در دسترس‌اند.',

    'link.openHint': 'اگر برنامه را نصب کرده باشید، پیوند معمولاً خودش آن را باز می‌کند. اگر چنین نشد، دکمهٔ بالا را بزنید.',
    'link.brokenLabel': 'این پیوند کار نمی‌کند',

    'ayat.pageTitle': 'یک آیه — قرآنی پیروز',
    'ayat.metaDescription': 'این پیوند این آیه را مستقیم در برنامهٔ «قرآنی پیروز — کتاب خدا» باز می‌کند.',
    'ayat.heading': 'کسی آیه‌ای را با شما به اشتراک گذاشته است',
    'ayat.subtitle': 'این پیوند آیه را مستقیم در برنامه باز می‌کند.',
    'ayat.targetLabel': 'سوره و آیه',
    'ayat.openButton': 'باز کردن در برنامه',
    'ayat.appNote': 'برنامهٔ «قرآنی پیروز — کتاب خدا» — قرآن به زبان کُردی، با سیزده تفسیر.',
    'ayat.suratLabel': 'سورهٔ {ar}',
    'ayat.ayatLabel': 'آیهٔ {n}',
    'ayat.docTitle': '{surat} {ayat} — قرآنی پیروز',
    'ayat.broken': 'این آیه پیدا نشد. شاید پیوند به‌طور کامل کپی نشده باشد.',

    'quiz.pageTitle': 'دعوت به آزمون — قرآنی پیروز',
    'quiz.metaDescription': 'دعوت به آزمون آنلاین قرآن در برنامهٔ «قرآنی پیروز — کتاب خدا».',
    'quiz.heading': 'دعوت به آزمون قرآن',
    'quiz.subtitle': 'دوستی شما را به یک آزمون آنلاین دعوت کرده است. این پیوند شما را مستقیم به آزمون می‌برد — نیازی به نوشتن کد نیست.',
    'quiz.codeLabel': 'کد آزمون',
    'quiz.openButton': 'ورود به آزمون',
    'quiz.note': 'توجه: تنها پیش از آغاز آزمون می‌توان در آن شرکت کرد. اگر میزبان آن را آغاز کرده باشد، از او کد تازه‌ای بخواهید.',
    'quiz.docTitle': 'دعوت به آزمون {code} — قرآنی پیروز',
    'quiz.broken': 'کد آزمون خوانده نشد. شاید پیوند به‌طور کامل کپی نشده باشد.',

    'donations.pageTitle': 'کمک‌های مالی — قرآنی پیروز',
    'donations.metaDescription': 'بخش کمک‌های مالی برنامهٔ «قرآنی پیروز — کتاب خدا»: خزانه، کارزارهای فعال، یاری‌رسانان و هزینه‌ها — زنده و با به‌روزرسانی خودکار.',
    'donations.logoAlt': 'نشان قرآنی پیروز',
    'donations.back': '‹ بازگشت',
    'donations.heading': 'کمک‌های مالی',
    'donations.loading': 'در حال بارگذاری…',
    'donations.currency': 'IQD',
    'donations.treasuryLabel': 'خزانهٔ کنونی برنامه',
    'donations.description': 'توضیح',
    'donations.remaining': 'مانده: {amount}',
    'donations.target': 'هدف: {amount}',
    'donations.fromTreasury': 'پرداخت‌شده از خزانه: {amount}',
    'donations.howTitle': 'چگونه کمک کنیم؟',
    'donations.howBody': 'می‌توانید مبلغ را از راه FIB، Qi، Fastpay یا AsiaPay به شمارهٔ نشان‌داده‌شده بفرستید. لطفاً مبلغ و هدف از فرستادن را هم بنویسید تا بتوان آن را به‌عنوان کمک ثبت کرد.',
    'donations.donors': 'یاری‌رسانان',
    'donations.spontaneous': 'کمک‌های داوطلبانه',
    'donations.spontaneousEmpty': 'برای این ماه کمک داوطلبانه‌ای نیست',
    'donations.monthLabel': 'ماهی را برگزینید',
    'donations.donorsTotals': 'یاری‌رسانان (همراه با مجموع کمک‌هایشان)',
    'donations.noDonations': 'هیچ کمکی پیدا نشد',
    'donations.total': 'مجموع',
    'donations.close': 'بستن',
    'donations.expenses': 'هزینه‌های خزانه',
    'donations.campaigns': 'کارزارها',
    'donations.status.active': 'فعال',
    'donations.status.fulfilled': 'تکمیل‌شده',
    'donations.status.ended': 'پایان‌یافته',
    'donations.status.upcoming': 'پیشِ رو',
    'donations.copied': 'شماره کپی شد.',
    'posters.name': 'پوستر {n}',
    'posters.download': 'دانلود',
    'donations.posters': 'پوسترهای کمک مالی',
    'donations.postersBody': 'یک پوستر را دانلود کنید، در اندازهٔ A3 یا A4 چاپ کنید و در محل کارتان نصب کنید. کد QR آن همین صفحه را باز می‌کند. پوسترها به زبان کردی هستند.',
    'index.posters': 'پوسترهای برنامه',
    'index.postersBody': 'یک پوستر را دانلود کنید، چاپ کنید و در مکانی عمومی نصب کنید. کد QR آن همین صفحه را باز می‌کند تا مردم برنامه را از اینجا دانلود کنند. پوسترها به زبان کردی هستند.',
    'stickers.name': 'برچسب {n}',
    'index.stickers': 'برچسب‌های برنامه',
    'index.stickersBody': 'هر فایل یک صفحهٔ A4 پر از یک برچسب است. آن را روی کاغذ برچسبی چاپ کنید، از روی خط‌ها ببرید و بچسبانید. برچسب‌ها به زبان کردی هستند.',
    'donations.months': [
      'ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن',
      'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'
    ],
    'donations.monthYear': '{month} {year}'
  };

  // ---- Turkish ------------------------------------------------------------------------------
  //
  // Left to right, like English. Surat names follow the Turkish convention ("Bakara sûresi"),
  // which is a naming tradition of its own rather than a transliteration of the Arabic — see
  // QP_SURAT_NAMES_TR in surats.js.

  STRINGS.tr = {
    'common.langGroup': 'Dil',
    'common.appName': 'Qurany Piroz — Allah\'ın Kitabı',
    'common.appShort': 'Qurany Piroz',
    'common.logoAlt': 'Qurany Piroz uygulama logosu',
    'common.download': 'İndir',
    'common.unsupported': 'Bu uygulama yalnızca Android, iOS ve Windows için mevcuttur.',
    'common.footer': '© {year} Qurany Piroz — Allah\'ın Kitabı. Tüm hakları saklıdır.',
    'common.footerLinked': '© {year} <a href="/">Qurany Piroz — Allah\'ın Kitabı</a>',

    'index.pageTitle': 'Qurany Piroz — Allah\'ın Kitabı',
    'index.metaDescription': '“Qurany Piroz — Allah\'ın Kitabı” mobil uygulaması, Kur\'an âyetleri arasında anlayışla dolu bir yolculuk için hazırlanmış bir Kürt uygulamasıdır: dünyanın on altı dilinde, dünyanın dört bir yanından 47 tefsirle ve onlarca gerekli ve eşsiz özellikle.',
    'index.metaKeywords': 'Kuran, Qurany Piroz, Kürtçe Kuran, tefsir, Allah\'ın Kitabı, Sorani, Badini, Hawrami',
    'index.ogDescription': 'Kürtçe Kur\'an âyetleri arasında bir anlama yolculuğu için mobil uygulama',
    'index.description': '“Qurany Piroz — Allah\'ın Kitabı” mobil uygulaması, Kur\'an âyetleri arasında anlayışla dolu bir yolculuk için hazırlanmış bir Kürt uygulamasıdır: dünyanın on altı dilinde, dünyanın dört bir yanından 47 tefsirle ve onlarca gerekli ve eşsiz özellikle.',
    'index.donations': '🤍 Bağış',
    'index.catalogue': 'Uygulamanın bütün özelliklerini resimlerle görün',
    'index.dengejin': 'Dengejin',
    'index.dengejinNote': 'Arabanızın ekranı için Kur’an tilaveti',
    'index.haram': 'Harem\'i keşfedin',
    'index.haramNote': 'Mescid-i Haram 3D olarak, web tarayıcınızda',
    'index.makkah': 'Mekke (6. yüzyıl)',
    'index.makkahNote': 'Yaklaşık 600 yılındaki şehir 3D olarak, gündüz ve gece',
    'index.madinah': 'Medine (Yesrib)',
    'index.madinahNote': 'Yaklaşık 622 ve 630 yıllarındaki vaha 3D olarak, gündüz ve gece',
    'index.explore3d': '3D olarak keşfedin',
    'index.explore3dNote': 'Harem ve Kur’an kıssaları 3D olarak, web tarayıcınızda',
    'index.explore3dShort': '3D',
    'index.album': 'Fotoğraf Albümü',
    'index.albumNote': 'Peygamberler Muhammed, İsa ve Musa’nın resimleri',
    'index.albumShort': 'Albüm',
    'index.mosques': 'Namaz Hiç Durmaz',
    'index.mosquesNote': 'Dünyanın camileri ve namaz vakitleri 3D olarak, web tarayıcınızda',
    'index.mosquesShort': 'Camiler',
    'index.lineage': 'Muhammed ve İsa’nın Soyu',
    'index.lineageNote': 'Âdem’den nesil nesil, İbn İshak ve Taberî’nin kaydettiği gibi, her ismin kaynağıyla',
    'index.lineageShort': 'Soy',
    'index.hevi': 'Hevi Köken Sözlüğü',
    'index.heviNote': 'Kur’an’ın Arapça kökleri Kürtçe açıklamalarıyla: tüm ciltler, tam arama ile',
    'index.heviShort': 'Sözlük',
    'index.mushaf': 'Kendi mushafını hazırla',
    'index.mushafNote': 'PDF veya Word, Kürtçe okunuşu ve çevirisiyle',
    'index.disputes': 'Ayetler Hakkında Sık Sorulan Sorular',
    'index.disputesNote': 'Kur’an hakkında zor sorular, Kürtçe ve tarafsızca, her iddianın kaynağıyla',
    'index.disputesShort': 'Sorular',
    'index.inheritance': 'Miras',
    'index.inheritanceNote': 'Kim mirasçıdır, ne kadar alır? Adım adım şemalar ve pay hesaplayıcı, Kürtçe, her hükmün deliliyle',
    'index.inheritanceShort': 'Miras',
    'index.divorce': 'Boşanma',
    'index.divorceNote': 'Boşanma türleri, iddet, ric’at, mehir ve çocukların bakımı: Kürtçe adım adım şemalar, her hükmün deliliyle',
    'index.divorceShort': 'Boşanma',
    'index.sects': 'Mezhepler ve Fırkalar',
    'index.sectsNote': 'İslam, Yahudilik ve Hristiyanlığın mezhepleri, fırkaları ve kiliseleri: tarihleri ve inançları, Kürtçe, her cümlenin kaynağıyla',
    'index.sectsShort': 'Mezhepler',
    'index.common': 'Kitapların Ortak Noktaları',
    'index.commonNote': 'Kur’an ve hadislerin yanında Tevrat, bütün İnciller, Mişna, Talmud ve diğer eski kitaplar, Kürtçe, her noktanın metni ve kaynağıyla',
    'index.commonShort': 'Ortak yönler',
    'index.preservation': 'Kur’an Nasıl Korundu',
    'index.preservationNote': 'Korunmanın anlamı, ezberin ve yazının metni nasıl koruduğu ve en eski el yazmalarının gösterdikleri, Kürtçe, resim, harita ve kaynaklarla',
    'index.preservationShort': 'Korunması',
    'index.scriptures': 'Tevrat ve İncil Ne Kadar Değişti?',
    'index.scripturesNote': 'Yahudi ve Hristiyan kitaplarının ne kadar değiştiği ve ne ölçüde güvenilir olduğu, Kürtçe, el yazmaları, örnekler, haritalar ve kaynaklarla',
    'index.scripturesShort': 'Tevrat, İncil',
    'index.sections': 'Bu sitede',
    'sims.title': '3D',
    'sims.accounts': 'Kur’an’dan kıssalar',
    'sims.langNote': 'Kıssalar İngilizce, Kürtçe ve Arapça olarak sunulur.',

    'link.openHint': 'Uygulama zaten kuruluysa bağlantı normalde onu kendisi açar. Bu olmadıysa yukarıdaki düğmeye dokunun.',
    'link.brokenLabel': 'Bu bağlantı çalışmıyor',

    'ayat.pageTitle': 'Bir âyet — Qurany Piroz',
    'ayat.metaDescription': 'Bu bağlantı bu âyeti doğrudan “Qurany Piroz — Allah\'ın Kitabı” uygulamasında açar.',
    'ayat.heading': 'Sizinle bir âyet paylaşıldı',
    'ayat.subtitle': 'Bu bağlantı âyeti doğrudan uygulamada açar.',
    'ayat.targetLabel': 'Sûre ve âyet',
    'ayat.openButton': 'Uygulamada aç',
    'ayat.appNote': '“Qurany Piroz — Allah\'ın Kitabı” uygulaması — on üç tefsirle birlikte Kürtçe Kur\'an.',
    'ayat.suratLabel': '{tr} sûresi ({ar})',
    'ayat.ayatLabel': '{n}. âyet',
    'ayat.docTitle': '{surat} {ayat} — Qurany Piroz',
    'ayat.broken': 'Bu âyet bulunamadı. Bağlantı tam olarak kopyalanmamış olabilir.',

    'quiz.pageTitle': 'Sınav daveti — Qurany Piroz',
    'quiz.metaDescription': '“Qurany Piroz — Allah\'ın Kitabı” uygulamasındaki çevrim içi Kur\'an sınavına davet.',
    'quiz.heading': 'Kur\'an sınavı daveti',
    'quiz.subtitle': 'Bir arkadaşınız sizi çevrim içi bir sınava davet etti. Bu bağlantı sizi doğrudan sınava götürür — kodu yazmanıza gerek yok.',
    'quiz.codeLabel': 'Sınav kodu',
    'quiz.openButton': 'Sınava katıl',
    'quiz.note': 'Not: Bir sınava yalnızca başlamadan önce katılabilirsiniz. Düzenleyen kişi sınavı çoktan başlattıysa ondan yeni bir kod isteyin.',
    'quiz.docTitle': 'Sınav daveti {code} — Qurany Piroz',
    'quiz.broken': 'Sınav kodu okunamadı. Bağlantı tam olarak kopyalanmamış olabilir.',

    'donations.pageTitle': 'Bağışlar — Qurany Piroz',
    'donations.metaDescription': '“Qurany Piroz — Allah\'ın Kitabı” uygulamasının bağış bölümü: kasa, etkin kampanyalar, bağışçılar ve giderler — canlı ve otomatik güncellenir.',
    'donations.logoAlt': 'Qurany Piroz logosu',
    'donations.back': '‹ Geri',
    'donations.heading': 'Bağışlar',
    'donations.loading': 'Yükleniyor…',
    'donations.currency': 'IQD',
    'donations.treasuryLabel': 'Uygulamanın mevcut kasası',
    'donations.description': 'Ayrıntılar',
    'donations.remaining': 'Kalan: {amount}',
    'donations.target': 'Hedef: {amount}',
    'donations.fromTreasury': 'Kasadan karşılanan: {amount}',
    'donations.howTitle': 'Nasıl bağış yapılır?',
    'donations.howBody': 'Tutarı, gösterilen numaraya FIB, Qi, Fastpay veya AsiaPay üzerinden gönderebilirsiniz. Bağış olarak kaydedilebilmesi için lütfen tutarı ve gönderme amacını da yazın.',
    'donations.donors': 'Bağışçılar',
    'donations.spontaneous': 'Gönüllü bağışlar',
    'donations.spontaneousEmpty': 'Bu ay için gönüllü bağış yok',
    'donations.monthLabel': 'Bir ay seçin',
    'donations.donorsTotals': 'Bağışçılar (toplamlarıyla birlikte)',
    'donations.noDonations': 'Bağış bulunamadı',
    'donations.total': 'Toplam',
    'donations.close': 'Kapat',
    'donations.expenses': 'Kasa giderleri',
    'donations.campaigns': 'Kampanyalar',
    'donations.status.active': 'Aktif',
    'donations.status.fulfilled': 'Tamamlandı',
    'donations.status.ended': 'Sona erdi',
    'donations.status.upcoming': 'Yaklaşan',
    'donations.copied': 'Numara kopyalandı.',
    'posters.name': 'Afiş {n}',
    'posters.download': 'İndir',
    'donations.posters': 'Bağış afişleri',
    'donations.postersBody': 'Bir afiş indirin, A3 veya A4 olarak yazdırın ve iş yerinize asın. Üzerindeki QR kod bu sayfayı açar. Afişler Kürtçedir.',
    'index.posters': 'Uygulamanın afişleri',
    'index.postersBody': 'Bir afiş indirin, yazdırın ve herkese açık bir yere asın. Üzerindeki QR kod bu sayfayı açar; insanlar uygulamayı buradan indirebilir. Afişler Kürtçedir.',
    'stickers.name': 'Çıkartma {n}',
    'index.stickers': 'Uygulamanın çıkartmaları',
    'index.stickersBody': 'Her dosya, tek bir çıkartmayla dolu bir A4 sayfasıdır. Yapışkanlı kâğıda yazdırın, çizgilerden kesin ve yapıştırın. Çıkartmalar Kürtçedir.',
    'donations.months': [
      'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
      'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
    ],
    'donations.monthYear': '{month} {year}'
  };

  // ---- Lookup -------------------------------------------------------------------------------

  var current = detect();

  // {year} is filled in everywhere without a caller having to pass it — every footer on the site
  // wants it and nothing else ever wants a different one. Any other placeholder that has no
  // matching parameter is left as written rather than blanked, so a missing one is visible in
  // testing instead of silently swallowed.
  function t(key, params) {
    var table = STRINGS[current];
    var value = table ? table[key] : undefined;
    // An external language's table may still be on its way (or have failed): its fallback
    // language first, then Kurdish.
    var fallback = LANGS[current].fallback;
    if (value === undefined && fallback && STRINGS[fallback]) value = STRINGS[fallback][key];
    if (value === undefined) value = STRINGS[DEFAULT_LANG][key];
    if (value === undefined) return key;
    if (typeof value !== 'string') return value;

    return value.replace(/\{(\w+)\}/g, function (whole, name) {
      if (params && params[name] !== undefined) return params[name];
      if (name === 'year') return new Date().getFullYear();
      return whole;
    });
  }

  // "٢٥٥" in Kurdish, "۲۵۵" in Urdu, "255" in English — the app itself writes numbers in the
  // reader's own numerals, and these pages are the same text in a different place.
  function digits(value) {
    var set = LANGS[current].digits;
    if (!set) return String(value);
    return String(value).replace(/[0-9]/g, function (d) { return set[Number(d)]; });
  }

  // ---- Applying it to a page ------------------------------------------------------------------
  //
  // Three attributes, so a page says what it wants translated without any of the strings above
  // having to know about the page:
  //
  //   data-i18n="key"                    replaces the element's text
  //   data-i18n-html="key"               replaces its markup, for strings with inline tags
  //   data-i18n-attr="alt:key;title:key" writes attributes — meta content, alt text, aria labels
  //
  // The Kurdish original stays in the markup underneath all three, so the page is complete
  // before this ever runs.

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  function apply(root) {
    var scope = root || document;

    each(scope.querySelectorAll('[data-i18n]'), function (element) {
      element.textContent = t(element.getAttribute('data-i18n'));
    });

    each(scope.querySelectorAll('[data-i18n-html]'), function (element) {
      element.innerHTML = t(element.getAttribute('data-i18n-html'));
    });

    each(scope.querySelectorAll('[data-i18n-attr]'), function (element) {
      element.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var colon = pair.indexOf(':');
        if (colon < 1) return;
        element.setAttribute(pair.slice(0, colon).trim(), t(pair.slice(colon + 1).trim()));
      });
    });

    renderSwitchers(scope);
    uncloak();
  }

  function applyDocumentLanguage() {
    var root = document.documentElement;
    root.setAttribute('lang', LANGS[current].tag || current);
    root.setAttribute('dir', LANGS[current].dir);
  }

  // ---- The languages kept in /i18n/ -----------------------------------------------------------
  //
  // Loaded the first time they are needed; each file calls QPI18n.register(code, table). Until
  // it arrives the page stays cloaked (see Start), so the reader never sees the wrong language
  // flash past; if it never arrives, the cloak's timer shows the fallback language instead.

  var loading = {};

  function loadTable(lang, done) {
    if (STRINGS[lang] || !LANGS[lang].external) {
      done();
      return;
    }
    (loading[lang] = loading[lang] || []).push(done);
    if (loading[lang].length > 1) return;
    var script = document.createElement('script');
    script.src = '/i18n/' + lang + '.js?v=' + VERSION;
    script.async = true;
    var finish = function () {
      var callbacks = loading[lang] || [];
      delete loading[lang];
      for (var i = 0; i < callbacks.length; i++) callbacks[i]();
    };
    script.onload = finish;
    script.onerror = finish;
    (document.head || document.documentElement).appendChild(script);
  }

  function register(lang, table) {
    if (!LANGS[lang]) return;
    STRINGS[lang] = table;
  }

  // ---- The switcher ---------------------------------------------------------------------------
  //
  // Rendered into any <div class="qp-lang-bar"> a page puts on itself, so placement stays each
  // page's own business — under the header on the donations page, above the logo everywhere
  // else — while the control itself is defined once.

  var SWITCHER_CSS = [
    '.qp-lang-bar { display: flex; justify-content: center; padding: 16px 20px 0; }',
    '.qp-lang-bar:empty { display: none; }',

    '.qp-lang-switch {',
    '  position: relative;',
    '  display: inline-flex;',
    '  align-items: center;',
    '  border-radius: 999px;',
    '  background: var(--surface, #FFFFFF);',
    '  border: 1px solid var(--border, rgba(29, 34, 49, 0.14));',
    '}',

    // A globe at the leading edge and a chevron at the trailing one, both drawn rather than
    // fetched, and both transparent to the pointer so the whole pill is the select's own
    // hit area. Logical inset properties, so they swap ends by themselves in English and
    // Turkish without a second rule.
    '.qp-lang-switch::before {',
    '  content: "🌐";',
    '  position: absolute;',
    '  inset-inline-start: 12px;',
    '  top: 50%;',
    '  transform: translateY(-50%);',
    '  font-size: 12px;',
    '  line-height: 1;',
    '  opacity: 0.75;',
    '  pointer-events: none;',
    '}',

    '.qp-lang-switch::after {',
    '  content: "";',
    '  position: absolute;',
    '  inset-inline-end: 14px;',
    '  top: 50%;',
    '  width: 6px;',
    '  height: 6px;',
    '  margin-top: -5px;',
    '  border-right: 2px solid var(--muted, #5B6272);',
    '  border-bottom: 2px solid var(--muted, #5B6272);',
    '  transform: rotate(45deg);',
    '  pointer-events: none;',
    '}',

    // A real <select>, not a custom popover: six languages is where a row of pills stops
    // fitting a phone, and the native control brings its own keyboard handling, its own
    // dismissal, and the system picker on iOS and Android — none of which a hand-built menu
    // gets right for free.
    '.qp-lang-select {',
    '  -webkit-appearance: none;',
    '  appearance: none;',
    '  margin: 0;',
    '  border: 0;',
    '  border-radius: 999px;',
    '  background: transparent;',
    '  color: var(--text, #1D2231);',
    '  font-family: inherit;',
    '  font-size: 13px;',
    '  font-weight: 600;',
    '  line-height: 1.5;',
    '  padding-block: 7px;',
    '  padding-inline-start: 32px;',
    '  padding-inline-end: 30px;',
    '  cursor: pointer;',
    '}',

    // Chrome and Firefox on Linux and Windows draw the open list on the page's own canvas,
    // which in dark mode is otherwise black text on black.
    '.qp-lang-select option {',
    '  background: var(--surface, #FFFFFF);',
    '  color: var(--text, #1D2231);',
    '}',

    '.qp-lang-select:focus-visible {',
    '  outline: 2px solid var(--brand, #A97D19);',
    '  outline-offset: 2px;',
    '}'
  ].join('\n');

  // Built once and then kept in step, rather than replaced on every language change: replacing
  // it would destroy the very <select> whose change event is being handled, and take the
  // reader's focus with it.
  var SWITCHER_OPTIONS = ORDER.map(function (code) {
    // lang= on each option so the system picker renders every name in a font that suits it.
    return '<option value="' + code + '" lang="' + (LANGS[code].tag || code) + '" dir="' + LANGS[code].dir + '">' + LANGS[code].label + '</option>';
  }).join('');

  function renderSwitchers(root) {
    var scope = root || document;

    each(scope.querySelectorAll('.qp-lang-bar'), function (bar) {
      var select = bar.querySelector('.qp-lang-select');
      if (!select) {
        bar.innerHTML = '<div class="qp-lang-switch">' +
          '<select class="qp-lang-select">' + SWITCHER_OPTIONS + '</select></div>';
        select = bar.querySelector('.qp-lang-select');
      }
      select.value = current;
      select.setAttribute('aria-label', t('common.langGroup'));
    });
  }

  // Delegated, so a bar that appears later — or is re-rendered by its page — is still wired.
  document.addEventListener('change', function (event) {
    var target = event.target;
    if (target && target.classList && target.classList.contains('qp-lang-select')) {
      setLang(target.value);
    }
  });

  function setLang(lang) {
    if (!LANGS[lang]) return;
    // A language kept in /i18n/ is fetched first; the page keeps its current language meanwhile.
    if (LANGS[lang].external && !STRINGS[lang]) {
      loadTable(lang, function () { setLang(lang); });
      return;
    }
    current = lang;
    QPI18n.lang = lang;
    QPI18n.dir = LANGS[lang].dir;

    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
      // Private browsing: the choice holds for this page, it just won't be remembered.
    }

    applyDocumentLanguage();
    loadArabicFont(lang);
    apply();

    // Everything that draws its own text from t() rather than from a data-i18n attribute — the
    // donations page's cards, the deep-link pages' verse reference — redraws on this.
    document.dispatchEvent(new CustomEvent('qp:langchange', { detail: { lang: lang } }));
  }

  // ---- Start ------------------------------------------------------------------------------------

  var head = document.head || document.documentElement;

  var style = document.createElement('style');
  style.textContent = SWITCHER_CSS;
  head.appendChild(style);

  applyDocumentLanguage();
  loadArabicFont(current);

  // Every page is authored in Kurdish, so a Kurdish reader is already looking at the finished
  // page and nothing needs hiding. Anyone else would otherwise see a frame or two of Kurdish
  // before apply() runs, which reads as a glitch — so the body is held back until then, with a
  // timer as the way out if the script somehow never gets that far.
  var cloak = null;
  if (current !== DEFAULT_LANG) {
    cloak = document.createElement('style');
    cloak.textContent = 'body { visibility: hidden; }';
    head.appendChild(cloak);
    window.setTimeout(function () {
      pending = false;
      uncloak();
    }, 2500);
  }

  // A language from /i18n/ is on its way. The page stays cloaked until it arrives; then it is
  // translated, and everything a page drew from t() in the meantime is redrawn.
  var pending = Boolean(LANGS[current].external && !STRINGS[current]);
  if (pending) {
    loadTable(current, function () {
      pending = false;
      var redraw = function () {
        apply();
        document.dispatchEvent(new CustomEvent('qp:langchange', { detail: { lang: current } }));
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', redraw);
      else redraw();
    });
  }

  function uncloak() {
    // Still waiting for the language's table: stay hidden (the timer has the last word).
    if (!cloak || pending) return;
    if (cloak.parentNode) cloak.parentNode.removeChild(cloak);
    cloak = null;
  }

  var QPI18n = window.QPI18n = {
    lang: current,
    dir: LANGS[current].dir,
    languages: ORDER,
    t: t,
    digits: digits,
    apply: apply,
    set: setLang,
    register: register,

    /// Month names for the donations page's month picker, in the current language.
    months: function () {
      return t('donations.months');
    },

    /// Registers `fn` to run on every language change — what a page uses when its own content
    /// is built in JavaScript rather than marked up with data-i18n attributes. It fires after
    /// the data-i18n pass, so a page can overwrite something that pass just wrote.
    onChange: function (fn) {
      document.addEventListener('qp:langchange', fn);
      return fn;
    }
  };

  // The pages load this from <head>, so the body they translate does not exist yet. Scripts at
  // the end of a page run before this fires, which is what lets markup they build out of
  // data-i18n attributes be picked up here along with everything else.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(); });
  } else {
    apply();
  }
})();

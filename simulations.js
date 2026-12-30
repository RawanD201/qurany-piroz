// The Quranic 3D simulations offered on the home page, in the order of the accounts they tell.
// Each is a separate project built into /3d/<id>/ by scripts/sync-3d-simulations.mjs, which also
// reads this list to know which ones to build.
//
// The simulations themselves are in three languages: English, Central Kurdish (the Hevi
// translation of the verses) and Arabic (with al-Tafsir al-Muyassar; the stories of Abraham
// and Moses have the verses alone). `title` holds each name in those three; `ref` is the main
// passage as [surah, first verse, last verse]; `group` is the part of the sheet it is shown in.
(function () {
  'use strict';

  // Eleven, five and five: the sheet shows five to a row on a computer, and six and five where
  // there are eleven, so each group fills its rows.
  window.QPSimulationGroups = [
    { key: 'peoples', title: { en: 'Prophets and past peoples', ckb: 'پێغەمبەران و قەومەکان', ar: 'الأنبياء والأقوام السابقة' } },
    { key: 'signs', title: { en: 'Signs and parables', ckb: 'نیشانە و نموونەکان', ar: 'آيات وأمثال' } },
    { key: 'muhammad', title: { en: 'The life of the Prophet Muhammad', ckb: 'ژیانی پێغەمبەر موحەممەد (د.خ)', ar: 'من السيرة النبوية' } },
  ];

  // Makkah about 600 CE and Madinah about 622 and 630 CE are places to walk about in, not accounts. Each has
  // a button of its own beside the Haram at the top of the sheet (their words are in i18n.js), and
  // they are listed here for the sync script.
  window.QPPlaces = [{ id: 'makkah-sixth-century' }, { id: 'madinah-yathrib' }];

  // The older Crossing of the Sea has no card, since the story of Moses tells it anew. Its page
  // stays, because articles in /disputes/ link to it; it is listed here for the sync script.
  window.QPUnlisted = [{ id: 'crossing-of-the-sea' }];

  window.QPSimulations = [
    { id: 'noahs-flood', group: 'peoples', ref: [11, 25, 49], title: { en: 'The Flood of Noah', ckb: 'تۆفانەکەی نوح', ar: 'طوفان نوح' } },
    { id: 'people-of-ad-and-devastating-wind', group: 'peoples', ref: [46, 21, 25], title: { en: 'The People of ʿĀd', ckb: 'قەومی عاد', ar: 'قوم عاد' } },
    { id: 'thamud-and-the-she-camel', group: 'peoples', ref: [7, 73, 79], title: { en: 'Thamud and the She-Camel', ckb: 'سەموود و وشترمێکە', ar: 'ثمود والناقة' } },
    { id: 'story-of-abraham', group: 'peoples', ref: [37, 83, 113], title: { en: 'The Story of Abraham', ckb: 'چیڕۆکی ئیبراهیم (د.خ)', ar: 'قصة إبراهيم' } },
    { id: 'people-of-lot', group: 'peoples', ref: [11, 69, 83], title: { en: 'The People of Lot', ckb: 'قەومی ڵوت', ar: 'قوم لوط' } },
    { id: 'josephs-journey', group: 'peoples', ref: [12, 4, 101], title: { en: 'Joseph’s Journey', ckb: 'گەشتی یوسف', ar: 'رحلة يوسف' } },
    { id: 'story-of-moses', group: 'peoples', ref: [28, 3, 43], title: { en: 'The Story of Moses', ckb: 'چیڕۆکی مووسا (د.خ)', ar: 'قصة موسى' } },
    { id: 'qarun-and-his-destruction', group: 'peoples', ref: [28, 76, 82], title: { en: 'Qarun', ckb: 'قاروون', ar: 'قارون' } },
    { id: 'david-and-goliath', group: 'peoples', ref: [2, 246, 251], title: { en: 'David and Goliath', ckb: 'داوود و جالووت', ar: 'داود وجالوت' } },
    { id: 'queen-of-sheba-and-solomon', group: 'peoples', ref: [27, 20, 44], title: { en: 'The Queen of Sheba', ckb: 'شاژنی شەبا', ar: 'ملكة سبأ' } },
    { id: 'jonah-in-the-darkness', group: 'peoples', ref: [37, 139, 148], title: { en: 'Jonah in the Darkness', ckb: 'یونس لەنێو تاریکییەکاندا', ar: 'يونس في الظلمات' } },
    { id: 'ruined-town-and-restoration', group: 'signs', ref: [2, 259, 259], title: { en: 'The Ruined Town', ckb: 'باژێڕە وێرانەکە', ar: 'القرية الخاوية' } },
    { id: 'companions-of-the-cave', group: 'signs', ref: [18, 9, 26], title: { en: 'Companions of the Cave', ckb: 'هاودەمانی ئەشکەوتەکە', ar: 'أصحاب الكهف' } },
    { id: 'owners-of-two-gardens', group: 'signs', ref: [18, 32, 44], title: { en: 'The Two Gardens', ckb: 'دوو باخەکە', ar: 'الجنتان' } },
    { id: 'house-of-the-spider', group: 'signs', ref: [29, 41, 41], title: { en: 'The Spider’s House', ckb: 'ماڵی جاڵجاڵۆکە', ar: 'بيت العنكبوت' } },
    { id: 'army-of-the-elephant', group: 'signs', ref: [105, 1, 5], title: { en: 'The Army of the Elephant', ckb: 'سوپای فیل', ar: 'جيش الفيل' } },
    { id: 'night-journey-al-isra', group: 'muhammad', ref: [17, 1, 1], title: { en: 'The Night Journey', ckb: 'شەوڕەوی', ar: 'الإسراء' } },
    { id: 'battle-of-badr', group: 'muhammad', ref: [8, 5, 19], title: { en: 'The Battle of Badr', ckb: 'جەنگی بەدر', ar: 'غزوة بدر' } },
    { id: 'battle-of-uhud', group: 'muhammad', ref: [3, 121, 180], title: { en: 'Uhud', ckb: 'ئوحود', ar: 'أُحد' } },
    { id: 'battle-of-the-trench', group: 'muhammad', ref: [33, 9, 27], title: { en: 'The Battle of the Trench', ckb: 'جەنگی خەندەق', ar: 'غزوة الخندق' } },
    { id: 'hudaybiyyah-treaty-and-pledge', group: 'muhammad', ref: [48, 1, 29], title: { en: 'Hudaybiyyah', ckb: 'حودەیبیە', ar: 'الحديبية' } },
  ];
})();

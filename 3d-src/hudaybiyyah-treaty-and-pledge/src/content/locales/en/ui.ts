/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale (e.g. Kurdish) by translating the values of this object
 * (see src/content/i18n.ts and src/content/locales/index.ts).
 */
export const uiEn = {
  'app.title': 'Hudaybiyyah — The Treaty and the Pledge',
  'app.shortTitle': 'Hudaybiyyah',
  'app.viewport': '3D view of the scene',
  'app.subtitle': 'A Quranic 3D experience of the journey, the pledge under the tree and the treaty of al-Hudaybiyyah (6 AH), following Surat al-Fath (48:1–29)',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping the valley…',
  'loading.camp': 'Pitching the camp…',
  'loading.people': 'Gathering the travellers…',
  'loading.sky': 'Preparing the sky…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Follow the believers’ journey towards Makkah for ‘umrah, their halt at al-Hudaybiyyah, the envoys, the pledge beneath the tree, the writing of the treaty and its aftermath — or walk the valley freely. Every verse can be read in Arabic with an English translation, and every reported detail is cited.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'Each statement is labelled: Quranic text (with verse references), reports from hadith and history (with citations), scholarly interpretation, or artistic reconstruction.',
  'intro.notice2':
    'The Prophet ﷺ is not depicted. A soft, abstract light only marks where the reports place him in a scene; it is a symbol, and does not mean that he emitted light. Other people appear as faceless silhouettes.',
  'intro.notice3':
    'The landscape, the camp, the tree, the meeting place and the staging are reconstructions, not archaeological replicas. No words of the treaty are invented, and no dialogue is presented as a recording.',
  'intro.guided': 'Begin the guided account',
  'intro.guidedHint': '10 chapters with narration, verses and sources',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk the valley, the camp and the tree',
  'intro.sound': 'Sound',
  'intro.soundHint': 'Natural sounds only — no music or voices. You can mute at any time.',
  'intro.quality': 'Graphics: {level}',

  'common.close': 'Close',
  'common.back': 'Back',
  'common.on': 'On',
  'common.off': 'Off',
  'common.returnToWebsite': 'Return to the website',

  'hud.menu': 'Menu',
  'hud.verses': 'Verses',
  'hud.chapters': 'Chapters',
  'hud.places': 'Places',
  'hud.settings': 'Settings',
  'hud.help': 'Help',
  'hud.mute': 'Mute sound',
  'hud.unmute': 'Turn sound on',
  'hud.guidedMode': 'Guided account',
  'hud.freeMode': 'Free exploration',
  'hud.chapterOf': 'Chapter {n} of {total}',

  'guided.previous': 'Previous chapter',
  'guided.pause': 'Pause',
  'guided.resume': 'Resume',
  'guided.replay': 'Replay chapter',
  'guided.next': 'Next chapter',
  'guided.exploreHere': 'Explore from here',
  'guided.exit': 'Exit guided mode',
  'guided.autoNext': 'Next chapter in {s} s',
  'guided.paused': 'Paused',
  'guided.speed': 'Playback speed',
  'guided.narrator': 'Narrator',
  'guided.references': 'References',
  'guided.sources': 'Sources',
  'guided.hideText': 'Hide the narration text',
  'guided.showText': 'Show the narration text',

  'free.viewpoints': 'Viewpoints',
  'free.scenes': 'Scenes',
  'free.scenesHint': 'Show the valley at a moment of the account. Nothing has to be completed — explore at your own pace.',
  'free.startGuided': 'Guided account',
  'free.inspect': 'Inspect: {name}',
  'free.scene': 'Scene: {name}',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this experience',
  'info.sources': 'Quran, reports, interpretation and reconstruction',
  'info.openVerses': 'Read the verses',
  'info.related': 'See also',
  'info.legend': 'How statements are labelled',
  'info.cited': 'Cited sources',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'Surat al-Fath (48:1–29)',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, source:',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'The whole surah',
  'verses.ayah': 'Verse {key}',
  'verses.section': 'Verses {range}',
  'verses.tafsirLabel': 'Explanation (tafsir):',
  'verses.basmala': 'The basmalah that opens the surah (not counted as a verse of Surat al-Fath)',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided account',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About & sources',
  'pause.terms': 'The terms of the treaty (with sources)',

  'chapters.title': 'Chapters',
  'chapters.current': 'Current chapter',

  'places.title': 'Places, people & notes',
  'places.hint': 'Select an entry to read about it. In the 3D view, glowing markers, tents, the tree, people, camels and the light can be clicked or tapped.',

  'settings.title': 'Settings',
  'settings.graphics': 'Graphics',
  'settings.quality': 'Quality',
  'settings.quality.auto': 'Automatic ({level})',
  'settings.quality.low': 'Low',
  'settings.quality.medium': 'Medium',
  'settings.quality.high': 'High',
  'settings.qualityNote': 'Changing the quality level reloads the 3D scene.',
  'settings.resolution': 'Resolution',
  'settings.adaptive': 'Lower resolution automatically when slow',
  'settings.shadows': 'Shadows',
  'settings.sound': 'Sound',
  'settings.master': 'Master volume',
  'settings.ambience': 'Environment',
  'settings.effects': 'Effects',
  'settings.muted': 'Mute all sound',
  'settings.accessibility': 'Accessibility & reading',
  'settings.reducedMotion': 'Reduce motion (gentler camera, fewer camera moves)',
  'settings.largeText': 'Larger text',
  'settings.showArabic': 'Show Arabic text with key verses',
  'settings.narrationVoice': 'Read the narration aloud (device voice; narrator only)',
  'settings.autoAdvance': 'Continue to the next chapter automatically',
  'settings.controls': 'Controls',
  'settings.language': 'Language',
  'settings.languageNote': 'Changing the language reloads the page and starts the experience again.',

  'help.title': 'Controls & help',
  'help.desktop': 'Keyboard and mouse',
  'help.desktop.inspect': 'Click a marker, a tent, the tree, a person or the light — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker, the tree, a person or the light — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verses · C — chapters · M — mute · H — help',
  'help.guided':
    'In the guided account the camera is directed for you. You can pause, replay or skip any chapter, or choose “Explore from here” to walk freely at that moment. Esc or the menu always returns control to you.',
  'help.respect':
    'Out of respect, the Prophet ﷺ is not depicted, people are faceless silhouettes, and the sacrifice is not shown. Sounds are natural only; there is no music and no voice.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'Surat al-Fath (48:1–29) is the primary source. Details the Quran does not give — the route, the envoys, the terms, the order of events — come from hadith collections and the sirah, and are cited where they appear. Narration summarises in plain words; it is not a translation, and it does not invent speech.',
  'about.quran': 'The Quran',
  'about.reports': 'Hadith and historical sources',
  'about.reportsNote':
    'Hadith numbers follow the standard numbering (as on sunnah.com). Summaries paraphrase the reports. Where the reports differ — on numbers, on the wording of the pledge, on the occasion of 48:24 — the experience says so.',
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The terrain and hills; the camp, its tents and baggage; the pit’s appearance; the tree’s form and place; the meeting shade and seating; the route and the road; the number, clothing and movements of people and animals; the times of day other than the night journey home (Bukhari 4177); the light that marks the Prophet ﷺ; and all sounds. Nothing here is an archaeological replica.',
  'about.respect': 'Respect',
  'about.respectText':
    'The Prophet ﷺ is never depicted; his presence is only marked by an abstract light, which does not mean that he emitted light. No dialogue is invented, there is no voice acting, and no part of the treaty’s wording is reconstructed. An optional device voice can read the narrator’s text aloud.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'All 3D models, textures and sounds are generated in code for this project. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1).',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics. Settings are stored only in this browser, if storage is available. Source links open sunnah.com in a new tab.',

  'complete.title': 'The treaty and the pledge',
  'complete.text':
    'You have followed the account from the journey for ‘umrah to the promise fulfilled. The surah calls it “a signal victory” (48:1). You can explore the valley freely, review the surah, or read the notes on the terms and on what followed.',
  'complete.review': 'Read Surat al-Fath',
  'complete.pledge': 'Watch the pledge again',
  'complete.terms': 'The terms of the treaty',
  'complete.restart': 'Restart the experience',
  'complete.free': 'Explore the valley',

  'error.webglTitle': 'This device cannot show the 3D scene',
  'error.webglText':
    'The experience needs WebGL 2, which is not available here or has been disabled. Please try a recent version of Safari, Chrome, Edge or Firefox, or turn on hardware acceleration.',
  'error.contextLostTitle': 'The graphics were interrupted',
  'error.contextLostText': 'The device paused the 3D graphics (this can happen when memory is low). Reload the page to continue.',
  'error.genericTitle': 'Something went wrong',
  'error.genericText': 'The experience could not continue. Reloading the page usually helps.',
  'error.reload': 'Reload',

  'toast.muted': 'Sound off',
  'toast.unmuted': 'Sound on',
  'toast.moved': 'You were moved to open ground',

  /** Read aloud in place of ﷺ by the optional narration voice. */
  'speech.salutation': ', peace be upon him,',
} as const;

export type UiKey = keyof typeof uiEn;

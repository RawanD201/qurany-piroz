/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale (e.g. Kurdish) by translating the values of this object
 * (see src/content/i18n.ts and src/content/locales/index.ts).
 */
export const uiEn = {
  'app.title': 'Talut, Jalut and Dawud: A Quranic Account',
  'app.shortTitle': 'David and Goliath',
  'app.viewport': '3D view of the scene',
  'app.subtitle': 'An interactive reflection on Surah Al-Baqarah 2:246–251 — Talut’s army, the river, Jalut and Dawud (David and Goliath)',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping the land and the river…',
  'loading.settlement': 'Building the settlement and the camps…',
  'loading.people': 'Gathering the people and the armies…',
  'loading.effects': 'Preparing the sky and the light…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Follow the account in Surah Al-Baqarah: the request for a king, the appointment of Talut, the test at the river, the encounter with Jalut’s hosts, and the victory granted by Allah — then explore the settlement, the camps, the river, the field and its aftermath, and read every verse in Arabic with an English translation.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'The account follows Quran 2:246–251, shown in Arabic with a sourced English translation and clickable references. Everything else — the places, the people, the armies, their numbers, clothing and equipment, the times of day and every scene’s staging — is an artistic reconstruction and is labelled as such.',
  'intro.notice2':
    'Prophets and angels are not depicted. The prophet of 2:246 and Dawud (David) are represented only by a soft light — a symbolic convention, not a claim that they shone. Other people appear as faceless silhouettes.',
  'intro.notice3':
    'Quran 2:251 says that Dawud killed Jalut (Goliath) but not how. The familiar sling and stone come from the Bible (1 Samuel 17); they are hidden by default and, if you switch them on, always labelled as a traditional depiction.',
  'intro.notice4':
    'The encounter is shown at a distance, without combat or injury. There is no playable fighting and no score.',
  'intro.guided': 'Begin the guided account',
  'intro.guidedHint': '6 parts · 10 chapters with narration and verses',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk the settlement, camps, river and field',
  'intro.sound': 'Sound begins when you start. Headphones are recommended.',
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
  'hud.partOf': 'Part {n} of 6',

  'guided.previous': 'Previous chapter',
  'guided.pause': 'Pause',
  'guided.resume': 'Resume',
  'guided.replay': 'Replay chapter',
  'guided.next': 'Next chapter',
  'guided.exploreHere': 'Explore from here',
  'guided.exit': 'Exit guided mode',
  'guided.autoNext': 'Next chapter in {s} s',
  'guided.continue': 'Continue',
  'guided.paused': 'Paused',
  'guided.speed': 'Playback speed',
  'guided.narrator': 'Narrator',
  'guided.references': 'References',
  'guided.hideText': 'Hide the narration text',
  'guided.showText': 'Show the narration text',
  'guided.traditionalOn': 'Traditional depiction: on',
  'guided.traditionalOff': 'Traditional depiction: off',

  'free.viewpoints': 'Viewpoints',
  'free.moment': 'Moment',
  'free.momentTitle': 'Choose a moment to explore',
  'free.momentHint': 'Each moment places the people and armies as they are at that point of the account. Places stay the same.',
  'free.watchConfrontation': 'Watch Dawud and Jalut',
  'free.startGuided': 'Guided account',
  'free.inspect': 'Inspect: {name}',

  'caption.label': 'About what you see',
  'caption.why': 'Why?',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this experience',
  'info.sources': 'What the Quran says, interpretations, later sources and reconstruction',
  'info.openVerses': 'Read the verses',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'The Quranic passages',
  'verses.primary': 'Primary passage',
  'verses.supporting': 'Other verses about Dawud',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, source:',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. Pickthall renders Talut, Jalut and Dawud as “Saul”, “Goliath” and “David”. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.arabicShort': 'Tanzil Quran Text (Uthmani)',
  'verses.allPassages': 'All passages',
  'verses.ayah': 'Verse {key}',
  'verses.tafsirLabel': 'Explanation (tafsir):',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided account',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About & sources',
  'pause.comparison': 'The Quran and later accounts: what differs',

  'chapters.title': 'Chapters',
  'chapters.current': 'Current chapter',

  'places.title': 'Places, people & objects',
  'places.hint': 'Select an entry to read about it. In the 3D view, glowing markers, buildings, tents, people, the lights and the ark can be clicked or tapped.',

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
  'settings.depiction': 'Depiction',
  'settings.traditional': 'Show the traditional depiction from 1 Samuel 17 (a sling and stone; Jalut’s great height) — always labelled, not stated in the Quran',
  'settings.accessibility': 'Accessibility & reading',
  'settings.reducedMotion': 'Reduce motion (gentler camera, fewer effects)',
  'settings.largeText': 'Larger text',
  'settings.showArabic': 'Show Arabic text with key verses',
  'settings.narrationVoice': 'Read the narration aloud (device voice; narrator only)',
  'settings.autoAdvance': 'Continue to the next chapter automatically',
  'settings.controls': 'Controls',
  'settings.language': 'Language',
  'settings.languageNote': 'Changing the language reloads the page and starts the experience again.',

  'help.title': 'Controls & help',
  'help.desktop': 'Keyboard and mouse',
  'help.desktop.inspect': 'Click a marker, building, tent, person or light — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker, person, light or building — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verses · C — chapters · M — mute · H — help',
  'help.guided':
    'In the guided account the camera is directed for you. You can pause, replay or skip any chapter, or choose “Explore from here” to walk freely at that moment. Esc or the menu always returns control to you. In free exploration, “Moment” changes where the people and armies are.',
  'help.respect':
    'Out of respect, prophets and angels are not depicted, and the encounter is shown from a distance without combat or injury. There is no music and no voice acting; natural sounds only.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'Quran 2:246–251 is the primary source. Each statement is labelled as a Quranic statement (with references), an interpretation, a later source or tradition, or an artistic reconstruction. Narration summarises the verses in plain words and points to them; it is not a translation. Where the Quran reports speech, the verse itself is quoted from the translation — no dialogue is invented for anyone.',
  'about.sources': 'Sources',
  'about.sourceArabic': 'Tanzil Quran Text (Uthmani) (1.1) — Creative Commons Attribution 3.0 (verbatim copies only; changing the text is not allowed).',
  'about.sourceTranslation':
    'Mohammed Marmaduke William Pickthall, The Meaning of the Glorious Koran (1930) — The 1930 translation is in the public domain in the United States (published 1930) and in countries whose copyright term is the author’s life plus 70 years or less (the translator died in 1936). The digitised text is distributed by the Tanzil Project for non-commercial use.',
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The landscape and its places (the settlement, the camps, the river, the ford, the field); every building and tent; the number, clothing and equipment of the people and soldiers; the ark’s appearance; the times of day; the routes, formations and timing of every scene; the lights that stand for the prophet, for Dawud and for the angels bearing the ark; and all sounds.',
  'about.names': 'Names',
  'about.namesText':
    'The Quran names Talut, Jalut and Dawud. Pickthall’s translation (like many English translations) renders them Saul, Goliath and David, following the biblical names. The prophet in 2:246 is not named in the Quran; later tradition identifies him with Samuel. The Quran names no place, river or people for Jalut’s hosts.',
  'about.traditional': 'The traditional depiction',
  'about.traditionalText':
    'Quran 2:251 says “David slew Goliath” and nothing about how. The well-known sling and stone, and Goliath’s great height, come from 1 Samuel 17. You may switch on that traditional depiction in Settings; it is then shown with a label every time it appears.',
  'about.respect': 'Respect',
  'about.respectText':
    'Prophets and angels are not depicted, no face is shown, no dialogue is invented, and there is no music or voice acting. The encounter is shown from afar without combat, wounds or blood; there is no playable fighting or scoring. An optional device voice can read the narrator’s text aloud.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'All 3D models, textures and sounds are generated in code for this project. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1). No other assets are used.',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics, and no network requests after loading. Settings are stored only in this browser, if storage is available.',

  'complete.title': 'The account of Talut, Jalut and Dawud',
  'complete.text':
    'You have followed the account from the request for a king to the victory granted by Allah. The passage closes: “These are the portents of Allah which We recite unto thee (Muhammad) with truth” (2:252). You can explore any moment freely or review the verses.',
  'complete.review': 'Review the Quranic passages',
  'complete.replay': 'Watch Dawud and Jalut again',
  'complete.restart': 'Restart the experience',
  'complete.free': 'Explore freely',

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
  'toast.moment': 'Now showing: {name}',
  'toast.traditionalOn': 'Traditional depiction on — it will always be labelled',
  'toast.traditionalOff': 'Traditional depiction off — Quranic account only',
} as const;

export type UiKey = keyof typeof uiEn;

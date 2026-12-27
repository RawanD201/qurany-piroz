/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale (e.g. Kurdish) by translating the values of this object
 * (see src/content/i18n.ts and src/content/locales/index.ts).
 */
export const uiEn = {
  'app.title': 'The Army of the Elephant',
  'app.shortTitle': 'The Army of the Elephant',
  'app.subtitle': 'An interactive reflection on Surah Al-Fil (Quran 105:1–5)',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping the valleys…',
  'loading.township': 'Raising the House and the dwellings…',
  'loading.people': 'Gathering the army…',
  'loading.effects': 'Preparing the sky and the birds…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Explore a reconstructed valley of Makkah around the Sacred House, follow the approach of the army with its elephants, the birds in flocks and the stones of baked clay, and read every verse in Arabic with an English translation.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'Surah Al-Fil is the primary source. Its verses are shown in Arabic with a sourced English translation and references. Everything else — the landscape, the House’s appearance, the army, the birds, the timing and every visual effect — is an artistic reconstruction and is labelled as such.',
  'intro.notice2':
    'The surah does not name the army or its leader. Identifying it with the expedition of Abraha in the “Year of the Elephant” is a traditional historical account, not part of the Quranic text; it is always labelled as tradition.',
  'intro.notice3': 'Numbers of soldiers, elephants and birds, the kind of bird and the form of the stones are not known and are shown only as reconstructions.',
  'intro.notice4':
    'The Prophet is not depicted, and people appear only as distant, faceless silhouettes. The Sacred House is shown with restraint and cannot be damaged or altered. The army’s end is shown from a distance, without graphic detail.',
  'intro.guided': 'Begin the guided account',
  'intro.guidedHint': '7 chapters with narration and verses',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk the valley before and after the event',
  'intro.sound': 'Sound is off until you start, and is never loud. Mute (M) and volume are in the menu.',
  'intro.quality': 'Graphics: {level}',

  'common.close': 'Close',
  'common.back': 'Back',
  'common.on': 'On',
  'common.off': 'Off',
  'common.returnToWebsite': 'Return to the website',

  'hud.menu': 'Menu',
  'hud.verses': 'Verses',
  'hud.surah': 'Surah Al-Fil',
  'hud.chapters': 'Chapters',
  'hud.places': 'Places',
  'hud.settings': 'Settings',
  'hud.help': 'Help',
  'hud.mute': 'Mute sound',
  'hud.unmute': 'Turn sound on',
  'hud.volume': 'Volume',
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
  'guided.continue': 'Continue',
  'guided.paused': 'Paused',
  'guided.speed': 'Playback speed',
  'guided.narrator': 'Narrator',
  'guided.references': 'References',
  'guided.hideText': 'Hide the narration text',
  'guided.showText': 'Show the narration text',

  'free.viewpoints': 'Viewpoints',
  'free.showAftermath': 'Show the aftermath',
  'free.showTownship': 'Show the time before',
  'free.watchDestruction': 'Watch the birds and the stones',
  'free.startGuided': 'Guided account',
  'free.aftermathOnly': 'This viewpoint is part of the aftermath. Choose “Show the aftermath” first.',
  'free.inspect': 'Inspect: {name}',
  'free.stateIntact': 'Before the event: the army has halted in the valley',
  'free.stateAftermath': 'The aftermath',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this experience',
  'info.sources': 'What the Quran says, interpretation, traditional accounts and reconstruction',
  'info.openVerses': 'Read the verses',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'The Quranic passages',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, source:',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'All passages',
  'verses.ayah': 'Verse {key}',
  'verses.primary': 'Primary source',
  'verses.related': 'Related verses',
  'verses.tafsirLabel': 'Explanation (tafsir):',

  'surah.dialogTitle': 'Al-Fil (105) — The Elephant',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided account',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About & sources',
  'pause.identification': 'Abraha and the Year of the Elephant: the traditional account',

  'chapters.title': 'Chapters',
  'chapters.current': 'Current chapter',

  'places.title': 'Places & objects',
  'places.hint': 'Select a place to read about it. In the 3D view, markers, the House, dwellings, tents, the army, the elephants, the birds and the people can be clicked or tapped.',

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
  'help.desktop.inspect': 'Click a marker, the House, a building, the army, an elephant or the birds — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker or an object — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verses · C — chapters · M — mute · H — help',
  'help.guided':
    'In the guided account the camera is directed for you. You can pause, replay or skip any chapter, or choose “Explore from here” to walk freely at that moment. Use “Viewpoints” to jump across the valleys, and “Show the aftermath” to switch between the time before and after the event.',
  'help.respect':
    'Out of respect, the Prophet is not depicted, people appear only as distant faceless figures, and the Sacred House is shown plainly and cannot be damaged, entered or altered — there is nothing to attack or destroy in this experience. The end of the army is shown from a distance without graphic detail.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'Surah Al-Fil (105:1–5) is the primary source. Each statement is labelled as Quran (with references), interpretation, traditional account, or artistic reconstruction. Narration summarises the verses in plain words and always points to them; it is not a translation, and no dialogue is invented or attributed to the Quran.',
  'about.sources': 'Sources',
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The landscape and distances; the appearance and size of the House; the dwellings; the people; the army’s numbers, dress, formation, standards, camp and route; the number, size and harness of the elephants; the kind, number, size and flight of the birds; the size, form and fall of the stones; the times of day; the aftermath; and all sounds.',
  'about.identification': 'The traditional account',
  'about.identificationText':
    'The surah does not name the army. Later historical sources (such as Ibn Ishaq’s biography of the Prophet) identify it with the expedition of Abraha, the Abyssinian ruler of Yemen, in the year of the Prophet’s birth, known as the Year of the Elephant. Its date and many details are debated by historians. These claims are labelled as tradition throughout.',
  'about.respect': 'Respect',
  'about.respectText':
    'The Prophet is not depicted, no named person is represented, and no dialogue is invented. The Sacred House is shown plainly and is never damaged. There is no music or voice acting; an optional device voice can read the narrator’s text aloud.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'All 3D models, textures and sounds are generated in code for this project — no third-party models, images or recordings are used. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1). Quran text: Tanzil (CC BY 3.0, verbatim). Translation: Pickthall (1930, public domain).',
  'about.copy':
    'Like any web page, the files of this experience are delivered to your browser and can be inspected; they are not protected against copying.',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking, analytics or external services. Settings are stored only in this browser, if storage is available.',

  'complete.title': 'The army of the Elephant',
  'complete.text':
    'You have followed Surah Al-Fil from the Sacred House to the plain afterwards. Read the surah in full, explore the valley before and after the event, or watch the birds and the stones again.',
  'complete.review': 'Read Surah Al-Fil',
  'complete.replayDestruction': 'Watch the birds and the stones again',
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
  'toast.aftermath': 'Showing the aftermath',
  'toast.intact': 'Showing the time before the event',
} as const;

export type UiKey = keyof typeof uiEn;

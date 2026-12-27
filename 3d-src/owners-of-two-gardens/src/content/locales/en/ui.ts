/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale (e.g. Kurdish) by translating the values of this object
 * (see src/content/i18n.ts and src/content/locales/index.ts).
 */
export const uiEn = {
  'app.title': 'The Owners of the Two Gardens',
  'app.shortTitle': 'The Two Gardens',
  'app.subtitle': 'A Quranic 3D experience of the parable in Surah Al-Kahf (18:32–44)',

  'loading.title': 'Preparing the gardens',
  'loading.terrain': 'Shaping the land and the river…',
  'loading.gardens': 'Planting the vines and palms…',
  'loading.people': 'Placing the figures…',
  'loading.effects': 'Preparing the sky…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Walk through two flourishing gardens of grapes ringed with date palms, with tillage between them and a river running through their midst. Follow the Quranic parable of their owner’s pride, his companion’s reply and what became of the gardens — and read every verse in Arabic with an English translation.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'Verses are shown in Arabic with a sourced English translation and references. Everything else — the gardens’ layout, walls, trellises and channels, the landscape, the figures, the times of day and all effects — is an artistic reconstruction, and is labelled as such.',
  'intro.notice2':
    'The two men are shown only as symbolic, faceless figures. The Quran does not name them, or say where or when they lived, and none of this is claimed here.',
  'intro.notice3':
    'The Quran does not describe how the gardens were ruined. The gradual withering shown here is a restrained visualisation, not an account of how it happened.',
  'intro.notice4': 'The men’s words appear only as the Quran reports them; no dialogue is invented.',
  'intro.guided': 'Begin the guided account',
  'intro.guidedHint': '5 stages with narration and the verses',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk among the vines, palms and streams',
  'intro.sound': 'Sound begins when you start. Headphones are recommended.',
  'intro.quality': 'Graphics: {level}',

  'common.close': 'Close',
  'common.back': 'Back',
  'common.on': 'On',
  'common.off': 'Off',
  'common.returnToWebsite': 'Return to the website',

  'hud.menu': 'Menu',
  'hud.verses': 'Verses',
  'hud.chapters': 'Stages',
  'hud.places': 'Places',
  'hud.settings': 'Settings',
  'hud.help': 'Help',
  'hud.mute': 'Mute sound',
  'hud.unmute': 'Turn sound on',
  'hud.guidedMode': 'Guided account',
  'hud.freeMode': 'Free exploration',
  'hud.chapterOf': 'Stage {n} of {total}',
  'hud.timeline': 'Stages of the account',

  'guided.previous': 'Previous stage',
  'guided.pause': 'Pause',
  'guided.resume': 'Resume',
  'guided.replay': 'Replay stage',
  'guided.next': 'Next stage',
  'guided.exploreHere': 'Explore from here',
  'guided.exit': 'Exit guided mode',
  'guided.autoNext': 'Next stage in {s} s',
  'guided.paused': 'Paused',
  'guided.speed': 'Playback speed',
  'guided.narrator': 'Narrator',
  'guided.references': 'References',
  'guided.hideText': 'Hide the narration text',
  'guided.showText': 'Show the narration text',

  'speaker.owner': 'The owner of the gardens speaks — as the Quran reports',
  'speaker.companion': 'His companion replies — as the Quran reports',

  'free.viewpoints': 'Viewpoints',
  'free.showRuined': 'Show the ruined gardens',
  'free.showFlourishing': 'Show the flourishing gardens',
  'free.compare': 'Gardens',
  'free.compareFlourishing': 'Flourishing',
  'free.compareRuined': 'Ruined',
  'free.compareLabel': 'Gardens: from flourishing to ruined',
  'free.watchDestruction': 'Watch the destruction',
  'free.startGuided': 'Guided account',
  'free.inspect': 'Inspect: {name}',
  'free.stateFlourishing': 'The gardens flourishing',
  'free.stateRuined': 'The gardens ruined',
  'free.stateBetween': 'The gardens withering',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this experience',
  'info.sources': 'Quranic account, interpretation and reconstruction',
  'info.openVerses': 'Read the verses',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'The Quranic passage — Al-Kahf 18:28–46',
  'verses.passageNote': 'The parable is 18:32–44. The verses before (18:28–31) and after it (18:45–46) are included for context.',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, source:',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'The whole passage',
  'verses.ayah': 'Verse {key}',
  'verses.tafsirLabel': 'Explanation (tafsir):',
  'verses.parable': 'The parable',
  'verses.context': 'Context',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided account',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About & sources',
  'pause.identities': 'Who were the two men? A note',
  'pause.lesson': 'The lesson of the parable',

  'chapters.title': 'Stages of the account',
  'chapters.current': 'Current stage',

  'places.title': 'Places & objects',
  'places.hint': 'Select a place to read about it. In the 3D view, glowing markers, vines, palms, the river, walls and figures can be clicked or tapped.',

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
  'settings.reducedMotion': 'Reduce motion (gentler camera, fewer falling leaves)',
  'settings.largeText': 'Larger text',
  'settings.showArabic': 'Show Arabic text with key verses',
  'settings.narrationVoice': 'Read the narration aloud (device voice; narrator only)',
  'settings.autoAdvance': 'Continue to the next stage automatically',
  'settings.controls': 'Controls',
  'settings.language': 'Language',
  'settings.languageNote': 'Changing the language reloads the page and starts the experience again.',

  'help.title': 'Controls & help',
  'help.desktop': 'Keyboard and mouse',
  'help.desktop.inspect': 'Click a marker, a vine, a palm, the river or a figure — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker, plant or figure — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous stage · R — replay stage · V — verses · C — stages · M — mute · H — help',
  'help.guided':
    'In the guided account the camera is directed for you. You can pause, replay or skip any stage, jump to a stage from the timeline at the top, or choose “Explore from here” to walk freely at that moment. In free exploration, the Gardens slider compares the flourishing and the ruined gardens.',
  'help.respect':
    'The two men are shown as symbolic, faceless figures. Their words are shown only as verses of the Quran. The experience uses natural sounds only — no music or voices.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'The Quran is the primary source: Al-Kahf 18:32–44, with 18:28–31 and 18:45–46 for context. Each statement is labelled as Quranic account (with references), interpretation, or artistic reconstruction. The narration summarises the verses in plain words and always points to them; it is not a translation. Where the Quran reports speech, the verse itself is shown — no dialogue is invented.',
  'about.sources': 'Sources',
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The gardens’ location, size and layout; walls, gateways, trellises, the arbor, the irrigation channels, the bridge and the spring; the kind of grain in the tillage; the landscape; the figures, their clothing and gestures; the labourers; the times of day; how the ruin unfolds (withering, collapse, the water drying) and all sounds. The Quran does not describe any of these.',
  'about.identities': 'The two men',
  'about.identitiesText':
    'The Quran calls them ‘two men’ in a similitude (18:32). It does not name them or give their place or time. Later reports that identify them are not established and are not used.',
  'about.respect': 'Respect',
  'about.respectText':
    'No names, faces or invented speech are given to the men of the parable. There is no music or voice acting; an optional device voice can read the narrator’s text aloud.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'All 3D models, textures and sounds are generated in code for this project — no external models, photographs or recordings. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1). The code is bundled and minified, but anything sent to a browser can be inspected; no claim is made that it cannot be copied.',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics. Settings are stored only in this browser, if storage is available.',

  'complete.title': 'The parable of the two gardens',
  'complete.text':
    'You have followed the parable from the flourishing gardens to their ruin. The passage concludes: “In this case is protection only from Allah, the True” (18:44). You can compare the gardens freely, or read the whole passage again.',
  'complete.review': 'Read the whole passage',
  'complete.compare': 'Compare the gardens (free exploration)',
  'complete.replayDestruction': 'Watch the destruction again',
  'complete.restart': 'Restart the experience',
  'complete.free': 'Explore from here',

  'error.webglTitle': 'This device cannot show the 3D scene',
  'error.webglText':
    'The experience needs WebGL 2, which is not available here or has been disabled. Please try a recent version of Safari, Chrome, Edge or Firefox, or turn on hardware acceleration.',
  'error.contextLostTitle': 'The graphics were interrupted',
  'error.contextLostText': 'The device paused the 3D graphics (this can happen when memory is low). Reload the page to continue.',
  'error.genericTitle': 'Something went wrong',
  'error.genericText': 'The experience could not continue. Reloading the page usually helps.',
  'error.reload': 'Reload',
  'error.readText': 'You can still read the passage:',

  'toast.muted': 'Sound off',
  'toast.unmuted': 'Sound on',
  'toast.moved': 'You were moved to open ground',
  'toast.ruined': 'Showing the gardens ruined',
  'toast.flourishing': 'Showing the gardens flourishing',
} as const;

export type UiKey = keyof typeof uiEn;

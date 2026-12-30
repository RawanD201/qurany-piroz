/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale by translating the values of this object (see src/content/i18n.ts).
 */
export const uiEn = {
  'app.title': 'The Crossing of the Sea',
  'app.viewport': '3D view of the scene',
  'app.subtitle': 'An interactive reflection on the Quranic account of Moses and the parting of the sea',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping the land and the sea bed…',
  'loading.water': 'Filling the sea…',
  'loading.people': 'Gathering the travellers…',
  'loading.effects': 'Raising spray and mist…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Walk through an ancient landscape, watch the sea part, cross between the walls of water and follow the Quranic account of the escape of the Children of Israel from Pharaoh.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'Verses are shown from the Quran in Arabic with an English translation and references. Everything else — the landscape, the people, the shape and size of the water — is an artistic reconstruction, and is labelled as such.',
  'intro.notice2': 'Prophets are not depicted. People are shown without faces, and no one is singled out.',
  'intro.notice3': 'The exact place of the crossing is not known; this simulation does not claim to show it.',
  'intro.guided': 'Begin the guided journey',
  'intro.guidedHint': '10 short chapters with narration and verses',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk anywhere; part the sea when you are ready',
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
  'hud.guidedMode': 'Guided journey',
  'hud.freeMode': 'Free exploration',
  'hud.chapterOf': 'Chapter {n} of {total}',

  'guided.timeline': 'Timeline of the journey',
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
  'free.partSea': 'Part the sea',
  'free.parting': 'The sea is parting…',
  'free.calmSea': 'Calm the sea',
  'free.replayOpening': 'Replay the opening',
  'free.settling': 'The sea is settling…',
  'free.startGuided': 'Guided journey',
  'free.passageClosed': 'The passage can only be entered while the sea is parted. Choose “Part the sea” first.',
  'free.inspect': 'Inspect: {name}',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this experience',
  'info.sources': 'What the sources say, and what is reconstructed',
  'info.openVerses': 'Read the verses',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'The Quranic passages',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, tanzil.net',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'All passages',
  'verses.ayah': 'Verse {key}',
  'verses.tafsirLabel': 'Explanation:',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided journey',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About & sources',

  'chapters.title': 'Chapters',
  'chapters.current': 'Current chapter',

  'places.title': 'Places & objects',
  'places.hint': 'Select a place to read about it. In the 3D view, glowing markers and many objects can be clicked or tapped.',

  'settings.title': 'Settings',
  'settings.graphics': 'Graphics',
  'settings.quality': 'Quality',
  'settings.quality.auto': 'Automatic ({level})',
  'settings.quality.low': 'Low',
  'settings.quality.medium': 'Medium',
  'settings.quality.high': 'High',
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
  'help.desktop.inspect': 'Click a marker or object — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker or object — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verses · C — chapters · ← / → — five seconds back / on · M — mute · H — help',
  'help.guided':
    'In the guided journey the camera is directed for you. You can pause, replay or skip any chapter, or choose “Explore from here” to walk freely at that moment.',
  'help.respect':
    'Out of respect, prophets are not depicted, and the drowning of Pharaoh’s forces is not shown graphically. The experience uses natural sounds only.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'The Quran is the primary source. Each statement in the experience is labelled as a Quranic statement (with references), an interpretation, or an artistic reconstruction. Narration summarises the verses in plain words and always points to them; it is not a translation.',
  'about.sources': 'Sources',
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The location of the crossing, the landscape, the encampment, the city, the appearance and number of people, the width of the path, the height and behaviour of the water, the colours of the sky and all sounds are artistic choices. The Quran names the sea (al-baḥr, al-yamm) but these passages do not identify which sea it was.',
  'about.respect': 'Respect',
  'about.respectText':
    'Prophets are not depicted, no dialogue is invented for any figure, and there is no music or voice acting. An optional device voice can read the narrator’s text aloud.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'The 3D models, textures and sounds are generated in code for this project. The stars at night are real: each stands in its true place among the others, as bright as it really is (Yale Bright Star Catalogue; colours from SIMBAD, CDS, Strasbourg; the faintest from Gaia DR3). The Milky Way is drawn from its light as the Gaia space telescope measured it (ESA/Gaia/DPAC; maps by CDS, ODbL). The Quran gives no dates for these nights, so which stars stand in the sky is an artistic choice. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1).',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics. Settings are stored only in this browser, if storage is available.',

  'complete.title': 'The crossing',
  'complete.text':
    'You have followed the account from Pharaoh’s court to the far shore. The Quran presents it as a sign for those who reflect (26:67).',
  'complete.review': 'Review the Quranic passages',
  'complete.replayOpening': 'Replay the sea opening',
  'complete.restart': 'Restart the experience',
  'complete.free': 'Return to free exploration',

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
  'toast.qualityLowered': 'Resolution lowered to keep things smooth',
  'toast.moved': 'You were moved to safe ground',
} as const;

export type UiKey = keyof typeof uiEn;

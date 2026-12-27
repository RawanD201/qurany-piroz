/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale (e.g. Kurdish) by translating the values of this object
 * (see src/content/i18n.ts and src/content/locales/index.ts).
 */
export const uiEn = {
  'app.title': 'The Man Who Passed by a Ruined Town',
  'app.shortTitle': 'The Ruined Town',
  'app.viewport': '3D view of the scene',
  'app.subtitle': 'An interactive reflection on Quran 2:259 — a ruined town, a hundred years, and life given back',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping the land…',
  'loading.ruins': 'Laying out the ruins…',
  'loading.figures': 'Placing the traveller and his donkey…',
  'loading.effects': 'Preparing the sky…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Walk through the ruins of an abandoned town, then follow the account in Quran 2:259: a man who passed by and asked how Allah would give it life after its death, the hundred years, his food and drink, his donkey, and his acknowledgement. The verse is shown in Arabic with an English translation.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'The verse is shown in Arabic with a sourced English translation and a reference you can open. Everything else — the town, the landscape, the figures, the timing of scenes and all visual effects — is an artistic reconstruction and is labelled as such.',
  'intro.notice2':
    'The Quran does not name the man. He is shown only as a distant, faceless figure, without a name or an identity.',
  'intro.notice3':
    'The Quran does not name the town or say where it was. Later reports about who he was and which town it was are presented only as attributed traditions.',
  'intro.notice4':
    'The account includes a death and a restoration. Both are shown symbolically and gently: his death is not shown, and the donkey’s restoration is abstract, without anatomical detail.',
  'intro.guided': 'Begin the guided account',
  'intro.guidedHint': '8 chapters with narration and the verse',
  'intro.free': 'Explore the ruins',
  'intro.freeHint': 'Walk the town and its surroundings',
  'intro.sound': 'Sound begins when you start. It is quiet by design.',
  'intro.quality': 'Graphics: {level}',

  'common.close': 'Close',
  'common.back': 'Back',
  'common.on': 'On',
  'common.off': 'Off',
  'common.returnToWebsite': 'Return to the website',

  'hud.menu': 'Menu',
  'hud.verses': 'Verse',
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
  'guided.continue': 'Continue',
  'guided.paused': 'Paused',
  'guided.speed': 'Playback speed',
  'guided.narrator': 'Narrator',
  'guided.references': 'References',
  'guided.hideText': 'Hide the narration text',
  'guided.showText': 'Show the narration text',

  'free.viewpoints': 'Viewpoints',
  'free.scene': 'Moment',
  'free.sceneRuins': 'The ruins',
  'free.sceneHundred': 'After a hundred years',
  'free.sceneRestored': 'Life given back',
  'free.watchRestoration': 'Watch the restoration',
  'free.startGuided': 'Guided account',
  'free.inspect': 'Inspect: {name}',
  'free.stateRuins': 'The ruined town, before the traveller arrives',
  'free.stateHundred': 'A hundred years later (reconstruction)',
  'free.stateRestored': 'After the restoration (symbolic)',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',
  'keyverse.phraseOf': 'Part of {ref}',
  'keyverse.fullVerse': 'Read the full verse',
  'keyverse.external': 'Quran.com',
  'keyverse.externalTitle': 'Open {ref} on Quran.com (new tab)',

  'years.label': 'Years',
  'years.value': '{n}',

  'info.role': 'In this experience',
  'info.sources': 'From the Quran, interpretations, traditions and reconstruction',
  'info.openVerses': 'Read the verse',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'Quran 2:259 and related verses',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, source:',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'The verse and related verses',
  'verses.ayah': 'Verse {key}',
  'verses.primary': 'Primary source',
  'verses.context': 'Context (the verses before and after)',
  'verses.thematic': 'Related verse (the same words, of the earth)',
  'verses.external': 'Open on Quran.com',
  'verses.tafsirLabel': 'Explanation (tafsir):',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided account',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About & sources',
  'pause.identity': 'Who was he? Which town? (attributed traditions)',
  'pause.textVersion': 'Text version of the account',

  'chapters.title': 'Chapters',
  'chapters.current': 'Current chapter',

  'places.title': 'Places & objects',
  'places.hint':
    'Select an item to read about it. In the 3D view, gold markers show places and pale markers show moments of the account; the ruins, the man, the donkey and the food and drink can also be clicked or tapped.',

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
  'settings.reducedMotion': 'Reduce motion (no passing days and nights, gentler camera, fewer effects)',
  'settings.largeText': 'Larger text',
  'settings.showArabic': 'Show the Arabic text with each phrase of the verse',
  'settings.narrationVoice': 'Read the narration aloud (device voice; narrator only)',
  'settings.autoAdvance': 'Continue to the next chapter automatically',
  'settings.controls': 'Controls',
  'settings.language': 'Language',
  'settings.languageNote': 'Changing the language reloads the page and starts the experience again.',

  'help.title': 'Controls & help',
  'help.desktop': 'Keyboard and mouse',
  'help.desktop.inspect': 'Click a marker, a ruin, the man, the donkey or the food and drink — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker, a ruin, the man or the donkey — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verse · C — chapters · M — mute · H — help',
  'help.guided':
    'In the guided account the camera is directed for you. You can pause, replay or skip any chapter, or choose “Explore from here” to walk freely at that moment. Esc or the menu always returns control to you.',
  'help.respect':
    'Out of respect, the man is not named and is shown only as a faceless figure, his death is not shown, and the donkey’s restoration is shown as an abstract image. The experience uses quiet natural sounds only — no music and no voices.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'Quran 2:259 is the primary source. Every statement in the experience is labelled as from the Quran (with references), an interpretation, an attributed tradition, or a visual reconstruction. The narration summarises the verse in plain words and always points to it; it is not a translation. Where the verse reports speech, the verse itself is shown — no dialogue is invented.',
  'about.sources': 'Sources',
  'about.sourceArabic':
    'Tanzil Quran Text (Uthmani) (1.1) — Creative Commons Attribution 3.0 (verbatim copies only; changing the text is not allowed).',
  'about.sourceTranslation':
    "Mohammed Marmaduke William Pickthall, The Meaning of the Glorious Koran (1930) — The 1930 translation is in the public domain in the United States (published 1930) and in countries whose copyright term is the author's life plus 70 years or less (the translator died in 1936). The digitised text is distributed by the Tanzil Project for non-commercial use.",
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The town’s plan, buildings, wall and well; the landscape, the road, the fields and the trees; the man’s appearance and actions; the donkey’s appearance; what the food and drink were; the light and the times of day; the signs of passing years; the way the donkey’s restoration is shown; the land turning green at the end; and all sounds. The animation is an artistic visualisation, not a scientific or historical model.',
  'about.identity': 'Who was he? Which town?',
  'about.identityText':
    'The Quran names neither. Classical commentaries report several names for the man (most often ʿUzayr, also Armiyā) and most often identify the town with Jerusalem after its destruction. These are later reports and are labelled as such; this simulation does not name him or locate the town.',
  'about.respect': 'Respect',
  'about.respectText':
    'The man is shown only as a faceless figure at a distance, without a name. No dialogue is invented for him, and there is no music or voice acting. An optional device voice can read the narrator’s text aloud.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'All 3D models, textures and sounds are generated in code for this project. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1).',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics. Settings are stored only in this browser, if storage is available. Links to Quran.com open in a new tab.',

  'complete.title': 'The man who passed by a ruined town',
  'complete.text':
    'He asked how Allah would give a dead town life, and he was shown the answer in his own life, his food and drink, and his donkey, until he said: “I know now that Allah is Able to do all things” (2:259). You can explore the scene, watch the restoration again, or read the verse.',
  'complete.review': 'Read the verse and related verses',
  'complete.replayRestoration': 'Watch the restoration again',
  'complete.restart': 'Restart the experience',
  'complete.free': 'Explore the scene',

  'text.title': 'The account, as text',
  'text.intro':
    'A text version of the guided account: each chapter’s narration with the phrase of Quran 2:259 it follows, then the information about the places and objects. Statements are labelled as in the 3D experience.',
  'text.places': 'Places and objects',
  'text.verse': 'The verse',

  'error.webglTitle': 'This device cannot show the 3D scene',
  'error.webglText':
    'The experience needs WebGL 2, which is not available here or has been disabled. You can read the account as text instead, or try a recent version of Safari, Chrome, Edge or Firefox with hardware acceleration turned on.',
  'error.contextLostTitle': 'The graphics were interrupted',
  'error.contextLostText': 'The device paused the 3D graphics (this can happen when memory is low). Reload the page to continue, or read the account as text.',
  'error.genericTitle': 'Something went wrong',
  'error.genericText': 'The experience could not continue. Reloading the page usually helps.',
  'error.reload': 'Reload',
  'error.textVersion': 'Read the account as text',

  'toast.muted': 'Sound off',
  'toast.unmuted': 'Sound on',
  'toast.moved': 'You were moved to open ground',
  'toast.ruins': 'Showing the ruins',
  'toast.hundred': 'Showing the resting place after a hundred years',
  'toast.restored': 'Showing the scene after the restoration',
} as const;

export type UiKey = keyof typeof uiEn;

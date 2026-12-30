/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale (e.g. Kurdish) by translating the values of this object
 * (see src/content/i18n.ts and src/content/locales/index.ts).
 */
export const uiEn = {
  'app.title': 'The Battle of Uhud',
  'app.shortTitle': 'Uhud',
  'app.subtitle': 'A Quranic learning experience — Al ʿImran 3:121–180',
  'app.viewportLabel': '3D view of Mount Uhud and the plain before it',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping Mount Uhud and the plain…',
  'loading.settlements': 'Pitching the camp and building the quarters of Medina…',
  'loading.people': 'Placing the silhouettes…',
  'loading.effects': 'Preparing the sky…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Walk the land around Mount Uhud and follow the account of the battle as the Quran reflects on it in Surah Al ʿImran (3:121–180): the setting out, the positions, the changing circumstances, the trials that followed, and what the believers are asked to learn from it.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'Every text is labelled: Quran (Arabic and an English translation, with clickable references), Historical report (with its source), Interpretation (a commentator’s reading), or Reconstruction (made for this experience).',
  'intro.notice2':
    'The Prophet Muhammad ﷺ is never depicted. Where it helps to show where he is reported to have been, a soft, abstract light is used — a symbol only, not a claim that he emitted light. It can be hidden in Settings. Everyone else appears only as a faceless silhouette.',
  'intro.notice3':
    'This is not a combat game. The battle is shown from a distance as movement and dust; there is no fighting, no injury and nothing to win.',
  'intro.notice4':
    'Exact formations, distances, timings and numbers on screen are reconstructions. Where the sources give numbers, they are cited; figures on screen are representative.',
  'intro.guided': 'Begin the guided account',
  'intro.guidedHint': '10 chapters with narration, verses and sources',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk the plain, the hill and the gorge',
  'intro.sound': 'Sound begins when you start. It is quiet by design.',
  'intro.quality': 'Graphics: {level}',
  'intro.depiction': 'How the experience depicts people',

  'common.close': 'Close',
  'common.back': 'Back',
  'common.returnToWebsite': 'Return to the website',
  'common.openExternal': 'Open the source (new tab)',

  'hud.menu': 'Menu',
  'hud.verses': 'Verses',
  'hud.chapters': 'Chapters',
  'hud.places': 'Places',
  'hud.sources': 'Sources',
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
  'guided.references': 'References',
  'guided.hideText': 'Hide the narration text',
  'guided.showText': 'Show the narration text',
  'guided.figures': 'Each silhouette stands for about {n} people',

  'free.viewpoints': 'Viewpoints',
  'free.scenes': 'Moments',
  'free.scenesHint': 'Show one moment of the account around you while you walk. The guided account tells it in order.',
  'free.startGuided': 'Guided account',
  'free.inspect': 'Inspect: {name}',
  'free.scene': 'Showing: {name}',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this account',
  'info.sources': 'Quran, historical reports, interpretation and reconstruction',
  'info.openVerses': 'Read the verses',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'Al ʿImran 3:121–180',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, source:',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'The whole passage',
  'verses.ayah': 'Verse {key}',
  'verses.onQuranCom': 'Quran.com',
  'verses.onQuranComTitle': 'Open this verse on Quran.com (other translations, recitation) in a new tab',
  'verses.part': 'Verses {from}–{to}',
  'verses.tafsirLabel': 'Explanation (tafsir):',

  'sources.title': 'Sources',
  'sources.intro':
    'The Quran is the primary source. Historical reports come from the hadith collections, the earliest biography of the Prophet and a classical commentary that gathers the reports. Their wording is summarised in the experience; follow the links to read them in full.',
  'sources.kind.hadith': 'Hadith collections',
  'sources.kind.sira': 'Biography of the Prophet',
  'sources.kind.tafsir': 'Commentary on the Quran',
  'sources.kind.reference': 'Geography',
  'sources.quran': 'The Quran',
  'sources.quranText':
    'Arabic: Tanzil Quran Text (Uthmani, v1.1), CC BY 3.0, verbatim; cross-checked against Quran.com and AlQuran.cloud. English: M. M. Pickthall (1930), public domain.',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the guided account',
  'pause.exitGuided': 'Exit guided mode and explore',
  'pause.about': 'About this experience',

  'chapters.title': 'Chapters',

  'places.title': 'Places & groups',
  'places.hint': 'Select a place or group to read about it. In the 3D view, markers, the ground, the groups and the light can be clicked or tapped.',

  'scenes.title': 'Moments of the account',

  'settings.title': 'Settings',
  'settings.graphics': 'Graphics',
  'settings.quality': 'Quality',
  'settings.quality.auto': 'Automatic ({level})',
  'settings.quality.low': 'Low',
  'settings.quality.medium': 'Medium',
  'settings.quality.high': 'High',
  'settings.qualityNote': 'Changing the quality level reloads the 3D scene. Lower quality also uses fewer silhouettes (each stands for more people).',
  'settings.resolution': 'Resolution',
  'settings.adaptive': 'Lower resolution automatically when slow',
  'settings.shadows': 'Shadows',
  'settings.sound': 'Sound',
  'settings.master': 'Master volume',
  'settings.ambience': 'Environment',
  'settings.effects': 'Events',
  'settings.muted': 'Mute all sound',
  'settings.accessibility': 'Reading & accessibility',
  'settings.reducedMotion': 'Reduce motion (gentler camera, fewer effects)',
  'settings.largeText': 'Larger text',
  'settings.showArabic': 'Show Arabic text with key verses',
  'settings.symbolicLight': 'Show the symbolic light for the Prophet ﷺ',
  'settings.narrationVoice': 'Read the narration aloud (device voice; narrator only, never the verses)',
  'settings.autoAdvance': 'Continue to the next chapter automatically',
  'settings.controls': 'Controls',
  'settings.language': 'Language',
  'settings.languageNote': 'Changing the language reloads the page and starts the experience again.',

  'help.title': 'Controls & help',
  'help.desktop': 'Keyboard and mouse',
  'help.desktop.inspect': 'Click a marker, the ground, a group or the light — or press E / Enter — to read about it',
  'help.touch': 'Touch screens',
  'help.touch.inspect': 'Tap a marker, the ground or a group — read about it',
  'help.keys': 'Shortcuts',
  'help.keys.list': 'P — menu · Space — pause narration · N / B — next / previous chapter · R — replay chapter · V — verses · C — chapters · M — mute · H — help',
  'help.guided':
    'In the guided account the camera is directed for you. Pause, replay or skip any chapter, revisit any chapter from the list, or choose “Explore from here” to walk at that moment. In free exploration, “Moments” shows the forces as they were at different points of the account.',
  'help.respect':
    'Out of respect, the Prophet ﷺ is represented only by an abstract light, and nobody is shown with a face. The battle is shown at a distance, without fighting or injury.',

  'about.title': 'About this experience',
  'about.approach': 'Approach',
  'about.approachText':
    'The passage Al ʿImran 3:121–180 is the primary source; the experience follows the order in which commentators connect it with the events of Uhud. Narration summarises in plain words and always points to the verses or reports it relies on; it is not a translation. The Quran is quoted only verbatim. The Quran addresses the believers together and names several causes for what happened, so the experience does not reduce the outcome to any one person’s action.',
  'about.labels': 'Four kinds of statement',
  'about.reconstruction': 'What is reconstructed',
  'about.reconstructionText':
    'The land is that of the simulation “Madinah (Yathrib)”, in its true size: heights from SRTM (NASA, read through opentopodata.org), smoothed where the modern city has changed them; mountains, the bed of Qanāh and the places still known from OpenStreetMap (© OpenStreetMap contributors, ODbL); the quarters where scholars’ maps have them. Reconstructed are: the shape of the archers’ hill, which the measurements are too coarse to show, and the finer rocks; the positions and formations of the forces and the paths they take; the number of silhouettes (representative only); clothing, colours, tents, the standards and Medina’s houses, lanes and groves; the times of day the sources do not give; the dust; the stones at the resting place of the fallen; and all sounds.',
  'about.depiction': 'Depiction',
  'about.depictionText':
    'The Prophet Muhammad ﷺ is not depicted: a soft light without shape or features marks where he is reported to have been, as an artistic symbol only. No other prophet appears. Companions and opponents are faceless silhouettes; none is singled out or given words beyond what the sources report.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'All 3D models, textures and sounds are generated in code for this project. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1).',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics. Settings are stored only in this browser, if storage is available. Links to Quran.com and Sunnah.com open in a new tab.',

  'complete.title': 'The day of Uhud',
  'complete.text':
    'You have followed the account from the setting out to the march that followed. The passage closes by asking the believers to persevere, to be sincere and to remember that “Allah is Informed of what ye do” (3:180). Read the whole passage, revisit a chapter, or walk the land.',
  'complete.review': 'Read Al ʿImran 3:121–180',
  'complete.chapters': 'Revisit a chapter',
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
} as const;

export type UiKey = keyof typeof uiEn;

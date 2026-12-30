/**
 * English interface strings. Keys are shared by every locale; add a new
 * locale by translating the values of this object (see src/content/i18n.ts).
 */
export const uiEn = {
  'app.title': 'The Story of Moses',
  'app.viewport': '3D view of the scene',
  'app.subtitle': 'From the river to the end of his story, as the Quran tells it',

  'loading.title': 'Preparing the scene',
  'loading.terrain': 'Shaping the land…',
  'loading.water': 'Filling the sea…',
  'loading.people': 'Gathering the people…',
  'loading.effects': 'Raising spray and mist…',
  'loading.ready': 'Ready',

  'intro.lead':
    'Follow the story of Moses in 23 chapters: the child in the river, Madyan and the fire, Pharaoh and the magicians, the sea that parts, the forty nights, the calf, the cow, Qarun and the meeting of the two seas.',
  'intro.noticeTitle': 'Before you begin',
  'intro.notice1':
    'Everything told here comes from the Quran alone, and every chapter names its verses. What the Quran does not describe — the land, the buildings, the clothes, the shape of the water — is an artist’s picture.',
  'intro.notice2':
    'Moses is shown with a face full of light. The other prophets and the angels are not shown, and people are shown without faces.',
  'intro.notice3':
    'The Quran does not name the place of the crossing, the Pharaoh or the time; this simulation does not claim to show them.',
  'intro.guided': 'Begin the story',
  'intro.guidedHint': '23 chapters with narration and verses, about 27 minutes',
  'intro.free': 'Explore freely',
  'intro.freeHint': 'Walk by the sea; part it when you are ready',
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
  'hud.guidedMode': 'The story',
  'hud.freeMode': 'Free exploration',
  'hud.chapterOf': 'Chapter {n} of {total}',

  'guided.timeline': 'Timeline of the story',
  'guided.previous': 'Previous chapter',
  'guided.pause': 'Pause',
  'guided.resume': 'Resume',
  'guided.replay': 'Replay chapter',
  'guided.next': 'Next chapter',
  'guided.exploreHere': 'Explore from here',
  'guided.exit': 'Leave the story',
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
  'free.startGuided': 'The story',
  'free.passageClosed': 'The passage can only be entered while the sea is parted. Choose “Part the sea” first.',
  'free.inspect': 'Inspect: {name}',

  'keyverse.translation': 'Translation: M. M. Pickthall (1930)',

  'info.role': 'In this experience',
  'info.sources': 'What the Quran says, and what is an artist’s picture',
  'info.openVerses': 'Read the verses',
  'info.legend': 'How statements are labelled',

  'verses.title': 'Verses',
  'verses.passagesTitle': 'The Quranic passages',
  'verses.arabicSource': 'Arabic: Tanzil Quran Text (Uthmani), reproduced verbatim — CC BY 3.0, tanzil.net',
  'verses.translationSource':
    'English: M. M. Pickthall, The Meaning of the Glorious Koran (1930), public domain; digitised by the Tanzil Project. A translation conveys meaning and cannot replace the Arabic text.',
  'verses.allPassages': 'All passages',
  'verses.ayah': 'Verse {key}',

  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.restart': 'Restart the experience',
  'pause.startGuided': 'Start the story',
  'pause.exitGuided': 'Leave the story and explore',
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
    'In the story the camera is directed for you. You can pause, replay or skip any chapter, drag to look around, or choose “Explore from here” to walk freely at that moment.',
  'help.respect':
    'Moses is shown with a face full of light, without features or a voice. The other prophets and the angels are not shown, and the drowning of Pharaoh’s forces is not shown closely. Only natural sounds are used.',

  'about.title': 'About & sources',
  'about.approach': 'Approach',
  'about.approachText':
    'The Quran is the only source. No hadith, tafsir or historical report is used, and no name is given that the Quran does not give. The narration sums up the verses in plain words and always points to them; it is not a translation. The Quran does not tell of the death of Moses, so it is not told here. The Quran does not say when the cow, Qarun and the meeting of the two seas took place, so they stand after the journey.',
  'about.sources': 'Sources',
  'about.reconstruction': 'What is an artist’s picture',
  'about.reconstructionText':
    'The land, the city, the houses and tents, the look and number of people, the figure of Moses, the width of the path, the height and movement of the water, the colours of the sky and all sounds are artistic choices. Clothes and cloth are undyed. The Quran names the sea (al-baḥr, al-yamm), but does not say which sea it was.',
  'about.respect': 'Respect',
  'about.respectText':
    'Moses is shown as a figure whose face is only light. The other prophets, the angels and the servant of God whom Moses met are not shown. No words are invented for anyone, and there is no music or acting. The device voice, if you turn it on, reads only the narrator’s text.',
  'about.assets': 'Software and assets',
  'about.assetsText':
    'The 3D models, textures and sounds are generated in code for this project. The land of Madyan, the mount and the wilderness has the shape of real mountains (heights: Terrain Tiles on AWS Open Data, from NASA SRTM), but the Quran does not say where these places were. The stars at night are real: each stands in its true place among the others, as bright as it really is (Yale Bright Star Catalogue; colours from SIMBAD, CDS, Strasbourg; the faintest from Gaia DR3). The Milky Way is drawn from its light as the Gaia space telescope measured it (ESA/Gaia/DPAC; maps by CDS, ODbL). The Quran gives no dates for these nights, so which stars stand in the sky is an artistic choice. Built with three.js (MIT licence). Arabic font: Amiri Quran (SIL Open Font License 1.1).',
  'about.privacy': 'Privacy',
  'about.privacyText': 'No account, tracking or analytics. Settings are stored only in this browser, if storage is available.',

  'complete.title': 'The end of the story',
  'complete.text': 'You have followed the story of Moses, from the river to the peace left upon him (37:120).',
  'complete.review': 'Review the Quranic passages',
  'complete.replayOpening': 'See the sea open again',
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

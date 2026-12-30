"""What /catalogue/ lists, in its order. build-catalogue.py turns it into the page.

Every feature is one line:  F('its wording', 'its pictures', 'its options')

- Wording is a key of the app's own Localizable.strings, so the page speaks each of the app's 22 languages in the
  app's own words. 'SuratsList' stands for tutorialSuratsListTitle and tutorialSuratsListBody, the app's guide to that
  button. 'title:body' names two whole keys; '@name' is a text of the page itself (own/*.json). A body of '-' is none.
- Pictures are the names in images/, the first beside the text and the rest under it.
- Options are written the same way as wording, split by spaces.

A step of the app's guide that is on no line here must be in LEFT_OUT below; build-catalogue.py stops otherwise. That
is what keeps the page complete when the app gains a feature.
"""

def F(text, pics='', options=''):
    return {'text': text, 'pics': pics.split(), 'options': options.split()}

CHAPTERS = [
    ('start', '@chStart', [
        F('@tabs', 'home', 'TabQuran TabDictionary TabLetters TabMore TabAbout'),
        F('SetLanguage', 'first-launch set-language'),
        F('SetDialect', 'dialects set-dialect'),
        F('firstLaunchDownloadTitle:firstLaunchDownloadSubtitle', 'first-download',
          'firstLaunchDownloadHevi:- firstLaunchDownloadMushaf:-'),
        F('SuratsTutorials', 'shake-guide tutorials'),
    ]),
    ('surahs', 'SegQuran', [
        F('SuratsList', 'surahs'),
        F('SuratsListMode', 'surah-order'),
        F('SuratsTopics', 'surah-topics'),
        F('SuratsAbout', 'surah-about'),
        F('tutorialFootnoteLinksTitle:@surahLinks', 'surah-links'),
        F('SuratsGoToVerse', 'go-to-verse'),
        F('SuratsBookmark', 'surahs'),
        F('SuratsSpecial', 'surah-special'),
        F('ayatTool_simulations:@simulations', 'verse-simulations'),
    ]),
    ('reading', 'AyatsVerses', [
        F('AyatsVerses', 'surah-screen'),
        F('AyatsTap', 'word-lens'),
        F('AyatsMenu', 'surah-menu', 'parchmentOn:-'),
        F('AyatsPanelAbout', 'surah-about'),
        F('AyatsPanelTopics', 'surah-topics'),
        F('AyatsPanelWords', 'surah-words', 'filterWords:-'),
        F('AyatsPanelGoToVerse', 'go-to-verse'),
        F('AyatsPanelSelect', 'select-verses select-actions', 'AyatsSelectBarDone'),
        F('AyatsPanelReadingBar', 'reading-bar'),
        F('AyatsPanelLineSpacing', 'line-spacing',
          'lineSpacingSectionHeadingAlignment:- lineSpacingHeadingTopSpacing:- lineSpacingResetDefault:-'),
    ]),
    ('mushaf', 'MushafPage', [
        F('MushafPage', 'mushaf', '@zoom:-'),
        F('MushafBar', 'mushaf-full'),
        F('MushafGoToPage', 'mushaf-goto'),
        F('MushafBarFavorites', 'mushaf-favorites', 'MushafFavoritesRow'),
        F('MushafColours', 'mushaf-colours', 'mushafAyahNumberColour:- mushafPageColour:- mushafColourClear:-'),
        F('AyatsPanelTajweed', 'mushaf-tajweed list-tajweed'),
        F('AyatsPanelTajweedGuide', 'tajweed-guide', 'MushafTajweedGuideRow'),
        F('AyatsPanelTajweedFollow', 'recite-along'),
        F('AyatsPanelPageBar', 'mushaf-strip'),
    ]),
    ('listening', 'SuratsRecitations', [
        F('MiniStrip', 'reading-bar', 'MiniPlay RecCtlHold MiniSwatch MiniOpen'),
        F('AyatsRecitationControls', 'audio-controls audio-1 audio-2',
          'RecCtlSurah RecCtlAcross RecCtlRange RecCtlPlayRange RecCtlVerse RecCtlPrevious RecCtlPlay RecCtlNext '
          'RecCtlContinuous RecCtlLoop RecCtlPause RecCtlSpeed RecCtlReciter'),
        F('RecMgrHeviVoice', 'audio-kurdish', 'RecCtlHeviMode RecCtlHeviContent RecCtlHeviVoice'),
        F('rdAmbient:rstgSoundsNote', 'nature-sounds', 'RecCtlAmbientType RecCtlAmbientVolume RecCtlAmbientOff'),
        F('rstgOpen:tutorialStageOpenBody', 'stage stage-controls',
          'rstgSettings:tutorialStageSettingsBody StageContent rstgArabicSize:tutorialStageSizeBody '
          'rstgTafsirSpacing:tutorialStageSpacingBody qvShowTafsir:tutorialStageTafsirBody '
          'rstgGround:tutorialStageGroundBody rstgGroundNight:- rstgGroundClouds:- rstgGroundLight:- rstgGroundSea:- '
          'rstgGroundRain:- rstgGroundAurora:- rstgGroundMountains:- rstgGroundBlack:- rstgGroundPaper:- '
          'rstgMotion:tutorialStageMotionBody rstgReading:- rstgTafsirSize:- tutorialAyatsPanelGoToVerseTitle:- rdAmbient:-'),
        F('@background', 'now-playing'),
        F('SuratsRecitations', 'reciters', 'RecMgrReciter RecMgrChoose RecMgrLongPress RecMgrHeviBin RecMgrHeviDeleteAll'),
        F('RecSuratsDownload', 'reciter-surahs reciter-verses',
          'RecSuratsSample RecSuratsPlay RecSuratsDeleteAll RecVersesWhole RecVersesPlay RecVersesDownload '
          'RecCtlDownloadVerse RecCtlDownloadSurah'),
        F('HeviSuratsParts', 'kurdish-downloads', 'HeviSuratsAll HeviSuratsDownload'),
    ]),
    ('verse', '@chVerse', [
        F('DetailTools', 'verse', 'DetailTitle DetailToggle DetailArabicToggle DetailNext DetailPrevious'),
        F('DetailTafsirPicker', 'verse-tafsirs', 'DetailTafsirText DetailArabic'),
        F('@razi', 'razi'),
        F('ayahFootnote', 'footnote', 'FootnoteExplain AIRefresh FootnoteLinks FootnotePashko'),
        F('DetailReader', 'verse-focus'),
        F('parchmentOn:@parchment', 'verse-parchment'),
        F('DetailFavorite', 'verse-saved'),
        F('DetailBookmark', 'verse-saved'),
        F('DetailCopy', 'share-menu',
          'DetailHold ayatDetailOnlyHevisTranslationNotes:- ayatDetailOnlyHevisTranslationWithout:- '
          'ayatDetailArabicVerseHeviNotes:- ayatDetailArabicVerseHeviWithout:- rsBoth:-'),
        F('DetailRelated', 'related-verses', 'RelatedList'),
        F('DetailDict', 'verse-dictionary verse-kurdish-words', 'DictWords DictKurdish'),
        F('DetailRecitation', 'recitation-check',
          'CheckerStart CheckerStop CheckerBack CheckerSkip CheckerAgain CheckerSettings @tapWord:rcWordTapHint '
          '@removeWord:rcHeardEditHint rcPlayRecording:rcPlaybackNote rcUseServerEnable:rcUseServerOffer'),
        F('rcTjRemarksTitle:rcTjListeningHint', 'tajweed-check',
          'rcTjOwnVoice:- rcTjCorrectWord:- rcTjJali:- rcTjKhafi:- rcTjPracticeTitle:rcTjPracticeHint'),
        F('@progress', ''),
        F('DetailListen', 'verse', 'DetailAudioControls'),
        F('DetailPersonalities', 'personality', 'PersonalityText PersonalityLinks'),
        F('DetailMultimedia', 'verse-media',
          'MediaHalfImages MediaHalfKeywords MediaHalfLinks MediaCredit MediaLink MediaAudio ZoomImages'),
        F('DetailComments', 'comments', 'AyahCommentText AyahCommentRename commentsCopyComment:- appLockEditShort:- commentsDeleteComment:- commentsReportDirectly:-'),
        F('DetailChatbot', 'verse-chatbot', 'ArabicAILength'),
        F('ayatTool_whyRevealed:@why', 'why-revealed'),
        F('ayatTool_map:@places', 'verse-map place-photos'),
        F('PtrPrayerQibla', 'qibla qibla-globe qibla-map',
          'QiblaCompassMode QiblaGlobeMode QiblaMapMode QiblaMapKaaba QiblaMapRoute QiblaMapLayers QiblaMapInfo qiblaMyAntipode:- qiblaKaabaAntipode:-'),
        F('ayatTool_prayerTimes:@only', 'verse-prayer-times'),
        F('AyahDhikrsList', 'dhikrs'),
        F('ayatTool_moonCalendar:@only', 'verse-moon-sun moon-from-verse'),
        F('ayatTool_sunTracker:@only', 'verse-moon-sun'),
        F('ayatTool_meccaImage:@only', 'makkah-image'),
        F('FamilyTreeView', 'family-tree', 'FamilyTreeRefresh'),
        F('ayatTool_simulations:@simulations', 'verse-simulations'),
        F('PashkoText', 'appendix-from-verse', 'PashkoHalfAbout PashkoHalfNames PashkoHalfLinks PashkoAyats'),
        F('DerbareTafsirAmazha', 'sign-language hand-shapes', 'SignRow SignCamera SignStart ShapesCamera ShapesList ShapesDeleteAll'),
        F('ToolOrderList', 'tool-order', 'ToolOrderReset'),
    ]),
    ('words', 'DetailDict', [
        F('SetVerseLensGesture', 'word-lens'),
        F('WordDefDefinition', 'word-definition word-article', 'WordDefExplain WordDefChatbot'),
        F('WordDefCompare', 'word-compare'),
    ]),
    ('create', '@chCreate', [
        F('DetailImage', 'image-library', 'ImageLibrary ImagePhotos ImageWeb'),
        F('ImageText', 'image-editor',
          'ImagePart ImageStartWord ImageFrame ImageColours ImageLanguage ImageAlignment ImageBlur ImageShadow ImageSize ImageShare'),
        F('DetailVideoStudio', 'video-studio', 'VideoMonitor VideoTransport VideoTimeline VideoSplit VideoDeleteSpan'),
        F('vsRange:tutorialVideoToolVersesBody', 'video-reciter',
          'rdReciter:tutorialVideoToolReciterBody vsShownTexts:tutorialVideoToolShownTextsBody '
          'vsTranslation:tutorialVideoToolTafsirBody'),
        F('vsVerseImages:tutorialVideoToolCuesBody', 'video-media', 'vsAspect:tutorialVideoToolAspectBody'),
        F('vsStyle:tutorialVideoToolStyleBody', 'video-style video-colours video-frame',
          'vsText:tutorialVideoToolSizeBody vsTextGap:tutorialVideoToolSpacingBody vsFace:tutorialVideoToolFontBody '
          'vsHeadingLayout:tutorialVideoToolHeadingBody vsTranslationNameSize:tutorialVideoToolNamesBody '
          'vsMoveTexts:tutorialVideoToolPositionBody vsShadow:tutorialVideoToolShadowBody '
          'vsUnitColours:tutorialVideoToolTextColoursBody'),
        F('VideoWatch', 'video-watch'),
        F('VideoExport', 'video-export', 'VideoProgress VideoShare VideoSave VideoAgain'),
    ]),
    ('search', 'SegSearch', [
        F('SegSearch', 'search', 'SearchScopeArabic SearchScopeTafsir SearchScopeHevi SearchMethod SearchTotals SearchOpenMode'),
        F('HeviTafsirText', 'search-hevi', 'HeviTafsirGoToAyah'),
    ]),
    ('favorites', 'SegFavorites', [
        F('FavoritesList', 'favorites', 'FavoritesOpenMode FavoritesRow'),
    ]),
    ('quran-map', 'SegMap', [
        F('SegMap', 'quran-map', 'QuranMapGraph QuranMapSearch QuranMapSettings QuranMapRefresh QuranMapExport'),
        F('QuranMapNodeInfo', 'quran-map-node'),
    ]),
    ('duas', 'SegDua', [
        F('DuasQuranic', 'duas', 'DuasQuranicList'),
        F('DuasExternal', 'duas-other duas-topic'),
        F('DuasScene', 'dua-scene'),
    ]),
    ('hana', 'NavVision', [
        F('NavVision', 'hana', 'QvFreeze QvShutter QvTorch QvFlip QvTags QvCard QvNext QvVerses'),
        F('qvPublishTitle:qvPublishNotice', '', 'qvPublishPickOnMap:- qvPublishNameHeading:- qvPublishDescriptionHeading:-'),
        F('QvSettings', 'hana-settings',
          'QvSettingsArabic QvSettingsTafsir QvSettingsTafsirPicker QvSettingsSize QvSettingsAlignment QvSettingsHighlight'),
        F('QvAboutConcept', 'hana-about'),
    ]),
    ('ask', 'NavAi', [
        F('NavAi', 'ask-quran ask-quran-answer', 'ChatInput ChatResults'),
    ]),
    ('quiz', 'SegQuiz', [
        F('SegQuiz', 'quiz-start', 'QuizName QuizLocal QuizActivePlayers'),
        F('QuizTypeConcepts', 'quiz-concepts', 'QuizHint QuizFavorite QuizReference'),
        F('QuizTypeWatakani', 'quiz-meanings'),
        F('QuizTypeNextAyah', 'quiz-next', 'QuizKnow QuizDontKnow'),
        F('QuizTypeBoshayi', 'quiz-blank'),
        F('QuizTypeCrossword', 'quiz-crossword', 'QuizCrosswordClue QuizCrosswordSlots QuizCrosswordTray'),
        F('QuizTypeVerseJumble', 'quiz-order', 'QuizJumbleSlots quizTapRemoveHoldDrag:- QuizJumbleTray'),
        F('QuizTypeTrueFalse', 'quiz-true-false', 'QuizTrue QuizFalse'),
        F('QuizTypeAyahMeaning', 'quiz-verse-meaning'),
        F('QuizTypeLezgin', 'quiz-lezgin', 'QuizLezginRoster QuizLezginText QuizLezginCountdown QuizLezginTyping'),
        F('QuizTypeVoice', 'quiz-voice', 'QuizVoiceRecite QuizVoiceHeard QuizVoiceScore QuizVoiceRetry'),
        F('QuizMultiplayer', 'quiz-players', 'QuizSinglePlayer QuizAddPlayer QuizPlayerName QuizPlayerMe QuizPlayerDelete QuizTurn QuizScoreboard QuizSkipTurn'),
        F('@setup', 'quiz-setup quiz-setup-2',
          'QuizSetupLezginMeaning QuizSetupLezginMode QuizSetupQuestionType QuizSetupCount QuizSetupWrongCount '
          'QuizSetupChoiceCount QuizSetupAnswerMode QuizSetupChoiceSource QuizSetupLanguage QuizSetupAllowLanguage '
          'QuizSetupTafsir QuizSetupArabicWords QuizSetupTafsirWords QuizSetupScopeKind QuizSetupScopeSurah '
          'QuizSetupScopeWholeSurah QuizSetupScopeAyahs QuizSetupScopeFrom QuizSetupScopeTo QuizSetupVerseLength '
          'QuizSetupMaxLetters QuizSetupShorten QuizSetupShortenWords QuizSetupShortenPlayers QuizSetupMixTafsirs '
          'QuizSetupTwoCorrect QuizSetupShowReference QuizSetupShowAyah QuizSetupScoring QuizSetupPoints '
          'QuizSetupHighlight QuizSetupThreshold QuizSetupHint QuizSetupInstantAnswer QuizSetupNextButton '
          'QuizSetupAutoNext QuizSetupAutoNextSeconds QuizSetupTimer QuizSetupTimerMode QuizSetupTimerDuration '
          'QuizSetupPreview QuizSetupPreviewSeconds QuizSetupRetry QuizSetupRemoveWrong QuizSetupExclude '
          'QuizSetupDeduct QuizSetupGameMode QuizSetupAnswerTime QuizSetupRevealAnswers'),
        F('QuizCategories', 'quiz-categories', 'QuizCategoriesInfo'),
        F('QuizShowActed', 'quiz-answered', 'QuizActedSummary QuizActedList QuizResetActed'),
        F('QuizResultsList', 'quiz-results', 'QuizScore QuizShare QuizResultsAgain'),
        F('QuizCreateOnline', 'quiz-online', 'QuizLobbyCode QuizLobbyShare QuizLobbyPlayers QuizRequests QuizRequestsList QuizLobbyStart QuizChat'),
        F('QuizJoinOnline', 'quiz-join', 'QuizLonelyHosts QuizHostsList QuizHostAsk'),
    ]),
    ('dictionary', 'TabDictionary', [
        F('FerhSegWshene', 'lexicon', 'FerhWsheneScopeWord FerhWsheneScopeDef FerhWsheneScopeRoot FerhWsheneList'),
        F('FerhKitabList', 'lexicon-roots', 'FerhKitabSort'),
        F('FerhJathirText', 'root', 'FerhJathirCopy FerhJathirAI JathirAIText FerhJathirCompare'),
        F('FerhJathirComments', 'root-comments', 'FerhCommentBody FerhCommentName FerhCommentList'),
        F('FerhJathirWords', 'root-words', 'FerhAyatsOfWordList'),
        F('FerhJathirAyats', 'root-verses', 'FerhAyatsOfJathirList FerhPinch'),
        F('FerhSegJyaname', 'distinctions', 'FerhJyanameScopeHeading FerhJyanameScopeContent'),
        F('FerhJyanamaText', 'distinction', 'FerhJyanamaLanguage FerhJyanamaCopy FerhJyanamaAI FerhJyanamaLinks'),
        F('FerhSegWazhe', 'terms', 'FerhWazheSearch FerhWazheList FerhWazheDetailCopy'),
        F('FerhAboutButton', 'terms-about', 'FerhAboutCredits FerhAboutBook FerhAboutReferencesRow'),
    ]),
    ('letters', 'TabLetters', [
        F('NamekanSegPashko', 'appendices', 'NamekanPashkoScopeTitle NamekanPashkoScopeBody NamekanPashkoSort'),
        F('NamekanPashkoList', 'appendix', 'NamekanPashkoComments NamekanPashkoCopy NamekanPashkoLinks NamekanPashkoAyatsButton NamekanPashkoMoon NamekanPashkoSun'),
        F('NamekanSegBabat', 'topics topic', 'NamekanBabatScopeTitle NamekanBabatScopeContent NamekanBabatScopeCategory NamekanBabatDetailComments NamekanBabatDetailCopy'),
        F('NamekanBabatCategoryButton', 'topic-categories', 'NamekanBabatCategoryPickerSearch NamekanBabatCategoryPickerClear'),
        F('NamekanSegPol', 'categories category', 'NamekanPolScopeCategory NamekanPolScopeAyat NamekanPolSort NamekanPolAyatsSearch NamekanPolAyatsCollapse'),
        F('NamekanSegNaw', 'names name', 'NamekanNawScopeName NamekanNawScopeDefinition NamekanNawSort NamekanNawDetailAyats NamekanNawDetailComments'),
    ]),
    ('prayer', 'PtrSegPrayerTimes', [
        F('PtrSegPrayerTimes', 'prayer-times', 'PtrPrayerDay PtrPrayerNext'),
        F('PrayerSettingsCity', 'prayer-cities', 'PrayerCitySearch'),
        F('PrayerSettingsNotifications', 'prayer-settings', 'PtrPrayerSettings PrayerSettingsPerPrayer PrayerSettingsClock'),
        F('PrayerSettingsLiveActivity', 'prayer-live prayer-island', 'PrayerSettingsLiveMode'),
        F('PrayerSettingsWidgets', 'widget-prayer', 'PrayerSettingsWidgetBackground'),
    ]),
    ('map', 'PtrSegMaps', [
        F('PtrMapLayerPlaces', 'world-map', 'PtrMapMap PtrMapLocation PtrMapCompass PtrMapInfo'),
        F('PtrMapPlaceInfoSegment', 'map-place', 'PtrMapPlaceArticle PtrMapPlaceMap PtrMapPlaceBesters PtrMapPlaceAyats'),
        F('PtrPlaceImagesPagerOpen', 'place-photos', 'PtrPlaceImagesCredits PtrPlaceImagesBesters PtrPlaceImagesAudio'),
        F('PtrMapPlaceKeywordsSegment', 'map-keywords', 'PtrMapKeywordRow PtrMapKeywordsInfo'),
        F('PtrMapLayerPictures', 'map-photos map-photo', 'PtrMapPhotoFilter PtrPhotoListList PtrPhotoViewerImage PtrPhotoViewerVerse PtrPhotoViewerFlag'),
        F('PtrMapPlaceFilter', 'map-filter'),
        F('PtrMapSearch', 'map-search', 'PtrMapSearchScopeHevi PtrMapSearchScopeWorld'),
        F('PtrMapPinList', 'map-list', 'PtrPinListRow PtrPinListPills'),
        F('PtrMapType', 'map-type'),
    ]),
    ('sun', 'PtrSegSunTracker', [
        F('PtrSegSunTracker', 'sun sun-2', 'SunTrackerPath SunTrackerEvents SunTrackerDayLength SunTrackerSeasons SunTrackerDate SunTrackerLocation'),
        F('AstronomyInfo', 'sun-info', 'AstronomyContents PtrMoonSunAyats PtrMoonSunPashko'),
    ]),
    ('moon', 'PtrSegMoonCalendar', [
        F('PtrSegMoonCalendar', 'moon', 'MoonCalendarDay MoonCalendarPath MoonCalendarRiseSet moonPhaseWhatDoesPhaseMean:- AstronomyCalendar'),
        F('moonCalendarEclipse:@eclipse', 'moon-eclipse'),
    ]),
    ('weather', 'PtrSegKashnama', [
        F('PtrSegKashnama', 'weather weather-4', 'KashnamaConditions KashnamaEvent KashnamaPhenomenon KashnamaNotifications KashnamaQuietStart KashnamaQuietEnd KashnamaLocation KashnamaAttribution'),
        F('KashnamaLiveActivity', 'weather-live weather-verses'),
    ]),
    ('events', 'SuratsHistory', [
        F('EventsDate', 'events', 'EventsHijri EventsGregorian EventsSection EventsHijriAdjust EventsInfo'),
        F('EventsEvent', 'event', 'EventDetailImage EventDetailCredit EventDetailText EventDetailDescription EventDetailBester'),
        F('EventsHijriList', 'events-hijri'),
        F('EventsNotifications', 'events-notifications', 'EventsSchedulerToggle EventsSchedulerStart EventsSchedulerInterval'),
    ]),
    ('lock', 'PtrSegAppLock', [
        F('AppLockSetUp', 'app-lock', 'AppLockToggle AppLockGrant AppLockStatus AppLockComplete AppLockEdit AppLockCalendarDay AppLockDisable'),
        F('AppLockEditorApps', 'app-lock-editor', 'AppLockEditorDurationPreset AppLockEditorDurationCustom appLockDurationUntilMidnight:- AppLockEditorCustomLength AppLockEditorUntilTime AppLockEditorLaterButton '
          'appLockShieldTitle:- appLockNotificationTitle:appLockNotificationBody'),
        F('AppLockEditorReading', 'app-lock-reading', 'AppLockEditorVerseCount AppLockEditorAyahWords AppLockEditorMixTafsirs'),
        F('AppLockEditorQuiz', 'app-lock-quiz',
          'AppLockEditorLocal AppLockEditorOnline AppLockEditorQuizKind AppLockEditorQuestionCount AppLockEditorPassPercent '
          'AppLockEditorBoshayiMode AppLockEditorTafsir AppLockEditorArabicWords AppLockEditorTafsirWords '
          'AppLockEditorTwoCorrect AppLockEditorInstantAnswer AppLockEditorHint AppLockEditorHighlightWords '
          'AppLockEditorWordThreshold AppLockEditorWrongCount AppLockEditorLezginMode AppLockEditorLezginLetters '
          'AppLockEditorLezginSurat AppLockEditorLezginSeconds AppLockEditorLezginPreview AppLockQuizResult'),
        F('AppLockEditorOnline', 'app-lock-online', 'AppLockDuelJoin AppLockDuelMyStatus AppLockDuelAccept AppLockDuelDecline AppLockDuelOpponent AppLockDuelScores AppLockDuelPlayAnother AppLockDuelSearchAgain AppLockDuelName quizChatSendMessage:- AppLockDuelLocalTest'),
    ]),
    ('mine', 'PtrSegMyComments', [
        F('PtrCommentsList', 'my-comments', 'PtrCommentsShowAyat'),
    ]),
    ('outside', '@chOutside', [
        F('SuratsBell', 'notifications'),
        F('NotifHalfGeneral', 'notifications', 'NotifSwitch NotifContents'),
        F('NotifHalfPlaces', 'notifications-place', 'CtxVerses CtxLanguage'),
        F('CtxSwitch', 'notifications-location optin',
          'CtxMoments contextualHomeLocation:- contextualTravelDistanceTitle:- contextualUseRealRoadSpeedLimit:- CtxPlaces '
          'contextualMosque:- contextualAirport:- contextualMountain:- contextualWater:- contextualHospital:- '
          'contextualCemetery:- contextualRestaurant:- contextualPark:- contextualLibrary:- contextualSchool:-'),
        F('extDailyVerseName:extDailyVerseDescription', 'widget-verse', '@lockWidgets:-'),
        F('prayerTimesTitle:extPrayerTimesDescription', 'widget-prayer', '@lockWidgets:-'),
        F('kashnama:extKashnamaDescription', 'widget-weather', '@lockWidgets:-'),
        F('DerbareQuranKeyboardRow', 'keyboard keyboard-ai keyboard-symbols keyboard-about', 'extKbModeSelect:@kbSelect extKbModeAI:extKbAIExplain extKbModeSymbols:@kbSymbols @kbRange:- @kbCite:- DerbareQuranKeyboardOpenSettings'),
        F('@links', 'link-verse'),
        F('@news', ''),
    ]),
    ('settings', 'SuratsSettings', [
        F('SetLanguage', 'set-language'),
        F('SetDialect', 'set-dialect'),
        F('SetLanguageData', 'language-data'),
        F('SetAppFont', 'set-arabic-font',
          'arabicFontMushaf:- arabicFontUthmanic:- quranKurdishReading:- quranKurdishReadingArabicLetters:- ancientFontBirminghamHijazi:- '
          'ancientFontMadinahNaqsh:- ancientFontHijazi:- ancientFontQahiri:-'),
        F('quranKurdishReading:quranKurdishReadingNote', 'kurdish-reading kurdish-reading-letters stage-reading',
          'quranKurdishReadingArabicLetters:quranKurdishReadingArabicLettersNote rstgReading:-'),
        F('SetTafsirFont', 'set-kurdish-font', 'customFontImport:- customFontRemove:-'),
        F('japaneseReadingRow:@reading', 'set-readings set-japanese-romaji set-japanese-kurdish', 'japaneseReadingFurigana:- japaneseReadingRomaji:- tafsirReadingKurdish:-'),
        F('chineseReadingRow:@reading', 'set-readings-chinese set-chinese-kurdish', 'chineseReadingPinyin:- tafsirReadingKurdish:-'),
        F('macGuideTitle:tutorialSetShakeBody', 'settings-1'),
        F('aiUsageTodayTitle:aiUsageTodayNote', 'settings-1'),
        F('SetDisplay', 'set-display'),
        F('SetLayout', 'set-layout'),
        F('SetMushafStyle', 'set-page-style'),
        F('mushafPageFrame:@frame', 'set-page-frame'),
        F('mushafSurahBand:@band', 'set-surah-band'),
        F('SetVerseFlow', 'set-verse-layout'),
        F('SetTafsir', 'set-tafsir'),
        F('SetLastVerse', 'settings-2'),
        F('SetFontSize', 'settings-2', 'SetTafsirFontSize'),
        F('SetOrientation', 'settings-2'),
        F('SetLineBetween', 'settings-2'),
        F('settingsSectionHeadingAlignment:@headAlign', 'settings-2'),
        F('settingsHeadingFontSize:@headSize', 'settings-2', 'settingsHeadingTopSpacing:-'),
        F('SetSuratSections', 'settings-2'),
        F('SetHeviDialect', 'hevi-dialect'),
        F('SettingsActionsStyle', 'settings-2'),
        F('SetVerseLensGesture', 'settings-3'),
        F('SetDetailFont', 'settings-3'),
        F('ToolOrderList', 'tool-order'),
        F('ayatToolDisplayRow:@toolStyle', 'settings-3', 'ayatToolDisplayIcon:- ayatToolDisplayText:-'),
        F('SetFootnotes', 'settings-3'),
        F('SetWatermark', 'settings-3'),
        F('seasonEffects:seasonEffectsNote', 'season-snow'),
        F('appIconSection:appIconFooter', 'app-icons app-icon-winter', 'appIconSeasons:- appIconRamadan:- appIconFriday:-'),
        F('macSizeTitle:@size', '', 'macSizeBigger:- macSizeSmaller:- macSizeNormal:-'),
    ]),
    ('about', 'TabAbout', [
        F('aboutAppVersion:@version', 'about-2', 'aboutAppReleaseDate:- aboutNumberAppDownloads:- DerbareOnlineUsers'),
        F('DerbareTafsirsRow', 'about-tafsirs'),
        F('DerbareTafsirHevi', 'about-hevi', 'DerbareHeviList DerbareHeviCheckUpdates'),
        F('DerbareAmazhaList', 'about-sign'),
        F('DerbareTafsirHawrami', 'about-hawrami', 'DerbareHawramiList'),
        F('AboutFontsRow', 'about-fonts'),
        F('AboutJamanaRow', 'about-jamana'),
        F('DerbareAcknowledgmentsRow', 'acknowledgments', 'AcknowledgmentsCard AcknowledgmentsLink'),
        F('AboutTajweedNoticeRow', 'about-tajweed'),
        F('DerbareExternalLinksRow', 'about-links', 'DerbareExtLinkWebsite DerbareExtLinkTelegram DerbareExtLinkFacebook DerbareExtLinkAndroid'),
        F('DerbareCredits', 'about', 'DerbareFacebook DerbareEmail'),
    ]),
    ('devices', '@chDevices', [
        F('@mac', '',
          'macSidebar:- macList:- macMenuView:- macMenuGo:- macMenuReading:- tutorialPtrPlaceImagesAudioTitle:- '
          'macTextBigger:- macTextSmaller:- macNextSurah:- macPreviousSurah:-'),
        F('@ipad', 'ipad'),
        F('@rightClick', 'right-click',
          'macListenToSurah:- ayatsPanelAbout:- ayatsPanelTopics:- rdPlayVerse:- tutorialSetVerseLensGestureTitle:- '
          'tutorialDetailFavoriteTitle:- ayatsCopy:- ayatsCreateImage:- rsShareAudio:-'),
        F('@other', ''),
    ]),
]

# Steps of the app's guide that are no feature: each is a button that only closes, confirms or goes back, or the name
# of a list that another line already describes.
LEFT_OUT = '''
SetClose SheetClose PtrMapClose PtrPhotoListClose PtrPhotoViewerClose FerhCommentPost NamekanBabatCategoryPickerDone
SegQuran SegFavorites SegDua SuratsHistory SuratsSettings PtrSegMaps PtrSegAppLock PtrSegMyComments
QvIntro QvPreview QvAbout SignVerse
FerhWsheneSearch FerhWordsList FerhReferencesList FerhJyanameSearch FerhJyanameList
NamekanPashkoSearch NamekanBabatSearch NamekanPolSearch NamekanNawSearch NamekanBabatList NamekanPolList NamekanNawList
NamekanBabatCategoryPickerList NamekanPashkoAyatsList NamekanPolAyatsList NamekanNawAyatsList
NamekanBabatCommentBody NamekanNawCommentBody NamekanPashkoCommentBody
'''

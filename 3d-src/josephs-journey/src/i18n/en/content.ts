/**
 * English narrative text. Every caption and panel section has a source kind
 * (see content/chapters.ts and content/objects.ts):
 *   quran          — verbatim excerpt of Pickthall's translation of the cited verse (tested)
 *   summary        — plain restatement of what the cited verses say
 *   interpretation — commentators' views or translation notes, always attributed (tested)
 *   reconstruction — an artistic choice made for this experience
 *
 * Caption text is grouped by shot: chapters[id].shots[i][cueKey].
 */
import type { ChapterId, DreamSymbolId, ObjectId, SourceKind } from '../../core/types';

export interface ChapterText {
  title: string;
  subtitle: string;
  /** One record of caption texts per shot, keyed by cue key. */
  shots: ReadonlyArray<Readonly<Record<string, string>>>;
}

export interface ObjectText {
  name: string;
  sections: Readonly<Record<string, string>>;
}

export interface DreamSymbolText {
  name: string;
  /** What the dream shows (Quran quote from 12:43). */
  seen: string;
  /** Joseph's answer that concerns this image (Quran quote from 12:47-48). */
  answer: string;
  /** How commentators read the image (interpretation, attributed). */
  meaning: string;
}

export interface ContentStrings {
  sourceKinds: Record<SourceKind, { label: string; description: string }>;
  chapters: Record<ChapterId, ChapterText>;
  objects: Record<ObjectId, ObjectText>;
  dream: {
    title: string;
    intro: string;
    symbols: Record<DreamSymbolId, DreamSymbolText>;
    timelineTitle: string;
    plenty: string;
    hardship: string;
    relief: string;
    reliefQuote: string;
    reliefNote: string;
    onlyFour: string;
    seenLabel: string;
    answerLabel: string;
    meaningLabel: string;
  };
  reflection: Readonly<Record<string, string>>;
}

export const content: ContentStrings = {
  sourceKinds: {
    quran: {
      label: 'Quran',
      description: 'A verbatim excerpt of the translation by M. M. Pickthall, with its verse reference.',
    },
    summary: {
      label: 'Quranic summary',
      description: 'A plain restatement of what the cited verses say, adding nothing to them.',
    },
    interpretation: {
      label: 'Interpretation',
      description: 'Views of named commentators, or notes on the translation — not the text of the Quran.',
    },
    reconstruction: {
      label: 'Reconstruction',
      description: 'An artistic choice made for this experience: places, buildings, clothing, light and staging.',
    },
  },

  chapters: {
    // -------------------------------------------------------------------------
    dream: {
      title: 'The dream',
      subtitle: 'Eleven stars, the sun and the moon',
      shots: [
        {
          c1: 'The Quran says that in Joseph and his brothers there are signs for those who ask (12:7).',
          c2: 'Night over a pastoral encampment. The Quran does not name the family’s home; tents are shown because Joseph later says his family came “from the desert” (12:100).',
          c3: 'Prophet Yusuf is shown only from behind or at a distance, with a soft outline of light and no face — a respectful convention, not a claim that he shone.',
        },
        {
          c1: 'When Joseph said unto his father: O my father! Lo! I saw in a dream eleven planets and the sun and the moon, I saw them prostrating themselves unto me.',
          c2: 'Translation note: the Arabic kawkab means a star or other bright heavenly body. Pickthall renders it “planets”; many translators write “stars”.',
          c3: 'The Quran does not describe how the dream looked. The eleven lights, the sun and the moon bowing are a symbolic illustration.',
        },
        {
          c1: 'He said: O my dear son! Tell not thy brethren of thy vision, lest they plot a plot against thee. Lo! Satan is for man an open foe.',
          c2: 'Thus thy Lord will prefer thee and will teach thee the interpretation of events, and will perfect His grace upon thee and upon the family of Jacob as He perfected it upon thy forefathers, Abraham and Isaac.',
          c3: 'Jacob tells his son that his Lord will choose him, teach him the interpretation of events and complete His favour upon him (12:6).',
        },
      ],
    },
    // -------------------------------------------------------------------------
    well: {
      title: 'The brothers and the well',
      subtitle: 'A plot, a pit, and a shirt',
      shots: [
        {
          c1: 'Verily Joseph and his brother are dearer to our father than we are, many though we be.',
          c2: 'Kill Joseph or cast him to some (other) land, so that your father\'s favour may be all for you, and (that) ye may afterward be righteous folk.',
          c3: 'One among them said: Kill not Joseph but, if ye must be doing, fling him into the depth of the pit; some caravan will find him.',
        },
        {
          c1: 'O our father! Why wilt thou not trust us with Joseph, when lo! we are good friends to him?',
          c2: 'Send him with us to-morrow that he may enjoy himself and play. And lo! we shall take good care of him.',
          c3: 'Lo! in truth it saddens me that ye should take him with you, and I fear lest the wolf devour him while ye are heedless of him.',
          c4: 'If the wolf should devour him when we are (so strong) a band, then surely we should have already perished.',
        },
        {
          c1: 'Then, when they led him off, and were of one mind that they should place him in the depth of the pit',
          c2: 'The Quran does not say where the well was. The rocky wilderness shown next is invented, and so is the number of brothers shown.',
        },
        {
          c1: 'His brothers carried out what they had agreed: they placed him in the depth of the pit (12:15).',
          c2: 'We inspired in him: Thou wilt tell them of this deed of theirs when they know (thee) not.',
          c3: 'The act itself is not shown. The soft light in the well stands for the inspiration he received; it is a symbol, not a claim that he shone.',
        },
        {
          c1: 'And they came weeping to their father in the evening.',
          c2: 'O our father! We went racing one with another, and left Joseph by our things, and the wolf devoured him, and thou believest not our saying even when we speak the truth.',
          c3: 'And they came with false blood on his shirt.',
          c4: 'He said: Nay, but your minds have beguiled you into something. (My course is) comely patience. And Allah it is Whose help is to be sought in that (predicament) which ye describe.',
          c5: 'Many commentators, among them al-Tabari and Ibn Kathir, relate that the shirt was not torn — a sign that the story of the wolf was untrue.',
        },
      ],
    },
    // -------------------------------------------------------------------------
    caravan: {
      title: 'The caravan',
      subtitle: 'Drawn from the well and sold',
      shots: [
        {
          c1: 'And there came a caravan, and they sent their waterdrawer. He let down his pail (into the pit).',
          c2: 'He said: Good luck! Here is a youth. And they hid him as a treasure, and Allah was Aware of what they did.',
          c3: 'Commentators such as al-Tabari and Ibn Kathir explain “they hid him as a treasure” as hiding him away as merchandise to be sold.',
        },
        {
          c1: 'The caravan took him with them, and he was sold (12:19–20).',
          c2: 'The journey is shown as a time-lapse of days and nights. The Quran does not describe the route, its length, or where the caravan went.',
        },
        {
          c1: 'And they sold him for a low price, a number of silver coins; and they attached no value to him.',
          c2: 'Commentators differ over who sold him: al-Tabari records reports that his brothers sold him to the caravan, and others that the caravan sold him in Egypt.',
          c3: 'The riverside market and the moment of the sale are an artistic setting. The Quran says only that he was sold and that a man of Egypt bought him (12:21).',
        },
      ],
    },
    // -------------------------------------------------------------------------
    household: {
      title: 'The Egyptian household',
      subtitle: 'Received with honour; the years pass',
      shots: [
        {
          c1: 'And he of Egypt who purchased him said unto his wife: Receive him honourably. Perchance he may prove useful to us or we may adopt him as a son.',
          c2: 'The Quran does not name him or his wife. It later calls him al-ʿAzīz (“the ruler” in Pickthall, 12:30, 12:51), which commentators such as Ibn Kathir explain as the title of a high official of Egypt. Later sources give names; they are not used here.',
          c3: 'The house, its courtyard and its garden are an artistic reconstruction inspired by ancient Egypt — not a depiction of the actual house.',
        },
        {
          c1: 'Thus we established Joseph in the land that We might teach him the interpretation of events. And Allah was predominant in His career, but most of mankind know not.',
          c2: 'And when he reached his prime We gave him wisdom and knowledge. Thus We reward the good.',
          c3: 'The passing years are suggested by the growing garden. The Quran does not say how long he lived in the house.',
        },
      ],
    },
    // -------------------------------------------------------------------------
    prison: {
      title: 'The trials and the prison',
      subtitle: 'Closed doors, a torn shirt, two dreams',
      shots: [
        {
          c1: 'And she, in whose house he was, asked of him an evil act. She bolted the doors and said: Come!',
          c2: 'He said: I seek refuge in Allah! Lo! he is my lord, who hath treated me honourably. Lo! wrong-doers never prosper.',
          c3: 'Thus it was, that We might ward off from him evil and lewdness. Lo! he was of Our chosen slaves.',
        },
        {
          c1: 'And they raced with one another to the door, and she tore his shirt from behind, and they met her lord and master at the door.',
          c2: 'She said: What shall be his reward, who wisheth evil to thy folk, save prison or a painful doom?',
        },
        {
          c1: '(Joseph) said: She it was who asked of me an evil act.',
          c2: 'And a witness of her own folk testified: If his shirt is torn from before, then she speaketh truth and he is of the liars.',
          c3: 'And if his shirt is torn from behind, then she hath lied and he is of the truthful.',
          c4: 'So when he saw his shirt torn from behind, he said: Lo! this is of the guile of you women. Lo! the guile of you is very great.',
          c5: 'O Joseph! Turn away from this, and thou, (O woman), ask forgiveness for thy sin. Lo! thou art of the faulty.',
        },
        {
          c1: 'And women in the city said: The ruler\'s wife is asking of her slave-boy an ill-deed. Indeed he has smitten her to the heart with love.',
          c2: 'And when she heard of their sly talk, she sent to them and prepared for them a cushioned couch (to lie on at the feast) and gave to every one of them a knife and said (to Joseph): Come out unto them!',
          c3: 'And when they saw him they exalted him and cut their hands, exclaiming: Allah Blameless! This is not a human being. This is no other than some gracious angel.',
          c4: 'Their cutting of their hands is shown only by the knives falling: no injury is depicted. The fruit on the tables is an artistic detail.',
        },
        {
          c1: 'She said: This is he on whose account ye blamed me. I asked of him an evil act, but he proved continent, but if he do not my behest he verily shall be imprisoned, and verily shall be of those brought low.',
          c2: 'He said: O my Lord! Prison is more dear than that unto which they urge me, and if Thou fend not off their wiles from me I shall incline unto them and become of the foolish.',
          c3: 'So his Lord heard his prayer and fended off their wiles from him.',
          c4: 'And it seemed good to them (the men-folk) after they had seen the signs (of his innocence) to imprison him for a time.',
        },
        {
          c1: 'And two young men went to prison with him.',
          c2: 'One of them said: I dreamed that I was pressing wine.',
          c3: 'The other said: I dreamed that I was carrying upon my head bread whereof the birds were eating.',
          c4: 'Announce unto us the interpretation, for we see thee of those good (at interpretation).',
          c5: 'The two dreams are pictured above the dreamers as symbolic images. The prison building is a reconstruction; the Quran does not describe it.',
        },
        {
          c1: 'He said: The food which ye are given (daily) shall not come unto you but I shall tell you the interpretation ere it cometh unto you. This is of that which my Lord hath taught me.',
          c2: 'And I have followed the religion of my fathers, Abraham and Isaac and Jacob.',
          c3: 'O my fellow-prisoners! Are divers lords better, or Allah the One, Almighty?',
          c4: 'The decision rests with Allah only, Who hath commanded you that ye worship none save Him. This is the right religion, but most men know not.',
          c5: 'O my two fellow-prisoners! As for one of you, he will pour out wine for his lord to drink; and as for the other, he will be crucified so that the birds will eat from his head.',
          c6: 'What befell the second man is not shown.',
        },
        {
          c1: 'And he said unto him of the twain who he knew would be released: Mention me in the presence of thy lord.',
          c2: 'But Satan caused him to forget to mention it to his lord, so he (Joseph) stayed in prison for some years.',
          c3: 'The Arabic biḍʿ sinīn, “some years”, is an unspecified small number: commentators such as Ibn Kathir report that biḍʿ means from three to nine. The years are shown passing in the light of the window.',
        },
      ],
    },
    // -------------------------------------------------------------------------
    'kings-dream': {
      title: 'The king’s dream',
      subtitle: 'Seven fat cows, seven lean; seven green ears, seven dry',
      shots: [
        {
          c1: 'And the king said: Lo! I saw in a dream seven fat kine which seven lean were eating, and seven green ears of corn and other (seven) dry.',
          c2: 'O notables! Expound for me my vision, if ye can interpret dreams.',
          c3: 'They answered: Jumbled dreams! And we are not knowing in the interpretation of dreams.',
          c4: 'Translation note: Pickthall’s “kine” are cows, and “ears of corn” are ears of grain — in older English “corn” means grain. The Quran does not name this king.',
        },
        {
          c1: 'seven fat kine which seven lean were eating',
          c2: 'and seven green ears of corn and other (seven) dry.',
          c3: 'Only the four images named in the verse are shown. The meadow, the water and the mist are an artistic setting, and the lean cows’ “eating” is shown symbolically.',
        },
        {
          c1: 'And he of the two who was released, and (now) at length remembered, said: I am going to announce unto you the interpretation, therefore send me forth.',
          c2: 'Joseph! O thou truthful one! Expound for us the seven fat kine which seven lean were eating and the seven green ears of corn and other (seven) dry, that I may return unto the people, so that they may know.',
        },
        {
          c1: 'He said: Ye shall sow seven years as usual, but that which ye reap, leave it in the ear, all save a little which ye eat.',
          c2: 'Then after that will come seven hard years which will devour all that ye have prepared for them, save a little of that which ye have stored.',
          c3: 'Then, after that, will come a year when the people will have plenteous crops and when they will press (wine and oil).',
          c4: 'Commentators, among them al-Tabari and Ibn Kathir, explain the fat cows and green ears as the years of plenty and the lean cows and dry ears as the years of hardship. They note that the year of relief is not among the dream’s images.',
        },
      ],
    },
    // -------------------------------------------------------------------------
    release: {
      title: 'Release and recognition',
      subtitle: '“Ask him what was the case of the women”',
      shots: [
        {
          c1: 'And the king said: Bring him unto me.',
        },
        {
          c1: 'And when the messenger came unto him, he (Joseph) said: Return unto thy lord and ask him what was the case of the women who cut their hands. Lo! my Lord knoweth their guile.',
          c2: 'Instead of leaving at once, Joseph asks that the matter of the women be looked into first (12:50).',
        },
        {
          c1: 'What happened when ye asked an evil act of Joseph?',
          c2: 'They answered: Allah Blameless! We know no evil of him.',
          c3: 'Said the wife of the ruler: Now the truth is out. I asked of him an evil act, and he is surely of the truthful.',
        },
        {
          c1: '(Then Joseph said: I asked for) this, that he (my lord) may know that I betrayed him not in secret, and that surely Allah guideth not the snare of the betrayers.',
          c2: 'I do not exculpate myself. Lo! the (human) soul enjoineth unto evil, save that whereon my Lord hath mercy. Lo! my Lord is Forgiving, Merciful.',
          c3: 'Commentators differ over who speaks in 12:52–53: al-Tabari and many others attribute the words to Joseph, as Pickthall’s brackets do; others, such as Ibn Kathir, to the ruler’s wife.',
        },
      ],
    },
    // -------------------------------------------------------------------------
    storehouses: {
      title: 'Authority and the storehouses',
      subtitle: 'Years of plenty, years of hardship',
      shots: [
        {
          c1: 'And the king said: Bring him unto me that I may attach him to my person.',
          c2: 'And when he had talked with him he said: Lo! thou art to-day in our presence established and trusted.',
          c3: 'He said: Set me over the storehouses of the land. Lo! I am a skilled custodian.',
        },
        {
          c1: 'Thus gave We power to Joseph in the land. He was the owner of it where he pleased.',
          c2: 'In the years of plenty the harvest is reaped and stored, left in the ear as Joseph advised, all save a little to eat (12:47).',
          c3: 'We reach with Our mercy whom We will. We lose not the reward of the good.',
          c4: 'Seven seasons are suggested by the counter. The granaries are modelled loosely on ancient Egyptian grain stores; the Quran does not describe them.',
        },
        {
          c1: 'Then after that will come seven hard years which will devour all that ye have prepared for them, save a little of that which ye have stored.',
          c2: 'In the hard years people come for grain — and among those who came were Joseph’s brothers (12:58).',
          c3: 'And the reward of the Hereafter is better, for those who believe and ward off (evil).',
        },
      ],
    },
    // -------------------------------------------------------------------------
    brothers: {
      title: 'The brothers return',
      subtitle: 'Grain, gates, a cup, and a father’s patience',
      shots: [
        {
          c1: 'And Joseph\'s brethren came and presented themselves before him, and he knew them but they knew him not.',
          c2: 'And when he provided them with their provision he said: Bring unto me a brother of yours from your father.',
          c3: 'And if ye bring him not unto me, then there shall be no measure for you with me, nor shall ye draw near.',
          c4: 'He said unto his young men: Place their merchandise in their saddlebags, so that they may know it when they go back to their folk, and so will come again.',
        },
        {
          c1: 'O our father! The measure is denied us, so send with us our brother that we may obtain the measure, surely we will guard him well.',
          c2: 'He said: Can I entrust him to you save as I entrusted his brother to you aforetime? Allah is better at guarding, and He is the Most Merciful of those who show mercy.',
          c3: 'And when they opened their belongings they discovered that their merchandise had been returned to them.',
          c4: 'He said: I will not send him with you till ye give me an undertaking in the name of Allah that ye will bring him back to me, unless ye are surrounded.',
          c5: 'And he said: O my sons! Go not in by one gate; go in by different gates.',
        },
        {
          c1: 'And when they entered in the manner which their father had enjoined, it would have naught availed them as against Allah; it was but a need of Jacob\'s soul which he thus satisfied',
          c2: 'Many commentators, Ibn Kathir among them, explain Jacob’s advice as a precaution against the evil eye falling on so many brothers entering together.',
        },
        {
          c1: 'And when they went in before Joseph, he took his brother unto him, saying: Lo! I, even I, am thy brother, therefore sorrow not for what they did.',
        },
        {
          c1: 'And when he provided them with their provision, he put the drinking-cup in his brother\'s saddlebag, and then a crier cried: O camel-riders! Lo! ye are surely thieves!',
          c2: 'They cried, coming toward them: What is it ye have lost?',
          c3: 'They said: We have lost the king\'s cup, and he who bringeth it shall have a camel-load, and I (said Joseph) am answerable for it.',
          c4: 'They said: By Allah, well ye know we came not to do evil in the land, and are no thieves.',
          c5: 'They said: The penalty for it! He in whose bag (the cup) is found, he is the penalty for it. Thus we requite wrong-doers.',
          c6: 'Then he (Joseph) began the search with their bags before his brother\'s bag, then he produced it from his brother\'s bag.',
          c7: 'Thus did We contrive for Joseph. He could not have taken his brother according to the king\'s law unless Allah willed.',
        },
        {
          c1: 'They said: If he stealeth, a brother of his stole before. But Joseph kept it secret in his soul and revealed it not unto them.',
          c2: 'O ruler of the land! Lo! he hath a very aged father, so take one of us instead of him.',
          c3: 'He said: Allah forbid that we should seize save him with whom we found our property; then truly we should be wrong-doers.',
          c4: 'The eldest of them said: Know ye not how your father took an undertaking from you in Allah\'s name and how ye failed in the case of Joseph aforetime?',
          c5: 'Therefore I shall not go forth from the land until my father giveth leave or Allah judgeth for me.',
        },
        {
          c1: 'Return unto your father and say: O our father! Lo! thy son hath stolen.',
          c2: 'Nay, but your minds have beguiled you into something. (My course is) comely patience! It may be that Allah will bring them all unto me.',
          c3: 'And he turned away from them and said: Alas, my grief for Joseph! And his eyes were whitened with the sorrow that he was suppressing.',
          c4: 'They said: By Allah, thou wilt never cease remembering Joseph till thy health is ruined or thou art of those who perish!',
          c5: 'He said: I expose my distress and anguish only unto Allah, and I know from Allah that which ye know not.',
          c6: 'Go, O my sons, and ascertain concerning Joseph and his brother, and despair not of the Spirit of Allah.',
        },
      ],
    },
    // -------------------------------------------------------------------------
    reunion: {
      title: 'The family reunion',
      subtitle: '“This is the interpretation of my dream of old”',
      shots: [
        {
          c1: 'O ruler! Misfortune hath touched us and our folk, and we bring but poor merchandise, so fill for us the measure and be charitable unto us.',
          c2: 'He said: Know ye what ye did unto Joseph and his brother in your ignorance?',
          c3: 'They said: Is it indeed thou who art Joseph? He said: I am Joseph and this is my brother. Allah hath shown us favour.',
          c4: 'They said: By Allah, verily Allah hath preferred thee above us, and we were indeed sinful.',
          c5: 'He said: Have no fear this day! May Allah forgive you, and He is the Most Merciful of those who show mercy.',
        },
        {
          c1: 'Go with this shirt of mine and lay it on my father\'s face, he will become (again) a seer; and come to me with all your folk.',
          c2: 'When the caravan departed their father had said: Truly I am conscious of the breath of Joseph, though ye call me dotard.',
          c3: '(Those around him) said: By Allah, lo! thou art in thine old aberration.',
          c4: 'Then, when the bearer of glad tidings came, he laid it on his face and he became a seer once more.',
          c5: 'He said: Said I not unto you that I know from Allah that which ye know not?',
        },
        {
          c1: 'They said: O our father! Ask forgiveness of our sins for us, for lo! we were sinful.',
          c2: 'He said: I shall ask forgiveness for you of my Lord. Lo! He is the Forgiving, the Merciful.',
        },
        {
          c1: 'And when they came in before Joseph, he took his parents unto him, and said: Come into Egypt safe, if Allah will!',
          c2: 'And he placed his parents on the dais and they fell down before him prostrate',
          c3: 'and he said: O my father! This is the interpretation of my dream of old. My Lord hath made it true',
          c4: 'Commentators, among them Ibn Kathir, understand the eleven stars as his eleven brothers and the sun and the moon as his parents, and explain the prostration as a greeting of honour permitted in their law — not worship.',
        },
        {
          c1: 'He hath shown me kindness, since He took me out of the prison and hath brought you from the desert after Satan had made strife between me and my brethren.',
          c2: 'O my Lord! Thou hast given me (something) of sovereignty and hast taught me (something) of the interpretation of events - Creator of the heavens and the earth!',
          c3: 'Thou art my Protecting Guardian in the world and the Hereafter. Make me to die muslim (unto Thee), and join me to the righteous.',
        },
      ],
    },
  },

  objects: {
    'night-sky': {
      name: 'The sky of the dream',
      sections: {
        quran: 'Lo! I saw in a dream eleven planets and the sun and the moon, I saw them prostrating themselves unto me.',
        note: 'Translation note: kawkab can mean a star, a planet or any bright heavenly body; Pickthall writes “planets”, many translators “stars”.',
        recon: 'The arc of eleven lights with the sun and the moon, bowing toward the dreamer, is a symbolic illustration. The Quran does not describe how they appeared.',
        meaning: 'The dream’s meaning is given at the end of the story, in the reunion (12:100).',
      },
    },
    tent: {
      name: 'Jacob’s tent',
      sections: {
        quran: 'Thus thy Lord will prefer thee and will teach thee the interpretation of events, and will perfect His grace upon thee and upon the family of Jacob',
        recon: 'A goat-hair tent of a pastoral family. The Quran says Joseph later brought his family “from the desert” (12:100), but it does not describe their dwelling or name the place.',
        depiction: 'Prophet Ya’qub (Jacob) is shown as a quiet seated silhouette, from behind or at a distance, never with a face.',
      },
    },
    camp: {
      name: 'The encampment',
      sections: {
        summary: 'Jacob’s sons were many — “a band” (12:8, 12:14) — and the family lived away from the towns, “in the desert” (12:100).',
        recon: 'The tents, flocks, fold, hearth and hills are an artistic reconstruction. Their number and arrangement are invented.',
      },
    },
    'false-shirt': {
      name: 'The shirt with false blood',
      sections: {
        quran: 'And they came with false blood on his shirt. He said: Nay, but your minds have beguiled you into something. (My course is) comely patience.',
        interp: 'Many commentators, among them al-Tabari and Ibn Kathir, relate that the shirt was not torn — a sign that the story of the wolf was untrue.',
        recon: 'The shirt is shown laid before Jacob, with only a faint dark stain.',
      },
    },
    'glad-shirt': {
      name: 'Joseph’s shirt',
      sections: {
        quran: 'Go with this shirt of mine and lay it on my father\'s face, he will become (again) a seer; and come to me with all your folk.',
        quran2: 'Then, when the bearer of glad tidings came, he laid it on his face and he became a seer once more.',
        summary: 'Three shirts mark the story: the shirt with false blood (12:18), the shirt torn from behind (12:25–28), and this shirt that brings good news (12:93, 12:96).',
      },
    },
    'the-well': {
      name: 'The well',
      sections: {
        quran: 'fling him into the depth of the pit; some caravan will find him.',
        quran2: 'And there came a caravan, and they sent their waterdrawer. He let down his pail (into the pit).',
        recon: 'The Quran speaks of the depth of a pit (al-jubb) from which travellers drew water. Its location is not given and none is claimed here: the stone ring, the shaft and the landscape are invented.',
      },
    },
    wilderness: {
      name: 'The wilderness',
      sections: {
        summary: 'The brothers took Joseph away from his father and agreed to place him in the depth of the pit (12:15).',
        recon: 'The rocky wilderness, the acacia and the caravan track are an artistic setting.',
      },
    },
    caravan: {
      name: 'The caravan',
      sections: {
        quran: 'And there came a caravan, and they sent their waterdrawer.',
        recon: 'The caravan’s camels, loads and travellers are reconstructions; the Quran does not say who the travellers were or where they were going, beyond bringing him to Egypt (12:21).',
      },
    },
    coins: {
      name: 'A few silver coins',
      sections: {
        quran: 'And they sold him for a low price, a number of silver coins; and they attached no value to him.',
        interp: 'Commentators differ over who sold him: al-Tabari records reports that his brothers sold him to the caravan, and others that the caravan sold him in Egypt.',
      },
    },
    nile: {
      name: 'The river valley',
      sections: {
        summary: 'The Quran says that “he of Egypt” bought him (12:21) and later that the family came “into Egypt” (12:99).',
        recon: 'The green valley with its great river is an artistic setting for Egypt. No particular place or date is claimed.',
      },
    },
    house: {
      name: 'The household',
      sections: {
        quran: 'Receive him honourably. Perchance he may prove useful to us or we may adopt him as a son.',
        interp: 'The Quran does not name the master of the house; it calls him al-ʿAzīz (“the ruler” in Pickthall, 12:30, 12:51). Commentators such as Ibn Kathir explain this as the title of a high official of Egypt. Later sources give names for him and his wife; they are not used here.',
        recon: 'The courtyard, pool, portico and rooms are inspired by houses of ancient Egypt; they are not a reconstruction of the actual house.',
      },
    },
    garden: {
      name: 'The garden',
      sections: {
        quran: 'And when he reached his prime We gave him wisdom and knowledge. Thus We reward the good.',
        recon: 'The garden grows over the chapter to suggest the passing years. The Quran does not say how many years passed.',
      },
    },
    doors: {
      name: 'The doors',
      sections: {
        quran: 'She bolted the doors and said: Come! He said: I seek refuge in Allah!',
        quran2: 'And they raced with one another to the door, and she tore his shirt from behind, and they met her lord and master at the door.',
        recon: 'This part of the story is shown with restraint: only the doors closing and the race to the door, from a distance. The plan of the rooms is invented.',
      },
    },
    'torn-shirt': {
      name: 'The shirt torn from behind',
      sections: {
        quran: 'And if his shirt is torn from behind, then she hath lied and he is of the truthful.',
        quran2: 'So when he saw his shirt torn from behind, he said: Lo! this is of the guile of you women.',
        recon: 'The tear is shown on the back of his robe. Who the witness “of her own folk” was is not stated in the Quran; the figure shown is anonymous.',
      },
    },
    banquet: {
      name: 'The banquet',
      sections: {
        quran: 'she sent to them and prepared for them a cushioned couch (to lie on at the feast) and gave to every one of them a knife',
        quran2: 'And when they saw him they exalted him and cut their hands, exclaiming: Allah Blameless! This is not a human being. This is no other than some gracious angel.',
        interp: 'Some commentators, as Ibn Kathir relates, mention fruit served with the knives; the Quran itself names only the couches and the knives.',
        recon: 'The hall, its couches and lamps are a reconstruction. The cutting of the hands is shown only by fallen knives; no injury is depicted.',
      },
    },
    prison: {
      name: 'The prison',
      sections: {
        quran: 'He said: O my Lord! Prison is more dear than that unto which they urge me',
        quran2: 'so he (Joseph) stayed in prison for some years.',
        recon: 'The Quran does not describe the prison. The stone hall, its door, window and yard are an artistic reconstruction.',
      },
    },
    'companions-dreams': {
      name: 'The two prisoners’ dreams',
      sections: {
        quran: 'One of them said: I dreamed that I was pressing wine. The other said: I dreamed that I was carrying upon my head bread whereof the birds were eating.',
        quran2: 'As for one of you, he will pour out wine for his lord to drink; and as for the other, he will be crucified so that the birds will eat from his head.',
        summary: 'Before interpreting, Joseph speaks to them of the One God (12:37–40).',
        recon: 'The dreams are pictured as symbolic images. What befell the second man is not shown.',
      },
    },
    window: {
      name: 'The light of the window',
      sections: {
        quran: 'But Satan caused him to forget to mention it to his lord, so he (Joseph) stayed in prison for some years.',
        interp: 'Commentators such as Ibn Kathir report that biḍʿ (“some”) means a number from three to nine.',
        recon: 'The high window and its moving light are used to show time passing.',
      },
    },
    throne: {
      name: 'The king and his throne',
      sections: {
        quran: 'And the king said: Bring him unto me that I may attach him to my person.',
        interp: 'The Quran calls him “the king” (al-malik) and does not name him. Some commentators give him a name taken from earlier reports, and historians’ proposals about which ruler this was vary; none is used here.',
        recon: 'The columned hall, dais and throne are inspired by ancient Egyptian architecture; they are not a reconstruction of a known palace.',
      },
    },
    notables: {
      name: 'The notables',
      sections: {
        quran: 'They answered: Jumbled dreams! And we are not knowing in the interpretation of dreams.',
        recon: 'The king’s council is shown as rows of faceless officials. Their number and dress are invented.',
      },
    },
    'fat-cows': {
      name: 'Seven fat cows',
      sections: {
        quran: 'seven fat kine which seven lean were eating',
        quran2: 'He said: Ye shall sow seven years as usual, but that which ye reap, leave it in the ear, all save a little which ye eat.',
        interp: 'Commentators such as al-Tabari and Ibn Kathir understand the fat cows as seven years of plenty.',
      },
    },
    'lean-cows': {
      name: 'Seven lean cows',
      sections: {
        quran: 'seven fat kine which seven lean were eating',
        quran2: 'Then after that will come seven hard years which will devour all that ye have prepared for them, save a little of that which ye have stored.',
        interp: 'Commentators such as al-Tabari and Ibn Kathir understand the lean cows as seven years of hardship that consume what the good years stored.',
      },
    },
    'green-ears': {
      name: 'Seven green ears of grain',
      sections: {
        quran: 'and seven green ears of corn and other (seven) dry.',
        interp: 'Commentators such as al-Tabari and Ibn Kathir read the green ears, like the fat cows, as the years of plenty.',
      },
    },
    'dry-ears': {
      name: 'Seven dry ears of grain',
      sections: {
        quran: 'and seven green ears of corn and other (seven) dry.',
        interp: 'Commentators such as al-Tabari and Ibn Kathir read the dry ears, like the lean cows, as the years of hardship.',
      },
    },
    fields: {
      name: 'The fields',
      sections: {
        quran: 'He said: Ye shall sow seven years as usual, but that which ye reap, leave it in the ear, all save a little which ye eat.',
        recon: 'Irrigated plots in a river valley, ripening and harvested over the years of plenty and left bare in the years of hardship — an artistic illustration.',
      },
    },
    granaries: {
      name: 'The storehouses',
      sections: {
        quran: 'He said: Set me over the storehouses of the land. Lo! I am a skilled custodian.',
        summary: 'Grain reaped in the good years was stored in the ear, all but a little, to last through the hard years (12:47–48).',
        recon: 'The domed granaries are modelled loosely on grain stores known from ancient Egyptian models and paintings. The Quran does not describe the storehouses.',
      },
    },
    measure: {
      name: 'The measure of grain',
      sections: {
        quran: 'See ye not that I fill up the measure and I am the best of hosts?',
        quran2: 'and we shall have the extra measure of a camel (load).',
        recon: 'The measuring vessel, sacks and heaps of grain are reconstructions.',
      },
    },
    gates: {
      name: 'The different gates',
      sections: {
        quran: 'And he said: O my sons! Go not in by one gate; go in by different gates.',
        interp: 'Many commentators, Ibn Kathir among them, explain the advice as a precaution against the evil eye falling on so many brothers entering together.',
        recon: 'The town wall with three gates is an artistic setting.',
      },
    },
    saddlebags: {
      name: 'The saddlebags',
      sections: {
        quran: 'He said unto his young men: Place their merchandise in their saddlebags, so that they may know it when they go back to their folk, and so will come again.',
        quran2: 'And when they opened their belongings they discovered that their merchandise had been returned to them.',
      },
    },
    cup: {
      name: 'The king’s cup',
      sections: {
        quran: 'he put the drinking-cup in his brother\'s saddlebag',
        quran2: 'Then he (Joseph) began the search with their bags before his brother\'s bag, then he produced it from his brother\'s bag.',
        summary: 'The Quran says this was so that Joseph could keep his brother with him, which the king’s law would not otherwise have allowed (12:76).',
        recon: 'The cup’s shape and material are not described; the one shown is an artistic choice.',
      },
    },
    dais: {
      name: 'The dais',
      sections: {
        quran: 'And he placed his parents on the dais and they fell down before him prostrate, and he said: O my father! This is the interpretation of my dream of old. My Lord hath made it true',
        interp: 'Commentators, among them Ibn Kathir, explain the prostration as a greeting of honour permitted in their law, not worship. Commentators differ over whether “his parents” were his father and mother or his father and his maternal aunt.',
        recon: 'The terrace, its columns and the dusk over the river are an artistic setting.',
      },
    },
    'reunion-sky': {
      name: 'The dream fulfilled',
      sections: {
        quran: 'O my father! This is the interpretation of my dream of old. My Lord hath made it true',
        interp: 'Commentators, among them Ibn Kathir, understand the eleven stars as his eleven brothers and the sun and the moon as his parents.',
        recon: 'The eleven lights, the sun and the moon return in the sky only as a symbolic echo of the first chapter.',
      },
    },
    joseph: {
      name: 'Prophet Yusuf (Joseph)',
      sections: {
        quran: 'And when he reached his prime We gave him wisdom and knowledge. Thus We reward the good.',
        summary: 'Surah Yusuf follows him from his dream as a boy, through the well, slavery, temptation and prison, to authority in Egypt and the reunion with his family (12:4–101).',
        depiction: 'He is shown only as a dignified silhouette, seen from behind or at a distance, with a soft outline of light and no facial features. This is a design convention for respectful representation — not a claim that he literally emitted light.',
      },
    },
    jacob: {
      name: 'Prophet Ya’qub (Jacob)',
      sections: {
        quran: 'He said: I expose my distress and anguish only unto Allah, and I know from Allah that which ye know not.',
        summary: 'Twice he answers loss with “comely patience” (12:18, 12:83), and he tells his sons never to despair of the Spirit of God (12:87).',
        depiction: 'Like Joseph, he is shown only as a silhouette, from behind or at a distance, without a face.',
      },
    },
  },

  dream: {
    title: 'Examine the king’s dream',
    intro: 'The king saw four images — and only these four (12:43). Select one to see what the verse says, what Joseph answered, and how commentators have understood it.',
    symbols: {
      'fat-cows': {
        name: 'Seven fat cows',
        seen: 'I saw in a dream seven fat kine which seven lean were eating',
        answer: 'Ye shall sow seven years as usual, but that which ye reap, leave it in the ear, all save a little which ye eat.',
        meaning: 'Commentators such as al-Tabari and Ibn Kathir understand the seven fat cows as seven years of plenty.',
      },
      'lean-cows': {
        name: 'Seven lean cows',
        seen: 'seven fat kine which seven lean were eating',
        answer: 'Then after that will come seven hard years which will devour all that ye have prepared for them, save a little of that which ye have stored.',
        meaning: 'Commentators such as al-Tabari and Ibn Kathir understand the seven lean cows as seven hard years. The lean “eating” the fat matches the hard years consuming what the good years stored.',
      },
      'green-ears': {
        name: 'Seven green ears',
        seen: 'and seven green ears of corn and other (seven) dry.',
        answer: 'Ye shall sow seven years as usual, but that which ye reap, leave it in the ear, all save a little which ye eat.',
        meaning: 'Commentators such as al-Tabari and Ibn Kathir read the green ears, like the fat cows, as the years of plenty — and Joseph’s advice keeps the harvest in the ear.',
      },
      'dry-ears': {
        name: 'Seven dry ears',
        seen: 'and seven green ears of corn and other (seven) dry.',
        answer: 'Then after that will come seven hard years which will devour all that ye have prepared for them, save a little of that which ye have stored.',
        meaning: 'Commentators such as al-Tabari and Ibn Kathir read the dry ears, like the lean cows, as the years of hardship.',
      },
    },
    timelineTitle: 'Joseph’s answer, year by year (12:47–49)',
    plenty: 'Seven years of sowing',
    hardship: 'Seven hard years',
    relief: 'A year of relief',
    reliefQuote: 'Then, after that, will come a year when the people will have plenteous crops and when they will press (wine and oil).',
    reliefNote: 'Commentators, among them Ibn Kathir, note that this year of relief is part of Joseph’s answer but not one of the dream’s images.',
    onlyFour: 'No other symbols are shown: the meadow, the water and the mist are only an artistic setting for the dream.',
    seenLabel: 'In the dream',
    answerLabel: 'Joseph’s answer',
    meaningLabel: 'As commentators read it',
  },

  reflection: {
    patience: 'Jacob meets the loss of one son and then another with “comely patience” and does not despair of God’s mercy (12:18, 12:83, 12:87).',
    integrity: 'Joseph refuses wrongdoing, preferring prison (12:23, 12:33), and asks that his innocence be established before he leaves it (12:50–52).',
    knowledge: 'Joseph attributes his knowledge of interpretation to what his Lord taught him (12:37, 12:101).',
    stewardship: 'Given authority, he asks for the storehouses and prepares for the years of hardship (12:47–49, 12:55).',
    forgiveness: 'When his brothers recognise him, he says: “Have no fear this day! May Allah forgive you” (12:92).',
    fulfilment: 'The dream of the first chapter is fulfilled in the last: “This is the interpretation of my dream of old” (12:4, 12:100).',
  },
};

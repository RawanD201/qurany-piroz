import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account, in the narrator's own words. Every line is
 * labelled with its kind:
 *  - quran: what the Quran says. Text in double quotation marks is quoted
 *    verbatim from Pickthall's translation of the cited verse (tested).
 *  - history: a historical report, always with its source.
 *  - interpretation: a commentator's reading or a link between a verse and an
 *    event, with its source.
 *  - artistic: what the experience reconstructs.
 * No dialogue is invented for anyone, and hadith are paraphrased, not quoted.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'mount-uhud': {
    title: 'Mount Uhud',
    subtitle: 'The mountain, the plain and the camp',
    narration: [
      {
        kind: 'artistic',
        text: 'The land north of Medina in its true size: the long granite ridge of Uhud, a small hill before it, the dry bed of Qanāh and an open plain. The heights are measured; the hill’s own shape is a reconstruction.',
      },
      {
        kind: 'history',
        text: 'Reports place the battle in Shawwal of the third year after the Hijra (early 625 CE), about a year after Badr. The Quraysh of Mecca came with about three thousand men and camped on the plain near Uhud.',
        sources: ['ibn-kathir-121', 'ibn-ishaq'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators read Al ʿImran from verse 121 onwards as speaking about Uhud. The Quran names Badr (3:123) but not Uhud; it speaks of “the day when the two armies met” (3:166).',
        sources: ['ibn-kathir-121'],
      },
      {
        kind: 'quran',
        text: 'The passage opens: “And when thou settedst forth at daybreak from thy housefolk to assign to the believers their positions for the battle, Allah was Hearer, Knower” (3:121).',
      },
      {
        kind: 'quran',
        text: 'It recalls Badr — “Allah had already given you the victory at Badr, when ye were contemptible” (3:123) — and tells the listeners to “travel in the land and see the nature of the consequence for those who did deny” (3:137).',
      },
    ],
  },
  'setting-out': {
    title: 'Setting out',
    subtitle: 'Consultation, the march, and those who turned back',
    narration: [
      {
        kind: 'history',
        text: 'Before the battle the Prophet ﷺ consulted his companions about staying in Medina or going out to meet the Quraysh. They favoured going out; once he had put on his armour and decided, he did not turn back.',
        sources: ['bukhari-itisam', 'ibn-ishaq'],
      },
      {
        kind: 'quran',
        text: 'The passage later tells him: “consult with them upon the conduct of affairs. And when thou art resolved, then put thy trust in Allah” (3:159).',
      },
      {
        kind: 'history',
        text: 'About a thousand set out. On the way, at a place called al-Shawt, ʿAbdullāh ibn Ubayy turned back towards Medina with about a third of them.',
        sources: ['ibn-kathir-121', 'bukhari-4050'],
      },
      {
        kind: 'quran',
        text: 'The Quran speaks of those “unto whom it was said: Come, fight in the way of Allah, or defend yourselves. They answered: If we knew aught of fighting we would follow you” (3:167).',
      },
      {
        kind: 'quran',
        text: 'It also says: “When two parties of you almost fell away, and Allah was their Protecting Friend. In Allah let believers put their trust” (3:122).',
      },
      {
        kind: 'history',
        text: 'Jābir ibn ʿAbdullāh said that this verse was revealed about his own people, Banū Salimah and Banū Ḥārithah — and that he was glad of it, because it says Allah was their Protecting Friend.',
        sources: ['bukhari-4051'],
      },
    ],
  },
  positions: {
    title: 'Taking positions',
    subtitle: 'The mountain behind, the archers on the hill',
    narration: [
      {
        kind: 'history',
        text: 'The believers, about seven hundred, took up their position in the valley at the foot of Uhud, with the mountain behind them.',
        sources: ['ibn-kathir-121'],
      },
      {
        kind: 'history',
        text: 'The Prophet ﷺ placed fifty archers under ʿAbdullāh ibn Jubayr on a small hill and told them to hold their place whatever they saw — whether the believers were winning or losing — until he sent for them.',
        sources: ['bukhari-3039', 'bukhari-4043'],
      },
      {
        kind: 'history',
        text: 'The Quraysh drew up opposite with horsemen on their wings. Reports name Khālid ibn al-Walīd, who later became a Muslim, as the commander of one wing.',
        sources: ['ibn-kathir-121'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators differ on whether the promise of angels in 3:124–125 was made at Badr or at Uhud. The verses make the help conditional — “if ye persevere, and keep from evil” (3:125) — and add: “Victory cometh only from Allah, the Mighty, the Wise” (3:126).',
        sources: ['ibn-kathir-121'],
      },
      {
        kind: 'artistic',
        text: 'The formations, the hill’s shape and the distances between the ranks are reconstructions. Each silhouette stands for several people, keeping the reported proportions; no exact formation is claimed.',
      },
    ],
  },
  'first-encounter': {
    title: 'The first encounter',
    subtitle: '“When ye routed them by His leave”',
    narration: [
      {
        kind: 'quran',
        text: '“Allah verily made good His promise unto you when ye routed them by His leave” (3:152).',
      },
      {
        kind: 'history',
        text: 'The reports describe the Quraysh giving way at the start and falling back towards their camp.',
        sources: ['bukhari-3039', 'bukhari-4043'],
      },
      {
        kind: 'artistic',
        text: 'The encounter is shown only from a distance, as movement and dust. No fighting, no weapons in use and no injuries are shown; paths and timings are reconstructed.',
      },
      {
        kind: 'quran',
        text: '“If Allah is your helper none can overcome you, and if He withdraw His help from you, who is there who can help you after Him? In Allah let believers put their trust” (3:160).',
      },
    ],
  },
  'archers-hill': {
    title: 'The archers’ hill',
    subtitle: 'Disagreement and disobedience',
    narration: [
      {
        kind: 'history',
        text: 'Seeing the Quraysh fall back, most of the archers said the battle was won and went down for the spoils. ʿAbdullāh ibn Jubayr reminded them of the Prophet’s firm instruction, but they went.',
        sources: ['bukhari-3039', 'bukhari-4043'],
      },
      {
        kind: 'quran',
        text: 'The Quran speaks to the believers together: “until (the moment) when your courage failed you, and ye disagreed about the order and ye disobeyed, after He had shown you that for which ye long” (3:152).',
      },
      {
        kind: 'quran',
        text: '“Some of you desired the world, and some of you desired the Hereafter. Therefore He made you flee from them, that He might try you. Yet now He hath forgiven you” (3:152).',
      },
      {
        kind: 'interpretation',
        text: 'Commentators connect the disagreement in 3:152 especially with the archers. The verse itself addresses the believers as a whole, names more than one cause, and ends with forgiveness; it does not place the outcome on any one person.',
        sources: ['ibn-kathir-152'],
      },
      {
        kind: 'artistic',
        text: 'A few figures stay on the hill with their commander. The reports used here do not say how many stayed, so the split shown is a reconstruction.',
      },
    ],
  },
  reversal: {
    title: 'The reversal',
    subtitle: 'Confusion, and the call from behind',
    narration: [
      {
        kind: 'history',
        text: 'With the hill left open, Quraysh horsemen came round upon the believers from behind, and those who had fallen back returned.',
        sources: ['ibn-kathir-152', 'ibn-kathir-121'],
      },
      {
        kind: 'history',
        text: 'Confusion followed. The believers could not tell where to go, and in one report some ranks even turned on one another without recognising them.',
        sources: ['bukhari-4043', 'bukhari-4065'],
      },
      {
        kind: 'quran',
        text: '“When ye climbed (the hill) and paid no heed to anyone, while the messenger, in your rear, was calling you (to fight)” (3:153).',
      },
      {
        kind: 'history',
        text: 'A cry went up that the Prophet ﷺ had been killed, and some lost heart. He had been wounded, but he was alive.',
        sources: ['ibn-kathir-144', 'muslim-1791'],
      },
      {
        kind: 'quran',
        text: '“Muhammad is but a messenger, messengers (the like of whom) have passed away before him. Will it be that, when he dieth or is slain, ye will turn back on your heels?” (3:144).',
      },
      {
        kind: 'artistic',
        text: 'Many are shown gathering higher up, in the gorge of Uhud, where the reports say they withdrew; the symbolic light goes with them.',
      },
    ],
  },
  'grief-and-security': {
    title: 'Grief, then security',
    subtitle: 'The trial, and its meaning',
    narration: [
      {
        kind: 'quran',
        text: '“Therefor He rewarded you grief for (his) grief, that (He might teach) you not to sorrow either for that which ye missed or for that which befell you” (3:153).',
      },
      {
        kind: 'quran',
        text: '“Then, after grief, He sent down security for you. As slumber did it overcome a party of you” (3:154). Another party, anxious for themselves, thought wrongly of Allah (3:154).',
      },
      {
        kind: 'history',
        text: 'Abū Ṭalḥa recalled being among those overcome by slumber that day, his sword slipping from his hand again and again.',
        sources: ['bukhari-4068'],
      },
      {
        kind: 'quran',
        text: '“If ye have received a blow, the (disbelieving) people have received a blow the like thereof. These are (only) the vicissitudes which We cause to follow one another for mankind” (3:140).',
      },
      {
        kind: 'quran',
        text: '“Lo! those of you who turned back on the day when the two hosts met, Satan alone it was who caused them to backslide, because of some of that which they have earned. Now Allah hath forgiven them” (3:155).',
      },
      {
        kind: 'history',
        text: 'The Quraysh did not go on to Medina. They left the field and turned for home.',
        sources: ['bukhari-4077', 'ibn-kathir-172'],
      },
    ],
  },
  'the-fallen': {
    title: 'Those who were slain',
    subtitle: 'The resting place at Uhud',
    narration: [
      {
        kind: 'history',
        text: 'About seventy of the believers were killed at Uhud. Among them were Ḥamza ibn ʿAbd al-Muṭṭalib, the Prophet’s uncle, and Muṣʿab ibn ʿUmayr.',
        sources: ['bukhari-3039', 'bukhari-4045'],
      },
      {
        kind: 'history',
        text: 'They were buried there at Uhud, two together, without washing; the Prophet ﷺ said he would be a witness for them.',
        sources: ['bukhari-1343'],
      },
      {
        kind: 'quran',
        text: '“Think not of those, who are slain in the way of Allah, as dead. Nay, they are living. With their Lord they have provision” (3:169).',
      },
      {
        kind: 'history',
        text: 'Ibn ʿAbbās reports that this verse was revealed about those who were killed at Uhud.',
        sources: ['abudawud-2520'],
      },
      {
        kind: 'quran',
        text: 'To those who said the fallen would have lived had they stayed at home, the answer is: “Then avert death from yourselves if ye are truthful” (3:168). “No soul can ever die except by Allah\'s leave and at a term appointed” (3:145).',
      },
      {
        kind: 'artistic',
        text: 'The stones are a quiet reconstruction. They do not show the real graves, their number or their arrangement.',
      },
    ],
  },
  'hamra-al-asad': {
    title: 'Answering the call',
    subtitle: 'The march to Ḥamrāʾ al-Asad',
    narration: [
      {
        kind: 'history',
        text: 'After the Quraysh had gone, the Prophet ﷺ feared they would return and asked who would follow them. ʿĀʾisha reports that seventy men went out, among them Abū Bakr and al-Zubayr.',
        sources: ['bukhari-4077'],
      },
      {
        kind: 'history',
        text: 'The biographies say that those who had fought at Uhud set out the next day, wounded as they were, as far as Ḥamrāʾ al-Asad, and that the Quraysh did not come back.',
        sources: ['ibn-kathir-172', 'ibn-ishaq'],
      },
      {
        kind: 'quran',
        text: '“As for those who heard the call of Allah and His messenger after the harm befell them (in the fight); for such of them as do right and ward off (evil), there is great reward” (3:172).',
      },
      {
        kind: 'quran',
        text: '“Those unto whom men said: Lo! the people have gathered against you, therefor fear them. (The threat of danger) but increased the faith of them and they cried: Allah is Sufficient for us! Most Excellent is He in Whom we trust!” (3:173).',
      },
      {
        kind: 'quran',
        text: '“So they returned with grace and favour from Allah, and no harm touched them” (3:174).',
      },
      {
        kind: 'artistic',
        text: 'The road and the column are reconstructed, and the direction of Ḥamrāʾ al-Asad, which lies beyond the land shown here, is given only roughly. Reports differ on how many went; the column is representative.',
      },
    ],
  },
  reflection: {
    title: 'Reflection',
    subtitle: 'Perseverance, sincerity and accountability',
    narration: [
      {
        kind: 'quran',
        text: 'Perseverance: “Faint not nor grieve, for ye will overcome them if ye are (indeed) believers” (3:139). The believers are reminded of earlier prophets’ companions who “quailed not for aught that befell them” (3:146).',
      },
      {
        kind: 'quran',
        text: 'Sincerity: the passage sets those who desired the world beside those who desired the Hereafter (3:152), and says that Allah will “separate the wicked from the good” (3:179).',
      },
      {
        kind: 'quran',
        text: 'Accountability: when they asked “How is this?”, they were told “It is from yourselves” (3:165) — and also that what befell them “was by permission of Allah; that He might know the true believers” (3:166).',
      },
      {
        kind: 'interpretation',
        text: 'Read together, the verses name many things at once — disagreement, disobedience, desire for the world, Satan’s prompting, hypocrisy, and Allah’s testing and forgiveness. They do not reduce what happened to the act of any one person.',
        sources: ['ibn-kathir-152'],
      },
      {
        kind: 'quran',
        text: 'Mercy: “It was by the mercy of Allah that thou wast lenient with them (O Muhammad)” — and he is told to pardon them, ask forgiveness for them and consult with them (3:159). “Allah is Informed of what ye do” (3:180).',
      },
      {
        kind: 'artistic',
        text: 'The whole passage, 3:121–180, can be read in Arabic with Pickthall’s translation from the Verses panel. This narration only summarises; it is not a translation.',
      },
    ],
  },
};

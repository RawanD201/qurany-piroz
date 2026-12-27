import type { ChapterId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided account, in the narrator's own words. Lines marked
 * 'quran' quote Pickthall's translation verbatim inside “double quotation
 * marks”, always with the verse reference. Lines marked 'report' paraphrase
 * hadith and sirah reports and cite them; they never quote invented words and
 * do not put words in anyone's mouth beyond what the cited report records.
 */
export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-journey': {
    title: 'The journey towards Makkah',
    subtitle: 'Setting out for ‘umrah, in ihram',
    narration: [
      {
        kind: 'report',
        text: 'In Dhul-Qa‘dah of the sixth year after the Hijrah (early 628 CE), the Prophet ﷺ set out from Madinah with his companions to perform ‘umrah, the lesser pilgrimage, at the Sacred Mosque in Makkah.',
        sources: ['bukhari-1778', 'ibn-ishaq'],
      },
      {
        kind: 'report',
        text: 'At Dhul-Hulayfah they entered ihram for ‘umrah, and the sacrificial animals were garlanded and marked — signs that they came as pilgrims, not to fight.',
        sources: ['bukhari-1694'],
      },
      {
        kind: 'quran',
        text: 'The surah later speaks of a vision given to the Prophet ﷺ: “Ye shall indeed enter the Inviolable Place of Worship, if Allah will, secure, (having your hair) shaven and cut, not fearing” (48:27).',
      },
      {
        kind: 'report',
        text: 'The reports give their number differently — about 1,300, 1,400 or 1,500 (Bukhari 4150–4155); Ibn Ishaq gives seven hundred. Far fewer people are shown here.',
        sources: ['bukhari-4150', 'ibn-ishaq'],
      },
      {
        kind: 'quran',
        text: 'Not everyone came. The surah speaks of “the wandering Arabs who were left behind”, who would excuse themselves afterwards (48:11).',
      },
    ],
  },
  halted: {
    title: 'Halted at al-Hudaybiyyah',
    subtitle: 'Barred from the Sacred Mosque',
    narration: [
      {
        kind: 'report',
        text: 'Word came that Quraysh were determined to keep them from the Ka‘bah, and that Khalid ibn al-Walid was near with a troop of horsemen. The Prophet ﷺ took another way, by a mountain path.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'Near the pass his camel, al-Qaswa’, knelt and would not rise. He said she had been held back by the One who held back the elephant, and that he would grant Quraysh any plan by which the sanctities of God were honoured.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'They camped at the far end of al-Hudaybiyyah, by a pit with little water. The reports say its water was soon used up, then flowed again after the Prophet ﷺ had an arrow placed in it — or, in another narration, after he made supplication and poured water into it.',
        sources: ['bukhari-2731', 'bukhari-4150'],
      },
      {
        kind: 'quran',
        text: 'The surah names what had happened: Quraysh “debarred you from the Inviolable Place of Worship, and debarred the offering from reaching its goal” (48:25).',
      },
      {
        kind: 'artistic',
        text: 'The tents, the camp’s layout and the shape of the pit are reconstructions. The sources do not describe how the camp was arranged.',
      },
    ],
  },
  envoys: {
    title: 'Envoys between the camp and Makkah',
    subtitle: 'Budayl, ‘Urwah, a man of Kinanah, Mikraz',
    narration: [
      {
        kind: 'report',
        text: 'Budayl ibn Warqa’ of Khuza‘ah came first. The Prophet ﷺ told him they had come for ‘umrah, not to fight, and offered Quraysh a truce for a period.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: '‘Urwah ibn Mas‘ud of Thaqif came next. Back with Quraysh, he said he had seen kings, yet never a leader honoured by his followers as these companions honoured Muhammad ﷺ, and urged them to accept the offer.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'Then came a man of Banu Kinanah — named al-Hulays by Ibn Ishaq. The garlanded animals were sent out before him and the pilgrims met him with the talbiyah; he returned saying such people should not be kept from the House. Mikraz ibn Hafs followed.',
        sources: ['bukhari-2731', 'ibn-ishaq'],
      },
      {
        kind: 'report',
        text: 'Anas reported that about eighty armed men of Makkah came down from al-Tan‘im to attack the camp by surprise; they were seized, then released.',
        sources: ['muslim-1808'],
      },
      {
        kind: 'quran',
        text: '“And He it is Who hath withheld men’s hands from you, and hath withheld your hands from them, in the valley of Mecca, after He had made you victors over them” (48:24).',
      },
    ],
  },
  'the-pledge': {
    title: 'The pledge under the tree',
    subtitle: 'Bay‘at al-Ridwan',
    narration: [
      {
        kind: 'report',
        text: 'The Prophet ﷺ sent ‘Uthman ibn ‘Affan to the leaders of Makkah. Ibn Ishaq says he was chosen because his kin there could protect him.',
        sources: ['bukhari-3698', 'ibn-ishaq'],
      },
      {
        kind: 'report',
        text: 'According to Ibn Ishaq, word reached the camp that ‘Uthman had been killed, and the companions were called to pledge allegiance. They did so beneath a tree — an acacia, according to Jabir.',
        sources: ['ibn-ishaq', 'muslim-1856'],
      },
      {
        kind: 'quran',
        text: '“Allah was well pleased with the believers when they swore allegiance unto thee beneath the tree, and He knew what was in their hearts, and He sent down peace of reassurance on them” (48:18).',
      },
      {
        kind: 'quran',
        text: '“Lo! those who swear allegiance unto thee (Muhammad), swear allegiance only unto Allah. The Hand of Allah is above their hands” (48:10).',
      },
      {
        kind: 'report',
        text: 'The reports describe the pledge differently: not to flee (Jabir), even unto death (Salamah ibn al-Akwa‘), or to stand firm with patience (Nafi‘, Ibn ‘Umar’s student). As ‘Uthman was away, the Prophet ﷺ pledged on his behalf with his own hand.',
        sources: ['muslim-1856', 'bukhari-2958', 'bukhari-3698'],
      },
      {
        kind: 'report',
        text: 'A year later, Ibn ‘Umar said, not two of them could agree which tree it had been. The tree shown here is a reconstruction.',
        sources: ['bukhari-2958', 'bukhari-4163'],
      },
    ],
  },
  'the-treaty': {
    title: 'The treaty is written',
    subtitle: 'Suhayl ibn ‘Amr and the terms',
    narration: [
      {
        kind: 'report',
        text: 'Quraysh sent Suhayl ibn ‘Amr to make peace. The Prophet ﷺ called a scribe — ‘Ali ibn Abi Talib, in other reports — to write the agreement.',
        sources: ['bukhari-2731', 'bukhari-2698'],
      },
      {
        kind: 'report',
        text: 'Suhayl would not accept the opening In the name of Allah, the Beneficent, the Merciful, and asked for In Your name, O Allah; nor would he accept Messenger of Allah, asking for Muhammad son of ‘Abdullah. The Prophet ﷺ agreed to both.',
        sources: ['bukhari-2731', 'muslim-1784'],
      },
      {
        kind: 'report',
        text: 'The Sahih reports give these terms: no entry to Makkah that year; a return the following year for three days, weapons sheathed; and anyone who came to the Muslims from Quraysh was to be sent back, but not the reverse.',
        sources: ['bukhari-2731', 'bukhari-2698', 'muslim-1784'],
      },
      {
        kind: 'report',
        text: 'Another report adds a truce of ten years. Ibn Ishaq also says that other tribes could join either side: Khuza‘ah allied with the Prophet ﷺ, and Banu Bakr with Quraysh.',
        sources: ['abudawud-2766', 'ibn-ishaq'],
      },
      {
        kind: 'quran',
        text: '“When those who disbelieve had set up in their hearts zealotry, the zealotry of the Age of Ignorance, then Allah sent down His peace of reassurance upon His messenger and upon the believers and imposed on them the word of self-restraint” (48:26).',
      },
      {
        kind: 'artistic',
        text: 'No copy of the document survives and the reports word it differently, so no text of the treaty is shown. The shade, the mats and the seating are reconstruction.',
      },
    ],
  },
  'the-reaction': {
    title: 'The immediate reaction',
    subtitle: 'Abu Jandal, and ‘Umar’s questions',
    narration: [
      {
        kind: 'report',
        text: 'While the terms were being settled, Abu Jandal, Suhayl’s own son, arrived in fetters, having escaped from Makkah. Suhayl insisted he be returned under the agreement, and he was sent back.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'The terms weighed heavily on many companions. ‘Umar ibn al-Khattab asked the Prophet ﷺ why they should accept them; he replied that he was God’s Messenger, would not disobey Him, and that God would help him. Abu Bakr gave ‘Umar the same answer.',
        sources: ['bukhari-2731', 'muslim-1785'],
      },
      {
        kind: 'report',
        text: '‘Umar also asked about the promise that they would go to the House. The Prophet ﷺ answered that he had not said it would be that year — and that they would go.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'Years later Sahl ibn Hunayf recalled the day of Abu Jandal as a lesson: to distrust one’s own judgement when it pulls against what the Prophet ﷺ had decided.',
        sources: ['bukhari-3181'],
      },
      {
        kind: 'quran',
        text: '“He it is Who sent down peace of reassurance into the hearts of the believers that they might add faith unto their faith” (48:4).',
      },
    ],
  },
  'the-sacrifice': {
    title: 'Sacrifice and shaving at al-Hudaybiyyah',
    subtitle: 'Umm Salamah’s counsel',
    narration: [
      {
        kind: 'report',
        text: 'When the agreement was concluded, the Prophet ﷺ told his companions to sacrifice their animals and shave their heads. None of them rose, though he said it three times.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'He went in to Umm Salamah, his wife, who was travelling with him. She advised him to go out without a word to anyone, sacrifice his own animal and call for his head to be shaved.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'He did so. Then they rose, sacrificed and shaved one another’s heads, pressing so hard in their distress that they almost hurt one another.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'quran',
        text: 'The vision had not been broken, only delayed: “Ye shall indeed enter the Inviolable Place of Worship, if Allah will, secure” (48:27).',
      },
      {
        kind: 'artistic',
        text: 'The sacrifice is not shown. The gathering by the animals is suggested from a distance.',
      },
    ],
  },
  'the-return': {
    title: 'The return, and Surat al-Fath',
    subtitle: 'Surat al-Fath is revealed',
    narration: [
      {
        kind: 'report',
        text: 'They turned back towards Madinah. On the way, by night, ‘Umar asked the Prophet ﷺ something three times and received no reply, and feared that a revelation had come about him.',
        sources: ['bukhari-4177'],
      },
      {
        kind: 'report',
        text: 'Then the Prophet ﷺ called him and said that a surah had been revealed to him that night which was dearer to him than everything the sun rises upon.',
        sources: ['bukhari-4177'],
      },
      {
        kind: 'quran',
        text: 'It opens: “Lo! We have given thee (O Muhammad) a signal victory” (48:1).',
      },
      {
        kind: 'report',
        text: '‘Umar asked whether this truce was indeed a victory, and the Prophet ﷺ said that it was.',
        sources: ['muslim-1785', 'bukhari-3181'],
      },
      {
        kind: 'report',
        text: 'Anas reported that these verses came while the companions were overwhelmed with grief, having sacrificed at al-Hudaybiyyah without reaching the House.',
        sources: ['muslim-1786'],
      },
    ],
  },
  'the-promise': {
    title: 'The promise fulfilled',
    subtitle: 'The following year, and what came after',
    narration: [
      {
        kind: 'report',
        text: 'A year later, in Dhul-Qa‘dah of 7 AH, they returned, performed the ‘umrah and stayed three days, as agreed.',
        sources: ['bukhari-4251', 'bukhari-1778'],
      },
      {
        kind: 'quran',
        text: '“Allah hath fulfilled the vision for His messenger in very truth” (48:27).',
      },
      {
        kind: 'report',
        text: 'Meanwhile, Abu Basir and others who escaped from Makkah, Abu Jandal among them, gathered by the coast and harried Quraysh’s caravans, until Quraysh themselves asked the Prophet ﷺ to receive whoever came to him.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'Ibn Ishaq reports that the truce ended in 8 AH, when Banu Bakr, allies of Quraysh, attacked Khuza‘ah, allies of the Prophet ﷺ. The conquest of Makkah followed.',
        sources: ['ibn-ishaq'],
      },
      {
        kind: 'interpretation',
        text: 'Al-Zuhri, as quoted by Ibn Ishaq, judged that no earlier victory in Islam had been greater: in the peace, people met and spoke freely, and many accepted Islam. Historians weigh the treaty’s effects in different ways.',
        sources: ['ibn-ishaq'],
      },
    ],
  },
  review: {
    title: 'Reflecting on Surat al-Fath',
    subtitle: 'Victory, reassurance, loyalty, patience, fulfilment',
    narration: [
      {
        kind: 'interpretation',
        text: 'The surah returns to a few themes: victory (48:1–3), the reassurance sent down upon the believers (48:4, 48:18, 48:26), loyalty to the pledge (48:10), and God’s promise fulfilled (48:27–28).',
        sources: ['tabari', 'ibn-kathir'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators differ on what “a signal victory” (48:1) means. Many, following Companions such as al-Bara’ ibn ‘Azib, hold that it is the treaty and the pledge at al-Hudaybiyyah; others read it as foretelling the conquest of Makkah, or include Khaybar.',
        sources: ['bukhari-4150', 'tabari', 'ibn-kathir'],
      },
      {
        kind: 'interpretation',
        text: 'The “near victory” promised to those who pledged (48:18) is commonly understood as Khaybar, taken soon after; other readings exist.',
        sources: ['tabari', 'ibn-kathir'],
      },
      {
        kind: 'quran',
        text: 'The surah ends by describing the believers: “hard against the disbelievers and merciful among themselves” (48:29).',
      },
      {
        kind: 'artistic',
        text: 'You can walk the valley, the camp, the tree and the meeting place, open any panel, or read the whole surah in Arabic with its translation.',
      },
    ],
  },
};

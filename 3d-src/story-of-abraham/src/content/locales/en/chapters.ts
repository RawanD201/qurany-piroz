import type { ChapterId, PartId } from '../../../core/types';
import type { ChapterText } from '../../i18n';

/**
 * Narration for the guided chapters (English).
 *
 * Everything told here is told in the Quran, and each line points to its verses. It is
 * written in the narrator's own words: it is NOT a translation. Nothing from other sources
 * is used, and names the Quran does not give are not given. Verses themselves are always
 * shown from the bundled Arabic text and the cited translation.
 */
export const partsEn: Record<PartId, string> = {
  people: 'Among his people',
  land: 'The blessed land',
  valley: 'The valley',
  guests: 'The guests',
  house: 'The House',
  peace: 'Peace be upon him',
};

export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-heavens': {
    title: 'The star, the moon and the sun',
    subtitle: 'He is shown the realm of the heavens',
    narration: [
      'God showed Abraham the realm of the heavens and the earth, so that he might be among those who are certain (6:75).',
      'When night covered him he saw a star, and said: “This is my Lord.” But when it set, he said: “I do not love those that set” (6:76).',
      'He saw the moon rising, and it set as well. “If my Lord does not guide me, I shall be among those who go astray” (6:77).',
      'Then he saw the sun rising: “This is my Lord; this is greater.” But it too went down (6:78).',
      '“My people, I am free of all that you set beside God. I have turned my face to Him who created the heavens and the earth” (6:78-79).',
    ],
  },
  'his-father': {
    title: 'His father',
    subtitle: 'A word from a son',
    narration: [
      'Abraham was a man of truth and a prophet (19:41). His father, Azar, took images for gods (6:74).',
      '“Father, why do you worship what neither hears nor sees, and can do nothing for you?” (19:42)',
      'Knowledge had come to him that had not come to his father: “Follow me, and I shall guide you to an even path” (19:43).',
      'His father said: “If you do not stop, I shall surely stone you. Leave me for a long while” (19:46).',
      '“Peace be upon you. I shall ask my Lord to forgive you” (19:47). He asked only because he had promised it; when it became clear to him that his father was an enemy of God, he disowned him (9:114).',
    ],
  },
  'the-idols': {
    title: 'The images',
    subtitle: 'A question to his people',
    narration: [
      'His people worshipped images, and stayed devoted to them all day long (26:71).',
      'He said to his father and his people: “What are these images to which you are so devoted?” (21:52)',
      '“Do they hear you when you call? Do they help you, or harm you?” (26:72-73)',
      'They said: “But we found our fathers doing so” (26:74).',
      '“They are enemies to me, but not so the Lord of the worlds, who created me and guides me, who gives me food and drink, and who heals me when I am ill” (26:77-80).',
    ],
  },
  'the-breaking': {
    title: 'The broken images',
    subtitle: 'All but the biggest of them',
    narration: [
      'He cast a look at the stars, and said: “I am ill” (37:88-89).',
      'So they turned their backs and left him (37:90).',
      'He went quietly to their gods and said: “Will you not eat? What is it with you, that you do not speak?” (37:91-92)',
      'Then he turned upon them, striking with his right hand (37:93).',
      'He broke them to pieces, all but the biggest of them, that they might turn to it (21:58).',
    ],
  },
  'the-question': {
    title: '“Ask them”',
    subtitle: 'Before the eyes of the people',
    narration: [
      'His people came hurrying (37:94). They said: “Who has done this to our gods?” (21:59)',
      '“We heard a young man speak of them; he is called Abraham.” They had him brought before the eyes of the people (21:60-61).',
      '“Did you do this to our gods, Abraham?” He said: “No, the biggest of them did it, this one. Ask them, if they can speak” (21:62-63).',
      'They turned to themselves and said: “It is you who do wrong.” Then they were turned about again: “You know well that these do not speak” (21:64-65).',
      '“Do you worship, instead of God, what can neither help you nor harm you? Will you not understand?” (21:66-67)',
    ],
  },
  'the-fire': {
    title: 'The fire',
    subtitle: 'Coolness and peace',
    narration: [
      'They said: “Build a structure for him, and throw him into the blaze” (37:97).',
      '“Burn him, and stand by your gods, if you will act!” (21:68)',
      'They planned against him, but God brought them low (37:98).',
      'God said: “Fire, be coolness and peace for Abraham” (21:69).',
      'So God saved him from the fire (29:24), and made them the greatest losers (21:70).',
    ],
  },
  'the-king': {
    title: 'The one who argued',
    subtitle: 'Life, death and the sun',
    narration: [
      'A man to whom God had given kingship argued with Abraham about his Lord (2:258).',
      'Abraham said: “My Lord is He who gives life and causes death” (2:258).',
      'He said: “I give life and cause death” (2:258).',
      '“God brings the sun from the east,” said Abraham. “Bring it, then, from the west” (2:258).',
      'So the one who denied the truth was left without an answer (2:258).',
    ],
  },
  'the-leaving': {
    title: 'He leaves them',
    subtitle: '“I am going to my Lord”',
    narration: [
      '“I withdraw from you and from what you call upon instead of God, and I shall call upon my Lord” (19:48).',
      'He and those who were with him said to their people that they were free of them, and of what they worshipped instead of God (60:4).',
      'Lot believed him. And Abraham said: “I am leaving for my Lord” (29:26).',
      '“I am going to my Lord; He will guide me” (37:99).',
      'God saved him and Lot, and brought them to the land that He had blessed for the worlds (21:71).',
    ],
  },
  'four-birds': {
    title: 'The four birds',
    subtitle: 'So that his heart may be at rest',
    narration: [
      'Abraham said: “My Lord, show me how You give life to the dead” (2:260).',
      '“Do you not believe?” He said: “Yes, but so that my heart may be at rest” (2:260).',
      '“Take four birds and draw them to you, then put a part of them on each hill” (2:260).',
      '“Then call them: they will come to you in haste” (2:260).',
      '“And know that God is Almighty and Wise” (2:260).',
    ],
  },
  'barren-valley': {
    title: 'The valley without crops',
    subtitle: 'His prayer for that place',
    narration: [
      '“Our Lord, I have settled some of my offspring in a valley without crops, by Your Sacred House” (14:37).',
      '“Our Lord, so that they may keep up prayer. Make the hearts of people lean towards them” (14:37).',
      '“And provide them with fruits, so that they may be thankful” (14:37).',
      '“My Lord, make this land safe, and keep me and my children from worshipping idols” (14:35).',
      '“Praise be to God, who gave me Ishmael and Isaac in old age. My Lord surely hears prayer” (14:39).',
    ],
  },
  'the-sacrifice': {
    title: 'The clear test',
    subtitle: 'A son and a dream',
    narration: [
      '“My Lord, grant me one of the righteous.” So God gave him the good news of a gentle boy (37:100-101).',
      'When the boy was old enough to strive beside him, he said: “My dear son, I see in a dream that I am sacrificing you. What do you think?” (37:102)',
      '“Father, do what you are commanded. You will find me, if God wills, among the patient” (37:102).',
      'When both had submitted, God called to him: “Abraham, you have fulfilled the vision” (37:103-105).',
      'That was the clear test. And God ransomed him with a great sacrifice (37:106-107).',
    ],
  },
  'the-guests': {
    title: 'The honoured guests',
    subtitle: 'Good news in old age',
    narration: [
      'Guests came in to him and said: “Peace!” He said: “Peace!”, though they were strangers to him (51:24-25).',
      'Soon he brought a roasted calf (11:69). He set it before them and said: “Will you not eat?” (51:27)',
      'When he saw that their hands did not reach for it, he became afraid of them. They said: “Do not be afraid” (11:70).',
      'They gave him the good news of a boy with knowledge (51:28). His wife was standing there and laughed; she was given the good news of Isaac and, after Isaac, of Jacob (11:71).',
      '“Shall I bear a child, when I am old, and this husband of mine is an old man?” They said: “Do you wonder at the command of God?” (11:72-73)',
    ],
  },
  'the-pleading': {
    title: 'Abraham and the people of Lot',
    subtitle: 'Forbearing and tender-hearted',
    narration: [
      'He asked those who had been sent about their errand. They had been sent to a guilty people (51:31-32).',
      '“But Lot is there!” They said: “We know best who is there. We shall save him and his family, all but his wife” (29:32).',
      'When the fear had left Abraham and the good news had come to him, he argued about the people of Lot (11:74).',
      'Abraham was forbearing, tender-hearted, always turning to God (11:75).',
      '“Abraham, turn away from this. The command of your Lord has come” (11:76).',
    ],
  },
  'the-house': {
    title: 'The House',
    subtitle: '“Our Lord, accept this from us”',
    narration: [
      'God showed Abraham the place of the House: “Set nothing beside Me” (22:26).',
      'Abraham and Ishmael raised the foundations of the House: “Our Lord, accept this from us. You hear all, You know all” (2:127).',
      '“Our Lord, make us both submit to You, and make of our offspring a people who submit to You” (2:128).',
      '“Send among them a messenger from among themselves, to recite Your verses to them and teach them the Book and wisdom” (2:129).',
      'The first House set up for people is the one in Bakka: blessed, and a guidance for the worlds (3:96).',
    ],
  },
  'the-call': {
    title: 'The call',
    subtitle: 'From every deep ravine',
    narration: [
      '“Proclaim the pilgrimage to the people” (22:27).',
      '“They will come to you on foot and on every lean mount, coming from every deep ravine” (22:27).',
      'So that they may witness things that benefit them, and remember the name of God on appointed days (22:28).',
      '“Eat of it, and feed the poor in distress.” And let them walk around the Ancient House (22:28-29).',
      'God made the House a place of return for the people, and of safety (2:125).',
    ],
  },
  peace: {
    title: 'Peace be upon Abraham',
    subtitle: 'God took him as a friend',
    narration: [
      'When his Lord said to him “Submit,” he said: “I have submitted to the Lord of the worlds” (2:131).',
      'He was a people in himself: devoted to God, upright, and thankful for His favours (16:120-121).',
      '“My Lord, grant me judgement and join me with the righteous, and leave me a true name among those to come” (26:83-84).',
      'He was neither a Jew nor a Christian, but upright and submitted to God (3:67). And God took Abraham as a friend (4:125).',
      '“Peace be upon Abraham.” So does God reward those who do good (37:109-110).',
    ],
  },
};

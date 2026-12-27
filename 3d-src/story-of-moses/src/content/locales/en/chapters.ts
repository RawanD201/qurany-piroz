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
  youth: 'Childhood and youth',
  madyan: 'Madyan and the call',
  egypt: 'Before Pharaoh',
  sea: 'The sea',
  wilderness: 'The wilderness',
  others: 'Other accounts',
  peace: 'Peace be upon him',
};

export const chaptersEn: Record<ChapterId, ChapterText> = {
  'the-river': {
    title: 'The child in the river',
    subtitle: 'His mother is inspired',
    narration: [
      'Pharaoh exalted himself in the land and divided its people. One group he oppressed, killing their sons and sparing their women (28:4).',
      'God willed to favour those who were oppressed, and to make them the inheritors (28:5).',
      'He inspired the mother of Moses to nurse him, and, when she feared for him, to put him in a chest and cast it into the river (28:7, 20:39).',
      '“Do not fear and do not grieve”: he would be brought back to her, and made one of the messengers (28:7).',
      'She told his sister to follow him. So she watched him from afar, while they did not notice (28:11).',
    ],
  },
  'the-palace': {
    title: 'In the house of Pharaoh',
    subtitle: 'Returned to his mother',
    narration: [
      'The river cast the chest onto the bank, and the household of Pharaoh picked him up (20:39, 28:8).',
      'Pharaoh’s wife said that he would be a comfort to the eye: “Do not kill him; he may be of use to us” (28:9).',
      'The heart of his mother was left empty, but God strengthened it (28:10).',
      'He would take no wet nurse. His sister said: “Shall I show you a household who will care for him for you?” (28:12)',
      'So God returned him to his mother, that her eyes might be comforted, and that she might know that God’s promise is true (28:13).',
    ],
  },
  'the-flight': {
    title: 'The man who was struck',
    subtitle: 'Leaving the city, watchful',
    narration: [
      'When he reached his full strength, God gave him judgement and knowledge (28:14).',
      'He entered the city when its people were heedless, and found two men fighting. He struck one of them, and the man died (28:15).',
      '“My Lord, I have wronged myself, so forgive me.” And He forgave him (28:16).',
      'In the morning he was in the city, fearful and watchful. A man came running from its farthest part: the chiefs were conferring to kill him (28:18, 28:20).',
      'So he left it, fearful and watchful: “My Lord, save me from the wrongdoing people” (28:21).',
    ],
  },
  'water-of-madyan': {
    title: 'The water of Madyan',
    subtitle: 'He watered their flock for them',
    narration: [
      'He turned toward Madyan, hoping that his Lord would guide him to the right way (28:22).',
      'At its water he found a crowd of people watering, and apart from them two women holding back their flock (28:23).',
      'They could not water until the shepherds had taken their animals away, and their father was a very old man (28:23).',
      'So he watered their flock for them, then turned aside to the shade (28:24).',
      '“My Lord, I am in need of whatever good You send down to me” (28:24).',
    ],
  },
  'years-in-madyan': {
    title: 'The years in Madyan',
    subtitle: 'Eight years, or ten',
    narration: [
      'One of the two women came to him, walking shyly: her father invited him, to reward him for watering for them (28:25).',
      'When he had told him his story, the father said: “Do not fear. You have escaped from the wrongdoing people” (28:25).',
      'One of the women said: “Father, hire him. The best you can hire is the strong and the trustworthy” (28:26).',
      'He would marry one of the two daughters and work for their father for eight years; if he completed ten, that would be of his own accord (28:27).',
      '“God is witness over what we say” (28:28). And he stayed for years among the people of Madyan (20:40).',
    ],
  },
  'the-fire': {
    title: 'The fire and the call',
    subtitle: 'In the sacred valley of Tuwa',
    narration: [
      'When Moses had completed the term and was travelling with his family, he perceived a fire on the side of the mount (28:29).',
      '“Stay here. I have perceived a fire; perhaps I can bring you news from it, or a burning brand, so that you may warm yourselves” (28:29).',
      'He was called from the right side of the valley, on the blessed ground, from the tree (28:30). “Take off your sandals; you are in the sacred valley, Tuwa” (20:12).',
      '“What is that in your right hand, Moses?” He threw his staff down, and it was a serpent, moving swiftly (20:17–20).',
      'He was given two proofs for Pharaoh and his chiefs, and his brother Aaron was sent with him to support him (28:32–35).',
    ],
  },
  'before-pharaoh': {
    title: 'Before Pharaoh',
    subtitle: 'A gentle word, and a clear sign',
    narration: [
      'He and his brother were sent to Pharaoh, to speak to him gently, that he might take heed or fear (20:43–44).',
      '“We are messengers of the Lord of the Worlds: let the Children of Israel go with us” (26:16–17).',
      'Pharaoh asked: “And what is the Lord of the Worlds?” – “The Lord of the heavens and the earth and all that is between them” (26:23–24).',
      'He threw down his staff, and it was plainly a serpent. He drew out his hand, and it was white to those who looked (26:32–33).',
      'Pharaoh said to the chiefs around him that this was a skilled magician; and they advised him to summon every skilled magician from the cities (26:34–37).',
    ],
  },
  'the-magicians': {
    title: 'The magicians',
    subtitle: 'The day of the festival, in the forenoon',
    narration: [
      'The meeting was set for the day of the festival, when the people would be gathered in the forenoon (20:59).',
      'The magicians came in a row. They threw, and their ropes and staffs seemed, through their magic, to be moving (20:64–66).',
      '“Do not fear; you are the uppermost. Throw what is in your right hand: it will swallow what they have made” (20:68–69).',
      'So the truth prevailed, and the magicians fell down in prostration: “We believe in the Lord of the Worlds, the Lord of Moses and Aaron” (7:118–122).',
      'Pharaoh threatened them. They said: “Decide whatever you will decide; you can only decide about the life of this world” (20:71–72).',
    ],
  },
  'the-signs': {
    title: 'The signs',
    subtitle: 'The flood, the locusts, the lice, the frogs and the blood',
    narration: [
      'Pharaoh told Haman to kindle fire on clay and build him a tower, so that he might look at the God of Moses (28:38, 40:36–37).',
      'God seized Pharaoh’s people with years of hardship and loss of crops, so that they might take heed (7:130).',
      'Then He sent upon them the flood, the locusts, the lice, the frogs and the blood: distinct signs. But they were arrogant (7:133).',
      'Each time they said: “Moses, pray to your Lord for us: if you remove this from us, we will believe you” (7:134).',
      'And when He removed it from them, for a term, they broke their word (7:135).',
    ],
  },
  'the-departure': {
    title: 'The departure by night',
    subtitle: '“Set out by night with My servants”',
    narration: [
      'Moses was inspired: “Set out by night with My servants; you will be pursued” (26:52).',
      'Pharaoh sent summoners into the cities: “These are only a small band, and they have enraged us” (26:53–55).',
      'So God brought them out of gardens and springs, treasures and a noble dwelling (26:57–58).',
      'How many gardens and springs they left behind, and crops and noble places (44:25–26).',
    ],
  },
  'two-hosts': {
    title: 'The two hosts',
    subtitle: 'At sunrise',
    narration: [
      'They followed them at sunrise (26:60).',
      'When the two hosts saw each other, the companions of Moses said: “We are surely overtaken!” (26:61)',
      'He said: “No! My Lord is with me; He will guide me” (26:62).',
    ],
  },
  'the-sea-opens': {
    title: 'The sea parts',
    subtitle: 'Each part like a great mountain',
    narration: [
      '“Strike the sea with your staff” (26:63).',
      'And it parted, and each part was like a great mountain (26:63).',
      'God parted the sea for them (2:50), and a dry path was struck through it (20:77).',
    ],
  },
  'the-crossing': {
    title: 'The crossing',
    subtitle: 'A dry path through the sea',
    narration: [
      '“Strike for them a dry path through the sea; have no fear of being overtaken, and do not be afraid” (20:77).',
      'God brought the Children of Israel across the sea (10:90).',
      'And He brought the others near to that place (26:64).',
      'Pharaoh and his hosts followed them in tyranny and enmity (10:90).',
      'Moses and all who were with him were saved (26:65).',
    ],
  },
  'the-waters-close': {
    title: 'The waters close',
    subtitle: 'Pharaoh and his hosts are drowned',
    narration: [
      'Then the sea covered them (20:78), and the others were drowned (26:66).',
      'When drowning overtook him, he said: “I believe that there is no god but the One in whom the Children of Israel believe” (10:90).',
      '“Now? When before you disobeyed, and were one of the corrupters?” (10:91)',
      '“Today We shall save you in your body, so that you may be a sign for those after you” (10:92).',
      'In that there is a sign, yet most of them did not believe. And your Lord is the Mighty, the Merciful (26:67–68).',
    ],
  },
  'twelve-springs': {
    title: 'Clouds, manna and twelve springs',
    subtitle: 'God’s favours in the wilderness',
    narration: [
      'God shaded them with clouds, and sent down to them manna and quails: “Eat of the good things We have provided for you” (2:57).',
      'He divided them into twelve tribes (7:160).',
      'When they asked for water, Moses was told: “Strike the rock with your staff.” And twelve springs gushed out of it (2:60).',
      'Each tribe knew its drinking place (2:60).',
      'But they said: “We cannot bear one kind of food”, and asked for what the earth grows: herbs, cucumbers, lentils and onions (2:61).',
    ],
  },
  'the-appointment': {
    title: 'The forty nights',
    subtitle: 'The mountain and the tablets',
    narration: [
      'God appointed for Moses thirty nights, and completed them with ten; and he said to his brother Aaron: “Take my place among my people” (7:142).',
      'When he came to the appointed time and his Lord spoke to him, he said: “My Lord, show me, that I may look at You” (7:143).',
      '“You will not see Me. But look at the mountain: if it stays firm in its place, you will see Me” (7:143).',
      'When his Lord revealed Himself to the mountain, He levelled it to dust, and Moses fell down unconscious (7:143).',
      'On the tablets God wrote for him counsel and an explanation of all things (7:145).',
    ],
  },
  'the-calf': {
    title: 'The calf',
    subtitle: 'A test after he had left',
    narration: [
      'While he was away, his people made out of their ornaments the body of a calf that lowed (7:148). It was the Samiri who misled them (20:85).',
      'Did they not see that it gave them no answer, and could neither harm nor benefit them? (20:89)',
      'Aaron had told them: “You are only being tested by it. Your Lord is the Merciful, so follow me” (20:90).',
      'Moses returned to his people, angry and grieved (20:86).',
      '“We shall burn it, and scatter it into the sea. Your god is God alone, there is no god but Him” (20:97–98).',
    ],
  },
  'raised-mountain': {
    title: 'The raised mountain',
    subtitle: '“Hold firmly to what We have given you”',
    narration: [
      'When his anger had calmed, Moses took up the tablets; in their writing was guidance and mercy (7:154).',
      'He chose seventy men for the appointed time. When the tremor seized them, he asked his Lord to forgive them and have mercy (7:155).',
      'God raised the mountain above them as if it were a canopy, and they thought that it would fall on them (7:171).',
      '“Hold firmly to what We have given you, and remember what is in it, so that you may be mindful” (7:171).',
      'Yet after that they turned away; had it not been for God’s favour and mercy, they would have been among the losers (2:64).',
    ],
  },
  'the-holy-land': {
    title: 'The holy land',
    subtitle: 'Forty years in the wilderness',
    narration: [
      '“My people, enter the holy land which God has ordained for you, and do not turn back” (5:21).',
      'They said: “There is a mighty people in it. We shall not enter until they leave it” (5:22).',
      'Two men who feared God said: “Enter upon them by the gate: when you have entered it, you will prevail” (5:23).',
      'They said: “Go, you and your Lord, and fight. We are sitting here” (5:24).',
      '“Then it is forbidden to them for forty years, while they wander in the land. So do not grieve over the defiant people” (5:26).',
    ],
  },
  'the-cow': {
    title: 'The cow',
    subtitle: 'Bright yellow, pleasing to the beholders',
    narration: [
      'Moses said to his people: “God commands you to sacrifice a cow.” They said: “Are you making fun of us?” (2:67)',
      'They asked what she was: neither old nor young, but between the two (2:68).',
      'They asked her colour: a bright yellow cow, pleasing to those who look (2:69).',
      'Not broken in to plough the earth or water the field, sound and without a blemish. So they sacrificed her, though they almost did not (2:71).',
      'They had killed a man, and accused each other of it. “Strike him with a part of it”: so God brings the dead to life, and shows you His signs (2:72–73).',
    ],
  },
  qarun: {
    title: 'Qarun',
    subtitle: 'The earth swallowed him and his house',
    narration: [
      'Qarun was one of the people of Moses, but he oppressed them. God had given him such treasures that their keys would weigh down a band of strong men (28:76).',
      'His people told him: “Do not exult. Do good as God has done good to you” (28:76–77). He said: “I was given it only because of knowledge that I have” (28:78).',
      'He came out before his people in his splendour, and those who desired this life wished for the like of what he had been given (28:79).',
      'Then God caused the earth to swallow him and his house (28:81).',
      'And those who had wished to be in his place the day before said: “God extends provision to whom He will, and restricts it” (28:82).',
    ],
  },
  'two-seas': {
    title: 'The meeting of the two seas',
    subtitle: 'One of God’s servants',
    narration: [
      'Moses said to his young companion: “I shall not give up until I reach the meeting of the two seas” (18:60). By a rock they forgot their fish, and it made its way into the sea (18:61, 18:63).',
      'They turned back, and found one of God’s servants, whom He had given mercy and taught knowledge (18:64–65). “You will not be able to have patience with me” (18:67).',
      'He made a hole in a ship. It belonged to poor people who worked on the sea, and behind them was a king who seized every ship by force (18:71, 18:79).',
      'He killed a boy, whose parents were believers; their Lord would give them another, better in purity and closer to mercy (18:74, 18:80–81).',
      'In a town that refused to host them he set up a wall that was about to fall. Beneath it was a treasure of two orphans, whose father had been righteous (18:77, 18:82).',
      '“I did not do it of my own accord” (18:82).',
    ],
  },
  peace: {
    title: 'Peace be upon Moses and Aaron',
    subtitle: 'What was left for them among later generations',
    narration: [
      'God favoured Moses and Aaron, and saved them and their people from the great distress (37:114–115).',
      'He gave them the clear Book, and guided them to the straight path (37:117–118).',
      'He left for them among later generations: “Peace be upon Moses and Aaron!” (37:119–120)',
      'Moses was chosen, a messenger and a prophet (19:51), and he was honoured with God (33:69).',
    ],
  },
};

import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in the Quran (always with references);
 *  interpretation — an interpretation or a view of commentators;
 *  tradition — later sources: the Bible, hadith reports, traditional identifications;
 *  artistic — made for this simulation.
 * Text in double quotation marks inside a Quranic statement is verbatim
 * Pickthall (1930) of the cited verse (checked by tests/content.test.ts).
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  settlement: {
    title: 'The settlement',
    summary: 'A reconstructed hill village of the Children of Israel. The Quran names no town or place in this passage.',
    role: 'Where the leaders ask for a king (2:246), Talut is appointed (2:247) and the ark arrives as a sign (2:248).',
    statements: [
      { kind: 'quran', text: 'The leaders of the Children of Israel, after the time of Moses, spoke to a prophet of theirs and asked for a king.', refs: ['2:246'] },
      { kind: 'quran', text: 'They said they had been “driven from our dwellings with our children”.', refs: ['2:246'] },
      { kind: 'interpretation', text: 'Classical commentators describe the Israelites at this time as defeated by enemies who had driven them from their homes; the Quran itself records only their words.' },
      { kind: 'tradition', text: 'The Bible’s account of this period (1 Samuel 8–17) is set in the hill country of ancient Israel during the wars with the Philistines.' },
      {
        kind: 'artistic',
        text: 'The oval plan, with houses forming the outer wall around an open interior, is loosely inspired by excavated Iron Age villages of the region. Its size, layout and buildings are invented, and no site is claimed.',
      },
    ],
    refs: ['2:246-248'],
  },
  gathering: {
    title: 'The gathering place',
    summary: 'An open space inside the eastern gateway, before the house shown as the prophet’s.',
    role: 'The leaders gather here to ask for a king; Talut is presented here; the ark is set down here.',
    statements: [
      { kind: 'quran', text: 'They said to their prophet: “Set up for us a king and we will fight in Allah\'s way”.', refs: ['2:246'] },
      { kind: 'quran', text: 'When they objected to Talut, he answered: “Allah bestoweth His Sovereignty on whom He will”.', refs: ['2:247'] },
      { kind: 'artistic', text: 'The Quran does not say where the leaders met their prophet. This place, its well and the platform where the ark rests are reconstruction.' },
    ],
    refs: ['2:246-248'],
  },
  houses: {
    title: 'Houses',
    summary: 'Flat-roofed houses of fieldstone and lime plaster with small doors and windows; some have a walled yard or a room on the roof.',
    role: 'The homes of the settlement — scenery for the first two parts of the account.',
    statements: [
      { kind: 'quran', text: 'Their homes appear in the Quran only in their own words: they had been “driven from our dwellings with our children”.', refs: ['2:246'] },
      { kind: 'artistic', text: 'The building forms (flat roofs, roof rooms, yards) are loosely inspired by excavated houses of the Iron Age Levant. None is a model of a known building.' },
    ],
    refs: ['2:246'],
  },
  leaders: {
    title: 'The leaders and the people',
    summary: 'The leaders (al-mala’) of the Children of Israel and the people of the settlement, shown only as faceless silhouettes.',
    role: 'They ask for a king, object to Talut and receive the sign of the ark.',
    statements: [
      { kind: 'quran', text: '“the leaders of the Children of Israel after Moses” asked a prophet of theirs for a king, so that they might fight in Allah’s way.', refs: ['2:246'] },
      { kind: 'quran', text: 'When fighting was prescribed for them, “they turned away, all save a few of them”.', refs: ['2:246'] },
      { kind: 'quran', text: 'They objected to Talut: “we are more deserving of the kingdom than he is”.', refs: ['2:247'] },
      { kind: 'interpretation', text: 'Al-mala’ means the notables or chiefs of a community; commentators understand the request as coming from the leaders on behalf of their people.' },
      { kind: 'artistic', text: 'Their number, clothing and gestures are invented, and no individual is identified. The scene of most of them leaving is a simple visual summary of 2:246.' },
    ],
    refs: ['2:246-248'],
  },
  prophet: {
    title: 'The prophet of 2:246',
    summary: 'The prophet to whom the leaders brought their request. The Quran does not name him. He is represented only by a soft light at a doorway.',
    role: 'He asks whether they would refrain from fighting, announces Talut’s appointment and tells them the sign of the ark.',
    statements: [
      { kind: 'quran', text: 'The leaders spoke to “a prophet whom they had”.', refs: ['2:246'] },
      { kind: 'quran', text: 'He told them: “Lo! Allah hath raised up Saul to be a king for you”.', refs: ['2:247'] },
      { kind: 'quran', text: 'He told them that the sign of Talut’s kingship would be the coming of the ark.', refs: ['2:248'] },
      {
        kind: 'tradition',
        text: 'Most commentators identify him with Samuel (Shamwil in Arabic sources), the prophet who anoints Saul in the Bible (1 Samuel 8–10); other names are also reported. The Quran does not name him.',
      },
      { kind: 'artistic', text: 'The light is a symbolic convention so that no prophet is depicted; it does not mean that he shone. His house is a reconstruction.' },
    ],
    refs: ['2:246-248'],
  },
  talut: {
    title: 'Talut (Saul)',
    summary: 'Talut, whom Allah appointed king over the Children of Israel. Pickthall’s translation renders the name as Saul.',
    role: 'Appointed in Part 2; he leads the army to the river and into the field.',
    statements: [
      { kind: 'quran', text: '“Allah hath raised up Saul to be a king for you”.', refs: ['2:247'] },
      { kind: 'quran', text: 'The people objected that he “hath not been given wealth enough”.', refs: ['2:247'] },
      { kind: 'quran', text: 'Allah “hath chosen him above you, and hath increased him abundantly in wisdom and stature”.', refs: ['2:247'] },
      { kind: 'quran', text: 'He set out with the army and announced the test of the river; he crossed with those who believed.', refs: ['2:249'] },
      { kind: 'interpretation', text: 'The Arabic “basṭatan fi-l-‘ilmi wa-l-jism” is understood as an abundance of knowledge and of physique; he is therefore shown taller than others.' },
      { kind: 'interpretation', text: 'Commentators explain the people’s objection by his modest means and by his not belonging to the family associated with kingship.' },
      { kind: 'tradition', text: 'He is identified with Saul, the first king of Israel in 1 Samuel 9–31, who is described there as taller than any of the people (1 Samuel 9:2).' },
      { kind: 'artistic', text: 'He is a faceless figure in a deep blue mantle so that viewers can find him. His appearance and clothing are not described in any source used here.' },
    ],
    refs: ['2:247', '2:249'],
  },
  ark: {
    title: 'The ark (al-Tabut)',
    summary: 'The ark that came as the sign of Talut’s kingship, shown as a covered chest on carrying poles resting on a low platform.',
    role: 'Its arrival is the sign in Part 2.',
    statements: [
      { kind: 'quran', text: '“there shall come unto you the ark wherein is peace of reassurance from your Lord”.', refs: ['2:248'] },
      { kind: 'quran', text: 'It held “a remnant of that which the house of Moses and the house of Aaron left behind”.', refs: ['2:248'] },
      { kind: 'quran', text: 'It came with “the angels bearing it”, as a token “if (in truth) ye are believers”.', refs: ['2:248'] },
      { kind: 'interpretation', text: 'Sakina, translated “peace of reassurance”, is understood as tranquillity and assurance from Allah. Commentators differ on the remnant: fragments of the tablets, the staff of Moses and things of Aaron are among the views reported.' },
      { kind: 'interpretation', text: 'Commentators report two views of how it came: carried through the air by angels, or brought on a cart that the angels drove.' },
      { kind: 'tradition', text: 'The Bible describes the ark of the covenant in Exodus 25:10–22 and tells of its capture and return in 1 Samuel 4–6, where it comes back on a cart drawn by cows (1 Samuel 6:7–12).' },
      {
        kind: 'artistic',
        text: 'Its size (about 1.25 × 0.75 × 0.75 m) loosely follows Exodus 25:10; its look, covering cloth, poles and platform are reconstruction. The light around it stands for the angels, who are not depicted.',
      },
    ],
    refs: ['2:248'],
  },
  camp: {
    title: 'Talut’s camp',
    summary: 'Rows of plain tents and fires where the army gathers before setting out.',
    role: 'Part 3 begins here at dawn. In free exploration it belongs to the first moment.',
    statements: [
      { kind: 'quran', text: '“And when Saul set out with the army”, he told them of the test.', refs: ['2:249'] },
      { kind: 'artistic', text: 'The Quran does not mention a camp. Its place, tents, fires and layout are invented.' },
    ],
    refs: ['2:249'],
  },
  army: {
    title: 'Talut’s army',
    summary: 'The soldiers who set out with Talut: faceless figures in plain wool, some carrying spears or plain banners.',
    role: 'They march to the river and face the test.',
    statements: [
      { kind: 'quran', text: 'Talut “set out with the army”.', refs: ['2:249'] },
      { kind: 'quran', text: 'Earlier, when fighting was prescribed, “they turned away, all save a few of them”.', refs: ['2:246'] },
      { kind: 'tradition', text: 'Some classical commentators report large numbers for the army that set out; no such figure is in the Quran.' },
      {
        kind: 'artistic',
        text: 'The number of figures (it changes with graphics quality), their clothing, spears and banners are reconstruction. Banners are plain cloth without emblems. The Quran gives no numbers and describes no equipment.',
      },
    ],
    refs: ['2:249'],
  },
  road: {
    title: 'The road',
    summary: 'The road from the settlement past the camp, down to the river and on to the field.',
    role: 'The army’s march in Part 3.',
    statements: [
      { kind: 'quran', text: 'Talut set out with the army and told them they would be tested by a river.', refs: ['2:249'] },
      { kind: 'artistic', text: 'The route, its length and the order of march are invented.' },
    ],
    refs: ['2:249'],
  },
  river: {
    title: 'The river',
    summary: 'A river with reeds and tamarisks, flowing south through a green valley. The Quran says only “a river”.',
    role: 'The test of Part 3.',
    statements: [
      { kind: 'quran', text: '“Lo! Allah will try you by (the ordeal of) a river.”', refs: ['2:249'] },
      {
        kind: 'quran',
        text: '“Whosoever therefore drinketh thereof he is not of me, and whosoever tasteth it not he is of me, save him who taketh (thereof) in the hollow of his hand.”',
        refs: ['2:249'],
      },
      { kind: 'quran', text: '“But they drank thereof, all save a few of them.”', refs: ['2:249'] },
      { kind: 'interpretation', text: 'Commentators commonly identify the river with the Jordan or a river near it. The verse does not name it.' },
      { kind: 'interpretation', text: 'The test is widely explained as one of obedience and self-restraint before the battle.' },
      { kind: 'tradition', text: 'A similar test of drinking appears in the Bible in the story of Gideon (Judges 7:4–7), not in the story of Saul.' },
      { kind: 'artistic', text: 'The river’s width, banks, ford and plants are reconstruction.' },
    ],
    refs: ['2:249'],
  },
  ford: {
    title: 'The ford',
    summary: 'A shallow crossing over stones where the few cross with Talut.',
    role: 'The crossing in Part 4.',
    statements: [
      { kind: 'quran', text: '“And after he had crossed (the river), he and those who believed with him”, some of them said they had no power that day against Jalut and his hosts.', refs: ['2:249'] },
      { kind: 'artistic', text: 'The Quran does not say how or where they crossed. The ford is invented; it is the only place where the river can be waded here.' },
    ],
    refs: ['2:249'],
  },
  drank: {
    title: 'Those who drank',
    summary: 'The soldiers who drank their fill, shown resting on the near bank after the test.',
    role: 'In Part 3 they kneel to drink; afterwards they remain behind.',
    statements: [
      { kind: 'quran', text: '“Whosoever therefore drinketh thereof he is not of me”.', refs: ['2:249'] },
      { kind: 'quran', text: '“But they drank thereof, all save a few of them.”', refs: ['2:249'] },
      {
        kind: 'interpretation',
        text: 'Commentators differ on what became of those who drank: many say they stayed behind; some say they crossed but lost heart before Jalut’s hosts. The verse can be read in more than one way.',
      },
      { kind: 'artistic', text: 'Showing them resting by the river follows the first of those readings.' },
    ],
    refs: ['2:249'],
  },
  few: {
    title: 'The few',
    summary: 'Those who did not drink, or took only a handful, and crossed with Talut.',
    role: 'The “little company” that goes out to face Jalut’s hosts in Parts 4 and 5.',
    statements: [
      { kind: 'quran', text: '“whosoever tasteth it not he is of me, save him who taketh (thereof) in the hollow of his hand”.', refs: ['2:249'] },
      { kind: 'quran', text: '“those who knew that they would meet Allah exclaimed: How many a little company hath overcome a mighty host by Allah\'s leave!”', refs: ['2:249'] },
      { kind: 'quran', text: 'In the field they prayed for endurance, a sure foothold and help against the disbelieving folk.', refs: ['2:250'] },
      {
        kind: 'tradition',
        text: 'A report in Sahih al-Bukhari (Book of Military Expeditions, nos. 3957–3959 in the common numbering) has the Companion al-Bara’ ibn ‘Azib relate that the people of Badr were as many as the companions of Talut who crossed the river with him — three hundred and ten-odd — and that only believers crossed with him. The Quran gives no number.',
      },
      { kind: 'artistic', text: 'The number of figures shown changes with graphics quality and is not a count.' },
    ],
    refs: ['2:249-250'],
  },
  battlefield: {
    title: 'The field',
    summary: 'A broad valley between two ridges where the two armies face each other.',
    role: 'The encounter (Part 4) and Dawud and Jalut (Part 5).',
    statements: [
      { kind: 'quran', text: '“when they went into the field against Goliath and his hosts” they prayed for endurance and help.', refs: ['2:250'] },
      {
        kind: 'tradition',
        text: 'The Bible sets the battle in the Valley of Elah (“valley of the terebinth”), with the Israelites and the Philistines on hills on either side and the valley between them (1 Samuel 17:1–3).',
      },
      { kind: 'artistic', text: 'This valley, its terebinths and the positions of the armies are reconstruction; no site is claimed.' },
    ],
    refs: ['2:249-251'],
  },
  jalutArmy: {
    title: 'Jalut’s hosts',
    summary: 'The “mighty host” of Jalut, shown in deep ranks across the valley.',
    role: 'They face the little company and are routed by Allah’s leave.',
    statements: [
      { kind: 'quran', text: 'Some of Talut’s men said: “We have no power this day against Goliath and his hosts”.', refs: ['2:249'] },
      { kind: 'quran', text: 'The believers prayed for help “against the disbelieving folk”.', refs: ['2:250'] },
      { kind: 'quran', text: '“So they routed them by Allah\'s leave”.', refs: ['2:251'] },
      { kind: 'tradition', text: 'In 1 Samuel 17, Goliath’s people are the Philistines. The Quran does not name Jalut’s people.' },
      { kind: 'artistic', text: 'Their number, their darker clothing (chosen only to tell the armies apart), spears and banners are reconstruction. The rout is shown as a withdrawal, without combat.' },
    ],
    refs: ['2:249-251'],
  },
  jalut: {
    title: 'Jalut (Goliath)',
    summary: 'Jalut, the leader of the opposing hosts. Pickthall’s translation renders the name as Goliath.',
    role: 'He stands before his hosts and is killed by Dawud (2:251).',
    statements: [
      { kind: 'quran', text: 'The Quran names him in three verses — “and David slew Goliath” — but does not describe his appearance, size, armour or weapons.', refs: ['2:249-251'] },
      {
        kind: 'tradition',
        text: '1 Samuel 17:4–7 describes Goliath of Gath as a champion of great height — six cubits and a span in the Hebrew text, four cubits and a span in the Dead Sea Scrolls and the Greek translation — with bronze armour and a heavy spear.',
      },
      { kind: 'artistic', text: 'He is shown as a faceless figure in a dark mantle before his ranks. With the traditional depiction on, he is drawn taller, following 1 Samuel 17:4, and labelled.' },
      { kind: 'artistic', text: 'His fall is shown only at a distance, without any wound; afterwards he is not shown.' },
    ],
    refs: ['2:249-251'],
  },
  jalutCamp: {
    title: 'Jalut’s camp',
    summary: 'Larger, darker tents at the eastern end of the valley.',
    role: 'Where Jalut’s hosts withdraw after the rout.',
    statements: [
      { kind: 'quran', text: 'The believers faced “Goliath and his hosts”.', refs: ['2:249'] },
      { kind: 'artistic', text: 'The Quran does not mention a camp. Its place, tents and fires are invented.' },
    ],
    refs: ['2:249-251'],
  },
  dawud: {
    title: 'Dawud (David)',
    summary: 'Dawud, who killed Jalut and to whom Allah gave the kingdom and wisdom. He is shown only as a symbolic light.',
    role: 'Parts 5 and 6.',
    statements: [
      { kind: 'quran', text: '“David slew Goliath; and Allah gave him the kingdom and wisdom, and taught him of that which He willeth”.', refs: ['2:251'] },
      { kind: 'quran', text: 'Allah gave Dawud the Psalms (Zabur).', refs: ['4:163'] },
      { kind: 'quran', text: 'With Solomon he gave judgment; to each was given “judgment and knowledge”, and the hills and the birds hymned praise with him.', refs: ['21:78-79'] },
      { kind: 'quran', text: 'He was taught to make coats of mail, and iron was made supple for him.', refs: ['21:80', '34:10-11'] },
      { kind: 'quran', text: '“We made his kingdom strong and gave him wisdom and decisive speech”.', refs: ['38:20'] },
      { kind: 'interpretation', text: 'Commentators describe Dawud at this time as a young man in Talut’s army. The Quran does not describe his age or role before 2:251.' },
      {
        kind: 'tradition',
        text: 'In 1 Samuel 16–17 David is the youngest son of Jesse, a shepherd, who fights Goliath with a sling and stone (1 Samuel 17:40–50); he becomes king later (2 Samuel 2:4; 5:3).',
      },
      { kind: 'artistic', text: 'The light is a symbolic convention so that no prophet is depicted; it does not mean that he shone. Its path across the field is invented.' },
    ],
    refs: ['2:251', '38:17-20', '21:78-80', '34:10-11', '4:163'],
  },
  standards: {
    title: 'Abandoned standards',
    summary: 'Plain banners left lying on the field after the rout.',
    role: 'The aftermath (Part 6 and the last moment of free exploration).',
    statements: [
      { kind: 'quran', text: '“So they routed them by Allah\'s leave”.', refs: ['2:251'] },
      { kind: 'artistic', text: 'The banners and where they lie are reconstruction. The field after the rout shows no bodies, wounds or weapons.' },
    ],
    refs: ['2:251'],
  },
  landscape: {
    title: 'The land',
    summary: 'Limestone hills with red soil, olive groves, terebinths and a green river valley — a landscape loosely inspired by the southern Levant.',
    role: 'The setting of the whole account.',
    statements: [
      { kind: 'quran', text: 'The account takes place among the Children of Israel after Moses; the passage names no place, river or region.', refs: ['2:246-251'] },
      { kind: 'interpretation', text: 'Commentators place the events in the land of the Israelites, with the river commonly identified as the Jordan.' },
      { kind: 'tradition', text: 'The Bible sets the battle in the Valley of Elah (1 Samuel 17:2), south-west of Jerusalem. No site is claimed here.' },
      { kind: 'artistic', text: 'Terrain, vegetation, distances and the arrangement of places are invented.' },
    ],
    refs: ['2:246-251'],
  },
  sling: {
    title: 'The sling: a traditional depiction',
    summary: 'The familiar image of David with a sling and stone. It comes from the Bible, not from the Quran.',
    role: 'Shown only when the traditional depiction is switched on, and always labelled.',
    statements: [
      { kind: 'quran', text: 'The Quran says “David slew Goliath” and does not say how.', refs: ['2:251'] },
      {
        kind: 'tradition',
        text: 'In 1 Samuel 17:40–50, David chooses five smooth stones and takes his sling; a stone strikes Goliath’s forehead and he falls. 1 Samuel 17:4 gives his great height.',
      },
      { kind: 'interpretation', text: 'Some Muslim commentators also relate the sling and stones, drawing on earlier traditions (Isra’iliyyat); these details are not stated in the Quran.' },
      { kind: 'artistic', text: 'The circling trail and the stone’s arc are abstract. Dawud remains a light, not a figure, and no injury is shown.' },
    ],
    refs: ['2:251'],
  },
  comparison: {
    title: 'The Quran and later accounts: what differs',
    summary: 'How the Quranic account in 2:246–251 differs from the Bible and from popular retellings.',
    role: 'A reference for telling the sources apart.',
    statements: [
      { kind: 'quran', text: 'The leaders ask a prophet for a king so that they may fight in Allah’s way.', refs: ['2:246'] },
      { kind: 'tradition', text: 'In 1 Samuel 8 the elders ask Samuel for a king to judge them like all the nations and to fight their battles (1 Samuel 8:5, 8:20).' },
      { kind: 'quran', text: 'The sign of Talut’s kingship is the coming of the ark, borne by angels.', refs: ['2:248'] },
      { kind: 'tradition', text: 'In 1 Samuel 6 the ark returns on a cart drawn by cows before Saul appears in the story; it is not presented as a sign of his kingship.' },
      { kind: 'quran', text: 'The army is tested by a river before the battle.', refs: ['2:249'] },
      { kind: 'tradition', text: 'The Bible has no river test for Saul’s army; a test of drinking appears in the story of Gideon (Judges 7:4–7).' },
      { kind: 'quran', text: '“David slew Goliath; and Allah gave him the kingdom and wisdom” — without saying how.', refs: ['2:251'] },
      { kind: 'tradition', text: '1 Samuel 17 describes Goliath’s height and armour, David’s five stones and sling, and the stone striking his forehead (17:4–7, 17:40–50).' },
      {
        kind: 'interpretation',
        text: 'Muslim scholars often treat such details from earlier traditions (Isra’iliyyat) as neither confirmed nor denied unless the Quran or authentic hadith supports them.',
      },
      { kind: 'artistic', text: 'In this experience Quranic statements carry references; everything else is labelled. The traditional depiction is off unless you switch it on.' },
    ],
    refs: ['2:246-251'],
  },
};

import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — stated in the Quran (always with references);
 *  interpretation — an interpretation or a view of commentators;
 *  tradition — a claim of later historical, religious or archaeological sources;
 *  artistic — made for this simulation.
 * Text in double quotation marks is verbatim Pickthall (1930) of the cited verse.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  township: {
    title: 'The township',
    summary:
      'A reconstructed township of the people of Lot. The Quran calls it a township (qarya) and a city (madina), but does not name it or describe it.',
    role: 'The setting of the account: shown standing before the destruction, and overturned afterwards.',
    statements: [
      { kind: 'quran', text: 'Lot’s people told one another to expel him and his household from their township.', refs: ['7:82', '27:56'] },
      {
        kind: 'quran',
        text: 'The messengers spoke of destroying “the people of that township” and of bringing down “upon the folk of this township a fury from the sky”.',
        refs: ['29:31', '29:34'],
      },
      { kind: 'quran', text: 'It is also called a city: “the people of the city came, rejoicing at the news”.', refs: ['15:67'] },
      {
        kind: 'interpretation',
        text: 'Many commentators link the township with al-mu’tafikah / al-mu’tafikat, “the overturned (town or towns)”, mentioned elsewhere in the Quran.',
        refs: ['53:53', '69:9'],
      },
      {
        kind: 'tradition',
        text: 'Later tradition, following the Book of Genesis (chapters 18–19), names the cities Sodom and Gomorrah. The Quran does not use these names.',
      },
      { kind: 'artistic', text: 'The size, plan, enclosure, buildings and materials are a plausible artistic reconstruction, not a historical model.' },
    ],
    refs: ['7:82', '15:67', '29:31-34'],
  },
  gate: {
    title: 'The entrance to the township',
    summary: 'A gateway in the township’s enclosure, where the road from the west comes in.',
    role: 'Free exploration begins here, where travellers would have arrived.',
    statements: [
      { kind: 'quran', text: 'Among other things, Lot reproached his people for waylaying travellers: “cut ye not the road (for travellers)”.', refs: ['29:29'] },
      { kind: 'artistic', text: 'The enclosure wall, its gateways and towers are invented. The Quran does not say whether the township was walled.' },
    ],
    refs: ['29:28-29'],
  },
  streets: {
    title: 'Streets and alleys',
    summary: 'Narrow streets of packed earth run between the houses; a main street links the gateways and the gathering place.',
    role: 'Routes for exploration — and the streets along which the townspeople later come to Lot’s door.',
    statements: [
      { kind: 'quran', text: 'The townspeople came hurrying to Lot’s house.', refs: ['11:78', '15:67'] },
      { kind: 'artistic', text: 'The street plan is invented for this experience.' },
    ],
    refs: ['11:78', '15:67'],
  },
  houses: {
    title: 'Houses of the township',
    summary: 'Flat-roofed houses of plastered mud brick with small windows, wooden beams and roof parapets.',
    role: 'The homes of the township’s inhabitants (reconstruction).',
    statements: [
      { kind: 'quran', text: 'The Quran says that the township was overturned when God’s command came.', refs: ['11:82', '15:74'] },
      {
        kind: 'artistic',
        text: 'The house forms are loosely based on traditional building in the dry lands of the Near East. The Quran does not describe the buildings, and no particular material or plan is claimed.',
      },
    ],
    refs: ['11:82'],
  },
  courtyard: {
    title: 'A courtyard house',
    summary: 'Rooms around an open courtyard with a clay oven and storage jars — a common way of living in hot climates.',
    role: 'You can walk into the courtyards through their doorways.',
    statements: [
      { kind: 'artistic', text: 'Courtyards, ovens, jars, baskets and other household objects are imagined to suggest daily life. They are not described in the Quran.' },
    ],
    refs: [],
  },
  square: {
    title: 'The gathering place',
    summary: 'An open, paved square with a well at the centre of the township.',
    role: 'Where the people are shown gathered in the chapter on Lot’s message.',
    statements: [
      { kind: 'quran', text: 'Lot asked his people: “commit ye not abomination in your meetings?”', refs: ['29:29'] },
      {
        kind: 'interpretation',
        text: 'The word translated “meetings” (nadi) refers to a place or circle of assembly. Commentators describe different wrongs committed openly there.',
      },
      { kind: 'artistic', text: 'Lot is not depicted addressing the people. The gathering is shown with distant silhouettes, and its location is invented.' },
    ],
    refs: ['29:28-29', '26:160-166'],
  },
  lotsHouse: {
    title: 'Lot’s dwelling (exterior)',
    summary: 'A courtyard house near the eastern gateway, imagined as Lot’s home.',
    role: 'Where the messengers stay, where the townspeople gather at the door, and from where the household leaves by night.',
    statements: [
      { kind: 'quran', text: 'When the messengers came, Lot was distressed for them and unable to protect them.', refs: ['11:77', '29:33'] },
      { kind: 'quran', text: 'The townspeople came hurrying to him; he asked them not to shame him concerning his guests.', refs: ['11:78', '15:68-69'] },
      {
        kind: 'interpretation',
        text: 'Lot’s words “Here are my daughters! They are purer for you” (11:78) are understood by many classical commentators to refer to the women of his community, whom the men could lawfully marry, a prophet being like a father to his people. Others take them literally, as an offer of lawful marriage.',
        refs: ['11:78', '15:71'],
      },
      { kind: 'artistic', text: 'The house, its plan, its doorway and its lamp are invented. The Quran does not describe Lot’s home or where it stood in the township.' },
    ],
    refs: ['11:77-81', '15:61-71', '29:33'],
  },
  road: {
    title: 'The road to the west',
    summary: 'A track leading west across the plain towards the open horizon.',
    role: 'The way travellers would have come and gone.',
    statements: [
      { kind: 'quran', text: 'Of the ruined township the Quran says: “it is upon a road still uneffaced”.', refs: ['15:76'] },
      { kind: 'quran', text: 'Lot accused his people of cutting off the road.', refs: ['29:29'] },
      {
        kind: 'interpretation',
        text: 'Many commentators understand 15:76 to mean that the ruins lay beside a known route still used by travellers when the Quran was revealed.',
        refs: ['15:76', '37:137-138'],
      },
      { kind: 'artistic', text: 'The direction and course of this road are invented.' },
    ],
    refs: ['15:76', '29:29', '37:137-138'],
  },
  fields: {
    title: 'Fields and palms',
    summary: 'Cultivated plots, a palm grove and threshing floors around the township.',
    role: 'Daily life outside the walls (reconstruction).',
    statements: [
      { kind: 'artistic', text: 'The crops, palms and fields are imagined to show a living community. The Quran does not describe the township’s farming.' },
      {
        kind: 'tradition',
        text: 'The Bible (Genesis 13:10) describes the plain of the Jordan as well watered before Sodom and Gomorrah were destroyed. This is a description from the Bible, not from the Quran.',
      },
    ],
    refs: [],
  },
  departureRoute: {
    title: 'The departure route',
    summary: 'A road climbing east from the township towards a pass in the hills.',
    role: 'The way the household leaves by night in this reconstruction.',
    statements: [
      {
        kind: 'quran',
        text: 'Lot was commanded to travel with his household in a part of the night, to follow behind them, and to go where they were commanded.',
        refs: ['11:81', '15:65'],
      },
      { kind: 'quran', text: 'They were rescued in the last watch of the night.', refs: ['54:34'] },
      { kind: 'artistic', text: 'The route, its direction, its length and its destination are invented. The Quran does not say which way they went or where they went.' },
    ],
    refs: ['11:81', '15:65-66', '54:34'],
  },
  pass: {
    title: 'The pass and the ridge',
    summary: 'A saddle in the eastern ridge. From the crest north of the pass the whole township can be seen.',
    role: 'In this reconstruction the messengers’ light appears from beyond the pass and the household leaves over it. The crest is a viewpoint for the destruction.',
    statements: [
      { kind: 'quran', text: 'The messengers came to Abraham first, and then to Lot. The Quran does not say from where, or by which way.', refs: ['11:69', '11:77'] },
      { kind: 'artistic', text: 'The ridge, the pass and the landscape are invented.' },
    ],
    refs: ['11:69-77'],
  },
  landscape: {
    title: 'The plain and the horizon',
    summary: 'A broad plain opening to the west, framed by hills and distant mountains.',
    role: 'The wider landscape around the reconstructed township.',
    statements: [
      {
        kind: 'tradition',
        text: 'The region of the Dead Sea is traditionally associated with Lot’s people; in Arabic the Dead Sea has also been called Bahr Lut, “the Sea of Lot”. The Quran does not name the location.',
      },
      {
        kind: 'tradition',
        text: 'Several archaeological sites have been proposed — for example Bab edh-Dhra and Numeira south-east of the Dead Sea, and Tall el-Hammam north-east of it. These identifications are disputed, and none is endorsed here.',
      },
      { kind: 'artistic', text: 'This landscape is not modelled on any real place.' },
    ],
    refs: [],
  },
  overturned: {
    title: 'The overturned township',
    summary: 'Upturned ground, scattered fragments and fallen stones where the township stood.',
    role: 'The aftermath, which you can explore after the destruction.',
    statements: [
      { kind: 'quran', text: 'When God’s command came, the township was overturned and stones of baked clay were rained upon it.', refs: ['11:82', '15:74'] },
      {
        kind: 'interpretation',
        text: 'The Arabic ja‘alna ‘aliyaha safilaha means literally “We made its highest part its lowest”. Pickthall renders it “We overthrew (that township)” in 11:82 and “We utterly confounded them” in 15:74.',
        refs: ['11:82', '15:74'],
      },
      {
        kind: 'interpretation',
        text: 'The Quran does not say how the overturning came about. Al-Tabari (on 11:83) records reports from Mujahid, Qatadah and as-Suddi that the angel Gabriel raised the land and then turned it over; al-Baghawi mentions the same. Others, such as Ibn Kathir on 11:82, speak only of its being turned over.',
        refs: ['11:82-83'],
      },
      { kind: 'quran', text: 'God left of it a clear sign for people who have sense.', refs: ['29:35', '51:37'] },
      {
        kind: 'artistic',
        text: 'The shape of the ruins, the broken ground and the ash are an artistic visualisation. They do not represent any archaeological site.',
      },
    ],
    refs: ['11:82-83', '15:73-77', '29:35', '51:37'],
  },
  stones: {
    title: 'Stones of baked clay',
    summary: 'Dark stones scattered across the ruins.',
    role: 'A visualisation of the stones described in the Quran.',
    statements: [
      { kind: 'quran', text: 'Stones of clay (sijjil) were rained upon the township, one after another, marked by God.', refs: ['11:82-83', '15:74', '51:33-34'] },
      {
        kind: 'quran',
        text: 'The Quran also speaks of a storm of stones, and of a rain upon them: “dreadful is the rain of those who have been warned”.',
        refs: ['54:34', '26:173', '27:58'],
      },
      {
        kind: 'interpretation',
        text: 'Sijjil is commonly explained as baked or hardened clay. “Marked” (musawwama) is explained in different ways — for example as marked for particular people, or bearing a mark. Pickthall adds the words “with fire”.',
        refs: ['11:83'],
      },
      { kind: 'artistic', text: 'The size, colour, faint glowing trails and number of the stones are artistic choices.' },
    ],
    refs: ['11:82-83', '15:74', '51:33-34', '54:34'],
  },
  townspeople: {
    title: 'The people of the township',
    summary: 'The inhabitants, shown only as small, faceless silhouettes.',
    role: 'Seen in daily life, gathered in the square, and coming to Lot’s door.',
    statements: [
      { kind: 'quran', text: 'They denied the messengers and doubted Lot’s warnings.', refs: ['26:160', '54:33', '54:36'] },
      { kind: 'quran', text: 'They came to Lot’s house rejoicing at the news of his guests, and refused his appeal.', refs: ['15:67-70', '11:78-79'] },
      { kind: 'quran', text: 'God blinded their eyes.', refs: ['54:37'] },
      {
        kind: 'artistic',
        text: 'Their number, clothing and movements are imagined. Out of respect nothing is shown up close, and no conduct is depicted beyond what the narration summarises.',
      },
    ],
    refs: ['11:78-79', '15:67-72', '54:33-37'],
  },
  household: {
    title: 'Lot’s household and the believers',
    summary: 'A small group leaving by night, shown as silhouettes.',
    role: 'Those who were saved.',
    statements: [
      { kind: 'quran', text: 'God saved Lot and his household, every one, except his wife.', refs: ['26:170-171', '7:83', '27:57'] },
      {
        kind: 'quran',
        text: 'The believers who were there were brought out, but only one household of those who had submitted to God was found.',
        refs: ['51:35-36'],
      },
      {
        kind: 'artistic',
        text: 'The number of people and their appearance are not given in the Quran. Lot himself is not depicted individually; no figure in the group represents him.',
      },
    ],
    refs: ['26:170-171', '51:35-36', '54:34-35'],
  },
  wife: {
    title: 'Lot’s wife',
    summary: 'A single silhouette that remains at the doorway when the others leave.',
    role: 'Represents the Quranic statement that she stayed behind.',
    statements: [
      { kind: 'quran', text: 'She was of those who stayed behind; what struck the people would strike her too.', refs: ['7:83', '11:81', '15:60', '27:57'] },
      {
        kind: 'quran',
        text: 'With the wife of Noah, she is given as an example for those who disbelieve: they betrayed their righteous husbands, which availed them nothing before God.',
        refs: ['66:10'],
      },
      {
        kind: 'interpretation',
        text: 'Commentators differ on the exception “save thy wife” in 11:81: some say she was not taken on the journey; others, following another recitation, say she set out and turned back. The Quran repeatedly states that she was of those who stayed behind.',
        refs: ['11:81'],
      },
      {
        kind: 'tradition',
        text: 'The Bible (Genesis 19:26) says she looked back and became a pillar of salt. The Quran does not say this, and it is not shown.',
      },
      { kind: 'artistic', text: 'Showing her at the doorway is one artistic way of representing “stayed behind”. Her appearance is not known.' },
    ],
    refs: ['7:83', '11:81', '15:60', '66:10'],
  },
  messengers: {
    title: 'The messengers (represented by light)',
    summary: 'A soft, diffuse light used as an abstract sign of the messengers’ presence.',
    role: 'Marks their arrival, their stay in Lot’s house and the moment they make themselves known.',
    statements: [
      {
        kind: 'quran',
        text: 'Messengers came to Abraham with good news and then to Lot, and told Lot that they were messengers of his Lord.',
        refs: ['11:69', '11:77', '11:81', '51:24'],
      },
      { kind: 'quran', text: 'Abraham set a roasted calf before them, but their hands did not reach it, and he mistrusted them.', refs: ['11:69-70', '51:26-28'] },
      { kind: 'interpretation', text: 'Commentators identify the messengers as angels, and some name them. The Quran calls them messengers.' },
      {
        kind: 'artistic',
        text: 'Their appearance, number and route are not described in the Quran, so they are not depicted. The light is an abstract device and makes no claim about them.',
      },
    ],
    refs: ['11:69-81', '15:51-66', '51:24-37'],
  },
  identification: {
    title: 'Sodom and Gomorrah? A note on identification',
    summary: 'Why this simulation is called “The People of Lot” rather than “Sodom and Gomorrah”.',
    role: 'Separates the Quranic account from later identifications.',
    statements: [
      { kind: 'quran', text: 'The Quran tells of Lot, his people and their township without naming it.', refs: ['7:80-84', '11:77-83', '15:57-77'] },
      { kind: 'quran', text: 'Elsewhere it mentions al-mu’tafikah / al-mu’tafikat (literally, the overturned) among those who were destroyed.', refs: ['53:53-54', '69:9'] },
      {
        kind: 'interpretation',
        text: 'Many commentators understand al-mu’tafikat as the towns of Lot’s people; the plural is sometimes cited for the view that there was more than one town.',
        refs: ['69:9'],
      },
      {
        kind: 'tradition',
        text: 'The names Sodom and Gomorrah come from the Bible (Genesis 18–19), where they are among the “cities of the plain”. Islamic historical writing also uses the name Sadum (Sodom) for the main town. These are traditional identifications, not names stated in the Quran.',
      },
      {
        kind: 'tradition',
        text: 'No archaeological site has been established as the location. Proposals near the Dead Sea — such as Bab edh-Dhra, Numeira or Tall el-Hammam — and proposed natural causes, such as earthquakes or a cosmic airburst, remain disputed.',
      },
      { kind: 'artistic', text: 'The township and landscape in this simulation are not modelled on any proposed site.' },
    ],
    refs: ['53:53-54', '69:9', '11:82-83'],
  },
};

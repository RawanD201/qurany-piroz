import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is classified:
 *  quran — the Quranic text (always with references; quotations are verbatim Pickthall);
 *  report — a detail from hadith or sirah sources (always with citations);
 *  interpretation — scholarly interpretation;
 *  artistic — made for this experience.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  valley: {
    title: 'The valley of al-Hudaybiyyah',
    summary:
      'A broad valley of sand and gravel among dark granite hills, with scattered acacias — a generic landscape of the Hijaz between Makkah and the coast.',
    role: 'The setting of the account: the believers’ camp, the tree of the pledge, the meeting place and the routes in and out.',
    statements: [
      { kind: 'report', text: 'The believers camped at the far end of al-Hudaybiyyah, by a pit with little water.', sources: ['bukhari-2731'] },
      { kind: 'quran', text: 'The surah speaks of what happened “in the valley of Mecca”.', refs: ['48:24'] },
      {
        kind: 'report',
        text: 'Yaqut al-Hamawi describes al-Hudaybiyyah as about a day’s journey from Makkah, lying partly inside and partly outside the sacred precinct.',
        sources: ['yaqut'],
      },
      {
        kind: 'artistic',
        text: 'The terrain, hills, vegetation and distances are a plausible reconstruction, not a survey of the site, and no archaeological replica is claimed.',
      },
    ],
    refs: ['48:24-25'],
    related: ['location', 'hills'],
  },
  camp: {
    title: 'The camp',
    summary: 'Tents of goat-hair and of undyed cloth in loose clusters, with baggage, resting camels and, at night, small fires.',
    role: 'Where the believers waited during the negotiations. Free exploration often begins here.',
    statements: [
      { kind: 'report', text: 'The Prophet ﷺ dismounted at the far end of al-Hudaybiyyah, and the camp stayed there during the negotiations.', sources: ['bukhari-2731'] },
      { kind: 'report', text: 'His wife Umm Salamah was with him in the camp.', sources: ['bukhari-2731'] },
      {
        kind: 'artistic',
        text: 'The number, form and placing of the tents are invented. The sources do not describe the camp’s layout, and no tent here is identified with any person.',
      },
    ],
    refs: ['48:25'],
    related: ['companions', 'well', 'prophet'],
  },
  well: {
    title: 'The pit with little water',
    summary: 'A shallow, stone-ringed pool at the edge of the camp.',
    role: 'The camp’s water — the subject of one of the reports about these days.',
    statements: [
      {
        kind: 'report',
        text: 'They camped by a pit (thamad) with little water, which was soon used up; the water flowed again after the Prophet ﷺ had an arrow placed in it.',
        sources: ['bukhari-2731'],
      },
      {
        kind: 'report',
        text: 'Al-Bara’ ibn ‘Azib describes al-Hudaybiyyah as a well that they drew dry; the Prophet ﷺ sat at its edge, made supplication and poured water into it, and it gave them enough for themselves and their animals.',
        sources: ['bukhari-4150'],
      },
      { kind: 'artistic', text: 'The pit’s form, its stones and its position are reconstruction.' },
    ],
    refs: [],
    related: ['camp', 'location'],
  },
  tree: {
    title: 'The tree of the pledge',
    summary: 'An umbrella acacia on a slight rise, where the companions gather to pledge allegiance.',
    role: 'The setting of Bay‘at al-Ridwan, the pledge with which God was “well pleased” (48:18).',
    statements: [
      {
        kind: 'quran',
        text: '“Allah was well pleased with the believers when they swore allegiance unto thee beneath the tree, and He knew what was in their hearts, and He sent down peace of reassurance on them, and hath rewarded them with a near victory”.',
        refs: ['48:18'],
      },
      { kind: 'quran', text: '“The Hand of Allah is above their hands. So whosoever breaketh his oath, breaketh it only to his soul’s hurt”.', refs: ['48:10'] },
      { kind: 'report', text: 'Jabir said the tree was a samurah (a kind of acacia), and that they pledged not to flee.', sources: ['muslim-1856'] },
      {
        kind: 'report',
        text: 'Salamah ibn al-Akwa‘ said they pledged even unto death; Nafi‘, the student of Ibn ‘Umar, said it was for steadfast patience, not for death. Scholars have explained these as different expressions of one resolve.',
        sources: ['bukhari-2958'],
      },
      {
        kind: 'report',
        text: 'Ibn Ishaq reports that the pledge followed a rumour that ‘Uthman had been killed in Makkah. Ibn ‘Umar adds that the Prophet ﷺ pledged on ‘Uthman’s behalf with his own hand.',
        sources: ['ibn-ishaq', 'bukhari-3698'],
      },
      {
        kind: 'report',
        text: 'The following year the companions could not agree which tree it had been.',
        sources: ['bukhari-2958', 'bukhari-4163'],
      },
      { kind: 'artistic', text: 'The tree’s size, form and position are reconstruction; the real tree is not known.' },
    ],
    refs: ['48:10', '48:18-19'],
    related: ['companions', 'victory', 'prophet'],
  },
  meeting: {
    title: 'The meeting place',
    summary: 'A simple shade of poles and cloth with two mats, on open ground between the camp and the road to Makkah.',
    role: 'Where envoys are received and the terms are settled in this reconstruction.',
    statements: [
      { kind: 'report', text: 'Budayl ibn Warqa’, ‘Urwah ibn Mas‘ud, a man of Kinanah, Mikraz ibn Hafs and finally Suhayl ibn ‘Amr came to the Prophet ﷺ in turn.', sources: ['bukhari-2731'] },
      { kind: 'report', text: 'The agreement was written by a scribe — ‘Ali ibn Abi Talib in the reports of al-Bara’ ibn ‘Azib.', sources: ['bukhari-2698'] },
      { kind: 'quran', text: '“Allah sent down His peace of reassurance upon His messenger and upon the believers and imposed on them the word of self-restraint”.', refs: ['48:26'] },
      {
        kind: 'artistic',
        text: 'The sources do not describe where or how the envoys sat. The shade, mats and seating are invented, and no words of the document are shown.',
      },
    ],
    refs: ['48:26'],
    related: ['terms', 'envoys'],
  },
  hady: {
    title: 'The sacrificial animals (al-hady)',
    summary: 'Camels garlanded with knotted, coloured cords and hanging sandals, kept apart from the riding animals.',
    role: 'Marks of pilgrims: they show that the believers came to worship, not to fight.',
    statements: [
      { kind: 'report', text: 'At Dhul-Hulayfah the sacrificial animals were garlanded and marked, and ihram was entered for ‘umrah.', sources: ['bukhari-1694'] },
      { kind: 'report', text: 'They were driven out before the envoy of Kinanah, who said such people should not be kept from the House.', sources: ['bukhari-2731'] },
      { kind: 'report', text: 'After the treaty they were sacrificed at al-Hudaybiyyah.', sources: ['bukhari-2731', 'bukhari-4251'] },
      { kind: 'quran', text: 'Quraysh “debarred the offering from reaching its goal”.', refs: ['48:25'] },
      { kind: 'report', text: 'Ibn Ishaq gives their number as seventy camels.', sources: ['ibn-ishaq'] },
      { kind: 'artistic', text: 'The number shown, the garlands’ colours and the herd’s place are reconstruction. The marking cut and the sacrifice are not shown.' },
    ],
    refs: ['48:25'],
    related: ['camels'],
  },
  routeNorth: {
    title: 'The route from the north',
    summary: 'A track descending through a mountain pass into the valley from the direction of Madinah.',
    role: 'The way the believers came — and the way they left, by night.',
    statements: [
      {
        kind: 'report',
        text: 'Hearing that Khalid ibn al-Walid was at al-Ghamim with horsemen, the Prophet ﷺ took another way, by a mountain path (thaniyyah) leading down towards them; there al-Qaswa’ knelt.',
        sources: ['bukhari-2731'],
      },
      { kind: 'report', text: 'Ibn Ishaq names the pass Thaniyyat al-Murar.', sources: ['ibn-ishaq'] },
      { kind: 'artistic', text: 'The track, the pass and the hills around them are invented; the historical route is not reconstructed here.' },
    ],
    refs: ['48:27'],
    related: ['stayedBehind'],
  },
  roadMakkah: {
    title: 'The road towards Makkah',
    summary: 'A track leading east, out of the valley and over the hills towards Makkah.',
    role: 'The way envoys come and go — and the way the believers took the following year.',
    statements: [
      { kind: 'quran', text: '“Ye shall indeed enter the Inviolable Place of Worship, if Allah will, secure, (having your hair) shaven and cut, not fearing”.', refs: ['48:27'] },
      { kind: 'report', text: 'The following year they entered Makkah as agreed and left after three days.', sources: ['bukhari-4251'] },
      { kind: 'artistic', text: 'The road’s course and distance are reconstruction; Makkah itself is not shown.' },
    ],
    refs: ['48:27'],
    related: ['afterwards'],
  },
  hills: {
    title: 'The hills of the Hijaz',
    summary: 'Dark granite hills and boulder slopes rising from the valley floor, with higher mountains beyond.',
    role: 'The landscape around the valley.',
    statements: [{ kind: 'artistic', text: 'A generic Hijaz landscape generated for this experience; it does not reproduce the actual topography.' }],
    refs: [],
    related: ['valley', 'location'],
  },
  companions: {
    title: 'The companions',
    summary: 'Faceless silhouettes in the two white wraps of ihram. Far fewer are shown than took part.',
    role: 'The believers who travelled for ‘umrah, waited at al-Hudaybiyyah, and pledged beneath the tree.',
    statements: [
      { kind: 'report', text: 'Their number is given as about 1,300, 1,400 or 1,500 in different reports; Ibn Ishaq gives seven hundred.', sources: ['bukhari-4150', 'ibn-ishaq'] },
      { kind: 'quran', text: '“Muhammad is the messenger of Allah. And those with him are hard against the disbelievers and merciful among themselves”.', refs: ['48:29'] },
      { kind: 'quran', text: 'God “sent down peace of reassurance into the hearts of the believers that they might add faith unto their faith”.', refs: ['48:4'] },
      {
        kind: 'artistic',
        text: 'People are shown only as faceless silhouettes. Their clothing follows the general form of ihram; their number, positions and movements are invented. No individual companion is identified.',
      },
    ],
    refs: ['48:4', '48:18', '48:29'],
    related: ['tree', 'stayedBehind'],
  },
  camels: {
    title: 'Riding and baggage camels',
    summary: 'Dromedaries kneeling at the edge of the camp, or walking with the column.',
    role: 'The travellers’ mounts and pack animals.',
    statements: [
      { kind: 'report', text: 'The Prophet’s camel, al-Qaswa’, knelt near the pass and would not rise; he said she had been held back by the One who held back the elephant.', sources: ['bukhari-2731'] },
      { kind: 'artistic', text: 'The animals’ number and appearance are reconstruction. Al-Qaswa’ is not singled out.' },
    ],
    refs: [],
    related: ['hady'],
  },
  envoys: {
    title: 'Envoys and visitors',
    summary: 'Robed riders coming along the road from Makkah — and, on foot, Abu Jandal.',
    role: 'The negotiations between Quraysh and the camp.',
    statements: [
      { kind: 'report', text: 'Budayl ibn Warqa’ of Khuza‘ah, ‘Urwah ibn Mas‘ud of Thaqif, a man of Kinanah (al-Hulays, according to Ibn Ishaq), Mikraz ibn Hafs, and finally Suhayl ibn ‘Amr, who concluded the treaty.', sources: ['bukhari-2731', 'ibn-ishaq'] },
      { kind: 'report', text: 'Abu Jandal, Suhayl’s son, came in fetters, having escaped from Makkah, and was returned under the agreement.', sources: ['bukhari-2731'] },
      {
        kind: 'artistic',
        text: 'One small party stands for the several envoys, who came in turn. Their appearance, mounts and number are invented; no one is individually depicted, and Abu Jandal’s fetters are not shown.',
      },
    ],
    refs: ['48:24-26'],
    related: ['meeting', 'terms'],
  },
  prophet: {
    title: 'The Prophet ﷺ (not depicted)',
    summary: 'A soft, abstract light marks where the reports place the Prophet ﷺ in a scene.',
    role: 'A respectful convention: it shows place, not appearance.',
    statements: [
      { kind: 'quran', text: '“Lo! We have sent thee (O Muhammad) as a witness and a bearer of good tidings and a warner”.', refs: ['48:8'] },
      { kind: 'quran', text: '“Muhammad is the messenger of Allah”.', refs: ['48:29'] },
      {
        kind: 'artistic',
        text: 'The Prophet ﷺ is not depicted in any form. The light is only a symbol chosen for this experience. It does not mean that he emitted light, and the Quran does not describe him this way.',
      },
    ],
    refs: ['48:8-9', '48:29'],
    related: ['tree', 'meeting'],
  },
  terms: {
    title: 'The terms of the treaty',
    summary: 'What the sources report about the agreement. No copy of the document survives, and the reports word it differently.',
    role: 'A summary with citations — not the text of the treaty.',
    statements: [
      { kind: 'report', text: 'Quraysh asked that it open with In Your name, O Allah instead of the basmalah, and name Muhammad son of ‘Abdullah instead of Messenger of Allah. The Prophet ﷺ agreed.', sources: ['bukhari-2731', 'muslim-1784'] },
      { kind: 'report', text: 'The believers would go back that year without entering Makkah.', sources: ['bukhari-2731'] },
      { kind: 'report', text: 'They would return the following year and stay three days, with no weapons but sheathed swords.', sources: ['bukhari-2698', 'bukhari-4251'] },
      { kind: 'report', text: 'Anyone who came to the Muslims from Quraysh was to be returned, even if a Muslim; anyone who went from the Muslims to Quraysh would not be returned.', sources: ['bukhari-2731', 'muslim-1784'] },
      { kind: 'report', text: 'War would be set aside for ten years, with security and without treachery.', sources: ['abudawud-2766'] },
      { kind: 'report', text: 'Other tribes could enter into alliance with either side: Khuza‘ah joined the Prophet ﷺ, Banu Bakr joined Quraysh.', sources: ['ibn-ishaq'] },
      {
        kind: 'report',
        text: 'Ibn Ishaq limits the returning clause to those who came without their guardian’s permission. Believing women who emigrated were not returned; Bukhari connects this with 60:10, revealed afterwards.',
        sources: ['ibn-ishaq', 'bukhari-2731'],
      },
      {
        kind: 'interpretation',
        text: 'Many companions found the terms hard at first; the surah calls the outcome a victory. How much each clause shaped later events is weighed differently by historians.',
        sources: ['bukhari-2731', 'ibn-ishaq'],
      },
    ],
    refs: ['48:1', '48:26'],
    related: ['meeting', 'afterwards'],
  },
  stayedBehind: {
    title: 'Those who stayed behind',
    summary: 'The surah addresses desert Arabs who did not join the journey.',
    role: 'Part of the surah’s teaching on loyalty and sincerity.',
    statements: [
      {
        kind: 'quran',
        text: '“Those of the wandering Arabs who were left behind will tell thee: Our possessions and our households occupied us, so ask forgiveness for us! They speak with their tongues that which is not in their hearts”.',
        refs: ['48:11'],
      },
      { kind: 'quran', text: '“Nay, but ye deemed that the messenger and the believers would never return to their own folk”.', refs: ['48:12'] },
      { kind: 'quran', text: 'They are told they will be called against “a folk of mighty prowess”, and that there is no blame on the blind, the lame or the sick.', refs: ['48:16-17'] },
      { kind: 'interpretation', text: 'Commentators differ on who the “folk of mighty prowess” were — suggestions include Hawazin and Thaqif, the Persians or the Byzantines.', refs: ['48:16'], sources: ['tabari', 'ibn-kathir'] },
    ],
    refs: ['48:11-17'],
    related: ['companions'],
  },
  victory: {
    title: '“A signal victory” — what is meant?',
    summary: 'The surah opens by calling what happened a victory. The early sources and commentators read this in more than one way.',
    role: 'Scholarly interpretation, with its sources.',
    statements: [
      { kind: 'quran', text: '“Lo! We have given thee (O Muhammad) a signal victory”.', refs: ['48:1'] },
      { kind: 'report', text: 'When the surah was revealed, ‘Umar asked whether the truce was a victory, and the Prophet ﷺ said that it was.', sources: ['muslim-1785', 'bukhari-3181'] },
      { kind: 'report', text: 'Al-Bara’ ibn ‘Azib said: you count the conquest of Makkah as the victory, but we count it as the pledge of al-Ridwan at al-Hudaybiyyah.', sources: ['bukhari-4150'] },
      {
        kind: 'interpretation',
        text: 'Many commentators take the victory to be the treaty itself; some read it as a promise of the conquest of Makkah; the “near victory” of 48:18 is often taken to be Khaybar.',
        refs: ['48:1', '48:18'],
        sources: ['tabari', 'ibn-kathir'],
      },
      {
        kind: 'interpretation',
        text: 'Al-Zuhri, quoted by Ibn Ishaq, held that no earlier victory was greater, because the peace let people meet and many accepted Islam. Not every historian draws the same conclusions.',
        sources: ['ibn-ishaq'],
      },
    ],
    refs: ['48:1-3', '48:18-21', '48:27'],
    related: ['afterwards', 'terms'],
  },
  location: {
    title: 'Where was al-Hudaybiyyah?',
    summary: 'The place lay on the western approach to Makkah. Its exact site and the camp’s position are not known with certainty.',
    role: 'A note on identification.',
    statements: [
      { kind: 'report', text: 'Yaqut al-Hamawi says it was named after a well — or a bent tree — and lay partly inside and partly outside the sacred precinct.', sources: ['yaqut'] },
      { kind: 'report', text: 'Al-Bara’ ibn ‘Azib describes al-Hudaybiyyah as a well.', sources: ['bukhari-4150'] },
      {
        kind: 'interpretation',
        text: 'It is commonly identified today with the area of al-Shumaysi, west of Makkah on the old road to Jeddah. This identification comes from later geography, not from the Quran or the hadith.',
      },
      { kind: 'artistic', text: 'This experience does not attempt to reproduce the real site.' },
    ],
    refs: [],
    related: ['valley'],
  },
  afterwards: {
    title: 'What followed',
    summary: 'The ‘umrah of the following year, the end of the returning clause, and the end of the truce.',
    role: 'Later events, as reported in the sources.',
    statements: [
      { kind: 'report', text: 'On the way back to Madinah, Surat al-Fath was revealed.', sources: ['bukhari-4177', 'muslim-1786'] },
      {
        kind: 'report',
        text: 'Abu Basir, returned under the treaty, escaped and gathered others by the coast, Abu Jandal among them; they harried Quraysh’s caravans until Quraysh asked the Prophet ﷺ to receive whoever came to him.',
        sources: ['bukhari-2731'],
      },
      { kind: 'report', text: 'In Dhul-Qa‘dah of 7 AH the believers performed the ‘umrah and stayed three days, as agreed.', sources: ['bukhari-4251', 'bukhari-1778'] },
      { kind: 'quran', text: '“Allah hath fulfilled the vision for His messenger in very truth”.', refs: ['48:27'] },
      {
        kind: 'report',
        text: 'Ibn Ishaq reports that the truce ended in 8 AH after Banu Bakr, allied to Quraysh, attacked Khuza‘ah, allied to the Prophet ﷺ; the conquest of Makkah followed.',
        sources: ['ibn-ishaq'],
      },
      { kind: 'interpretation', text: 'Historians weigh the treaty’s consequences differently; the experience presents the reports and leaves the assessment open.' },
    ],
    refs: ['48:27-28'],
    related: ['victory', 'terms'],
  },
};

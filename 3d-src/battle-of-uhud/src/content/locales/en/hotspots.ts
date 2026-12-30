import type { HotspotId, InfoContent } from '../../../core/types';

/**
 * Information panels. Every statement is labelled; Quranic statements carry
 * verse references, historical reports and interpretations carry sources.
 * Quotations in double quotation marks are verbatim from Pickthall.
 */
export const hotspotsEn: Record<HotspotId, InfoContent> = {
  mountUhud: {
    title: 'Mount Uhud',
    summary: 'A long ridge of reddish granite a few kilometres north of Medina, with steep, gullied faces towards the city.',
    role: 'The believers took their position at its foot with the mountain behind them, and later withdrew up its slopes.',
    statements: [
      { kind: 'history', text: 'The believers camped in the valley at the foot of Uhud, with the mountain behind them.', sources: ['ibn-kathir-121'] },
      { kind: 'history', text: 'The Prophet ﷺ said of Uhud: this is a mountain that loves us and that we love.', sources: ['bukhari-4083'] },
      { kind: 'interpretation', text: 'The Quran does not name Uhud; commentators identify “the day when the two armies met” (3:166) as the day of Uhud.', refs: ['3:166'], sources: ['ibn-kathir-121'] },
      { kind: 'artistic', text: 'The mountain stands where the real Uhud stands, and its heights are measured from space; its finer rocks and its colours are modelled for the experience.' },
    ],
    refs: ['3:121', '3:166'],
  },
  gorge: {
    title: 'The gorge of Uhud',
    summary: 'A cleft in the southern face of the mountain, rising from the plain.',
    role: 'Where many believers are shown gathering after the reversal, and where the slumber and security of 3:154 are told.',
    statements: [
      { kind: 'quran', text: '“When ye climbed (the hill) and paid no heed to anyone, while the messenger, in your rear, was calling you (to fight)” (3:153).', refs: ['3:153'] },
      { kind: 'quran', text: '“Then, after grief, He sent down security for you. As slumber did it overcome a party of you” (3:154).', refs: ['3:154'] },
      { kind: 'interpretation', text: 'Commentators explain the climbing in 3:153 as going up the mountain; some say others fled towards Medina.', refs: ['3:153'], sources: ['ibn-kathir-152'] },
      { kind: 'history', text: 'Abū Ṭalḥa recalled that slumber overcame him there until his sword kept falling from his hand.', sources: ['bukhari-4068'] },
      { kind: 'artistic', text: 'The gorge is the opening that the measured land has here, with its finer shape reconstructed; the exact place where the believers gathered is not shown as known.' },
    ],
    refs: ['3:153-155'],
  },
  archersHill: {
    title: 'The archers’ hill',
    summary: 'A low rocky hill near Mount Uhud, known today as Jabal al-Rumāh (“the archers’ hill”), also called ʿAynayn.',
    role: 'The Prophet ﷺ posted fifty archers here and told them not to leave until he sent for them.',
    statements: [
      { kind: 'history', text: 'Fifty archers were posted under ʿAbdullāh ibn Jubayr and told to hold their place whatever they saw — victory or defeat — until the Prophet sent for them.', sources: ['bukhari-3039', 'bukhari-4043'] },
      { kind: 'history', text: 'When the Quraysh fell back, most of them went down for the spoils despite their commander’s reminder; he held to the instruction.', sources: ['bukhari-3039', 'bukhari-4043'] },
      { kind: 'quran', text: '“…ye disagreed about the order and ye disobeyed, after He had shown you that for which ye long. Some of you desired the world, and some of you desired the Hereafter” (3:152).', refs: ['3:152'] },
      { kind: 'interpretation', text: 'Commentators link the disagreement in 3:152 especially with the archers, while the verse addresses the believers together and ends: “Yet now He hath forgiven you” (3:152).', refs: ['3:152'], sources: ['ibn-kathir-152'] },
      { kind: 'history', text: 'The hill stands near Mount Uhud, north of the Prophet’s Mosque in Medina; floods have since raised the ground around it.', sources: ['saudipedia-rumat'] },
      { kind: 'artistic', text: 'The hill’s size and shape and the archers’ places on it are reconstructed. How many stayed is not given in the reports used here; a few are shown.' },
    ],
    refs: ['3:152'],
  },
  wadi: {
    title: 'The dry watercourse',
    summary: 'A sandy, usually dry valley bed (a wadi) crossing the plain between the mountain and Medina.',
    role: 'Part of the open ground on which the armies faced each other.',
    statements: [
      { kind: 'history', text: 'Floods from the valley known as Wadi Qanāh (also written Qanat) have silted up the ground around the archers’ hill.', sources: ['saudipedia-rumat'] },
      { kind: 'artistic', text: 'The wadi follows the course of Qanāh on today’s maps; its width, depth and vegetation at the time are reconstructed.' },
    ],
    refs: [],
  },
  battlePlain: {
    title: 'The plain',
    summary: 'Open, gravelly ground before the mountain, where the believers and the Quraysh faced each other.',
    role: 'Where the first encounter and the reversal are shown — from a distance, as movement and dust.',
    statements: [
      { kind: 'quran', text: '“Allah verily made good His promise unto you when ye routed them by His leave” (3:152).', refs: ['3:152'] },
      { kind: 'quran', text: '“That which befell you, on the day when the two armies met, was by permission of Allah; that He might know the true believers” (3:166).', refs: ['3:166'] },
      { kind: 'artistic', text: 'No fighting is depicted. The paths, speeds and timings of the groups are reconstructions of the outline given in the reports.' },
    ],
    refs: ['3:152', '3:165-166'],
  },
  believersPosition: {
    title: 'The believers’ position',
    summary: 'The ground at the foot of the mountain where the believers drew up their ranks.',
    role: 'Where the Prophet ﷺ “assigned to the believers their positions” (3:121), with Uhud behind them.',
    statements: [
      { kind: 'quran', text: '“And when thou settedst forth at daybreak from thy housefolk to assign to the believers their positions for the battle, Allah was Hearer, Knower” (3:121).', refs: ['3:121'] },
      { kind: 'history', text: 'They camped in the valley with Mount Uhud behind them; there were about seven hundred after some had turned back.', sources: ['ibn-kathir-121'] },
      { kind: 'artistic', text: 'The width and depth of the ranks and their exact place are reconstructed.' },
    ],
    refs: ['3:121-122'],
  },
  qurayshCamp: {
    title: 'The Quraysh camp',
    summary: 'Tents, camels and horses on the plain across the valley.',
    role: 'Where the army from Mecca camped before the battle, and fell back to at the first encounter.',
    statements: [
      { kind: 'history', text: 'The Quraysh came with about three thousand men, with horsemen on their wings.', sources: ['ibn-kathir-121'] },
      { kind: 'history', text: 'After the battle they left without going on to Medina.', sources: ['bukhari-4077', 'ibn-kathir-172'] },
      { kind: 'artistic', text: 'The camp’s place, its tents and animals, the fires at night and the colours of clothing are reconstructed. The darker clothing is only to tell the two sides apart.' },
    ],
    refs: ['3:151'],
  },
  cavalryRoute: {
    title: 'The horsemen’s route',
    summary: 'The way the Quraysh horsemen are shown riding round to the believers’ rear.',
    role: 'Shows how the circumstances changed once the archers’ post was left open.',
    statements: [
      { kind: 'history', text: 'When the archers left their post, the Quraysh horsemen attacked the believers from behind.', sources: ['ibn-kathir-152'] },
      { kind: 'history', text: 'Reports name Khālid ibn al-Walīd, who later became a Muslim, as the commander of one wing of the Quraysh horse.', sources: ['ibn-kathir-121'] },
      { kind: 'artistic', text: 'The exact route, the number of riders and their speed are not known; the route shown is a reconstruction.' },
    ],
    refs: ['3:152-153'],
  },
  route: {
    title: 'The road from Medina',
    summary: 'The way north from Medina to the foot of Uhud.',
    role: 'The believers set out along it, and some turned back on it.',
    statements: [
      { kind: 'quran', text: '“And when thou settedst forth at daybreak from thy housefolk…” (3:121).', refs: ['3:121'] },
      { kind: 'history', text: 'Before setting out, the Prophet ﷺ consulted his companions about staying in Medina or going out; they favoured going out.', sources: ['bukhari-itisam', 'ibn-ishaq'] },
      { kind: 'quran', text: '“…consult with them upon the conduct of affairs. And when thou art resolved, then put thy trust in Allah” (3:159).', refs: ['3:159'] },
      { kind: 'artistic', text: 'The road follows the lie of the land, by the towers of al-Shaykhān, where the reports place the army’s halt; its exact line and the column of figures are reconstructed.' },
    ],
    refs: ['3:121', '3:159'],
  },
  shawt: {
    title: 'Al-Shawt',
    summary: 'A place on the road between Medina and Uhud.',
    role: 'Where ʿAbdullāh ibn Ubayy turned back with about a third of the army.',
    statements: [
      { kind: 'history', text: 'At al-Shawt, ʿAbdullāh ibn Ubayy went back towards Medina with about a third of the army, leaving about seven hundred.', sources: ['ibn-kathir-121'] },
      { kind: 'history', text: 'Zayd ibn Thābit reports that some who had gone out with the Prophet returned, and that the companions were divided over them.', sources: ['bukhari-4050'] },
      { kind: 'quran', text: 'The Quran says of those who were asked to fight or defend: “They answered: If we knew aught of fighting we would follow you. On that day they were nearer disbelief than faith” (3:167).', refs: ['3:167'] },
      { kind: 'artistic', text: 'The place’s position on the road, just beyond al-Shaykhān, is approximate.' },
    ],
    refs: ['3:166-168'],
  },
  medina: {
    title: 'Medina',
    summary: 'The oasis of the believers: quarters lying apart among palm groves and fields, nearly four kilometres south of the hill.',
    role: 'The believers set out from here, and those who turned back returned here.',
    statements: [
      { kind: 'quran', text: '“Those who, while they sat at home, said of their brethren (who were fighting for the cause of Allah): If they had been guided by us they would not have been slain” (3:168).', refs: ['3:168'] },
      { kind: 'artistic', text: 'The quarters lie where scholars’ maps have them; the houses, lanes and groves are a simplified reconstruction. The Prophet’s Mosque ﷺ is not shown; its ground is left empty.' },
    ],
    refs: ['3:156', '3:168'],
  },
  martyrs: {
    title: 'The resting place of the fallen',
    summary: 'Simple stones near the foot of Uhud.',
    role: 'Remembers those who were killed at Uhud and were buried there.',
    statements: [
      { kind: 'history', text: 'About seventy of the believers were killed, among them Ḥamza ibn ʿAbd al-Muṭṭalib and Muṣʿab ibn ʿUmayr.', sources: ['bukhari-3039', 'bukhari-4045'] },
      { kind: 'history', text: 'They were buried at Uhud two together, without washing, and the Prophet ﷺ said he would be a witness for them.', sources: ['bukhari-1343'] },
      { kind: 'quran', text: '“Think not of those, who are slain in the way of Allah, as dead. Nay, they are living. With their Lord they have provision” (3:169).', refs: ['3:169'] },
      { kind: 'history', text: 'Ibn ʿAbbās reports that 3:169 was revealed about those killed at Uhud.', sources: ['abudawud-2520'] },
      { kind: 'artistic', text: 'The stones are a respectful reconstruction; they do not show the real graves, their number or their arrangement.' },
    ],
    refs: ['3:169-171'],
  },
  hamraRoad: {
    title: 'The road to Ḥamrāʾ al-Asad',
    summary: 'The road out of Medina along which the believers followed the departing Quraysh.',
    role: 'Where the response of 3:172–174 is shown.',
    statements: [
      { kind: 'history', text: 'After the Quraysh left, seventy men went out after them, among them Abū Bakr and al-Zubayr.', sources: ['bukhari-4077'] },
      { kind: 'history', text: 'The biographies say that those who had fought at Uhud set out the next day as far as Ḥamrāʾ al-Asad.', sources: ['ibn-kathir-172', 'ibn-ishaq'] },
      { kind: 'quran', text: '“Allah is Sufficient for us! Most Excellent is He in Whom we trust!” (3:173).', refs: ['3:173'] },
      { kind: 'history', text: 'Ibn ʿAbbās said these words were said by Abraham when he was thrown into the fire, and by Muhammad ﷺ when told that people had gathered against him.', sources: ['bukhari-4563'] },
      { kind: 'artistic', text: 'The road’s direction and the column are approximate.' },
    ],
    refs: ['3:172-175'],
  },
  light: {
    title: 'The symbolic light',
    summary: 'A soft, abstract light — not a figure — that marks where the Prophet Muhammad ﷺ is reported to have been.',
    role: 'Lets the account show his place in events without depicting him in any way.',
    statements: [
      { kind: 'artistic', text: 'The light is an artistic symbol only. It has no shape, face or physical detail, and it is not a claim that he literally emitted light. It can be hidden in Settings.' },
      { kind: 'quran', text: '“Muhammad is but a messenger, messengers (the like of whom) have passed away before him” (3:144).', refs: ['3:144'] },
      { kind: 'quran', text: '“Allah verily hath shown grace to the believers by sending unto them a messenger of their own who reciteth unto them His revelations” (3:164).', refs: ['3:164'] },
      { kind: 'history', text: 'In the confusion only a few remained close to him — al-Barāʾ ibn ʿĀzib says twelve men; other reports give other numbers.', sources: ['bukhari-3039'] },
      { kind: 'history', text: 'He was wounded on that day, and a cry went up that he had been killed.', sources: ['muslim-1791', 'ibn-kathir-144'] },
      { kind: 'interpretation', text: 'Reports differ on the occasion of “It is no concern at all of thee (Muhammad)” (3:128): one links it to his being wounded at Uhud, another to his prayer against certain men.', refs: ['3:128'], sources: ['muslim-1791', 'bukhari-4069'] },
    ],
    refs: ['3:144', '3:159', '3:164'],
  },
  believers: {
    title: 'The believers',
    summary: 'About seven hundred companions of the Prophet ﷺ, shown as faceless silhouettes.',
    role: 'Those whom the passage addresses as “ye” throughout: in the encounter, the reversal, the trial and the response.',
    statements: [
      { kind: 'history', text: 'About a thousand set out; about seven hundred remained after some turned back.', sources: ['ibn-kathir-121'] },
      { kind: 'quran', text: '“Some of you desired the world, and some of you desired the Hereafter” (3:152).', refs: ['3:152'] },
      { kind: 'quran', text: '“And vie one with another for forgiveness from your Lord, and for a paradise as wide as are the heavens and the earth, prepared for those who ward off (evil)” (3:133).', refs: ['3:133'] },
      { kind: 'artistic', text: 'Each silhouette stands for several people. Lighter, undyed clothing is used only to tell the two sides apart; no individual is depicted or identified.' },
    ],
    refs: ['3:139-142', '3:152-155'],
  },
  withdrawers: {
    title: 'Those who turned back',
    summary: 'The part of the army that returned to Medina before the battle.',
    role: 'Their turning back is part of the test the passage describes (3:166–167).',
    statements: [
      { kind: 'history', text: 'ʿAbdullāh ibn Ubayy turned back at al-Shawt with about a third of the army.', sources: ['ibn-kathir-121', 'bukhari-4050'] },
      { kind: 'quran', text: '“And that He might know the hypocrites, unto whom it was said: Come, fight in the way of Allah, or defend yourselves” (3:167).', refs: ['3:167'] },
      { kind: 'quran', text: '“Allah is Best Aware of what they hide” (3:167).', refs: ['3:167'] },
      { kind: 'artistic', text: 'They are shown as the rear of the column only for clarity; who walked where is not known.' },
    ],
    refs: ['3:166-168'],
  },
  archers: {
    title: 'The archers',
    summary: 'Fifty archers under ʿAbdullāh ibn Jubayr.',
    role: 'Their post on the hill protected the believers’ rear.',
    statements: [
      { kind: 'history', text: 'They were told to hold their place until the Prophet ﷺ sent for them, whatever happened.', sources: ['bukhari-3039'] },
      { kind: 'history', text: 'Most left the hill for the spoils; afterwards they returned in disarray — which 3:153 refers to, according to al-Barāʾ.', sources: ['bukhari-3039', 'bukhari-4067'] },
      { kind: 'quran', text: '“…while the messenger, in your rear, was calling you (to fight)” (3:153).', refs: ['3:153'] },
      { kind: 'artistic', text: 'Their number on screen is representative, like every group.' },
    ],
    refs: ['3:152-153'],
  },
  quraysh: {
    title: 'The Quraysh',
    summary: 'The army that came from Mecca, about three thousand strong.',
    role: 'The opposing force; they fell back at first, returned, and then left for Mecca.',
    statements: [
      { kind: 'history', text: 'They came about a year after Badr, with about three thousand men.', sources: ['ibn-kathir-121'] },
      { kind: 'quran', text: '“If ye have received a blow, the (disbelieving) people have received a blow the like thereof” (3:140).', refs: ['3:140'] },
      { kind: 'quran', text: '“We shall cast terror into the hearts of those who disbelieve” (3:151).', refs: ['3:151'] },
      { kind: 'artistic', text: 'The silhouettes are faceless and unnamed; their darker clothing is only to tell the sides apart.' },
    ],
    refs: ['3:140', '3:149-151'],
  },
  cavalry: {
    title: 'The Quraysh horsemen',
    summary: 'Riders on the wings of the Quraysh army.',
    role: 'Their ride round to the believers’ rear changed the course of the day.',
    statements: [
      { kind: 'history', text: 'The Quraysh had horsemen on their wings; reports name Khālid ibn al-Walīd as the commander of one.', sources: ['ibn-kathir-121'] },
      { kind: 'history', text: 'Once the archers’ post was open, the horsemen attacked the believers from behind.', sources: ['ibn-kathir-152'] },
      { kind: 'artistic', text: 'The number of riders shown is representative, and their route is reconstructed.' },
    ],
    refs: ['3:152-153'],
  },
  depiction: {
    title: 'How people are depicted',
    summary: 'This experience follows a careful depiction policy.',
    role: 'Explains the light, the silhouettes and what is not shown.',
    statements: [
      { kind: 'artistic', text: 'The Prophet Muhammad ﷺ is never depicted. A soft light without shape, face or physical detail marks where he is reported to have been. It is a symbol only, not a claim that he emitted light, and it can be hidden in Settings.' },
      { kind: 'artistic', text: 'Everyone else appears as a faceless silhouette. No companion or opponent is singled out or given invented words; the people named in the text are named only as the sources name them.' },
      { kind: 'artistic', text: 'The battle is shown from a distance as movement and dust. There is no fighting, no injury and no bodies; nothing rewards violence.' },
      { kind: 'quran', text: '“Allah verily hath shown grace to the believers by sending unto them a messenger of their own” (3:164).', refs: ['3:164'] },
    ],
    refs: ['3:164'],
  },
};

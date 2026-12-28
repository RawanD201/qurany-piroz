// The gold embroidery on the outside of the kiswah, piece by piece, as it hangs today: what is
// written on each piece, where it hangs, and where it lies in the embroidery's picture
// (assets/kiswah/embroidery.webp).
//
// The kiswah carries two rows. The upper is the belt (hizam): sixteen pieces, four to a side, each
// an oval frame between two silver vines. Under it hangs a row of separate pieces: on every side a
// lantern shape (qandil), a panel, a lantern, a panel and a lantern — on the door's side one long
// panel, the dedication, as the door curtain takes the other's place — and on each corner a square
// with Surat al-Ikhlas in a ring. Down the Black Stone's corner hang five more pieces, each
// «الله أكبر» (al-Arabiya, al-Ain and Okaz: 16 belt pieces, 6 panels, 12 lanterns, 4 squares and 5
// «الله أكبر»; Arabic Wikipedia, «كسوة الكعبة»).
//
// The words were read from photographs of all four sides, and agree with the published list of the
// verses on each side; where each belt piece begins and ends, and where the pieces hang, was
// measured on the same photographs (SOURCES.md, "The kiswah"). The verses are given in everyday
// spelling (Tanzil's simple text, without pause marks), as the lettering has no superscript alif.
//
// This file imports nothing, so that scripts/make-kiswah-embroidery.sh can read it too.

export type KiswahSide = 'door' | 'hijr' | 'west' | 'yemeni';

/** Picture coordinates, pixels from the top left. */
export interface AtlasRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BeltPiece {
  /** The verses on it, as sura:ayah (from the first to the last). */
  verses: string;
  /** The words, in order. */
  text: string;
}

export interface BeltSide {
  side: KiswahSide;
  /** The four pieces in reading order: from the right-hand end, seen from outside. */
  pieces: readonly [BeltPiece, BeltPiece, BeltPiece, BeltPiece];
  /** Where one piece meets the next: fractions of the wall from its right-hand end. */
  joins: readonly [number, number, number];
}

const BASMALA = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ';

/** The picture's size, and the space between pieces in it. */
export const EMBROIDERY = { width: 4096, height: 1768, gap: 8 } as const;

const BELT_ROW = 304;

/** The belt, side by side in the order one meets them in tawaf. */
export const KISWAH_BELT: readonly BeltSide[] = [
  {
    side: 'door',
    joins: [0.25, 0.5, 0.75],
    pieces: [
      { verses: '2:125', text: `${BASMALA} وَإِذْ جَعَلْنَا الْبَيْتَ مَثَابَةً لِلنَّاسِ وَأَمْنًا وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى` },
      { verses: '2:125', text: 'وَعَهِدْنَا إِلَى إِبْرَاهِيمَ وَإِسْمَاعِيلَ أَنْ طَهِّرَا بَيْتِيَ لِلطَّائِفِينَ وَالْعَاكِفِينَ وَالرُّكَّعِ السُّجُودِ' },
      { verses: '2:127', text: 'وَإِذْ يَرْفَعُ إِبْرَاهِيمُ الْقَوَاعِدَ مِنَ الْبَيْتِ وَإِسْمَاعِيلُ رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ' },
      {
        verses: '2:128',
        text: 'رَبَّنَا وَاجْعَلْنَا مُسْلِمَيْنِ لَكَ وَمِنْ ذُرِّيَّتِنَا أُمَّةً مُسْلِمَةً لَكَ وَأَرِنَا مَنَاسِكَنَا وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
      },
    ],
  },
  {
    side: 'hijr',
    joins: [0.303, 0.545, 0.809],
    pieces: [
      { verses: '2:197', text: `${BASMALA} الْحَجُّ أَشْهُرٌ مَعْلُومَاتٌ فَمَنْ فَرَضَ فِيهِنَّ الْحَجَّ فَلَا رَفَثَ وَلَا فُسُوقَ وَلَا جِدَالَ فِي الْحَجِّ` },
      { verses: '2:197', text: 'وَمَا تَفْعَلُوا مِنْ خَيْرٍ يَعْلَمْهُ اللَّهُ وَتَزَوَّدُوا فَإِنَّ خَيْرَ الزَّادِ التَّقْوَى وَاتَّقُونِ يَا أُولِي الْأَلْبَابِ' },
      { verses: '2:198', text: 'لَيْسَ عَلَيْكُمْ جُنَاحٌ أَنْ تَبْتَغُوا فَضْلًا مِنْ رَبِّكُمْ فَإِذَا أَفَضْتُمْ مِنْ عَرَفَاتٍ فَاذْكُرُوا اللَّهَ عِنْدَ الْمَشْعَرِ الْحَرَامِ' },
      {
        verses: '2:198-199',
        text: 'وَاذْكُرُوهُ كَمَا هَدَاكُمْ وَإِنْ كُنْتُمْ مِنْ قَبْلِهِ لَمِنَ الضَّالِّينَ ثُمَّ أَفِيضُوا مِنْ حَيْثُ أَفَاضَ النَّاسُ وَاسْتَغْفِرُوا اللَّهَ إِنَّ اللَّهَ غَفُورٌ رَحِيمٌ',
      },
    ],
  },
  {
    side: 'west',
    joins: [0.269, 0.496, 0.764],
    pieces: [
      {
        verses: '22:26',
        text: `${BASMALA} وَإِذْ بَوَّأْنَا لِإِبْرَاهِيمَ مَكَانَ الْبَيْتِ أَنْ لَا تُشْرِكْ بِي شَيْئًا وَطَهِّرْ بَيْتِيَ لِلطَّائِفِينَ وَالْقَائِمِينَ وَالرُّكَّعِ السُّجُودِ`,
      },
      { verses: '22:27', text: 'وَأَذِّنْ فِي النَّاسِ بِالْحَجِّ يَأْتُوكَ رِجَالًا وَعَلَى كُلِّ ضَامِرٍ يَأْتِينَ مِنْ كُلِّ فَجٍّ عَمِيقٍ' },
      {
        verses: '22:28',
        text: 'لِيَشْهَدُوا مَنَافِعَ لَهُمْ وَيَذْكُرُوا اسْمَ اللَّهِ فِي أَيَّامٍ مَعْلُومَاتٍ عَلَى مَا رَزَقَهُمْ مِنْ بَهِيمَةِ الْأَنْعَامِ فَكُلُوا مِنْهَا',
      },
      { verses: '22:28-29', text: 'وَأَطْعِمُوا الْبَائِسَ الْفَقِيرَ ثُمَّ لْيَقْضُوا تَفَثَهُمْ وَلْيُوفُوا نُذُورَهُمْ وَلْيَطَّوَّفُوا بِالْبَيْتِ الْعَتِيقِ' },
    ],
  },
  {
    side: 'yemeni',
    joins: [0.26, 0.516, 0.712],
    pieces: [
      { verses: '3:95', text: `${BASMALA} قُلْ صَدَقَ اللَّهُ فَاتَّبِعُوا مِلَّةَ إِبْرَاهِيمَ حَنِيفًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ` },
      { verses: '3:96', text: 'إِنَّ أَوَّلَ بَيْتٍ وُضِعَ لِلنَّاسِ لَلَّذِي بِبَكَّةَ مُبَارَكًا وَهُدًى لِلْعَالَمِينَ' },
      { verses: '3:97', text: 'فِيهِ آيَاتٌ بَيِّنَاتٌ مَقَامُ إِبْرَاهِيمَ وَمَنْ دَخَلَهُ كَانَ آمِنًا' },
      { verses: '3:97', text: 'وَلِلَّهِ عَلَى النَّاسِ حِجُّ الْبَيْتِ مَنِ اسْتَطَاعَ إِلَيْهِ سَبِيلًا وَمَنْ كَفَرَ فَإِنَّ اللَّهَ غَنِيٌّ عَنِ الْعَالَمِينَ' },
    ],
  },
];

/** One side's strip of the belt in the picture (all four pieces, the wall's whole length). */
export function beltRect(side: KiswahSide): AtlasRect {
  const row = KISWAH_BELT.findIndex((s) => s.side === side);
  return { x: 0, y: row * (BELT_ROW + EMBROIDERY.gap), w: EMBROIDERY.width, h: BELT_ROW };
}

// ---- the row under the belt ---------------------------------------------------------------------

export type LanternKind = 'rahman' | 'hamd' | 'hayy' | 'takbir';

export interface EmbroideredPanel {
  side: KiswahSide;
  /** The verses on it; none on the dedication. */
  verses?: string;
  text: string;
  /** Its middle, as a fraction of the wall from its right-hand end, and its width likewise. */
  centre: number;
  width: number;
  rect: AtlasRect;
}

/** Sizes in metres: the row's pieces, and how far the row hangs under the belt. */
export const LOWER_ROW = {
  /** From the belt's lower edge to the middle of the row. */
  drop: 0.85,
  panelHeight: 0.78,
  lantern: { width: 0.56, height: 0.72 },
  /** The squares on the corners, folded round them. */
  square: 0.8,
  /** The five «الله أكبر» on the Black Stone's corner: the first under the square, then the rest. */
  takbir: { count: 5, first: 1, step: 1 },
} as const;

const ROW_1 = 4 * (BELT_ROW + EMBROIDERY.gap);
const ROW_2 = ROW_1 + 256 + EMBROIDERY.gap;
const PANEL_H = 248;

/** The panels, in reading order on each side. Their words begin "In the name of Allah" or "Allah the
 *  Exalted said", as embroidered. The last is the dedication, from a photograph of the real one. */
export const KISWAH_PANELS: readonly EmbroideredPanel[] = [
  { side: 'hijr', verses: '15:49', text: `${BASMALA} نَبِّئْ عِبَادِي أَنِّي أَنَا الْغَفُورُ الرَّحِيمُ`, centre: 0.302, width: 0.234, rect: { x: 0, y: ROW_1, w: 800, h: PANEL_H } },
  {
    side: 'hijr',
    verses: '2:186',
    text: 'قَالَ اللَّهُ تَعَالَى وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    centre: 0.698,
    width: 0.234,
    rect: { x: 808, y: ROW_1, w: 800, h: PANEL_H },
  },
  { side: 'west', verses: '33:47', text: `${BASMALA} وَبَشِّرِ الْمُؤْمِنِينَ بِأَنَّ لَهُمْ مِنَ اللَّهِ فَضْلًا كَبِيرًا`, centre: 0.298, width: 0.216, rect: { x: 1616, y: ROW_1, w: 880, h: PANEL_H } },
  {
    side: 'west',
    verses: '4:110',
    text: 'قَالَ تَعَالَى وَمَنْ يَعْمَلْ سُوءًا أَوْ يَظْلِمْ نَفْسَهُ ثُمَّ يَسْتَغْفِرِ اللَّهَ يَجِدِ اللَّهَ غَفُورًا رَحِيمًا',
    centre: 0.698,
    width: 0.216,
    rect: { x: 2504, y: ROW_1, w: 880, h: PANEL_H },
  },
  { side: 'yemeni', verses: '22:32', text: `${BASMALA} ذَلِكَ وَمَنْ يُعَظِّمْ شَعَائِرَ اللَّهِ فَإِنَّهَا مِنْ تَقْوَى الْقُلُوبِ`, centre: 0.302, width: 0.234, rect: { x: 0, y: ROW_2, w: 800, h: PANEL_H } },
  {
    side: 'yemeni',
    verses: '20:82',
    text: 'قَالَ اللَّهُ تَعَالَى وَإِنِّي لَغَفَّارٌ لِمَنْ تَابَ وَآمَنَ وَعَمِلَ صَالِحًا ثُمَّ اهْتَدَى',
    centre: 0.698,
    width: 0.234,
    rect: { x: 808, y: ROW_2, w: 800, h: PANEL_H },
  },
  {
    side: 'door',
    text: 'صنعت هذه الكسوة في مكة المكرمة وأهداها إلى الكعبة المشرفة خادم الحرمين الشريفين سلمان بن عبدالعزيز آل سعود تقبل الله منه سنة ١٤٣٦هـ',
    centre: 0.351,
    width: 0.386,
    rect: { x: 1616, y: ROW_2, w: 1536, h: PANEL_H },
  },
];

/** The lantern shapes' words, and their places in the picture. */
export const KISWAH_LANTERNS: Record<LanternKind, { text: string; rect: AtlasRect }> = {
  rahman: { text: 'يَا رَحْمَنُ يَا رَحِيمُ', rect: { x: 3392, y: ROW_1, w: 192, h: 247 } },
  hamd: { text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', rect: { x: 3592, y: ROW_1, w: 192, h: 247 } },
  hayy: { text: 'يَا حَيُّ يَا قَيُّومُ', rect: { x: 3792, y: ROW_1, w: 192, h: 247 } },
  takbir: { text: 'اللَّهُ أَكْبَرُ', rect: { x: 3424, y: ROW_2, w: 192, h: 247 } },
};

/** Where the lanterns hang: fractions of the wall from its right-hand end, in reading order. */
export const LANTERN_PLACES: Record<KiswahSide, readonly { kind: LanternKind; centre: number }[]> = {
  door: [
    { kind: 'rahman', centre: 0.107 },
    { kind: 'hamd', centre: 0.597 },
    { kind: 'hayy', centre: 0.942 },
  ],
  hijr: [
    { kind: 'rahman', centre: 0.115 },
    { kind: 'hamd', centre: 0.5 },
    { kind: 'hayy', centre: 0.885 },
  ],
  west: [
    { kind: 'rahman', centre: 0.12 },
    { kind: 'hamd', centre: 0.5 },
    { kind: 'hayy', centre: 0.88 },
  ],
  yemeni: [
    { kind: 'rahman', centre: 0.115 },
    { kind: 'hamd', centre: 0.5 },
    { kind: 'hayy', centre: 0.885 },
  ],
};

/** The squares on the corners: Surat al-Ikhlas in a ring round the basmala. */
export const IKHLAS_SQUARE = {
  verses: '112:1-4',
  centreText: BASMALA,
  text: 'قُلْ هُوَ اللَّهُ أَحَدٌ اللَّهُ الصَّمَدُ لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ',
  rect: { x: 3160, y: ROW_2, w: 256, h: 256 },
} as const;

/**
 * A lantern shape's outline, its right half: across (0 at its axis to 0.5) and down (0 at its tip to
 * 1 at its foot), as embroidered: a pointed tip, a small dome, a neck, and a broad body coming to a
 * point.
 */
export const LANTERN_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.07, 0.035],
  [0.16, 0.075],
  [0.24, 0.13],
  [0.285, 0.19],
  [0.27, 0.25],
  [0.25, 0.3],
  [0.29, 0.355],
  [0.38, 0.41],
  [0.455, 0.48],
  [0.495, 0.56],
  [0.495, 0.64],
  [0.455, 0.72],
  [0.38, 0.79],
  [0.3, 0.845],
  [0.225, 0.9],
  [0.12, 0.955],
  [0, 1],
];

/** The gold edging sewn round the openings that leave the Black Stone and the Yamani corner bare:
 *  one length of it, whose ends match, so it can be repeated. */
export const EDGING = { rect: { x: 3624, y: ROW_2, w: 472, h: 64 }, width: 0.13 } as const;

/** The embroidered piece round the root of the Mizab, at the top of the cloth on the Hijr's side.
 *  Its size is estimated from photographs. */
export const MIZAB_PIECE = { rect: { x: 3624, y: ROW_2 + 72, w: 472, h: 184 }, width: 1.9, height: 0.74 } as const;

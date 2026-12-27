/**
 * The places that the traced map of Makkah names, with its numbers (0: not numbered
 * there). Their texts are in src/i18n/<lang>/makkahPlaces.ts.
 */
import { onMap } from './town/makkahExtras';
import { MAP_HOUSES } from './town/makkahPlan';

export type MakkahPlaceKind = 'mountain' | 'pass' | 'valley' | 'house' | 'market' | 'sacred';

export interface MakkahPlace {
  id: string;
  n: number;
  kind: MakkahPlaceKind;
  x: number;
  z: number;
}

/** Pixels of the traced picture (0.6 m each). */
const SPOTS = [
  ['safa', 1, 'mountain', 1336, 1507], ['marwa', 2, 'mountain', 1960, 1362], ['shayba', 3, 'mountain', 2170, 1275], ['abu-qubays', 4, 'mountain', 1490, 1760],
  ['abyad', 5, 'mountain', 1970, 2050], ['khandama', 6, 'mountain', 2080, 2270], ['kada-mountain', 7, 'mountain', 3000, 780], ['habashi', 8, 'mountain', 2530, 940],
  ['araf', 9, 'mountain', 2250, 890], ['qarn-ashath', 10, 'mountain', 2250, 590], ['nar', 11, 'mountain', 1950, 760], ['umar-mountain', 12, 'mountain', 1250, 730],
  ['khalifa', 13, 'mountain', 610, 1650], ['ansab-asad', 14, 'mountain', 850, 2060],
  ['malah-pass', 15, 'pass', 3080, 1655], ['kada-pass', 16, 'pass', 2755, 800], ['khadra-pass', 17, 'pass', 2960, 50], ['kuda-pass', 18, 'pass', 1710, 760], ['masfala-pass', 19, 'pass', 260, 1240],
  ['dhu-tuwa', 20, 'valley', 2260, 230], ['batn-dhu-tuwa', 21, 'valley', 2860, 250], ['hajun', 22, 'valley', 2700, 720], ['ibn-amir', 23, 'valley', 2500, 2035], ['quayqian', 24, 'valley', 2170, 1180],
  ['banu-hashim', 25, 'valley', 1560, 2060], ['ajyad-small', 26, 'valley', 1200, 1875], ['ajyad-large', 27, 'valley', 880, 1785],
  ['sheep-market', 62, 'market', 2603, 1775], ['butchers', 63, 'market', 1735, 1362], ['suq-layl', 64, 'market', 1618, 1532], ['hazwara', 65, 'market', 1258, 1268],
  ['zuqaq-nar', 67, 'market', 533, 1110], ['suq-kathib', 68, 'market', 438, 1395], ['cemetery', 69, 'sacred', 2900, 1400],
] as const;

const HOUSES = [
  ['khadija', 28], ['birthplace', 29], ['abu-bakr', 30], ['umar', 31], ['zayd', 32], ['muti', 33], ['ubayy', 34], ['hakim', 35], ['zubayr', 36], ['khalid', 37], ['amr', 38], ['bakhtari', 39],
  ['umm-hani', 40], ['judan', 41], ['abu-al-as', 42], ['khalid-as', 43], ['hisham-as', 44], ['walid', 45], ['zuhayr', 46], ['abu-jahl', 47], ['arqam', 48], ['jubayr', 49], ['abbas-market', 50],
  ['nadwa', 51], ['awf', 52], ['utba', 53], ['abu-sufyan', 54], ['abu-talib', 55], ['abbas', 56], ['muqawwim', 57], ['abu-lahab', 58], ['hakam', 59], ['uqba', 60], ['jahsh', 61], ['azlam', 66],
] as const;

export type MakkahPlaceId = (typeof SPOTS)[number][0] | (typeof HOUSES)[number][0];

export const MAKKAH_PLACES: ReadonlyArray<MakkahPlace & { id: MakkahPlaceId }> = [
  ...SPOTS.map(([id, n, kind, px, py]) => {
    const [x, z] = onMap(px, py);
    return { id, n, kind, x, z };
  }),
  ...HOUSES.map(([id, n]) => {
    const at = MAP_HOUSES[id];
    if (!at) throw new Error(`no house "${id}" on the map`);
    return { id, n, kind: 'house' as const, x: at[0], z: at[1] };
  }),
].sort((a, b) => a.n - b.n);

/**
 * The three lands of the story. Their relief is real (see scripts/relief). Of the places, the Quran
 * names only Bakka, where the House is (3:96-97), in a valley without crops (14:37). It does not say
 * where his people lived nor where the blessed land was that he went to (21:71): the plain and the
 * hills stand for a landscape, not for a claim about a place.
 */
import type { StageId } from '../../core/types';
import { FIRE, MOUND, RISE, TOWN_R } from '../town/plan';
import type { LandDefinition } from './LandGround';
import { HILLS_RELIEF } from './data/hills';
import { TOWN_RELIEF } from './data/town';
import { VALLEY_RELIEF } from './data/valley';

/** Where things stand in the hills (x east, z south). */
export const HILLS = {
  tent: { x: 18, z: 46 },
  tree: { x: 4, z: 34 },
  fold: { x: 62, z: 78 },
  /** The edge from which the plain in the south is seen. */
  edge: { x: -4, z: 236 },
  /** Where he stands with the birds. */
  birds: { x: 26, z: -78 },
  /** Four hills around that place (2:260). */
  four: [
    { x: 290, z: -440 },
    { x: -190, z: -480 },
    { x: 640, z: 110 },
    { x: -800, z: -180 },
  ],
  /** The town of Lot's people, far below. */
  town: { x: -70, z: 930 },
} as const;

export const VALLEY = {
  /** The place of the House. */
  house: { x: 0, z: 0 },
  /** Where he leaves some of his offspring (14:37). */
  settling: { x: -46, z: 34 },
  /** Where the sacrifice was to be: the Quran does not say where. */
  offering: { x: -318, z: 486 },
} as const;

export const LANDS: Record<StageId, LandDefinition> = {
  town: {
    relief: TOWN_RELIEF,
    look: {
      soilA: [0.3, 0.225, 0.145],
      soilB: [0.47, 0.375, 0.255],
      sand: [0.56, 0.455, 0.32],
      dark: [0.27, 0.22, 0.17],
      pale: [0.52, 0.44, 0.34],
      green: [0.25, 0.245, 0.115],
      dip: [0.03, 0.12],
    },
    pads: [
      { x: 0, z: 0, r: TOWN_R + 4, soft: 46, lift: MOUND },
      { x: FIRE.x, z: FIRE.z, r: 34, soft: 30 },
      { x: RISE.x, z: RISE.z, r: 5, soft: 34, lift: 5.5 },
    ],
    paths: [
      [{ x: 0, z: 10 }, { x: 0, z: 130 }, { x: 10, z: 190 }, { x: 60, z: 420 }, { x: 40, z: 690 }],
      [{ x: 10, z: 190 }, { x: 48, z: 222 }, { x: RISE.x, z: RISE.z }],
      [{ x: -118, z: 20 }, { x: -160, z: 44 }, { x: FIRE.x + 14, z: FIRE.z - 2 }],
      [{ x: 120, z: -30 }, { x: 250, z: -60 }, { x: 560, z: -40 }],
    ],
    rough: 0.6,
    growth: 0.34,
    oases: [{ x: 210, z: 70, r: 90 }, { x: -120, z: -190, r: 95 }, { x: 150, z: -190, r: 80 }],
    clear: [{ x: 0, z: 0, r: TOWN_R + 16 }, { ...FIRE, r: 44 }, { ...RISE, r: 26 }, { x: 24, z: 210, r: 13 }],
    bare: [{ x: 0, z: -20, r: 58 }, { x: 72, z: -32, r: 34 }, { ...FIRE, r: 24 }],
  },
  hills: {
    relief: HILLS_RELIEF,
    look: {
      soilA: [0.29, 0.195, 0.115],
      soilB: [0.45, 0.35, 0.22],
      sand: [0.56, 0.46, 0.32],
      dark: [0.41, 0.36, 0.29],
      pale: [0.66, 0.6, 0.5],
      green: [0.225, 0.25, 0.1],
      dip: [0.02, 0.05],
    },
    pads: [
      { ...HILLS.tent, r: 20, soft: 34 },
      { ...HILLS.fold, r: 12, soft: 20 },
      { ...HILLS.edge, r: 7, soft: 18, lift: 1.5 },
      { ...HILLS.birds, r: 10, soft: 24, lift: 1 },
      { ...HILLS.town, r: 74, soft: 70, lift: 3 },
    ],
    paths: [
      [{ x: 18, z: 46 }, { x: 62, z: 78 }],
      [{ x: 16, z: 52 }, { x: 4, z: 140 }, { x: -4, z: 236 }],
      [{ x: 18, z: 40 }, { x: 24, z: -20 }, { x: 26, z: -78 }, { x: 60, z: -260 }, { x: 40, z: -600 }],
      [{ x: -70, z: 930 }, { x: -110, z: 640 }, { x: -200, z: 400 }],
    ],
    rough: 0.75,
    growth: 0.8,
    oases: [{ x: 10, z: 40, r: 85 }, { x: -120, z: 210, r: 120 }, { x: -60, z: 930, r: 210 }],
    clear: [{ ...HILLS.tent, r: 15 }, { ...HILLS.birds, r: 24 }, { ...HILLS.edge, r: 22 }, { ...HILLS.town, r: 90 }],
    bare: [{ x: 22, z: 48, r: 7 }],
  },
  valley: {
    relief: VALLEY_RELIEF,
    look: {
      soilA: [0.315, 0.245, 0.18],
      soilB: [0.47, 0.38, 0.28],
      sand: [0.565, 0.46, 0.34],
      dark: [0.17, 0.142, 0.122],
      pale: [0.38, 0.325, 0.27],
      green: [0.42, 0.34, 0.25],
      dip: [0.42, -0.18],
      beds: 0.12,
    },
    pads: [
      { x: -20, z: 20, r: 92, soft: 90, lift: 0.5 },
      { ...VALLEY.house, r: 13, soft: 22, lift: 2.6 },
      { ...VALLEY.offering, r: 16, soft: 34, lift: 3 },
    ],
    paths: [],
    rough: 1.2,
    // A valley without crops (14:37).
    growth: 0,
    clear: [{ x: 0, z: 0, r: 34 }, { ...VALLEY.settling, r: 14 }, { ...VALLEY.offering, r: 20 }],
  },
};

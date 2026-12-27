/**
 * The three lands of the story outside Egypt. The relief is real (see scripts/relief), but the Quran does
 * not say where in Madyan the water was, which mountain it was, or where in the wilderness they
 * stayed: each stands for a landscape, not for a claim about a place.
 */
import type { LandDefinition } from './LandGround';
import { MADYAN_RELIEF } from './data/madyan';
import { MOUNT_RELIEF } from './data/mount';
import { WILD_RELIEF } from './data/wild';

export type LandId = 'madyan' | 'mount' | 'wild';

/** Where things stand in each land (x east, z south). */
export const MADYAN = {
  well: { x: 0, z: 0 },
  shade: { x: 34, z: 26 },
  home: { x: 128, z: -78 },
} as const;

export const MOUNT = {
  /** Where the travellers halt by night. */
  halt: { x: -40, z: 40 },
  /** The valley of Tuwa and its tree. */
  tree: { x: 268, z: 236 },
  camp: { x: -20, z: -70 },
  /** The mountain that is brought down. */
  falling: { x: -1230, z: -130 },
  /** Where the tablets lie. */
  ledge: { x: 214, z: 160 },
} as const;

export const WILD = {
  camp: { x: 40, z: 70 },
  rock: { x: 118, z: 120 },
  /** The edge of the plateau, looking over the land. */
  edge: { x: 30, z: -112 },
  cow: { x: -96, z: 96 },
} as const;

export const LANDS: Record<LandId, LandDefinition> = {
  madyan: {
    relief: MADYAN_RELIEF,
    look: {
      soilA: [0.33, 0.235, 0.15],
      soilB: [0.52, 0.395, 0.26],
      sand: [0.6, 0.465, 0.31],
      dark: [0.235, 0.165, 0.12],
      pale: [0.55, 0.42, 0.3],
      green: [0.235, 0.215, 0.105],
      dip: [-0.12, 0.16],
    },
    pads: [
      { ...MADYAN.well, r: 24, soft: 40 },
      { ...MADYAN.home, r: 26, soft: 36, lift: 1 },
    ],
    paths: [
      [{ x: -190, z: 150 }, { x: -80, z: 60 }, { x: -6, z: 8 }],
      [{ x: 6, z: -6 }, { x: 58, z: -34 }, { x: 128, z: -78 }],
      [{ x: 4, z: 8 }, { x: 24, z: 80 }, { x: 40, z: 190 }],
    ],
    rough: 0.85,
    growth: 0.3,
    oases: [{ x: 10, z: 6, r: 95 }, { x: 128, z: -70, r: 55 }],
    clear: [{ x: 33, z: 29, r: 12 }, { x: 24, z: -10, r: 14 }],
  },
  mount: {
    relief: MOUNT_RELIEF,
    look: {
      soilA: [0.31, 0.215, 0.15],
      soilB: [0.5, 0.365, 0.255],
      sand: [0.55, 0.41, 0.285],
      dark: [0.27, 0.16, 0.115],
      pale: [0.45, 0.29, 0.205],
      green: [0.16, 0.165, 0.08],
      dip: [0.34, -0.22],
    },
    pads: [
      { ...MOUNT.camp, r: 74, soft: 60 },
      { ...MOUNT.halt, r: 14, soft: 24 },
      { ...MOUNT.tree, r: 13, soft: 26 },
      { ...MOUNT.ledge, r: 6, soft: 14 },
    ],
    paths: [
      [{ x: -40, z: 40 }, { x: 70, z: 118 }, { x: 190, z: 176 }, { x: 262, z: 230 }],
      [{ x: -20, z: -70 }, { x: 60, z: 40 }, { x: 190, z: 150 }],
      [{ x: -520, z: -90 }, { x: -220, z: -60 }, { x: -20, z: -70 }],
    ],
    rough: 1.25,
    growth: 0.1,
    oases: [{ ...MOUNT.tree, r: 46 }],
    clear: [{ ...MOUNT.tree, r: 26 }, { ...MOUNT.ledge, r: 13 }],
    falls: { ...MOUNT.falling, r: 620, to: 26 },
  },
  wild: {
    relief: WILD_RELIEF,
    look: {
      soilA: [0.42, 0.33, 0.225],
      soilB: [0.63, 0.52, 0.37],
      sand: [0.69, 0.565, 0.4],
      dark: [0.37, 0.28, 0.195],
      pale: [0.7, 0.595, 0.445],
      green: [0.24, 0.235, 0.11],
      dip: [0.05, 0.08],
    },
    pads: [
      { ...WILD.camp, r: 78, soft: 60 },
      { ...WILD.cow, r: 26, soft: 40 },
      // The added ribs met here in a point like a small pyramid.
      { x: WILD.edge.x + 21, z: WILD.edge.z - 3, r: 5, soft: 12 },
    ],
    paths: [
      [{ x: 40, z: 70 }, { x: 118, z: 112 }],
      [{ x: 40, z: 70 }, { x: 34, z: 0 }, { x: 30, z: -112 }],
      [{ x: 40, z: 70 }, { x: -96, z: 96 }, { x: -260, z: 130 }],
    ],
    rough: 0.4,
    growth: 0.16,
    clear: [{ ...WILD.rock, r: 34 }, { ...WILD.edge, r: 20 }],
    bare: [{ x: WILD.cow.x + 61, z: WILD.cow.z - 1.5, r: 6 }],
  },
};

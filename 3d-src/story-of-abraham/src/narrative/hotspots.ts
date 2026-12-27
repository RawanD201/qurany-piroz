import type { HotspotDefinition, HotspotId, StageId, ViewpointId } from '../core/types';
import { HILLS, VALLEY } from '../world/land/lands';
import { BENCH, FIRE, HOME, SQUARE } from '../world/town/plan';

/**
 * Points of interest while walking freely. Text for each lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts).
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'peoplesCity', stage: 'town', x: 0, z: (SQUARE.z0 + SQUARE.z1) / 2 + 6, lift: 5 },
  { id: 'temple', stage: 'town', x: 0, z: BENCH.z1 + 3, lift: 3.6 },
  { id: 'fathersHouse', stage: 'town', x: HOME.x + HOME.w / 2, z: HOME.z + 2, lift: 4.6 },
  { id: 'fireGround', stage: 'town', x: FIRE.x, z: FIRE.z, lift: 5 },
  { id: 'hills', stage: 'hills', x: HILLS.birds.x, z: HILLS.birds.z, lift: 4 },
  { id: 'tent', stage: 'hills', x: HILLS.tent.x, z: HILLS.tent.z, lift: 5.4 },
  { id: 'valley', stage: 'valley', x: VALLEY.settling.x, z: VALLEY.settling.z, lift: 3.4 },
  { id: 'house', stage: 'valley', x: VALLEY.house.x, z: VALLEY.house.z, lift: 5 },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export function getHotspot(id: HotspotId): HotspotDefinition {
  const h = HOTSPOTS.find((d) => d.id === id);
  if (!h) throw new Error(`Unknown hotspot ${id}`);
  return h;
}

export interface Viewpoint {
  id: ViewpointId;
  stage: StageId;
  x: number;
  z: number;
  /** 0 = looking north (towards -z), positive turns left (counter-clockwise from above). */
  yawDeg: number;
  pitchDeg: number;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'overCity', stage: 'town', x: 74, z: 236, yawDeg: 14, pitchDeg: 2 },
  { id: 'street', stage: 'town', x: 0, z: 62, yawDeg: 0, pitchDeg: 3 },
  { id: 'templeCourt', stage: 'town', x: 5, z: -33, yawDeg: 9, pitchDeg: 3 },
  { id: 'hillTop', stage: 'hills', x: HILLS.birds.x, z: HILLS.birds.z, yawDeg: 20, pitchDeg: 0 },
  { id: 'byTheTent', stage: 'hills', x: 30, z: 66, yawDeg: 32, pitchDeg: 2 },
  { id: 'valleyMouth', stage: 'valley', x: -60, z: 150, yawDeg: -24, pitchDeg: 4 },
  { id: 'byTheHouse', stage: 'valley', x: 22, z: 26, yawDeg: 40, pitchDeg: 4 },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

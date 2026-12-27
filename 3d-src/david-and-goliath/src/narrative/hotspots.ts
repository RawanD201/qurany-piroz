import type { HotspotDefinition, HotspotId, Moment, ViewpointId } from '../core/types';
import { BATTLE, CAMP, GATHERING, JALUT_CAMP, LOCATIONS, PROPHET_DOOR, SETTLEMENT, buildings, riverX } from '../world/layout';

/** A representative house near the main street (for its marker). */
function houseNear(x: number, z: number): { x: number; z: number } {
  let best = { x, z };
  let bd = Infinity;
  for (const b of buildings()) {
    if (b.kind !== 'house') continue;
    const d = Math.hypot(b.x - x, b.z - z);
    if (d < bd) {
      bd = d;
      best = { x: b.x, z: b.z };
    }
  }
  return best;
}

const HOUSE = houseNear(-800, 2);

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking people, the lights or the ark, or from the
 * "Places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'settlement', x: SETTLEMENT.x - 30, z: SETTLEMENT.z - 34, lift: 15, marker: true, moments: 'all' },
  { id: 'gathering', x: GATHERING.x + 2, z: GATHERING.z + 6, lift: 3.4, marker: true, moments: 'all' },
  { id: 'houses', x: HOUSE.x, z: HOUSE.z, lift: 6.5, marker: true, moments: 'all' },
  { id: 'prophet', x: PROPHET_DOOR.x, z: PROPHET_DOOR.z, lift: 4.2, marker: true, moments: ['settlement'] },
  { id: 'ark', x: LOCATIONS.arkRest.x, z: LOCATIONS.arkRest.z, lift: 3.6, marker: true, moments: 'all' },
  { id: 'camp', x: CAMP.x, z: CAMP.z, lift: 6.5, marker: true, moments: 'all' },
  { id: 'road', x: -330, z: 15, lift: 3.2, marker: true, moments: 'all' },
  { id: 'river', x: riverX(130), z: 130, lift: 3.2, marker: true, moments: 'all' },
  { id: 'ford', x: riverX(0), z: 0, lift: 3.4, marker: true, moments: 'all' },
  { id: 'battlefield', x: LOCATIONS.midfield.x, z: 40, lift: 6, marker: true, moments: 'all' },
  { id: 'jalutCamp', x: JALUT_CAMP.x, z: JALUT_CAMP.z, lift: 7, marker: true, moments: 'all' },
  { id: 'standards', x: BATTLE.jalutLineX + 2, z: 14, lift: 2.6, marker: true, moments: ['aftermath'] },
  { id: 'landscape', x: LOCATIONS.northRidge.x, z: LOCATIONS.northRidge.z, lift: 9, marker: true, moments: 'all' },
  { id: 'leaders', x: GATHERING.x, z: GATHERING.z, lift: 2, marker: false, moments: 'all' },
  { id: 'talut', x: GATHERING.x, z: GATHERING.z, lift: 2, marker: false, moments: 'all' },
  { id: 'army', x: CAMP.x, z: CAMP.z, lift: 2, marker: false, moments: 'all' },
  { id: 'drank', x: LOCATIONS.fordWest.x, z: 60, lift: 2, marker: false, moments: 'all' },
  { id: 'few', x: BATTLE.fieldX, z: 0, lift: 2, marker: false, moments: 'all' },
  { id: 'jalutArmy', x: BATTLE.jalutLineX, z: 0, lift: 2, marker: false, moments: 'all' },
  { id: 'jalut', x: BATTLE.jalutFrontX, z: 0, lift: 2, marker: false, moments: 'all' },
  { id: 'dawud', x: BATTLE.dawudMeetX, z: 0, lift: 2, marker: false, moments: 'all' },
  { id: 'sling', x: BATTLE.dawudMeetX, z: 0, lift: 2, marker: false, moments: 'all' },
  { id: 'comparison', x: 0, z: 0, lift: 2, marker: false, moments: 'all' },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export function getHotspot(id: HotspotId): HotspotDefinition {
  const h = HOTSPOTS.find((d) => d.id === id);
  if (!h) throw new Error(`Unknown hotspot ${id}`);
  return h;
}

export interface Viewpoint {
  id: ViewpointId;
  x: number;
  z: number;
  /** 0 = looking north (-z), positive turns left (counter-clockwise from above). */
  yawDeg: number;
  pitchDeg: number;
  /** The moment that suits this viewpoint best (offered as a hint, not forced). */
  moment: Moment | null;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'settlementGate', x: LOCATIONS.westGate.x - 16, z: LOCATIONS.westGate.z, yawDeg: -90, pitchDeg: 1, moment: null },
  { id: 'gathering', x: GATHERING.x + 4, z: GATHERING.z + 15, yawDeg: 8, pitchDeg: 2, moment: null },
  { id: 'camp', x: CAMP.x, z: CAMP.z - CAMP.d / 2 - 30, yawDeg: 180, pitchDeg: -2, moment: null },
  { id: 'riverbank', x: riverX(60) - 36, z: 60, yawDeg: -95, pitchDeg: -2, moment: 'river' },
  { id: 'ford', x: LOCATIONS.fordEast.x + 14, z: 7, yawDeg: 90, pitchDeg: 0, moment: 'river' },
  { id: 'company', x: BATTLE.fieldX - 26, z: 14, yawDeg: -90, pitchDeg: 1, moment: 'battlefield' },
  { id: 'midfield', x: LOCATIONS.midfield.x, z: 36, yawDeg: -60, pitchDeg: 0, moment: null },
  { id: 'jalutCamp', x: JALUT_CAMP.x - 70, z: JALUT_CAMP.z + 4, yawDeg: -90, pitchDeg: 0, moment: null },
  { id: 'ridge', x: LOCATIONS.northRidge.x, z: LOCATIONS.northRidge.z + 30, yawDeg: 180, pitchDeg: -9, moment: null },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

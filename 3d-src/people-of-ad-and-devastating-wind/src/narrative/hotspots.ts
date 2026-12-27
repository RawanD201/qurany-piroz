import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { HALL, HIGH_PLACES, LOCATIONS, PLAZA, buildings } from '../world/layout';

/** A representative building of a kind near a point (for markers). */
function pick(kinds: string[], nearX: number, nearZ: number): { x: number; z: number } {
  let best = { x: nearX, z: nearZ };
  let bd = Infinity;
  for (const b of buildings()) {
    if (!kinds.includes(b.kind)) continue;
    const d = Math.hypot(b.x - nearX, b.z - nearZ);
    if (d < bd) {
      bd = d;
      best = { x: b.x, z: b.z };
    }
  }
  return best;
}

const TOWER = pick(['tower'], -78, 44);
const COMPOUND = pick(['compound'], 96, -104);
const DAMAGED = pick(['tower', 'palace'], -120, -40);
const HIGH = HIGH_PLACES[1];

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking scenery (people, the approaching cloud, the air in
 * the storm) or from the "Places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'settlement', x: 0, z: 0, lift: 62, marker: true, visibleWhen: 'before' },
  { id: 'gate', x: LOCATIONS.westGate.x - 14, z: LOCATIONS.westGate.z, lift: 19, marker: true, visibleWhen: 'always' },
  { id: 'walls', x: -164, z: -164, lift: 13, marker: true, visibleWhen: 'always' },
  { id: 'streets', x: -122, z: 8, lift: 3.2, marker: true, visibleWhen: 'before' },
  { id: 'towerHouses', x: TOWER.x, z: TOWER.z, lift: 24, marker: true, visibleWhen: 'before' },
  { id: 'courtyard', x: COMPOUND.x, z: COMPOUND.z, lift: 6, marker: true, visibleWhen: 'before' },
  { id: 'plaza', x: PLAZA.x - 8, z: PLAZA.z + 16, lift: 4, marker: true, visibleWhen: 'before' },
  { id: 'columnHall', x: HALL.x, z: HALL.z, lift: 20, marker: true, visibleWhen: 'always' },
  { id: 'monuments', x: HIGH.x, z: HIGH.z, lift: 50, marker: true, visibleWhen: 'always' },
  { id: 'stronghold', x: LOCATIONS.stronghold.x, z: LOCATIONS.stronghold.z, lift: 34, marker: true, visibleWhen: 'always' },
  { id: 'oasis', x: LOCATIONS.oasis.x, z: LOCATIONS.oasis.z, lift: 14, marker: true, visibleWhen: 'notAftermath' },
  { id: 'herds', x: LOCATIONS.herd.x, z: LOCATIONS.herd.z, lift: 4, marker: true, visibleWhen: 'before' },
  { id: 'dunes', x: LOCATIONS.dunes.x, z: LOCATIONS.dunes.z, lift: 30, marker: true, visibleWhen: 'always' },
  { id: 'warning', x: -420, z: 58, lift: 6, marker: true, visibleWhen: 'before' },
  { id: 'damaged', x: DAMAGED.x, z: DAMAGED.z, lift: 14, marker: true, visibleWhen: 'aftermath' },
  { id: 'fallenPalms', x: LOCATIONS.oasis.x, z: LOCATIONS.oasis.z, lift: 6, marker: true, visibleWhen: 'aftermath' },
  { id: 'emptyStreets', x: -122, z: 4, lift: 3.4, marker: true, visibleWhen: 'aftermath' },
  { id: 'townspeople', x: PLAZA.x, z: PLAZA.z, lift: 3, marker: false, visibleWhen: 'before' },
  { id: 'cloud', x: -900, z: 250, lift: 200, marker: false, visibleWhen: 'storm' },
  { id: 'wind', x: 0, z: 0, lift: 10, marker: false, visibleWhen: 'storm' },
  { id: 'duration', x: 0, z: 0, lift: 10, marker: false, visibleWhen: 'always' },
  { id: 'location', x: 0, z: 0, lift: 10, marker: false, visibleWhen: 'always' },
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
}

/** Yaw (degrees) that looks from (x, z) towards (tx, tz). */
const look = (x: number, z: number, tx: number, tz: number) => (Math.atan2(-(tx - x), -(tz - z)) * 180) / Math.PI;

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'westGate', x: -262, z: 0, yawDeg: -90, pitchDeg: 4 },
  { id: 'avenue', x: -118, z: 2, yawDeg: -90, pitchDeg: 2 },
  { id: 'plaza', x: PLAZA.x, z: PLAZA.z + 22, yawDeg: 0, pitchDeg: 6 },
  { id: 'hall', x: HALL.x, z: HALL.z + HALL.hd - 7.8, yawDeg: 0, pitchDeg: 8 },
  { id: 'oasis', x: 110, z: 392, yawDeg: look(110, 392, 200, 470), pitchDeg: 2 },
  { id: 'dunes', x: -640, z: 190, yawDeg: look(-640, 190, 0, 0), pitchDeg: 0 },
  { id: 'stronghold', x: 500, z: -236, yawDeg: look(500, -236, 0, 0), pitchDeg: -3 },
  { id: 'highPlace', x: HIGH.x, z: HIGH.z + 22, yawDeg: look(HIGH.x, HIGH.z + 22, 0, 0), pitchDeg: -4 },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { placeOnRoute } from '../world/army/formation';
import { CAMP_U, HALT_U, LOCATIONS, SHELF, houses } from '../world/layout';

/** A representative dwelling near the northern lane (for its marker). */
function house(nearX: number, nearZ: number): { x: number; z: number; h: number } {
  let best = { x: nearX, z: nearZ, h: 4 };
  let bd = Infinity;
  for (const h of houses()) {
    const d = Math.hypot(h.x - nearX, h.z - nearZ);
    if (d < bd) {
      bd = d;
      best = { x: h.x, z: h.z, h: h.h };
    }
  }
  return best;
}

const HOUSE = house(-60, -90);
const ARMY = placeOnRoute(HALT_U, 105, 0);
const LEAD = placeOnRoute(HALT_U, 0, 0);
const HALT_SIDE = placeOnRoute(HALT_U, 60, 105);
const STONES = placeOnRoute(HALT_U, 72, 10);
const CAMP_VIEW = placeOnRoute(CAMP_U, 120, 0);
const FRONT = placeOnRoute(HALT_U, -26, 14);
const FIELD = placeOnRoute(HALT_U, 64, 52);

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking scenery (the birds, the people) or from the
 * "Places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'kaaba', x: 0, z: 0, lift: 13, marker: true, visibleWhen: 'always' },
  { id: 'sanctuary', x: -27, z: 22, lift: 3.2, marker: true, visibleWhen: 'always' },
  { id: 'zamzam', x: LOCATIONS.zamzam.x, z: LOCATIONS.zamzam.z, lift: 3.4, marker: true, visibleWhen: 'always' },
  { id: 'makkah', x: HOUSE.x, z: HOUSE.z, lift: HOUSE.h + 3, marker: true, visibleWhen: 'always' },
  { id: 'mountains', x: LOCATIONS.eastPeak.x, z: LOCATIONS.eastPeak.z, lift: 10, marker: true, visibleWhen: 'always' },
  { id: 'makkans', x: SHELF.x, z: SHELF.z + 4, lift: 5, marker: true, visibleWhen: 'before' },
  { id: 'route', x: LOCATIONS.gorge.x, z: LOCATIONS.gorge.z, lift: 4, marker: true, visibleWhen: 'always' },
  { id: 'halt', x: HALT_SIDE.x, z: HALT_SIDE.z, lift: 5, marker: true, visibleWhen: 'always' },
  { id: 'camp', x: LOCATIONS.camp.x, z: LOCATIONS.camp.z, lift: 10, marker: true, visibleWhen: 'always' },
  { id: 'army', x: ARMY.x, z: ARMY.z, lift: 9, marker: true, visibleWhen: 'before' },
  { id: 'elephant', x: LEAD.x, z: LEAD.z, lift: 6.5, marker: true, visibleWhen: 'before' },
  { id: 'aftermath', x: ARMY.x, z: ARMY.z, lift: 9, marker: true, visibleWhen: 'aftermath' },
  { id: 'stones', x: STONES.x, z: STONES.z, lift: 2.6, marker: true, visibleWhen: 'aftermath' },
  { id: 'landscape', x: LOCATIONS.westValley.x, z: LOCATIONS.westValley.z, lift: 6, marker: true, visibleWhen: 'always' },
  { id: 'birds', x: 0, z: 0, lift: 0, marker: false, visibleWhen: 'always' },
  { id: 'surah', x: 0, z: 0, lift: 0, marker: false, visibleWhen: 'always' },
  { id: 'identification', x: 0, z: 0, lift: 0, marker: false, visibleWhen: 'always' },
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
  /** Only offered when the aftermath is shown. */
  aftermathOnly: boolean;
}

/** Yaw (degrees) that looks from (x, z) towards (tx, tz). */
export function yawTowards(x: number, z: number, tx: number, tz: number): number {
  return (Math.atan2(-(tx - x), -(tz - z)) * 180) / Math.PI;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'sanctuary', x: 6, z: 52, yawDeg: yawTowards(6, 52, 0, 0), pitchDeg: 4, aftermathOnly: false },
  { id: 'makkah', x: -26, z: -128, yawDeg: yawTowards(-26, -128, 0, 0), pitchDeg: 1, aftermathOnly: false },
  { id: 'mountain', x: SHELF.x - 6, z: SHELF.z + 18, yawDeg: yawTowards(SHELF.x - 6, SHELF.z + 18, LOCATIONS.halt.x, LOCATIONS.halt.z), pitchDeg: -4, aftermathOnly: false },
  { id: 'route', x: LOCATIONS.gorge.x, z: LOCATIONS.gorge.z, yawDeg: -95, pitchDeg: 1, aftermathOnly: false },
  { id: 'halt', x: FRONT.x, z: FRONT.z, yawDeg: yawTowards(FRONT.x, FRONT.z, LEAD.x, LEAD.z), pitchDeg: 2, aftermathOnly: false },
  { id: 'camp', x: CAMP_VIEW.x, z: CAMP_VIEW.z, yawDeg: -80, pitchDeg: 1, aftermathOnly: false },
  { id: 'field', x: FIELD.x, z: FIELD.z, yawDeg: yawTowards(FIELD.x, FIELD.z, ARMY.x, ARMY.z), pitchDeg: -6, aftermathOnly: true },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

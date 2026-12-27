import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { ESTATE, LOCATIONS, PLAN, buildings, fields } from '../world/layout';

/** A representative house near a point (for the marker). */
function pickHouse(nearX: number, nearZ: number): { x: number; z: number } {
  let best = { x: nearX, z: nearZ };
  let bd = Infinity;
  for (const b of buildings()) {
    if (b.kind !== 'house') continue;
    const d = Math.hypot(b.x - nearX, b.z - nearZ);
    if (d < bd) {
      bd = d;
      best = { x: b.x, z: b.z };
    }
  }
  return best;
}

const HOUSE = pickHouse(-70, 26);
const FIELD = fields()[0] ?? { x: -260, z: 160 };
const E = LOCATIONS.estate;
/** The middle storeroom (its doorway and its goods). */
const STORE_X = ESTATE.x + PLAN.storeX0 + 2.5 * PLAN.storeW;

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking people, the procession or the litter, or from the
 * "Places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'estate', x: E.x, z: E.z, lift: 30, marker: true, visibleWhen: 'intact' },
  { id: 'estateGate', x: LOCATIONS.estateGate.x - 4, z: -9.5, lift: 12, marker: true, visibleWhen: 'intact' },
  { id: 'forecourt', x: E.x - 30, z: 12, lift: 3.2, marker: true, visibleWhen: 'intact' },
  { id: 'hall', x: E.x + PLAN.hall.lx, z: E.z, lift: 21, marker: true, visibleWhen: 'intact' },
  { id: 'storerooms', x: STORE_X - PLAN.storeW, z: E.z + PLAN.storeFront + 1.2, lift: 6.2, marker: true, visibleWhen: 'intact' },
  { id: 'treasures', x: STORE_X, z: E.z - 31.5, lift: 2.3, marker: true, visibleWhen: 'intact' },
  { id: 'garden', x: E.x + 34, z: E.z + 13, lift: 4, marker: true, visibleWhen: 'intact' },
  { id: 'town', x: -60, z: -30, lift: 30, marker: true, visibleWhen: 'always' },
  { id: 'townGate', x: LOCATIONS.westGate.x - 10, z: LOCATIONS.westGate.z, lift: 8, marker: true, visibleWhen: 'always' },
  { id: 'streets', x: -104, z: 8, lift: 3.2, marker: true, visibleWhen: 'always' },
  { id: 'houses', x: HOUSE.x, z: HOUSE.z, lift: 9.5, marker: true, visibleWhen: 'always' },
  { id: 'square', x: -6, z: 4, lift: 3.4, marker: true, visibleWhen: 'always' },
  { id: 'fields', x: FIELD.x, z: FIELD.z, lift: 3.2, marker: true, visibleWhen: 'always' },
  { id: 'landscape', x: LOCATIONS.westPlain.x, z: LOCATIONS.westPlain.z, lift: 8, marker: true, visibleWhen: 'always' },
  { id: 'formerGenerations', x: LOCATIONS.hill.x, z: LOCATIONS.hill.z, lift: 9, marker: true, visibleWhen: 'always' },
  { id: 'hollow', x: E.x, z: E.z, lift: 15, marker: true, visibleWhen: 'aftermath' },
  { id: 'fissures', x: LOCATIONS.estateGate.x - 10, z: -21, lift: 3, marker: true, visibleWhen: 'aftermath' },
  { id: 'procession', x: 40, z: 0, lift: 3, marker: false, visibleWhen: 'intact' },
  { id: 'litter', x: 40, z: 0, lift: 3, marker: false, visibleWhen: 'intact' },
  { id: 'townspeople', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'advisers', x: LOCATIONS.estatePlaza.x, z: LOCATIONS.estatePlaza.z, lift: 3, marker: false, visibleWhen: 'intact' },
  { id: 'admirers', x: 30, z: 4, lift: 3, marker: false, visibleWhen: 'intact' },
  { id: 'knowledgeable', x: 4, z: -13, lift: 3, marker: false, visibleWhen: 'intact' },
  { id: 'onlookers', x: LOCATIONS.estateGate.x - 12, z: 0, lift: 3, marker: false, visibleWhen: 'aftermath' },
  { id: 'names', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'always' },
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
  /** Only offered while the dwelling stands. */
  intactOnly: boolean;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'townGate', x: -198, z: 3, yawDeg: -90, pitchDeg: 1, aftermathOnly: false, intactOnly: false },
  { id: 'square', x: -15, z: 13, yawDeg: -60, pitchDeg: -2, aftermathOnly: false, intactOnly: false },
  { id: 'estateGate', x: 50, z: 7, yawDeg: -95, pitchDeg: 4, aftermathOnly: false, intactOnly: true },
  { id: 'forecourt', x: E.x - 37, z: 3, yawDeg: -90, pitchDeg: 5, aftermathOnly: false, intactOnly: true },
  { id: 'storerooms', x: STORE_X, z: E.z + PLAN.storeFront + 4.5, yawDeg: 0, pitchDeg: -3, aftermathOnly: false, intactOnly: true },
  { id: 'garden', x: E.x + 33.6, z: E.z + 14, yawDeg: 20, pitchDeg: 2, aftermathOnly: false, intactOnly: true },
  { id: 'hill', x: LOCATIONS.overlook.x, z: LOCATIONS.overlook.z, yawDeg: 135, pitchDeg: -6, aftermathOnly: false, intactOnly: false },
  { id: 'hollowRim', x: 56, z: 8, yawDeg: -95, pitchDeg: -9, aftermathOnly: true, intactOnly: false },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

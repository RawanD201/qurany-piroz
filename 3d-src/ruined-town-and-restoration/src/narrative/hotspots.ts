import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { LOCATIONS, buildings, yawTo } from '../world/layout';

/** A house near the main street whose fallen roof is easy to see (for its marker). */
function showcaseHouse(): { x: number; z: number } {
  let best = { x: -30, z: 26 };
  let bd = Infinity;
  for (const b of buildings()) {
    if (b.kind === 'hall') continue;
    const d = Math.hypot(b.x + 28, b.z - 30) - b.damage * 6;
    if (d < bd) {
      bd = d;
      best = { x: b.x, z: b.z };
    }
  }
  return best;
}

const HOUSE = showcaseHouse();
const HALL = buildings()[0];
const L = LOCATIONS;

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking the man, the donkey, the trees, or from the list.
 * Narrative markers (pale) mark moments of the account; gold markers mark places.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'town', x: 0, z: 0, lift: 26, marker: true, visibleWhen: 'always', range: 3000 },
  { id: 'fallenRoofs', x: HOUSE.x, z: HOUSE.z, lift: 6.5, marker: true, visibleWhen: 'always', range: 600 },
  { id: 'streets', x: -22, z: 22, lift: 3.2, marker: true, visibleWhen: 'always', range: 500 },
  { id: 'gate', x: L.swGate.x - 3, z: L.swGate.z + 3, lift: 8, marker: true, visibleWhen: 'always', range: 1500 },
  { id: 'well', x: L.well.x, z: L.well.z, lift: 2.6, marker: true, visibleWhen: 'always', range: 350 },
  { id: 'hall', x: HALL.x, z: HALL.z, lift: 8.5, marker: true, visibleWhen: 'always', range: 700 },
  { id: 'fields', x: L.fields.x, z: L.fields.z, lift: 3.5, marker: true, visibleWhen: 'always', range: 1500 },
  { id: 'question', x: L.question.x, z: L.question.z, lift: 3.4, marker: true, visibleWhen: 'always', narrative: true, range: 1500 },
  { id: 'restingPlace', x: L.rest.x - 1.5, z: L.rest.z - 1.2, lift: 3.6, marker: true, visibleWhen: 'always', narrative: true, range: 1500 },
  { id: 'food', x: L.basket.x, z: L.basket.z, lift: 0.9, marker: true, visibleWhen: 'withProvisions', range: 70 },
  { id: 'drink', x: L.jug.x, z: L.jug.z, lift: 1.35, marker: true, visibleWhen: 'withProvisions', range: 70 },
  { id: 'donkey', x: L.donkey.x, z: L.donkey.z, lift: 2.3, marker: true, visibleWhen: 'withDonkey', range: 140 },
  { id: 'bones', x: L.donkey.x, z: L.donkey.z, lift: 1.2, marker: true, visibleWhen: 'withRemains', range: 140 },
  { id: 'tree', x: L.sapling.x, z: L.sapling.z, lift: 6.5, marker: true, visibleWhen: 'afterHundred', range: 300 },
  { id: 'recognition', x: L.recognition.x, z: L.recognition.z, lift: 3.4, marker: true, visibleWhen: 'restored', narrative: true, range: 1500 },
  { id: 'land', x: -175, z: 150, lift: 3.5, marker: true, visibleWhen: 'restored', range: 1500 },
  { id: 'traveller', x: L.rest.x, z: L.rest.z, lift: 2.4, marker: false, visibleWhen: 'withTraveller' },
  { id: 'identity', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'always' },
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

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'approach', x: L.approach.x, z: L.approach.z, yawDeg: yawTo(L.approach.x, L.approach.z, 0, 0), pitchDeg: 2 },
  { id: 'gate', x: L.swGate.x - 9, z: L.swGate.z + 9, yawDeg: yawTo(L.swGate.x - 9, L.swGate.z + 9, 0, 0), pitchDeg: 4 },
  { id: 'square', x: -7, z: 9, yawDeg: yawTo(-7, 9, 6, -6), pitchDeg: -2 },
  { id: 'streets', x: 30, z: -24, yawDeg: yawTo(30, -24, 52, -50), pitchDeg: 0 },
  { id: 'hall', x: HALL.x + 12, z: HALL.z + 10, yawDeg: yawTo(HALL.x + 12, HALL.z + 10, HALL.x, HALL.z), pitchDeg: 0 },
  { id: 'restingPlace', x: L.rest.x + 6, z: L.rest.z + 4, yawDeg: yawTo(L.rest.x + 6, L.rest.z + 4, L.rest.x - 3, L.rest.z - 1), pitchDeg: -10 },
  { id: 'overlook', x: L.overlook.x + 20, z: L.overlook.z + 18, yawDeg: yawTo(L.overlook.x + 20, L.overlook.z + 18, 0, 0), pitchDeg: -4 },
  { id: 'fields', x: L.fields.x, z: L.fields.z + 10, yawDeg: yawTo(L.fields.x, L.fields.z + 10, 0, 0), pitchDeg: 2 },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

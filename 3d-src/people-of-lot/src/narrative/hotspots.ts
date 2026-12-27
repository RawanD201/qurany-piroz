import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { DEPARTURE_ROUTE, LOCATIONS, ROUTE_GATE_U, buildings, fields, pointOnPolyline } from '../world/layout';

/** A representative house and compound near the main street (for markers). */
function pick(kind: 'house' | 'compound', nearX: number, nearZ: number): { x: number; z: number } {
  let best = { x: nearX, z: nearZ };
  let bd = Infinity;
  for (const b of buildings()) {
    if (b.kind !== kind) continue;
    const d = Math.hypot(b.x - nearX, b.z - nearZ);
    if (d < bd) {
      bd = d;
      best = { x: b.x, z: b.z };
    }
  }
  return best;
}

const HOUSE = pick('house', -70, 26);
const COMPOUND = pick('compound', 64, -36);
const ROUTE_MARK = pointOnPolyline(DEPARTURE_ROUTE, ROUTE_GATE_U + 160);
const FIELD = fields()[0] ?? { x: -260, z: 160 };

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking people or the light, or from the "Places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'township', x: 0, z: 0, lift: 42, marker: true, visibleWhen: 'intact' },
  { id: 'gate', x: LOCATIONS.westGate.x - 10, z: LOCATIONS.westGate.z, lift: 8, marker: true, visibleWhen: 'intact' },
  { id: 'streets', x: -104, z: 8, lift: 3.2, marker: true, visibleWhen: 'intact' },
  { id: 'houses', x: HOUSE.x, z: HOUSE.z, lift: 9.5, marker: true, visibleWhen: 'intact' },
  { id: 'courtyard', x: COMPOUND.x, z: COMPOUND.z, lift: 3.2, marker: true, visibleWhen: 'intact' },
  { id: 'square', x: 11, z: 9, lift: 3.4, marker: true, visibleWhen: 'intact' },
  { id: 'lotsHouse', x: LOCATIONS.lotsHouse.x, z: LOCATIONS.lotsHouse.z, lift: 7.5, marker: true, visibleWhen: 'intact' },
  { id: 'road', x: -340, z: 19, lift: 4, marker: true, visibleWhen: 'always' },
  { id: 'fields', x: FIELD.x, z: FIELD.z, lift: 3.2, marker: true, visibleWhen: 'always' },
  { id: 'departureRoute', x: ROUTE_MARK.x, z: ROUTE_MARK.z, lift: 3.5, marker: true, visibleWhen: 'always' },
  { id: 'pass', x: LOCATIONS.pass.x, z: LOCATIONS.pass.z, lift: 9, marker: true, visibleWhen: 'always' },
  { id: 'landscape', x: LOCATIONS.westPlain.x, z: LOCATIONS.westPlain.z, lift: 8, marker: true, visibleWhen: 'always' },
  { id: 'overturned', x: 0, z: 0, lift: 16, marker: true, visibleWhen: 'aftermath' },
  { id: 'stones', x: 46, z: -58, lift: 3.5, marker: true, visibleWhen: 'aftermath' },
  { id: 'townspeople', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'intact' },
  { id: 'household', x: LOCATIONS.lotsDoor.x, z: LOCATIONS.lotsDoor.z, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'wife', x: LOCATIONS.lotsDoor.x, z: LOCATIONS.lotsDoor.z, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'messengers', x: LOCATIONS.lotsHouse.x, z: LOCATIONS.lotsHouse.z, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'identification', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'always' },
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

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'gate', x: -216, z: 3, yawDeg: -90, pitchDeg: 1, aftermathOnly: false },
  { id: 'square', x: -15, z: 13, yawDeg: -49, pitchDeg: -2, aftermathOnly: false },
  { id: 'lotsHouse', x: 141, z: 2, yawDeg: -141, pitchDeg: 2, aftermathOnly: false },
  { id: 'fields', x: FIELD.x, z: FIELD.z, yawDeg: (Math.atan2(FIELD.x, FIELD.z) * 180) / Math.PI, pitchDeg: 0, aftermathOnly: false },
  { id: 'route', x: 330, z: -68, yawDeg: -48, pitchDeg: 2, aftermathOnly: false },
  { id: 'overlook', x: LOCATIONS.overlook.x, z: LOCATIONS.overlook.z, yawDeg: 136, pitchDeg: -6, aftermathOnly: false },
  { id: 'westPlain', x: LOCATIONS.westPlain.x, z: LOCATIONS.westPlain.z, yawDeg: -83, pitchDeg: 0, aftermathOnly: false },
  { id: 'ruins', x: 36, z: 44, yawDeg: -30, pitchDeg: -4, aftermathOnly: true },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

import type { HotspotDefinition, HotspotId, LocationId, ViewpointId } from '../core/types';
import { SHEBA, cx, sx, towerHouses } from '../world/layout';

/** A tower house near the palace for its marker. */
const TOWER = (() => {
  const list = towerHouses();
  let best = list[0];
  let bd = Infinity;
  for (const t of list) {
    const d = Math.hypot(t.x + 70, t.z + 20);
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  return best;
})();

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking people, objects or the ground, or from the "Places"
 * list; dynamic markers follow a moving object.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'sheba', location: 'sheba', x: sx(0), z: 150, lift: 30, marker: false },
  { id: 'shebaGardens', location: 'sheba', x: sx(-60), z: 175, lift: 6, marker: true },
  { id: 'shebaPalace', location: 'sheba', x: sx(0), z: SHEBA.propylonZ, lift: 15.2, marker: true },
  { id: 'shebaHall', location: 'sheba', x: sx(0), z: 10.6, lift: 13.6, marker: true },
  { id: 'throne', location: 'both', x: 0, z: 0, lift: 4.3, marker: true, dynamic: true },
  { id: 'advisers', location: 'sheba', x: sx(SHEBA.benchX[0]), z: -24, lift: 2.4, marker: true },
  { id: 'sunTerrace', location: 'sheba', x: sx(SHEBA.altar.x), z: SHEBA.altar.z, lift: 3.4, marker: true },
  { id: 'towerHouses', location: 'sheba', x: sx(TOWER.x), z: TOWER.z, lift: TOWER.h + 4, marker: true },
  { id: 'letter', location: 'both', x: 0, z: 0, lift: 0.5, marker: true, dynamic: true },
  { id: 'queen', location: 'both', x: 0, z: 0, lift: 2.3, marker: true, dynamic: true },
  { id: 'hoopoe', location: 'both', x: 0, z: 0, lift: 0.7, marker: true, dynamic: true },
  { id: 'gift', location: 'court', x: 0, z: 0, lift: 2.8, marker: true, dynamic: true },
  { id: 'court', location: 'court', x: cx(0), z: 40, lift: 20, marker: false },
  { id: 'courtHall', location: 'court', x: cx(0), z: -6, lift: 14, marker: true },
  { id: 'solomon', location: 'court', x: 0, z: 0, lift: 2.6, marker: true, dynamic: true },
  { id: 'birds', location: 'court', x: cx(-18), z: 16, lift: 3, marker: false },
  { id: 'courtiers', location: 'court', x: cx(0), z: 0, lift: 3, marker: false },
  { id: 'glassHall', location: 'court', x: cx(-71), z: 38, lift: 11.5, marker: true },
  { id: 'transfer', location: 'court', x: 0, z: 0, lift: 3, marker: false },
  { id: 'statement', location: 'court', x: 0, z: 0, lift: 3, marker: false },
  { id: 'identity', location: 'both', x: 0, z: 0, lift: 3, marker: false },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export function getHotspot(id: HotspotId): HotspotDefinition {
  const h = HOTSPOTS.find((d) => d.id === id);
  if (!h) throw new Error(`Unknown hotspot ${id}`);
  return h;
}

export interface Viewpoint {
  id: ViewpointId;
  location: LocationId;
  x: number;
  z: number;
  /** 0 = looking north (-z), positive turns left (counter-clockwise from above). */
  yawDeg: number;
  pitchDeg: number;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'shebaGardens', location: 'sheba', x: sx(0), z: 210, yawDeg: 0, pitchDeg: 4 },
  { id: 'shebaStair', location: 'sheba', x: sx(0), z: 58, yawDeg: 0, pitchDeg: 8 },
  { id: 'shebaHall', location: 'sheba', x: sx(0), z: 5, yawDeg: 0, pitchDeg: 3 },
  { id: 'shebaThrone', location: 'sheba', x: sx(0), z: -31.5, yawDeg: 0, pitchDeg: 10 },
  { id: 'sunTerrace', location: 'sheba', x: sx(26.5), z: -15, yawDeg: -90, pitchDeg: 6 },
  { id: 'courtGate', location: 'court', x: cx(0), z: 112, yawDeg: 0, pitchDeg: 4 },
  { id: 'courtyard', location: 'court', x: cx(0), z: 36, yawDeg: 0, pitchDeg: 6 },
  { id: 'courtHall', location: 'court', x: cx(0), z: -16, yawDeg: 0, pitchDeg: 4 },
  { id: 'courtThrone', location: 'court', x: cx(-1), z: -56, yawDeg: -48, pitchDeg: 2 },
  { id: 'glassHall', location: 'court', x: cx(-73), z: 38, yawDeg: 90, pitchDeg: -8 },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

/** Where free exploration starts in each place. */
export const FREE_START: Record<LocationId, { x: number; z: number; yawDeg: number }> = {
  sheba: { x: sx(0), z: 228, yawDeg: 0 },
  court: { x: cx(0), z: 112, yawDeg: 0 },
};

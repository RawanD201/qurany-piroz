import type { FreeWorld, HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { HARBOR_X, HARBOR_Z, OPEN_SEA, REST, SHORE_X, SHORE_Z, TOWN, restY } from '../world/layout';
import { FREE_SHIP } from '../world/story';

/**
 * Interactive objects. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking the scenery (the water, the walls of the darkness)
 * or from the "Objects & places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'yunus', marker: false, anchor: 'fixed', offset: [0, 0, 0], world: 'both', where: 'any' },
  { id: 'ship', marker: true, anchor: 'ship', offset: [0, 16, 0], world: 'night', where: 'outside' },
  { id: 'lots', marker: true, anchor: 'ship', offset: [0, 4.6, 0], world: 'night', where: 'outside' },
  { id: 'sea', marker: true, anchor: 'fixed', offset: [FREE_SHIP.x + 55, 3, FREE_SHIP.z - 45], world: 'night', where: 'outside' },
  { id: 'fish', marker: true, anchor: 'whale', offset: [0, 6.5, 0], world: 'night', where: 'outside' },
  { id: 'light', marker: true, anchor: 'light', offset: [0, 1.6, 0], world: 'both', where: 'any' },
  { id: 'darkness', marker: false, anchor: 'light', offset: [0, 0, 0], world: 'night', where: 'inside' },
  { id: 'supplication', marker: true, anchor: 'light', offset: [0.9, 1.2, 0], world: 'night', where: 'inside' },
  { id: 'shore', marker: true, anchor: 'fixed', offset: [SHORE_X + 2, 3, SHORE_Z - 16], world: 'dawn', where: 'outside' },
  { id: 'gourd', marker: true, anchor: 'gourd', offset: [0, 1.5, 0], world: 'dawn', where: 'outside' },
  { id: 'town', marker: true, anchor: 'fixed', offset: [TOWN.x, 42, TOWN.z], world: 'both', where: 'outside' },
  { id: 'companion', marker: false, anchor: 'fixed', offset: [0, 0, 0], world: 'both', where: 'any' },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export function getHotspot(id: HotspotId): HotspotDefinition {
  const h = HOTSPOTS.find((d) => d.id === id);
  if (!h) throw new Error(`Unknown hotspot ${id}`);
  return h;
}

export interface Viewpoint {
  id: ViewpointId;
  world: FreeWorld;
  /** Eye position; ignored for 'inside'. */
  x: number;
  y: number;
  z: number;
  /** Point to look at (sets yaw and pitch). */
  look: [number, number, number];
}

const REST_Y = restY();

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'harbor', world: 'night', x: HARBOR_X - 130, y: 9, z: HARBOR_Z + 46, look: [TOWN.x - 60, 8, TOWN.z] },
  { id: 'ship', world: 'night', x: FREE_SHIP.x - 20, y: 2.6, z: FREE_SHIP.z + 16, look: [FREE_SHIP.x, 3.5, FREE_SHIP.z] },
  { id: 'surface', world: 'night', x: FREE_SHIP.x + 70, y: 34, z: FREE_SHIP.z + 70, look: [FREE_SHIP.x, 0, FREE_SHIP.z] },
  { id: 'deep', world: 'night', x: OPEN_SEA.x + 150, y: -44, z: OPEN_SEA.z + 30, look: [OPEN_SEA.x, -50, OPEN_SEA.z] },
  { id: 'inside', world: 'night', x: 0, y: 0, z: 0, look: [0, 0, 0] },
  { id: 'shore', world: 'dawn', x: SHORE_X + 3, y: 2.4, z: SHORE_Z + 13, look: [REST.x, REST_Y + 0.6, REST.z] },
  { id: 'gourd', world: 'dawn', x: REST.x - 5, y: REST_Y + 1.6, z: REST.z + 3.5, look: [REST.x, REST_Y + 0.5, REST.z] },
  { id: 'coast', world: 'dawn', x: SHORE_X + 230, y: 45, z: SHORE_Z + 160, look: [SHORE_X - 200, 0, SHORE_Z - 400] },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

/** Yaw/pitch (radians) for looking from (x, y, z) at a target. Yaw 0 looks north (-z); positive turns left. */
export function lookAngles(x: number, y: number, z: number, t: [number, number, number]): { yaw: number; pitch: number } {
  const dx = t[0] - x;
  const dy = t[1] - y;
  const dz = t[2] - z;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

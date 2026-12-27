import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { LOCATIONS, ROAD_EAST, ROUTE_NORTH, pointOnPolyline } from '../world/layout';

const ROAD_MARK = pointOnPolyline(ROAD_EAST, 560);
const ROUTE_MARK = pointOnPolyline(ROUTE_NORTH, ROUTE_NORTH.length - 330);

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking people, animals or the light, from links in other
 * panels, or from the "Places" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'camp', x: LOCATIONS.camp.x - 18, z: LOCATIONS.camp.z + 22, lift: 6, marker: true },
  { id: 'well', x: LOCATIONS.well.x, z: LOCATIONS.well.z, lift: 3.2, marker: true },
  { id: 'tree', x: LOCATIONS.tree.x, z: LOCATIONS.tree.z, lift: 8.4, marker: true },
  { id: 'meeting', x: LOCATIONS.meeting.x, z: LOCATIONS.meeting.z, lift: 4.4, marker: true },
  { id: 'hady', x: LOCATIONS.hady.x, z: LOCATIONS.hady.z, lift: 4.2, marker: true },
  { id: 'routeNorth', x: ROUTE_MARK.x, z: ROUTE_MARK.z, lift: 4, marker: true },
  { id: 'roadMakkah', x: ROAD_MARK.x, z: ROAD_MARK.z, lift: 4, marker: true },
  { id: 'valley', x: 330, z: 190, lift: 6, marker: true },
  { id: 'hills', x: 560, z: -430, lift: 10, marker: true },
  { id: 'companions', x: 0, z: 0, lift: 3, marker: false },
  { id: 'camels', x: 0, z: 0, lift: 3, marker: false },
  { id: 'envoys', x: LOCATIONS.meeting.x, z: LOCATIONS.meeting.z, lift: 3, marker: false },
  { id: 'prophet', x: LOCATIONS.campCentre.x, z: LOCATIONS.campCentre.z, lift: 3, marker: false },
  { id: 'terms', x: LOCATIONS.meeting.x, z: LOCATIONS.meeting.z, lift: 3, marker: false },
  { id: 'stayedBehind', x: 0, z: 0, lift: 3, marker: false },
  { id: 'victory', x: 0, z: 0, lift: 3, marker: false },
  { id: 'location', x: 0, z: 0, lift: 3, marker: false },
  { id: 'afterwards', x: 0, z: 0, lift: 3, marker: false },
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
export function lookYawDeg(x: number, z: number, tx: number, tz: number): number {
  return (Math.atan2(-(tx - x), -(tz - z)) * 180) / Math.PI;
}

const vp = (id: ViewpointId, x: number, z: number, t: { x: number; z: number }, pitchDeg = 0): Viewpoint => ({ id, x, z, yawDeg: lookYawDeg(x, z, t.x, t.z), pitchDeg });

export const VIEWPOINTS: readonly Viewpoint[] = [
  vp('camp', 18, 14, LOCATIONS.tree, 2),
  vp('well', LOCATIONS.well.x + 9, LOCATIONS.well.z + 7, LOCATIONS.well, -6),
  vp('tree', LOCATIONS.tree.x - 22, LOCATIONS.tree.z + 16, LOCATIONS.tree, 6),
  vp('meeting', LOCATIONS.meeting.x - 20, LOCATIONS.meeting.z + 4, LOCATIONS.meeting, 0),
  vp('hady', LOCATIONS.hady.x + 26, LOCATIONS.hady.z + 18, LOCATIONS.hady, -2),
  vp('northPass', LOCATIONS.northPass.x + 6, LOCATIONS.northPass.z + 14, LOCATIONS.camp, -3),
  vp('roadEast', 520, 54, LOCATIONS.eastPass, 1),
  vp('overlook', LOCATIONS.overlook.x, LOCATIONS.overlook.z, { x: 60, z: -40 }, -4),
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

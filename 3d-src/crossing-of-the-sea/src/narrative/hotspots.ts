import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { LOCATIONS, PASSAGE_HALF_WIDTH, corridorCenterX, toZ } from '../world/layout';

/**
 * Interactive points of interest. Text for each lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some hotspots have no floating
 * marker and are reached by clicking scenery (the crowd, the pursuers, the sky
 * near the sun) or from the "Points of interest" list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'strikePoint', x: LOCATIONS.strikePoint.x, z: LOCATIONS.strikePoint.z, lift: 2.6, marker: true, visibleWhen: 'always' },
  { id: 'shoreline', x: 64, z: 14, lift: 3, marker: true, visibleWhen: 'always' },
  { id: 'sea', x: -170, z: -140, lift: 7, marker: true, visibleWhen: 'always' },
  { id: 'opening', x: corridorCenterX(45), z: toZ(45), lift: 9, marker: true, visibleWhen: 'seaOpen' },
  {
    id: 'waterWalls',
    x: corridorCenterX(170) - (PASSAGE_HALF_WIDTH - 5),
    z: toZ(170),
    lift: 14,
    marker: true,
    visibleWhen: 'seaOpen',
  },
  { id: 'crossingPath', x: corridorCenterX(330), z: toZ(330), lift: 2.4, marker: true, visibleWhen: 'seaOpen' },
  { id: 'farShore', x: 14, z: LOCATIONS.northShore.z - 14, lift: 4, marker: true, visibleWhen: 'always' },
  { id: 'encampment', x: LOCATIONS.camp.x, z: LOCATIONS.camp.z, lift: 9, marker: true, visibleWhen: 'always' },
  { id: 'distantLandscape', x: 420, z: -1700, lift: 60, marker: true, visibleWhen: 'always' },
  { id: 'city', x: LOCATIONS.city.x, z: LOCATIONS.city.z, lift: 95, marker: true, visibleWhen: 'always' },
  { id: 'israelites', x: LOCATIONS.camp.x, z: LOCATIONS.camp.z, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'pursuers', x: LOCATIONS.pursuerStart.x, z: LOCATIONS.pursuerStart.z, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'sunrise', x: 0, z: -3000, lift: 100, marker: false, visibleWhen: 'always' },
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
  /** 0 = looking towards -z (across the sea), positive turns left (counter-clockwise from above). */
  yawDeg: number;
  pitchDeg: number;
  /** Only reachable while the passage is open. */
  requiresOpenSea: boolean;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'camp', x: -45, z: 245, yawDeg: 8, pitchDeg: -3, requiresOpenSea: false },
  { id: 'shoreline', x: 6, z: 24, yawDeg: 0, pitchDeg: 2, requiresOpenSea: false },
  { id: 'overlook', x: LOCATIONS.southOverlook.x, z: LOCATIONS.southOverlook.z, yawDeg: -32, pitchDeg: -8, requiresOpenSea: false },
  { id: 'passage', x: corridorCenterX(260), z: toZ(260), yawDeg: 0, pitchDeg: 8, requiresOpenSea: true },
  { id: 'farShore', x: 22, z: LOCATIONS.northShore.z - 32, yawDeg: 180, pitchDeg: 2, requiresOpenSea: false },
  { id: 'farOverlook', x: LOCATIONS.northOverlook.x, z: LOCATIONS.northOverlook.z, yawDeg: 154, pitchDeg: -8, requiresOpenSea: false },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { DOG } from '../world/cave/caveShape';
import { CITY, LOCATIONS } from '../world/layout';

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking the scenery, from the "Places" list or from buttons.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'cave', x: 0, z: 14, lift: 6, marker: true },
  { id: 'entrance', x: 0, z: -1.8, lift: 4.4, marker: true },
  { id: 'sunlight', x: -1.0, z: 2.2, lift: 2.5, marker: true, inside: true },
  { id: 'dog', x: DOG.x, z: DOG.z, lift: 0.95, marker: true, inside: true },
  { id: 'sleepers', x: 5.3, z: 16.2, lift: 1.9, marker: true, inside: true },
  { id: 'cleft', x: 9.4, z: 21.2, lift: 2.4, marker: true, inside: true },
  { id: 'timeline', x: 7, z: -8, lift: 1.8, marker: true },
  { id: 'generations', x: LOCATIONS.oldTree.x + 1.2, z: LOCATIONS.oldTree.z, lift: 3.4, marker: true },
  { id: 'path', x: LOCATIONS.pathMid.x, z: LOCATIONS.pathMid.z, lift: 2.6, marker: true },
  { id: 'city', x: CITY.x, z: CITY.z, lift: 46, marker: true },
  { id: 'valley', x: LOCATIONS.valley.x, z: LOCATIONS.valley.z, lift: 10, marker: true },
  { id: 'duration', x: 0, z: 0, lift: 0, marker: false },
  { id: 'number', x: 0, z: 0, lift: 0, marker: false },
  { id: 'companions', x: 0, z: 0, lift: 0, marker: false },
  { id: 'inscription', x: 0, z: 0, lift: 0, marker: false },
  { id: 'coin', x: 0, z: 0, lift: 0, marker: false },
  { id: 'seasons', x: 0, z: 0, lift: 0, marker: false },
  { id: 'people', x: 0, z: 0, lift: 0, marker: false },
  { id: 'building', x: 0, z: 0, lift: 0, marker: false },
  { id: 'location', x: 0, z: 0, lift: 0, marker: false },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export interface Viewpoint {
  id: ViewpointId;
  x: number;
  z: number;
  /** 0 = looking north (-z), positive turns left (counter-clockwise from above). */
  yawDeg: number;
  pitchDeg: number;
  inside: boolean;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'terrace', x: 3, z: -12, yawDeg: 172, pitchDeg: 4, inside: false },
  { id: 'threshold', x: 0.9, z: 3.4, yawDeg: 185, pitchDeg: -2, inside: true },
  { id: 'chamber', x: 1.6, z: 12.6, yawDeg: -127, pitchDeg: -9, inside: true },
  { id: 'mouthView', x: 0.3, z: 5.5, yawDeg: 0, pitchDeg: -3, inside: true },
  { id: 'path', x: -24, z: -190, yawDeg: 165, pitchDeg: 6, inside: false },
  { id: 'ridge', x: LOCATIONS.ridge.x, z: LOCATIONS.ridge.z, yawDeg: -10, pitchDeg: -10, inside: false },
  { id: 'valley', x: LOCATIONS.valley.x, z: LOCATIONS.valley.z, yawDeg: -165, pitchDeg: 8, inside: false },
  { id: 'city', x: 60, z: -846, yawDeg: -5, pitchDeg: 0, inside: false },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

/** Where free exploration starts: on the terrace, looking at the mouth of the cave. */
export const FREE_START = { x: 4, z: -14, yawDeg: 168 } as const;

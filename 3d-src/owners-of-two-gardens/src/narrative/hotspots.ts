import type { HotspotDefinition, HotspotId, ViewpointId } from '../core/types';
import { EAST, LOCATIONS, MAIN_CHANNEL_Z, OVERLOOK, SPRING, WEST } from '../world/layout';

/**
 * Interactive points of interest. Their text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Some have no floating marker and
 * are reached by clicking scenery or figures, or from the "Places" list.
 * Scenery opens the "ruined" panels once the gardens are ruined (see Picker).
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'gardens', x: WEST.crossX, z: 46, lift: 13, marker: true, visibleWhen: 'always' },
  { id: 'grapevines', x: EAST.gateX + 24, z: 10.2, lift: 2.9, marker: true, visibleWhen: 'flourishing' },
  { id: 'arbor', x: WEST.gateX - 34, z: 0, lift: 3.7, marker: true, visibleWhen: 'flourishing' },
  { id: 'datePalms', x: WEST.gateX - 8, z: -46, lift: 4.2, marker: true, visibleWhen: 'flourishing' },
  { id: 'tillage', x: -36, z: 44, lift: 2.4, marker: true, visibleWhen: 'flourishing' },
  { id: 'river', x: -2, z: 62, lift: 2.2, marker: true, visibleWhen: 'flourishing' },
  { id: 'channels', x: -38, z: MAIN_CHANNEL_Z, lift: 1.6, marker: true, visibleWhen: 'flourishing' },
  { id: 'entrance', x: WEST.gateX + 3, z: 5.6, lift: 3.4, marker: true, visibleWhen: 'always' },
  { id: 'crossing', x: LOCATIONS.crossing.x, z: 2.6, lift: 2.6, marker: true, visibleWhen: 'always' },
  { id: 'spring', x: SPRING.x + 2, z: SPRING.z + 4, lift: 3, marker: true, visibleWhen: 'flourishing' },
  { id: 'overlook', x: OVERLOOK.x, z: OVERLOOK.z + 6, lift: 4, marker: true, visibleWhen: 'always' },
  { id: 'surroundings', x: -300, z: 70, lift: 5, marker: true, visibleWhen: 'always' },
  { id: 'ruinedTrellises', x: WEST.gateX - 34, z: 0, lift: 2.6, marker: true, visibleWhen: 'ruined' },
  { id: 'witheredPalms', x: WEST.gateX - 8, z: -46, lift: 4.2, marker: true, visibleWhen: 'ruined' },
  { id: 'lostWater', x: -2, z: 62, lift: 1.6, marker: true, visibleWhen: 'ruined' },
  { id: 'barrenGround', x: -36, z: 44, lift: 2.2, marker: true, visibleWhen: 'ruined' },
  { id: 'owner', x: LOCATIONS.talk.x, z: LOCATIONS.talk.z, lift: 2.4, marker: false, visibleWhen: 'always' },
  { id: 'companion', x: LOCATIONS.talk.x, z: LOCATIONS.talk.z, lift: 2.4, marker: false, visibleWhen: 'flourishing' },
  { id: 'workers', x: -34, z: 24, lift: 2.4, marker: false, visibleWhen: 'flourishing' },
  { id: 'lesson', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'always' },
  { id: 'identities', x: 0, z: 0, lift: 3, marker: false, visibleWhen: 'always' },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export interface Viewpoint {
  id: ViewpointId;
  x: number;
  z: number;
  /** 0 = looking north (-z), positive turns left (90 = west). */
  yawDeg: number;
  pitchDeg: number;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  { id: 'crossing', x: LOCATIONS.crossing.x - 3, z: 0, yawDeg: 8, pitchDeg: 0 },
  { id: 'entrance', x: WEST.gateX + 14, z: 1.4, yawDeg: 90, pitchDeg: 1 },
  { id: 'arbor', x: WEST.gateX - 24, z: 0.4, yawDeg: 90, pitchDeg: 4 },
  { id: 'eastRows', x: EAST.crossX + 14, z: 10.2, yawDeg: -90, pitchDeg: 0 },
  { id: 'tillage', x: -32, z: 62, yawDeg: 40, pitchDeg: -2 },
  { id: 'spring', x: SPRING.x + 6, z: SPRING.z + 14, yawDeg: 18, pitchDeg: -4 },
  { id: 'overlook', x: OVERLOOK.x - 4, z: OVERLOOK.z + 10, yawDeg: 178, pitchDeg: -9 },
  { id: 'southPlain', x: 62, z: 300, yawDeg: 12, pitchDeg: 1 },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

import type { HotspotDefinition, HotspotId, Vec3Tuple, ViewpointId } from '../core/types';
import { ANCHORS, HOME, HOME_WINDOW, HUB, LOCATIONS, RETREAT, TEARS } from '../world/layout';

const C = LOCATIONS.preyCatch;
const S = LOCATIONS.eggSac;

/**
 * Interactive points of interest, in the order of the Places list. Their text
 * lives in the locale bundle (src/content/locales/<code>/hotspots.ts). Some
 * have no floating marker and are reached by clicking the scene or from the
 * list. Narrative markers (pale) mark the meaning of the parable; gold markers
 * mark things.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'parable', position: [HUB.x, 113, 0], marker: true, visibleWhen: 'always', narrative: true, range: 900 },
  { id: 'web', position: [HUB.x, HUB.y, 0], marker: false, visibleWhen: 'always' },
  { id: 'hub', position: [HUB.x, HUB.y, 0.4], marker: false, visibleWhen: 'web' },
  { id: 'radii', position: [-20.5, 70.5, 0.3], marker: true, visibleWhen: 'web', range: 220 },
  { id: 'spiral', position: [17, 82, 0.3], marker: true, visibleWhen: 'web', range: 220 },
  { id: 'frame', position: [31, 67, 0.3], marker: true, visibleWhen: 'web', range: 260 },
  { id: 'silk', position: [2.5, 46.5, 0.3], marker: true, visibleWhen: 'web', range: 220 },
  { id: 'dew', position: [-12, 52, 0.3], marker: false, visibleWhen: 'web' },
  { id: 'female', position: [HUB.x, HUB.y, 0.6], marker: false, visibleWhen: 'female' },
  { id: 'feminine', position: [-5.5, 64, 0.8], marker: true, visibleWhen: 'female', narrative: true, range: 160 },
  { id: 'male', position: [LOCATIONS.malePluck.x, LOCATIONS.malePluck.y, 0.5], marker: false, visibleWhen: 'male' },
  { id: 'prey', position: [C.x, C.y + 1.3, 0.6], marker: true, visibleWhen: 'prey', range: 120 },
  { id: 'retreat', position: [RETREAT.x + 0.5, RETREAT.y + 3.6, RETREAT.z + 0.6], marker: true, visibleWhen: 'always', range: 260 },
  { id: 'tear', position: [TEARS[0].x, TEARS[0].y, 0.3], marker: true, visibleWhen: 'torn', range: 260 },
  { id: 'eggSac', position: [S.x, S.y - 1.3, S.z + 0.7], marker: true, visibleWhen: 'nest', range: 90 },
  { id: 'young', position: [S.x, S.y, S.z + 1], marker: false, visibleWhen: 'nest' },
  { id: 'home', position: [HOME_WINDOW.x, HOME_WINDOW.y + 150, HOME_WINDOW.z], marker: true, visibleWhen: 'always', narrative: true, range: 5000 },
];

export const HOTSPOT_IDS: readonly HotspotId[] = HOTSPOTS.map((h) => h.id);

export function getHotspot(id: HotspotId): HotspotDefinition {
  const h = HOTSPOTS.find((d) => d.id === id);
  if (!h) throw new Error(`Unknown hotspot ${id}`);
  return h;
}

export interface Viewpoint {
  id: ViewpointId;
  /** Where the camera is placed and the point it circles around (cm). */
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export const VIEWPOINTS: readonly Viewpoint[] = [
  // Slightly below the web, so that it stands against the sky.
  { id: 'front', position: [8, 50, 92], target: [HUB.x, 72, 0] },
  { id: 'hub', position: [4, 66, 12], target: [HUB.x, HUB.y + 0.3, 0] },
  { id: 'edge', position: [9, 152, 16], target: [HUB.x, HUB.y, 0] },
  { id: 'anchor', position: [-28, 108, 20], target: [ANCHORS.postTop.x, ANCHORS.postTop.y, 0] },
  { id: 'below', position: [12, 18, 42], target: [HUB.x, HUB.y + 2, 0] },
  { id: 'retreat', position: [36, 112, 22], target: [RETREAT.x - 1, RETREAT.y - 1.5, RETREAT.z] },
  { id: 'garden', position: [190, 125, 360], target: [0, 55, 0] },
  { id: 'home', position: [HOME.x + 150, 260, HOME.z + HOME.depth / 2 + 520], target: [HOME.x, 250, HOME.z + HOME.depth / 2] },
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

export function getViewpoint(id: ViewpointId): Viewpoint {
  return VIEWPOINTS.find((v) => v.id === id) ?? VIEWPOINTS[0];
}

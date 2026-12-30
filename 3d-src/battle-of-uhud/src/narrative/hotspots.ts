import type { FreeSceneId, HotspotDefinition, HotspotId, ViewpointId, WorldSnapshot } from '../core/types';
import { CAVALRY_ROUTE, GORGE, HAMRA_ROAD, HILL, LOCATIONS, MARCH_ROUTE, WADI, closestOnPolyline, pointOnPolyline, uhudFootZ } from '../world/layout';

const ROUTE_MARK = pointOnPolyline(MARCH_ROUTE, MARCH_ROUTE.length - 480);
const CAV_MARK = CAVALRY_ROUTE.pts[4];
const WADI_MARK = pointOnPolyline(WADI, closestOnPolyline(WADI, 330, 105).u);
const GORGE_MARK = pointOnPolyline(GORGE, 70);
const HAMRA_MARK = pointOnPolyline(HAMRA_ROAD, 420);
/** On the road from Medina, where one leaves its houses behind. */
const TOWN_MARK = pointOnPolyline(MARCH_ROUTE, 430);

/**
 * Interactive places and groups. Text lives in the locale bundle
 * (src/content/locales/<code>/hotspots.ts). Groups and the light have no
 * floating marker; they are reached by clicking them or from the Places list.
 */
export const HOTSPOTS: readonly HotspotDefinition[] = [
  { id: 'mountUhud', x: 260, z: uhudFootZ(260) - 380, lift: 40, marker: true },
  { id: 'gorge', x: GORGE_MARK.x, z: GORGE_MARK.z, lift: 6, marker: true },
  { id: 'archersHill', x: HILL.x, z: HILL.z, lift: 6, marker: true },
  { id: 'believersPosition', x: LOCATIONS.believers.x, z: LOCATIONS.believers.z, lift: 4, marker: true },
  { id: 'battlePlain', x: -240, z: -50, lift: 3.5, marker: true },
  { id: 'wadi', x: WADI_MARK.x, z: WADI_MARK.z, lift: 3, marker: true },
  { id: 'qurayshCamp', x: LOCATIONS.qurayshCamp.x, z: LOCATIONS.qurayshCamp.z, lift: 8, marker: true },
  { id: 'cavalryRoute', x: CAV_MARK[0], z: CAV_MARK[1], lift: 3, marker: true },
  { id: 'route', x: ROUTE_MARK.x, z: ROUTE_MARK.z, lift: 3, marker: true },
  { id: 'shawt', x: LOCATIONS.shawt.x, z: LOCATIONS.shawt.z, lift: 4, marker: true },
  { id: 'medina', x: LOCATIONS.medina.x, z: LOCATIONS.medina.z, lift: 30, marker: true },
  { id: 'martyrs', x: LOCATIONS.martyrs.x, z: LOCATIONS.martyrs.z, lift: 3, marker: true, needsMemorial: true },
  { id: 'hamraRoad', x: HAMRA_MARK.x, z: HAMRA_MARK.z, lift: 4, marker: true },
  { id: 'light', x: LOCATIONS.command.x, z: LOCATIONS.command.z, lift: 3, marker: false },
  { id: 'believers', x: LOCATIONS.believers.x, z: LOCATIONS.believers.z, lift: 3, marker: false },
  { id: 'withdrawers', x: LOCATIONS.shawt.x, z: LOCATIONS.shawt.z, lift: 3, marker: false },
  { id: 'archers', x: HILL.x, z: HILL.z, lift: 3, marker: false },
  { id: 'quraysh', x: LOCATIONS.qurayshLine.x, z: LOCATIONS.qurayshLine.z, lift: 3, marker: false },
  { id: 'cavalry', x: CAV_MARK[0], z: CAV_MARK[1], lift: 3, marker: false },
  { id: 'depiction', x: 0, z: 0, lift: 3, marker: false },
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

/** Yaw (degrees) for looking from (x, z) towards (tx, tz). */
export function yawTowards(x: number, z: number, tx: number, tz: number): number {
  return (Math.atan2(-(tx - x), -(tz - z)) * 180) / Math.PI;
}

const vp = (id: ViewpointId, x: number, z: number, tx: number, tz: number, pitchDeg = 0): Viewpoint => ({ id, x, z, yawDeg: yawTowards(x, z, tx, tz), pitchDeg });

export const VIEWPOINTS: readonly Viewpoint[] = [
  vp('plain', -200, -40, -70, -260, 4),
  vp('believers', -60, -176, LOCATIONS.qurayshLine.x, LOCATIONS.qurayshLine.z),
  vp('archersHill', 4, -4, LOCATIONS.qurayshLine.x, LOCATIONS.qurayshLine.z, -3),
  vp('gorge', GORGE_MARK.x, GORGE_MARK.z, -150, -60, -6),
  vp('uhudSlope', LOCATIONS.uhudSlope.x, LOCATIONS.uhudSlope.z, -220, -40, -8),
  vp('qurayshCamp', -690, 250, LOCATIONS.qurayshCamp.x, LOCATIONS.qurayshCamp.z),
  vp('wadi', WADI_MARK.x, WADI_MARK.z, -500, 210),
  vp('shawt', LOCATIONS.shawt.x + 6, LOCATIONS.shawt.z - 6, 0, -300, 3),
  vp('medina', TOWN_MARK.x, TOWN_MARK.z, LOCATIONS.medina.x, LOCATIONS.medina.z),
];

export const VIEWPOINT_IDS: readonly ViewpointId[] = VIEWPOINTS.map((v) => v.id);

/** Moments of the account that free exploration can show around the visitor. */
export const FREE_SCENES: Readonly<Record<FreeSceneId, WorldSnapshot>> = {
  before: { timeOfDay: 'afternoon', believers: 'hidden', withdrawers: 'hidden', archers: 'hidden', quraysh: 'camp', cavalry: 'camp', light: 'hidden', memorial: 'hidden', dust: 0 },
  positions: { timeOfDay: 'morning', believers: 'deployed', withdrawers: 'hidden', archers: 'onHill', quraysh: 'deployed', cavalry: 'wing', light: 'command', memorial: 'hidden', dust: 0 },
  encounter: { timeOfDay: 'morning', believers: 'advance', withdrawers: 'hidden', archers: 'onHill', quraysh: 'fallBack', cavalry: 'wing', light: 'command', memorial: 'hidden', dust: 0.25 },
  hill: { timeOfDay: 'midday', believers: 'advance', withdrawers: 'hidden', archers: 'descend', quraysh: 'fallBack', cavalry: 'wing', light: 'command', memorial: 'hidden', dust: 0.2 },
  reversal: { timeOfDay: 'dusty', believers: 'disorder', withdrawers: 'hidden', archers: 'scattered', quraysh: 'regroup', cavalry: 'field', light: 'command', memorial: 'hidden', dust: 0.6 },
  after: { timeOfDay: 'lateAfternoon', believers: 'gathered', withdrawers: 'hidden', archers: 'hidden', quraysh: 'hidden', cavalry: 'hidden', light: 'gathered', memorial: 'shown', dust: 0 },
};

export const FREE_SCENE_IDS: readonly FreeSceneId[] = ['before', 'positions', 'encounter', 'hill', 'reversal', 'after'];

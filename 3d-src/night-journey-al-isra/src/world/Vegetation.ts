/**
 * What grows on the land and lies on it: olive groves on the Mount of Olives and
 * in the valleys around Jerusalem with a few cypresses, weeds in the ruins of the
 * platform, and in the barren country a few acacias, thorny shrubs, dry grass and
 * boulders. Drawn by plants/Flora.ts.
 */
import { Group } from 'three';
import type { CameraKey, FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { Flora, type Plant, type PlantKind } from '../plants/Flora';
import { walkable } from './areas';
import { LANDING, OVERLOOK, PLATFORM, RAMP, ROCK, SANCTUARY_RADIUS, platformDistance, platformToWorld } from './layout';
import { MAKKAH_MAP, makkahLane } from './makkahGround';
import { TREE_ROWS } from './makkahMap';
import { occupied } from './occupied';
import { terrainHeight, terrainSlope } from './terrainHeight';
import { insideCity } from './town/jerusalemPlan';
import { townPlants } from './town/townPlans';

const grove = new SimplexNoise2D(6061);
const TAU = Math.PI * 2;

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** Buildings already standing: nothing grows through them. */
  taken: readonly Obstacle[];
  /** The ways of the guided camera: no tree stands in them. */
  open?: readonly CameraKey[][];
}

/** Whether a tree at (x, z) would stand in front of the lens. */
function inTheWay(open: readonly CameraKey[][], x: number, z: number, reach: number): boolean {
  const g = terrainHeight(x, z);
  for (const keys of open) {
    for (let i = 0; i < keys.length; i++) {
      const [ax, ay, az] = keys[i].pos;
      const next = keys[i + 1];
      const [bx, by, bz] = next && !next.cut ? next.pos : keys[i].pos;
      const [dx, dz] = [bx - ax, bz - az];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      if (ay + (by - ay) * t - g < 13 && Math.hypot(x - ax - dx * t, z - az - dz * t) < reach) return true;
    }
  }
  return false;
}

export class Vegetation implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  /** Trunks, crowns, bushes and stones as they are drawn. */
  readonly solids: Obstacle[];
  private readonly flora: Flora;

  constructor(opts: VegetationOptions) {
    this.object.name = 'vegetation';
    const u = opts.uniforms;
    const { level, density, shadows } = opts.quality;
    const much = level === 'high' ? 1 : level === 'medium' ? 0.62 : 0.3 * (0.5 + 0.5 * density);
    const plants: Record<PlantKind, Plant[]> = { olive: [], palm: [], cypress: [], acacia: [], shrub: [], tuft: [], rock: [] };
    const rand = mulberry32(5150);
    const busy = occupied(opts.taken);
    const open = opts.open ?? [];
    const put = (kind: PlantKind, x: number, z: number, scale: number): void => {
      if (kind !== 'tuft' && kind !== 'rock' && inTheWay(open, x, z, kind === 'shrub' ? 2.5 : 6.5)) return;
      plants[kind].push({ x, z, scale, rot: rand() * TAU });
    };

    // ------------------------------------------------- the hills around Jerusalem
    const maxOlives = Math.round(2700 * much);
    for (let tries = 0; tries < maxOlives * 9 && plants.olive.length < maxOlives; tries++) {
      // Most of them on the slope that looks across the valley to the city.
      const facing = tries % 5 < 3;
      const pu = facing ? 235 + rand() * 640 : -1150 + rand() * 2600;
      const pv = facing ? -560 + rand() * 1120 : -1100 + rand() * 2200;
      const [keep, size] = [rand(), rand()];
      // Groves: thickest on the Mount of Olives and in the valleys, a few trees in gardens of the city.
      const east = smoothstep(250, 430, pu) * (1 - smoothstep(1250, 1430, pu));
      const groves = 0.5 + 0.5 * grove.fbm(pu / 160, pv / 160, 2);
      const inside = insideCity(pu, pv);
      const p = inside ? 0.07 : Math.max(east * (0.2 + 0.8 * smoothstep(0.35, 0.65, groves)), 0.18 * smoothstep(0.45, 0.7, groves));
      if (keep > p) continue;
      if (platformDistance(pu, pv) < PLATFORM.wall + 7) continue;
      if (Math.abs(pv - RAMP.v) < 18 && pu < -PLATFORM.halfU && pu > -PLATFORM.halfU - RAMP.length - 30) continue;
      const [x, z] = platformToWorld(pu, pv);
      if (terrainSlope(x, z, 3) > 0.5 || busy(x, z, 1.9)) continue;
      put('olive', x, z, 0.95 + size * 0.75);
    }
    for (let tries = 0; tries < 2600 && plants.cypress.length < 90 * much; tries++) {
      const pu = -1000 + rand() * 1800;
      const pv = -800 + rand() * 1600;
      const [x, z] = platformToWorld(pu, pv);
      if (platformDistance(pu, pv) < 16 || terrainSlope(x, z, 3) > 0.4 || busy(x, z, 1.4)) continue;
      // Two or three together.
      for (let i = 0; i < 1 + Math.floor(rand() * 3); i++) put('cypress', x + (rand() - 0.5) * 7, z + (rand() - 0.5) * 7, 0.75 + rand() * 0.5);
    }
    // Weeds and a few trees in the ruins of the platform.
    const onPlatform = (margin: number): [number, number] | null => {
      const pu = (rand() * 2 - 1) * (PLATFORM.halfU - margin);
      const pv = (rand() * 2 - 1) * (PLATFORM.halfV - margin);
      if (Math.hypot(pu - ROCK.u, pv - ROCK.v) < 14 + margin * 0.6 || Math.hypot(pu - LANDING.u, pv - LANDING.v) < 8 + margin * 0.8) return null;
      if (0.5 + 0.5 * grove.fbm(pu / 34 + 60, pv / 34, 2) < 0.4 + rand() * 0.2) return null;
      return platformToWorld(pu, pv);
    };
    for (let i = 0; i < 9; i++) {
      const at = onPlatform(26);
      if (at && !busy(...at, 2)) put('olive', ...at, 0.75 + rand() * 0.35);
    }
    for (let i = 0; i < 1500 * much; i++) {
      const at = onPlatform(2);
      if (at && !busy(...at, 0.1)) put('tuft', ...at, 0.35 + rand() * 0.5);
    }
    for (let i = 0; i < 130 * much; i++) {
      const at = onPlatform(5);
      if (at && !busy(...at, 0.5)) put('shrub', ...at, 0.45 + rand() * 0.55);
    }
    for (let i = 0; i < 1300 * much; i++) {
      const pu = -900 + rand() * 2200;
      const pv = -900 + rand() * 1800;
      if (insideCity(pu, pv) || platformDistance(pu, pv) < 12) continue;
      const [x, z] = platformToWorld(pu, pv);
      if (!busy(x, z, 1)) put(rand() < 0.62 ? 'shrub' : 'rock', x, z, 0.5 + rand() * 0.8);
    }

    // ------------------------------------------------------- the valley of Makkah
    for (const row of TREE_ROWS.split('|')) {
      // The few trees that the map shows.
      const [x, z, size] = row.split(',').map(Number);
      if (!busy(x, z, 0.8)) put(rand() < 0.3 && size > 1 ? 'palm' : 'acacia', x, z, 0.7 + size * 0.22 + rand() * 0.25);
    }
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
    for (let i = 0; i < 9000 * much; i++) {
      const [x, z] = [x0 + rand() * (x1 - x0), z0 + rand() * (z1 - z0)];
      const what = rand();
      const r = Math.hypot(x, z);
      if (r < SANCTUARY_RADIUS + 14) continue;
      const slope = terrainSlope(x, z, 4);
      if (slope > 0.75 || busy(x, z, 1.2)) continue;
      // Stones have come down from the mountains and lie thickest at their feet.
      if (what < 0.72) {
        if (rand() < 0.04 + smoothstep(0.05, 0.4, slope)) put('rock', x, z, 0.25 + Math.pow(rand(), 3) * 1.9);
      } else if (what < 0.86 && slope < 0.5 && makkahLane(x, z) < 0.3) put('shrub', x, z, 0.35 + rand() * 0.5);
    }

    // Pebbles on the open ground around the Kaaba, swept to its edges by many feet.
    for (let i = 0; i < 420 * much; i++) {
      const r = 24 + Math.sqrt(rand()) * 26;
      const a = rand() * TAU;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (!busy(x, z, 0.2)) put('rock', x, z, 0.05 + rand() * rand() * 0.13);
    }

    // ------------------------------------------------------- the towns on the way
    townPlants(much, busy, put);

    // ----------------------------------------------------- the overlook on the way
    for (let i = 0; i < 2600 * much; i++) {
      const r = 6 + Math.sqrt(rand()) * 340;
      const a = rand() * TAU;
      const [x, z] = [OVERLOOK.x + Math.cos(a) * r, OVERLOOK.z + Math.sin(a) * r];
      const slope = terrainSlope(x, z, 3);
      const patchy = 0.5 + 0.5 * grove.fbm(x / 40, z / 40, 2);
      const what = rand();
      if (slope > 0.7) continue;
      if (what < 0.2) put('rock', x, z, 0.25 + Math.pow(rand(), 3) * 2.2);
      else if (what < 0.3 && patchy > 0.42) put('shrub', x, z, 0.5 + rand() * 0.7);
      else if (what < 0.305 && slope < 0.3 && r > 30) put('acacia', x, z, 0.8 + rand() * 0.6);
      else if (what > 0.4 && patchy > 0.46 && r < 200) put('tuft', x, z, 0.5 + rand() * 0.6);
    }

    this.flora = new Flora({
      uniforms: { ...u, uSunDir: u.uMoonDir, uSunColor: u.uMoonColor },
      level,
      shadows,
      plants,
      ground: terrainHeight,
      chunk: 220,
      far: 95,
    });
    this.object.add(this.flora.object);
    this.solids = this.flora.solids;

    const trunk: Partial<Record<PlantKind, number>> = { olive: 0.5, palm: 0.35, cypress: 0.35, acacia: 0.3, rock: 0.75 };
    for (const [kind, r] of Object.entries(trunk) as Array<[PlantKind, number]>) {
      for (const p of plants[kind]) {
        if (kind === 'rock' && p.scale < 0.55) continue;
        if (walkable(p.x, p.z, 5)) this.obstacles.push({ kind: 'circle', x: p.x, z: p.z, r: r * p.scale + 0.1 });
      }
    }
  }

  update(ctx: FrameContext): void {
    this.flora.update(ctx.camera.position);
  }

  dispose(): void {
    this.flora.dispose();
    this.object.clear();
  }
}

/**
 * What grows on the land and lies on it: the few trees the map shows, thorny shrubs and
 * dry grass in the valleys, acacias in the country beyond, and the boulders that have
 * come down from the mountains. Drawn by plants/Flora.ts.
 */
import { Group } from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { Flora, type Plant, type PlantKind } from '../plants/Flora';
import { SANCTUARY_RADIUS } from './layout';
import { MAKKAH_MAP, makkahLane, makkahOutside } from './makkahGround';
import { TREE_ROWS } from './makkahMap';
import { occupied } from './occupied';
import { baseLevel, terrainHeight, terrainSlope } from './terrainHeight';
import { walkable } from './walkArea';

const grove = new SimplexNoise2D(6061);
const TAU = Math.PI * 2;

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** Buildings already standing: nothing grows through them. */
  taken: readonly Obstacle[];
}

export class Vegetation implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  private readonly flora: Flora;

  constructor(opts: VegetationOptions) {
    this.object.name = 'vegetation';
    const u = opts.uniforms;
    const { level, density, shadows } = opts.quality;
    const much = level === 'high' ? 1 : level === 'medium' ? 0.62 : 0.3 * (0.5 + 0.5 * density);
    const plants: Record<PlantKind, Plant[]> = { olive: [], palm: [], cypress: [], acacia: [], shrub: [], tuft: [], rock: [] };
    const rand = mulberry32(5150);
    const busy = occupied(opts.taken);
    const put = (kind: PlantKind, x: number, z: number, scale: number): void => {
      plants[kind].push({ x, z, scale, rot: rand() * TAU });
    };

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
      else if (slope < 0.35 && makkahLane(x, z) < 0.2 && grove.fbm(x / 60, z / 60, 2) > 0) put('tuft', x, z, 0.4 + rand() * 0.5);
    }

    // Pebbles on the open ground around the Kaaba, swept to its edges by many feet.
    for (let i = 0; i < 420 * much; i++) {
      const r = 24 + Math.sqrt(rand()) * 26;
      const a = rand() * TAU;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      if (!busy(x, z, 0.2)) put('rock', x, z, 0.05 + rand() * rand() * 0.13);
    }

    // ------------------------------------------------- the valleys beyond the map
    for (let i = 0; i < 9000 * much; i++) {
      const r = 700 + Math.sqrt(rand()) * 2100;
      const a = rand() * TAU;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const [what, size] = [rand(), rand()];
      if (makkahOutside(x, z) < 6) continue;
      const slope = terrainSlope(x, z, 6);
      const up = terrainHeight(x, z) - baseLevel(x, z);
      const patchy = 0.5 + 0.5 * grove.fbm(x / 110, z / 110, 2);
      if (slope < 0.28 && up < 26 && what < 0.24 * patchy) put('acacia', x, z, 0.7 + size * 0.7);
      else if (slope < 0.5 && what > 0.3 && what < 0.3 + 0.5 * patchy) put('shrub', x, z, 0.6 + size * 0.8);
      else if (what > 0.86 && slope > 0.18) put('rock', x, z, 0.7 + size * size * 2.8);
    }

    this.flora = new Flora({
      uniforms: { ...u, uSunDir: u.uKeyDir, uSunColor: u.uKeyColor },
      level,
      shadows,
      plants,
      ground: terrainHeight,
      chunk: 220,
      far: 95,
    });
    this.object.add(this.flora.object);

    const trunk: Partial<Record<PlantKind, number>> = { palm: 0.35, acacia: 0.3, rock: 0.75 };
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

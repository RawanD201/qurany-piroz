/**
 * What grows on the land and lies on it: the few trees the map shows, thorny shrubs and
 * dry grass in the valleys, acacias in the country beyond, and the boulders that have
 * come down from the mountains. Drawn by plants/Flora.ts; the gravel around the viewer
 * by gfx/Pebbles.ts.
 */
import { Color, Group } from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { Pebbles } from '../gfx/Pebbles';
import { Flora, plantSolids, type Plant, type PlantKind } from '../plants/Flora';
import { SANCTUARY_RADIUS } from './layout';
import { MAKKAH_MAP, makkahLane, makkahOutside } from './makkahGround';
import { TREE_ROWS } from './makkahMap';
import { occupied } from './occupied';
import { baseLevel, terrainHeight, terrainSlope } from './terrainHeight';

const grove = new SimplexNoise2D(6061);
const TAU = Math.PI * 2;

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** Buildings already standing: nothing grows through them. */
  taken: readonly Obstacle[];
  /** The ground as it is drawn: what is small must lie on it exactly. */
  surface?: (x: number, z: number) => number;
}

export class Vegetation implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  private readonly flora: Flora;
  private readonly pebbles: Pebbles;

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

    // Granite splits along its joints: great blocks stand on the slopes, with what broke from them below.
    const fall = mulberry32(6113);
    for (let i = 0; i < 2600 * much; i++) {
      const r = 90 + Math.pow(fall(), 0.8) * 1250;
      const a = fall() * TAU;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const size = 0.9 + Math.pow(fall(), 2.4) * 3.1;
      const pieces = 2 + Math.floor(fall() * 4);
      const slope = terrainSlope(x, z, 5);
      const clear = slope > 0.24 && slope < 1.05 && grove.fbm(x / 90 + 7, z / 90, 2) > -0.18 && makkahLane(x, z) < 0.05 && !busy(x, z, size + 1.5);
      // Down the slope from the block.
      const [dx, dz] = [terrainHeight(x - 3, z) - terrainHeight(x + 3, z), terrainHeight(x, z - 3) - terrainHeight(x, z + 3)];
      const l = Math.hypot(dx, dz) || 1;
      if (clear) plants.rock.push({ x, z, scale: size, rot: fall() * TAU });
      for (let k = 0; k < pieces; k++) {
        const far = size * (0.7 + fall() * 3.2);
        const off = (fall() - 0.5) * size * 2.6;
        const [px, pz] = [x + (dx / l) * far - (dz / l) * off, z + (dz / l) * far + (dx / l) * off];
        const s = size * (0.16 + fall() * 0.34);
        const rot = fall() * TAU;
        if (clear && makkahLane(px, pz) < 0.05 && !busy(px, pz, s + 1)) plants.rock.push({ x: px, z: pz, scale: s, rot });
      }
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

    this.pebbles = new Pebbles({
      uniforms: u,
      level,
      ground: opts.surface ?? terrainHeight,
      // Swept around the Kaaba, kicked aside in the lanes, thick where nobody walks.
      much: (x, z) => {
        const swept = 1 - smoothstep(13, 26, Math.hypot(x, z));
        const here = clamp01(0.5 + 0.55 * grove.fbm(x / 7, z / 7, 2) - 0.2 * makkahLane(x, z)) * (1 - 0.8 * swept);
        return here > 0.02 && !busy(x, z, 0.06) ? here : 0;
      },
      dark: new Color().setHex(0x665a4e),
      pale: new Color().setHex(0xb9a68d),
    });
    this.object.add(this.pebbles.object);

    for (const kind of ['palm', 'acacia', 'shrub', 'rock'] as const) {
      // Small stones are stepped over.
      for (const p of plants[kind]) if (kind !== 'rock' || p.scale > 0.45) this.obstacles.push(...plantSolids(kind, p, terrainHeight(p.x, p.z)));
    }
  }

  update(ctx: FrameContext): void {
    this.flora.update(ctx.camera.position);
    this.pebbles.update(ctx.camera.position);
  }

  dispose(): void {
    this.flora.dispose();
    this.pebbles.dispose();
    this.object.clear();
  }
}

/**
 * What grows in the oasis: the palms of the walled gardens in rows, loose ones along the
 * valleys and at the wells, the boxthorn of al-Baqi', and acacias, tamarisks and scrub on
 * the open ground. Trees and bushes stand all over the land from the start; grass, small
 * shrubs and stones are strewn around the visitor as one goes (Strewn). Drawn by
 * plants/Flora.ts.
 */
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3, Color, Euler } from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { era } from '../core/era';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { Pebbles } from '../gfx/Pebbles';
import { SimplexNoise2D } from '../core/noise';
import { Flora, SHRUB_WIDE, plantSolids, type Plant, type PlantKind } from '../plants/Flora';
import { bedAt, ditchAt, dugAt, gardenAt, laneEdge, lavaAt, lavaIn } from './cover';
import { BAQI, DRYING_FLOOR, VALLEYS, WORLD } from './map/geography';
import type { Garden, Plan } from './map/plan';
import { occupied } from './occupied';
import { Solids } from './solids';
import { greenAt } from './Terrain';
import { baseLevel, terrainHeight, terrainSlope } from './terrainHeight';
import { toWorld } from './town/building';
import type { WellSite } from './town/things';

const grove = new SimplexNoise2D(6061);
const TAU = Math.PI * 2;

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  plan: Plan;
  wells: readonly WellSite[];
  /** Buildings already standing: nothing grows through them. */
  taken: readonly Obstacle[];
  /** The ground as it is drawn: what is small must lie on it exactly. */
  surface?: (x: number, z: number) => number;
}

/** Whether the trench or its bank lies there. */
const dug = (x: number, z: number): boolean => Math.abs(ditchAt(x, z)) < 12 && dugAt(x, z) > 0.05;

/** Where the palms of a garden stand: in rows, a few missing, some young. */
export function palmsOf(g: Garden, gap: number): Array<{ x: number; z: number; size: number }> {
  const out: Array<{ x: number; z: number; size: number }> = [];
  const rand = mulberry32(Math.floor(g.seed * 1e9));
  const [nx, nz] = [Math.floor((g.w - 7) / gap), Math.floor((g.d - 7) / gap)];
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const [jx, jz, miss, size] = [rand() - 0.5, rand() - 0.5, rand(), rand()];
      if (miss < 0.1) continue;
      const [lx, lz] = [(i - nx / 2) * gap + jx * 1.5, (j - nz / 2) * gap + jz * 1.5];
      // Room at the well, and at the gate for whoever comes in.
      if (g.well && Math.hypot(lx - g.well[0], lz - g.well[1] * 0.72) < 8.5) continue;
      const [gx, gz] = [g.gate === 1 ? g.w / 2 : g.gate === 3 ? -g.w / 2 : 0, g.gate === 2 ? g.d / 2 : g.gate === 0 ? -g.d / 2 : 0];
      if (Math.hypot(lx - gx, lz - gz) < 5.5) continue;
      const [x, z] = toWorld({ x: g.x, z: g.z, rot: g.yaw }, lx, lz);
      out.push({ x, z, size: size < 0.12 ? 0.34 + size : 0.72 + size * 0.42 });
    }
  }
  return out;
}

export class Vegetation implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  /** Stones and shrubs strewn around the visitor. */
  readonly loose: Solids;
  private readonly flora: Flora;
  private readonly strewn: Strewn;
  private readonly pebbles: Pebbles;

  constructor(opts: VegetationOptions) {
    this.object.name = 'vegetation';
    const u = opts.uniforms;
    const { level, shadows } = opts.quality;
    const much = level === 'high' ? 1 : level === 'medium' ? 0.7 : 0.4;
    const plants: Record<PlantKind, Plant[]> = { olive: [], palm: [], cypress: [], acacia: [], shrub: [], tuft: [], rock: [] };
    const rand = mulberry32(5150);
    const built = occupied(opts.taken);
    const busy = (x: number, z: number, r: number): boolean => built(x, z, r) || dug(x, z);
    const put = (kind: PlantKind, x: number, z: number, scale: number, tone?: number): void => {
      plants[kind].push({ x, z, scale, rot: rand() * TAU, tone });
    };

    /** A shrub, where its twigs reach over no way, wall or grave. */
    const bush = (x: number, z: number, scale: number, tone?: number): void => {
      const wide = SHRUB_WIDE * scale;
      if (laneEdge(x, z) > wide + 0.2 && !busy(x, z, wide)) put('shrub', x, z, scale, tone);
    };

    // ------------------------------------------------------------- the gardens
    const gap = level === 'high' ? 6.6 : level === 'medium' ? 7.4 : 9;
    for (const g of opts.plan.gardens) for (const p of palmsOf(g, gap)) put('palm', p.x, p.z, p.size);

    // ------------------------------------- the drying floor: its palms, in a row on one side
    const { x: fx, z: fz, yaw, half } = DRYING_FLOOR;
    // They were cut when the mosque was built (Sahih al-Bukhari 428).
    if (era() === 'before') for (const [lx, lz, s] of [[-16.5, -13, 0.95], [-12.5, -13.6, 1.08], [-7.6, -13.2, 0.9], [-17, -7.5, 1.02], [-17.4, -1.6, 0.86], [17.2, 12.6, 1], [4, 13.6, 0.92], [-2.5, 13.4, 0.55]]) {
      const [x, z] = toWorld({ x: fx, z: fz, rot: yaw }, (lx / 19) * half[0], (lz / 16) * half[1]);
      put('palm', x, z, s);
    }

    // ------------------------------------------------------- along the valleys
    for (const v of VALLEYS) {
      for (let s = 0; s < v.line.length - 1; s++) {
        const [[ax, az], [bx, bz]] = [v.line[s], v.line[s + 1]];
        const l = Math.hypot(bx - ax, bz - az);
        for (let i = 0; i < (l / 9) * much; i++) {
          const [t, side, off, what, size] = [rand(), rand() < 0.5 ? -1 : 1, rand(), rand(), rand()];
          const d = side * (v.half + 3 + off * off * 46);
          const [x, z] = [ax + (bx - ax) * t - ((bz - az) / l) * d, az + (bz - az) * t + ((bx - ax) / l) * d];
          if (x < WORLD.x0 - 700 || x > WORLD.x1 + 700 || z < WORLD.z0 - 900 || z > WORLD.z1 + 700) continue;
          if (bedAt(x, z) < 1 || laneEdge(x, z) < 1.5 || gardenAt(x, z) > 0.1 || busy(x, z, 1.4)) continue;
          if (what < 0.34 && lavaIn(x, z) < 0) put('palm', x, z, 0.5 + size * 0.6);
          else if (what < 0.62) put('acacia', x, z, 0.7 + size * 0.7);
          else bush(x, z, 0.9 + size * 1.1);
        }
      }
    }
    // ----------------------------------------------------------- at the wells
    for (const w of opts.wells) {
      if (w.drawn) continue;
      const n = 1 + Math.floor(rand() * 4);
      for (let i = 0; i < n; i++) {
        const a = rand() * TAU;
        const r = w.r + 4 + rand() * 8;
        const [x, z] = [w.x + Math.cos(a) * r, w.z + Math.sin(a) * r];
        if (laneEdge(x, z) > 1 && !busy(x, z, 1.2) && Math.hypot(x - fx, z - fz) > 30) put('palm', x, z, 0.7 + rand() * 0.45);
      }
    }
    // --------------------------------------------- al-Baqi', the field of boxthorn
    // It was cleared where graves were dug.
    for (let i = 0; i < (era() === 'before' ? 520 : 230) * much; i++) {
      const a = rand() * TAU;
      const r = Math.sqrt(rand());
      const [x, z] = [BAQI.x + Math.cos(a) * r * BAQI.rx, BAQI.z + Math.sin(a) * r * BAQI.rz];
      const size = rand();
      if (gardenAt(x, z) < 0.1 && grove.noise(x / 24, z / 24) > -0.45) bush(x, z, 1.1 + size * 1.5, 0.92);
    }
    // ------------------------------------------------------------ open ground
    const { x0, x1, z0, z1 } = WORLD;
    for (let i = 0; i < 16000 * much; i++) {
      const [x, z, what, size] = [x0 - 700 + rand() * (x1 - x0 + 1400), z0 - 1500 + rand() * (z1 - z0 + 2100), rand(), rand()];
      const patchy = 0.5 + 0.5 * grove.fbm(x / 130, z / 130, 2);
      const lava = lavaAt(x, z);
      if (what > (0.16 + 0.5 * patchy) * (1 - 0.7 * lava)) continue;
      if (laneEdge(x, z) < 1.6 || bedAt(x, z) < 1 || gardenAt(x, z) > 0.05 || busy(x, z, 1.4)) continue;
      const slope = terrainSlope(x, z, 6);
      const up = terrainHeight(x, z) - baseLevel(x, z);
      if (slope > 0.42) continue;
      if (slope < 0.26 && up < 30 && what < 0.09 * patchy * (1 - lava)) put('acacia', x, z, 0.65 + size * 0.75);
      else if (Math.hypot(x - fx, z - fz) > 28) bush(x, z, 0.6 + size * 0.9);
    }

    this.flora = new Flora({
      uniforms: { ...u, uSunDir: u.uKeyDir, uSunColor: u.uKeyColor },
      level,
      shadows,
      plants,
      ground: terrainHeight,
      chunk: 240,
      far: level === 'high' ? 80 : level === 'medium' ? 58 : 40,
    });
    this.strewn = new Strewn(opts, busy);
    this.loose = this.strewn.solids;
    this.pebbles = new Pebbles({
      uniforms: u,
      level,
      ground: opts.surface ?? terrainHeight,
      // Chips of lava and quartz on open ground; few in silt and on the ways, none among the crops.
      much: (x, z) => {
        const lane = laneEdge(x, z);
        const here = clamp01(0.4 + 0.5 * grove.fbm(x / 7, z / 7, 2) + 0.45 * lavaAt(x, z) - (lane < 0.5 ? 0.18 : 0) + (bedAt(x, z) < 1 ? 0.2 : 0));
        // The drying floor, later the court of the mosque, is swept.
        if (Math.hypot(x, z) < 36) return busy(x, z, 0.06) ? 0 : here * 0.3;
        return here > 0.02 && gardenAt(x, z) < 0.3 && !busy(x, z, 0.06) ? here : 0;
      },
      dark: new Color().setHex(0x4a4340),
      pale: new Color().setHex(0xa99880),
    });
    this.object.add(this.flora.object, this.strewn.flora.object, this.pebbles.object);

    for (const kind of ['palm', 'acacia', 'shrub'] as const) for (const p of plants[kind]) this.obstacles.push(...plantSolids(kind, p, terrainHeight(p.x, p.z)));
  }

  update(ctx: FrameContext): void {
    this.flora.update(ctx.camera.position);
    this.strewn.update(ctx.camera.position);
    this.pebbles.update(ctx.camera.position);
  }

  dispose(): void {
    this.flora.dispose();
    this.strewn.flora.dispose();
    this.pebbles.dispose();
    this.object.clear();
  }
}

/**
 * Grass, crops, small shrubs and stones around the visitor. Each grows in its own small
 * square of ground, always the same one there, and is set down anew when one has gone on
 * a few steps, far enough away not to be seen appearing.
 */
class Strewn {
  readonly flora: Flora;
  /** Those of them that are too large to step over. */
  readonly solids = new Solids(terrainHeight);
  private readonly at = new Vector3(1e6, 0, 1e6);
  private readonly meshes = new Map<PlantKind, InstancedMesh>();

  constructor(private readonly o: VegetationOptions, private readonly busy: (x: number, z: number, r: number) => boolean) {
    const u = o.uniforms;
    const { level, shadows } = o.quality;
    const cap = Strewn.CAP[level];
    const seat = (n: number): Plant[] => Array.from({ length: n }, () => ({ x: 0, z: 0, scale: 0, rot: 0 }));
    this.flora = new Flora({ uniforms: { ...u, uSunDir: u.uKeyDir, uSunColor: u.uKeyColor }, level: level === 'low' ? 'low' : 'medium', shadows, plants: { rock: seat(cap.rock), tuft: seat(cap.tuft), shrub: seat(cap.shrub) }, ground: () => 0, chunk: 1e6, far: 1e6 });
    this.flora.object.traverse((m) => {
      if (!(m instanceof InstancedMesh)) return;
      const kind = m.name.replace('flora-', '') as PlantKind;
      if (kind !== 'rock' && kind !== 'tuft' && kind !== 'shrub') {
        m.visible = false;
        return;
      }
      m.frustumCulled = false;
      m.count = 0;
      m.visible = true;
      this.meshes.set(kind, m);
    });
  }

  static readonly CAP = {
    high: { rock: 1100, tuft: 2600, shrub: 260, reach: 78, cell: 1.55 },
    medium: { rock: 620, tuft: 1300, shrub: 150, reach: 56, cell: 1.6 },
    low: { rock: 260, tuft: 420, shrub: 60, reach: 36, cell: 1.7 },
  } as const;

  update(eye: Vector3): void {
    if (Math.hypot(eye.x - this.at.x, eye.z - this.at.z) < 7) return;
    const high = eye.y - terrainHeight(eye.x, eye.z);
    const show = high < 60;
    this.flora.object.visible = show;
    if (!show) return;
    this.at.copy(eye);
    this.solids.clear();
    const cap = Strewn.CAP[this.o.quality.level];
    const { cell, reach } = cap;
    const n: Record<string, number> = { rock: 0, tuft: 0, shrub: 0 };
    const m4 = new Matrix4();
    const q = new Quaternion();
    const e = new Euler();
    const p = new Vector3();
    const s = new Vector3();
    const tint = new Color();
    const k = Math.ceil(reach / cell);
    const [ci, cj] = [Math.floor(eye.x / cell), Math.floor(eye.z / cell)];
    const hash = (i: number, j: number, w: number): number => {
      let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(w, 1274126177);
      h = Math.imul(h ^ (h >>> 13), 1103515245);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    for (let j = cj - k; j <= cj + k; j++) {
      for (let i = ci - k; i <= ci + k; i++) {
        const [a, b, what, size] = [hash(i, j, 1), hash(i, j, 2), hash(i, j, 3), hash(i, j, 4)];
        const [x, z] = [(i + a) * cell, (j + b) * cell];
        const d = Math.hypot(x - eye.x, z - eye.z);
        // Fewer toward the edge, so that nothing springs up.
        if (d > reach * (0.35 + 0.65 * hash(i, j, 5))) continue;
        if (what > 0.5) continue;
        if (laneEdge(x, z) < 0.4) continue;
        const lava = lavaAt(x, z);
        const bed = bedAt(x, z);
        const plot = gardenAt(x, z);
        const h = terrainHeight(x, z);
        let kind: PlantKind;
        let scale: number;
        let tone = 1;
        // Wild grass is dry for most of the year.
        let dry = 0;
        if (plot > 0.6) {
          // Barley and clover between the palms, in patches.
          // Closer together in the open fields, which have no palms.
          if (plot > 0.9 && (grove.fbm(x / 17, z / 17, 2) < -0.06 || what > 0.46)) continue;
          kind = 'tuft';
          scale = 0.42 + size * 0.3;
          tone = 1.12;
        } else if (what < 0.05 + 0.4 * lava + (bed < 2 ? 0.2 : 0)) {
          kind = 'rock';
          scale = lava > 0.4 ? 0.1 + Math.pow(size, 3) * 0.95 : 0.05 + size * size * 0.22;
          tone = 1 - 0.68 * lava;
        } else {
          const green = greenAt(x, z, h);
          if (what > 0.08 + green * 0.62 || bed < 1) continue;
          kind = size > 0.965 ? 'shrub' : 'tuft';
          scale = kind === 'shrub' ? 0.4 + hash(i, j, 6) * 0.45 : 0.34 + size * 0.5;
          if (kind === 'tuft') dry = 1 - 0.6 * smoothstep(0.35, 0.6, green);
        }
        const mesh = this.meshes.get(kind);
        if (!mesh || n[kind] >= cap[kind as 'rock']) continue;
        if (this.busy(x, z, 0.25 + scale * 0.4)) continue;
        const turn = hash(i, j, 7) * TAU;
        const tilt = kind === 'rock' ? (size - 0.5) * 0.8 : 0;
        // Small again near the edge of what is strewn.
        const grown = 1 - smoothstep(reach * 0.8, reach, d) * 0.8;
        m4.compose(p.set(x, h - (kind === 'rock' ? scale * 0.25 : 0.06), z), q.setFromEuler(e.set(tilt, turn, tilt * 0.6)), s.set(scale, scale * (0.8 + a * 0.4), scale).multiplyScalar(grown));
        const c = n[kind]++;
        if (scale > (kind === 'rock' ? 0.45 : 0.3) && kind !== 'tuft') this.solids.add(plantSolids(kind, { x, z, scale: scale * grown, rot: turn }, h));
        mesh.setMatrixAt(c, m4);
        if (kind === 'rock') mesh.setColorAt(c, tint.setRGB(1 - 0.1 * lava, 1, 1 + 0.16 * lava).multiplyScalar((0.8 + a * 0.4) * tone));
        else mesh.setColorAt(c, tint.setRGB(0.84 + a * 0.3 + dry * 0.5, 0.88 + b * 0.2 + dry * 0.12, 0.82 + a * 0.2 - dry * 0.16).multiplyScalar(tone));
      }
    }
    for (const [kind, mesh] of this.meshes) {
      mesh.count = n[kind];
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
}

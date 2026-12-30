/**
 * Inside the Kaaba as Quraysh rebuilt it about 605 CE, after al-Azraqi (Akhbar Makkah):
 * a floor filled up to the height of the door, courses of stone and timber by turns, a
 * flat roof on six wooden pillars in two rows of three, wooden stairs to the roof in the
 * corner on the right of whoever enters, and on that side the pit in which gifts to the
 * House were kept. The horns of the ram hung on the wall facing the door, and rings that
 * those in fear held on to. Shapes, paintings and lamps are an ARTISTIC RECONSTRUCTION.
 *
 * The idol that stood over the pit and the others are in Idols.ts, for the time before the
 * Prophet's mission. The pictures of prophets and angels are left out in both times.
 *
 * Built in the Kaaba's own axes (see layout.ts); the group is turned as a whole.
 */
import type {
  Float32BufferAttribute} from 'three';
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
} from 'three';
import { box, jar, paint, pole } from '../build/kit';
import type { SurfaceKind } from '../build/surfaces';
import type { Obstacle, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32 } from '../core/math';
import { LAMPS, PILLARS, PILLAR_RADIUS, kaabaSurface, type KaabaLight } from './kaabaLight';
import { KAABA, KAABA_DOOR, KAABA_ROOM, KAABA_STEPS, kaabaToWorld } from './layout';
import { PieceCollector } from './town/pieces';

const hex = (h: number): Color => new Color().setHex(h);
const { halfX: X, halfZ: Z, floor: FLOOR, ceiling: CEILING } = KAABA_ROOM;
const DOOR = KAABA_DOOR;
/** Outer face of the walls, under the cloth. */
const OUT = 0.04;

/** The pit of the gifts: on the right of whoever enters, toward al-Hijr. */
export const PIT = { x: -2.72, z: -3.45, half: 0.62, deep: 1.5 } as const;
/** Stairs to the roof, along the wall of the door into the northern corner. */
export const STAIRS = { x: 3.52, half: 0.5, from: -0.75, to: -4.75 } as const;
export const HORNS = { x: -X, y: FLOOR + 2.35, z: 2.4 } as const;
export const RINGS = { x: -X, y: FLOOR + 1.28, z: -0.2 } as const;

/** A block between two corners. */
function block(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: Color): BufferGeometry {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, 0, c);
}

/** One horn: it leaves the skull upward, then curls back, down and forward again, thinning to the tip. */
function horn(side: number, x: number, y: number, z: number, c: Color): BufferGeometry[] {
  const at = (t: number): [number, number, number] => {
    const a = 1.35 - t * 5.5;
    const r = 0.23 * (1 - t * 0.42);
    return [x + 0.1 + 0.2 * t, y + Math.sin(a) * r - 0.05, z + side * (0.13 + 0.16 * t + (0.22 - Math.cos(a) * r) * 0.55)];
  };
  const out: BufferGeometry[] = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const thick = (k: number): number => 0.052 * Math.pow(1 - k / n, 0.72) + 0.007;
    // The rings of its growth.
    out.push(pole(at(i / n), at((i + 1.12) / n), thick(i) * 1.1, thick(i + 1) * 0.96, c.clone().multiplyScalar(0.84 + 0.2 * (i % 2)), 9));
  }
  return out;
}

export interface RoomOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  light: KaabaLight;
}

export class KaabaRoom {
  readonly object = new Group();
  private readonly materials: Material[] = [];

  constructor({ quality, uniforms, light }: RoomOptions) {
    this.object.name = 'kaaba-room';
    const low = quality.level === 'low';
    const out = new PieceCollector(1000);
    out.at(0, 0, 0);
    this.walls(out);
    this.roof(out, low);
    this.pillars(out, low);
    this.pit(out);
    this.stairs(out);
    this.gifts(out, low);
    const mats = new Map<SurfaceKind, Material>();
    for (const { kind, geometry } of out.build()) {
      let m = mats.get(kind);
      if (!m) {
        mats.set(kind, (m = kaabaSurface(uniforms, light, kind, low)));
        this.materials.push(m);
      }
      const mesh = new Mesh(geometry, m);
      mesh.castShadow = mesh.receiveShadow = quality.shadows;
      this.object.add(mesh);
    }
    this.flames();
  }

  private walls(out: PieceCollector): void {
    const c = hex(0xffffff);
    const [ox, oz] = [KAABA.halfX - OUT, KAABA.halfZ - OUT];
    const top = CEILING + 0.3;
    const [d0, d1] = [DOOR.z - DOOR.width / 2, DOOR.z + DOOR.width / 2];
    out.add('courses', block(-ox, -X, 0, top, -oz, oz, c));
    out.add('courses', block(-X, ox, 0, top, -oz, -Z, c));
    out.add('courses', block(-X, ox, 0, top, Z, oz, c));
    out.add('courses', block(X, ox, 0, top, -Z, d0, c));
    out.add('courses', block(X, ox, 0, top, d1, Z, c));
    out.add('courses', block(X, ox, DOOR.sill + DOOR.height, top, d0, d1, c));
    // Timber lines the way through the wall.
    const wood = hex(0x7a5838);
    out.add('wood', block(X - 0.05, ox - 0.16, DOOR.sill + DOOR.height - 0.07, DOOR.sill + DOOR.height, d0, d1, wood));
    for (const [a, b] of [[d0, d0 + 0.05], [d1 - 0.03, d1]]) out.add('wood', block(X - 0.05, ox - 0.16, FLOOR, DOOR.sill + DOOR.height, a, b, wood));
    // The floor, open over the pit: slabs of the dark stone of Makkah.
    const slab = hex(0x6b6156);
    const { x, z, half } = PIT;
    out.add('masonry', block(-X, ox, FLOOR - 0.3, FLOOR, z + half, Z, slab));
    out.add('masonry', block(-X, X, FLOOR - 0.3, FLOOR, -Z, z - half, slab));
    out.add('masonry', block(-X, x - half, FLOOR - 0.3, FLOOR, z - half, z + half, slab));
    out.add('masonry', block(x + half, X, FLOOR - 0.3, FLOOR, z - half, z + half, slab));
  }

  private roof(out: PieceCollector, low: boolean): void {
    out.add('painted', block(-X, X, CEILING, CEILING + 0.08, -Z, Z, hex(0x8a6848)));
    const beam = hex(0x6a4a2e);
    for (const x of [-1.35, 1.35]) out.add('wood', block(x - 0.16, x + 0.16, CEILING - 0.52, CEILING - 0.18, -Z, Z, beam));
    const n = low ? 9 : 13;
    for (let i = 0; i < n; i++) {
      const z = -Z + ((i + 0.5) / n) * Z * 2;
      out.add('wood', pole([-X, CEILING - 0.1, z], [X, CEILING - 0.1, z], 0.088, 0.08, beam.clone().multiplyScalar(0.86 + 0.2 * (i % 3) * 0.5), 8));
    }
  }

  private pillars(out: PieceCollector, low: boolean): void {
    const wood = hex(0x7a5c3f);
    const top = CEILING - 0.52;
    for (const [x, z] of PILLARS) {
      const r = PILLAR_RADIUS;
      const profile: Array<[number, number]> = [[r * 1.04, FLOOR + 0.2], [r * 1.02, 3], [r * 0.99, 5.1], [r * 0.95, top - 0.42], [r + 0.04, top - 0.36], [r + 0.04, top - 0.3], [r, top - 0.26], [r + 0.13, top - 0.12]];
      const g = new LatheGeometry(profile.map(([a, b]) => new Vector2(a, b)), low ? 14 : 26);
      const p = g.getAttribute('position');
      const uv = g.getAttribute('uv');
      // Two palms around each pillar, turned a little from one to the next.
      for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * 2 * 0.2 + x * 0.1 + z * 0.07, p.getY(i));
      g.translate(x, 0, z);
      out.add('painted', paint(g, wood, true));
      out.add('masonry', block(x - 0.31, x + 0.31, FLOOR, FLOOR + 0.17, z - 0.31, z + 0.31, hex(0x8a7d6b)));
      out.add('masonry', block(x - 0.26, x + 0.26, FLOOR + 0.17, FLOOR + 0.23, z - 0.26, z + 0.26, hex(0x7d7161)));
      out.add('wood', block(x - 0.3, x + 0.3, top - 0.12, top, z - 0.5, z + 0.5, hex(0x6a4a2e)));
    }
  }

  private pit(out: PieceCollector): void {
    const { x, z, half, deep } = PIT;
    const stone = hex(0x857a6a);
    const y = FLOOR - deep;
    const t = 0.2;
    // Its walls below the floor, and a low curb around the mouth.
    for (const [x0, x1, z0, z1] of [[x - half - t, x - half, z - half - t, z + half + t], [x + half, x + half + t, z - half - t, z + half + t], [x - half, x + half, z - half - t, z - half], [x - half, x + half, z + half, z + half + t]]) {
      out.add('masonry', block(x0, x1, y, FLOOR + 0.36, z0, z1, stone));
    }
    out.add('masonry', block(x - half, x + half, y - 0.1, y, z - half, z + half, hex(0x4e463c)));
    const rand = mulberry32(18);
    const gold = [0xc9972f, 0xb8b2a4, 0xa8702c].map(hex);
    for (let i = 0; i < 26; i++) {
      const [px, pz] = [x + (rand() - 0.5) * half * 1.5, z + (rand() - 0.5) * half * 1.5];
      const up = y + 0.02 + rand() * 0.1;
      const ring = rand() < 0.45 ? new TorusGeometry(0.05 + rand() * 0.05, 0.011, 6, 18) : new CylinderGeometry(0.03 + rand() * 0.04, 0.035, 0.012, 14);
      if (ring instanceof TorusGeometry) ring.rotateX(Math.PI / 2 + (rand() - 0.5) * 0.7);
      ring.translate(px, up, pz);
      out.add('metal', paint(ring, gold[i % 3].clone()));
    }
    out.add('metal', jar(2, x - 0.26, y, z + 0.2, 0.34, 0.4, hex(0xb9893a), 20));
    out.add('metal', jar(1, x + 0.3, y, z - 0.22, 0.5, 1.2, hex(0xa9a294), 20));
    out.add('wood', block(x + 0.02, x + 0.44, y, y + 0.26, z + 0.14, z + 0.42, hex(0x6e4c2c)));
    // The boards that cover it, leaning beside it on the wall.
    for (let i = 0; i < 4; i++) {
      const g = new BoxGeometry(0.05, 1.36, 0.31);
      g.rotateZ(-0.2);
      g.translate(-X + 0.2, FLOOR + 0.67, z - 0.5 + i * 0.33);
      out.add('wood', paint(g, hex([0x7b5a39, 0x6b4c2f, 0x82603d, 0x715234][i])));
    }
  }

  private stairs(out: PieceCollector): void {
    const { x, half, from, to } = STAIRS;
    const wood = hex(0x765535);
    const steps = 19;
    const rise = (CEILING - FLOOR) / (steps + 1);
    const run = (to - from) / steps;
    for (const s of [-1, 1]) {
      const g = new BoxGeometry(0.07, 0.26, Math.hypot(CEILING - FLOOR, to - from));
      g.rotateX(Math.atan2(CEILING - FLOOR, from - to));
      g.translate(x + s * half, (FLOOR + CEILING) / 2, (from + to) / 2);
      out.add('wood', paint(g, wood));
    }
    for (let i = 0; i < steps; i++) {
      const y = FLOOR + rise * (i + 1);
      const z = from + run * (i + 0.5);
      out.add('wood', block(x - half, x + half, y - 0.045, y, z - 0.14, z + 0.14, wood.clone().multiplyScalar(0.9 + ((i * 7) % 5) * 0.05)));
    }
    // The hatch to the roof, closed.
    out.add('wood', block(x - half - 0.06, X, CEILING - 0.05, CEILING - 0.01, -Z + 0.05, -Z + 1.25, hex(0x4f3822)));
    for (const z of [-Z + 0.3, -Z + 1]) out.add('wood', block(x - half, X - 0.04, CEILING - 0.1, CEILING - 0.05, z - 0.05, z + 0.05, hex(0x3f2c1a)));
  }

  private gifts(out: PieceCollector, low: boolean): void {
    // The horns, on a peg in the wall, with a cord.
    const { x: hx, y: hy, z: hz } = HORNS;
    const keratin = hex(0x8a7455);
    for (const s of [-1, 1]) for (const g of horn(s, hx, hy, hz, keratin)) out.add('clay', g);
    out.add('wood', pole([hx - 0.05, hy + 0.12, hz], [hx + 0.22, hy + 0.2, hz], 0.03, 0.022, hex(0x4a3521), 8));
    out.add('cloth', pole([hx + 0.16, hy + 0.2, hz], [hx + 0.11, hy + 0.13, hz - 0.13], 0.011, 0.011, hex(0x8f7a55), 5));
    out.add('cloth', pole([hx + 0.16, hy + 0.2, hz], [hx + 0.11, hy + 0.13, hz + 0.13], 0.011, 0.011, hex(0x8f7a55), 5));
    // Iron rings at the height of a hand.
    for (let i = 0; i < 4; i++) {
      const z = RINGS.z + (i - 1.5) * 0.62;
      out.add('metal', pole([RINGS.x - 0.05, RINGS.y + 0.13, z], [RINGS.x + 0.07, RINGS.y + 0.13, z], 0.02, 0.016, hex(0x5a524a), 8));
      const ring = new TorusGeometry(0.095, 0.014, 8, 26);
      ring.rotateY(Math.PI / 2 - 0.12);
      ring.translate(RINGS.x + 0.055, RINGS.y + 0.03, z);
      out.add('metal', paint(ring, hex(0x5e564d)));
    }
    // Ornaments given to the House, hung from the beams between the pillars.
    const rand = mulberry32(39);
    const metals = [0xc4932f, 0xb7b0a2, 0x9c6a35];
    for (const x of [-1.35, 1.35]) {
      for (let i = 0; i < (low ? 4 : 8); i++) {
        const z = (i < (low ? 2 : 4) ? -1 : 1) * (0.62 + (i % (low ? 2 : 4)) * 0.66);
        const drop = 0.5 + rand() * 0.75;
        const y = CEILING - 0.52 - drop;
        const c = hex(metals[i % 3]);
        out.add('cloth', pole([x, CEILING - 0.52, z], [x, y, z], 0.007, 0.007, hex(0x6d5b40), 4));
        const kind = Math.floor(rand() * 3);
        let g: BufferGeometry;
        if (kind === 0) {
          g = new CylinderGeometry(0.12, 0.12, 0.014, 26);
          g.rotateZ(Math.PI / 2);
          g.translate(x, y - 0.11, z);
        } else if (kind === 1) {
          g = new TorusGeometry(0.105, 0.018, 8, 28);
          g.rotateY(Math.PI / 2 + 0.3);
          g.translate(x, y - 0.1, z);
        } else {
          g = new LatheGeometry([[0.001, 0], [0.06, 0.01], [0.105, 0.07], [0.115, 0.13], [0.1, 0.13], [0.085, 0.07], [0.001, 0.03]].map(([a, b]) => new Vector2(a, b)), 22);
          g.translate(x, y - 0.13, z);
        }
        out.add('metal', paint(g, c));
      }
    }
    // The hanging lamp, and a small one on a bracket.
    const [a, b] = LAMPS;
    out.add('metal', pole([a[0], CEILING - 0.1, a[2]], [a[0], a[1] + 0.42, a[2]], 0.009, 0.009, hex(0x5a5148), 5));
    for (let i = 0; i < 3; i++) {
      const t = (i / 3) * Math.PI * 2;
      out.add('metal', pole([a[0], a[1] + 0.42, a[2]], [a[0] + Math.cos(t) * 0.17, a[1] - 0.03, a[2] + Math.sin(t) * 0.17], 0.006, 0.006, hex(0x5a5148), 4));
    }
    for (const [x, y, z, r] of [[...a, 0.19], [...b, 0.11]] as const) {
      const bowl = new LatheGeometry([[0.001, -0.62], [0.4, -0.58], [0.86, -0.28], [1, 0], [0.93, 0.02], [0.8, -0.2], [0.001, -0.3]].map(([p, q]) => new Vector2(p * r, q * r)), 24);
      bowl.translate(x, y - 0.03, z);
      out.add('metal', paint(bowl, hex(0x9a7338)));
    }
    out.add('wood', block(-X, b[0] + 0.14, b[1] - 0.16, b[1] - 0.1, b[2] - 0.09, b[2] + 0.09, hex(0x5d4329)));
    // The censer with which the House was perfumed.
    const [cx, cz] = [-3.35, 4.35];
    const bowl = new LatheGeometry([[0.001, 0.24], [0.1, 0.25], [0.2, 0.33], [0.23, 0.44], [0.21, 0.45], [0.17, 0.36], [0.001, 0.34]].map(([p, q]) => new Vector2(p, q)), 26);
    bowl.translate(cx, FLOOR, cz);
    out.add('metal', paint(bowl, hex(0x8c6434)));
    for (let i = 0; i < 3; i++) {
      const t = (i / 3) * Math.PI * 2 + 0.4;
      out.add('metal', pole([cx + Math.cos(t) * 0.2, FLOOR, cz + Math.sin(t) * 0.2], [cx + Math.cos(t) * 0.12, FLOOR + 0.28, cz + Math.sin(t) * 0.12], 0.018, 0.022, hex(0x7a572e), 7));
    }
  }

  /** Small flames on the lamps and embers in the censer. */
  private flames(): void {
    const mat = new MeshBasicMaterial({ color: new Color(3.4, 1.7, 0.55), fog: false });
    const ember = new MeshBasicMaterial({ color: new Color(1.3, 0.28, 0.05), fog: false });
    this.materials.push(mat, ember);
    LAMPS.forEach(([x, y, z], i) => {
      const s = i ? 0.75 : 1;
      const g = new SphereGeometry(0.02 * s, 10, 10);
      const p = g.getAttribute('position') as Float32BufferAttribute;
      // Drawn out to a point.
      for (let k = 0; k < p.count; k++) if (p.getY(k) > 0) p.setXYZ(k, p.getX(k) * (1 - (p.getY(k) / (0.02 * s)) * 0.55), p.getY(k) * 3.1, p.getZ(k) * (1 - (p.getY(k) / (0.02 * s)) * 0.55));
      g.translate(x + (i ? 0.06 : 0.15) * s, y + 0.02, z);
      this.object.add(new Mesh(g, mat));
    });
    const coals = new SphereGeometry(0.15, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
    coals.scale(1, 0.3, 1);
    coals.translate(-3.35, FLOOR + 0.35, 4.35);
    this.object.add(new Mesh(coals, ember));
  }

  dispose(): void {
    this.object.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    for (const m of this.materials) m.dispose();
  }
}

/** What stops a step: the walls around the door, the pillars, the pit, the stairs and the censer. Everything one cannot walk through; the closed door too, while `shut` says so. */
export function kaabaObstacles(shut: () => boolean): Obstacle[] {
  const out: Obstacle[] = [];
  const put = (x0: number, x1: number, z0: number, z1: number, top: number = KAABA.height): void => {
    const [x, z] = kaabaToWorld((x0 + x1) / 2, (z0 + z1) / 2);
    out.push({ kind: 'box', x, z, halfX: (x1 - x0) / 2, halfZ: (z1 - z0) / 2, yaw: KAABA.yaw, top });
  };
  const round = (lx: number, lz: number, r: number, top: number = KAABA.height): void => {
    const [x, z] = kaabaToWorld(lx, lz);
    out.push({ kind: 'circle', x, z, r, top });
  };
  const [ox, oz] = [KAABA.halfX + 0.25, KAABA.halfZ + 0.25];
  const [d0, d1] = [DOOR.z - DOOR.width / 2, DOOR.z + DOOR.width / 2];
  put(-ox, -X, -oz, oz);
  put(-X, ox, -oz, -Z);
  put(-X, ox, Z, oz);
  put(X, ox, -Z, d0);
  put(X, ox, d1, Z);
  put(X, ox, d0, d1);
  out[out.length - 1].when = shut;
  // Beside the steps, where they are higher than a stride.
  for (const s of [-1, 1]) put(KAABA.halfX + 0.25, KAABA_STEPS.to - 0.8, DOOR.z + s * (KAABA_STEPS.half + 0.06) - 0.06, DOOR.z + s * (KAABA_STEPS.half + 0.06) + 0.06, FLOOR + 0.05);
  for (const [x, z] of PILLARS) round(x, z, PILLAR_RADIUS + 0.12);
  put(PIT.x - PIT.half - 0.2, PIT.x + PIT.half + 0.2, PIT.z - PIT.half - 0.2, PIT.z + PIT.half + 0.2, FLOOR + 0.5);
  put(STAIRS.x - STAIRS.half, X, -Z, STAIRS.from);
  round(-3.35, 4.35, 0.25, FLOOR + 0.6);
  return out;
}

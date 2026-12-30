/**
 * What stands in the open sanctuary beside the Kaaba: the low semicircular wall
 * of al-Hijr, and the well of Zamzam with a frame for drawing water, jars and a
 * water skin's trough. ARTISTIC RECONSTRUCTION. The idols that Islamic sources
 * say stood here until 630 CE are in Idols.ts, for the time before the Prophet's mission.
 */
import { BufferGeometry, CircleGeometry, Color, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshBasicMaterial, TorusGeometry, Vector2, type Material } from 'three';
import { jar, mud, paint, pole } from '../build/kit';
import type { SurfaceKind } from '../build/surfaces';
import type { Obstacle, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32 } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { HIJR, ZAMZAM, kaabaToWorld } from './layout';
import { terrainHeight } from './terrainHeight';
import { townSurface } from './town/Town';
import { PieceCollector } from './town/pieces';

const uneven = new SimplexNoise2D(63);
/** Blocks here are smaller than those of large walls. */
const STONES = 1.75;
/** The height of one course of stones in the masonry pattern (m). */
const COURSE = 0.52 / STONES;
const hex = (h: number): Color => new Color().setHex(h);

/** The curved wall, with a rounded top and closed ends. */
function hijrWall(steps: number): BufferGeometry {
  const { innerRadius: ri, thickness: t, height: h, from, to, center } = HIJR;
  // Across the wall, from the inner foot over the top to the outer foot: offset, height.
  const section: Array<[number, number]> = [
    [0, -0.3], [0.01, h * 0.5], [0.03, h - 0.12], [0.1, h - 0.03], [0.22, h], [t - 0.22, h], [t - 0.1, h - 0.03], [t - 0.03, h - 0.12], [t - 0.01, h * 0.5], [t, -0.3],
  ];
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const point = (a: number, off: number, y: number): [number, number, number] => {
    const r = ri + off + 0.02 * uneven.noise(a * 9, y * 2 + off);
    const [x, z] = kaabaToWorld(center[0] + Math.cos(a) * r, center[1] - Math.sin(a) * r);
    return [x, y + (y > 0.5 ? 0.025 * uneven.noise(a * 7, 4) : 0), z];
  };
  const m = section.length;
  let up = 0;
  const climb = section.map(([o, y], i) => (up += i ? Math.hypot(o - section[i - 1][0], y - section[i - 1][1]) : 0));
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    section.forEach(([o, y], k) => {
      pos.push(...point(a, o, y));
      uv.push(a * (ri + t / 2) * STONES, climb[k] * STONES);
    });
  }
  for (let i = 0; i < steps; i++) {
    for (let k = 0; k < m - 1; k++) {
      const a = i * m + k;
      index.push(a, a + 1, a + m, a + 1, a + m + 1, a + m);
    }
  }
  for (const [i, flip] of [[0, false], [steps, true]] as const) {
    const a = from + ((to - from) * i) / steps;
    const o = pos.length / 3;
    section.forEach(([off, y]) => {
      pos.push(...point(a, off, y));
      uv.push(off * STONES, y * STONES);
    });
    for (let k = 1; k < m - 1; k++) index.push(...(flip ? [o, o + k, o + k + 1] : [o, o + k + 1, o + k]));
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return paint(g, hex(0xa89c86), true);
}

/** How deep the shaft of the well goes (m). */
const SHAFT = 9;

/** A ring of stones around the mouth of the well, from its outer foot over the top and down inside. */
function curb(x: number, y: number, z: number, r: number, sides: number): BufferGeometry {
  // A lathe faces outward where its outline goes up, so the outside comes first.
  const section: Array<[number, number]> = [[r + 0.07, -0.3], [r + 0.05, 0.1], [r + 0.02, 0.5], [r, 0.7], [r - 0.04, 0.78], [r - 0.1, 0.82], [r - 0.26, 0.82], [r - 0.32, 0.785], [r - 0.36, 0.7], [r - 0.36, 0.3], [r - 0.36, -0.5]];
  const g = new LatheGeometry(section.map(([a, b]) => new Vector2(a, b)), sides);
  const p = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  // Lathe surfaces need their own metres along and up. The rim is one course of coping stones, with a joint
  // under it on either side: a joint in the bend itself would be drawn torn, as stones lie larger on a top.
  let along = 0;
  const way = section.map(([a, b], i) => (along += i ? Math.hypot(a - section[i - 1][0], b - section[i - 1][1]) : 0));
  const [FROM, TO] = [3, 8];
  const climb = way.map((m) => (m <= way[FROM] ? m - way[FROM] : m >= way[TO] ? COURSE + m - way[TO] : (COURSE * (m - way[FROM])) / (way[TO] - way[FROM])));
  for (let i = 0; i < p.count; i++) {
    const [px, py, pz] = [p.getX(i), p.getY(i), p.getZ(i)];
    const a = Math.atan2(pz, px);
    uv.setXY(i, uv.getX(i) * Math.PI * 2 * r * STONES, climb[i % section.length] * STONES);
    // Laid by hand: the stones do not lie quite even, and hands and ropes have worn the rim.
    const out = 1 + 0.013 * uneven.noise(Math.cos(a) * 3, Math.sin(a) * 3 + py * 2.4);
    const worn = py > 0.6 ? 0.022 * uneven.noise(Math.cos(a) * 2.6 + 9, Math.sin(a) * 2.6) : 0;
    p.setXYZ(i, px * out, py + worn, pz * out);
  }
  g.translate(x, y, z);
  return paint(g, hex(0xa99d87), true);
}

/** The lined shaft below, darker the deeper it goes. */
function shaft(x: number, y: number, z: number, r: number, sides: number): BufferGeometry {
  const rings = 14;
  const g = new LatheGeometry(Array.from({ length: rings + 1 }, (_, i) => new Vector2(r, -0.4 - ((SHAFT - 0.4) * i) / rings)), sides);
  const p = g.getAttribute('position');
  const uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * 2 * r * STONES, p.getY(i) * STONES);
  paint(g, hex(0xa09480), true);
  const c = g.getAttribute('color');
  for (let i = 0; i < p.count; i++) {
    const light = 0.05 + 0.6 * Math.exp((p.getY(i) + 0.4) * 0.62);
    c.setXYZ(i, c.getX(i) * light, c.getY(i) * light, c.getZ(i) * light);
  }
  g.translate(x, y, z);
  return g;
}

/** Jars by the well: offset, kind and size. */
const JARS: ReadonlyArray<readonly [number, number, number, number]> = [[1.1, 2.15, 0, 0.72], [1.7, 1.95, 1, 0.8], [2.1, 1.35, 0, 0.6], [-1.9, -1.7, 1, 0.74]];
/** Stones to sit on, and their size. */
const SEATS = [[-14, 22, 0.5], [-15.3, 21.1, 0.38], [23, -12, 0.46]] as const;

/** What one runs into at the well and beside it. `fine`: the small things are there too. */
export function sanctuaryObstacles(fine: boolean): Obstacle[] {
  const { x, z, radius: r } = ZAMZAM;
  const y = terrainHeight(x, z);
  const out: Obstacle[] = [
    { kind: 'circle', x, z, r: r + 0.12, top: y + 0.85 },
    { kind: 'box', x, z, halfX: r + 0.35, halfZ: 0.18, yaw: 0, from: y + 2.3, top: y + 2.75 },
  ];
  for (const s of [-1, 1]) out.push({ kind: 'circle', x: x + s * (r + 0.2), z, r: 0.16, top: y + 2.75 });
  if (!fine) return out;
  for (const [dx, dz, , size] of JARS) out.push({ kind: 'circle', x: x + dx, z: z + dz, r: 0.34 * size + 0.04, top: y + 1.1 * size });
  out.push({ kind: 'box', x: x - 0.4, z: z - r - 1.15, halfX: 0.88, halfZ: 0.4, yaw: 0.2, top: y + 0.4 });
  for (const [sx, sz, s] of SEATS) out.push({ kind: 'circle', x: sx, z: sz, r: s * 0.98, top: terrainHeight(sx, sz) + s });
  return out;
}

export class Sanctuary {
  readonly object = new Group();
  private readonly materials: Material[] = [];

  constructor(opts: { quality: QualityProfile; uniforms: SharedUniforms }) {
    const { quality, uniforms } = opts;
    this.object.name = 'sanctuary';
    const low = quality.level === 'low';
    const out = new PieceCollector();
    const rng = mulberry32(1212);

    const [hx, hz] = kaabaToWorld(HIJR.center[0], HIJR.center[1]);
    out.at(hx, hz, 0);
    out.add('masonry', hijrWall(low ? 24 : 64));

    // Zamzam: a round curb of stones, and two forked posts with a roller between them.
    const { x, z, radius: r } = ZAMZAM;
    const y = terrainHeight(x, z);
    out.at(x, z, y);
    const sides = low ? 40 : 72;
    out.add('masonry', curb(x, y, z, r, sides));
    // The shaft goes down out of the light, to water far below. Its base is put deep, so no earth splashes on its stones.
    out.at(x, z, y - 40);
    out.add('masonry', shaft(x, y, z, r - 0.36, sides));
    const water = new CircleGeometry(r - 0.34, sides);
    water.rotateX(-Math.PI / 2);
    water.translate(x, y - SHAFT + 0.4, z);
    out.add('dark', paint(water, hex(0x1f4650)));
    out.at(x, z, y);
    // The ground runs on under the curb. This lid is seen by the depth buffer alone and keeps it out of the shaft.
    const lid = new CircleGeometry(r - 0.37, sides);
    lid.rotateX(-Math.PI / 2);
    lid.translate(x, y + 0.12, z);
    const mask = new Mesh(lid, new MeshBasicMaterial({ colorWrite: false }));
    mask.name = 'well-mouth';
    mask.renderOrder = 1;
    this.materials.push(mask.material);
    this.object.add(mask);
    const wood = hex(0x59452f);
    const lean = 0.1;
    for (const s of [-1, 1]) {
      out.add('wood', pole([x + s * (r + 0.24), y - 0.4, z + s * lean], [x + s * (r + 0.1), y + 2.45, z], 0.1, 0.075, wood, 8));
      out.add('wood', pole([x + s * (r + 0.1), y + 2.3, z], [x + s * (r + 0.02), y + 2.72, z + 0.16], 0.06, 0.04, wood, 6));
    }
    out.add('wood', pole([x - r - 0.32, y + 2.42, z + 0.02], [x + r + 0.32, y + 2.46, z + 0.02], 0.075, 0.07, hex(0x6d553a), 9));
    if (!low) {
      // The rope over the roller, a leather bucket on the curb, a coil beside it.
      const rope = hex(0x93815f);
      for (const [dx, dz] of [[-0.12, 0.09], [0, 0.1], [0.12, 0.09]]) {
        const ring = new TorusGeometry(0.095, 0.017, 6, 14);
        ring.rotateY(Math.PI / 2);
        ring.translate(x + dx, y + 2.44, z + dz - 0.08);
        out.add('cloth', paint(ring, rope), 'fine');
      }
      out.add('cloth', pole([x + 0.12, y + 2.36, z + 0.1], [x + 0.36, y + 0.95, z + r - 0.16], 0.016, 0.016, rope, 5), 'fine');
      const bucket = new LatheGeometry([[0.001, 0], [0.13, 0.01], [0.19, 0.16], [0.2, 0.3], [0.185, 0.31], [0.17, 0.18], [0.001, 0.1]].map(([a, b]) => new Vector2(a, b)), 14);
      bucket.scale(1, 1, 0.86);
      bucket.translate(x + 0.36, y + 0.81, z + r - 0.18);
      out.add('clay', paint(bucket, hex(0x5f4630)), 'fine');
      for (let i = 0; i < 4; i++) {
        const coil = new TorusGeometry(0.2 - i * 0.012, 0.018, 5, 18);
        coil.rotateX(Math.PI / 2);
        coil.translate(x - r - 0.55, y + 0.03 + i * 0.03, z + 0.7);
        out.add('cloth', paint(coil, rope), 'fine');
      }
      const clay = [0x9c7350, 0x8a6446, 0xab8160].map(hex);
      JARS.forEach(([dx, dz, kind, size], i) => out.add('clay', jar(kind, x + dx, terrainHeight(x + dx, z + dz) - 0.03, z + dz, size, rng() * 6, clay[i % 3], 30), 'fine'));
      // A stone trough.
      out.add('stone', mud({ w: 1.7, d: 0.72, radius: 0.12, wobble: 0.03, step: 0.6, rings: [[0, 0], [0.02, 0.4], [0.05, 0.44], [0.12, 0.44], [0.16, 0.3]] }, x - 0.4, y - 0.06, z - r - 1.15, 0.2, hex(0x9a8f7c)));
      // Stones to sit on, near the open side.
      for (const [sx, sz, s] of SEATS) {
        out.at(sx, sz, 0);
        out.add('stone', mud({ w: s * 2, d: s * 1.6, radius: s * 0.6, wobble: 0.08, step: 0.5, rings: [[0.03, 0], [0, s * 0.5], [s * 0.25, s * 0.92], [s * 0.5, s]] }, sx, -0.08, sz, rng() * 3, hex(0x8d8272)));
      }
    }

    const mats = new Map<SurfaceKind, Material>();
    for (const { kind, tier, geometry } of out.build()) {
      let m = mats.get(kind);
      if (!m) {
        mats.set(kind, (m = townSurface(uniforms, kind)));
        this.materials.push(m);
      }
      const mesh = new Mesh(geometry, m);
      mesh.castShadow = quality.shadows && tier === 'main';
      mesh.receiveShadow = quality.shadows;
      this.object.add(mesh);
    }
  }

  dispose(): void {
    this.object.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    for (const m of this.materials) m.dispose();
  }
}

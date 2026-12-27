/**
 * The staff that became a serpent, moving swiftly (20:20). It glides along a way on the ground, every part of
 * the body following the one before it; at `k` 0 it lies there as the staff it was.
 */
import { BufferAttribute, BufferGeometry, Color, type Mesh, MeshStandardMaterial } from 'three';
import { smoothstep } from '../../core/math';
import { worldNoise } from '../../core/simplex';
import type { XZ } from '../../world/layout';
import type { Kit } from '../Kit';

const WOOD = new Color().setHex(0x5a432c);
const HEMP = new Color().setHex(0xa08a5e);
const BACK = new Color().setHex(0x4a3d24);
const BAND = new Color().setHex(0x211a10);
const FLANK = new Color().setHex(0x8f7a4e);
const BELLY = new Color().setHex(0xb5a57c);

export interface SerpentPose {
  /** The way, in metres from its beginning. */
  way: (d: number) => XZ;
  /** Where on it the head is. */
  at: number;
  /** Length from head to tail. */
  length: number;
  /** 0 staff .. 1 serpent. */
  k: number;
  ground: (x: number, z: number) => number;
  /** How high the head is raised (m). */
  rise?: number;
  /** Thickness in relation to a serpent of three metres. */
  girth?: number;
}

export class Serpent {
  readonly mesh: Mesh;
  private readonly n: number;
  private readonly m: number;
  private readonly geo = new BufferGeometry();
  private shade = -1;

  /** `plain`: a rope or a staff that only seems to move; it keeps its own colour. */
  constructor(kit: Kit, private readonly plain?: 'rope' | 'staff') {
    this.n = plain ? (kit.fine ? 46 : 26) : kit.fine ? 110 : 60;
    this.m = plain ? 8 : kit.fine ? 16 : 9;
    const count = (this.n + 1) * (this.m + 1);
    this.geo.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    this.geo.setAttribute('normal', new BufferAttribute(new Float32Array(count * 3), 3));
    this.geo.setAttribute('color', new BufferAttribute(new Float32Array(count * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < this.n; i++) {
      for (let j = 0; j < this.m; j++) {
        const a = i * (this.m + 1) + j;
        idx.push(a, a + 1, a + this.m + 1, a + 1, a + this.m + 2, a + this.m + 1);
      }
    }
    this.geo.setIndex(idx);
    this.mesh = kit.mesh(this.geo, new MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.02, side: 2 }));
    this.mesh.name = 'Serpent';
    this.mesh.frustumCulled = false;
  }

  private paint(k: number): void {
    if (Math.abs(k - this.shade) < 0.01) return;
    this.shade = k;
    const C = this.geo.getAttribute('color') as BufferAttribute;
    const c = new Color();
    for (let i = 0; i <= this.n; i++) {
      const u = i / this.n;
      for (let j = 0; j <= this.m; j++) {
        const a = (j / this.m) * Math.PI * 2;
        const up = Math.cos(a);
        // Saddles across the back, with paler scales between them.
        const saddle = smoothstep(0.1, 0.5, Math.sin(u * 118) + worldNoise.noise(u * 60, a) * 0.7 + (up - 0.55) * 1.3);
        const scale = 0.82 + 0.36 * Math.abs(Math.sin(u * 700 + (j % 2) * 1.57));
        c.copy(FLANK).lerp(BACK, smoothstep(-0.2, 0.5, up)).lerp(BAND, saddle * smoothstep(-0.1, 0.4, up)).lerp(BELLY, smoothstep(-0.35, -0.75, up)).multiplyScalar(scale);
        if (u < 0.035 && Math.abs(up - 0.45) < 0.22 && u > 0.014) c.setHex(0x0a0806);
        c.lerp(WOOD, 1 - k);
        if (this.plain === 'rope') c.copy(HEMP).multiplyScalar(0.7 + 0.42 * Math.abs(Math.sin(u * 190 + a * 1.5)));
        else if (this.plain) c.copy(WOOD).multiplyScalar(0.9 + 0.3 * worldNoise.noise(u * 9, a));
        C.setXYZ(i * (this.m + 1) + j, c.r, c.g, c.b);
      }
    }
    C.needsUpdate = true;
  }

  update(o: SerpentPose): void {
    const { way, at, length, k, ground, rise = 0, girth = 1 } = o;
    this.mesh.visible = true;
    this.paint(k);
    const P = this.geo.getAttribute('position') as BufferAttribute;
    const N = this.geo.getAttribute('normal') as BufferAttribute;
    const wave = length * 0.34;
    const point = (u: number, out: [number, number, number, number]): void => {
      const d = at - u * length;
      const p = way(d);
      const q = way(d + 0.05);
      const l = Math.hypot(q.x - p.x, q.z - p.z) || 1;
      const swing = Math.sin((d / wave) * Math.PI * 2) * length * 0.075 * k * smoothstep(-0.05, 0.35, u) * (1 - 0.35 * u);
      const x = p.x - ((q.z - p.z) / l) * swing;
      const z = p.z + ((q.x - p.x) / l) * swing;
      // Head flat and broader than the neck, the body thickest in its middle.
      const head = Math.exp(-(((u - 0.03) / 0.026) ** 2)) * 0.03;
      const body = 0.026 + 0.04 * smoothstep(0.06, 0.35, u) - 0.058 * smoothstep(0.45, 1, u);
      const snout = smoothstep(0, 0.012, u);
      const r = this.plain ? 0.019 * (u > 0.985 || u < 0.012 ? 0.7 : 1) * girth : (0.017 + (Math.max(0.006, (body + head) * snout) * girth - 0.017) * k) * (u > 0.995 ? 0.3 : 1);
      const lift = rise * k * (1 - smoothstep(0, 0.24, u)) ** 1.3;
      out[0] = x;
      out[1] = ground(x, z) + r * 0.86 + lift;
      out[2] = z;
      out[3] = r;
    };
    const a: [number, number, number, number] = [0, 0, 0, 0];
    const b: [number, number, number, number] = [0, 0, 0, 0];
    const c: [number, number, number, number] = [0, 0, 0, 0];
    for (let i = 0; i <= this.n; i++) {
      const u = i / this.n;
      point(u, a);
      point(Math.max(0, u - 0.006), b);
      point(Math.min(1, u + 0.006), c);
      let [tx, ty, tz] = [b[0] - c[0], b[1] - c[1], b[2] - c[2]];
      const tl = Math.hypot(tx, ty, tz) || 1;
      [tx, ty, tz] = [tx / tl, ty / tl, tz / tl];
      // Sideways and upward, at right angles to the way it lies.
      let [sx, sz] = [tz, -tx];
      const sl = Math.hypot(sx, sz) || 1;
      [sx, sz] = [sx / sl, sz / sl];
      const [ux, uy, uz] = [ty * sz, tz * sx - tx * sz, -ty * sx];
      const up = uy < 0 ? -1 : 1;
      const flat = 1 + 0.35 * k * Math.exp(-(((u - 0.03) / 0.03) ** 2));
      for (let j = 0; j <= this.m; j++) {
        const w = (j / this.m) * Math.PI * 2;
        const [cs, sn] = [Math.cos(w) * up, Math.sin(w)];
        const v = i * (this.m + 1) + j;
        P.setXYZ(v, a[0] + (sx * sn * flat + ux * cs * 0.88) * a[3], a[1] + uy * cs * 0.88 * a[3], a[2] + (sz * sn * flat + uz * cs * 0.88) * a[3]);
        N.setXYZ(v, sx * sn + ux * cs, uy * cs, sz * sn + uz * cs);
      }
    }
    P.needsUpdate = true;
    N.needsUpdate = true;
  }

  hide(): void {
    this.mesh.visible = false;
  }

  dispose(): void {
    this.geo.dispose();
    (this.mesh.material as MeshStandardMaterial).dispose();
  }
}

/** A way through points, straight between them, by metres; before its beginning and after its end it runs on. */
export function wayThrough(points: readonly XZ[]): (d: number) => XZ {
  const sums = [0];
  for (let i = 1; i < points.length; i++) sums.push(sums[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z));
  const at = (d: number): XZ => {
    let i = 1;
    while (i < points.length - 1 && sums[i] < d) i++;
    const f = (d - sums[i - 1]) / (sums[i] - sums[i - 1] || 1);
    return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * f, z: points[i - 1].z + (points[i].z - points[i - 1].z) * f };
  };
  // Bends are rounded off.
  return (d) => {
    const [a, b, c] = [at(d - 0.5), at(d), at(d + 0.5)];
    return { x: (a.x + b.x * 2 + c.x) / 4, z: (a.z + b.z * 2 + c.z) / 4 };
  };
}

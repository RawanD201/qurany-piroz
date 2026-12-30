/**
 * Small builder for static, vertex-coloured geometry assembled from primitives
 * in world space and merged into one BufferGeometry (one draw call per material).
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { turned } from './turned';

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpE = new Euler();
const tmpS = new Vector3();
const tmpP = new Vector3();
const paint = new Color();

type Corner = readonly [number, number, number];
/** The six sides of a box of size 1: the way each looks and the corners of its two triangles. */
const FACES: ReadonlyArray<readonly [number, number, number, readonly Corner[]]> = (() => {
  const g = new BoxGeometry(1, 1, 1).toNonIndexed();
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const out: Array<readonly [number, number, number, readonly Corner[]]> = [];
  for (let i = 0; i < p.count; i += 6) out.push([n.getX(i), n.getY(i), n.getZ(i), Array.from({ length: 6 }, (_, k): Corner => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)])]);
  return out;
})();

export class GeoBuilder {
  private readonly parts: BufferGeometry[] = [];
  /** Boxes that stand upright: position, normal and colour of every corner. */
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];

  get count(): number {
    return this.parts.length + this.pos.length / 108;
  }

  /** Box centred at (x, y, z) with size (sx, sy, sz), rotated by yaw (and optional pitch/roll). */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw: number, color: Color | number, pitch = 0, roll = 0): this {
    if (pitch || roll) {
      this.place(new BoxGeometry(sx, sy, sz), x, y, z, yaw, pitch, roll, color);
      return this;
    }
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const { r, g, b } = typeof color === 'number' ? paint.setHex(color) : color;
    for (const [nx, ny, nz, corners] of FACES) {
      const [wx, wz] = [nx * c + nz * s, nz * c - nx * s];
      for (const [px, py, pz] of corners) {
        const [lx, lz] = [px * sx, pz * sz];
        this.pos.push(x + lx * c + lz * s, y + py * sy, z - lx * s + lz * c);
        this.nor.push(wx, ny, wz);
        this.col.push(r, g, b);
      }
    }
    return this;
  }

  cylinder(x: number, y: number, z: number, rTop: number, rBottom: number, h: number, segments: number, color: Color | number, yaw = 0, pitch = 0, roll = 0, open = false): this {
    const g = new CylinderGeometry(rTop, rBottom, h, segments, 1, open);
    this.place(g, x, y, z, yaw, pitch, roll, color);
    return this;
  }

  /** Lathe around +Y from (radius, height) profile points, placed at (x, y, z). */
  lathe(x: number, y: number, z: number, profile: ReadonlyArray<readonly [number, number]>, segments: number, color: Color | number): this {
    const g = turned(profile, segments);
    this.place(g, x, y, z, 0, 0, 0, color);
    return this;
  }

  /** Vertical quad (width × height) centred at (x, y, z), facing local +Z rotated by yaw. */
  quad(x: number, y: number, z: number, w: number, h: number, yaw: number, color: Color | number): this {
    const g = new PlaneGeometry(w, h);
    this.place(g, x, y, z, yaw, 0, 0, color);
    return this;
  }

  /** Adds an arbitrary geometry (already in place) with a uniform colour. */
  add(g: BufferGeometry, color: Color | number): this {
    this.colorize(g, color);
    return this;
  }

  private place(g: BufferGeometry, x: number, y: number, z: number, yaw: number, pitch: number, roll: number, color: Color | number): void {
    tmpE.set(pitch, yaw, roll, 'YXZ');
    tmpQ.setFromEuler(tmpE);
    tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS.set(1, 1, 1));
    g.applyMatrix4(tmpM);
    this.colorize(g, color);
  }

  private colorize(g: BufferGeometry, color: Color | number): void {
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    const c = typeof color === 'number' ? new Color().setHex(color) : color;
    const n = g.getAttribute('position').count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new BufferAttribute(arr, 3));
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    this.parts.push(ng);
  }

  /** Merges everything added so far (and clears the builder). Returns null if empty. */
  build(): BufferGeometry | null {
    if (this.pos.length) {
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
      g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3));
      g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3));
      this.parts.push(g);
      this.pos = [];
      this.nor = [];
      this.col = [];
    }
    if (!this.parts.length) return null;
    const g = mergeGeometries(this.parts);
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    if (!g) return null;
    g.computeBoundingSphere();
    return g;
  }
}

/** sRGB hex → linear Color, with an optional brightness jitter. */
export function tint(hex: number, k = 1): Color {
  const c = new Color().setHex(hex);
  c.r *= k;
  c.g *= k;
  c.b *= k;
  return c;
}

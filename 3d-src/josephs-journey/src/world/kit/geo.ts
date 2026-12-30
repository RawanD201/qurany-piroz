/**
 * Small builder for static, vertex-coloured geometry assembled from primitives
 * in world space and merged into one BufferGeometry (one draw call per material).
 */
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  CylinderGeometry,
  Euler,
  Matrix4,
  PlaneGeometry,
  Quaternion,
  Vector3,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Obstacle } from '../../controls/solid/solids';
import { turned } from './turned';

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpE = new Euler();
const tmpS = new Vector3();
const tmpP = new Vector3();

/** What a part takes up: upright (a box turned by `yaw`), as it stands before it is turned. */
function outline(g: BufferGeometry, x: number, z: number, y: number, yaw: number, round: boolean): Obstacle {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const [mx, mz] = [(min.x + max.x) / 2, (min.z + max.z) / 2];
  const at = { x: x + mx * c + mz * s, z: z - mx * s + mz * c, from: y + min.y, top: y + max.y };
  const [halfX, halfZ] = [(max.x - min.x) / 2, (max.z - min.z) / 2];
  return round ? { kind: 'circle', ...at, r: Math.max(halfX, halfZ) } : { kind: 'box', ...at, halfX, halfZ, yaw };
}

export class GeoBuilder {
  private readonly parts: BufferGeometry[] = [];
  /** What the parts take up; the finished geometry carries it along (see stages/BaseStage). */
  private solids: Obstacle[] = [];

  get count(): number {
    return this.parts.length;
  }

  /** Box centred at (x, y, z) with size (sx, sy, sz), rotated by yaw (and optional pitch/roll). */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw: number, color: Color | number, pitch = 0, roll = 0): this {
    const g = new BoxGeometry(sx, sy, sz);
    this.place(g, x, y, z, yaw, pitch, roll, color);
    return this;
  }

  cylinder(x: number, y: number, z: number, rTop: number, rBottom: number, h: number, segments: number, color: Color | number, yaw = 0, pitch = 0, roll = 0): this {
    const g = new CylinderGeometry(rTop, rBottom, h, segments, 1, false);
    this.place(g, x, y, z, yaw, pitch, roll, color, !pitch && !roll);
    return this;
  }

  /** Lathe around +Y from (radius, height) profile points, placed at (x, y, z). */
  lathe(x: number, y: number, z: number, profile: ReadonlyArray<readonly [number, number]>, segments: number, color: Color | number): this {
    const g = turned(profile, segments);
    this.place(g, x, y, z, 0, 0, 0, color, true);
    return this;
  }

  /** Vertical quad (width × height) centred at (x, y, z), facing local +Z rotated by yaw. */
  quad(x: number, y: number, z: number, w: number, h: number, yaw: number, color: Color | number): this {
    const g = new PlaneGeometry(w, h);
    this.place(g, x, y, z, yaw, 0, 0, color);
    return this;
  }

  /** Adds an arbitrary geometry (already in place) with a uniform colour; `solid`: it stands in the way. */
  add(g: BufferGeometry, color: Color | number, solid = true): this {
    if (solid) this.solids.push(outline(g, 0, 0, 0, 0, true));
    this.colorize(g, color);
    return this;
  }

  /** Says what stands in the way where the parts alone do not tell. */
  solid(...o: Obstacle[]): this {
    this.solids.push(...o);
    return this;
  }

  /** Adds a geometry that already has a `color` attribute, multiplied by `k`. */
  addColored(g: BufferGeometry, k = 1): this {
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (k !== 1) {
      const c = ng.getAttribute('color');
      for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
    }
    this.parts.push(ng);
    return this;
  }

  private place(g: BufferGeometry, x: number, y: number, z: number, yaw: number, pitch: number, roll: number, color: Color | number, round = false): void {
    // Tilted first, then measured, then turned and put in its place.
    if (pitch || roll) g.applyMatrix4(tmpM.makeRotationFromEuler(tmpE.set(pitch, 0, roll, 'YXZ')));
    this.solids.push(outline(g, x, z, y, yaw, round));
    tmpE.set(0, yaw, 0, 'YXZ');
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
    if (!this.parts.length) return null;
    const g = mergeGeometries(this.parts);
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    const { solids } = this;
    this.solids = [];
    if (!g) return null;
    g.computeBoundingSphere();
    g.userData.solids = solids;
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

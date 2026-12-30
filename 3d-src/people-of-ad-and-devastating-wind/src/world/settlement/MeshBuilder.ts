import * as THREE from 'three';
import { WALL_TILE_METRES } from '../textures';

/**
 * Per-unit animation parameters for structural damage (see GLSL_FALL_PARS).
 * A unit tips over about a horizontal axis through `pivot`, in the direction
 * `fallAngle`, then drops by `drop` metres — an artistic visualisation, not a
 * physical simulation.
 */
export interface FallParams {
  pivot: [number, number, number];
  /** Direction (radians, in the x/z plane, atan2(z, x)) the unit falls towards. */
  fallAngle: number;
  /** Final tilt (radians); 0 = this unit never moves. */
  maxTilt: number;
  /** 0..1 damage progress at which this unit starts to fall. */
  delay: number;
  /** Metres the unit drops by the end of its fall. */
  drop: number;
}

export const STILL: FallParams = { pivot: [0, 0, 0], fallAngle: 0, maxTilt: 0, delay: 2, drop: 0 };

/** Fraction of the damage timeline over which one unit falls. */
export const FALL_SPAN = 0.07;

/** CPU twin of fallProgress() in GLSL_FALL_PARS. */
export function fallProgress(damage: number, delay: number): number {
  return Math.min(1, Math.max(0, (damage - delay) / FALL_SPAN));
}

/** Horizontal rotation axis (x, z) that tips a unit's top towards `fallAngle`. */
export function fallAxis(fallAngle: number): [number, number] {
  const dx = Math.cos(fallAngle);
  const dz = Math.sin(fallAngle);
  return [dz, -dx];
}

/** Window pattern for side faces: storey height (m) and the face's base height (local y). */
export interface WindowSpec {
  storeyH: number;
  base: number;
  /** First storey with windows (0 = ground floor). */
  firstStorey?: number;
}

/** An upright box in the world, and the unit it falls with (if it does). */
export interface SolidBox {
  x: number;
  z: number;
  hw: number;
  hd: number;
  rot: number;
  y0: number;
  y1: number;
  unit: FallParams;
}

/**
 * Accumulates boxes (in a local frame placed in the world) into one
 * non-indexed geometry with world-scaled UVs, vertex colours, per-unit fall
 * parameters and, for walls with windows, face coordinates used by the
 * fragment shader to draw windows procedurally (no geometry per window).
 */
export class MeshBuilder {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private pivot: number[] = [];
  private fall: number[] = [];
  private faceA: number[] = [];
  private ox = 0;
  private oy = 0;
  private oz = 0;
  private c = 1;
  private s = 0;
  private uvOff = 0;
  private params: FallParams = STILL;
  private axisAngle = 0;
  /** What was built that one cannot pass through, beyond what the layout lists. */
  readonly solids: SolidBox[] = [];

  /** Sets the local frame: origin, rotation about +y, and the unit's fall parameters. */
  frame(x: number, y: number, z: number, rot: number, params: FallParams = STILL): void {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.c = Math.cos(rot);
    this.s = Math.sin(rot);
    this.setUnit(params);
    this.uvOff = (x * 0.37 + z * 0.61) % 7;
  }

  /** Changes the fall parameters without moving the frame. */
  setUnit(params: FallParams): void {
    this.params = params;
    const [ax, az] = fallAxis(params.fallAngle);
    this.axisAngle = Math.atan2(az, ax);
  }

  /** Local -> world for the current frame. */
  world(lx: number, ly: number, lz: number): [number, number, number] {
    return [this.ox + lx * this.c + lz * this.s, this.oy + ly, this.oz - lx * this.s + lz * this.c];
  }

  /** Notes a box of the current unit (local centre and size) as solid. */
  solid(cx: number, cy: number, cz: number, w: number, h: number, d: number): void {
    const [x, y, z] = this.world(cx, cy, cz);
    this.solids.push({ x, z, hw: w / 2, hd: d / 2, rot: Math.atan2(this.s, this.c), y0: y - h / 2, y1: y + h / 2, unit: this.params });
  }

  private wdir(nx: number, ny: number, nz: number): [number, number, number] {
    return [nx * this.c + nz * this.s, ny, -nx * this.s + nz * this.c];
  }

  private pushUnit(face: [number, number, number, number]): void {
    this.pivot.push(...this.params.pivot);
    this.fall.push(this.axisAngle, this.params.maxTilt, this.params.delay, this.params.drop);
    this.faceA.push(...face);
  }

  /**
   * Axis-aligned box in the local frame: centre (cx, cy, cz), size (w, h, d).
   * `grime` darkens the bottom of the side faces. The bottom face is omitted
   * unless `bottom` is set. `windows` draws a window pattern on the side faces.
   */
  box(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    color: THREE.Color,
    opts: { grime?: number; top?: boolean; bottom?: boolean; sides?: boolean; windows?: WindowSpec } = {},
  ): void {
    const x0 = cx - w / 2;
    const x1 = cx + w / 2;
    const y0 = cy - h / 2;
    const y1 = cy + h / 2;
    const z0 = cz - d / 2;
    const z1 = cz + d / 2;
    const grime = opts.grime ?? 0;
    const faces: Array<{ p: Array<[number, number, number]>; n: [number, number, number]; horiz: boolean; len: number }> = [];
    if (opts.sides !== false) {
      faces.push(
        { p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], horiz: false, len: w },
        { p: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], n: [0, 0, -1], horiz: false, len: w },
        { p: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], n: [1, 0, 0], horiz: false, len: d },
        { p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], horiz: false, len: d },
      );
    }
    if (opts.top !== false) faces.push({ p: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], n: [0, 1, 0], horiz: true, len: 0 });
    if (opts.bottom) faces.push({ p: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], n: [0, -1, 0], horiz: true, len: 0 });
    const win = opts.windows;
    for (const f of faces) {
      const wp = f.p.map(([lx, ly, lz]) => this.world(lx, ly, lz));
      const n = this.wdir(...f.n);
      const along = (lx: number, lz: number) => (f.n[0] !== 0 ? lz * -f.n[0] : lx * f.n[2]);
      const uvs = f.p.map(([lx, ly, lz], i): [number, number] => {
        if (f.horiz) return [wp[i][0] / WALL_TILE_METRES, wp[i][2] / WALL_TILE_METRES];
        return [along(lx, lz) / WALL_TILE_METRES + this.uvOff, ly / WALL_TILE_METRES];
      });
      const shade = (ly: number) => (f.horiz || grime <= 0 ? 1 : 1 - grime * (1 - Math.min(1, Math.max(0, (ly - y0) / Math.max(0.5, Math.min(h, 2.4))))));
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const [lx, ly, lz] = f.p[i];
        this.pos.push(...wp[i]);
        this.nor.push(...n);
        this.uv.push(...uvs[i]);
        const k = shade(ly);
        this.col.push(color.r * k, color.g * k, color.b * k);
        if (win && !f.horiz) {
          // x: along the face from its centre; y: height above the windowed base;
          // z: face length; w: storey height + 100 × first storey with windows.
          this.pushUnit([along(lx, lz) - along(cx, cz), ly - win.base, f.len, win.storeyH + (win.firstStorey ?? 1) * 100]);
        } else {
          this.pushUnit([0, 0, 0, 0]);
        }
      }
    }
  }

  /** A box rotated in the local frame (yaw about +y, then tilt about local x, then roll about local z). */
  orientedBox(cx: number, cy: number, cz: number, w: number, h: number, d: number, yaw: number, tilt: number, roll: number, color: THREE.Color): void {
    const start = this.pos.length;
    const save = { ox: this.ox, oy: this.oy, oz: this.oz, c: this.c, s: this.s, uvOff: this.uvOff };
    this.ox = 0;
    this.oy = 0;
    this.oz = 0;
    this.c = 1;
    this.s = 0;
    this.box(0, 0, 0, w, h, d, color, { bottom: true });
    Object.assign(this, save);
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, roll, 'YXZ'));
    const [wx, wy, wz] = this.world(cx, cy, cz);
    const frameRot = new THREE.Matrix4().makeRotationY(Math.atan2(this.s, this.c));
    m.premultiply(frameRot);
    m.setPosition(wx, wy, wz);
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const v = new THREE.Vector3();
    for (let i = start; i < this.pos.length; i += 3) {
      v.set(this.pos[i], this.pos[i + 1], this.pos[i + 2]).applyMatrix4(m);
      this.pos[i] = v.x;
      this.pos[i + 1] = v.y;
      this.pos[i + 2] = v.z;
      v.set(this.nor[i], this.nor[i + 1], this.nor[i + 2]).applyMatrix3(nm).normalize();
      this.nor[i] = v.x;
      this.nor[i + 1] = v.y;
      this.nor[i + 2] = v.z;
    }
  }

  /** Appends an arbitrary geometry transformed by `matrix` (world space), flat-coloured. */
  geometry(geo: THREE.BufferGeometry, matrix: THREE.Matrix4, color: THREE.Color): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(matrix);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      this.pos.push(v.x, v.y, v.z);
      this.uv.push((v.x + v.z) / WALL_TILE_METRES, v.y / WALL_TILE_METRES);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      this.nor.push(v.x, v.y, v.z);
      this.col.push(color.r, color.g, color.b);
      this.pushUnit([0, 0, 0, 0]);
    }
    if (g !== geo) g.dispose();
  }

  get vertexCount(): number {
    return this.pos.length / 3;
  }

  build(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('aPivot', new THREE.Float32BufferAttribute(this.pivot, 3));
    geo.setAttribute('aFall', new THREE.Float32BufferAttribute(this.fall, 4));
    geo.setAttribute('aFace', new THREE.Float32BufferAttribute(this.faceA, 4));
    geo.computeBoundingSphere();
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.col = [];
    this.pivot = [];
    this.fall = [];
    this.faceA = [];
    return geo;
  }
}

/**
 * Vertex code shared by the settlement material and its shadow depth material.
 * Each unit trembles as the damage approaches its turn, then tips over about
 * a horizontal axis through its pivot and drops.
 */
export const GLSL_FALL_PARS = /* glsl */ `
attribute vec3 aPivot;
attribute vec4 aFall;
uniform float uDamage;
uniform float uTime;
float fallProgress() {
  if (aFall.y <= 0.0) return 0.0;
  return clamp((uDamage - aFall.z) / ${FALL_SPAN.toFixed(3)}, 0.0, 1.0);
}
mat3 fallRotation(float lt) {
  float ang = aFall.y * lt * lt;
  vec3 a = vec3(cos(aFall.x), 0.0, sin(aFall.x));
  float c = cos(ang);
  float s = sin(ang);
  float ic = 1.0 - c;
  return mat3(
    c + a.x * a.x * ic, a.y * a.x * ic + a.z * s, a.z * a.x * ic - a.y * s,
    a.x * a.y * ic - a.z * s, c + a.y * a.y * ic, a.z * a.y * ic + a.x * s,
    a.x * a.z * ic + a.y * s, a.y * a.z * ic - a.x * s, c + a.z * a.z * ic
  );
}
vec3 fallPosition(vec3 p, float lt, mat3 R) {
  vec3 q = aPivot + R * (p - aPivot);
  q.y -= aFall.w * smoothstep(0.3, 1.0, lt);
  float pre = aFall.y > 0.0 ? smoothstep(aFall.z - 0.05, aFall.z, uDamage) * (1.0 - step(0.0001, lt)) : 0.0;
  float h = max(0.0, p.y - aPivot.y);
  q.x += pre * 0.004 * h * sin(uTime * 9.0 + aPivot.x);
  q.z += pre * 0.004 * h * cos(uTime * 7.0 + aPivot.z);
  return q;
}
`;

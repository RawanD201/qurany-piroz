import * as THREE from 'three';
import { WALL_TILE_METRES } from '../textures';

/** Per-unit animation parameters for the sinking (see GLSL_SINK_PARS). Units with sink 0 never move. */
export interface SinkParams {
  pivot: [number, number, number];
  /** Direction (radians, in the xz plane) of the horizontal tilt axis. */
  axisAngle: number;
  /** Final tilt (radians). */
  maxTilt: number;
  /** 0..1 how late this unit starts to move. */
  delay: number;
  /** Metres the unit sinks by the end. */
  sink: number;
}

export const STILL: SinkParams = { pivot: [0, 0, 0], axisAngle: 0, maxTilt: 0, delay: 0, sink: 0 };

/**
 * Accumulates boxes (in a local frame placed in the world) into one
 * non-indexed geometry with world-scaled UVs, vertex colours, a window-glow
 * flag and per-unit sinking parameters.
 */
export class MeshBuilder {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private glow: number[] = [];
  private pivot: number[] = [];
  private over: number[] = [];
  private ox = 0;
  private oy = 0;
  private oz = 0;
  private c = 1;
  private s = 0;
  private uvOff = 0;
  private params: SinkParams = STILL;

  /** Sets the local frame: origin, rotation about +y, and the unit's sinking parameters. */
  frame(x: number, y: number, z: number, rot: number, params: SinkParams = STILL): void {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.c = Math.cos(rot);
    this.s = Math.sin(rot);
    this.params = params;
    this.uvOff = (x * 0.37 + z * 0.61) % 7;
  }

  private world(lx: number, ly: number, lz: number): [number, number, number] {
    return [this.ox + lx * this.c + lz * this.s, this.oy + ly, this.oz - lx * this.s + lz * this.c];
  }

  private wdir(nx: number, ny: number, nz: number): [number, number, number] {
    return [nx * this.c + nz * this.s, ny, -nx * this.s + nz * this.c];
  }

  /**
   * Axis-aligned box in the local frame: centre (cx, cy, cz), size (w, h, d).
   * `grime` darkens the bottom of the side faces (0 = none). The bottom face is
   * omitted unless `bottom` is set.
   */
  box(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    color: THREE.Color,
    opts: { glow?: number; grime?: number; top?: boolean; bottom?: boolean } = {},
  ): void {
    const x0 = cx - w / 2;
    const x1 = cx + w / 2;
    const y0 = cy - h / 2;
    const y1 = cy + h / 2;
    const z0 = cz - d / 2;
    const z1 = cz + d / 2;
    const glow = opts.glow ?? 0;
    const grime = opts.grime ?? 0;
    // Each face: 4 corners (counter-clockwise seen from outside), normal, horizontal span for UVs.
    const faces: Array<{ p: Array<[number, number, number]>; n: [number, number, number]; horiz: boolean }> = [
      { p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], horiz: false },
      { p: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], n: [0, 0, -1], horiz: false },
      { p: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], n: [1, 0, 0], horiz: false },
      { p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], horiz: false },
    ];
    if (opts.top !== false) faces.push({ p: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], n: [0, 1, 0], horiz: true });
    if (opts.bottom) faces.push({ p: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], n: [0, -1, 0], horiz: true });
    for (const f of faces) {
      const wp = f.p.map(([lx, ly, lz]) => this.world(lx, ly, lz));
      const n = this.wdir(...f.n);
      const uvs = f.p.map(([lx, ly, lz], i): [number, number] => {
        if (f.horiz) return [wp[i][0] / WALL_TILE_METRES, wp[i][2] / WALL_TILE_METRES];
        const along = f.n[0] !== 0 ? lz * -f.n[0] : lx * f.n[2];
        return [along / WALL_TILE_METRES + this.uvOff, ly / WALL_TILE_METRES];
      });
      const shade = (ly: number) => (f.horiz || grime <= 0 ? 1 : 1 - grime * (1 - Math.min(1, Math.max(0, (ly - y0) / Math.max(0.5, Math.min(h, 2.2))))));
      for (const i of [0, 1, 2, 0, 2, 3]) {
        this.pos.push(...wp[i]);
        this.nor.push(...n);
        this.uv.push(...uvs[i]);
        const k = shade(f.p[i][1]);
        this.col.push(color.r * k, color.g * k, color.b * k);
        this.glow.push(glow);
        this.pivot.push(...this.params.pivot);
        this.over.push(this.params.axisAngle, this.params.maxTilt, this.params.delay, this.params.sink);
      }
    }
  }

  /** A box rotated in the local frame (yaw about +y, then tilt about local x, then roll about local z). */
  orientedBox(cx: number, cy: number, cz: number, w: number, h: number, d: number, yaw: number, tilt: number, roll: number, color: THREE.Color): void {
    const start = this.pos.length;
    const save = { ox: this.ox, oy: this.oy, oz: this.oz, c: this.c, s: this.s, uvOff: this.uvOff };
    this.frame(0, 0, 0, 0, this.params);
    this.uvOff = save.uvOff;
    // All six faces: tilted fragments can be seen from below.
    this.box(0, 0, 0, w, h, d, color, { bottom: true });
    Object.assign(this, save);
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, roll, 'YXZ'));
    m.setPosition(cx, cy, cz);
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

  /**
   * Appends an arbitrary geometry transformed by `matrix` (in world space, not the
   * local frame), coloured by `color` times its own vertex colours if it has any.
   */
  geometry(geo: THREE.BufferGeometry, matrix: THREE.Matrix4, color: THREE.Color, glow = 0): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const vc = g.attributes.color as THREE.BufferAttribute | undefined;
    const nm = new THREE.Matrix3().getNormalMatrix(matrix);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      this.pos.push(v.x, v.y, v.z);
      this.uv.push(v.x / WALL_TILE_METRES, v.y / WALL_TILE_METRES);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      this.nor.push(v.x, v.y, v.z);
      if (vc) this.col.push(color.r * vc.getX(i), color.g * vc.getY(i), color.b * vc.getZ(i));
      else this.col.push(color.r, color.g, color.b);
      this.glow.push(glow);
      this.pivot.push(...this.params.pivot);
      this.over.push(this.params.axisAngle, this.params.maxTilt, this.params.delay, this.params.sink);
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
    geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.glow, 1));
    geo.setAttribute('aPivot', new THREE.Float32BufferAttribute(this.pivot, 3));
    geo.setAttribute('aOver', new THREE.Float32BufferAttribute(this.over, 4));
    geo.computeBoundingSphere();
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.col = [];
    this.glow = [];
    this.pivot = [];
    this.over = [];
    return geo;
  }
}

/**
 * Vertex code shared by every material of the dwelling (and the town, whose
 * units have sink 0) and by their shadow depth materials. Each unit of the
 * dwelling leans slightly about a horizontal axis through its pivot while it
 * sinks below the ground, in a staggered wave starting under the hall — an
 * artistic visualisation of "We caused the earth to swallow him and his
 * dwelling-place" (28:81), not a physical simulation. Nearby buildings only
 * tremble. Requires tremorShape() from GLSL_RUIN.
 */
export const GLSL_SINK_PARS = /* glsl */ `
attribute vec3 aPivot;
attribute vec4 aOver;
uniform float uSink;
uniform float uShake;
uniform float uTime;
float sinkProgress() {
  return clamp((uSink - aOver.z * 0.3) / 0.72, 0.0, 1.0);
}
mat3 sinkRotation(float lt) {
  float ang = aOver.y * smoothstep(0.0, 0.6, lt);
  vec3 a = vec3(cos(aOver.x), 0.0, sin(aOver.x));
  float c = cos(ang);
  float s = sin(ang);
  float ic = 1.0 - c;
  return mat3(
    c + a.x * a.x * ic, a.y * a.x * ic + a.z * s, a.z * a.x * ic - a.y * s,
    a.x * a.y * ic - a.z * s, c + a.y * a.y * ic, a.z * a.y * ic + a.x * s,
    a.x * a.z * ic + a.y * s, a.y * a.z * ic - a.x * s, c + a.z * a.z * ic
  );
}
vec3 sinkPosition(vec3 p, float lt, mat3 R) {
  vec3 q = aPivot + R * (p - aPivot);
  // Slow at first, then giving way.
  q.y -= aOver.w * pow(lt, 2.2);
  float sh = uShake * tremorShape(aPivot.xz) * (1.0 - lt) * (aOver.w > 0.0 ? 1.0 : 0.35);
  q.x += sh * 0.12 * sin(uTime * 31.0 + aPivot.x * 1.7);
  q.z += sh * 0.12 * cos(uTime * 27.0 + aPivot.z * 1.3);
  return q;
}
`;

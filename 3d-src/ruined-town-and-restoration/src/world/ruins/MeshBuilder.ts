import * as THREE from 'three';
import type { Solid } from '../../controls/solid/solids';
import { WALL_TILE_METRES } from '../textures';
import { turnedSolid } from '../turnedSolid';

/**
 * Accumulates boxes and small geometries (in a local frame placed in the
 * world) into one non-indexed geometry with world-scaled UVs and vertex
 * colours, so the whole ruined town is drawn in very few draw calls.
 */
export class MeshBuilder {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  private ox = 0;
  private oy = 0;
  private oz = 0;
  private c = 1;
  private s = 0;
  private uvOff = 0;

  /** Sets the local frame: origin and rotation about +y (local +x -> (cos rot, -sin rot)). */
  frame(x: number, y: number, z: number, rot: number): void {
    this.ox = x;
    this.oy = y;
    this.oz = z;
    this.c = Math.cos(rot);
    this.s = Math.sin(rot);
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
   * `grime` darkens the bottom of the side faces; `topTint` multiplies the
   * colour of the top face (dust on broken tops). The bottom face is omitted.
   */
  box(cx: number, cy: number, cz: number, w: number, h: number, d: number, color: THREE.Color, opts: { grime?: number; topTint?: number } = {}): void {
    const x0 = cx - w / 2;
    const x1 = cx + w / 2;
    const y0 = cy - h / 2;
    const y1 = cy + h / 2;
    const z0 = cz - d / 2;
    const z1 = cz + d / 2;
    const grime = opts.grime ?? 0;
    const faces: Array<{ p: Array<[number, number, number]>; n: [number, number, number]; horiz: boolean }> = [
      { p: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], n: [0, 0, 1], horiz: false },
      { p: [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], n: [0, 0, -1], horiz: false },
      { p: [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], n: [1, 0, 0], horiz: false },
      { p: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], n: [-1, 0, 0], horiz: false },
      { p: [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], n: [0, 1, 0], horiz: true },
    ];
    for (const f of faces) {
      const wp = f.p.map(([lx, ly, lz]) => this.world(lx, ly, lz));
      const n = this.wdir(...f.n);
      const uvs = f.p.map(([lx, ly, lz], i): [number, number] => {
        if (f.horiz) return [wp[i][0] / WALL_TILE_METRES, wp[i][2] / WALL_TILE_METRES];
        const along = f.n[0] !== 0 ? lz * -f.n[0] : lx * f.n[2];
        return [along / WALL_TILE_METRES + this.uvOff, (this.oy + ly) / WALL_TILE_METRES];
      });
      const shade = (ly: number) => {
        if (f.horiz) return opts.topTint ?? 1;
        if (grime <= 0) return 1;
        return 1 - grime * (1 - Math.min(1, Math.max(0, (ly - y0) / Math.max(0.5, Math.min(h, 1.8)))));
      };
      for (const i of [0, 1, 2, 0, 2, 3]) {
        this.pos.push(...wp[i]);
        this.nor.push(...n);
        this.uv.push(...uvs[i]);
        const k = shade(f.p[i][1]);
        this.col.push(color.r * k, color.g * k, color.b * k);
      }
    }
  }

  /** A box rotated in world space (Euler YXZ: yaw, then tilt about local x, then roll about local z), all six faces. Returns it as an obstacle. */
  orientedBox(cx: number, cy: number, cz: number, w: number, h: number, d: number, yaw: number, tilt: number, roll: number, color: THREE.Color): Solid {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, roll, 'YXZ'));
    m.setPosition(cx, cy, cz);
    this.geometry(g, m, color);
    g.dispose();
    return turnedSolid('slab', m, [w / 2, h / 2, d / 2]);
  }

  /** Appends an arbitrary geometry transformed by `matrix`, flat-coloured (optionally per-vertex shaded by `shade`). */
  geometry(geo: THREE.BufferGeometry, matrix: THREE.Matrix4, color: THREE.Color, shade?: (p: THREE.Vector3) => number): void {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(matrix);
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(matrix);
      this.pos.push(v.x, v.y, v.z);
      this.uv.push((v.x + v.z * 0.7) / WALL_TILE_METRES, v.y / WALL_TILE_METRES);
      const k = shade ? shade(v) : 1;
      this.col.push(color.r * k, color.g * k, color.b * k);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
      this.nor.push(v.x, v.y, v.z);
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
    geo.computeBoundingSphere();
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.col = [];
    return geo;
  }
}

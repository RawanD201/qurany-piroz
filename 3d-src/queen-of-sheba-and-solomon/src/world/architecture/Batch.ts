import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Obstacle } from '../../controls/Collision';

/**
 * Collects simple shapes (boxes, cylinders, quads) for one material and merges
 * them into a single non-indexed geometry. UVs are computed from positions in
 * metres (`tile` metres per texture repeat), so masonry and floor textures keep
 * one scale across walls of any size. Every part carries a vertex colour tint.
 * What is built is also remembered as a solid thing (`solids`, local to the place),
 * so that nobody and no camera passes through anything that is drawn.
 */
export class Batch {
  readonly solids: Obstacle[] = [];
  private readonly parts: THREE.BufferGeometry[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();

  constructor(
    readonly name: string,
    /** Metres per texture repeat for planar UVs (0 keeps the shape's own UVs). */
    private readonly tile = 4,
    /** False for what lies flat on something else: water, panes, painted friezes. */
    private readonly solid = true,
  ) {}

  get count(): number {
    return this.parts.length;
  }

  /** Axis-aligned box given by min/max corners (local to the place). */
  boxMinMax(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tint: THREE.ColorRepresentation = 0xffffff): void {
    this.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 0, tint);
  }

  /** Box centred at (x, y, z), size (w, h, d), rotated by `rotY` about its centre. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, rotY = 0, tint: THREE.ColorRepresentation = 0xffffff): void {
    if (w <= 0 || h <= 0 || d <= 0) return;
    if (this.solid) this.solids.push({ kind: 'rect', x, z, hw: w / 2, hd: d / 2, rot: rotY, y0: y - h / 2, y1: y + h / 2 });
    const g = new THREE.BoxGeometry(w, h, d);
    this.add(g, x, y, z, rotY, tint);
  }

  /** Four boxes around an opening: the outer corners, and the width of the sides. */
  frame(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, side: number, tint: THREE.ColorRepresentation = 0xffffff): void {
    this.boxMinMax(x0, y0, z0, x1, y1, z0 + side, tint);
    this.boxMinMax(x0, y0, z1 - side, x1, y1, z1, tint);
    this.boxMinMax(x0, y0, z0 + side, x0 + side, y1, z1 - side, tint);
    this.boxMinMax(x1 - side, y0, z0 + side, x1, y1, z1 - side, tint);
  }

  /** Vertical cylinder (or prism) standing on y0. */
  cylinder(x: number, y0: number, z: number, rTop: number, rBottom: number, h: number, segments = 12, tint: THREE.ColorRepresentation = 0xffffff, rotY = 0): void {
    if (this.solid) this.solids.push({ kind: 'circle', x, z, r: Math.max(rTop, rBottom), y0, y1: y0 + h });
    const g = new THREE.CylinderGeometry(rTop, rBottom, h, segments, 1, false);
    this.add(g, x, y0 + h / 2, z, rotY, tint);
  }

  /** Horizontal cylinder along x (e.g. a volute of a capital), centred at (x, y, z). */
  cylinderX(x: number, y: number, z: number, r: number, length: number, segments = 10, tint: THREE.ColorRepresentation = 0xffffff, rotY = 0): void {
    const g = new THREE.CylinderGeometry(r, r, length, segments);
    g.rotateZ(Math.PI / 2);
    this.geometry(g, x, y, z, rotY, tint);
  }

  sphere(x: number, y: number, z: number, r: number, tint: THREE.ColorRepresentation = 0xffffff, sx = 1, sy = 1, sz = 1): void {
    const g = new THREE.SphereGeometry(r, 12, 8);
    g.scale(sx, sy, sz);
    this.geometry(g, x, y, z, 0, tint);
  }

  /** Any geometry, transformed by position / rotation / scale. */
  geometry(g: THREE.BufferGeometry, x: number, y: number, z: number, rotY = 0, tint: THREE.ColorRepresentation = 0xffffff, scale = 1, rotX = 0, rotZ = 0): void {
    this.add(g, x, y, z, rotY, tint, scale, rotX, rotZ);
    const last = this.parts[this.parts.length - 1];
    last.computeBoundingBox();
    const { min, max } = last.boundingBox as THREE.Box3;
    if (this.solid) this.solids.push({ kind: 'rect', x: (min.x + max.x) / 2, z: (min.z + max.z) / 2, hw: (max.x - min.x) / 2, hd: (max.z - min.z) / 2, rot: 0, y0: min.y, y1: max.y });
  }

  /**
   * A vertical quad (both faces) from (x0, z0) to (x1, z1), between heights
   * y0 and y1, with UVs: u along the quad in units of `uPerMetre`, v 0..1.
   * Used for carved friezes.
   */
  band(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, uPerMetre: number, tint: THREE.ColorRepresentation = 0xffffff): void {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const g = new THREE.PlaneGeometry(len, y1 - y0);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len * uPerMetre);
    g.userData.keepUV = true;
    const yaw = Math.atan2(-(z1 - z0), x1 - x0);
    this.add(g, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, yaw, tint);
  }

  private add(src: THREE.BufferGeometry, x: number, y: number, z: number, rotY: number, tint: THREE.ColorRepresentation, scale = 1, rotX = 0, rotZ = 0): void {
    let g = src.index ? src.toNonIndexed() : src;
    if (g !== src) src.dispose();
    const keepUV = Boolean(src.userData.keepUV);
    this.e.set(rotX, rotY, rotZ, 'YXZ');
    this.q.setFromEuler(this.e);
    this.v.set(x, y, z);
    this.s.set(scale, scale, scale);
    this.m.compose(this.v, this.q, this.s);
    g.applyMatrix4(this.m);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (this.tile > 0 && !keepUV) planarUV(g, this.tile);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const c = new THREE.Color(tint);
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    // Keep only the attributes every part shares.
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv' && name !== 'color') g.deleteAttribute(name);
    }
    g = g.index ? g.toNonIndexed() : g;
    this.parts.push(g);
  }

  /** Merges the parts. Returns null when empty. */
  build(): THREE.BufferGeometry | null {
    if (!this.parts.length) return null;
    const merged = mergeGeometries(this.parts, false);
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    if (!merged) return null;
    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    return merged;
  }

  /** Builds a mesh with the material (or null when empty). */
  mesh(material: THREE.Material, opts: { castShadow?: boolean; receiveShadow?: boolean } = {}): THREE.Mesh | null {
    const geo = this.build();
    if (!geo) return null;
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = this.name;
    mesh.castShadow = opts.castShadow ?? true;
    mesh.receiveShadow = opts.receiveShadow ?? true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    return mesh;
  }
}

/** Planar UVs in metres from the dominant normal axis (a cheap tri-planar mapping). */
export function planarUV(g: THREE.BufferGeometry, tile: number): void {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i));
    const ny = Math.abs(nor.getY(i));
    const nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    let u: number;
    let v: number;
    if (ny >= nx && ny >= nz) {
      u = x;
      v = z;
    } else if (nx >= nz) {
      u = z;
      v = y;
    } else {
      u = x;
      v = y;
    }
    uv[i * 2] = u / tile;
    uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

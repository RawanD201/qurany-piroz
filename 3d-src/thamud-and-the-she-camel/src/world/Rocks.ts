/**
 * Sandstone massifs with dwellings carved into them ("ye … hew the mountains
 * into dwellings", 7:74; "who clove the rocks in the valley", 89:9).
 *
 *   - Each massif is a (θ, height) grid built from world/rock/massifShape.ts.
 *   - Carved facades: the wall is flattened onto a recessed plane; the grid is
 *     cut away over the panel and replaced by an exact panel with the doorway,
 *     a door reveal, steps or a ledge, and mouldings (three styles).
 *   - Some dwellings can be entered: an interior room lit by baked light from
 *     the doorway and from a lamp niche (lamps glow only at night while the
 *     settlement is alive).
 *   - Other doorways end in a shallow dark recess that glows warm at night.
 *   - With env.ruin, stones fall from the facades and rubble gathers below.
 *
 * The exact facade designs are an artistic reconstruction (see content policy).
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { MASSIF_BOTTOM, WALL_FRACTION, drawnAngle, toFacadeLocal, type FacadeFrame, type MassifShape } from './rock/massifShape';
import { MASSIF_SHAPES, terrainHeight } from './terrainHeight';
import { NOISE_GLSL, ROCK_GLSL, patchSurface } from './shaders';

export interface RocksOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Depth of the door reveal (passage) behind the facade plane. */
const PASSAGE = 0.9;
/** Height of the door threshold above the facade base (two steps). */
const SILL = 0.35;
/** How far pillars, cornices and frames stand out from a facade (m). */
const CARVED = 0.45;

/** A dwelling that can be entered, in facade-local coordinates. */
export interface CarvedRoom {
  facade: FacadeFrame;
  massif: MassifShape;
  /** World floor height. */
  floorY: number;
  /** Interior rectangle (x0..x1, z0..z1), already shrunk for the bench at the back. */
  room: { x0: number; x1: number; z0: number; z1: number };
  passage: { x0: number; x1: number; z0: number; z1: number };
  /** World-space centre of the room at eye height (for markers). */
  center: Vector3;
}

// ---------------------------------------------------------------------------
// Geometry helpers (facade-local coordinates: x right, y up, z out of the rock)
// ---------------------------------------------------------------------------

class Parts {
  readonly list: BufferGeometry[] = [];

  /** Axis-aligned box with a vertex colour. */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, shade = 1): void {
    const g = new BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    this.push(g, shade);
  }

  /** Quad in a plane of constant x, y or z, facing `dir` (+1/-1 along that axis). */
  quad(axis: 'x' | 'y' | 'z', at: number, dir: 1 | -1, a0: number, a1: number, b0: number, b1: number, shade = 1): void {
    const g = new PlaneGeometry(a1 - a0, b1 - b0);
    // PlaneGeometry lies in XY facing +Z; (a, b) map onto the two remaining axes.
    const ca = (a0 + a1) / 2;
    const cb = (b0 + b1) / 2;
    const m = new Matrix4();
    if (axis === 'z') {
      if (dir < 0) m.makeRotationY(Math.PI);
      g.applyMatrix4(m);
      g.translate(ca, cb, at);
    } else if (axis === 'x') {
      // a → z, b → y
      m.makeRotationY(dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      g.applyMatrix4(m);
      g.translate(at, cb, ca);
    } else {
      // a → x, b → z
      m.makeRotationX(dir > 0 ? -Math.PI / 2 : Math.PI / 2);
      g.applyMatrix4(m);
      g.translate(ca, at, cb);
    }
    this.push(g, shade);
  }

  private push(g: BufferGeometry, shade: number): void {
    g.deleteAttribute('uv');
    const n = g.getAttribute('position').count;
    const c = new Float32Array(n * 3).fill(shade);
    g.setAttribute('color', new BufferAttribute(c, 3));
    this.list.push(g.index ? g.toNonIndexed() : g);
  }

  merge(m: Matrix4): BufferGeometry | null {
    if (!this.list.length) return null;
    const g = mergeGeometries(this.list);
    for (const p of this.list) p.dispose();
    this.list.length = 0;
    if (!g) return null;
    g.applyMatrix4(m);
    return g;
  }
}

function facadeMatrix(f: FacadeFrame): Matrix4 {
  return new Matrix4().makeBasis(new Vector3(f.tx, 0, f.tz), new Vector3(0, 1, 0), new Vector3(f.nx, 0, f.nz)).setPosition(f.footX, f.base, f.footZ);
}

/** Vertical extent of the cut (and of the panel, before margins) in facade-local y. */
function cutRange(f: FacadeFrame): [number, number] {
  return [f.def.level > 0 ? -0.6 : -2, f.def.height];
}

// ---------------------------------------------------------------------------
// Massif grid
// ---------------------------------------------------------------------------

function buildMassifGeometry(shape: MassifShape, cell: number): BufferGeometry {
  const def = shape.def;
  let perimeter = 0;
  const S = 96;
  for (let i = 0; i < S; i++) {
    const a0 = (i / S) * Math.PI * 2;
    const a1 = ((i + 1) / S) * Math.PI * 2;
    const r0 = shape.footprint(a0);
    const r1 = shape.footprint(a1);
    perimeter += Math.hypot(r1 * Math.cos(a1) - r0 * Math.cos(a0), r1 * Math.sin(a1) - r0 * Math.sin(a0));
  }
  const nT = Math.max(48, Math.min(560, Math.round(perimeter / cell)));
  const H = def.height;
  const nW = Math.max(8, Math.ceil((H * WALL_FRACTION - MASSIF_BOTTOM) / (cell * 0.75)));
  const rimR = def.radius * Math.max(def.squash[0], def.squash[1]);
  const nC = Math.max(4, Math.min(34, Math.ceil(rimR / (cell * 2.2))));
  const rows = nW + 1 + nC; // wall rows (0..nW), cap rings (1..nC); plus one apex vertex

  const pos = new Float32Array((rows * nT + 1) * 3);
  const col = new Float32Array((rows * nT + 1) * 3);
  const hw = new Float32Array(nT);
  for (let i = 0; i < nT; i++) hw[i] = shape.wallHeight((i / nT) * Math.PI * 2);
  let v = 0;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < nT; i++) {
      const th = (i / nT) * Math.PI * 2;
      const Hw = hw[i];
      let r: number;
      let y: number;
      if (j <= nW) {
        y = MASSIF_BOTTOM + ((Hw - MASSIF_BOTTOM) * j) / nW;
        r = shape.radiusAt(th, y);
      } else {
        const k = j - nW;
        const q = 1 - k / (nC + 1);
        r = shape.radiusAt(th, Hw) * Math.pow(q, 0.85);
        y = shape.topHeight(th, q);
      }
      pos[v * 3] = shape.cx + r * Math.cos(th);
      pos[v * 3 + 1] = y;
      pos[v * 3 + 2] = shape.cz + r * Math.sin(th);
      const shade = 0.86 + 0.14 * smoothstep(-1, 5, y);
      col[v * 3] = shade;
      col[v * 3 + 1] = shade;
      col[v * 3 + 2] = shade;
      v++;
    }
  }
  const apex = v;
  pos[apex * 3] = shape.cx;
  let apexY = 0;
  for (let i = 0; i < nT; i++) apexY += shape.topHeight((i / nT) * Math.PI * 2, 0);
  pos[apex * 3 + 1] = apexY / nT;
  pos[apex * 3 + 2] = shape.cz;
  col[apex * 3] = col[apex * 3 + 1] = col[apex * 3 + 2] = 1;

  const idx: number[] = [];
  const loc: [number, number, number] = [0, 0, 0];
  const cuts = shape.facades.map((f) => ({ f, range: cutRange(f) }));
  const inCut = (a: number, b: number, c: number, d: number): boolean => {
    if (!cuts.length) return false;
    const x = (pos[a * 3] + pos[b * 3] + pos[c * 3] + pos[d * 3]) / 4;
    const y = (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1] + pos[d * 3 + 1]) / 4;
    const z = (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2] + pos[d * 3 + 2]) / 4;
    for (const { f, range } of cuts) {
      toFacadeLocal(f, x, y, z, loc);
      if (Math.abs(loc[0]) < f.def.width / 2 && loc[1] > range[0] && loc[1] < range[1] && Math.abs(loc[2]) < 1.2) return true;
    }
    return false;
  };
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < nT; i++) {
      const a = j * nT + i;
      const b = j * nT + ((i + 1) % nT);
      const c = (j + 1) * nT + i;
      const d = (j + 1) * nT + ((i + 1) % nT);
      if (inCut(a, b, c, d)) continue;
      // Outward-facing winding (counter-clockwise seen from outside).
      idx.push(a, c, b, b, c, d);
    }
  }
  const last = (rows - 1) * nT;
  for (let i = 0; i < nT; i++) idx.push(last + i, apex, last + ((i + 1) % nT));

  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('color', new BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------------------
// Facades
// ---------------------------------------------------------------------------

/** How far the panel reaches into the rock around it. */
const facadeMargin = (cell: number): number => Math.min(1.6, cell * 0.8);

function buildFacade(f: FacadeFrame, cell: number, parts: Parts, recessBacks: Parts): void {
  const d = f.def;
  const W = d.width;
  const H = d.height;
  const dw = d.door.w;
  const top = SILL + d.door.h;
  const [cy0, cy1] = cutRange(f);
  const margin = facadeMargin(cell);
  const wp = W / 2 + margin;
  const y0 = cy0 - margin;
  const y1 = cy1 + margin * 0.8;
  const zp = 0.025;
  const dark = 0.12;

  // Panel with the doorway hole.
  parts.quad('z', zp, 1, -wp, -dw / 2, y0, y1);
  parts.quad('z', zp, 1, dw / 2, wp, y0, y1);
  parts.quad('z', zp, 1, -dw / 2, dw / 2, top, y1);
  parts.quad('z', zp, 1, -dw / 2, dw / 2, y0, SILL);

  // Door reveal.
  const depth = PASSAGE;
  parts.quad('x', -dw / 2, 1, -depth, zp, SILL, top, 0.8);
  parts.quad('x', dw / 2, -1, -depth, zp, SILL, top, 0.8);
  parts.quad('y', top, -1, -dw / 2, dw / 2, -depth, zp, 0.7);
  parts.quad('y', SILL, 1, -dw / 2, dw / 2, -depth, zp, 0.9);
  if (!d.room) {
    // Shallow recess: the back glows at night.
    recessBacks.quad('z', -depth, 1, -dw / 2, dw / 2, SILL, top);
  }

  // Architrave around the door.
  const t = 0.3;
  parts.box(-dw / 2 - t, -dw / 2, SILL, top + t, 0, 0.1);
  parts.box(dw / 2, dw / 2 + t, SILL, top + t, 0, 0.1);
  parts.box(-dw / 2 - t, dw / 2 + t, top, top + t, 0, 0.1);

  if (d.level > 0) {
    // A carved ledge below an upper dwelling.
    parts.box(-W / 2 + 0.3, W / 2 - 0.3, -0.45, 0, 0, 0.9);
    parts.box(-dw / 2 - 0.4, dw / 2 + 0.4, 0, SILL, 0, 0.45);
  } else {
    // Two steps up to the threshold.
    parts.box(-dw / 2 - 0.6, dw / 2 + 0.6, -0.6, 0.17, 0, 0.95);
    parts.box(-dw / 2 - 0.4, dw / 2 + 0.4, -0.6, SILL, 0, 0.48);
  }

  if (d.style === 0) {
    const ph = H * 0.8;
    for (const s of [-1, 1]) {
      const cx = s * (W / 2 - 0.55);
      parts.box(cx - 0.3, cx + 0.3, 0, ph - 0.3, 0, 0.2);
      parts.box(cx - 0.42, cx + 0.42, ph - 0.3, ph, 0, 0.3);
      parts.box(cx - 0.38, cx + 0.38, 0, 0.35, 0, 0.26);
    }
    parts.box(-W / 2 + 0.15, W / 2 - 0.15, ph, ph + 0.55, 0, 0.25);
    parts.box(-W / 2, W / 2, ph + 0.55, ph + 0.8, 0, 0.42);
    // Framed attic panel.
    const ax = W / 3;
    const a0 = Math.min(H - 1.2, ph + 1.2);
    const a1 = Math.min(H - 0.15, a0 + 1.1);
    parts.box(-ax, ax, a0, a0 + 0.14, 0, 0.08);
    parts.box(-ax, ax, a1 - 0.14, a1, 0, 0.08);
    parts.box(-ax, -ax + 0.14, a0, a1, 0, 0.08);
    parts.box(ax - 0.14, ax, a0, a1, 0, 0.08);
  } else if (d.style === 1) {
    parts.box(-dw / 2 - 0.6, dw / 2 + 0.6, top + t, top + t + 0.45, 0, 0.3);
    const wy = top + t + 1.0;
    if (wy + 1.0 < H - 0.6) {
      parts.box(-0.55, 0.55, wy - 0.15, wy, 0, 0.1);
      parts.box(-0.55, 0.55, wy + 0.8, wy + 0.95, 0, 0.1);
      parts.box(-0.55, -0.4, wy, wy + 0.8, 0, 0.1);
      parts.box(0.4, 0.55, wy, wy + 0.8, 0, 0.1);
      parts.quad('z', zp + 0.01, 1, -0.4, 0.4, wy, wy + 0.8, dark);
    }
    parts.box(-W / 2 + 0.2, W / 2 - 0.2, H * 0.86, H * 0.86 + 0.3, 0, 0.2);
  } else {
    const ph = H * 0.62;
    const xs = [-(W / 2 - 0.5), -(dw / 2 + 1.0), dw / 2 + 1.0, W / 2 - 0.5];
    for (const cx of xs) {
      parts.box(cx - 0.28, cx + 0.28, 0, ph - 0.28, 0, 0.22);
      parts.box(cx - 0.4, cx + 0.4, ph - 0.28, ph, 0, 0.32);
      parts.box(cx - 0.36, cx + 0.36, 0, 0.4, 0, 0.27);
    }
    parts.box(-W / 2 + 0.1, W / 2 - 0.1, ph, ph + 0.5, 0, 0.26);
    // Dentil frieze.
    for (let x = -W / 2 + 0.4; x <= W / 2 - 0.4; x += 0.45) parts.box(x - 0.1, x + 0.1, ph + 0.5, ph + 0.75, 0, 0.18);
    parts.box(-W / 2, W / 2, ph + 0.75, ph + 1.0, 0, 0.45);
    // Upper tier: a smaller frame with a window.
    const uy0 = ph + 1.4;
    const uy1 = Math.min(H - 0.9, uy0 + 3.4);
    const ux = W * 0.22;
    parts.box(-ux - 0.25, -ux, uy0, uy1, 0, 0.16);
    parts.box(ux, ux + 0.25, uy0, uy1, 0, 0.16);
    parts.box(-ux - 0.25, ux + 0.25, uy1, uy1 + 0.3, 0, 0.22);
    const wy = (uy0 + uy1) / 2 - 0.5;
    parts.box(-0.5, 0.5, wy - 0.12, wy, 0, 0.1);
    parts.quad('z', zp + 0.01, 1, -0.38, 0.38, wy, wy + 1.0, dark);
    parts.box(-W / 2 + 0.3, W / 2 - 0.3, H - 0.6, H - 0.35, 0, 0.3);
  }
}

// ---------------------------------------------------------------------------
// Interior rooms (baked light)
// ---------------------------------------------------------------------------

interface RoomBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
}

function buildRoomGeometry(f: FacadeFrame): BufferGeometry {
  const r = f.def.room!;
  const dw = f.def.door.w;
  const dh = f.def.door.h;
  const B: RoomBox = { x0: -r.w / 2, x1: r.w / 2, y0: SILL, y1: SILL + r.h, z0: -PASSAGE - r.d, z1: -PASSAGE };
  const door = new Vector3(0, SILL + dh * 0.55, -PASSAGE);
  const lamp = new Vector3(B.x0 + 0.35, SILL + 1.5, B.z0 + r.d * 0.45);
  const pos: number[] = [];
  const nor: number[] = [];
  const day: number[] = [];
  const lmp: number[] = [];
  const shade: number[] = [];
  const step = 0.45;

  const bake = (p: Vector3, n: Vector3, s: number) => {
    // Distance to each wall plane → soft corner darkening.
    const dists = [p.x - B.x0, B.x1 - p.x, p.y - B.y0, B.y1 - p.y, p.z - B.z0, B.z1 - p.z];
    let ao = 1;
    for (const dd of dists) if (dd > 0.02) ao *= 0.62 + 0.38 * smoothstep(0, 0.9, dd);
    const v = door.clone().sub(p);
    const dist = Math.max(0.3, v.length());
    v.divideScalar(dist);
    const facing = Math.max(0, n.dot(v));
    const fromDoor = Math.max(0, -v.z);
    const dayL = (facing * (0.3 + 0.7 * fromDoor) * dw * dh) / (dist * dist + 1.4) + 0.09;
    const l = lamp.clone().sub(p);
    const ld = Math.max(0.25, l.length());
    const lampL = (Math.max(0, n.dot(l.divideScalar(ld))) * 1.6) / (1 + ld * ld * 0.22) + 0.06;
    day.push(dayL * ao);
    lmp.push(lampL * ao);
    shade.push(s);
  };

  // Grid-subdivided face. `axis`: constant coordinate, `dir`: normal sign.
  const face = (axis: 'x' | 'y' | 'z', at: number, dir: 1 | -1, a0: number, a1: number, b0: number, b1: number, s = 1) => {
    const na = Math.max(1, Math.round((a1 - a0) / step));
    const nb = Math.max(1, Math.round((b1 - b0) / step));
    const n = new Vector3(axis === 'x' ? dir : 0, axis === 'y' ? dir : 0, axis === 'z' ? dir : 0);
    const P = (a: number, b: number): Vector3 =>
      axis === 'x' ? new Vector3(at, b, a) : axis === 'y' ? new Vector3(a, at, b) : new Vector3(a, b, at);
    for (let i = 0; i < na; i++) {
      for (let j = 0; j < nb; j++) {
        const aa0 = a0 + ((a1 - a0) * i) / na;
        const aa1 = a0 + ((a1 - a0) * (i + 1)) / na;
        const bb0 = b0 + ((b1 - b0) * j) / nb;
        const bb1 = b0 + ((b1 - b0) * (j + 1)) / nb;
        const p00 = P(aa0, bb0);
        const p10 = P(aa1, bb0);
        const p01 = P(aa0, bb1);
        const p11 = P(aa1, bb1);
        // Winding so that the face points along n.
        const tri = (p: Vector3, q: Vector3, w: Vector3) => {
          const e = q.clone().sub(p).cross(w.clone().sub(p));
          const ordered = e.dot(n) >= 0 ? [p, q, w] : [p, w, q];
          for (const o of ordered) {
            pos.push(o.x, o.y, o.z);
            nor.push(n.x, n.y, n.z);
            bake(o, n, s);
          }
        };
        tri(p00, p10, p11);
        tri(p00, p11, p01);
      }
    }
  };

  face('y', B.y0, 1, B.x0, B.x1, B.z0, B.z1, 0.9);
  face('y', B.y1, -1, B.x0, B.x1, B.z0, B.z1, 0.85);
  face('z', B.z0, 1, B.x0, B.x1, B.y0, B.y1);
  face('x', B.x0, 1, B.z0, B.z1, B.y0, B.y1);
  face('x', B.x1, -1, B.z0, B.z1, B.y0, B.y1);
  // Front wall around the doorway (three pieces so the opening is exact).
  face('z', B.z1, -1, B.x0, -dw / 2, B.y0, B.y1);
  face('z', B.z1, -1, dw / 2, B.x1, B.y0, B.y1);
  face('z', B.z1, -1, -dw / 2, dw / 2, SILL + dh, B.y1);
  // A bench carved along the back wall and a low shelf on the right.
  const bench = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, s: number) => {
    face('y', y1, 1, x0, x1, z0, z1, s);
    face('z', z1, 1, x0, x1, y0, y1, s);
    face('x', x0, -1, z0, z1, y0, y1, s);
    face('x', x1, 1, z0, z1, y0, y1, s);
  };
  bench(B.x0 + 0.3, B.x1 - 0.3, B.y0, B.y0 + 0.45, B.z0, B.z0 + 0.65, 0.95);
  bench(B.x1 - 0.5, B.x1, B.y0 + 1.1, B.y0 + 1.25, B.z0 + 1.2, B.z1 - 1.0, 0.9);
  // The lamp niche's sill.
  bench(B.x0, B.x0 + 0.35, lamp.y - 0.35, lamp.y - 0.25, lamp.z - 0.3, lamp.z + 0.3, 0.8);
  // Two clay jars beside the bench (darker, redder).
  const jar = (cx: number, cz: number, hgt: number, rad: number) => {
    const sides = 8;
    for (let k = 0; k < sides; k++) {
      const a0 = (k / sides) * Math.PI * 2;
      const a1 = ((k + 1) / sides) * Math.PI * 2;
      const prof: Array<[number, number]> = [[rad * 0.6, 0], [rad, hgt * 0.35], [rad * 0.85, hgt * 0.8], [rad * 0.45, hgt]];
      for (let m = 0; m < prof.length - 1; m++) {
        const [ra, ya] = prof[m];
        const [rb, yb] = prof[m + 1];
        const q = [
          new Vector3(cx + Math.cos(a0) * ra, B.y0 + ya, cz + Math.sin(a0) * ra),
          new Vector3(cx + Math.cos(a1) * ra, B.y0 + ya, cz + Math.sin(a1) * ra),
          new Vector3(cx + Math.cos(a1) * rb, B.y0 + yb, cz + Math.sin(a1) * rb),
          new Vector3(cx + Math.cos(a0) * rb, B.y0 + yb, cz + Math.sin(a0) * rb),
        ];
        const am = (a0 + a1) / 2;
        const n = new Vector3(Math.cos(am), (ra - rb) / Math.max(0.01, yb - ya) * 0.6, Math.sin(am)).normalize();
        for (const o of [q[0], q[2], q[1], q[0], q[3], q[2]]) {
          pos.push(o.x, o.y, o.z);
          nor.push(n.x, n.y, n.z);
          bake(o, n, 0.62);
        }
      }
    }
  };
  jar(B.x1 - 0.7, B.z0 + 1.1, 0.75, 0.24);
  jar(B.x1 - 1.25, B.z0 + 0.95, 0.6, 0.2);

  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('aDay', new BufferAttribute(new Float32Array(day), 1));
  g.setAttribute('aLamp', new BufferAttribute(new Float32Array(lmp), 1));
  g.setAttribute('aShade', new BufferAttribute(new Float32Array(shade), 1));
  g.applyMatrix4(facadeMatrix(f));
  g.computeBoundingSphere();
  return g;
}

const INTERIOR_VERT = /* glsl */ `
attribute float aDay;
attribute float aLamp;
attribute float aShade;
varying float vDay;
varying float vLamp;
varying float vShade;
varying vec3 vWp;
varying vec3 vN;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWp = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vDay = aDay;
  vLamp = aLamp;
  vShade = aShade;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const INTERIOR_FRAG = /* glsl */ `
uniform float uDaylight;
uniform vec3 uSunColor;
uniform float uLamp;
uniform float uFlash;
uniform float uDust;
varying float vDay;
varying float vLamp;
varying float vShade;
varying vec3 vWp;
varying vec3 vN;
#include <fog_pars_fragment>
${NOISE_GLSL}
${ROCK_GLSL}
void main() {
  float h;
  vec3 alb = th_rock(vWp, normalize(vN), h);
  alb *= vShade;
  if (vShade < 0.7) alb = mix(alb, th_srgb(vec3(0.55, 0.3, 0.2)), 0.6);
  vec3 sky = mix(vec3(0.75, 0.8, 0.9), uSunColor, 0.5);
  vec3 dayL = sky * vDay * (0.08 + 2.6 * uDaylight);
  vec3 lampL = vec3(1.0, 0.6, 0.28) * vLamp * uLamp * 2.4;
  vec3 col = alb * (dayL + lampL + 0.01) + alb * uFlash * 0.25;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

// ---------------------------------------------------------------------------
// Module
// ---------------------------------------------------------------------------

interface FallingStone {
  x: number;
  z: number;
  y0: number;
  y1: number;
  delay: number;
  scale: number;
  spin: Vector3;
}

export class Rocks implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  readonly rooms: CarvedRoom[] = [];
  /** Massifs inside or near the walkable area (collision, occlusion). */
  readonly near: MassifShape[];

  private readonly rockMat: MeshStandardMaterial;
  /** Same shading as rockMat, pulled slightly toward the camera (panels overlay the cut rock). */
  private readonly facadeMat: MeshStandardMaterial;
  private readonly extraMats: MeshBasicMaterial[] = [];
  private readonly interiorMat: ShaderMaterial;
  private readonly glowMat: MeshBasicMaterial;
  private readonly proxyMat: MeshBasicMaterial;
  private readonly geometries: BufferGeometry[] = [];
  /** What stands before the rock and in its rooms: carved ledges, shelves, jars, and the stones that lie there after the event. */
  readonly obstacles: Obstacle[] = [];
  /** Edge length of the rock's mesh: between its corners it lies a little off the true shape. */
  private readonly cell: number;
  private readonly rubble: InstancedMesh;
  private readonly falling: InstancedMesh;
  private readonly stones: FallingStone[] = [];
  private readonly rubbleScale: number[] = [];
  private readonly rubbleMat: Matrix4[] = [];
  private lastRuin = -1;
  private readonly dummy = new Object3D();
  private readonly tmpQ = new Quaternion();
  private readonly glowColor = new Color();
  private readonly loc: [number, number, number] = [0, 0, 0];

  constructor(opts: RocksOptions) {
    this.object.name = 'rocks';
    this.cell = opts.quality.rockCell;
    const q = opts.quality;
    const U = opts.uniforms;

    this.rockMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 });
    patchSurface(this.rockMat, {
      uniforms: U,
      key: 'th-rock',
      functions: ROCK_GLSL,
      albedo: 'float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.9,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
    });
    this.facadeMat = new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.93,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    });
    patchSurface(this.facadeMat, {
      uniforms: U,
      key: 'th-rock',
      functions: ROCK_GLSL,
      albedo: 'float hh; thAlbedo = th_rock(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.9,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
    });

    this.interiorMat = new ShaderMaterial({
      vertexShader: INTERIOR_VERT,
      fragmentShader: INTERIOR_FRAG,
      defines: { DETAIL_OCTAVES: q.detailOctaves },
      uniforms: UniformsUtils.merge([
        UniformsLib.fog,
        { uLamp: { value: 0 } },
      ]),
      fog: true,
    });
    this.interiorMat.uniforms.uDaylight = U.uDaylight;
    this.interiorMat.uniforms.uSunColor = U.uSunColor;
    this.interiorMat.uniforms.uFlash = U.uFlash;
    this.interiorMat.uniforms.uDust = U.uDust;

    this.glowMat = new MeshBasicMaterial({ color: 0x050302 });
    this.proxyMat = new MeshBasicMaterial({ visible: false });

    this.near = MASSIF_SHAPES.filter((s) => s.def.tier === 'near');
    const rand = mulberry32(9071);

    const facadeParts = new Parts();
    const recessParts = new Parts();
    const facadeGeos: BufferGeometry[] = [];
    const recessGeos: BufferGeometry[] = [];

    for (const shape of MASSIF_SHAPES) {
      const cell = shape.def.tier === 'far' ? q.rockCell * 3.2 : q.rockCell;
      const g = buildMassifGeometry(shape, cell);
      this.geometries.push(g);
      const mesh = new Mesh(g, this.rockMat);
      mesh.name = `massif-${shape.def.id}`;
      mesh.castShadow = shape.def.tier === 'near' && q.shadows;
      mesh.receiveShadow = q.shadows;
      this.object.add(mesh);

      const facadeProxies: Object3D[] = [];
      for (const f of shape.facades) {
        buildFacade(f, cell, facadeParts, recessParts);
        const m = facadeMatrix(f);
        const fg = facadeParts.merge(m);
        if (fg) facadeGeos.push(fg);
        const rg = recessParts.merge(m);
        if (rg) recessGeos.push(rg);

        const proxy = new Mesh(new BoxGeometry(f.def.width, f.def.height, 2.2), this.proxyMat);
        proxy.geometry.translate(0, f.def.height / 2, 0.3);
        proxy.applyMatrix4(m);
        proxy.updateMatrixWorld(true);
        this.geometries.push(proxy.geometry);
        this.object.add(proxy);
        facadeProxies.push(proxy);

        if (f.def.room) this.addRoom(shape, f);
        this.addRubble(f, rand);
        // The ledge under an upper dwelling, and the sill of its door.
        if (f.def.level > 0) this.addSolid(f, 0, f.def.width / 2 - 0.3, 0, 0.9, f.base - 0.45, f.base + SILL);
        else {
          // The panel beside the doorway, which stands free where two carvings meet, and the feet of the pillars.
          const [W, door, style] = [f.def.width / 2, f.def.door.w / 2, f.def.style];
          const [half, high] = [(W + facadeMargin(cell) - door) / 2, f.base + f.def.height + facadeMargin(cell)];
          for (const side of [-1, 1]) this.addSolid(f, side * (door + half), half, -0.3, 0.1, f.base - 2, high);
          const pillars = style === 0 ? [W - 0.55] : style === 2 ? [door + 1, W - 0.5] : [];
          for (const x of pillars) for (const side of [-1, 1]) this.addSolid(f, side * x, 0.38, 0, 0.27, f.base - 0.5, f.base + f.def.height * 0.62);
        }
      }

      if (shape.def.tier === 'near') {
        // Pick proxy for the rock itself: a cylinder inside the walls (behind the facades).
        let minR = Infinity;
        for (let i = 0; i < 48; i++) minR = Math.min(minR, shape.radiusAt((i / 48) * Math.PI * 2, 4));
        const cyl = new Mesh(new CylinderGeometry(minR * 0.82, minR * 0.82, shape.def.height * 0.9, 20), this.proxyMat);
        cyl.position.set(shape.cx, shape.def.height * 0.45, shape.cz);
        cyl.updateMatrixWorld(true);
        this.geometries.push(cyl.geometry);
        this.object.add(cyl);
        if (shape.facades.length) {
          const grand = shape.facades.find((f) => f.def.style === 2) ?? shape.facades[0];
          this.interactables.push({
            id: 'dwellings',
            targets: facadeProxies,
            maxDistance: 160,
            isAvailable: () => true,
            anchor: (out) => {
              out.set(grand.footX + grand.nx * 1.5, grand.base + SILL + grand.def.door.h + 1.2, grand.footZ + grand.nz * 1.5);
              return true;
            },
          });
          this.interactables.push({ id: 'rocks', targets: [cyl], maxDistance: 260, isAvailable: () => true });
        } else {
          this.interactables.push({
            id: 'rocks',
            targets: [cyl],
            maxDistance: 260,
            isAvailable: () => true,
            anchor:
              shape.def.id === 'r1'
                ? (out) => {
                    out.set(shape.cx + 4, shape.def.height * 0.55, shape.cz + shape.footprint(Math.PI / 2) + 4);
                    return true;
                  }
                : undefined,
          });
        }
      }
    }

    const facades = mergeGeometries(facadeGeos);
    for (const g of facadeGeos) g.dispose();
    if (facades) {
      facades.computeBoundingSphere();
      this.geometries.push(facades);
      const fm = new Mesh(facades, this.facadeMat);
      fm.name = 'facades';
      fm.castShadow = q.shadows;
      fm.receiveShadow = q.shadows;
      this.object.add(fm);
    }
    const recesses = mergeGeometries(recessGeos);
    for (const g of recessGeos) g.dispose();
    if (recesses) {
      this.geometries.push(recesses);
      const rm = new Mesh(recesses, this.glowMat);
      rm.name = 'recess-glow';
      this.object.add(rm);
    }

    // Rubble and falling stones (shared rock geometry).
    const stoneGeo = new IcosahedronGeometry(1, 1);
    stoneGeo.deleteAttribute('uv');
    {
      const p = stoneGeo.getAttribute('position');
      const r2 = mulberry32(55);
      for (let i = 0; i < p.count; i++) {
        const k = 0.75 + r2() * 0.45;
        p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.8, p.getZ(i) * k);
      }
      stoneGeo.computeVertexNormals();
      const c = new Float32Array(p.count * 3).fill(0.92);
      stoneGeo.setAttribute('color', new BufferAttribute(c, 3));
    }
    this.geometries.push(stoneGeo);
    this.rubble = new InstancedMesh(stoneGeo, this.rockMat, Math.max(1, this.rubbleMat.length));
    this.rubble.instanceMatrix.setUsage(DynamicDrawUsage);
    this.rubble.castShadow = q.shadows;
    this.rubble.receiveShadow = q.shadows;
    this.rubble.count = 0;
    this.object.add(this.rubble);
    this.falling = new InstancedMesh(stoneGeo, this.rockMat, Math.max(1, this.stones.length));
    this.falling.instanceMatrix.setUsage(DynamicDrawUsage);
    this.falling.castShadow = q.shadows;
    this.falling.count = 0;
    this.falling.frustumCulled = false;
    this.object.add(this.falling);
  }

  private addRoom(shape: MassifShape, f: FacadeFrame): void {
    const r = f.def.room!;
    const g = buildRoomGeometry(f);
    this.geometries.push(g);
    const mesh = new Mesh(g, this.interiorMat);
    mesh.name = 'room';
    this.object.add(mesh);
    const dw = f.def.door.w;
    const room = {
      facade: f,
      massif: shape,
      floorY: f.base + SILL,
      room: { x0: -r.w / 2, x1: r.w / 2, z0: -PASSAGE - r.d + 0.65, z1: -PASSAGE },
      passage: { x0: -dw / 2, x1: dw / 2, z0: -PASSAGE - 0.05, z1: 2.5 },
      center: new Vector3(f.footX - f.nx * (PASSAGE + r.d / 2), f.base + SILL + 1.6, f.footZ - f.nz * (PASSAGE + r.d / 2)),
    };
    this.rooms.push(room);
    // The shelf on the right, the sill under the lamp, and the two jars (see buildRoomGeometry).
    const { floorY } = room;
    const back = -PASSAGE - r.d;
    this.addSolid(f, r.w / 2 - 0.25, 0.25, back + 1.2, -PASSAGE - 1, floorY + 1.1, floorY + 1.25);
    const lamp = back + r.d * 0.45;
    this.addSolid(f, -r.w / 2 + 0.175, 0.175, lamp - 0.3, lamp + 0.3, floorY + 1.15, floorY + 1.25);
    this.addSolid(f, r.w / 2 - 0.7, 0.24, back + 0.86, back + 1.34, floorY, floorY + 0.75);
    this.addSolid(f, r.w / 2 - 1.25, 0.2, back + 0.75, back + 1.15, floorY, floorY + 0.6);
    const proxy = new Mesh(new BoxGeometry(r.w - 0.2, r.h - 0.2, r.d - 0.2), this.proxyMat);
    proxy.geometry.translate(0, SILL + r.h / 2, -PASSAGE - r.d / 2);
    proxy.applyMatrix4(facadeMatrix(f));
    proxy.updateMatrixWorld(true);
    // Picked from inside: the raycaster must hit back faces.
    const pm = new MeshBasicMaterial({ visible: false, side: DoubleSide });
    this.extraMats.push(pm);
    proxy.material = pm;
    this.geometries.push(proxy.geometry);
    this.object.add(proxy);
    this.interactables.push({
      id: 'room',
      targets: [proxy],
      maxDistance: 12,
      isAvailable: () => true,
      anchor: (out) => {
        out.copy(room.center);
        return true;
      },
    });
  }

  /** A box given in the facade's own measures: its middle `lx` and half width along the wall, `z0`..`z1` out of it, and world heights. */
  private addSolid(f: FacadeFrame, lx: number, halfX: number, z0: number, z1: number, from: number, top: number): void {
    const lz = (z0 + z1) / 2;
    this.obstacles.push({
      kind: 'box',
      x: f.footX + f.tx * lx + f.nx * lz,
      z: f.footZ + f.tz * lx + f.nz * lz,
      halfX,
      halfZ: (z1 - z0) / 2,
      yaw: Math.atan2(f.nx, f.nz),
      from,
      top,
    });
  }

  private addRubble(f: FacadeFrame, rand: () => number): void {
    const W = f.def.width;
    const groundY = (x: number, z: number) => terrainHeight(x, z);
    const count = 4 + Math.floor(rand() * 4);
    for (let i = 0; i < count; i++) {
      const lx = (rand() - 0.5) * W * 0.9;
      // Keep the doorway and steps clear.
      if (Math.abs(lx) < f.def.door.w / 2 + 0.9) continue;
      const lz = 0.6 + rand() * 2.4;
      const x = f.footX + f.tx * lx + f.nx * lz;
      const z = f.footZ + f.tz * lx + f.nz * lz;
      const s = 0.25 + rand() * 0.55;
      const m = new Matrix4().compose(
        new Vector3(x, groundY(x, z) + s * 0.25, z),
        new Quaternion().setFromAxisAngle(new Vector3(rand(), rand(), rand()).normalize(), rand() * 6),
        new Vector3(s, s, s),
      );
      this.rubbleMat.push(m);
      const late = rand();
      this.rubbleScale.push(late);
      this.obstacles.push({ kind: 'circle', x, z, r: s * 1.1, top: groundY(x, z) + s * 1.2, when: () => this.lastRuin > 0.4 + late * 0.4 });
    }
    // Two stones fall from high on each panel.
    for (let i = 0; i < 2; i++) {
      const lx = (rand() - 0.5) * W * 0.8;
      if (Math.abs(lx) < f.def.door.w / 2 + 0.6) continue;
      const lz = 1.2 + rand() * 2.2;
      const x = f.footX + f.tx * lx + f.nx * lz;
      const z = f.footZ + f.tz * lx + f.nz * lz;
      const s = 0.22 + rand() * 0.3;
      const stone = {
        x,
        z,
        y0: f.base + f.def.height * (0.6 + rand() * 0.35),
        y1: groundY(x, z) + s * 0.3,
        delay: rand() * 0.5,
        scale: s,
        spin: new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
      };
      this.stones.push(stone);
      this.obstacles.push({ kind: 'circle', x, z, r: s * 1.1, top: stone.y1 + s, when: () => this.lastRuin > 0.3 + stone.delay * 0.4 });
    }
  }

  // ---------------------------------------------------------------------------
  // Walking
  // ---------------------------------------------------------------------------

  /** True if a body of radius r at (x, z) would be inside rock (not in a carved space). */
  blocked(x: number, z: number, r: number): boolean {
    for (const s of this.near) {
      const dx = x - s.cx;
      const dz = z - s.cz;
      const lim = s.maxRadius + r;
      if (dx * dx + dz * dz > lim * lim) continue;
      const d = Math.hypot(dx, dz);
      const th = drawnAngle(Math.atan2(dz, dx));
      const aside = (this.cell * 0.6) / Math.max(1, d);
      if (d - r - this.cell * 0.1 < Math.max(s.radiusAt(th, 0.6), s.radiusAt(drawnAngle(th - aside), 0.6), s.radiusAt(drawnAngle(th + aside), 0.6))) {
        if (this.inCarved(x, z, r)) continue;
        return true;
      }
    }
    // Room walls (the carved space is surrounded by rock, but the massif test is
    // radial and approximate near the cut — check rooms explicitly).
    for (const room of this.rooms) {
      toFacadeLocal(room.facade, x, 0, z, this.loc);
      const lx = this.loc[0];
      const lz = this.loc[2];
      if (lz > 0.1 || lz < room.room.z0 - 3 || Math.abs(lx) > room.room.x1 + 3) continue;
      if (!this.inCarvedLocal(room, lx, lz, r)) return true;
    }
    return false;
  }

  /** True if a ball of radius r in the air would touch the rock (carved rooms and their doorways are open). */
  blockedAt(x: number, y: number, z: number, r: number): boolean {
    for (const s of this.near) {
      if (y - r > s.def.height * 1.2) continue;
      const dx = x - s.cx;
      const dz = z - s.cz;
      const lim = s.maxRadius + r + CARVED;
      if (dx * dx + dz * dz > lim * lim) continue;
      const d = Math.hypot(dx, dz);
      const th = drawnAngle(Math.atan2(dz, dx));
      const Hw = s.wallHeight(th);
      const rim = s.radiusAt(th, Hw);
      let inside = d < rim && y - r - CARVED < s.topHeight(th, Math.pow(d / rim, 1 / 0.85));
      // The wall leans and has hollows: as far to all sides as the ball and the mesh reach.
      const [up, aside] = [Math.max(r, this.cell * 0.75), this.cell / Math.max(1, d)];
      for (let k = 0; k < 9 && !inside && y - r - CARVED <= Hw; k++) {
        inside = d - r - CARVED < s.radiusAt(drawnAngle(th + ((k % 3) - 1) * aside), Math.min(y + (Math.floor(k / 3) - 1) * up, Hw));
      }
      if (inside && !this.inRoom(x, y, z, r)) return true;
    }
    return false;
  }

  /** Whether a ball is in the air of a carved room, or of its doorway. */
  private inRoom(x: number, y: number, z: number, r: number): boolean {
    for (const room of this.rooms) {
      toFacadeLocal(room.facade, x, 0, z, this.loc);
      const [lx, , lz] = this.loc;
      const { door, room: size } = room.facade.def;
      if (y - r < room.floorY - 0.1 || !this.inCarvedLocal(room, lx, lz, r)) continue;
      const doorway = lz > room.room.z1 - 0.05;
      if (y + r < room.floorY + (doorway ? door.h : size!.h)) return true;
      // Before the carved wall the air is open; higher up the rock stands forward again.
      if (lz > CARVED + r && y + r < room.facade.base + room.facade.def.height) return true;
    }
    return false;
  }

  private inCarved(x: number, z: number, r: number): boolean {
    for (const room of this.rooms) {
      toFacadeLocal(room.facade, x, 0, z, this.loc);
      if (this.inCarvedLocal(room, this.loc[0], this.loc[2], r)) return true;
    }
    return false;
  }

  private inCarvedLocal(room: CarvedRoom, lx: number, lz: number, r: number): boolean {
    const p = room.passage;
    // As far in as it takes to be clear of the wall beside the doorway.
    if (lx > p.x0 + r && lx < p.x1 - r && lz > p.z0 - r && lz < p.z1) return true;
    const q = room.room;
    return lx > q.x0 + r && lx < q.x1 - r && lz > q.z0 + r && lz < q.z1 - r;
  }

  /** Floor height of steps, ledges and rooms at (x, z), or null where the terrain applies. */
  floorAt(x: number, z: number): number | null {
    for (const s of this.near) {
      for (const f of s.facades) {
        if (f.def.level > 0) continue;
        const dx = x - f.footX;
        const dz = z - f.footZ;
        if (dx * dx + dz * dz > 120) continue;
        const lx = dx * f.tx + dz * f.tz;
        const lz = dx * f.nx + dz * f.nz;
        const dw = f.def.door.w;
        if (lz < 0 && Math.abs(lx) < (f.def.room ? f.def.room.w / 2 : dw / 2)) return f.base + SILL;
        if (lz >= 0 && lz < 0.48 && Math.abs(lx) < dw / 2 + 0.4) return f.base + SILL;
        if (lz >= 0.48 && lz < 0.95 && Math.abs(lx) < dw / 2 + 0.6) return Math.max(f.base + 0.17, terrainHeight(x, z));
      }
    }
    return null;
  }

  /** True inside a dwelling (past the passage). */
  indoors(x: number, z: number): boolean {
    for (const room of this.rooms) {
      toFacadeLocal(room.facade, x, 0, z, this.loc);
      if (this.loc[2] < -0.4 && this.loc[2] > room.room.z0 - 1 && Math.abs(this.loc[0]) < room.room.x1) return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(ctx: FrameContext): void {
    const env = ctx.env;
    // Lamps burn at night while the settlement lives, and go out with the punishment.
    const night = smoothstep(4, -8, env.sunElevation);
    const lamp = night * env.life * (1 - smoothstep(0.05, 0.3, env.blast));
    this.interiorMat.uniforms.uLamp.value = lamp;
    this.glowColor.setRGB(0.012 + 0.95 * lamp, 0.009 + 0.5 * lamp, 0.007 + 0.2 * lamp);
    this.glowMat.color.copy(this.glowColor);
    this.updateRuin(env);
  }

  private updateRuin(env: Readonly<EnvState>): void {
    const ruin = env.ruin;
    if (Math.abs(ruin - this.lastRuin) < 1e-4) return;
    this.lastRuin = ruin;
    // Rubble grows in during the second half of the collapse.
    let n = 0;
    for (let i = 0; i < this.rubbleMat.length; i++) {
      const k = smoothstep(0.35 + this.rubbleScale[i] * 0.4, 0.55 + this.rubbleScale[i] * 0.4, ruin);
      if (k <= 0.001) continue;
      this.dummy.matrix.copy(this.rubbleMat[i]);
      this.dummy.matrix.decompose(this.dummy.position, this.dummy.quaternion, this.dummy.scale);
      this.dummy.scale.multiplyScalar(k);
      this.dummy.updateMatrix();
      this.rubble.setMatrixAt(n++, this.dummy.matrix);
    }
    this.rubble.count = n;
    this.rubble.instanceMatrix.needsUpdate = true;
    // Stones fall while ruin goes 0 → 0.7, then rest.
    let m = 0;
    for (const s of this.stones) {
      const t = clamp01((ruin - s.delay * 0.4) / 0.3);
      if (t <= 0) continue;
      const fall = t * t;
      this.dummy.position.set(s.x, s.y0 + (s.y1 - s.y0) * fall, s.z);
      this.tmpQ.setFromAxisAngle(s.spin, t * 5);
      this.dummy.quaternion.copy(this.tmpQ);
      this.dummy.scale.setScalar(s.scale);
      this.dummy.updateMatrix();
      this.falling.setMatrixAt(m++, this.dummy.matrix);
    }
    this.falling.count = m;
    this.falling.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.rockMat.dispose();
    this.facadeMat.dispose();
    this.interiorMat.dispose();
    this.glowMat.dispose();
    this.proxyMat.dispose();
    for (const m of this.extraMats) m.dispose();
    this.rubble.dispose();
    this.falling.dispose();
    this.object.clear();
  }
}

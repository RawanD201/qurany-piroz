import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Solid } from '../../controls/solid/solids';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Building, cityBuildings, wallSegments } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

/**
 * The city in the valley (artistic: the Quran says only "the city", 18:19).
 * Every building has the year it was built and the year it was gone, so over
 * the centuries of the stay the old town is partly rebuilt in a later style,
 * new quarters and a wider wall appear and the old wall disappears. One merged
 * mesh; the vertex shader raises or lowers each building for the current year.
 */

const STYLE = [
  { wall: 0xb89c78, roof: 0x8c7860, trim: 0x8a7258 },
  { wall: 0xcdc2ac, roof: 0x8a4630, trim: 0xa69a84 },
  { wall: 0xd9d1c1, roof: 0x974e36, trim: 0xb2a690 },
] as const;
const DARK = 0x2a221c;

interface Piece {
  geo: THREE.BufferGeometry;
  color: number;
}

function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y + h / 2, z);
  return g;
}

function gable(w: number, d: number, rise: number, y: number): THREE.BufferGeometry {
  // A pitched roof along the longer side.
  const along = w >= d;
  const L = (along ? w : d) / 2 + 0.3;
  const S = (along ? d : w) / 2 + 0.35;
  const v: number[] = [];
  const P = (a: number, s: number, h: number) => (along ? [a, h, s] : [s, h, a]);
  // Turned the other way, the points are mirrored: the faces must follow.
  const tri = (p: number[], q: number[], r: number[]) => (along ? v.push(...p, ...q, ...r) : v.push(...p, ...r, ...q));
  const a0 = P(-L, -S, y);
  const a1 = P(L, -S, y);
  const b0 = P(-L, S, y);
  const b1 = P(L, S, y);
  const r0 = P(-L, 0, y + rise);
  const r1 = P(L, 0, y + rise);
  tri(a0, r0, a1);
  tri(a1, r0, r1);
  tri(b1, r1, b0);
  tri(b0, r1, r0);
  tri(a0, b0, r0);
  tri(a1, r1, b1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

function buildingPieces(b: Building): Piece[] {
  const st = STYLE[b.style];
  const out: Piece[] = [];
  if (b.kind === 'wall') {
    out.push({ geo: box(b.w, b.h, b.d, 0, 0, 0), color: st.wall });
    for (let k = -1; k <= 1; k += 2) out.push({ geo: box(b.w * 0.18, 0.7, b.d * 1.05, k * b.w * 0.25, b.h, 0), color: st.trim });
    return out;
  }
  if (b.kind === 'tower') {
    out.push({ geo: box(b.w, b.h, b.d, 0, 0, 0), color: st.wall });
    out.push({ geo: box(b.w * 1.12, 0.6, b.d * 1.12, 0, b.h, 0), color: st.trim });
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) out.push({ geo: box(b.w * 0.24, 0.9, b.d * 0.24, (x * b.w) / 2.6, b.h + 0.6, (z * b.d) / 2.6), color: st.trim });
    out.push({ geo: box(0.9, 1.4, 0.12, 0, b.h * 0.62, -b.d / 2 - 0.02), color: DARK });
    return out;
  }
  const bodyH = b.kind === 'hall' || b.kind === 'colonnade' ? b.h * 0.85 : b.h;
  out.push({ geo: box(b.w, bodyH, b.d, 0, 0, 0), color: st.wall });
  if (b.roof === 'gable') out.push({ geo: gable(b.w, b.d, Math.min(b.w, b.d) * 0.28, bodyH), color: st.roof });
  else {
    out.push({ geo: box(b.w + 0.25, 0.35, b.d + 0.25, 0, bodyH, 0), color: st.trim });
    out.push({ geo: box(b.w - 0.4, 0.06, b.d - 0.4, 0, bodyH + 0.35, 0), color: st.roof });
  }
  // A door and small windows (dark openings) for scale.
  out.push({ geo: box(1.0, 2.0, 0.1, b.w * 0.18, 0, b.d / 2 + 0.01), color: DARK });
  const floors = bodyH > 6 ? 2 : 1;
  for (let f = 0; f < floors; f++) {
    for (const sx of [-0.3, 0.3]) {
      out.push({ geo: box(0.6, 0.7, 0.1, sx * b.w, 2.4 + f * 3, -b.d / 2 - 0.01), color: DARK });
      out.push({ geo: box(0.1, 0.7, 0.6, b.w / 2 + 0.01, 2.4 + f * 3, sx * b.d), color: DARK });
    }
  }
  if (b.kind === 'hall' || b.kind === 'colonnade') {
    // A row of columns along the front.
    const n = Math.max(4, Math.round(b.w / 3));
    for (let i = 0; i < n; i++) {
      const x = -b.w / 2 + 1 + (i * (b.w - 2)) / (n - 1);
      const col = new THREE.CylinderGeometry(0.32, 0.36, bodyH, 8);
      col.translate(x, bodyH / 2, b.d / 2 + 1.6);
      out.push({ geo: col, color: st.trim });
    }
    out.push({ geo: box(b.w + 0.6, 0.6, 3.6, 0, bodyH, b.d / 2 + 1.4), color: st.trim });
  }
  return out;
}

/** The same building as what one cannot pass through; `y` is where its foot is. */
function buildingSolids(b: Building, y: number): Solid[] {
  const out: Solid[] = [];
  const c = Math.cos(b.rot);
  const s = Math.sin(b.rot);
  const years = { born: b.born, gone: b.gone, base: y };
  const add = (lx: number, lz: number, w: number, d: number, y0: number, y1: number): void => {
    out.push({ kind: 'rect', x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c, hw: w / 2, hd: d / 2, rot: -b.rot, y0: y + y0, y1: y + y1, years });
  };
  if (b.kind === 'wall') {
    add(0, 0, b.w, b.d * 1.05, 0, b.h);
    for (const k of [-1, 1]) add(k * b.w * 0.25, 0, b.w * 0.18, b.d * 1.05, b.h, b.h + 0.7);
    return out;
  }
  if (b.kind === 'tower') {
    // The dark opening stands out a little.
    add(0, 0, b.w + 0.16, b.d + 0.16, 0, b.h);
    add(0, 0, b.w * 1.12, b.d * 1.12, b.h, b.h + 1.5);
    return out;
  }
  const columns = b.kind === 'hall' || b.kind === 'colonnade';
  const body = columns ? b.h * 0.85 : b.h;
  add(0, 0, b.w + 0.12, b.d + 0.12, 0, body);
  if (b.roof === 'flat') add(0, 0, b.w + 0.25, b.d + 0.25, body, body + 0.41);
  else {
    // A pitched roof, in three steps.
    const along = b.w >= b.d;
    const rise = Math.min(b.w, b.d) * 0.28;
    for (let k = 0; k < 3; k++) {
      const across = (Math.min(b.w, b.d) + 0.7) * (1 - k / 3);
      const long = Math.max(b.w, b.d) + 0.6;
      add(0, 0, along ? long : across, along ? across : long, body + (rise * k) / 3, body + (rise * (k + 1)) / 3);
    }
  }
  if (columns) {
    const n = Math.max(4, Math.round(b.w / 3));
    for (let i = 0; i < n; i++) {
      const lx = -b.w / 2 + 1 + (i * (b.w - 2)) / (n - 1);
      const lz = b.d / 2 + 1.6;
      out.push({ kind: 'circle', x: b.x + lx * c - lz * s, z: b.z + lx * s + lz * c, r: 0.36, y0: y, y1: y + body, years });
    }
    add(0, b.d / 2 + 1.4, b.w + 0.6, 3.6, body, body + 0.6);
  }
  return out;
}

export class City implements WorldSystem {
  readonly object = new THREE.Group();
  /** Houses, halls, towers and walls, each while it stands. */
  readonly solids: Solid[] = [];
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; grid: HeightGrid; quality: QualityProfile }) {
    this.object.name = 'City';
    const all = [...cityBuildings(), ...wallSegments()];
    const parts: THREE.BufferGeometry[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const one = new THREE.Vector3(1, 1, 1);
    const c = new THREE.Color();
    for (const b of all) {
      const base = Math.min(
        sampleGrid(opts.grid, b.x, b.z),
        sampleGrid(opts.grid, b.x + b.w / 2, b.z + b.d / 2),
        sampleGrid(opts.grid, b.x - b.w / 2, b.z - b.d / 2),
      );
      q.setFromAxisAngle(up, -b.rot);
      m.compose(new THREE.Vector3(b.x, base - 0.3, b.z), q, one);
      this.solids.push(...buildingSolids(b, base - 0.3));
      for (const p of buildingPieces(b)) {
        const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
        if (g !== p.geo) p.geo.dispose();
        if (g.attributes.uv) g.deleteAttribute('uv');
        g.applyMatrix4(m);
        const n = g.attributes.position.count;
        const col = new Float32Array(n * 3);
        const years = new Float32Array(n * 3);
        c.setHex(p.color);
        for (let i = 0; i < n; i++) {
          col[i * 3] = c.r;
          col[i * 3 + 1] = c.g;
          col[i * 3 + 2] = c.b;
          years[i * 3] = b.born;
          years[i * 3 + 1] = b.gone;
          years[i * 3 + 2] = base - 0.3;
        }
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setAttribute('aYears', new THREE.BufferAttribute(years, 3));
        parts.push(g);
      }
    }
    this.geometry = mergeGeometries(parts, false) as THREE.BufferGeometry;
    for (const p of parts) p.dispose();
    this.geometry.computeBoundingSphere();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    mat.name = 'City';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uYear = opts.shared.uYear;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 aYears;\nuniform float uYear;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float rise = smoothstep(aYears.x, aYears.x + 3.0, uYear) * (1.0 - smoothstep(aYears.y, aYears.y + 4.0, uYear));
          float base = aYears.z;
          transformed.y = rise < 0.002 ? base - 3.0 : base + (transformed.y - base) * rise;`,
        );
    };
    this.material = addRelief(mat, { kind: 'wall', level: opts.quality.level });
    const mesh = new THREE.Mesh(this.geometry, mat);
    mesh.name = 'CityBuildings';
    mesh.receiveShadow = true;
    mesh.userData.hotspot = 'city';
    this.object.add(mesh);
  }

  update(_ctx: FrameContext): void {
    /* Driven by the shared uYear uniform. */
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }
}

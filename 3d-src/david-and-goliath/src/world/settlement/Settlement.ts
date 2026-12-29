import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FrameContext, QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Block, type Building, GATHERING, LOCATIONS, buildings, toWorld } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { WALL_TILE_METRES } from '../textures';
import { addRelief } from '../../gfx/relief';

const WALL = new THREE.Color(0xffffff);
const ROOF = new THREE.Color(0x9a8366);
const DOOR = new THREE.Color(0x3a2a1c);
const WINDOW = new THREE.Color(0x1c1612);
const STONE = new THREE.Color(0xc8bca6);

/** The well in the gathering place (reconstruction). */
export const WELL = { x: GATHERING.x - 9, z: GATHERING.z + 8, r: 1.15 } as const;
/** The low stone platform on which the ark is set down (reconstruction). */
export const ARK_PLATFORM = { x: LOCATIONS.arkRest.x, z: LOCATIONS.arkRest.z, w: 3.4, d: 2.4, h: 0.45 } as const;

/**
 * A box in world space as non-indexed triangles with wall UVs in metres
 * (u along the face, v = height above `uvBase`) and a flat colour. The bottom
 * face is omitted. Rotation is about +y.
 */
function box(cx: number, cy: number, cz: number, w: number, h: number, d: number, rot: number, color: THREE.Color, uvBase: number, top = ROOF): THREE.BufferGeometry {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const P = (lx: number, ly: number, lz: number): [number, number, number] => [cx + lx * c + lz * s, cy + ly, cz - lx * s + lz * c];
  const hw = w / 2;
  const hd = d / 2;
  const pos: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const quad = (a: [number, number, number], b: [number, number, number], cc: [number, number, number], dd: [number, number, number], uvs: number[], k: THREE.Color) => {
    // a-b-c, a-c-d (counter-clockwise seen from outside)
    for (const v of [a, b, cc, a, cc, dd]) pos.push(...v);
    const [u0, v0, u1, v1] = uvs;
    uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    for (let i = 0; i < 6; i++) col.push(k.r, k.g, k.b);
  };
  const T = WALL_TILE_METRES;
  const y0 = (cy - uvBase) / T;
  const y1 = (cy + h - uvBase) / T;
  // Front (+z), back (-z), right (+x), left (-x).
  quad(P(-hw, 0, hd), P(hw, 0, hd), P(hw, h, hd), P(-hw, h, hd), [0, y0, w / T, y1], color);
  quad(P(hw, 0, -hd), P(-hw, 0, -hd), P(-hw, h, -hd), P(hw, h, -hd), [0, y0, w / T, y1], color);
  quad(P(hw, 0, hd), P(hw, 0, -hd), P(hw, h, -hd), P(hw, h, hd), [0, y0, d / T, y1], color);
  quad(P(-hw, 0, -hd), P(-hw, 0, hd), P(-hw, h, hd), P(-hw, h, -hd), [0, y0, d / T, y1], color);
  // Top.
  quad(P(-hw, h, hd), P(hw, h, hd), P(hw, h, -hd), P(-hw, h, -hd), [0, 0, w / T, d / T], top);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

function blockGeometry(b: Building, k: Block): THREE.BufferGeometry {
  const [x, z] = toWorld(b, k.lx, k.lz);
  // Foundations reach below the lowest corner so sloping ground never shows a gap.
  const sink = k.ly === 0 ? 1.2 : 0;
  const top = k.part === 1 || k.part === 0 ? ROOF : WALL;
  return box(x, b.baseY + k.ly - sink, z, k.w, k.h + sink, k.d, b.rot, WALL, b.baseY, top);
}

/**
 * The settlement's buildings as one merged mesh (limestone and lime-plastered
 * walls, flat earthen roofs, doors and small windows), plus the well and the
 * platform where the ark is set down. Everything is reconstruction: the Quran
 * describes neither the place nor its houses.
 */
export class Settlement {
  readonly object = new THREE.Group();
  private readonly mesh: THREE.Mesh;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; wallMap: THREE.Texture; wallNormal: THREE.Texture; grid: HeightGrid }) {
    this.object.name = 'Settlement';
    const parts: THREE.BufferGeometry[] = [];
    for (const b of buildings()) {
      for (const k of b.blocks) parts.push(blockGeometry(b, k));
      // Door and windows on the front face (a thin dark box just proud of the wall).
      const front = b.blocks[0].d / 2 + 0.03;
      {
        const [x, z] = toWorld(b, b.door.lx, front);
        parts.push(box(x, b.baseY, z, b.door.w, b.door.h, 0.08, b.rot, DOOR, b.baseY, DOOR));
      }
      for (const w of b.windows) {
        const [x, z] = toWorld(b, w.lx, front);
        parts.push(box(x, b.baseY + w.y, z, 0.5, 0.45, 0.08, b.rot, WINDOW, b.baseY, WINDOW));
      }
    }
    const g = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    // The well: a ring of stones (approximated by a short cylinder) with a dark opening.
    {
      const y = g(WELL.x, WELL.z);
      const ring = new THREE.CylinderGeometry(WELL.r, WELL.r * 1.08, 0.85, 14, 1, true).toNonIndexed();
      ring.translate(WELL.x, y + 0.3, WELL.z);
      const top = new THREE.RingGeometry(WELL.r * 0.62, WELL.r, 14).toNonIndexed();
      top.rotateX(-Math.PI / 2);
      top.translate(WELL.x, y + 0.73, WELL.z);
      const hole = new THREE.CircleGeometry(WELL.r * 0.62, 14).toNonIndexed();
      hole.rotateX(-Math.PI / 2);
      hole.translate(WELL.x, y + 0.6, WELL.z);
      for (const [geo, c] of [
        [ring, STONE],
        [top, STONE],
        [hole, WINDOW],
      ] as const) {
        const n = geo.attributes.position.count;
        const col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
        parts.push(geo);
      }
    }
    // The ark's platform.
    {
      const p = ARK_PLATFORM;
      const y = Math.min(g(p.x - p.w / 2, p.z), g(p.x + p.w / 2, p.z), g(p.x, p.z - p.d / 2), g(p.x, p.z + p.d / 2));
      parts.push(box(p.x, y - 0.4, p.z, p.w, p.h + 0.4, p.d, 0, STONE, y - 0.4, STONE));
    }
    for (const p of parts) p.deleteAttribute('normal');
    const merged = mergeGeometries(parts.map((p) => (p.attributes.uv ? p : withUv(p))), false) as THREE.BufferGeometry;
    for (const p of parts) p.dispose();
    merged.computeVertexNormals();
    merged.computeBoundingSphere();
    this.material = new THREE.MeshStandardMaterial({
      map: opts.wallMap,
      normalMap: opts.wallNormal,
      normalScale: new THREE.Vector2(0.8, 0.8),
      vertexColors: true,
      roughness: 0.93,
      metalness: 0,
    });
    this.material.name = 'Settlement';
    addRelief(this.material, { kind: 'wall', level: opts.quality.level });
    this.mesh = new THREE.Mesh(merged, this.material);
    this.mesh.name = 'Buildings';
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.object.add(this.mesh);
  }

  /** Base height of the ark's platform top. */
  static platformTop(grid: HeightGrid): number {
    const p = ARK_PLATFORM;
    const g = (x: number, z: number) => sampleGrid(grid, x, z);
    return Math.min(g(p.x - p.w / 2, p.z), g(p.x + p.w / 2, p.z), g(p.x, p.z - p.d / 2), g(p.x, p.z + p.d / 2)) + p.h;
  }

  update(_ctx: FrameContext): void {
    /* static */
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }
}

/** Adds planar uvs (x, z) so every merged part has the same attributes. */
function withUv(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / WALL_TILE_METRES;
    uv[i * 2 + 1] = p.getZ(i) / WALL_TILE_METRES;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

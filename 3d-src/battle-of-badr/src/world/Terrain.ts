/**
 * Terrain: a detailed square grid clipped to a disc (WORLD.terrainRadius), a
 * polar ring for the hills (to WORLD.midRadius) and a coarse far ring for the
 * distant mountains and the coastal plain (to WORLD.farRadius), all from
 * terrainHeight(). Vertex colours paint the sand, gravel plains, the dry wash,
 * the dune, the worn roads and trampled camp ground; `aRock` blends in the
 * procedural rock shading on the hills (shaders.ts). A flat sea far to the
 * west closes the horizon. No textures.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Vector3 } from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, distToSegment, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { COAST, FAR_CAMP, MECCA_ROAD, MEDINA_ROAD, NEAR_CAMP, WELLS, WORLD } from './layout';
import { duneMask, hillFactor, terrainHeight, washDistance } from './terrainHeight';
import { ROCK_GLSL, SAND_GLSL, patchSurface } from './shaders';
import type { PathXZ } from './path';
import { GROUND_ORDER } from './wellShaft';
import { addRelief } from '../gfx/relief';

export interface TerrainOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const srgb = (hex: number): Color => new Color().setHex(hex);

const C = {
  sandLight: srgb(0xdcc39b),
  sandMid: srgb(0xc9a67b),
  gravel: srgb(0x9f8569),
  washBed: srgb(0xa58d72),
  road: srgb(0xd4bc97),
  dune: srgb(0xe6cda3),
  trampled: srgb(0xb59a78),
  rock: srgb(0x8b7461),
  plain: srgb(0xc9ad84),
};

const tmp = new Color();

function samplePath(p: PathXZ, step: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const xz: [number, number] = [0, 0];
  for (let d = 0; d <= p.length; d += step) {
    p.at(d, xz);
    out.push([xz[0], xz[1]]);
  }
  return out;
}

const ROADS = [samplePath(MEDINA_ROAD, 12), samplePath(MECCA_ROAD, 12)];

function roadDistance(x: number, z: number): number {
  let best = Infinity;
  for (const pts of ROADS) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i];
      const [bx, bz] = pts[i + 1];
      if (Math.abs(x - ax) > 60 && Math.abs(x - bx) > 60) continue;
      const d = distToSegment(x, z, ax, az, bx, bz);
      if (d < best) best = d;
    }
  }
  return best;
}

/** Ground colour and rockiness at (x, z) with surface normal y-component `ny`. */
function groundColor(x: number, z: number, ny: number, out: Color): number {
  const n1 = worldNoise.fbm(x * 0.008 + 11, z * 0.008 - 4, 3);
  const n2 = worldNoise.noise(x * 0.06, z * 0.06);
  out.copy(C.sandMid).lerp(C.sandLight, clamp01(0.5 + n1 * 0.9));
  // Darker gravel plains in patches.
  const reg = smoothstep(0.12, 0.45, worldNoise.fbm(x * 0.0045 - 3, z * 0.0045 + 9, 2));
  out.lerp(C.gravel, reg * 0.5);
  // The dry wash.
  const dw = washDistance(x, z);
  out.lerp(C.washBed, (1 - smoothstep(3, 14, dw + n2 * 3)) * 0.28);
  // The dune.
  out.lerp(C.dune, smoothstep(0.08, 0.5, duneMask(x, z)) * 0.85);
  // Worn roads.
  const dr = roadDistance(x, z);
  out.lerp(C.road, (1 - smoothstep(1.6, 4.5, dr + n2 * 1.2)) * 0.55);
  // Trampled ground at the camps and around the wells.
  const dn = Math.hypot(x - NEAR_CAMP.center[0], z - NEAR_CAMP.center[1]);
  out.lerp(C.trampled, (1 - smoothstep(NEAR_CAMP.radius * 0.5, NEAR_CAMP.radius * 1.1, dn + n2 * 8)) * 0.35);
  const df = Math.hypot((x - FAR_CAMP.center[0]) * 0.75, z - FAR_CAMP.center[1]);
  out.lerp(C.trampled, (1 - smoothstep(FAR_CAMP.radius * 0.45, FAR_CAMP.radius * 0.95, df + n2 * 8)) * 0.35);
  for (const w of WELLS) {
    const d = Math.hypot(x - w.x, z - w.z);
    out.lerp(C.trampled, (1 - smoothstep(3, w.main ? 16 : 9, d + n2 * 1.5)) * 0.45);
  }
  // Hills: rock on steep ground, scree and sand in the hollows.
  const hill = hillFactor(x, z);
  const rock = clamp01(hill * (0.35 + smoothstep(0.95, 0.72, ny) * 0.9));
  out.lerp(C.rock, rock * 0.7);
  // The coastal plain: paler, flatter ground.
  out.lerp(C.plain, smoothstep(COAST.plainStart, COAST.plainEnd + 300, -x) * 0.5);
  const v = 0.94 + n2 * 0.06;
  out.r *= v;
  out.g *= v;
  out.b *= v;
  return rock;
}

export class Terrain implements SceneModule {
  readonly object = new Group();
  private readonly material: MeshStandardMaterial;
  private readonly seaMat: MeshBasicMaterial;
  private readonly geometries: BufferGeometry[] = [];

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const q = opts.quality;
    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    patchSurface(this.material, {
      uniforms: opts.uniforms,
      key: 'bd-ground',
      functions: SAND_GLSL + ROCK_GLSL,
      albedo: `float hh;
  float k = th_sandK(vThWorld, thWN, hh);
  float rh;
  vec3 rc = th_rock(vThWorld, thWN, rh);
  float rk = smoothstep(0.15, 0.75, vRock);
  thAlbedo = mix(vec3(k), rc / max(diffuseColor.rgb, vec3(0.05)), rk);
  thBump = mix(hh, rh * 1.6, rk);`,
      bumpScale: 0.7,
      detailOctaves: q.detailOctaves,
      vertexHeader: 'attribute float aRock;\nvarying float vRock;',
      vertexBody: 'vRock = aRock;',
      dustAmount: 0.2,
      wetAmount: 0.32,
    });
    addRelief(this.material, { kind: 'ground', level: q.level, strength: 0.85 });

    const disc = this.buildDisc(q.terrainSegments);
    const mid = this.buildRing(WORLD.terrainRadius - 25, WORLD.midRadius, q.level === 'low' ? 240 : q.level === 'medium' ? 360 : 480, q.level === 'low' ? 48 : q.level === 'medium' ? 70 : 90, 0.6);
    const far = this.buildRing(WORLD.midRadius - 40, WORLD.farRadius, q.level === 'low' ? 96 : 140, q.level === 'low' ? 14 : 20, 1.2);
    for (const g of [disc, mid, far]) {
      this.geometries.push(g);
      const m = new Mesh(g, this.material);
      m.receiveShadow = q.shadows && g === disc;
      m.renderOrder = GROUND_ORDER;
      this.object.add(m);
    }

    // The sea, far to the west beyond the coastal plain (seen only as a distant band).
    this.seaMat = new MeshBasicMaterial({ color: new Color().setHex(0x7d97a6), fog: true });
    const seaGeo = new PlaneGeometry(9000, 16000);
    seaGeo.rotateX(-Math.PI / 2);
    seaGeo.translate(COAST.seaX - 4500, -COAST.depth - 0.5, 0);
    this.geometries.push(seaGeo);
    this.object.add(new Mesh(seaGeo, this.seaMat));
  }

  private buildDisc(segments: number): BufferGeometry {
    const R = WORLD.terrainRadius;
    const n = segments + 1;
    const cell = (2 * R) / segments;
    const pos = new Float32Array(n * n * 3);
    const nor = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    const rk = new Float32Array(n * n);
    const keep = new Uint8Array(n * n);
    const hs = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = -R + i * cell;
        const z = -R + j * cell;
        if (Math.hypot(x, z) > R + cell * 3) continue;
        hs[j * n + i] = terrainHeight(x, z);
        if (Math.hypot(x, z) <= R + cell * 1.5) keep[j * n + i] = 1;
      }
    }
    const H = (i: number, j: number, fallback: number): number => {
      if (i < 0 || j < 0 || i >= n || j >= n) return fallback;
      return hs[j * n + i];
    };
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        if (!keep[k]) continue;
        const x = -R + i * cell;
        const z = -R + j * cell;
        const h = hs[k];
        const nx = H(i - 1, j, h) - H(i + 1, j, h);
        const nz = H(i, j - 1, h) - H(i, j + 1, h);
        const ny = 2 * cell;
        const len = Math.hypot(nx, ny, nz);
        pos[k * 3] = x;
        pos[k * 3 + 1] = h;
        pos[k * 3 + 2] = z;
        nor[k * 3] = nx / len;
        nor[k * 3 + 1] = ny / len;
        nor[k * 3 + 2] = nz / len;
        rk[k] = groundColor(x, z, ny / len, tmp);
        col[k * 3] = tmp.r;
        col[k * 3 + 1] = tmp.g;
        col[k * 3 + 2] = tmp.b;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < n - 1; j++) {
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i;
        const b = a + 1;
        const c = a + n;
        const d = c + 1;
        if (!keep[a] || !keep[b] || !keep[c] || !keep[d]) continue;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('aRock', new BufferAttribute(rk, 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  /** Polar ring between r0 and r1; rings get wider with distance (`power` > 0 bunches them near r0). */
  private buildRing(r0: number, r1: number, segments: number, rings: number, power: number): BufferGeometry {
    const n = segments;
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const rk: number[] = [];
    // Heights on the polar grid first (one extra ring each side), then normals from neighbours.
    const R = (j: number) => r0 + (r1 - r0) * Math.pow(Math.max(0, Math.min(rings + 1, j)) / rings, 1 + power);
    const H = new Float32Array((rings + 3) * n);
    for (let j = -1; j <= rings + 1; j++) {
      const r = j < 0 ? r0 - (R(1) - r0) : R(j);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        H[(j + 1) * n + i] = terrainHeight(Math.cos(a) * r, Math.sin(a) * r);
      }
    }
    const p = new Vector3();
    const du = new Vector3();
    const dv = new Vector3();
    const at = (i: number, j: number, out: Vector3) => {
      const ii = (i + n) % n;
      const r = j < 0 ? r0 - (R(1) - r0) : R(j);
      const a = (ii / n) * Math.PI * 2;
      return out.set(Math.cos(a) * r, H[(j + 1) * n + ii], Math.sin(a) * r);
    };
    const tA = new Vector3();
    const tB = new Vector3();
    for (let j = 0; j <= rings; j++) {
      for (let i = 0; i < n; i++) {
        at(i, j, p);
        du.subVectors(at(i + 1, j, tA), at(i - 1, j, tB));
        dv.subVectors(at(i, j + 1, tA), at(i, j - 1, tB));
        const nrm = tA.crossVectors(dv, du).normalize();
        if (nrm.y < 0) nrm.negate();
        // Tuck the inner edge under the finer mesh.
        pos.push(p.x, p.y - (j === 0 ? 1.2 : 0), p.z);
        nor.push(nrm.x, nrm.y, nrm.z);
        rk.push(groundColor(p.x, p.z, nrm.y, tmp));
        col.push(tmp.r, tmp.g, tmp.b);
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i < n; i++) {
        const a = j * n + i;
        const b = j * n + ((i + 1) % n);
        const c = (j + 1) * n + i;
        const d = (j + 1) * n + ((i + 1) % n);
        idx.push(a, b, c, b, d, c);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('aRock', new BufferAttribute(new Float32Array(rk), 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  update(_ctx: FrameContext): void {
    // Static; wetness, dust and lighting come from shared uniforms.
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.seaMat.dispose();
    this.object.clear();
  }
}

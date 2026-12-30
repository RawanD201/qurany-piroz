import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp01, smoothstep } from '../../core/math';
import type { Solid } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { ARBOR_HALF, ARBOR_HEIGHT, GARDENS, LOCATIONS, POST_SPACING, vineRows } from '../layout';
import { itemRuin, type SharedUniforms } from '../sharedUniforms';
import { createPlantMaterials, setInstanceRandoms } from './plantMaterial';

/** Height of the row trellis and of its foliage. */
const ROW_POST_H = 1.95;
const HEDGE_BOTTOM = 0.55;
const HEDGE_TOP = 1.98;
const HEDGE_HALF = 0.36;
/** How far the rows and the arbor's bays lean over when they fall (radians). */
const ROW_FALL = 1.28;
const BAY_FALL = 1.15;
/** Texture tile width along the rows (metres). */
const LEAF_TILE = 2;

/** Remaps the global ruin into the phases of the vines' decline. */
export const VINE_PHASES = {
  /** Grapes shrivel and drop first ("his fruit was beset", 18:42). */
  fruit: [0, 0.42] as const,
  /** Leaves yellow, brown and fall. */
  leaves: [0.08, 0.78] as const,
  /** Trellises sag and fall ("ruined on its trellises", 18:42). */
  collapse: [0.42, 0.97] as const,
};

function phase(ruin: number, [a, b]: readonly [number, number]): number {
  return clamp01((ruin - a) / (b - a));
}

/** Plane with given corners (counter-clockwise from the front), uv and a soft normal. */
function quad(p: THREE.Vector3[], uv: Array<[number, number]>, normal: THREE.Vector3, segsU = 1): THREE.BufferGeometry {
  const pos: number[] = [];
  const uvs: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segsU; i++) {
    const t = i / segsU;
    const a = p[0].clone().lerp(p[1], t);
    const b = p[3].clone().lerp(p[2], t);
    const ua = [uv[0][0] + (uv[1][0] - uv[0][0]) * t, uv[0][1] + (uv[1][1] - uv[0][1]) * t];
    const ub = [uv[3][0] + (uv[2][0] - uv[3][0]) * t, uv[3][1] + (uv[2][1] - uv[3][1]) * t];
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uvs.push(ua[0], ua[1], ub[0], ub[1]);
    nor.push(normal.x, normal.y, normal.z, normal.x, normal.y, normal.z);
    if (i < segsU) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  // Make the front face agree with the given normal (double-sided foliage flips normals on back faces).
  const e1 = p[1].clone().sub(p[0]);
  const e2 = p[3].clone().sub(p[0]);
  if (e1.cross(e2).dot(normal) < 0) {
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = t;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Foliage of one 3 m row segment (local x along the row, 0..L). */
function hedgeGeometry(L: number): THREE.BufferGeometry {
  const u1 = L / LEAF_TILE;
  const parts: THREE.BufferGeometry[] = [];
  const bulge = 0.08;
  for (const s of [-1, 1]) {
    const z = s * HEDGE_HALF;
    const p = [V(0, HEDGE_BOTTOM, z), V(L, HEDGE_BOTTOM, z), V(L, HEDGE_TOP, z + s * bulge), V(0, HEDGE_TOP, z + s * bulge)];
    parts.push(quad(p, [[0, 0], [u1, 0], [u1, 1], [0, 1]], V(0, 0.55, s * 0.85).normalize(), 2));
  }
  // Top, slightly arched, overhanging both sides.
  parts.push(
    quad(
      [V(0, HEDGE_TOP + 0.02, -HEDGE_HALF - 0.16), V(L, HEDGE_TOP + 0.02, -HEDGE_HALF - 0.16), V(L, HEDGE_TOP + 0.02, HEDGE_HALF + 0.16), V(0, HEDGE_TOP + 0.02, HEDGE_HALF + 0.16)],
      [[0.3, 0.12], [u1 + 0.3, 0.12], [u1 + 0.3, 0.88], [0.3, 0.88]],
      V(0, 1, 0),
      2,
    ),
  );
  // Centre plane for depth when looking along a row.
  parts.push(quad([V(0, HEDGE_BOTTOM + 0.2, 0), V(L, HEDGE_BOTTOM + 0.2, 0), V(L, HEDGE_TOP - 0.1, 0), V(0, HEDGE_TOP - 0.1, 0)], [[0.55, 0.05], [u1 + 0.55, 0.05], [u1 + 0.55, 0.95], [0.55, 0.95]], V(0, 1, 0), 1));
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

/** One bay of the arbor canopy (local x 0..L, centred on the avenue). */
function canopyGeometry(L: number): THREE.BufferGeometry {
  const u1 = L / LEAF_TILE;
  const parts: THREE.BufferGeometry[] = [];
  const w = ARBOR_HALF + 0.75;
  const top = ARBOR_HEIGHT + 0.18;
  // Two arched halves of the roof.
  parts.push(quad([V(0, top + 0.05, -w), V(L, top + 0.05, -w), V(L, top + 0.32, 0), V(0, top + 0.32, 0)], [[0, 0.05], [u1, 0.05], [u1, 0.95], [0, 0.95]], V(0, 1, 0), 2));
  parts.push(quad([V(0, top + 0.32, 0), V(L, top + 0.32, 0), V(L, top + 0.05, w), V(0, top + 0.05, w)], [[0.4, 0.05], [u1 + 0.4, 0.05], [u1 + 0.4, 0.95], [0.4, 0.95]], V(0, 1, 0), 2));
  // A lower layer of hanging leaves under the roof (seen from the avenue).
  parts.push(quad([V(0, top - 0.25, -w + 0.4), V(L, top - 0.25, -w + 0.4), V(L, top - 0.1, w - 0.4), V(0, top - 0.1, w - 0.4)], [[0.2, 0.2], [u1 + 0.2, 0.2], [u1 + 0.2, 0.8], [0.2, 0.8]], V(0, -1, 0), 2));
  // Side fringes hanging down outside the posts.
  for (const s of [-1, 1]) {
    const z = s * (ARBOR_HALF + 0.12);
    parts.push(quad([V(0, ARBOR_HEIGHT - 0.85, z), V(L, ARBOR_HEIGHT - 0.85, z), V(L, top + 0.1, z + s * 0.5), V(0, top + 0.1, z + s * 0.5)], [[0.7, 0.1], [u1 + 0.7, 0.1], [u1 + 0.7, 0.9], [0.7, 0.9]], V(0, 0.4, s).normalize(), 2));
  }
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

/** A beam or post: an open box (no end caps, which are never seen), 8 triangles. */
function box(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  // Keep the four long sides: drop the two faces across the longest axis.
  const axis = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
  const idx = g.index as THREE.BufferAttribute;
  const keep: number[] = [];
  for (let f = 0; f < 6; f++) {
    if (Math.floor(f / 2) === axis) continue;
    for (let k = 0; k < 6; k++) keep.push(idx.getX(f * 6 + k));
  }
  g.setIndex(keep);
  g.translate(x, y, z);
  g.deleteAttribute('uv');
  return g;
}

/** Row trellis: the post at the start of a segment and two rails along it. */
function rowFrameGeometry(L: number): THREE.BufferGeometry {
  const parts = [box(0.1, ROW_POST_H, 0.1, 0, ROW_POST_H / 2, 0), box(L, 0.045, 0.045, L / 2, 0.95, 0), box(L, 0.05, 0.05, L / 2, ROW_POST_H - 0.06, 0)];
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

/** Arbor bay frame: two posts, a cross beam and the two side beams. */
function bayFrameGeometry(L: number): THREE.BufferGeometry {
  const parts = [
    box(0.16, ARBOR_HEIGHT, 0.16, 0, ARBOR_HEIGHT / 2, -ARBOR_HALF),
    box(0.16, ARBOR_HEIGHT, 0.16, 0, ARBOR_HEIGHT / 2, ARBOR_HALF),
    box(0.12, 0.12, ARBOR_HALF * 2 + 0.7, 0, ARBOR_HEIGHT + 0.02, 0),
    box(L, 0.12, 0.12, L / 2, ARBOR_HEIGHT + 0.12, -ARBOR_HALF),
    box(L, 0.12, 0.12, L / 2, ARBOR_HEIGHT + 0.12, ARBOR_HALF),
    // Thin cross poles carrying the leaves.
    box(0.05, 0.05, ARBOR_HALF * 2 + 1.2, L * 0.33, ARBOR_HEIGHT + 0.22, 0),
    box(0.05, 0.05, ARBOR_HALF * 2 + 1.2, L * 0.66, ARBOR_HEIGHT + 0.22, 0),
  ];
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

/** A gnarled vine stock with two arms trained along the lower rail. */
function trunkGeometry(height: number, arms: boolean): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.035, 0.06, height, 4, 3, true);
  trunk.translate(0, height / 2, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    tp.setX(i, tp.getX(i) + Math.sin(y * 3.1) * 0.05);
    tp.setZ(i, tp.getZ(i) + Math.cos(y * 2.3) * 0.04 + 0.08);
  }
  parts.push(trunk);
  if (arms) {
    for (const s of [-1, 1]) {
      const arm = new THREE.CylinderGeometry(0.022, 0.03, 0.75, 3, 1, true);
      arm.rotateZ((s * Math.PI) / 2);
      arm.translate(s * 0.38, height, 0.06);
      parts.push(arm);
    }
  }
  const merged = mergeGeometries(
    parts.map((p) => {
      p.deleteAttribute('uv');
      return p;
    }),
    false,
  ) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  merged.computeVertexNormals();
  return merged;
}

/** A bunch of grapes (berries in a tapering cone), hanging from y = 0 downwards. */
function grapeGeometry(): THREE.BufferGeometry {
  const rng = createRng(410);
  const parts: THREE.BufferGeometry[] = [];
  const layers = [5, 4, 3, 2, 1];
  let y = -0.04;
  for (let l = 0; l < layers.length; l++) {
    const n = layers[l];
    const r = n > 1 ? 0.036 + 0.006 * n : 0;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + l * 0.7;
      const br = 0.026 + rng() * 0.005;
      const b = new THREE.IcosahedronGeometry(br, 0);
      // Smooth (spherical) normals so the low-poly berries look round.
      const p = b.attributes.position;
      const nrm = b.attributes.normal;
      for (let k = 0; k < p.count; k++) {
        const v = new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k)).normalize();
        nrm.setXYZ(k, v.x, v.y, v.z);
      }
      b.translate(Math.cos(a) * r + (rng() - 0.5) * 0.01, y, Math.sin(a) * r);
      b.deleteAttribute('uv');
      parts.push(b);
    }
    y -= 0.042;
  }
  // Icosahedrons are non-indexed; the stem must match for merging.
  const stem = new THREE.CylinderGeometry(0.006, 0.006, 0.08, 3, 1, true).toNonIndexed();
  stem.deleteAttribute('uv');
  parts.push(stem);
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

interface Segment {
  x: number;
  z: number;
  y: number;
  len: number;
  r: number;
  /** Which side it falls to. */
  side: number;
  /** Falls flat (true) or only leans. */
  falls: boolean;
}

interface Cluster {
  x: number;
  y: number;
  z: number;
  rot: number;
  scale: number;
  r: number;
  color: number;
  groundY: number;
}

const GRAPE_COLORS = [0x3a1440, 0x4a1a3a, 0x2e1236, 0x5a2240, 0x8a8a3a, 0x6e1e2a].map((c) => new THREE.Color(c));

/**
 * The vines: trellised rows and the arbor over each avenue (18:32 "two
 * gardens of grapes"; 18:42 "ruined on its trellises"). Rows, trunks and
 * frames are instanced; grapes are drawn only near the viewer. As the
 * gardens are ruined the fruit shrivels and drops, the leaves turn and fall,
 * and the trellises sag and collapse — each part at its own moment.
 */
export class Vines {
  readonly object = new THREE.Group();
  /** The stocks, the arbor's leafy roof, and every trellis once it gives way. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly segments: Segment[] = [];
  private readonly bays: Segment[] = [];
  private readonly hedge: THREE.InstancedMesh;
  private readonly frames: THREE.InstancedMesh;
  private readonly canopy: THREE.InstancedMesh;
  private readonly bayFrames: THREE.InstancedMesh;
  private readonly grapes: THREE.InstancedMesh;
  private readonly grapeRand: THREE.InstancedBufferAttribute;
  private readonly clusters: Cluster[] = [];
  private readonly bins = new Map<number, number[]>();
  private lastRuin = -1;
  private lastGrapeUpdate = -1;
  private readonly lastCam = new THREE.Vector3(1e9, 0, 0);
  private readonly grapeRadius: number;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; leafTexture: THREE.Texture }) {
    this.object.name = 'Vines';
    const q = opts.quality;
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const rng = createRng(4242);
    this.grapeRadius = q.level === 'high' ? 34 : q.level === 'medium' ? 26 : 17;

    // ------------------------------------------------------------ segments
    const rowEnds: Array<{ x: number; z: number; y: number }> = [];
    for (const row of vineRows()) {
      const n = Math.max(1, Math.round((row.x1 - row.x0) / POST_SPACING));
      const len = (row.x1 - row.x0) / n;
      for (let i = 0; i < n; i++) {
        const x = row.x0 + i * len;
        const r = rng();
        this.segments.push({ x, z: row.z, y: ground(x + len / 2, row.z), len, r, side: rng() < 0.5 ? -1 : 1, falls: rng() < 0.55 });
      }
      rowEnds.push({ x: row.x1, z: row.z, y: ground(row.x1, row.z) });
    }
    for (const g of GARDENS) {
      const n = Math.round((g.arborX1 - g.arborX0) / POST_SPACING);
      const len = (g.arborX1 - g.arborX0) / n;
      for (let i = 0; i < n; i++) {
        const x = g.arborX0 + i * len;
        const r = rng();
        const side = rng() < 0.5 ? -1 : 1;
        // Around the place where the owner stands, the arbor only sags, so he stays in view.
        const nearOwner = Math.abs(x + len / 2 - LOCATIONS.talk.x) < 8;
        this.bays.push({ x, z: 0, y: ground(x + len / 2, 0), len, r, side, falls: !nearOwner && rng() < 0.45 });
      }
      // The closing frame at the far end is drawn by a final zero-length bay.
      this.bays.push({ x: g.arborX1, z: 0, y: ground(g.arborX1, 0), len: 0, r: rng(), side: 1, falls: false });
    }
    const L = this.segments[0]?.len ?? POST_SPACING;

    // ------------------------------------------------------------ materials
    const leaves = createPlantMaterials({
      name: 'VineLeaves',
      shared: opts.shared,
      map: opts.leafTexture,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.78,
      spread: 0.0,
      translucency: 0.22,
      uniforms: { uLeafA: { value: VINE_PHASES.leaves[0] }, uLeafB: { value: VINE_PHASES.leaves[1] } },
      vertex: `
        float leafRuin = clamp((uRuin - uLeafA) / (uLeafB - uLeafA), 0.0, 1.0);
        float lr = smoothstep(0.0, 1.0, clamp(leafRuin * 1.35 - aRand * 0.35, 0.0, 1.0));
        vRuin = lr;
        float hk = smoothstep(${HEDGE_BOTTOM.toFixed(2)}, 2.4, position.y);
        float w = (0.35 + uWind) * 0.045 * hk * (1.0 - lr * 0.6);
        transformed.z += sin(uTime * 1.6 + ph + position.x * 0.8) * w;
        transformed.x += sin(uTime * 2.3 + ph * 1.7 + position.z) * w * 0.4;
        // Wilting: the canopy droops and narrows as the leaves die.
        transformed.y -= lr * 0.28 * hk;
        transformed.z *= 1.0 - lr * 0.18;`,
      fragment: `
        {
          // Alpha carries a per-leaf id (0.5..~1); the canes are 1.0 and never fall.
          float leafId = clamp((diffuseColor.a - 0.5) * 2.0, 0.0, 1.0);
          // Most leaves fall; some dead ones stay caught on the fallen trellises.
          float thin = smoothstep(0.12, 1.0, vRuin) * 0.74;
          if (leafId < thin) discard;
          diffuseColor.rgb = witherColor(diffuseColor.rgb, vRuin) * (0.92 + 0.16 * vRand);
        }`,
    });
    this.materials.push(leaves.material, leaves.depth);
    const wood = createPlantMaterials({
      name: 'TrellisWood',
      shared: opts.shared,
      roughness: 0.9,
      color: 0x8a6a48,
      spread: 0.0,
      fragment: `diffuseColor.rgb *= mix(1.0, 0.72, uRuin) * (0.85 + 0.3 * vRand);`,
    });
    this.materials.push(wood.material, wood.depth);
    const trunkMat = createPlantMaterials({
      name: 'VineStock',
      shared: opts.shared,
      roughness: 0.95,
      color: 0x5e4630,
      spread: 0.0,
      fragment: `diffuseColor.rgb *= mix(1.0, 0.68, uRuin) * (0.85 + 0.3 * vRand);`,
    });
    this.materials.push(trunkMat.material, trunkMat.depth);
    const grapeMat = createPlantMaterials({
      name: 'Grapes',
      shared: opts.shared,
      roughness: 0.42,
      spread: 0.0,
      uniforms: { uFruitA: { value: VINE_PHASES.fruit[0] }, uFruitB: { value: VINE_PHASES.fruit[1] } },
      vertex: `
        float fr = clamp((uRuin - uFruitA) / (uFruitB - uFruitA) * 1.4 - aRand * 0.4, 0.0, 1.0);
        vRuin = fr;
        transformed *= 1.0 - fr * 0.4;`,
      fragment: `
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.08, 0.05), smoothstep(0.1, 0.75, vRuin));`,
    });
    this.materials.push(grapeMat.material, grapeMat.depth);

    // ------------------------------------------------------------ instanced meshes
    const segCount = this.segments.length;
    const hedgeGeo = hedgeGeometry(L);
    setInstanceRandoms(hedgeGeo, this.segments.map((s) => s.r));
    this.hedge = new THREE.InstancedMesh(hedgeGeo, leaves.material, segCount);
    this.hedge.customDepthMaterial = leaves.depth;
    this.hedge.name = 'VineRows';
    const tint = new THREE.Color();
    this.segments.forEach((s, i) => {
      const k = s.r - 0.5;
      this.hedge.setColorAt(i, tint.setRGB(1 + k * 0.12, 1 + k * 0.06, 1 - k * 0.12));
    });

    const frameGeo = rowFrameGeometry(L);
    setInstanceRandoms(frameGeo, this.segments.map((s) => s.r));
    this.frames = new THREE.InstancedMesh(frameGeo, wood.material, segCount);
    this.frames.customDepthMaterial = wood.depth;
    this.frames.name = 'RowTrellis';

    const endGeo = box(0.1, ROW_POST_H, 0.1, 0, ROW_POST_H / 2, 0);
    setInstanceRandoms(endGeo, rowEnds.map((_, i) => (i * 0.618) % 1));
    const endPosts = new THREE.InstancedMesh(endGeo, wood.material, rowEnds.length);
    endPosts.name = 'RowEndPosts';
    rowEnds.forEach((e, i) => {
      this.m.makeTranslation(e.x, e.y, e.z);
      endPosts.setMatrixAt(i, this.m);
    });
    endPosts.castShadow = true;
    endPosts.receiveShadow = true;

    // Vine stocks (mostly hidden by the leaves): every second post (high), third (medium) or fourth (low).
    const every = q.level === 'high' ? 2 : q.level === 'medium' ? 3 : 4;
    const stocks = this.segments.filter((_, i) => i % every === 0);
    const trunkGeo = trunkGeometry(0.95, true);
    setInstanceRandoms(trunkGeo, stocks.map((s) => s.r));
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat.material, stocks.length);
    trunks.name = 'VineStocks';
    stocks.forEach((s, i) => {
      this.e.set(0, s.r * Math.PI * 2, 0);
      this.q.setFromEuler(this.e);
      this.m.compose(this.p.set(s.x + s.len * 0.5, s.y, s.z), this.q, this.s.set(1, 0.9 + s.r * 0.2, 1));
      trunks.setMatrixAt(i, this.m);
    });
    trunks.castShadow = false;
    trunks.receiveShadow = true;

    // Arbor.
    const bayL = this.bays[0]?.len ?? POST_SPACING;
    const canopyGeo = canopyGeometry(bayL);
    setInstanceRandoms(canopyGeo, this.bays.map((b) => b.r));
    this.canopy = new THREE.InstancedMesh(canopyGeo, leaves.material, this.bays.length);
    this.canopy.customDepthMaterial = leaves.depth;
    this.canopy.name = 'ArborCanopy';
    this.bays.forEach((b, i) => {
      const k = b.r - 0.5;
      this.canopy.setColorAt(i, tint.setRGB(1 + k * 0.1, 1 + k * 0.05, 1 - k * 0.1));
    });
    const bayGeo = bayFrameGeometry(bayL);
    setInstanceRandoms(bayGeo, this.bays.map((b) => b.r));
    this.bayFrames = new THREE.InstancedMesh(bayGeo, wood.material, this.bays.length);
    this.bayFrames.customDepthMaterial = wood.depth;
    this.bayFrames.name = 'ArborFrame';
    const climbGeo = trunkGeometry(ARBOR_HEIGHT, false);
    const climbers = this.bays.flatMap((b) => [-1, 1].map((sd) => ({ x: b.x + 0.25, z: sd * (ARBOR_HALF - 0.2), y: b.y, r: (b.r + (sd > 0 ? 0.37 : 0)) % 1 })));
    setInstanceRandoms(climbGeo, climbers.map((c) => c.r));
    const climb = new THREE.InstancedMesh(climbGeo, trunkMat.material, climbers.length);
    climb.name = 'ArborStocks';
    climbers.forEach((c, i) => {
      this.e.set(0, c.r * 6.28, 0);
      this.q.setFromEuler(this.e);
      this.m.compose(this.p.set(c.x, c.y, c.z), this.q, this.s.set(1, 1, 1));
      climb.setMatrixAt(i, this.m);
    });
    climb.castShadow = true;

    for (const im of [this.hedge, this.frames, this.canopy, this.bayFrames]) {
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.castShadow = true;
      im.receiveShadow = true;
    }
    this.frames.castShadow = q.level === 'high';

    // ------------------------------------------------------------ grapes
    const crng = createRng(4343);
    const addCluster = (x: number, y: number, z: number, scale: number) => {
      const c: Cluster = { x, y, z, rot: crng() * 6.28, scale, r: crng(), color: Math.floor(crng() * GRAPE_COLORS.length), groundY: ground(x, z) };
      const key = binKey(x, z);
      let list = this.bins.get(key);
      if (!list) this.bins.set(key, (list = []));
      list.push(this.clusters.length);
      this.clusters.push(c);
    };
    for (const s of this.segments) {
      for (let k = 0; k < 3; k++) {
        const side = k % 2 === 0 ? -1 : 1;
        addCluster(s.x + (k + 0.3 + crng() * 0.4) * (s.len / 3), s.y + 1.32 + crng() * 0.3, s.z + side * (HEDGE_HALF + 0.03), 0.85 + crng() * 0.35);
      }
    }
    for (const b of this.bays) {
      if (b.len <= 0) continue;
      for (let k = 0; k < 4; k++) {
        const zz = (k % 2 === 0 ? -1 : 1) * (0.6 + crng() * 1.4);
        addCluster(b.x + (k + 0.5) * (b.len / 4) + (crng() - 0.5) * 0.3, b.y + ARBOR_HEIGHT - 0.02, zz, 1.05 + crng() * 0.3);
      }
    }
    const maxVisible = Math.min(this.clusters.length, q.level === 'high' ? 2600 : q.level === 'medium' ? 1500 : 700);
    const grapeGeo = grapeGeometry();
    this.grapeRand = setInstanceRandoms(grapeGeo, new Float32Array(maxVisible));
    this.grapeRand.setUsage(THREE.DynamicDrawUsage);
    this.grapes = new THREE.InstancedMesh(grapeGeo, grapeMat.material, maxVisible);
    this.grapes.customDepthMaterial = grapeMat.depth;
    this.grapes.name = 'Grapes';
    this.grapes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.grapes.setColorAt(0, GRAPE_COLORS[0]);
    this.grapes.count = 0;
    this.grapes.frustumCulled = false;
    this.grapes.castShadow = q.level === 'high';

    for (const e of rowEnds) this.solids.push({ kind: 'circle', x: e.x, z: e.z, r: 0.08, y0: e.y, y1: e.y + ROW_POST_H });
    for (const s of stocks) {
      const [x, z, rot] = [s.x + s.len * 0.5, s.z, s.r * Math.PI * 2];
      this.solids.push({ kind: 'circle', x, z, r: 0.18, y0: s.y, y1: s.y + 1.1 }, { kind: 'rect', x, z, hw: 0.78, hd: 0.1, rot, y0: s.y + 0.75, y1: s.y + 1.15 });
    }
    for (const c of climbers) this.solids.push({ kind: 'circle', x: c.x, z: c.z, r: 0.18, y0: c.y, y1: c.y + ARBOR_HEIGHT });
    this.addLeaning();

    this.geometries.push(hedgeGeo, frameGeo, endGeo, trunkGeo, canopyGeo, bayGeo, climbGeo, grapeGeo);
    this.object.add(this.hedge, this.frames, endPosts, trunks, this.canopy, this.bayFrames, climb, this.grapes);
    this.applyRuin(0);
  }

  /** How far a trellis leans to its side by now (radians). */
  private leaning(s: Segment, maxFall: number): number {
    const k = itemRuin(phase(this.opts.shared.uRuin.value, VINE_PHASES.collapse), s.r, 0.55);
    return (s.falls ? k * maxFall : k * 0.3) * s.side;
  }

  /** The trellises as solid things, wherever their collapse has brought them (applyRuin). */
  private addLeaning(): void {
    const ruin = this.opts.shared.uRuin;
    const lean = (s: Segment, maxFall: number, z: number, low: number, high: number, half: number, hw = s.len / 2, when?: () => boolean): void => {
      const sunk = (): number => itemRuin(phase(ruin.value, VINE_PHASES.collapse), s.r, 0.55) * 0.08;
      this.solids.push({ kind: 'lean', x: hw === s.len / 2 ? s.x + hw : s.x, z: s.z + z, y0: s.y, y1: s.y + high, hw, half, foot: s.y, low, high, angle: () => this.leaning(s, maxFall), sunk, when });
    };
    // Until then the collision's own list has them.
    const giving = (): boolean => ruin.value > 0;
    for (const s of this.segments) lean(s, ROW_FALL, 0, 0, HEDGE_TOP + 0.04, HEDGE_HALF + 0.16, s.len / 2, giving);
    // The roof of the closing frame reaches as far beyond it as any other.
    const len = this.bays[0].len;
    for (const bay of this.bays) {
      for (const side of [-1, 1]) lean(bay, BAY_FALL, side * ARBOR_HALF, 0, ARBOR_HEIGHT, 0.1, 0.1, giving);
      const b = { ...bay, len };
      lean(b, BAY_FALL, 0, ARBOR_HEIGHT - 0.1, ARBOR_HEIGHT + 0.52, ARBOR_HALF + 0.77);
      for (const side of [-1, 1]) lean(b, BAY_FALL, side * (ARBOR_HALF + 0.35), ARBOR_HEIGHT - 0.85, ARBOR_HEIGHT, 0.27);
    }
  }

  /**
   * Positions of segments and bays for the given ruin. A trellis collapses
   * like a parallelogram: its posts lean over from their bases and the
   * frame and vines above them drop sideways — a shear, so nothing lifts
   * off the ground.
   */
  private applyRuin(ruin: number): void {
    const collapse = phase(ruin, VINE_PHASES.collapse);
    const put = (list: Segment[], meshes: THREE.InstancedMesh[], maxFall: number) => {
      list.forEach((s, i) => {
        const k = itemRuin(collapse, s.r, 0.55);
        const fall = s.falls ? k * maxFall : k * 0.3;
        const c = Math.cos(fall);
        const sn = Math.sin(fall) * s.side;
        // (x, y, z) -> (x, y·cos, z + y·sin): lean towards `side`, sinking as it goes.
        this.m.set(1, 0, 0, s.x, 0, c, 0, s.y - k * 0.08, 0, sn, 1, s.z, 0, 0, 0, 1);
        for (const im of meshes) im.setMatrixAt(i, this.m);
      });
      for (const im of meshes) im.instanceMatrix.needsUpdate = true;
    };
    put(this.segments, [this.hedge, this.frames], ROW_FALL);
    put(this.bays, [this.canopy, this.bayFrames], BAY_FALL);
    for (const im of [this.hedge, this.frames, this.canopy, this.bayFrames]) im.computeBoundingSphere();
  }

  private updateGrapes(cam: THREE.Vector3, ruin: number): void {
    const R = this.grapeRadius;
    const fruit = phase(ruin, VINE_PHASES.fruit);
    const collapse = phase(ruin, VINE_PHASES.collapse);
    const max = this.grapeRand.count;
    let n = 0;
    const cx0 = Math.floor((cam.x - R) / BIN);
    const cx1 = Math.floor((cam.x + R) / BIN);
    const cz0 = Math.floor((cam.z - R) / BIN);
    const cz1 = Math.floor((cam.z + R) / BIN);
    if (cam.y < 60) {
      for (let cx = cx0; cx <= cx1 && n < max; cx++) {
        for (let cz = cz0; cz <= cz1 && n < max; cz++) {
          const list = this.bins.get(cx * 4096 + cz);
          if (!list) continue;
          for (const i of list) {
            const c = this.clusters[i];
            const dx = c.x - cam.x;
            const dz = c.z - cam.z;
            if (dx * dx + dz * dz > R * R) continue;
            // Fruit drops once shrivelled (most of it), the rest falls with the trellis.
            const fr = clamp01(fruit * 1.4 - c.r * 0.4);
            const drop = smoothstep(0.55, 1, fr) * (c.r < 0.8 ? 1 : collapse);
            const y = c.y + (c.groundY + 0.03 - c.y) * drop;
            this.e.set(drop * 1.4 * (c.r - 0.5) * 2, c.rot, drop * 1.2);
            this.q.setFromEuler(this.e);
            this.m.compose(this.p.set(c.x + drop * (c.r - 0.5) * 0.6, y, c.z), this.q, this.s.setScalar(c.scale));
            this.grapes.setMatrixAt(n, this.m);
            this.grapes.setColorAt(n, GRAPE_COLORS[c.color]);
            (this.grapeRand.array as Float32Array)[n] = c.r;
            n++;
            if (n >= max) break;
          }
        }
      }
    }
    this.grapes.count = n;
    this.grapes.instanceMatrix.needsUpdate = true;
    if (this.grapes.instanceColor) this.grapes.instanceColor.needsUpdate = true;
    this.grapeRand.needsUpdate = true;
  }

  update(ctx: FrameContext): void {
    const ruin = this.opts.shared.uRuin.value;
    if (Math.abs(ruin - this.lastRuin) > 0.0005 || (ruin !== this.lastRuin && (ruin === 0 || ruin === 1))) {
      this.applyRuin(ruin);
    }
    const cam = ctx.camera.position;
    const moved = cam.distanceToSquared(this.lastCam) > 4;
    const t = ctx.time;
    if (moved || Math.abs(ruin - this.lastRuin) > 0.0005 || t - this.lastGrapeUpdate > 2) {
      if (moved || t - this.lastGrapeUpdate > 0.15 || this.lastGrapeUpdate < 0) {
        this.updateGrapes(cam, ruin);
        this.lastCam.copy(cam);
        this.lastGrapeUpdate = t;
      }
    }
    this.lastRuin = ruin;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}

const BIN = 12;
function binKey(x: number, z: number): number {
  return Math.floor(x / BIN) * 4096 + Math.floor(z / BIN);
}

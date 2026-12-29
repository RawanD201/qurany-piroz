import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, type Placement, flowerPlacements, grassPlacements, olivePlacements, rockPlacements, shrubPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { perPoint } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';

/**
 * Per-vertex attributes of the plant geometries:
 *  color  — base colour (linear)
 *  aSway  — how much the vertex moves in the wind
 *  aLeaf  — 1 for foliage (tinted dry → green and filled out by uLife), 0 for wood
 */
function finish(geo: THREE.BufferGeometry, color: THREE.Color, sway: (y: number) => number, leaf: number): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  const sw = new Float32Array(n);
  const lf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    col[i * 3] = color.r;
    col[i * 3 + 1] = color.g;
    col[i * 3 + 2] = color.b;
    sw[i] = sway(g.attributes.position.getY(i));
    lf[i] = leaf;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
  g.setAttribute('aLeaf', new THREE.BufferAttribute(lf, 1));
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const m = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  m.computeBoundingSphere();
  return m;
}

/** A tapered limb between two points, slightly bent. */
function limb(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, segs = 5): THREE.BufferGeometry {
  const dir = b.clone().sub(a);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, segs, 3, true);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
}

/** A lumpy foliage blob. */
function blob(c: THREE.Vector3, r: number, seed: number, detail = 1): THREE.BufferGeometry {
  // An indexed sphere, lumpy but smoothly shaded (shared vertices keep the normals soft).
  const g = new THREE.SphereGeometry(r, 7 + detail * 3, 5 + detail * 2);
  const p = g.attributes.position;
  const rng = createRng(seed);
  const lump = new Map<string, number>();
  for (let i = 0; i < p.count; i++) {
    // Seam vertices share a key so the surface stays closed.
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    let k = lump.get(key);
    if (k === undefined) {
      k = 0.8 + rng() * 0.35;
      lump.set(key, k);
    }
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k);
  }
  g.translate(c.x, c.y, c.z);
  g.computeVertexNormals();
  return g;
}

/**
 * An old olive tree (original low-poly model): a short, twisted, split trunk
 * and a few rounded, sparse masses of grey-green leaves.
 */
export function oliveGeometry(seed: number, size = 1): THREE.BufferGeometry {
  const rng = createRng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const wood = new THREE.Color(0x5c4a3a);
  const leaves = new THREE.Color(0x949a76);
  const base = new THREE.Vector3(0, 0, 0);
  const fork = new THREE.Vector3((rng() - 0.5) * 0.6, 1.5 * size, (rng() - 0.5) * 0.6);
  parts.push(finish(limb(base, fork, 0.42 * size, 0.3 * size, 7), wood, () => 0, 0));
  const crowns: THREE.Vector3[] = [];
  const nb = 3 + Math.floor(rng() * 2);
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * Math.PI * 2 + rng() * 0.8;
    const tip = new THREE.Vector3(fork.x + Math.cos(a) * (1.1 + rng()) * size, fork.y + (1.0 + rng() * 1.1) * size, fork.z + Math.sin(a) * (1.1 + rng()) * size);
    parts.push(finish(limb(fork, tip, 0.22 * size, 0.1 * size), wood, (y) => y * 0.02, 0));
    crowns.push(tip);
  }
  for (let i = 0; i < crowns.length; i++) {
    const c = crowns[i];
    parts.push(finish(blob(new THREE.Vector3(c.x, c.y + 0.4 * size, c.z), (1.3 + rng() * 0.5) * size, seed * 7 + i), leaves, (y) => 0.25 + y * 0.03, 1));
  }
  parts.push(finish(blob(new THREE.Vector3(fork.x, fork.y + 1.9 * size, fork.z), 1.6 * size, seed * 11), leaves, (y) => 0.25 + y * 0.03, 1));
  return merge(parts);
}

function shrubGeometry(): THREE.BufferGeometry {
  const parts = [
    finish(blob(new THREE.Vector3(0, 0.35, 0), 0.75, 77), new THREE.Color(0x7c7650), (y) => y * 0.3, 1),
    finish(blob(new THREE.Vector3(0.45, 0.25, 0.2), 0.45, 78), new THREE.Color(0x6e6a48), (y) => y * 0.3, 1),
  ];
  return merge(parts);
}

/** A tuft of grass blades (a fan of thin triangles). */
function grassGeometry(): THREE.BufferGeometry {
  const rng = createRng(31);
  const pos: number[] = [];
  const blades = 12;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2 + rng() * 0.5;
    const r = 0.03 + rng() * 0.09;
    const h = 0.16 + rng() * 0.26;
    const lean = 0.06 + rng() * 0.14;
    const bx = Math.cos(a) * r;
    const bz = Math.sin(a) * r;
    const w = 0.014;
    const px = -Math.sin(a) * w;
    const pz = Math.cos(a) * w;
    pos.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, bx + Math.cos(a) * lean, h, bz + Math.sin(a) * lean);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // Grass normals point up so tufts are lit like the ground.
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  return finish(g, new THREE.Color(0xc9b47c), (y) => y * 2.2, 1);
}

/** A small flower: a few petals around a centre, facing up. */
function flowerGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const stem = new THREE.CylinderGeometry(0.008, 0.01, 0.28, 3, 1, true);
  stem.translate(0, 0.14, 0);
  parts.push(finish(stem, new THREE.Color(0x4a6a2a), (y) => y * 1.2, 0));
  for (let i = 0; i < 5; i++) {
    const p = new THREE.CircleGeometry(0.045, 5);
    p.rotateX(-Math.PI / 2 + 0.35);
    p.translate(0, 0, 0.04);
    p.rotateY((i / 5) * Math.PI * 2);
    p.translate(0, 0.28, 0);
    // Petal colour comes from the instance colour (white = take the instance colour).
    parts.push(finish(p, new THREE.Color(0xffffff), () => 0.4, 1));
  }
  return merge(parts);
}

function rockGeometry(): THREE.BufferGeometry {
  const g = new THREE.DodecahedronGeometry(1, 1);
  const p = g.attributes.position;
  const rng = createRng(91);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.7 + rough(i) * 0.5;
    p.setXYZ(i, p.getX(i) * k * 1.3, p.getY(i) * k * 0.75, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return finish(g, new THREE.Color(0xffffff), () => 0, 0);
}

interface PlantMaterialOptions {
  name: string;
  rough: number;
  sway: number;
  /** Flowers: hidden until life returns (per-instance threshold in aSeed). */
  bloom?: boolean;
  /** Grass: grows a little taller when green. */
  grow?: boolean;
  /** Per-mesh uniform scale of the foliage (the growing sapling). */
  leafScale?: THREE.IUniform<number>;
  /** Height of the point the foliage shrinks towards (m). */
  center?: number;
}

/**
 * Plants: old olive trees, shrubs, grass tufts, wild flowers and boulders,
 * as instanced meshes. The foliage is dry, dusty and sparse in the ruins and
 * fills out and greens with uLife — a symbolic image of life returning to the
 * land (cf. 30:50), not a claim about the town's history. The two trees at
 * the resting place are separate: an old tree that gives shade, and a sapling
 * that grows while the hundred years pass (a visual measure of time).
 */
export class Vegetation {
  readonly object = new THREE.Group();
  /** Story trees (pickable: the growing tree). */
  readonly sapling: THREE.Mesh;
  readonly oldTree: THREE.Mesh;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly saplingBase = new THREE.Vector3();

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Vegetation';
    const q = opts.quality;
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);

    const oliveGeos = [oliveGeometry(3, 1), oliveGeometry(5, 1.1), oliveGeometry(8, 0.9)];
    const shrubGeo = shrubGeometry();
    const grassGeo = grassGeometry();
    const flowerGeo = flowerGeometry();
    const rockGeo = rockGeometry();
    this.geometries.push(...oliveGeos, shrubGeo, grassGeo, flowerGeo, rockGeo);

    const treeMat = this.plantMaterial({ name: 'Olive', rough: 0.9, sway: 0.6, center: 2.8 });
    const shrubMat = this.plantMaterial({ name: 'Shrub', rough: 0.95, sway: 0.4 });
    const grassMat = this.plantMaterial({ name: 'Grass', rough: 1, sway: 1, grow: true });
    const flowerMat = this.plantMaterial({ name: 'Flowers', rough: 0.8, sway: 0.8, bloom: true });
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    rockMat.name = 'Rock';
    this.materials.push(rockMat);

    const rng = createRng(4321);
    const build = (
      name: string,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      list: Placement[],
      o: { tint?: THREE.Color[]; yScale?: number; sink?: number; shadows: boolean; seed?: boolean },
    ): THREE.InstancedMesh | null => {
      if (!list.length) return null;
      addRelief(mat, { kind: mat.side === THREE.DoubleSide ? 'plant' : 'ground', level: this.opts.quality.level });
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      im.name = name;
      const m = new THREE.Matrix4();
      const qn = new THREE.Quaternion();
      const s = new THREE.Vector3();
      const pos = new THREE.Vector3();
      const up = new THREE.Vector3(0, 1, 0);
      const seeds = new Float32Array(list.length);
      list.forEach((p, i) => {
        qn.setFromAxisAngle(up, p.rot);
        s.set(p.scale, p.scale * (o.yScale ?? 1), p.scale);
        pos.set(p.x, ground(p.x, p.z) - (o.sink ?? 0) * p.scale, p.z);
        m.compose(pos, qn, s);
        im.setMatrixAt(i, m);
        if (o.tint) im.setColorAt(i, o.tint[Math.floor(rng() * o.tint.length)]);
        seeds[i] = rng();
      });
      if (o.seed) geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = o.shadows;
      im.receiveShadow = true;
      im.computeBoundingSphere();
      this.object.add(im);
      return im;
    };

    const olives = olivePlacements(q.vegetationScale);
    oliveGeos.forEach((g, k) => build(`Olives${k}`, g, treeMat, olives.filter((_, i) => i % 3 === k), { shadows: q.level !== 'low', sink: 0.1 }));
    build('Shrubs', shrubGeo, shrubMat, shrubPlacements(q.vegetationScale), { shadows: false, sink: 0.1, tint: [0xffffff, 0xf0f0e0, 0xe0e4cc, 0xfff4dc].map((c) => new THREE.Color(c)) });
    build('Grass', grassGeo, grassMat, grassPlacements(q.vegetationScale), { shadows: false, seed: true });
    build('Flowers', flowerGeo, flowerMat, flowerPlacements(q.vegetationScale), {
      shadows: false,
      seed: true,
      tint: [0xd8423a, 0xe8c640, 0xf2efe6, 0xb85ab8, 0xd8423a, 0xe8c640].map((c) => new THREE.Color(c)),
    });
    build('Rocks', rockGeo, rockMat, rockPlacements(q.vegetationScale), { shadows: q.level === 'high', sink: 0.35, tint: [0xa89a86, 0x988a78, 0x8a7c6c, 0xb4a690].map((c) => new THREE.Color(c)) });

    // The old tree at the resting place (gives shade).
    const L = LOCATIONS;
    const oldGeo = oliveGeometry(21, 1.45);
    this.geometries.push(oldGeo);
    this.oldTree = new THREE.Mesh(oldGeo, treeMat);
    this.oldTree.name = 'OldTree';
    this.oldTree.position.set(L.oldTree.x, ground(L.oldTree.x, L.oldTree.z) - 0.15, L.oldTree.z);
    this.oldTree.rotation.y = 0.6;
    this.oldTree.castShadow = true;
    this.oldTree.receiveShadow = true;
    this.oldTree.userData.hotspot = 'tree';
    // The sapling that grows with the years.
    const sapGeo = oliveGeometry(34, 1.05);
    this.geometries.push(sapGeo);
    const leafScale = { value: 1 };
    const sapMat = this.plantMaterial({ name: 'Sapling', rough: 0.9, sway: 0.6, leafScale, center: 2.8 });
    this.sapling = new THREE.Mesh(sapGeo, sapMat);
    this.sapling.name = 'Sapling';
    this.saplingBase.set(L.sapling.x, ground(L.sapling.x, L.sapling.z) - 0.1, L.sapling.z);
    this.sapling.position.copy(this.saplingBase);
    this.sapling.castShadow = true;
    this.sapling.receiveShadow = true;
    this.sapling.userData.hotspot = 'tree';
    this.sapling.userData.leafScale = leafScale;
    this.object.add(this.oldTree, this.sapling);
  }

  private plantMaterial(o: PlantMaterialOptions): THREE.MeshStandardMaterial {
    const shared = this.opts.shared;
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough, metalness: 0, side: THREE.DoubleSide });
    m.name = o.name;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shared.uTime;
      shader.uniforms.uWind = shared.uWind;
      shader.uniforms.uLife = shared.uLife;
      shader.uniforms.uLeafScale = o.leafScale ?? { value: 1 };
      const seedDecl = o.bloom || o.grow ? 'attribute float aSeed;' : 'const float aSeed = 0.5;';
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute float aSway;
          attribute float aLeaf;
          ${seedDecl}
          uniform float uTime;
          uniform float uWind;
          uniform float uLife;
          uniform float uLeafScale;
          varying float vLeaf;
          varying float vSeed;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vLeaf = aLeaf;
          vSeed = aSeed;
          #ifdef USE_INSTANCING
            float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07;
          #else
            float ph = 0.0;
          #endif
          // Foliage: sparse and shrunken when dry, full when life returns.
          float full = mix(0.72, 1.0, uLife) * uLeafScale;
          ${o.bloom ? 'full = smoothstep(aSeed * 0.6 + 0.3, aSeed * 0.6 + 0.4, uLife);' : ''}
          ${o.grow ? 'full = mix(0.8, 1.2, uLife);' : ''}
          if (aLeaf > 0.5 || ${o.bloom || o.grow ? 'true' : 'false'}) {
            vec3 c = vec3(0.0, ${(o.center ?? 0).toFixed(2)}, 0.0);
            transformed = c + (transformed - c) * full;
          }
          float w = (0.2 + uWind) * aSway * ${o.sway.toFixed(2)} * (0.6 + 0.4 * uLife);
          transformed.x += sin(uTime * 1.3 + ph) * w * 0.12 + sin(uTime * 3.1 + ph * 2.0 + position.y) * w * 0.04;
          transformed.z += cos(uTime * 1.1 + ph * 1.3) * w * 0.08;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uLife;\nvarying float vLeaf;\nvarying float vSeed;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          if (vLeaf > 0.5) {
            ${
              o.bloom
                ? ''
                : `vec3 dry = diffuseColor.rgb * vec3(1.05, 0.98, 0.86);
            vec3 lush = diffuseColor.rgb * vec3(0.42, 0.78, 0.36) * (0.85 + 0.3 * vSeed);
            diffuseColor.rgb = mix(dry, lush, uLife);`
            }
          }`,
        );
    };
    // The generated shader differs per option set; keep the programs apart.
    m.customProgramCacheKey = () => `plant:${o.name}:${o.bloom ? 1 : 0}:${o.grow ? 1 : 0}:${o.center ?? 0}:${o.sway}:${o.leafScale ? 1 : 0}`;
    this.materials.push(m);
    return m;
  }

  /** The sapling grows into a young tree over the hundred years (years01 = 0..1). */
  setYears(years01: number): void {
    const g = 0.12 + 0.88 * smoothstep(0, 1, years01);
    this.sapling.scale.set(g, g, g);
    const ls = this.sapling.userData.leafScale as { value: number };
    ls.value = 0.75 + 0.25 * g;
    this.sapling.position.copy(this.saplingBase);
  }

  update(_ctx: FrameContext): void {
    /* Animation is entirely in the shaders (wind, life). */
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

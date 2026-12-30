import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Solid } from '../../controls/solid/solids';
import { createRng, fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Placement, cropPlacements, scrubPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { createPlantMaterials, setInstanceRandoms } from './plantMaterial';
import { perPoint, smoothNormals } from '../../gfx/whole';

/** Three crossed cards forming one tuft of grain. */
function tuftGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 2; i++) {
    const g = new THREE.PlaneGeometry(1.0, 0.86, 1, 1);
    g.translate(0, 0.43, 0);
    g.rotateY((i * Math.PI) / 2 + 0.4);
    parts.push(g);
  }
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  // Soft, mostly upward normals so the tufts read as a field rather than cards.
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) {
    const v = new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)).multiplyScalar(0.35);
    v.y += 1;
    v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, list: Placement[], ground: (x: number, z: number) => number, yScale: number, sink: number): THREE.InstancedMesh {
  const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  const p = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  list.forEach((pl, i) => {
    q.setFromAxisAngle(up, pl.rot);
    s.set(pl.scale, pl.scale * yScale, pl.scale);
    p.set(pl.x, ground(pl.x, pl.z) - sink * pl.scale, pl.z);
    m.compose(p, q, s);
    im.setMatrixAt(i, m);
  });
  im.count = list.length;
  im.computeBoundingSphere();
  return im;
}

/**
 * The tillage between the gardens (18:32 "and had put between them
 * tillage") as a field of grain — the Quran does not say which crop — plus
 * the dry scrub and rocks of the surrounding land.
 */
export class Crops {
  readonly object = new THREE.Group();
  /** The bushes and rocks. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; grainTexture: THREE.Texture }) {
    this.object.name = 'Crops';
    const q = opts.quality;
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);

    const tufts = cropPlacements(q.vegetationScale);
    const tuftGeo = tuftGeometry();
    setInstanceRandoms(tuftGeo, tufts.map((t) => t.r));
    this.geometries.push(tuftGeo);
    const grain = createPlantMaterials({
      name: 'Grain',
      shared: opts.shared,
      map: opts.grainTexture,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9,
      spread: 0.55,
      vertex: `
        float hk = position.y / 0.86;
        float w = (0.3 + uWind) * 0.1 * hk * hk;
        transformed.x += sin(uTime * 2.1 + ph) * w;
        transformed.z += sin(uTime * 1.7 + ph * 1.3) * w * 0.7;
        // Withered grain lodges: it bends over and flattens.
        transformed.y *= 1.0 - iRuin * 0.55;
        transformed.x += iRuin * hk * 0.35 * (aRand - 0.3);`,
      fragment: `
        {
          vec3 green = vec3(0.72, 0.88, 0.5);
          vec3 gold = vec3(1.12, 0.98, 0.62);
          vec3 tint = mix(green, gold, smoothstep(0.35, 0.95, vMapUv.y) * (0.45 + 0.4 * vRand));
          diffuseColor.rgb = witherColor(diffuseColor.rgb * tint, vRuin * 0.9);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.05, 0.95, 0.85), smoothstep(0.6, 1.0, vRuin) * 0.5);
          float stalk = hash12(vec2(floor(vMapUv.x * 26.0), vRand * 13.0));
          if (stalk < smoothstep(0.3, 1.0, vRuin) * 0.85) discard;
        }`,
    });
    this.materials.push(grain.material, grain.depth);
    const field = instanced(tuftGeo, grain.material, tufts, ground, 1, 0.03);
    field.name = 'GrainField';
    field.customDepthMaterial = grain.depth;
    field.receiveShadow = true;
    field.castShadow = false;
    // Ripeness varies across the field in broad patches.
    const tint = new THREE.Color();
    tufts.forEach((t, i) => {
      const k = fbm2(t.x / 30, t.z / 30, 2, 7);
      field.setColorAt(i, tint.setRGB(0.9 + k * 0.25, 0.92 + k * 0.12, 0.85));
    });

    // Surrounding land: dry shrubs and rocks.
    const { shrubs, rocks } = scrubPlacements(q.vegetationScale);
    const shrubGeo = shrubGeometry();
    const rockGeo = rockGeometry();
    setInstanceRandoms(shrubGeo, shrubs.map((s) => s.r));
    setInstanceRandoms(rockGeo, rocks.map((s) => s.r));
    this.geometries.push(shrubGeo, rockGeo);
    const shrubMat = createPlantMaterials({
      name: 'Shrubs',
      shared: opts.shared,
      vertexColors: true,
      roughness: 0.95,
      vertex: `transformed.x += sin(uTime * 1.3 + ph) * 0.03 * (0.25 + uWind) * position.y;`,
    });
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    rockMat.name = 'Rocks';
    this.materials.push(shrubMat.material, shrubMat.depth, rockMat);
    const shrubMesh = instanced(shrubGeo, shrubMat.material, shrubs, ground, 0.8, 0.1);
    shrubMesh.name = 'Shrubs';
    const rockMesh = instanced(rockGeo, rockMat, rocks, ground, 0.7, 0.35);
    rockMesh.name = 'Rocks';
    this.addRound(shrubGeo, shrubs, ground, 0.8, 0.1);
    this.addRound(rockGeo, rocks, ground, 0.7, 0.35);
    const rng = createRng(4321);
    const shrubColors = [0x7a7448, 0x6a6640, 0x8a7e56, 0x5e603e, 0x8c8466].map((c) => new THREE.Color(c));
    const rockColors = [0x9a8672, 0x8a7a68, 0x7c6c5c, 0xa8927a].map((c) => new THREE.Color(c));
    shrubs.forEach((_, i) => shrubMesh.setColorAt(i, shrubColors[Math.floor(rng() * shrubColors.length)]));
    rocks.forEach((_, i) => rockMesh.setColorAt(i, rockColors[Math.floor(rng() * rockColors.length)]));
    shrubMesh.receiveShadow = true;
    rockMesh.receiveShadow = true;
    rockMesh.castShadow = q.level === 'high';
    this.object.add(field, shrubMesh, rockMesh);
  }

  /** Bushes and rocks, as round as they are. */
  private addRound(geo: THREE.BufferGeometry, list: readonly Placement[], ground: (x: number, z: number) => number, yScale: number, sink: number): void {
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox as THREE.Box3;
    for (const p of list) {
      const k = p.scale;
      const base = ground(p.x, p.z) - sink * k;
      const [cx, cz] = [((min.x + max.x) / 2) * k, ((min.z + max.z) / 2) * k];
      const [c, s] = [Math.cos(p.rot), Math.sin(p.rot)];
      this.solids.push({
        kind: 'rock', x: p.x + cx * c + cz * s, z: p.z - cx * s + cz * c, rot: p.rot,
        hw: ((max.x - min.x) / 2) * k, hd: ((max.z - min.z) / 2) * k, y0: base + min.y * k * yScale, y1: base + max.y * k * yScale,
      });
    }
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

function withColor(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3).fill(1);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

function shrubGeometry(): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.8, 1);
  const p = g.attributes.position;
  const rng = createRng(77);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.75 + rough(i) * 0.45;
    p.setXYZ(i, p.getX(i) * k * 1.2, Math.max(-0.15, p.getY(i) * k * 0.65) + 0.35, p.getZ(i) * k * 1.2);
  }
  smoothNormals(g);
  return withColor(g);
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
  return withColor(g);
}

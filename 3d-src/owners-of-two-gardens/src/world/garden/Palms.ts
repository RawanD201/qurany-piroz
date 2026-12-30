import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Solid } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Placement, palmPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { createPlantMaterials, setInstanceRandoms } from './plantMaterial';

/** Height of the palm model before per-instance scaling (m). */
const H = 10.5;

interface FrondBuild {
  pos: number[];
  uv: number[];
  base: number[];
  t: number[];
  idx: number[];
}

/**
 * One frond as two angled half-strips (the leaflets of a date palm form a
 * shallow V). `aBase` is the frond's attachment point and `aT` the position
 * along it, used by the shader to droop the frond as it withers.
 */
function addFrond(b: FrondBuild, top: THREE.Vector3, yaw: number, lift: number, len: number, segs: number, rngv: () => number): void {
  const dir = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const start = b.pos.length / 3;
  for (let s = 0; s <= segs; s++) {
    const t = s / segs;
    // Arching: rises first, then bends down towards the tip.
    const along = t * len;
    const rise = Math.sin(t * Math.PI * 0.5) * lift - t * t * len * 0.45;
    const center = top.clone().addScaledVector(dir, along * Math.cos(0.15)).add(new THREE.Vector3(0, rise, 0));
    const w = (0.12 + Math.sin(Math.PI * Math.min(1, t * 1.05)) * 0.62) * (0.9 + rngv() * 0.2);
    const droopV = 0.22 * w;
    // Left half (v 0 .. 0.5), centre, right half (0.5 .. 1).
    const left = center.clone().addScaledVector(side, -w).add(new THREE.Vector3(0, droopV, 0));
    const right = center.clone().addScaledVector(side, w).add(new THREE.Vector3(0, droopV, 0));
    for (const [p, v] of [
      [left, 0],
      [center, 0.5],
      [right, 1],
    ] as const) {
      b.pos.push(p.x, p.y, p.z);
      b.uv.push(t, v);
      b.base.push(top.x, top.y, top.z);
      b.t.push(t);
    }
    if (s < segs) {
      const a = start + s * 3;
      const n = a + 3;
      // Counter-clockwise seen from above: front faces up.
      b.idx.push(a, a + 1, n, a + 1, n + 1, n, a + 1, a + 2, n + 1, a + 2, n + 2, n + 1);
    }
  }
}

function frondGeometry(fronds: number, segs: number): THREE.BufferGeometry {
  const rng = createRng(12);
  const b: FrondBuild = { pos: [], uv: [], base: [], t: [], idx: [] };
  const top = new THREE.Vector3(0.7, H, 0);
  for (let i = 0; i < fronds; i++) {
    const yaw = (i / fronds) * Math.PI * 2 + rng() * 0.35;
    const tier = i % 3;
    const lift = tier === 0 ? 1.4 : tier === 1 ? 0.7 : 0.1;
    addFrond(b, top.clone().add(new THREE.Vector3(0, -tier * 0.18, 0)), yaw, lift, 3.6 + rng() * 1.2, segs, rng);
  }
  // A few young fronds pointing up from the heart of the crown.
  for (let i = 0; i < 3; i++) addFrond(b, top.clone().add(new THREE.Vector3(0, 0.1, 0)), rng() * 6.28, 2.2, 2.2, Math.max(3, segs - 2), rng);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
  g.setAttribute('aBase', new THREE.Float32BufferAttribute(b.base, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(b.t, 1));
  g.setIndex(b.idx);
  g.computeVertexNormals();
  // Soften the lighting: bias normals upwards.
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) {
    const v = new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i));
    if (v.y < 0) v.multiplyScalar(-1);
    v.y += 0.8;
    v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

function colored(g: THREE.BufferGeometry, color: (y: number, x: number, z: number) => THREE.Color, part: number): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  if (ng.attributes.uv) ng.deleteAttribute('uv');
  const p = ng.attributes.position;
  const col = new Float32Array(p.count * 3);
  const prt = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const c = color(p.getY(i), p.getX(i), p.getZ(i));
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
    prt[i] = part;
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
  ng.setAttribute('aPart', new THREE.BufferAttribute(prt, 1));
  return ng;
}

/** Trunk with leaf-base "boots", the crown's base, and hanging bunches of dates. */
function trunkGeometry(sides: number, bunches: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.2, 0.3, H, sides, 9, true);
  trunk.translate(0, H / 2, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    const t = y / H;
    const ring = 1 + 0.1 * Math.max(0, Math.sin(y * 8.5));
    tp.setX(i, tp.getX(i) * ring + t * t * 0.7);
    tp.setZ(i, tp.getZ(i) * ring);
  }
  trunk.computeVertexNormals();
  const bark = new THREE.Color(0x6b5440);
  const barkDark = new THREE.Color(0x4a3a2c);
  parts.push(colored(trunk, (y) => (Math.sin(y * 8.5) > 0.3 ? bark : barkDark).clone(), 0));
  const crown = new THREE.SphereGeometry(0.42, sides, 4);
  crown.scale(1, 0.8, 1);
  crown.translate(0.7, H - 0.1, 0);
  parts.push(colored(crown, () => new THREE.Color(0x5a5a2c), 0));
  const rng = createRng(31);
  const dateCols = [0xc0561c, 0x9a3a14, 0xd8a028, 0x8a2c12].map((c) => new THREE.Color(c));
  for (let i = 0; i < bunches; i++) {
    const a = (i / bunches) * Math.PI * 2 + rng() * 0.5;
    const r = 0.5;
    const bunch = new THREE.ConeGeometry(0.26, 0.85, 6, 2);
    bunch.rotateZ(Math.PI);
    const bp = bunch.attributes.position;
    for (let k = 0; k < bp.count; k++) {
      // Lumpy surface: individual dates.
      const j = 1 + 0.18 * Math.sin(bp.getX(k) * 40 + bp.getY(k) * 33) * Math.cos(bp.getZ(k) * 37);
      bp.setXYZ(k, bp.getX(k) * j, bp.getY(k), bp.getZ(k) * j);
    }
    bunch.translate(0.7 + Math.cos(a) * r, H - 0.85, -Math.sin(a) * r);
    const c = dateCols[i % dateCols.length];
    parts.push(colored(bunch, () => c, 2));
    const stalk = new THREE.CylinderGeometry(0.025, 0.025, 0.6, 3, 1, true);
    stalk.rotateZ(0.6);
    stalk.rotateY(a);
    stalk.translate(0.7 + Math.cos(a) * r * 0.6, H - 0.35, -Math.sin(a) * r * 0.6);
    parts.push(colored(stalk, () => new THREE.Color(0xb08a3a), 2));
  }
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

/**
 * Date palms around both gardens (18:32 "We had surrounded both with
 * date-palms") and a few along the river. As the gardens are ruined the dates
 * fall, and the fronds brown, droop and thin.
 */
export class Palms {
  readonly object = new THREE.Group();
  readonly placements: Placement[];
  /** Trunks, which lean a little, and crowns. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; frondTexture: THREE.Texture }) {
    this.object.name = 'Palms';
    const q = opts.quality;
    this.placements = palmPlacements(q.palmRows);
    const n = this.placements.length;
    const low = q.level === 'low';
    const frondGeo = frondGeometry(low ? 11 : 15, low ? 4 : 5);
    const trunkGeo = trunkGeometry(low ? 5 : 7, low ? 3 : 4);
    const rands = this.placements.map((p) => p.r);
    setInstanceRandoms(frondGeo, rands);
    setInstanceRandoms(trunkGeo, rands);
    this.geometries.push(frondGeo, trunkGeo);

    const fronds = createPlantMaterials({
      name: 'PalmFronds',
      shared: opts.shared,
      map: opts.frondTexture,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.75,
      spread: 0.5,
      translucency: 0.15,
      uniforms: { uRuinA: { value: 0.3 }, uRuinB: { value: 1.0 } },
      vertexHead: 'attribute vec3 aBase;\nattribute float aT;',
      vertex: `
        float fr = clamp((uRuin - uRuinA) / (uRuinB - uRuinA) * 1.5 - aRand * 0.5, 0.0, 1.0);
        vRuin = fr;
        vec3 rel = position - aBase;
        float lenH = length(rel.xz);
        vec2 dh = lenH > 1e-4 ? rel.xz / lenH : vec2(1.0, 0.0);
        // Droop: rotate the frond down about its base; broken fronds hang.
        float broken = step(0.72, fract(aBase.y * 3.1 + aRand * 7.3 + dh.x * 2.0));
        float droop = fr * (0.55 + 0.9 * broken) * (0.35 + aT);
        float sway = sin(uTime * 1.1 + ph + aT * 1.5) * (0.04 + 0.08 * uWind) * aT;
        float ang = -droop + sway;
        float ca = cos(ang);
        float sa = sin(ang);
        float h2 = lenH * ca - rel.y * sa;
        float y2 = lenH * sa + rel.y * ca;
        transformed = aBase + vec3(dh.x * h2, y2, dh.y * h2);
        transformed.x += sin(uTime * 0.9 + ph) * 0.06 * (0.3 + uWind);`,
      fragment: `
        {
          diffuseColor.rgb = witherColor(diffuseColor.rgb, vRuin) * (0.9 + 0.2 * vRand);
          // Leaflets shed as the fronds die.
          float leaflet = hash12(vec2(floor(vMapUv.x * 70.0), step(0.5, vMapUv.y)) + vRand * 31.0);
          if (leaflet < smoothstep(0.35, 1.0, vRuin) * 0.8) discard;
        }`,
    });
    const trunk = createPlantMaterials({
      name: 'PalmTrunks',
      shared: opts.shared,
      vertexColors: true,
      roughness: 0.92,
      spread: 0.5,
      vertexHead: 'attribute float aPart;',
      vertex: `
        // Dates fall early: "his fruit was beset" (18:42).
        float fallen = clamp(uRuin * 2.6 - aRand * 0.9, 0.0, 1.0) * step(1.5, aPart);
        vRuin = fallen;
        transformed.y = mix(transformed.y, 0.15 + abs(transformed.x - 0.7) * 0.2, fallen);
        transformed.x += (transformed.x - 0.7) * fallen * 1.5;
        float hk = smoothstep(2.0, ${H.toFixed(1)}, position.y);
        transformed.x += sin(uTime * 0.9 + ph) * 0.06 * (0.3 + uWind) * hk;`,
      fragment: `diffuseColor.rgb *= mix(vec3(1.0), vec3(0.35, 0.25, 0.18), vRuin) * mix(1.0, 0.85, uRuin);`,
    });
    this.materials.push(fronds.material, fronds.depth, trunk.material, trunk.depth);

    const frondMesh = new THREE.InstancedMesh(frondGeo, fronds.material, n);
    frondMesh.customDepthMaterial = fronds.depth;
    frondMesh.name = 'PalmFronds';
    const trunkMesh = new THREE.InstancedMesh(trunkGeo, trunk.material, n);
    trunkMesh.customDepthMaterial = trunk.depth;
    trunkMesh.name = 'PalmTrunks';
    const m = new THREE.Matrix4();
    const qq = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const pos = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const tint = new THREE.Color();
    this.placements.forEach((p, i) => {
      qq.setFromAxisAngle(up, p.rot);
      pos.set(p.x, sampleGrid(opts.grid, p.x, p.z) - 0.15, p.z);
      sc.set(p.scale, p.scale * (0.92 + p.r * 0.18), p.scale);
      m.compose(pos, qq, sc);
      this.addSolid(p, pos.y, sc.y);
      frondMesh.setMatrixAt(i, m);
      trunkMesh.setMatrixAt(i, m);
      frondMesh.setColorAt(i, tint.setRGB(0.95 + p.r * 0.12, 1, 0.9 + p.r * 0.1));
    });
    for (const im of [frondMesh, trunkMesh]) {
      im.castShadow = true;
      im.receiveShadow = true;
      im.computeBoundingSphere();
    }
    this.object.add(frondMesh, trunkMesh);
  }

  private addSolid(p: Placement, base: number, tall: number): void {
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    for (let i = 0; i < 4; i++) {
      const lean = 0.7 * ((i + 0.5) / 4) ** 2 * p.scale;
      this.solids.push({ kind: 'rect', x: p.x + lean * c, z: p.z - lean * s, hw: (0.34 + i * 0.03) * p.scale, hd: 0.34 * p.scale, rot: p.rot, y0: base + (i / 4) * H * tall, y1: base + ((i + 1) / 4) * H * tall });
    }
    // Withered fronds hang lower, but not farther out.
    this.solids.push({ kind: 'circle', x: p.x + 0.7 * p.scale * c, z: p.z - 0.7 * p.scale * s, r: 4.9 * p.scale, y0: base + (H - 4.4) * tall, y1: base + (H + 2.4) * tall });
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

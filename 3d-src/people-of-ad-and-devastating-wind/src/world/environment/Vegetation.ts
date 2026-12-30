import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { Fall, Solid } from '../../controls/solid/solids';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { CITY_RADIUS, WIND_DIR, type Placement, palmPlacements, rockPlacements, shrubPlacements, tuftPlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GLSL_WIND, timeAtFront } from '../storm';
import { perPoint, smoothNormals } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';

/** Height of the palm model's crown (local units). */
const PALM_H = 10;

function colored(geo: THREE.BufferGeometry, color: THREE.Color, sway: (y: number) => number, frond = 0): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  const sw = new Float32Array(n);
  const fr = new Float32Array(n).fill(frond);
  for (let i = 0; i < n; i++) {
    col[i * 3] = color.r;
    col[i * 3 + 1] = color.g;
    col[i * 3 + 2] = color.b;
    sw[i] = sway(g.attributes.position.getY(i));
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(sw, 1));
  g.setAttribute('aFrond', new THREE.BufferAttribute(fr, 1));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}

/**
 * A date palm (original low-poly model): a ringed trunk — open at both ends,
 * so a fallen trunk is hollow — and a crown of arching fronds.
 */
function palmGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const H = PALM_H;
  const trunk = new THREE.CylinderGeometry(0.22, 0.32, H, 8, 10, true);
  trunk.translate(0, H / 2, 0);
  const tp = trunk.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const y = tp.getY(i);
    const t = y / H;
    const ring = 1 + 0.08 * Math.max(0, Math.sin(y * 9));
    tp.setX(i, tp.getX(i) * ring + t * t * 0.9);
    tp.setZ(i, tp.getZ(i) * ring);
  }
  trunk.computeVertexNormals();
  parts.push(colored(trunk, new THREE.Color(0x6b5440), (y) => (y / H) ** 2 * 0.25));
  const top = new THREE.Vector3(0.9, H, 0);
  const rng = createRng(12);
  const leaf = (angle: number, droop: number, len: number, color: THREE.Color) => {
    const seg = 6;
    const pts: number[] = [];
    const idx: number[] = [];
    for (let s = 0; s <= seg; s++) {
      const t = s / seg;
      const w = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.42 + 0.04;
      const ox = t * len;
      const oy = Math.sin(t * Math.PI * 0.55) * 1.1 - t * t * droop;
      pts.push(ox, oy, -w, ox, oy + 0.06, w);
      if (s < seg) {
        const a = s * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.setIndex(idx);
    g.rotateY(angle);
    g.translate(top.x, top.y, top.z);
    g.computeVertexNormals();
    return colored(g, color, (y) => 0.45 + Math.abs(y - H) * 0.25, 1);
  };
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + rng() * 0.3;
    const green = new THREE.Color().setHSL(0.24 + rng() * 0.04, 0.45, 0.2 + rng() * 0.08);
    parts.push(leaf(a, 2.2 + rng() * 1.6, 3.8 + rng() * 1.2, green));
  }
  for (let i = 0; i < 4; i++) parts.push(leaf(rng() * Math.PI * 2, 4.5, 2.8, new THREE.Color(0x7a6040)));
  const dates = new THREE.IcosahedronGeometry(0.32, 0);
  dates.translate(top.x + 0.3, H - 0.6, 0.2);
  parts.push(colored(dates, new THREE.Color(0x8a4a20), () => 0.3, 1));
  const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return merged;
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
  return colored(g, new THREE.Color(0xffffff), (y) => y * 0.3);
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
  return colored(g, new THREE.Color(0xffffff), () => 0);
}

/** A tuft of crop or grass: a few tapered blades. */
function tuftGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const rng = createRng(55);
  for (let b = 0; b < 5; b++) {
    const a = (b / 5) * Math.PI + rng() * 0.4;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const h = 0.7 + rng() * 0.5;
    const w = 0.07;
    const lean = (rng() - 0.5) * 0.25;
    // Two triangles per blade (tapered quad).
    const p0 = [-w * ca, 0, -w * sa];
    const p1 = [w * ca, 0, w * sa];
    const p2 = [lean * sa + w * 0.3 * ca, h, -lean * ca + w * 0.3 * sa];
    const p3 = [lean * sa - w * 0.3 * ca, h, -lean * ca - w * 0.3 * sa];
    pos.push(...p0, ...p1, ...p2, ...p0, ...p2, ...p3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.3, 1, n.getZ(i) * 0.3);
  return colored(g, new THREE.Color(0xffffff), (y) => y);
}

/** Vertex code for the palms (shared by the colour and shadow materials). */
const GLSL_PALM = /* glsl */ `
attribute float aSway;
attribute float aFrond;
attribute vec4 aPalm; // fall delay (damage), fall angle (world), strip delay, falls (0/1)
uniform float uDamage;
uniform float uStrip;
${GLSL_WIND}
vec3 rodrigues(vec3 v, vec3 a, float ang) {
  float c = cos(ang);
  float s = sin(ang);
  return v * c + cross(a, v) * s + a * dot(a, v) * (1.0 - c);
}
vec3 palmTransform(vec3 p) {
  vec3 ip = instanceMatrix[3].xyz;
  mat3 im = mat3(instanceMatrix);
  float sc2 = dot(im[0], im[0]);
  mat3 inv = transpose(im) / sc2;
  vec3 lw = inv * vec3(uWindDir.x, 0.0, uWindDir.y);
  lw = normalize(vec3(lw.x, 0.0, lw.z));
  float w = windAt(ip.xz);
  float lt = clamp((uDamage - aPalm.x) / 0.06, 0.0, 1.0) * aPalm.w;
  float hN = clamp(p.y / ${PALM_H.toFixed(1)}, 0.0, 1.4);
  float bend = (0.1 + 2.1 * w * w) * hN * hN * (1.0 - lt);
  float ph = ip.x * 0.13 + ip.z * 0.07;
  float flutter = sin(uTime * (1.3 + 5.5 * w) + ph + p.y * 0.6) * (0.12 + 0.55 * w) * aSway;
  vec3 q = p;
  q.xz += lw.xz * (bend + flutter * 0.35);
  q.y -= bend * bend * 0.04;
  // Fronds stream downwind and thrash in the gusts.
  float stream = aFrond * w * w * (1.0 - lt);
  q.xz += lw.xz * stream * 2.2 * (0.75 + 0.25 * sin(uTime * 9.0 + p.x * 4.0 + ph));
  q.y -= stream * 1.1;
  // Fronds torn away: collapse them into the crown.
  float strip = smoothstep(aPalm.z, aPalm.z + 0.07, uStrip);
  q = mix(q, vec3(0.9, ${PALM_H.toFixed(1)}, 0.0), aFrond * strip);
  // Uprooted: the palm falls over about its base.
  if (lt > 0.0) {
    vec3 fd = inv * vec3(cos(aPalm.y), 0.0, sin(aPalm.y));
    fd = normalize(vec3(fd.x, 0.0, fd.z));
    vec3 a = normalize(vec3(fd.z, 0.0, -fd.x));
    q = rodrigues(q, a, 1.5 * lt * lt);
    q.y += 0.25 * lt;
  }
  return q;
}
`;

/**
 * Palms, shrubs, boulders and field crops as instanced meshes, all moved by
 * the wind field. During the storm many palms lose their fronds and some are
 * uprooted; they remain lying in the aftermath. Crops flatten and are buried.
 */
export class Vegetation {
  readonly object = new THREE.Group();
  /** Trunks (also where they fall), crowns, bushes and rocks. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Vegetation';
    const q = opts.quality;
    const sh = opts.shared;
    const windU = { uWindDir: sh.uWindDir, uFront: sh.uFront, uWindPre: sh.uWindPre, uWindIn: sh.uWindIn, uGust: sh.uGust, uTime: sh.uTime };
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const rng = createRng(4321);

    // ------------------------------------------------------------ palms
    const palmGeo = palmGeometry();
    const palms = palmPlacements(q.vegetationScale);
    const palmAttr = new Float32Array(palms.length * 4);
    const windAngle = Math.atan2(WIND_DIR[1], WIND_DIR[0]);
    palms.forEach((p, i) => {
      const inCity = Math.hypot(p.x, p.z) < CITY_RADIUS;
      const falls = rng() < (inCity ? 0.45 : 0.62) ? 1 : 0;
      // Palms nearer the windward edge of the grove go first.
      const exposure = Math.min(1, Math.max(0, timeAtFront(p.x * WIND_DIR[0] + p.z * WIND_DIR[1]) / 80));
      palmAttr[i * 4] = Math.min(0.95, 0.06 + exposure * 0.35 + rng() * 0.55);
      palmAttr[i * 4 + 1] = windAngle + (rng() - 0.5) * 0.7;
      // Every palm loses its fronds ("it spared naught that it reached", 51:42); uprooted ones first.
      palmAttr[i * 4 + 2] = falls ? 0.05 + rng() * 0.5 : 0.15 + rng() * 0.75;
      palmAttr[i * 4 + 3] = falls;
    });
    palms.forEach((p, i) => this.addPalm(p, ground(p.x, p.z) - 0.2 * p.scale, palmAttr.subarray(i * 4, i * 4 + 4), () => sh.uDamage.value, () => sh.uStrip.value));
    const palmUniforms = { ...windU, uDamage: sh.uDamage, uStrip: sh.uStrip };
    const palmMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
    palmMat.name = 'Palm';
    palmMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, palmUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLSL_PALM}`)
        .replace('#include <begin_vertex>', 'vec3 transformed = palmTransform(position);');
    };
    const palmDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    palmDepth.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, palmUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLSL_PALM}`)
        .replace('#include <begin_vertex>', 'vec3 transformed = palmTransform(position);');
    };
    this.materials.push(palmMat, palmDepth);
    const palmMesh = this.instanced('Palms', palmGeo, palmMat, palms, null, ground, { sink: 0.2, shadows: true, level: q.level });
    palmMesh.customDepthMaterial = palmDepth;
    palmGeo.setAttribute('aPalm', new THREE.InstancedBufferAttribute(palmAttr, 4));
    palmMesh.frustumCulled = false;

    // ------------------------------------------------------------ shrubs, tufts (wind only)
    const swayMat = (name: string, rough: number, strength: number, bury: boolean) => {
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0, side: THREE.DoubleSide });
      m.name = name;
      m.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, windU, { uSand: sh.uSand });
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\nattribute float aSway;\nuniform float uSand;\n${GLSL_WIND}`)
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vec3 ip = instanceMatrix[3].xyz;
            mat3 swIm = mat3(instanceMatrix);
            mat3 inv = transpose(swIm) / dot(swIm[0], swIm[0]);
            vec3 lw = inv * vec3(uWindDir.x, 0.0, uWindDir.y);
            lw = normalize(vec3(lw.x, 0.0, lw.z));
            float w = windAt(ip.xz);
            float ph = ip.x * 0.37 + ip.z * 0.21;
            float sway = aSway * ${strength.toFixed(2)};
            transformed.xz += lw.xz * sway * (0.15 + 1.6 * w * w) + vec2(sin(uTime * (1.5 + 7.0 * w) + ph), cos(uTime * (1.2 + 6.0 * w) + ph)) * sway * (0.06 + 0.25 * w);
            transformed.y -= sway * w * w * 0.5;
            ${bury ? 'transformed.y *= 1.0 - smoothstep(0.25, 0.75, uSand);' : ''}`,
          );
      };
      this.materials.push(m);
      return m;
    };
    const shrubGeo = shrubGeometry();
    const shrubColors = [0x7a7a4c, 0x6a6a44, 0x8a8058, 0x5e6440, 0x8c8a6c].map((c) => new THREE.Color(c));
    const shrubs = shrubPlacements(q.vegetationScale);
    this.instanced('Shrubs', shrubGeo, swayMat('Shrub', 0.95, 0.5, false), shrubs, shrubColors, ground, { sink: 0.1, shadows: false, level: q.level });
    this.addRound(shrubGeo, shrubs, 0.1, ground);
    const tuftGeo = tuftGeometry();
    const tuftColors = [0x4e6a26, 0x5a7a2c, 0x6a7e30, 0x8a8a3a, 0x7a6e30].map((c) => new THREE.Color(c));
    this.instanced('Crops', tuftGeo, swayMat('Crop', 0.9, 0.9, true), tuftPlacements(q.tuftCount), tuftColors, ground, { sink: 0.02, shadows: false, level: q.level });

    // ------------------------------------------------------------ rocks
    const rockGeo = rockGeometry();
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    rockMat.name = 'Rock';
    this.materials.push(rockMat);
    const rockColors = [0x9a8672, 0x8a7a68, 0x7c6c5c, 0xa8927a].map((c) => new THREE.Color(c));
    const rocks = rockPlacements(q.vegetationScale);
    this.instanced('Rocks', rockGeo, rockMat, rocks, rockColors, ground, { sink: 0.35, shadows: q.level === 'high', level: q.level });
    this.addRound(rockGeo, rocks, 0.35, ground);
    this.geometries.push(palmGeo, shrubGeo, tuftGeo, rockGeo);
  }

  /** A palm's trunk in four pieces (it leans a little), which fall with it, and its crown until the wind has torn it off. */
  private addPalm(p: Placement, base: number, attr: Float32Array, damage: () => number, strip: () => number): void {
    const [delay, angle, stripped, falls] = attr;
    const k = p.scale;
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    const at = (): number => (falls ? Math.min(1, Math.max(0, (damage() - delay) / 0.06)) : 0);
    // It turns about its foot and ends lying a little above it (palmTransform).
    const fall: Fall = { pivot: [p.x, base, p.z], axis: [Math.sin(angle), -Math.cos(angle)], tilt: 1.5, drop: -0.25 * k, at };
    const part = PALM_H / 4;
    for (let i = 0; i < 4; i++) {
      const lean = 0.9 * ((i + 0.5) / 4) ** 2 * k;
      const box = { x: p.x + lean * c, z: p.z - lean * s, hw: (0.34 + i * 0.05) * k, hd: 0.34 * k, rot: p.rot, y0: base + i * part * k, y1: base + (i + 1) * part * k };
      this.solids.push(falls ? { kind: 'falling', ...box, fall, reach: ((i + 1) * part + 1.4) * k } : { kind: 'rect', ...box });
    }
    this.solids.push({
      kind: 'circle', x: p.x + 0.9 * k * c, z: p.z - 0.9 * k * s, r: 4.9 * k, y0: base + (PALM_H - 3.4) * k, y1: base + (PALM_H + 1.3) * k,
      when: () => strip() < stripped + 0.05 && at() < 0.4,
    });
  }

  /** Bushes and rocks, as round as they are. */
  private addRound(geo: THREE.BufferGeometry, list: readonly Placement[], sink: number, ground: (x: number, z: number) => number): void {
    geo.computeBoundingBox();
    const { min, max } = geo.boundingBox as THREE.Box3;
    for (const p of list) {
      const base = ground(p.x, p.z) - sink * p.scale;
      const [cx, cz] = [((min.x + max.x) / 2) * p.scale, ((min.z + max.z) / 2) * p.scale];
      const [c, s] = [Math.cos(p.rot), Math.sin(p.rot)];
      this.solids.push({
        kind: 'rock', x: p.x + cx * c + cz * s, z: p.z - cx * s + cz * c, rot: p.rot,
        hw: ((max.x - min.x) / 2) * p.scale, hd: ((max.z - min.z) / 2) * p.scale, y0: base + min.y * p.scale, y1: base + max.y * p.scale,
      });
    }
  }

  private instanced(
    name: string,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    list: Placement[],
    tint: THREE.Color[] | null,
    ground: (x: number, z: number) => number,
    opt: { sink: number; shadows: boolean; level: QualityProfile['level'] },
  ): THREE.InstancedMesh {
    const rng = createRng(name.length * 977);
    addRelief(mat, { kind: mat.side === THREE.DoubleSide ? 'plant' : 'ground', level: opt.level });
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    im.name = name;
    const m = new THREE.Matrix4();
    const qn = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const pos = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    list.forEach((p, i) => {
      qn.setFromAxisAngle(up, p.rot);
      s.set(p.scale, p.scale, p.scale);
      pos.set(p.x, ground(p.x, p.z) - opt.sink * p.scale, p.z);
      m.compose(pos, qn, s);
      im.setMatrixAt(i, m);
      if (tint) im.setColorAt(i, tint[Math.floor(rng() * tint.length)]);
    });
    im.count = list.length;
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = opt.shadows;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    this.object.add(im);
    return im;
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

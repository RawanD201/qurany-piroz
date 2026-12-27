import * as THREE from 'three';
import { smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { CHANNELS, type Channel, RIVER, RIVER_DEPTH, SPRING, closestOnPolyline, pointOnPolyline, riverHalfWidth, riverWaterLevel } from '../layout';
import { RUIN_GLSL, type SharedUniforms } from '../sharedUniforms';

/** Height of the water in a channel above the channel floor, and the floor above the ground. */
const CHANNEL_FLOOR = 0.07;
const CHANNEL_WATER = 0.2;
/** Cross-section of a raised, mud-lined channel: [offset across, height above ground]. */
const CHANNEL_PROFILE: Array<[number, number]> = [
  [-0.85, -0.05],
  [-0.62, 0.27],
  [-0.44, 0.3],
  [-0.38, CHANNEL_FLOOR],
  [0.38, CHANNEL_FLOOR],
  [0.44, 0.3],
  [0.62, 0.27],
  [0.85, -0.05],
];

/**
 * How much of the water is gone (0..1) for a given garden ruin. The Quran
 * does not say the water failed: the companion warned that "some morning the
 * water thereof will be lost in the earth" (18:41) as one possibility. The
 * drying shown here is an artistic reconstruction (see the information panel).
 */
export function waterLoss(ruin: number): number {
  return smoothstep(0.3, 0.92, ruin);
}

const WATER_VERT = /* glsl */ `
  attribute float aAcross;
  attribute float aAlong;
  attribute float aDepth;
  attribute vec2 aFlow;
  uniform float uDrop;
  varying float vAcross;
  varying float vAlong;
  varying float vShallow;
  varying vec2 vFlow;
  varying vec3 vWorld;
  void main() {
    vec3 p = position;
    p.y -= uDrop;
    vAcross = aAcross;
    vAlong = aAlong;
    vFlow = aFlow;
    // Water close to its bed is shallow (lighter, clearer, then gone).
    vShallow = 1.0 - smoothstep(0.0, 0.5, aDepth - uDrop);
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uMurk;
  uniform float uFade;
  uniform float uFlowSpeed;
  uniform float uScale;
  uniform vec3 uCameraPos;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform float uNight;
  varying float vAcross;
  varying float vAlong;
  varying float vShallow;
  varying vec2 vFlow;
  varying vec3 vWorld;
  ${RUIN_GLSL}
  float n2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float waves(vec2 p) {
    return n2(p) * 0.6 + n2(p * 2.3 + 7.1) * 0.3 + n2(p * 5.1 - 3.7) * 0.1;
  }
  void main() {
    // Ripples drift along the flow; two layers at different speeds.
    vec2 q = vec2(vAlong, vAcross * 2.2) * uScale;
    float t = uTime * uFlowSpeed;
    float e = 0.08;
    vec2 a = q * 0.9 - vec2(t, 0.0);
    vec2 b = q * 1.7 + vec2(-t * 1.6, 0.3 * sin(t * 0.2));
    float h0 = waves(a) + 0.5 * waves(b);
    float hx = waves(a + vec2(e, 0.0)) + 0.5 * waves(b + vec2(e, 0.0));
    float hz = waves(a + vec2(0.0, e)) + 0.5 * waves(b + vec2(0.0, e));
    vec2 g = vec2(hx - h0, hz - h0) / e * 0.14;
    vec2 side = vec2(-vFlow.y, vFlow.x);
    vec3 n = normalize(vec3(-(g.x * vFlow.x + g.y * side.x), 1.0, -(g.x * vFlow.y + g.y * side.y)));
    vec3 v = normalize(uCameraPos - vWorld);
    float fres = 0.03 + 0.97 * pow(1.0 - max(dot(v, n), 0.0), 5.0);
    vec3 deep = vec3(0.012, 0.05, 0.045);
    vec3 shallow = vec3(0.06, 0.12, 0.08);
    vec3 murky = vec3(0.13, 0.095, 0.055);
    vec3 col = mix(deep, shallow, vShallow * 0.7 + 0.15 * h0);
    col = mix(col, murky, uMurk);
    col *= mix(1.0, 0.25, uNight);
    vec3 sky = mix(uFogColor * 0.75, uSkyColor * 0.7, 0.45);
    col = mix(col, sky, fres * 0.82 * (1.0 - 0.5 * uMurk));
    vec3 r = reflect(-v, n);
    float spec = pow(max(dot(r, normalize(uSunDir)), 0.0), 160.0) * 3.0 + pow(max(dot(r, normalize(uSunDir)), 0.0), 18.0) * 0.08;
    col += uSunColor * spec * (1.0 - 0.7 * uMurk);
    // Bright edge where water meets the bank.
    float edge = smoothstep(0.78, 1.0, abs(vAcross));
    col = mix(col, vec3(0.5, 0.55, 0.5) * (0.4 + 0.6 * (1.0 - uNight)), edge * 0.18 * (1.0 - uMurk));
    float alpha = mix(0.9, 0.97, uMurk) * (1.0 - smoothstep(0.88, 1.0, abs(vAcross)) * 0.6);
    alpha *= (1.0 - uFade) * (1.0 - vShallow * 0.45 * uMurk);
    float d = length(vWorld - uCameraPos);
    float fogF = 1.0 - exp(-uFogDensity * uFogDensity * d * d);
    col = mix(col, uFogColor, fogF);
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface StripPoint {
  x: number;
  z: number;
  y: number;
  hw: number;
  tx: number;
  tz: number;
  u: number;
  depth: number;
}

/** A ribbon of water: `across` vertices per section, with flow and depth attributes. */
function waterStrip(points: StripPoint[], across: number): THREE.BufferGeometry {
  const n = points.length;
  const pos = new Float32Array(n * across * 3);
  const acr = new Float32Array(n * across);
  const alo = new Float32Array(n * across);
  const dep = new Float32Array(n * across);
  const flow = new Float32Array(n * across * 2);
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const nx = -p.tz;
    const nz = p.tx;
    for (let k = 0; k < across; k++) {
      const s = (k / (across - 1)) * 2 - 1;
      const j = i * across + k;
      pos[j * 3] = p.x + nx * s * p.hw;
      pos[j * 3 + 1] = p.y;
      pos[j * 3 + 2] = p.z + nz * s * p.hw;
      acr[j] = s;
      alo[j] = p.u;
      dep[j] = p.depth * (1 - s * s * 0.85);
      flow[j * 2] = p.tx;
      flow[j * 2 + 1] = p.tz;
    }
  }
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    for (let k = 0; k < across - 1; k++) {
      const a = i * across + k;
      const b = a + 1;
      const c = a + across;
      const d = c + 1;
      // Counter-clockwise seen from above (faces up).
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aAcross', new THREE.BufferAttribute(acr, 1));
  g.setAttribute('aAlong', new THREE.BufferAttribute(alo, 1));
  g.setAttribute('aDepth', new THREE.BufferAttribute(dep, 1));
  g.setAttribute('aFlow', new THREE.BufferAttribute(flow, 2));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}

/**
 * The river (18:33 "We caused a river to gush forth therein"), the pool at
 * its spring, and the raised, mud-lined irrigation channels that carry its
 * water to the vines and palms (reconstruction). As the gardens are ruined
 * the water sinks and turns murky, the channels run dry and their banks
 * slump in places.
 */
export class Waterways {
  readonly object = new THREE.Group();
  private readonly riverMat: THREE.ShaderMaterial;
  private readonly channelMat: THREE.ShaderMaterial;
  private readonly troughMat: THREE.MeshStandardMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly riverMesh: THREE.Mesh;
  private readonly channelWater: THREE.Mesh;

  constructor(private readonly opts: { shared: SharedUniforms; grid: HeightGrid; quality: QualityProfile }) {
    this.object.name = 'Waterways';
    const sh = opts.shared;
    const common = {
      uTime: sh.uTime,
      uCameraPos: sh.uCameraPos,
      uSunDir: sh.uSunDir,
      uSunColor: sh.uSunColor,
      uSkyColor: sh.uSkyColor,
      uFogColor: sh.uFogColor,
      uFogDensity: sh.uFogDensity,
      uNight: sh.uNight,
    };
    const waterMat = (name: string, flowSpeed: number, scale: number) =>
      new THREE.ShaderMaterial({
        name,
        uniforms: { ...common, uDrop: { value: 0 }, uMurk: { value: 0 }, uFade: { value: 0 }, uFlowSpeed: { value: flowSpeed }, uScale: { value: scale } },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        transparent: true,
        depthWrite: false,
        fog: false,
      });
    this.riverMat = waterMat('River', 0.9, 0.55);
    this.channelMat = waterMat('ChannelWater', 1.6, 1.6);

    // River: sampled every 2 m from the spring downstream.
    const pts: StripPoint[] = [];
    for (let u = 0; u <= RIVER.length; u += 2) {
      const p = pointOnPolyline(RIVER, u);
      const level = riverWaterLevel(p.x, p.z);
      const bed = sampleGrid(opts.grid, p.x, p.z);
      pts.push({ x: p.x, z: p.z, y: level, hw: riverHalfWidth(u) + 0.8, tx: p.tx, tz: p.tz, u, depth: Math.max(0.05, level - bed) });
    }
    const riverGeo = waterStrip(pts, opts.quality.level === 'low' ? 4 : 6);
    this.geometries.push(riverGeo);
    this.riverMesh = new THREE.Mesh(riverGeo, this.riverMat);
    this.riverMesh.name = 'River';
    this.riverMesh.renderOrder = 2;
    this.object.add(this.riverMesh);

    // The pool at the spring.
    const pool = new THREE.CircleGeometry(4.6, 28).rotateX(-Math.PI / 2);
    const pp = pool.attributes.position;
    const poolY = riverWaterLevel(SPRING.x, SPRING.z + 1) + 0.05;
    const n = pp.count;
    const pAcross = new Float32Array(n);
    const pAlong = new Float32Array(n);
    const pDepth = new Float32Array(n);
    const pFlow = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = pp.getX(i);
      const z = pp.getZ(i);
      pp.setXYZ(i, SPRING.x + x * 1.1, poolY, SPRING.z + 1.5 + z * 0.8);
      pAcross[i] = Math.min(1, Math.hypot(x, z) / 4.6);
      pAlong[i] = z;
      pDepth[i] = 0.6 * (1 - pAcross[i] * pAcross[i]);
      pFlow[i * 2 + 1] = 1;
    }
    pool.setAttribute('aAcross', new THREE.BufferAttribute(pAcross, 1));
    pool.setAttribute('aAlong', new THREE.BufferAttribute(pAlong, 1));
    pool.setAttribute('aDepth', new THREE.BufferAttribute(pDepth, 1));
    pool.setAttribute('aFlow', new THREE.BufferAttribute(pFlow, 2));
    pool.computeBoundingSphere();
    this.geometries.push(pool);
    const poolMesh = new THREE.Mesh(pool, this.riverMat);
    poolMesh.name = 'SpringPool';
    poolMesh.renderOrder = 2;
    this.object.add(poolMesh);

    // Channels: mud troughs on the ground with a ribbon of water inside.
    const troughs: THREE.BufferGeometry[] = [];
    const waters: THREE.BufferGeometry[] = [];
    for (const c of CHANNELS) {
      const { trough, water } = this.buildChannel(c);
      troughs.push(trough);
      waters.push(water);
    }
    const troughGeo = mergeAll(troughs);
    const channelGeo = mergeAll(waters);
    this.geometries.push(troughGeo, channelGeo);
    this.troughMat = this.makeTroughMaterial();
    const troughMesh = new THREE.Mesh(troughGeo, this.troughMat);
    troughMesh.name = 'ChannelBanks';
    troughMesh.receiveShadow = true;
    troughMesh.castShadow = opts.quality.level === 'high';
    this.channelWater = new THREE.Mesh(channelGeo, this.channelMat);
    this.channelWater.name = 'ChannelWater';
    this.channelWater.renderOrder = 2;
    this.object.add(troughMesh, this.channelWater);
  }

  private buildChannel(c: Channel): { trough: THREE.BufferGeometry; water: THREE.BufferGeometry } {
    const step = 1;
    const rng = createRng(500 + c.id.length * 31 + Math.round(c.pts[0][0] * 7 + c.pts[0][1] * 3));
    const sections: Array<{ x: number; z: number; tx: number; tz: number; u: number }> = [];
    for (let u = 0; u <= c.length + 1e-6; u += step) sections.push({ ...pointOnPolyline(c, Math.min(u, c.length)), u });
    if (sections[sections.length - 1].u < c.length - 0.01) sections.push({ ...pointOnPolyline(c, c.length), u: c.length });
    // Mitre the tangent at polyline corners so sections do not overlap.
    const prof = CHANNEL_PROFILE;
    const m = prof.length;
    const pos: number[] = [];
    const col: number[] = [];
    const lift: number[] = [];
    const breach: number[] = [];
    const idx: number[] = [];
    // Breach windows: every ~7 m segment gets a random; some segments slump in the ruin.
    const segRand: number[] = [];
    for (let i = 0; i <= Math.ceil(c.length / 7); i++) segRand.push(rng());
    const ground = (x: number, z: number) => sampleGrid(this.opts.grid, x, z);
    const wet = new THREE.Color(0x4a3a2a);
    sections.forEach((s, i) => {
      const prev = sections[Math.max(0, i - 1)];
      const next = sections[Math.min(sections.length - 1, i + 1)];
      let tx = next.x - prev.x;
      let tz = next.z - prev.z;
      const tl = Math.hypot(tx, tz) || 1;
      tx /= tl;
      tz /= tl;
      const nx = -tz;
      const nz = tx;
      const seg = Math.floor(s.u / 7);
      const r = segRand[seg] ?? 0.5;
      // About a third of the segments are breached in the ruin (with a soft ramp along the segment).
      const local = (s.u % 7) / 7;
      const shape = Math.sin(Math.PI * local);
      const br = r > 0.64 ? shape * (0.6 + 0.4 * r) : 0;
      for (let k = 0; k < m; k++) {
        const [o, h] = prof[k];
        const x = s.x + nx * o;
        const z = s.z + nz * o;
        pos.push(x, ground(x, z) + h, z);
        const shade = 0.85 + 0.15 * Math.abs(o);
        col.push(wet.r * shade, wet.g * shade, wet.b * shade);
        lift.push(Math.max(0, h));
        breach.push(br * (Math.abs(o) > 0.4 ? 1 : 0.4));
      }
      if (i < sections.length - 1) {
        for (let k = 0; k < m - 1; k++) {
          const a = i * m + k;
          const b = a + 1;
          const cc = a + m;
          const d = cc + 1;
          idx.push(a, b, cc, b, d, cc);
        }
      }
    });
    const trough = new THREE.BufferGeometry();
    trough.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    trough.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    trough.setAttribute('aLift', new THREE.Float32BufferAttribute(lift, 1));
    trough.setAttribute('aBreach', new THREE.Float32BufferAttribute(breach, 1));
    trough.setIndex(idx);
    trough.computeVertexNormals();

    const wpts: StripPoint[] = sections.map((s) => ({
      x: s.x,
      z: s.z,
      y: ground(s.x, s.z) + CHANNEL_FLOOR + CHANNEL_WATER,
      hw: 0.4,
      tx: s.tx,
      tz: s.tz,
      u: s.u + c.order * 13,
      depth: CHANNEL_WATER,
    }));
    const water = waterStrip(wpts, 2);
    return { trough, water };
  }

  private makeTroughMaterial(): THREE.MeshStandardMaterial {
    const sh = this.opts.shared;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    mat.name = 'ChannelBanks';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRuin = sh.uRuin;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${RUIN_GLSL}\nattribute float aLift;\nattribute float aBreach;\nuniform float uRuin;\nvarying float vDry;\nvarying vec3 vW;`)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float slump = smoothstep(0.45, 0.85, uRuin) * aBreach;
          transformed.y -= aLift * slump * 0.9;
          vDry = smoothstep(0.1, 0.6, uRuin);
          vW = position;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vDry;\nvarying vec3 vW;\nfloat th(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            float grit = th(floor(vW.xz * 9.0)) * 0.25 + th(floor(vW.xz * 2.3)) * 0.2;
            vec3 wetMud = diffuseColor.rgb * (0.8 + grit);
            vec3 dryMud = vec3(0.46, 0.38, 0.28) * (0.85 + grit * 0.6);
            diffuseColor.rgb = mix(wetMud, dryMud, vDry);
          }`,
        );
    };
    return mat;
  }

  /** Metres from (x, z) to the nearest running water (Infinity once it has gone). */
  waterDistance(x: number, z: number, ruin: number): number {
    if (waterLoss(ruin) > 0.95) return Infinity;
    let d = closestOnPolyline(RIVER, x, z).d - 4;
    if (waterLoss(ruin) < 0.4) {
      for (const c of CHANNELS) {
        const dc = closestOnPolyline(c, x, z).d;
        if (dc < d) d = dc;
      }
    }
    return Math.max(0, d);
  }

  update(_ctx: FrameContext): void {
    const ruin = this.opts.shared.uRuin.value;
    const loss = waterLoss(ruin);
    const ru = this.riverMat.uniforms;
    ru.uDrop.value = loss * (RIVER_DEPTH + 0.25);
    ru.uMurk.value = smoothstep(0.05, 0.45, ruin);
    ru.uFade.value = smoothstep(0.75, 0.98, loss);
    const cu = this.channelMat.uniforms;
    const closs = smoothstep(0.2, 0.55, ruin);
    cu.uDrop.value = closs * (CHANNEL_WATER + 0.05);
    cu.uMurk.value = smoothstep(0.04, 0.3, ruin);
    cu.uFade.value = smoothstep(0.6, 0.95, closs);
    this.riverMesh.visible = ru.uFade.value < 0.999;
    this.channelWater.visible = cu.uFade.value < 0.999;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.riverMat.dispose();
    this.channelMat.dispose();
    this.troughMat.dispose();
    this.object.removeFromParent();
  }
}

/** Merges geometries that share the same attribute set (no external helper needed for plain data). */
function mergeAll(list: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const names = Object.keys(list[0].attributes);
  const out = new THREE.BufferGeometry();
  let vertexCount = 0;
  const indices: number[] = [];
  for (const g of list) {
    const idx = g.index;
    if (idx) for (let i = 0; i < idx.count; i++) indices.push(idx.getX(i) + vertexCount);
    vertexCount += g.attributes.position.count;
  }
  for (const name of names) {
    const itemSize = list[0].attributes[name].itemSize;
    const arr = new Float32Array(vertexCount * itemSize);
    let off = 0;
    for (const g of list) {
      const a = g.attributes[name] as THREE.BufferAttribute;
      arr.set(a.array as Float32Array, off);
      off += a.array.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, itemSize));
  }
  out.setIndex(vertexCount > 65535 ? new THREE.Uint32BufferAttribute(indices, 1) : new THREE.Uint16BufferAttribute(indices, 1));
  out.computeBoundingSphere();
  for (const g of list) g.dispose();
  return out;
}

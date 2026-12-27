import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp } from '../../core/math';
import { valueNoise2 } from '../../core/noise';
import type { FrameContext, QualityProfile, StoryState, WorldSystem } from '../../core/types';
import { CAVITY, WHALE_LENGTH, WHALE_NOSE } from '../story';

/**
 * The great fish. The Quran calls it al-hut (37:142; 68:48) and does not
 * describe its kind, size or appearance; this whale-like form is an artistic
 * choice, shown calmly and without teeth or any graphic detail.
 *
 * Local frame: head towards +z (nose at z = +15), tail flukes at z ≈ -18.
 * Every vertex carries aS (0 at the nose .. ~1.1 at the fluke tips), which the
 * vertex shader uses to bend the body in a slow, vertical swimming stroke.
 */

/** Height radius of the body along s (0 = nose, 1 = tail stock). */
const PROFILE: Array<[number, number]> = [
  [0, 0.25],
  [0.015, 0.95],
  [0.05, 1.55],
  [0.11, 2.05],
  [0.2, 2.42],
  [0.3, 2.6],
  [0.42, 2.62],
  [0.55, 2.38],
  [0.68, 1.88],
  [0.8, 1.22],
  [0.9, 0.72],
  [0.97, 0.48],
  [1, 0.4],
];

export function bodyRadius(s: number): number {
  const c = clamp(s, 0, 1);
  for (let i = 1; i < PROFILE.length; i++) {
    const [s1, r1] = PROFILE[i];
    const [s0, r0] = PROFILE[i - 1];
    if (c <= s1) {
      const u = (c - s0) / (s1 - s0);
      const e = u * u * (3 - 2 * u);
      return r0 + (r1 - r0) * e;
    }
  }
  return PROFILE[PROFILE.length - 1][1];
}

/** Width / height ratio: the tail stock is flattened sideways. */
const widthRatio = (s: number): number => 0.9 - 0.36 * smooth(0.6, 1, s);
/** Rise of the body axis towards the tail. */
const axisY = (s: number): number => 0.25 * smooth(0.7, 1, s) - 0.15 * (1 - smooth(0, 0.25, s));
function smooth(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
const zOf = (s: number): number => WHALE_NOSE - s * WHALE_LENGTH;

function bodyGeometry(rings: number, segs: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const aS: number[] = [];
  const idx: number[] = [];
  // Nose tip.
  pos.push(0, axisY(0) - 0.05, WHALE_NOSE + 0.25);
  aS.push(0);
  for (let i = 1; i <= rings; i++) {
    const s = Math.pow(i / rings, 1.15);
    const ry = bodyRadius(s);
    const rx = ry * widthRatio(s);
    const cy = axisY(s);
    const z = zOf(s);
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      // Slightly flatter belly, fuller back.
      const y = sn * ry * (sn < 0 ? 0.9 : 1.0);
      const bump = 1 + 0.025 * (valueNoise2(s * 18 + c * 1.6, sn * 1.6, 3) - 0.5);
      pos.push(c * rx * bump, cy + y * bump, z);
      aS.push(s);
    }
  }
  // Tail tip.
  pos.push(0, axisY(1), zOf(1) - 0.3);
  aS.push(1);
  const ringStart = (i: number) => 1 + (i - 1) * segs;
  for (let j = 0; j < segs; j++) idx.push(0, ringStart(1) + j, ringStart(1) + ((j + 1) % segs));
  for (let i = 1; i < rings; i++) {
    const a0 = ringStart(i);
    const b0 = ringStart(i + 1);
    for (let j = 0; j < segs; j++) {
      const j1 = (j + 1) % segs;
      idx.push(a0 + j, b0 + j, a0 + j1, a0 + j1, b0 + j, b0 + j1);
    }
  }
  const tail = pos.length / 3 - 1;
  const last = ringStart(rings);
  for (let j = 0; j < segs; j++) idx.push(tail, last + ((j + 1) % segs), last + j);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo.toNonIndexed();
}

/** A flat, rounded fin outline extruded to a thin slab, in the XZ plane. */
function finGeometry(outline: Array<[number, number]>, thickness: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: thickness * 0.4, bevelSize: thickness * 0.5, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -thickness / 2);
  // Shape is drawn in XY; lay it flat (XY -> XZ).
  g.rotateX(Math.PI / 2);
  return g;
}

function withS(geo: THREE.BufferGeometry, sFromZ = true, fixed = 0): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  if (g.attributes.uv) g.deleteAttribute('uv');
  const p = g.attributes.position;
  const s = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) s[i] = sFromZ ? (WHALE_NOSE - p.getZ(i)) / WHALE_LENGTH : fixed;
  g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  // Keep the (smooth) normals computed on the indexed geometry.
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

function creatureGeometry(q: QualityProfile): THREE.BufferGeometry {
  const rings = q.level === 'low' ? 44 : 70;
  const segs = q.level === 'low' ? 28 : 44;
  const body = bodyGeometry(rings, segs);

  // Flukes: two broad lobes with a central notch.
  const fluke = finGeometry(
    [
      [0, 0.6],
      [1.4, 0.2],
      [3.2, -0.6],
      [5.2, -1.6],
      [5.7, -2.3],
      [4.6, -2.6],
      [2.6, -2.5],
      [0.9, -2.9],
      [0, -2.3],
      [-0.9, -2.9],
      [-2.6, -2.5],
      [-4.6, -2.6],
      [-5.7, -2.3],
      [-5.2, -1.6],
      [-3.2, -0.6],
      [-1.4, 0.2],
    ],
    0.28,
  );
  // After rotateX(+90°), shape y maps to -z; shift so the lobes trail behind the tail stock.
  fluke.translate(0, axisY(1) + 0.05, zOf(1) + 0.7);
  const flukes = withS(fluke);

  // Pectoral fins: long, narrow, swept back and angled down.
  const finOutline: Array<[number, number]> = [
    [0, 0.5],
    [1.2, 0.3],
    [2.6, -0.3],
    [3.8, -1.2],
    [4.2, -1.8],
    [3.6, -1.9],
    [2.2, -1.4],
    [0.8, -0.9],
    [0, -0.6],
  ];
  const fins: THREE.BufferGeometry[] = [];
  for (const side of [1, -1]) {
    const f = finGeometry(finOutline.map(([x, y]) => [x * side, y]), 0.16);
    f.rotateZ(-0.55 * side);
    f.translate(side * 1.95, -1.25, zOf(0.29));
    fins.push(withS(f, false, 0.29));
  }

  // A low dorsal fin far back.
  const dorsal = new THREE.ConeGeometry(0.55, 1.2, 8, 1);
  dorsal.scale(0.35, 1, 1.6);
  dorsal.rotateX(-0.5);
  dorsal.translate(0, axisY(0.68) + bodyRadius(0.68) + 0.25, zOf(0.68));
  const dorsalG = withS(dorsal);

  const merged = mergeGeometries([body, flukes, ...fins, dorsalG], false) as THREE.BufferGeometry;
  for (const g of [body, flukes, ...fins, dorsalG]) g.dispose();
  merged.computeBoundingSphere();
  return merged;
}

/** The enclosed space inside: an ellipsoid with soft folds, seen from within. */
function cavityGeometry(q: QualityProfile): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, q.level === 'low' ? 36 : 56, q.level === 'low' ? 24 : 36);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const a = Math.atan2(v.y, v.x);
    const fold = 1 + 0.035 * Math.sin(a * 5 + v.z * 2.5) + 0.03 * Math.cos(v.z * 7) + 0.06 * (valueNoise2(Math.cos(a) * 1.3 + 3, Math.sin(a) * 1.3 + v.z * 2.2, 9) - 0.5);
    p.setXYZ(i, v.x * CAVITY.rx * fold + CAVITY.x, v.y * CAVITY.ry * fold + CAVITY.y, v.z * CAVITY.rz * (1 + 0.02 * Math.sin(a * 5)) + CAVITY.z);
  }
  g.computeVertexNormals();
  return withS(g);
}

/** GLSL: the swimming stroke, shared by the skin and the space inside. */
const GLSL_STROKE = /* glsl */ `
attribute float aS;
uniform float uPhase;
uniform float uStroke;
varying float vS;
varying vec3 vLocal;
float strokeAmp(float s) {
  float e = smoothstep(0.3, 1.05, s);
  return 1.7 * uStroke * pow(e, 1.6);
}
float strokeY(float s) {
  return strokeAmp(s) * sin(uPhase - 5.0 * s);
}
`;

const GLSL_STROKE_APPLY = /* glsl */ `
  vS = aS;
  vLocal = position;
  {
    float dy = strokeY(aS);
    // Slope of the bend (d dy / d z) for the normal.
    float ds = 0.01;
    float slope = (strokeY(aS + ds) - strokeY(aS - ds)) / (2.0 * ds) * (-1.0 / ${WHALE_LENGTH.toFixed(1)});
    transformed.y += dy;
    float ang = atan(slope);
    float ca = cos(ang);
    float sa = sin(ang);
    objectNormal = normalize(vec3(objectNormal.x, objectNormal.y * ca + objectNormal.z * sa, -objectNormal.y * sa + objectNormal.z * ca));
  }
`;

export interface WhaleOptions {
  quality: QualityProfile;
  time: THREE.IUniform<number>;
  /** Faint ambient light from the water above (linear colour), shared with TimeOfDay. */
  topLight: THREE.IUniform<THREE.Color>;
}

export class Whale implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  /** The space within (rendered from inside only). */
  readonly cavity: THREE.Mesh;
  private readonly skin: THREE.Mesh;
  private readonly uniforms = {
    uPhase: { value: 0 },
    uStroke: { value: 0.6 },
    uMouth: { value: 0 },
    uInnerGlow: { value: 0 },
    uGlowLocal: { value: new THREE.Vector3(0, -0.6, 2) },
    uDepthDim: { value: 1 },
    uHope: { value: 0 },
  };
  readonly matrix = new THREE.Matrix4();

  constructor(opts: WhaleOptions) {
    this.object.name = 'GreatFish';
    const u = this.uniforms;
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x1d2731, roughness: 0.55, metalness: 0.0 });
    skinMat.name = 'FishSkin';
    skinMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u, { uTime: opts.time, uTopLight: opts.topLight });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLSL_STROKE}\nvarying vec3 vLocalNormal;`)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvLocalNormal = objectNormal;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${GLSL_STROKE_APPLY}`)
        // The normal must be bent before it is transformed; re-run defaultnormal after the stroke.
        .replace('#include <defaultnormal_vertex>', '')
        .replace('#include <normal_vertex>', '')
        .replace('#include <project_vertex>', '#include <defaultnormal_vertex>\n#include <normal_vertex>\n#include <project_vertex>');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `#include <common>
          uniform float uTime;
          uniform float uMouth;
          uniform float uInnerGlow;
          uniform vec3 uGlowLocal;
          uniform float uDepthDim;
          uniform vec3 uTopLight;
          varying float vS;
          varying vec3 vLocal;
          varying vec3 vLocalNormal;
          float wh(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }
          float wn(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 q = f * f * (3.0 - 2.0 * f);
            return mix(mix(wh(i), wh(i + vec2(1.0, 0.0)), q.x), mix(wh(i + vec2(0.0, 1.0)), wh(i + vec2(1.0, 1.0)), q.x), q.y);
          }`,
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `#include <color_fragment>
          {
            vec3 back = vec3(0.075, 0.1, 0.13);
            vec3 belly = vec3(0.32, 0.35, 0.38);
            float under = smoothstep(0.15, -0.55, normalize(vLocalNormal).y);
            vec3 c = mix(back, belly, under);
            // Mottling and pale scratches.
            float m = wn(vLocal.zy * vec2(0.35, 0.6) + vLocal.x * 0.2) * 0.6 + wn(vLocal.zx * 1.7) * 0.4;
            c *= 0.82 + 0.3 * m;
            float scratch = smoothstep(0.985, 1.0, wn(vec2(vLocal.z * 0.6, vLocal.y * 9.0 + vLocal.x * 3.0)));
            c += vec3(0.08) * scratch * (1.0 - under);
            // Pleats under the throat.
            float pleat = (0.5 + 0.5 * cos(vLocal.x * 14.0)) * under * smoothstep(0.55, 0.05, vS) * smoothstep(0.0, 0.06, vS);
            c *= 1.0 - 0.28 * pleat;
            // The line of the mouth along the head; it darkens and widens as the mouth opens.
            float mouthY = -0.55 * (1.0 + 0.6 * smoothstep(0.0, 0.2, vS));
            float rel = vLocal.y - mouthY;
            float lip = smoothstep(0.0, 0.04, vS) * (1.0 - smoothstep(0.24, 0.3, vS));
            float w = 0.05 + 0.35 * uMouth * (1.0 - smoothstep(0.0, 0.28, vS) * 0.6);
            c *= 1.0 - lip * (1.0 - smoothstep(w * 0.5, w, abs(rel))) * 0.85;
            // A small, dark eye.
            float eye = 1.0 - smoothstep(0.12, 0.2, length(vec2(vLocal.z - ${(WHALE_NOSE - 0.2 * WHALE_LENGTH).toFixed(2)}, vLocal.y + 0.2)) );
            c *= 1.0 - eye * step(1.5, abs(vLocal.x)) * 0.6;
            diffuseColor.rgb = c * uDepthDim;
          }`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          /* glsl */ `#include <emissivemap_fragment>
          {
            // Faint light of the water from above on the back (keeps the silhouette readable).
            totalEmissiveRadiance += uTopLight * pow(max(normalize(vLocalNormal).y, 0.0), 1.5) * 0.9 * uDepthDim;
            // The light within, seen faintly through the body.
            vec3 dv = (vLocal - uGlowLocal) * vec3(1.0, 1.0, 0.55);
            float glow = exp(-dot(dv, dv) / 7.0) * uInnerGlow;
            totalEmissiveRadiance += vec3(1.0, 0.72, 0.42) * glow * 0.26;
          }`,
        );
    };
    this.skin = new THREE.Mesh(creatureGeometry(opts.quality), skinMat);
    this.skin.name = 'FishBody';
    this.skin.frustumCulled = false;

    // The darkness within: warm near-black, slightly moist; lit only by the light.
    const caveMat = new THREE.MeshStandardMaterial({ color: 0x120b09, roughness: 0.82, metalness: 0, side: THREE.BackSide });
    caveMat.name = 'Within';
    caveMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${GLSL_STROKE}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${GLSL_STROKE_APPLY}`)
        .replace('#include <defaultnormal_vertex>', '')
        .replace('#include <normal_vertex>', '')
        .replace('#include <project_vertex>', '#include <defaultnormal_vertex>\n#include <normal_vertex>\n#include <project_vertex>');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `#include <common>
          uniform float uHope;
          uniform vec3 uGlowLocal;
          varying float vS;
          varying vec3 vLocal;`,
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `#include <color_fragment>
          {
            float ridge = 0.5 + 0.5 * sin(vLocal.z * 1.6 + sin(atan(vLocal.y, vLocal.x) * 2.0) * 1.5);
            diffuseColor.rgb *= 0.8 + 0.25 * ridge;
          }`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          /* glsl */ `#include <emissivemap_fragment>
          {
            // Hope: a faint warmth spreads through the darkness (artistic).
            float d = length(vLocal - uGlowLocal);
            totalEmissiveRadiance += vec3(0.16, 0.08, 0.035) * uHope * exp(-d * 0.35) * 0.35;
          }`,
        );
    };
    this.cavity = new THREE.Mesh(cavityGeometry(opts.quality), caveMat);
    this.cavity.name = 'TheDarknessWithin';
    this.cavity.frustumCulled = false;
    this.cavity.userData.hotspot = 'darkness';

    // Invisible, generous picking proxy (front faces only, so it is not hit from inside).
    const proxy = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ visible: false }));
    proxy.scale.set(3.2, 3.4, 17.5);
    proxy.userData.hotspot = 'fish';
    this.object.add(this.skin, this.cavity, proxy);
    this.pickables.push(proxy, this.cavity);
  }

  /** Applies the story pose. */
  setPose(st: StoryState): void {
    const w = st.whale;
    this.object.visible = w.visible;
    this.object.position.set(w.pos.x, w.pos.y, w.pos.z);
    this.object.rotation.set(-w.pitch, w.yaw, 0, 'YXZ');
    this.object.updateMatrixWorld(true);
    this.matrix.copy(this.object.matrixWorld);
    const u = this.uniforms;
    u.uPhase.value = w.phase;
    u.uStroke.value = w.stroke;
    u.uMouth.value = w.mouth;
    u.uInnerGlow.value = w.innerGlow;
    u.uHope.value = st.hope;
    if (st.light.local) u.uGlowLocal.value.set(st.light.local.x, st.light.local.y, st.light.local.z);
    // Light fades with depth (the creature is dimmer the deeper it swims).
    u.uDepthDim.value = clamp(Math.exp(Math.min(0, w.pos.y) * 0.022), 0.14, 1);
  }

  /** Shows the space within only when it can be seen (the camera is inside or close). */
  setCavityVisible(v: boolean): void {
    this.cavity.visible = v;
  }

  update(_ctx: FrameContext): void {
    /* driven by setPose */
  }

  dispose(): void {
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    });
    this.object.removeFromParent();
  }
}

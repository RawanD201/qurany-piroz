import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * A procedural elephant (original low-poly model, about 3 m at the shoulder).
 * Later reports speak of one or several elephants with the army and do not
 * describe them; their appearance and harness here are artistic reconstruction.
 *
 * Attribute aLimb marks the parts the vertex shader animates:
 *   0 body, 1–4 legs (front left, front right, back left, back right),
 *   5 trunk (with aBend 0 at the root .. 1 at the tip), 6 ears, 7 tail.
 * Local frame: forward is -z, the feet stand at y = 0.
 */

/** Hip/shoulder pivots of the four legs (x, y, z). */
export const LEG_PIVOTS: ReadonlyArray<[number, number, number]> = [
  [-0.62, 2.05, -1.15],
  [0.62, 2.05, -1.15],
  [-0.6, 2.0, 1.2],
  [0.6, 2.0, 1.2],
];

interface Part {
  geo: THREE.BufferGeometry;
  limb: number;
  color: THREE.Color;
  bend?: (p: THREE.Vector3) => number;
}

function shaped(g: THREE.BufferGeometry, fn: (v: THREE.Vector3) => void): THREE.BufferGeometry {
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    fn(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function elephantGeometry(detail = 1): THREE.BufferGeometry {
  const seg = detail > 0 ? 16 : 10;
  const skin = new THREE.Color(0x6f6862);
  const skinDark = new THREE.Color(0x5c5550);
  const parts: Part[] = [];

  // Body: an egg-shaped barrel, higher at the shoulders, with a sagging belly.
  const body = shaped(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), (v) => {
    const front = -v.z;
    v.x *= 1.0 + 0.06 * front;
    v.y *= 1.08 + 0.08 * front - (v.y < 0 ? 0.12 : 0);
    v.x *= 1.06;
    v.z *= 1.95;
    v.y += 2.4 + 0.12 * front;
    v.x *= 0.98;
  });
  parts.push({ geo: body, limb: 0, color: skin });

  // Head with a domed forehead.
  const head = shaped(new THREE.SphereGeometry(0.82, seg, Math.round(seg * 0.75)), (v) => {
    v.y *= 1.1;
    v.z *= 0.9;
    if (v.y > 0.3) v.y += (v.y - 0.3) * 0.25;
    v.add(new THREE.Vector3(0, 2.95, -2.05));
  });
  parts.push({ geo: head, limb: 0, color: skin });

  // Trunk: a tapering tube curving down and slightly forward.
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.75, -2.62),
    new THREE.Vector3(0, 2.1, -2.95),
    new THREE.Vector3(0, 1.2, -3.0),
    new THREE.Vector3(0, 0.45, -2.85),
    new THREE.Vector3(0, 0.25, -2.65),
  ]);
  const trunkSeg = detail > 0 ? 18 : 10;
  const trunk = new THREE.TubeGeometry(curve, trunkSeg, 0.27, detail > 0 ? 8 : 6, false);
  {
    // Taper towards the tip.
    const p = trunk.attributes.position;
    const v = new THREE.Vector3();
    const c = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const ring = Math.floor(i / ((detail > 0 ? 8 : 6) + 1));
      const t = ring / trunkSeg;
      v.fromBufferAttribute(p, i);
      curve.getPointAt(Math.min(1, t), c);
      v.sub(c).multiplyScalar(1 - 0.62 * t).add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    trunk.computeVertexNormals();
  }
  parts.push({ geo: trunk, limb: 5, color: skin, bend: (p) => Math.min(1, Math.max(0, (2.75 - p.y) / 2.5)) });

  // Ears: large, thin, rounded flaps.
  for (const side of [-1, 1]) {
    const ear = shaped(new THREE.SphereGeometry(1, 10, 8), (v) => {
      v.x *= 0.06;
      v.y *= 0.75;
      v.z *= 0.62;
      v.y -= 0.12 * (v.z + 0.6);
      v.applyAxisAngle(new THREE.Vector3(0, 1, 0), side * 0.5);
      v.add(new THREE.Vector3(side * 0.82, 2.95, -1.62));
    });
    parts.push({ geo: ear, limb: 6, color: skinDark });
  }

  // Tusks: short, curved, ivory.
  for (const side of [-1, 1]) {
    const tc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.3, 2.35, -2.55),
      new THREE.Vector3(side * 0.36, 1.95, -2.95),
      new THREE.Vector3(side * 0.34, 1.85, -3.35),
    ]);
    const tusk = new THREE.TubeGeometry(tc, 6, 0.07, 5, false);
    parts.push({ geo: tusk, limb: 0, color: new THREE.Color(0xd9ceb4) });
  }

  // Legs: thick, slightly tapering columns with broad feet.
  LEG_PIVOTS.forEach(([x, y, z], i) => {
    const leg = new THREE.CylinderGeometry(0.36, 0.33, y, detail > 0 ? 10 : 7, 3);
    leg.translate(x, y / 2, z);
    parts.push({ geo: leg, limb: i + 1, color: skin });
    const foot = new THREE.CylinderGeometry(0.4, 0.42, 0.18, detail > 0 ? 10 : 7);
    foot.translate(x, 0.09, z);
    parts.push({ geo: foot, limb: i + 1, color: new THREE.Color(0x8a7a68) });
  });

  // Tail.
  const tail = new THREE.CylinderGeometry(0.03, 0.06, 1.3, 5);
  tail.translate(0, -0.65, 0);
  tail.rotateX(0.18);
  tail.translate(0, 2.75, 1.95);
  parts.push({ geo: tail, limb: 7, color: skinDark });

  // A plain saddle cloth over the back (no emblem; colour is an artistic choice).
  const cloth = shaped(new THREE.CylinderGeometry(1, 1, 1.7, 14, 1, true, -Math.PI * 0.42, Math.PI * 0.84), (v) => {
    const t = v.y;
    v.set(v.x, 0, v.z);
    const ang = Math.atan2(v.x, v.z);
    const r = 1.0;
    // (x, y, z) -> (x, z, -y) keeps the winding (a proper rotation), so normals face outwards.
    v.set(Math.sin(ang) * r * 1.02, Math.cos(ang) * r * 1.13 + 2.48, -t - 0.1);
  });
  parts.push({ geo: cloth, limb: 0, color: new THREE.Color(0x7a2e1e) });
  const pad = new THREE.BoxGeometry(0.8, 0.12, 0.9);
  pad.translate(0, 3.64, -0.25);
  parts.push({ geo: pad, limb: 0, color: new THREE.Color(0x4a3a2a) });

  const geos: THREE.BufferGeometry[] = [];
  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    if (g !== p.geo) p.geo.dispose();
    if (g.attributes.uv) g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    const limb = new Float32Array(n).fill(p.limb);
    const bend = new Float32Array(n);
    const col = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(g.attributes.position, i);
      if (p.bend) bend[i] = p.bend(v);
      // Dusty lower legs and belly; darker creases.
      const dust = Math.max(0, 1 - v.y / 1.6) * 0.35;
      col[i * 3] = p.color.r * (1 - dust) + 0.62 * dust;
      col[i * 3 + 1] = p.color.g * (1 - dust) + 0.5 * dust;
      col[i * 3 + 2] = p.color.b * (1 - dust) + 0.38 * dust;
    }
    g.setAttribute('aLimb', new THREE.BufferAttribute(limb, 1));
    g.setAttribute('aBend', new THREE.BufferAttribute(bend, 1));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false) as THREE.BufferGeometry;
  for (const g of geos) g.dispose();
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Vertex animation: per-instance aGait = (phase, walk 0..1, kneel 0..1, seed).
 * Legs swing in a lateral-sequence walk; when kneeling the front legs fold back
 * and the body lowers and pitches forward (a traditional report, see panels).
 */
export const GLSL_ELEPHANT = /* glsl */ `
attribute float aLimb;
attribute float aBend;
attribute vec4 aGait;
uniform float uTime;
vec3 rotX(vec3 p, vec3 pivot, float a) {
  vec3 q = p - pivot;
  float c = cos(a);
  float s = sin(a);
  return pivot + vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c);
}
vec3 rotXn(vec3 n, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec3(n.x, n.y * c - n.z * s, n.y * s + n.z * c);
}
void elephantXform(inout vec3 p, inout vec3 n) {
  float ph = aGait.x;
  float walk = aGait.y;
  float kneel = aGait.z;
  float seed = aGait.w;
  int limb = int(aLimb + 0.5);
  if (limb >= 1 && limb <= 4) {
    float off = limb == 1 ? 0.0 : limb == 2 ? 3.14159 : limb == 3 ? 1.5708 : 4.7124;
    float sw = sin(ph + off) * 0.32 * walk;
    vec3 pivot = limb == 1 ? vec3(-0.62, 2.05, -1.15) : limb == 2 ? vec3(0.62, 2.05, -1.15) : limb == 3 ? vec3(-0.6, 2.0, 1.2) : vec3(0.6, 2.0, 1.2);
    // Lift the foot a little during the forward swing.
    float lift = max(0.0, cos(ph + off)) * 0.12 * walk * smoothstep(1.2, 0.0, p.y);
    p.y += lift;
    // Kneeling: the forelegs fold forwards and the hind legs backwards, the body lowers.
    float fold = limb <= 2 ? kneel * 1.25 : -kneel * 1.2;
    p = rotX(p, pivot, sw * (1.0 - kneel) + fold);
    n = rotXn(n, sw * (1.0 - kneel) + fold);
  } else if (limb == 5) {
    float a = (sin(uTime * 0.9 + seed * 20.0) * 0.12 + sin(ph) * 0.06 * walk + kneel * 0.9) * aBend * aBend;
    p = rotX(p, vec3(0.0, 2.75, -2.62), a);
    p.x += sin(uTime * 0.6 + seed * 13.0) * 0.18 * aBend * aBend;
    n = rotXn(n, a);
  } else if (limb == 6) {
    float flap = sin(uTime * 1.3 + seed * 9.0) * 0.08;
    p.x += sign(p.x) * flap * (abs(p.z + 1.62) + 0.3);
  } else if (limb == 7) {
    p.x += sin(uTime * 1.7 + seed * 5.0) * 0.12 * (2.75 - p.y);
  }
  if (limb == 0 || limb >= 5) p.y += sin(ph * 2.0) * 0.04 * walk;
  float pitch = -kneel * 0.08;
  p = rotX(p, vec3(0.0, 0.0, 1.2), pitch);
  n = rotXn(n, pitch);
  p.y -= kneel * 1.35;
}
`;

/** Material for the instanced elephants. */
export function elephantMaterial(shared: SharedUniforms): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  mat.name = 'Elephants';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_ELEPHANT}\nvarying float vSkinY;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal;\nvec3 ePos = position;\nelephantXform(ePos, objectNormal);\nvSkinY = position.y + position.x * 3.1 + position.z * 1.7;')
      .replace('#include <begin_vertex>', 'vec3 transformed = ePos;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSkinY;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Wrinkled skin: fine bands of slightly darker tone.
        diffuseColor.rgb *= 0.9 + 0.1 * sin(vSkinY * 34.0) * sin(vSkinY * 7.0);`,
      );
  };
  return mat;
}

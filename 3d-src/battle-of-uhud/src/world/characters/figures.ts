import * as THREE from 'three';
import { colorize, merge, place, strut } from '../geo';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * Original low-poly models for the silhouettes. People are only ever shown as
 * faceless, robed figures: no faces, no individual features, no one is
 * identifiable, and no prophet is depicted. Clothing and colours are an
 * artistic reconstruction.
 *
 * Every model's forward direction is -z.
 */

/** A faceless, robed and head-wrapped figure. aPart: 0 at the hem .. 1 at the head. */
export function figureGeometry(detail: 'low' | 'high' = 'high'): THREE.BufferGeometry {
  const seg = detail === 'low' ? 7 : 10;
  const prof: Array<[number, number]> = [
    [0.0, 0.0],
    [0.31, 0.0],
    [0.29, 0.3],
    [0.24, 0.75],
    [0.21, 1.0],
    [0.235, 1.25],
    [0.22, 1.38],
    [0.14, 1.47],
    [0.07, 1.5],
    [0.0, 1.5],
  ];
  const body = new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
  );
  body.scale(1.15, 1, 0.85);
  const head = new THREE.SphereGeometry(0.135, seg, Math.max(5, seg - 2));
  head.scale(1, 1.12, 1.05);
  head.translate(0, 1.63, 0.01);
  const drape = new THREE.ConeGeometry(0.2, 0.42, seg, 1, true);
  drape.translate(0, 1.47, 0.03);
  const parts = [body, head, drape].map((g) => colorize(g, 0xffffff));
  const geo = merge(parts);
  const pos = geo.attributes.position;
  const part = new Float32Array(pos.count);
  const shade = geo.attributes.color as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    part[i] = Math.min(1, y / 1.75);
    // Head-cloth slightly lighter than the robe; hem slightly darker.
    const k = y > 1.44 ? 1.22 : 0.82 + 0.18 * Math.min(1, y / 1.2);
    shade.setXYZ(i, k, k, k);
  }
  geo.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
  geo.computeBoundingSphere();
  return geo;
}

/** An upright spear held at the figure's right side (never pointed at anyone). */
export function spearGeometry(): THREE.BufferGeometry {
  const shaft = colorize(strut(new THREE.Vector3(0.3, 0.05, -0.08), new THREE.Vector3(0.33, 2.55, -0.12), 0.018, 0.016, 4), 0x5c4632);
  const tip = colorize(place(new THREE.ConeGeometry(0.03, 0.2, 4), [0.33, 2.64, -0.12]), 0x6f6a62);
  const g = merge([shaft, tip]);
  const n = g.attributes.position.count;
  g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(n).fill(0.6), 1));
  return g;
}

/**
 * Instanced figure material. Per-instance attribute aWalk = (phase, walking
 * 0..1). Figures bob and their hems sway when walking; standing figures
 * sway very slightly.
 */
export function figureMaterial(shared: SharedUniforms, name: string): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  mat.name = name;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aPart;\nattribute vec2 aWalk;\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float ph = aWalk.x;
        float walk = aWalk.y;
        float low = 1.0 - smoothstep(0.0, 0.5, aPart);
        transformed.x += sin(ph) * 0.07 * low * walk;
        transformed.z += cos(ph) * 0.05 * low * walk - aPart * aPart * 0.08 * walk;
        transformed.y += abs(sin(ph)) * 0.035 * walk;
        transformed.x += sin(uTime * 0.7 + ph * 3.0) * 0.012 * aPart * (1.0 - walk);`,
      );
  };
  return mat;
}

/**
 * A horse (optionally with a rider) or a camel. Legs carry aLeg = (phase
 * offset, swing weight) for the gait in the vertex shader; aPart marks the
 * rider (1) or the animal (0).
 */
export function animalGeometry(kind: 'horse' | 'rider' | 'camel'): THREE.BufferGeometry {
  const camel = kind === 'camel';
  const parts: THREE.BufferGeometry[] = [];
  const coat = 0xffffff;
  const legLen = camel ? 1.45 : 1.05;
  const hip = legLen;
  const bodyY = hip + (camel ? 0.38 : 0.28);
  const bodyLen = camel ? 0.95 : 0.9;
  const tag = (g: THREE.BufferGeometry, legPhase: number, swing: (y: number) => number, part = 0) =>
    colorize(g, coat, { aLegPhase: () => legPhase, aLegSwing: swing, aPart: () => part });
  const still = () => 0;
  // Body
  const body = new THREE.SphereGeometry(1, 12, 8);
  place(body, [0, bodyY, 0], [0, 0, 0], [camel ? 0.42 : 0.36, camel ? 0.42 : 0.4, bodyLen]);
  parts.push(tag(body, 0, still));
  if (camel) {
    const hump = new THREE.SphereGeometry(1, 10, 6);
    place(hump, [0, bodyY + 0.42, 0.05], [0, 0, 0], [0.3, 0.42, 0.42]);
    parts.push(tag(hump, 0, still));
  }
  // Neck and head
  const neckA = new THREE.Vector3(0, bodyY + 0.12, -bodyLen * 0.78);
  const neckB = camel ? new THREE.Vector3(0, bodyY + 0.75, -bodyLen - 0.65) : new THREE.Vector3(0, bodyY + 0.62, -bodyLen - 0.32);
  parts.push(tag(strut(neckA, neckB, camel ? 0.16 : 0.2, camel ? 0.11 : 0.13, 7), 0, still));
  const head = new THREE.SphereGeometry(1, 8, 6);
  place(head, [0, neckB.y + (camel ? 0.02 : -0.08), neckB.z - (camel ? 0.22 : 0.24)], [camel ? 0.2 : 0.7, 0, 0], [0.11, 0.12, camel ? 0.3 : 0.32]);
  parts.push(tag(head, 0, still));
  if (!camel) {
    for (const s of [-1, 1]) {
      const ear = new THREE.ConeGeometry(0.035, 0.13, 4);
      place(ear, [s * 0.06, neckB.y + 0.12, neckB.z - 0.06]);
      parts.push(tag(ear, 0, still));
    }
  }
  // Tail
  const tailA = new THREE.Vector3(0, bodyY + 0.1, bodyLen * 0.95);
  const tailB = new THREE.Vector3(0, bodyY - (camel ? 0.55 : 0.6), bodyLen * 1.12);
  parts.push(tag(strut(tailA, tailB, camel ? 0.03 : 0.07, 0.02, 4), 0, still));
  // Legs: front pair and hind pair; phases for a walking/cantering gait.
  const legs: Array<[number, number, number]> = [
    [-0.17, -bodyLen * 0.62, 0],
    [0.17, -bodyLen * 0.62, Math.PI],
    [-0.17, bodyLen * 0.62, Math.PI * 0.5],
    [0.17, bodyLen * 0.62, Math.PI * 1.5],
  ];
  for (const [lx, lz, ph] of legs) {
    const leg = strut(new THREE.Vector3(lx, 0, lz), new THREE.Vector3(lx, hip + 0.1, lz), camel ? 0.05 : 0.055, camel ? 0.08 : 0.09, 5);
    parts.push(tag(leg, ph, (y) => Math.max(0, 1 - y / hip)));
  }
  if (kind === 'rider') {
    // Rider: a robed torso and head-wrap (faceless), legs along the horse's sides.
    const seatY = bodyY + 0.36;
    const torso = new THREE.LatheGeometry(
      [
        [0, 0],
        [0.26, 0],
        [0.24, 0.2],
        [0.2, 0.55],
        [0.22, 0.7],
        [0.13, 0.8],
        [0, 0.82],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      9,
    );
    place(torso, [0, seatY, 0.05], [0, 0, 0], [1.1, 1, 0.85]);
    parts.push(tag(torso, 0, still, 1));
    const rhead = new THREE.SphereGeometry(0.13, 9, 7);
    place(rhead, [0, seatY + 0.95, 0.05], [0, 0, 0], [1, 1.12, 1.05]);
    parts.push(tag(rhead, 0, still, 1));
    for (const s of [-1, 1]) {
      const leg = strut(new THREE.Vector3(s * 0.3, seatY + 0.05, 0.0), new THREE.Vector3(s * 0.34, seatY - 0.6, -0.12), 0.06, 0.07, 5);
      parts.push(tag(leg, 0, still, 1));
    }
  }
  const g = merge(parts);
  // Shade: rider's head-cloth lighter; animal's underside darker.
  const pos = g.attributes.position;
  const col = g.attributes.color as THREE.BufferAttribute;
  const part = g.attributes.aPart as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const rider = part.getX(i) > 0.5;
    const k = rider ? (y > bodyY + 1.15 ? 1.25 : 0.95) : 0.75 + 0.3 * Math.min(1, y / (bodyY + 0.3));
    col.setXYZ(i, k, k, k);
  }
  return g;
}

/**
 * Instanced animal material. aWalk = (phase, gait 0..1). Instance colour tints
 * the animal; the rider keeps a robe colour derived from it.
 */
export function animalMaterial(shared: SharedUniforms, name: string, hip: number): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  mat.name = name;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float aLegPhase;\nattribute float aLegSwing;\nattribute float aPart;\nattribute vec2 aWalk;\nuniform float uTime;\nvarying float vRider;',
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float ph = aWalk.x;
        float gait = aWalk.y;
        float a = sin(ph + aLegPhase) * 0.55 * gait;
        // Swing each leg about its hip (aLegSwing is 1 at the hoof, 0 at the hip).
        transformed.z += sin(a) * (${hip.toFixed(3)} - transformed.y) * step(0.001, aLegSwing);
        // The body rises and falls with the gait; hooves stay on the ground.
        transformed.y += abs(sin(ph * 2.0)) * 0.07 * gait * (1.0 - aLegSwing);
        // Standing: a slow movement of the head and neck.
        transformed.y += sin(uTime * 0.6 + ph) * 0.015 * (1.0 - gait) * step(${(hip + 0.4).toFixed(3)}, position.y);
        vRider = aPart;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vRider;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Rider robes: a muted cloth tone instead of the coat colour.
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.12, 0.09) * (0.8 + 0.5 * vColor.r), vRider);`,
      );
  };
  return mat;
}

/** Hip height of each animal model (for the shader). */
export const HORSE_HIP = 1.05;
export const CAMEL_HIP = 1.45;

/** Robe colours (artistic; the sources do not describe clothing). Lighter, undyed tones for the believers. */
export const BELIEVER_ROBES = [0xcfc3aa, 0xb9ab90, 0xd9d0bc, 0xa89a80, 0xc4b494, 0x9c8f78, 0xe0d8c6].map((c) => new THREE.Color(c));
/** Darker, dyed tones for the Quraysh — only so the two forces can be told apart. */
export const QURAYSH_ROBES = [0x5a2e24, 0x3e3436, 0x6a3a28, 0x2e2a30, 0x4a2a22, 0x5a4a3a, 0x3a2622].map((c) => new THREE.Color(c));
export const HORSE_COATS = [0x5a3a26, 0x3a2a20, 0x7a5236, 0x2a2420, 0x8a6a4a, 0x6a6058].map((c) => new THREE.Color(c));
export const CAMEL_COATS = [0xb08a5c, 0xa47e52, 0xc29a6a, 0x9a7650].map((c) => new THREE.Color(c));

/**
 * Soft flame sprites (instanced quads, additive, flickering) for camp fires.
 * Positions are written by the owner.
 */
export function createFlames(shared: SharedUniforms, count: number): THREE.InstancedMesh {
  const geo = new THREE.PlaneGeometry(1.1, 1.5).translate(0, 0.6, 0);
  const mat = new THREE.ShaderMaterial({
    name: 'Flame',
    uniforms: { uTime: shared.uTime },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vUv = uv;
        vec4 c = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vSeed = fract(c.x * 0.37 + c.z * 0.71);
        float s = length(instanceMatrix[0].xyz);
        vec4 mv = modelViewMatrix * c;
        float fl = 0.85 + 0.25 * sin(uTime * 11.0 + vSeed * 40.0) + 0.1 * sin(uTime * 23.0 + vSeed * 9.0);
        mv.xy += position.xy * s * vec2(1.0, fl);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        p.x *= 1.6 + p.y * 0.6;
        float wob = sin(p.y * 6.0 - uTime * 8.0 + vSeed * 20.0) * 0.12 * (p.y + 1.0);
        float d = length(vec2(p.x + wob, (p.y + 0.35) * 0.75));
        float core = 1.0 - smoothstep(0.0, 0.55, d);
        float halo = (1.0 - smoothstep(0.2, 1.0, d)) * 0.35;
        vec3 col = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.85, 0.5), core);
        float a = clamp(core + halo, 0.0, 1.0);
        if (a < 0.01) discard;
        gl_FragColor = vec4(col * a * 2.2, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
  mesh.frustumCulled = false;
  mesh.renderOrder = 31;
  mesh.count = 0;
  mesh.name = 'Flames';
  return mesh;
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * Faceless silhouettes (original low-poly models). People are only ever shown
 * like this: no faces and no individual features. The Prophet ﷺ is never
 * depicted as a figure. Vertex attribute aPart (0 at the hem .. 1 at the head)
 * drives a simple walking sway in the vertex shader; vertex colours carry the
 * shading of each garment part and are multiplied by the instance colour.
 */

function finishParts(parts: THREE.BufferGeometry[], shadeAt: (y: number, part: number) => number, height: number): THREE.BufferGeometry {
  const prepared = parts.map((g, i) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    ng.computeVertexNormals();
    const n = ng.attributes.position.count;
    const tag = new Float32Array(n).fill(i);
    ng.setAttribute('aTag', new THREE.BufferAttribute(tag, 1));
    return ng;
  });
  const geo = mergeGeometries(prepared, false) as THREE.BufferGeometry;
  for (const p of prepared) p.dispose();
  const pos = geo.attributes.position;
  const tag = geo.attributes.aTag;
  const part = new Float32Array(pos.count);
  const shade = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    part[i] = Math.min(1, Math.max(0, y / height));
    const k = shadeAt(y, tag.getX(i));
    shade[i * 3] = k;
    shade[i * 3 + 1] = k;
    shade[i * 3 + 2] = k;
  }
  geo.deleteAttribute('aTag');
  geo.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(shade, 3));
  geo.computeBoundingSphere();
  return geo;
}

function lathe(profile: Array<[number, number]>, segments = 10): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}

/**
 * A pilgrim in ihram: an unsewn lower wrap (izar) and an upper wrap (rida')
 * over the shoulders, head uncovered (as for men in ihram). Colours come from
 * the instance colour (off-white cloth); the head is darker (hair), without a face.
 */
export function ihramGeometry(): THREE.BufferGeometry {
  const izar = lathe([
    [0.0, 0.0],
    [0.27, 0.0],
    [0.26, 0.25],
    [0.23, 0.6],
    [0.22, 0.86],
    [0.0, 0.86],
  ]);
  izar.scale(1.1, 1, 0.85);
  const rida = lathe([
    [0.0, 0.78],
    [0.25, 0.78],
    [0.26, 0.98],
    [0.25, 1.22],
    [0.24, 1.36],
    [0.15, 1.46],
    [0.06, 1.49],
    [0.0, 1.49],
  ]);
  rida.scale(1.18, 1, 0.86);
  // Legs below the hem (bare feet and shins).
  const legs = new THREE.CylinderGeometry(0.16, 0.13, 0.12, 8, 1, false);
  legs.scale(1.1, 1, 0.8);
  legs.translate(0, 0.06, 0);
  const neck = new THREE.CylinderGeometry(0.055, 0.06, 0.12, 6);
  neck.translate(0, 1.52, 0);
  const head = new THREE.SphereGeometry(0.12, 10, 8);
  head.scale(0.95, 1.1, 1.05);
  head.translate(0, 1.64, 0.01);
  // Parts: 0 izar, 1 rida, 2 legs, 3 neck, 4 head
  return finishParts([izar, rida, legs, neck, head], (_y, p) => (p === 0 ? 0.9 : p === 1 ? 1.0 : p === 2 ? 0.42 : p === 3 ? 0.4 : 0.22), 1.76);
}

/** A robed traveller with a head-cloth (used for the envoys and visitors). */
export function robedGeometry(): THREE.BufferGeometry {
  const body = lathe([
    [0.0, 0.0],
    [0.33, 0.0],
    [0.3, 0.3],
    [0.25, 0.75],
    [0.22, 1.0],
    [0.24, 1.25],
    [0.23, 1.38],
    [0.15, 1.47],
    [0.07, 1.5],
    [0.0, 1.5],
  ]);
  body.scale(1.15, 1, 0.85);
  const head = new THREE.SphereGeometry(0.135, 10, 8);
  head.scale(1, 1.12, 1.05);
  head.translate(0, 1.63, 0.01);
  const drape = new THREE.ConeGeometry(0.2, 0.42, 10, 1, true);
  drape.translate(0, 1.47, 0.03);
  return finishParts([body, head, drape], (y, p) => (p > 0 ? 1.18 : 0.82 + 0.18 * Math.min(1, y / 1.2)), 1.75);
}

/** A seated figure (cross-legged), ihram or robed. Height ~1.1 m. */
export function seatedGeometry(robed: boolean): THREE.BufferGeometry {
  const lap = lathe([
    [0.0, 0.0],
    [0.42, 0.0],
    [0.44, 0.12],
    [0.34, 0.24],
    [0.0, 0.26],
  ]);
  lap.scale(1, 1, 0.8);
  lap.translate(0, 0, 0.08);
  const torso = lathe(
    robed
      ? [
          [0.0, 0.18],
          [0.26, 0.18],
          [0.24, 0.5],
          [0.24, 0.72],
          [0.15, 0.82],
          [0.06, 0.85],
          [0.0, 0.85],
        ]
      : [
          [0.0, 0.18],
          [0.25, 0.18],
          [0.24, 0.5],
          [0.24, 0.7],
          [0.15, 0.8],
          [0.05, 0.83],
          [0.0, 0.83],
        ],
  );
  torso.scale(1.15, 1, 0.85);
  const head = new THREE.SphereGeometry(robed ? 0.135 : 0.12, 10, 8);
  head.scale(0.95, 1.1, 1.05);
  head.translate(0, robed ? 0.98 : 0.98, 0.02);
  const parts: THREE.BufferGeometry[] = [lap, torso, head];
  if (robed) {
    const drape = new THREE.ConeGeometry(0.2, 0.4, 10, 1, true);
    drape.translate(0, 0.83, 0.03);
    parts.push(drape);
  }
  return finishParts(parts, (_y, p) => (p === 2 ? (robed ? 1.18 : 0.22) : p === 3 ? 1.18 : p === 0 ? 0.88 : 1.0), 1.1);
}

/**
 * Material for instanced figures. Per-instance attribute aWalk = (phase,
 * walking amount 0..1). The figure bobs and its hem sways when walking.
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
        // Forward is +z: lean slightly into the walk.
        transformed.z += cos(ph) * 0.05 * low * walk + aPart * aPart * 0.06 * walk;
        transformed.y += abs(sin(ph)) * 0.035 * walk;
        // Idle: a slow, slight sway so standing figures are not frozen.
        transformed.x += sin(uTime * 0.7 + ph * 3.0) * 0.012 * aPart * (1.0 - walk);`,
      );
  };
  return mat;
}

/** Off-white ihram cloth, slightly varied (sun, dust, wear). */
export const IHRAM_COLORS = [0xe9e2d2, 0xf0ebdf, 0xe0d7c3, 0xe6dece, 0xd9cfba, 0xede6d8].map((c) => new THREE.Color(c));

/** Muted robe colours for travellers who are not in ihram (reconstruction). */
export const ROBE_COLORS = [0x4a3a2e, 0x5a4a3a, 0x3d3632, 0x6a5444, 0x7a3e2e, 0x584c40, 0x2e3a4a, 0x473f3a].map((c) => new THREE.Color(c));

/**
 * Soft flame sprites for campfires (instanced quads, additive, flickering).
 * Positions are written by the owner.
 */
export function createFlames(shared: SharedUniforms, count: number): THREE.InstancedMesh {
  const geo = new THREE.PlaneGeometry(0.75, 1.15).translate(0, 0.45, 0);
  const mat = new THREE.ShaderMaterial({
    name: 'Flame',
    uniforms: { uTime: shared.uTime, uLevel: { value: 1 } },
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
        float fl = 0.85 + 0.25 * sin(uTime * 13.0 + vSeed * 40.0) + 0.1 * sin(uTime * 23.0 + vSeed * 9.0);
        mv.xy += position.xy * s * vec2(1.0, fl);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uLevel;
      varying vec2 vUv;
      varying float vSeed;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        p.x *= 1.6 + p.y * 0.6;
        float wob = sin(p.y * 6.0 - uTime * 9.0 + vSeed * 20.0) * 0.12 * (p.y + 1.0);
        float d = length(vec2(p.x + wob, (p.y + 0.35) * 0.75));
        float core = 1.0 - smoothstep(0.0, 0.55, d);
        float halo = (1.0 - smoothstep(0.2, 1.0, d)) * 0.35;
        vec3 col = mix(vec3(1.0, 0.35, 0.08), vec3(1.0, 0.85, 0.5), core);
        float a = clamp(core + halo, 0.0, 1.0) * uLevel;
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

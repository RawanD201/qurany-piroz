import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * A faceless, cloaked silhouette (original low-poly model). People are only
 * ever shown like this: no faces, no individual features, no prophet and no
 * angel is depicted. Vertex attribute aPart (0 at the hem .. 1 at the head)
 * drives a simple walking sway in the vertex shader.
 */
export function figureGeometry(): THREE.BufferGeometry {
  const prof: Array<[number, number]> = [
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
  ];
  const body = new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    10,
  );
  body.scale(1.15, 1, 0.85);
  // Head with a wrapped head-cloth draping to the shoulders (no face).
  const head = new THREE.SphereGeometry(0.135, 10, 8);
  head.scale(1, 1.12, 1.05);
  head.translate(0, 1.63, 0.01);
  const drape = new THREE.ConeGeometry(0.2, 0.42, 10, 1, true);
  drape.translate(0, 1.47, 0.03);
  const parts = [body, head, drape].map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    ng.computeVertexNormals();
    return ng;
  });
  const geo = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  const pos = geo.attributes.position;
  const part = new Float32Array(pos.count);
  const shade = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    part[i] = Math.min(1, y / 1.75);
    // Head-cloth slightly lighter than the robe; hem slightly darker.
    const k = y > 1.44 ? 1.25 : 0.82 + 0.18 * Math.min(1, y / 1.2);
    shade[i * 3] = k;
    shade[i * 3 + 1] = k;
    shade[i * 3 + 2] = k;
  }
  geo.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
  geo.setAttribute('color', new THREE.BufferAttribute(shade, 3));
  geo.computeBoundingSphere();
  return geo;
}

/** A plain wooden torch held by a figure (stick only; the flame is a separate sprite). */
export function torchGeometry(): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(0.025, 0.03, 0.9, 5);
  g.translate(0, 0.45, 0);
  return g;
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
        // Forward is -z: lean slightly into the walk.
        transformed.z += cos(ph) * 0.05 * low * walk - aPart * aPart * 0.08 * walk;
        transformed.y += abs(sin(ph)) * 0.035 * walk;
        // Idle: a slow, slight sway so standing figures are not frozen.
        transformed.x += sin(uTime * 0.7 + ph * 3.0) * 0.012 * aPart * (1.0 - walk);`,
      );
  };
  return mat;
}

/** Muted robe colours (reconstruction; clothing is not described in the sources). */
export const ROBE_COLORS = [0x4a3a2e, 0x5a4a3a, 0x3d3632, 0x6a5444, 0x332e2b, 0x584c40, 0x6e5a48, 0x473f3a].map((c) => new THREE.Color(c));

/**
 * Soft flame sprites for torches (instanced quads, additive, flickering).
 * Positions are written by the owner each frame.
 */
export function createFlames(shared: SharedUniforms, count: number): THREE.InstancedMesh {
  const geo = new THREE.PlaneGeometry(0.75, 1.15).translate(0, 0.45, 0);
  const mat = new THREE.ShaderMaterial({
    name: 'TorchFlame',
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
        float fl = 0.85 + 0.25 * sin(uTime * 13.0 + vSeed * 40.0) + 0.1 * sin(uTime * 23.0 + vSeed * 9.0);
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
        float wob = sin(p.y * 6.0 - uTime * 9.0 + vSeed * 20.0) * 0.12 * (p.y + 1.0);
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
  mesh.name = 'TorchFlames';
  return mesh;
}

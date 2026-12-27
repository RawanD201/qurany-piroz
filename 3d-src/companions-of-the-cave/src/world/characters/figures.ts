import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * A faceless, cloaked silhouette (original low-poly model). People are only
 * ever shown like this: no faces and no individual features. Vertex attribute aPart (0 at the hem .. 1 at the head)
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

/** A different palette for the people of the city centuries later (symbolic of changed times; artistic). */
export const LATER_ROBE_COLORS = [0x5a5048, 0x6e5e4c, 0x4a5056, 0x7a6a56, 0x3e4448, 0x6a5a4a, 0x5c4c46, 0x84765e].map((c) => new THREE.Color(c));

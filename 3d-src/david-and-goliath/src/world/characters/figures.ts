import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/** Height of the hip pivot used by the posing shader (local metres). */
export const HIP = 0.86;

/**
 * A faceless, cloaked silhouette (original low-poly model). People are only
 * ever shown like this: no faces, no individual features; no prophet and no
 * angel is depicted. Vertex attribute aPart (0 at the hem .. 1 at the head)
 * drives the walking sway; the posing shader bends the figure at the hip.
 * `lite` halves the triangle count for large crowds.
 */
export function figureGeometry(lite = false): THREE.BufferGeometry {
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
  const seg = lite ? 6 : 10;
  const body = new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
  );
  body.scale(1.15, 1, 0.85);
  // Head with a wrapped head-cloth draping to the shoulders (no face).
  const head = new THREE.SphereGeometry(0.135, lite ? 6 : 10, lite ? 5 : 8);
  head.scale(1, 1.12, 1.05);
  head.translate(0, 1.63, 0.01);
  const drape = new THREE.ConeGeometry(0.2, 0.42, seg, 1, true);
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

const H = HIP.toFixed(3);

/** Vertex code (replaces three.js begin_vertex): walking sway, idle sway and the kneeling / bending pose. */
const FIGURE_VERTEX = /* glsl */ `
  vec3 transformed = vec3(position);
  float ph = aWalk.x;
  float walk = aWalk.y;
  float low = 1.0 - smoothstep(0.0, 0.5, aPart);
  transformed.x += sin(ph) * 0.07 * low * walk;
  // Forward is -z: lean slightly into the walk.
  transformed.z += cos(ph) * 0.05 * low * walk - aPart * aPart * 0.08 * walk;
  transformed.y += abs(sin(ph)) * 0.035 * walk;
  // Idle: a slow, slight sway so standing figures are not frozen.
  transformed.x += sin(uTime * 0.7 + ph * 3.0) * 0.012 * aPart * (1.0 - walk);
  // Kneeling: the legs fold (the robe spreads a little) and the body bends forward at the hip.
  float crouch = aPose.y;
  float newHip = ${H} * (1.0 - 0.55 * crouch);
  float wUp = smoothstep(${(HIP - 0.18).toFixed(3)}, ${(HIP + 0.12).toFixed(3)}, position.y);
  float ang = aPose.x * 1.15 * wUp;
  if (position.y < ${H}) {
    transformed.y *= 1.0 - 0.55 * crouch;
    transformed.xz *= 1.0 + 0.3 * crouch * (1.0 - position.y / ${H});
  } else {
    transformed.y = newHip + (transformed.y - ${H});
  }
  float ry = transformed.y - newHip;
  float rz = transformed.z;
  transformed.y = newHip + ry * cos(ang) + rz * sin(ang);
  transformed.z = rz * cos(ang) - ry * sin(ang);
`;

const FIGURE_ATTRS = '#include <common>\nattribute float aPart;\nattribute vec2 aWalk;\nattribute vec2 aPose;\nuniform float uTime;';

/**
 * Material for instanced figures. Per-instance attributes:
 *   aWalk = (phase, walking 0..1): bob and hem sway while walking;
 *   aPose = (bend 0..1, crouch 0..1): crouch shortens the legs (kneeling),
 *           bend tips the upper body forward about the hip (drinking).
 */
export function figureMaterial(shared: SharedUniforms, name: string): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  mat.name = name;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', FIGURE_ATTRS)
      .replace(
        '#include <beginnormal_vertex>',
        `float nAng = aPose.x * 1.15 * smoothstep(${(HIP - 0.18).toFixed(3)}, ${(HIP + 0.12).toFixed(3)}, position.y);
        vec3 objectNormal = vec3(normal.x, normal.y * cos(nAng) + normal.z * sin(nAng), normal.z * cos(nAng) - normal.y * sin(nAng));`,
      )
      .replace('#include <begin_vertex>', FIGURE_VERTEX);
  };
  return mat;
}

/** Shadow-casting twin of figureMaterial (so kneeling figures cast kneeling shadows). */
export function figureDepthMaterial(shared: SharedUniforms): THREE.MeshDepthMaterial {
  const mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  mat.name = 'FigureDepth';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', FIGURE_ATTRS).replace('#include <begin_vertex>', FIGURE_VERTEX);
  };
  return mat;
}

/** A plain spear or staff, 2.5 m (generic for the region and period; reconstruction). */
export function spearGeometry(): THREE.BufferGeometry {
  const shaft = new THREE.CylinderGeometry(0.018, 0.022, 2.35, 4, 1, true).toNonIndexed();
  shaft.translate(0, 1.175, 0);
  const tip = new THREE.ConeGeometry(0.035, 0.2, 4).toNonIndexed();
  tip.translate(0, 2.45, 0);
  for (const g of [shaft, tip]) if (g.attributes.uv) g.deleteAttribute('uv');
  const geo = mergeGeometries([shaft, tip], false) as THREE.BufferGeometry;
  shaft.dispose();
  tip.dispose();
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const tipPart = geo.attributes.position.getY(i) > 2.34;
    const c = tipPart ? [0.36, 0.33, 0.3] : [0.3, 0.22, 0.15];
    col.set(c, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

/** A standard's pole (3.6 m). */
export function poleGeometry(): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(0.03, 0.035, 3.6, 5, 1, true);
  g.translate(0, 1.8, 0);
  return g;
}

/** A standard's cloth (1.1 × 0.8 m) hanging from the top of the pole, subdivided so it can wave. */
export function clothGeometry(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1.1, 0.8, 8, 4);
  g.translate(0.55 + 0.035, 3.6 - 0.4 - 0.05, 0);
  return g;
}

/**
 * Cloth material: a plain woven cloth tinted per instance, waving in the wind
 * (the far edge moves most). No emblems or symbols are shown.
 */
export function clothMaterial(shared: SharedUniforms, cloth: THREE.Texture): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
  mat.name = 'StandardCloth';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.uniforms.uWind = shared.uWind;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float seed = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.53;
      #else
        float seed = 0.0;
      #endif
      float along = clamp((position.x - 0.03) / 1.1, 0.0, 1.0);
      float amp = (0.06 + 0.16 * uWind) * along;
      transformed.z += sin(position.x * 5.0 - uTime * (3.0 + uWind * 3.0) + seed) * amp;
      transformed.y -= along * along * 0.08 * (1.0 - uWind);`,
    );
  };
  return mat;
}

/** Muted robe colours (reconstruction; clothing is not described in the Quran). */
export const TOWNS_COLORS = [0x6a5444, 0x5a4a3a, 0x7a6450, 0x4a3a2e, 0x8a7458, 0x6e5a48, 0x584c40, 0x7c6a56].map((c) => new THREE.Color(c));
/** Elders' robes: a little darker. */
export const ELDER_COLORS = [0x3d3632, 0x332e2b, 0x473f3a, 0x40362e].map((c) => new THREE.Color(c));
/** Talut's soldiers: undyed and earth-toned wool. */
export const TALUT_COLORS = [0x7a6a52, 0x6a5c48, 0x8a7a60, 0x5e5240, 0x766450, 0x847058].map((c) => new THREE.Color(c));
/** Jalut's hosts: darker, reddish-brown tones (an artistic choice to tell the armies apart). */
export const JALUT_COLORS = [0x4a3028, 0x3e2a24, 0x56362a, 0x3a2622, 0x5c3c30, 0x44302a].map((c) => new THREE.Color(c));
/** Talut: a deep blue mantle (artistic: helps viewers find him; the Quran does not describe him). */
export const TALUT_COLOR = new THREE.Color(0x2f3f5c);
/** Jalut: a near-black mantle (artistic). */
export const JALUT_COLOR = new THREE.Color(0x221a18);

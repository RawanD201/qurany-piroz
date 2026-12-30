import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';
import { robedFigure } from '../../gfx/robed';

function prepare(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const ready = parts.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    if (!ng.attributes.normal) ng.computeVertexNormals();
    return ng;
  });
  const geo = mergeGeometries(ready, false) as THREE.BufferGeometry;
  for (const p of ready) p.dispose();
  return geo;
}

/** Adds aPart (0 at the feet .. 1 at the head) and a light/dark shading colour by height. */
function finishFigure(geo: THREE.BufferGeometry, height: number, headY: number): THREE.BufferGeometry {
  const pos = geo.attributes.position;
  const part = new Float32Array(pos.count);
  const shade = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    part[i] = Math.min(1, Math.max(0, y / height));
    const k = y > headY ? 1.22 : 0.82 + 0.18 * Math.min(1, y / (height * 0.7));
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
 * A faceless, robed standing silhouette (original low-poly model). People are
 * only ever shown like this: no faces and no individual features.
 */
export function standingGeometry(): THREE.BufferGeometry {
  // Modelled turned to -z; everyone here is placed by where +z should point.
  return robedFigure().rotateY(Math.PI);
}

/** A seated silhouette (sitting on a bench about 0.5 m high, facing +z). */
export function seatedGeometry(): THREE.BufferGeometry {
  const prof: Array<[number, number]> = [
    [0.0, 0.42],
    [0.27, 0.42],
    [0.24, 0.7],
    [0.22, 0.92],
    [0.23, 1.06],
    [0.15, 1.14],
    [0.07, 1.17],
    [0.0, 1.17],
  ];
  const torso = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 10);
  torso.scale(1.15, 1, 0.85);
  const lap = new THREE.BoxGeometry(0.46, 0.18, 0.5);
  lap.translate(0, 0.5, 0.24);
  const shins = new THREE.CylinderGeometry(0.2, 0.26, 0.5, 8);
  shins.scale(1.1, 1, 0.7);
  shins.translate(0, 0.25, 0.45);
  const head = new THREE.SphereGeometry(0.13, 10, 8);
  head.scale(1, 1.12, 1.05);
  head.translate(0, 1.29, 0.02);
  const drape = new THREE.ConeGeometry(0.2, 0.42, 10, 1, true);
  drape.translate(0, 1.14, 0.03);
  return finishFigure(prepare([torso, lap, shins, head, drape]), 1.43, 1.12);
}

/** A wooden chest with a rounded lid, bound with straps; it is centred on its box, which is 0.28 m high. */
export function chestGeometry(): THREE.BufferGeometry {
  const wood = new THREE.Color(0x8a6238);
  const strap = new THREE.Color(0x4c3826);
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, color: THREE.Color, shade: (y: number) => number = () => 1): void => {
    const p = g.getAttribute('position');
    const c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) color.clone().multiplyScalar(shade(p.getY(i))).toArray(c, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    parts.push(g);
  };
  /** Half a barrel of boards lying across the box, `r` thick. */
  const lid = (width: number, r: number, x: number): THREE.BufferGeometry => {
    const g = new THREE.CylinderGeometry(r, r, width, 12, 1, false, 0, Math.PI);
    g.rotateZ(Math.PI / 2);
    g.scale(1, 0.62, 1);
    g.translate(x, 0.14, 0);
    return g;
  };
  add(new THREE.BoxGeometry(0.56, 0.28, 0.34), wood, (y) => 0.85 + y * 0.8);
  add(lid(0.58, 0.18, 0), wood);
  for (const x of [-0.19, 0.19]) {
    const band = new THREE.BoxGeometry(0.045, 0.285, 0.356);
    band.translate(x, 0, 0);
    add(band, strap);
    add(lid(0.045, 0.188, x), strap);
  }
  // The ring of cloth it rests on.
  const ring = new THREE.TorusGeometry(0.1, 0.028, 6, 14);
  ring.rotateX(Math.PI / 2);
  ring.translate(0, -0.15, 0);
  add(ring, new THREE.Color(0xa99a80));
  return prepare(parts);
}

/** A staff or spear shaft held upright. */
export function staffGeometry(): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(0.02, 0.025, 2.3, 5);
  g.translate(0, 1.15, 0);
  const tip = new THREE.ConeGeometry(0.04, 0.22, 6);
  tip.translate(0, 2.4, 0);
  return prepare([g, tip]);
}

/**
 * Material for instanced figures. Per-instance aWalk = (phase, walking 0..1)
 * and aBow (0..1, a slow forward bow of the upper body).
 */
export function figureMaterial(shared: SharedUniforms, name: string): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  mat.name = name;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aPart;\nattribute vec2 aWalk;\nattribute float aBow;\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float ph = aWalk.x;
        float walk = aWalk.y;
        float low = 1.0 - smoothstep(0.0, 0.5, aPart);
        transformed.x += sin(ph) * 0.07 * low * walk;
        transformed.z += cos(ph) * 0.05 * low * walk + aPart * aPart * 0.08 * walk;
        transformed.y += abs(sin(ph)) * 0.035 * walk;
        transformed.x += sin(uTime * 0.7 + ph * 3.0) * 0.012 * aPart * (1.0 - walk);
        // Bow: rotate the upper body forward about the hips.
        float up = smoothstep(0.45, 0.62, aPart) * aBow;
        if (up > 0.0) {
          float hip = 0.95;
          float ang = up * 0.9;
          float yy = transformed.y - hip;
          float zz = transformed.z;
          transformed.y = hip + yy * cos(ang) - zz * sin(ang);
          transformed.z = zz * cos(ang) + yy * sin(ang);
        }`,
      );
  };
  return mat;
}

/** Robe colours for the people of Sheba (reconstruction; clothing is not described). */
export const SHEBA_ROBES = [0x7a3b2a, 0x9a6a3a, 0x5a4a3a, 0xb08a5a, 0x6a2a2a, 0x8a5a3a, 0xc8b08a, 0x4a3a5a].map((c) => new THREE.Color(c));
/** Robe colours for the Queen's chieftains (reconstruction): deep, distinct colours. */
export const COUNCIL_ROBES = [0x2a2f6a, 0x7a1a1e, 0x1f4a3a, 0xe8e0cc, 0x4a2a5a, 0x1a1a22].map((c) => new THREE.Color(c));
/** Robe colours for Solomon's court (reconstruction). */
export const COURT_ROBES = [0xd8d0c0, 0x8a8a9a, 0x5a6a8a, 0xb8a888, 0x6a5a4a, 0x9aa0a8, 0x3a4a6a, 0xc8c0b0].map((c) => new THREE.Color(c));

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * A dromedary (original low-poly model built from smooth primitives), facing
 * +z and standing on y = 0. Every vertex carries:
 *   color — part colour (multiplied by the instance colour)
 *   aLeg  — 0 body, 1 front-left, 2 front-right, 3 back-left, 4 back-right
 *   aHip  — (hip height, hip z) the leg swings around
 *
 * The garlanded variant adds a necklace of knotted, coloured cords with
 * hanging sandals — the qala'id with which the sacrificial animals were
 * marked (Bukhari 1694, 2731). The cut on the hump (ish'ar) is not shown.
 */
const UP = new THREE.Vector3(0, 1, 0);
export const CAMEL_HIP = 1.42;

function finish(g: THREE.BufferGeometry, color: THREE.Color, leg = 0, hipY = 0, hipZ = 0): THREE.BufferGeometry {
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  ng.computeVertexNormals();
  const n = ng.getAttribute('position').count;
  const c = new Float32Array(n * 3);
  const l = new Float32Array(n);
  const hp = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    c[i * 3] = color.r;
    c[i * 3 + 1] = color.g;
    c[i * 3 + 2] = color.b;
    l[i] = leg;
    hp[i * 2] = hipY;
    hp[i * 2 + 1] = hipZ;
  }
  ng.setAttribute('color', new THREE.BufferAttribute(c, 3));
  ng.setAttribute('aLeg', new THREE.BufferAttribute(l, 1));
  ng.setAttribute('aHip', new THREE.BufferAttribute(hp, 2));
  return ng;
}

class Builder {
  readonly parts: THREE.BufferGeometry[] = [];

  ellipsoid(rx: number, ry: number, rz: number, x: number, y: number, z: number, color: THREE.Color, detail = 12, rotX = 0): this {
    const g = new THREE.SphereGeometry(1, detail, Math.max(6, Math.round(detail * 0.7)));
    g.scale(rx, ry, rz);
    if (rotX) g.rotateX(rotX);
    g.translate(x, y, z);
    this.parts.push(finish(g, color));
    return this;
  }

  segment(a: [number, number, number], b: [number, number, number], r0: number, r1: number, color: THREE.Color, leg = 0, hipY = 0, hipZ = 0, radial = 8): this {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const len = dir.length();
    const g = new THREE.CylinderGeometry(r1, r0, len, radial, 1, false);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
    g.translate((va.x + vb.x) / 2, (va.y + vb.y) / 2, (va.z + vb.z) / 2);
    this.parts.push(finish(g, color, leg, hipY, hipZ));
    return this;
  }

  torus(r: number, tube: number, x: number, y: number, z: number, rotX: number, color: THREE.Color): this {
    const g = new THREE.TorusGeometry(r, tube, 5, 14);
    g.rotateX(rotX);
    g.translate(x, y, z);
    this.parts.push(finish(g, color));
    return this;
  }

  build(): THREE.BufferGeometry {
    const g = mergeGeometries(this.parts) as THREE.BufferGeometry;
    for (const p of this.parts) p.dispose();
    g.computeBoundingSphere();
    return g;
  }
}

export function camelGeometry(garlanded: boolean, saddled = false): THREE.BufferGeometry {
  const coat = new THREE.Color(1, 1, 1);
  const dark = new THREE.Color(0.55, 0.5, 0.46);
  const pad = new THREE.Color(0.35, 0.3, 0.27);
  const b = new Builder();
  // Body, chest and the single hump.
  b.ellipsoid(0.44, 0.48, 1.0, 0, 1.58, 0, coat, 14);
  b.ellipsoid(0.38, 0.42, 0.42, 0, 1.52, 0.72, coat, 10);
  b.ellipsoid(0.36, 0.44, 0.52, 0, 1.98, -0.05, coat, 12);
  // Neck: down and forward from the chest, then up to the head.
  b.segment([0, 1.74, 0.95], [0, 1.5, 1.5], 0.2, 0.15, coat);
  b.segment([0, 1.5, 1.5], [0, 2.1, 1.82], 0.15, 0.11, coat);
  b.ellipsoid(0.13, 0.15, 0.3, 0, 2.18, 1.98, coat, 10, -0.25);
  b.ellipsoid(0.1, 0.09, 0.12, 0, 2.11, 2.24, dark, 8);
  b.segment([0.07, 2.3, 1.86], [0.09, 2.4, 1.82], 0.03, 0.015, coat, 0, 0, 0, 5);
  b.segment([-0.07, 2.3, 1.86], [-0.09, 2.4, 1.82], 0.03, 0.015, coat, 0, 0, 0, 5);
  // Tail.
  b.segment([0, 1.72, -0.98], [0, 1.18, -1.08], 0.05, 0.025, dark, 0, 0, 0, 5);
  // Legs: long, thin, with knee pads; hips at (±x, hip, z).
  const hip = CAMEL_HIP;
  const legs: Array<[number, number, number]> = [
    [1, -0.22, 0.66],
    [2, 0.22, 0.66],
    [3, -0.22, -0.7],
    [4, 0.22, -0.7],
  ];
  for (const [leg, x, z] of legs) {
    b.segment([x, hip + 0.12, z], [x, hip * 0.52, z + (leg > 2 ? -0.06 : 0.02)], 0.13, 0.075, coat, leg, hip, z);
    b.segment([x, hip * 0.52, z + (leg > 2 ? -0.06 : 0.02)], [x, 0.1, z], 0.075, 0.06, coat, leg, hip, z);
    b.ellipsoid(0.08, 0.06, 0.08, x, hip * 0.52, z + (leg > 2 ? -0.06 : 0.04), pad, 6);
    // the pad must swing with the leg
    const last = b.parts[b.parts.length - 1];
    last.setAttribute('aLeg', new THREE.BufferAttribute(new Float32Array(last.getAttribute('position').count).fill(leg), 1));
    const hp = new Float32Array(last.getAttribute('position').count * 2);
    for (let i = 0; i < hp.length; i += 2) {
      hp[i] = hip;
      hp[i + 1] = z;
    }
    last.setAttribute('aHip', new THREE.BufferAttribute(hp, 2));
    b.segment([x, 0, z + 0.03], [x, 0.1, z + 0.02], 0.1, 0.07, pad, leg, hip, z);
  }
  if (saddled) {
    // A simple riding saddle with a cloth over the hump.
    const cloth = new THREE.Color(0.42, 0.3, 0.22);
    b.ellipsoid(0.48, 0.16, 0.62, 0, 2.14, -0.05, cloth, 10);
    b.segment([-0.5, 2.1, -0.05], [-0.48, 1.6, -0.05], 0.04, 0.03, cloth, 0, 0, 0, 5);
    b.segment([0.5, 2.1, -0.05], [0.48, 1.6, -0.05], 0.04, 0.03, cloth, 0, 0, 0, 5);
  }
  if (garlanded) {
    // Knotted coloured cords round the neck with sandals hanging from them.
    const red = new THREE.Color(0.7, 0.16, 0.1);
    const ochre = new THREE.Color(0.85, 0.6, 0.18);
    const sandal = new THREE.Color(0.32, 0.22, 0.14);
    b.torus(0.19, 0.03, 0, 1.62, 1.42, Math.PI / 2 - 0.5, red);
    b.torus(0.17, 0.025, 0, 1.78, 1.56, Math.PI / 2 - 0.65, ochre);
    b.ellipsoid(0.05, 0.12, 0.025, 0, 1.38, 1.5, sandal, 6);
    b.ellipsoid(0.05, 0.12, 0.025, 0.1, 1.42, 1.44, sandal, 6);
  }
  return b.build();
}

/**
 * Camel material: lateral pacing gait (both legs of one side move together,
 * as camels walk), a slight body sway, and a kneeling pose.
 * Per-instance attributes: aGait = (phase, walking 0..1), aKneel 0..1.
 */
export function camelMaterial(shared: SharedUniforms, name: string): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  mat.name = name;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aLeg;
        attribute vec2 aHip;
        attribute vec2 aGait;
        attribute float aKneel;
        uniform float uTime;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float kneel = aKneel;
        float drop = ${(CAMEL_HIP - 0.42).toFixed(3)} * kneel;
        if (aLeg > 0.5) {
          // Pace: left legs (1, 3) together, right legs (2, 4) together.
          float legPhase = (aLeg < 1.5 || (aLeg > 2.5 && aLeg < 3.5)) ? 0.0 : 3.14159265;
          float swing = sin(aGait.x + legPhase) * aGait.y * 0.42 * (1.0 - kneel);
          float dy = transformed.y - aHip.x;
          float dz = transformed.z - aHip.y;
          transformed.y = aHip.x + dy * cos(swing) - dz * sin(swing);
          transformed.z = aHip.y + dy * sin(swing) + dz * cos(swing);
          // Folded under the body when kneeling.
          float hipNow = aHip.x - drop;
          float k = hipNow / aHip.x;
          float t = 1.0 - clamp(transformed.y / aHip.x, 0.0, 1.0);
          transformed.y *= k;
          transformed.z += sign(aHip.y) * t * 0.45 * kneel;
        } else {
          transformed.y -= drop;
          // Lateral sway of the pacing walk and a slow breath at rest.
          transformed.x += sin(aGait.x) * aGait.y * 0.05 * (transformed.y / 2.0);
          transformed.y += sin(uTime * 1.3 + aGait.x) * 0.012 * (1.0 - aGait.y);
        }`,
      );
  };
  return mat;
}

/** Coat colours: pale sand to darker brown (dromedaries vary widely). */
export const COAT_COLORS = [0xc9a77c, 0xb89466, 0xd6bc94, 0x9c7a56, 0xa88458, 0xcbb08a, 0x8a6a4a].map((c) => new THREE.Color(c));

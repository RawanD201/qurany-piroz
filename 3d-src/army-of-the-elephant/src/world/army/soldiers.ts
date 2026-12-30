import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';
import { FLEE_SPEED, LANE_SECONDS } from './formation';

/** Maximum number of formation blocks (uniform array size). */
export const MAX_UNITS = 32;

/** Smooth normals first (on the indexed shape), then a plain non-indexed copy for merging. */
function prep(g: THREE.BufferGeometry): THREE.BufferGeometry {
  if (g.index) g.computeVertexNormals();
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  if (ng.attributes.uv) ng.deleteAttribute('uv');
  if (!g.index && !ng.attributes.normal) ng.computeVertexNormals();
  return ng;
}

/**
 * A faceless foot soldier (original low-poly model): wrapped head, tunic,
 * a spear held upright and a small round shield. Like every person in this
 * experience it has no face or individual features. Attribute aPart runs from
 * 0 at the feet to 1 at the head; colour holds a per-part shade.
 */
export function soldierGeometry(segments = 8): THREE.BufferGeometry {
  const prof: Array<[number, number]> = [
    [0.0, 0.0],
    [0.17, 0.0],
    [0.16, 0.45],
    [0.24, 0.8],
    [0.21, 1.0],
    [0.25, 1.28],
    [0.23, 1.4],
    [0.14, 1.48],
    [0.0, 1.5],
  ];
  const body = new THREE.LatheGeometry(
    prof.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
  body.scale(1.1, 1, 0.8);
  const head = new THREE.SphereGeometry(0.13, segments, Math.max(4, segments - 2));
  head.scale(1, 1.15, 1.05);
  head.translate(0, 1.62, 0);
  const spear = new THREE.CylinderGeometry(0.018, 0.022, 2.5, 3, 1, true);
  spear.translate(0.3, 1.22, -0.04);
  const tip = new THREE.ConeGeometry(0.04, 0.22, 3, 1, true);
  tip.translate(0.3, 2.58, -0.04);
  const shield = new THREE.CylinderGeometry(0.33, 0.33, 0.05, Math.max(7, segments + 1));
  shield.rotateZ(Math.PI / 2);
  shield.translate(-0.3, 1.05, -0.08);
  const parts = [body, head, spear, tip, shield].map(prep);
  const kinds = [0, 1, 2, 3, 4];
  const shadeOf = [0.85, 1.2, 0.55, 1.6, 0.7];
  const part: number[] = [];
  const shade: number[] = [];
  parts.forEach((g, gi) => {
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      part.push(Math.min(1, Math.max(0, y / 1.75)));
      const k = kinds[gi] === 0 ? 0.78 + 0.22 * Math.min(1, y / 1.2) : shadeOf[gi];
      shade.push(k, k, k);
    }
  });
  const geo = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  geo.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  geo.computeBoundingSphere();
  return geo;
}

/** A unit's standard: a tall pole and a plain cloth (no emblem — none is known). aPart > 1.5 marks the cloth. */
export function standardGeometry(): THREE.BufferGeometry {
  const pole = prep(new THREE.CylinderGeometry(0.035, 0.045, 4.6, 5).translate(0, 2.3, 0));
  const cloth = new THREE.PlaneGeometry(1.25, 0.95, 6, 3);
  cloth.translate(-0.66, 3.95, 0);
  const c = prep(cloth);
  const part: number[] = [];
  const shade: number[] = [];
  for (let i = 0; i < pole.attributes.position.count; i++) {
    part.push(0.5);
    shade.push(0.5, 0.45, 0.4);
  }
  for (let i = 0; i < c.attributes.position.count; i++) {
    // Distance from the pole drives the flutter.
    part.push(2 + Math.min(1, -c.attributes.position.getX(i) / 1.3));
    shade.push(1, 1, 1);
  }
  const geo = mergeGeometries([pole, c], false) as THREE.BufferGeometry;
  pole.dispose();
  c.dispose();
  geo.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * GPU placement and animation of formation members. Each instance carries
 * aSoldier = (unit index, side offset, back offset, seed) and, for the moment
 * its unit is struck, aFlight = (start, seconds, step into the lane, fall), as
 * planned in formation.ts so that nobody runs through anybody. Each unit has
 * uUnitA = (x, groundY, z, heading) and uUnitB = (ground slope x, ground slope z,
 * march speed m/s, seconds since the stones reached the unit or -1).
 *
 * When a unit is struck, about half of its members turn and run back the way
 * they came, and all of them fall within a few seconds. This is a restrained,
 * artistic visualisation shown from a distance — no injury is depicted.
 */
export const GLSL_SOLDIER = /* glsl */ `
#define MAX_UNITS ${MAX_UNITS}
uniform vec4 uUnitA[MAX_UNITS];
uniform vec4 uUnitB[MAX_UNITS];
uniform float uTime;
uniform float uWind;
uniform float uSettledV;
attribute vec4 aSoldier;
attribute vec4 aFlight;
attribute float aPart;
varying float vFall;
void soldierXform(inout vec3 p, inout vec3 n) {
  int ui = int(aSoldier.x + 0.5);
  vec4 A = uUnitA[ui];
  vec4 B = uUnitB[ui];
  if (A.y < -9000.0) {
    p = vec3(0.0, -10000.0, 0.0);
    vFall = 0.0;
    return;
  }
  float seed = aSoldier.w;
  float h = A.w;
  vec2 fwd = vec2(-sin(h), -cos(h));
  vec2 left = vec2(fwd.y, -fwd.x);
  vec2 slot = left * aSoldier.y - fwd * aSoldier.z;
  float heading = h + (fract(seed * 7.13) - 0.5) * 0.15;
  float speed = B.z;
  float walk = clamp(speed / 1.3, 0.0, 1.2);
  float since = B.w;
  float tilt = 0.0;
  float dir = fract(seed * 2.71) < 0.5 ? 1.0 : -1.0;
  if (since >= 0.0) {
    float t0 = aFlight.x;
    float fleeDur = aFlight.y;
    float run = clamp(since - t0, 0.0, fleeDur);
    float turn = smoothstep(0.0, 0.7, since - t0) * step(0.001, fleeDur);
    heading += turn * 3.0 * dir;
    // Out of the file into the lane beside it, and back along that.
    slot += left * aFlight.z * smoothstep(0.0, ${LANE_SECONDS}, run) - fwd * run * ${FLEE_SPEED};
    float fallStart = aFlight.w;
    tilt = smoothstep(fallStart, fallStart + 0.75, since);
    float running = step(t0, since) * step(since, t0 + fleeDur) * step(0.001, fleeDur);
    walk = max(walk * (1.0 - step(t0, since)), running * 1.5) * (1.0 - tilt);
    speed = max(speed, running * ${FLEE_SPEED});
  }
  vFall = tilt;
  if (aPart > 1.5) {
    // Standard cloth: flutter in the wind (stiller once fallen).
    float k = aPart - 2.0;
    p.z += sin(uTime * 4.0 + k * 3.0 + seed * 20.0) * 0.12 * k * (0.4 + uWind) * (1.0 - tilt);
  } else {
    float ph = uTime * (2.2 + 3.2 * speed) + seed * 40.0;
    float low = 1.0 - smoothstep(0.0, 0.5, aPart);
    p.x += sin(ph) * 0.07 * low * walk;
    p.z += cos(ph) * 0.05 * low * walk - aPart * aPart * 0.08 * walk;
    p.y += abs(sin(ph)) * 0.035 * walk;
    p.x += sin(uTime * 0.7 + seed * 30.0) * 0.012 * aPart * (1.0 - walk) * (1.0 - tilt);
  }
  // Fall: rotate about the feet, forwards or backwards.
  float a = tilt * 1.48 * dir;
  float ca = cos(a);
  float sa = sin(a);
  p = vec3(p.x, p.y * ca - p.z * sa, p.y * sa + p.z * ca);
  n = vec3(n.x, n.y * ca - n.z * sa, n.y * sa + n.z * ca);
  p.y += tilt * 0.13;
  // Lying figures settle into the sand and dust as the plain grows still.
  p.y -= tilt * uSettledV * 0.22;
  float ch = cos(heading);
  float sh = sin(heading);
  p = vec3(p.x * ch + p.z * sh, p.y, -p.x * sh + p.z * ch);
  n = vec3(n.x * ch + n.z * sh, n.y, -n.x * sh + n.z * ch);
  float gy = A.y + B.x * slot.x + B.y * slot.y;
  p += vec3(A.x + slot.x, gy - 0.03, A.z + slot.y);
}
`;

export interface SoldierUniforms {
  uUnitA: THREE.IUniform<THREE.Vector4[]>;
  uUnitB: THREE.IUniform<THREE.Vector4[]>;
  /** 0..1 dust settling on the fallen (aftermath). */
  uSettled: THREE.IUniform<number>;
}

export function createSoldierUniforms(): SoldierUniforms {
  return {
    uUnitA: { value: Array.from({ length: MAX_UNITS }, () => new THREE.Vector4(0, -10000, 0, 0)) },
    uUnitB: { value: Array.from({ length: MAX_UNITS }, () => new THREE.Vector4(0, 0, 0, -1)) },
    uSettled: { value: 0 },
  };
}

/** Lit material for soldiers and standards (instance colour = clothing), plus its shadow depth twin. */
export function soldierMaterials(shared: SharedUniforms, su: SoldierUniforms, name: string): { material: THREE.MeshStandardMaterial; depth: THREE.MeshDepthMaterial } {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  material.name = name;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, su, { uTime: shared.uTime, uWind: shared.uWind, uSettledV: su.uSettled });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_SOLDIER}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal;\nvec3 sPos = position;\nsoldierXform(sPos, objectNormal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = sPos;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSettled;\nvarying float vFall;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // Dust settles over the fallen: they fade towards the colour of the dry ground.
        diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.25 * vFall), vec3(0.42, 0.34, 0.25), vFall * (0.2 + 0.45 * uSettled));`,
      );
  };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, su, { uTime: shared.uTime, uWind: shared.uWind, uSettledV: su.uSettled });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_SOLDIER}`)
      .replace('#include <begin_vertex>', 'vec3 transformed = position;\nvec3 sNor = vec3(0.0, 1.0, 0.0);\nsoldierXform(transformed, sNor);');
  };
  return { material, depth };
}

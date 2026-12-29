import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * A dromedary (original model), facing +z and standing on y = 0. Every vertex carries:
 *   color — part colour (multiplied by the instance colour)
 *   aLeg  — 0 body, 1 front-left, 2 front-right, 3 back-left, 4 back-right
 *   aHip  — (hip height, hip z) the leg swings around
 *
 * The garlanded variant adds a necklace of knotted, coloured cords with
 * hanging sandals — the qala'id with which the sacrificial animals were
 * marked (Bukhari 1694, 2731). The cut on the hump (ish'ar) is not shown.
 */
type Point = [number, number, number];
export const CAMEL_HIP = 1.42;

class Builder {
  private readonly parts: THREE.BufferGeometry[] = [];
  /** The leg being built, and the [x, z] it hangs at. */
  private leg = 0;
  private at: readonly [number, number] = [0, 0];

  /** Puts everything that follows on a leg (1 to 4), measured from the ground under its hip. */
  onLeg(leg: number, x: number, z: number): this {
    this.leg = leg;
    this.at = [x, z];
    return this;
  }

  private add(g: THREE.BufferGeometry, color: THREE.Color): this {
    g.translate(this.at[0], 0, this.at[1]);
    g.deleteAttribute('uv');
    const n = g.getAttribute('position').count;
    const c = new Float32Array(n * 3);
    const hip = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      color.toArray(c, i * 3);
      if (this.leg) hip.set([CAMEL_HIP, this.at[1]], i * 2);
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    g.setAttribute('aLeg', new THREE.BufferAttribute(new Float32Array(n).fill(this.leg), 1));
    g.setAttribute('aHip', new THREE.BufferAttribute(hip, 2));
    this.parts.push(g);
    return this;
  }

  ball(r: Point, at: Point, color: THREE.Color, detail = 14, tilt = 0): this {
    const g = new THREE.SphereGeometry(1, detail, Math.max(6, Math.round(detail * 0.7)));
    g.scale(...r);
    if (tilt) g.rotateX(tilt);
    return this.add(g.translate(...at), color);
  }

  /** A leg, a neck or a cord: a tube along `points`, as thick at each of them as `radii` says. */
  limb(points: Point[], radii: number[], color: THREE.Color, rings: number, sides: number): this {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), rings, 1, sides);
    const p = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    for (let i = 0; i < p.count; i++) {
      const u = (Math.floor(i / (sides + 1)) / rings) * (radii.length - 1);
      const k = Math.min(radii.length - 2, Math.floor(u));
      const r = radii[k] + (radii[k + 1] - radii[k]) * (u - k);
      p.setXYZ(i, p.getX(i) + nor.getX(i) * (r - 1), p.getY(i) + nor.getY(i) * (r - 1), p.getZ(i) + nor.getZ(i) * (r - 1));
    }
    g.computeVertexNormals();
    return this.add(g, color);
  }

  ring(r: number, tube: number, at: Point, tilt: number, color: THREE.Color): this {
    return this.add(new THREE.TorusGeometry(r, tube, 6, 18).rotateX(tilt).translate(...at), color);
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
  const under = new THREE.Color(0.88, 0.86, 0.84);
  const wool = new THREE.Color(0.86, 0.8, 0.74);
  const dark = new THREE.Color(0.5, 0.45, 0.41);
  const b = new Builder();
  // Body, chest, haunches and the single hump, woollier than the rest.
  b.ball([0.42, 0.47, 1.0], [0, 1.58, 0], coat, 18);
  b.ball([0.36, 0.44, 0.44], [0, 1.52, 0.68], under);
  b.ball([0.34, 0.4, 0.4], [0, 1.6, -0.62], coat);
  b.ball([0.36, 0.38, 0.74], [0, 1.8, -0.05], coat);
  b.ball([0.27, 0.44, 0.46], [0, 1.96, -0.05], wool);
  // Neck, head, muzzle, ears and tail.
  b.limb([[0, 1.66, 0.78], [0, 1.5, 1.2], [0, 1.62, 1.56], [0, 1.95, 1.76], [0, 2.2, 1.86]], [0.27, 0.19, 0.155, 0.125, 0.12], coat, 12, 10);
  b.ball([0.125, 0.14, 0.27], [0, 2.22, 1.98], coat, 12, 0.22);
  b.ball([0.09, 0.08, 0.11], [0, 2.14, 2.2], under, 10);
  b.ball([0.062, 0.03, 0.03], [0, 2.1, 2.29], dark, 6);
  for (const s of [-1, 1]) b.limb([[s * 0.075, 2.31, 1.86], [s * 0.1, 2.4, 1.83]], [0.034, 0.012], coat, 2, 5);
  b.limb([[0, 1.76, -0.96], [0, 1.5, -1.09], [0, 1.16, -1.1]], [0.05, 0.03, 0.045], dark, 5, 5);
  if (saddled) {
    // A felt mat around the hump and the woollen girths that hold it.
    const mat = new THREE.Color(0.42, 0.33, 0.26);
    const cord = new THREE.Color(0.6, 0.5, 0.38);
    b.ball([0.45, 0.34, 0.6], [0, 1.98, -0.05], mat, 16);
    for (const z of [-0.34, 0.24]) b.limb([[-0.4, 2.02, z], [-0.47, 1.6, z], [-0.28, 1.17, z], [0, 1.09, z], [0.28, 1.17, z], [0.47, 1.6, z], [0.4, 2.02, z]], [0.022, 0.022], cord, 18, 5);
  }
  if (garlanded) {
    // Knotted coloured cords round the neck with sandals hanging from them.
    const red = new THREE.Color(0.7, 0.16, 0.1);
    const ochre = new THREE.Color(0.85, 0.6, 0.18);
    const sandal = new THREE.Color(0.32, 0.22, 0.14);
    b.ring(0.185, 0.026, [0, 1.6, 1.5], Math.PI / 2 - 0.62, red);
    b.ring(0.165, 0.022, [0, 1.75, 1.64], Math.PI / 2 - 0.5, ochre);
    b.ball([0.05, 0.12, 0.025], [0.03, 1.36, 1.6], sandal, 8);
    b.ball([0.05, 0.12, 0.025], [0.14, 1.4, 1.54], sandal, 8);
  }
  // Legs: long and thin, with knee pads and broad soft feet.
  const legs: Array<[number, number, number]> = [
    [1, -0.22, 0.66],
    [2, 0.22, 0.66],
    [3, -0.22, -0.7],
    [4, 0.22, -0.7],
  ];
  for (const [leg, x, z] of legs) {
    const back = leg > 2;
    const knee = back ? -0.07 : 0.03;
    b.onLeg(leg, x, z);
    b.limb([[0, 1.56, 0], [0, 1.12, knee * 0.4], [0, 0.74, knee], [0, 0.4, knee * 0.6], [0, 0.08, 0]], [back ? 0.18 : 0.15, 0.115, 0.075, 0.056, 0.062], coat, 10, 8);
    b.ball([0.082, 0.075, 0.085], [0, 0.74, knee + (back ? 0 : 0.012)], under, 8);
    b.ball([0.105, 0.055, 0.135], [0, 0.045, 0.035], dark, 8);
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
          transformed.z -= sign(aHip.y) * t * 0.34 * kneel;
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

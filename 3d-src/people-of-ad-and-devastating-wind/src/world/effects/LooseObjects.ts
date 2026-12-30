import * as THREE from 'three';
import type { Solid } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { GATE_ANGLES, WALL, WALL_RADIUS, buildings, stallPlacements, windAlong } from '../layout';
import { doorWorld } from '../settlement/Settlement';
import type { SharedUniforms } from '../sharedUniforms';
import { windUniforms } from '../sharedUniforms';
import { GLSL_WIND, timeAtFront } from '../storm';

/**
 * Loose, light things the wind takes: cloth canopies over market stalls and
 * doorways, banners on the gate towers, jars, baskets and crates. Each is
 * released when the storm reaches it (plus a random delay) and its flight is
 * a pure function of the storm clock, so any moment of the storm can be shown
 * again exactly. Everything here is artistic reconstruction.
 */

type Kind = 'cloth' | 'banner' | 'jar' | 'basket' | 'crate';

interface Item {
  matrix: THREE.Matrix4;
  /** Storm-clock time of release. */
  release: number;
  seed: number;
}

const GLSL_LOOSE = /* glsl */ `
attribute vec4 aLoose; // release time, seed, life (s), unused
uniform float uStormT;
uniform float uSand;
${GLSL_WIND}
vec3 lrot(vec3 v, vec3 a, float ang) {
  float c = cos(ang);
  float s = sin(ang);
  return v * c + cross(a, v) * s + a * dot(a, v) * (1.0 - c);
}
`;

/** Per-kind motion in instance-local space (before the instance matrix) and a world offset after it. */
function motionChunk(kind: Kind): string {
  switch (kind) {
    case 'cloth':
      return /* glsl */ `
        vec3 ip = instanceMatrix[3].xyz;
        float w = windAt(ip.xz);
        float dtR = uStormT - aLoose.x;
        // Flapping while still tied down.
        float edge = clamp(abs(position.x) / 1.6, 0.0, 1.0);
        transformed.y += sin(uTime * (3.0 + 12.0 * w) + position.x * 2.4 + aLoose.y * 20.0) * (0.03 + 0.28 * w) * (0.3 + edge);
        vec3 worldOff = vec3(0.0);
        float vis = 1.0;
        if (dtR > 0.0) {
          vec3 axis = normalize(vec3(aLoose.y - 0.5, 0.4, 0.7 - aLoose.y));
          transformed = lrot(transformed, axis, dtR * (2.5 + 4.0 * aLoose.y));
          vec3 W = vec3(uWindDir.x, 0.0, uWindDir.y);
          worldOff = W * (dtR * 6.0 + dtR * dtR * 3.2) + vec3(0.0, 5.5 * dtR - 0.35 * dtR * dtR, 0.0);
          vis = 1.0 - smoothstep(aLoose.z * 0.7, aLoose.z, dtR);
        }
        transformed *= vis;`;
    case 'banner':
      return /* glsl */ `
        vec3 ip = instanceMatrix[3].xyz;
        float w = windAt(ip.xz);
        float dtR = uStormT - aLoose.x;
        // Hangs from y = 0 down to y = -5 (local metres), streams out with the wind.
        mat3 lIm = mat3(instanceMatrix);
        mat3 inv = transpose(lIm) / dot(lIm[0], lIm[0]);
        vec3 lw = inv * vec3(uWindDir.x, 0.0, uWindDir.y);
        lw = normalize(vec3(lw.x, 0.0, lw.z));
        float hang = -position.y;
        float ang = clamp(0.25 + 1.3 * w, 0.0, 1.45);
        vec3 down = vec3(0.0, -1.0, 0.0);
        vec3 dir = normalize(mix(down, lw, sin(ang)));
        vec3 side = normalize(cross(dir, vec3(0.0, 1.0, 0.0)) + vec3(1e-4));
        float wave = sin(uTime * (4.0 + 10.0 * w) - hang * 6.0 + aLoose.y * 9.0) * (0.04 + 0.12 * w) * hang;
        transformed = dir * hang + vec3(position.x, 0.0, 0.0) + vec3(0.0, wave, 0.0) + side * wave;
        vec3 worldOff = vec3(0.0);
        float vis = 1.0;
        if (dtR > 0.0) {
          vec3 W = vec3(uWindDir.x, 0.0, uWindDir.y);
          worldOff = W * (dtR * 8.0 + dtR * dtR * 3.0) + vec3(0.0, 4.0 * dtR - 0.3 * dtR * dtR, 0.0);
          transformed = lrot(transformed, normalize(vec3(0.3, 0.8, 0.5)), dtR * 3.0);
          vis = 1.0 - smoothstep(aLoose.z * 0.7, aLoose.z, dtR);
        }
        transformed *= vis;`;
    case 'jar':
    case 'basket':
      return /* glsl */ `
        vec3 ip = instanceMatrix[3].xyz;
        float dtR = uStormT - aLoose.x;
        vec3 worldOff = vec3(0.0);
        float vis = 1.0;
        if (dtR > 0.0) {
          mat3 lIm = mat3(instanceMatrix);
          mat3 inv = transpose(lIm) / dot(lIm[0], lIm[0]);
          vec3 lw = inv * vec3(uWindDir.x, 0.0, uWindDir.y);
          lw = normalize(vec3(lw.x, 0.0, lw.z));
          vec3 axis = normalize(vec3(lw.z, 0.0, -lw.x));
          // Tips over, then rolls and bounces downwind; finally lost in the sand.
          float tip = min(1.0, dtR * 2.2);
          transformed = lrot(transformed, lw, 1.5708 * tip * tip);
          transformed = lrot(transformed, axis, dtR * (${kind === 'jar' ? '5.0' : '7.0'} + 3.0 * aLoose.y) * step(1.0, dtR * 2.2));
          vec3 W = vec3(uWindDir.x, 0.0, uWindDir.y);
          float run = max(0.0, dtR - 0.45);
          worldOff = W * (run * ${kind === 'jar' ? '3.5' : '6.0'} + run * run * 0.6) + vec3(0.0, abs(sin(run * 4.0 + aLoose.y * 6.0)) * ${kind === 'jar' ? '0.25' : '0.9'} * exp(-run * 0.25), 0.0);
          worldOff.y -= smoothstep(aLoose.z * 0.5, aLoose.z, dtR) * 1.2;
          vis = 1.0 - smoothstep(aLoose.z * 0.8, aLoose.z, dtR);
        }
        transformed *= vis;`;
    default:
      return /* glsl */ `
        float dtR = uStormT - aLoose.x;
        vec3 worldOff = vec3(0.0);
        float vis = 1.0;
        if (dtR > 0.0) {
          vec3 W = vec3(uWindDir.x, 0.0, uWindDir.y);
          worldOff = W * min(dtR * 1.5, 2.5 + aLoose.y * 3.0);
          worldOff.y -= uSand * 0.55;
        }`;
  }
}

/** Replaces the default project_vertex chunk to add a world-space offset after the instance matrix. */
const PROJECT = /* glsl */ `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition.xyz += worldOff;
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

export class LooseObjects {
  readonly object = new THREE.Group();
  /** Posts, jars, baskets, crates and stretched cloths, each until the wind takes it. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(shared: SharedUniforms, grid: HeightGrid) {
    this.object.name = 'LooseObjects';
    const ground = (x: number, z: number) => sampleGrid(grid, x, z);
    const rng = createRng(3131);
    const lists: Record<Kind, Item[]> = { cloth: [], banner: [], jar: [], basket: [], crate: [] };
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion();
    const release = (x: number, z: number, min: number, max: number) => timeAtFront(windAlong(x, z)) + min + rng() * (max - min);
    const put = (kind: Kind, x: number, y: number, z: number, rot: number, s: THREE.Vector3, min: number, max: number) => {
      q.setFromAxisAngle(up, rot);
      const item = { matrix: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.clone(), s), release: release(x, z, min, max), seed: rng() };
      lists[kind].push(item);
      if (kind === 'banner') return;
      const when = (): boolean => shared.uStormT.value < item.release;
      // A basket is low, but nobody treads in it.
      if (kind === 'jar' || kind === 'basket') this.solids.push({ kind: 'circle', x, z, r: 0.34 * s.x, y0: y, y1: y + 0.82 * s.y, when });
      else if (kind === 'crate') this.solids.push({ kind: 'rect', x, z, hw: 0.55, hd: 0.35, rot, y0: y, y1: y + 0.6, when });
      else this.solids.push({ kind: 'rect', x, z, hw: 1.7 * s.x, hd: 1.4 * s.z, rot, y0: y - 0.2, y1: y + 0.2, when });
    };

    // Stall canopies in the plaza, on four posts each (posts are static).
    const posts: THREE.Matrix4[] = [];
    for (const st of stallPlacements()) {
      const gy = ground(st.x, st.z);
      put('cloth', st.x, gy + 2.45 * st.scale, st.z, st.rot, new THREE.Vector3(st.scale, 1, st.scale), 0.5, 12);
      for (const [px, pz] of [
        [-1.5, -1.2],
        [1.5, -1.2],
        [-1.5, 1.2],
        [1.5, 1.2],
      ]) {
        const c = Math.cos(st.rot);
        const s = Math.sin(st.rot);
        const wx = st.x + (px * c + pz * s) * st.scale;
        const wz = st.z + (-px * s + pz * c) * st.scale;
        posts.push(new THREE.Matrix4().compose(new THREE.Vector3(wx, gy + 1.2 * st.scale, wz), new THREE.Quaternion(), new THREE.Vector3(1, st.scale, 1)));
        this.solids.push({ kind: 'circle', x: wx, z: wz, r: 0.07, y0: gy, y1: gy + 2.4 * st.scale });
      }
      // Wares under the canopy.
      for (let i = 0; i < 3; i++) {
        const k: Kind = rng() < 0.5 ? 'jar' : 'basket';
        put(k, st.x + (rng() - 0.5) * 2.4, gy, st.z + (rng() - 0.5) * 1.8, rng() * 6.28, new THREE.Vector3(1, 1, 1).multiplyScalar(0.8 + rng() * 0.4), 2, 26);
      }
      if (rng() < 0.6) put('crate', st.x + (rng() - 0.5) * 2, gy, st.z + 1.5, st.rot, new THREE.Vector3(1, 1, 1), 6, 50);
    }
    // Shade cloths over some doorways, and jars, baskets and crates by the doors.
    for (const b of buildings()) {
      const d = doorWorld(b);
      const gy = ground(d.x, d.z);
      const rot = -Math.atan2(d.nz, d.nx) + Math.PI / 2;
      if (rng() < 0.18) {
        put('cloth', d.x + d.nx * 1.1, gy + 2.6, d.z + d.nz * 1.1, rot, new THREE.Vector3(0.95, 1, 0.75), 0.5, 20);
        for (const sgn of [-1, 1]) {
          const wx = d.x + d.nx * 1.9 - d.nz * sgn * 1.3;
          const wz = d.z + d.nz * 1.9 + d.nx * sgn * 1.3;
          posts.push(new THREE.Matrix4().compose(new THREE.Vector3(wx, gy + 1.3, wz), new THREE.Quaternion(), new THREE.Vector3(1, 1.08, 1)));
          this.solids.push({ kind: 'circle', x: wx, z: wz, r: 0.07, y0: gy, y1: gy + 2.6 });
        }
      }
      if (rng() < 0.5) {
        const n = 1 + Math.floor(rng() * 3);
        const side = rng() < 0.5 ? -1 : 1;
        for (let i = 0; i < n; i++) {
          const x = d.x + d.nx * 0.6 - d.nz * side * (1.2 + i * 0.6);
          const z = d.z + d.nz * 0.6 + d.nx * side * (1.2 + i * 0.6);
          put(rng() < 0.7 ? 'jar' : 'basket', x, ground(x, z), z, rng() * 6.28, new THREE.Vector3(1, 1, 1).multiplyScalar(0.8 + rng() * 0.35), 2, 30);
        }
      }
      if (rng() < 0.12) {
        const x = d.x + d.nx * 0.8 + d.nz * 2;
        const z = d.z + d.nz * 0.8 - d.nx * 2;
        put('crate', x, ground(x, z), z, rot, new THREE.Vector3(1, 1, 1), 8, 60);
      }
    }
    // Banners on the gate towers.
    for (const a of GATE_ANGLES) {
      for (const sgn of [-1, 1]) {
        const ang = a + (sgn * (WALL.gateHalf + WALL.gateTowerSize / 2)) / WALL_RADIUS;
        const x = Math.cos(ang) * (WALL_RADIUS + WALL.gateTowerSize / 2 + 0.3);
        const z = -Math.sin(ang) * (WALL_RADIUS + WALL.gateTowerSize / 2 + 0.3);
        put('banner', x, ground(x, z) + WALL.gateTowerHeight - 0.6, z, ang + Math.PI / 2, new THREE.Vector3(1, 1, 1), 1, 14);
      }
    }

    // ------------------------------------------------------------ geometries
    const clothGeo = new THREE.PlaneGeometry(3.4, 2.8, 8, 4).rotateX(-Math.PI / 2);
    {
      // A slight sag.
      const p = clothGeo.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, -0.12 * (1 - (p.getX(i) / 1.7) ** 2));
      clothGeo.computeVertexNormals();
    }
    const bannerGeo = new THREE.PlaneGeometry(0.9, 5, 1, 10).translate(0, -2.5, 0);
    const jarPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      jarPts.push(new THREE.Vector2(0.06 + Math.sin(Math.PI * Math.min(1, t * 1.1)) * 0.27 + (t > 0.85 ? 0.05 : 0), t * 0.82));
    }
    const jarGeo = new THREE.LatheGeometry(jarPts, 10);
    const basketGeo = new THREE.CylinderGeometry(0.34, 0.27, 0.36, 10).translate(0, 0.18, 0);
    const crateGeo = new THREE.BoxGeometry(1.1, 0.6, 0.7).translate(0, 0.3, 0);
    const postGeo = new THREE.CylinderGeometry(0.06, 0.07, 2.4, 6);
    this.geometries.push(clothGeo, bannerGeo, jarGeo, basketGeo, crateGeo, postGeo);
    const clothColors = [0xa8542e, 0x7c3a22, 0xd8b480, 0x6a6e4a, 0x8a2e24, 0xe8d8b8, 0x3e4a5e].map((c) => new THREE.Color(c));
    const uniforms = { ...windUniforms(shared), uStormT: shared.uStormT, uSand: shared.uSand };
    const make = (kind: Kind, geo: THREE.BufferGeometry, color: number | null, life: [number, number], side: THREE.Side) => {
      const items = lists[kind];
      if (!items.length) return;
      const mat = new THREE.MeshStandardMaterial({ color: color ?? 0xffffff, roughness: 0.92, metalness: 0, side });
      mat.name = `Loose:${kind}`;
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${GLSL_LOOSE}`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>\n${motionChunk(kind)}`)
          .replace('#include <project_vertex>', PROJECT);
      };
      this.materials.push(mat);
      const g = geo.clone();
      const attr = new Float32Array(items.length * 4);
      items.forEach((it, i) => {
        attr[i * 4] = it.release;
        attr[i * 4 + 1] = it.seed;
        attr[i * 4 + 2] = life[0] + it.seed * (life[1] - life[0]);
      });
      g.setAttribute('aLoose', new THREE.InstancedBufferAttribute(attr, 4));
      this.geometries.push(g);
      const im = new THREE.InstancedMesh(g, mat, items.length);
      items.forEach((it, i) => {
        im.setMatrixAt(i, it.matrix);
        if (color === null) im.setColorAt(i, clothColors[Math.floor(it.seed * clothColors.length) % clothColors.length]);
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.frustumCulled = false;
      // No shadows: the default shadow pass would not follow the objects' flight.
      im.castShadow = false;
      im.receiveShadow = true;
      im.name = `Loose:${kind}`;
      this.object.add(im);
    };
    make('cloth', clothGeo, null, [5, 8], THREE.DoubleSide);
    make('banner', bannerGeo, null, [4, 7], THREE.DoubleSide);
    make('jar', jarGeo, 0x8a5a3c, [4, 8], THREE.FrontSide);
    make('basket', basketGeo, 0x8a7048, [5, 9], THREE.FrontSide);
    make('crate', crateGeo, 0x6e5238, [10, 10], THREE.FrontSide);
    // Static posts.
    const postMat = new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: 0.9 });
    postMat.name = 'StallPosts';
    this.materials.push(postMat);
    const pm = new THREE.InstancedMesh(postGeo, postMat, Math.max(1, posts.length));
    posts.forEach((m, i) => pm.setMatrixAt(i, m));
    pm.count = posts.length;
    pm.instanceMatrix.needsUpdate = true;
    pm.castShadow = true;
    pm.receiveShadow = true;
    pm.computeBoundingSphere();
    pm.name = 'StallPosts';
    this.object.add(pm);
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}

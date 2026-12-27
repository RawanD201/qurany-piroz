import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { DogState, FrameContext, WorldSystem } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { CAVE_ORIGIN, DOG, floorLocal } from './caveShape';
import { caveLitMaterial } from './caveLighting';

/**
 * "Their dog stretching out his paws on the threshold" (18:18). A simple,
 * low-detail dog (original model). Inside the cave it lies just within the
 * mouth with its forelegs stretched out; in the guided account it walks with
 * the young men on the way up (artistic: the Quran says only "their dog").
 * Front of the model is -z.
 */

type Part = { geo: THREE.BufferGeometry; color: number; leg?: number };

function ellipsoid(rx: number, ry: number, rz: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 12, 9);
  g.scale(rx, ry, rz);
  g.translate(x, y, z);
  return g;
}

function limb(r0: number, r1: number, from: THREE.Vector3, to: THREE.Vector3): THREE.BufferGeometry {
  const len = from.distanceTo(to);
  const g = new THREE.CylinderGeometry(r1, r0, len, 8, 1);
  g.translate(0, len / 2, 0);
  const dir = to.clone().sub(from).normalize();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
  g.translate(from.x, from.y, from.z);
  return g;
}

function assemble(parts: Part[]): THREE.BufferGeometry {
  const prepared = parts.map((p) => {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    if (g !== p.geo) p.geo.dispose();
    if (g.attributes.uv) g.deleteAttribute('uv');
    g.computeVertexNormals();
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const c = new THREE.Color(p.color);
    const leg = new Float32Array(n).fill(p.leg ?? -1);
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aAO', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
    g.setAttribute('aLeg', new THREE.BufferAttribute(leg, 1));
    return g;
  });
  const merged = mergeGeometries(prepared, false) as THREE.BufferGeometry;
  for (const g of prepared) g.dispose();
  merged.computeBoundingSphere();
  return merged;
}

const COAT = 0x8a6a4a;
const COAT_DARK = 0x5e4632;
const MUZZLE = 0x4a382a;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Lying with the forelegs stretched out and the head resting low. */
export function lyingDogGeometry(): THREE.BufferGeometry {
  return assemble([
    { geo: ellipsoid(0.19, 0.15, 0.4, 0, 0.17, 0.02), color: COAT },
    { geo: ellipsoid(0.15, 0.15, 0.18, 0, 0.2, -0.27), color: COAT },
    { geo: ellipsoid(0.18, 0.15, 0.2, 0, 0.16, 0.3), color: COAT_DARK },
    { geo: ellipsoid(0.08, 0.07, 0.17, 0.14, 0.08, 0.3), color: COAT_DARK },
    { geo: ellipsoid(0.08, 0.07, 0.17, -0.14, 0.08, 0.3), color: COAT_DARK },
    { geo: limb(0.075, 0.065, V(0, 0.24, -0.33), V(0, 0.16, -0.5)), color: COAT },
    { geo: ellipsoid(0.095, 0.085, 0.12, 0, 0.13, -0.57), color: COAT },
    { geo: limb(0.05, 0.035, V(0, 0.115, -0.64), V(0, 0.095, -0.75)), color: MUZZLE },
    { geo: limb(0.035, 0.005, V(0.055, 0.19, -0.55), V(0.07, 0.27, -0.52)), color: COAT_DARK },
    { geo: limb(0.035, 0.005, V(-0.055, 0.19, -0.55), V(-0.07, 0.27, -0.52)), color: COAT_DARK },
    // Forelegs stretched forward along the ground ("stretching out his paws").
    { geo: limb(0.04, 0.034, V(0.075, 0.06, -0.3), V(0.065, 0.04, -0.7)), color: COAT },
    { geo: limb(0.04, 0.034, V(-0.075, 0.06, -0.3), V(-0.065, 0.04, -0.7)), color: COAT },
    { geo: ellipsoid(0.042, 0.028, 0.06, 0.065, 0.03, -0.74), color: COAT_DARK },
    { geo: ellipsoid(0.042, 0.028, 0.06, -0.065, 0.03, -0.74), color: COAT_DARK },
    { geo: limb(0.035, 0.015, V(0.05, 0.12, 0.47), V(0.24, 0.035, 0.62)), color: COAT_DARK },
  ]);
}

/** Standing / walking; legs are tagged so the vertex shader can swing them. */
export function walkingDogGeometry(): THREE.BufferGeometry {
  return assemble([
    { geo: ellipsoid(0.17, 0.15, 0.38, 0, 0.5, 0), color: COAT },
    { geo: ellipsoid(0.14, 0.15, 0.16, 0, 0.53, -0.26), color: COAT },
    { geo: limb(0.075, 0.06, V(0, 0.58, -0.32), V(0, 0.7, -0.46)), color: COAT },
    { geo: ellipsoid(0.095, 0.085, 0.12, 0, 0.73, -0.52), color: COAT },
    { geo: limb(0.048, 0.033, V(0, 0.71, -0.6), V(0, 0.68, -0.71)), color: MUZZLE },
    { geo: limb(0.035, 0.005, V(0.055, 0.79, -0.5), V(0.07, 0.88, -0.47)), color: COAT_DARK },
    { geo: limb(0.035, 0.005, V(-0.055, 0.79, -0.5), V(-0.07, 0.88, -0.47)), color: COAT_DARK },
    { geo: limb(0.04, 0.032, V(0.08, 0.45, -0.24), V(0.08, 0.02, -0.24)), color: COAT, leg: 0 },
    { geo: limb(0.04, 0.032, V(-0.08, 0.45, -0.24), V(-0.08, 0.02, -0.24)), color: COAT, leg: 1 },
    { geo: limb(0.045, 0.032, V(0.09, 0.45, 0.25), V(0.09, 0.02, 0.27)), color: COAT_DARK, leg: 2 },
    { geo: limb(0.045, 0.032, V(-0.09, 0.45, 0.25), V(-0.09, 0.02, 0.27)), color: COAT_DARK, leg: 3 },
    { geo: limb(0.035, 0.015, V(0, 0.55, 0.36), V(0, 0.72, 0.6)), color: COAT_DARK },
  ]);
}

export class Dog implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly lying: THREE.Mesh;
  private readonly walking: THREE.Mesh;
  private readonly walkUniforms = { uWalkPhase: { value: 0 }, uWalk: { value: 0 } };
  private state: DogState = 'threshold';
  /** World position / heading for the walking dog (set by the owner). */
  readonly walkPos = new THREE.Vector3();
  walkYaw = 0;
  /** 0..1 walking intensity (set by the owner). */
  walkAmount = 0;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(shared: SharedUniforms, uPatch: THREE.IUniform<number>) {
    this.object.name = 'Dog';
    const lyingGeo = lyingDogGeometry();
    const lyingMat = caveLitMaterial(shared, uPatch, { name: 'DogLying', vertexColors: true, color: 0xffffff });
    this.lying = new THREE.Mesh(lyingGeo, lyingMat);
    this.lying.name = 'DogLying';
    this.lying.position.set(CAVE_ORIGIN.x + DOG.x, CAVE_ORIGIN.y + floorLocal(DOG.x, DOG.z), CAVE_ORIGIN.z + DOG.z);
    this.lying.rotation.y = DOG.yaw;
    this.lying.userData.hotspot = 'dog';

    const walkGeo = walkingDogGeometry();
    const walkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    walkMat.name = 'DogWalking';
    walkMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.walkUniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aLeg;\nuniform float uWalkPhase;\nuniform float uWalk;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          if (aLeg >= 0.0) {
            float ph = uWalkPhase + (aLeg == 0.0 || aLeg == 3.0 ? 0.0 : 3.14159);
            float ang = sin(ph) * 0.55 * uWalk;
            float hip = 0.45;
            float dy = transformed.y - hip;
            float zc = transformed.z;
            transformed.z = zc + dy * sin(ang);
            transformed.y = hip + dy * cos(ang);
          }
          transformed.y += abs(sin(uWalkPhase)) * 0.025 * uWalk;`,
        );
    };
    this.walking = new THREE.Mesh(walkGeo, walkMat);
    this.walking.name = 'DogWalking';
    this.walking.castShadow = true;
    this.walking.userData.hotspot = 'dog';
    this.geometries.push(lyingGeo, walkGeo);
    this.materials.push(lyingMat, walkMat);
    this.object.add(this.lying, this.walking);
    this.pickables.push(this.lying, this.walking);
    this.setState('threshold');
  }

  setState(s: DogState): void {
    this.state = s;
    this.lying.visible = s === 'threshold';
    this.walking.visible = s === 'walking';
  }

  get current(): DogState {
    return this.state;
  }

  /** Focus point for camera follow. */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return this.state === 'walking' ? out.copy(this.walkPos).setY(this.walkPos.y + 0.5) : out.copy(this.lying.position).setY(this.lying.position.y + 0.3);
  }

  update(ctx: FrameContext): void {
    if (this.state !== 'walking') return;
    this.walking.position.copy(this.walkPos);
    this.walking.rotation.y = this.walkYaw;
    this.walkUniforms.uWalk.value = this.walkAmount;
    this.walkUniforms.uWalkPhase.value += ctx.dt * 9 * this.walkAmount;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}

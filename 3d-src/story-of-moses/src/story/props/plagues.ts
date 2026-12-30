/** Locusts in the air and on the ground, lice, withered corn, and the tower with its kilns. ARTISTIC. */
import { BoxGeometry, BufferAttribute, type BufferGeometry, Color, CylinderGeometry, Euler, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, PlaneGeometry, Quaternion, SphereGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { blockRings, box, mud, paint, pole } from '../../build/kit';
import { createRng } from '../../core/noise';
import type { XZ } from '../../world/layout';
import { type Kit, hex } from '../Kit';

type Ground = (x: number, z: number) => number;

/** A desert locust, 7 cm long; `aWing` marks the two pairs of wings. */
function locust(): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const C = hex(0x9a7a35);
  parts.push(paint(new SphereGeometry(1, 6, 4).scale(0.0075, 0.0085, 0.034), C));
  parts.push(paint(new SphereGeometry(1, 5, 4).scale(0.0065, 0.0085, 0.009).translate(0, 0.002, 0.034), C.clone().multiplyScalar(0.7)));
  for (const s of [-1, 1]) parts.push(paint(new BoxGeometry(0.0025, 0.0035, 0.034).rotateX(0.75).translate(s * 0.011, 0.008, -0.012), C.clone().multiplyScalar(0.8)));
  const n = parts.reduce((a, p) => a + p.getAttribute('position').count, 0);
  const wings: BufferGeometry[] = [];
  for (const s of [-1, 1]) for (const [z, l] of [[0.014, 0.062], [-0.002, 0.052]] as const) wings.push(paint(new PlaneGeometry(l, 0.017).rotateX(-Math.PI / 2).translate(s * (l / 2 + 0.004), 0.007, z), hex(0xcdbb8a)));
  const g = mergeGeometries([...parts, ...wings])!;
  const w = new Float32Array(g.getAttribute('position').count);
  const P = g.getAttribute('position');
  for (let i = n; i < w.length; i++) w[i] = P.getX(i);
  g.setAttribute('aWing', new BufferAttribute(w, 1));
  return g;
}

/** A cloud of locusts that streams past a place. */
export class Locusts {
  readonly mesh: InstancedMesh;
  readonly amount = { value: 0 };
  private readonly mat: MeshStandardMaterial;

  constructor(kit: Kit, at: Vector3, half: readonly [number, number, number], n: number) {
    const rng = createRng(7133);
    const g = locust();
    const seeds = new Float32Array(n * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rng();
    g.setAttribute('aSeed', new InstancedBufferAttribute(seeds, 4));
    this.mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: 2 });
    this.mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = kit.uniforms.uTime;
      sh.uniforms.uAmount = this.amount;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
attribute float aWing;
attribute vec4 aSeed;
uniform float uTime;
uniform float uAmount;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
{
  float beat = sin(uTime * 62.0 + aSeed.x * 40.0);
  transformed.y += abs(aWing) * beat * 0.75;
  vec3 half0 = vec3(${half.map((v) => v.toFixed(1)).join(', ')});
  float sp = 5.0 + 3.5 * aSeed.y;
  vec3 c = aSeed.xyz * 2.0 - 1.0;
  c.y = c.y * abs(c.y);
  vec3 at0 = c * half0;
  at0.x = mod(at0.x + uTime * sp + half0.x, 2.0 * half0.x) - half0.x;
  at0.z += sin(uTime * (0.5 + aSeed.w) + aSeed.y * 30.0) * 1.6;
  at0.y += sin(uTime * (0.9 + aSeed.x) + aSeed.z * 30.0) * 0.8;
  float yaw = 1.5708 + 0.5 * sin(uTime * 0.7 + aSeed.w * 30.0);
  float cy = cos(yaw), sy = sin(yaw);
  float size = (0.72 + 0.4 * aSeed.w) * step(aSeed.w * 0.98, uAmount);
  transformed = vec3(cy * transformed.x + sy * transformed.z, transformed.y, cy * transformed.z - sy * transformed.x) * size + at0;
}`);
    };
    this.mat.customProgramCacheKey = () => `locusts:${half.join()}`;
    this.mesh = new InstancedMesh(g, this.mat, n);
    const m = new Matrix4().makeTranslation(at);
    for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, m);
    this.mesh.frustumCulled = false;
    this.mesh.name = 'Locusts';
  }

  dispose(): void {
    this.mat.dispose();
    this.mesh.dispose();
  }
}

/** Height of a heap of corn at a distance from its middle. */
const pile = (d: number): number => 0.3 * Math.max(0, 1 - (d / 0.66) ** 1.35);

/** A heap of corn, grain by grain, and the small dark insects that crawl over it. */
export class Lice {
  readonly object = new Group();
  private readonly mesh: InstancedMesh;
  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly p = new Vector3();
  private readonly s = new Vector3(1, 1, 1);
  private readonly up = new Vector3(0, 1, 0);
  private readonly seeds: number[][] = [];

  constructor(kit: Kit, at: Vector3, n: number) {
    this.object.position.copy(at);
    const cone = new CylinderGeometry(0.02, 0.66, 0.3, 40, 12).translate(0, 0.15, 0);
    const P = cone.getAttribute('position');
    for (let i = 0; i < P.count; i++) P.setY(i, pile(Math.hypot(P.getX(i), P.getZ(i))) - 0.012);
    cone.computeVertexNormals();
    this.object.add(kit.solid('clay', [paint(cone, hex(0x8a6a38))]));
    const count = kit.fine ? 15000 : 5000;
    const grain = new InstancedMesh(paint(new SphereGeometry(1, 6, 4).scale(0.0042, 0.0036, 0.0082), hex(0xc9a765)), new MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), count);
    const rand = createRng(5);
    const [e, c] = [new Euler(), new Color()];
    for (let i = 0; i < count; i++) {
      const a = rand() * 6.28;
      const d = Math.sqrt(rand()) * 0.74;
      this.p.set(Math.cos(a) * d, pile(d) + rand() * 0.004, Math.sin(a) * d);
      this.m.compose(this.p, this.q.setFromEuler(e.set((rand() - 0.5) * 1.2, rand() * 6.28, 0)), this.s.setScalar(0.8 + rand() * 0.5));
      grain.setMatrixAt(i, this.m);
      grain.setColorAt(i, c.setScalar(0.62 + rand() * 0.55));
    }
    grain.receiveShadow = true;
    grain.name = 'Corn';
    this.object.add(grain);
    const r = 0.6;
    const g = paint(new SphereGeometry(1, 7, 5).scale(0.0036, 0.0026, 0.0058), hex(0x1c130c));
    this.mesh = new InstancedMesh(g, new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), n);
    const rng = createRng(71);
    for (let i = 0; i < n; i++) {
      const a = rng() * 6.28;
      const d = Math.sqrt(rng()) * r;
      this.seeds.push([Math.cos(a) * d, Math.sin(a) * d, rng() * 60, rng()]);
    }
    this.mesh.frustumCulled = false;
    this.object.add(this.mesh);
  }

  update(time: number): void {
    this.seeds.forEach(([x, z, s, k], i) => {
      const w = time * (0.25 + k * 0.5) + s;
      const [px, pz] = [x + 0.05 * Math.sin(w) + 0.02 * Math.sin(w * 2.7), z + 0.05 * Math.cos(w * 0.83 + k * 9) + 0.02 * Math.cos(w * 3.1)];
      this.p.set(px, pile(Math.hypot(px, pz)) + 0.0062, pz);
      this.q.setFromAxisAngle(this.up, Math.atan2(Math.cos(w), -Math.sin(w * 0.83 + k * 9)));
      this.m.compose(this.p, this.q, this.s.setScalar(0.8 + k * 0.6));
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const o of this.object.children) if (o instanceof InstancedMesh) {
      (o.material as MeshStandardMaterial).dispose();
      o.dispose();
    }
  }
}

/** Corn that has dried up on its stalks, broken and thin (7:130). */
export function withered(kit: Kit, c: XZ, w: number, d: number, ground: Ground, seed = 1): InstancedMesh {
  const rng = createRng(seed * 31 + 7);
  const blades: BufferGeometry[] = [];
  for (let i = 0; i < 5; i++) {
    const a = rng() * 6.28;
    const r = 0.04 + rng() * 0.07;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    const h = 0.34 + rng() * 0.42;
    const lean = 0.1 + rng() * 0.35;
    const C = hex(i % 2 ? 0xa88c58 : 0x8a6f42).multiplyScalar(0.85 + rng() * 0.3);
    const bend: [number, number, number] = [x + Math.cos(a) * lean * 0.4, h * 0.8, z + Math.sin(a) * lean * 0.4];
    blades.push(pole([x, -0.03, z], bend, 0.0055, 0.004, C, 4), pole(bend, [x + Math.cos(a) * lean, h * (rng() < 0.5 ? 0.55 : 0.95), z + Math.sin(a) * lean], 0.0045, 0.0075, C, 4));
  }
  const g = mergeGeometries(blades)!;
  const n = Math.round(w * d * (kit.fine ? 7 : 3.4));
  const mesh = new InstancedMesh(g, kit.surface('cloth'), n);
  const m = new Matrix4();
  const q = new Quaternion();
  const [p, s, up] = [new Vector3(), new Vector3(), new Vector3(0, 1, 0)];
  for (let i = 0; i < n; i++) {
    // In rows, with gaps where nothing came up.
    const row = Math.floor(rng() * (d / 0.34)) * 0.34;
    const x = c.x + (rng() - 0.5) * w;
    const z = c.z - d / 2 + row + (rng() - 0.5) * 0.08;
    p.set(x, ground(x, z), z);
    m.compose(p, q.setFromAxisAngle(up, rng() * 6.28), s.setScalar(0.75 + rng() * 0.5));
    mesh.setMatrixAt(i, m);
  }
  mesh.receiveShadow = true;
  mesh.castShadow = kit.fine;
  mesh.computeBoundingSphere();
  mesh.name = 'Withered';
  return mesh;
}

export const TOWER_SIZE = { base: 19, height: 27 } as const;

/** The tower Pharaoh ordered (28:38): burnt brick, still being built, with a ramp of earth, scaffolds and kilns. */
export function tower(kit: Kit): { object: Group; kilns: XZ[]; ramp: (x: number, z: number) => number } {
  const object = new Group();
  const rng = createRng(2838);
  const BRICK = [0x94664a, 0x9e6f50, 0x875c43].map(hex);
  const adobe: BufferGeometry[] = [];
  const wood: BufferGeometry[] = [];
  const dark: BufferGeometry[] = [];
  const clay: BufferGeometry[] = [];
  const step = kit.fine ? 1.6 : 4;
  // Three stages, each smaller, the last with ragged courses.
  const stages = [[19, 0, 10], [14.6, 10, 9], [10.6, 19, 5.5]] as const;
  stages.forEach(([w, y, h], i) => adobe.push(mud({ w, d: w, rings: blockRings(i ? 0 : -1.5, h, 0.55, 0.12), radius: 0.12, wobble: 0.03, step }, 0, y, 0, 0, BRICK[i])));
  for (let i = 0; i < 46; i++) {
    const a = rng() * 4;
    const s = Math.floor(a);
    const u = (a - s - 0.5) * 9.6;
    const [x, z] = s === 0 ? [u, 4.6] : s === 1 ? [4.6, u] : s === 2 ? [u, -4.6] : [-4.6, u];
    adobe.push(box(1 + rng() * 1.3, 0.25 + Math.floor(rng() * 5) * 0.28, 0.9, x, 24.4, z, s % 2 ? Math.PI / 2 : 0, BRICK[i % 3]));
  }
  // The ramp of earth that climbs along the side facing +z, then the scaffolds.
  const ramp = (x: number, z: number): number => (z > 9.4 && z < 14 && x > -30 && x < 9.6 ? Math.max(0, ((x + 30) / 38) * 10) : 0);
  {
    const g = new BoxGeometry(39.6, 1, 4.6, 24, 1, 4);
    const P = g.getAttribute('position');
    for (let i = 0; i < P.count; i++) {
      const [x, y, z] = [P.getX(i) - 10.2, P.getY(i), P.getZ(i)];
      const h = ((x + 30) / 38) * 10;
      const low = y < 0;
      P.setXYZ(i, x + (low ? 0 : 0.12 * (rng() - 0.5)), low ? -1.2 : Math.max(-0.4, h), z + 11.7 + (low && z > 0 ? h * 0.5 : 0));
    }
    g.computeVertexNormals();
    g.userData.layer = 0.2;
    adobe.push(paint(g, hex(0xa3875f)));
  }
  const post = (a: [number, number, number], b: [number, number, number], r = 0.09): void => void wood.push(pole(a, b, r, r * 0.85, hex(0x6d5238), 7));
  for (const [half, y0, y1] of [[9.9, 0, 11.5], [7.6, 10, 20.6], [5.8, 19, 26.8]] as const) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const u = -half + (2 * half * i) / 5;
        post([s * half, y0 - 0.3, u], [s * half, y1, u]);
        if (y0 > 0) post([u, y0 - 0.2, s * half], [u, y1, s * half]);
      }
      for (let y = y0 + 2.4; y < y1; y += 2.6) {
        post([s * half, y, -half - 0.5], [s * half, y, half + 0.5], 0.06);
        if (y0 > 0) post([-half - 0.5, y, s * half], [half + 0.5, y, s * half], 0.06);
        wood.push(box(1, 0.06, half * 1.7, s * (half - 0.5), y + 0.06, 0, 0, hex(0x7d6245)));
      }
    }
  }
  // Kilns: squat domes with a mouth of fire, and stacks of brick beside them.
  const kilns: XZ[] = [{ x: 17, z: 19 }, { x: 24.5, z: 15 }, { x: 25.5, z: 5.5 }];
  for (const k of kilns) {
    adobe.push(mud({ w: 4.6, d: 4.6, radius: 2.2, wobble: 0.08, step: 0.8, rings: [[0, -0.6], [0.1, 0.8], [0.45, 1.8], [1.0, 2.5], [1.55, 2.85], [1.75, 2.9], [1.75, 2.5]] }, k.x, 0, k.z, 0, hex(0x8c6a50)));
    dark.push(box(1.1, 1.05, 0.5, k.x - 1.55, 0.05, k.z + 1.55, -Math.PI / 4, hex(0x0a0604)));
  }
  for (let s = 0; s < 9; s++) {
    const [x, z] = [9 + rng() * 22, 22 + rng() * 9];
    const [nx, ny, nz] = [4 + Math.floor(rng() * 3), 4 + Math.floor(rng() * 5), 2];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (j < ny - 1 || rng() < 0.6) clay.push(box(0.36, 0.115, 0.18, x + i * 0.38, j * 0.12, z + k * 0.2, (rng() - 0.5) * 0.06, BRICK[Math.floor(rng() * 3)].clone().multiplyScalar(0.85 + rng() * 0.3)));
  }
  object.add(kit.solid('adobe', adobe), kit.solid('wood', wood), kit.solid('clay', [...clay, ...dark]));
  return { object, kilns, ramp };
}

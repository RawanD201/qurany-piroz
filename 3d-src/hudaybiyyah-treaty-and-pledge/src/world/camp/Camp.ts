import * as THREE from 'three';
import { clamp01, damp, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { CampState, FrameContext, QualityProfile } from '../../core/types';
import { acaciaGeometry, swayMaterial } from '../environment/acacia';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, type Tent, type XZ, campfires, tentToWorld, tents } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { createFlames } from '../characters/figures';
import type { CampThing } from '../../controls/Collision';
import { clothTentGeometry, hairTentGeometry } from './tentGeometry';

/** Seconds over which raising or striking spreads across the camp, and per tent. */
const STAGGER = 9;
const RAISE_SECONDS = 2.6;

/**
 * The camp and its places: tents, the water pit, the meeting shade, baggage,
 * campfires and the tree of the pledge. Every form here is reconstruction: the
 * sources do not describe the tents, the pit's construction, the place where
 * the envoys sat, or the tree beyond calling it a samurah (Muslim 1856).
 */
export class Camp {
  readonly object = new THREE.Group();
  /** Meshes that can be clicked (the tree's hit volume). */
  readonly pickables: THREE.Object3D[] = [];
  private readonly hair: THREE.InstancedMesh;
  private readonly cloth: THREE.InstancedMesh;
  private readonly bundles: THREE.InstancedMesh;
  private readonly fireStones: THREE.InstancedMesh;
  private readonly flames: THREE.InstancedMesh;
  private readonly fireLights: THREE.PointLight[] = [];
  private readonly flameLevel: THREE.IUniform<number>;
  private readonly list: Tent[];
  private readonly hairIdx: number[] = [];
  private readonly clothIdx: number[] = [];
  /** 0..1 raised amount per tent, the value when the state changed, and a stagger delay (0..1). */
  private readonly raise: Float32Array;
  private readonly raiseFrom: Float32Array;
  private readonly delay: Float32Array;
  private raiseTarget = 0;
  private clock = 0;
  private animating = false;
  private readonly fires: XZ[];
  private _state: CampState = 'none';
  private dirty = true;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  /** 0..1 how lit the campfires are (night). */
  fireLevel = 0;
  /** Bundles and fires, which nobody walks through while the tents stand. */
  readonly things: CampThing[] = [];

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; hairMap: THREE.Texture; clothMap: THREE.Texture }) {
    this.object.name = 'Camp';
    const g = (x: number, z: number) => sampleGrid(opts.grid, x, z);
    const all = tents();
    this.list = all.slice(0, Math.min(all.length, opts.quality.tentCount));
    this.raise = new Float32Array(this.list.length);
    this.raiseFrom = new Float32Array(this.list.length);
    this.delay = new Float32Array(this.list.length);
    const rng = createRng(606);
    this.list.forEach((t, i) => {
      (t.kind === 'hair' ? this.hairIdx : this.clothIdx).push(i);
      this.delay[i] = rng();
    });

    // Tents.
    const hairGeo = hairTentGeometry();
    const clothGeo = clothTentGeometry();
    const hairMat = new THREE.MeshStandardMaterial({ map: opts.hairMap, roughness: 1, metalness: 0, side: THREE.DoubleSide });
    hairMat.name = 'HairTent';
    const clothMat = new THREE.MeshStandardMaterial({ map: opts.clothMap, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    clothMat.name = 'ClothTent';
    this.hair = new THREE.InstancedMesh(hairGeo, hairMat, Math.max(1, this.hairIdx.length));
    this.cloth = new THREE.InstancedMesh(clothGeo, clothMat, Math.max(1, this.clothIdx.length));
    for (const mesh of [this.hair, this.cloth]) {
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.userData.hotspot = 'camp';
    }
    const tint = [0xffffff, 0xf0ebe4, 0xe2dcd2, 0xfff6ea].map((c) => new THREE.Color(c));
    this.hairIdx.forEach((_, k) => this.hair.setColorAt(k, tint[k % tint.length]));
    this.clothIdx.forEach((_, k) => this.cloth.setColorAt(k, tint[(k + 1) % tint.length]));
    this.geometries.push(hairGeo, clothGeo);
    this.materials.push(hairMat, clothMat);

    // Baggage: saddle bags and bundles beside the tents.
    const bundleGeo = new THREE.SphereGeometry(1, 8, 6);
    bundleGeo.scale(0.4, 0.26, 0.3);
    bundleGeo.translate(0, 0.2, 0);
    const bundleMat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
    bundleMat.name = 'Bundles';
    const bundleColors = [0x6a4a34, 0x7a3a2a, 0x5a4a3a, 0x8a6a48, 0x4a3a30].map((c) => new THREE.Color(c));
    const nb = this.list.length * 2;
    this.bundles = new THREE.InstancedMesh(bundleGeo, bundleMat, Math.max(1, nb));
    this.bundles.castShadow = opts.quality.level !== 'low';
    this.bundles.receiveShadow = true;
    this.list.forEach((t, i) => {
      for (let k = 0; k < 2; k++) {
        const [x, z] = tentToWorld(t, (k ? 1 : -1) * (t.w / 2 + 0.6), t.d * (rng() - 0.3) * 0.6);
        this.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI);
        this.v.set(x, g(x, z), z);
        this.s.setScalar(0.8 + rng() * 0.5);
        this.things.push({ x, z, r: 0.4 * this.s.x, h: 0.46 * this.s.x });
        this.m.compose(this.v, this.q, this.s);
        this.bundles.setMatrixAt(i * 2 + k, this.m);
        this.bundles.setColorAt(i * 2 + k, bundleColors[Math.floor(rng() * bundleColors.length)]);
      }
    });
    this.geometries.push(bundleGeo);
    this.materials.push(bundleMat);

    // Campfires: a ring of stones each, flames and two moving point lights at night.
    this.fires = campfires(this.list.length);
    for (const [x, z] of this.fires) this.things.push({ x, z, r: 0.8, h: 1.4 });
    const stoneGeo = new THREE.DodecahedronGeometry(0.16, 0);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5a4a40, roughness: 1, flatShading: true });
    stoneMat.name = 'FireStones';
    this.fireStones = new THREE.InstancedMesh(stoneGeo, stoneMat, Math.max(1, this.fires.length * 8));
    this.fires.forEach(([fx, fz], f) => {
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const x = fx + Math.cos(a) * 0.55;
        const z = fz + Math.sin(a) * 0.55;
        this.v.set(x, g(x, z) + 0.05, z);
        this.q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
        this.s.setScalar(0.8 + rng() * 0.6);
        this.m.compose(this.v, this.q, this.s);
        this.fireStones.setMatrixAt(f * 8 + k, this.m);
      }
    });
    this.fireStones.receiveShadow = true;
    this.flames = createFlames(opts.shared, this.fires.length);
    this.flameLevel = (this.flames.material as THREE.ShaderMaterial).uniforms.uLevel as THREE.IUniform<number>;
    this.fires.forEach(([fx, fz], f) => {
      this.v.set(fx, g(fx, fz) + 0.05, fz);
      this.m.compose(this.v, new THREE.Quaternion(), this.s.setScalar(1.35));
      this.flames.setMatrixAt(f, this.m);
    });
    this.flames.count = this.fires.length;
    for (let i = 0; i < 2; i++) {
      const l = new THREE.PointLight(0xff9a4a, 0, 22, 1.7);
      l.name = `CampfireLight${i}`;
      this.fireLights.push(l);
      this.object.add(l);
    }
    this.geometries.push(stoneGeo);
    this.materials.push(stoneMat);

    this.object.add(this.hair, this.cloth, this.bundles, this.fireStones, this.flames);
    this.buildWell(g);
    this.buildMeetingShade(g);
    this.buildTree(g);
    this.setState('none', true);
  }

  // ---------------------------------------------------------------- places

  /** The pit with little water: a low ring of stones round a small, muddy pool. */
  private buildWell(g: (x: number, z: number) => number): void {
    const { x, z } = LOCATIONS.well;
    const y = g(x, z);
    const rng = createRng(4150);
    const stoneGeo = new THREE.DodecahedronGeometry(0.32, 0);
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x6a5a4c, roughness: 1, flatShading: true });
    stoneMat.name = 'WellStones';
    const n = 16;
    const ring = new THREE.InstancedMesh(stoneGeo, stoneMat, n);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      this.v.set(x + Math.cos(a) * 1.45, y + 0.08, z + Math.sin(a) * 1.45);
      this.q.setFromEuler(this.e.set(rng(), rng() * 3, rng()));
      this.s.set(1 + rng() * 0.5, 0.6 + rng() * 0.4, 1 + rng() * 0.4);
      this.m.compose(this.v, this.q, this.s);
      ring.setMatrixAt(k, this.m);
    }
    ring.castShadow = true;
    ring.receiveShadow = true;
    const water = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 24).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x2c2a22, roughness: 0.18, metalness: 0.1 }),
    );
    water.position.set(x, y + 0.06, z);
    water.name = 'WellWater';
    (water.material as THREE.Material).name = 'WellWater';
    water.receiveShadow = true;
    this.geometries.push(stoneGeo, water.geometry);
    this.materials.push(stoneMat, water.material as THREE.Material);
    this.object.add(ring, water);
  }

  /** A simple shade of poles and cloth with woven mats — a reconstruction, not the recorded setting. */
  private buildMeetingShade(g: (x: number, z: number) => number): void {
    const { x, z } = LOCATIONS.meeting;
    const y = g(x, z);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5a4330, roughness: 0.9 });
    poleMat.name = 'ShadePoles';
    const poleGeo = new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6);
    poleGeo.translate(0, 1.3, 0);
    const poles = new THREE.InstancedMesh(poleGeo, poleMat, 6);
    const pts: XZ[] = [[-3.4, -2.6], [3.4, -2.6], [-3.4, 2.6], [3.4, 2.6], [0, -2.6], [0, 2.6]];
    pts.forEach(([px, pz], k) => {
      this.v.set(x + px, g(x + px, z + pz), z + pz);
      this.m.compose(this.v, new THREE.Quaternion(), this.s.set(1, k > 3 ? 1.12 : 1, 1));
      poles.setMatrixAt(k, this.m);
    });
    poles.castShadow = true;
    const canopyGeo = new THREE.PlaneGeometry(7.2, 5.6, 10, 8);
    canopyGeo.rotateX(-Math.PI / 2);
    const cp = canopyGeo.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const px = cp.getX(i);
      const pz = cp.getZ(i);
      const sag = Math.sin(((pz + 2.8) / 5.6) * Math.PI) * 0.22 * (1 - Math.abs(px) / 7) + Math.abs(Math.sin((px / 3.6) * Math.PI)) * 0.12;
      cp.setY(i, 2.62 + (Math.abs(px) < 0.3 ? 0.3 : 0) - sag);
    }
    canopyGeo.computeVertexNormals();
    const canopyMat = new THREE.MeshStandardMaterial({ map: this.opts.clothMap, roughness: 0.95, side: THREE.DoubleSide, color: 0xd8c8a8 });
    canopyMat.name = 'ShadeCloth';
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(x, y, z);
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    canopy.name = 'MeetingShade';
    canopy.userData.hotspot = 'meeting';
    const matGeo = new THREE.BoxGeometry(2.2, 0.03, 5);
    const matMat = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 1 });
    matMat.name = 'Mats';
    const mats = new THREE.InstancedMesh(matGeo, matMat, 2);
    [-2.6, 2.6].forEach((dx, k) => {
      this.v.set(x + dx, g(x + dx, z) + 0.02, z);
      this.m.compose(this.v, new THREE.Quaternion(), this.s.set(1, 1, 1));
      mats.setMatrixAt(k, this.m);
      mats.setColorAt(k, new THREE.Color(k ? 0x7a4a34 : 0x6a5a3a));
    });
    mats.receiveShadow = true;
    this.geometries.push(poleGeo, canopyGeo, matGeo);
    this.materials.push(poleMat, canopyMat, matMat);
    this.object.add(poles, canopy, mats);
    this.pickables.push(canopy);
  }

  /** The tree of the pledge (48:18): an acacia — its exact form and place are unknown. */
  private buildTree(g: (x: number, z: number) => number): void {
    const { x, z } = LOCATIONS.tree;
    const geo = acaciaGeometry(1856, { height: 6.4, spread: 5.8, trunks: 3, clumps: 2 });
    const mat = swayMaterial('PledgeTree', this.opts.shared.uTime, this.opts.shared.uWind, 0.05, 0.88);
    const tree = new THREE.Mesh(geo, mat);
    tree.position.set(x, g(x, z) - 0.05, z);
    tree.rotation.y = 0.6;
    tree.castShadow = true;
    tree.receiveShadow = true;
    tree.name = 'PledgeTree';
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 1.2, 6.8, 10), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, g(x, z) + 3.4, z);
    hit.userData.hotspot = 'tree';
    this.geometries.push(geo, hit.geometry);
    this.materials.push(mat, hit.material as THREE.Material);
    this.object.add(tree, hit);
    this.pickables.push(hit);
  }

  // ---------------------------------------------------------------- state

  get state(): CampState {
    return this._state;
  }

  /** True while the tents stand (they block movement). */
  get pitched(): boolean {
    return this._state === 'pitched';
  }

  /** Raised amount of a tent (0..1), for collision. */
  tentRaise(i: number): number {
    return this.raise[i] ?? 0;
  }

  get tentList(): readonly Tent[] {
    return this.list;
  }

  setState(s: CampState, instant = false): void {
    this._state = s;
    this.raiseTarget = s === 'pitched' ? 1 : 0;
    if (instant) this.raise.fill(this.raiseTarget);
    this.raiseFrom.set(this.raise);
    this.clock = 0;
    this.animating = !instant;
    this.dirty = true;
  }

  update(ctx: FrameContext): void {
    // Tents are raised or struck one after another over about ten seconds.
    if (this.animating) {
      this.clock += ctx.dt;
      let done = true;
      for (let i = 0; i < this.list.length; i++) {
        const p = clamp01((this.clock - this.delay[i] * STAGGER) / RAISE_SECONDS);
        if (p < 1) done = false;
        this.raise[i] = this.raiseFrom[i] + (this.raiseTarget - this.raiseFrom[i]) * p;
      }
      this.animating = !done;
      this.dirty = true;
    }
    if (this.dirty) this.writeTents();
    this.dirty = false;

    // Campfires at night: flames and two lights near the camera.
    const night = this.opts.shared.uNight.value;
    const want = this._state === 'pitched' ? smoothstep(0.45, 0.8, night) : 0;
    this.fireLevel += (want - this.fireLevel) * damp(1.2, ctx.realDt);
    this.flameLevel.value = this.fireLevel;
    this.flames.visible = this.fireLevel > 0.01;
    if (this.fires.length) {
      const cam = ctx.camera.position;
      const sorted = this.fires
        .map(([fx, fz], i) => ({ i, d: Math.hypot(fx - cam.x, fz - cam.z) }))
        .sort((a, b) => a.d - b.d);
      this.fireLights.forEach((l, k) => {
        const f = sorted[k];
        if (!f) {
          l.intensity = 0;
          return;
        }
        const [fx, fz] = this.fires[f.i];
        l.position.set(fx, sampleGrid(this.opts.grid, fx, fz) + 1.1, fz);
        const flicker = ctx.reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(ctx.time * 11 + k * 3) * Math.sin(ctx.time * 7.3 + k);
        l.intensity = this.fireLevel * 9 * flicker * clamp01(1.4 - f.d / 160);
      });
    }
  }

  private writeTents(): void {
    const g = (x: number, z: number) => sampleGrid(this.opts.grid, x, z);
    const write = (mesh: THREE.InstancedMesh, idx: number[]) => {
      idx.forEach((ti, k) => {
        const t = this.list[ti];
        const r = this.raise[ti];
        if (r <= 0.01) {
          mesh.setMatrixAt(k, this.zero);
          return;
        }
        const eased = r * r * (3 - 2 * r);
        // Rising: the cloth lifts on its poles, leaning slightly until upright.
        this.e.set((1 - eased) * 0.25, t.rot, 0, 'YXZ');
        this.q.setFromEuler(this.e);
        this.v.set(t.x, g(t.x, t.z) - 0.05, t.z);
        this.s.set(t.w, t.h * Math.max(0.04, eased), t.d * (1 + (1 - eased) * 0.15));
        this.m.compose(this.v, this.q, this.s);
        mesh.setMatrixAt(k, this.m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    write(this.hair, this.hairIdx);
    write(this.cloth, this.clothIdx);
    const anyUp = this.raise.some((r) => r > 0.01);
    this.bundles.visible = anyUp;
    this.fireStones.visible = anyUp;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const mesh of [this.hair, this.cloth, this.bundles, this.fireStones, this.flames]) mesh.dispose();
    (this.flames.material as THREE.Material).dispose();
    this.flames.geometry.dispose();
    for (const l of this.fireLights) l.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}

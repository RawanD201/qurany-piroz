import * as THREE from 'three';
import { type SurfaceKind, createSurface } from '../../build/surfaces';
import { type Room, present } from '../../controls/solid/bodies';
import type { Obstacle, Solids } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { Model } from '../../figures/Company';
import type { FigureMaterials } from '../../figures/material';
import { LOCATIONS, PLAIN_Y, RIVER_Y, riverZ } from '../layout';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { HouseBuilder } from './HouseBuilder';
import { River } from './River';
import { Townsfolk } from './Townsfolk';
import { CARGO, SKIFF, cargoBoat, reedSkiff } from './boats';
import { buildPalace } from './palace';
import { PieceCollector } from './pieces';
import { QUAY, cityFloor, cityHouses } from './plan';
import { castAsSheet } from '../../gfx/shadowOffset';

/** From farther away than this the hills hide the city. */
const SEEN = 2300;
const FINE_SEEN = 150;

interface Boat {
  kind: 0 | 1 | 2;
  x: number;
  /** Metres from the middle of the river. */
  off: number;
  yaw: number;
  speed: number;
  seed: number;
  /** The speed at the moment: less where another boat is right ahead. */
  now: number;
}

/** The hull of each kind of boat, and across it the yard with its sail. */
const HULLS: readonly Room[] = [CARGO, CARGO, SKIFF].map((s) => ({ shape: [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].map((t) => [t * s.length, (s.beam / 2) * (1 - Math.abs(t * 2) ** 2.4 * 0.6)] as const), tall: s.rise }));
const YARD: Room = { shape: [-3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9].map((x) => [x, 0.75] as const), tall: 6.9 };
/** Metres kept between two boats, one behind the other. */
const APART = 9;

/** Pharaoh's city beside its river, with its people and boats. ARTISTIC; see plan.ts. */
export class City {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly river: River;
  /** Everything built, for whoever moves among it. */
  readonly solids: readonly Obstacle[];
  private folk: Townsfolk | null = null;
  private readonly fine: THREE.Mesh[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly glow = { value: 0 };
  private readonly boats: Boat[] = [];
  private readonly boatMeshes: THREE.InstancedMesh[][] = [];
  private readonly floor: (x: number, z: number) => number;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly at = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);

  constructor(
    private readonly shared: SharedUniforms,
    private readonly quality: QualityProfile,
    ground: (x: number, z: number) => number,
  ) {
    this.object.name = 'City';
    this.floor = (x, z) => cityFloor(ground(x, z), x, z);
    const out = new PieceCollector();
    new HouseBuilder(out, ground, quality.level, cityHouses(ground).houses);
    buildPalace(out, quality.level);
    this.solids = out.solids;
    const mats = new Map<SurfaceKind, THREE.Material>();
    for (const { kind, tier, geometry } of out.build()) {
      let mat = mats.get(kind);
      if (!mat) mats.set(kind, (mat = this.surface(kind)));
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.name = `city-${kind}`;
      mesh.castShadow = quality.shadows && tier === 'main' && kind !== 'dark' && kind !== 'clay';
      castAsSheet(mesh);
      mesh.receiveShadow = true;
      mesh.userData.hotspot = 'city';
      this.object.add(mesh);
      if (tier === 'fine') this.fine.push(mesh);
      else this.pickables.push(mesh);
    }
    this.river = new River(shared);
    this.object.add(this.river.object);
    this.makeBoats();
  }

  private surface(kind: SurfaceKind, above = `position.y - ${PLAIN_Y.toFixed(1)}`): THREE.Material {
    const glows = kind === 'dark';
    const m = createSurface(kitUniforms(this.shared), kind, {
      above,
      ...(glows && {
        vertexPars: 'attribute float aGlow;\nvarying float vGlow;',
        vertexPosition: 'vGlow = aGlow;',
        fragmentPars: 'varying float vGlow;\nuniform float uLamp;',
        // Lamplight indoors, brightest low down.
        emissive: 'totalEmissiveRadiance += vec3(1.0, 0.5, 0.18) * 1.5 * vGlow * uLamp;',
        uniforms: { uLamp: this.glow },
      }),
    });
    m.customProgramCacheKey = () => `city:${kind}:${above}`;
    this.materials.push(m);
    return m;
  }

  /** The people need the figures' models, which are made after the scenery. */
  populate(people: readonly Model[], materials: FigureMaterials, solids: Solids): void {
    this.folk?.dispose();
    this.folk = new Townsfolk({ shared: this.shared, quality: this.quality, materials, people, floor: this.floor, solids });
    this.object.add(this.folk.object);
  }

  /** Empties the streets, or fills them again. */
  showFolk(on: boolean): void {
    if (this.folk) this.folk.object.visible = on;
  }

  private makeBoats(): void {
    const detail = this.quality.level === 'high' ? 1.2 : this.quality.level === 'medium' ? 0.9 : 0.6;
    const wood = this.surface('wood', 'position.y + 0.5');
    const cloth = this.surface('cloth', 'position.y + 0.5');
    const rng = createRng(6060);
    for (let i = 0; i < 6; i++) this.boats.push({ kind: 0, x: -1575 + i * 235 + rng() * 40, off: i % 2 ? -14 - rng() * 20 : 8 + rng() * 34, yaw: 0, speed: (i % 2 ? 1 : -1) * (1.1 + rng() * 0.7), seed: rng() * 9, now: 0 });
    // Moored along the quay, bow toward the stream's coming.
    for (const x of [-960, -938, -862, -840]) this.boats.push({ kind: 1, x, off: QUAY.z1 + 3.1 - riverZ(x), yaw: Math.PI / 2 + (rng() - 0.5) * 0.06, speed: 0, seed: rng() * 9, now: 0 });
    for (let i = 0; i < 11; i++) this.boats.push({ kind: 2, x: -1640 + i * 142 + rng() * 60, off: (rng() < 0.6 ? -1 : 1) * (52 + rng() * 24), yaw: rng() * 6.28, speed: i % 3 ? 0 : 0.35, seed: rng() * 9, now: 0 });
    for (const [i, b] of this.boats.entries()) {
      b.now = b.speed;
      // No two in one place to begin with.
      while (this.boats.slice(0, i).some((o) => Math.abs(o.off - b.off) < 3 && Math.abs(o.x - b.x) < (this.lengthOf(b) + this.lengthOf(o)) / 2 + 2)) b.x += 4;
    }
    const shapes = [cargoBoat(true, detail), cargoBoat(false, detail), { wood: reedSkiff(detail), cloth: null }];
    shapes.forEach((s, k) => {
      const n = this.boats.filter((b) => b.kind === k).length;
      const set: THREE.InstancedMesh[] = [];
      for (const [g, mat] of [[s.wood, wood], [s.cloth, cloth]] as const) {
        if (!g) continue;
        const mesh = new THREE.InstancedMesh(g, mat, n);
        mesh.frustumCulled = false;
        mesh.castShadow = this.quality.shadows;
        castAsSheet(mesh);
        mesh.receiveShadow = true;
        mesh.name = `boat-${k}`;
        mesh.userData.hotspot = 'city';
        this.object.add(mesh);
        set.push(mesh);
      }
      this.boatMeshes.push(set);
    });
  }

  /** A boat behind a slower one waits; one that lies in the way is passed at a distance. */
  private keepApart(b: Boat, dt: number): void {
    let speed = b.speed;
    for (const o of this.boats) {
      if (o === b) continue;
      const ahead = (o.x - b.x) * Math.sign(b.speed);
      const long = (this.lengthOf(b) + this.lengthOf(o)) / 2;
      if (ahead < -long || ahead > long + APART * 3) continue;
      const across = b.off - o.off;
      const wide = this.wideOf(b) + this.wideOf(o) + 1;
      if (Math.abs(across) > wide) continue;
      if (!o.speed || o.speed * b.speed < 0) b.off += (across < 0 ? -1 : 1) * Math.min(0.5, Math.abs(b.speed)) * dt;
      else if (ahead > 0 && ahead < long + APART) speed = Math.sign(b.speed) * Math.min(Math.abs(speed), Math.abs(o.now) * Math.max(0, Math.min(1, (ahead - long) / APART * 2)));
    }
    b.now += (speed - b.now) * Math.min(1, dt * 1.5);
  }

  /** How far a boat reaches to its sides: under sail with its yard, and one that lies there may lie across. */
  private wideOf(b: Boat): number {
    return b.kind !== 2 ? 4.5 : b.speed ? SKIFF.beam / 2 : SKIFF.length / 2;
  }

  private lengthOf(b: Boat): number {
    return b.kind === 2 ? SKIFF.length : CARGO.length;
  }

  private sail(dt: number, time: number): void {
    const n = [0, 0, 0];
    for (const b of this.boats) {
      if (b.speed) this.keepApart(b, dt);
      b.x += b.now * dt;
      if (b.x > -80) b.x = -1720;
      if (b.x < -1720) b.x = -80;
      const slope = (riverZ(b.x + 4) - riverZ(b.x - 4)) / 8;
      const yaw = b.speed ? (b.speed > 0 ? Math.atan2(1, slope) : Math.atan2(-1, -slope)) : b.yaw + 0.04 * Math.sin(time * 0.23 + b.seed);
      const roll = 0.022 * Math.sin(time * 0.9 + b.seed) + (b.kind === 0 ? 0.03 : 0);
      this.q.setFromEuler(this.e.set(0.012 * Math.sin(time * 0.7 + b.seed * 2), yaw, roll, 'YXZ'));
      this.at.set(b.x, RIVER_Y + 0.05 * Math.sin(time * 0.8 + b.seed), riverZ(b.x) + b.off);
      this.m.compose(this.at, this.q, this.one);
      present.add(b, this.at.x, this.at.z, yaw, HULLS[b.kind], 1, RIVER_Y - 0.6);
      if (b.kind === 0) present.add(b, this.at.x + Math.sin(yaw) * 1.4, this.at.z + Math.cos(yaw) * 1.4, yaw + Math.PI / 2, YARD, 1, RIVER_Y + 2.2);
      for (const mesh of this.boatMeshes[b.kind]) mesh.setMatrixAt(n[b.kind], this.m);
      n[b.kind]++;
    }
    for (const set of this.boatMeshes) {
      for (const mesh of set) {
        mesh.instanceMatrix.needsUpdate = true;
        // Placed afresh every frame: picking looks at the whole river.
        mesh.boundingSphere = null;
      }
    }
  }

  update(ctx: FrameContext, night: number): void {
    const eye = ctx.camera.position;
    const { x, z } = LOCATIONS.city;
    this.object.visible = Math.hypot(eye.x - x, eye.z - z) < SEEN;
    if (!this.object.visible) return;
    this.glow.value = night;
    this.river.update(ctx.dt);
    this.sail(ctx.dt, ctx.time);
    for (const m of this.fine) {
      const ball = m.geometry.boundingSphere!;
      m.visible = ball.center.distanceTo(eye) < ball.radius + FINE_SEEN;
    }
  }

  /** The people of the city; after those whose places the story gives. */
  updateFolk(ctx: FrameContext): void {
    if (this.object.visible && this.folk?.object.visible) this.folk.update(ctx.dt, ctx.time, ctx.camera);
  }

  dispose(): void {
    this.folk?.dispose();
    this.river.dispose();
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) m.geometry.dispose();
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}

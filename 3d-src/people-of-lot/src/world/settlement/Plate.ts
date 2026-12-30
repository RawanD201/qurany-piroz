import * as THREE from 'three';
import { type Obstacle, boulder } from '../../controls/obstacles';
import { clamp01, smoothstep } from '../../core/math';
import { createRng, fbm2 } from '../../core/noise';
import type { DestructionState, QualityProfile } from '../../core/types';
import { buildRock } from '../../plants/geometry';
import { SLAM_SECONDS, TIMING, destructionAt } from '../destruction';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { randomTownPoint } from '../layout';
import { type Ejecta, PIT_DEPTH, ejecta, ejectaAt, PLATE_EDGE, PLATE_KEEL, PLATE_PIVOT, plateDistance, plateEdge, plateMatrix } from '../plate';
import type { SharedUniforms } from '../sharedUniforms';
import { earthMaterial } from './earth';
import { castAsSheet } from '../../gfx/shadowOffset';

/** A lump of earth or rock that comes away from the plate and falls. */
interface Clod {
  /** Fraction of the sequence at which it comes away, and where from (on the plate). */
  at: number;
  from: THREE.Vector3;
  size: number;
  /** Its flight, worked out when a sequence begins: start, velocity, seconds until it lands. */
  start: THREE.Vector3;
  vel: THREE.Vector3;
  t0: number;
  flight: number;
}

const GRAVITY = 11;

/** Its blocks jolt apart when it strikes the ground: each jumps, tilts and drops back. */
const SHATTER_PARS = /* glsl */ `
attribute vec3 aCell; // middle of the block, and a number of its own
uniform vec4 uLoose;
uniform float uSlam;
vec3 shatter(vec3 p) {
  if (uSlam <= 0.0) return p;
  vec3 up = -uLoose.xyz;
  vec3 c = vec3(aCell.x, p.y * 0.0 + ${(PLATE_PIVOT.y - 6).toFixed(1)}, aCell.y);
  float own = fract(aCell.z * 17.0);
  float jump = (4.0 + 11.0 * own * own) * uSlam - 7.5 * uSlam * uSlam;
  float ang = (aCell.z - 0.5) * 0.85 * (1.0 - exp(-3.2 * uSlam));
  float dir = own * 6.2831853;
  vec3 a = vec3(cos(dir), 0.0, sin(dir));
  vec3 q = p - c;
  q = q * cos(ang) + cross(a, q) * sin(ang) + a * dot(a, q) * (1.0 - cos(ang));
  // Pushed apart a little, so that clefts open between them.
  vec3 apart = vec3(c.x, 0.0, c.z) * 0.035 * (1.0 - exp(-4.0 * uSlam));
  return c + q + apart + up * max(jump, -3.0 - 9.0 * own);
}
`;

/**
 * The land under the township, as it is raised, turned over and cast down
 * (11:82, 15:74, 53:53): a slab of earth and rock with torn sides and an uneven
 * underside. Whatever stands on it is added to `object` and moves with it.
 * An artistic visualisation; see plate.ts for what is and is not in the sources.
 */
export class Plate {
  /** Moves with the land. */
  readonly object = new THREE.Group();
  /** Falls from it, in the world. */
  readonly debris: THREE.InstancedMesh;
  /** Thrown out as it strikes; what lies around the ruins afterwards. */
  readonly thrown: THREE.InstancedMesh;
  /** Those of them that are too large to be stepped over, as they lie in the end. */
  readonly solidsAfter: Obstacle[] = [];
  readonly matrix = new THREE.Matrix4();
  /** Points around the broken edge, on the plate. */
  readonly edge: ReadonlyArray<readonly [number, number, number]>;
  private readonly shell: THREE.Mesh;
  /** Seconds since it came down flat (-1 before). */
  private readonly slam: THREE.IUniform<number> = { value: -1 };
  private readonly clods: Clod[] = [];
  private total = 0;
  private lying = false;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly down = new THREE.Vector3();

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Plate';
    this.object.matrixAutoUpdate = false;
    const { quality, grid, shared } = opts;
    const around = quality.level === 'high' ? 340 : quality.level === 'medium' ? 240 : 150;
    const edge = plateEdge(around);
    this.edge = edge.map(([x, z]) => [x, sampleGrid(grid, x, z), z] as const);
    this.shell = new THREE.Mesh(
      this.buildShell(edge, quality.level === 'low' ? 0.55 : 1),
      earthMaterial(shared, { pars: SHATTER_PARS, position: 'transformed = shatter(transformed);', uniforms: { uLoose: shared.uLoose, uSlam: this.slam } }),
    );
    this.shell.name = 'PlateEarth';
    this.shell.castShadow = true;
    castAsSheet(this.shell);
    this.shell.receiveShadow = true;
    this.shell.frustumCulled = false;
    this.shell.visible = false;
    this.object.add(this.shell);

    const rng = createRng(5150);
    const n = quality.level === 'high' ? 620 : quality.level === 'medium' ? 380 : 160;
    const verts = this.shell.geometry.getAttribute('position');
    const depth = this.shell.geometry.getAttribute('aDepth');
    while (this.clods.length < n) {
      const k = Math.floor(rng() * verts.count);
      const d = depth.getX(k);
      // Most come from the torn sides, the rest from the underside.
      if (d < 0.5 || rng() > (d < PLATE_EDGE ? 1 : 0.3)) continue;
      const early = rng();
      const at = TIMING.liftStart + 0.01 + early * early * (TIMING.fallStart - TIMING.liftStart - 0.01);
      this.clods.push({ at, from: new THREE.Vector3().fromBufferAttribute(verts, k), size: 0.35 + rng() ** 3 * 2.6, start: new THREE.Vector3(), vel: new THREE.Vector3((rng() - 0.5) * 7, rng() * 2, (rng() - 0.5) * 7), t0: 0, flight: 0 });
    }
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0, vertexColors: true });
    mat.name = 'Clods';
    this.debris = new THREE.InstancedMesh(buildRock(1), mat, n);
    this.debris.name = 'Clods';
    this.debris.castShadow = quality.level === 'high';
    this.debris.receiveShadow = true;
    this.debris.frustumCulled = false;
    this.debris.visible = false;
    const tones = [0xa98360, 0x8a6547, 0xc2a07a, 0x75563f].map((h) => new THREE.Color(h));
    for (let i = 0; i < n; i++) this.debris.setColorAt(i, tones[i % tones.length]);
    const many = quality.level === 'high' ? 260 : quality.level === 'medium' ? 170 : 80;
    this.thrown = new THREE.InstancedMesh(this.debris.geometry, mat, many);
    this.thrown.name = 'Thrown';
    this.thrown.castShadow = quality.level !== 'low';
    this.thrown.receiveShadow = true;
    this.thrown.frustumCulled = false;
    this.thrown.visible = false;
    for (let i = 0; i < many; i++) {
      this.thrown.setColorAt(i, tones[(i * 7) % tones.length]);
      const e = ejecta()[i];
      if (e.size < 0.35) continue;
      this.pose(e, i, 1e3);
      this.solidsAfter.push(boulder('ruin', this.v, this.q, this.s));
    }
  }

  // ---------------------------------------------------------------- shapes

  /** A closed body: just under the surface on top, torn sides, and a keel that is deepest in the middle. */
  private buildShell(edge: ReadonlyArray<readonly [number, number]>, detail: number): THREE.BufferGeometry {
    const n = edge.length;
    const { x: cx, z: cz } = PLATE_PIVOT;
    const pos: number[] = [];
    const deep: number[] = [];
    const ring = (place: (x: number, z: number, i: number) => [number, number, number, number]): void => {
      for (let i = 0; i < n; i++) {
        const [x, y, z, d] = place(edge[i][0], edge[i][1], i);
        pos.push(x, y, z);
        deep.push(d);
      }
    };
    const ground = (x: number, z: number): number => sampleGrid(this.opts.grid, x, z);
    const inward = (x: number, z: number, k: number): [number, number] => [cx + (x - cx) * k, cz + (z - cz) * k];
    // Top, from the middle outward; it lies hidden under the streets and closes the body for the shadows.
    const tops = [0.02, 0.25, 0.5, 0.75, 0.93];
    for (const k of tops) ring((x, z) => {
      const [px, pz] = inward(x, z, k);
      return [px, ground(px, pz) - 1.4, pz, 0];
    });
    ring((x, z) => [x, ground(x, z) - 0.04, z, 0]);
    // The torn sides: ledges of harder beds, hollows where softer earth has come away.
    const sides = Math.round(13 * detail);
    /** How far down the side reaches at each point around: buttresses of rock hang lower than the earth between them. */
    const reach = edge.map(([x, z]) => {
      const along = Math.atan2(z - cz, x - cx) * 60;
      return PLATE_EDGE * (0.62 + 0.85 * fbm2(along * 0.085, 3.3, 3, 627));
    });
    for (let r = 1; r <= sides; r++) {
      const f = r / sides;
      ring((x, z, i) => {
        const d = f * reach[i];
        const len = Math.hypot(x - cx, z - cz);
        const along = Math.atan2(z - cz, x - cx) * 60;
        const bed = (fbm2(d * 0.55 + 40, along * 0.012, 2, 621) - 0.5) * 6;
        const torn = (fbm2(along * 0.13, d * 0.13, 3, 622) - 0.5) * 15 + (fbm2(along * 0.55, d * 0.5, 2, 623) - 0.5) * 5;
        const back = f ** 3 * 10 - (bed + torn) * smoothstep(0, 0.16, f);
        const [px, pz] = inward(x, z, 1 - Math.max(-2, back) / len);
        return [px, ground(x, z) - d - (fbm2(along * 0.2, f * 3, 2, 624) - 0.5) * 2.4 * f, pz, d];
      });
    }
    // The underside: broken lumps and hanging masses, with deep clefts between them.
    const under = Math.round(17 * detail);
    for (let r = 1; r <= under; r++) {
      const k = 1 - r / (under + 0.35);
      ring((x, z, i) => {
        const len = Math.hypot(x - cx, z - cz);
        const [px, pz] = inward(x, z, k * (1 - 11 / len));
        const d = reach[i] + (PLATE_KEEL - reach[i]) * smoothstep(1, 0.35, k);
        const ridged = 1 - Math.abs(fbm2(px / 40, pz / 40, 3, 625) - 0.5) * 4.4;
        const lumps = ridged * 9 + (fbm2(px / 13, pz / 13, 3, 626) - 0.5) * 15 - 4;
        const y = ground(px, pz) - Math.max(9, d + lumps * smoothstep(1, 0.88, k));
        return [px, y, pz, ground(px, pz) - y];
      });
    }
    const rings = pos.length / 3 / n;
    const idx: number[] = [];
    for (let r = 0; r < rings - 1; r++) {
      for (let i = 0; i < n; i++) {
        const a = r * n + i;
        const b = r * n + ((i + 1) % n);
        idx.push(a, b, a + n, b, b + n, a + n);
      }
    }
    const last = (rings - 1) * n;
    const mid = pos.length / 3;
    pos.push(cx, ground(cx, cz) - PLATE_KEEL - 3, cz);
    deep.push(PLATE_KEEL + 3);
    for (let i = 0; i < n; i++) idx.push(last + i, last + ((i + 1) % n), mid);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aDepth', new THREE.Float32BufferAttribute(deep, 1));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // It breaks into great blocks when it strikes: every triangle belongs to one of them.
    const parts = geo.toNonIndexed();
    geo.dispose();
    const rng = createRng(808);
    const centres = Array.from({ length: 58 }, () => randomTownPoint(rng, 12));
    const p = parts.getAttribute('position');
    const cell = new Float32Array(p.count * 3);
    for (let t = 0; t < p.count; t += 3) {
      let x = (p.getX(t) + p.getX(t + 1) + p.getX(t + 2)) / 3;
      let z = (p.getZ(t) + p.getZ(t + 1) + p.getZ(t + 2)) / 3;
      x += (fbm2(x / 13, z / 13, 2, 811) - 0.5) * 26;
      z += (fbm2(x / 13, z / 13 + 9, 2, 812) - 0.5) * 26;
      let best = Infinity;
      let k = 0;
      centres.forEach(([cx, cz], i) => {
        const d = (cx - x) ** 2 + (cz - z) ** 2;
        if (d < best) {
          best = d;
          k = i;
        }
      });
      for (let v = 0; v < 3; v++) cell.set([centres[k][0], centres[k][1], (k * 0.618) % 1], (t + v) * 3);
    }
    parts.setAttribute('aCell', new THREE.BufferAttribute(cell, 3));
    return parts;
  }

  // ---------------------------------------------------------------- motion

  /** Works out every clod's flight for a sequence of this length. */
  private plan(total: number): void {
    this.total = total;
    for (const c of this.clods) {
      c.t0 = c.at * total;
      const d = destructionAt(c.t0, total);
      plateMatrix(d.lift, d.turn, this.m);
      c.start.copy(c.from).applyMatrix4(this.m);
      const x = c.start.x + c.vel.x * 3;
      const z = c.start.z + c.vel.z * 3;
      const floor = sampleGrid(this.opts.grid, x, z) - (plateDistance(x, z) < -4 ? PIT_DEPTH : 0);
      const drop = Math.max(0, c.start.y - floor);
      c.flight = (c.vel.y + Math.sqrt(c.vel.y * c.vel.y + 2 * GRAVITY * drop)) / GRAVITY;
    }
  }

  /** Follows the state; returns true while the land is on the move. */
  update(d: Readonly<DestructionState>, total: number): boolean {
    const moving = d.pit > 0 && d.ruin < 0.97;
    this.slam.value = d.landedSince >= 0 ? d.landedSince - SLAM_SECONDS : -1;
    this.throwOut(d);
    this.shell.visible = moving;
    this.debris.visible = moving && d.lift > 0;
    const loose = this.opts.shared.uLoose.value;
    if (!moving) {
      this.object.visible = d.ruin < 0.5;
      if (!this.object.matrix.equals(this.matrix.identity())) {
        this.object.matrix.identity();
        this.object.matrixWorldNeedsUpdate = true;
      }
      loose.set(0, -1, 0, -1);
      return false;
    }
    this.object.visible = true;
    plateMatrix(d.lift, d.turn, this.matrix);
    this.object.matrix.copy(this.matrix);
    this.object.matrixWorldNeedsUpdate = true;
    // Which way is down, as the plate sees it.
    this.down.set(0, -1, 0).transformDirection(this.m.copy(this.matrix).invert());
    loose.set(this.down.x, this.down.y, this.down.z, d.looseSince);

    if (this.debris.visible) {
      if (total !== this.total) this.plan(total);
      this.clods.forEach((c, i) => {
        const t = d.time - c.t0;
        const f = Math.min(t, c.flight);
        this.v.copy(c.start).addScaledVector(c.vel, Math.max(0, f));
        this.v.y -= 0.5 * GRAVITY * f * f;
        this.q.setFromEuler(this.e.set(f * (1.3 + (i % 5) * 0.4) + i, i * 1.7, f * (0.9 + (i % 7) * 0.3)));
        const size = t < 0 ? 0 : c.size;
        this.debris.setMatrixAt(i, this.m.compose(this.v, this.q, this.s.set(size, size * 0.8, size * 0.9)));
      });
      this.debris.instanceMatrix.needsUpdate = true;
    }
    return true;
  }

  /** Where a piece thrown out is `t` seconds after the strike, and how it is turned. */
  private pose(e: Ejecta, i: number, t: number): void {
    const f = Math.max(0, Math.min(t - e.t0, e.rest));
    ejectaAt(e, t, this.v);
    this.q.setFromEuler(this.e.set(f * (2.4 - e.size * 0.3) + i, i * 1.3, f * 1.7 + i * 2));
    const s = t < e.t0 ? 0 : e.size;
    this.s.set(s, s * (0.62 + (i % 4) * 0.1), s * 0.86);
  }

  /** Pieces fly out from under it as it strikes, and lie around the ruins from then on. */
  private throwOut(d: Readonly<DestructionState>): void {
    const done = d.phase === 'done';
    this.thrown.visible = done || d.landedSince >= 0;
    if (!this.thrown.visible || (this.lying && (done || d.landedSince > 14))) {
      if (!this.thrown.visible) this.lying = false;
      return;
    }
    const t = done ? 1e3 : d.landedSince;
    const list = ejecta();
    for (let i = 0; i < this.thrown.count; i++) {
      this.pose(list[i], i, t);
      this.thrown.setMatrixAt(i, this.m.compose(this.v, this.q, this.s));
    }
    this.thrown.instanceMatrix.needsUpdate = true;
    this.lying = done || d.landedSince > 14;
  }

  /** How much earth is running off the edge just now (0..1). */
  static pouring(d: Readonly<DestructionState>): number {
    if (d.pit <= 0 || d.landedSince >= 0) return 0;
    return clamp01(d.lift / 6) * (1 - 0.65 * smoothstep(60, 200, d.lift)) + 0.5 * Math.sin(d.turn);
  }

  dispose(): void {
    this.shell.geometry.dispose();
    (this.shell.material as THREE.Material).dispose();
    this.debris.geometry.dispose();
    (this.debris.material as THREE.Material).dispose();
    this.debris.dispose();
    this.debris.removeFromParent();
    this.thrown.dispose();
    this.thrown.removeFromParent();
    this.object.removeFromParent();
  }
}

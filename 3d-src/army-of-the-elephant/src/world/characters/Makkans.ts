import * as THREE from 'three';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, MakkansState, QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import {
  LANES,
  LOCATIONS,
  type Polyline,
  ROUTE,
  SANCTUARY_RADIUS,
  SHELF,
  WEST_VALLEY,
  type XZ,
  houses,
  pointOnPolyline,
  toWorld,
} from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { ROBE_COLORS, figureGeometry, figureMaterial } from './figures';

interface Person {
  visible: boolean;
  x: number;
  z: number;
  heading: number;
  path: XZ[];
  seg: number;
  speed: number;
  loop: boolean;
  phase: number;
  walking: number;
  face: number | null;
  wait: number;
}

/** Sub-path of a polyline between arc lengths a and b (either direction), offset sideways. */
function subPath(pl: Polyline, a: number, b: number, lateral = 0): XZ[] {
  const out: XZ[] = [];
  const n = Math.max(2, Math.ceil(Math.abs(b - a) / 8));
  for (let i = 0; i <= n; i++) {
    const p = pointOnPolyline(pl, a + ((b - a) * i) / n);
    out.push([p.x - p.tz * lateral, p.z + p.tx * lateral]);
  }
  return out;
}

/** The way down from the shelf into the valley and back along it to the sanctuary. */
const DESCENT: XZ[] = [
  [SHELF.x - 4, SHELF.z + 24],
  [SHELF.x - 14, SHELF.z + 110],
  [SHELF.x - 40, SHELF.z + 205],
];
const DESCENT_U = 640;

/**
 * The people of Makkah as small, faceless silhouettes. Their number, clothing
 * and movements are artistic reconstruction. Later reports say that the
 * Makkans could not resist the army and withdrew to the mountains around the
 * valley; they are shown watching from a distance and returning afterwards.
 */
export class Makkans {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly people: Person[] = [];
  private readonly rng = createRng(1717);
  private _state: MakkansState = 'hidden';
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);
  readonly focus = new THREE.Vector3(SHELF.x, SHELF.y + 2, SHELF.z);

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Makkans';
    const n = opts.quality.peopleCount;
    const geo = figureGeometry(opts.quality.level === 'low' ? 6 : 9);
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.walkAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalk', this.walkAttr);
    this.mesh = new THREE.InstancedMesh(geo, figureMaterial(opts.shared, 'Makkans'), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = 'makkans';
    for (let i = 0; i < n; i++) {
      this.mesh.setColorAt(i, ROBE_COLORS[i % ROBE_COLORS.length].clone().multiplyScalar(1.15 + (i % 3) * 0.12));
      this.mesh.setMatrixAt(i, this.zero);
      this.people.push({ visible: false, x: 0, z: 0, heading: 0, path: [], seg: 0, speed: 1.2, loop: false, phase: this.rng() * 10, walking: 0, face: null, wait: 0 });
    }
    this.object.add(this.mesh);
    this.pickables.push(this.mesh);
  }

  get state(): MakkansState {
    return this._state;
  }

  setState(st: MakkansState, instant = false): void {
    this._state = st;
    const rng = this.rng;
    for (const p of this.people) {
      p.wait = 0;
      p.face = null;
    }
    switch (st) {
      case 'hidden':
        for (const p of this.people) p.visible = false;
        break;
      case 'town':
        this.placeTown();
        break;
      case 'withdrawn':
        this.people.forEach((p, i) => {
          p.visible = i < Math.round(this.people.length * 0.85);
          if (!p.visible) return;
          // Most on the shelf, looking out over the valley; a few higher on the slope.
          const a = rng() * Math.PI * 2;
          const r = Math.sqrt(rng()) * (SHELF.r - 6);
          const x = SHELF.x + Math.cos(a) * r;
          const z = SHELF.z + Math.sin(a) * r * 0.8 + 6;
          const look = Math.atan2(-(LOCATIONS.halt.x - x), -(LOCATIONS.halt.z - z)) + (rng() - 0.5) * 0.6;
          this.stand(p, x, z, look);
        });
        break;
      case 'returning':
        this.people.forEach((p, i) => {
          p.visible = i < Math.round(this.people.length * 0.85);
          if (!p.visible) return;
          const lat = (rng() - 0.5) * 8;
          const path: XZ[] = [...DESCENT.map(([x, z]): XZ => [x + lat, z + (rng() - 0.5) * 6]), ...subPath(ROUTE, DESCENT_U, 60, lat * 1.5)];
          p.path = path;
          p.seg = 0;
          p.loop = false;
          p.speed = 1.1 + rng() * 0.5;
          p.face = null;
          // Spread out along the way: some already in the valley.
          const startSeg = instant ? Math.floor(rng() * Math.min(path.length - 2, 40)) : Math.floor(rng() * 3);
          p.seg = startSeg;
          [p.x, p.z] = path[startSeg];
          p.wait = instant ? 0 : rng() * 8;
        });
        break;
    }
  }

  private stand(p: Person, x: number, z: number, face: number | null): void {
    p.x = x;
    p.z = z;
    p.path = [];
    p.seg = 0;
    p.walking = 0;
    p.face = face;
    if (face !== null) p.heading = face;
  }

  private placeTown(): void {
    const rng = this.rng;
    const hs = houses();
    const walks: Polyline[] = [...LANES, ROUTE, WEST_VALLEY];
    this.people.forEach((p, i) => {
      p.visible = i < Math.round(this.people.length * 0.75);
      if (!p.visible) return;
      const r = rng();
      if (r < 0.5) {
        const pl = walks[Math.floor(rng() * walks.length)];
        const maxU = Math.min(pl.length, pl === ROUTE || pl === WEST_VALLEY ? 280 : pl.length);
        const a = 10 + rng() * (maxU - 20);
        const b = Math.max(0, Math.min(maxU, a + (rng() < 0.5 ? -1 : 1) * (25 + rng() * 60)));
        p.path = subPath(pl, a, b, (rng() - 0.5) * 5);
        p.seg = 0;
        p.loop = true;
        p.speed = 0.9 + rng() * 0.5;
        [p.x, p.z] = p.path[0];
        p.face = null;
      } else if (r < 0.78) {
        const h = hs[Math.floor(rng() * hs.length)];
        const [x, z] = toWorld(h, (rng() - 0.5) * (h.w - 1), h.d / 2 + (h.yard || 0) + 1.4);
        this.stand(p, x, z, h.rot + (rng() - 0.5) * 1.5);
      } else {
        // At the well and at the edge of the open ground around the House.
        const nearWell = rng() < 0.45;
        const a = rng() * Math.PI * 2;
        const rr = nearWell ? 2.6 + rng() * 4 : SANCTUARY_RADIUS - 4 + rng() * 10;
        const cx = nearWell ? LOCATIONS.zamzam.x : 0;
        const cz = nearWell ? LOCATIONS.zamzam.z : 0;
        const x = cx + Math.cos(a) * rr;
        const z = cz + Math.sin(a) * rr;
        this.stand(p, x, z, Math.atan2(x - cx, z - cz) + (rng() - 0.5) * 1.2);
      }
    });
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.focus);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    const P = this.people;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (!p.visible) {
        this.mesh.setMatrixAt(i, this.zero);
        this.walkAttr.setXY(i, p.phase, 0);
        continue;
      }
      let walkTarget = 0;
      if (p.wait > 0) p.wait -= dt;
      else if (p.path.length > 1 && p.seg < p.path.length - 1) {
        const [tx, tz] = p.path[p.seg + 1];
        const dx = tx - p.x;
        const dz = tz - p.z;
        const d = Math.hypot(dx, dz);
        const step = p.speed * dt;
        if (d <= step + 1e-4) {
          p.x = tx;
          p.z = tz;
          p.seg++;
          if (p.seg >= p.path.length - 1 && p.loop) {
            p.path.reverse();
            p.seg = 0;
          }
        } else {
          p.x += (dx / d) * step;
          p.z += (dz / d) * step;
        }
        const want = Math.atan2(-dx, -dz);
        p.heading += wrapAngle(want - p.heading) * damp(6, dt);
        walkTarget = d > 0.05 ? 1 : 0;
      } else if (p.face !== null) {
        p.heading += wrapAngle(p.face - p.heading) * damp(3, dt);
      }
      p.walking += (walkTarget - p.walking) * damp(5, dt);
      p.phase += dt * (2.2 + p.speed * 3.2) * p.walking;
      const y = sampleGrid(this.opts.grid, p.x, p.z);
      this.q.setFromAxisAngle(this.up, p.heading);
      this.v.set(p.x, y - 0.03, p.z);
      const sc = 0.92 + (i % 5) * 0.035;
      this.s.set(sc, sc, sc);
      this.m.compose(this.v, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      this.walkAttr.setXY(i, p.phase, p.walking);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walkAttr.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.object.removeFromParent();
  }
}

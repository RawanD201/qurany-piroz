import * as THREE from 'three';
import { type Blocked, type XZ, cleared } from '../../controls/solid/detour';
import { type Body, Throng, apart, body } from '../../controls/solid/throng';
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
  houses,
  pointOnPolyline,
  toWorld,
} from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { ROBE_COLORS, figureGeometry, figureMaterial } from './figures';

interface Person {
  visible: boolean;
  body: Body;
  /** Where somebody who stands belongs; if he had to make room, he goes back there. */
  homeX: number;
  homeZ: number;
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

/** Room for a person beside walls and plants (m). */
const ROOM = 0.36;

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
  /** Everyone in it keeps clear of the walls, of the plants and of each other. */
  readonly throng: Throng;
  private readonly walls: Blocked;
  private readonly ways = new Map<number, XZ[]>();
  /** The visitor, or a camera of the story near the ground: people go round it. */
  private readonly visitor = body([[0, 0.35]], 0);
  private visitorHere = false;

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; walls?: Blocked }) {
    this.walls = opts.walls ?? (() => false);
    this.throng = new Throng(this.walls);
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
      this.people.push({ visible: false, body: body(), homeX: 0, homeZ: 0, heading: 0, path: [], seg: 0, speed: 1.2, loop: false, phase: this.rng() * 10, walking: 0, face: null, wait: 0 });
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
          // Several ways side by side; at their end everyone goes a little further than the one before.
          const lat = Math.round((rng() - 0.5) * 8 * 2) / 2;
          for (let k = 0; k < DESCENT.length; k++) rng();
          const path = this.wayDown(lat).slice();
          const last = path.length - 1 - (i % 7);
          path.length = last + 1;
          path[last] = [path[last][0] + Math.cos(i * 2.4) * 2.5, path[last][1] + Math.sin(i * 2.4) * 2.5];
          p.path = path;
          p.seg = 0;
          p.loop = false;
          p.speed = 1.1 + rng() * 0.5;
          p.face = null;
          // Spread out along the way: some already in the valley.
          const startSeg = instant ? Math.floor(rng() * Math.min(path.length - 2, 40)) : Math.floor(rng() * 3);
          p.seg = startSeg;
          [p.body.x, p.body.z] = path[startSeg];
          p.wait = instant ? 0 : rng() * 8;
        });
        break;
    }
    this.settle();
  }

  /** The way back to the sanctuary, led around whatever stands there. */
  private wayDown(lat: number): XZ[] {
    let way = this.ways.get(lat);
    if (!way) {
      const plain: XZ[] = [...DESCENT.map(([x, z]): XZ => [x + lat, z]), ...subPath(ROUTE, DESCENT_U, 60, lat * 1.5)];
      this.ways.set(lat, (way = cleared(plain, this.walls, ROOM + 0.1, { cell: 0.6, pad: 8 }) ?? plain));
    }
    return way;
  }

  /** Nobody starts out inside a wall, or inside somebody else: those who stand still come first. */
  private settle(): void {
    const here = this.people.filter((p) => p.visible);
    here.sort((a, b) => Math.min(a.path.length, 1) - Math.min(b.path.length, 1));
    const places = apart(here.map((p) => ({ x: p.body.x, z: p.body.z })), ROOM, this.walls);
    here.forEach((p, i) => {
      const { x, z } = places[i];
      Object.assign(p.body, body(), { x, z });
      p.homeX = x;
      p.homeZ = z;
    });
  }

  /** Whom the people go round: the visitor, or a camera near the ground; null for nobody. */
  avoid(p: { x: number; z: number } | null, r = 0.35): void {
    this.visitorHere = p !== null;
    if (!p) return;
    this.visitor.x = p.x;
    this.visitor.z = p.z;
    this.visitor.shape = [[0, r]];
  }

  /** How deep a body there would reach into one of them (m). */
  depth(x: number, z: number, r: number): number {
    return this.throng.depth(x, z, r, this.visitor);
  }

  private stand(p: Person, x: number, z: number, face: number | null): void {
    p.body.x = x;
    p.body.z = z;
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
        const way = subPath(pl, a, b, (rng() - 0.5) * 5);
        p.path = (cleared(way, this.walls, ROOM + 0.1, { cell: 0.6, pad: 6 }) ?? way).slice();
        p.seg = 0;
        p.loop = true;
        p.speed = 0.9 + rng() * 0.5;
        [p.body.x, p.body.z] = p.path[0];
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
    const { throng } = this;
    throng.begin();
    if (this.visitorHere) {
      this.visitor.awake = true;
      throng.add(this.visitor);
    }
    for (const p of P) if (p.visible) throng.add(p.body);
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (!p.visible) continue;
      const b = p.body;
      const [x0, z0] = [b.x, b.z];
      p.wait -= dt;
      if (p.wait > 0) throng.rest(b);
      else if (p.path.length > 1 && p.seg < p.path.length - 1) {
        const [tx, tz] = p.path[p.seg + 1];
        throng.walk(b, tx, tz, p.speed, dt);
        const left = Math.hypot(tx - b.x, tz - b.z);
        // Where others stand on the way, near enough will do.
        if (left < 0.3 || (left < 1.5 && b.stuck > 1.2)) {
          p.seg++;
          if (p.seg >= p.path.length - 1) {
            if (p.loop) {
              p.path.reverse();
              p.seg = 0;
            } else {
              p.homeX = b.x;
              p.homeZ = b.z;
              throng.rest(b);
            }
          }
        }
      } else if (Math.hypot(p.homeX - b.x, p.homeZ - b.z) > (b.vx || b.vz ? 0.08 : 0.5)) {
        // He made room for somebody, and goes back to his place.
        throng.walk(b, p.homeX, p.homeZ, 0.8, dt);
        if (b.stuck > 5) {
          p.homeX = b.x;
          p.homeZ = b.z;
        }
      } else throng.rest(b);
      const gone = Math.hypot(b.x - x0, b.z - z0);
      if (dt > 0 && gone > dt * 0.1) p.heading += wrapAngle(Math.atan2(x0 - b.x, z0 - b.z) - p.heading) * damp(6, dt);
      else if (p.face !== null) p.heading += wrapAngle(p.face - p.heading) * damp(3, dt);
      const walkTarget = dt > 0 ? Math.min(1, gone / dt / 0.8) : 0;
      if (dt > 0) p.walking += (walkTarget - p.walking) * damp(5, dt);
    }
    throng.part();
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (!p.visible) {
        this.mesh.setMatrixAt(i, this.zero);
        this.walkAttr.setXY(i, p.phase, 0);
        continue;
      }
      p.phase += dt * (2.2 + p.speed * 3.2) * p.walking;
      const { x, z } = p.body;
      const y = sampleGrid(this.opts.grid, x, z);
      this.q.setFromAxisAngle(this.up, p.heading);
      this.v.set(x, y - 0.03, z);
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

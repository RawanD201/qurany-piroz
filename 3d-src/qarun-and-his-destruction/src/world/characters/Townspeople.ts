import * as THREE from 'three';
import { type Stride, type Throng, type Walls, stride } from '../../controls/solid/throng';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { CrowdGroup, FrameContext, HotspotId, QualityProfile, TownsFormation } from '../../core/types';
import { HOLLOW_GROW, ruinHeight } from '../destruction';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import {
  ESTATE,
  LOCATIONS,
  MAIN_STREET,
  PROCESSION_ROUTE,
  type Polyline,
  ROUTE_GATE_U,
  ROUTE_SQUARE_U,
  STREETS,
  SQUARE_RADIUS,
  type XZ,
  buildings,
  closestOnPolyline,
  fields,
  pointOnPolyline,
  toWorld,
} from '../layout';
import { doorWorld } from '../settlement/Settlement';
import type { SharedUniforms } from '../sharedUniforms';
import { ROBE_COLORS, figureGeometry, figureMaterial } from './figures';

interface Person {
  visible: boolean;
  group: CrowdGroup;
  x: number;
  z: number;
  heading: number;
  /** Waypoints to follow (world xz). */
  path: XZ[];
  seg: number;
  speed: number;
  /** Ping-pong between the path ends (daily walkers). */
  loop: boolean;
  phase: number;
  walking: number;
  /** Heading to face when standing (radians), or null. */
  face: number | null;
  /** Seconds to wait before starting to move. */
  wait: number;
  /** Size of the figure (1 = the model). */
  scale: number;
  /** The room this person takes up among the others, and how they are getting on. */
  body: number;
  stride: Stride;
}

/** Room left free on either side of the procession's way (m). */
const PROCESSION_HALF = 3.1;

/** Sub-path of a polyline between arc lengths a and b (either direction), offset sideways by `lateral`. */
function subPath(pl: Polyline, a: number, b: number, lateral = 0): XZ[] {
  const out: XZ[] = [];
  const n = Math.max(2, Math.ceil(Math.abs(b - a) / 6));
  for (let i = 0; i <= n; i++) {
    const p = pointOnPolyline(pl, a + ((b - a) * i) / n);
    out.push([p.x - p.tz * lateral, p.z + p.tx * lateral]);
  }
  return out;
}

/** Heading (radians, yaw) that looks from (x, z) towards (tx, tz). Forward is -z. */
const headingTo = (x: number, z: number, tx: number, tz: number) => Math.atan2(-(tx - x), -(tz - z));

const GROUP_HOTSPOT: Record<CrowdGroup, HotspotId> = {
  town: 'townspeople',
  advisers: 'advisers',
  admirers: 'admirers',
  knowledgeable: 'knowledgeable',
  onlookers: 'onlookers',
};

/**
 * The townspeople as small, faceless silhouettes. Their number, clothing,
 * places and movements are artistic reconstruction. Groups follow the verses:
 * his people who advise him (28:76–77), those who desire the life of this
 * world and those given knowledge (28:79–80), and, the morning after, those
 * who had coveted his place (28:82). Each group opens its own panel.
 */
export class Townspeople {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.InstancedMesh;
  private readonly rings: THREE.InstancedMesh;
  private readonly ringColor: THREE.InstancedBufferAttribute;
  private readonly walkAttr: THREE.InstancedBufferAttribute;
  private readonly people: Person[] = [];
  private readonly rng = createRng(1717);
  private _formation: TownsFormation = 'hidden';
  private perspectives = false;
  private ringFade = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly focus: Record<CrowdGroup | 'all', THREE.Vector3> = {
    town: new THREE.Vector3(),
    advisers: new THREE.Vector3(LOCATIONS.estatePlaza.x, 6, LOCATIONS.estatePlaza.z),
    admirers: new THREE.Vector3(40, 5, 0),
    knowledgeable: new THREE.Vector3(0, 5, -14),
    onlookers: new THREE.Vector3(LOCATIONS.estateGate.x - 10, 6, 0),
    all: new THREE.Vector3(),
  };
  /** Ground height including the sunken hollow when the aftermath is shown. */
  ruin = 0;

  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; throng: Throng; walls: Walls }) {
    this.object.name = 'Townspeople';
    const n = opts.quality.townspeopleCount;
    const geo = figureGeometry();
    this.walkAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
    this.walkAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aWalk', this.walkAttr);
    this.mesh = new THREE.InstancedMesh(geo, figureMaterial(opts.shared, 'Townspeople'), n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = false;
    this.mesh.frustumCulled = false;
    this.mesh.userData.hotspot = 'townspeople';
    this.mesh.userData.hotspotOf = (instance: number | undefined): HotspotId => GROUP_HOTSPOT[this.people[instance ?? -1]?.group ?? 'town'];
    for (let i = 0; i < n; i++) {
      this.mesh.setColorAt(i, ROBE_COLORS[i % ROBE_COLORS.length]);
      this.mesh.setMatrixAt(i, this.zero);
      const scale = 0.92 + (i % 5) * 0.035;
      this.people.push({ visible: false, group: 'town', x: 0, z: 0, heading: 0, path: [], seg: 0, speed: 1.2, loop: false, phase: this.rng() * 10, walking: 0, face: null, wait: 0, scale, body: opts.throng.add(undefined, scale), stride: stride() });
    }

    // Soft rings on the ground under the two groups of 28:79–80 (warm: desire for this world; pale: knowledge).
    const ringGeo = new THREE.RingGeometry(0.42, 0.78, 24).rotateX(-Math.PI / 2);
    this.ringColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    ringGeo.setAttribute('aColor', this.ringColor);
    const ringMat = new THREE.ShaderMaterial({
      name: 'GroupRings',
      uniforms: { uTime: opts.shared.uTime, uFade: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        varying vec3 vColor;
        varying vec2 vP;
        void main() {
          vColor = aColor;
          vP = position.xz;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uFade;
        varying vec3 vColor;
        varying vec2 vP;
        void main() {
          float r = length(vP);
          float band = 1.0 - abs(r - 0.6) / 0.18;
          float a = clamp(band, 0.0, 1.0) * (0.75 + 0.25 * sin(uTime * 1.6)) * uFade;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.rings = new THREE.InstancedMesh(ringGeo, ringMat, n);
    this.rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.rings.frustumCulled = false;
    this.rings.count = 0;
    this.rings.renderOrder = 20;
    this.rings.name = 'GroupRings';
    this.object.add(this.mesh, this.rings);
    this.pickables.push(this.mesh);
  }

  get formation(): TownsFormation {
    return this._formation;
  }

  /** Show soft rings under the two groups of onlookers (28:79–80). */
  setPerspectives(on: boolean): void {
    this.perspectives = on;
  }

  setFormation(f: TownsFormation, _instant = false): void {
    this._formation = f;
    for (const p of this.people) {
      p.wait = 0;
      p.group = 'town';
      p.loop = false;
      p.path = [];
      p.seg = 0;
    }
    switch (f) {
      case 'hidden':
        for (const p of this.people) p.visible = false;
        break;
      case 'daily':
        this.placeDaily(0, Math.round(this.people.length * 0.7));
        break;
      case 'advisers':
        this.placeAdvisers();
        break;
      case 'lining':
        this.placeLining();
        break;
      case 'rim':
        this.placeRim();
        break;
    }
    this.settle();
  }

  /** Finds everybody a place of their own, as near as there is one to where they were put. */
  private settle(): void {
    const { throng, walls } = this.opts;
    for (const p of this.people) throng.take(p.body);
    const besideTheWay: Walls = (x, z, r) => walls(x, z, r) || closestOnPolyline(PROCESSION_ROUTE, x, z).d < PROCESSION_HALF + r - 0.3;
    for (const p of this.people) {
      if (!p.visible) continue;
      [p.x, p.z] = throng.place(p.x, p.z, 0.32 * p.scale, p.body, this._formation === 'lining' ? besideTheWay : walls);
      throng.put(p.body, p.x, p.z);
      Object.assign(p.stride, stride());
    }
  }

  private stand(p: Person, x: number, z: number, face: number | null = null): void {
    p.x = x;
    p.z = z;
    p.path = [];
    p.seg = 0;
    p.walking = 0;
    p.face = face;
    if (face !== null) p.heading = face;
  }

  /** Ordinary daily life for people [from, from + count). */
  private placeDaily(from: number, count: number): void {
    const rng = this.rng;
    const walkStreets = STREETS.filter((s) => s.kind !== 'alley' || rng() < 0.8);
    const bs = buildings();
    this.people.forEach((p, i) => {
      if (i < from) return;
      p.visible = i < from + count;
      p.group = 'town';
      if (!p.visible) return;
      const r = rng();
      if (r < 0.5) {
        // Walking to and fro along a street (not into the dwelling).
        const s = walkStreets[Math.floor(rng() * walkStreets.length)];
        const max = s === MAIN_STREET ? s.length - 16 : s.length;
        const a = rng() * max;
        const b = Math.min(max, Math.max(0, a + (rng() < 0.5 ? -1 : 1) * (25 + rng() * 60)));
        p.path = subPath(s, a, b, (rng() - 0.5) * (s.width - 1.4));
        p.seg = 0;
        p.loop = true;
        p.speed = 0.9 + rng() * 0.5;
        [p.x, p.z] = p.path[0];
        p.face = null;
      } else if (r < 0.72) {
        // Standing by a doorway.
        const b = bs[Math.floor(rng() * bs.length)];
        const d = doorWorld(b);
        const side = (rng() - 0.5) * 2.5;
        this.stand(p, d.x + d.nx * 1.6 - d.nz * side, d.z + d.nz * 1.6 + d.nx * side, Math.atan2(-d.nx, -d.nz) + (rng() - 0.5) * 1.5);
      } else if (r < 0.86) {
        // Around the well and the square.
        const a = rng() * Math.PI * 2;
        const rr = 3 + rng() * (SQUARE_RADIUS - 5);
        this.stand(p, Math.cos(a) * rr, Math.sin(a) * rr, rng() * Math.PI * 2);
      } else {
        // Working in the fields.
        const fs = fields();
        const f = fs[Math.floor(rng() * fs.length)];
        const [x, z] = toWorld(f, (rng() - 0.5) * f.w * 0.8, (rng() - 0.5) * f.d * 0.8);
        this.stand(p, x, z, rng() * Math.PI * 2);
      }
    });
  }

  /** Daily life, and a group of his people gathered before the gateway of the dwelling. */
  private placeAdvisers(): void {
    const rng = this.rng;
    const n = Math.min(16, Math.round(this.people.length * 0.12));
    const gate = LOCATIONS.estateGate;
    for (let i = 0; i < n; i++) {
      const p = this.people[i];
      p.visible = true;
      p.group = 'advisers';
      // An arc facing the gateway, some still arriving along the main street.
      const a = ((i / Math.max(1, n - 1)) - 0.5) * 1.6;
      const rr = 9.5 + (i % 3) * 1.3 + rng() * 0.6;
      const x = gate.x - 2 - Math.cos(a) * rr;
      const z = gate.z + Math.sin(a) * rr;
      const face = headingTo(x, z, gate.x, gate.z);
      if (i % 5 === 4) {
        p.path = [...subPath(MAIN_STREET, MAIN_STREET.length - 60 - rng() * 30, MAIN_STREET.length - 24, (rng() - 0.5) * 3), [x, z]];
        p.seg = 0;
        p.speed = 1.05 + rng() * 0.2;
        p.wait = rng() * 4;
        [p.x, p.z] = p.path[0];
        p.face = face;
      } else {
        this.stand(p, x, z, face + (rng() - 0.5) * 0.3);
      }
    }
    this.placeDaily(n, Math.round(this.people.length * 0.55));
  }

  /** The street lined as the procession passes: those who admire it close by, those given knowledge apart. */
  private placeLining(): void {
    const rng = this.rng;
    const P = this.people;
    const nKnow = Math.min(20, Math.round(P.length * 0.14));
    const nAdm = Math.round(P.length * 0.62);
    P.forEach((p, i) => {
      p.visible = i < nKnow + nAdm;
      if (!p.visible) return;
      if (i < nKnow) {
        // A calm group at the north side of the square, a little apart from the street.
        p.group = 'knowledgeable';
        const a = -Math.PI / 2 + ((i / Math.max(1, nKnow - 1)) - 0.5) * 1.3 + (rng() - 0.5) * 0.08;
        const rr = 13.5 + (i % 3) * 1.25;
        const x = Math.cos(a) * rr + 4;
        const z = Math.sin(a) * rr + 1;
        this.stand(p, x, z, headingTo(x, z, 2, 11) + (rng() - 0.5) * 0.25);
        return;
      }
      // Along both sides of the route, crowding close to watch.
      p.group = 'admirers';
      const u = ROUTE_GATE_U + 14 + rng() * (ROUTE_SQUARE_U + 46 - ROUTE_GATE_U - 14);
      const pt = pointOnPolyline(PROCESSION_ROUTE, u);
      const inSquare = u > ROUTE_SQUARE_U - 2 && u < ROUTE_SQUARE_U + 40;
      // Around the square only the outer (south) side is lined; the knowledgeable stand to the north.
      const side = inSquare ? -1 : rng() < 0.5 ? -1 : 1;
      // Between the houses only the street's edges are free; the square and the open ground before the gate allow more room.
      const open = inSquare || u < ROUTE_GATE_U + 30;
      const lat = side * (open ? 3.1 + rng() * 4 : 2.9 + rng() * 1.3);
      const x = pt.x - pt.tz * lat;
      const z = pt.z + pt.tx * lat;
      this.stand(p, x, z, headingTo(x, z, pt.x, pt.z) + (rng() - 0.5) * 0.5);
    });
  }

  /** The morning after: people at the edge of the sunken ground, looking at where the dwelling stood. */
  private placeRim(): void {
    const rng = this.rng;
    const P = this.people;
    const n = Math.round(P.length * 0.45);
    const c = LOCATIONS.estate;
    P.forEach((p, i) => {
      p.visible = i < n;
      if (!p.visible) return;
      p.group = 'onlookers';
      // Mostly along the west lip (where the street ends), some along the north and south lips.
      const r = rng();
      let x: number;
      let z: number;
      if (r < 0.6) {
        // On the open ground where the gateway stood.
        x = ESTATE.x - ESTATE.hw - (HOLLOW_GROW + 3 + rng() * 3.5);
        z = (rng() - 0.5) * 30;
      } else {
        // On the lanes that ran along the north and south walls.
        const north = r < 0.8;
        x = ESTATE.x - ESTATE.hw * 0.9 + rng() * ESTATE.hw * 1.2;
        z = (north ? -1 : 1) * (ESTATE.hd + HOLLOW_GROW + 1.2 + rng() * 1.2);
      }
      const face = headingTo(x, z, c.x + (rng() - 0.5) * 30, c.z + (rng() - 0.5) * 20);
      if (i % 6 === 5) {
        // Still walking up the main street towards the place, on its north side: the story goes up along the other.
        p.path = [...subPath(MAIN_STREET, MAIN_STREET.length - 70 - rng() * 40, MAIN_STREET.length - 26, -0.7 - rng() * 1.7), [x, z]];
        p.seg = 0;
        p.speed = 0.85 + rng() * 0.2;
        p.wait = rng() * 6;
        [p.x, p.z] = p.path[0];
        p.face = face;
      } else {
        this.stand(p, x, z, face);
      }
    });
  }

  /** Centre of a group (for camera framing). */
  getFocus(group: CrowdGroup | 'all', out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.focus[group]);
  }

  private ground(x: number, z: number): number {
    const g = sampleGrid(this.opts.grid, x, z);
    return this.ruin > 0 ? g + ruinHeight(x, z, this.ruin) : g;
  }

  /** One step along the path, round whoever and whatever stands in the way. Returns the distance covered, or -1 at its end. */
  private follow(p: Person, dt: number): number {
    const { path } = p;
    for (; p.seg < path.length - 1; p.seg++) {
      const [tx, tz] = path[p.seg + 1];
      const d = Math.hypot(tx - p.x, tz - p.z);
      if (p.seg < path.length - 2) {
        // On to the next point, also when stepping aside has led past this one or somebody stands there.
        const [nx, nz] = path[p.seg + 2];
        if (d < 0.25 || (d < 2 && (p.stride.stuck > 0.4 || (nx - tx) * (p.x - tx) + (nz - tz) * (p.z - tz) > 0))) continue;
      } else if (d < 0.02 || (d < 1.5 && p.stride.stuck > 1)) continue;
      const { x, z } = p;
      const went = this.opts.throng.walk(p.body, p, tx, tz, p.speed * dt, dt, p.stride, this.opts.walls);
      if (went > 0) p.heading += wrapAngle(Math.atan2(x - p.x, z - p.z) - p.heading) * damp(6, dt);
      // Where there is no getting on at all, they turn back.
      if (p.loop && p.stride.stuck > 3) break;
      return went;
    }
    p.stride.stuck = 0;
    this.opts.throng.heads(p.body, NaN);
    if (p.loop) {
      path.reverse();
      p.seg = Math.max(0, path.length - 2 - p.seg);
      return 0;
    }
    return -1;
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    const P = this.people;
    const sums: Record<string, [number, number, number]> = {};
    let ringN = 0;
    this.ringFade += ((this.perspectives ? 1 : 0) - this.ringFade) * damp(2.5, ctx.realDt);
    (this.rings.material as THREE.ShaderMaterial).uniforms.uFade.value = this.ringFade;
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
        if (dt > 0) walkTarget = this.follow(p, dt) > 0 ? 1 : 0;
      } else if (p.face !== null) {
        p.heading += wrapAngle(p.face - p.heading) * damp(3, dt);
      }
      p.walking += (walkTarget - p.walking) * damp(5, dt);
      p.phase += dt * (2.2 + p.speed * 3.2) * p.walking;
      const y = this.ground(p.x, p.z);
      this.q.setFromAxisAngle(this.up, p.heading);
      this.v.set(p.x, y - 0.03, p.z);
      this.s.setScalar(p.scale);
      this.m.compose(this.v, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      this.walkAttr.setXY(i, p.phase, p.walking);
      const sum = (sums[p.group] ??= [0, 0, 0]);
      sum[0] += p.x;
      sum[1] += p.z;
      sum[2]++;
      if (this.ringFade > 0.01 && (p.group === 'admirers' || p.group === 'knowledgeable')) {
        this.m.makeTranslation(p.x, y + 0.06, p.z);
        this.rings.setMatrixAt(ringN, this.m);
        if (p.group === 'admirers') this.ringColor.setXYZ(ringN, 1.0, 0.62, 0.18);
        else this.ringColor.setXYZ(ringN, 0.55, 0.78, 1.0);
        ringN++;
      }
    }
    this.rings.count = ringN;
    this.rings.instanceMatrix.needsUpdate = true;
    this.ringColor.needsUpdate = true;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.walkAttr.needsUpdate = true;
    const k = damp(1.5, ctx.realDt);
    let ax = 0;
    let az = 0;
    let an = 0;
    for (const [g, [sx, sz, n]] of Object.entries(sums)) {
      ax += sx;
      az += sz;
      an += n;
      const f = this.focus[g as CrowdGroup];
      f.x += (sx / n - f.x) * k;
      f.z += (sz / n - f.z) * k;
      f.y = this.ground(f.x, f.z) + 1.5;
    }
    if (an > 0) this.focus.all.set(ax / an, this.ground(ax / an, az / an) + 1.5, az / an);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
    this.rings.geometry.dispose();
    (this.rings.material as THREE.Material).dispose();
    this.rings.dispose();
    this.object.removeFromParent();
  }
}

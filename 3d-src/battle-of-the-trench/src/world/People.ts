/**
 * People and riders. Everyone is a faceless, robed silhouette; no individual
 * is identified. The Prophet Muhammad is NOT depicted in any form (see
 * docs/CONTENT-POLICY.md). Nobody fights and nobody is hurt.
 *
 *   - townspeople about their day (env.life), going into the fortified houses
 *     as the families shelter (env.shelter, Ibn Ishaq),
 *   - diggers in the trench and carriers taking the earth up to the bank
 *     (env.diggers; Sahih al-Bukhari 4099, 4100, 4106),
 *   - the believers in their camp (env.camp) and guards along the bank
 *     (env.guards), some sitting by the guard fires at night,
 *   - a small group walking back toward the houses (env.leave, Quran 33:13),
 *   - the confederates in their camps (env.camps), huddling in the storm,
 *   - their columns arriving (env.approach) and leaving (env.withdraw): a
 *     stream of riders, camel riders and people on foot at a natural pace,
 *   - horsemen riding along the far side of the trench (env.probe),
 *   - lookouts on the strongholds (env.strongholds, gone when they open).
 * Where each belongs is a pure function of the environment and the clock; the
 * Crowd takes them there, round tents, walls and one another.
 */
import {
  BoxGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { EnvState, FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import type { Shape } from '../controls/solid/bodies';
import { Crowd, member, type Member } from '../controls/solid/crowd';
import type { Solids } from '../controls/solid/solids';
import {
  BELIEVERS_CAMP,
  GHATAFAN_ROUTE,
  HOUSES,
  LEAVE_ROUTE,
  PROBE_LINE,
  QURAYSH_ROUTE,
  SETTLEMENT,
  STRONGHOLDS,
  TRENCH,
  alongTrench,
  trenchSlope,
  trenchZ,
} from './layout';
import { groundHeight } from './terrainHeight';
import { buildBasket, buildCamel, buildHorse, buildPerson, buildRider, buildTool } from './animals';
import type { PathXZ } from './path';

export interface PeopleOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** Doors of the fortified houses. */
  fortDoors: readonly Vector3[];
  /** Lookout spots on the strongholds. */
  lookouts: readonly Vector3[];
  /** Fire positions on the believers' side and in the confederate camps. */
  ownFires: readonly Vector3[];
  enemyFires: readonly Vector3[];
  /** What stands in the way. */
  solids?: Solids;
}

/** The room somebody takes up, on foot, on a horse and on a camel: circles along the body. */
const PERSON: Shape = [[0, 0.34]];
const HORSE: Shape = [[-0.72, 0.36], [0, 0.38], [0.65, 0.36], [1.3, 0.26]];
const CAMEL: Shape = [[-0.75, 0.42], [0, 0.46], [0.75, 0.4], [1.4, 0.28]];
/** How near to the door of a fortified house one goes in (m). */
const AT_DOOR = 1.6;

const OWN_ROBES = [0xd5c9b2, 0xb7a68a, 0x8f7b62, 0x6d5c4a, 0xa89a80, 0xc4b496, 0x7f6b55];
const ENEMY_ROBES = [0x5a3a30, 0x3b3434, 0x6b2c22, 0x2f3340, 0x7a6450, 0x4a4036, 0x5c4a3c];

/** A pool of instances drawn with one InstancedMesh (fade via dithering). */
class Pool {
  readonly mesh: InstancedMesh;
  readonly fade: InstancedBufferAttribute;
  n = 0;
  constructor(geo: BufferGeometry, mat: MeshStandardMaterial, readonly capacity: number, shadows: boolean) {
    this.fade = new InstancedBufferAttribute(new Float32Array(capacity), 1);
    this.fade.setUsage(DynamicDrawUsage);
    geo.setAttribute('aFade', this.fade);
    this.mesh = new InstancedMesh(geo, mat, capacity);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = shadows;
    this.mesh.receiveShadow = shadows;
    this.mesh.count = 0;
  }
  begin(): void {
    this.n = 0;
  }
  push(m: Matrix4, fade: number, color?: Color): number {
    if (this.n >= this.capacity || fade < 0.02) return -1;
    const i = this.n++;
    this.mesh.setMatrixAt(i, m);
    this.fade.setX(i, fade);
    if (color) this.mesh.setColorAt(i, color);
    return i;
  }
  end(): void {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.fade.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

interface Walker extends Member {
  seed: number;
  color: Color;
  scale: number;
  /** Phase of the steps. */
  step: number;
  /** 0..1 sitting on the ground, or crouching in the storm. */
  sit: number;
}

/** Paces of the columns: on a horse, on a camel, on foot (m/s). */
const PACES = [2.6, 1.9, 1.4] as const;

const UP = new Vector3(0, 1, 0);
const tmpM = new Matrix4();
const tmpM2 = new Matrix4();
const tmpQ = new Quaternion();
const tmpQ2 = new Quaternion();
const tmpV = new Vector3();
const tmpS = new Vector3();
const AX = new Vector3(1, 0, 0);

export class People implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly mat: MeshStandardMaterial;
  private readonly plainMat: MeshStandardMaterial;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly stand: Pool;
  private readonly bent: Pool;
  private readonly baskets: Pool;
  private readonly tools: Pool;
  private readonly horses: Pool;
  private readonly camels: Pool;
  private readonly horseRiders: Pool;
  private readonly camelRiders: Pool;
  private readonly proxy: InstancedMesh;
  private proxyN = 0;
  private readonly opts: PeopleOptions;
  private readonly crowd: Crowd;
  /** The trench as dug so far. */
  private dig = 0;
  private forceSnap = true;
  private lastTime = 0;
  private readonly spot = { x: 0, z: 0 };
  private readonly town: Array<Walker & { home: [number, number]; fort: number; th: number; inside: boolean }> = [];
  private readonly diggers: Array<Walker & { row: number; d: number; carrier: boolean }> = [];
  private readonly guards: Array<Walker & { row: number }> = [];
  private readonly campers: Array<Walker & { home: [number, number] }> = [];
  private readonly leavers: Walker[] = [];
  private readonly enemies: Array<Walker & { fire: number; ang: number; th: number }> = [];
  private readonly marchers: Array<Walker & { kind: 0 | 1 | 2; ghatafan: boolean; phase: number; lane: number }> = [];
  private readonly probers: Walker[] = [];
  private readonly clansAnchor = new Vector3();
  private clansVisible = false;
  private readonly leaveAnchor = new Vector3();
  private leaveVisible = false;
  private readonly xz: [number, number] = [0, 0];

  constructor(opts: PeopleOptions) {
    this.object.name = 'people';
    this.opts = opts;
    const q = opts.quality;
    const dens = q.crowdDensity;
    const rand = mulberry32(31337);

    const dither = (shader: WebGLProgramParametersWithUniforms) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFade;\nvarying float vFade;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFade;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
float btD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (btD > vFade) discard;`,
        );
    };
    this.mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    this.mat.customProgramCacheKey = () => 'bt-person';
    this.mat.onBeforeCompile = dither;
    this.plainMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    this.plainMat.customProgramCacheKey = () => 'bt-person-vc';
    this.plainMat.onBeforeCompile = dither;

    const sh = q.shadows;
    const geo = (g: BufferGeometry) => {
      this.geometries.push(g);
      return g;
    };
    this.stand = new Pool(geo(buildPerson(0, q.level === 'low')), this.mat, 420, sh);
    this.bent = new Pool(geo(buildPerson(0.75, q.level === 'low')), this.mat, 200, sh);
    this.baskets = new Pool(geo(buildBasket()), this.plainMat, 200, false);
    this.tools = new Pool(geo(buildTool()), this.plainMat, 200, false);
    // Animals and riders are built in white/grey and tinted per instance.
    this.horses = new Pool(geo(buildHorse(0xffffff)), this.plainMat, 120, sh);
    this.camels = new Pool(geo(buildCamel(0xffffff, false)), this.plainMat, 80, sh);
    this.horseRiders = new Pool(geo(buildRider(1.55, 0xffffff)), this.plainMat, 120, sh);
    this.camelRiders = new Pool(geo(buildRider(2.25, 0xffffff, -0.25)), this.plainMat, 80, sh);
    for (const p of [this.stand, this.bent, this.baskets, this.tools, this.horses, this.camels, this.horseRiders, this.camelRiders]) this.object.add(p.mesh);
    // Instance colours (per figure robe / coat).
    const white = new Color(1, 1, 1);
    for (const p of [this.stand, this.bent, this.horses, this.camels, this.horseRiders, this.camelRiders]) {
      for (let i = 0; i < p.capacity; i++) p.mesh.setColorAt(i, white);
    }

    const walker = (robes: readonly number[], shape = PERSON, tall = 2.05, pace = 3, turn = 3.5): Walker => {
      const seed = rand();
      const color = new Color().setHex(robes[Math.floor(rand() * robes.length)]).multiplyScalar(0.88 + rand() * 0.2);
      return Object.assign(member(shape, tall, pace, turn), { seed, color, scale: 0.93 + rand() * 0.12, step: seed * 30, sit: 0 });
    };

    // Townspeople.
    // Around the mosque, and a few beside the strongholds.
    const homes = [[SETTLEMENT.center, 240], [STRONGHOLDS.center, 330]].map(([at, r]) => {
      const [cx, cz] = at as readonly [number, number];
      return HOUSES.filter((h) => Math.hypot(h.x - cx, h.z - cz) < (r as number));
    });
    for (let i = 0; i < Math.round(60 * dens); i++) {
      const around = homes[i % 5 === 4 ? 1 : 0];
      const h = around[Math.floor(rand() * around.length)];
      const a = rand() * Math.PI * 2;
      const r = Math.max(h.halfX, h.halfZ) + 2.5 + rand() * 6;
      let fort = 0;
      let best = Infinity;
      opts.fortDoors.forEach((d, k) => {
        const dd = Math.hypot(d.x - h.x, d.z - h.z);
        if (dd < best) {
          best = dd;
          fort = k;
        }
      });
      this.town.push(Object.assign(walker(OWN_ROBES, PERSON, 2.05, 3.4), { home: [h.x + Math.cos(a) * r, h.z + Math.sin(a) * r] as [number, number], fort, th: rand(), inside: false }));
    }
    // Diggers along the trench: two in the pit for every carrier on the rim.
    const nd = Math.round(190 * dens);
    for (let i = 0; i < nd; i++) {
      const x = alongTrench((i + rand() * 0.8) / nd, 35);
      const carrier = i % 3 === 2;
      this.diggers.push(Object.assign(walker(OWN_ROBES), { row: x, d: carrier ? 0 : (rand() * 2 - 1) * 1.6, carrier }));
    }
    // Guards along the bank.
    const ng = Math.round(56 * dens);
    for (let i = 0; i < ng; i++) {
      const x = alongTrench((i + 0.5 + (rand() - 0.5) * 0.4) / ng, 30);
      this.guards.push(Object.assign(walker(OWN_ROBES), { row: x }));
    }
    // The camp.
    for (let i = 0; i < Math.round(38 * dens); i++) {
      const x = BELIEVERS_CAMP.center[0] + (rand() * 2 - 1) * BELIEVERS_CAMP.halfX * 0.95;
      const z = BELIEVERS_CAMP.center[1] + (rand() * 2 - 1) * BELIEVERS_CAMP.halfZ * 0.8;
      this.campers.push(Object.assign(walker(OWN_ROBES), { home: [x, z] as [number, number] }));
    }
    // The small group of 33:13.
    for (let i = 0; i < 7; i++) this.leavers.push(walker(OWN_ROBES, PERSON, 2.05, 4.5));
    // Confederates in the camps (around the fires).
    const ne = Math.round(110 * dens);
    for (let i = 0; i < ne; i++) {
      this.enemies.push(Object.assign(walker(ENEMY_ROBES), { fire: i % Math.max(1, opts.enemyFires.length), ang: rand() * Math.PI * 2, th: rand() * 0.8 }));
    }
    // Marching columns: 0 = rider on a horse, 1 = rider on a camel, 2 = on foot.
    const nm = Math.round(120 * dens);
    for (let i = 0; i < nm; i++) {
      const r = rand();
      const kind: 0 | 1 | 2 = r < 0.3 ? 0 : r < 0.55 ? 1 : 2;
      const [shape, tall] = kind === 0 ? [HORSE, 2.6] : kind === 1 ? [CAMEL, 3.3] : [PERSON, 2.05];
      this.marchers.push(Object.assign(walker(ENEMY_ROBES, shape, tall, PACES[kind] * 1.8, kind === 2 ? 3.5 : 2), { kind, ghatafan: i % 2 === 1, phase: rand(), lane: (rand() * 2 - 1) * 4 }));
    }
    // Horsemen probing the trench.
    for (let i = 0; i < 8; i++) this.probers.push(walker(ENEMY_ROBES, HORSE, 2.6, 8, 2));

    this.crowd = new Crowd(opts.solids ?? null, (x, z) => groundHeight(x, z, this.dig));
    this.crowd.add([...this.town, ...this.diggers, ...this.guards, ...this.campers, ...this.leavers, ...this.enemies, ...this.marchers, ...this.probers]);

    // Proxy for picking groups (the clans and the group turning back).
    const pg = new BoxGeometry(0.9, 2.2, 0.9);
    pg.translate(0, 1.1, 0);
    this.geometries.push(pg);
    this.proxy = new InstancedMesh(pg, this.proxyMat, 160);
    this.proxy.instanceMatrix.setUsage(DynamicDrawUsage);
    this.proxy.frustumCulled = false;
    this.object.add(this.proxy);
    this.interactables.push(
      {
        id: 'the-clans',
        targets: [this.proxy],
        maxDistance: 700,
        isAvailable: (env) => (env.approach > 0.02 && env.approach < 0.98) || (env.withdraw > 0.02 && env.withdraw < 0.98) || env.probe > 0.2,
        anchor: (out) => {
          if (!this.clansVisible) return false;
          out.copy(this.clansAnchor);
          return true;
        },
      },
      {
        id: 'turning-back',
        targets: [this.proxy],
        maxDistance: 300,
        isAvailable: (env) => env.leave > 0.02 && env.leave < 0.98,
        anchor: (out) => {
          if (!this.leaveVisible) return false;
          out.copy(this.leaveAnchor);
          return true;
        },
      },
    );
  }

  /** Places everyone where they belong on the next update (after a jump in the story). */
  snap(): void {
    this.forceSnap = true;
  }

  /** How deep a body of radius `r` would reach into somebody there; 0 where it touches no one. */
  against(x: number, z: number, r: number): number {
    return this.crowd.depth(x, z, r);
  }

  /** Whether a ball in the air would touch somebody. */
  touches(x: number, y: number, z: number, r: number): boolean {
    return this.crowd.touches(x, y, z, r);
  }

  private place(pool: Pool, x: number, y: number, z: number, yaw: number, scale: number, fade: number, color: Color | undefined, pitch = 0, bob = 0): void {
    tmpQ.setFromAxisAngle(UP, yaw);
    if (pitch !== 0) tmpQ.multiply(tmpQ2.setFromAxisAngle(AX, pitch));
    tmpM.compose(tmpV.set(x, y + bob, z), tmpQ, tmpS.setScalar(scale));
    pool.push(tmpM, fade, color);
  }

  private proxyAt(x: number, y: number, z: number): void {
    if (this.proxyN >= 160) return;
    tmpM.makeTranslation(x, y, z);
    this.proxy.setMatrixAt(this.proxyN++, tmpM);
  }

  update(ctx: FrameContext): void {
    const { env, dt, time: t } = ctx;
    const snap = this.forceSnap || Math.abs(t - this.lastTime) > 1;
    this.forceSnap = false;
    this.lastTime = t;
    this.dig = env.dig;
    const night = smoothstep(3, -7, env.sunElevation);

    // Where everyone belongs now.
    this.aimTown(env, t, night, dt, snap);
    this.aimDiggers(env, t, dt, snap);
    this.aimGuardsAndCamp(env, t, night, dt, snap);
    this.aimLeavers(env, dt, snap);
    this.aimEnemies(env, t, night, dt, snap);
    this.aimColumns(env, t, dt, snap);
    this.aimProbe(env, t, dt, snap);
    // The visitor, or a camera near the ground, stands in everyone's way like anybody else.
    const { visitor } = this.crowd;
    const eye = ctx.camera.position;
    visitor.x = eye.x;
    visitor.z = eye.z;
    visitor.here = eye.y < groundHeight(eye.x, eye.z, env.dig) + 3.2;
    if (snap) this.crowd.settle();
    else this.crowd.update(dt);
    for (const m of this.crowd.members as Walker[]) m.step += dt * (4 + 3 * Math.min(1, m.walk)) * Math.min(1, m.walk * 1.6);

    for (const p of [this.stand, this.bent, this.baskets, this.tools, this.horses, this.camels, this.horseRiders, this.camelRiders]) p.begin();
    this.proxyN = 0;
    for (const group of [this.town, this.guards, this.campers, this.enemies]) for (const p of group) this.drawPerson(p);
    this.drawDiggers(t);
    this.drawLeavers();
    this.clansVisible = false;
    this.drawColumns();
    this.drawProbe();
    this.updateLookouts(env, t);

    for (const p of [this.stand, this.bent, this.baskets, this.tools, this.horses, this.camels, this.horseRiders, this.camelRiders]) p.end();
    this.proxy.count = this.proxyN;
    this.proxy.instanceMatrix.needsUpdate = true;
    this.proxy.computeBoundingSphere();
  }

  /** Sends somebody to a place, or beside it where something stands there. */
  private send(m: Walker, x: number, z: number, face: number, vis: number, dt: number, snap: boolean): void {
    const { spot } = this;
    spot.x = x;
    spot.z = z;
    const { solids } = this.opts;
    if (solids && vis > 0.02) for (let i = 0; i < 4 && solids.free(spot, m.shape[0][1] + 0.06); i++);
    this.crowd.send(m, spot.x, spot.z, face, vis, dt, snap);
  }

  /** One sits down once one is there, and gets up before one goes. */
  private settle(m: Walker, sit: number, dt: number, snap: boolean): void {
    const aim = snap || this.crowd.arrived(m) ? sit : 0;
    m.sit += (aim - m.sit) * (snap ? 1 : Math.min(1, dt * 2.5));
  }

  private drawPerson(p: Walker): number {
    const y = groundHeight(p.x, p.z, this.dig);
    if (p.here) this.place(this.stand, p.x, y - 0.55 * p.sit, p.z, p.yaw, p.scale * (1 - 0.25 * p.sit), p.fade, p.color, 0, this.bob(p, 0.05));
    return y;
  }

  private bob(p: Walker, high: number): number {
    return Math.abs(Math.sin(p.step)) * high * Math.min(1, p.walk);
  }

  private aimTown(env: Readonly<EnvState>, t: number, night: number, dt: number, snap: boolean): void {
    const doors = this.opts.fortDoors;
    for (const p of this.town) {
      const ph = p.seed * 100 + t * 0.05;
      const x = p.home[0] + Math.sin(ph) * 3;
      const z = p.home[1] + Math.cos(ph * 0.8) * 3;
      let vis = env.life < p.th * 0.9 + 0.05 ? 0 : 1 - night * (p.seed < 0.85 ? 1 : 0.2);
      // Going to shelter in the fortified houses: walk to the door, then go in; and out again afterwards.
      const go = doors.length > 0 && smoothstep(p.th * 0.5, p.th * 0.5 + 0.35, env.shelter) > 0.5;
      const d = doors[p.fort];
      if (!go) p.inside = false;
      else if (snap || !p.here || Math.hypot(p.x - d.x, p.z - d.z) < AT_DOOR) p.inside = true;
      if (p.inside) vis = 0;
      if (go) this.send(p, d.x, d.z, Math.atan2(d.x - p.x, d.z - p.z), vis, dt, snap);
      else this.send(p, x, z, Math.atan2(Math.cos(ph) * 3, -Math.sin(ph * 0.8) * 2.4), vis, dt, snap);
    }
  }

  private aimDiggers(env: Readonly<EnvState>, t: number, dt: number, snap: boolean): void {
    for (const p of this.diggers) {
      const s = trenchSlope(p.row);
      const k = 1 / Math.sqrt(1 + s * s);
      const x0 = p.row + Math.sin(t * 0.15 + p.seed * 30) * 1.5;
      // Facing away from the trench, to the south.
      const south = Math.atan2(-s * k, k);
      let d = p.d;
      let yaw: number;
      if (p.carrier) {
        // Carriers walk from the rim up onto the bank and back with the earth.
        const cyc = (t * 0.11 + p.seed) % 1;
        d = TRENCH.rim + 0.6 + (cyc < 0.5 ? cyc * 2 : 2 - cyc * 2) * 4.2;
        yaw = south + (cyc < 0.5 ? 0 : Math.PI);
      } else {
        // In the pit, facing its north or its south wall.
        yaw = south + (p.seed < 0.5 ? Math.PI : 0) + (p.seed - 0.5) * 0.6;
      }
      this.send(p, x0 - s * k * d, trenchZ(x0) + k * d, yaw, env.diggers, dt, snap);
    }
  }

  private drawDiggers(t: number): void {
    for (const p of this.diggers) {
      if (!p.here) continue;
      const { x, z, yaw, fade } = p;
      if (p.carrier) {
        const y = this.drawPerson(p) + this.bob(p, 0.05);
        // The basket on the shoulder.
        tmpQ.setFromAxisAngle(UP, yaw);
        tmpM.compose(tmpV.set(x + Math.cos(yaw) * 0.18, y + 1.5 * p.scale, z - Math.sin(yaw) * 0.18), tmpQ, tmpS.set(0.9, 0.9, 0.9));
        this.baskets.push(tmpM, fade);
        continue;
      }
      // Bent over, swinging a tool.
      const y = groundHeight(x, z, this.dig);
      const swing = Math.sin(t * (3.2 + p.seed) + p.seed * 50);
      this.place(this.bent, x, y, z, yaw, p.scale, fade, p.color, 0.08 + swing * 0.12);
      // The tool, held in front and moving with the swing.
      tmpQ.setFromAxisAngle(UP, yaw).multiply(tmpQ2.setFromAxisAngle(AX, 1.0 + swing * 0.55));
      tmpM2.compose(tmpV.set(x + Math.sin(yaw) * 0.55, y + 0.85, z + Math.cos(yaw) * 0.55), tmpQ, tmpS.setScalar(1));
      this.tools.push(tmpM2, fade);
      // A basket waiting beside every other digger.
      if (p.seed < 0.5) {
        tmpM.compose(tmpV.set(x - Math.cos(yaw) * 0.7, y, z + Math.sin(yaw) * 0.7), tmpQ.setFromAxisAngle(UP, p.seed * 10), tmpS.setScalar(1));
        this.baskets.push(tmpM, fade);
      }
    }
  }

  private aimGuardsAndCamp(env: Readonly<EnvState>, t: number, night: number, dt: number, snap: boolean): void {
    for (const p of this.guards) {
      const s = trenchSlope(p.row);
      const k = 1 / Math.sqrt(1 + s * s);
      // On the bank crest by day; some sit by a fire behind it at night.
      const sit = night > 0.5 && p.seed < 0.45;
      const d = sit ? TRENCH.bankOut + 3 + p.seed * 2 : TRENCH.bankIn + 2.2 + p.seed * 1.5;
      // Whoever sits does not move about.
      const x = p.row + Math.sin((sit ? 0 : t * 0.05) + p.seed * 20) * 1.2 - s * k * d;
      // Facing north across the trench, turning a little now and then.
      const yaw = Math.PI + Math.atan2(-s * k, k) + Math.sin(t * 0.21 + p.seed * 11) * (sit ? 0.1 : 0.5);
      this.send(p, x, trenchZ(p.row) + k * d, yaw, env.guards, dt, snap);
      this.settle(p, sit ? 1 : 0, dt, snap);
    }
    const n = env.camp > 0.05 ? Math.round(this.campers.length * env.camp) : 0;
    this.campers.forEach((p, i) => {
      const sit = night > 0.5 && p.seed < 0.6;
      const w = sit ? 0 : t;
      const x = p.home[0] + Math.sin(w * 0.04 + p.seed * 40) * 2.5;
      const z = Math.max(p.home[1] + Math.cos(w * 0.035 + p.seed * 25) * 1.5, trenchZ(x) + TRENCH.bankOut + 2);
      const yaw = Math.atan2(Math.cos(w * 0.04 + p.seed * 40), -Math.sin(w * 0.035 + p.seed * 25));
      this.send(p, x, z, yaw, i < n ? 1 : 0, dt, snap);
      this.settle(p, sit ? 1 : 0, dt, snap);
    });
  }

  private aimLeavers(env: Readonly<EnvState>, dt: number, snap: boolean): void {
    const k = env.leave;
    const L = LEAVE_ROUTE.length;
    const vis = k <= 0.005 || k >= 0.995 ? 0 : smoothstep(0, 0.04, k) * (1 - smoothstep(0.9, 0.99, k));
    this.leavers.forEach((p, i) => {
      // They set off from a small group, two and two.
      const d = k * L - Math.floor(i / 2) * 2.4 - (i % 2) * 0.6;
      const yaw = LEAVE_ROUTE.at(Math.max(0, d), this.xz);
      const back = Math.min(0, d) * 0.5;
      const side = (i % 2 === 0 ? 1 : -1) * 0.6;
      this.send(p, this.xz[0] + Math.sin(yaw) * back + Math.cos(yaw) * side, this.xz[1] + Math.cos(yaw) * back - Math.sin(yaw) * side, yaw, vis, dt, snap);
    });
  }

  private drawLeavers(): void {
    let cx = 0;
    let cz = 0;
    let cn = 0;
    for (const p of this.leavers) {
      if (!p.here) continue;
      this.proxyAt(p.x, this.drawPerson(p), p.z);
      cx += p.x;
      cz += p.z;
      cn++;
    }
    this.leaveVisible = cn > 0;
    if (cn) this.leaveAnchor.set(cx / cn, groundHeight(cx / cn, cz / cn, this.dig) + 3.4, cz / cn);
  }

  private aimEnemies(env: Readonly<EnvState>, t: number, night: number, dt: number, snap: boolean): void {
    const fires = this.opts.enemyFires;
    if (!fires.length) return;
    for (const p of this.enemies) {
      const here = env.camps >= 0.05 && env.camps >= p.th + 0.1;
      // They leave the camp with the columns.
      const leave = smoothstep(p.th * 0.9, p.th * 0.9 + 0.1, env.withdraw);
      const f = fires[p.fire];
      // Around the fires; in the storm they crowd closer and turn their backs to the wind.
      const r = 3 + p.seed * 4 * (1 - env.wind * 0.5);
      const sit = night > 0.5 && env.wind < 0.4 && p.seed < 0.6;
      const a = p.ang + Math.sin((sit ? 0 : t * 0.03) + p.seed * 9) * 0.3;
      const x = f.x + Math.cos(a) * r;
      const z = f.z + Math.sin(a) * r;
      const yaw = env.wind > 0.3 ? -Math.PI / 2 + (p.seed - 0.5) * 0.6 : Math.atan2(f.x - x, f.z - z);
      this.send(p, x, z, yaw, here ? 1 - leave : 0, dt, snap);
      this.settle(p, sit ? 1 : env.wind > 0.5 ? 0.45 : 0, dt, snap);
    }
  }

  private aimColumns(env: Readonly<EnvState>, t: number, dt: number, snap: boolean): void {
    const arriving = env.approach > 0.005 && env.approach < 0.995;
    const leaving = env.withdraw > 0.005 && env.withdraw < 0.995;
    // The stream is busiest in the middle of each phase.
    const phase = arriving ? env.approach : env.withdraw;
    const density = arriving || leaving ? Math.sin(Math.PI * phase) : 0;
    const Ls = 520;
    for (const p of this.marchers) {
      const route: PathXZ = p.ghatafan ? GHATAFAN_ROUTE : QURAYSH_ROUTE;
      const L = route.length;
      const s = (((p.phase + (t * PACES[p.kind]) / Ls) % 1) + 1) % 1;
      let yaw = route.at(leaving ? L - s * Ls : L - Ls + s * Ls, this.xz);
      if (leaving) yaw += Math.PI;
      // Fade in at the far end (in the haze) and out as they reach the camp.
      const vis = p.seed > density * 1.1 ? 0 : smoothstep(0, 0.08, s) * (1 - smoothstep(0.9, 1, s));
      this.send(p, this.xz[0] + Math.cos(yaw) * p.lane, this.xz[1] - Math.sin(yaw) * p.lane, yaw, vis, dt, snap);
    }
  }

  private drawColumns(): void {
    let cx = 0;
    let cz = 0;
    let cn = 0;
    this.marchers.forEach((p, i) => {
      if (!p.here) return;
      const y = p.kind === 2 ? this.drawPerson(p) : this.drawRider(p, p.kind, p.kind === 0 ? HORSE_TINTS[i % HORSE_TINTS.length] : CAMEL_TINT);
      if (i % 3 === 0) this.proxyAt(p.x, y, p.z);
      if (p.fade > 0.5 && i % 4 === 0) {
        cx += p.x;
        cz += p.z;
        cn++;
      }
    });
    if (cn) {
      this.clansAnchor.set(cx / cn, groundHeight(cx / cn, cz / cn, this.dig) + 5, cz / cn);
      this.clansVisible = true;
    }
  }

  private drawRider(p: Walker, kind: 0 | 1, coat: Color): number {
    const y = groundHeight(p.x, p.z, this.dig);
    const bob = this.bob(p, 0.08);
    this.place(kind === 0 ? this.horses : this.camels, p.x, y, p.z, p.yaw, 1, p.fade, coat, 0, bob * 0.5);
    this.place(kind === 0 ? this.horseRiders : this.camelRiders, p.x, y, p.z, p.yaw, 1, p.fade, p.color, 0, bob);
    return y;
  }

  private aimProbe(env: Readonly<EnvState>, t: number, dt: number, snap: boolean): void {
    const span = PROBE_LINE.x1 - PROBE_LINE.x0;
    this.probers.forEach((p, i) => {
      // Back and forth along the far side, in two small groups.
      const w = t * 0.012 * (i < 4 ? 1 : -1.1) + (i < 4 ? 0 : 2.1);
      const u = 0.5 + 0.5 * Math.sin(w + (i % 4) * 0.004);
      const x0 = PROBE_LINE.x0 + u * span + (i % 4) * 3.5;
      const s = trenchSlope(x0);
      const k = 1 / Math.sqrt(1 + s * s);
      const d = PROBE_LINE.offset - (i % 2) * 3;
      const yaw = Math.atan2(1, s) + (Math.cos(w) * (i < 4 ? 1 : -1) < 0 ? Math.PI : 0);
      this.send(p, x0 - s * k * d, trenchZ(x0) + k * d, yaw, env.probe, dt, snap);
    });
  }

  private drawProbe(): void {
    this.probers.forEach((p, i) => {
      if (!p.here) return;
      const y = this.drawRider(p, 0, HORSE_TINTS[i % HORSE_TINTS.length]);
      this.proxyAt(p.x, y, p.z);
      if (i === 0) {
        this.clansAnchor.set(p.x, y + 4.5, p.z);
        this.clansVisible = true;
      }
    });
  }

  private updateLookouts(env: Readonly<EnvState>, t: number): void {
    const vis = env.strongholds * (1 - smoothstep(0, 0.5, env.strongholdsOpen));
    if (vis < 0.02) return;
    this.opts.lookouts.forEach((v, i) => {
      const yaw = Math.sin(t * 0.1 + i) * 1.2 + i;
      this.place(this.stand, v.x, v.y, v.z, yaw, 0.97, vis, LOOKOUT_TINT);
    });
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.mat.dispose();
    this.plainMat.dispose();
    this.proxyMat.dispose();
    for (const p of [this.stand, this.bent, this.baskets, this.tools, this.horses, this.camels, this.horseRiders, this.camelRiders]) p.mesh.dispose();
    this.proxy.dispose();
    this.object.clear();
  }
}

const HORSE_TINTS = [0x5a3b28, 0x7a5236, 0x3b2a20, 0x8f7158].map((h) => new Color().setHex(h));
const CAMEL_TINT = new Color().setHex(0xb08d63);
const LOOKOUT_TINT = new Color().setHex(0x7d6e5c);

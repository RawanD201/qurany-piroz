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
 * Positions are pure functions of the environment and the clock.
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
import {
  BELIEVERS_CAMP,
  GHATAFAN_ROUTE,
  HOUSES,
  LEAVE_ROUTE,
  PROBE_LINE,
  QURAYSH_ROUTE,
  TRENCH,
  trenchSlope,
  trenchZ,
} from './layout';
import { groundHeight, terrainHeight } from './terrainHeight';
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
}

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

interface Walker {
  seed: number;
  color: Color;
  scale: number;
}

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
  private readonly town: Array<Walker & { home: [number, number]; fort: number; th: number }> = [];
  private readonly diggers: Array<Walker & { x: number; d: number; carrier: boolean }> = [];
  private readonly guards: Array<Walker & { x: number; fire: number }> = [];
  private readonly campers: Array<Walker & { x: number; z: number }> = [];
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

    const walker = (robes: readonly number[]): Walker => ({
      seed: rand(),
      color: new Color().setHex(robes[Math.floor(rand() * robes.length)]).multiplyScalar(0.88 + rand() * 0.2),
      scale: 0.93 + rand() * 0.12,
    });

    // Townspeople.
    for (let i = 0; i < Math.round(46 * dens); i++) {
      const h = HOUSES[Math.floor(rand() * HOUSES.length)];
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
      this.town.push({ ...walker(OWN_ROBES), home: [h.x + Math.cos(a) * r, h.z + Math.sin(a) * r], fort, th: rand() });
    }
    // Diggers along the trench: two in the pit for every carrier on the rim.
    const nd = Math.round(150 * dens);
    for (let i = 0; i < nd; i++) {
      const x = TRENCH.x0 + 35 + ((i + rand() * 0.8) / nd) * (TRENCH.x1 - TRENCH.x0 - 70);
      const carrier = i % 3 === 2;
      this.diggers.push({ ...walker(OWN_ROBES), x, d: carrier ? 0 : (rand() * 2 - 1) * 1.6, carrier });
    }
    // Guards along the bank.
    const ng = Math.round(44 * dens);
    for (let i = 0; i < ng; i++) {
      const x = TRENCH.x0 + 30 + ((i + 0.5 + (rand() - 0.5) * 0.4) / ng) * (TRENCH.x1 - TRENCH.x0 - 60);
      this.guards.push({ ...walker(OWN_ROBES), x, fire: -1 });
    }
    // The camp.
    for (let i = 0; i < Math.round(38 * dens); i++) {
      const x = BELIEVERS_CAMP.center[0] + (rand() * 2 - 1) * BELIEVERS_CAMP.halfX * 0.95;
      const z = BELIEVERS_CAMP.center[1] + (rand() * 2 - 1) * BELIEVERS_CAMP.halfZ * 0.8;
      this.campers.push({ ...walker(OWN_ROBES), x, z });
    }
    // The small group of 33:13.
    for (let i = 0; i < 7; i++) this.leavers.push(walker(OWN_ROBES));
    // Confederates in the camps (around the fires).
    const ne = Math.round(110 * dens);
    for (let i = 0; i < ne; i++) {
      this.enemies.push({ ...walker(ENEMY_ROBES), fire: i % Math.max(1, opts.enemyFires.length), ang: rand() * Math.PI * 2, th: rand() * 0.8 });
    }
    // Marching columns: 0 = rider on a horse, 1 = rider on a camel, 2 = on foot.
    const nm = Math.round(120 * dens);
    for (let i = 0; i < nm; i++) {
      const r = rand();
      const kind: 0 | 1 | 2 = r < 0.3 ? 0 : r < 0.55 ? 1 : 2;
      this.marchers.push({ ...walker(ENEMY_ROBES), kind, ghatafan: i % 2 === 1, phase: rand(), lane: (rand() * 2 - 1) * 4 });
    }
    // Horsemen probing the trench.
    for (let i = 0; i < 8; i++) this.probers.push(walker(ENEMY_ROBES));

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

  /** Re-place everyone at once after a jump in the story (positions are pure functions; nothing to reset). */
  snap(): void {
    // Nothing is integrated over time.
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
    const env = ctx.env;
    const t = ctx.time;
    for (const p of [this.stand, this.bent, this.baskets, this.tools, this.horses, this.camels, this.horseRiders, this.camelRiders]) p.begin();
    this.proxyN = 0;
    const night = smoothstep(3, -7, env.sunElevation);

    this.updateTown(env, t, night);
    this.updateDiggers(env, t);
    this.updateGuardsAndCamp(env, t, night);
    this.updateLeavers(env);
    this.updateEnemies(env, t, night);
    this.updateColumns(env, t);
    this.updateProbe(env, t);
    this.updateLookouts(env, t);

    for (const p of [this.stand, this.bent, this.baskets, this.tools, this.horses, this.camels, this.horseRiders, this.camelRiders]) p.end();
    this.proxy.count = this.proxyN;
    this.proxy.instanceMatrix.needsUpdate = true;
    this.proxy.computeBoundingSphere();
  }

  private updateTown(env: Readonly<EnvState>, t: number, night: number): void {
    const doors = this.opts.fortDoors;
    for (const p of this.town) {
      if (env.life < p.th * 0.9 + 0.05) continue;
      const ph = p.seed * 100 + t * 0.05;
      let x = p.home[0] + Math.sin(ph) * 3;
      let z = p.home[1] + Math.cos(ph * 0.8) * 3;
      let fade = 1 - night * (p.seed < 0.85 ? 1 : 0.2);
      // Going to shelter in the fortified houses: walk to the door, then go in.
      const go = smoothstep(p.th * 0.5, p.th * 0.5 + 0.35, env.shelter);
      if (go > 0 && doors.length) {
        const d = doors[p.fort];
        x += (d.x - x) * go;
        z += (d.z - z) * go;
        fade *= 1 - smoothstep(0.85, 1, go);
      }
      const dx = Math.cos(ph) * 3;
      const dz = -Math.sin(ph * 0.8) * 3 * 0.8;
      const yaw = go > 0.02 && go < 0.98 ? Math.atan2(doors[p.fort].x - x, doors[p.fort].z - z) : Math.atan2(dx, dz);
      const bob = Math.abs(Math.sin(t * 7 + p.seed * 20)) * 0.04;
      this.place(this.stand, x, terrainHeight(x, z), z, yaw, p.scale, fade, p.color, 0, bob);
    }
  }

  private updateDiggers(env: Readonly<EnvState>, t: number): void {
    const vis = env.diggers;
    if (vis < 0.02) return;
    for (const p of this.diggers) {
      const s = trenchSlope(p.x);
      const k = 1 / Math.sqrt(1 + s * s);
      const along = Math.sin(t * 0.15 + p.seed * 30) * 1.5;
      const x0 = p.x + along;
      if (p.carrier) {
        // Carriers walk from the rim up onto the bank and back with the earth.
        const cyc = (t * 0.11 + p.seed) % 1;
        const u = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
        const d = TRENCH.rim + 0.6 + u * 4.2;
        const x = x0 - s * k * d;
        const z = trenchZ(x0) + k * d;
        const y = groundHeight(x, z, env.dig);
        const yaw = Math.atan2(-s * k, k) + (cyc < 0.5 ? 0 : Math.PI);
        const bob = Math.abs(Math.sin(t * 7.5 + p.seed * 9)) * 0.05;
        this.place(this.stand, x, y, z, yaw, p.scale, vis, p.color, 0, bob);
        // The basket on the shoulder.
        tmpQ.setFromAxisAngle(UP, yaw);
        tmpM.compose(tmpV.set(x + Math.cos(yaw) * 0.18, y + bob + 1.5 * p.scale, z - Math.sin(yaw) * 0.18), tmpQ, tmpS.set(0.9, 0.9, 0.9));
        this.baskets.push(tmpM, vis);
        continue;
      }
      // In the pit: bent over, swinging a tool.
      const x = x0 - s * k * p.d;
      const z = trenchZ(x0) + k * p.d;
      const y = groundHeight(x, z, env.dig);
      // Facing the north or the south wall of the pit.
      const yawSouth = Math.atan2(-s * k, k);
      const yaw = yawSouth + (p.seed < 0.5 ? Math.PI : 0) + (p.seed - 0.5) * 0.6;
      const swing = Math.sin(t * (3.2 + p.seed) + p.seed * 50);
      const pitch = 0.08 + swing * 0.12;
      this.place(this.bent, x, y, z, yaw, p.scale, vis, p.color, pitch);
      // The tool, held in front and moving with the swing.
      tmpQ.setFromAxisAngle(UP, yaw).multiply(tmpQ2.setFromAxisAngle(AX, 1.0 + swing * 0.55));
      tmpM2.compose(tmpV.set(x + Math.sin(yaw) * 0.55, y + 0.85, z + Math.cos(yaw) * 0.55), tmpQ, tmpS.setScalar(1));
      this.tools.push(tmpM2, vis);
      // A basket waiting beside every other digger.
      if (p.seed < 0.5) {
        tmpM.compose(tmpV.set(x - Math.cos(yaw) * 0.7, y, z + Math.sin(yaw) * 0.7), tmpQ.setFromAxisAngle(UP, p.seed * 10), tmpS.setScalar(1));
        this.baskets.push(tmpM, vis);
      }
    }
  }

  private updateGuardsAndCamp(env: Readonly<EnvState>, t: number, night: number): void {
    if (env.guards > 0.02) {
      for (const p of this.guards) {
        const s = trenchSlope(p.x);
        const k = 1 / Math.sqrt(1 + s * s);
        // On the bank crest by day; some sit by a fire behind it at night.
        const sit = night > 0.5 && p.seed < 0.45;
        const d = sit ? TRENCH.bankOut + 3 + p.seed * 2 : TRENCH.bankIn + 2.2 + p.seed * 1.5;
        const x = p.x + Math.sin(t * 0.05 + p.seed * 20) * 1.2 - s * k * d;
        const z = trenchZ(p.x) + k * d;
        const y = groundHeight(x, z, env.dig);
        // Facing north across the trench, turning a little now and then.
        const yaw = Math.PI + Math.atan2(-s * k, k) + Math.sin(t * 0.21 + p.seed * 11) * 0.5;
        this.place(this.stand, x, y - (sit ? 0.55 : 0), z, yaw, p.scale * (sit ? 0.75 : 1), env.guards, p.color);
      }
    }
    if (env.camp > 0.05) {
      const n = Math.round(this.campers.length * env.camp);
      for (let i = 0; i < n; i++) {
        const p = this.campers[i];
        const x = p.x + Math.sin(t * 0.04 + p.seed * 40) * 2.5;
        const z = p.z + Math.cos(t * 0.035 + p.seed * 25) * 1.5;
        if (z < trenchZ(x) + TRENCH.bankOut + 2) continue;
        const yaw = Math.atan2(Math.cos(t * 0.04 + p.seed * 40), -Math.sin(t * 0.035 + p.seed * 25));
        const sit = night > 0.5 && p.seed < 0.6;
        this.place(this.stand, x, terrainHeight(x, z) - (sit ? 0.55 : 0), z, yaw, p.scale * (sit ? 0.75 : 1), 1, p.color);
      }
    }
  }

  private updateLeavers(env: Readonly<EnvState>): void {
    this.leaveVisible = false;
    const k = env.leave;
    if (k <= 0.005 || k >= 0.995) return;
    const L = LEAVE_ROUTE.length;
    let cx = 0;
    let cz = 0;
    let cn = 0;
    this.leavers.forEach((p, i) => {
      const d = Math.max(0, k * L - Math.floor(i / 2) * 2.4 - (i % 2) * 0.6);
      const yaw = LEAVE_ROUTE.at(d, this.xz);
      const side = (i % 2 === 0 ? 1 : -1) * 0.6;
      const x = this.xz[0] + Math.cos(yaw) * side;
      const z = this.xz[1] - Math.sin(yaw) * side;
      const fade = smoothstep(0, 0.04, k) * (1 - smoothstep(0.9, 0.99, k));
      const y = terrainHeight(x, z);
      const bob = Math.abs(Math.sin(k * 900 + i)) * 0.05;
      this.place(this.stand, x, y, z, yaw, p.scale, fade, p.color, 0, bob);
      this.proxyAt(x, y, z);
      cx += x;
      cz += z;
      cn++;
    });
    if (cn) {
      this.leaveAnchor.set(cx / cn, terrainHeight(cx / cn, cz / cn) + 3.4, cz / cn);
      this.leaveVisible = true;
    }
  }

  private updateEnemies(env: Readonly<EnvState>, t: number, night: number): void {
    const fires = this.opts.enemyFires;
    if (env.camps < 0.05 || !fires.length) return;
    for (const p of this.enemies) {
      if (env.camps < p.th + 0.1) continue;
      // They leave the camp with the columns.
      const leave = smoothstep(p.th * 0.9, p.th * 0.9 + 0.1, env.withdraw);
      if (leave >= 1) continue;
      const f = fires[p.fire];
      // Around the fires; in the storm they crowd closer and turn their backs to the wind.
      const r = 3 + (p.seed * 4) * (1 - env.wind * 0.5);
      const a = p.ang + Math.sin(t * 0.03 + p.seed * 9) * 0.3;
      const x = f.x + Math.cos(a) * r;
      const z = f.z + Math.sin(a) * r;
      const faceFire = Math.atan2(f.x - x, f.z - z);
      const yaw = env.wind > 0.3 ? -Math.PI / 2 + (p.seed - 0.5) * 0.6 : faceFire;
      const sit = night > 0.5 && env.wind < 0.4 && p.seed < 0.6;
      const crouch = env.wind > 0.5 ? 0.25 : 0;
      this.place(this.stand, x, terrainHeight(x, z) - (sit ? 0.55 : crouch), z, yaw, p.scale * (sit ? 0.75 : 1), 1 - leave, p.color);
    }
  }

  private updateColumns(env: Readonly<EnvState>, t: number): void {
    this.clansVisible = false;
    const arriving = env.approach > 0.005 && env.approach < 0.995;
    const leaving = env.withdraw > 0.005 && env.withdraw < 0.995;
    if (!arriving && !leaving) return;
    // The stream is busiest in the middle of each phase.
    const phase = arriving ? env.approach : env.withdraw;
    const density = Math.sin(Math.PI * phase);
    const Ls = 520;
    let cx = 0;
    let cz = 0;
    let cn = 0;
    this.marchers.forEach((p, i) => {
      if (p.seed > density * 1.1) return;
      const route: PathXZ = p.ghatafan ? GHATAFAN_ROUTE : QURAYSH_ROUTE;
      const L = route.length;
      const speed = p.kind === 2 ? 1.4 : p.kind === 0 ? 2.6 : 1.9;
      const s = (((p.phase + (t * speed) / Ls) % 1) + 1) % 1;
      const dist = arriving ? L - Ls + s * Ls : L - s * Ls;
      let yaw = route.at(dist, this.xz);
      if (!arriving) yaw += Math.PI;
      const x = this.xz[0] + Math.cos(yaw) * p.lane;
      const z = this.xz[1] - Math.sin(yaw) * p.lane;
      // Fade in at the far end (in the haze) and out as they reach the camp.
      const fade = smoothstep(0, 0.08, s) * (1 - smoothstep(0.9, 1, s));
      const y = terrainHeight(x, z);
      const gait = t * (p.kind === 2 ? 7 : 5.5) + p.seed * 30;
      const bob = Math.abs(Math.sin(gait)) * (p.kind === 2 ? 0.05 : 0.08);
      if (p.kind === 2) {
        this.place(this.stand, x, y, z, yaw, p.scale, fade, p.color, 0, bob);
      } else {
        const animal = p.kind === 0 ? this.horses : this.camels;
        const rider = p.kind === 0 ? this.horseRiders : this.camelRiders;
        const coat = p.kind === 0 ? undefined : CAMEL_TINT;
        this.place(animal, x, y, z, yaw, 1, fade, coat ?? HORSE_TINTS[i % HORSE_TINTS.length], 0, bob * 0.5);
        this.place(rider, x, y, z, yaw, 1, fade, p.color, 0, bob);
      }
      if (i % 3 === 0) this.proxyAt(x, y, z);
      if (fade > 0.5 && i % 4 === 0) {
        cx += x;
        cz += z;
        cn++;
      }
    });
    if (cn) {
      this.clansAnchor.set(cx / cn, terrainHeight(cx / cn, cz / cn) + 5, cz / cn);
      this.clansVisible = true;
    }
  }

  private updateProbe(env: Readonly<EnvState>, t: number): void {
    if (env.probe < 0.02) return;
    const span = PROBE_LINE.x1 - PROBE_LINE.x0;
    this.probers.forEach((p, i) => {
      // Back and forth along the far side, in two small groups.
      const u = 0.5 + 0.5 * Math.sin(t * 0.012 * (i < 4 ? 1 : -1.1) + (i < 4 ? 0 : 2.1) + (i % 4) * 0.004);
      const x0 = PROBE_LINE.x0 + u * span + (i % 4) * 3.5;
      const s = trenchSlope(x0);
      const k = 1 / Math.sqrt(1 + s * s);
      const d = PROBE_LINE.offset - (i % 2) * 3;
      const x = x0 - s * k * d;
      const z = trenchZ(x0) + k * d;
      const dir = Math.cos(t * 0.012 * (i < 4 ? 1 : -1.1) + (i < 4 ? 0 : 2.1));
      const yaw = Math.atan2(1, s) + (dir * (i < 4 ? 1 : -1) < 0 ? Math.PI : 0);
      const y = terrainHeight(x, z);
      const bob = Math.abs(Math.sin(t * 5.5 + i)) * 0.07;
      this.place(this.horses, x, y, z, yaw, 1, env.probe, HORSE_TINTS[i % HORSE_TINTS.length], 0, bob * 0.5);
      this.place(this.horseRiders, x, y, z, yaw, 1, env.probe, p.color, 0, bob);
      this.proxyAt(x, y, z);
      if (i === 0) {
        this.clansAnchor.set(x, y + 4.5, z);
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

/**
 * The two forces (see docs/CONTENT-POLICY.md → depiction):
 *   - the believers' column coming down the road from Medina (env.march),
 *     their camp, their rest in the night (env.rest, 8:11 "slumber"),
 *   - the Meccan column coming up from the south (env.qMarch), its camp behind
 *     the dune and its fires (env.fires),
 *   - both drawn up in lines on the morning of the battle (env.ranks), moving
 *     toward each other (env.advance), the encounter seen only from a distance
 *     as milling ranks under dust (env.clash), the Meccan force withdrawing
 *     south over the dune and out of sight (env.rout, 3:127),
 *   - the believers gathering at the wells and the camp afterwards (env.gather).
 * Everyone is a faceless, robed silhouette; no one is identified, no blow is
 * shown, no one falls and no injury or body is ever shown. The Prophet is not
 * depicted (a symbolic light marks his presence — see world/Effects.ts).
 *
 * Fewer figures are drawn than historical reports give (performance); the
 * ratio follows the reports (about one to three: Sahih Muslim 1763).
 *
 * Where everyone belongs is a pure function of the environment and the clock, so
 * guided playback, free exploration and chapter jumps agree. How they get there is
 * up to the crowd (controls/solid/crowd.ts): round tents, wells and one another.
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
import { lerp, mulberry32, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { BASIN, COLUMNS, FAR_CAMP, FIRES, LINES, MECCA_ROAD, MEDINA_ROAD, NEAR_CAMP, ROUT_ROUTE, TENTS, WELLS, columnHead } from './layout';
import { terrainHeight } from './terrainHeight';
import { buildBannerCloth, buildBannerPole, buildHelmet, buildPerson, buildRider, buildShield, buildSpear } from './figures';
import { GAIT_VERTEX, MOUNT_KINDS } from './animals/builder';
import type { Shape } from '../controls/solid/bodies';
import { Crowd, member, spread, type Member, type Place } from '../controls/solid/crowd';
import type { Solids } from '../controls/solid/solids';

export interface ArmiesOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** What stands in everyone's way. */
  solids?: Solids;
}

/** Full figure counts (scaled by quality.crowdDensity). */
export const FULL_COUNTS = { believers: 120, quraysh: 360 } as const;

/** Distance a Meccan figure has fled from its rank before it passes out of sight behind the dune. */
const ROUT_FADE = 300;
/** Distance fled at env.rout = 1 (times the figure's speed factor, ≥ 0.75), well past ROUT_FADE. */
const ROUT_LENGTH = 520;

const BELIEVER_ROBES = [0xd9cfbb, 0xc6b79d, 0xa69277, 0x8c7458, 0xe3dac7, 0x6f5b46, 0xbfae8f, 0x96826a];
const QURAYSH_ROBES = [0x7b3c2b, 0x5b4737, 0x8d6b3f, 0x403b47, 0x6c3030, 0x9b7c56, 0x4c4b46, 0x302b29, 0x6e5a41, 0x585450];

/** The room each takes up; a person's is wide enough for the sleeves and a shield. */
const PERSON: Shape = [[0, 0.34]];
const LYING: Shape = [[0.2, 0.3], [0.6, 0.3], [1, 0.3], [1.4, 0.27], [1.66, 0.2]];
const HORSE: Shape = [[-0.64, 0.36], [0, 0.38], [0.6, 0.34], [1.2, 0.25]];
const CAMEL: Shape = [[-0.6, 0.42], [0, 0.44], [0.6, 0.38], [1.2, 0.26], [1.8, 0.24]];
/** Between two horses, or two camels, one behind the other (m). */
const FILE = 3.4;

type XZ = [number, number];

interface Fig extends Member {
  side: 0 | 1;
  k: number;
  /** Column slot (pair/triple index and lateral offset). */
  slot: number;
  lateral: number;
  /** Rank position before the advance; row 0 is the front. */
  rx: number;
  rz: number;
  row: number;
  camp: XZ;
  campYaw: number;
  /** Night: position, and 0 stand / 1 lie / 2 sit. */
  night: XZ;
  nightPose: 0 | 1 | 2;
  nightYaw: number;
  gather: XZ;
  /** Speed factor when the Meccan force withdraws. */
  flee: number;
  scale: number;
  phase: number;
  spear: boolean;
  shield: boolean;
  helmet: boolean;
  banner: number;
  // animated state
  y: number;
  step: number;
  lie: number;
  sit: number;
}

interface Mount extends Member {
  side: 0 | 1;
  kind: 'camel' | 'horse';
  j: number;
  slot: number;
  lateral: number;
  camp: XZ;
  campYaw: number;
  /** Horses only: a flank position in the lines. */
  rank: XZ | null;
  rider: boolean;
  flee: number;
  phase: number;
  couch: number;
  riding: number;
}

const tmpM = new Matrix4();
const tmpM2 = new Matrix4();
const tmpQ = new Quaternion();
const tmpQ2 = new Quaternion();
const tmpV = new Vector3();
const tmpS = new Vector3();
const UP = new Vector3(0, 1, 0);
const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Z = new Vector3(0, 0, 1);
const ZERO = new Matrix4().makeScale(0, 0, 0);

function nearTent(x: number, z: number, pad: number): boolean {
  for (const t of TENTS) {
    if (Math.abs(x - t.x) < t.halfX + pad && Math.abs(z - t.z) < t.halfZ + pad + 1) return true;
  }
  return false;
}

export class Armies implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[];
  readonly counts: { believers: number; quraysh: number; horses: number; camels: number };

  private readonly figs: Fig[] = [];
  private readonly mounts: Mount[] = [];
  private readonly nB: number;
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Array<MeshStandardMaterial | MeshBasicMaterial> = [];
  private readonly body: InstancedMesh;
  private readonly fadeAttr: InstancedBufferAttribute;
  private readonly spears: InstancedMesh;
  private readonly shields: InstancedMesh;
  private readonly helmets: InstancedMesh;
  private readonly poles: InstancedMesh;
  private readonly cloths: InstancedMesh;
  private readonly riders: InstancedMesh;
  private readonly riderFade: InstancedBufferAttribute;
  private readonly camels: InstancedMesh;
  private readonly horses: InstancedMesh;
  private readonly camelFade: InstancedBufferAttribute;
  private readonly camelGait: InstancedBufferAttribute;
  private readonly horseFade: InstancedBufferAttribute;
  private readonly horseGait: InstancedBufferAttribute;
  private readonly proxyB: InstancedMesh;
  private readonly proxyQ: InstancedMesh;
  private readonly bannerHolders: number[] = [];
  private readonly centroidB = new Vector3();
  private readonly centroidQ = new Vector3();
  private visibleB = 0;
  private visibleQ = 0;
  private lastTime = 0;
  private forceSnap = true;
  private readonly crowd: Crowd;
  /** Column slot spacing (m) on each side, so that a column is equally long at every quality level. */
  private readonly slotGap: [number, number];
  private readonly colLen: [number, number];
  private readonly xz: XZ = [0, 0];

  constructor(opts: ArmiesOptions) {
    this.object.name = 'armies';
    const q = opts.quality;
    const rand = mulberry32(624);
    const nB = Math.max(48, Math.round(FULL_COUNTS.believers * q.crowdDensity));
    const nQ = nB * 3;
    this.nB = nB;
    const nHorseQ = Math.max(12, Math.round(30 * q.crowdDensity));
    const nCamelQ = Math.max(12, Math.round(30 * q.crowdDensity));
    const nCamelB = Math.max(8, Math.round(16 * q.crowdDensity));
    this.counts = { believers: nB, quraysh: nQ, horses: nHorseQ + 2, camels: nCamelQ + nCamelB };

    // ---- People ----------------------------------------------------------------
    const near = LINES.near;
    const far = LINES.far;
    const perRowB = Math.ceil(nB / near.rows);
    const perRowQ = Math.ceil(nQ / far.rows);
    const wellMain = WELLS.find((w) => w.main)!;
    for (let side = 0 as 0 | 1; side <= 1; side = (side + 1) as 0 | 1) {
      const n = side === 0 ? nB : nQ;
      for (let k = 0; k < n; k++) {
        const per = side === 0 ? perRowB : perRowQ;
        const L = side === 0 ? near : far;
        const row = Math.floor(k / per);
        const col = k % per;
        const jx = (rand() - 0.5) * 0.35;
        const jz = (rand() - 0.5) * 0.35;
        const rx = L.center[0] + (col - (per - 1) / 2) * L.spacing + jx;
        const rz = L.center[1] + (side === 0 ? -row : row) * L.rowGap + jz;
        // Camp spot.
        let camp: XZ;
        let tries = 0;
        do {
          if (side === 0) {
            const a = rand() * Math.PI * 2;
            const r = 6 + Math.sqrt(rand()) * NEAR_CAMP.radius * 0.85;
            camp = [NEAR_CAMP.center[0] + Math.cos(a) * r, NEAR_CAMP.center[1] + Math.sin(a) * r * 0.75];
          } else {
            const a = rand() * Math.PI * 2;
            const r = 8 + Math.sqrt(rand()) * FAR_CAMP.radius;
            camp = [FAR_CAMP.center[0] + Math.cos(a) * r * 1.2, FAR_CAMP.center[1] + Math.sin(a) * r * 0.65];
          }
        } while (nearTent(camp[0], camp[1], 1.2) && ++tries < 12);
        // Night: the believers lie down where they are (a few keep watch); the
        // Meccans sit around their fires or lie near the tents.
        let night: XZ = camp;
        let nightPose: 0 | 1 | 2 = side === 0 ? (k % 13 === 0 ? 0 : 1) : 1;
        let nightYaw = rand() * Math.PI * 2;
        if (side === 1 && k % 4 === 0) {
          const qf = FIRES.filter((f) => f.side === 1);
          const f = qf[(k / 4) % qf.length | 0];
          const a = ((k / 4 / qf.length) | 0) * 0.75 + rand() * 0.3;
          const r = 2.6 + rand() * 1.6;
          night = [f.x + Math.cos(a) * r, f.z + Math.sin(a) * r];
          nightPose = 2;
          nightYaw = Math.atan2(f.x - night[0], f.z - night[1]);
        }
        // Afterwards: around the main well and the basin, or back at the camp.
        let gather: XZ;
        if (side === 0 && k % 3 !== 0) {
          const a = -Math.PI * 0.95 + rand() * Math.PI * 1.9;
          const r = 6 + rand() * 26;
          gather = [wellMain.x + Math.cos(a) * r * 1.3, wellMain.z + 4 + Math.sin(a) * r * 0.8];
          if (Math.abs(gather[0] - BASIN.center[0]) < BASIN.halfX + 1 && Math.abs(gather[1] - BASIN.center[1]) < BASIN.halfZ + 1) gather[1] += 6;
        } else gather = camp;
        const helmet = side === 1 && rand() < 0.3;
        this.figs.push(Object.assign(member(PERSON, 2.05, 9, 3), {
          side,
          k,
          slot: side === 0 ? Math.floor(k / 2) : Math.floor(k / 3),
          lateral: side === 0 ? (k % 2 === 0 ? -0.7 : 0.7) : ((k % 3) - 1) * 1.2,
          rx,
          rz,
          row,
          camp,
          campYaw: rand() * Math.PI * 2,
          night,
          nightPose,
          nightYaw,
          gather,
          flee: 0.75 + rand() * 0.5,
          scale: 0.93 + rand() * 0.12,
          phase: rand() * 100,
          spear: rand() < (side === 0 ? 0.45 : 0.6),
          shield: rand() < (side === 0 ? 0.35 : 0.55),
          helmet,
          banner: -1,
          y: 0,
          step: rand() * 6,
          lie: 0,
          sit: 0,
        }));
      }
    }
    // Whoever comes first goes on furthest into the camp, so that nobody has to cross all of it.
    const end: XZ = [0, 0];
    MECCA_ROAD.at(MECCA_ROAD.length, end);
    const beyond = (a: { camp: XZ }) => Math.hypot(a.camp[0] - end[0], a.camp[1] - end[1]);
    const meccans = this.figs.slice(nB);
    const homes = meccans.map(({ camp, campYaw, night, nightPose, nightYaw, gather }) => ({ camp, campYaw, night, nightPose, nightYaw, gather }));
    homes.sort((a, b) => beyond(b) - beyond(a)).forEach((home, i) => Object.assign(meccans[i], home));
    // Banners: one plain banner with the believers, three with the Meccan force (no emblems).
    const holders = [Math.floor(perRowB / 2), nB + Math.floor(perRowQ * 0.2), nB + Math.floor(perRowQ * 0.5), nB + Math.floor(perRowQ * 0.8)];
    holders.forEach((fi, b) => {
      const f = this.figs[fi];
      f.banner = b;
      f.spear = false;
      f.shield = false;
      this.bannerHolders.push(fi);
    });
    const fullSlotsB = Math.ceil(FULL_COUNTS.believers / COLUMNS.believers.perSlot);
    const fullSlotsQ = Math.ceil(FULL_COUNTS.quraysh / COLUMNS.quraysh.perSlot);
    this.colLen = [fullSlotsB * COLUMNS.believers.gap, fullSlotsQ * COLUMNS.quraysh.gap];
    this.slotGap = [
      COLUMNS.believers.gap * (fullSlotsB / Math.ceil(nB / COLUMNS.believers.perSlot)),
      COLUMNS.quraysh.gap * (fullSlotsQ / Math.ceil(nQ / COLUMNS.quraysh.perSlot)),
    ];

    // ---- Mounts ------------------------------------------------------------------
    const widthB = perRowB * near.spacing;
    const widthQ = perRowQ * far.spacing;
    for (let j = 0; j < 2; j++) {
      this.mounts.push(this.mount(0, 'horse', j, 3 + (j * FILE) / this.slotGap[0], 2.2, [NEAR_CAMP.center[0] + 40 + j * 4, NEAR_CAMP.center[1] + 26], [near.center[0] + (j === 0 ? -1 : 1) * (widthB / 2 + 5), near.center[1] - 1.5], true, rand));
    }
    for (let j = 0; j < nCamelB; j++) {
      this.mounts.push(this.mount(0, 'camel', j, 6 + j * Math.floor(nB / 2 / nCamelB), j % 2 ? 2.4 : -2.4, [NEAR_CAMP.center[0] - 64 + (j % 4) * 4.5, NEAR_CAMP.center[1] - 6 + Math.floor(j / 4) * 5], null, false, rand));
    }
    for (let j = 0; j < nHorseQ; j++) {
      const sideSign = j % 2 === 0 ? -1 : 1;
      const i = Math.floor(j / 2);
      const rank: XZ = [far.center[0] + sideSign * (widthQ / 2 + 4 + (i % 4) * 2.8), far.center[1] + Math.floor(i / 4) * 3.2];
      const campSpot: XZ = [FAR_CAMP.center[0] + 120 + (j % 6) * FILE, FAR_CAMP.center[1] - 30 + Math.floor(j / 6) * 4.5];
      // On the road the horsemen ride ahead of those on foot, four abreast.
      this.mounts.push(this.mount(1, 'horse', j, -(3 + Math.floor(j / 4) * FILE) / this.slotGap[1], ((j % 4) - 1.5) * 1.6, campSpot, rank, true, rand));
    }
    for (let j = 0; j < nCamelQ; j++) {
      const campSpot: XZ = [FAR_CAMP.center[0] - 140 + (j % 6) * 4.8, FAR_CAMP.center[1] - 20 + Math.floor(j / 6) * 5.2];
      const every = Math.max(1, Math.floor((Math.ceil(nQ / 3) - 12) / nCamelQ));
      this.mounts.push(this.mount(1, 'camel', j, 12 + j * every, j % 2 ? 3.4 : -3.4, campSpot, null, false, rand));
    }
    const camels = this.mounts.slice(-nCamelQ);
    const stalls = camels.map(({ camp, campYaw }) => ({ camp, campYaw }));
    stalls.sort((a, b) => beyond(b) - beyond(a)).forEach((stall, i) => Object.assign(camels[i], stall));

    // Nobody lies, sits or stands in a tent, in the baggage or on somebody else: each place is
    // moved a little where it has to be.
    const solids = opts.solids ?? null;
    const { figs, mounts } = this;
    const lies = (f: Fig) => f.nightPose === 1;
    const resting = figs.map((f): Place => ({ at: f.night, yaw: f.nightPose === 2 ? f.nightYaw : f.campYaw, askew: lies(f) ? -Math.PI / 2 : 0, shape: lies(f) ? LYING : PERSON }));
    const animals = (all: readonly Mount[]) => all.map((m): Place => ({ at: m.camp, yaw: m.campYaw, askew: 0, shape: m.kind === 'horse' ? HORSE : CAMEL }));
    const spare = figs.map((f) => (f.camp === f.night ? null : f.camp));
    const standing = (all: readonly Fig[], at: (f: Fig) => XZ) => all.map((f): Place => ({ at: at(f), yaw: f.campYaw, askew: 0, shape: PERSON }));
    spread([...resting, ...animals(mounts)], solids);
    figs.forEach((f, i) => {
      const goesHome = f.gather === f.camp;
      f.camp = spare[i] ?? [f.night[0], f.night[1]];
      if (goesHome) f.gather = f.camp;
    });
    spread([...standing(figs, (f) => f.camp), ...animals(mounts)], solids);
    const believers = figs.filter((f) => f.side === 0);
    for (const f of believers) f.gather = [f.gather[0], f.gather[1]];
    spread([...standing(believers, (f) => f.gather), ...animals(mounts.filter((m) => m.side === 0))], solids);
    this.crowd = new Crowd(solids, terrainHeight);
    this.crowd.add([...figs, ...mounts]);

    // ---- Materials ------------------------------------------------------------------
    const fadeVertex = (shader: WebGLProgramParametersWithUniforms) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFade;\nvarying float vFade;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
    };
    const ditherFrag = (shader: WebGLProgramParametersWithUniforms) => {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFade;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
float bdD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (bdD > vFade) discard;`,
        );
    };
    const cloth = (key: string, vertexColors = false) => {
      const m = new MeshStandardMaterial({ vertexColors, roughness: 0.93, metalness: 0 });
      m.customProgramCacheKey = () => key;
      m.onBeforeCompile = (shader) => {
        fadeVertex(shader);
        ditherFrag(shader);
      };
      this.materials.push(m);
      return m;
    };
    const personMat = cloth('bd-person', true);
    const gearMat = new MeshStandardMaterial({ roughness: 0.75, metalness: 0.1 });
    this.materials.push(gearMat);
    const ironMat = new MeshStandardMaterial({ color: new Color().setHex(0x5e5b56), roughness: 0.5, metalness: 0.55 });
    this.materials.push(ironMat);
    const bannerMat = new MeshStandardMaterial({ roughness: 0.9, side: 2 });
    bannerMat.customProgramCacheKey = () => 'bd-banner';
    bannerMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = opts.uniforms.uTime;
      shader.uniforms.uWind = opts.uniforms.uWind;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec2 uWind;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float bdK = clamp((transformed.x - 0.02) / 0.9, 0.0, 1.0);
float bdW = 0.35 + length(uWind) * 1.2;
transformed.z += sin(transformed.x * 7.0 - uTime * 4.0 + transformed.y * 2.0) * 0.07 * bdK * bdW;
transformed.y -= bdK * bdK * 0.12 * (1.0 - min(1.0, length(uWind)));`,
        );
    };
    this.materials.push(bannerMat);
    const animalMat = (key: string, pacing: boolean) => {
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
      m.customProgramCacheKey = () => key;
      m.onBeforeCompile = (shader) => {
        if (pacing) shader.defines = { ...(shader.defines ?? {}), PACING: 1 };
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float aFade;\nattribute float aLeg;\nattribute vec2 aHip;\nattribute vec2 aGait;\nvarying float vFade;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFade = aFade;\n${GAIT_VERTEX}`);
        ditherFrag(shader);
      };
      this.materials.push(m);
      return m;
    };

    // ---- Meshes ---------------------------------------------------------------------
    const total = nB + nQ;
    const inst = (geo: BufferGeometry, mat: MeshStandardMaterial | MeshBasicMaterial, count: number, shadow: boolean): InstancedMesh => {
      this.geometries.push(geo);
      const m = new InstancedMesh(geo, mat, count);
      m.instanceMatrix.setUsage(DynamicDrawUsage);
      m.frustumCulled = false;
      m.castShadow = shadow && q.shadows;
      m.receiveShadow = shadow && q.shadows;
      for (let i = 0; i < count; i++) m.setMatrixAt(i, ZERO);
      this.object.add(m);
      return m;
    };
    const personGeo = buildPerson(q.level !== 'high');
    this.fadeAttr = new InstancedBufferAttribute(new Float32Array(total), 1);
    this.fadeAttr.setUsage(DynamicDrawUsage);
    personGeo.setAttribute('aFade', this.fadeAttr);
    this.body = inst(personGeo, personMat, total, true);
    const c = new Color();
    this.figs.forEach((f, i) => {
      const pal = f.side === 0 ? BELIEVER_ROBES : QURAYSH_ROBES;
      this.body.setColorAt(i, c.setHex(pal[(i * 7 + f.k) % pal.length]).multiplyScalar(0.88 + ((i * 37) % 10) / 45));
    });
    this.spears = inst(buildSpear(), gearMat, total, false);
    for (let i = 0; i < total; i++) this.spears.setColorAt(i, c.setHex(0x6e5438).multiplyScalar(0.9 + (i % 5) * 0.05));
    this.shields = inst(buildShield(), gearMat, total, false);
    for (let i = 0; i < total; i++) this.shields.setColorAt(i, c.setHex([0x7b5a3a, 0x8f6c45, 0x5f4632, 0x9a8061][i % 4]));
    this.helmets = inst(buildHelmet(), ironMat, total, false);
    this.poles = inst(buildBannerPole(), gearMat, 4, false);
    for (let b = 0; b < 4; b++) this.poles.setColorAt(b, c.setHex(0x5a4430));
    this.cloths = inst(buildBannerCloth(), bannerMat, 4, false);
    [0xe9e2d0, 0x8a2f24, 0x3a3550, 0x9b7a3c].forEach((hex, b) => this.cloths.setColorAt(b, c.setHex(hex)));

    const nRiders = this.mounts.filter((m) => m.rider).length;
    const riderGeo = buildRider();
    this.riderFade = new InstancedBufferAttribute(new Float32Array(nRiders), 1);
    this.riderFade.setUsage(DynamicDrawUsage);
    riderGeo.setAttribute('aFade', this.riderFade);
    this.riders = inst(riderGeo, cloth('bd-rider'), nRiders, true);
    let ri = 0;
    for (const m of this.mounts) if (m.rider) this.riders.setColorAt(ri++, c.setHex((m.side === 0 ? BELIEVER_ROBES : QURAYSH_ROBES)[(m.j * 3) % 8]));

    const camelsList = this.mounts.filter((m) => m.kind === 'camel');
    const horsesList = this.mounts.filter((m) => m.kind === 'horse');
    const camelGeo = MOUNT_KINDS.camel.build();
    this.camelFade = new InstancedBufferAttribute(new Float32Array(camelsList.length), 1);
    this.camelGait = new InstancedBufferAttribute(new Float32Array(camelsList.length * 2), 2);
    this.camelFade.setUsage(DynamicDrawUsage);
    this.camelGait.setUsage(DynamicDrawUsage);
    camelGeo.setAttribute('aFade', this.camelFade);
    camelGeo.setAttribute('aGait', this.camelGait);
    this.camels = inst(camelGeo, animalMat('bd-camel', true), camelsList.length, true);
    camelsList.forEach((m, i) => this.camels.setColorAt(i, c.setHex([0xc9a77f, 0xb8946b, 0xd6bc94, 0xa98460, 0x8f6e4f][(m.j + m.side * 2) % 5])));
    const horseGeo = MOUNT_KINDS.horse.build();
    this.horseFade = new InstancedBufferAttribute(new Float32Array(horsesList.length), 1);
    this.horseGait = new InstancedBufferAttribute(new Float32Array(horsesList.length * 2), 2);
    this.horseFade.setUsage(DynamicDrawUsage);
    this.horseGait.setUsage(DynamicDrawUsage);
    horseGeo.setAttribute('aFade', this.horseFade);
    horseGeo.setAttribute('aGait', this.horseGait);
    this.horses = inst(horseGeo, animalMat('bd-horse', false), horsesList.length, true);
    horsesList.forEach((m, i) => this.horses.setColorAt(i, c.setHex([0x5a3a28, 0x3a2a22, 0x8a6a4a, 0x6b4a33, 0xb8a58c, 0x2a2420][(m.j + m.side) % 6])));

    // Invisible pick proxies (one box per figure).
    const proxyMat = new MeshBasicMaterial({ visible: false });
    this.materials.push(proxyMat);
    const proxyGeo = new BoxGeometry(0.8, 1.9, 0.8);
    proxyGeo.translate(0, 0.95, 0);
    this.proxyB = inst(proxyGeo, proxyMat, nB, false);
    this.proxyQ = new InstancedMesh(proxyGeo, proxyMat, nQ + horsesList.length);
    this.proxyQ.instanceMatrix.setUsage(DynamicDrawUsage);
    this.proxyQ.frustumCulled = false;
    for (let i = 0; i < nQ + horsesList.length; i++) this.proxyQ.setMatrixAt(i, ZERO);
    this.object.add(this.proxyQ);

    this.interactables = [
      {
        id: 'believers',
        targets: [this.proxyB],
        maxDistance: 260,
        isAvailable: () => this.visibleB > 4,
        anchor: (out) => {
          if (this.visibleB < 8) return false;
          out.copy(this.centroidB);
          out.y += 4.5;
          return true;
        },
      },
      {
        id: 'quraysh',
        targets: [this.proxyQ],
        maxDistance: 320,
        isAvailable: () => this.visibleQ > 4,
        anchor: (out) => {
          if (this.visibleQ < 8) return false;
          out.copy(this.centroidQ);
          out.y += 5;
          return true;
        },
      },
      {
        id: 'equipment',
        targets: [this.poles],
        maxDistance: 120,
        isAvailable: (env) => env.ranks > 0.5 && env.clash < 0.2 && env.rout < 0.05,
        anchor: (out, env) => {
          if (env.ranks < 0.6 || env.advance > 0.2) return false;
          const f = this.figs[this.bannerHolders[0]];
          out.set(f.x + 6, f.y + 4.2, f.z);
          return true;
        },
      },
    ];
  }

  private mount(side: 0 | 1, kind: 'camel' | 'horse', j: number, slot: number, lateral: number, camp: XZ, rank: XZ | null, rider: boolean, rand: () => number): Mount {
    return Object.assign(member(kind === 'horse' ? HORSE : CAMEL, rider ? 2.95 : 2.4, 14, 2), {
      side,
      kind,
      j,
      slot,
      lateral,
      camp,
      campYaw: rand() * Math.PI * 2,
      rank,
      rider,
      flee: 1.3 + rand() * 0.4,
      phase: rand() * 100,
      couch: 0,
      riding: 0,
    });
  }

  /** Place everyone directly in the current state on the next update (after a jump in the story). */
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

  /** Visible believers' centre (for markers and the camera). */
  get believersCentre(): Readonly<Vector3> {
    return this.centroidB;
  }

  // ---------------------------------------------------------------------------
  // Targets
  // ---------------------------------------------------------------------------

  /** Position in a column (or arrived at `dest`) for column slot `slot`; returns visibility. */
  private column(env: Readonly<EnvState>, side: 0 | 1, slot: number, lateral: number, dest: XZ, out: XZ): number {
    const road = side === 0 ? MEDINA_ROAD : MECCA_ROAD;
    const C = side === 0 ? COLUMNS.believers : COLUMNS.quraysh;
    const len = road.length;
    const prog = side === 0 ? env.march : env.qMarch;
    if (prog <= 0) {
      road.at(0, out);
      return 0;
    }
    const d = columnHead(road, C.approach, this.colLen[side], C.tail, prog) - slot * this.slotGap[side];
    const on = smoothstep(0, 0.012, prog);
    if (d <= 0) {
      road.at(0, out);
      return 0;
    }
    if (d <= len) {
      const yaw = road.at(d, out);
      out[0] += Math.cos(yaw) * lateral;
      out[1] -= Math.sin(yaw) * lateral;
      return on * smoothstep(0, 30, d);
    }
    // Beyond the end of the road, on in file and each to their own place.
    const yaw = road.at(len, out);
    const on2 = Math.min(d - len, 40);
    out[0] += Math.sin(yaw) * on2 + Math.cos(yaw) * lateral;
    out[1] += Math.cos(yaw) * on2 - Math.sin(yaw) * lateral;
    const u = smoothstep(0, 1, (d - len) / 40);
    out[0] = lerp(out[0], dest[0], u);
    out[1] = lerp(out[1], dest[1], u);
    return 1;
  }

  private readonly tgt: XZ = [0, 0];
  private readonly look: XZ = [0, 0];

  /** Target for figure f; writes position into tgt and a facing point into look; returns visibility. Sets f.lie/f.sit targets via the returned tuple. */
  private figTarget(f: Fig, env: Readonly<EnvState>, t: number, pose: { lie: number; sit: number }): number {
    const out = this.tgt;
    const look = this.look;
    const ranks = smoothstep(0, 1, env.ranks);
    let vis: number;
    pose.lie = 0;
    pose.sit = 0;
    if (f.side === 0) {
      vis = this.column(env, 0, f.slot, f.lateral, f.camp, out);
      look[0] = out[0] + Math.sin(f.campYaw) * 4;
      look[1] = out[1] + Math.cos(f.campYaw) * 4;
      // The night's rest (8:11).
      const rest = smoothstep(0, 1, env.rest) * (1 - ranks);
      if (rest > 0.001) {
        out[0] = lerp(out[0], f.night[0], rest);
        out[1] = lerp(out[1], f.night[1], rest);
        if (f.nightPose === 1) pose.lie = rest;
      }
      if (ranks > 0.001) {
        const L = LINES.near;
        let rz = f.rz + (L.advanceTo - L.center[1]) * smoothstep(0, 1, env.advance);
        // Front rows close with the other line during the encounter; everyone shifts slightly after the withdrawal.
        rz += env.clash * (f.row === 0 ? 7 : f.row === 1 ? 4 : 1.5) + smoothstep(0, 1, env.rout) * 14;
        let rx = f.rx;
        const mill = env.clash * (f.row === 0 ? 1.6 : 0.8);
        if (mill > 0.01) {
          rx += worldNoise.noise(t * 0.45 + f.phase, f.k * 0.37) * mill;
          rz += worldNoise.noise(f.k * 0.29, t * 0.5 + f.phase) * mill;
        }
        out[0] = lerp(out[0], rx, ranks);
        out[1] = lerp(out[1], rz, ranks);
        look[0] = lerp(look[0], rx, ranks);
        look[1] = lerp(look[1], rz + 10, ranks);
        vis = Math.max(vis, ranks);
      }
      const g = smoothstep(0, 1, env.gather);
      if (g > 0.001) {
        out[0] = lerp(out[0], f.gather[0], g);
        out[1] = lerp(out[1], f.gather[1], g);
        const w = WELLS[0];
        look[0] = lerp(look[0], w.x, g);
        look[1] = lerp(look[1], w.z, g);
      }
      return vis;
    }

    // The Meccan force.
    vis = this.column(env, 1, f.slot, f.lateral, f.camp, out);
    look[0] = out[0] + Math.sin(f.campYaw) * 4;
    look[1] = out[1] + Math.cos(f.campYaw) * 4;
    // All the way to their places, also where the fires burn a little lower.
    const nightK = smoothstep(0, 0.85, smoothstep(0, 1, env.fires)) * smoothstep(4, -4, env.sunElevation) * (1 - ranks) * smoothstep(0.9, 1, env.qCamp);
    if (nightK > 0.001) {
      out[0] = lerp(out[0], f.night[0], nightK);
      out[1] = lerp(out[1], f.night[1], nightK);
      if (f.nightPose === 2) {
        pose.sit = nightK;
        look[0] = lerp(look[0], out[0] + Math.sin(f.nightYaw) * 3, nightK);
        look[1] = lerp(look[1], out[1] + Math.cos(f.nightYaw) * 3, nightK);
      } else pose.lie = nightK;
    }
    if (ranks > 0.001) {
      const L = LINES.far;
      let rz = f.rz + (L.advanceTo - L.center[1]) * smoothstep(0, 1, env.advance);
      rz -= env.clash * (f.row === 0 ? 7 : f.row === 1 ? 4.5 : 2);
      let rx = f.rx;
      const mill = env.clash * (f.row < 2 ? 1.7 : 0.9);
      if (mill > 0.01) {
        rx += worldNoise.noise(t * 0.45 + f.phase, f.k * 0.31) * mill;
        rz += worldNoise.noise(f.k * 0.23, t * 0.5 + f.phase) * mill;
      }
      out[0] = lerp(out[0], rx, ranks);
      out[1] = lerp(out[1], rz, ranks);
      look[0] = lerp(look[0], rx, ranks);
      look[1] = lerp(look[1], rz - 10, ranks);
      vis = Math.max(vis, ranks);
    }
    // The withdrawal (3:127): south over the dune and out of sight.
    if (env.rout > 0.001) {
      const d = env.rout * ROUT_LENGTH * f.flee - (f.row * 3 + (f.k % 7) * 2);
      if (d > 0) {
        ROUT_ROUTE.at(d, this.xz);
        const x0 = ROUT_ROUTE.points[0][0];
        const z0 = ROUT_ROUTE.points[0][1];
        const spread = 1 + Math.min(d / 200, 1.5);
        const k = smoothstep(0, 25, d);
        const px = out[0] + (this.xz[0] - x0) + (out[0] - LINES.far.center[0]) * (spread - 1) * 0.35;
        const pz = out[1] + (this.xz[1] - z0);
        out[0] = lerp(out[0], px, k);
        out[1] = lerp(out[1], pz, k);
        look[0] = out[0];
        look[1] = out[1] + 10;
        vis *= 1 - smoothstep(ROUT_FADE, ROUT_FADE + 60, d);
      }
    }
    return vis;
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  private readonly pose = { lie: 0, sit: 0 };

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const dt = ctx.dt;
    const t = ctx.time;
    const snap = this.forceSnap || Math.abs(t - this.lastTime) > 1;
    this.forceSnap = false;
    this.lastTime = t;
    let bx = 0, bz = 0, bn = 0, qx = 0, qz = 0, qn = 0;
    const weapons = 1 - smoothstep(0.95, 1, env.gather);
    const tilt = smoothstep(0, 1, env.advance) * (1 - smoothstep(0, 0.4, env.rout));

    // Where everyone belongs now, and how they are there.
    for (const f of this.figs) {
      const vis = this.figTarget(f, env, t, this.pose);
      this.crowd.send(f, this.tgt[0], this.tgt[1], Math.atan2(this.look[0] - this.tgt[0], this.look[1] - this.tgt[1]), vis, dt, snap);
      // One lies or sits down once one is there, and gets up before one goes.
      const there = snap || this.crowd.arrived(f) ? 1 : 0;
      f.lie += (this.pose.lie * there - f.lie) * (snap ? 1 : Math.min(1, dt * 1.2));
      f.sit += (this.pose.sit * there - f.sit) * (snap ? 1 : Math.min(1, dt * 1.2));
      f.fixed = f.lie > 0.5;
      f.shape = f.fixed ? LYING : PERSON;
      f.askew = f.fixed ? -Math.PI / 2 : 0;
      f.tall = f.fixed ? 0.6 : 2.05;
    }
    for (const m of this.mounts) this.lead(m, env, t, dt, snap);
    // The visitor, or a camera near the ground, stands in everyone's way like anybody else.
    const { visitor } = this.crowd;
    const eye = ctx.camera.position;
    visitor.x = eye.x;
    visitor.z = eye.z;
    visitor.here = eye.y < terrainHeight(eye.x, eye.z) + 3.2;
    if (snap) this.crowd.settle();
    else this.crowd.update(dt);

    for (let i = 0; i < this.figs.length; i++) {
      const f = this.figs[i];
      f.step += dt * (5 + 4 * Math.min(1, f.walk)) * Math.min(1, f.walk * 1.6);
      const y = terrainHeight(f.x, f.z);
      f.y = y;
      const lying = f.lie > 0.5;
      const bob = lying ? 0 : Math.abs(Math.sin(f.step)) * 0.05 * Math.min(1, f.walk);
      tmpQ.setFromAxisAngle(UP, f.yaw);
      if (lying) tmpQ.multiply(tmpQ2.setFromAxisAngle(AXIS_Z, Math.PI / 2));
      const sy = f.scale * (1 - 0.38 * f.sit);
      // Lying: the robe's width becomes its height, so flatten it (a figure resting under a cloak).
      tmpM.compose(tmpV.set(f.x, y + bob + (lying ? 0.15 : 0), f.z), tmpQ, tmpS.set(lying ? f.scale * 0.55 : f.scale, sy, f.scale));
      const shown = f.fade > 0.01;
      this.body.setMatrixAt(i, shown ? tmpM : ZERO);
      this.fadeAttr.setX(i, f.fade);
      // Equipment (only while standing).
      const gear = shown && !lying && f.sit < 0.5 && weapons > 0.5 && f.fade > 0.4;
      if (f.spear && gear) {
        // Upright, leaning slightly forward as the lines advance; never used.
        tmpM2.compose(tmpV.set(0.31, 0.1, 0.12), tmpQ2.setFromAxisAngle(AXIS_X, 0.08 + tilt * 0.35), tmpS.set(1, 1, 1));
        this.spears.setMatrixAt(i, tmpM2.premultiply(tmpM));
      } else this.spears.setMatrixAt(i, ZERO);
      if (f.shield && gear) {
        tmpM2.compose(tmpV.set(-0.3, 1.02, 0.2), tmpQ2.setFromAxisAngle(UP, -0.45), tmpS.set(1, 1, 1));
        this.shields.setMatrixAt(i, tmpM2.premultiply(tmpM));
      } else this.shields.setMatrixAt(i, ZERO);
      this.helmets.setMatrixAt(i, f.helmet && shown && !lying ? tmpM : ZERO);
      if (f.banner >= 0) {
        const b = f.banner;
        if (gear && (env.ranks > 0.3 || (f.side === 0 ? env.march < 0.999 : env.qMarch < 0.999))) {
          tmpM2.compose(tmpV.set(0.3, 0, 0.1), tmpQ2.identity(), tmpS.set(1, 1, 1));
          tmpM2.premultiply(tmpM);
          this.poles.setMatrixAt(b, tmpM2);
          this.cloths.setMatrixAt(b, tmpM2);
        } else {
          this.poles.setMatrixAt(b, ZERO);
          this.cloths.setMatrixAt(b, ZERO);
        }
      }
      const pick = shown && f.fade > 0.3 ? tmpM : ZERO;
      if (f.side === 0) {
        this.proxyB.setMatrixAt(f.k, pick);
        if (f.fade > 0.5) {
          bx += f.x;
          bz += f.z;
          bn++;
        }
      } else {
        this.proxyQ.setMatrixAt(f.k, pick);
        if (f.fade > 0.5) {
          qx += f.x;
          qz += f.z;
          qn++;
        }
      }
    }

    // Mounts and riders.
    let ci = 0;
    let hi = 0;
    let ri = 0;
    for (const m of this.mounts) {
      const y = terrainHeight(m.x, m.z) - m.couch * 1.2;
      tmpQ.setFromAxisAngle(UP, m.yaw);
      tmpM.compose(tmpV.set(m.x, y, m.z), tmpQ, tmpS.set(1, 1, 1));
      const shown = m.fade > 0.01;
      const gaitAmp = Math.min(1, m.walk / (m.kind === 'horse' ? 3 : 2)) * 0.8;
      const stride = m.kind === 'horse' ? MOUNT_KINDS.horse.stride : MOUNT_KINDS.camel.stride;
      m.phase += (dt * m.walk * Math.PI * 2) / stride;
      if (m.kind === 'camel') {
        this.camels.setMatrixAt(ci, shown ? tmpM : ZERO);
        this.camelFade.setX(ci, m.fade);
        this.camelGait.setXY(ci, m.phase, gaitAmp);
        ci++;
      } else {
        this.horses.setMatrixAt(hi, shown ? tmpM : ZERO);
        this.horseFade.setX(hi, m.fade);
        this.horseGait.setXY(hi, m.phase, gaitAmp);
        if (m.side === 1) {
          this.proxyQ.setMatrixAt(this.figs.length - this.nB + hi - 2, shown && m.fade > 0.3 ? tmpM : ZERO);
        }
        hi++;
      }
      if (m.rider) {
        const on = shown && m.riding > 0.5;
        if (on) {
          tmpM2.compose(tmpV.set(0, 1.58 + Math.abs(Math.sin(m.phase)) * 0.05 * gaitAmp, -0.05), tmpQ2.identity(), tmpS.set(1, 1, 1));
          this.riders.setMatrixAt(ri, tmpM2.premultiply(tmpM));
        } else this.riders.setMatrixAt(ri, ZERO);
        this.riderFade.setX(ri, m.fade);
        ri++;
      }
    }

    for (const mesh of [this.body, this.spears, this.shields, this.helmets, this.poles, this.cloths, this.riders, this.camels, this.horses, this.proxyB, this.proxyQ]) {
      mesh.instanceMatrix.needsUpdate = true;
    }
    this.proxyB.computeBoundingSphere();
    this.proxyQ.computeBoundingSphere();
    this.poles.computeBoundingSphere();
    for (const a of [this.fadeAttr, this.riderFade, this.camelFade, this.camelGait, this.horseFade, this.horseGait]) a.needsUpdate = true;
    this.visibleB = bn;
    this.visibleQ = qn;
    if (bn) this.centroidB.set(bx / bn, terrainHeight(bx / bn, bz / bn), bz / bn);
    if (qn) this.centroidQ.set(qx / qn, terrainHeight(qx / qn, qz / qn), qz / qn);
  }

  /** Tells a mount where it belongs now, and whether it lies there or carries its rider. */
  private lead(m: Mount, env: Readonly<EnvState>, t: number, dt: number, snap: boolean): void {
    const ranks = smoothstep(0, 1, env.ranks);
    const out = this.tgt;
    let vis = this.column(env, m.side, m.slot, m.lateral, m.camp, out);
    let lookX = out[0] + Math.sin(m.campYaw) * 4;
    let lookZ = out[1] + Math.cos(m.campYaw) * 4;
    const arrived = (m.side === 0 ? env.march : env.qMarch) > 0.999 || vis >= 1;
    const couch = m.kind === 'camel' ? smoothstep(0.9, 1, m.side === 0 ? env.camp : env.qCamp) * (arrived ? 1 : 0) : 0;
    let riding = m.rider ? (m.side === 1 ? 0.6 : 0) : 0;
    if (m.kind === 'horse' && m.rank && ranks > 0.001) {
      const L = m.side === 0 ? LINES.near : LINES.far;
      let rz = m.rank[1] + (L.advanceTo - L.center[1]) * smoothstep(0, 1, env.advance) * (m.side === 0 ? 0.6 : 1);
      rz += (m.side === 0 ? 1 : -1) * env.clash * 3;
      let rx = m.rank[0];
      if (env.clash > 0.01) {
        rx += worldNoise.noise(t * 0.4 + m.phase, 3.3) * env.clash * 2.5;
        rz += worldNoise.noise(5.1, t * 0.45 + m.phase) * env.clash * 2.5;
      }
      out[0] = lerp(out[0], rx, ranks);
      out[1] = lerp(out[1], rz, ranks);
      lookX = lerp(lookX, rx, ranks);
      lookZ = lerp(lookZ, rz + (m.side === 0 ? 10 : -10), ranks);
      vis = Math.max(vis, ranks);
      riding = Math.max(riding, ranks);
    }
    if (m.side === 1 && m.kind === 'horse' && env.rout > 0.001) {
      const d = env.rout * ROUT_LENGTH * m.flee;
      ROUT_ROUTE.at(d, this.xz);
      const k = smoothstep(0, 25, d);
      out[0] = lerp(out[0], out[0] + this.xz[0] - ROUT_ROUTE.points[0][0], k);
      out[1] = lerp(out[1], out[1] + this.xz[1] - ROUT_ROUTE.points[0][1], k);
      lookZ = out[1] + 10;
      lookX = out[0];
      vis *= 1 - smoothstep(ROUT_FADE, ROUT_FADE + 60, d);
    }
    if (m.side === 0 && m.kind === 'horse') {
      const g = smoothstep(0, 1, env.gather);
      out[0] = lerp(out[0], m.camp[0], g);
      out[1] = lerp(out[1], m.camp[1], g);
      riding *= 1 - g;
    }
    this.crowd.send(m, out[0], out[1], Math.atan2(lookX - out[0], lookZ - out[1]), vis, dt, snap);
    const down = snap || this.crowd.arrived(m) ? couch : 0;
    m.couch += (down - m.couch) * (snap ? 1 : Math.min(1, dt * 0.8));
    m.riding += (riding - m.riding) * (snap ? 1 : Math.min(1, dt * 1.5));
    m.fixed = m.couch > 0.5;
  }

  /** World position of the symbolic light while the believers travel (between the leading pairs). */
  columnLight(env: Readonly<EnvState>, out: Vector3): boolean {
    const v = this.column(env, 0, 4, 0, [NEAR_CAMP.center[0], NEAR_CAMP.center[1]], this.tgt);
    out.set(this.tgt[0], terrainHeight(this.tgt[0], this.tgt[1]), this.tgt[1]);
    return v > 0.01;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const o of [this.body, this.spears, this.shields, this.helmets, this.poles, this.cloths, this.riders, this.camels, this.horses, this.proxyB, this.proxyQ]) o.dispose();
    this.object.clear();
  }
}

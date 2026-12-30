/**
 * People and flocks (see docs/CONTENT-POLICY.md → depiction):
 *   - townspeople about their day (env.life), most going indoors at night,
 *   - the assembly in the square (env.crowd), splitting into two disputing
 *     parties facing each other (env.parties, 27:45),
 *   - a ring of onlookers around the she-camel when she stands in the square,
 *   - the turns at the well (env.waterDay): on her day people wait at a
 *     distance with their jars; on theirs they gather at the well and troughs,
 *   - a small group of plotters at the pasture (env.plot, 27:48, 54:29) —
 *     one steps forward; nothing more is shown,
 *   - the believers walking out of the valley (env.exodus, 11:66),
 *   - goats and sheep by the fold and donkeys by the houses.
 * Everyone is a faceless, robed silhouette. Prophet Salih is NEVER depicted.
 * After the blast nobody is shown (7:78 "morning found them prostrate in their
 * dwelling-place" — no bodies are depicted).
 * Where everyone belongs is a pure function of the environment and the clock; the Crowd
 * takes them there round houses, trees, the she-camel, the visitor and one another.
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
import { turned } from './turned';
import type { CamelPose, EnvState, FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, lerp, mulberry32, smoothstep } from '../core/math';
import type { Shape } from '../controls/solid/bodies';
import { Crowd, member, spread, type Member } from '../controls/solid/crowd';
import type { Solids } from '../controls/solid/solids';
import { SHE_CAMEL } from './camelPose';
import { CAMEL_ROUTE, EXODUS_ROUTE, FOLD, HOUSES, LEDGE, PLOT, SQUARE, TROUGHS, WELL } from './layout';
import { terrainHeight } from './terrainHeight';
import { FLOCK_KINDS, GAIT_VERTEX } from './people/animals';
import { robedFigure } from '../gfx/robed';

export interface PeopleOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** What stands in the way. */
  solids?: Solids;
}

type XZ = [number, number];

/** The room they take up: circles along the body. */
const PERSON: Shape = [[0, 0.33]];
const BEASTS: readonly Shape[] = [
  [[-0.24, 0.26], [0.2, 0.26], [0.6, 0.16]],
  [[-0.24, 0.33], [0.2, 0.33], [0.56, 0.16]],
  [[-0.42, 0.31], [0.15, 0.31], [0.85, 0.22]],
];
/** Room people leave on either side of the she-camel's way (m). */
const HER_WAY = 1.25;
/** The gap in the fence of the fold: before it, and behind it. */
const GATE: readonly XZ[] = [1.7, -1.9].map((d) => [FOLD.center[0] + Math.cos(FOLD.gapAngle) * (FOLD.radius + d), FOLD.center[1] + Math.sin(FOLD.gapAngle) * (FOLD.radius + d)]);

/** Robed figure ~1.75 m tall with a head cloth draped over the shoulders; no facial features. */
function buildPerson(lite: boolean): BufferGeometry {
  const g = robedFigure(lite).rotateY(Math.PI);
  g.deleteAttribute('aPart');
  return g;
}

/** A clay jar carried on the shoulder (shown with the people at the well). */
function buildJar(): BufferGeometry {
  const prof: Array<[number, number]> = [[0.001, 0], [0.09, 0], [0.15, 0.13], [0.12, 0.3], [0.06, 0.36], [0.07, 0.4]];
  const g = turned(prof, 8);
  g.deleteAttribute('uv');
  return g;
}

/** How far (m) the believers are seen walking down the road before they pass out of sight. */
const EXODUS_WALK = 40;

const ROBES = [0x8b6b4a, 0x6f5a45, 0x9a8466, 0x5b4636, 0x7d5f3f, 0xa38f72, 0x6a4c3a, 0x4f4a42];

interface Person extends Member {
  /** Home in the settlement, how far they walk about there, and wander phase. */
  home: XZ;
  roam: number;
  phase: number;
  /** Role flags. */
  assembly: boolean;
  wellGroup: boolean;
  plotter: boolean;
  believer: boolean;
  /** Indices within role groups. */
  slot: number;
  /** Which party in the dispute: 0 = the scornful chiefs, 1 = those who believed (7:75). */
  party: 0 | 1;
  scale: number;
  /** Place in the assembly, and within the party. */
  aSlot: number;
  pSlot: number;
  /** At the well on their day, and further off on hers. */
  drawing: XZ;
  watching: XZ;
  /** Life level below which this person is no longer out (whole figures leave). */
  lifeTh: number;
  /** Phase of the steps. */
  step: number;
}

interface Beast extends Member {
  home: XZ;
  roam: number;
  /** Its place in the fold at night. */
  pen: XZ;
  /** Has gone in through the gap; on the way in or out, whether it is in the gap already. */
  penned: boolean;
  aim: 0 | 1;
  phase: number;
  step: number;
  donkey: boolean;
}

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpV = new Vector3();
const tmpS = new Vector3();
const tmpR = new Quaternion();
const tmpAxis = new Vector3();
const UP = new Vector3(0, 1, 0);

export class People implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[];
  private readonly persons: Person[] = [];
  private readonly mesh: InstancedMesh;
  private readonly jars: InstancedMesh;
  private readonly proxy: InstancedMesh;
  private readonly fadeAttr: InstancedBufferAttribute;
  private readonly jarFade: InstancedBufferAttribute;
  private readonly material: MeshStandardMaterial;
  private readonly jarMat: MeshStandardMaterial;
  private readonly animalMat: MeshStandardMaterial;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly geometries: BufferGeometry[] = [];
  private readonly animals: Array<{ mesh: InstancedMesh; fade: InstancedBufferAttribute; gait: InstancedBufferAttribute; list: Beast[] }> = [];
  private readonly solids: Solids | null;
  private readonly crowd: Crowd;
  /** The she-camel among them: nobody walks through her. */
  private readonly her = Object.assign(member(SHE_CAMEL, 2.45, 2, 2), { fixed: true, led: true });
  /** Points on her way just before her, while she walks. */
  private readonly way: Array<{ x: number; z: number; yaw: number }> = [];
  private readonly spot = { x: 0, z: 0 };
  private readonly largest: readonly number[];
  private readonly crowdCenter = new Vector3();
  private crowdVisible = 0;
  private lastTime = 0;
  private forceSnap = true;

  constructor(opts: PeopleOptions) {
    this.object.name = 'people';
    this.solids = opts.solids ?? null;
    const q = opts.quality;
    const rand = mulberry32(777);
    const total = q.level === 'low' ? 64 : 92;
    const plotters = 8;
    const believers = 14;
    for (let i = 0; i < total; i++) {
      const plotter = i < plotters;
      const believer = !plotter && i < plotters + believers;
      const h = HOUSES[Math.floor(rand() * HOUSES.length)];
      const a = rand() * Math.PI * 2;
      const r = Math.max(h.halfX, h.halfZ) + 3 + rand() * 9;
      let home: XZ = [h.x + Math.cos(a) * r, h.z + Math.sin(a) * r];
      if (i % 5 === 0) home = [SQUARE.center[0] + (rand() - 0.5) * 30, SQUARE.center[1] + (rand() - 0.5) * 30];
      if (i % 7 === 3) home = [WELL.center[0] + (rand() - 0.5) * 18, WELL.center[1] + 6 + rand() * 8];
      const phase = rand() * 100;
      const party = believer ? 1 : rand() < 0.15 ? 1 : 0;
      const scale = 0.93 + rand() * 0.12;
      const lifeTh = 0.05 + rand() * 0.85;
      rand();
      this.persons.push(Object.assign(member(PERSON, 1.95, believer ? 2.6 : 2, 3.5), {
        home,
        roam: 0,
        phase,
        assembly: !believer || i % 2 === 0,
        wellGroup: i % 3 === 0,
        plotter,
        believer,
        slot: 0,
        aSlot: 0,
        pSlot: 0,
        drawing: [0, 0] as XZ,
        watching: [0, 0] as XZ,
        party: party as 0 | 1,
        scale,
        lifeTh,
        step: rand() * 6,
      }));
    }
    // Slots within each group.
    let a = 0;
    let w = 0;
    let p = 0;
    let b = 0;
    for (const per of this.persons) {
      if (per.plotter) per.slot = p++;
      else if (per.believer) per.slot = b++;
      if (per.wellGroup && !per.plotter) per.slot = per.believer ? per.slot : w++;
      if (per.assembly && !per.plotter && !per.believer && !per.wellGroup) per.slot = a++;
    }
    // Stable assembly order by index (independent of the slot used above).
    let ai = 0;
    const largest = [0, 0];
    for (const per of this.persons) {
      if (!per.assembly) continue;
      per.aSlot = ai++;
      per.pSlot = largest[per.party]++;
    }
    this.largest = largest;
    this.placeAtWell();

    // ---- Materials ------------------------------------------------------------
    const ditherFrag = (shader: WebGLProgramParametersWithUniforms) => {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFade;\nuniform float uFlash;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
float thD = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
if (thD > vFade) discard;`,
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uFlash * 0.9;');
      shader.uniforms.uFlash = opts.uniforms.uFlash;
    };
    const fadeVertex = (shader: WebGLProgramParametersWithUniforms, extra = '') => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float aFade;\nvarying float vFade;\n${extra}`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFade = aFade;');
    };
    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    this.material.customProgramCacheKey = () => 'th-person';
    this.material.onBeforeCompile = (shader) => {
      fadeVertex(shader);
      ditherFrag(shader);
    };
    this.jarMat = new MeshStandardMaterial({ color: new Color().setHex(0xa8653f), roughness: 0.85 });
    this.jarMat.customProgramCacheKey = () => 'th-jar';
    this.jarMat.onBeforeCompile = (shader) => {
      fadeVertex(shader);
      ditherFrag(shader);
    };
    this.animalMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    this.animalMat.customProgramCacheKey = () => 'th-animal';
    this.animalMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFade;\nattribute float aLeg;\nattribute vec2 aHip;\nattribute vec2 aGait;\nvarying float vFade;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFade = aFade;\n${GAIT_VERTEX}`);
      ditherFrag(shader);
    };

    // ---- Meshes --------------------------------------------------------------
    const personGeo = buildPerson(q.level === 'low');
    this.fadeAttr = new InstancedBufferAttribute(new Float32Array(total), 1);
    this.fadeAttr.setUsage(DynamicDrawUsage);
    personGeo.setAttribute('aFade', this.fadeAttr);
    this.geometries.push(personGeo);
    this.mesh = new InstancedMesh(personGeo, this.material, total);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = q.shadows;
    this.mesh.receiveShadow = q.shadows;
    const c = new Color();
    this.persons.forEach((per, i) => {
      const hex = per.plotter ? 0x2e2620 : ROBES[i % ROBES.length];
      this.mesh.setColorAt(i, c.setHex(hex).multiplyScalar(0.9 + ((i * 37) % 10) / 50));
    });
    this.object.add(this.mesh);

    const jarGeo = buildJar();
    this.jarFade = new InstancedBufferAttribute(new Float32Array(total), 1);
    this.jarFade.setUsage(DynamicDrawUsage);
    jarGeo.setAttribute('aFade', this.jarFade);
    this.geometries.push(jarGeo);
    this.jars = new InstancedMesh(jarGeo, this.jarMat, total);
    this.jars.instanceMatrix.setUsage(DynamicDrawUsage);
    this.jars.frustumCulled = false;
    this.jars.castShadow = q.shadows;
    this.object.add(this.jars);

    const proxyGeo = new BoxGeometry(0.7, 1.8, 0.7);
    proxyGeo.translate(0, 0.9, 0);
    this.geometries.push(proxyGeo);
    this.proxy = new InstancedMesh(proxyGeo, this.proxyMat, total);
    this.proxy.instanceMatrix.setUsage(DynamicDrawUsage);
    this.proxy.frustumCulled = false;
    this.object.add(this.proxy);

    // Flocks by the fold, donkeys by the houses.
    const flockCount = q.level === 'low' ? 10 : 18;
    FLOCK_KINDS.forEach((kind, k) => {
      const donkey = kind.name === 'donkey';
      const n = donkey ? 3 : Math.round(flockCount / 2);
      const geo = kind.build();
      const fade = new InstancedBufferAttribute(new Float32Array(n), 1);
      const gait = new InstancedBufferAttribute(new Float32Array(n * 2), 2);
      fade.setUsage(DynamicDrawUsage);
      gait.setUsage(DynamicDrawUsage);
      geo.setAttribute('aFade', fade);
      geo.setAttribute('aGait', gait);
      this.geometries.push(geo);
      const mesh = new InstancedMesh(geo, this.animalMat, n);
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.castShadow = q.shadows;
      const list: Beast[] = [];
      for (let i = 0; i < n; i++) {
        let home: XZ;
        if (donkey) {
          const h = HOUSES[(i * 3 + k) % HOUSES.length];
          home = [h.x + h.halfX + 2.5, h.z + 1 + i];
        } else {
          const ang = rand() * Math.PI * 2;
          const r = FOLD.radius + 4 + rand() * 18;
          home = [FOLD.center[0] + Math.cos(ang) * r, FOLD.center[1] + Math.sin(ang) * r];
        }
        const phase = rand() * 100;
        const inA = phase * 3.1;
        const pen: XZ = [FOLD.center[0] + Math.cos(inA) * 3.5, FOLD.center[1] + Math.sin(inA) * 3.5];
        list.push(Object.assign(member(BEASTS[k], donkey ? 1.75 : 1.3, 1.3, 2.5), { home, roam: 0, pen, penned: false, aim: 0 as 0 | 1, phase, step: phase, donkey, face: rand() * 6.28 }));
      }
      this.animals.push({ mesh, fade, gait, list });
      this.object.add(mesh);
    });

    this.settleHomes();
    this.crowd = new Crowd(this.solids, terrainHeight);
    this.crowd.add([...this.persons, ...this.animals.flatMap((g) => g.list), this.her]);

    this.interactables = [
      {
        id: 'people',
        targets: [this.proxy],
        maxDistance: 120,
        isAvailable: (env) => env.blast < 0.05 && (env.life > 0.1 || env.exodus > 0),
        anchor: (out, env) => {
          if (this.crowdVisible < 0.5 || env.crowd < 0.4) return false;
          out.copy(this.crowdCenter);
          out.y += 3.2;
          return true;
        },
      },
    ];
  }

  /** Homes, the places in the fold and at the well lie clear of walls and of one another. */
  private settleHomes(): void {
    const beasts = this.animals.flatMap((g) => g.list);
    const place = (at: XZ, shape: Shape, yaw = 0) => ({ at, yaw, askew: 0, shape });
    spread([...this.persons.map((p) => place(p.home, PERSON)), ...beasts.map((b) => place(b.home, b.shape, b.face))], this.solids);
    spread(beasts.filter((b) => !b.donkey).map((b) => place(b.pen, b.shape, b.face)), this.solids);
    // Nobody strolls about where a wall is near.
    const roam = (at: XZ, sizes: readonly number[], r: number) => sizes.find((d) => !this.solids?.hit(at[0], at[1], d * 1.3 + r)) ?? 0.2;
    for (const p of this.persons) p.roam = roam(p.home, [3.2, 2.2, 1.2, 0.6], 0.4);
    for (const b of beasts) b.roam = roam(b.home, b.donkey ? [1, 0.5] : [4, 2.5, 1.2, 0.5], 0.9);
  }

  private placeAtWell(): void {
    const [wx, wz] = WELL.center;
    const group = this.persons.filter((p) => p.wellGroup && !p.plotter);
    const xz: XZ = [0, 0];
    for (const p of group) {
      // Their day: at the well and the troughs, with their jars.
      const tr = TROUGHS[(p.slot % 2) + 1];
      const j = Math.floor(p.slot / 2);
      const ang = j * 0.9;
      p.drawing = j % 3 === 0 ? [wx + Math.cos(ang) * 2.6, wz + Math.sin(ang) * 2.6] : [tr.x + Math.cos(ang) * 1.6, tr.z + Math.sin(ang) * 1.6];
      // Her day: they keep back, watching, jars set down; not where she will come by.
      const far = -2.2 + (p.slot % 14) * 0.2;
      const rr = 22 + (p.slot % 3) * 2;
      p.watching = [wx + Math.cos(far) * rr, wz + Math.sin(far) * rr];
      for (let d = 0; d < CAMEL_ROUTE.length; d += 0.5) {
        const yaw = CAMEL_ROUTE.at(d, xz);
        const side = (p.watching[0] - xz[0]) * Math.cos(yaw) - (p.watching[1] - xz[1]) * Math.sin(yaw);
        if (Math.hypot(p.watching[0] - xz[0], p.watching[1] - xz[1]) > 2) continue;
        const out = (side < 0 ? -2 : 2) - side;
        p.watching = [p.watching[0] + Math.cos(yaw) * out, p.watching[1] - Math.sin(yaw) * out];
      }
    }
    for (const at of ['drawing', 'watching'] as const) spread(group.map((p) => ({ at: p[at], yaw: 0, askew: 0, shape: PERSON })), this.solids);
  }

  // ---------------------------------------------------------------------------
  // Target positions
  // ---------------------------------------------------------------------------

  private readonly xz: XZ = [0, 0];

  /** Where person `p` is headed in this environment (written into out); returns the facing target. */
  private target(p: Person, env: Readonly<EnvState>, camel: Readonly<CamelPose>, t: number, out: XZ, look: XZ): number {
    // Everyday wandering around home.
    const ph = p.phase + t * 0.045;
    out[0] = p.home[0] + Math.sin(ph) * p.roam;
    out[1] = p.home[1] + Math.cos(ph * 0.8) * p.roam;
    look[0] = out[0] + Math.cos(ph) * 3;
    look[1] = out[1] - Math.sin(ph * 0.8) * 3;
    // At night most people are indoors; a few stay out (whole figures, never half-faded).
    const night = smoothstep(2, -8, env.sunElevation);
    const staysOut = p.phase % 10 < 1.2;
    // `life` thins the town out person by person rather than fading everyone.
    const lifeVis = env.life >= p.lifeTh ? 1 : 0;
    let vis = lifeVis * (staysOut ? 1 : 1 - night);

    // The assembly in the square.
    const { aSlot } = p;
    if (p.assembly && env.crowd > 0.01) {
      const k = smoothstep(0, 1, env.crowd);
      // Arcs facing the ledge.
      const row = Math.floor(aSlot / 13);
      const col = aSlot % 13;
      const ang = (col - 6) * 0.13 + (row % 2) * 0.065;
      const rad = 9 + row * 1.6;
      let ax = LEDGE.center[0] + Math.sin(ang) * rad;
      let az = LEDGE.center[1] + Math.cos(ang) * rad;
      let lx = LEDGE.center[0];
      let lz = LEDGE.center[1];
      // Two parties facing each other across the square (27:45).
      if (env.parties > 0.01) {
        const pk = smoothstep(0, 1, env.parties);
        const side = p.party === 0 ? -1 : 1;
        // Four rows deep, each on a place of their own; between the parties there is room for the she-camel.
        const wide = Math.max(6, Math.ceil(this.largest[p.party] / 4));
        const px = SQUARE.center[0] + side * (8.4 + Math.floor(p.pSlot / wide) * 1.4);
        const pz = SQUARE.center[1] - 2.75 + ((p.pSlot % wide) - (wide - 1) / 2) * 1.4 + (p.party === 1 ? 1 : 0);
        ax = lerp(ax, px, pk);
        az = lerp(az, pz, pk);
        lx = lerp(lx, SQUARE.center[0] - side * 10, pk);
        lz = lerp(lz, pz, pk);
      }
      // Around the she-camel when she stands in the square.
      // They step back as soon as she appears.
      const ring = env.camel > 0.004 ? 1 - smoothstep(6, 14, env.camelPath) : 0;
      if (ring > 0.01) {
        const ra = (aSlot / 40) * Math.PI * 2 + 0.4;
        const rr = 11.5 + (aSlot % 3) * 1.3;
        ax = lerp(ax, camel.position.x + Math.cos(ra) * rr, ring);
        az = lerp(az, camel.position.z + Math.sin(ra) * rr * 0.85, ring);
        lx = lerp(lx, camel.position.x, ring);
        lz = lerp(lz, camel.position.z, ring);
      }
      out[0] = lerp(out[0], ax, k);
      out[1] = lerp(out[1], az, k);
      look[0] = lerp(look[0], lx, k);
      look[1] = lerp(look[1], lz, k);
      vis = Math.max(vis, k * lifeVis);
    }

    // The turns at the well (26:155).
    if (p.wellGroup && Math.abs(env.waterDay) > 0.01 && !p.plotter) {
      const k = smoothstep(0, 1, Math.abs(env.waterDay));
      const [wx, wz] = WELL.center;
      const [tx, tz] = env.waterDay < 0 ? p.drawing : p.watching;
      out[0] = lerp(out[0], tx, k);
      out[1] = lerp(out[1], tz, k);
      look[0] = lerp(look[0], wx, k);
      look[1] = lerp(look[1], wz, k);
      vis = Math.max(vis, k * lifeVis);
    }

    // The plotters at the pasture.
    if (p.plotter && env.plot > 0.001) {
      const k = smoothstep(0, 0.15, env.plot) * (1 - smoothstep(0.85, 1, env.plot));
      const approach = smoothstep(0.1, 0.5, env.plot) * (1 - smoothstep(0.75, 0.95, env.plot));
      const ang = (p.slot / 8) * 1.4 - 0.7;
      let gx = lerp(PLOT.start[0], PLOT.near[0], approach) + Math.cos(ang + 2.4) * 2.4 * (1 + (p.slot % 2));
      let gz = lerp(PLOT.start[1], PLOT.near[1], approach) + Math.sin(ang + 2.4) * 2.4 * (1 + (p.slot % 2));
      if (p.slot === 0) {
        // "They called their comrade and he took…" (54:29): one steps forward toward her.
        const fwd = smoothstep(0.45, 0.6, env.plot) * (1 - smoothstep(0.72, 0.88, env.plot));
        const yaw = camel.yaw;
        const bx = camel.position.x - Math.sin(yaw) * 2.2 + Math.cos(yaw) * 1.4;
        const bz = camel.position.z - Math.cos(yaw) * 2.2 - Math.sin(yaw) * 1.4;
        gx = lerp(gx, bx, fwd);
        gz = lerp(gz, bz, fwd);
      }
      out[0] = gx;
      out[1] = gz;
      look[0] = camel.position.x;
      look[1] = camel.position.z;
      vis = k;
    }

    // The believers leave the valley (11:66).
    if (p.believer && env.exodus > 0.001) {
      // Two by two, at a walking pace, down the road south; they pass out of sight in the dark.
      const d = env.exodus * EXODUS_WALK - Math.floor(p.slot / 2) * 2.2;
      const yaw = EXODUS_ROUTE.at(Math.max(0, d), this.xz);
      const k = smoothstep(0, 0.06, env.exodus);
      const side = (p.slot % 2 === 0 ? 1 : -1) * 0.55;
      // The last of them set off from the square.
      const back = Math.min(0, d);
      out[0] = this.xz[0] + Math.cos(yaw) * side + Math.sin(yaw) * back;
      out[1] = this.xz[1] - Math.sin(yaw) * side + Math.cos(yaw) * back;
      look[0] = out[0] + Math.sin(yaw) * 5;
      look[1] = out[1] + Math.cos(yaw) * 5;
      vis = Math.max(vis * (1 - k), k * (1 - smoothstep(0.82, 1, env.exodus)));
    }

    // Nobody is shown once the punishment has come.
    vis *= 1 - smoothstep(0.02, 0.12, env.blast);
    return clamp01(vis);
  }

  /** Place everyone directly in the current state on the next update (after a jump in the story). */
  snap(): void {
    this.forceSnap = true;
  }

  /** How deep a body of radius `r` would reach into somebody there; 0 where it touches no one. */
  against(x: number, z: number, r: number): number {
    return this.crowd.depth(x, z, r);
  }

  /** Whether a ball in the air would touch somebody, or the she-camel. */
  touches(x: number, y: number, z: number, r: number): boolean {
    return this.crowd.touches(x, y, z, r);
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  private readonly out: XZ = [0, 0];
  private readonly look: XZ = [0, 0];

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const dt = ctx.dt;
    const t = ctx.time;
    const snap = this.forceSnap || dt <= 0 || Math.abs(t - this.lastTime) > 1;
    this.forceSnap = false;
    this.lastTime = t;
    let cx = 0;
    let cz = 0;
    let cn = 0;
    // Where everyone belongs now.
    this.leadHer(ctx.camel, env);
    for (const p of this.persons) {
      const vis = this.target(p, env, ctx.camel, t, this.out, this.look);
      const [x, z] = this.out;
      this.send(p, x, z, Math.atan2(this.look[0] - x, this.look[1] - z), vis, dt, snap);
    }
    this.sendBeasts(env, t, dt, snap);
    // The visitor, or a camera near the ground, stands in everyone's way like anybody else.
    const { visitor } = this.crowd;
    const eye = ctx.camera.position;
    visitor.x = eye.x;
    visitor.z = eye.z;
    visitor.here = eye.y < terrainHeight(eye.x, eye.z) + 3.2;
    if (snap) this.crowd.settle();
    else this.crowd.update(dt);

    this.persons.forEach((p, i) => {
      p.step += dt * 7 * Math.min(1, p.walk);
      const walk = Math.min(1, p.walk);
      const bob = Math.abs(Math.sin(p.step)) * 0.05 * walk;
      const sway = Math.sin(p.step) * 0.04 * walk;
      const y = terrainHeight(p.x, p.z);
      tmpQ.setFromAxisAngle(UP, p.yaw);
      tmpR.setFromAxisAngle(tmpAxis.set(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), sway * 0.3);
      tmpQ.premultiply(tmpR);
      tmpM.compose(tmpV.set(p.x, y + bob, p.z), tmpQ, tmpS.setScalar(p.scale));
      this.mesh.setMatrixAt(i, tmpM);
      this.proxy.setMatrixAt(i, p.fade > 0.3 ? tmpM : tmpM.makeScale(0, 0, 0));
      this.fadeAttr.setX(i, p.fade);
      // A jar on the shoulder for people at the well on their day.
      const carry = p.wellGroup && env.waterDay < -0.3 ? p.fade : 0;
      tmpM.compose(
        tmpV.set(p.x + Math.cos(p.yaw) * 0.22, y + bob + 1.38 * p.scale, p.z - Math.sin(p.yaw) * 0.22),
        tmpQ.setFromAxisAngle(UP, p.yaw),
        tmpS.setScalar(carry > 0.01 ? 1 : 0.0001),
      );
      this.jars.setMatrixAt(i, tmpM);
      this.jarFade.setX(i, carry);
      if (p.assembly && p.fade > 0.5 && env.crowd > 0.3) {
        cx += p.x;
        cz += p.z;
        cn++;
      }
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.proxy.instanceMatrix.needsUpdate = true;
    this.proxy.computeBoundingSphere();
    this.jars.instanceMatrix.needsUpdate = true;
    this.fadeAttr.needsUpdate = true;
    this.jarFade.needsUpdate = true;
    this.crowdVisible = cn > 5 ? 1 : 0;
    if (cn) this.crowdCenter.set(cx / cn, terrainHeight(cx / cn, cz / cn), cz / cn);

    // Flocks and donkeys.
    for (const grp of this.animals) {
      grp.list.forEach((a, i) => {
        const moving = Math.min(1, a.walk * 1.2);
        a.step += dt * 6 * moving;
        tmpQ.setFromAxisAngle(UP, a.yaw);
        tmpM.compose(tmpV.set(a.x, terrainHeight(a.x, a.z), a.z), tmpQ, tmpS.setScalar(1));
        grp.mesh.setMatrixAt(i, tmpM);
        grp.fade.setX(i, a.here ? a.fade : 0);
        grp.gait.setXY(i, a.step, moving * 0.5);
      });
      grp.mesh.instanceMatrix.needsUpdate = true;
      grp.fade.needsUpdate = true;
      grp.gait.needsUpdate = true;
    }
  }

  /** The she-camel as one of them, and the stretch of her way that people clear for her. */
  private leadHer(camel: Readonly<CamelPose>, env: Readonly<EnvState>): void {
    const { her, way } = this;
    her.x = her.tx = camel.position.x;
    her.z = her.tz = camel.position.z;
    her.yaw = her.face = camel.yaw;
    her.vx = Math.sin(camel.yaw) * camel.speed;
    her.vz = Math.cos(camel.yaw) * camel.speed;
    her.fade = camel.visible;
    her.here = camel.visible > 0.3;
    way.length = 0;
    if (!her.here || camel.speed < 0.1) return;
    const at = env.camelPath - (camel.behind ?? 0);
    for (let d = 1; d < 7; d += 0.75) {
      const yaw = CAMEL_ROUTE.at(at + d, this.xz);
      way.push({ x: this.xz[0], z: this.xz[1], yaw });
    }
  }

  /** Sends somebody to a place, or beside it where something stands there or the she-camel is coming. */
  private send(m: Member, x: number, z: number, face: number, vis: number, dt: number, snap: boolean): void {
    const { spot, solids } = this;
    spot.x = x;
    spot.z = z;
    if (vis > 0.02) {
      const r = m.shape[0][1];
      for (const w of this.way) {
        const [dx, dz] = [spot.x - w.x, spot.z - w.z];
        if (dx * dx + dz * dz > (HER_WAY + r) ** 2) continue;
        const side = dx * Math.cos(w.yaw) - dz * Math.sin(w.yaw);
        const out = (side < 0 ? -1 : 1) * (HER_WAY + r) - side;
        spot.x += Math.cos(w.yaw) * out;
        spot.z -= Math.sin(w.yaw) * out;
      }
      if (solids) for (let i = 0; i < 4 && solids.free(spot, r + 0.06); i++);
    }
    this.crowd.send(m, spot.x, spot.z, face, vis, dt, snap);
  }

  private sendBeasts(env: Readonly<EnvState>, t: number, dt: number, snap: boolean): void {
    const vis = smoothstep(0.02, 0.12, env.life) * (1 - smoothstep(0.02, 0.12, env.blast));
    const night = env.sunElevation < -3;
    for (const { list } of this.animals) {
      for (const a of list) {
        const ph = a.phase + t * 0.05;
        const inside = night && !a.donkey;
        let [x, z] = inside ? a.pen : [a.home[0] + Math.sin(ph) * a.roam, a.home[1] + Math.cos(ph * 0.7) * a.roam];
        if (snap || !a.here) a.penned = inside;
        if (inside !== a.penned) {
          // In and out through the gap in the fence.
          const [near, beyond] = inside ? GATE : [GATE[1], GATE[0]];
          const past = Math.hypot(a.x - beyond[0], a.z - beyond[1]) < 0.9;
          const before = Math.hypot(a.x - near[0], a.z - near[1]) < 1.1;
          if (past) a.penned = inside;
          else if (before) a.aim = 1;
          else if (Math.hypot(a.x - near[0], a.z - near[1]) > 5) a.aim = 0;
          [x, z] = a.aim ? beyond : near;
        } else a.aim = 0;
        this.send(a, x, z, snap ? a.face : a.yaw, vis, dt, snap);
      }
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.jarMat.dispose();
    this.animalMat.dispose();
    this.proxyMat.dispose();
    this.mesh.dispose();
    this.jars.dispose();
    this.proxy.dispose();
    for (const a of this.animals) a.mesh.dispose();
    this.object.clear();
  }
}

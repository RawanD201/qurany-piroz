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
 * Positions are a pure function of the environment and the clock.
 */
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector2,
  Vector3,
  type BufferGeometry,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CamelPose, EnvState, FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, lerp, mulberry32, smoothstep } from '../core/math';
import { EXODUS_ROUTE, FOLD, HOUSES, LEDGE, PLOT, SQUARE, TROUGHS, WELL } from './layout';
import { terrainHeight } from './terrainHeight';
import { FLOCK_KINDS, GAIT_VERTEX } from './people/animals';

export interface PeopleOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

type XZ = [number, number];

/** Robed figure ~1.75 m tall with a head cloth draped over the shoulders; no facial features. */
function buildPerson(): BufferGeometry {
  // Robe: flared hem, waist, chest and sloping shoulders (elliptical: narrower front to back).
  const prof: Array<[number, number]> = [
    [0.0, 0.0], [0.31, 0.0], [0.3, 0.12], [0.26, 0.45], [0.22, 0.85], [0.2, 1.0], [0.215, 1.18],
    [0.225, 1.3], [0.2, 1.38], [0.12, 1.44], [0.06, 1.47], [0.0, 1.48],
  ];
  const robe = new LatheGeometry(prof.map(([r, y]) => new Vector2(r, y)), 16);
  robe.scale(1, 1, 0.72);
  const head = new IcosahedronGeometry(0.11, 2);
  head.scale(0.95, 1.12, 1);
  head.translate(0, 1.6, 0.015);
  // Head cloth falling to the shoulders and down the back.
  const clothProf: Array<[number, number]> = [[0.0, 1.77], [0.1, 1.74], [0.135, 1.66], [0.15, 1.52], [0.22, 1.36], [0.25, 1.22], [0.0, 1.22]];
  const cloth = new LatheGeometry(clothProf.map(([r, y]) => new Vector2(r, y)), 14);
  cloth.scale(1, 1, 0.8);
  cloth.translate(0, 0, -0.03);
  // Sleeves hanging at the sides, slightly forward.
  const parts: BufferGeometry[] = [robe, head, cloth];
  for (const side of [-1, 1]) {
    const arm = new CylinderGeometry(0.055, 0.085, 0.62, 8, 1, false);
    arm.rotateZ(side * 0.12);
    arm.rotateX(-0.12);
    arm.translate(side * 0.25, 1.02, 0.03);
    parts.push(arm);
  }
  const flat = parts.map((g) => {
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    return ng;
  });
  const merged = mergeGeometries(flat)!;
  for (const g of flat) g.dispose();
  const g = mergeVertices(merged, 1e-4);
  merged.dispose();
  g.computeVertexNormals();
  return g;
}

/** A clay jar carried on the shoulder (shown with the people at the well). */
function buildJar(): BufferGeometry {
  const prof: Array<[number, number]> = [[0.001, 0], [0.09, 0], [0.15, 0.13], [0.12, 0.3], [0.06, 0.36], [0.07, 0.4]];
  const g = new LatheGeometry(prof.map(([r, y]) => new Vector2(r, y)), 8);
  g.deleteAttribute('uv');
  return g;
}

/** How far (m) the believers are seen walking down the road before they pass out of sight. */
const EXODUS_WALK = 40;

const ROBES = [0x8b6b4a, 0x6f5a45, 0x9a8466, 0x5b4636, 0x7d5f3f, 0xa38f72, 0x6a4c3a, 0x4f4a42];

interface Person {
  /** Home in the settlement and wander phase. */
  home: XZ;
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
  /** Life level below which this person is no longer out (whole figures leave). */
  lifeTh: number;
  // Animated state
  x: number;
  z: number;
  yaw: number;
  walk: number;
  step: number;
  fade: number;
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
  private readonly animals: Array<{ mesh: InstancedMesh; fade: InstancedBufferAttribute; gait: InstancedBufferAttribute; list: Array<{ home: XZ; phase: number; x: number; z: number; yaw: number; donkey: boolean }> }> = [];
  private readonly crowdCenter = new Vector3();
  private crowdVisible = 0;
  private lastTime = 0;
  private forceSnap = true;

  constructor(opts: PeopleOptions) {
    this.object.name = 'people';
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
      this.persons.push({
        home,
        phase: rand() * 100,
        assembly: !believer || i % 2 === 0,
        wellGroup: i % 3 === 0,
        plotter,
        believer,
        slot: 0,
        party: believer ? 1 : rand() < 0.15 ? 1 : 0,
        scale: 0.93 + rand() * 0.12,
        lifeTh: 0.05 + rand() * 0.85,
        x: home[0],
        z: home[1],
        yaw: rand() * 6.28,
        walk: 0,
        step: rand() * 6,
        fade: 0,
      });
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
    for (const per of this.persons) if (per.assembly) (per as Person & { aSlot?: number }).aSlot = ai++;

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
    this.material = new MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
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
    const personGeo = buildPerson();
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
      const list: Array<{ home: XZ; phase: number; x: number; z: number; yaw: number; donkey: boolean }> = [];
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
        list.push({ home, phase: rand() * 100, x: home[0], z: home[1], yaw: rand() * 6.28, donkey });
      }
      this.animals.push({ mesh, fade, gait, list });
      this.object.add(mesh);
    });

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

  // ---------------------------------------------------------------------------
  // Target positions
  // ---------------------------------------------------------------------------

  private readonly xz: XZ = [0, 0];

  /** Where person `p` is headed in this environment (written into out); returns the facing target. */
  private target(p: Person, env: Readonly<EnvState>, camel: Readonly<CamelPose>, t: number, out: XZ, look: XZ): number {
    // Everyday wandering around home.
    const ph = p.phase + t * 0.045;
    out[0] = p.home[0] + Math.sin(ph) * 3.2;
    out[1] = p.home[1] + Math.cos(ph * 0.8) * 3.2;
    look[0] = out[0] + Math.cos(ph) * 3;
    look[1] = out[1] - Math.sin(ph * 0.8) * 3;
    // At night most people are indoors; a few stay out (whole figures, never half-faded).
    const night = smoothstep(2, -8, env.sunElevation);
    const staysOut = p.phase % 10 < 1.2;
    // `life` thins the town out person by person rather than fading everyone.
    const lifeVis = env.life >= p.lifeTh ? 1 : 0;
    let vis = lifeVis * (staysOut ? 1 : 1 - night);

    // The assembly in the square.
    const aSlot = (p as Person & { aSlot?: number }).aSlot ?? 0;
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
        const idx = aSlot % 24;
        const px = SQUARE.center[0] + side * (7 + Math.floor(idx / 6) * 1.4);
        const pz = SQUARE.center[1] - 3 + (idx % 6) * 1.5 - 3.5 + (p.party === 1 ? 1 : 0);
        ax = lerp(ax, px, pk);
        az = lerp(az, pz, pk);
        lx = lerp(lx, SQUARE.center[0] - side * 10, pk);
        lz = lerp(lz, pz, pk);
      }
      // Around the she-camel when she stands in the square.
      const ring = env.camel * (1 - smoothstep(6, 14, env.camelPath));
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
      let tx: number;
      let tz: number;
      if (env.waterDay < 0) {
        // Their day: at the well and the troughs, with their jars.
        const tr = TROUGHS[(p.slot % 2) + 1];
        const j = Math.floor(p.slot / 2);
        const ang = j * 0.9;
        tx = j % 3 === 0 ? wx + Math.cos(ang) * 2.6 : tr.x + Math.cos(ang) * 1.6;
        tz = j % 3 === 0 ? wz + Math.sin(ang) * 2.6 : tr.z + Math.sin(ang) * 1.6;
      } else {
        // Her day: they keep back, watching, jars set down.
        const ang = -2.2 + (p.slot % 14) * 0.2;
        const rr = 22 + (p.slot % 3) * 2;
        tx = wx + Math.cos(ang) * rr;
        tz = wz + Math.sin(ang) * rr;
      }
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
      out[0] = lerp(out[0], gx, k);
      out[1] = lerp(out[1], gz, k);
      look[0] = camel.position.x;
      look[1] = camel.position.z;
      vis = k;
    }

    // The believers leave the valley (11:66).
    if (p.believer && env.exodus > 0.001) {
      // Two by two, at a walking pace, down the road south; they pass out of sight in the dark.
      const d = Math.max(0, env.exodus * EXODUS_WALK - Math.floor(p.slot / 2) * 2.2);
      const yaw = EXODUS_ROUTE.at(d, this.xz);
      const k = smoothstep(0, 0.06, env.exodus);
      const side = (p.slot % 2 === 0 ? 1 : -1) * 0.55;
      out[0] = lerp(out[0], this.xz[0] + Math.cos(yaw) * side, k);
      out[1] = lerp(out[1], this.xz[1] - Math.sin(yaw) * side, k);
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
    this.persons.forEach((p, i) => {
      const vis = this.target(p, env, ctx.camel, t, this.out, this.look);
      const tx = this.out[0];
      const tz = this.out[1];
      const dx = tx - p.x;
      const dz = tz - p.z;
      const dist = Math.hypot(dx, dz);
      if (snap || dist > 25 || p.fade < 0.02) {
        p.x = tx;
        p.z = tz;
        p.walk = 0;
      } else {
        // Walk toward the target at a natural pace.
        const maxStep = 1.6 * dt;
        const k = dist > maxStep ? maxStep / dist : 1;
        p.x += dx * k;
        p.z += dz * k;
        const moving = dist > 0.25 ? 1 : dist / 0.25;
        p.walk += (moving - p.walk) * Math.min(1, dt * 4);
      }
      const ly = this.look[0] - p.x;
      const lz = this.look[1] - p.z;
      const faceYaw = p.walk > 0.3 && dist > 0.3 ? Math.atan2(dx, dz) : Math.atan2(ly, lz);
      let dy = faceYaw - p.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      p.yaw += snap ? dy : dy * Math.min(1, dt * 3);
      p.fade = snap ? vis : p.fade + (vis - p.fade) * Math.min(1, dt * 1.5);
      p.step += dt * 7 * p.walk;

      const bob = Math.abs(Math.sin(p.step)) * 0.05 * p.walk;
      const sway = Math.sin(p.step) * 0.04 * p.walk;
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
    const animalVis = smoothstep(0.02, 0.12, env.life) * (1 - smoothstep(0.02, 0.12, env.blast));
    const night = smoothstep(2, -8, env.sunElevation);
    for (const grp of this.animals) {
      grp.list.forEach((a, i) => {
        const ph = a.phase + t * 0.05;
        let hx = a.home[0];
        let hz = a.home[1];
        if (!a.donkey) {
          // Penned at night.
          const inA = a.phase * 3.1;
          hx = lerp(hx, FOLD.center[0] + Math.cos(inA) * 3.5, night);
          hz = lerp(hz, FOLD.center[1] + Math.sin(inA) * 3.5, night);
        }
        const tx = hx + Math.sin(ph) * (a.donkey ? 1 : 4);
        const tz = hz + Math.cos(ph * 0.7) * (a.donkey ? 1 : 4);
        const dx = tx - a.x;
        const dz = tz - a.z;
        const dist = Math.hypot(dx, dz);
        if (snap || dist > 20) {
          a.x = tx;
          a.z = tz;
        } else {
          const k = Math.min(1, (1.0 * dt) / Math.max(dist, 1e-4));
          a.x += dx * k;
          a.z += dz * k;
        }
        if (dist > 0.05) a.yaw = Math.atan2(dx, dz);
        tmpQ.setFromAxisAngle(UP, a.yaw);
        tmpM.compose(tmpV.set(a.x, terrainHeight(a.x, a.z), a.z), tmpQ, tmpS.setScalar(1));
        grp.mesh.setMatrixAt(i, tmpM);
        grp.fade.setX(i, animalVis);
        const moving = Math.min(1, dist * 2);
        grp.gait.setXY(i, t * 6 + a.phase, moving * 0.5);
      });
      grp.mesh.instanceMatrix.needsUpdate = true;
      grp.fade.needsUpdate = true;
      grp.gait.needsUpdate = true;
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

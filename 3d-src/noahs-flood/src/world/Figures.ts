/**
 * People and animals (see docs/CONTENT-POLICY.md → depiction policy):
 *   - townspeople in the settlement (env.crowd): gathered around the plaza, then
 *     drifting away and finally going indoors as the story turns,
 *   - a few men walking past the construction site while work goes on (11:38),
 *   - the procession (11:40): ten kinds of animal, two of each, then the few
 *     believers — gathering on the terrace as the flood begins, walking up the
 *     ramp and in through the side door (env.boarding),
 *   - each pair kept in its own room on the door-level storey during the flood,
 *   - leaving the ark onto the mountain ledge (env.disembark, 11:48),
 *   - the son's distant silhouette on the hill (env.son, 11:42–43).
 * People are faceless figures in undyed clothes (figures/people.ts), drawn from a
 * fine or a coarse model by distance. Prophet Noah is NEVER depicted.
 *
 * The procession route is defined in ark-local space and transformed by the
 * ark's pose, so the same code works at the construction site and on the ledge.
 * Feet stay where they are set down (figures/gait.ts), find the height of the
 * ground under them, and leave their prints in the earth (figures/Footprints.ts).
 * Fading uses per-instance dithered discard (no transparency sorting).
 *
 * Everyone goes round what stands there and round each other, and waits for or steps
 * round the visitor (figures/crowd.ts knows where everybody is).
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Euler,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Sphere,
  Vector3,
  type Material,
  type PerspectiveCamera,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { ArkPose, EnvState, FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import { detour, straight, type XZ as Point } from '../controls/solid/detour';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, damp, dampAngle, mulberry32, smoothstep, TAU } from '../core/math';
import { CHAPTERS } from '../content/chapters';
import { OBJECT_AVAILABILITY } from '../content/objects';
import type { SolidWorld } from './SolidWorld';
import { ARK, ARK_SITE, CUBIT, SETTLEMENT, SON_HILL } from './layout';
import { terrainHeight } from './terrainHeight';
import { ANIMAL_KINDS } from './figures/animals';
import { Crowd, shapeOf } from './figures/crowd';
import { Footprints, type PrintKind } from './figures/Footprints';
import { FOUR_BEATS, TWO_BEATS, footAlong, reachOf } from './figures/gait';
import { createFigureMaterials } from './figures/material';
import type { Stance } from './figures/parts';
import { buildPeople, UNDYED } from './figures/people';

export interface FiguresOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

type XZ = [number, number];
type P3 = [number, number, number];

interface Walker {
  x: number;
  z: number;
  yaw: number;
  /** A number of its own, so that no two move alike. */
  phase: number;
  scale: number;
  fade: number;
  /** Phase of the stride (radians) and how much it is walking (0..1). */
  step: number;
  gait: number;
  /** Steps each foot has taken: a print is left with every new one. */
  steps: [number, number];
  /** The point of its way it is heading for, and on which side it last passed somebody. */
  leg: number;
  side: number;
  /** Which way along it: 1 or -1; for a passer-by, the corner he left last. */
  dir: number;
  /** Seconds left of a stop, or for how long someone has been held up. */
  pause: number;
}

/** Metres covered by two steps of a person. */
const PERSON_STRIDE = 1.26;
const PERSON_REACH = reachOf(PERSON_STRIDE);
/** Middle of a person's sole (sideways, forward) and half its length. */
const SOLE = { x: 0.088, z: 0.043, half: 0.112 } as const;
/** Beyond this distance (metres) nobody can tell whether a foot is on the ground. */
const FEET_SEEN = 70;
/** How many of its latest steps are drawn behind each of a column that is already on its way. */
const STEPS_BEHIND = 9;

/** The heading on a route is taken over this distance on either side (metres). */
const CORNER = 0.35;
/** Room around someone who walks: to walls, and to others (metres). */
const BODY = 0.32;
const APART = 0.42;
/** Ways past somebody: straight on, then farther and farther to one side (radians). */
const PAST = [0, 0.5, 1, 1.55, -0.5, -1, -1.55, 2.2, -2.2] as const;

/** A route through ark-local space. Points with y = 0 lie on the ground. */
class Route {
  readonly pts: P3[];
  readonly cum: number[] = [0];
  /** Its corners are rounded where `round` gives a radius for them. */
  constructor(corners: P3[], round: Record<number, number> = {}) {
    const pts: P3[] = [];
    corners.forEach((c, i) => {
      const r = round[i];
      if (!r) return void pts.push(c);
      const [a, b] = [corners[i - 1], corners[i + 1]];
      const [la, lb] = [a, b].map((p) => Math.hypot(p[0] - c[0], p[2] - c[2]));
      const [ua, ub] = [[(a[0] - c[0]) / la, (a[2] - c[2]) / la], [(b[0] - c[0]) / lb, (b[2] - c[2]) / lb]];
      // A quarter of a circle between two legs that meet at a right angle.
      for (let k = 0; k <= 16; k++) {
        const t = (k / 16) * (Math.PI / 2);
        const [ka, kb] = [r * (1 - Math.sin(t)), r * (1 - Math.cos(t))];
        pts.push([c[0] + ua[0] * ka + ub[0] * kb, c[1], c[2] + ua[1] * ka + ub[1] * kb]);
      }
    });
    this.pts = pts;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay, az] = pts[i - 1];
      const [bx, by, bz] = pts[i];
      this.cum.push(this.cum[i - 1] + Math.hypot(bx - ax, by - ay, bz - az));
    }
  }
  get length(): number {
    return this.cum[this.cum.length - 1];
  }
  /** Writes the local point at distance d into out; returns [heading yaw, onGround]. */
  at(d: number, out: Vector3): { yaw: number; ground: boolean } {
    const P = this.pts;
    const C = this.cum;
    let i = 1;
    while (i < P.length - 1 && d > C[i]) i++;
    // Straight on beyond either end: a body is longer than a point.
    const t = (d - C[i - 1]) / Math.max(1e-4, C[i] - C[i - 1]);
    const a = P[i - 1];
    const b = P[i];
    out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    return { yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), ground: a[1] === 0 && b[1] === 0 };
  }
  private static readonly before = new Vector3();
  private static readonly after = new Vector3();
  /** The same `side` metres to the left of the route, rounding its corners. Returns whether it is on the ground. */
  beside(d: number, side: number, out: Vector3): boolean {
    this.at(d - CORNER, Route.before);
    this.at(d + CORNER, Route.after);
    const dx = Route.after.x - Route.before.x;
    const dz = Route.after.z - Route.before.z;
    const l = Math.hypot(dx, dz) || 1;
    const { ground } = this.at(d, out);
    out.x += (dz / l) * side;
    out.z -= (dx / l) * side;
    return ground;
  }
}

// Procession geometry (ark-local; see ARK in layout.ts).
const RAMP_X = (ARK.ramp.xInner + ARK.ramp.xOuter) / 2;
const SILL = ARK.door.sill;
const INSIDE: P3 = [-ARK.innerHalfX + 2.6, SILL, 0];
/** On the landing, where the way turns to the door, in as wide a bend as fits. */
const LANDING: P3 = [RAMP_X, SILL, 0];
const BEND = 4;
const RAMP_TOP: P3 = [RAMP_X, SILL, ARK.ramp.zHigh];
const RAMP_FOOT: P3 = [RAMP_X, 0, ARK.ramp.zLow];
/** Far end of the terrace, where the column waits. */
const QUEUE_END: P3 = [RAMP_X, 0, ARK_SITE.terraceHalfLength];
const BOARD_ROUTE = new Route([QUEUE_END, RAMP_FOOT, RAMP_TOP, LANDING, INSIDE], { 3: BEND });
const SPACING = 5;
/** The least distance between two groups when one has to wait for the other. */
const CLOSEST = 4.2;
/** How much faster than the others someone goes who has been held up (metres a second). */
const CATCH_UP = 1.2;
/** An ordinary walk (metres a second). */
const WALK = 1.3;
/** How long the passers-by stand and look at the ark being built (seconds). */
const MOCK_PAUSE = 7;
const OUT_SPACING = 4.5;
/** The visitor, or the story's camera when it is down among them. */
const VISITOR = 0.45;
/** From this much on, someone who fades in or out is there. */
const SOLID = 0.3;

/** A bird in flight: body, tail and two wings that beat in the vertex shader (aWing: 0 root .. 1 tip). */
function buildBird(): BufferGeometry {
  const v: number[] = [];
  const w: number[] = [];
  const tri = (...pts: Array<[number, number, number, number]>): void => {
    for (const [x, y, z, k] of pts) {
      v.push(x, y, z);
      w.push(k);
    }
  };
  for (const s of [1, -1]) {
    // Body halves, then inner and outer wing.
    tri([0, 0.05, 0.02, 0], [0, 0, 0.26, 0], [0.055 * s, 0, 0.02, 0]);
    tri([0, 0.05, 0.02, 0], [0.055 * s, 0, 0.02, 0], [0, 0.02, -0.2, 0]);
    tri([0, -0.05, 0.02, 0], [0.055 * s, 0, 0.02, 0], [0, 0, 0.26, 0]);
    tri([0, 0.02, -0.16, 0], [0.07 * s, 0.015, -0.32, 0], [0, 0.015, -0.29, 0]);
    tri([0.03 * s, 0.02, 0.11, 0], [0.27 * s, 0.03, 0.15, 0.5], [0.03 * s, 0.02, -0.08, 0]);
    tri([0.27 * s, 0.03, 0.15, 0.5], [0.24 * s, 0.03, -0.05, 0.45], [0.03 * s, 0.02, -0.08, 0]);
    tri([0.27 * s, 0.03, 0.15, 0.5], [0.6 * s, 0.03, 0.0, 1], [0.24 * s, 0.03, -0.05, 0.45]);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
  g.setAttribute('aWing', new BufferAttribute(new Float32Array(w), 1));
  g.computeVertexNormals();
  return g;
}

interface Member {
  /** Which mesh/instance draws it. */
  mesh: 'person' | number;
  index: number;
  /** Lateral offset within its group (metres). */
  lateral: number;
  stride: number;
  phase: number;
  gait: number;
  fade: number;
  /** Steps each foot has taken. */
  steps: number[];
  /** Its number in the crowd. */
  body: number;
  /** How far it has turned aside where it rests (radians). */
  aside: number;
}

interface ProcessionGroup {
  members: Member[];
  /** Order when boarding and when leaving. */
  boardOrder: number;
  outOrder: number;
  /** Room on the door-level storey (animals only): ark-local centre and side. */
  room: { x: number; z: number; side: number } | null;
  /** Where it ends up on the ledge (ark-local). */
  dest: P3;
  outRoute: Route;
  /** How far it has come on its way aboard and out again, and where the story wanted it then. */
  boarded: number;
  left: number;
  wantIn: number;
  wantOut: number;
  /** How far it was a frame ago: when that is where it still is, it stands. */
  stood: number;
}

export class Figures implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  /** Where everybody is, for whoever wants to pass. */
  readonly crowd = new Crowd();

  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  /** Every person's state; each frame it is dealt out to the fine or the coarse model of its figure. */
  private readonly personCount: number;
  private readonly personKind: Uint8Array;
  private readonly personMatrix: Float32Array;
  private readonly personColor: Float32Array;
  /** Fade, phase of the stride, how much it walks, a number of its own. */
  private readonly personState: Float32Array;
  /** Instanced meshes: the fine models, then the coarse ones. */
  private readonly people: InstancedMesh[] = [];
  private readonly personFade: InstancedBufferAttribute[] = [];
  private readonly personGait: InstancedBufferAttribute[] = [];
  private readonly personFeet: InstancedBufferAttribute[] = [];
  /** Ground under the left and right foot, relative to where each person stands. */
  private readonly personGround: Float32Array;
  private readonly nearDistance: number;
  private readonly slots: number[] = [];
  private readonly animals: InstancedMesh[] = [];
  private readonly animalFade: InstancedBufferAttribute[] = [];
  private readonly animalGait: InstancedBufferAttribute[] = [];
  private readonly animalFeet: InstancedBufferAttribute[] = [];
  private readonly stances: Stance[] = [];
  private readonly prints: Footprints;
  private readonly birds: InstancedMesh;
  private readonly birdFade: InstancedBufferAttribute;

  private readonly town: Walker[] = [];
  private readonly townPlaza: XZ[] = [];
  private readonly townAway: XZ[] = [];
  private readonly townThreshold: number[] = [];
  /** The way of each from the plaza to where they go. */
  private readonly townWays: Point[][] = [];
  private readonly mockers: Walker[] = [];
  private readonly mockPath: XZ[] = [];
  /** From each corner of that path to the next. */
  private readonly mockWays: Point[][] = [];
  /** Whether something that never moves stands there. */
  private standing: (x: number, z: number, r: number) => boolean = () => false;
  /** Seconds spent at each corner of that path and on the way to the next, and all of them together. */
  private readonly mockTimes: number[] = [];
  private mockRound = 0;
  private readonly groups: ProcessionGroup[] = [];
  /** The same in the order in which they leave. */
  private leaving: ProcessionGroup[] = [];
  /** Rooms that no pair has. */
  private spare: Array<{ x: number; z: number; side: number }> = [];
  private readonly believerBase: number;
  private readonly son: Walker;

  private readonly m4 = new Matrix4();
  private readonly m4b = new Matrix4();
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly v = new Vector3();
  private readonly s = new Vector3();
  private readonly fore = new Vector3();
  private readonly hind = new Vector3();
  private readonly foot = new Vector3();
  private readonly turned = new Quaternion();
  /** Height of the ground under each foot of the figure being placed. */
  private readonly under = new Float32Array(4);
  private readonly up = new Vector3(0, 1, 0);
  private readonly boardAnchor = new Vector3();
  private anchorValid = false;

  constructor(opts: FiguresOptions) {
    this.object.name = 'figures';
    const u = opts.uniforms;
    const rand = mulberry32(911);
    const lowQ = opts.quality.level === 'low';
    const shadows = opts.quality.shadows;

    const ditherFrag = (shader: WebGLProgramParametersWithUniforms) => {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vFade;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
if (vFade < 0.999) {
  float dth = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
  if (dth > vFade) discard;
}`,
        );
    };

    const mats = createFigureMaterials(u);
    const birdMat = new MeshStandardMaterial({ color: 0x3a352f, roughness: 1, side: DoubleSide });
    birdMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFade;\nattribute float aWing;\nvarying float vFade;\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vFade = aFade;
float beat = sin(uTime * 11.0 + float(gl_InstanceID) * 1.7);
float lift = (beat * 0.75 + 0.12) * aWing;
transformed.y += abs(position.x) * lift;
transformed.x *= 1.0 - abs(lift) * 0.22;`,
        );
      shader.uniforms.uTime = u.uTime;
      ditherFrag(shader);
    };
    this.materials.push(...mats.all, birdMat);

    // ------------------------------------------------------------------ people
    const townCount = lowQ ? 26 : 40;
    const mockCount = 6;
    const believerGroups = [3, 3, 2];
    const believerCount = believerGroups.reduce((a, b) => a + b, 0);
    const total = townCount + mockCount + believerCount + 1;
    this.personCount = total;
    this.personKind = new Uint8Array(total);
    this.personMatrix = new Float32Array(total * 16);
    this.personColor = new Float32Array(total * 3);
    this.personState = new Float32Array(total * 4);
    this.personGround = new Float32Array(total * 2);
    const tint = new Color();
    for (let i = 0; i < total; i++) {
      // The son is a man in a tunic; the rest alternate.
      this.personKind[i] = i === total - 1 ? 0 : i % 4;
      tint.setHex(UNDYED[Math.floor(rand() * UNDYED.length)]).multiplyScalar(0.8 + rand() * 0.25).toArray(this.personColor, i * 3);
      this.personState[i * 4 + 3] = rand();
    }
    const level = opts.quality.level;
    this.nearDistance = level === 'high' ? 34 : level === 'medium' ? 22 : 12;
    for (const coarse of [level === 'high' ? 1.25 : level === 'medium' ? 1.6 : 2, level === 'low' ? 3.2 : 2.7]) {
      buildPeople(coarse).forEach((geo, k) => {
        const count = this.personKind.reduce((n, kind) => n + (kind === k ? 1 : 0), 0);
        const mesh = new InstancedMesh(geo, mats.person, count);
        const fade = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
        const gait = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
        const feet = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
        geo.setAttribute('aFade', fade);
        geo.setAttribute('aGait', gait);
        geo.setAttribute('aFeet', feet);
        for (let i = 0; i < count; i++) mesh.setColorAt(i, tint);
        mesh.customDepthMaterial = mats.personDepth;
        mesh.castShadow = shadows;
        mesh.receiveShadow = shadows;
        mesh.frustumCulled = false;
        // They move every frame: a sphere around everything keeps picking correct.
        mesh.boundingSphere = new Sphere(new Vector3(), 1e5);
        mesh.count = 0;
        this.geometries.push(geo);
        this.people.push(mesh);
        this.personFade.push(fade);
        this.personGait.push(gait);
        this.personFeet.push(feet);
        this.slots.push(0);
        this.object.add(mesh);
      });
    }

    const walker = (x: number, z: number): Walker => ({ x, z, yaw: rand() * TAU, phase: rand() * 10, scale: 0.92 + rand() * 0.14, fade: 0, step: rand() * TAU, gait: 0, steps: [0, 0], leg: 0, side: 1, dir: -1, pause: 0 });

    const [pcx, pcz] = SETTLEMENT.plaza.center;
    for (let i = 0; i < townCount; i++) {
      const a = rand() * Math.PI * 2;
      const r = 6 + rand() * 13;
      const plaza: XZ = [pcx + Math.cos(a) * r, pcz + Math.sin(a) * r];
      const b = a + (rand() - 0.5) * 0.8;
      const rr = 30 + rand() * 60;
      const away: XZ = [pcx + Math.cos(b) * rr, pcz + Math.sin(b) * rr];
      this.townPlaza.push(plaza);
      this.townAway.push(away);
      this.townThreshold.push(rand());
      this.townWays.push([plaza, away]);
      this.town.push(walker(plaza[0], plaza[1]));
    }

    // Men passing the construction site (outside the procession's side of the terrace).
    const c = Math.cos(ARK_SITE.yaw);
    const sn = Math.sin(ARK_SITE.yaw);
    const site = (lx: number, lz: number): XZ => [ARK_SITE.center[0] + lx * c + lz * sn, ARK_SITE.center[1] - lx * sn + lz * c];
    this.mockPath.push(site(34, 60), site(30, 20), site(36, -30), site(44, -70), site(60, -20), site(55, 40));
    this.mockPath.forEach(([x, z], i) => {
      const [nx, nz] = this.mockPath[(i + 1) % this.mockPath.length];
      this.mockTimes.push(MOCK_PAUSE + Math.hypot(nx - x, nz - z) / WALK);
      this.mockRound += this.mockTimes[i];
      this.mockWays.push([[x, z], [nx, nz]]);
    });
    for (let i = 0; i < total; i++) this.crowd.add();
    for (let i = 0; i < mockCount; i++) {
      const w = walker(this.mockPath[0][0], this.mockPath[0][1]);
      this.mockers.push(w);
    }

    this.believerBase = townCount + mockCount;
    this.son = walker(SON_HILL.standPoint[0], SON_HILL.standPoint[1]);

    // ----------------------------------------------------------------- animals
    for (const kind of ANIMAL_KINDS) {
      const geo = kind.build(level === 'high' ? 1.35 : level === 'medium' ? 1.7 : 2.2);
      this.geometries.push(geo);
      const mesh = new InstancedMesh(geo, mats.animal, 2);
      const [ny, nz] = kind.neck;
      const seed = this.animals.length * 0.37;
      const fade = new InstancedBufferAttribute(new Float32Array([0, ny, nz, seed % 1, 0, ny, nz, (seed + 0.53) % 1]), 4);
      const gait = new InstancedBufferAttribute(new Float32Array(8), 4);
      const feet = new InstancedBufferAttribute(new Float32Array(8), 4);
      geo.setAttribute('aFade', fade);
      geo.setAttribute('aGait', gait);
      geo.setAttribute('aFeet', feet);
      this.stances.push(geo.userData.stance as Stance);
      mesh.customDepthMaterial = mats.animalDepth;
      mesh.frustumCulled = false;
      mesh.boundingSphere = new Sphere(new Vector3(), 1e5);
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      // The two of each pair differ a little in their coats.
      kind.pair.forEach((hex, i) => mesh.setColorAt(i, new Color().setHex(hex)));
      mesh.name = `animal-${kind.name}`;
      this.animals.push(mesh);
      this.animalFade.push(fade);
      this.animalGait.push(gait);
      this.animalFeet.push(feet);
      this.object.add(mesh);
    }

    // ------------------------------------------------------ procession groups
    // Rooms on the door-level storey, nearest the door first, alternating sides.
    const rooms: Array<{ x: number; z: number; side: number }> = [];
    const pitch = ARK.rooms.pitch;
    for (let z = -ARK.innerHalfZ + pitch / 2; z < ARK.innerHalfZ - pitch / 2; z += pitch) {
      for (const side of [1, -1]) {
        if (side < 0 && Math.abs(z) < 7) continue; // the door
        rooms.push({ x: side * (ARK.innerHalfX - 2.2), z, side });
      }
    }
    rooms.sort((a, b) => Math.abs(a.z) - Math.abs(b.z) || b.side - a.side);

    const n = ANIMAL_KINDS.length;
    this.spare = rooms.slice(n);
    const groupCount = n + believerGroups.length;
    const dests: P3[] = [];
    for (let j = 0; j < groupCount; j++) {
      // Spread out over the ledge beside the ark (local -X side, toward the bow) in two rows. They walk
      // along the hull and turn off, each to a place that is not behind anyone who has arrived.
      const far = j % 2;
      const i = Math.floor(j / 2);
      dests.push([(far ? -22.8 : -17.5) - rand() * 0.8, 0, (far ? 44 : 35) + i * 6 + rand() * 1.2]);
    }
    const outRoute = (to: P3): Route => new Route([INSIDE, LANDING, RAMP_TOP, RAMP_FOOT, [RAMP_X, 0, to[2]], to], { 1: BEND, 4: 3 });

    ANIMAL_KINDS.forEach((kind, k) => {
      // The widest walk closest, so that two abreast fit between the hull and the rail of the ramp.
      const lateral = kind.length > 3 ? 0.85 : kind.length > 2 ? 0.95 : 0.75;
      const { shape, height, back } = shapeOf(this.animals[k].geometry);
      const outOrder = believerGroups.length + (n - 1 - k);
      this.groups.push({
        members: [0, 1].map((m) => ({ mesh: k, index: m, lateral: m === 0 ? -lateral : lateral, stride: kind.stride, phase: m * 0.7, gait: 0, fade: 0, steps: [0, 0, 0, 0], body: this.crowd.add(shape, height), aside: 0 })),
        boardOrder: k,
        outOrder,
        // As far back as the trough lets them.
        room: rooms[k] ? { ...rooms[k], x: rooms[k].side * Math.min(ARK.innerHalfX - 2.2, ARK.innerHalfX - 0.92 + back) } : null,
        dest: dests[outOrder],
        outRoute: outRoute(dests[outOrder]),
        boarded: 0,
        left: 0,
        wantIn: 0,
        wantOut: 0,
        stood: 0,
      });
    });
    let pi = this.believerBase;
    believerGroups.forEach((size, gI) => {
      const members: Member[] = [];
      for (let m = 0; m < size; m++) {
        members.push({ mesh: 'person', body: pi, aside: 0, index: pi++, lateral: (m - (size - 1) / 2) * 0.95, stride: PERSON_STRIDE, phase: rand() * 6, gait: 0, fade: 0, steps: [0, 0] });
      }
      // Believers come last when boarding and first when leaving (11:40, 11:48).
      this.groups.push({ members, boardOrder: n + gI, outOrder: gI, room: null, dest: dests[gI], outRoute: outRoute(dests[gI]), boarded: 0, left: 0, wantIn: 0, wantOut: 0, stood: 0 });
    });

    this.leaving = [...this.groups].sort((a, b) => a.outOrder - b.outOrder);

    this.prints = new Footprints(level === 'high' ? 4096 : level === 'medium' ? 2048 : 900, u);
    this.object.add(this.prints.mesh);

    // Pairs of birds flying in through the window gap under the roof, and out again.
    const birdGeo = buildBird();
    this.geometries.push(birdGeo);
    this.birds = new InstancedMesh(birdGeo, birdMat, 6);
    this.birdFade = new InstancedBufferAttribute(new Float32Array(6), 1);
    birdGeo.setAttribute('aFade', this.birdFade);
    this.birds.frustumCulled = false;
    this.object.add(this.birds);

    // ---------------------------------------------------------- interactables
    const plazaG = terrainHeight(pcx, pcz);
    this.interactables.push(
      {
        id: 'people',
        targets: this.people,
        maxDistance: 160,
        isAvailable: OBJECT_AVAILABILITY.people,
        anchor(out: Vector3, env: Readonly<EnvState>): boolean {
          out.set(pcx + 10, plazaG + 4.5, pcz - 10);
          return env.crowd > 0.5;
        },
      },
      {
        id: 'boarding',
        targets: [...this.people, ...this.animals],
        maxDistance: 160,
        isAvailable: OBJECT_AVAILABILITY.boarding,
        anchor: (out: Vector3) => {
          out.copy(this.boardAnchor);
          return this.anchorValid;
        },
      },
    );
  }

  // ---------------------------------------------------------------------------

  /**
   * Once everything is built: everyone gets a place of their own on open ground, not where the
   * story's camera or the visitor comes down (`open`), and a way there round what stands between.
   */
  settle(solid: SolidWorld, open: readonly Point[] = []): void {
    solid.crowd = this.crowd;
    const { standing } = solid;
    this.standing = standing;
    const kept: Point[] = [...open, ...CHAPTERS.filter((c) => c.spawn.space === 'world').map((c): Point => [c.spawn.x, c.spawn.z])];
    const taken: Point[] = [];
    /** The nearest free spot to where chance has put someone. */
    const spot = ([x, z]: Point): XZ => {
      for (let r = 0; r < 16; r += 0.6) {
        for (let k = 0; k < (r ? 14 : 1); k++) {
          const p: XZ = [x + Math.cos(k * 0.449) * r, z + Math.sin(k * 0.449) * r];
          const far = (q: Point, d: number): boolean => Math.hypot(q[0] - p[0], q[1] - p[1]) > d;
          if (standing(p[0], p[1], 0.6) || !taken.every((q) => far(q, 1.1)) || !kept.every((q) => far(q, 1.6))) continue;
          taken.push(p);
          return p;
        }
      }
      return [x, z];
    };
    this.town.forEach((w, i) => {
      this.townPlaza[i] = spot(this.townPlaza[i]);
      this.townAway[i] = spot(this.townAway[i]);
      [w.x, w.z] = this.townPlaza[i];
    });
    this.town.forEach((_, i) => {
      const [plaza, away] = [this.townPlaza[i], this.townAway[i]];
      // Not close by where others will be standing.
      const others = this.townAway.filter((p) => p !== away);
      const round = this.wayRound(plaza, away, (x, z) => others.some((p) => Math.abs(p[0] - x) < 0.95 && Math.abs(p[1] - z) < 0.95));
      this.townWays[i] = [plaza, ...(round ?? this.wayRound(plaza, away) ?? [])];
    });
    this.stow(solid);
    this.mockPath.forEach((p, i) => (this.mockPath[i] = spot(p)));
    this.mockRound = 0;
    this.mockPath.forEach((p, i) => {
      const w = [p, ...(this.wayRound(p, this.mockPath[(i + 1) % this.mockPath.length]) ?? [])];
      this.mockWays[i] = w;
      this.mockTimes[i] = MOCK_PAUSE + w.reduce((l, q, k) => l + (k ? Math.hypot(q[0] - w[k - 1][0], q[1] - w[k - 1][1]) : 0), 0) / WALK;
      this.mockRound += this.mockTimes[i];
    });
  }

  /** A way on foot round everything that stands between, and round where somebody is `taken` to be. */
  private wayRound(from: Point, to: Point, taken: (x: number, z: number) => boolean = () => false): Point[] | null {
    const blocked = (x: number, z: number, r: number): boolean => this.standing(x, z, r) || taken(x, z);
    return straight(from, to, blocked, 0.45) ? [to] : detour(from, to, blocked, 0.45, { cell: 0.8, pad: 14 });
  }

  /** Somebody who gets no farther looks for another way, round those who stand there now. */
  private turnBack(i: number, w: Walker): void {
    const way = this.townWays[i];
    const here: Point = [w.x, w.z];
    const y = terrainHeight(w.x, w.z);
    const end = w.dir > 0 ? way[way.length - 1] : way[0];
    const round = this.wayRound(here, end, (x, z) => this.crowd.depth(x, z, y, y + 1.7, 0.5, i) > 0);
    if (!round) return;
    if (w.dir > 0) {
      this.townWays[i] = [...way.slice(0, w.leg), here, ...round];
      w.leg++;
    } else {
      this.townWays[i] = [...round.reverse(), here, ...way.slice(w.leg + 1)];
      w.leg = round.length - 1;
    }
  }

  /** Moves the pairs a little in their rooms where stores stand, or one room on. */
  private stow(solid: SolidWorld): void {
    for (const g of this.groups) {
      if (!g.room) continue;
      search: for (const room of [g.room, ...this.spare.map((r) => ({ ...r, x: r.side * Math.abs(g.room!.x) }))]) {
        for (const dz of [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3, 0.4, -0.4]) {
          const at = { ...room, z: room.z + dz };
          if (g.members.some((mem) => {
            const [x, z, yaw] = this.inRoom(mem, at);
            return this.crowd.reaches(mem.body, x, z, yaw, (px, pz, r) => solid.stowed(px, pz, SILL, r - 0.04));
          })) continue;
          this.spare = this.spare.filter((r) => r.z !== room.z || r.side !== room.side);
          g.room = at;
          break search;
        }
      }
    }
  }

  /** Where an animal stands in its room, in the ark's space: x, z and heading. */
  private inRoom(mem: Member, room: { x: number; z: number; side: number }): [number, number, number] {
    // Close enough to each other to be clear of the stores by the partitions.
    return [room.x, room.z + Math.sign(mem.lateral) * Math.min(0.75, Math.abs(mem.lateral)) * 1.1, -room.side * Math.PI * 0.5 + mem.lateral * 0.12];
  }

  /** How deep someone on foot would reach into anybody there, or into the visitor. */
  private touch(i: number, x: number, z: number, y: number, ctx: FrameContext): number {
    const cam = ctx.camera.position;
    const others = this.crowd.depth(x, z, y, y + 1.7, APART, i);
    return Math.abs(cam.y - y - 1.7) > 1.2 ? others : Math.max(others, APART + VISITOR - Math.hypot(cam.x - x, cam.z - z));
  }

  /** One step of someone on foot toward a point, round whoever is in the way. Returns how far they came. */
  private walkTo(i: number, w: Walker, to: Point, ctx: FrameContext): number {
    const { dt } = ctx;
    const [dx, dz] = [to[0] - w.x, to[1] - w.z];
    const straightOn = Math.min(Math.hypot(dx, dz), WALK * dt);
    if (straightOn <= 0) return 0;
    const heading = Math.atan2(dx, dz);
    const y = terrainHeight(w.x, w.z);
    const now = this.touch(i, w.x, w.z, y, ctx);
    for (const turn of PAST) {
      const a = heading + turn * w.side;
      const l = turn ? WALK * dt * 0.8 : straightOn;
      const [x, z] = [w.x + Math.sin(a) * l, w.z + Math.cos(a) * l];
      const deep = this.touch(i, x, z, y, ctx);
      if ((deep > 0 && deep >= now) || (this.standing(x, z, BODY) && !this.standing(w.x, w.z, BODY))) continue;
      if (turn < 0) w.side = -w.side;
      w.x = x;
      w.z = z;
      w.yaw = dampAngle(w.yaw, a, 4, dt);
      return l;
    }
    return 0;
  }

  private writePerson(i: number, m: Matrix4, fade: number, phase: number, gait: number): void {
    m.toArray(this.personMatrix, i * 16);
    this.personState[i * 4] = fade;
    this.personState[i * 4 + 1] = phase;
    this.personState[i * 4 + 2] = gait;
  }

  private setPerson(i: number, x: number, y: number, z: number, yaw: number, scale: number, fade: number, phase: number, gait: number, left = 0, right = 0): void {
    this.personGround[i * 2] = left / scale;
    this.personGround[i * 2 + 1] = right / scale;
    this.q.setFromAxisAngle(this.up, yaw);
    this.v.set(x, y, z);
    this.s.setScalar(scale);
    this.m4.compose(this.v, this.q, this.s);
    this.writePerson(i, this.m4, fade, phase, gait);
    this.crowd.set(i, x, y, z, yaw, fade > SOLID);
  }

  /** Deals everyone who is visible to the fine model nearby and the coarse one farther off. */
  private dealPeople(camera: PerspectiveCamera): void {
    const kinds = this.people.length / 2;
    this.slots.fill(0);
    const M = this.personMatrix;
    const S = this.personState;
    const C = this.personColor;
    const cam = camera.position;
    const reach = this.nearDistance * this.nearDistance;
    for (let i = 0; i < this.personCount; i++) {
      if (S[i * 4] <= 0) continue;
      const o = i * 16;
      const dx = M[o + 12] - cam.x;
      const dy = M[o + 13] - cam.y;
      const dz = M[o + 14] - cam.z;
      const k = this.personKind[i] + (dx * dx + dy * dy + dz * dz < reach ? 0 : kinds);
      const slot = this.slots[k]++;
      const mesh = this.people[k];
      const to = mesh.instanceMatrix.array;
      for (let j = 0; j < 16; j++) to[slot * 16 + j] = M[o + j];
      mesh.instanceColor?.setXYZ(slot, C[i * 3], C[i * 3 + 1], C[i * 3 + 2]);
      this.personFade[k].setXYZW(slot, S[i * 4], 0, 0, S[i * 4 + 3]);
      this.personGait[k].setXYZW(slot, S[i * 4 + 1], S[i * 4 + 2], PERSON_REACH, 0);
      this.personFeet[k].setXY(slot, this.personGround[i * 2], this.personGround[i * 2 + 1]);
    }
    for (let k = 0; k < this.people.length; k++) {
      const mesh = this.people[k];
      mesh.count = this.slots[k];
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      this.personFade[k].needsUpdate = true;
      this.personGait[k].needsUpdate = true;
      this.personFeet[k].needsUpdate = true;
    }
  }

  /** Advances a walker's stride by the ground it covered this frame. */
  private stride(w: Walker, moved: number, dt: number): void {
    const walking = dt > 0 && moved / dt > 0.12;
    w.step += (moved / (PERSON_STRIDE * w.scale)) * TAU;
    w.gait = dt > 0 ? damp(w.gait, walking ? 1 : 0, 7, dt) : 0;
  }

  /** Draws someone walking about on the open ground, foot by foot, with the prints they leave. */
  private walkOnGround(i: number, w: Walker, ctx: FrameContext): void {
    const y = terrainHeight(w.x, w.z);
    const under = [0, 0];
    const cam = ctx.camera.position;
    if (w.fade > 0 && Math.hypot(w.x - cam.x, y - cam.y, w.z - cam.z) < FEET_SEEN) {
      const s = Math.sin(w.yaw);
      const c = Math.cos(w.yaw);
      for (let k = 0; k < 2; k++) {
        const cycle = w.step / TAU + TWO_BEATS[k];
        const count = Math.floor(cycle);
        const side = (k ? SOLE.x : -SOLE.x) * w.scale;
        const ahead = (SOLE.z + footAlong(cycle - count) * PERSON_REACH * w.gait) * w.scale;
        const x = w.x + s * ahead + c * side;
        const z = w.z + c * ahead - s * side;
        under[k] = terrainHeight(x, z) - y;
        if (count !== w.steps[k] && !ctx.jumped && w.gait > 0.6 && w.fade > 0.9) this.prints.press('sandal', x, z, w.yaw, SOLE.half * w.scale, 0.75, k === 1, ctx.time);
        w.steps[k] = count;
      }
    }
    this.setPerson(i, w.x, y, w.z, w.yaw, w.scale, w.fade, w.step, w.gait, under[0], under[1]);
  }

  /** World position on a route, on the ground or on the ark. Returns whether it is earth, which takes prints. */
  private onRoute(route: Route, ark: Readonly<ArkPose>, d: number, side: number, out: Vector3): boolean {
    const earth = route.beside(d, side, out);
    out.applyMatrix4(ark.matrix);
    if (earth) out.y = terrainHeight(out.x, out.z);
    return earth;
  }

  /** Where a procession member is `d` metres along its route (this.v, this.fore, this.hind); returns its heading. */
  private poseOnRoute(mem: Member, route: Route, ark: Readonly<ArkPose>, d: number): number {
    const stance = mem.mesh === 'person' ? null : this.stances[mem.mesh];
    const fore = stance ? stance.z[0] : 0.3;
    const hind = stance ? stance.z[1] : -0.3;
    this.onRoute(route, ark, d + fore, mem.lateral, this.fore);
    this.onRoute(route, ark, d + hind, mem.lateral, this.hind);
    this.v.lerpVectors(this.hind, this.fore, -hind / (fore - hind));
    if (!stance) this.onRoute(route, ark, d, mem.lateral, this.v);
    return Math.atan2(this.fore.x - this.hind.x, this.fore.z - this.hind.z);
  }

  /** How deep a body of the procession would reach into the visitor there. */
  private meetsVisitor(mem: Member, at: Vector3, yaw: number, ctx: FrameContext): number {
    const cam = ctx.camera.position;
    return this.crowd.meets(mem.body, at.x, at.y, at.z, yaw, cam.x, cam.z, cam.y - 1.7, cam.y + 0.1, VISITOR);
  }

  /**
   * How far a group has come: as far as the story wants it, unless the visitor stands in its way
   * or the group in front had to wait. Held up, it catches up by and by.
   */
  private follow(g: ProcessionGroup, route: Route, was: number, want: number, wanted: number, front: number, ctx: FrameContext): number {
    if (ctx.jumped || want <= was) return want;
    const d = Math.min(want, was + Math.max(0, want - wanted) + CATCH_UP * ctx.dt, Math.max(was, front - CLOSEST));
    route.at(d, this.v);
    const cam = ctx.camera.position;
    if (this.v.applyMatrix4(ctx.ark.matrix).distanceTo(cam) > 8) return d;
    const blocked = g.members.some((mem) => {
      const then = this.meetsVisitor(mem, this.v, this.poseOnRoute(mem, route, ctx.ark, Math.max(0, d)), ctx);
      return then > 0 && then > this.meetsVisitor(mem, this.v, this.poseOnRoute(mem, route, ctx.ark, Math.max(0, was)), ctx);
    });
    return blocked ? was : d;
  }

  /**
   * Places a procession member `d` metres along its route, `turned` away from the way it leads.
   * An animal stands on its fore and its hind feet, so its body follows the slope between them
   * and rounds the corners; each foot is then given the height of the ground below it.
   */
  private placeOnRoute(mem: Member, route: Route, ctx: FrameContext, d: number, turned: number, fade: number): void {
    const ark = ctx.ark;
    const person = mem.mesh === 'person';
    const own = person ? mem.index * 1.7 : mem.index * 1.9 + (mem.mesh as number);
    const beats = person ? TWO_BEATS : FOUR_BEATS;
    const stance = person ? null : this.stances[mem.mesh as number];
    const reach = reachOf(mem.stride);
    const F = this.fore;
    const B = this.hind;
    const yaw = this.poseOnRoute(mem, route, ark, d);
    const pitch = stance ? Math.atan2(F.y - B.y, Math.hypot(F.x - B.x, F.z - B.z)) : 0;
    const at = this.v;

    // On a slope the legs stay upright, so the feet are a little downhill of the shoulders and haunches.
    const lean = stance ? -Math.tan(pitch) * stance.legs[0].hip[0] * 0.5 : 0;
    const under = this.under.fill(0);
    const cam = ctx.camera.position;
    const seen = fade > 0 && Math.hypot(at.x - cam.x, at.y - cam.y, at.z - cam.z) < FEET_SEEN;
    for (let i = 0; i < beats.length; i++) {
      const cycle = d / mem.stride + own / TAU + beats[i];
      const count = Math.floor(cycle);
      const pair = i >> 1;
      const left = person ? i === 1 : i % 2 === 0;
      const side = mem.lateral + (left ? 1 : -1) * (stance ? stance.x[pair] : SOLE.x);
      const place = stance ? stance.z[pair] : SOLE.z;
      if (seen) {
        const ahead = place + footAlong(cycle - count) * reach * mem.gait + lean;
        this.onRoute(route, ark, d + ahead * Math.cos(pitch), side, this.foot);
        under[i] = (this.foot.y - at.y - ahead * Math.sin(pitch)) * Math.cos(pitch);
      }
      // A print where each new step came down; after a jump, also for the steps before it.
      const from = ctx.jumped ? count - STEPS_BEHIND : Math.max(mem.steps[i], count - 3);
      if (mem.gait > 0.6 && fade > 0.9 && (seen || ctx.jumped)) {
        for (let n = from + 1; n <= count; n++) {
          const then = (n - beats[i] - own / TAU) * mem.stride;
          if (then < 0 || !this.onRoute(route, ark, then + place + reach, side, this.foot)) continue;
          const kind: PrintKind = stance ? ANIMAL_KINDS[mem.mesh as number].print : 'sandal';
          this.prints.press(kind, this.foot.x, this.foot.z, yaw, stance ? stance.half[pair] : SOLE.half, 0.9, left, ctx.time - (count - n) * 0.8);
        }
      }
      mem.steps[i] = count;
    }

    if (person) {
      this.setPerson(mem.index, at.x, at.y, at.z, yaw + turned, 1, fade, mem.phase + own, mem.gait, under[0], under[1]);
      return;
    }
    this.crowd.set(mem.body, at.x, at.y, at.z, yaw + turned, fade > SOLID, Math.tan(pitch));
    this.q.setFromEuler(this.e.set(-pitch, yaw + turned, 0, 'YXZ'));
    this.writeAnimal(mem, fade, mem.phase + own, reach, lean, under);
  }

  /** Writes the animal standing at this.v, turned by this.q. */
  private writeAnimal(mem: Member, fade: number, phase: number, reach: number, lean: number, under: Float32Array): void {
    const k = mem.mesh as number;
    this.s.setScalar(fade > 0 ? 1 : 0.0001);
    this.animals[k].setMatrixAt(mem.index, this.m4.compose(this.v, this.q, this.s));
    this.animalFade[k].setX(mem.index, fade);
    this.animalGait[k].setXYZW(mem.index, phase, mem.gait, reach, lean);
    this.animalFeet[k].setXYZW(mem.index, under[0], under[1], under[2], under[3]);
  }

  /** Places an animal at rest on the ark's own floor, which carries it along. */
  private placeInRoom(mem: Member, ctx: FrameContext, lx: number, ly: number, lz: number, localYaw: number): void {
    const { ark } = ctx;
    this.v.set(lx, ly, lz).applyMatrix4(ark.matrix);
    // Not on top of a visitor who happens to stand there.
    if (mem.fade === 0 && this.meetsVisitor(mem, this.v, ark.yaw + localYaw, ctx) > 0) {
      this.hideMember(mem);
      return;
    }
    mem.fade = 1;
    this.crowd.set(mem.body, this.v.x, this.v.y, this.v.z, ark.yaw + localYaw, true);
    this.q.setFromRotationMatrix(ark.matrix).multiply(this.turned.setFromAxisAngle(this.up, localYaw));
    mem.gait = 0;
    this.writeAnimal(mem, 1, mem.phase + mem.index * 1.9 + (mem.mesh as number), 0, 0, this.under.fill(0));
  }

  private hideMember(mem: Member): void {
    this.m4b.makeScale(0.0001, 0.0001, 0.0001);
    if (mem.mesh === 'person') {
      this.writePerson(mem.index, this.m4b, 0, 0, 0);
    } else {
      this.animals[mem.mesh].setMatrixAt(mem.index, this.m4b);
      this.animalFade[mem.mesh].setX(mem.index, 0);
    }
    mem.fade = 0;
    this.crowd.set(mem.body, 0, 0, 0, 0, false);
  }

  private updateProcession(ctx: FrameContext): void {
    const env = ctx.env;
    const ark = ctx.ark;
    const dt = ctx.dt;
    const G = this.groups.length;
    const R = BOARD_ROUTE.length;
    // Column positions: the head starts near the ramp foot with the column queued behind.
    const columnLen = (G - 1) * SPACING;
    const head = columnLen + clamp01(env.boarding) * R;
    const gathering = env.arkBuild > 0.99 && env.boarding < 1 && env.disembark <= 0;
    const gatherFade = env.boarding > 0 ? 1 : smoothstep(0.4, 0.7, env.springs);
    let maxOut = 0;
    for (const g of this.groups) maxOut = Math.max(maxOut, g.outRoute.length);
    const outHead = clamp01(env.disembark) * (maxOut + (G - 1) * OUT_SPACING);
    const onLedge = env.arkPath > 0.95 && ark.grounded;
    this.anchorValid = false;

    const active = gathering || env.boarding > 0;
    let front = Infinity;
    for (const g of this.groups) {
      const want = head - g.boardOrder * SPACING;
      g.boarded = active && ark.rampEnabled ? this.follow(g, BOARD_ROUTE, g.boarded, want, g.wantIn, front, ctx) : want;
      g.wantIn = want;
      front = g.boarded < R ? g.boarded : Infinity;
    }
    front = Infinity;
    for (const g of this.leaving) {
      const want = onLedge ? outHead - g.outOrder * OUT_SPACING : 0;
      g.left = onLedge && want > 0 ? this.follow(g, g.outRoute, Math.max(0, g.left), want, Math.max(0, g.wantOut), front, ctx) : want;
      g.wantOut = want;
      front = g.left < g.outRoute.length ? g.left : Infinity;
    }

    for (const g of this.groups) {
      const dB = g.boarded;
      const dO = g.left;
      for (const mem of g.members) {
        let walking: boolean;
        if (dO > 0) {
          // Leaving the ark onto the ledge, then resting where they arrive, turned a little aside from each other.
          const route = g.outRoute;
          const d = Math.min(dO, route.length);
          walking = dO < route.length && dO !== g.stood;
          mem.phase = (d / mem.stride) * TAU;
          mem.gait = damp(mem.gait, walking ? 1 : 0, 6, ctx.jumped ? 1 : dt);
          const rest = dO < route.length ? 0 : Math.sign(mem.lateral) * (0.05 + Math.abs(Math.sin(mem.index * 2.1 + mem.lateral)) * (Math.abs(mem.lateral) === 0.85 ? 0 : 0.18));
          mem.aside = damp(mem.aside, rest, 2, ctx.jumped ? 10 : dt);
          this.placeOnRoute(mem, route, ctx, d, mem.aside, 1);
          if (!this.anchorValid && walking) {
            this.boardAnchor.copy(this.v).y += 5;
            this.anchorValid = true;
          }
        } else if (dB >= R) {
          // Inside: animals in their rooms; the believers are out of sight.
          if (g.room && mem.mesh !== 'person') {
            const [x, z, yaw] = this.inRoom(mem, g.room);
            this.placeInRoom(mem, ctx, x, SILL, z, yaw);
          } else this.hideMember(mem);
        } else if (active) {
          const d = Math.max(0, dB);
          walking = env.boarding > 0.0005 && d > 0 && dB !== g.stood;
          mem.phase = (d / mem.stride) * TAU;
          mem.gait = damp(mem.gait, walking ? 1 : 0, 6, ctx.jumped ? 1 : dt);
          // Fade out just inside the door.
          const fade = gatherFade * (1 - smoothstep(R - 2.5, R, d));
          this.placeOnRoute(mem, BOARD_ROUTE, ctx, d, 0, fade);
          if (!this.anchorValid && d < R - 3) {
            this.boardAnchor.copy(this.v).y += 5;
            this.anchorValid = true;
          }
        } else {
          this.hideMember(mem);
        }
      }
      g.stood = dO > 0 ? dO : dB;
    }

    // Shut away in their rooms, the animals are seen only from inside the ark.
    const away = env.boarding >= 1 && env.disembark <= 0 && !ctx.viewer.inHold;
    for (let k = 0; k < this.animals.length; k++) {
      const seen = !away && (this.animalFade[k].getX(0) > 0 || this.animalFade[k].getX(1) > 0);
      this.animals[k].visible = seen;
      if (!seen) continue;
      this.animals[k].instanceMatrix.needsUpdate = true;
      this.animalFade[k].needsUpdate = true;
      this.animalGait[k].needsUpdate = true;
      this.animalFeet[k].needsUpdate = true;
    }

    // Birds: in through the window gap while boarding, out again when leaving.
    const inP = env.boarding;
    const outP = onLedge ? env.disembark : 0;
    for (let i = 0; i < 6; i++) {
      const pair = Math.floor(i / 2);
      const goingOut = outP > 0;
      const local = goingOut ? clamp01((outP - 0.05 - pair * 0.1) / 0.3) : clamp01((inP - 0.15 - pair * 0.12) / 0.25);
      const active = goingOut ? local > 0 && local < 1 : inP > 0 && local > 0 && local < 1;
      const fade = active ? (goingOut ? 1 - smoothstep(0.75, 1, local) : 1 - smoothstep(0.85, 1, local)) : 0;
      // Window gap point on the hull side, and a far point out over the land.
      const gx = -ARK.beam / 2 - 0.3;
      const gy = ARK.wallTop + 0.25;
      // Midway between two of the posts in it, which stand five cubits apart.
      const gz = 12.87 + pair * 20 * CUBIT;
      const fx = gx - 120 - pair * 25;
      const fy = gy + 30 + pair * 6;
      const fz = gz + 60 - pair * 40;
      const t = goingOut ? local : 1 - local;
      const lx = gx + (fx - gx) * t + (i % 2) * 1.4;
      // Level until they are clear of the eaves.
      const ly = gy + ((fy - gy) * t + Math.sin(t * 8 + i) * 2 * t) * smoothstep(0.01, 0.12, t);
      const lz = gz + (fz - gz) * t;
      this.v.set(lx, ly, lz).applyMatrix4(ark.matrix);
      const heading = ark.yaw + Math.atan2(goingOut ? fx - gx : gx - fx, goingOut ? fz - gz : gz - fz);
      this.q.setFromAxisAngle(this.up, heading);
      this.s.setScalar(fade > 0 ? 1 : 0.0001);
      this.m4.compose(this.v, this.q, this.s);
      this.birds.setMatrixAt(i, this.m4);
      this.birdFade.setX(i, fade);
    }
    this.birds.instanceMatrix.needsUpdate = true;
    this.birdFade.needsUpdate = true;
  }

  /** Puts a passer-by where he would be after so many seconds on his round. */
  private setOut(w: Walker, seconds: number): void {
    let left = seconds % this.mockRound;
    let a = 0;
    while (a < this.mockPath.length - 1 && left >= this.mockTimes[a]) left -= this.mockTimes[a++];
    const way = this.mockWays[a];
    Object.assign(w, { dir: a, leg: 1, pause: Math.max(0, MOCK_PAUSE - left), x: way[0][0], z: way[0][1] });
    for (let on = Math.max(0, left - MOCK_PAUSE) * WALK; w.leg < way.length; w.leg++) {
      const [[ax, az], [bx, bz]] = [way[w.leg - 1], way[w.leg]];
      const l = Math.hypot(bx - ax, bz - az);
      w.yaw = Math.atan2(bx - ax, bz - az);
      const k = Math.min(1, on / l);
      w.x = ax + (bx - ax) * k;
      w.z = az + (bz - az) * k;
      if (on < l) break;
      on -= l;
    }
    w.leg = Math.min(w.leg, way.length - 1);
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const dt = ctx.dt;
    const t = ctx.time;
    let idx = 0;
    const [pcx, pcz] = SETTLEMENT.plaza.center;
    // Another moment of the story: the prints of this one are gone.
    if (ctx.jumped) this.prints.clear();

    // ---- Townspeople: gather (crowd 1) → drift away (→ 0.35) → indoors (→ 0)
    const leave = smoothstep(1, 0.4, env.crowd);
    for (let i = 0; i < this.town.length; i++) {
      const w = this.town[i];
      const th = this.townThreshold[i];
      const goAway = leave > th * 0.9;
      const way = this.townWays[i];
      const end = goAway ? way.length - 1 : 0;
      const dir = goAway ? 1 : -1;
      let step = 0;
      if (ctx.jumped) {
        [w.x, w.z] = way[end];
        w.leg = end;
        w.dir = dir;
        w.pause = 0;
      } else {
        if (dir !== w.dir) w.leg = Math.max(0, Math.min(way.length - 1, w.leg + dir));
        w.dir = dir;
        if (w.leg !== end && Math.hypot(way[w.leg][0] - w.x, way[w.leg][1] - w.z) < 0.4) w.leg += dir;
        const left = Math.hypot(way[w.leg][0] - w.x, way[w.leg][1] - w.z);
        if (left > 0.3) step = this.walkTo(i, w, way[w.leg], ctx);
        // `pause`: how long he has come no nearer. Close to where he wants to be, he leaves it at that.
        const nearer = left - Math.hypot(way[w.leg][0] - w.x, way[w.leg][1] - w.z) > 0.2 * WALK * dt;
        w.pause = left <= 0.3 || nearer ? 0 : w.pause + dt;
        if (w.pause > 2.5 && (w.leg !== end || left > 2)) {
          this.turnBack(i, w);
          w.pause = 0;
        }
      }
      this.stride(w, step, dt);
      if (!step && !goAway) {
        const face = Math.atan2(pcx - w.x, pcz - w.z) + Math.sin(t * 0.13 + w.phase) * 0.9;
        w.yaw = ctx.jumped ? face : dampAngle(w.yaw, face, 2.5, dt);
      }
      const visible = env.crowd > th * 0.35 + 0.02;
      w.fade = clamp01(w.fade + (visible ? 1 : -1) * dt * 0.8);
      if (ctx.jumped) w.fade = visible ? 1 : 0;
      this.walkOnGround(idx++, w, ctx);
    }

    // ---- Men passing the construction site (11:38)
    const passVisible = env.work > 0.5 && env.crowd > 0.2;
    for (let i = 0; i < this.mockers.length; i++) {
      const w = this.mockers[i];
      // They walk round at an ordinary pace and stop at every corner to look.
      let step = 0;
      if (ctx.jumped || (w.fade <= 0 && !passVisible)) this.setOut(w, t + (i / this.mockers.length) * this.mockRound);
      else if (w.pause > 0) w.pause -= dt;
      else {
        const way = this.mockWays[w.dir];
        step = this.walkTo(idx, w, way[w.leg], ctx);
        const left = Math.hypot(way[w.leg][0] - w.x, way[w.leg][1] - w.z);
        const last = w.leg === way.length - 1;
        // At a corner where somebody stands, a little before it.
        if (left < 0.3 || (last && dt > 0 && step === 0 && left < 1.8)) {
          if (last) Object.assign(w, { dir: (w.dir + 1) % this.mockPath.length, leg: 1, pause: MOCK_PAUSE });
          else w.leg++;
        }
      }
      this.stride(w, step, dt);
      if (w.pause > 0 || ctx.jumped) {
        const heading = w.pause > 0 ? Math.atan2(ARK_SITE.center[0] - w.x, ARK_SITE.center[1] - w.z) : w.yaw;
        w.yaw = ctx.jumped ? heading : dampAngle(w.yaw, heading, 3, dt);
      }
      w.fade = clamp01(w.fade + (passVisible ? 1 : -1) * dt * 0.6);
      if (ctx.jumped) w.fade = passVisible ? 1 : 0;
      this.walkOnGround(idx++, w, ctx);
    }

    // ---- The procession (believers' person instances are set inside).
    this.updateProcession(ctx);

    // ---- The son on the hill
    {
      const w = this.son;
      const y = terrainHeight(w.x, w.z);
      const yaw = Math.atan2(ctx.ark.position.x - w.x, ctx.ark.position.z - w.z) + 0.4;
      const fade = env.son * (1 - smoothstep(y - 0.5, y + 0.4, env.waterLevel));
      this.setPerson(this.personCount - 1, w.x, y, w.z, yaw, 1, fade, 0, 0);
    }
    this.dealPeople(ctx.camera);
    this.prints.update();
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.prints.dispose();
    this.geometries.length = 0;
    this.materials.length = 0;
    this.object.clear();
  }
}

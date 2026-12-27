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
import type { ArkPose, EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, damp, dampAngle, mulberry32, smoothstep, TAU } from '../core/math';
import { OBJECT_AVAILABILITY } from '../content/objects';
import { ARK, ARK_SITE, SETTLEMENT, SON_HILL } from './layout';
import { terrainHeight } from './terrainHeight';
import { ANIMAL_KINDS } from './figures/animals';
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

/** Corners of a route are taken over this distance on either side (metres). */
const CORNER = 1.1;

/** A route through ark-local space. Points with y = 0 lie on the ground. */
class Route {
  readonly pts: P3[];
  readonly cum: number[] = [0];
  constructor(pts: P3[]) {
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
const DOOR: P3 = [-ARK.beam / 2 + 0.2, SILL, 0];
const LANDING: P3 = [(ARK.landing.x0 + ARK.landing.x1) / 2, SILL, 0];
const RAMP_TOP: P3 = [RAMP_X, SILL, ARK.ramp.zHigh];
const RAMP_FOOT: P3 = [RAMP_X, 0, ARK.ramp.zLow];
/** Far end of the terrace, where the column waits. */
const QUEUE_END: P3 = [RAMP_X, 0, ARK_SITE.terraceHalfLength];
const BOARD_ROUTE = new Route([QUEUE_END, RAMP_FOOT, RAMP_TOP, LANDING, DOOR, INSIDE]);
const SPACING = 5;
/** An ordinary walk (metres a second). */
const WALK = 1.3;
/** How long the passers-by stand and look at the ark being built (seconds). */
const MOCK_PAUSE = 7;
const OUT_SPACING = 4;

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
  obstacle: Obstacle | null;
}

export class Figures implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  /** Ark-local obstacles for the pairs resting in their rooms (inactive while a room is empty). */
  readonly roomObstacles: Obstacle[] = [];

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
  private readonly mockers: Walker[] = [];
  private readonly mockPath: XZ[] = [];
  /** Seconds spent at each corner of that path and on the way to the next, and all of them together. */
  private readonly mockTimes: number[] = [];
  private mockRound = 0;
  private readonly groups: ProcessionGroup[] = [];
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

    const walker = (x: number, z: number): Walker => ({ x, z, yaw: rand() * TAU, phase: rand() * 10, scale: 0.92 + rand() * 0.14, fade: 0, step: rand() * TAU, gait: 0, steps: [0, 0] });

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
    });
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
    const groupCount = n + believerGroups.length;
    const dests: P3[] = [];
    for (let j = 0; j < groupCount; j++) {
      // Spread out over the ledge beside the ark (local -X side, toward the bow).
      const row = j % 3;
      const colI = Math.floor(j / 3);
      dests.push([-17 - row * 5.5 - rand() * 2, 0, 38 + colI * 10 + rand() * 4]);
    }
    const outBase: P3[] = [INSIDE, DOOR, LANDING, RAMP_TOP, RAMP_FOOT, [RAMP_X, 0, ARK.ramp.zLow + 14]];

    ANIMAL_KINDS.forEach((kind, k) => {
      const lateral = kind.length > 3 ? 1.05 : kind.length > 2 ? 0.95 : 0.75;
      const outOrder = believerGroups.length + (n - 1 - k);
      this.groups.push({
        members: [0, 1].map((m) => ({ mesh: k, index: m, lateral: m === 0 ? -lateral : lateral, stride: kind.stride, phase: m * 0.7, gait: 0, fade: 0, steps: [0, 0, 0, 0] })),
        boardOrder: k,
        outOrder,
        room: rooms[k] ?? null,
        dest: dests[outOrder],
        outRoute: new Route([...outBase, dests[outOrder]]),
        obstacle: null,
      });
      const g = this.groups[this.groups.length - 1];
      if (g.room) {
        g.obstacle = { kind: 'circle', space: 'ark', x: g.room.x, z: g.room.z, r: 1.7, yMin: -1e6, yMax: -1e6 };
        this.roomObstacles.push(g.obstacle);
      }
    });
    let pi = this.believerBase;
    believerGroups.forEach((size, gI) => {
      const members: Member[] = [];
      for (let m = 0; m < size; m++) {
        members.push({ mesh: 'person', index: pi++, lateral: (m - (size - 1) / 2) * 0.95, stride: PERSON_STRIDE, phase: rand() * 6, gait: 0, fade: 0, steps: [0, 0] });
      }
      // Believers come last when boarding and first when leaving (11:40, 11:48).
      this.groups.push({ members, boardOrder: n + gI, outOrder: gI, room: null, dest: dests[gI], outRoute: new Route([...outBase, dests[gI]]), obstacle: null });
    });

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
    const fore = stance ? stance.z[0] : 0.3;
    const hind = stance ? stance.z[1] : -0.3;
    const F = this.fore;
    const B = this.hind;
    this.onRoute(route, ark, d + fore, mem.lateral, F);
    this.onRoute(route, ark, d + hind, mem.lateral, B);
    const yaw = Math.atan2(F.x - B.x, F.z - B.z);
    const pitch = stance ? Math.atan2(F.y - B.y, Math.hypot(F.x - B.x, F.z - B.z)) : 0;
    this.v.lerpVectors(B, F, -hind / (fore - hind));
    if (person) this.onRoute(route, ark, d, mem.lateral, this.v);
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
  private placeInRoom(mem: Member, ark: Readonly<ArkPose>, lx: number, ly: number, lz: number, localYaw: number): void {
    this.v.set(lx, ly, lz).applyMatrix4(ark.matrix);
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

    for (const g of this.groups) {
      const dB = head - g.boardOrder * SPACING;
      const dO = onLedge ? outHead - g.outOrder * OUT_SPACING : 0;
      if (g.obstacle) {
        const occupied = dO <= 0 && (dB >= R || (env.boarding >= 1 && env.arkBuild > 0.99));
        g.obstacle.yMin = occupied ? SILL - 0.3 : -1e6;
        g.obstacle.yMax = occupied ? SILL + 2.5 : -1e6;
      }
      for (const mem of g.members) {
        let walking: boolean;
        if (dO > 0) {
          // Leaving the ark onto the ledge, then resting where they arrive.
          const route = g.outRoute;
          const d = Math.min(dO, route.length);
          walking = dO < route.length;
          mem.phase = (d / mem.stride) * TAU;
          mem.gait = damp(mem.gait, walking ? 1 : 0, 6, ctx.jumped ? 1 : dt);
          this.placeOnRoute(mem, route, ctx, d, walking ? 0 : Math.sin(mem.index * 2.1 + mem.lateral) * 0.35, 1);
          if (!this.anchorValid && walking) {
            this.boardAnchor.copy(this.v).y += 5;
            this.anchorValid = true;
          }
        } else if (dB >= R || (env.boarding >= 1 && env.arkBuild > 0.99)) {
          // Inside: animals in their rooms; the believers are out of sight.
          if (g.room && mem.mesh !== 'person') {
            const yaw = -g.room.side * Math.PI * 0.5 + mem.lateral * 0.12;
            this.placeInRoom(mem, ark, g.room.x, SILL, g.room.z + mem.lateral * 1.1, yaw);
          } else this.hideMember(mem);
        } else if (gathering || env.boarding > 0) {
          const d = Math.max(0, dB);
          walking = env.boarding > 0.0005 && d > 0;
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
      const gz = 12 + pair * 9;
      const fx = gx - 120 - pair * 25;
      const fy = gy + 30 + pair * 6;
      const fz = gz + 60 - pair * 40;
      const t = goingOut ? local : 1 - local;
      const lx = gx + (fx - gx) * t + (i % 2) * 1.4;
      const ly = gy + (fy - gy) * t + Math.sin(t * 8 + i) * 2 * t;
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
      const tgt = goAway ? this.townAway[i] : this.townPlaza[i];
      const dx = tgt[0] - w.x;
      const dz = tgt[1] - w.z;
      const dist = Math.hypot(dx, dz);
      let moving = false;
      if (dist > 0.3 && !ctx.jumped) {
        const step = Math.min(dist, WALK * dt);
        w.x += (dx / dist) * step;
        w.z += (dz / dist) * step;
        w.yaw = dampAngle(w.yaw, Math.atan2(dx, dz), 4, dt);
        this.stride(w, step, dt);
        moving = true;
      } else {
        if (ctx.jumped) {
          w.x = tgt[0];
          w.z = tgt[1];
        }
        this.stride(w, 0, dt);
      }
      if (!moving && !goAway) {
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
      let left = (t + (i / this.mockers.length) * this.mockRound) % this.mockRound;
      let a = 0;
      while (a < this.mockPath.length - 1 && left >= this.mockTimes[a]) left -= this.mockTimes[a++];
      const b = (a + 1) % this.mockPath.length;
      const pause = left < MOCK_PAUSE;
      const kk = pause ? 0 : Math.min(1, (left - MOCK_PAUSE) / (this.mockTimes[a] - MOCK_PAUSE));
      const [wasX, wasZ] = [w.x, w.z];
      w.x = this.mockPath[a][0] + (this.mockPath[b][0] - this.mockPath[a][0]) * kk;
      w.z = this.mockPath[a][1] + (this.mockPath[b][1] - this.mockPath[a][1]) * kk;
      this.stride(w, Math.min(1, Math.hypot(w.x - wasX, w.z - wasZ)), dt);
      const heading = pause
        ? Math.atan2(ARK_SITE.center[0] - w.x, ARK_SITE.center[1] - w.z)
        : Math.atan2(this.mockPath[b][0] - this.mockPath[a][0], this.mockPath[b][1] - this.mockPath[a][1]);
      w.yaw = ctx.jumped ? heading : dampAngle(w.yaw, heading, 3, dt);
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

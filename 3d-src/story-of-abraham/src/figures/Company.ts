/**
 * Draws any number of people and animals, each a finely sculpted figure nearby
 * and a simpler one farther off. The owner decides who is where; this class
 * finds the ground under every foot, leaves footprints, and hands each figure to
 * the right model. Feet stay where they are set down (gait.ts).
 *
 * Per frame: begin(), add() for everyone who is present, end().
 */
import {
  type BufferGeometry,
  type Camera,
  Color,
  DynamicDrawUsage,
  Euler,
  Frustum,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Quaternion,
  Sphere,
  Vector3,
} from 'three';
import { present, roomOf } from '../controls/solid/bodies';
import type { SurfaceUniforms } from '../gfx/uniforms';
import { ANIMAL_KINDS } from './animals';
import type { Footprints, PrintKind } from './Footprints';
import { FOUR_BEATS, TWO_BEATS, footAlong, reachOf } from './gait';
import { type FigureMaterials, createFigureMaterials } from './material';
import type { Stance } from './parts';
import { buildPeople } from './people';
import { withFar } from './thin';

const TAU = Math.PI * 2;

/** One figure's shape at several levels of detail, finest first. */
export interface Model {
  name: string;
  tiers: BufferGeometry[];
  /** Metres covered by one stride at an easy walk. */
  stride: number;
  print: PrintKind;
  /** Base of the neck (y, z), for animals. */
  neck: readonly [number, number];
  /** Animals only: where the feet stand. */
  stance: Stance | null;
}

export interface Walker {
  x: number;
  z: number;
  /** Heading; 0 looks along +z. */
  yaw: number;
  scale: number;
  /** 0 hidden .. 1 solid. */
  fade: number;
  /** Gives way to another pose of the same person. */
  out?: boolean;
  /** Whom he belongs to: a horse to its cart. */
  of?: object;
  /** Phase of the stride (radians). */
  step: number;
  /** 0 standing .. 1 walking. */
  gait: number;
  /** Metres covered by one stride at the present pace. */
  stride: number;
  /** A number of its own (0..1), so that no two move alike. */
  seed: number;
  /** Steps each foot has taken: a print is left with every new one. */
  steps: [number, number, number, number];
}

export function createWalker(seed: number, scale = 1): Walker {
  return { x: 0, z: 0, yaw: 0, scale, fade: 1, step: seed * TAU, gait: 0, stride: 1.26, seed, steps: [0, 0, 0, 0] };
}

/** Longer steps at a faster pace: about 1.26 m a stride when strolling, 1.75 m when hurrying. */
export const personStride = (speed: number): number => Math.min(1.75, Math.max(0.95, 0.62 + 0.5 * speed));

/** Advances the stride by the ground covered, and eases into and out of walking. */
export function stride(w: Walker, moved: number, dt: number): void {
  if (dt <= 0) return;
  const walking = moved / dt > 0.12 ? 1 : 0;
  w.step += (moved / (w.stride * w.scale)) * TAU;
  w.gait += (walking - w.gait) * (1 - Math.exp(-7 * dt));
}

/** The people, in the order of PERSON; `fine` ≥ 1 enlarges the sculpting grid of the nearest model. */
export function personModels(fine: number, tiers = 4): Model[] {
  const levels = [fine, 2.9, 4.6, 7.2].slice(0, tiers).map((c) => buildPeople(Math.max(c, fine)));
  return ['man', 'woman', 'elder', 'bearer', 'torch', 'jar', 'soldier'].map((name, i) => ({ name, tiers: levels.map((l) => l[i]), stride: 1.26, print: 'sandal' as const, neck: [1.45, 0] as const, stance: null }));
}

export function animalModel(name: string, fine: number, coarse = 2.2): Model {
  const kind = ANIMAL_KINDS.find((k) => k.name === name);
  if (!kind) throw new Error(`no such animal: ${name}`);
  const tiers = withFar([fine, Math.max(fine, coarse)].map((c) => kind.build(c)));
  return { name, tiers, stride: kind.stride, print: kind.print, neck: kind.neck, stance: tiers[0].userData.stance as Stance };
}

/** Middle of a person's sole (sideways, forward) and half its length. */
const SOLE = { x: 0.088, z: 0.043, half: 0.112 } as const;
/** Beyond this distance (metres) nobody can tell whether a foot is on the ground. */
const FEET_SEEN = 60;

export interface CompanyOptions {
  uniforms: SurfaceUniforms;
  models: readonly Model[];
  /** The most figures of one kind that are ever present. */
  capacity: number;
  /** Where each simpler model takes over (metres). */
  distances: readonly number[];
  shadows: boolean;
  ground: (x: number, z: number) => number;
  prints?: Footprints;
  /** Materials shared with another company. */
  materials?: FigureMaterials;
}

interface Slot {
  mesh: InstancedMesh;
  fade: InstancedBufferAttribute;
  gait: InstancedBufferAttribute;
  feet: InstancedBufferAttribute;
  n: number;
}

export class Company {
  readonly object = new Group();
  /** For picking: only the figures present are hit. */
  readonly meshes: InstancedMesh[] = [];
  readonly materials: FigureMaterials;
  private readonly slots: Slot[][];
  private readonly frustum = new Frustum();
  private readonly ball = new Sphere(new Vector3(), 1.6);
  private readonly cam = new Vector3();
  private time = 0;
  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly v = new Vector3();
  private readonly s = new Vector3();
  private readonly under = new Float32Array(4);

  constructor(private readonly o: CompanyOptions) {
    this.materials = o.materials ?? createFigureMaterials(o.uniforms);
    this.object.name = 'figures';
    const white = new Color(1, 1, 1);
    this.slots = o.models.map((model) =>
      model.tiers.map((shape, tier) => {
        // The same vertices as every other company, with this one's own figures.
        const geo = shape.clone();
        const make = (): InstancedBufferAttribute => new InstancedBufferAttribute(new Float32Array(o.capacity * 4), 4).setUsage(DynamicDrawUsage);
        const slot: Slot = { mesh: new InstancedMesh(geo, model.stance ? this.materials.animal : this.materials.person, o.capacity), fade: make(), gait: make(), feet: make(), n: 0 };
        geo.setAttribute('aFade', slot.fade);
        geo.setAttribute('aGait', slot.gait);
        geo.setAttribute('aFeet', slot.feet);
        const { mesh } = slot;
        mesh.name = `${model.name}-${tier}`;
        mesh.setColorAt(0, white);
        mesh.instanceMatrix.setUsage(DynamicDrawUsage);
        mesh.customDepthMaterial = model.stance ? this.materials.animalDepth : this.materials.personDepth;
        // Only the lightest people, who are specks by then, go without a shadow.
        mesh.castShadow = o.shadows && tier < 3;
        mesh.receiveShadow = o.shadows && tier < 2;
        mesh.frustumCulled = false;
        // They move every frame: a sphere around everything keeps picking correct.
        mesh.boundingSphere = new Sphere(new Vector3(), 1e5);
        mesh.count = 0;
        mesh.visible = false;
        this.meshes.push(mesh);
        this.object.add(mesh);
        return slot;
      }),
    );
  }

  /** Metres a model covers with one stride at an easy walk. */
  strideOf(model: number): number {
    return this.o.models[model].stride;
  }

  begin(camera: Camera, time: number): void {
    for (const tiers of this.slots) for (const s of tiers) s.n = 0;
    this.cam.setFromMatrixPosition(camera.matrixWorld);
    this.frustum.setFromProjectionMatrix(this.m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    this.time = time;
  }

  /** Draws a figure standing or walking on the ground. Returns the height it stands at. */
  add(model: number, w: Walker, tint: Color): number {
    const { ground } = this.o;
    const kind = this.o.models[model];
    const { stance } = kind;
    const y = ground(w.x, w.z);
    if (w.fade <= 0) return y;
    // Seen or not, he is there, and nobody walks through him.
    if (w.fade > 0.5 && !w.out) present.add(w.of ?? w, w.x, w.z, w.yaw, roomOf(kind.name), w.scale, y);
    const far = Math.hypot(w.x - this.cam.x, y - this.cam.y, w.z - this.cam.z);
    this.ball.center.set(w.x, y + 1, w.z);
    // Someone out of sight can still cast a shadow into it, but only from close by.
    if (far > 45 && !this.frustum.intersectsSphere(this.ball)) return y;
    const sin = Math.sin(w.yaw);
    const cos = Math.cos(w.yaw);
    const under = this.under.fill(0);
    const reach = reachOf(w.stride);
    let pitch = 0;
    let lean = 0;
    this.v.set(w.x, y, w.z);
    if (stance) {
      // An animal stands on its fore and its hind feet: its body follows the slope between them.
      const [fz, bz] = [stance.z[0] * w.scale, stance.z[1] * w.scale];
      const fy = ground(w.x + sin * fz, w.z + cos * fz);
      const by = ground(w.x + sin * bz, w.z + cos * bz);
      pitch = Math.atan2(fy - by, fz - bz);
      this.v.y = by + ((fy - by) * -bz) / (fz - bz);
      lean = -Math.tan(pitch) * stance.legs[0].hip[0] * 0.5;
    }
    if (far < FEET_SEEN) {
      const beats = stance ? FOUR_BEATS : TWO_BEATS;
      for (let i = 0; i < beats.length; i++) {
        const cycle = w.step / TAU + beats[i];
        const count = Math.floor(cycle);
        const pair = i >> 1;
        const left = stance ? i % 2 === 0 : i === 1;
        const side = (left ? 1 : -1) * (stance ? stance.x[pair] : SOLE.x) * (stance ? 1 : -1) * w.scale;
        const place = stance ? stance.z[pair] : SOLE.z;
        const ahead = place + footAlong(cycle - count) * reach * w.gait + lean;
        const out = ahead * w.scale * Math.cos(pitch);
        const x = w.x + sin * out + cos * side;
        const z = w.z + cos * out - sin * side;
        under[i] = ((ground(x, z) - this.v.y) / w.scale - ahead * Math.sin(pitch)) * Math.cos(pitch);
        const taken = count - w.steps[i];
        if (taken > 0 && taken < 3 && w.gait > 0.6 && w.fade > 0.9) this.o.prints?.press(kind.print, x, z, w.yaw, (stance ? stance.half[pair] : SOLE.half) * w.scale, 0.8, side > 0, this.time);
        w.steps[i] = count;
      }
    }
    let tier = 0;
    while (tier < kind.tiers.length - 1 && far > this.o.distances[tier]) tier++;
    const slot = this.slots[model][tier];
    if (slot.n >= this.o.capacity) return y;
    const n = slot.n++;
    if (pitch) this.q.setFromEuler(this.e.set(-pitch, w.yaw, 0, 'YXZ'));
    else this.q.set(0, Math.sin(w.yaw / 2), 0, Math.cos(w.yaw / 2));
    slot.mesh.setMatrixAt(n, this.m.compose(this.v, this.q, this.s.setScalar(w.scale)));
    slot.mesh.setColorAt(n, tint);
    slot.fade.setXYZW(n, w.out ? -w.fade : w.fade, kind.neck[0], kind.neck[1], w.seed);
    slot.gait.setXYZW(n, w.step, w.gait, reach, lean);
    slot.feet.setXYZW(n, under[0], under[1], under[2], under[3]);
    return y;
  }

  end(): void {
    for (const tiers of this.slots) {
      for (const s of tiers) {
        s.mesh.count = s.n;
        s.mesh.visible = s.n > 0;
        if (!s.n) continue;
        for (const a of [s.mesh.instanceMatrix, s.mesh.instanceColor, s.fade, s.gait, s.feet]) {
          if (!a) continue;
          a.clearUpdateRanges();
          a.addUpdateRange(0, s.n * a.itemSize);
          a.needsUpdate = true;
        }
      }
    }
  }

  dispose(): void {
    for (const mesh of this.meshes) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
    if (!this.o.materials) for (const m of this.materials.all) m.dispose();
    this.object.removeFromParent();
  }
}


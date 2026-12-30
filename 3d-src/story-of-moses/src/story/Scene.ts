/** A scene of the story: what stands and happens in one chapter, besides the land itself. */
import { type BufferGeometry, Group, type Mesh, type Object3D, type PerspectiveCamera } from 'three';
import type { SurfaceKind } from '../build/surfaces';
import { Things } from '../controls/solid/things';
import type { Obstacle, Solids } from '../controls/solid/solids';
import { smoothstep } from '../core/math';
import type { SceneSound } from '../core/types';
import { Flames } from '../gfx/flames';
import { type Blocked, Choreo } from './Choreo';
import type { Kit } from './Kit';
import { type Role, Troupe } from './Troupe';

export type StageId = 'egypt' | 'madyan' | 'mount' | 'wild';

/** What a scene can ask of the city beside its river. */
export interface CityHandle {
  /** Whether its people are about. */
  folk(on: boolean): void;
}

export interface Stage {
  /** Only in Egypt. */
  readonly city?: CityHandle;
  readonly id: StageId;
  readonly object: Object3D;
  /** Height of the ground as it is drawn. */
  ground(x: number, z: number): number;
  /** Height people stand at: floors and paving count as well. */
  floor(x: number, z: number): number;
}

export interface SceneFrame {
  /** Seconds into the chapter. */
  t: number;
  dt: number;
  time: number;
  camera: PerspectiveCamera;
  night: number;
  /** Time is being skipped: nothing is seen or heard. */
  unseen: boolean;
}

export abstract class Scene {
  readonly object = new Group();
  /** Whatever nobody goes through besides what `Kit.solid` has made. */
  readonly obstacles: Obstacle[] = [];
  /** Everything that stands in the scene; there once it is settled. */
  things: Things | null = null;
  private choreo: Choreo | null = null;
  readonly sound: SceneSound = {};
  protected readonly troupes: Troupe[] = [];
  private readonly burning: Flames[] = [];
  private readonly owned: Array<{ dispose(): void }> = [];

  constructor(protected readonly kit: Kit, protected readonly stage: Stage) {}

  protected people(roles: readonly Role[], seed = 1, floor: (x: number, z: number) => number = (x, z) => this.stage.floor(x, z)): Troupe {
    const t = new Troupe(this.kit, roles, floor, seed);
    this.troupes.push(t);
    this.object.add(t.object);
    return t;
  }

  /** A thing made of pieces of one surface, set down at a point (y on the ground unless given). */
  protected put(kind: SurfaceKind, pieces: BufferGeometry[], x = 0, z = 0, o: { y?: number; yaw?: number; shadow?: boolean } = {}): Mesh {
    const m = this.kit.solid(kind, pieces, o.shadow ?? true);
    m.position.set(x, o.y ?? this.stage.floor(x, z), z);
    m.rotation.y = o.yaw ?? 0;
    this.object.add(m);
    return m;
  }

  protected add<T extends Object3D>(o: T): T {
    this.object.add(o);
    return o;
  }

  protected own<T extends { dispose(): void }>(o: T): T {
    this.owned.push(o);
    return o;
  }

  protected fire(capacity: number): Flames {
    const f = new Flames(this.kit.uniforms, capacity);
    this.burning.push(f);
    this.object.add(f.mesh);
    return f;
  }

  /** Runs once, when everything has been set down among what is there already (`solids`). */
  settle(solids: Solids): void {
    const things = new Things(this.object, (x, z) => this.stage.floor(x, z), this.obstacles);
    this.things = things;
    const still: Blocked = (x, z, r, y) => solids.hit(x, z, r, y) || things.solids.hit(x, z, r, y);
    const blocked: Blocked = (x, z, r, y) => solids.hit(x, z, r, y) || things.hit(x, z, r, y);
    if (!this.troupes.length) return;
    this.choreo = new Choreo(this.troupes.flatMap((t) => t.actors), still, blocked);
    for (const t of this.troupes) t.choreo = this.choreo;
  }

  /** Runs once when the chapter begins or the timeline jumps. */
  restart(): void {}

  protected abstract play(f: SceneFrame): void;

  update(f: SceneFrame): void {
    for (const l of this.burning) l.begin();
    if (!f.unseen) {
      this.choreo?.go(f.t);
      for (const t of this.troupes) t.update(f.t, f.time, f.camera, f.night);
    }
    this.play(f);
    this.things?.look();
    for (const l of this.burning) l.end();
  }

  dispose(): void {
    for (const t of this.troupes) t.dispose();
    for (const f of this.burning) f.dispose();
    for (const o of this.owned) o.dispose();
    this.object.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) m.geometry.dispose();
    });
    this.object.removeFromParent();
  }
}

/** 0 before a, 1 after b, smooth between. */
export const ramp = (t: number, a: number, b: number): number => smoothstep(a, b, t);
/** Up from a to b, down again from c to d. */
export const swell = (t: number, a: number, b: number, c: number, d: number): number => smoothstep(a, b, t) * (1 - smoothstep(c, d, t));

export type SceneMaker = (kit: Kit, stage: Stage) => Scene;

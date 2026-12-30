/** Nothing passes through anything: not the people of Madinah, not the columns and their animals, and not the camera. */
import { PerspectiveCamera, type InstancedBufferAttribute, type InstancedMesh } from 'three';
import { describe, expect, it } from 'vitest';
import { CameraDirector } from '../src/app/CameraDirector';
import { CHAPTERS } from '../src/content/chapters';
import { Bodies, touches, type Shape } from '../src/controls/solid/bodies';
import type { Air } from '../src/controls/solid/guard';
import { Solids } from '../src/controls/solid/solids';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Timeline } from '../src/narrative/Timeline';
import { Camps } from '../src/world/Camps';
import { People } from '../src/world/People';
import { Settlement } from '../src/world/Settlement';
import { groundHeight, terrainHeight } from '../src/world/terrainHeight';
import { Trench } from '../src/world/Trench';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const settlement = new Settlement({ quality: q, uniforms: u });
const plants = new Vegetation({ quality: q, uniforms: u });
const camps = new Camps({ quality: q, uniforms: u });
const trench = new Trench({ quality: q, uniforms: u });
const stands = [...settlement.obstacles, ...plants.obstacles, ...camps.obstacles, ...trench.obstacles];
const solids = new Solids(terrainHeight, stands);

/** What is drawn, without the room kept for sleeves. */
const SHAPES = {
  stand: [[0, 0.3]],
  bent: [[0, 0.3]],
  horses: [[-0.62, 0.33], [0, 0.34], [0.6, 0.3], [1.2, 0.22]],
  camels: [[-0.6, 0.4], [0, 0.42], [0.6, 0.36], [1.2, 0.24], [1.6, 0.2]],
} satisfies Record<string, Shape>;
type Kind = keyof typeof SHAPES;
/** Deeper than this in one another is seen (m). */
const DEEP = 0.12;

interface Drawn {
  kind: Kind;
  x: number;
  y: number;
  z: number;
  yaw: number;
}
type Pools = Record<Kind, { n: number; mesh: InstancedMesh; fade: InstancedBufferAttribute }>;

/** The world without a renderer: the story, everyone in it and the camera. */
class World {
  readonly people = new People({
    quality: q,
    uniforms: u,
    fortDoors: settlement.fortDoors,
    lookouts: settlement.strongholdRoofs,
    ownFires: camps.ownFires,
    enemyFires: camps.enemyFires,
    solids: new Solids(terrainHeight, [...stands, ...trench.walls]),
  });
  readonly timeline = new Timeline(CHAPTERS);
  readonly camera = new PerspectiveCamera(55, 1.6, 0.3, 6000);
  readonly ground = (x: number, z: number): number => groundHeight(x, z, this.timeline.env.dig);
  readonly director = new CameraDirector(this.camera, this.ground);
  readonly air: Air = { blockedAt: (x, y, z, r) => solids.hitAt(x, y, z, r) || this.people.touches(x, y, z, r), groundHeight: this.ground };
  time = 0;
  readonly wrong: string[] = [];
  private last: { x: number; y: number; z: number } | null = null;
  private readonly bodies = new Bodies();

  constructor() {
    this.director.watch(this.air);
    this.timeline.playing = true;
  }

  /** The chapter from its start, reached by a glide or behind a fade, as in the app. */
  open(i: number, how: 'glide' | 'cut'): boolean {
    this.timeline.goTo(i, how === 'glide' ? 'smooth' : 'snap');
    this.director.setKeys(CHAPTERS[i].camera);
    if (how === 'glide' && this.director.blendFromCurrent(2, this.timeline.progress)) return true;
    this.director.cut();
    this.last = null;
    if (how === 'cut') this.people.snap();
    return how === 'cut';
  }

  /** After the time was set by hand. */
  jump(): void {
    this.director.cut();
    this.people.snap();
    this.last = null;
  }

  step(dt: number): void {
    this.time += dt;
    this.timeline.update(dt);
    this.director.update(this.timeline.progress, this.time, dt, false);
    const ctx = { dt, time: this.time, env: this.timeline.env, camera: this.camera, quality: q, reducedMotion: false } as unknown as FrameContext;
    for (const m of [settlement, camps, trench, this.people]) m.update(ctx);
  }

  /** Everyone on the ground as they are drawn (the lookouts stand on the roofs). */
  get seen(): Drawn[] {
    const pools = this.people as unknown as Pools;
    const out: Drawn[] = [];
    for (const kind of Object.keys(SHAPES) as Kind[]) {
      const { n, mesh, fade } = pools[kind];
      const m = mesh.instanceMatrix.array;
      for (let i = 0; i < n; i++) {
        const [x, y, z] = [m[i * 16 + 12], m[i * 16 + 13], m[i * 16 + 14]];
        if (fade.getX(i) > 0.15 && y < this.ground(x, z) + 4) out.push({ kind, x, y, z, yaw: Math.atan2(m[i * 16 + 8], m[i * 16 + 10]) });
      }
    }
    return out;
  }

  private note(what: string): void {
    this.wrong.push(`${CHAPTERS[this.timeline.index].id} ${this.timeline.time.toFixed(1)} s: ${what}`);
  }

  lookAtCamera(): void {
    const p = this.camera.position;
    const at = `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
    if (this.air.blockedAt(p.x, p.y, p.z, 0.32)) this.note(`the camera is in something at ${at}`);
    if (p.y < this.ground(p.x, p.z) + 0.5) this.note(`the camera is in the ground at ${at}`);
    const { last } = this;
    if (last) {
      const n = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z) / 0.15);
      for (let i = 1; i < n; i++) {
        const [x, y, z] = [last.x + ((p.x - last.x) * i) / n, last.y + ((p.y - last.y) * i) / n, last.z + ((p.z - last.z) * i) / n];
        if (!this.air.blockedAt(x, y, z, 0.12)) continue;
        this.note(`the camera crosses something on the way to ${at}`);
        break;
      }
    }
    this.last = { x: p.x, y: p.y, z: p.z };
  }

  lookAtAll(): void {
    const { bodies, seen } = this;
    const name = (o: Drawn): string => `${o.kind} at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`;
    bodies.begin();
    for (const o of seen) bodies.add(o, o.x, o.z, o.yaw, SHAPES[o.kind], 1);
    for (const o of seen) {
      if (touches((x, z, r) => solids.hit(x, z, r - 0.05), o.x, o.z, o.yaw, SHAPES[o.kind], 1)) this.note(`${name(o)} is in something solid`);
      let other: Drawn | null = null;
      const deep = bodies.depthOf(o, o.x, o.z, o.yaw, SHAPES[o.kind], 1, (b) => (other = b as Drawn));
      if (deep > DEEP) this.note(`${name(o)} is ${deep.toFixed(2)} m in ${name(other!)}`);
    }
  }
}

describe('the whole story', () => {
  // One world for all chapters, played one after the other.
  const w = new World();
  it.each(CHAPTERS.map((c, i) => [c.id, i] as const))('goes through nothing: %s', (id, i) => {
    w.wrong.length = 0;
    expect(w.open(i, i ? 'glide' : 'cut'), `an open way into ${id}`).toBe(true);
    for (let s = 0, n = 0; s < CHAPTERS[i].duration + 1.5; s += 0.1, n++) {
      w.step(0.1);
      w.lookAtCamera();
      if (n % 3 === 0) w.lookAtAll();
    }
    expect(w.wrong.slice(0, 40)).toEqual([]);
  }, 60000);

  it('goes through nothing when chapters are skipped halfway', () => {
    const w = new World();
    w.open(0, 'cut');
    for (const share of [0.3, 0.62, 0.85]) {
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (i || share > 0.3) w.open(i, i ? 'glide' : 'cut');
        w.timeline.time = Math.max(w.timeline.time, share * CHAPTERS[i].duration - 5);
        w.jump();
        for (let s = 0, n = 0; s < 5; s += 0.1, n++) {
          w.step(0.1);
          if (s) w.lookAtCamera();
          if (n % 5 === 4) w.lookAtAll();
        }
      }
    }
    expect(w.wrong.slice(0, 40)).toEqual([]);
  }, 60000);
});

describe('the visitor', () => {
  it('is never shut in where a tent is pitched or falls', () => {
    const env = { ...new Timeline(CHAPTERS).env, camp: 1, camps: 1, collapse: 0, withdraw: 0 };
    const walk = createWalkWorld(solids, [], () => env);
    for (const collapse of [0, 1]) {
      camps.update({ dt: 0, time: 0, env: { ...env, collapse } } as unknown as FrameContext);
      for (const o of camps.obstacles) {
        const p = { x: o.x, z: o.z };
        for (let i = 0; i < 20 && walk.free(p, 0.37); i++);
        expect(walk.blocked(p.x, p.z, 0.35), `${o.x.toFixed(1)}, ${o.z.toFixed(1)}`).toBe(false);
      }
    }
  });
});

describe('what stands still', () => {
  it('has a place of its own', () => {
    // Tents, fires, banners and animals of the camps: nothing drawn stands in anything else.
    const whole = { ...new Timeline(CHAPTERS).env, camp: 1, guards: 1, camps: 1, fires: 1, collapse: 0, withdraw: 0 };
    camps.update({ dt: 0, time: 0, env: whole } as unknown as FrameContext);
    const wrong: string[] = [];
    const near = new Map<string, typeof camps.obstacles>();
    const key = (x: number, z: number): string => `${Math.floor(x / 10)},${Math.floor(z / 10)}`;
    for (const o of camps.obstacles) near.set(key(o.x, o.z), [...(near.get(key(o.x, o.z)) ?? []), o]);
    for (const o of camps.obstacles) {
      if (o.kind !== 'circle' || o.from !== undefined || !(o.when?.() ?? true)) continue;
      const others: typeof camps.obstacles = [];
      for (const dx of [-10, 0, 10]) for (const dz of [-10, 0, 10]) others.push(...(near.get(key(o.x + dx, o.z + dz)) ?? []));
      // Parts of the same animal share their height.
      const apart = new Solids(terrainHeight, others.filter((p) => p.top !== o.top && p.from === undefined && (p.when?.() ?? true)));
      if (apart.hit(o.x, o.z, o.r - 0.15)) wrong.push(`${o.x.toFixed(1)}, ${o.z.toFixed(1)}`);
    }
    expect(wrong).toEqual([]);
  });
});

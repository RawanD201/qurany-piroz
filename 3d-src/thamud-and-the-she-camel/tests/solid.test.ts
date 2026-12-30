/** Nothing passes through anything: not the people of the town, not their flocks, not the she-camel, and not the camera. */
import { PerspectiveCamera, Vector3, type InstancedBufferAttribute, type InstancedMesh } from 'three';
import { describe, expect, it } from 'vitest';
import { CameraDirector } from '../src/app/CameraDirector';
import { orbitCamera } from '../src/app/orbit';
import { ATTACK_CHAPTER, CHAPTERS } from '../src/content/chapters';
import { Bodies, touches, type Shape } from '../src/controls/solid/bodies';
import type { Air } from '../src/controls/solid/guard';
import { Solids } from '../src/controls/solid/solids';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Timeline } from '../src/narrative/Timeline';
import { CamelPoseSolver, SHE_CAMEL } from '../src/world/camelPose';
import { CAMEL_ROUTE } from '../src/world/layout';
import { People } from '../src/world/People';
import { Rocks } from '../src/world/Rocks';
import { Settlement } from '../src/world/Settlement';
import { MASSIF_SHAPES, terrainHeight } from '../src/world/terrainHeight';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const settlement = new Settlement({ quality: q, uniforms: u });
const plants = new Vegetation({ quality: q, uniforms: u });
const rocks = new Rocks({ quality: q, uniforms: u });
const stands = [...settlement.obstacles, ...plants.obstacles, ...rocks.obstacles];
const solids = new Solids(terrainHeight, stands, rocks);
const walk = createWalkWorld(rocks, solids);

/** What is drawn, without the room kept for sleeves. */
const SHAPES = {
  person: [[0, 0.3]],
  goat: [[-0.22, 0.22], [0.2, 0.22], [0.6, 0.12]],
  sheep: [[-0.2, 0.3], [0.2, 0.3], [0.56, 0.12]],
  donkey: [[-0.4, 0.28], [0.2, 0.28], [0.8, 0.18]],
  'she-camel': SHE_CAMEL,
} satisfies Record<string, Shape>;
type Kind = keyof typeof SHAPES;
/** Deeper than this in one another is seen (m). */
const DEEP = 0.12;

interface Drawn {
  kind: Kind;
  x: number;
  z: number;
  yaw: number;
}
interface Inside {
  mesh: InstancedMesh;
  fadeAttr: InstancedBufferAttribute;
  animals: Array<{ mesh: InstancedMesh; fade: InstancedBufferAttribute }>;
}

/** The world without a renderer: the story, everyone in it and the camera. */
class World {
  readonly people = new People({ quality: q, uniforms: u, solids });
  readonly timeline = new Timeline(CHAPTERS);
  readonly camera = new PerspectiveCamera(55, 1.6, 0.3, 5000);
  readonly director = new CameraDirector(this.camera, MASSIF_SHAPES.filter((s) => s.def.tier === 'near'));
  readonly she = new CamelPoseSolver();
  readonly air: Air = { blockedAt: (x, y, z, r) => walk.blockedAt(x, y, z, r) || this.people.touches(x, y, z, r), groundHeight: walk.groundHeight };
  /** Somebody on foot; the camera is theirs then. */
  visitor: { x: number; z: number; r: number } | null = null;
  time = 0;
  readonly wrong: string[] = [];
  private last: Vector3 | null = null;
  private readonly bodies = new Bodies();

  constructor() {
    this.director.watch(this.air);
    this.timeline.playing = true;
  }

  /** The chapter from its start, reached by a glide or behind a fade, as in the app. */
  open(i: number, how: 'glide' | 'cut', gentle = false): boolean {
    this.timeline.goTo(i, how === 'glide' ? 'smooth' : 'snap');
    this.director.setKeys((gentle ? CHAPTERS[i].cameraGentle : undefined) ?? CHAPTERS[i].camera);
    if (how === 'glide' && this.director.blendFromCurrent(2, this.she.pose, this.timeline.progress)) return true;
    this.jump(how === 'cut');
    return how === 'cut';
  }

  /** After the time was set by hand. */
  jump(people = true): void {
    this.director.cut();
    this.last = null;
    if (!people) return;
    this.she.snap(this.timeline.env);
    this.people.snap();
  }

  step(dt: number): void {
    this.time += dt;
    this.timeline.update(dt);
    const { env } = this.timeline;
    const camel = this.she.update(env, dt, this.visitor);
    const { visitor, camera } = this;
    if (visitor) camera.position.set(visitor.x, walk.groundHeight(visitor.x, visitor.z) + 1.7, visitor.z);
    else this.director.update(this.timeline.progress, camel, this.time, dt, false);
    const ctx = { dt, time: this.time, env, camel, camera, quality: q, reducedMotion: false } as unknown as FrameContext;
    for (const m of [settlement, rocks, this.people]) m.update(ctx);
  }

  /** Everyone as they are drawn. */
  get seen(): Drawn[] {
    const { mesh, fadeAttr, animals } = this.people as unknown as Inside;
    const out: Drawn[] = [];
    const take = (kind: Kind, { count, instanceMatrix: { array: m } }: InstancedMesh, fade: InstancedBufferAttribute): void => {
      for (let i = 0; i < count; i++) if (fade.getX(i) > 0.15) out.push({ kind, x: m[i * 16 + 12], z: m[i * 16 + 14], yaw: Math.atan2(m[i * 16 + 8], m[i * 16 + 10]) });
    };
    take('person', mesh, fadeAttr);
    animals.forEach((a, k) => take((['goat', 'sheep', 'donkey'] as const)[k], a.mesh, a.fade));
    const { position, yaw, visible } = this.she.pose;
    if (visible > 0.4) out.push({ kind: 'she-camel', x: position.x, z: position.z, yaw });
    return out;
  }

  private note(what: string): void {
    this.wrong.push(`${CHAPTERS[this.timeline.index].id} ${this.timeline.time.toFixed(1)} s: ${what}`);
  }

  lookAtCamera(): void {
    const p = this.camera.position;
    const at = `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
    if (this.air.blockedAt(p.x, p.y, p.z, 0.32)) this.note(`the camera is in something at ${at}`);
    if (p.y < walk.groundHeight(p.x, p.z) + 0.5) this.note(`the camera is in the ground at ${at}`);
    const { last } = this;
    if (last) {
      const n = Math.ceil(p.distanceTo(last) / 0.15);
      for (let i = 1; i < n; i++) {
        const { x, y, z } = new Vector3().lerpVectors(last, p, i / n);
        if (!this.air.blockedAt(x, y, z, 0.12)) continue;
        this.note(`the camera crosses something on the way to ${at}`);
        break;
      }
    }
    this.last = p.clone();
  }

  lookAtAll(): void {
    const { bodies, seen } = this;
    const name = (o: Drawn): string => `${o.kind} at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`;
    bodies.begin();
    for (const o of seen) bodies.add(o, o.x, o.z, o.yaw, SHAPES[o.kind], 1);
    for (const o of seen) {
      if (this.stuck(o)) this.note(`${name(o)} is in something solid`);
      let other: Drawn | null = null;
      const deep = bodies.depthOf(o, o.x, o.z, o.yaw, SHAPES[o.kind], 1, (b) => (other = b as Drawn));
      if (deep > DEEP) this.note(`${name(o)} is ${deep.toFixed(2)} m in ${name(other!)}`);
    }
  }

  private stuck({ kind, x, z, yaw }: Drawn): boolean {
    if (kind !== 'she-camel') return touches((px, pz, r) => solids.hit(px, pz, r - 0.05), x, z, yaw, SHAPES[kind], 1);
    // She stretches her neck over the trough and over low plants, to drink and to graze: that far only her legs and her head count.
    if (touches((px, pz, r) => solids.hit(px, pz, r - 0.05), x, z, yaw, SHE_CAMEL.slice(0, 3), 1)) return true;
    return touches((px, pz, r) => solids.hitAt(px, terrainHeight(x, z) + 1.8, pz, r - 0.05), x, z, yaw, SHE_CAMEL.slice(3), 1);
  }

  play(seconds: number): void {
    for (let s = 0, n = 0; s < seconds; s += 0.1, n++) {
      this.step(0.1);
      this.lookAtCamera();
      if (n % 2 === 0) this.lookAtAll();
    }
  }
}

describe('the whole story', () => {
  // One world for all chapters, played one after the other.
  const w = new World();
  it.each(CHAPTERS.map((c, i) => [c.id, i] as const))('goes through nothing: %s', (id, i) => {
    w.wrong.length = 0;
    expect(w.open(i, i ? 'glide' : 'cut'), `an open way into ${id}`).toBe(true);
    w.play(CHAPTERS[i].duration + 1.5);
    expect(w.wrong.slice(0, 40)).toEqual([]);
  }, 60000);

  it('goes through nothing for those who would rather not watch', () => {
    const gentle = new World();
    gentle.open(ATTACK_CHAPTER - 1, 'cut');
    gentle.timeline.time = CHAPTERS[ATTACK_CHAPTER - 1].duration - 3;
    gentle.jump();
    gentle.step(0.1);
    // Chosen in the middle of the glide, and already before it.
    for (const late of [false, true]) {
      expect(gentle.open(ATTACK_CHAPTER, 'glide', !late)).toBe(true);
      if (late) {
        gentle.play(1);
        gentle.director.setKeys(CHAPTERS[ATTACK_CHAPTER].cameraGentle!);
        expect(gentle.director.blendFromCurrent(2, gentle.she.pose, gentle.timeline.progress)).toBe(true);
      }
      gentle.play(CHAPTERS[ATTACK_CHAPTER].duration + 1.5);
      expect(gentle.open(ATTACK_CHAPTER + 1, 'glide')).toBe(true);
      gentle.play(3);
      gentle.open(ATTACK_CHAPTER - 1, 'cut');
      gentle.timeline.time = CHAPTERS[ATTACK_CHAPTER - 1].duration - 3;
      gentle.jump();
      gentle.play(3);
    }
    expect(gentle.wrong.slice(0, 40)).toEqual([]);
  }, 60000);

  it('goes through nothing when chapters are skipped halfway', () => {
    const s = new World();
    s.open(0, 'cut');
    for (const share of [0.3, 0.62, 0.85]) {
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (i || share > 0.3) s.open(i, i ? 'glide' : 'cut');
        s.timeline.time = Math.max(s.timeline.time, share * CHAPTERS[i].duration - 5);
        s.jump();
        s.step(0.1);
        s.play(5);
      }
    }
    expect(s.wrong.slice(0, 40)).toEqual([]);
  }, 60000);
});

describe('the way of the camera', () => {
  it.each(['low', 'medium', 'high'] as const)('is open at %s quality, where other trees stand', (level) => {
    const quality = QUALITY_PRESETS[level];
    const rock = new Rocks({ quality, uniforms: u });
    const things = [new Settlement({ quality, uniforms: u }), new Vegetation({ quality, uniforms: u }), rock].flatMap((m) => m.obstacles);
    const air = createWalkWorld(rock, things);
    const camera = new PerspectiveCamera(55, 1.6, 0.3, 5000);
    // As it is told, without a guard.
    const director = new CameraDirector(camera, MASSIF_SHAPES.filter((s) => s.def.tier === 'near'));
    const timeline = new Timeline(CHAPTERS);
    timeline.playing = true;
    const she = new CamelPoseSolver();
    const wrong: string[] = [];
    CHAPTERS.forEach((c, i) => {
      for (const keys of c.cameraGentle ? [c.camera, c.cameraGentle] : [c.camera]) {
        timeline.goTo(i, 'snap');
        she.snap(timeline.env);
        director.setKeys(keys);
        director.cut();
        for (let s = 0; s < c.duration; s += 0.1) {
          timeline.update(0.1);
          director.update(timeline.progress, she.update(timeline.env, 0.1), s, 0.1, false);
          const p = camera.position;
          if (air.blockedAt(p.x, p.y, p.z, 0.45)) wrong.push(`${c.id} ${s.toFixed(1)} s at ${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`);
        }
      }
    });
    expect(wrong.slice(0, 20)).toEqual([]);
  }, 60000);
});

describe('the camera behind the intro', () => {
  it('goes round above the rock', () => {
    const [p, look] = [new Vector3(), new Vector3()];
    const wrong: string[] = [];
    for (let t = 0; t < 540; t += 0.25) {
      orbitCamera(t, false, p, look);
      if (walk.blockedAt(p.x, p.y, p.z, 3) || p.y < terrainHeight(p.x, p.z) + 5) wrong.push(`${t} s at ${p.x.toFixed(0)}, ${p.y.toFixed(0)}, ${p.z.toFixed(0)}`);
    }
    expect(wrong.slice(0, 20)).toEqual([]);
  });
});

/** Whether one can walk from here to a place six metres off: straight, or by small steps to all sides. */
function getsAway({ x, z }: { x: number; z: number }): boolean {
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const free = (i: number, j: number): boolean => !walk.blocked(x + i * 0.15, z + j * 0.15, 0.35);
  if (sides.some(([a, b]) => Array.from({ length: 40 }, (_, n) => free(a * n, b * n)).every(Boolean))) return true;
  const seen = new Set([0]);
  const open: Array<[number, number]> = [[0, 0]];
  for (const [i, j] of open) {
    if (Math.hypot(i, j) > 40) return true;
    for (const [a, b] of sides) {
      const key = (i + a) * 1000 + j + b;
      if (seen.has(key)) continue;
      seen.add(key);
      if (free(i + a, j + b)) open.push([i + a, j + b]);
    }
  }
  return false;
}

describe('the visitor', () => {
  it('is never shut in where the houses fall', () => {
    const { env } = new Timeline(CHAPTERS);
    const fall = (ruin: number): void => {
      const ctx = { dt: 0, time: 0, env: { ...env, ruin }, camera: { position: new Vector3() } } as unknown as FrameContext;
      settlement.update(ctx);
      rocks.update(ctx);
    };
    // Wherever one can walk to before it, close to what will lie there.
    fall(0);
    const places: Array<{ x: number; z: number }> = [];
    for (const o of stands) {
      if (!o.when) continue;
      for (let a = 0; a < 3; a++) {
        const p = { x: o.x + Math.cos(a * 2.1) * a * 0.6, z: o.z + Math.sin(a * 2.1) * a * 0.6 };
        if (!walk.blocked(p.x, p.z, 0.35) && getsAway(p)) places.push(p);
      }
    }
    fall(1);
    let caught = 0;
    const shut = places.flatMap((from) => {
      const p = { ...from };
      // As the visitor is led out (PlayerController.makeWay).
      if (walk.blocked(p.x, p.z, 0.35) || !walk.wayOut(p.x, p.z, 0.35)) {
        caught++;
        if (!walk.free(p, 0.37, (x, z) => walk.wayOut(x, z, 0.35))) return [`caught at ${from.x.toFixed(1)}, ${from.z.toFixed(1)}`];
      }
      return !walk.blocked(p.x, p.z, 0.35) && getsAway(p) ? [] : [`${from.x.toFixed(1)}, ${from.z.toFixed(1)}`];
    });
    expect(caught).toBeGreaterThan(20);
    expect(shut.slice(0, 20)).toEqual([]);
  }, 60000);

  it('can step aside where the she-camel appears on the very spot', () => {
    const w = new World();
    const sign = CHAPTERS.findIndex((c) => c.id === 'sign');
    w.open(sign, 'cut');
    const v = { x: 0, z: 0, r: 0.4 };
    [v.x, v.z] = [w.she.pose.position.x, w.she.pose.position.z];
    w.visitor = v;
    for (let s = 0; s < 14; s += 0.1) w.step(0.1);
    expect(w.people.against(v.x, v.z, 0.35)).toBeGreaterThan(0.12);
    expect(walk.free(v, 0.37, (x, z) => w.people.against(x, z, 0.35) === 0)).toBe(true);
    expect(w.people.against(v.x, v.z, 0.35)).toBe(0);
  });

  it('stands in the way of the she-camel, and she waits', () => {
    const w = new World();
    const water = CHAPTERS.findIndex((c) => c.id === 'water');
    w.open(water, 'cut');
    const at: [number, number] = [0, 0];
    CAMEL_ROUTE.at(40, at);
    w.visitor = { x: at[0], z: at[1], r: 0.4 };
    let nearest = Infinity;
    for (let s = 0; s < 24; s += 0.1) {
      w.step(0.1);
      const { position, yaw, visible } = w.she.pose;
      if (visible > 0.3) for (const [ahead, r] of SHE_CAMEL) nearest = Math.min(nearest, Math.hypot(position.x + Math.sin(yaw) * ahead - at[0], position.z + Math.cos(yaw) * ahead - at[1]) - r - 0.3);
    }
    expect(nearest).toBeGreaterThan(0.1);
    expect(nearest).toBeLessThan(0.7);
    expect(w.she.pose.behind).toBeGreaterThan(3);
    // Once they have stepped aside she goes on, and drinks where the story says.
    w.visitor = { x: at[0] + 3, z: at[1] - 3, r: 0.4 };
    for (let s = 0; s < 14; s += 0.1) w.step(0.1);
    expect(w.she.pose.behind).toBeLessThan(0.1);
  });

  it('who never steps aside sees her fade, not leap', () => {
    const w = new World();
    w.open(CHAPTERS.findIndex((c) => c.id === 'sign'), 'cut');
    const at: [number, number] = [0, 0];
    CAMEL_ROUTE.at(8, at);
    w.visitor = { x: at[0], z: at[1], r: 0.4 };
    let last = w.she.pose.position.clone();
    let leaps = 0;
    for (let s = 0; s < 90; s += 0.1) {
      if (w.timeline.ended) w.open(w.timeline.index + 1, 'glide');
      w.step(0.1);
      const { position, visible } = w.she.pose;
      if (position.distanceTo(last) > 1) {
        leaps++;
        expect(visible).toBeLessThan(0.15);
      }
      last = position.clone();
    }
    expect(leaps).toBe(1);
  });
});

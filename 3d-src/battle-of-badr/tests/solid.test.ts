/** Nothing passes through anything: not the two forces, not their animals, not the caravan, and not the camera. */
import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { CameraDirector } from '../src/app/CameraDirector';
import { CHAPTERS } from '../src/content/chapters';
import { Bodies, touches, type Shape } from '../src/controls/solid/bodies';
import type { Member } from '../src/controls/solid/crowd';
import type { Air } from '../src/controls/solid/guard';
import { Solids } from '../src/controls/solid/solids';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Timeline } from '../src/narrative/Timeline';
import { Armies } from '../src/world/Armies';
import { Camps } from '../src/world/Camps';
import { Caravan } from '../src/world/Caravan';
import { CARAVAN_ROUTE } from '../src/world/layout';
import { terrainHeight } from '../src/world/terrainHeight';
import { Vegetation } from '../src/world/Vegetation';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const camps = new Camps({ quality: q, uniforms: u });
const plants = new Vegetation({ quality: q, uniforms: u });
const solids = new Solids(terrainHeight, [...camps.obstacles, ...plants.obstacles]);

/** The robe itself, without the room kept for sleeves and shields. */
const PERSON: Shape = [[0, 0.3]];
const LYING: Shape = [[0.2, 0.27], [0.6, 0.27], [1, 0.27], [1.4, 0.24], [1.65, 0.17]];
const HORSE: Shape = [[-0.62, 0.33], [0, 0.34], [0.6, 0.3], [1.2, 0.22]];
const CAMEL: Shape = [[-0.6, 0.4], [0, 0.42], [0.6, 0.36], [1.2, 0.24], [1.75, 0.2]];
/** Deeper than this in one another is seen (m). */
const DEEP = 0.12;

type Seen = Member & { fade: number; lie?: number; kind?: 'camel' | 'horse'; k?: number; j?: number; side: 0 | 1 };

/** The world without a renderer: the story, both forces, the caravan and the camera. */
class World {
  readonly armies = new Armies({ quality: q, uniforms: u, solids });
  readonly caravan = new Caravan({ quality: q });
  readonly timeline = new Timeline(CHAPTERS);
  readonly camera = new PerspectiveCamera(55, 1.6, 0.3, 7000);
  readonly director = new CameraDirector(this.camera);
  readonly air: Air = {
    blockedAt: (x, y, z, r) => solids.hitAt(x, y, z, r) || this.armies.touches(x, y, z, r) || this.caravan.touches(x, y, z, r),
    groundHeight: terrainHeight,
  };
  time = 0;
  readonly wrong: string[] = [];
  private last: { x: number; y: number; z: number } | null = null;
  private readonly bodies = new Bodies();

  constructor() {
    this.director.watch(this.air);
    this.timeline.playing = true;
  }

  /** The chapter from its start, reached by a glide or behind a fade, as in the app. */
  open(i: number, gentle: boolean, how: 'glide' | 'cut'): boolean {
    this.timeline.goTo(i, how === 'glide' ? 'smooth' : 'snap');
    const ch = CHAPTERS[i];
    this.director.setKeys(gentle && ch.cameraGentle ? ch.cameraGentle : ch.camera);
    if (how === 'glide' && this.director.blendFromCurrent(2, this.timeline.progress)) return true;
    this.director.cut();
    this.last = null;
    if (how === 'cut') this.armies.snap();
    return how === 'cut';
  }

  step(dt: number): void {
    this.time += dt;
    this.timeline.update(dt);
    this.director.update(this.timeline.progress, this.time, dt, false);
    const ctx = { dt, time: this.time, env: this.timeline.env, camera: this.camera, quality: q, reducedMotion: false, viewer: { sheltered: false } } as unknown as FrameContext;
    this.armies.update(ctx);
    this.caravan.update(ctx);
  }

  get seen(): Seen[] {
    const { figs, mounts } = this.armies as unknown as { figs: Seen[]; mounts: Seen[] };
    return [...figs, ...mounts].filter((m) => m.fade > 0.15);
  }

  private note(what: string): void {
    this.wrong.push(`${CHAPTERS[this.timeline.index].id} ${this.timeline.time.toFixed(1)} s: ${what}`);
  }

  lookAtCamera(): void {
    const p = this.camera.position;
    const at = `${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}`;
    if (this.air.blockedAt(p.x, p.y, p.z, 0.32)) this.note(`the camera is in something at ${at}`);
    if (p.y < terrainHeight(p.x, p.z) + 0.5) this.note(`the camera is in the ground at ${at}`);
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

  /** Those the story has left behind, who are taken to their place unseen. */
  readonly lost = new Set<string>();

  lookAtAll(): void {
    const { bodies, seen } = this;
    const shape = (m: Seen): Shape => (m.kind === 'horse' ? HORSE : m.kind === 'camel' ? CAMEL : (m.lie ?? 0) > 0.5 ? LYING : PERSON);
    const name = (m: Seen): string => `${m.side ? 'Meccan' : 'believer'} ${m.kind ? `${m.kind} ${m.j}` : m.k} at ${m.x.toFixed(1)}, ${m.z.toFixed(1)}`;
    bodies.begin();
    for (const m of seen) bodies.add(m, m.x, m.z, m.yaw + m.askew, shape(m), 1);
    for (const m of seen) {
      if (m.lost) this.lost.add(name(m).replace(/ at .*/, ` in ${CHAPTERS[this.timeline.index].id}`));
      const s = shape(m);
      if (touches((x, z, r) => solids.hit(x, z, r - 0.05), m.x, m.z, m.yaw + m.askew, s, 1)) this.note(`${name(m)} is in something solid`);
      let other: Seen | null = null;
      const deep = bodies.depthOf(m, m.x, m.z, m.yaw + m.askew, s, 1, (o) => (other = o as Seen));
      if (deep > DEEP) this.note(`${name(m)} is ${deep.toFixed(2)} m in ${name(other!)}`);
    }
  }
}

describe('the whole story', () => {
  for (const gentle of [false, true]) {
    it(`goes through nothing${gentle ? ', seen by the gentle camera' : ''}`, () => {
      const w = new World();
      // The gentle camera differs only in the encounter: there from the chapter before it to the one after.
      const at = CHAPTERS.findIndex((c) => c.cameraGentle);
      const [first, end] = gentle ? [at - 1, at + 1] : [0, CHAPTERS.length - 1];
      for (let i = first; i <= end; i++) {
        expect(w.open(i, gentle, i === first ? 'cut' : 'glide'), `an open way into ${CHAPTERS[i].id}`).toBe(true);
        const seconds = CHAPTERS[i].duration + 1.5;
        for (let s = 0, n = 0; s < seconds; s += 0.1, n++) {
          w.step(0.1);
          w.lookAtCamera();
          if (n % 3 === 0) w.lookAtAll();
        }
      }
      expect(w.wrong.slice(0, 40)).toEqual([]);
      // Told without a jump, the story leaves nobody behind.
      expect([...w.lost]).toEqual([]);
    }, 60000);
  }

  it('goes through nothing when chapters are skipped halfway', () => {
    const w = new World();
    w.open(0, false, 'cut');
    for (const share of [0.3, 0.62, 0.85]) {
      for (let i = 0; i < CHAPTERS.length; i++) {
        if (i || share > 0.3) w.open(i, false, i ? 'glide' : 'cut');
        w.timeline.time = Math.max(w.timeline.time, share * CHAPTERS[i].duration - 5);
        w.director.cut();
        w.armies.snap();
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

describe('the caravan', () => {
  it('passes no plant on its way', () => {
    const at: [number, number] = [0, 0];
    const hit: string[] = [];
    for (let d = 0; d < CARAVAN_ROUTE.length; d += 1.5) {
      CARAVAN_ROUTE.at(d, at);
      if (solids.hit(at[0], at[1], 2)) hit.push(at.map((v) => v.toFixed(0)).join(', '));
    }
    expect(hit).toEqual([]);
  });
});

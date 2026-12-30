/** Nothing goes through anything: neither the camera, in the story or between its chapters, nor anybody who moves. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { campCamelCount } from '../src/controls/Collision';
import { CHAPTERS } from '../src/narrative/chapters';
import { FREE_SCENES, FREE_SCENE_IDS, VIEWPOINTS } from '../src/narrative/hotspots';
import { campAnimals, campFires, campHorses, campTents } from '../src/world/layout';
import { Shapes, type Touch } from './shapes';
import { createStage, type Somebody, type Stage } from './stage';

// A busy computer may take its time.
vi.setConfig({ testTimeout: 90000 });

const TILE = 24;
/** What a face passes through without harm: the flames of the fires. */
const SKIP = /Flames/;

/** What is drawn, looked up piece by piece wherever the camera comes near the ground. */
class Drawn {
  private readonly tiles = new Map<string, Shapes[]>();
  constructor(private readonly stage: Stage) {}

  private at(x: number, z: number): Shapes[] {
    const [i, j] = [Math.floor(x / TILE), Math.floor(z / TILE)];
    // The camp and the stones over the fallen are not always there.
    const key = `${i},${j},${this.stage.settlements.campVisible},${this.stage.settlements.memorialVisible}`;
    let list = this.tiles.get(key);
    if (!list) {
      const box = new Box3(new Vector3(i * TILE - 2, -100, j * TILE - 2), new Vector3((i + 1) * TILE + 2, 600, (j + 1) * TILE + 2));
      this.tiles.set(key, (list = this.stage.standing.map((o) => new Shapes(o, { box, cell: 2, skip: (_m, path) => SKIP.test(path) }))));
    }
    return list;
  }

  near(p: Vector3, r: number): Touch | null {
    if (p.y > this.stage.ground(p.x, p.z) + 16) return null;
    for (const s of this.at(p.x, p.z)) {
      const t = s.near(p.x, p.y, p.z, r);
      if (t) return t;
    }
    return null;
  }

  /** What one goes through on the way, in pieces no longer than a tile's margin. */
  between(a: Vector3, b: Vector3): Touch | null {
    const n = Math.ceil(a.distanceTo(b) / 1.9);
    const [p, q] = [a.clone(), a.clone()];
    for (let i = 1; i <= n; i++) {
      q.lerpVectors(a, b, i / n);
      if (p.y < this.stage.ground(p.x, p.z) + 16) for (const s of this.at(p.x, p.z)) {
        const t = s.between(p, q);
        if (t) return t;
      }
      p.copy(q);
    }
    return null;
  }
}

interface Circle {
  x: number;
  z: number;
  r: number;
  of: Somebody;
}

const circles = (all: readonly Somebody[]): Circle[] =>
  all.flatMap((p) => p.shape.map(([ahead, r]): Circle => ({ x: p.x - Math.sin(p.heading) * ahead, z: p.z - Math.cos(p.heading) * ahead, r, of: p })));

/** Every two of them that reach more than `deep` into each other. */
function overlaps(all: readonly Circle[], deep: number, said: (a: Circle, b: Circle, d: number) => void): void {
  const grid = new Map<number, Circle[]>();
  const key = (i: number, j: number): number => i * 100003 + j;
  for (const p of all) {
    const [i, j] = [Math.floor(p.x), Math.floor(p.z)];
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const o of grid.get(key(a, b)) ?? []) {
      const d = o.r + p.r - Math.hypot(o.x - p.x, o.z - p.z);
      if (d > deep && o.of !== p.of) said(p, o, d);
    }
    const list = grid.get(key(i, j));
    if (list) list.push(p);
    else grid.set(key(i, j), [p]);
  }
}

const DEEP = 0.12;

const stage = createStage();
const drawn = new Drawn(stage);
const { camera, collision, director, ground } = stage;

/** What is wrong with the camera where it is now. */
function camWrong(): string | null {
  const p = camera.position;
  const above = p.y - ground(p.x, p.z);
  if (above < 0.5) return `in the ground (${above.toFixed(2)})`;
  const t = drawn.near(p, above < 6 ? 0.32 : 0.55);
  if (t) return `${t.d.toFixed(2)} m from ${t.name}`;
  if (above < 3) for (const c of circles(stage.people())) if (Math.hypot(c.x - p.x, c.z - p.z) < c.r + 0.3) return `in ${c.of.who}`;
  return null;
}

/** Whether the camera was set down somewhere else at once: a blend is laid within the first frame, or it is a cut. */
const jump = (from: Vector3, dt: number): boolean => director.state.time <= dt * 1.01 && from.distanceTo(camera.position) > 4;

/** Plays on for some seconds and tells what the camera touches or goes through. */
function film(seconds: number, label: string, said: Set<string>, dt = 0.1, each?: () => void): void {
  const from = camera.position.clone();
  for (let t = 0; t < seconds; t += dt) {
    from.copy(camera.position);
    const { chapterIndex: i, time } = director.state;
    stage.move(dt);
    const now = director.state;
    const at = `${label} ${CHAPTERS[now.chapterIndex].id} ${Math.floor(now.time)} s`;
    const wrong = camWrong();
    if (wrong) said.add(`${at}: ${wrong}`);
    // Between two shots there is a cut.
    const starts = CHAPTERS[now.chapterIndex].shots.map((_, k, all) => all.slice(0, k).reduce((s, q) => s + q.duration, 0));
    const cut = i !== now.chapterIndex || starts.some((s) => s > 0 && time < s && now.time + dt * 1.01 >= s) || jump(from, dt);
    if (!cut) {
      const through = drawn.between(from, camera.position);
      if (through) said.add(`${at}: through ${through.name}`);
    }
    each?.();
  }
}

/** Who stands in somebody or in something now. */
function crowded(at: string, met: Set<string>): void {
  const all = circles(stage.people());
  overlaps(all, DEEP, (a, b, d) => met.add(`${at}: ${a.of.who} ${d.toFixed(2)} m in ${b.of.who} at ${a.x.toFixed(1)},${a.z.toFixed(1)}`));
  for (const c of all) if (collision.solidAt(c.x, c.z, c.r - 0.1)) met.add(`${at}: ${c.of.who} in something at ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
}

/** Where everyone who is on his way was last seen to move, and when. */
const moved = new Map<object, readonly [x: number, z: number, t: number]>();

/** Who stands still for long although he wants to get somewhere. */
function halted(at: string, t: number, met: Set<string>): void {
  for (const p of stage.people()) {
    const last = moved.get(p.body);
    if (!p.going || !last || Math.hypot(p.x - last[0], p.z - last[1]) > 0.4) moved.set(p.body, [p.x, p.z, t]);
    else if (t - last[2] > 6) met.add(`${at}: ${p.who} stands still on his way at ${p.x.toFixed(1)},${p.z.toFixed(1)}`);
  }
}

describe('the story', () => {
  it('its camera touches nothing, nobody walks into anything or anybody', () => {
    const said = new Set<string>();
    const met = new Set<string>();
    let n = 0;
    director.start(0);
    const seconds = CHAPTERS.reduce((s, c) => s + c.duration, 0) + 7 * (CHAPTERS.length - 1);
    film(seconds + 2, 'on', said, 0.1, () => {
      if (n++ % 5) return;
      const at = `${CHAPTERS[director.state.chapterIndex].id} ${Math.floor(director.state.time)} s`;
      crowded(at, met);
      halted(at, n / 10, met);
    });
    expect(director.state.finished).toBe(true);
    expect([...said, ...met]).toEqual([]);
  });

  it('nor when somebody skips on, goes back, comes from exploring or wants less motion', () => {
    const said = new Set<string>();
    CHAPTERS.forEach((_, i) => {
      for (const [how, go] of [['next', () => director.next()], ['back', () => director.prev()]] as const) {
        director.start(i);
        film(19, 'before', said, 0.25);
        go();
        film(3.2, how, said, 0.05);
      }
    });
    VIEWPOINTS.forEach((v, i) => {
      const to = { x: 0, z: 0 };
      collision.nearestWalkable(v.x, v.z, to);
      director.stop();
      camera.position.set(to.x, ground(to.x, to.z) + 1.65, to.z);
      director.start(i % CHAPTERS.length);
      film(3.2, `from ${v.id}`, said, 0.05);
    });
    stage.rig.reducedMotion = true;
    CHAPTERS.forEach((c, i) => {
      director.start(i);
      film(c.duration, 'calm', said, 0.25);
    });
    stage.rig.reducedMotion = false;
    expect([...said]).toEqual([]);
  });
});

describe('exploring', () => {
  it('the tethered animals stand clear of the tents, the fires and each other', () => {
    // How each is modelled: a camel and a horse, with neck and head.
    const long = (list: ReturnType<typeof campAnimals>, who: string, shape: Somebody['shape']): Somebody[] => list.map((p) => ({ who, x: p.x, z: p.z, heading: p.rot, shape: shape.map(([a, r]) => [a * p.scale, r * p.scale] as const) }));
    const all = [
      ...long(campAnimals(campCamelCount(stage.quality), 1711), 'a camel', [[-0.6, 0.42], [0.25, 0.42], [1, 0.3], [1.75, 0.3]]),
      ...long(campHorses(18), 'a horse', [[-0.6, 0.36], [0.2, 0.36], [0.9, 0.3], [1.4, 0.26]]),
      ...campFires().map(([x, z]): Somebody => ({ who: 'a fire', x, z, heading: 0, shape: [[0, 0.6]] })),
    ];
    const met: string[] = [];
    overlaps(circles(all), 0.05, (a, b, d) => met.push(`${a.of.who} ${d.toFixed(2)} m in ${b.of.who} at ${a.x.toFixed(1)},${a.z.toFixed(1)}`));
    for (const c of circles(all)) for (const t of campTents()) {
      const [dx, dz] = [c.x - t.x, c.z - t.z];
      const [lx, lz] = [dx * Math.cos(t.rot) - dz * Math.sin(t.rot), dx * Math.sin(t.rot) + dz * Math.cos(t.rot)];
      if (Math.abs(lx) < 3 * t.scale + c.r && Math.abs(lz) < 2.1 * t.scale + c.r) met.push(`${c.of.who} in a tent at ${c.x.toFixed(1)},${c.z.toFixed(1)}`);
    }
    expect(met).toEqual([]);
  });

  it('every scene and every way into it leaves room for everyone', () => {
    const met = new Set<string>();
    for (const id of FREE_SCENE_IDS) {
      stage.world.applySnapshot(FREE_SCENES[id]);
      camera.position.set(0, 500, 0);
      for (let t = 0; t < 20; t += 0.1) {
        stage.move(0.1, true);
        if (Math.round(t * 10) % 10 === 0) crowded(`${id} ${Math.floor(t)} s`, met);
      }
    }
    expect([...met]).toEqual([]);
  });

  it('one is stopped by the people, and never shut in', () => {
    const met: string[] = [];
    let walked = 0;
    for (const [id, x, z] of [['before', -700, 250], ['reversal', -150, -120]] as const) {
      stage.world.applySnapshot(FREE_SCENES[id]);
      camera.position.set(0, 500, 0);
      for (let k = 0; k < 10; k++) stage.move(0.1, true);
      const at = { x, z };
      collision.nearestWalkable(x, z, at);
      let aim = 0;
      for (let t = 0; t < 90; t += 0.1) {
        // Straight at one after the other.
        const all = stage.people();
        const to = all[(aim * 37) % all.length];
        const [dx, dz] = [to.x - at.x, to.z - at.z];
        const l = Math.hypot(dx, dz) || 1;
        const next = { x: 0, z: 0 };
        collision.move(at.x, at.z, (dx / l) * 0.32, (dz / l) * 0.32, next);
        walked += Math.hypot(next.x - at.x, next.z - at.z);
        Object.assign(at, next);
        camera.position.set(at.x, ground(at.x, at.z) + 1.65, at.z);
        stage.move(0.1, true);
        if (Math.floor(t / 5) > aim) aim++;
        for (const c of circles(stage.people())) if (Math.hypot(c.x - at.x, c.z - at.z) < c.r + 0.35 - DEEP) met.push(`${id} ${t.toFixed(1)} s: in ${c.of.who} at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
        const free = [0, 1, 2, 3, 4, 5, 6, 7].some((k) => {
          const a = (k / 8) * Math.PI * 2;
          const out = { x: 0, z: 0 };
          collision.move(at.x, at.z, Math.cos(a) * 0.3, Math.sin(a) * 0.3, out);
          return Math.hypot(out.x - at.x, out.z - at.z) > 0.2;
        });
        if (!free) met.push(`${id} ${t.toFixed(1)} s: shut in at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
      }
    }
    expect(met).toEqual([]);
    expect(walked).toBeGreaterThan(100);
  });
});

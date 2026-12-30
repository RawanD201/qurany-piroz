/** Nothing goes through anything: neither the camera, in the story or between its chapters, nor anybody who moves. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FLOCKS, flockState, type FlockState } from '../src/world/birds/flight';
import { placeOnRoute, UNIT_D, UNIT_W } from '../src/world/army/formation';
import { EVENT_SECONDS } from '../src/world/event';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { CAMP_U, HALT_U } from '../src/world/layout';
import { Shapes, type Touch } from './shapes';
import { createStage, type Stage } from './stage';

// A busy computer may take its time.
vi.setConfig({ testTimeout: 90000 });

const TILE = 24;

/** What is drawn, looked up piece by piece wherever the camera comes near the ground. */
class Drawn {
  private readonly tiles = new Map<string, Shapes[]>();
  constructor(private readonly stage: Stage) {}

  private at(x: number, z: number): Shapes[] {
    const [i, j] = [Math.floor(x / TILE), Math.floor(z / TILE)];
    const key = `${i},${j}`;
    let list = this.tiles.get(key);
    if (!list) {
      const box = new Box3(new Vector3(i * TILE - 2, -100, j * TILE - 2), new Vector3((i + 1) * TILE + 2, 600, (j + 1) * TILE + 2));
      this.tiles.set(key, (list = this.stage.standing.map((o) => new Shapes(o, { box, cell: 2 }))));
    }
    return list;
  }

  near(p: Vector3, r: number): Touch | null {
    if (p.y > this.stage.ground(p.x, p.z) + 14) return null;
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
      if (p.y < this.stage.ground(p.x, p.z) + 14) for (const s of this.at(p.x, p.z)) {
        const t = s.between(p, q);
        if (t) return t;
      }
      p.copy(q);
    }
    return null;
  }
}

/** Every two of them that come closer than `least`. */
function pairs<T extends { x: number; z: number }>(all: readonly T[], least: number, said: (a: T, b: T, d: number) => void): void {
  const grid = new Map<number, T[]>();
  const key = (i: number, j: number): number => i * 100003 + j;
  for (const p of all) {
    const [i, j] = [Math.floor(p.x), Math.floor(p.z)];
    for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const o of grid.get(key(a, b)) ?? []) {
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (d < least) said(p, o, d);
    }
    const list = grid.get(key(i, j));
    if (list) list.push(p);
    else grid.set(key(i, j), [p]);
  }
}

/** Two people side by side, their clothes just touching. */
const APART = 0.6 - 0.12;
const WALL = 0.2;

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
  if (above < 2.8) for (const o of stage.people()) if (Math.hypot(o.x - p.x, o.z - p.z) < 0.6) return 'in somebody';
  if (above < 4) {
    for (const o of stage.army.state === 'hidden' ? [] : stage.soldiers((b) => Math.hypot(stage.army.unitBoxes()[b].x - p.x, stage.army.unitBoxes()[b].z - p.z) < 30)) if (Math.hypot(o.x - p.x, o.z - p.z) < 0.7) return 'in a soldier';
  }
  if (above < 5.5) for (const e of stage.army.elephantSpots()) if (Math.hypot(e.x - Math.sin(e.heading) * 0.75 - p.x, e.z - Math.cos(e.heading) * 0.75 - p.z) < 3.6) return 'in an elephant';
  return null;
}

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
    // Between two shots there is a cut; so there is where a jump is larger than any way could be.
    const starts = CHAPTERS[now.chapterIndex].shots.map((_, k, all) => all.slice(0, k).reduce((s, q) => s + q.duration, 0));
    const cut = i !== now.chapterIndex || starts.some((s) => s > 0 && time < s && now.time + dt * 1.01 >= s) || jump(from, dt);
    if (!cut) {
      const t2 = drawn.between(from, camera.position);
      if (t2) said.add(`${at}: through ${t2.name}`);
    }
    each?.();
  }
}

/** Whether the camera was set down somewhere else at once: a blend is laid within the first frame, or it is a cut. */
function jump(from: Vector3, dt: number): boolean {
  return director.state.time <= dt * 1.01 && from.distanceTo(camera.position) > 4;
}

describe('the story', () => {
  it('its camera touches nothing, nobody walks into anything or anybody', () => {
    const said = new Set<string>();
    const met = new Set<string>();
    let n = 0;
    director.start(0);
    const people = (): void => {
      if (n++ % 4) return;
      const at = `${CHAPTERS[director.state.chapterIndex].id} ${Math.floor(director.state.time)} s`;
      const all = stage.people();
      pairs(all, APART, (a, _, d) => met.add(`${at}: two people ${d.toFixed(2)} m apart at ${a.x.toFixed(1)},${a.z.toFixed(1)}`));
      for (const p of all) if (collision.solidAt(p.x, p.z, WALL)) met.add(`${at}: somebody in a wall at ${p.x.toFixed(1)},${p.z.toFixed(1)}`);
      if (stage.army.state !== 'struck') return;
      const busy = stage.army.unitBoxes().map((_, b) => stage.army.unitSince(b)).map((s) => s >= 0 && s < 9);
      pairs(stage.soldiers((b) => busy[b] || busy[b - 5]), APART, (a, b, d) => met.add(`${at}: two soldiers ${d.toFixed(2)} m apart in blocks ${a.block}, ${b.block}`));
    };
    const seconds = CHAPTERS.reduce((s, c) => s + c.duration, 0) + 7 * (CHAPTERS.length - 1);
    film(seconds + 2, 'on', said, 0.1, people);
    expect(director.state.finished).toBe(true);
    expect([...said, ...met]).toEqual([]);
  });

  it('nor when somebody skips on, goes back, comes from exploring or wants less motion', () => {
    const said = new Set<string>();
    CHAPTERS.forEach((_, i) => {
      for (const [how, go] of [['next', () => director.next()], ['back', () => director.prev()]] as const) {
        director.start(i);
        film(17, 'before', said, 0.25);
        go();
        film(3.2, how, said, 1 / 30);
      }
    });
    VIEWPOINTS.forEach((v, i) => {
      const to = { x: 0, z: 0 };
      collision.nearestWalkable(v.x, v.z, to);
      director.stop();
      camera.position.set(to.x, ground(to.x, to.z) + 1.65, to.z);
      director.start(i % CHAPTERS.length);
      film(3.2, `from ${v.id}`, said, 1 / 30);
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

describe('the army', () => {
  it('neither camps, marches nor halts in a tree, a rock, a tent or a house', () => {
    const met = new Set<string>();
    const F = stage.army.formation;
    const check = (u: number, back: number, side: number, r: number): void => {
      const p = placeOnRoute(u, back, side);
      if (collision.solidAt(p.x, p.z, r)) met.add(`${p.x.toFixed(0)},${p.z.toFixed(0)}`);
    };
    for (let u = HALT_U; u <= CAMP_U; u += 2) {
      for (const e of F.elephants) for (const ahead of [2.3, 0.5, -1.2]) check(u, e.back - ahead, e.side, 1.1);
      // The sides and the front of a block sweep over all the ground there is.
      for (const b of F.units.slice(0, 5)) for (let s = -UNIT_W / 2 - 1; s <= UNIT_W / 2 + 0.2; s += 0.7) check(u, b.back - UNIT_D / 2, b.side + s, 0.4);
    }
    for (const u of [HALT_U, CAMP_U]) for (let back = -4; back < F.depth + 12; back += 0.8) for (let side = -50; side <= 50; side += 0.8) check(u, back, side, 0.4);
    expect([...met]).toEqual([]);
  });

  it('stands with room between its men, and waits for a visitor who stands in its way', () => {
    stage.world.applySnapshot({ timeOfDay: 'day', world: 'before', army: 'halt', kneel: false, makkans: 'withdrawn' });
    const close: number[] = [];
    pairs(stage.soldiers(), APART, (_a, _b, d) => close.push(d));
    expect(close).toEqual([]);
    const p = placeOnRoute(HALT_U + 60, 0, 11);
    camera.position.set(p.x, ground(p.x, p.z) + 1.65, p.z);
    stage.army.setFormation('march', { fromU: HALT_U + 100, toU: HALT_U });
    for (let t = 0; t < 70; t += 0.1) {
      stage.move(0.1, true);
      expect(collision.isWalkable(p.x, p.z)).toBe(true);
    }
    expect(stage.army.headU).toBeGreaterThan(HALT_U + 20);
    // He steps aside, and it goes on.
    camera.position.x -= 900;
    for (let t = 0; t < 90; t += 0.1) stage.move(0.1, true);
    expect(stage.army.headU).toBeLessThan(HALT_U + 1);
  });
});

describe('somebody who walks among the people', () => {
  it('is stopped by them, and never shut in', () => {
    stage.world.applySnapshot({ timeOfDay: 'day', world: 'before', army: 'halt', kneel: false, makkans: 'town' });
    const at = { x: 6, z: 52 };
    const met: string[] = [];
    let aim = 0;
    let walked = 0;
    for (let t = 0; t < 180; t += 0.1) {
      const all = stage.people();
      // Straight at one after the other.
      const to = all[aim % all.length];
      const [dx, dz] = [to.x - at.x, to.z - at.z];
      const l = Math.hypot(dx, dz) || 1;
      const next = { x: 0, z: 0 };
      collision.move(at.x, at.z, (dx / l) * 0.32, (dz / l) * 0.32, next);
      walked += Math.hypot(next.x - at.x, next.z - at.z);
      Object.assign(at, next);
      camera.position.set(at.x, ground(at.x, at.z) + 1.65, at.z);
      stage.move(0.1, true);
      if (Math.floor(t / 6) > aim) aim++;
      for (const p of stage.people()) if (Math.hypot(p.x - at.x, p.z - at.z) < 0.65 - 0.12) met.push(`${t.toFixed(1)} s: in somebody at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
      const free = [0, 1, 2, 3, 4, 5, 6, 7].some((k) => {
        const a = (k / 8) * Math.PI * 2;
        const out = { x: 0, z: 0 };
        collision.move(at.x, at.z, Math.cos(a) * 0.3, Math.sin(a) * 0.3, out);
        return Math.hypot(out.x - at.x, out.z - at.z) > 0.2;
      });
      if (!free) met.push(`${t.toFixed(1)} s: shut in at ${at.x.toFixed(1)},${at.z.toFixed(1)}`);
    }
    expect(met).toEqual([]);
    expect(walked).toBeGreaterThan(100);
  });
});

describe('the birds', () => {
  it('fly over the mountains, not through them', () => {
    const s: FlockState = { visible: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spread: 0, released: 0 };
    const low: string[] = [];
    for (let f = 0; f < FLOCKS; f++) {
      for (let t = 0; t < EVENT_SECONDS + 10; t += 0.5) {
        flockState(f, t, s);
        if (!s.visible) continue;
        for (let k = 0; k < 12; k++) {
          const [a, r] = [(k / 12) * Math.PI * 2, s.spread];
          // The lowest bird of a flock flies a quarter of its width and a little more below the middle.
          const room = s.y - s.spread * 0.225 - 1.3 - ground(s.x + Math.cos(a) * r, s.z + Math.sin(a) * r);
          if (room < 2) low.push(`flock ${f} at ${t} s: ${room.toFixed(1)} m`);
        }
      }
    }
    expect(low).toEqual([]);
  });
});

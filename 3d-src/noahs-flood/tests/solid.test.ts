/**
 * Nobody and nothing passes through anything: the story's camera, its glides from one place to
 * another, the people and animals, and the visitor, by what world/SolidWorld.ts knows. That this
 * is all that is drawn is looked at in shapes.test.ts.
 */
import { Matrix4, Vector3, type InstancedMesh } from 'three';
import { describe, expect, it } from 'vitest';
import { HERO, attractPlace } from '../src/app/attract';
import { NEAR } from '../src/app/CameraDirector';
import { CHAPTERS } from '../src/content/chapters';
import { mulberry32 } from '../src/core/math';
import { ARK } from '../src/world/layout';
import { terrainHeight } from '../src/world/terrainHeight';
import { camera, canGlide, director, figures, frame, jump, solid, solver, timeline, visitor } from './scene';

const RATE = 8;
interface At {
  x: number;
  z: number;
}
const inverse = new Matrix4();

/** Where the camera is in the ark's own space, and whether it is near it. */
function aboard(): { p: Vector3; near: boolean } {
  const p = camera.position.clone().applyMatrix4(inverse.copy(solver.pose.inverse));
  return { p, near: timeline.env.arkBuild > 0.9 && Math.abs(p.x) < ARK.beam / 2 + 14 && Math.abs(p.z) < ARK.length / 2 + 14 && p.y < ARK.roofY + 14 };
}

/** What is wrong with the camera now, and on its way here since the last call. */
class Watch {
  private last: ReturnType<typeof aboard> & { world: Vector3 } | null = null;
  readonly wrong = new Map<string, { n: number; from: number; to: number; at: string }>();

  cut(): void {
    this.last = null;
  }

  note(what: string, at: Vector3): void {
    const t = timeline.time;
    const e = this.wrong.get(what) ?? { n: 0, from: t, to: t, at: at.toArray().map((v) => v.toFixed(1)).join() };
    e.n++;
    e.to = t;
    this.wrong.set(what, e);
  }

  look(name: string): void {
    const now = { ...aboard(), world: camera.position.clone() };
    const { last } = this;
    const air = now.near ? solid.arkAir : solid.air;
    const p = now.near ? now.p : now.world;
    if (air.blockedAt(p.x, p.y, p.z, 0.3)) this.note(`${name}: in something`, p);
    if (last) {
      const from = now.near ? last.p : last.world;
      const n = Math.ceil(p.distanceTo(from) / 0.12);
      for (let i = 1; i < n; i++) {
        const q = from.clone().lerp(p, i / n);
        if (!air.blockedAt(q.x, q.y, q.z, 0.12)) continue;
        this.note(`${name}: through something`, q);
        break;
      }
    }
    this.last = now;
  }

  get list(): string[] {
    return [...this.wrong].map(([k, e]) => `${k} ${e.n}x ${e.from.toFixed(1)}..${e.to.toFixed(1)} s at ${e.at}`);
  }
}

/** Those who stand in something or in one another now. */
function crowded(name: string, wrong: Map<string, { n: number; deep: number; at: string }>, walls: boolean): void {
  const all = [...figures.crowd.present()];
  const note = (what: string, deep: number, x: number, z: number): void => {
    const e = wrong.get(what) ?? { n: 0, deep: 0, at: '' };
    e.n++;
    if (deep > e.deep) Object.assign(e, { deep, at: `${x.toFixed(1)},${z.toFixed(1)} at ${timeline.time.toFixed(1)} s` });
    wrong.set(what, e);
  };
  all.forEach((a, i) => {
    for (let k = i + 1; k < all.length; k++) {
      const b = all[k];
      if (a.id === b.id || a.low > b.high || b.low > a.high) continue;
      const deep = a.r + b.r - Math.hypot(a.x - b.x, a.z - b.z);
      if (deep > 0.12) note(`${name}: ${a.id} in ${b.id}`, deep, a.x, a.z);
    }
    // Their outlines are a little wider than they are, so a hand's breadth less; and the ramp
    // begins under an elephant's head before its feet are on it.
    if (walls && solid.hit('world', a.x, a.z, a.low + (a.r === 0.3 ? 0 : 0.3), Math.max(0.1, a.r - 0.1))) note(`${name}: ${a.id} in something`, a.r, a.x, a.z);
  });
}

describe('The story', () => {
  const camera_ = new Watch();
  const wrong = new Map<string, { n: number; deep: number; at: string }>();
  const cuts: string[] = [];
  const list = (): string[] => [...wrong].map(([k, e]) => `${k} ${e.n}x to ${e.deep.toFixed(2)} m at ${e.at}`);

  it('leads its camera through nothing, from the first chapter to the last', () => {
    jump(0);
    CHAPTERS.forEach((c, i) => {
      if (i > 0) {
        // On to the next chapter, as the app does.
        if (canGlide(i, 0)) {
          timeline.goTo(i, 'smooth');
          director.setChapter(c);
          director.blendFromCurrent(2);
        } else {
          cuts.push(c.id);
          camera_.cut();
          jump(i);
        }
      }
      for (let k = 0; k < (c.duration + 1) * RATE; k++) {
        frame(1 / RATE);
        camera_.look(c.id);
        if (k % 2 === 0) crowded(c.id, wrong, k % 4 === 0);
      }
    });
    expect(camera_.list).toEqual([]);
    // It flows from each chapter into the next.
    expect(cuts).toEqual([]);
  });

  it('has nobody walk or stand in anything or in one another', () => {
    expect(list()).toEqual([]);
  });

  it('has everyone get where they are going', () => {
    const { town, townWays, mockers } = figures as unknown as { town: At[]; townWays: Array<Array<[number, number]>>; mockers: At[] };
    // The gathering breaks up in the second chapter; in the third the last of them have gone.
    jump(1);
    for (let k = 0; k < CHAPTERS[1].duration * RATE; k++) frame(1 / RATE);
    timeline.goTo(2, 'smooth');
    const seen = mockers.map(() => 0);
    for (let k = 0; k < CHAPTERS[2].duration * RATE; k++) {
      const was = mockers.map((w) => ({ ...w }));
      frame(1 / RATE);
      mockers.forEach((w, i) => (seen[i] += Math.hypot(w.x - was[i].x, w.z - was[i].z)));
    }
    const late = town.map((w, i) => Math.hypot(w.x - townWays[i][townWays[i].length - 1][0], w.z - townWays[i][townWays[i].length - 1][1]));
    expect(townWays.filter((w) => w.length < 2)).toEqual([]);
    expect(late.filter((d) => d > 2)).toEqual([]);
    // The passers-by keep walking round, with their stops.
    expect(Math.min(...seen)).toBeGreaterThan(40);
  });

  it('goes to other moments through nothing', () => {
    const watch = new Watch();
    let glides = 0;
    CHAPTERS.forEach((c, i) => {
      for (const u of [0.08, 0.3, 0.45, 0.6, 0.75, 0.93]) {
        for (const [to, at, seconds] of [[i, u * c.duration + 10, 0.8], [i, u * c.duration - 10, 0.8], [i + 1, 0, 2], [0, 0, 2.5]] as const) {
          if (to >= CHAPTERS.length) continue;
          const time = Math.max(0, Math.min(CHAPTERS[to].duration, at));
          jump(i, u * c.duration);
          frame(0.05);
          if (!canGlide(to, time)) continue;
          glides++;
          watch.cut();
          timeline.goTo(to, 'smooth', time, to === i ? 0.8 : 3.5);
          director.setChapter(timeline.chapter);
          director.blendFromCurrent(seconds);
          for (let k = 0; k < seconds * 20 + 4; k++) {
            frame(0.05);
            watch.look(`${c.id} ${u} to ${CHAPTERS[to].id} ${time.toFixed(0)} s`);
          }
        }
      }
    });
    expect(watch.list).toEqual([]);
    expect(glides).toBeGreaterThan(20);
  });
});

describe('The visitor', () => {
  it('walks into nothing and nobody, and is never shut in', () => {
    const rand = mulberry32(77);
    const wrong: string[] = [];
    CHAPTERS.forEach((c, i) => {
      jump(i, c.duration * 0.4);
      const me = visitor();
      // Where the chapter sets them down, and on each storey of the ark while it is there.
      for (let round = 0; round < (timeline.env.arkBuild < 1 ? 3 : 6); round++) {
        me.spawn(round < 3 ? c.spawn : { space: 'ark', x: 0, z: 0, yaw: 0 });
        if (round >= 3) me.feet = ARK.floors[round - 3];
        if (solid.hit(me.space, me.x, me.z, me.feet, 0.3)) wrong.push(`${c.id}: begins in something`);
        let far = 0;
        let turn = rand() * 6.28;
        const from = [me.x, me.z];
        for (let k = 0; k < 500; k++) {
          if (k % 40 === 0) turn += (rand() - 0.5) * 3;
          const step = (): void => {
            me.moveWorldDelta(Math.sin(turn) * 0.08, Math.cos(turn) * 0.08);
            me.applyCamera(0.05);
          };
          if (k % 5 === 0) frame(0.05, step);
          else step();
          if (solid.hit(me.space, me.x, me.z, me.feet, 0.33)) wrong.push(`${c.id}: in something at ${me.space} ${me.x.toFixed(1)},${me.z.toFixed(1)}`);
          far = Math.max(far, Math.hypot(me.x - from[0], me.z - from[1]));
        }
        if (far < 2) wrong.push(`${c.id}: shut in at ${me.space} ${me.x.toFixed(1)},${me.z.toFixed(1)}`);
      }
    });
    expect(wrong.slice(0, 20)).toEqual([]);
  });

  it('sees nothing cut open: the picture begins closer than anything can come', () => {
    /** How far from the eye the corners of the picture begin, on a wide screen. */
    const corner = (near: number, fov: number): number => near * Math.hypot(1, Math.tan((fov * Math.PI) / 360) * Math.hypot(1, 2.2));
    expect(corner(NEAR.foot, 80)).toBeLessThan(0.35);
    expect(corner(NEAR.story, 60)).toBeLessThan(0.5);
  });

  it('is waited for or passed by those who walk, and can always leave', () => {
    const deepest: string[] = [];
    /** Stands at a place of the ark's space or the world while the story goes on, then walks away. */
    const stand = (chapter: number, seconds: number, space: 'ark' | 'world', x: number, z: number, long: number): void => {
      jump(chapter, seconds);
      const me = visitor();
      me.spawn({ space, x, z, yaw: 0 });
      let most = 0;
      for (let k = 0; k < long * 10; k++) {
        frame(0.1, () => me.applyCamera(0.1));
        most = Math.max(most, solid.crowdAt(me.space, me.x, me.z, me.feet, 0.35));
      }
      if (most > 0.05) deepest.push(`${CHAPTERS[chapter].id} ${space} ${x},${z}: ${most.toFixed(2)} m`);
      const from = [me.x, me.z];
      let far = 0;
      for (const turn of [0, 1.05, 2.1, 3.14, 4.2, 5.25]) {
        for (let k = 0; k < 30; k++) me.moveWorldDelta(Math.sin(turn) * 0.05, Math.cos(turn) * 0.05);
        far = Math.max(far, Math.hypot(me.x - from[0], me.z - from[1]));
      }
      if (far < 0.8) deepest.push(`${CHAPTERS[chapter].id} ${space} ${x},${z}: cannot leave`);
    };
    const lane = (ARK.ramp.xInner + ARK.ramp.xOuter) / 2;
    stand(4, 8, 'ark', lane, 15, 40);
    stand(4, 8, 'ark', lane - 0.9, 34, 40);
    stand(8, 28, 'ark', lane, 30, 40);
    for (let i = 0; i < 6; i++) stand(1, 20, 'world', 60 + Math.cos(i * 1.05) * 24, 40 + Math.sin(i * 1.05) * 24, 25);
    expect(deepest).toEqual([]);
  });

  it('comes up the ramp, through the ark and out onto its roof', () => {
    jump(5, 1);
    const me = visitor();
    me.spawn({ space: 'ark', x: 0, z: 10, yaw: 0 });
    // Not on the roof: on the storey of the door.
    me.feet = ARK.floors[1];
    const c = Math.cos(solver.pose.yaw);
    const s = Math.sin(solver.pose.yaw);
    for (const [x, z] of [[0, 18], [0, 39], [2.4, 40], [2.4, 44], [0, 45], [0, 55.2], [-8, 58]]) {
      for (let k = 0; k < 900 && Math.hypot(x - me.x, z - me.z) > 0.15; k++) {
        const l = Math.hypot(x - me.x, z - me.z);
        const [dx, dz] = [((x - me.x) / l) * 0.06, ((z - me.z) / l) * 0.06];
        me.moveWorldDelta(dx * c + dz * s, dz * c - dx * s);
      }
      expect([me.space, x, z, Math.hypot(x - me.x, z - me.z) < 0.2]).toEqual(['ark', x, z, true]);
    }
    expect(me.feet).toBeCloseTo(ARK.roofY, 1);
  });
});

describe('The picture behind the title', () => {
  it('is seen from open air', () => {
    timeline.goTo(CHAPTERS.findIndex((c) => c.id === HERO.chapter), 'snap', 1);
    Object.assign(timeline.env, HERO.env);
    const pose = solver.snap(timeline.env, 0);
    solid.look();
    const p = new Vector3();
    const wrong: string[] = [];
    for (const wide of [true, false]) {
      for (let t = 0; t < 400; t += 0.5) {
        attractPlace(pose, timeline.env, t, wide, p);
        if (solid.air.blockedAt(p.x, p.y, p.z, 1)) wrong.push(`${t} s`);
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('The birds', () => {
  it('fly through nothing on their way to the ark and away from it', () => {
    const { birds, birdFade } = figures as unknown as { birds: InstancedMesh; birdFade: { getX(i: number): number } };
    const m = new Matrix4();
    const wrong: string[] = [];
    let seen = 0;
    for (const chapter of [4, 8]) {
      jump(chapter);
      for (let k = 0; k < CHAPTERS[chapter].duration * RATE; k++) {
        frame(1 / RATE);
        for (let i = 0; i < birds.count; i++) {
          // They fade away before they come to the window.
          if (birdFade.getX(i) < 0.1) continue;
          seen++;
          birds.getMatrixAt(i, m);
          const p = new Vector3().setFromMatrixPosition(m);
          // At the window they slip through between its posts.
          const out = p.clone().applyMatrix4(solver.pose.inverse).x < -ARK.beam / 2 - 1.5;
          if (solid.air.blockedAt(p.x, p.y, p.z, out ? 0.5 : 0.1) || p.y < terrainHeight(p.x, p.z) + 0.5) wrong.push(`${CHAPTERS[chapter].id} ${timeline.time.toFixed(1)} s at ${p.toArray().map((v) => v.toFixed(0)).join()}`);
        }
      }
    }
    expect(wrong.slice(0, 12)).toEqual([]);
    expect(seen).toBeGreaterThan(200);
  });
});

describe('The ark', () => {
  it('floats over the land without touching a tree', () => {
    const wrong: string[] = [];
    CHAPTERS.forEach((c, i) => {
      for (let t = 0; t <= c.duration; t += 0.5) {
        timeline.goTo(i, 'snap', t);
        const pose = solver.snap(timeline.env, t);
        if (timeline.env.arkBuild < 0.9) continue;
        for (let z = -ARK.length / 2 + 1; z < ARK.length / 2; z += 3) {
          for (let x = -ARK.beam / 2 + 1; x < ARK.beam / 2; x += 3) {
            const p = new Vector3(x, 1.5, z).applyMatrix4(pose.matrix);
            if (p.y - terrainHeight(p.x, p.z) < 14 && solid.landHit(p.x, p.z, 1.2, p.y - 0.4)) wrong.push(`${c.id} ${t} s at ${p.x.toFixed(0)},${p.z.toFixed(0)}`);
          }
        }
      }
    });
    expect(wrong.slice(0, 12)).toEqual([]);
  });
});

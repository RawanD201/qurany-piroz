/**
 * Nobody and nothing goes through anything: every shot of every chapter is played on the built
 * stages, and its camera, people and animals are looked at several times a second.
 */
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { dreamView } from '../src/app/dreamView';
import { CHAPTERS } from '../src/content/chapters';
import type { DreamSymbolId, StageId } from '../src/core/types';
import { sampleCamera, createCameraSample } from '../src/narrative/cameraPath';
import { lost } from '../src/narrative/ways';
import { SYMBOL_ORDER } from '../src/world/stages/dream/layout';
import { Play, SHOTS, stageOf } from './stages';

const PER_SECOND = 6;
/** Two bodies may brush against each other. */
const BRUSH = 0.12;
const SEEN = 0.25;

/** The first few of each kind, with how often it happened. */
class Log {
  private readonly seen = new Map<string, { n: number; first: string }>();
  add(what: string, where: string): void {
    const e = this.seen.get(what);
    if (e) e.n++;
    else this.seen.set(what, { n: 1, first: where });
  }
  list(): string[] {
    return [...this.seen].map(([k, e]) => `${k}: ${e.n}x, first ${e.first}`);
  }
}

const at = (...v: number[]): string => v.map((n) => n.toFixed(2)).join(', ');

describe('the story', () => {
  it('leads its camera through nothing, from the first moment of every shot to its last', () => {
    const log = new Log();
    for (const reduced of [false, true]) {
      const play = new Play();
      for (const { name, shot } of SHOTS) {
        const n = Math.round(shot.duration * (reduced ? 2 : PER_SECOND));
        const last = new Vector3();
        play.director.cancelBlend();
        for (let k = 0; k <= n; k++) {
          const u = k / n;
          const stage = play.at(shot, u, 40 + u * shot.duration, shot.duration / n, reduced);
          const p = play.camera.position;
          const when = `${(u * shot.duration).toFixed(1)} s at ${at(...p.toArray())}`;
          if (stage.standing.air.blockedAt(p.x, p.y, p.z, 0.24)) log.add(`${name} in something`, when);
          if (p.y < stage.layout.ground(p.x, p.z) + 0.35) log.add(`${name} in the ground`, when);
          if (k && !stage.guard.clear(last, p, 0.1)) log.add(`${name} through something`, when);
          last.copy(p);
        }
      }
    }
    expect(log.list()).toEqual([]);
  }, 60_000);

  it('hardly has to move its camera aside: the shots themselves are clear', () => {
    const log = new Log();
    const sample = createCameraSample();
    const play = new Play();
    for (const { name, shot } of SHOTS) {
      const n = Math.round(shot.duration * 2);
      play.director.cancelBlend();
      for (let k = 0; k <= n; k++) {
        const stage = play.at(shot, k / n, k / 2, 0.5, true);
        sampleCamera(stage.layout, shot, k / n, sample, stage.waysOf(shot));
        const off = play.camera.position.distanceTo(new Vector3(...sample.pos));
        if (off > 0.6) log.add(`${name} moved by more than 0.6 m`, `${(k / 2).toFixed(1)} s, ${off.toFixed(2)} m from ${at(...sample.pos)}`);
      }
    }
    expect(log.list()).toEqual([]);
  }, 60_000);

  it('can be entered at any moment without the camera being in something', () => {
    const log = new Log();
    const play = new Play();
    for (const { name, shot } of SHOTS) {
      for (const u of [0.13, 0.37, 0.61, 0.83]) {
        play.world(shot, u, 10, 0);
        play.director.cancelBlend();
        const stage = play.at(shot, u, 10, 0.016);
        const p = play.camera.position;
        if (stage.standing.air.blockedAt(p.x, p.y, p.z, 0.24)) log.add(name, at(u, ...p.toArray()));
      }
    }
    expect(log.list()).toEqual([]);
  }, 60_000);

  it('leads its people around what stands there and around each other, and its animals too', () => {
    const log = new Log();
    const play = new Play();
    lost.length = 0;
    for (const { name, shot } of SHOTS) {
      const n = Math.round(shot.duration * PER_SECOND);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const stage = play.world(shot, u, 40 + u * shot.duration, shot.duration / n);
        const { standing, layout } = stage;
        const when = `${(u * shot.duration).toFixed(1)} s at `;
        const people = play.people.filter((f) => f.vis > SEEN);
        const circles: Array<{ who: string; x: number; z: number; y: number; r: number }> = [];
        people.forEach((f, i) => {
          circles.push({ who: `${f.kind} ${i}`, x: f.x, z: f.z, y: f.y, r: 0.3 * f.scale });
          // Whoever sits on a throne or a couch (four to a couch), or is lifted out of the well over its rim, belongs there.
          const reach = shot.stage === 'well' ? 1.7 : f.kind === 'woman' ? 3 : 0.7;
          const seated = Object.values(layout.marks).some((m) => m.seat && Math.hypot(m.x - f.x, m.z - f.z) < reach);
          const lift = f.y - layout.ground(f.x, f.z);
          if (!seated && standing.solids.hitBy(f.x, f.z, 0.3 * f.scale - 0.05, lift)) log.add(`${name} ${f.kind} in something`, when + at(f.x, f.z));
        });
        for (const h of standing.herds) {
          if (!h.mesh.visible) continue;
          for (let i = 0; i < h.at.length; i += 6) {
            if (h.at[i + 5] < SEEN) continue;
            for (const [ahead, r] of h.shape) {
              const [x, z] = [h.at[i] + Math.sin(h.at[i + 3]) * ahead, h.at[i + 2] + Math.cos(h.at[i + 3]) * ahead];
              circles.push({ who: `${h.mesh.name} ${i / 6}`, x, z, y: h.at[i + 1], r });
              if (standing.solids.hitBy(x, z, r - 0.05, 0)) log.add(`${name} ${h.mesh.name} in something`, when + at(x, z));
            }
          }
        }
        for (let i = 0; i < circles.length; i++) {
          for (let j = i + 1; j < circles.length; j++) {
            const [a, b] = [circles[i], circles[j]];
            if (a.who === b.who || Math.abs(a.y - b.y) > 1.2) continue;
            const deep = a.r + b.r - Math.hypot(a.x - b.x, a.z - b.z);
            // The seven lean cows come over the seven fat ones, which fade: that is the king's dream itself (12:43).
            if (a.who.startsWith('herd-fatCow') && b.who.startsWith('herd-leanCow')) continue;
            if (deep > BRUSH) log.add(`${name} ${a.who} in ${b.who}`, `${when}${at(a.x, a.z)}, ${deep.toFixed(2)} m`);
          }
        }
      }
    }
    expect(log.list()).toEqual([]);
    // A way was found for everyone.
    expect(lost).toEqual([]);
  }, 60_000);

  it('never frames Prophet Yusuf or Prophet Ya’qub face-on on the ways they are led', () => {
    const log = new Log();
    const play = new Play();
    const dir = new Vector3();
    for (const { name, shot } of SHOTS) {
      play.director.cancelBlend();
      for (let k = 0; k <= 80; k++) {
        const u = k / 80;
        play.at(shot, u, 0, shot.duration / 80, true);
        const p = play.camera.position;
        play.camera.getWorldDirection(dir);
        for (const f of play.people) {
          if ((f.kind !== 'joseph' && f.kind !== 'jacob') || f.vis < 0.3) continue;
          const [dx, dy, dz] = [p.x - f.x, p.y - f.y - 1.5 * f.scale, p.z - f.z];
          const d = Math.hypot(dx, dy, dz);
          if (d > 14 || -(dx * dir.x + dy * dir.y + dz * dir.z) / d < Math.cos((40 * Math.PI) / 180)) continue;
          const facing = (Math.sin(f.yaw) * dx + Math.cos(f.yaw) * dz) / Math.max(1e-6, Math.hypot(dx, dz));
          if (facing > Math.cos((60 * Math.PI) / 180)) log.add(`${name} ${f.kind}`, `u=${u.toFixed(2)}, ${d.toFixed(1)} m, ${((Math.acos(Math.min(1, facing)) * 180) / Math.PI).toFixed(0)}°`);
        }
      }
    }
    expect(log.list()).toEqual([]);
  }, 60_000);
});

describe('other cameras', () => {
  const dream = SHOTS.filter((s) => s.shot.stage === 'dream');

  it('glide between the groups of the king’s dream, and back to the story, around everything', () => {
    const { guard } = stageOf('dream');
    const play = new Play();
    const views: Array<DreamSymbolId | null> = [null, ...SYMBOL_ORDER];
    const place = (s: DreamSymbolId | null): Vector3 => {
      const p = new Vector3();
      dreamView(s, p, new Vector3());
      return p;
    };
    const step = (a: Vector3, b: Vector3): void => {
      const way = guard.route(a, b);
      expect(way, `${at(...a.toArray())} to ${at(...b.toArray())}`).not.toBeNull();
      const last = a.clone();
      for (let k = 1; k <= 80; k++) {
        const { x, y, z } = way!(k / 80);
        expect(guard.clear(last, { x, y, z }, 0.18)).toBe(true);
        last.set(x, y, z);
      }
    };
    play.world(dream[0].shot, 0.2, 0, 0);
    for (const a of views) {
      expect(guard.open(...(place(a).toArray() as [number, number, number]))).toBe(true);
      for (const b of views) if (a !== b) step(place(a), place(b));
    }
    for (const { shot } of dream) {
      for (const u of [0.1, 0.4, 0.7, 0.95]) {
        play.director.cancelBlend();
        play.at(shot, u, 0, 0.016, true);
        for (const a of views) step(place(a), play.camera.position.clone());
      }
    }
  }, 60_000);

  it('circle the camp in front of the story without touching anything', () => {
    const stage = stageOf('homeland');
    const last = new Vector3();
    for (let k = 0; k <= 720; k++) {
      const a = (k / 720) * Math.PI * 2;
      const [x, z] = [-8 + Math.cos(a) * 46, 8 + Math.sin(a) * 46];
      const p = new Vector3(x, Math.max(stage.layout.ground(x, z) + 10, 12), z);
      expect(stage.guard.open(p.x, p.y, p.z), at(...p.toArray())).toBe(true);
      if (k) expect(stage.guard.clear(last, p, 0.3)).toBe(true);
      last.copy(p);
    }
  });
});

describe('the visitor on foot', () => {
  it('starts in the open in every chapter, and can always step out of an animal’s way', () => {
    const play = new Play();
    const log = new Log();
    for (const ch of CHAPTERS) {
      const shot = ch.shots[ch.explore.shot];
      const { walk, standing, layout } = play.world(shot, ch.explore.u, 50, 0.016);
      const { x, z } = ch.explore.spawn;
      expect(walk.blocked(x, z, 0.35) || walk.crowd(x, z, 0.35) > 0, `${ch.id}: ${at(x, z)}`).toBe(false);
      // Only the animals move while one explores, so only they can come up to someone.
      const bodies: Array<[number, number]> = [];
      for (const h of standing.herds) if (h.mesh.visible) for (let i = 0; i < h.at.length; i += 6) bodies.push([h.at[i], h.at[i + 2]]);
      for (const [bx, bz] of bodies) {
        for (let a = 0; a < 12; a++) {
          const [px, pz] = [bx + Math.sin(a * 0.52) * 0.6, bz + Math.cos(a * 0.52) * 0.6];
          const deep = walk.crowd(px, pz, 0.35);
          if (deep <= 0 || walk.blocked(px, pz, 0.35) || Math.hypot(px - layout.bounds.center[0], pz - layout.bounds.center[1]) > layout.bounds.radius) continue;
          let free = false;
          for (let d = 0; d < 24 && !free; d++) {
            const [qx, qz] = [px + Math.sin(d * 0.262) * 0.1, pz + Math.cos(d * 0.262) * 0.1];
            free = !walk.blocked(qx, qz, 0.35) && walk.crowd(qx, qz, 0.35) < deep;
          }
          if (!free) log.add(`${ch.id}: shut in`, at(px, pz));
        }
      }
    }
    expect(log.list()).toEqual([]);
  });

  it('is stopped by walls and let through doors and gates', () => {
    const open: Array<[StageId, number, number]> = [['household', 0, 18], ['household', 11, 6], ['household', 0, -8], ['prison', 0, 21], ['market', 0, 24], ['market', 26, 24], ['storehouses', 0, 12], ['court', 0, 16], ['reunion', 0, 8.7]];
    for (const [id, x, z] of open) expect(stageOf(id).walk.blocked(x, z, 0.35), `${id} ${x}, ${z}`).toBe(false);
    const shut: Array<[StageId, number, number]> = [['household', 11, 2], ['household', -12, 1], ['household', -2.6, 18], ['prison', 7, 0], ['market', 3, 24.4], ['market', -10, -11.4], ['court', -8.6, 6], ['court', 2.4, -16.4], ['reunion', -13.8, 0], ['reunion', 6.5, 5], ['homeland', 4.8, 2.7], ['well', 1.55, -0.25]];
    for (const [id, x, z] of shut) expect(stageOf(id).walk.blocked(x, z, 0.35), `${id} ${x}, ${z}`).toBe(true);
  });
});

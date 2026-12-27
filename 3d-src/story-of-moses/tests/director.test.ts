import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { ICameraRig } from '../src/core/modules';
import type { ChapterDefinition, TimelineEvent, WorldSnapshot } from '../src/core/types';
import { Director } from '../src/narrative/Director';

const snap: WorldSnapshot = { stage: 'egypt', scene: null, timeOfDay: 'morning', sea: 'calm', crowd: 'shore', pursuers: 'hidden', rain: 0, swarm: 0 };
const chapter = (id: ChapterDefinition['id'], duration: number, events: TimelineEvent[] = []): ChapterDefinition => ({
  id,
  part: 'sea',
  duration,
  initial: snap,
  shots: [{ kind: 'static', duration, position: [0, 2, 0], target: [0, 2, -10] }],
  events,
  narrationTimes: [0, 2],
  refs: ['26:63'],
  exploreSpawn: { x: 0, z: 0, yawDeg: 0 },
});

function setup() {
  const log: string[] = [];
  const world = {
    applySnapshot: () => log.push('snapshot'),
    runEvent: (e: TimelineEvent) => log.push(`event:${e.type}@${e.at}`),
    pass: (seconds: number) => log.push(`pass:${seconds}`),
    getFocus: (_s: 'crowd' | 'pursuers', out: THREE.Vector3) => out,
    groundHeight: () => 0,
  };
  const rig: ICameraRig = { active: false, reducedMotion: false, play: () => log.push('play'), stop: () => log.push('stop'), update: () => true };
  const chapters = [
    chapter('the-river', 4, [{ at: 1, type: 'seaOpen', duration: 3 }]),
    chapter('the-signs', 3),
    chapter('peace', 2),
  ];
  const director = new Director({ chapters, world, rig, autoAdvanceDelay: 1 });
  const camera = new THREE.PerspectiveCamera();
  return { director, log, camera };
}

describe('Director', () => {
  it('applies the snapshot, fires events in time and reports narration', () => {
    const { director, log, camera } = setup();
    const lines: number[] = [];
    director.on('narration', (n) => lines.push(n.lineIndex));
    director.start(0);
    expect(log).toContain('snapshot');
    expect(log).toContain('play');
    expect(lines).toEqual([0]);
    director.update(0.5, camera);
    expect(log.some((l) => l.startsWith('event:seaOpen'))).toBe(false);
    director.update(0.6, camera);
    expect(log.filter((l) => l.startsWith('event:seaOpen')).length).toBe(1);
    director.update(1.0, camera);
    expect(lines).toEqual([0, 1]);
  });

  it('seeking lets everything before that moment happen first, in order, and nothing twice', () => {
    const { director, log, camera } = setup();
    const lines: number[] = [];
    director.on('narration', (n) => lines.push(n.lineIndex));
    director.start(1);
    log.length = 0;
    director.seek(0, 2.5);
    expect(log).toEqual(['snapshot', 'pass:1', 'event:seaOpen@1', 'pass:1.5', 'play']);
    expect(director.state.chapterIndex).toBe(0);
    expect(director.state.time).toBeCloseTo(2.5);
    expect(lines[lines.length - 1]).toBe(1);
    director.update(0.5, camera);
    expect(log.filter((l) => l.startsWith('event:')).length).toBe(1);
    // Never past the end, and never before the beginning.
    director.seek(0, 99);
    expect(director.state.time).toBeLessThan(4);
    director.seek(9, -3);
    expect(director.state.chapterIndex).toBe(2);
    expect(director.state.time).toBe(0);
  });

  it('pause stops the timeline; resume continues', () => {
    const { director, camera } = setup();
    director.start(0);
    director.update(1, camera);
    director.pause();
    director.update(5, camera);
    expect(director.state.time).toBeCloseTo(1);
    director.resume();
    director.update(1, camera);
    expect(director.state.time).toBeCloseTo(2);
  });

  it('auto-advances after a chapter ends, and finishes after the last', () => {
    const { director, camera } = setup();
    let finished = false;
    director.on('finished', () => (finished = true));
    director.start(0);
    director.update(4.1, camera);
    expect(director.state.chapterEnded).toBe(true);
    director.update(1.1, camera);
    expect(director.state.chapterIndex).toBe(1);
    director.goTo(2);
    director.update(2.1, camera);
    expect(finished).toBe(true);
    expect(director.state.finished).toBe(true);
  });

  it('next / prev / replay / stop', () => {
    const { director, camera } = setup();
    director.start(0);
    director.next();
    expect(director.state.chapterIndex).toBe(1);
    director.prev();
    expect(director.state.chapterIndex).toBe(0);
    director.update(2, camera);
    director.replay();
    expect(director.state.time).toBe(0);
    director.stop();
    expect(director.state.active).toBe(false);
  });

  it('does not auto-advance when disabled', () => {
    const { director, camera } = setup();
    director.autoAdvance = false;
    director.start(0);
    director.update(10, camera);
    expect(director.state.chapterIndex).toBe(0);
    expect(director.autoAdvanceIn).toBeNull();
  });
});

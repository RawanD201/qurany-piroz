import { describe, expect, it } from 'vitest';
import { IHRAM_QUESTIONS, JOURNEY, JOURNEY_TEXTS, MIQATS, RECITATIONS, STAGES, getMiqat, ihramQuestions, miqatDistance, qiblaBearing, stageGuide, taskTexts } from '../src/data/journey';
import { MASA, masaPoint } from '../src/data/layout';
import { GUIDES } from '../src/data/rites';
import { SOURCES } from '../src/data/sources';
import { CIRCUITS, CircuitCounter, LAPS, LapCounter, hillStand, insideHijr, roundKaaba, tawafSide, CORNER_ANGLES } from '../src/journey/progress';
import { KAABA_HALF_W, kaabaToWorld } from '../src/data/layout';

const TWO_PI = Math.PI * 2;

/** Walks `from`→`to` radians round the Kaaba in small steps. */
function walk(counter: CircuitCounter, from: number, to: number, radius = 20) {
  const events: { completed?: number; repeat?: boolean }[] = [];
  const steps = Math.ceil(Math.abs(to - from) / 0.02);
  for (let i = 0; i <= steps; i++) {
    const e = counter.update(roundKaaba(from + ((to - from) * i) / steps, radius));
    if (e.completed || e.repeat) events.push(e);
  }
  return events;
}

describe('the guided Umrah', () => {
  it('goes through every stage of the Umrah guide, in its order', () => {
    expect(STAGES).toEqual(GUIDES.umrah.steps.map((s) => s.id));
    const order = JOURNEY.map((t) => STAGES.indexOf(t.stage));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(new Set(order).size).toBe(STAGES.length);
    for (const stage of STAGES) expect(stageGuide(stage).id).toBe(stage);
    expect(JOURNEY[0].id).toBe('arrive');
    expect(JOURNEY[JOURNEY.length - 1].id).toBe('done');
  });

  it('has sources for every task, recitation and question', () => {
    for (const task of JOURNEY) {
      expect(task.sources.length, task.id).toBeGreaterThan(0);
      for (const id of task.sources) expect(SOURCES[id], `${task.id}: ${id}`).toBeDefined();
      if (task.recitation) expect(task.sources, task.id).toContain(task.id === 'laps' ? 'muslim-1218' : RECITATIONS[task.recitation].source);
    }
    for (const q of IHRAM_QUESTIONS) {
      expect(q.sources.length).toBeGreaterThan(0);
      expect(JOURNEY.find((t) => t.id === 'check')?.sources).toEqual(expect.arrayContaining(q.sources));
    }
  });

  it('gives men and women their own rulings', () => {
    const ids = (who: 'man' | 'woman') => ihramQuestions(who).map((q) => q.id);
    expect(ids('man')).toContain('shirt');
    expect(ids('man')).not.toContain('niqab');
    expect(ids('woman')).toContain('niqab');
    expect(ids('woman')).not.toContain('shirt');
    for (const task of JOURNEY) {
      for (const who of ['man', 'woman'] as const) {
        expect(taskTexts(task, who).length, `${task.id} ${who}`).toBeGreaterThan(0);
      }
    }
  });

  it('uses the guide’s own talbiyah', () => {
    const talbiyah = GUIDES.umrah.steps[0].recitation?.arabic.replace(/[.\s]+$/u, '');
    expect(RECITATIONS.talbiyah.phrases.join(' ')).toBe(talbiyah);
  });

  it('places the miqats where they are', () => {
    const about = { dhulHulayfah: [334, 175], juhfah: [159, 154], qarn: [66, 249], yalamlam: [101, 357], dhatIrq: [84, 228] } as const;
    expect(MIQATS).toHaveLength(5);
    for (const [id, [km, qibla]] of Object.entries(about)) {
      const miqat = getMiqat(id as keyof typeof about);
      expect(Math.abs(miqatDistance(miqat) - km), id).toBeLessThan(3);
      expect(Math.abs(qiblaBearing(miqat) - qibla), id).toBeLessThan(3);
    }
  });

  it('has no text left unused', () => {
    expect(Object.values(JOURNEY_TEXTS).every((t) => t.en.trim().length > 0)).toBe(true);
  });
});

describe('counting the tawaf', () => {
  it('counts seven circuits walked anticlockwise from the Black Stone', () => {
    const counter = new CircuitCounter();
    counter.begin(roundKaaba(0, 20));
    const events = walk(counter, 0, CIRCUITS * TWO_PI + 0.05);
    expect(events.map((e) => e.completed)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(counter.done).toBe(true);
    expect(counter.fraction).toBe(1);
  });

  it('does not count walking the wrong way, and says so', () => {
    const counter = new CircuitCounter();
    counter.begin(roundKaaba(0, 20));
    expect(walk(counter, 0, -TWO_PI)).toEqual([]);
    expect(counter.warning).toBe('wrongWay');
    // Back again to the line, then a whole circuit.
    expect(walk(counter, -TWO_PI, 0)).toEqual([]);
    expect(walk(counter, 0, TWO_PI + 0.01).map((e) => e.completed)).toEqual([1]);
  });

  it('does not count a circuit cut through Hijr Ismail', () => {
    const inside = kaabaToWorld(KAABA_HALF_W + 3, 0);
    expect(insideHijr(inside)).toBe(true);
    expect(insideHijr(kaabaToWorld(KAABA_HALF_W + 10.5, 0))).toBe(false);
    expect(insideHijr(kaabaToWorld(-KAABA_HALF_W - 3, 0))).toBe(false);
    const counter = new CircuitCounter();
    counter.begin(roundKaaba(0, 20));
    walk(counter, 0, 2);
    counter.update(inside);
    expect(counter.warning).toBe('hijr');
    const events = walk(counter, 2.2, TWO_PI + 0.02);
    expect(events).toEqual([{ repeat: true }]);
    expect(counter.completed).toBe(0);
    expect(walk(counter, 0.02, TWO_PI + 0.02).map((e) => e.completed)).toEqual([1]);
  });

  it('passes the door, the Hijr, the back and the Yemeni Corner in that order', () => {
    expect(CORNER_ANGLES.iraqi).toBeLessThan(CORNER_ANGLES.shami);
    expect(CORNER_ANGLES.shami).toBeLessThan(CORNER_ANGLES.yemeni);
    expect([0.2, 2.3, 4, 5.6].map(tawafSide)).toEqual(['door', 'hijr', 'back', 'yemeni']);
  });

  it('can skip to the end of a circuit', () => {
    const counter = new CircuitCounter();
    counter.begin(roundKaaba(0, 20));
    walk(counter, 0, 1.5);
    expect(counter.skip()).toBe(1);
    expect(counter.fraction).toBe(0);
    expect(walk(counter, 0, TWO_PI + 0.01).map((e) => e.completed)).toEqual([2]);
  });
});

describe('counting the sa’i', () => {
  it('counts seven laps, from Safa and ending at Marwah', () => {
    const counter = new LapCounter();
    const ends: string[] = [];
    let green = 0;
    for (let lap = 1; lap <= LAPS; lap++) {
      expect(counter.current).toBe(lap);
      ends.push(counter.towards);
      const [a, b] = lap % 2 ? [hillStand('safa'), hillStand('marwah')] : [hillStand('marwah'), hillStand('safa')];
      let completed: number | undefined;
      for (let i = 0; i <= 400; i++) {
        completed = counter.update({ x: a.x + ((b.x - a.x) * i) / 400, z: a.z + ((b.z - a.z) * i) / 400 }).completed ?? completed;
        if (counter.inGreen) green++;
      }
      expect(completed).toBe(lap);
    }
    expect(counter.done).toBe(true);
    expect(ends[0]).toBe('marwah');
    expect(ends[LAPS - 1]).toBe('marwah');
    expect(green).toBeGreaterThan(0);
  });

  it('notices turning back', () => {
    const counter = new LapCounter();
    counter.update(masaPoint(0.4));
    expect(counter.wrongWay).toBe(false);
    counter.update(masaPoint(0.3));
    expect(counter.wrongWay).toBe(true);
    expect(MASA.greenFrom).toBeLessThan(MASA.greenTo);
  });
});

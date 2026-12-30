/** The idols: how many, where, that one can walk among them, and that they are there only before the Prophet's mission. */
import { afterAll, describe, expect, it } from 'vitest';
import { setEra } from '../src/core/era';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { setLocale, strings } from '../src/i18n';
import { Makkah } from '../src/world/Makkah';
import { AROUND, FAR, HUBAL, ISAF, NAILA, NUMBER, WITHIN, footOf, giftAt, reachOf } from '../src/world/idolPlan';
import { KAABA, KAABA_DOOR, KAABA_ROOM, KAABA_STEPS, ZAMZAM, insideKaaba, kaabaToWorld, worldToKaaba } from '../src/world/layout';
import { kaabaPlaces, namedPlaces } from '../src/world/places';
import { Solids } from '../src/world/solids';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';

const makkah = new Makkah({ quality: QUALITY_PRESETS.low, uniforms: createSharedUniforms() });
const solids = new Solids(floorHeight, makkah.obstacles);
const walk = createWalkWorld(solids);
const R = 0.38;
afterAll(() => setEra('after'));

/** Every spot one can walk to from (x, z), on a grid of 0.3 m within 45 m of the middle. */
function reach(x: number, z: number): (px: number, pz: number, r: number) => boolean {
  const N = 300;
  const seen = new Uint8Array((N + 1) * (N + 1));
  const at = (v: number): number => Math.round(v / 0.3) + N / 2;
  const todo: Array<[number, number]> = [[at(x), at(z)]];
  while (todo.length) {
    const [i, j] = todo.pop()!;
    if (i < 0 || j < 0 || i > N || j > N || seen[i * (N + 1) + j]) continue;
    const [px, pz] = [(i - N / 2) * 0.3, (j - N / 2) * 0.3];
    if (walk.blocked(px, pz, R)) continue;
    seen[i * (N + 1) + j] = 1;
    todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return (px, pz, r) => {
    for (let i = at(px - r); i <= at(px + r); i++) for (let j = at(pz - r); j <= at(pz + r); j++) if (seen[i * (N + 1) + j] && Math.hypot((i - N / 2) * 0.3 - px, (j - N / 2) * 0.3 - pz) <= r) return true;
    return false;
  };
}

describe('the idols around the Kaaba', () => {
  it('are 360, and Isaf and Na’ila are among them', () => {
    expect(NUMBER).toBe(360);
    expect(AROUND.length).toBe(NUMBER);
    expect(AROUND).toContain(ISAF);
    expect(AROUND).toContain(NAILA);
    expect(new Set(AROUND.map((s) => `${s.x},${s.z}`)).size).toBe(NUMBER);
  });
  it('stand apart, each on its own spot', () => {
    for (const [i, a] of AROUND.entries()) {
      for (const b of AROUND.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z) - reachOf(a) - reachOf(b), `${i}`).toBeGreaterThan(0.25);
      if (!a.gift) continue;
      const [x, z] = giftAt(a);
      for (const b of AROUND) if (b !== a) expect(Math.hypot(x - b.x, z - b.z) - reachOf(b), `gift of ${i}`).toBeGreaterThan(0.18);
    }
  });
  it('touch nothing else that stands there', () => {
    setEra('after');
    for (const s of [...AROUND, ...Object.values(FAR)]) {
      expect(walk.blocked(s.x, s.z, reachOf(s) + 0.1), `${s.x},${s.z}`).toBe(false);
      if (s.gift) expect(walk.blocked(...giftAt(s), 0.25), `gift ${s.x},${s.z}`).toBe(false);
    }
  });
  it('leave the round about the Kaaba, its door and the well free', () => {
    setEra('before');
    for (let a = 0; a < 90; a++) {
      const [c, s] = [Math.cos((a / 90) * 2 * Math.PI), Math.sin((a / 90) * 2 * Math.PI)];
      for (const r of [15, 16]) expect(walk.blocked(c * r, s * r, R), `${a} ${r}`).toBe(false);
    }
    for (let lx = KAABA_STEPS.to + 0.5; lx < 34; lx += 0.3) for (const off of [-0.8, 0, 0.8]) {
      const [x, z] = kaabaToWorld(lx, KAABA_DOOR.z + off);
      expect(walk.blocked(x, z, R), `${lx}`).toBe(false);
    }
    for (const s of AROUND) if (s !== ISAF && s !== NAILA) expect(Math.hypot(s.x - ZAMZAM.x, s.z - ZAMZAM.z)).toBeGreaterThan(5);
  });
  it('can each be walked up to from where a visit begins', () => {
    setEra('before');
    expect(walk.blocked(24, 31, R)).toBe(false);
    const free = reach(24, 31);
    for (const s of AROUND) expect(free(s.x, s.z, reachOf(s) + R + 0.35), `${s.x},${s.z}`).toBe(true);
    expect(free(...kaabaToWorld(KAABA_STEPS.to + 0.6, KAABA_DOOR.z), 0.4)).toBe(true);
  });
});

describe('the idols within the Kaaba', () => {
  it('stand in the room, and leave room to walk there', () => {
    setEra('before');
    for (const s of [HUBAL, ...WITHIN]) {
      const [x, z] = kaabaToWorld(s.x, s.z);
      expect(insideKaaba({ x, z, y: KAABA_ROOM.floor + 1 }), `${s.x},${s.z}`).toBe(true);
      expect(Math.abs(s.x) + reachOf(s)).toBeLessThan(KAABA_ROOM.halfX);
      expect(walk.blocked(x, z, 0.05)).toBe(true);
    }
    for (const [lx, lz] of [[0, 0], [0, -4.4], [0, 4.4], [-2.7, 3.4], [-2.7, -1.9], [2.6, 4], [3.1, 2.4]]) expect(walk.blocked(...kaabaToWorld(lx, lz), R), `${lx},${lz}`).toBe(false);
  });
});

describe('the two times', () => {
  it('differ in the idols alone', () => {
    setEra('after');
    for (const s of [...AROUND, ...Object.values(FAR)]) expect(walk.blocked(s.x, s.z, 0.05)).toBe(false);
    for (const s of [HUBAL, ...WITHIN]) expect(walk.blocked(...kaabaToWorld(s.x, s.z), 0.05)).toBe(false);
    const [later, within] = [namedPlaces(makkah.buildings), kaabaPlaces()];
    setEra('before');
    for (const s of [...AROUND, ...Object.values(FAR)]) {
      expect(walk.blocked(s.x, s.z, 0.05)).toBe(true);
      expect(walk.blockedAt(s.x, footOf(s) + s.h * 0.5, s.z, 0.05)).toBe(true);
      expect(walk.blockedAt(s.x, footOf(s) + s.h + 0.4, s.z, 0.2)).toBe(false);
    }
    const added = [...namedPlaces(makkah.buildings), ...kaabaPlaces()].filter((p) => ![...later, ...within].some((q) => q.id === p.id));
    expect(added.map((p) => p.id).sort()).toEqual(['idols', 'isaf', 'k-gods', 'k-hubal', 'khalasa', 'mutim', 'nahik']);
    expect(added.every((p) => p.kind === 'idol')).toBe(true);
    expect(later.length + within.length + added.length).toBe(namedPlaces(makkah.buildings).length + kaabaPlaces().length);
  });
  it('are told of in every language, each in its own words', () => {
    for (const lang of ['en', 'ckb', 'ar']) {
      setEra('after');
      setLocale(lang);
      const { ui, places } = strings();
      expect(places.idols, lang).toBeUndefined();
      setEra('before');
      setLocale(lang);
      expect(strings().ui.intro.lead, lang).not.toBe(ui.intro.lead);
      expect(strings().ui.intro.walk, lang).toBe(ui.intro.walk);
      expect(strings().places['k-pit'][1], lang).not.toBe(places['k-pit'][1]);
      for (const p of [...namedPlaces(makkah.buildings), ...kaabaPlaces()]) expect(strings().places[p.id]?.length, `${lang} ${p.id}`).toBe(2);
    }
  });
  it('keep people away from where idols stand, at both times', () => {
    for (const e of ['before', 'after'] as const) {
      setEra(e);
      for (const s of Object.values(FAR)) expect(solids.keepOff(s.x, s.z, 0.3), e).toBe(true);
    }
  });
});

it('stands clear of the walls of the Kaaba', () => {
  for (const s of AROUND) {
    const [lx, lz] = worldToKaaba(s.x, s.z);
    expect(Math.abs(lx) > KAABA.halfX + 3 || Math.abs(lz) > KAABA.halfZ + 3).toBe(true);
  }
});

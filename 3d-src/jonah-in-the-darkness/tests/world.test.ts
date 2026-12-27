import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { buildAxis } from '../src/world/environment/Terrain';
import { BOUNDS, JETTY, MOORING, OPEN_SEA, REST, SHORE_X, SHORE_Z, coastX, inland, terrainHeight } from '../src/world/layout';
import { GLSL_WAVES, MAX_AMPLITUDE, WAVES, gerstner, waveHeight } from '../src/world/ocean/waves';
import {
  CAVITY,
  DEEP_T,
  DELIVER_T,
  DROP,
  HARBOR_T,
  LIGHT_INSIDE,
  MEET,
  SEA_T,
  SUPPLICATION_T,
  createStoryState,
  evaluateStory,
  insideCavity,
  whaleLocalToWorld,
  worldToWhaleLocal,
} from '../src/world/story';
import type { SceneId } from '../src/core/types';

const at = (scene: SceneId, t: number) => evaluateStory(scene, t, t, createStoryState());

describe('layout', () => {
  it('land and sea meet at the waterline', () => {
    for (const z of [-1600, -800, 0, SHORE_Z, 900]) {
      const x = coastX(z);
      expect(Math.abs(terrainHeight(x, z))).toBeLessThan(0.05);
      expect(terrainHeight(x + 30, z)).toBeGreaterThan(0.5);
      expect(terrainHeight(x - 30, z)).toBeLessThan(0);
    }
  });

  it('the open sea is deep, the shore is dry, and the moored ship floats', () => {
    expect(terrainHeight(OPEN_SEA.x, OPEN_SEA.z)).toBeLessThan(-150);
    expect(terrainHeight(MEET.x, MEET.z)).toBeLessThan(MEET.y - 20);
    expect(terrainHeight(REST.x, REST.z)).toBeGreaterThan(0.5);
    expect(inland(REST.x, REST.z)).toBeGreaterThan(5);
    expect(terrainHeight(MOORING.x, MOORING.z)).toBeLessThan(-1.9);
    expect(JETTY.x1).toBeLessThan(JETTY.x0);
  });

  it('builds monotonic terrain axes that are dense where needed', () => {
    const xs = buildAxis(-1700, 4200, [[460, 1060, 4]], 60, 1);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThan(xs[i - 1]);
    expect(xs[0]).toBe(-1700);
    expect(xs[xs.length - 1]).toBe(4200);
    const dense = xs.filter((x) => x > 600 && x < 900);
    expect(dense.length).toBeGreaterThan(60);
    expect(xs.length).toBeLessThan(400);
  });
});

describe('waves', () => {
  it('the CPU height matches the displaced Gerstner surface', () => {
    const out: [number, number, number] = [0, 0, 0];
    for (const [x, z, t] of [
      [0, 0, 0],
      [-200, 160, 12.5],
      [37, -91, 40],
    ]) {
      gerstner(x, z, t, 1, out);
      const h = waveHeight(x + out[0], z + out[2], t, 1);
      expect(Math.abs(h - out[1])).toBeLessThan(0.05);
    }
  });

  it('stays within its amplitude and is calm at scale 0', () => {
    for (let i = 0; i < 50; i++) expect(Math.abs(waveHeight(i * 13.7, i * -7.1, i * 0.9, 1))).toBeLessThanOrEqual(MAX_AMPLITUDE + 1e-6);
    expect(waveHeight(10, 10, 5, 0)).toBe(0);
  });

  it('the GLSL twin carries every wave', () => {
    expect(GLSL_WAVES).toContain(`WAVE_COUNT = ${WAVES.length}`);
    expect(WAVES.reduce((s, w) => s + w.k * w.qa, 0)).toBeLessThan(1);
  });
});

describe('the fish frame', () => {
  it('local and world transforms are inverse', () => {
    const pos = { x: 10, y: -40, z: 5 };
    const out = { x: 0, y: 0, z: 0 };
    const back = { x: 0, y: 0, z: 0 };
    whaleLocalToWorld({ x: 1, y: -0.5, z: 7 }, pos, 0.7, 0.2, out);
    worldToWhaleLocal(out, pos, 0.7, 0.2, back);
    expect(back.x).toBeCloseTo(1, 6);
    expect(back.y).toBeCloseTo(-0.5, 6);
    expect(back.z).toBeCloseTo(7, 6);
  });

  it('the light rests inside the enclosed space', () => {
    expect(insideCavity(LIGHT_INSIDE, 0.8)).toBe(true);
    expect(insideCavity({ x: CAVITY.x, y: CAVITY.y, z: CAVITY.z + CAVITY.rz * 1.2 })).toBe(false);
  });
});

describe('story: the account is shown as the verses state it', () => {
  it('he goes to the ship and boards it (37:140)', () => {
    expect(at('harbor', 0).light.phase).toBe('ashore');
    const s = at('harbor', HARBOR_T.aboard + 0.5);
    expect(s.light.phase).toBe('aboard');
    expect(s.ship.moored).toBe(true);
    const later = at('harbor', HARBOR_T.depart + 15);
    expect(later.ship.moored).toBe(false);
    expect(later.ship.pos.x).toBeLessThan(MOORING.x - 10);
    expect(later.light.phase).toBe('aboard');
  });

  it('lots are drawn on board, then he leaves the ship for the sea (37:141)', () => {
    const lots = at('open-sea', (SEA_T.gathered + SEA_T.disperse) / 2);
    expect(lots.ship.gather).toBeGreaterThan(0.9);
    expect(lots.light.phase).toBe('aboard');
    const after = at('open-sea', SEA_T.inWater + 3);
    expect(after.light.phase).toBe('sinking');
    expect(after.light.pos.y).toBeLessThan(-0.5);
    expect(after.subLight.strength).toBeGreaterThan(0);
    expect(Math.hypot(after.light.pos.x - DROP.x, after.light.pos.z - DROP.z)).toBeLessThan(1);
    expect(after.ship.gather).toBeLessThan(0.5);
  });

  it('the fish takes him in (37:142)', () => {
    const before = at('the-deep', DEEP_T.meet - 4);
    expect(before.light.phase).toBe('sinking');
    expect(before.whale.visible).toBe(true);
    expect(at('the-deep', DEEP_T.meet - 0.3).whale.mouth).toBeGreaterThan(0.5);
    const after = at('the-deep', DEEP_T.settled + 1);
    expect(after.light.phase).toBe('inside');
    expect(after.whale.mouth).toBe(0);
    expect(insideCavity(after.light.local as { x: number; y: number; z: number }, 0.9)).toBe(true);
    expect(after.whale.innerGlow).toBeGreaterThan(0.2);
  });

  it('he calls out from within the darkness; hope grows (21:87)', () => {
    const d = at('darkness', 20);
    expect(d.light.phase).toBe('inside');
    expect(d.whale.pos.y).toBeLessThan(-30);
    const start = at('supplication', 2);
    const end = at('supplication', SUPPLICATION_T.hopeFull + 2);
    expect(start.hope).toBe(0);
    expect(end.hope).toBe(1);
    expect(end.light.intensity).toBeGreaterThan(start.light.intensity * 2);
  });

  it('he is brought onto the bare shore and a gourd plant grows over him (37:145–146)', () => {
    const inFish = at('deliverance', 5);
    expect(inFish.light.phase).toBe('inside');
    expect(inFish.gourd).toBe(0);
    const surfaced = at('deliverance', DELIVER_T.surface + 2);
    expect(surfaced.whale.pos.y + 2.6).toBeGreaterThan(0); // its back breaks the surface
    const end = at('deliverance', DELIVER_T.gourdEnd + 2);
    expect(end.light.phase).toBe('resting');
    expect(end.light.pos.x).toBeCloseTo(REST.x, 3);
    expect(end.light.pos.y).toBeGreaterThan(terrainHeight(REST.x, REST.z));
    expect(inland(end.light.pos.x, end.light.pos.z)).toBeGreaterThan(5);
    expect(end.gourd).toBe(1);
    // Calm, shallow water near the shore.
    expect(end.sea).toBeLessThan(0.4);
    expect(SHORE_X).toBeGreaterThan(REST.x - 20);
  });

  it('the reflection keeps him resting under the grown plant', () => {
    const s = at('shore', 30);
    expect(s.gourd).toBe(1);
    expect(s.light.phase).toBe('resting');
    expect(s.whale.visible).toBe(false);
    expect(s.ship.visible).toBe(false);
  });

  it('free exploration at night keeps the light within the fish, which swims a loop', () => {
    const a = at('free-night', 0);
    const b = at('free-night', 200);
    expect(a.light.phase).toBe('inside');
    expect(Math.hypot(a.whale.pos.x - b.whale.pos.x, a.whale.pos.z - b.whale.pos.z)).toBeGreaterThan(50);
    expect(Math.hypot(b.whale.pos.x - OPEN_SEA.x, b.whale.pos.z - OPEN_SEA.z)).toBeLessThan(160);
  });
});

describe('guided camera', () => {
  it('the chapters inside the darkness start within the enclosed space', () => {
    for (const id of ['threefold-darkness', 'the-supplication']) {
      const ch = CHAPTERS.find((c) => c.id === id);
      const first = ch?.shots[0];
      expect(first?.frame).toBe('whale');
      if (first?.kind === 'path') {
        const [x, y, z] = first.points[0];
        expect(insideCavity({ x, y, z }, 0.95)).toBe(true);
      }
    }
  });

  it('free-exploration viewpoints are within bounds and above the ground', () => {
    for (const v of VIEWPOINTS) {
      if (v.id === 'inside') continue;
      expect(v.x).toBeGreaterThan(BOUNDS.minX);
      expect(v.x).toBeLessThan(BOUNDS.maxX);
      expect(v.z).toBeGreaterThan(BOUNDS.minZ);
      expect(v.z).toBeLessThan(BOUNDS.maxZ);
      expect(v.y).toBeGreaterThan(terrainHeight(v.x, v.z));
    }
  });
});

import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/narrative/chapters';
import { HOTSPOTS, VIEWPOINTS } from '../src/narrative/hotspots';
import {
  ANCHORS,
  ANCHOR_LINES,
  BRIDGE,
  FRAME,
  HUB,
  LEAF_PATH,
  POST_FACE_X,
  RETREAT_MOUTH,
  STALK,
  STEMS,
  TEARS,
  frameRadius,
  groundHeight,
  insideFrame,
  spokeAngles,
  tearOpening,
} from '../src/world/layout';
import { createSharedUniforms } from '../src/world/sharedUniforms';
import { webOffset } from '../src/world/webMath';
import { OrbWeb, captureOuter } from '../src/world/web/OrbWeb';
import { QUALITY_PROFILES } from '../src/app/quality';

const shared = createSharedUniforms();
const web = new OrbWeb({ shared, quality: QUALITY_PROFILES.high });

describe('the layout of the web', () => {
  it('has its hub inside a closed frame, with every spoke reaching the frame', () => {
    expect(insideFrame(HUB.x, HUB.y)).toBe(true);
    for (const a of spokeAngles()) {
      const r = frameRadius(a);
      expect(Number.isFinite(r), `spoke ${a}`).toBe(true);
      expect(r).toBeGreaterThan(20);
      expect(r).toBeLessThan(45);
      // The sticky spiral stays inside the frame and outside the free zone.
      expect(captureOuter(a)).toBeLessThan(r);
      expect(captureOuter(a)).toBeGreaterThan(15);
    }
  });

  it('is tied to real supports: the post, the two twigs and the stalk', () => {
    expect(ANCHORS.postTop.x).toBe(POST_FACE_X);
    expect(ANCHORS.postLow.x).toBe(POST_FACE_X);
    const end = (i: number) => STEMS[i].pts[STEMS[i].pts.length - 1];
    expect(end(0)).toEqual([ANCHORS.twigTop.x, ANCHORS.twigTop.y, 0]);
    expect(end(1)).toEqual([ANCHORS.twigMid.x, ANCHORS.twigMid.y, 0]);
    expect(STALK.some(([x, y]) => x === ANCHORS.stalk.x && y === ANCHORS.stalk.y)).toBe(true);
    expect(BRIDGE[0]).toBe(ANCHORS.postTop);
    expect(BRIDGE[1]).toBe(ANCHORS.twigTop);
    // Every frame corner is moored to something.
    for (const corner of FRAME.slice(2)) expect(ANCHOR_LINES.some(([a, b]) => a === corner || b === corner)).toBe(true);
  });

  it('tears inside the web, and the falling leaf passes through the first one', () => {
    for (const t of TEARS) expect(insideFrame(t.x, t.y)).toBe(true);
    const curve = new THREE.CatmullRomCurve3(LEAF_PATH.map((p) => new THREE.Vector3(...p)));
    let crossing: THREE.Vector3 | null = null;
    let prev = curve.getPointAt(0);
    for (let i = 1; i <= 400; i++) {
      const p = curve.getPointAt(i / 400);
      if (prev.z > 0 && p.z <= 0) crossing = p;
      prev = p;
    }
    expect(crossing).not.toBeNull();
    expect(Math.hypot((crossing as THREE.Vector3).x - TEARS[0].x, (crossing as THREE.Vector3).y - TEARS[0].y)).toBeLessThan(TEARS[0].r * 0.5);
    expect(tearOpening(0, 0.55)).toBe(1);
    expect(tearOpening(1, 0.55)).toBe(0);
    expect(tearOpening(1, 1)).toBe(1);
  });

  it('keeps the anchors still in the wind and moves the hub', () => {
    const m = { time: 3, billow: 1, pluck0: { x: 0, y: 0, z: 0, w: -100 }, pluck1: { x: 0, y: 0, z: 0, w: -100 } };
    const o = { x: 0, y: 0, z: 0 };
    for (const a of Object.values(ANCHORS)) expect(Math.abs(webOffset(m, a.x, a.y, o).z)).toBeLessThan(1e-6);
    expect(Math.abs(webOffset(m, HUB.x, HUB.y, o).z)).toBeGreaterThan(3);
  });

  it('the ground is finite and nearly flat under the web', () => {
    for (let x = -3000; x <= 3000; x += 250) for (let z = -3000; z <= 3000; z += 250) expect(Number.isFinite(groundHeight(x, z))).toBe(true);
    expect(Math.abs(groundHeight(HUB.x, 0))).toBeLessThan(4);
  });
});

describe('the spinning', () => {
  it('lays every thread in order and ends with her at the hub', () => {
    const p = new THREE.Vector3();
    web.builderAt(0, p);
    expect(p.x).toBeCloseTo(ANCHORS.postTop.x);
    expect(p.y).toBeCloseTo(ANCHORS.postTop.y);
    web.builderAt(1, p);
    expect(Math.hypot(p.x - HUB.x, p.y - HUB.y)).toBeLessThan(0.5);
    // She moves continuously: no jumps between steps of the plan.
    const q = new THREE.Vector3();
    let maxJump = 0;
    web.builderAt(0, q);
    for (let i = 1; i <= 4000; i++) {
      web.builderAt(i / 4000, p);
      maxJump = Math.max(maxJump, p.distanceTo(q));
      q.copy(p);
    }
    expect(maxJump).toBeLessThan(6);
    const { threads, drops } = web.counts;
    expect(threads).toBeGreaterThan(1000);
    expect(drops).toBeGreaterThan(1000);
  });

  it('names the parts of the web where they are', () => {
    web.build = 1;
    web.damage = 0;
    expect(web.classify(HUB.x + 0.5, HUB.y)).toBe('hub');
    const a = spokeAngles()[3];
    const mid = (spokeAngles()[3] + spokeAngles()[4]) / 2;
    expect(web.classify(HUB.x + Math.cos(mid) * 15, HUB.y + Math.sin(mid) * 15)).toBe('spiral');
    expect(web.classify(HUB.x + Math.cos(a) * 15, HUB.y + Math.sin(a) * 15)).toBe('radii');
    expect(web.classify(200, 200)).toBeNull();
    web.damage = 1;
    expect(web.classify(TEARS[0].x, TEARS[0].y)).toBe('tear');
    web.damage = 0;
    expect(web.classify(TEARS[0].x, TEARS[0].y)).not.toBe('tear');
  });
});

describe('cameras, markers and viewpoints', () => {
  it('never puts a camera under the ground', () => {
    for (const ch of CHAPTERS) {
      for (const s of ch.shots) {
        const pts = s.kind === 'static' ? [s.position] : s.kind === 'path' ? s.points : [];
        for (const [x, y, z] of pts) if (typeof y === 'number') expect(y, ch.id).toBeGreaterThan(groundHeight(x, z) + 1);
        if (s.kind === 'orbit') {
          const [cx, cy, cz] = s.center;
          if (typeof cy === 'number') expect(cy + s.height, ch.id).toBeGreaterThan(groundHeight(cx, cz) + 1);
        }
      }
    }
    for (const v of VIEWPOINTS) expect(v.position[1], v.id).toBeGreaterThan(groundHeight(v.position[0], v.position[2]) + 1);
  });

  it('flies through the torn hole in the last chapter', () => {
    const last = CHAPTERS[CHAPTERS.length - 1];
    const path = last.shots.find((s) => s.kind === 'path');
    expect(path && path.kind === 'path').toBe(true);
    if (!path || path.kind !== 'path') return;
    const curve = new THREE.CatmullRomCurve3(path.points.map(([x, y, z]) => new THREE.Vector3(x, y as number, z)), false, 'centripetal');
    let through: THREE.Vector3 | null = null;
    let prev = curve.getPoint(0);
    for (let i = 1; i <= 2000; i++) {
      const p = curve.getPoint(i / 2000);
      if (prev.z > 0 && p.z <= 0) through = p;
      prev = p;
    }
    expect(through).not.toBeNull();
    const t = through as THREE.Vector3;
    // Through the first tear, well inside its opening (the chapter starts with it open).
    expect(last.initial.damage).toBeGreaterThanOrEqual(0.55);
    expect(Math.hypot(t.x - TEARS[0].x, t.y - TEARS[0].y)).toBeLessThan(TEARS[0].r * 0.6);
  });

  it('keeps every marker near what it names', () => {
    for (const h of HOTSPOTS) expect(h.position.every((v) => Number.isFinite(v)), h.id).toBe(true);
    const retreat = HOTSPOTS.find((h) => h.id === 'retreat');
    expect(Math.hypot((retreat?.position[0] ?? 0) - RETREAT_MOUTH.x, (retreat?.position[1] ?? 0) - RETREAT_MOUTH.y)).toBeLessThan(10);
  });
});

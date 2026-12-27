/**
 * Jumping to another moment (timeline, chapter list, starting over) puts everyone
 * in their place at once; playing on lets them walk there.
 */
import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Timeline } from '../src/narrative/Timeline';
import { ArkPoseSolver } from '../src/world/arkPose';
import { Figures } from '../src/world/Figures';
import { SETTLEMENT } from '../src/world/layout';

describe('Timeline jumps', () => {
  it('counts jumps, but not gliding on', () => {
    const tl = new Timeline(CHAPTERS);
    const start = tl.jumps;
    tl.goTo(1, 'smooth');
    tl.goTo(1, 'smooth', 10, 0.8);
    expect(tl.jumps).toBe(start);
    tl.goTo(1, 'snap', 50);
    expect(tl.jumps).toBe(start + 1);
    tl.goTo(0, 'smooth');
    tl.goTo(5, 'smooth');
    expect(tl.jumps).toBe(start + 3);
  });
});

describe('Townspeople', () => {
  it('are gathered on the first frame after a jump, and otherwise walk', () => {
    const quality = QUALITY_PRESETS.low;
    const figures = new Figures({ quality, uniforms: createSharedUniforms() });
    const town = (figures as unknown as { town: { x: number; z: number; fade: number }[] }).town;
    const tl = new Timeline(CHAPTERS);
    const ark = new ArkPoseSolver();
    const frame = (dt: number, jumped: boolean): void => {
      ark.snap(tl.env, 0);
      const ctx: FrameContext = {
        dt,
        jumped,
        time: 1,
        env: tl.env,
        ark: ark.pose,
        camera: new PerspectiveCamera(),
        quality,
        reducedMotion: false,
        viewer: { onArk: false, inHold: false, sheltered: false },
      };
      figures.update(ctx);
    };
    const [cx, cz] = SETTLEMENT.plaza.center;
    const spread = (): number => Math.max(...town.map((w) => Math.hypot(w.x - cx, w.z - cz)));

    tl.goTo(8, 'snap', 10);
    frame(0.016, true);
    expect(town.every((w) => w.fade === 0)).toBe(true);
    const apart = spread();

    tl.goTo(0, 'snap', 55);
    frame(0, false);
    expect(spread(), 'a zero-length frame must not move anyone').toBeCloseTo(apart, 5);
    frame(0.016, true);
    expect(spread()).toBeLessThan(SETTLEMENT.plaza.radius + 12);
    expect(spread()).toBeLessThan(apart);
    expect(town.every((w) => w.fade === 1)).toBe(true);
    figures.dispose();
  });
});

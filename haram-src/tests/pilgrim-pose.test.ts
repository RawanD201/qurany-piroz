import { describe, expect, it } from 'vitest';
import { ACTIONS, BODY, GAITS, POSES, TWO_RAKAHS, actionSeconds, mixPose, poseAt, skeleton, walkPose, type Gait, type PoseId } from '../src/world/pilgrim-pose';

const feet = (id: PoseId) => {
  const { legs } = skeleton(POSES[id]);
  return [legs.right.ankle[1], legs.left.ankle[1]];
};

describe('the pilgrim', () => {
  it('stands with the feet on the floor', () => {
    for (const id of ['stand', 'point', 'dua', 'handsAtEars', 'qiyam', 'bow', 'reach', 'drink', 'seated'] as const) {
      for (const y of feet(id)) expect(Math.abs(y - BODY.ankle), id).toBeLessThan(0.03);
    }
  });

  it('bows with a level back and the hands on the knees', () => {
    const s = skeleton(POSES.bow);
    const [hip, chest] = [s.back[0].at, s.back[s.back.length - 1].at];
    expect(Math.abs(chest[1] - hip[1])).toBeLessThan(0.12);
    for (const side of ['right', 'left'] as const) {
      expect(Math.hypot(...s.arms[side].wrist.map((v, i) => v - s.legs[side].knee[i]))).toBeLessThan(0.2);
    }
  });

  it('prostrates with the forehead, hands, knees and feet at the floor', () => {
    const s = skeleton(POSES.prostrate);
    expect(s.head[1]).toBeLessThan(0.19);
    expect(s.head[1]).toBeGreaterThan(0.09);
    for (const side of ['right', 'left'] as const) {
      expect(s.legs[side].knee[1]).toBeLessThan(0.12);
      expect(s.legs[side].knee[1]).toBeGreaterThan(0.03);
      expect(s.arms[side].wrist[1]).toBeLessThan(0.08);
      // The elbows are kept off the floor.
      expect(s.arms[side].elbow[1]).toBeGreaterThan(0.1);
    }
  });

  it('sits back on the heels, the knees on the floor', () => {
    const s = skeleton(POSES.sit);
    expect(s.legs.right.knee[1]).toBeLessThan(0.12);
    expect(s.legs.right.ankle[1]).toBeLessThan(0.1);
    expect(Math.abs(s.legs.right.ankle[2] - s.hip[2])).toBeLessThan(0.1);
  });

  it('puts the right hand over the left when standing in prayer', () => {
    // It faces −Z, so its right side is +X and "over" is further towards −Z.
    const { right, left } = skeleton(POSES.qiyam).arms;
    expect(right.elbow[0]).toBeGreaterThan(0);
    expect(left.elbow[0]).toBeLessThan(0);
    expect(right.wrist[2]).toBeLessThan(left.wrist[2]);
  });

  it('points with the right hand', () => {
    const { right } = skeleton(POSES.point).arms;
    expect(right.wrist[0]).toBeGreaterThan(0);
    expect(right.wrist[2]).toBeLessThan(-0.35);
  });

  it('reaches every hand position it is given', () => {
    for (const [id, pose] of Object.entries(POSES)) {
      const { arms } = skeleton(pose);
      for (const side of ['right', 'left'] as const) {
        expect(Math.hypot(...arms[side].wrist.map((v, i) => v - pose[side].at[i])), `${id} ${side}`).toBeLessThan(0.05);
      }
    }
  });

  it('keeps one foot on the floor while walking', () => {
    for (const gait of Object.keys(GAITS) as Gait[]) {
      for (let phase = 0; phase < Math.PI * 2; phase += 0.2) {
        const { legs } = skeleton(walkPose(gait, phase));
        const lowest = Math.min(legs.right.ankle[1], legs.left.ankle[1]);
        expect(lowest, `${gait} ${phase.toFixed(1)}`).toBeGreaterThan(BODY.ankle - 0.01);
        expect(lowest, `${gait} ${phase.toFixed(1)}`).toBeLessThan(BODY.ankle + 0.06);
      }
    }
  });

  it('prays two rak’ahs, each with one bow and two prostrations, ending with salam to both sides', () => {
    for (const rakah of [1, 2]) {
      const parts = TWO_RAKAHS.filter((m) => m.rakah === rakah).map((m) => m.pose);
      expect(parts.filter((p) => p === 'bow')).toHaveLength(1);
      expect(parts.filter((p) => p === 'prostrate')).toHaveLength(2);
      expect(parts.indexOf('bow')).toBeLessThan(parts.indexOf('prostrate'));
    }
    const all = TWO_RAKAHS.map((m) => m.pose);
    expect(all.indexOf('salamRight')).toBeLessThan(all.indexOf('salamLeft'));
    expect(all[all.length - 1]).toBe('stand');
  });

  it('moves smoothly from one pose to the next', () => {
    const total = actionSeconds(ACTIONS.pray);
    let last = skeleton(POSES.stand).head;
    for (let t = 0; t <= total; t += 1 / 60) {
      const { head } = skeleton(poseAt(POSES.stand, ACTIONS.pray, t).pose);
      expect(Math.hypot(...head.map((v, i) => v - last[i]))).toBeLessThan(0.06);
      last = head;
    }
    expect(poseAt(POSES.stand, ACTIONS.pray, total + 1).done).toBe(true);
    expect(mixPose(POSES.stand, POSES.bow, 0.5).lean).toBeCloseTo(POSES.bow.lean / 2);
  });
});

// How the pilgrim of the guided Umrah stands, walks and moves (drawn by pilgrim.ts).
//
// A pose is a set of joint angles and hand positions, so one pose turns smoothly into another: the
// back bends rather than shrinking, the hands travel between their places. Free of three.js, so the
// poses can be checked in the tests: feet on the floor, forehead on the floor in prostration.
//
// The figure faces −Z and stands on y = 0, about 1.72 m tall: its right hand is at +X. Angles are in
// radians. The back's are from upright, positive bending forward; a leg's are from straight down,
// positive swinging forward.

export type P3 = readonly [number, number, number];

/** One hand: where its wrist is, which way the fingers point and the palm faces, and how closed it is. */
export interface HandPose {
  at: P3;
  fingers: P3;
  palm: P3;
  /** Which way the elbow points. */
  elbow: P3;
  /** 0 open and flat, 1 closed. */
  grip: number;
}

export interface LegPose {
  thigh: number;
  shin: number;
  /** The foot: 0 flat, positive with the toes turned down. */
  foot: number;
}

export interface Pose {
  /** The hips' height and how far back (+Z) they are. */
  hipY: number;
  hipZ: number;
  /** The back's bend at the hips, and how much further it bends by the shoulders. */
  lean: number;
  curl: number;
  /** The neck's bend (from upright), the face's tip downwards, and its turn to the left. */
  neck: number;
  headPitch: number;
  headYaw: number;
  right: HandPose;
  left: HandPose;
  legRight: LegPose;
  legLeft: LegPose;
}

export const BODY = {
  thigh: 0.42,
  shin: 0.42,
  ankle: 0.075,
  hipHalf: 0.09,
  /** Hips to the line of the shoulders. */
  back: 0.505,
  shoulderHalf: 0.178,
  neck: 0.228,
  upperArm: 0.285,
  forearm: 0.25,
} as const;

/** Standing height of the hips: legs straight, feet flat. */
export const HIP_STANDING = BODY.thigh + BODY.shin + BODY.ankle - 0.002;

const DEG = Math.PI / 180;

const mirror = (hand: HandPose): HandPose => ({
  at: [-hand.at[0], hand.at[1], hand.at[2]],
  fingers: [-hand.fingers[0], hand.fingers[1], hand.fingers[2]],
  palm: [-hand.palm[0], hand.palm[1], hand.palm[2]],
  elbow: [-hand.elbow[0], hand.elbow[1], hand.elbow[2]],
  grip: hand.grip,
});

const STRAIGHT: LegPose = { thigh: 0, shin: 0, foot: 0 };

/** By the side, the palm towards the body. */
const HAND_DOWN: HandPose = { at: [0.235, 0.9, -0.03], fingers: [-0.04, -1, -0.12], palm: [-1, 0, 0.12], elbow: [0.35, 0, 1], grip: 0.32 };

const upright = {
  hipY: HIP_STANDING,
  hipZ: 0,
  lean: 0,
  curl: 0.03,
  neck: 0.02,
  headPitch: 0.03,
  headYaw: 0,
  legRight: STRAIGHT,
  legLeft: STRAIGHT,
};

export type PoseId =
  | 'stand'
  | 'point'
  | 'dua'
  | 'handsAtEars'
  | 'qiyam'
  | 'bow'
  | 'prostrate'
  | 'sit'
  | 'salamRight'
  | 'salamLeft'
  | 'reach'
  | 'drink'
  | 'wash'
  | 'seated'
  | 'barber'
  | 'barberLeft';

const QIYAM = {
  // The right hand over the left on the chest.
  right: { at: [0.005, 1.2, -0.215], fingers: [-1, 0.02, 0.08], palm: [0.05, 0.1, 1], elbow: [1, -0.7, 0.35], grip: 0.25 } as HandPose,
  left: { at: [-0.03, 1.185, -0.165], fingers: [1, 0.05, 0.02], palm: [0, 0.1, 1], elbow: [-1, -0.7, 0.35], grip: 0.12 } as HandPose,
};

const ON_KNEE: HandPose = { at: [0.125, 0.56, -0.105], fingers: [-0.1, -0.86, 0.35], palm: [-0.15, -0.3, 1], elbow: [1, 0.25, 0.25], grip: 0.3 };

const SITTING = {
  hipY: 0.215,
  hipZ: 0.16,
  lean: 0.02,
  curl: 0.1,
  neck: 0.14,
  headPitch: 0.3,
  headYaw: 0,
  legRight: { thigh: 71 * DEG, shin: -88 * DEG, foot: 2.6 },
  legLeft: { thigh: 71 * DEG, shin: -88 * DEG, foot: 2.6 },
  right: { at: [0.12, 0.262, -0.1], fingers: [-0.08, -0.2, -1], palm: [0, -1, 0.05], elbow: [0.8, -0.1, 0.8], grip: 0.12 } as HandPose,
};

export const POSES: Readonly<Record<PoseId, Pose>> = {
  stand: { ...upright, right: HAND_DOWN, left: mirror(HAND_DOWN) },
  // The right hand held out towards the Black Stone, its palm facing it.
  point: {
    ...upright,
    headPitch: 0.02,
    lean: 0.02,
    right: { at: [0.17, 1.47, -0.455], fingers: [-0.03, 0.96, -0.28], palm: [0, -0.28, -1], elbow: [0.7, -1, 0.1], grip: 0.05 },
    left: mirror(HAND_DOWN),
  },
  // Both hands raised in front of the chest, open upwards.
  dua: {
    ...upright,
    headPitch: 0.1,
    right: { at: [0.115, 1.235, -0.315], fingers: [-0.12, 0.72, -0.68], palm: [-0.12, 0.62, 0.72], elbow: [1, -0.9, 0.35], grip: 0.2 },
    left: { at: [-0.115, 1.235, -0.315], fingers: [0.12, 0.72, -0.68], palm: [0.12, 0.62, 0.72], elbow: [-1, -0.9, 0.35], grip: 0.2 },
  },
  // Beginning the prayer: the hands raised beside the ears.
  handsAtEars: {
    ...upright,
    right: { at: [0.2, 1.485, -0.1], fingers: [0, 1, -0.04], palm: [-0.08, 0, -1], elbow: [0.8, -1, 0.15], grip: 0.05 },
    left: { at: [-0.2, 1.485, -0.1], fingers: [0, 1, -0.04], palm: [0.08, 0, -1], elbow: [-0.8, -1, 0.15], grip: 0.05 },
  },
  qiyam: { ...upright, headPitch: 0.42, neck: 0.1, right: QIYAM.right, left: QIYAM.left },
  bow: {
    ...upright,
    hipY: HIP_STANDING - 0.005,
    hipZ: 0.1,
    lean: 76 * DEG,
    curl: 14 * DEG,
    neck: 84 * DEG,
    headPitch: 80 * DEG,
    legRight: { thigh: 5 * DEG, shin: 8 * DEG, foot: 0 },
    legLeft: { thigh: 5 * DEG, shin: 8 * DEG, foot: 0 },
    right: ON_KNEE,
    left: mirror(ON_KNEE),
  },
  prostrate: {
    hipY: 0.475,
    hipZ: -0.01,
    lean: 100 * DEG,
    curl: 12 * DEG,
    neck: 136 * DEG,
    headPitch: 100 * DEG,
    headYaw: 0,
    legRight: { thigh: 16 * DEG, shin: -86 * DEG, foot: 1.5 },
    legLeft: { thigh: 16 * DEG, shin: -86 * DEG, foot: 1.5 },
    right: { at: [0.235, 0.045, -0.62], fingers: [-0.05, 0, -1], palm: [0, -1, 0], elbow: [1, 0.55, 0.35], grip: 0 },
    left: { at: [-0.235, 0.045, -0.62], fingers: [0.05, 0, -1], palm: [0, -1, 0], elbow: [-1, 0.55, 0.35], grip: 0 },
  },
  sit: { ...SITTING, left: mirror(SITTING.right) },
  salamRight: { ...SITTING, headYaw: -72 * DEG, headPitch: 0.12, left: mirror(SITTING.right) },
  salamLeft: { ...SITTING, headYaw: 72 * DEG, headPitch: 0.12, left: mirror(SITTING.right) },
  // Taking a cup from a table in front.
  reach: {
    ...upright,
    lean: 0.16,
    neck: 0.24,
    headPitch: 0.45,
    right: { at: [0.13, 1.06, -0.44], fingers: [-0.12, 0.1, -1], palm: [-1, 0, 0.1], elbow: [0.7, -1, 0.3], grip: 0.6 },
    left: mirror(HAND_DOWN),
  },
  drink: {
    ...upright,
    headPitch: -0.2,
    neck: -0.04,
    right: { at: [0.115, 1.475, -0.2], fingers: [-0.85, 0.35, -0.35], palm: [-0.35, 0.05, 0.9], elbow: [1, -0.55, -0.1], grip: 0.62 },
    left: mirror(HAND_DOWN),
  },
  // Washing the face, bent a little over the water.
  wash: {
    ...upright,
    lean: 0.3,
    neck: 0.5,
    headPitch: 0.6,
    right: { at: [0.075, 1.38, -0.42], fingers: [-0.25, 0.95, 0.1], palm: [-0.2, 0, 1], elbow: [1, -0.8, 0.2], grip: 0.2 },
    left: { at: [-0.075, 1.38, -0.42], fingers: [0.25, 0.95, 0.1], palm: [0.2, 0, 1], elbow: [-1, -0.8, 0.2], grip: 0.2 },
  },
  // On the barber's chair.
  seated: {
    hipY: 0.523,
    hipZ: 0.02,
    lean: -0.05,
    curl: 0.06,
    neck: 0.06,
    headPitch: 0.16,
    headYaw: 0,
    legRight: { thigh: 86 * DEG, shin: -3 * DEG, foot: 0 },
    legLeft: { thigh: 86 * DEG, shin: -3 * DEG, foot: 0 },
    right: { at: [0.125, 0.63, -0.29], fingers: [-0.06, -0.1, -1], palm: [0, -1, 0.05], elbow: [0.8, -0.3, 0.8], grip: 0.2 },
    left: { at: [-0.125, 0.63, -0.29], fingers: [0.06, -0.1, -1], palm: [0, -1, 0.05], elbow: [-0.8, -0.3, 0.8], grip: 0.2 },
  },
  // The barber at work behind the chair, the clippers in the right hand.
  barber: {
    ...upright,
    lean: 0.08,
    neck: 0.2,
    headPitch: 0.4,
    right: { at: [0.13, 1.32, -0.4], fingers: [-0.5, 0.1, -0.85], palm: [-0.85, -0.2, 0.45], elbow: [1, -0.7, 0.2], grip: 0.7 },
    left: { at: [-0.13, 1.33, -0.38], fingers: [0.4, 0.2, -0.9], palm: [0.6, -0.75, 0], elbow: [-1, -0.7, 0.2], grip: 0.2 },
  },
  barberLeft: {
    ...upright,
    lean: 0.1,
    neck: 0.24,
    headPitch: 0.44,
    headYaw: 0.16,
    right: { at: [0.02, 1.38, -0.43], fingers: [-0.6, -0.1, -0.75], palm: [-0.4, -0.85, 0.2], elbow: [1, -0.6, 0.2], grip: 0.7 },
    left: { at: [-0.16, 1.3, -0.36], fingers: [0.4, 0.2, -0.9], palm: [0.75, -0.55, 0], elbow: [-1, -0.7, 0.2], grip: 0.2 },
  },
};

// ---- between poses ------------------------------------------------------------------------------

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

function mixHand(a: HandPose, b: HandPose, t: number): HandPose {
  return { at: mix3(a.at, b.at, t), fingers: mix3(a.fingers, b.fingers, t), palm: mix3(a.palm, b.palm, t), elbow: mix3(a.elbow, b.elbow, t), grip: mix(a.grip, b.grip, t) };
}

function mixLeg(a: LegPose, b: LegPose, t: number): LegPose {
  return { thigh: mix(a.thigh, b.thigh, t), shin: mix(a.shin, b.shin, t), foot: mix(a.foot, b.foot, t) };
}

/** The pose `t` (0–1) of the way from one to another. */
export function mixPose(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    hipY: mix(a.hipY, b.hipY, t),
    hipZ: mix(a.hipZ, b.hipZ, t),
    lean: mix(a.lean, b.lean, t),
    curl: mix(a.curl, b.curl, t),
    neck: mix(a.neck, b.neck, t),
    headPitch: mix(a.headPitch, b.headPitch, t),
    headYaw: mix(a.headYaw, b.headYaw, t),
    right: mixHand(a.right, b.right, t),
    left: mixHand(a.left, b.left, t),
    legRight: mixLeg(a.legRight, b.legRight, t),
    legLeft: mixLeg(a.legLeft, b.legLeft, t),
  };
}

// ---- walking ------------------------------------------------------------------------------------

/** How a pilgrim walks: at ease, briskly (raml), or hastening (between the green lights). */
export type Gait = 'walk' | 'brisk' | 'hasten';

interface GaitShape {
  /** Metres walked in one full stride (two steps), at the gait's own speed. */
  stride: number;
  swing: number;
  knee: number;
  arms: number;
  /** How far the elbows are bent, 0–1. */
  elbows: number;
  lean: number;
  bounce: number;
}

export const GAITS: Readonly<Record<Gait, GaitShape>> = {
  walk: { stride: 1.5, swing: 0.4, knee: 0.75, arms: 0.36, elbows: 0.12, lean: 0.04, bounce: 0 },
  brisk: { stride: 1.35, swing: 0.4, knee: 0.95, arms: 0.4, elbows: 0.62, lean: 0.09, bounce: 0.025 },
  hasten: { stride: 1.95, swing: 0.6, knee: 1.35, arms: 0.55, elbows: 0.95, lean: 0.16, bounce: 0.05 },
};

/**
 * The pose at `phase` (radians, 2π to a full stride) of a gait. `share` (0–1) is how much of its
 * full swing the walker has: less when setting off and stopping.
 */
export function walkPose(gait: Gait, phase: number, share = 1): Pose {
  const g = GAITS[gait];
  const leg = (at: number): LegPose => {
    const thigh = g.swing * Math.sin(at) * share + 0.04 * share;
    // The knee bends as the leg swings forward, and gives a little as the foot lands.
    const swinging = Math.max(0, Math.cos(at));
    const landing = Math.max(0, Math.sin(at + 2.2)) * 0.16;
    const shin = thigh - (g.knee * swinging * swinging + landing) * share;
    // The heel lifts behind, the toes lift in front.
    const foot = (Math.sin(at) < 0 ? -Math.sin(at) * 0.55 : -Math.sin(at) * 0.25) * share + swinging * 0.25 * share;
    return { thigh, shin, foot };
  };
  const legRight = leg(phase);
  const legLeft = leg(phase + Math.PI);
  const reach = (l: LegPose) => BODY.thigh * Math.cos(l.thigh) + BODY.shin * Math.cos(l.shin);
  const hipY = BODY.ankle + Math.max(reach(legRight), reach(legLeft)) - 0.002 + g.bounce * share * Math.abs(Math.sin(phase * 2 + 0.6));
  const lean = g.lean * share;
  // Each arm swings with the opposite leg, from the shoulder; the bent elbow carries the hand higher.
  const hand = (at: number): HandPose => {
    const swing = g.arms * Math.sin(at) * share;
    const bend = 0.18 + g.elbows * 1.35 * share + 0.25 * Math.max(0, swing);
    const shoulderY = hipY + BODY.back;
    const upper = swing;
    const fore = swing + bend;
    const y = shoulderY - BODY.upperArm * Math.cos(upper) - BODY.forearm * Math.cos(fore);
    const z = -BODY.back * Math.sin(lean) - BODY.upperArm * Math.sin(upper) - BODY.forearm * Math.sin(fore);
    const across = mix(0.232, 0.2, g.elbows * share);
    return {
      at: [across, y, z],
      fingers: [-0.05, -Math.cos(fore), -Math.sin(fore)],
      palm: [-1, 0, 0.1],
      elbow: [0.3, -0.2, 1],
      grip: 0.35 + 0.35 * g.elbows * share,
    };
  };
  return {
    hipY,
    hipZ: 0,
    lean,
    curl: 0.03 + lean * 0.3,
    neck: 0.02 + lean * 0.8,
    headPitch: 0.04,
    headYaw: 0,
    right: hand(phase + Math.PI),
    left: mirror(hand(phase)),
    legRight,
    legLeft,
  };
}

// ---- the prayer ---------------------------------------------------------------------------------

/** One movement of an action: into a pose over `move` seconds, then held for `hold`. */
export interface Movement {
  pose: PoseId;
  move: number;
  hold: number;
  /** What this moment is, for the panel (journey.ts, 'pray.…'), and which rak'ah it is in. */
  part?: 'standing' | 'bowing' | 'prostrating' | 'sitting' | 'salam';
  rakah?: number;
}

/** Two rak'ahs, each posture held just long enough to be seen. */
export const TWO_RAKAHS: readonly Movement[] = [1, 2].flatMap((rakah): Movement[] => [
  ...(rakah === 1 ? [{ pose: 'handsAtEars', move: 0.9, hold: 0.5, part: 'standing', rakah } satisfies Movement] : []),
  { pose: 'qiyam', move: rakah === 1 ? 0.8 : 1.5, hold: 4.2, part: 'standing', rakah },
  { pose: 'bow', move: 1.2, hold: 2.2, part: 'bowing', rakah },
  { pose: 'stand', move: 1.1, hold: 1, part: 'standing', rakah },
  { pose: 'prostrate', move: 1.7, hold: 2.4, part: 'prostrating', rakah },
  { pose: 'sit', move: 1.1, hold: 1.2, part: 'sitting', rakah },
  { pose: 'prostrate', move: 1.1, hold: 2.2, part: 'prostrating', rakah },
  ...(rakah === 2
    ? ([
        { pose: 'sit', move: 1.1, hold: 3.6, part: 'sitting', rakah },
        { pose: 'salamRight', move: 0.7, hold: 1.1, part: 'salam', rakah },
        { pose: 'salamLeft', move: 1.1, hold: 1.1, part: 'salam', rakah },
        { pose: 'sit', move: 0.6, hold: 0.4, part: 'salam', rakah },
        { pose: 'stand', move: 1.6, hold: 0, part: 'salam', rakah },
      ] satisfies Movement[])
    : []),
]);

export const ACTIONS = {
  point: [
    { pose: 'point', move: 0.55, hold: 1.3 },
    { pose: 'stand', move: 0.6, hold: 0 },
  ],
  dua: [
    { pose: 'dua', move: 0.8, hold: 5 },
    { pose: 'stand', move: 0.8, hold: 0 },
  ],
  raiseHands: [{ pose: 'dua', move: 0.8, hold: 0 }],
  lowerHands: [{ pose: 'stand', move: 0.7, hold: 0 }],
  pray: TWO_RAKAHS,
  drink: [
    { pose: 'reach', move: 0.7, hold: 0.7 },
    { pose: 'drink', move: 0.9, hold: 1.5 },
    { pose: 'reach', move: 0.7, hold: 0.25 },
    { pose: 'drink', move: 0.8, hold: 1.5 },
    { pose: 'reach', move: 0.8, hold: 0.3 },
    { pose: 'stand', move: 0.6, hold: 0 },
  ],
  wash: [
    { pose: 'wash', move: 0.7, hold: 1.4 },
    { pose: 'stand', move: 0.6, hold: 0 },
  ],
  sitDown: [{ pose: 'seated', move: 1.1, hold: 0 }],
  standUp: [{ pose: 'stand', move: 1, hold: 0 }],
  cutHair: [1, 2, 3].flatMap((): Movement[] => [
    { pose: 'barber', move: 0.6, hold: 0.5 },
    { pose: 'barberLeft', move: 0.7, hold: 0.5 },
  ]),
} as const satisfies Record<string, readonly Movement[]>;

export type ActionId = keyof typeof ACTIONS;

export function actionSeconds(movements: readonly Movement[]): number {
  return movements.reduce((sum, m) => sum + m.move + m.hold, 0);
}

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** The pose `seconds` into a run of movements that began from `from`, and which movement it is in. */
export function poseAt(from: Pose, movements: readonly Movement[], seconds: number): { pose: Pose; index: number; done: boolean } {
  let start = from;
  let t = seconds;
  for (let i = 0; i < movements.length; i++) {
    const m = movements[i];
    const target = POSES[m.pose];
    if (t < m.move) return { pose: mixPose(start, target, ease(t / m.move)), index: i, done: false };
    if (t < m.move + m.hold) return { pose: target, index: i, done: false };
    t -= m.move + m.hold;
    start = target;
  }
  return { pose: start, index: movements.length - 1, done: true };
}

// ---- where the joints are ------------------------------------------------------------------------

export interface Skeleton {
  hip: P3;
  /** Points up the back from the hips to the line of the shoulders, with the back's bend at each. */
  back: { at: P3; bend: number }[];
  shoulders: { right: P3; left: P3 };
  head: P3;
  arms: { right: { elbow: P3; wrist: P3 }; left: { elbow: P3; wrist: P3 } };
  legs: { right: { knee: P3; ankle: P3 }; left: { knee: P3; ankle: P3 } };
}

/** Two bones from `a` towards `b`: the joint between them, bent towards `pole`, and where they reach. */
function bend(a: P3, b: P3, first: number, second: number, pole: P3): { joint: P3; end: P3 } {
  let [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const d = Math.max(1e-6, Math.hypot(dx, dy, dz));
  dx /= d;
  dy /= d;
  dz /= d;
  const reach = Math.min(Math.max(d, Math.abs(first - second) + 0.02), first + second - 0.002);
  const along = (first * first - second * second + reach * reach) / (2 * reach);
  const out = Math.sqrt(Math.max(0, first * first - along * along));
  const dot = pole[0] * dx + pole[1] * dy + pole[2] * dz;
  let [px, py, pz] = [pole[0] - dot * dx, pole[1] - dot * dy, pole[2] - dot * dz];
  const p = Math.max(1e-6, Math.hypot(px, py, pz));
  px /= p;
  py /= p;
  pz /= p;
  return {
    joint: [a[0] + dx * along + px * out, a[1] + dy * along + py * out, a[2] + dz * along + pz * out],
    end: [a[0] + dx * reach, a[1] + dy * reach, a[2] + dz * reach],
  };
}

const BACK_STEPS = 6;

export function skeleton(pose: Pose): Skeleton {
  const hip: P3 = [0, pose.hipY, pose.hipZ];
  const back: Skeleton['back'] = [{ at: hip, bend: pose.lean }];
  let y = pose.hipY;
  let z = pose.hipZ;
  const step = BODY.back / BACK_STEPS;
  for (let i = 1; i <= BACK_STEPS; i++) {
    const middle = pose.lean + pose.curl * ((i - 0.5) / BACK_STEPS);
    y += Math.cos(middle) * step;
    z -= Math.sin(middle) * step;
    back.push({ at: [0, y, z], bend: pose.lean + pose.curl * (i / BACK_STEPS) });
  }
  const right: P3 = [BODY.shoulderHalf, y, z];
  const left: P3 = [-BODY.shoulderHalf, y, z];
  const head: P3 = [0, y + Math.cos(pose.neck) * BODY.neck, z - Math.sin(pose.neck) * BODY.neck];
  const armRight = bend(right, pose.right.at, BODY.upperArm, BODY.forearm, pose.right.elbow);
  const armLeft = bend(left, pose.left.at, BODY.upperArm, BODY.forearm, pose.left.elbow);
  const leg = (side: number, l: LegPose) => {
    const knee: P3 = [side * BODY.hipHalf, pose.hipY - BODY.thigh * Math.cos(l.thigh), pose.hipZ - BODY.thigh * Math.sin(l.thigh)];
    const ankle: P3 = [knee[0], knee[1] - BODY.shin * Math.cos(l.shin), knee[2] - BODY.shin * Math.sin(l.shin)];
    return { knee, ankle };
  };
  return {
    hip,
    back,
    shoulders: { right, left },
    head,
    arms: { right: { elbow: armRight.joint, wrist: armRight.end }, left: { elbow: armLeft.joint, wrist: armLeft.end } },
    legs: { right: leg(1, pose.legRight), left: leg(-1, pose.legLeft) },
  };
}

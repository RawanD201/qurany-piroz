/**
 * The walk. While a foot is on the ground it stays exactly where it was put: it
 * moves back under the body as fast as the body moves forward, flat until the
 * heel comes up and it rolls off the toe; then it swings to the next place. The
 * knee (or hock) and the hip follow from where the foot has to be, so legs reach
 * the ground on slopes, on the ramp and where one meets the other.
 *
 * The shader (GAIT_GLSL) poses the legs; the same formulas here tell the CPU
 * where every foot is, for the ground under it and the prints it leaves.
 */

/** Share of the stride that a foot spends on the ground. */
export const DUTY = 0.62;

/** When each leg of an animal sets down, as a share of the stride: front left, front right, back left, back right. */
export const FOUR_BEATS = [0.25, 0.75, 0, 0.5] as const;
export const TWO_BEATS = [0, 0.5] as const;

/** How far a foot reaches in front of and behind its place under the body. */
export const reachOf = (stride: number): number => (stride * DUTY) / 2;

/** Place of the foot along the body, from +1 (just set down) to −1 (about to leave), at phase p. */
export function footAlong(p: number): number {
  if (p < DUTY) return 1 - (2 * p) / DUTY;
  const t = (p - DUTY) / (1 - DUTY);
  return 6 * t * t - 4 * t * t * t - 1 + ((-2 * (1 - DUTY)) / DUTY) * (2 * t * t * t - 3 * t * t + t);
}

export interface LegPose {
  /** (height, forward) of the hip, knee and ankle at rest. */
  hip: readonly [number, number];
  knee: readonly [number, number];
  ankle: readonly [number, number];
  /** Forward ends of the sole. */
  toe: number;
  heel: number;
}

type V2 = [number, number];

/** Turns v about c in the (up, forward) plane; positive swings the lower end forward. */
function turn(v: readonly [number, number], c: readonly [number, number], a: number): V2 {
  const s = Math.sin(a);
  const k = Math.cos(a);
  const u = v[0] - c[0];
  const f = v[1] - c[1];
  return [c[0] + u * k + f * s, c[1] + f * k - u * s];
}

/** The shader's stepLeg(), for the tests: where the joints and the ends of the sole come to be. */
export function stepLeg(L: LegPose, along: number, lift: number, pitch: number, ground: number, sink: number, slide: number): { hip: V2; knee: V2; ankle: V2; toe: V2; heel: V2; drop: number } {
  const { hip: H, knee: K, ankle: A } = L;
  const pivot: V2 = [0, pitch > 0 ? L.heel : L.toe];
  const A1 = turn(A, pivot, pitch);
  A1[0] += ground + lift;
  A1[1] += along;
  const l1 = Math.hypot(K[0] - H[0], K[1] - H[1]);
  const l2 = Math.hypot(A[0] - K[0], A[1] - K[1]);
  const most = Math.max(Math.hypot(A[0] - H[0], A[1] - H[1]), (l1 + l2) * 0.9998);
  const f = A1[1] - (H[1] + slide * along);
  const H1: V2 = [Math.min(H[0] - sink, A1[0] + Math.sqrt(Math.max(most * most - f * f, 1e-4))), H[1] + slide * along];
  const angle = (u: number, w: number): number => Math.atan2(w, -u);
  const r1 = angle(K[0] - H[0], K[1] - H[1]);
  const r2 = angle(A[0] - K[0], A[1] - K[1]);
  const bend = Math.sign(r1 - angle(A[0] - H[0], A[1] - H[1])) || 1;
  const d = Math.min(Math.max(Math.hypot(A1[0] - H1[0], A1[1] - H1[1]), Math.abs(l1 - l2) + 1e-3), most);
  const open = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const a1 = angle(A1[0] - H1[0], A1[1] - H1[1]) + bend * open;
  const K1: V2 = [H1[0] - l1 * Math.cos(a1), H1[1] + l1 * Math.sin(a1)];
  const a2 = angle(A1[0] - K1[0], A1[1] - K1[1]);
  const carry = (p: V2, low: number, below: number): V2 => {
    let q = turn(p, A, (pitch - (a2 - r2)) * low);
    q = turn(q, K, (a2 - r2 - (a1 - r1)) * below);
    q = turn(q, H, a1 - r1);
    return [q[0] + H1[0] - H[0], q[1] + H1[1] - H[1]];
  };
  return { hip: H1, knee: carry([K[0], K[1]], 0, 0), ankle: carry([A[0], A[1]], 0, 1), toe: carry([0, L.toe], 1, 1), heel: carry([0, L.heel], 1, 1), drop: H[0] - H1[0] };
}

/** Roll of the foot over phase p. k: heel rising before it leaves, folded back in the air, toe up when it lands. */
export function footPitch(p: number, k: readonly [number, number, number]): number {
  const step = (a: number, b: number, x: number): number => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const s = p / DUTY;
  if (s < 1) {
    const off = Math.max(0, (s - 0.6) / 0.4);
    return k[2] * (1 - step(0, 0.16, s)) - k[0] * off * off;
  }
  const t = (p - DUTY) / (1 - DUTY);
  return -k[0] * (1 - step(0, 0.75, t)) - k[1] * Math.sin(Math.PI * t) ** 2 * (1 - 0.6 * t) + k[2] * step(0.6, 1, t);
}

export function footLift(p: number): number {
  if (p < DUTY) return 0;
  const t = (p - DUTY) / (1 - DUTY);
  return Math.pow(4 * t * (1 - t), 1.5);
}

/** Roll of the feet: animals, and people. */
export const ANIMAL_ROLL = [0.5, 0.45, 0] as const;
export const PERSON_ROLL = [0.6, 0.3, 0.22] as const;
/** The shoulder and the haunch go along with the leg by this share of its reach. */
export const ANIMAL_SLIDE = 0.34;
/** How much lower the body is carried when walking, as a share of the reach. */
export const SINK = 0.055;
/** Height of a step as a share of the height of the hip. */
export const ANIMAL_LIFT = 0.115;
export const PERSON_LIFT = 0.075;

const f = (x: number): string => x.toFixed(5);

export const GAIT_GLSL = /* glsl */ `
// Turns v about a point in the plane (up, forward); positive swings the lower end forward.
vec2 turn(vec2 v, vec2 c, float a) {
  float s = sin(a), k = cos(a);
  v -= c;
  return c + vec2(v.x * k + v.y * s, v.y * k - v.x * s);
}
vec2 turnDir(vec2 v, float a) {
  float s = sin(a), k = cos(a);
  return vec2(v.x * k + v.y * s, v.y * k - v.x * s);
}
// See gait.ts: footAlong, footLift, footPitch.
float footAlong(float p) {
  if (p < ${f(DUTY)}) return 1.0 - 2.0 * p / ${f(DUTY)};
  float t = (p - ${f(DUTY)}) / ${f(1 - DUTY)};
  return 6.0 * t * t - 4.0 * t * t * t - 1.0 + ${f((-2 * (1 - DUTY)) / DUTY)} * (2.0 * t * t * t - 3.0 * t * t + t);
}
float footLift(float p) {
  if (p < ${f(DUTY)}) return 0.0;
  float t = (p - ${f(DUTY)}) / ${f(1 - DUTY)};
  return pow(max(4.0 * t * (1.0 - t), 0.0), 1.5);
}
float footPitch(float p, vec3 k) {
  float s = p / ${f(DUTY)};
  if (s < 1.0) {
    float off = max(0.0, (s - 0.6) / 0.4);
    return k.z * (1.0 - smoothstep(0.0, 0.16, s)) - k.x * off * off;
  }
  float t = (p - ${f(DUTY)}) / ${f(1 - DUTY)};
  float h = sin(3.14159265 * t);
  return -k.x * (1.0 - smoothstep(0.0, 0.75, t)) - k.y * h * h * (1.0 - 0.6 * t) + k.z * smoothstep(0.6, 1.0, t);
}
float boneAngle(vec2 v) { return atan(v.y, -v.x); }
// Moves a point of the leg (q, and its normal m) so that the sole comes to the
// ground at 'along', rolled by 'pitch' over its toe or heel. H, K, A: hip, knee
// and ankle at rest as (up, forward); low, below: does the point belong to the
// foot, and to the leg below the knee.
void stepLeg(inout vec2 q, inout vec2 m, vec2 H, vec2 K, vec2 A, vec2 sole, float along, float lift, float pitch, float ground, float sink, float slide, float low, float below) {
  vec2 A1 = turn(A, vec2(0.0, pitch > 0.0 ? sole.y : sole.x), pitch) + vec2(ground + lift, along);
  float l1 = distance(K, H), l2 = distance(A, K);
  float most = max(distance(A, H), (l1 + l2) * 0.9998);
  vec2 H1 = H + vec2(-sink, slide * along);
  float reach = A1.y - H1.y;
  // The hip comes down as far as the leg needs to reach the ground.
  H1.x = min(H1.x, A1.x + sqrt(max(most * most - reach * reach, 1e-4)));
  float r1 = boneAngle(K - H), r2 = boneAngle(A - K);
  float bend = r1 < boneAngle(A - H) ? -1.0 : 1.0;
  float d = clamp(distance(A1, H1), abs(l1 - l2) + 1e-3, most);
  float a1 = boneAngle(A1 - H1) + bend * acos(clamp((l1 * l1 + d * d - l2 * l2) / (2.0 * l1 * d), -1.0, 1.0));
  vec2 K1 = H1 + l1 * vec2(-cos(a1), sin(a1));
  float hipTurn = a1 - r1;
  float shin = boneAngle(A1 - K1) - r2;
  float a = (pitch - shin) * low;
  q = turn(q, A, a); m = turnDir(m, a);
  a = (shin - hipTurn) * below;
  q = turn(q, K, a); m = turnDir(m, a);
  q = turn(q, H, hipTurn) + H1 - H; m = turnDir(m, hipTurn);
}
`;

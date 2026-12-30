/** What stands in the way, as simple shapes, and how far a point is from them. */
import { type Quaternion, Vector3 } from 'three';

/** What an obstacle belongs to (used for picking as well). */
export type PlaceTag = 'houses' | 'courtyard' | 'lotsHouse' | 'wall' | 'tower' | 'well' | 'stall' | 'ruin';
/** Things that only stand in the way: what is built onto houses or lies about, cloth hung overhead, plants and rocks. */
export type ObstacleTag = PlaceTag | 'part' | 'cloth' | 'plant' | 'rock';

interface Level {
  tag: ObstacleTag;
  x: number;
  z: number;
  /** Heights of its lower and upper edge. */
  y0: number;
  y1: number;
}

/** An oriented box (rect) or an upright cylinder (circle), with a height range; or either of them lying askew (tilted). */
export type Obstacle =
  | (Level & { kind: 'rect'; hw: number; hd: number; rot: number })
  | (Level & { kind: 'circle'; r: number })
  | (Level & {
      kind: 'tilted';
      y: number;
      /** Half its size along its own axes, which the rows of `axes` give. */
      half: readonly [number, number, number];
      axes: readonly number[];
      /** Round about its own y axis; `rim`: how far it reaches there, by direction, all the way round. */
      round: boolean;
      rim?: readonly number[];
      /** It lies within this distance of its middle. */
      reach: number;
    });

type Tilted = Extract<Obstacle, { kind: 'tilted' }>;
export interface XYZ {
  x: number;
  y: number;
  z: number;
}

/** A box or cylinder lying askew: turned by `turn` about `at`, its middle `shift` away from there along its own axes. */
export function tilted(tag: ObstacleTag, at: XYZ, turn: Quaternion, half: XYZ, o: { round?: boolean; rim?: readonly number[]; shift?: Partial<XYZ> } = {}): Tilted {
  const [ax, ay, az] = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)].map((v) => v.applyQuaternion(turn));
  const { x = 0, y = 0, z = 0 } = o.shift ?? {};
  const m = new Vector3(at.x, at.y, at.z).addScaledVector(ax, x).addScaledVector(ay, y).addScaledVector(az, z);
  const up = Math.abs(ax.y) * half.x + Math.abs(ay.y) * half.y + Math.abs(az.y) * half.z;
  return {
    kind: 'tilted', tag, x: m.x, y: m.y, z: m.z, half: [half.x, half.y, half.z], axes: [...ax.toArray(), ...ay.toArray(), ...az.toArray()],
    round: o.round ?? false, rim: o.rim, reach: Math.hypot(half.x, half.y, half.z), y0: m.y - up, y1: m.y + up,
  };
}

/** A boulder (plants/geometry.ts) of a size along its axes: a rough ball, flattened. */
export const boulder = (tag: ObstacleTag, at: XYZ, turn: Quaternion, size: XYZ): Tilted =>
  tilted(tag, at, turn, { x: size.x * 1.05, y: size.y * 0.64, z: size.z * 1.05 }, { round: true, shift: { y: size.y * -0.08 } });

/** Square of the distance from (x, z) to the outline of an upright obstacle on the ground; 0 within it. */
export function apart(o: Exclude<Obstacle, Tilted>, x: number, z: number): number {
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') {
    const d = Math.max(0, Math.sqrt(dx * dx + dz * dz) - o.r);
    return d * d;
  }
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const qx = Math.max(0, Math.abs(dx * c - dz * s) - o.hw);
  const qz = Math.max(0, Math.abs(dx * s + dz * c) - o.hd);
  return qx * qx + qz * qz;
}

/** Whether a ball touches an obstacle that lies askew. */
export function touchesTilted(o: Tilted, x: number, y: number, z: number, r: number): boolean {
  const dx = x - o.x;
  const dy = y - o.y;
  const dz = z - o.z;
  const near = o.reach + r;
  if (dx * dx + dy * dy + dz * dz > near * near) return false;
  const a = o.axes;
  const [hx, hy, hz] = o.half;
  const up = Math.max(0, Math.abs(dx * a[3] + dy * a[4] + dz * a[5]) - hy);
  if (up >= r) return false;
  const px = dx * a[0] + dy * a[1] + dz * a[2];
  const pz = dx * a[6] + dy * a[7] + dz * a[8];
  if (!o.round) {
    const qx = Math.max(0, Math.abs(px) - hx);
    const qz = Math.max(0, Math.abs(pz) - hz);
    return qx * qx + qz * qz + up * up < r * r;
  }
  let out: number;
  if (o.rim) {
    const n = o.rim.length;
    const at = ((Math.atan2(pz, px) / (Math.PI * 2) + 1) % 1) * n;
    const i = Math.floor(at) % n;
    out = Math.sqrt(px * px + pz * pz) - (o.rim[i] + (o.rim[(i + 1) % n] - o.rim[i]) * (at - Math.floor(at)));
  } else out = (Math.sqrt((px / hx) ** 2 + (pz / hz) ** 2) - 1) * Math.min(hx, hz);
  out = Math.max(0, out);
  return out * out + up * up < r * r;
}

/** True if (x, z) is inside the outline of obstacle `o` expanded by `margin`. */
export function insideObstacle(o: Obstacle, x: number, z: number, margin: number): boolean {
  if (o.kind === 'tilted') return touchesTilted(o, x, o.y, z, Math.max(0.01, margin));
  if (o.kind === 'circle') return Math.hypot(x - o.x, z - o.z) < o.r + margin;
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const dx = x - o.x;
  const dz = z - o.z;
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) < o.hw + margin && Math.abs(lz) < o.hd + margin;
}

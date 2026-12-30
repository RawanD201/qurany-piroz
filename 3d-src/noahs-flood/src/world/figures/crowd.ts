/**
 * How much room people and animals take up and where they are at this moment, so that nobody
 * walks through anybody, nor the visitor or the camera through them. A body is one or more
 * upright cylinders in a row along its heading.
 */
import type { BufferGeometry } from 'three';

/** Cylinders: how far ahead of the middle, and how wide (metres, for a scale of 1). */
export type Shape = ReadonlyArray<readonly [ahead: number, r: number]>;

export const PERSON: Shape = [[0, 0.3]];
const PERSON_HEIGHT = 1.8;
/** Distance between the cylinders of an animal (m). */
const PIECE = 0.4;

/** The outline of an animal, from its model; `back`: where it ends behind. */
export function shapeOf(g: BufferGeometry): { shape: Shape; height: number; back: number } {
  const p = g.getAttribute('position');
  let [from, to, height] = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    from = Math.min(from, p.getZ(i));
    to = Math.max(to, p.getZ(i));
    height = Math.max(height, p.getY(i));
  }
  const n = Math.ceil((to - from) / PIECE);
  const long = (to - from) / n;
  const wide = new Array<number>(n).fill(0.12);
  for (let i = 0; i < p.count; i++) {
    const k = Math.min(n - 1, Math.floor((p.getZ(i) - from) / long));
    wide[k] = Math.max(wide[k], Math.abs(p.getX(i)));
  }
  // Wide ones near its ends sit a little farther in, so that they do not reach beyond it.
  return { shape: wide.map((r, k) => [Math.max(from + r, Math.min(to - r, from + (k + 0.5) * long)), r] as const), height, back: from };
}

/** Numbers kept for each cylinder: x, z, lower and upper end, radius (0: not there). */
const N = 5;

export class Crowd {
  private readonly at: number[] = [];
  private readonly owner: number[] = [];
  private readonly bodies: Array<{ first: number; shape: Shape; height: number }> = [];

  /** Enters someone; the number returned is needed to `set` them. */
  add(shape: Shape = PERSON, height = PERSON_HEIGHT): number {
    const id = this.bodies.push({ first: this.owner.length, shape, height }) - 1;
    for (let i = 0; i < shape.length; i++) {
      this.owner.push(id);
      this.at.push(0, 0, 0, 0, 0);
    }
    return id;
  }

  /** `slope`: how much higher it is for every metre ahead. */
  set(id: number, x: number, y: number, z: number, yaw: number, shown: boolean, slope = 0): void {
    const { first, shape, height } = this.bodies[id];
    const { at } = this;
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)];
    for (let i = 0; i < shape.length; i++) {
      const k = (first + i) * N;
      at[k] = x + s * shape[i][0];
      at[k + 1] = z + c * shape[i][0];
      at[k + 2] = y + slope * shape[i][0];
      at[k + 3] = at[k + 2] + height;
      at[k + 4] = shown ? shape[i][1] : 0;
    }
  }

  /** Whether any part of someone standing there `touches` something. */
  reaches(id: number, x: number, z: number, yaw: number, touches: (x: number, z: number, r: number) => boolean): boolean {
    return this.bodies[id].shape.some(([ahead, r]) => touches(x + Math.sin(yaw) * ahead, z + Math.cos(yaw) * ahead, r));
  }

  /** How deep a body of radius `r` between two heights reaches into somebody other than `but`; 0 where it touches no one. */
  depth(x: number, z: number, low: number, high: number, r: number, but = -1): number {
    const { at, owner } = this;
    let most = 0;
    for (let i = 0; i < owner.length; i++) {
      const k = i * N;
      const wide = at[k + 4];
      if (wide === 0 || owner[i] === but) continue;
      const dx = at[k] - x;
      const dz = at[k + 1] - z;
      const reach = wide + r;
      if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
      const gap = Math.max(at[k + 2] - high, low - at[k + 3], 0);
      if (gap >= r) continue;
      const deep = wide + (gap > 0 ? Math.sqrt(r * r - gap * gap) : r) - Math.hypot(dx, dz);
      if (deep > most) most = deep;
    }
    return most;
  }

  /** How deep someone standing there would reach into an upright body of radius `r` between two heights. */
  meets(id: number, x: number, y: number, z: number, yaw: number, px: number, pz: number, low: number, high: number, r: number): number {
    const { shape, height } = this.bodies[id];
    if (high < y || low > y + height) return 0;
    let most = 0;
    for (const [ahead, wide] of shape) most = Math.max(most, wide + r - Math.hypot(x + Math.sin(yaw) * ahead - px, z + Math.cos(yaw) * ahead - pz));
    return most;
  }

  /** Everyone who is there, for the tests: who, and their cylinders. */
  *present(): Generator<{ id: number; x: number; z: number; low: number; high: number; r: number }> {
    for (let i = 0; i < this.owner.length; i++) {
      const [x, z, low, high, r] = this.at.slice(i * N, i * N + N);
      if (r > 0) yield { id: this.owner[i], x, z, low, high, r };
    }
  }
}

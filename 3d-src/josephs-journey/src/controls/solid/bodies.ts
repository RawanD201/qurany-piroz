/**
 * How much room people and animals take up, and where they are at this moment, so that
 * nobody walks through anybody. A body is a few circles in a row along its heading.
 */
/** Circles: how far ahead of the middle, and how wide (metres, for a scale of 1). */
export type Shape = ReadonlyArray<readonly [ahead: number, r: number]>;

export const PERSON_SHAPE: Shape = [[0, 0.3]];
/** By the order of the animals' models: camel, sheep, goat, donkey, horse, camel and donkey with their loads. */
export const BEAST_SHAPES: readonly Shape[] = [
  [[-0.5, 0.42], [0.25, 0.42], [1, 0.3], [1.55, 0.26]],
  [[-0.24, 0.26], [0.2, 0.26], [0.52, 0.17]],
  [[-0.24, 0.24], [0.2, 0.24], [0.5, 0.16]],
  [[-0.4, 0.28], [0.15, 0.28], [0.75, 0.24]],
  [[-0.66, 0.34], [0, 0.34], [0.6, 0.3], [1.1, 0.26]],
  [[-0.45, 0.66], [0.25, 0.68], [1, 0.32], [1.55, 0.26]],
  [[-0.3, 0.44], [0.2, 0.44], [0.75, 0.24]],
];

const CELL = 4;
const SLOTS = 4096;
/** The widest circle, and how far one can have moved since it was entered. */
const MARGIN = 1;

export class Bodies {
  private readonly head = new Int32Array(SLOTS).fill(-1);
  private readonly next: number[] = [];
  private readonly at: Array<{ x: number; z: number; r: number; who: object }> = [];
  private n = 0;

  /** Forgets everyone; each frame they are entered anew. */
  begin(): void {
    this.head.fill(-1);
    this.n = 0;
  }

  private slot(i: number, j: number): number {
    return ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0) % SLOTS;
  }

  /** Enters someone; the number returned is needed to `move` them. */
  add(who: object, x: number, z: number, yaw: number, shape: Shape, size: number): number {
    const first = this.n;
    for (const [ahead, r] of shape) {
      const [px, pz] = [x + Math.sin(yaw) * ahead * size, z + Math.cos(yaw) * ahead * size];
      const k = this.n++;
      const p = this.at[k];
      if (p) Object.assign(p, { x: px, z: pz, r: r * size, who });
      else this.at.push({ x: px, z: pz, r: r * size, who });
      const s = this.slot(Math.floor(px / CELL), Math.floor(pz / CELL));
      this.next[k] = this.head[s];
      this.head[s] = k;
    }
    return first;
  }

  move(first: number, x: number, z: number, yaw: number, shape: Shape, size: number): void {
    shape.forEach(([ahead], i) => {
      const p = this.at[first + i];
      p.x = x + Math.sin(yaw) * ahead * size;
      p.z = z + Math.cos(yaw) * ahead * size;
    });
  }

  /** How deep a circle reaches into somebody else; 0 where it touches no one. `met` learns who it is. */
  depth(x: number, z: number, r: number, who: object | null, met?: (other: object) => void): number {
    let most = 0;
    let other: object | null = null;
    const reach = r + MARGIN;
    const [i0, i1] = [Math.floor((x - reach) / CELL), Math.floor((x + reach) / CELL)];
    const [j0, j1] = [Math.floor((z - reach) / CELL), Math.floor((z + reach) / CELL)];
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        for (let k = this.head[this.slot(i, j)]; k >= 0; k = this.next[k]) {
          const p = this.at[k];
          if (p.who === who) continue;
          const deep = p.r + r - Math.hypot(p.x - x, p.z - z);
          if (deep > most) [most, other] = [deep, p.who];
        }
      }
    }
    if (other) met?.(other);
    return most;
  }

  /** The same for a whole body. */
  depthOf(who: object, x: number, z: number, yaw: number, shape: Shape, size: number, met?: (other: object) => void): number {
    let most = 0;
    for (const [ahead, r] of shape) {
      const d = this.depth(x + Math.sin(yaw) * ahead * size, z + Math.cos(yaw) * ahead * size, r * size, who, met);
      if (d > most) most = d;
    }
    return most;
  }
}

/** Whether a whole body would touch a wall there. */
export function touches(blocked: (x: number, z: number, r: number) => boolean, x: number, z: number, yaw: number, shape: Shape, size: number): boolean {
  return shape.some(([ahead, r]) => blocked(x + Math.sin(yaw) * ahead * size, z + Math.cos(yaw) * ahead * size, r * size));
}

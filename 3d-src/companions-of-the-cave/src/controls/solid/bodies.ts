/**
 * How much room people and animals take up, and where they are at this moment, so that
 * nobody walks through anybody. A body is a few circles in a row along its heading
 * (facing -z at heading 0, as the figures here do).
 */
/** Circles: how far ahead of the middle, and how wide (metres, for a scale of 1). */
export type Shape = ReadonlyArray<readonly [ahead: number, r: number]>;

export const PERSON_SHAPE: Shape = [[0, 0.3]];

const CELL = 4;
const SLOTS = 4096;
/** The widest circle, and how far one can have moved since it was entered. */
const MARGIN = 1;

interface Part {
  x: number;
  z: number;
  r: number;
  /** How high it reaches (world). */
  top: number;
  who: object;
}

export class Bodies {
  private readonly head = new Int32Array(SLOTS).fill(-1);
  private readonly next: number[] = [];
  private readonly at: Part[] = [];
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
  add(who: object, x: number, z: number, heading: number, shape: Shape, size: number, top = Infinity): number {
    const first = this.n;
    const s = -Math.sin(heading) * size;
    const c = -Math.cos(heading) * size;
    for (const [ahead, r] of shape) {
      const px = x + s * ahead;
      const pz = z + c * ahead;
      const k = this.n++;
      const p = this.at[k];
      if (p) {
        p.x = px;
        p.z = pz;
        p.r = r * size;
        p.top = top;
        p.who = who;
      } else this.at.push({ x: px, z: pz, r: r * size, top, who });
      const slot = this.slot(Math.floor(px / CELL), Math.floor(pz / CELL));
      this.next[k] = this.head[slot];
      this.head[slot] = k;
    }
    return first;
  }

  move(first: number, x: number, z: number, heading: number, shape: Shape, size: number): void {
    const s = -Math.sin(heading) * size;
    const c = -Math.cos(heading) * size;
    for (let i = 0; i < shape.length; i++) {
      this.at[first + i].x = x + s * shape[i][0];
      this.at[first + i].z = z + c * shape[i][0];
    }
  }

  /** How deep a circle reaches into somebody else who is taller than `y`; 0 where it touches no one. */
  depth(x: number, z: number, r: number, who: object | null, y = -Infinity): number {
    let most = 0;
    const reach = r + MARGIN;
    for (let i = Math.floor((x - reach) / CELL); i <= Math.floor((x + reach) / CELL); i++) {
      for (let j = Math.floor((z - reach) / CELL); j <= Math.floor((z + reach) / CELL); j++) {
        for (let k = this.head[this.slot(i, j)]; k >= 0; k = this.next[k]) {
          const p = this.at[k];
          if (p.who === who || p.top <= y) continue;
          const deep = p.r + r - Math.hypot(p.x - x, p.z - z);
          if (deep > most) most = deep;
        }
      }
    }
    return most;
  }

  /** The same for a whole body. */
  depthOf(who: object, x: number, z: number, heading: number, shape: Shape, size: number): number {
    let most = 0;
    for (const [ahead, r] of shape) most = Math.max(most, this.depth(x - Math.sin(heading) * ahead * size, z - Math.cos(heading) * ahead * size, r * size, who));
    return most;
  }
}

/** Whether a whole body would touch a wall there. */
export function touches(blocked: (x: number, z: number, r: number) => boolean, x: number, z: number, heading: number, shape: Shape, size: number): boolean {
  return shape.some(([ahead, r]) => blocked(x - Math.sin(heading) * ahead * size, z - Math.cos(heading) * ahead * size, r * size));
}

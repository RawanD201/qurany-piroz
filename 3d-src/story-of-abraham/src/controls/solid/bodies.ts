/**
 * How much room people, animals, carts and boats take up, and where they are at this moment,
 * so that nobody walks through anybody. A body is a few circles in a row along its heading.
 */
/**
 * Circles: how far ahead of the middle, how wide, and how high over the ground they begin (metres, for a
 * scale of 1): a head is held over a trough, and long legs step higher than people do.
 */
export type Shape = ReadonlyArray<readonly [ahead: number, r: number, from?: number]>;

export interface Room {
  shape: Shape;
  /** Height (m, for a scale of 1). */
  tall: number;
}

/** Whoever walks about here himself: people make room for him, or wait. */
export const visitor = {
  room: { shape: [[0, 0.4]], tall: 1.9 } satisfies Room,
  /** Whether he is among them now, rather than led by the story. */
  here: false,
  x: 0,
  y: 0,
  z: 0,
  /** Enters him among those present. */
  enter(x: number, y: number, z: number): void {
    this.here = true;
    this.x = x;
    this.y = y;
    this.z = z;
    present.add(this, x, z, 0, this.room, 1, y);
  },
};

const person: Shape = [[0, 0.3]];
const standing: Room = { shape: person, tall: 1.8 };
const seated: Room = { shape: [[0.08, 0.38]], tall: 1 };

/** By the name of the model; whoever is not listed stands upright. */
const ROOMS: Readonly<Record<string, Room>> = {
  torch: { shape: person, tall: 2.1 },
  jar: { shape: person, tall: 2.2 },
  seated,
  elderSeated: seated,
  womanSeated: seated,
  womanHolding: seated,
  ibrahimSeated: seated,
  kneeling: { shape: [[-0.12, 0.28], [0.18, 0.26]], tall: 1.1 },
  womanKneeling: { shape: [[-0.1, 0.27], [0.26, 0.27]], tall: 1.1 },
  prostrate: { shape: [[-0.36, 0.28], [0, 0.32], [0.36, 0.3]], tall: 0.6 },
  lying: { shape: [[-0.72, 0.26], [-0.24, 0.25], [0.24, 0.25], [0.68, 0.27]], tall: 0.4 },
  ibrahimKneeling: { shape: [[-0.12, 0.28], [0.18, 0.26]], tall: 1.2 },
  ibrahimRaised: { shape: person, tall: 2.1 },
  ibrahimCarrying: { shape: [[0, 0.3], [0.32, 0.2, 0.85]], tall: 1.9 },
  ibrahimServing: { shape: [[0, 0.3], [0.5, 0.24, 0.9]], tall: 1.9 },
  ibrahimLaying: { shape: [[0, 0.3], [0.38, 0.22, 0.75]], tall: 1.7 },
  enthroned: { shape: [[0, 0.32, 0.47], [0.35, 0.27, 0.47]], tall: 1.4 },
  camel: { shape: [[-0.5, 0.42, 0.15], [0.25, 0.42, 0.15], [1, 0.3, 0.9], [1.55, 0.26, 1.2]], tall: 2.35 },
  'ridden camel': { shape: [[-0.5, 0.44, 0.15], [0.25, 0.48, 0.15], [1, 0.3, 0.9], [1.55, 0.26, 1.2]], tall: 3.2 },
  'packed camel': { shape: [[-0.45, 0.66, 0.15], [0.25, 0.68, 0.15], [1, 0.32, 0.9], [1.55, 0.26, 1.2]], tall: 2.35 },
  sheep: { shape: [[-0.24, 0.26], [0.2, 0.26], [0.52, 0.17, 0.3]], tall: 0.95 },
  goat: { shape: [[-0.24, 0.24], [0.2, 0.24], [0.5, 0.16, 0.3]], tall: 1.3 },
  donkey: { shape: [[-0.4, 0.28], [0.15, 0.28], [0.75, 0.24, 0.5]], tall: 1.6 },
  'packed donkey': { shape: [[-0.3, 0.44], [0.2, 0.44], [0.75, 0.24, 0.5]], tall: 1.6 },
  horse: { shape: [[-0.66, 0.34, 0.1], [0, 0.34, 0.1], [0.6, 0.3, 0.1], [1.1, 0.26, 0.8]], tall: 2.15 },
  rider: { shape: [[-0.66, 0.36, 0.1], [0, 0.42, 0.1], [0.6, 0.32, 0.1], [1.1, 0.26, 0.8]], tall: 2.5 },
  cattle: { shape: [[-0.62, 0.34], [-0.02, 0.35], [0.55, 0.33], [1.08, 0.32, 0.5]], tall: 1.9 },
};
export const roomOf = (name: string): Room => ROOMS[name === 'cow' || name === 'yellow cow' ? 'cattle' : name] ?? standing;

const CELL = 4;
const SLOTS = 4096;

export interface Circle {
  x: number;
  z: number;
  r: number;
  from: number;
  top: number;
  who: object;
}

export class Bodies {
  private readonly head = new Int32Array(SLOTS).fill(-1);
  private readonly next: number[] = [];
  private readonly at: Circle[] = [];
  private n = 0;
  /** The widest circle of all. */
  private wide = 0;

  /** Forgets everyone; each frame they are entered anew. */
  begin(): void {
    this.head.fill(-1);
    this.n = 0;
    this.wide = 0;
  }

  get any(): boolean {
    return this.n > 0;
  }

  /** Circles entered so far, in their order. */
  get circles(): readonly Readonly<Circle>[] {
    return this.at.slice(0, this.n);
  }

  private slot(i: number, j: number): number {
    return ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) >>> 0) % SLOTS;
  }

  /** Enters someone standing at height `y`. Returns the number of his first circle. */
  add(who: object, x: number, z: number, yaw: number, { shape, tall }: Room, size: number, y = 0): number {
    const first = this.n;
    const [sin, cos] = [Math.sin(yaw) * size, Math.cos(yaw) * size];
    for (const [ahead, r, from = 0] of shape) {
      const k = this.n++;
      const p = (this.at[k] ??= { x: 0, z: 0, r: 0, from: 0, top: 0, who });
      p.x = x + sin * ahead;
      p.z = z + cos * ahead;
      p.r = r * size;
      if (p.r > this.wide) this.wide = p.r;
      p.from = y + from * size;
      p.top = y + tall * size;
      p.who = who;
      const s = this.slot(Math.floor(p.x / CELL), Math.floor(p.z / CELL));
      this.next[k] = this.head[s];
      this.head[s] = k;
    }
    return first;
  }

  /** Someone who has been entered already has made a small step (less than a metre), or turned. */
  shift(first: number, x: number, z: number, yaw: number, { shape }: Room, size: number): void {
    const [sin, cos] = [Math.sin(yaw) * size, Math.cos(yaw) * size];
    for (let k = 0; k < shape.length; k++) {
      const p = this.at[first + k];
      p.x = x + sin * shape[k][0];
      p.z = z + cos * shape[k][0];
    }
  }

  /** Calls `met` with every circle that may be within `r` of a point. Someone may come twice. */
  around(x: number, z: number, r: number, met: (c: Readonly<Circle>) => void): void {
    const reach = r + this.wide;
    const [i0, i1] = [Math.floor((x - reach) / CELL), Math.floor((x + reach) / CELL)];
    const [j0, j1] = [Math.floor((z - reach) / CELL), Math.floor((z + reach) / CELL)];
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (let k = this.head[this.slot(i, j)]; k >= 0; k = this.next[k]) met(this.at[k]);
  }

  /** How deep a circle reaches into somebody else; 0 where it touches no one. */
  depth(x: number, z: number, r: number, who: object | null): number {
    let most = 0;
    this.around(x, z, r, (p) => {
      if (p.who === who) return;
      const deep = p.r + r - Math.hypot(p.x - x, p.z - z);
      if (deep > most) most = deep;
    });
    return most;
  }

  /** The same for a whole body. */
  depthOf(who: object, x: number, z: number, yaw: number, { shape }: Room, size: number): number {
    let most = 0;
    for (const [ahead, r] of shape) {
      const d = this.depth(x + Math.sin(yaw) * ahead * size, z + Math.cos(yaw) * ahead * size, r * size, who);
      if (d > most) most = d;
    }
    return most;
  }

  /** Whether a ball in the air would touch somebody (but not the visitor's own). */
  hitAt(x: number, y: number, z: number, r: number): boolean {
    let hit = false;
    this.around(x, z, r, (p) => {
      if (p.who === visitor) return;
      const up = Math.max(p.from - y, y - p.top, 0);
      const out = Math.max(0, Math.hypot(p.x - x, p.z - z) - p.r);
      if (up * up + out * out < r * r) hit = true;
    });
    return hit;
  }
}

/** Everybody who is drawn at this moment. Whoever draws a figure enters it here (figures/Company.ts). */
export const present = new Bodies();

/**
 * The room that people and animals take up, and where they are now, so that nobody
 * walks through anybody and no camera passes through them.
 */
/** One upright post of a body: a person is one, a camel a few in a row. */
export interface Body {
  x: number;
  z: number;
  r: number;
  /** Heights of its feet and of its top (world). */
  y0: number;
  y1: number;
}

/** Whoever has bodies: a crowd, the Queen, Solomon's light. */
export interface Embodied {
  readonly bodies: readonly Body[];
}

export interface People {
  /** How deep a post of radius `r` at (x, z), from height y0 to y1, reaches into somebody; 0 where it touches no one. Without y1, a ball at y0. */
  depth(x: number, z: number, r: number, y0: number, y1?: number): number;
}

export const NOBODY: People = { depth: () => 0 };

/** Radius and height of a standing person, robe and sleeves included. */
export const PERSON = { r: 0.32, h: 1.8 };
/** A laden camel: how far ahead of its middle, and how wide (m); its height. */
export const CAMEL: ReadonlyArray<readonly [ahead: number, r: number]> = [[-0.72, 0.42], [-0.1, 0.74], [0.6, 0.46], [1.2, 0.28], [1.75, 0.24], [2.1, 0.2]];
export const CAMEL_TOP = 2.5;

/** Where the visitor stands, when there is one on foot. */
export interface Visitor {
  x: number;
  z: number;
}

/** Whether somebody of radius `r` at (x, z) who goes on in the direction (dx, dz) comes up against the visitor, and has to wait. */
export function inTheWay(v: Visitor | null, x: number, z: number, dx: number, dz: number, r = PERSON.r): boolean {
  if (!v) return false;
  const l = Math.hypot(dx, dz) || 1;
  const ahead = ((v.x - x) * dx + (v.z - z) * dz) / l;
  const aside = Math.abs((v.x - x) * dz - (v.z - z) * dx) / l;
  return ahead > 0 && ahead < r + 0.7 && aside < r + 0.45;
}

export function everyone(...groups: readonly Embodied[]): People {
  return {
    depth(x, z, r, y0, y1 = y0) {
      let most = 0;
      for (const g of groups) {
        for (const b of g.bodies) {
          const dx = b.x - x;
          const dz = b.z - z;
          const reach = b.r + r;
          if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
          const flat = Math.hypot(dx, dz);
          let deep = reach - flat;
          const up = Math.max(b.y0 - y1, y0 - b.y1, 0);
          if (up > 0) deep = y1 > y0 ? 0 : r - Math.hypot(Math.max(0, flat - b.r), up);
          if (deep > most) most = deep;
        }
      }
      return most;
    },
  };
}

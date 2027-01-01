/** Turned aside by so much (radians): walked straight at, a wall still stops one. */
const ASIDE = [0.08, 0.2, 0.36, 0.55, 0.75, 0.95, 1.12, 1.26];

/**
 * One step of someone who is in the way of something: straight on if that is free, else ever
 * more to one side and slower. So one slides along walls that lie at any angle, and always
 * gets on in the direction one wants, never back.
 */
export function slide(dx: number, dz: number, go: (dx: number, dz: number) => boolean): boolean {
  if (go(dx, dz)) return true;
  if (Math.hypot(dx, dz) < 1e-6) return false;
  for (const turn of ASIDE) {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    for (const side of [s, -s]) if (go((dx * c - dz * side) * c, (dx * side + dz * c) * c)) return true;
  }
  return false;
}

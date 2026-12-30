/** How the visitor walks among things and people: along what is in the way, and round whoever stands there. */
import { present, visitor } from './bodies';

/** Half the width of the visitor (m). */
export const VISITOR = 0.36;
/** Longest step looked at in one piece: a post is not stepped over. */
const STRIDE = 0.25;
/** When the way is not free, a step beside it: at these angles, nearer ones first. */
const ASIDE = [0, 0.45, -0.45, 0.9, -0.9, 1.3, -1.3];

/** Never into anybody; but if people have closed in around the visitor, always out from among them. */
export function among(x: number, z: number, nx: number, nz: number): boolean {
  const to = present.depth(nx, nz, VISITOR, visitor);
  return to <= 0 || to < present.depth(x, z, VISITOR, visitor);
}

export function slide(x: number, z: number, dx: number, dz: number, free: (x: number, z: number) => boolean, out: { x: number; z: number }): { x: number; z: number } {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / STRIDE));
  const [sx, sz] = [dx / steps, dz / steps];
  let [cx, cz] = [x, z];
  for (let i = 0; i < steps; i++) {
    let went = false;
    for (const a of ASIDE) {
      const [c, s] = [Math.cos(a), Math.sin(a)];
      // Only that part of the step counts that leads the same way.
      const [nx, nz] = [cx + (sx * c - sz * s) * c, cz + (sx * s + sz * c) * c];
      if (!free(nx, nz) || !among(cx, cz, nx, nz)) continue;
      [cx, cz] = [nx, nz];
      went = true;
      break;
    }
    if (!went) break;
  }
  out.x = cx;
  out.z = cz;
  return out;
}

import { ANCHOR_LINES, BRIDGE, FRAME, HUB, RETREAT_MOUTH, TEARS, distToSegment, insideFrame, tearOpening, type Vec2 } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { motionFrom, webOffset, webReach } from '../webMath';

/** Each thread breaks at its own distance from the middle of a tear: this much of it is open everywhere (OrbWeb). */
export const OPEN_TEAR = 0.72;

/** Both ends of the bridge thread, which hangs a little above the frame's upper side. */
const LINES: ReadonlyArray<[Vec2, Vec2]> = [...ANCHOR_LINES, BRIDGE];

/**
 * The web as something solid. A camera is much wider than its meshes, so within the frame it
 * is a sheet with the tears cut out of it, and outside the frame it is its single threads. In
 * the wind it takes up all the room through which it swings, so that whoever looks at it from
 * close by is not rocked by it.
 */
export class WebSolid {
  private readonly swing = { lo: 0, hi: 0 };
  private readonly off = { x: 0, y: 0, z: 0 };

  constructor(private readonly shared: SharedUniforms, private readonly web: { readonly damage: number }) {}

  /** Whether a ball of radius `r` fits through a tear at (x, y). */
  private inTear(x: number, y: number, r: number): boolean {
    for (let i = 0; i < TEARS.length; i++) {
      const t = TEARS[i];
      if (Math.hypot(x - t.x, y - t.y) < t.r * tearOpening(i, this.web.damage) * OPEN_TEAR - r) return true;
    }
    return false;
  }

  blockedAt(x: number, y: number, z: number, r: number): boolean {
    if (Math.abs(z) > 16 + r || x < -43 - r || x > 46 + r || y < 22 - r || y > 106 + r) return false;
    const m = motionFrom(this.shared);
    // Where that point of the web hangs when it is still.
    const rx = x - z * 0.12;
    const ry = y + Math.abs(z) * 0.05;
    const s = webReach(m, rx, ry, this.swing);
    if (z > s.lo - r && z < s.hi + r && (insideFrame(rx, ry) || nearFrame(rx, ry, r)) && !this.inTear(rx, ry, r)) return true;
    for (const [a, b] of LINES) {
      const d = distToSegment(rx, ry, a, b);
      if (d < r && Math.hypot(d, Math.max(0, Math.min(0, s.lo) - z, z - s.hi)) < r) return true;
    }
    // The signal thread runs straight from the hub, wherever that hangs, to the leaf.
    const o = webOffset(m, HUB.x, HUB.y, this.off);
    const [ax, ay] = [HUB.x + o.x, HUB.y + o.y];
    const d = distToSegment(x, y, { x: ax, y: ay }, RETREAT_MOUTH);
    if (d >= r) return false;
    const u = Math.min(1, Math.hypot(x - ax, y - ay) / Math.hypot(RETREAT_MOUTH.x - ax, RETREAT_MOUTH.y - ay));
    const h = webReach(m, HUB.x, HUB.y, this.swing);
    const end = RETREAT_MOUTH.z * u;
    return Math.hypot(d, Math.max(0, h.lo * (1 - u) + end - z, z - h.hi * (1 - u) - end)) < r;
  }

  /** On which side of the web a point is: 1 in front of it, -1 behind it, 0 beside it or in a tear. */
  side(x: number, y: number, z: number): number {
    const rx = x - z * 0.12;
    const ry = y + Math.abs(z) * 0.05;
    if (Math.abs(z) > 16 || !insideFrame(rx, ry) || this.inTear(rx, ry, 0)) return 0;
    return z >= webOffset(motionFrom(this.shared), rx, ry, this.off).z ? 1 : -1;
  }
}

function nearFrame(x: number, y: number, r: number): boolean {
  for (let i = 0; i < FRAME.length; i++) if (distToSegment(x, y, FRAME[i], FRAME[(i + 1) % FRAME.length]) < r) return true;
  return false;
}

import { ROAD_EAST, ROUTE_NORTH, ROUTE_PASS_U, type Polyline, pointOnPolyline } from '../layout';

/**
 * A travelling column (the believers with their camels and the sacrificial
 * animals). Members ask for their position by "rank" (metres behind the head
 * of the column) and lateral offset; everyone moves along the same route, so
 * people, camels and the light stay together. Pure logic, no three.js.
 */
export type ColumnKind = 'journey' | 'departing' | 'nextYear';

export interface ColumnSpec {
  route: Polyline;
  /** Walk the polyline from its end towards its start. */
  reverse: boolean;
  /** Arc length (in walking direction) of the head of the column when the formation starts. */
  startS: number;
  /** Walking speed of the column (m/s). */
  speed: number;
}

export const COLUMN_SPECS: Readonly<Record<ColumnKind, ColumnSpec>> = {
  // Coming from the north (from Madinah), threading through the pass into the valley.
  journey: { route: ROUTE_NORTH, reverse: false, startS: ROUTE_PASS_U - 70, speed: 1.75 },
  // Leaving northwards after the treaty (the return to Madinah).
  departing: { route: ROUTE_NORTH, reverse: true, startS: 230, speed: 1.6 },
  // The following year: on the road towards Makkah, eastwards.
  nextYear: { route: ROAD_EAST, reverse: false, startS: 620, speed: 1.7 },
};

export interface ColumnPose {
  x: number;
  z: number;
  /** three.js rotation.y so that local +z faces the walking direction. */
  heading: number;
  /** True while the member is moving (not bunched at an end of the route). */
  moving: boolean;
}

export class Column {
  kind: ColumnKind | null = null;
  /** Seconds since the formation started. */
  time = 0;

  start(kind: ColumnKind | null, time = 0): void {
    this.kind = kind;
    this.time = time;
  }

  update(dt: number): void {
    if (this.kind) this.time += dt;
  }

  /** Arc length (walking direction) of the head of the column. */
  headS(): number {
    if (!this.kind) return 0;
    const s = COLUMN_SPECS[this.kind];
    return s.startS + s.speed * this.time;
  }

  /** Pose of a member `rank` metres behind the head, offset `lateral` metres to the right. */
  pose(rank: number, lateral: number, out: ColumnPose): ColumnPose {
    if (!this.kind) {
      out.x = 0;
      out.z = 0;
      out.heading = 0;
      out.moving = false;
      return out;
    }
    const spec = COLUMN_SPECS[this.kind];
    const len = spec.route.length;
    const raw = this.headS() - rank;
    const s = Math.min(len - 2, Math.max(0, raw));
    out.moving = raw > 0 && raw < len - 2;
    const u = spec.reverse ? len - s : s;
    const p = pointOnPolyline(spec.route, u);
    const tx = spec.reverse ? -p.tx : p.tx;
    const tz = spec.reverse ? -p.tz : p.tz;
    // Right of the walking direction is (-tz, tx) in this frame (x east, z south).
    out.x = p.x - tz * lateral;
    out.z = p.z + tx * lateral;
    // Members bunched at an end spread out a little so they do not overlap.
    if (!out.moving) {
      const extra = raw <= 0 ? -raw : raw - len;
      const k = Math.min(30, extra * 0.15);
      out.x += Math.sin(rank * 12.9898) * k;
      out.z += Math.cos(rank * 78.233) * k;
    }
    out.heading = Math.atan2(tx, tz);
    return out;
  }
}

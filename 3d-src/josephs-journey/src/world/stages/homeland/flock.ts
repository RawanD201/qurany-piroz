/**
 * The sheep: where each one rests in the fold and grazes outside, never two in one place,
 * and how they go from the one to the other through the fold's opening, one behind the other.
 */
import { clamp01, smoothstep } from '../../../core/math';
import { detour, type Blocked } from '../../../controls/solid/detour';
import { FOLD, PASTURE } from './layout';

/** From the fold's opening in the west, around its wall, to the pasture. */
const LANE: ReadonlyArray<readonly [number, number]> = [
  [FOLD.x - FOLD.r + 1.4, FOLD.z],
  [FOLD.x - FOLD.r - 1.4, FOLD.z + 0.4],
  [FOLD.x - FOLD.r - 1.2, FOLD.z + 6.5],
  [FOLD.x - 3.6, FOLD.z + 10.2],
];
/** Part of the whole move that one sheep takes for its way. */
const WAY = 0.14;

export interface SheepPlace {
  x: number;
  z: number;
  yaw: number;
  /** Its own turn, for what it does on its own. */
  turn: number;
  /** Metres walked. */
  gone: number;
}

export interface Flock {
  /** Where sheep `i` is when `out` of the flock (0..1) has left the fold. */
  place(i: number, out: number): SheepPlace;
}

/** Moves the places apart, within the area and off what stands there. */
function spread(places: Array<[number, number]>, apart: number, inside: (x: number, z: number) => readonly [number, number], taken: (x: number, z: number) => boolean): void {
  for (let n = 0; n < 400; n++) {
    let moved = false;
    for (let i = 0; i < places.length; i++) {
      const p = places[i];
      for (let j = i + 1; j < places.length; j++) {
        const q = places[j];
        const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (d >= apart) continue;
        const [nx, nz] = d > 1e-3 ? [(p[0] - q[0]) / d, (p[1] - q[1]) / d] : [Math.sin(i + j), Math.cos(i + j)];
        const k = (apart - d) / 2 + 0.01;
        p[0] += nx * k;
        p[1] += nz * k;
        q[0] -= nx * k;
        q[1] -= nz * k;
        moved = true;
      }
      const kept = inside(p[0], p[1]);
      p[0] = kept[0];
      p[1] = kept[1];
      for (let a = 0; taken(p[0], p[1]) && a < 40; a++) {
        p[0] += Math.cos(a * 2.4) * (0.2 + a * 0.05);
        p[1] += Math.sin(a * 2.4) * (0.2 + a * 0.05);
        moved = true;
      }
    }
    if (!moved) return;
  }
}

/** `home`: x, z and turn of each sheep in the fold, as they were strewn. */
export function flock(home: ReadonlyArray<readonly [number, number, number]>, taken: Blocked): Flock {
  const rest = home.map(([x, z]): [number, number] => [x, z]);
  spread(rest, 1.6, (x, z) => {
    const d = Math.hypot(x - FOLD.x, z - FOLD.z);
    const k = Math.min(1, (FOLD.r - 1.5) / Math.max(1e-6, d));
    return [FOLD.x + (x - FOLD.x) * k, FOLD.z + (z - FOLD.z) * k];
  }, () => false);
  const graze = home.map(([, , turn], i): [number, number] => [PASTURE.x + Math.cos(turn) * PASTURE.rx * Math.sqrt((i + 0.5) / home.length), PASTURE.z + Math.sin(turn) * PASTURE.rz * Math.sqrt((i + 0.5) / home.length)]);
  spread(graze, 2, (x, z) => {
    const d = Math.hypot((x - PASTURE.x) / PASTURE.rx, (z - PASTURE.z) / PASTURE.rz);
    const k = Math.min(1, 1 / Math.max(1e-6, d));
    return [PASTURE.x + (x - PASTURE.x) * k, PASTURE.z + (z - PASTURE.z) * k];
  }, (x, z) => taken(x, z, 0.8));
  // Whoever is nearest to the opening goes first, and goes farthest.
  const from = ([x, z]: readonly [number, number], [a, b]: readonly [number, number]): number => Math.hypot(x - a, z - b);
  rest.sort((p, q) => from(p, LANE[0]) - from(q, LANE[0]));
  const last = LANE[LANE.length - 1];
  graze.sort((p, q) => from(q, last) - from(p, last));
  const ways = rest.map((p, i) => {
    const points = [p, ...LANE, ...(detour(last, graze[i], taken, 0.4, { cell: 0.4, pad: 4 }) ?? [graze[i]])];
    const at = [0];
    for (let k = 1; k < points.length; k++) at.push(at[k - 1] + from(points[k], points[k - 1]));
    return { points, at, turn: home[i][2] };
  });
  return {
    place(i, out) {
      const { points, at, turn } = ways[i];
      const t = clamp01((out - (i / (ways.length - 1)) * (1 - WAY)) / WAY);
      const gone = t * at[at.length - 1];
      let k = 1;
      while (k < points.length - 1 && at[k] < gone) k++;
      const e = (gone - at[k - 1]) / Math.max(1e-6, at[k] - at[k - 1]);
      const [[ax, az], [bx, bz]] = [points[k - 1], points[k]];
      // On its way it looks ahead; at rest any way it likes.
      const heading = Math.atan2(bx - ax, bz - az);
      const settled = t <= 0 ? 1 : t >= 1 ? 1 : Math.max(1 - smoothstep(0, 0.06, t), smoothstep(0.94, 1, t));
      const turned = Math.atan2(Math.sin(turn - heading), Math.cos(turn - heading));
      return { x: ax + (bx - ax) * e, z: az + (bz - az) * e, yaw: heading + turned * settled, turn, gone };
    },
  };
}

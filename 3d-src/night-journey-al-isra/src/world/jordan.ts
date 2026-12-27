/**
 * The river Jordan, from the Sea of Galilee down to the Dead Sea: its course after the
 * real one, drawn wider than it is, or it could not be seen from the air.
 */
import { CatmullRomCurve3, Vector3 } from 'three';
import { placeAt, realAt } from './geography';
import { DEAD_SEA_LEVEL, GALILEE_LEVEL, broadAt, newBroad, sceneHeight } from './relief';

const COURSE: ReadonlyArray<readonly [lat: number, lon: number]> = [
  [32.735, 35.575], [32.69, 35.568], [32.64, 35.565], [32.58, 35.556], [32.5, 35.567], [32.42, 35.556], [32.33, 35.565], [32.25, 35.55], [32.18, 35.566], [32.1, 35.533],
  [32.02, 35.541], [31.95, 35.52], [31.88, 35.546], [31.82, 35.545], [31.77, 35.555], [31.735, 35.555],
];

/** Middle of the river, every few metres of the scene. */
export const JORDAN: ReadonlyArray<readonly [x: number, z: number]> = (() => {
  const line = new CatmullRomCurve3(COURSE.map(([lat, lon]) => { const [x, z] = placeAt(lat, lon); return new Vector3(x, 0, z); }), false, 'centripetal');
  const n = Math.ceil(line.getLength() / 16);
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = line.getPointAt(i / n);
    const t = line.getTangentAt(i / n);
    // Its many loops within the narrow green strip.
    const sway = (9 * Math.sin(i * 0.62) + 6 * Math.sin(i * 1.37 + 1)) * Math.min(1, i / 5, (n - i) / 5);
    return [p.x - t.z * sway, p.z + t.x * sway] as const;
  });
})();

/** Level of the water at each of these points: it falls all the way from one lake to the other. */
export const JORDAN_LEVEL: readonly number[] = (() => {
  const b = newBroad();
  let y = GALILEE_LEVEL + 0.4;
  const down = JORDAN.map(([x, z]) => (y = Math.max(DEAD_SEA_LEVEL + 0.4, Math.min(y, sceneHeight(broadAt(...realAt(x, z), b).h)))));
  // Evenly, without steps.
  const n = down.length;
  return down.map((_, i) => {
    let [sum, w] = [0, 0];
    for (let k = Math.max(0, i - 9); k <= Math.min(n - 1, i + 9); k++) [sum, w] = [sum + down[k], w + 1];
    return sum / w;
  });
})();

const xs = JORDAN.map((p) => p[0]);
const zs = JORDAN.map((p) => p[1]);
const REACH = 130;
const BOX = [Math.min(...xs) - REACH, Math.max(...xs) + REACH, Math.min(...zs) - REACH, Math.max(...zs) + REACH] as const;

/** Metres from the middle of the river (at most `REACH`) and the level of its water there. */
export function jordanAt(x: number, z: number, out: [distance: number, level: number]): [distance: number, level: number] {
  out[0] = REACH;
  out[1] = 0;
  if (x < BOX[0] || x > BOX[1] || z < BOX[2] || z > BOX[3]) return out;
  let best = REACH * REACH;
  for (let i = 1; i < JORDAN.length; i++) {
    const [ax, az] = JORDAN[i - 1];
    if (Math.abs(ax - x) > REACH + 24 || Math.abs(az - z) > REACH + 24) continue;
    const [dx, dz] = [JORDAN[i][0] - ax, JORDAN[i][1] - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2;
    if (d >= best) continue;
    best = d;
    out[1] = JORDAN_LEVEL[i - 1] + (JORDAN_LEVEL[i] - JORDAN_LEVEL[i - 1]) * t;
  }
  out[0] = Math.sqrt(best);
  return out;
}

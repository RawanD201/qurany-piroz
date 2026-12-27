/**
 * Geography of the reconstruction (metres, +y up, sea level y = 0, north = -z,
 * east = +x). Pure functions — no three.js — shared by rendering, collision,
 * the story and the tests.
 *
 * Everything here is an artistic reconstruction: the Quran does not name the
 * town, the harbour, the sea or the shore (37:145 says only that he was cast
 * "bil-'ara'", on bare, open land).
 *
 * The sea lies to the west, the land to the east. A long coast runs north to
 * south: the harbour and the town in the north, the bare shore in the south.
 */
import { clamp, smoothstep } from '../core/math';
import { fbm2, ridged2 } from '../core/noise';

/** x of the waterline at a given z. */
export function coastX(z: number): number {
  return 720 + 70 * Math.sin(z * 0.0021 + 0.6) + 24 * Math.sin(z * 0.0063 + 2.0) + (fbm2(z * 0.004, 3.1, 3, 11) - 0.5) * 30;
}

/** Signed distance inland from the waterline (negative offshore), along x. */
export const inland = (x: number, z: number): number => x - coastX(z);

/** Land and seabed height. The deep sea (more than ~1 km offshore) is about -300 m. */
export function terrainHeight(x: number, z: number): number {
  const d = inland(x, z);
  if (d >= 0) {
    // Beach rising to the dunes, then low, bare, rocky hills inland.
    let h = 3.2 * smoothstep(0, 45, d) + d * 0.012;
    h += (fbm2(x * 0.02, z * 0.02, 3, 3) - 0.45) * 6 * smoothstep(50, 170, d);
    h += 22 * smoothstep(220, 900, d);
    h += 70 * smoothstep(500, 1700, d) * ridged2(x * 0.0016, z * 0.0016, 4, 7);
    // Gentle ground under the town.
    const tz = (z - TOWN.z) / 320;
    const tx = (x - TOWN.x) / 260;
    const town = Math.exp(-(tx * tx + tz * tz));
    h = h * (1 - 0.55 * town) + 6 * town * smoothstep(20, 120, d);
    return h;
  }
  const s = -d;
  // Shelf: gentle near the beach, then steeper, then the drop to the deep.
  let h = -0.05 * Math.min(s, 150);
  if (s > 150) h -= 0.085 * (Math.min(s, 620) - 150);
  if (s > 620) h -= 252 * smoothstep(620, 1150, s);
  // Ripples and outcrops on the shelf.
  // (No ripples at the waterline itself, so land and sea meet continuously.)
  h += (fbm2(x * 0.015, z * 0.015, 4, 5) - 0.5) * clamp(s / 60, 0, 6);
  return h;
}

export const SEA_FLOOR = -310;

/** Harbour of the town (on the coast, north). */
export const HARBOR_Z = -1600;
export const HARBOR_X = coastX(HARBOR_Z);

/** The town of Yunus's people, on the slope above the harbour (location not given in the Quran). */
export const TOWN = { x: HARBOR_X + 210, z: HARBOR_Z - 20, radius: 230 };

/** The jetty runs from the beach out to the west. */
export const JETTY = {
  x0: HARBOR_X + 12,
  x1: HARBOR_X - 52,
  z: HARBOR_Z + 4,
  width: 3.2,
  deck: 1.4,
};

/** Where the laden ship lies moored, bow to the west (towards the open sea). */
export const MOORING = { x: JETTY.x1 - 6, z: JETTY.z + 6.5, yaw: -Math.PI / 2 };

/** The bare shore where Yunus is cast up (37:145). */
export const SHORE_Z = 300;
export const SHORE_X = coastX(SHORE_Z);
/** Where the light rests on the sand, under the gourd plant (37:146). */
export const REST = { x: SHORE_X + 12, z: SHORE_Z };
export const restY = (): number => terrainHeight(REST.x, REST.z);

/** The open sea of the night scenes, about 900 m offshore over deep water. */
export const OPEN_SEA = { x: -200, z: 200 };

/** Bounds of free exploration. */
export const BOUNDS = { minX: -1500, maxX: 2400, minZ: -2700, maxZ: 1500, minY: SEA_FLOOR + 2, maxY: 60 };

/** Height of the explorer's eyes when standing on land. */
export const EYE_HEIGHT = 1.65;

/** Distance from (x, z) to the nearest waterline (approximate; along x). */
export function distanceToShore(x: number, z: number): number {
  return Math.abs(inland(x, z));
}

/**
 * The single analytic ground function used by the terrain mesh, placement,
 * walking, the guided camera, the figures and the picking ray.
 *
 * A nearly flat valley floor that rises gently toward its northern and southern
 * edges, a low rise for the shelter, the dune, a shallow dry wash, a ring of
 * rocky hills with three gaps (the passes to Medina and Mecca and the opening to
 * the coastal plain), distant mountains, and the ground falling away westward
 * to the coast.
 */
import { clamp01, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { COAST, DUNE, PASSES, RIM, RISE, WASH } from './layout';

function angDist(a: number, b: number): number {
  const d = a - b;
  return Math.abs(Math.atan2(Math.sin(d), Math.cos(d)));
}

const PASS_LIST = [PASSES.north, PASSES.south, PASSES.west];

/** 0..1 how open the ring of hills is in direction `theta` (1 inside a pass). */
export function passOpen(theta: number): number {
  let o = 0;
  for (const p of PASS_LIST) {
    const d = angDist(theta, p.angle);
    const k = 1 - smoothstep(p.width * 0.4, p.width, d);
    if (k > o) o = k;
  }
  return o;
}

/** Distance from the origin at which the hills start rising in direction `theta`. */
export function rimRadius(theta: number): number {
  return RIM.radius + RIM.wobble * worldNoise.noise(Math.cos(theta) * 1.4 + 4.1, Math.sin(theta) * 1.4 - 2.3);
}

/** Distance to the dune's crest line and the position along it (0..1). */
function duneCoords(x: number, z: number): { d: number; u: number } {
  const [ax, az] = DUNE.a;
  const [bx, bz] = DUNE.b;
  const abx = bx - ax;
  const abz = bz - az;
  const len2 = abx * abx + abz * abz;
  const u = clamp01(((x - ax) * abx + (z - az) * abz) / len2);
  const px = ax + abx * u;
  const pz = az + abz * u;
  return { d: Math.hypot(x - px, z - pz), u };
}

/** 0..1 height fraction of the dune at (x, z) (for colouring). */
export function duneMask(x: number, z: number): number {
  const { d, u } = duneCoords(x, z);
  const taper = smoothstep(0, 0.22, u) * smoothstep(1, 0.75, u);
  // The leeward (south) face is steeper than the windward face.
  const sideZ = (z - (DUNE.a[1] + (DUNE.b[1] - DUNE.a[1]) * u)) > 0 ? 1.45 : 1;
  const w = DUNE.halfWidth / sideZ;
  return Math.exp(-((d / w) ** 2) * 2.2) * taper;
}

/** Distance (m) to the dry wash's centre line. */
export function washDistance(x: number, z: number): number {
  let best = Infinity;
  for (let i = 0; i < WASH.length - 1; i++) {
    const [ax, az] = WASH[i];
    const [bx, bz] = WASH[i + 1];
    const abx = bx - ax;
    const abz = bz - az;
    const len2 = abx * abx + abz * abz;
    const t = clamp01(((x - ax) * abx + (z - az) * abz) / len2);
    const d = Math.hypot(x - (ax + abx * t), z - (az + abz * t));
    if (d < best) best = d;
  }
  return best;
}

/** 0..1 how far into the hills (x, z) is (0 on the valley floor). */
export function hillFactor(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const rim = rimRadius(Math.atan2(z, x));
  return smoothstep(rim - 30, rim + 260, r);
}

export function terrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const th = Math.atan2(z, x);

  // Valley floor: gentle undulation, rising toward the northern and southern edges (inside the valley only).
  let h = 0.8 * worldNoise.fbm(x * 0.0045 + 3, z * 0.0045 - 7, 3);
  const inner = 1 - smoothstep(700, 1100, r);
  h += inner * (7 * smoothstep(-110, -640, z) + 6 * smoothstep(170, 640, z));

  // The low rise of the shelter (flat on top).
  const dr = Math.hypot(x - RISE.center[0], z - RISE.center[1]);
  if (dr < RISE.radius) h += RISE.height * (1 - smoothstep(9, RISE.radius, dr));

  // The dune.
  if (z > 120 && z < 380) {
    const m = duneMask(x, z);
    if (m > 0.001) h += DUNE.height * m * (1 + 0.12 * worldNoise.noise(x * 0.02, z * 0.02));
  }

  // The dry wash.
  if (z > -60 && z < 160) {
    const dw = washDistance(x, z);
    if (dw < 16) h -= 0.9 * (1 - smoothstep(3, 15, dw));
  }

  // West of the hills lies the open coastal plain: no hills or mountains there.
  const plain = smoothstep(COAST.plainStart, COAST.plainEnd, -x);

  // The ring of hills, open at the passes.
  const rim = rimRadius(th);
  const hillT = smoothstep(rim - 30, rim + 280, r);
  if (hillT > 0) {
    const open = passOpen(th);
    const ridge = worldNoise.ridged(x * 0.0028 + 1.7, z * 0.0028 - 0.6, 3);
    const big = 0.5 + 0.5 * worldNoise.fbm(x * 0.0012 - 4, z * 0.0012 + 2, 3);
    const body = 0.5 + 0.5 * worldNoise.fbm(x * 0.0055 + 2, z * 0.0055 - 9, 3);
    const crag = worldNoise.ridged(x * 0.011 - 3, z * 0.011 + 8, 2);
    // Massive, rounded shoulders with a few sharper crests (ridged noise softened by its square root).
    const hill = (45 + 150 * big) * (0.42 + 0.4 * Math.sqrt(ridge) + 0.3 * body) + 4 * crag;
    // The hills recede again beyond ~1.6 km except toward the distant mountains.
    const recede = 1 - 0.55 * smoothstep(1400, 2400, r);
    h += hillT * hill * (1 - 0.94 * open) * recede * (1 - plain);
  }

  // Distant mountains to the north, east and south (not on the coastal plain).
  const farT = smoothstep(1700, 3800, r) * (1 - plain);
  if (farT > 0) h += farT * (220 + 420 * (0.5 + 0.5 * worldNoise.fbm(x * 0.0007 + 9, z * 0.0007 - 5, 3)));

  // The ground falls away westward to the coastal plain.
  const coast = smoothstep(COAST.dropStart, COAST.dropEnd, -x);
  if (coast > 0) h -= coast * COAST.depth;
  return h;
}

/**
 * The shape of the cave as a signed distance field (negative = open space of
 * the cave). One definition is used for the cave mesh, for walking, for
 * picking and — through the GLSL twin below — to cut the cave mouth out of the
 * terrain, so what is drawn and what can be walked always agree.
 *
 * Coordinates are LOCAL to the cave: x east, y up from the terrace in front of
 * the mouth, z south (into the hill). World = local + CAVE_ORIGIN. The mouth
 * faces north, over the valley.
 *
 * Everything about the cave is an artistic reconstruction. The Quran says only
 * that they were "in the cleft thereof" (18:17) and that their dog lay "on the
 * threshold" (18:18); one common interpretation of 18:17 infers an opening
 * facing north, so that the sun never shines in directly.
 */
import { smoothstep } from '../../core/math';

export const TERRACE_Y = 140;
export const CAVE_ORIGIN = { x: 0, y: TERRACE_Y, z: 0 } as const;

// ---------------------------------------------------------------------------
// Noise shared bit-for-bit with GLSL (integer hash, trilinear value noise)
// ---------------------------------------------------------------------------

export function hash3i(ix: number, iy: number, iz: number): number {
  let h = Math.imul(ix, 0x8da6b343) ^ Math.imul(iy, 0xd8163841) ^ Math.imul(iz, 0xcb1ab31f);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export function vnoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash3i(ix, iy, iz);
  const b = hash3i(ix + 1, iy, iz);
  const c = hash3i(ix, iy + 1, iz);
  const d = hash3i(ix + 1, iy + 1, iz);
  const e = hash3i(ix, iy, iz + 1);
  const f = hash3i(ix + 1, iy, iz + 1);
  const g = hash3i(ix, iy + 1, iz + 1);
  const h = hash3i(ix + 1, iy + 1, iz + 1);
  const x00 = a + (b - a) * ux;
  const x10 = c + (d - c) * ux;
  const x01 = e + (f - e) * ux;
  const x11 = g + (h - g) * ux;
  const y0 = x00 + (x10 - x00) * uy;
  const y1 = x01 + (x11 - x01) * uy;
  return y0 + (y1 - y0) * uz;
}

/** Displacement of the cave walls (metres, about ±0.5). */
export function wallNoise(x: number, y: number, z: number): number {
  // Large lumps, medium knobs and a little grain; slightly stretched horizontally (bedding).
  const n1 = vnoise3(x * 0.42 + 11.3, y * 0.6 + 3.1, z * 0.42 + 7.7);
  const n2 = vnoise3(x * 1.05 + 1.7, y * 1.4 + 9.2, z * 1.05 + 4.4);
  const n3 = vnoise3(x * 2.6 + 5.1, y * 2.6 + 2.3, z * 2.6 + 8.6);
  return (n1 - 0.5) * 0.85 + (n2 - 0.5) * 0.36 + (n3 - 0.5) * 0.1;
}

// ---------------------------------------------------------------------------
// Shapes (local coordinates)
// ---------------------------------------------------------------------------

/** The passage from the mouth into the hill (an elliptical capsule). */
export const TUNNEL = { ax: 0, ay: 1.25, az: -3.2, bx: 0.35, by: 1.35, bz: 9.0, rx: 1.9, ry: 2.0 } as const;
/** The main chamber. */
export const CHAMBER = { x: 0.5, y: 1.5, z: 15.8, rx: 6.0, ry: 3.8, rz: 7.0 } as const;
/** The cleft (fajwa) to the east, where the sleepers lie (18:17). */
export const CLEFT = { x: 7.4, y: 1.25, z: 17.6, rx: 3.8, ry: 2.7, rz: 4.9 } as const;
/** A low recess at the back. */
export const ALCOVE = { x: -3.6, y: 1.0, z: 21.0, rx: 2.9, ry: 2.1, rz: 3.3 } as const;
/** The rock ledge in the cleft. */
export const LEDGE = { x: 8.0, z: 17.6, rx: 2.3, rz: 3.5, height: 0.45 } as const;
/** The draped, indistinct forms of the sleepers lie on the ledge. */
export const SLEEPERS = { x0: 6.35, x1: 10.0, z0: 15.2, z1: 20.0 } as const;
/** "Their dog stretching out his paws on the threshold" (18:18): just inside the mouth. */
export const DOG = { x: -0.95, z: 2.6, yaw: 0 } as const;
/** Bounds of the cave (local) with room for the wall displacement. */
export const CAVE_BOUNDS = { minX: -7.6, maxX: 12.7, minY: -0.6, maxY: 6.6, minZ: -5.6, maxZ: 25.9 } as const;

/** Outer aperture (the mouth) and inner aperture (end of the passage) used for sunlight. */
export const MOUTH = { x: 0, y: 1.55, z: -0.6, a: 1.85, b: 1.65 } as const;
export const INNER = { x: 0.35, y: 1.5, z: 8.6, a: 1.75, b: 1.75 } as const;

function sdEllipsoid(px: number, py: number, pz: number, rx: number, ry: number, rz: number): number {
  const k0 = Math.hypot(px / rx, py / ry, pz / rz);
  const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz));
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}

function smin(a: number, b: number, k: number): number {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

function sdTunnel(x: number, y: number, z: number): number {
  const t = TUNNEL;
  const abx = t.bx - t.ax;
  const aby = t.by - t.ay;
  const abz = t.bz - t.az;
  const len2 = abx * abx + aby * aby + abz * abz;
  let s = ((x - t.ax) * abx + (y - t.ay) * aby + (z - t.az) * abz) / len2;
  s = s < 0 ? 0 : s > 1 ? 1 : s;
  return sdEllipsoid(x - (t.ax + abx * s), y - (t.ay + aby * s), z - (t.az + abz * s), t.rx, t.ry, t.rx);
}

/** Smooth union of the cave's volumes, without wall noise. */
export function blobSmooth(x: number, y: number, z: number): number {
  let d = sdTunnel(x, y, z);
  d = smin(d, sdEllipsoid(x - CHAMBER.x, y - CHAMBER.y, z - CHAMBER.z, CHAMBER.rx, CHAMBER.ry, CHAMBER.rz), 1.4);
  d = smin(d, sdEllipsoid(x - CLEFT.x, y - CLEFT.y, z - CLEFT.z, CLEFT.rx, CLEFT.ry, CLEFT.rz), 1.4);
  d = smin(d, sdEllipsoid(x - ALCOVE.x, y - ALCOVE.y, z - ALCOVE.z, ALCOVE.rx, ALCOVE.ry, ALCOVE.rz), 1.2);
  return d;
}

/** 2D value noise for the floor (shares the 3D hash). */
function floorNoise(x: number, z: number): number {
  return vnoise3(x * 0.8 + 3.3, 0.5, z * 0.8 + 1.9);
}

/** Height of the cave floor above the terrace (local y). */
export function floorLocal(x: number, z: number): number {
  const er = Math.hypot((x - LEDGE.x) / LEDGE.rx, (z - LEDGE.z) / LEDGE.rz);
  const ledge = 1 - smoothstep(0.78, 1.06, er);
  // Flat at the threshold (z < 1), then a gentle rise and a little unevenness inside.
  const inside = smoothstep(1, 4, z);
  return 0.012 * Math.max(0, z) + ledge * LEDGE.height + inside * 0.07 * (floorNoise(x, z) - 0.5);
}

/** Signed distance to the open space of the cave (negative inside). */
export function caveSDF(x: number, y: number, z: number): number {
  const blob = blobSmooth(x, y, z) + wallNoise(x, y, z);
  return Math.max(blob, floorLocal(x, z) - y);
}

/** Open space of the walls only (the floor is excluded), for walking tests. */
export function wallSDF(x: number, y: number, z: number): number {
  return blobSmooth(x, y, z) + wallNoise(x, y, z);
}

export function inCaveBounds(x: number, y: number, z: number): boolean {
  const b = CAVE_BOUNDS;
  return x > b.minX && x < b.maxX && y > b.minY && y < b.maxY && z > b.minZ && z < b.maxZ;
}

// ---------------------------------------------------------------------------
// GLSL twin (WebGL 2 / GLSL ES 3.00). Must stay identical to the code above.
// ---------------------------------------------------------------------------

const f = (v: number) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

/** The shared value noise (no uniforms). */
export const GLSL_CAVE_NOISE = /* glsl */ `
float caveHash(ivec3 c) {
  uint h = (uint(c.x) * 0x8da6b343u) ^ (uint(c.y) * 0xd8163841u) ^ (uint(c.z) * 0xcb1ab31fu);
  h = (h ^ (h >> 15u)) * 0x2c1b3c6du;
  h = (h ^ (h >> 12u)) * 0x297a2d39u;
  h ^= h >> 15u;
  return float(h) * (1.0 / 4294967296.0);
}
float caveNoise(vec3 p) {
  vec3 fl = floor(p);
  ivec3 i = ivec3(fl);
  vec3 fr = p - fl;
  vec3 u = fr * fr * (3.0 - 2.0 * fr);
  float a = caveHash(i);
  float b = caveHash(i + ivec3(1, 0, 0));
  float c = caveHash(i + ivec3(0, 1, 0));
  float d = caveHash(i + ivec3(1, 1, 0));
  float e = caveHash(i + ivec3(0, 0, 1));
  float g = caveHash(i + ivec3(1, 0, 1));
  float h = caveHash(i + ivec3(0, 1, 1));
  float k = caveHash(i + ivec3(1, 1, 1));
  float x00 = a + (b - a) * u.x;
  float x10 = c + (d - c) * u.x;
  float x01 = e + (g - e) * u.x;
  float x11 = h + (k - h) * u.x;
  float y0 = x00 + (x10 - x00) * u.y;
  float y1 = x01 + (x11 - x01) * u.y;
  return y0 + (y1 - y0) * u.z;
}
`;

export const GLSL_CAVE_SDF = /* glsl */ `
uniform vec3 uCaveOrigin;
${GLSL_CAVE_NOISE}
float caveWallNoise(vec3 p) {
  float n1 = caveNoise(vec3(p.x * 0.42 + 11.3, p.y * 0.6 + 3.1, p.z * 0.42 + 7.7));
  float n2 = caveNoise(vec3(p.x * 1.05 + 1.7, p.y * 1.4 + 9.2, p.z * 1.05 + 4.4));
  float n3 = caveNoise(vec3(p.x * 2.6 + 5.1, p.y * 2.6 + 2.3, p.z * 2.6 + 8.6));
  return (n1 - 0.5) * 0.85 + (n2 - 0.5) * 0.36 + (n3 - 0.5) * 0.1;
}
float caveEllipsoid(vec3 p, vec3 r) {
  float k0 = length(p / r);
  float k1 = length(p / (r * r));
  return k1 < 1e-9 ? -min(r.x, min(r.y, r.z)) : k0 * (k0 - 1.0) / k1;
}
float caveSmin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * k * 0.25;
}
float caveBlob(vec3 p) {
  vec3 A = vec3(${f(TUNNEL.ax)}, ${f(TUNNEL.ay)}, ${f(TUNNEL.az)});
  vec3 B = vec3(${f(TUNNEL.bx)}, ${f(TUNNEL.by)}, ${f(TUNNEL.bz)});
  vec3 ab = B - A;
  float s = clamp(dot(p - A, ab) / dot(ab, ab), 0.0, 1.0);
  float d = caveEllipsoid(p - (A + ab * s), vec3(${f(TUNNEL.rx)}, ${f(TUNNEL.ry)}, ${f(TUNNEL.rx)}));
  d = caveSmin(d, caveEllipsoid(p - vec3(${f(CHAMBER.x)}, ${f(CHAMBER.y)}, ${f(CHAMBER.z)}), vec3(${f(CHAMBER.rx)}, ${f(CHAMBER.ry)}, ${f(CHAMBER.rz)})), 1.4);
  d = caveSmin(d, caveEllipsoid(p - vec3(${f(CLEFT.x)}, ${f(CLEFT.y)}, ${f(CLEFT.z)}), vec3(${f(CLEFT.rx)}, ${f(CLEFT.ry)}, ${f(CLEFT.rz)})), 1.4);
  d = caveSmin(d, caveEllipsoid(p - vec3(${f(ALCOVE.x)}, ${f(ALCOVE.y)}, ${f(ALCOVE.z)}), vec3(${f(ALCOVE.rx)}, ${f(ALCOVE.ry)}, ${f(ALCOVE.rz)})), 1.2);
  return d;
}
/** True for points (world) in the open space of the cave, clear of the floor by 'lift'. */
bool insideCaveVolume(vec3 world, float lift) {
  vec3 p = world - uCaveOrigin;
  if (p.x < ${f(CAVE_BOUNDS.minX)} || p.x > ${f(CAVE_BOUNDS.maxX)} || p.y < ${f(CAVE_BOUNDS.minY)} || p.y > ${f(CAVE_BOUNDS.maxY)} || p.z < ${f(CAVE_BOUNDS.minZ)} || p.z > ${f(CAVE_BOUNDS.maxZ)}) return false;
  if (p.y < lift + 0.012 * max(0.0, p.z) - 0.05) return false;
  return caveBlob(p) + caveWallNoise(p) < 0.0;
}
`;

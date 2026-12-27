/**
 * Where everything is. Metres, +Y up, north = -Z, east = +X, origin = the centre
 * of the Kaaba at the level of the sanctuary.
 *
 * The journey is laid out in its true direction: Jerusalem lies about 21.7° west
 * of north from Makkah (average course from 21.42°N 39.83°E to 31.78°N 35.24°E).
 * The way is compressed: 12 km here for roughly 1,240 km in reality. Places and
 * mountains along it stand where they really are (geography.ts, relief.ts); Makkah
 * follows a traced map (makkahMap.ts). Buildings are an artistic reconstruction.
 */
import { DEG } from '../core/math';

// ---------------------------------------------------------------------------
// The route
// ---------------------------------------------------------------------------

/** Bearing from Makkah to Jerusalem, radians clockwise from north (negative = west of north). */
export const ROUTE_BEARING = -21.7 * DEG;
/** Compressed route length in metres. */
export const ROUTE_LENGTH = 12000;
/** Unit vector (XZ) from Makkah toward Jerusalem. */
export const ROUTE_DIR = { x: Math.sin(ROUTE_BEARING), z: -Math.cos(ROUTE_BEARING) } as const;
/** Unit vector (XZ) to the right of the route (east-north-east). */
export const ROUTE_RIGHT = { x: -ROUTE_DIR.z, z: ROUTE_DIR.x } as const;

/** Distance along the route (0 at Makkah, ROUTE_LENGTH at Jerusalem). */
export function routeAlong(x: number, z: number): number {
  return x * ROUTE_DIR.x + z * ROUTE_DIR.z;
}

/** Signed distance across the route (positive to the right / east). */
export function routeAcross(x: number, z: number): number {
  return x * ROUTE_RIGHT.x + z * ROUTE_RIGHT.z;
}

/** World XZ of a point given along/across route coordinates. */
export function routePoint(along: number, across: number): [number, number] {
  return [ROUTE_DIR.x * along + ROUTE_RIGHT.x * across, ROUTE_DIR.z * along + ROUTE_RIGHT.z * across];
}

// ---------------------------------------------------------------------------
// Makkah: al-Masjid al-Haram
// ---------------------------------------------------------------------------

/**
 * The Kaaba. Its corners point roughly to the cardinal directions, so its walls
 * face north-east (the door), north-west (al-Hijr), south-west and south-east.
 * In local coordinates (+X toward the north-east face, +Z toward the south-east
 * face) the box spans ±halfX × ±halfZ. Size and height are a reconstruction.
 */
export const KAABA = {
  yaw: 45 * DEG,
  halfX: 5,
  halfZ: 6,
  /** Eighteen cubits, as Quraysh rebuilt it (al-Azraqi, Akhbar Makkah). */
  height: 9,
} as const;

/** The door, near the eastern corner of the north-east side: its middle along the wall (local z). */
export const KAABA_DOOR = { z: 2.4, width: 1.9, sill: 2.2, height: 3 } as const;
/** Wooden steps before it: where the landing ends and where they reach the ground (local x), half their width. */
export const KAABA_STEPS = { landing: 6.35, to: 9.7, half: 0.95 } as const;

/** Rotate local Kaaba coordinates (lx, lz) into world XZ. */
export function kaabaToWorld(lx: number, lz: number): [number, number] {
  const c = Math.cos(KAABA.yaw);
  const s = Math.sin(KAABA.yaw);
  return [lx * c + lz * s, -lx * s + lz * c];
}

/** World XZ to Kaaba-local coordinates. */
export function worldToKaaba(x: number, z: number): [number, number] {
  const c = Math.cos(KAABA.yaw);
  const s = Math.sin(KAABA.yaw);
  return [x * c - z * s, x * s + z * c];
}

/** Whether the Kaaba stands between two points (or one of them lies within it). */
export function behindKaaba(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): boolean {
  const [ax, az] = worldToKaaba(a.x, a.z);
  const [bx, bz] = worldToKaaba(b.x, b.z);
  let [from, to] = [0, 1];
  for (const [p, q, lo, hi] of [[ax, bx, -KAABA.halfX, KAABA.halfX], [a.y, b.y, -1, KAABA.height], [az, bz, -KAABA.halfZ, KAABA.halfZ]]) {
    const d = q - p;
    if (Math.abs(d) < 1e-6) {
      if (p < lo || p > hi) return false;
      continue;
    }
    const [t0, t1] = d > 0 ? [(lo - p) / d, (hi - p) / d] : [(hi - p) / d, (lo - p) / d];
    from = Math.max(from, t0);
    to = Math.min(to, t1);
    if (from >= to) return false;
  }
  return true;
}

/** The low semicircular wall of al-Hijr (al-Hatim) beside the north-west face. */
export const HIJR = {
  /** Centre in Kaaba-local coordinates. */
  center: [0, -KAABA.halfZ + 0.4] as const,
  innerRadius: 7.4,
  thickness: 1.3,
  height: 1.3,
  /** Angular span of the wall (radians, measured in local XZ from +X toward -Z). */
  from: 14 * DEG,
  to: 166 * DEG,
} as const;

/** Where the symbolic light stands at the start: inside al-Hijr, beside the Kaaba (Bukhari 3887). */
export const LIGHT_START = (() => {
  const [x, z] = kaabaToWorld(0, -KAABA.halfZ - 3.6);
  return { x, z };
})();

/** The well of Zamzam, east of the Kaaba. */
export const ZAMZAM = { x: 20.5, z: -6.5, radius: 1.5 } as const;

/** The open sanctuary around the Kaaba, with houses close around it. */
export const SANCTUARY_RADIUS = 46;

/** The explorable area in Makkah. */
export const MAKKAH_AREA = { x: 0, z: 0, radius: 420 } as const;

// ---------------------------------------------------------------------------
// Jerusalem: al-Masjid al-Aqsa
// ---------------------------------------------------------------------------

/** Centre of the sanctuary platform (the end of the compressed route). */
export const JERUSALEM = { x: ROUTE_DIR.x * ROUTE_LENGTH, z: ROUTE_DIR.z * ROUTE_LENGTH } as const;

/**
 * The great walled platform of the sanctuary (today's Haram al-Sharif). Around
 * 620 CE it stood largely empty; its walls go back to the time of Herod. Here a
 * rectangle approximates its trapezoid (about 480 × 300 m).
 * Local coordinates: u toward the east, v toward the south, relative to JERUSALEM.
 */
export const PLATFORM = {
  /** 740 m above the sea, drawn at the scale of all heights (relief.ts). */
  y: 105.6,
  yaw: 5 * DEG,
  halfU: 150,
  halfV: 238,
  /** Thickness of the retaining walls (their top is the edge of the platform). */
  wall: 6,
  parapet: 1.1,
} as const;

export function worldToPlatform(x: number, z: number): [number, number] {
  const dx = x - JERUSALEM.x;
  const dz = z - JERUSALEM.z;
  const c = Math.cos(PLATFORM.yaw);
  const s = Math.sin(PLATFORM.yaw);
  return [dx * c - dz * s, dx * s + dz * c];
}

export function platformToWorld(u: number, v: number): [number, number] {
  const c = Math.cos(PLATFORM.yaw);
  const s = Math.sin(PLATFORM.yaw);
  return [JERUSALEM.x + u * c + v * s, JERUSALEM.z - u * s + v * c];
}

/** Signed distance (m) from the platform's edge in platform coordinates; negative inside. */
export function platformDistance(u: number, v: number): number {
  const qx = Math.abs(u) - PLATFORM.halfU;
  const qz = Math.abs(v) - PLATFORM.halfV;
  const ox = Math.max(qx, 0);
  const oz = Math.max(qz, 0);
  return Math.hypot(ox, oz) + Math.min(Math.max(qx, qz), 0);
}

/** The broad ramp that climbs to the platform through its western wall. */
export const RAMP = {
  /** Platform-v of the ramp's centre line. */
  v: -40,
  halfWidth: 7,
  /** Length outside the wall (m). */
  length: 110,
} as const;

/** The rock outcrop near the centre of the platform (platform coordinates). */
export const ROCK = { u: -14, v: -40, rx: 9.5, rz: 7, height: 1.7 } as const;

/** Where the symbolic light comes to rest on the platform (platform coordinates). */
export const LANDING = { u: 4, v: 150 } as const;

/** The explorable area in Jerusalem. */
export const JERUSALEM_AREA = { x: JERUSALEM.x, z: JERUSALEM.z, radius: 520 } as const;

// ---------------------------------------------------------------------------
// The overlook on the way
// ---------------------------------------------------------------------------

/** A knoll east of Tayma: beyond its palms the path of light can be seen passing in the west. */
export const OVERLOOK = (() => {
  const [x, z] = routePoint(6665, 1525);
  return { x, z, radius: 260, top: 62 };
})();

export const OVERLOOK_AREA = { x: OVERLOOK.x, z: OVERLOOK.z, radius: 230 } as const;

// ---------------------------------------------------------------------------
// Detailed terrain patches (finer meshes where visitors walk)
// ---------------------------------------------------------------------------

export interface PatchRect {
  /** Centre. */
  x: number;
  z: number;
  /** Half sizes along x and z. */
  halfX: number;
  halfZ: number;
  /** Size of the mesh's cells relative to the finest. */
  coarse?: number;
}

/** The middle of Yathrib in the scene (see YATHRIB in geography.ts, which a test compares). */
export const YATHRIB_AT_SCENE = { x: -273.5, z: -3285.6 } as const;

export const PATCHES: readonly PatchRect[] = [
  // The town of Makkah, and the mountains and valleys around it as far as the map goes.
  { x: 20, z: 0, halfX: 420, halfZ: 560 },
  { x: -88, z: -80, halfX: 760, halfZ: 1050, coarse: 1.9 },
  { x: YATHRIB_AT_SCENE.x, z: YATHRIB_AT_SCENE.z, halfX: 620, halfZ: 700, coarse: 1.35 },
  { x: JERUSALEM.x, z: JERUSALEM.z, halfX: 820, halfZ: 820 },
  // Its hills, so that the detail does not end at a line.
  { x: JERUSALEM.x, z: JERUSALEM.z, halfX: 1500, halfZ: 1400, coarse: 3 },
  { x: OVERLOOK.x, z: OVERLOOK.z, halfX: 380, halfZ: 380, coarse: 1.3 },
];

/** How far (x, z) lies inside the nearest edge of a detailed patch; negative outside. */
export function patchDepth(x: number, z: number, before = PATCHES.length): number {
  let d = -Infinity;
  for (let i = 0; i < before; i++) {
    const p = PATCHES[i];
    d = Math.max(d, Math.min(p.halfX - Math.abs(x - p.x), p.halfZ - Math.abs(z - p.z)));
  }
  return d;
}

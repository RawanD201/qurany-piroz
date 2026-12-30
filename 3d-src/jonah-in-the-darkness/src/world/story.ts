/**
 * The choreography of every scene, as pure functions of (scene, seconds).
 *
 * Anchored in the Quran: Yunus "fled unto the laden ship" (37:140); lots were
 * drawn and he was among the losers (37:141); the fish swallowed him (37:142);
 * he called out in the darkness(es) (21:87); he was heard and saved (21:88),
 * cast on the bare shore while sick (37:145), and a gourd plant was made to
 * grow over him (37:146); he was sent to a hundred thousand or more, who
 * believed (37:147–148).
 *
 * Everything else — places, paths, distances, timings, the sea, the night and
 * the dawn, and the light that stands for Yunus — is artistic reconstruction.
 * How he left the ship and how he came onto the shore are not described in
 * the Quran, so neither is shown in detail: he is shown leaving the deck for
 * the water, and the arrival on the shore happens behind a fade.
 */
import { CatmullRomCurve3, Vector3 } from 'three';
import { clamp01, easeInOutSine, easeOutCubic, lerp, smoothstep } from '../core/math';
import type { LightPhase, P3, SceneId, ShipPose, StoryState } from '../core/types';
import { JETTY, MOORING, OPEN_SEA, REST, SHORE_X, SHORE_Z, terrainHeight } from './layout';
import { waveHeight } from './ocean/waves';

// ---------------------------------------------------------------------------
// Shared dimensions
// ---------------------------------------------------------------------------

/** The great fish: body from z = -15 (tail) to +15 (head) in its local frame. */
export const WHALE_LENGTH = 30;
export const WHALE_NOSE = 15;
/** Enclosed space within the fish (local frame), an ellipsoid. */
export const CAVITY = { x: 0, y: -0.1, z: 2.0, rx: 1.9, ry: 1.75, rz: 5.2 };
/** Where the light rests inside the fish (local frame). */
export const LIGHT_INSIDE: P3 = { x: 0, y: -0.75, z: 2.0 };
/** Just inside the mouth (local frame). */
export const MOUTH: P3 = { x: 0, y: -0.7, z: 13.2 };
/** Half the height of the light's glow above its base (the light is ~1.7 m tall). */
export const LIGHT_HALF = 0.85;

/** The ship: deck height above the waterline (local frame), and a spot on deck. */
export const DECK_Y = 1.05;
export const DECK_SPOT: P3 = { x: 0.7, y: DECK_Y + LIGHT_HALF, z: -3.2 };
/** Port rail (local +x is port when the bow points along +z). */
export const PORT_RAIL: P3 = { x: 2.9, y: DECK_Y + 1.0, z: -1.2 };
/** Where the light stands at the rail before it leaves the ship, within the bulwark. */
const AT_RAIL: P3 = { x: 2.6, y: DECK_Y + LIGHT_HALF, z: -1.2 };
/** The mast step (where the sailors gather to draw lots). */
export const MAST: P3 = { x: 0, y: DECK_Y, z: 1.4 };

// ---------------------------------------------------------------------------
// Timings (seconds into each scene) — the chapters' events use these.
// ---------------------------------------------------------------------------

export const HARBOR_T = { walkStart: 10, board: 32.5, aboard: 37, depart: 37.8 };
export const SEA_T = { gatherStart: 14, gathered: 22, disperse: 34, toRail: 36, atRail: 44, inWater: 49.5, under: 50 };
export const DEEP_T = { appear: 3, mouthOpen: 23, meet: 28, mouthClosed: 30, settled: 32 };
export const DELIVER_T = { surface: 21, fadeOut: 25.2, released: 27.5, rest: 36, gourdStart: 36, gourdEnd: 58 };
export const SUPPLICATION_T = { hopeStart: 18, hopeFull: 50 };

const SHIP_SPEED = 2.4;
const SEA_START = { x: OPEN_SEA.x, z: OPEN_SEA.z + 70 };
const SEA_YAW = Math.PI; // bow to the north (-z)

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const p3 = (x: number, y: number, z: number): P3 => ({ x, y, z });
const set3 = (o: P3, x: number, y: number, z: number): P3 => {
  o.x = x;
  o.y = y;
  o.z = z;
  return o;
};

/** Rotates a local point by yaw (about y) then translates. Ignores pitch/roll (small). */
function shipLocalToWorld(local: P3, pos: P3, yaw: number, pitch: number, roll: number, out: P3): P3 {
  // Euler YXZ: roll (z), then pitch (x, nose up = negative rotation), then yaw (y).
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  let x = local.x * cr - local.y * sr;
  let y = local.x * sr + local.y * cr;
  let z = local.z;
  const ax = -pitch;
  const cp = Math.cos(ax);
  const sp = Math.sin(ax);
  const y2 = y * cp - z * sp;
  const z2 = y * sp + z * cp;
  y = y2;
  z = z2;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x3 = x * cy + z * sy;
  const z3 = -x * sy + z * cy;
  x = x3;
  return set3(out, pos.x + x, pos.y + y, pos.z + z3);
}

/** Local point of the fish to world (yaw + pitch). */
export function whaleLocalToWorld(local: P3, pos: P3, yaw: number, pitch: number, out: P3): P3 {
  const ax = -pitch;
  const cp = Math.cos(ax);
  const sp = Math.sin(ax);
  const y = local.y * cp - local.z * sp;
  const z = local.y * sp + local.z * cp;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  return set3(out, pos.x + local.x * cy + z * sy, pos.y + y, pos.z - local.x * sy + z * cy);
}

/** World point to the fish's local frame (inverse of whaleLocalToWorld). */
export function worldToWhaleLocal(world: P3, pos: P3, yaw: number, pitch: number, out: P3): P3 {
  const dx = world.x - pos.x;
  const dy = world.y - pos.y;
  const dz = world.z - pos.z;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const lx = dx * cy - dz * sy;
  const lz1 = dx * sy + dz * cy;
  const ax = -pitch;
  const cp = Math.cos(ax);
  const sp = Math.sin(ax);
  return set3(out, lx, dy * cp + lz1 * sp, -dy * sp + lz1 * cp);
}

/** True if a local point lies within the enclosed space (scaled ellipsoid test). */
export function insideCavity(local: P3, margin = 1): boolean {
  const ex = (local.x - CAVITY.x) / (CAVITY.rx * margin);
  const ey = (local.y - CAVITY.y) / (CAVITY.ry * margin);
  const ez = (local.z - CAVITY.z) / (CAVITY.rz * margin);
  return ex * ex + ey * ey + ez * ez <= 1;
}

/** A path for the fish's nose with times at its control points. */
class TimedPath {
  private readonly curve: CatmullRomCurve3;
  private readonly times: number[];
  private readonly tmpP = new Vector3();
  private readonly tmpT = new Vector3();

  constructor(keys: Array<[number, number, number, number]>) {
    this.times = keys.map((k) => k[0]);
    this.curve = new CatmullRomCurve3(
      keys.map((k) => new Vector3(k[1], k[2], k[3])),
      false,
      'centripetal',
    );
  }

  /** Nose position and unit tangent at time t (clamped to the path; extrapolated linearly beyond its ends). */
  at(t: number, pos: P3, tan: P3): void {
    const n = this.times.length;
    let u: number;
    let extra = 0;
    if (t <= this.times[0]) {
      u = 0;
      extra = t - this.times[0];
    } else if (t >= this.times[n - 1]) {
      u = 1;
      extra = t - this.times[n - 1];
    } else {
      let i = 0;
      while (i < n - 2 && t > this.times[i + 1]) i++;
      const f = (t - this.times[i]) / (this.times[i + 1] - this.times[i]);
      u = (i + f) / (n - 1);
    }
    this.curve.getPoint(u, this.tmpP);
    this.curve.getTangent(u, this.tmpT);
    if (extra !== 0) {
      // Keep moving at the speed of the end segment.
      const i = u === 0 ? 0 : n - 2;
      const seg = this.curve.points[i + 1].distanceTo(this.curve.points[i]) / (this.times[i + 1] - this.times[i]);
      this.tmpP.addScaledVector(this.tmpT, extra * seg);
    }
    set3(pos, this.tmpP.x, this.tmpP.y, this.tmpP.z);
    set3(tan, this.tmpT.x, this.tmpT.y, this.tmpT.z);
  }
}

// ---------------------------------------------------------------------------
// The ship
// ---------------------------------------------------------------------------

/** Ship origin at the open sea, t seconds after the "open-sea" scene began. */
export function seaShipXZ(tSea: number): { x: number; z: number } {
  return { x: SEA_START.x, z: SEA_START.z - SHIP_SPEED * tSea };
}

/** Where the ship lies hove to in free exploration. */
export const FREE_SHIP = { x: OPEN_SEA.x + 40, z: OPEN_SEA.z - 60, yaw: Math.PI * 0.92 };

function poseShipInto(s: ShipPose, x: number, z: number, yaw: number, waveT: number, sea: number, response: number): void {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = Math.cos(yaw);
  const rz = -Math.sin(yaw);
  const hb = waveHeight(x + fx * 8, z + fz * 8, waveT, sea);
  const hs = waveHeight(x - fx * 8, z - fz * 8, waveT, sea);
  const hp = waveHeight(x + rx * 2.6, z + rz * 2.6, waveT, sea);
  const hq = waveHeight(x - rx * 2.6, z - rz * 2.6, waveT, sea);
  const hc = waveHeight(x, z, waveT, sea);
  set3(s.pos, x, ((hb + hs + hp + hq) * 0.25 * 0.6 + hc * 0.4) * response, z);
  s.yaw = yaw;
  s.pitch = Math.atan2(hb - hs, 16) * response;
  s.roll = Math.atan2(hp - hq, 5.2) * response * 0.8;
  s.visible = true;
}

function poseShip(st: StoryState, x: number, z: number, yaw: number, waveT: number, sea: number, response: number): void {
  poseShipInto(st.ship, x, z, yaw, waveT, sea, response);
}

/** Scratch pose for evaluating the ship at another moment. */
const otherShip: ShipPose = { visible: false, pos: p3(0, 0, 0), yaw: 0, pitch: 0, roll: 0, lantern: 0, gather: 0, moored: false };

// ---------------------------------------------------------------------------
// The fish's paths
// ---------------------------------------------------------------------------

/** Where the light enters the water (computed from the ship's course). */
function dropPoint(): P3 {
  const out = p3(0, 0, 0);
  const sx = seaShipXZ(SEA_T.atRail);
  // Port side of a ship heading north is west (-x).
  shipLocalToWorld(PORT_RAIL, p3(sx.x, 0, sx.z), SEA_YAW, 0, 0, out);
  out.x -= 1.6;
  return out;
}
export const DROP = dropPoint();
/** Where the fish meets the sinking light (37:142). */
export const MEET: P3 = { x: DROP.x, y: -28.5, z: DROP.z };

const DEEP_PATH = new TimedPath([
  [0, -330, -70, 40],
  [10, -292, -56, 90],
  [20, -246, -40, 132],
  [DEEP_T.meet, MEET.x, MEET.y, MEET.z],
  [38, -150, -44, 205],
  [56, -72, -74, 262],
  [72, -10, -95, 300],
]);

const DELIVER_PATH = new TimedPath([
  [0, 420, -16, 336],
  [10, 515, -8, 322],
  [20, 585, -1.5, 309],
  [25, 604, -0.9, 304],
  [33, 592, -2.8, 266],
  [45, 520, -12, 236],
  [62, 420, -20, 214],
  [80, 300, -30, 200],
]);

/** Straight, level course in the deep for the scenes inside the darkness. */
const DARK_START = { x: -250, y: -55, z: 140 };
const DARK_SPEED = 1.3;

const FREE_WHALE = { x: OPEN_SEA.x, y: -48, z: OPEN_SEA.z, r: 120, speed: 1.5 };

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

export function createStoryState(): StoryState {
  return {
    scene: 'harbor',
    t: 0,
    ship: { visible: false, pos: p3(0, 0, 0), yaw: 0, pitch: 0, roll: 0, lantern: 0, gather: 0, moored: false },
    whale: { visible: false, pos: p3(0, -60, 0), yaw: 0, pitch: 0, mouth: 0, phase: 0, stroke: 0.6, innerGlow: 0 },
    light: { phase: 'hidden', intensity: 0, pos: p3(0, 0, 0), local: null, motes: 0, warmth: 0.6 },
    gourd: 0,
    hope: 0,
    townLights: 0,
    sea: 0.5,
    subLight: { pos: p3(0, 0, 0), strength: 0 },
    bubbles: 0,
  };
}

/** Default sea amplitude of each scene. */
export function seaScale(scene: SceneId): number {
  switch (scene) {
    case 'harbor':
      return 0.32;
    case 'open-sea':
    case 'the-deep':
    case 'darkness':
    case 'supplication':
      return 1;
    case 'free-night':
      return 0.85;
    case 'deliverance':
      return 0.24;
    default:
      return 0.2;
  }
}

const nose = p3(0, 0, 0);
const tan = p3(0, 0, 0);
const tmp = p3(0, 0, 0);

function setWhaleFromNose(st: StoryState, n: P3, d: P3, t: number, strokeRate: number): void {
  const w = st.whale;
  set3(w.pos, n.x - d.x * WHALE_NOSE, n.y - d.y * WHALE_NOSE, n.z - d.z * WHALE_NOSE);
  w.yaw = Math.atan2(d.x, d.z);
  w.pitch = Math.asin(Math.max(-1, Math.min(1, d.y)));
  w.phase = t * Math.PI * 2 * strokeRate;
  w.visible = true;
}

function setLight(st: StoryState, phase: LightPhase, intensity: number, x: number, y: number, z: number): void {
  const l = st.light;
  l.phase = phase;
  l.intensity = intensity;
  l.local = null;
  set3(l.pos, x, y, z);
}

function setLightInside(st: StoryState, intensity: number, local: P3): void {
  const l = st.light;
  const w = st.whale;
  l.phase = 'inside';
  l.intensity = intensity;
  l.local = l.local ?? p3(0, 0, 0);
  set3(l.local, local.x, local.y, local.z);
  whaleLocalToWorld(local, w.pos, w.yaw, w.pitch, l.pos);
}

/**
 * Evaluates the story at `t` seconds into `scene`. `waveT` is the clock of the
 * waves (they keep moving even when a scene is paused at its end).
 */
export function evaluateStory(scene: SceneId, t: number, waveT: number, st: StoryState = createStoryState()): StoryState {
  st.scene = scene;
  st.t = t;
  st.sea = seaScale(scene);
  st.ship.visible = false;
  st.ship.gather = 0;
  st.ship.moored = false;
  st.ship.lantern = 0;
  st.whale.visible = false;
  st.whale.mouth = 0;
  st.whale.innerGlow = 0;
  st.whale.stroke = 0.6;
  st.light.motes = 0;
  st.light.warmth = 0.6;
  st.light.local = null;
  st.gourd = 0;
  st.hope = 0;
  st.townLights = 0;
  st.subLight.strength = 0;
  st.bubbles = 0;
  setLight(st, 'hidden', 0, 0, -1000, 0);

  switch (scene) {
    case 'harbor':
      harbor(st, t, waveT);
      break;
    case 'open-sea':
      openSea(st, t, waveT);
      break;
    case 'the-deep':
      theDeep(st, t, waveT);
      break;
    case 'darkness':
      darkness(st, t, 0.55);
      break;
    case 'supplication':
      supplication(st, t);
      break;
    case 'deliverance':
      deliverance(st, t);
      break;
    case 'shore':
      shore(st);
      break;
    case 'free-night':
      freeNight(st, t, waveT);
      break;
    case 'free-dawn':
      shore(st);
      st.townLights = 0.15;
      break;
  }
  return st;
}

/** Where he leaves the jetty, between two of its posts. */
const BOARDING_X = JETTY.x1 + 2.5;
/** The way on board, in the frame of the moored ship: over the rail beside the shelter, forward along the side and round the cargo to its place. */
const BOARDING = new CatmullRomCurve3(
  [
    [JETTY.z - MOORING.z, JETTY.deck + LIGHT_HALF, MOORING.x - BOARDING_X],
    [-4.6, JETTY.deck + LIGHT_HALF + 0.3, -7.8],
    [-2.6, 3.3, -7],
    [-2.05, 2.5, -6.2],
    [-2.25, DECK_SPOT.y, -5.2],
    [-2.3, DECK_SPOT.y, -3.1],
    [-1.4, DECK_SPOT.y, -2.45],
    [0.3, DECK_SPOT.y, -2.45],
    [DECK_SPOT.x, DECK_SPOT.y, DECK_SPOT.z],
  ].map(([x, y, z]) => new Vector3(x, y, z)),
  false,
  'centripetal',
);
const boardingAt = new Vector3();

function harbor(st: StoryState, t: number, waveT: number): void {
  st.townLights = 1;
  // The ship lies at the jetty, then leaves for the open sea (to the west).
  const T = HARBOR_T;
  const dt = Math.max(0, t - T.depart);
  // Accelerates to 2.2 m/s over ~9 s.
  const dist = dt < 9 ? 0.5 * (2.2 / 9) * dt * dt : 0.5 * 2.2 * 9 + 2.2 * (dt - 9);
  const x = MOORING.x - dist;
  const z = MOORING.z - dist * 0.12;
  poseShip(st, x, z, MOORING.yaw - Math.min(0.12, dist * 0.002), waveT, st.sea, dt > 0 ? 0.85 : 0.5);
  st.ship.moored = t < T.depart;
  st.ship.lantern = 1;

  // The light hurries along the jetty ("he fled", 37:140) and boards the ship.
  const deckY = JETTY.deck + LIGHT_HALF;
  if (t < T.walkStart) {
    setLight(st, 'ashore', 0.85, JETTY.x0 + 4, deckY, JETTY.z);
  } else if (t < T.board) {
    const u = easeInOutSine((t - T.walkStart) / (T.board - T.walkStart));
    setLight(st, 'ashore', 0.85, lerp(JETTY.x0 + 4, BOARDING_X, u), deckY, JETTY.z + Math.sin(u * Math.PI) * 0.2);
  } else if (t < T.aboard) {
    const u = easeInOutSine((t - T.board) / (T.aboard - T.board));
    BOARDING.getPoint(u, boardingAt);
    boardingAt.y = Math.max(boardingAt.y, DECK_SPOT.y);
    shipLocalToWorld(boardingAt, st.ship.pos, st.ship.yaw, st.ship.pitch, st.ship.roll, tmp);
    // From the still jetty onto the ship on the swell.
    const on = smoothstep(0, 0.25, u);
    setLight(st, 'aboard', 0.85, tmp.x, lerp(boardingAt.y, tmp.y, on), tmp.z);
  } else {
    shipLocalToWorld(DECK_SPOT, st.ship.pos, st.ship.yaw, st.ship.pitch, st.ship.roll, tmp);
    setLight(st, 'aboard', 0.85, tmp.x, tmp.y, tmp.z);
  }
}

function openSea(st: StoryState, t: number, waveT: number): void {
  const T = SEA_T;
  const xz = seaShipXZ(t);
  poseShip(st, xz.x, xz.z, SEA_YAW, waveT, st.sea, 0.85);
  st.ship.lantern = 1;
  st.ship.gather = smoothstep(T.gatherStart, T.gathered, t) * (1 - smoothstep(T.disperse, T.disperse + 6, t));
  const sh = st.ship;
  if (t < T.toRail) {
    shipLocalToWorld(DECK_SPOT, sh.pos, sh.yaw, sh.pitch, sh.roll, tmp);
    setLight(st, 'aboard', 0.85, tmp.x, tmp.y, tmp.z);
  } else if (t < T.atRail) {
    const u = easeInOutSine((t - T.toRail) / (T.atRail - T.toRail));
    const local = p3(lerp(DECK_SPOT.x, AT_RAIL.x, u), lerp(DECK_SPOT.y, AT_RAIL.y, u), lerp(DECK_SPOT.z, AT_RAIL.z, u));
    shipLocalToWorld(local, sh.pos, sh.yaw, sh.pitch, sh.roll, tmp);
    setLight(st, 'aboard', 0.8, tmp.x, tmp.y, tmp.z);
  } else if (t < T.inWater) {
    // Leaves the deck for the water, over the rail (how is not described; the scene stays at a distance).
    const u = (t - T.atRail) / (T.inWater - T.atRail);
    // Start exactly where the light was at the rail (the ship's pose at that moment).
    const railWorld = p3(0, 0, 0);
    const xz0 = seaShipXZ(T.atRail);
    poseShipInto(otherShip, xz0.x, xz0.z, SEA_YAW, waveT - (t - T.atRail), st.sea, 0.85);
    shipLocalToWorld(AT_RAIL, otherShip.pos, otherShip.yaw, otherShip.pitch, otherShip.roll, railWorld);
    const e = easeInOutSine(u);
    const surf = waveHeight(DROP.x, DROP.z, waveT, st.sea);
    setLight(st, 'falling', 0.8, lerp(railWorld.x, DROP.x, e), lerp(railWorld.y, surf - 0.2, e * e) + Math.sin(u * Math.PI) * 1.65, lerp(railWorld.z, DROP.z, e));
  } else {
    const dt = t - T.inWater;
    const y = -0.2 - 0.42 * dt - 0.02 * dt * dt;
    setLight(st, 'sinking', 0.8, DROP.x, y, DROP.z);
    st.subLight.strength = Math.exp(y / 3.5);
    set3(st.subLight.pos, DROP.x, y, DROP.z);
    st.bubbles = 1 - smoothstep(T.inWater, T.inWater + 11, t);
  }
}

function theDeep(st: StoryState, t: number, waveT: number): void {
  const T = DEEP_T;
  // The ship sails on to the north, out of the scene.
  const xz = seaShipXZ(62 + t);
  poseShip(st, xz.x, xz.z, SEA_YAW, waveT, st.sea, 0.85);
  st.ship.lantern = 1;
  st.bubbles = 0.7 * (1 - smoothstep(0, 10, t));

  DEEP_PATH.at(t, nose, tan);
  setWhaleFromNose(st, nose, tan, t, 0.2);
  st.whale.stroke = 0.75;
  st.whale.mouth = smoothstep(T.mouthOpen, T.meet - 0.6, t) * (1 - smoothstep(T.meet + 0.2, T.mouthClosed, t));
  st.whale.visible = t > T.appear - 3;

  if (t < T.meet) {
    // Sinking slowly through the dark water; in the last moment drawn into the mouth.
    const u = t / T.meet;
    const y = lerp(-5, MEET.y, easeOutCubic(u) * 0.35 + u * 0.65);
    const sway = Math.sin(u * Math.PI) * 0.7;
    let x = DROP.x + sway;
    let yy = y;
    let z = DROP.z + sway * 0.4;
    const pull = smoothstep(T.meet - 1.6, T.meet, t);
    if (pull > 0) {
      const w = st.whale;
      whaleLocalToWorld(MOUTH, w.pos, w.yaw, w.pitch, tmp);
      x = lerp(x, tmp.x, pull);
      yy = lerp(yy, tmp.y, pull);
      z = lerp(z, tmp.z, pull);
    }
    setLight(st, 'sinking', lerp(0.8, 0.62, u), x, yy, z);
  } else {
    // Inside: carried from the mouth to the enclosed space.
    const u = smoothstep(T.meet, T.settled, t);
    const local = p3(0, lerp(MOUTH.y, LIGHT_INSIDE.y, u), lerp(MOUTH.z, LIGHT_INSIDE.z, u));
    setLightInside(st, 0.55, local);
    st.whale.innerGlow = 0.5 * smoothstep(T.meet + 0.5, T.settled + 2, t);
  }
}

function darkCourse(st: StoryState, t: number): void {
  set3(nose, DARK_START.x, DARK_START.y, DARK_START.z - DARK_SPEED * t);
  set3(tan, 0, 0, -1);
  setWhaleFromNose(st, nose, tan, t, 0.12);
  st.whale.stroke = 0.45;
}

function darkness(st: StoryState, t: number, glow: number): void {
  darkCourse(st, t);
  st.whale.innerGlow = glow;
  setLightInside(st, 0.5, LIGHT_INSIDE);
  st.light.warmth = 0.45;
}

function supplication(st: StoryState, t: number): void {
  darkCourse(st, t);
  const hope = smoothstep(SUPPLICATION_T.hopeStart, SUPPLICATION_T.hopeFull, t);
  st.hope = hope;
  st.whale.innerGlow = 0.45 + 0.4 * hope;
  setLightInside(st, 0.3 + 0.55 * hope, LIGHT_INSIDE);
  st.light.warmth = 0.35 + 0.65 * hope;
  st.light.motes = hope;
}

/** The waterline where the light comes onto the shore, and where it rests. */
const WASH = { x: SHORE_X - 1.5, z: SHORE_Z + 2.5 };

function deliverance(st: StoryState, t: number): void {
  const T = DELIVER_T;
  st.townLights = 0.3;
  st.hope = 1;
  DELIVER_PATH.at(t, nose, tan);
  setWhaleFromNose(st, nose, tan, t, 0.18);
  st.whale.stroke = t < T.surface ? 0.7 : 0.5;
  st.whale.visible = t < 66;
  if (t < T.fadeOut + 1.2) {
    st.whale.innerGlow = 0.8;
    setLightInside(st, 1.0, LIGHT_INSIDE);
    st.light.warmth = 1;
  } else if (t < T.released) {
    setLight(st, 'hidden', 0, WASH.x, -50, WASH.z);
  } else {
    // On the bare shore "while he was sick" (37:145): low and subdued, then steadier.
    const u = smoothstep(T.released, T.rest, t);
    const x = lerp(WASH.x, REST.x, u);
    const z = lerp(WASH.z, REST.z, u);
    const ground = Math.max(terrainHeight(x, z), 0.05);
    const fadeIn = smoothstep(T.released, T.released + 2.5, t);
    const intensity = (0.5 + 0.25 * smoothstep(T.rest, 62, t)) * fadeIn;
    setLight(st, t < T.rest ? 'released' : 'resting', intensity, x, ground + LIGHT_HALF * 0.55, z);
    st.light.warmth = 1;
    st.light.motes = 0.25 * smoothstep(T.rest, 62, t);
  }
  st.gourd = smoothstep(T.gourdStart, T.gourdEnd, t);
}

function shore(st: StoryState): void {
  st.gourd = 1;
  st.hope = 1;
  const ground = Math.max(terrainHeight(REST.x, REST.z), 0.05);
  setLight(st, 'resting', 0.8, REST.x, ground + LIGHT_HALF * 0.55, REST.z);
  st.light.warmth = 1;
  st.light.motes = 0.3;
}

function freeNight(st: StoryState, t: number, waveT: number): void {
  st.townLights = 1;
  poseShip(st, FREE_SHIP.x, FREE_SHIP.z, FREE_SHIP.yaw, waveT, st.sea, 0.85);
  st.ship.lantern = 1;
  const W = FREE_WHALE;
  const a = (t * W.speed) / W.r;
  set3(nose, W.x + Math.cos(a) * W.r, W.y + Math.sin(a * 2.3) * 6, W.z + Math.sin(a) * W.r);
  const dy = (Math.cos(a * 2.3) * 6 * 2.3) / W.r;
  const len = Math.hypot(1, dy);
  set3(tan, -Math.sin(a) / len, dy / len, Math.cos(a) / len);
  // Its stroke goes on while it waits for a visitor.
  setWhaleFromNose(st, nose, tan, waveT, 0.16);
  st.whale.innerGlow = 0.5;
  setLightInside(st, 0.6, LIGHT_INSIDE);
  st.light.warmth = 0.7;
  st.light.motes = 0.3;
}

/** Ship-local point to world for the current pose (exported for the renderer and tests). */
export function shipPoint(st: StoryState, local: P3, out: P3): P3 {
  const s = st.ship;
  return shipLocalToWorld(local, s.pos, s.yaw, s.pitch, s.roll, out);
}

/** Fraction 0..1 of how far a scene's key moment has progressed (used by tests and audio). */
export const progress01 = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a));

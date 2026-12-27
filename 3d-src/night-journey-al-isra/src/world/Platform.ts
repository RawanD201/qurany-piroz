/**
 * The sanctuary platform around 620 CE: retaining walls of very large dressed
 * stones (they go back to the time of Herod), the ramp with its arched gateway,
 * and the broad open surface that stood largely empty and in ruins: broken walls,
 * fallen columns, heaps of rubble, weeds, and the rock near its centre. No mosque
 * building stood there yet. ARTISTIC RECONSTRUCTION.
 */
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Matrix4, Vector3 } from 'three';
import { box, mud, paint, placed } from '../build/kit';
import type { Obstacle, QualityProfile } from '../core/types';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { LANDING, PLATFORM as P, RAMP, ROCK, platformToWorld } from './layout';
import { terrainHeight } from './terrainHeight';
import { arch, drum, frameAt } from './town/monuments';
import type { PieceCollector } from './town/pieces';

const rough = new SimplexNoise2D(4242);
const hex = (h: number): Color => new Color().setHex(h);
const ASHLAR = hex(0xb8aa8e);
const WARM = hex(0xc4b698);
const RUBBLE = [0xa39882, 0xb0a48b, 0x948a76, 0xbbae95].map(hex);

/** Stretches the surface coordinates: courses twice as high as in ordinary walls. */
function large(g: BufferGeometry, k = 0.48): BufferGeometry {
  const uv = g.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k);
  return g;
}

/** Lowest ground between two points of the plan. */
function lowest(u0: number, v0: number, u1: number, v1: number): number {
  let m = Infinity;
  for (let k = 0; k <= 8; k++) m = Math.min(m, terrainHeight(...platformToWorld(u0 + ((u1 - u0) * k) / 8, v0 + ((v1 - v0) * k) / 8)));
  return m;
}

interface Side {
  from: readonly [number, number];
  to: readonly [number, number];
  /** Outward direction in the plan. */
  out: readonly [number, number];
}

export function buildPlatform(out: PieceCollector, quality: QualityProfile, obstacles: Obstacle[]): void {
  const rng = mulberry32(919);
  const { halfU: hu, halfV: hv, wall: t } = P;
  const r0 = RAMP.v - RAMP.halfWidth;
  const r1 = RAMP.v + RAMP.halfWidth;
  const pick = (): Color => RUBBLE[Math.floor(rng() * RUBBLE.length)].clone().multiplyScalar(0.88 + rng() * 0.24);

  // ------------------------------------------------------------ retaining walls
  const sides: Side[] = [
    { from: [-hu, -hv - t], to: [-hu, r0], out: [-1, 0] },
    { from: [-hu, r1], to: [-hu, hv + t], out: [-1, 0] },
    { from: [hu, -hv - t], to: [hu, hv + t], out: [1, 0] },
    { from: [-hu, -hv], to: [hu, -hv], out: [0, -1] },
    { from: [-hu, hv], to: [hu, hv], out: [0, 1] },
  ];
  for (const s of sides) {
    const [du, dv] = [s.to[0] - s.from[0], s.to[1] - s.from[1]];
    const len = Math.hypot(du, dv);
    const n = Math.max(1, Math.round(len / 26));
    const yaw = P.yaw + Math.atan2(-dv, du);
    for (let k = 0; k < n; k++) {
      const [a, b] = [k / n, (k + 1) / n];
      const cu = s.from[0] + (du * (a + b)) / 2;
      const cv = s.from[1] + (dv * (a + b)) / 2;
      const [x, z] = platformToWorld(cu + (s.out[0] * t) / 2, cv + (s.out[1] * t) / 2);
      const reach = t + 1.5;
      const low = lowest(s.from[0] + du * a + s.out[0] * reach, s.from[1] + dv * a + s.out[1] * reach, s.from[0] + du * b + s.out[0] * reach, s.from[1] + dv * b + s.out[1] * reach);
      out.at(x, z, low);
      const h = P.y + 0.03 - low + 5;
      out.add('masonry', large(mud({ w: len / n + 0.02, d: t, radius: 0.02, wobble: 0, step: 13, rings: [[0, 0], [0, h]] }, x, low - 5, z, yaw, ASHLAR.clone().multiplyScalar(0.95 + rng() * 0.04))));
      // What is left of the parapet: higher and lower, with gaps.
      let p = -len / n / 2;
      const [ox, oz] = [(s.out[0] * t) / 2, (s.out[1] * t) / 2];
      const off = t / 2 - 0.85;
      while (p < len / n / 2 - 1) {
        const w = Math.min(2.4 + rng() * 5, len / n / 2 - p);
        const stands = rng();
        if (stands > 0.24) {
          const mid = p + w / 2;
          const [bx, bz] = platformToWorld(cu + ox + (du / len) * mid + s.out[0] * off, cv + oz + (dv / len) * mid + s.out[1] * off);
          const ph = stands < 0.5 ? 0.8 : 1.5;
          brokenWall(out, bx, bz, yaw, w, 0.95, ph, WARM.clone().multiplyScalar(0.86 + rng() * 0.16), rng);
        }
        p += w;
      }
    }
  }

  // --------------------------------------------------------- the ramp and its gate
  for (const side of [-1, 1]) {
    const segs = 14;
    for (let k = 0; k < segs; k++) {
      const ua = -hu - t - RAMP.length + (k * RAMP.length) / segs;
      const w = RAMP.length / segs;
      const [x, z] = platformToWorld(ua + w / 2, RAMP.v + side * (RAMP.halfWidth + 0.75));
      const inner = Math.max(
        terrainHeight(...platformToWorld(ua, RAMP.v + side * RAMP.halfWidth)),
        terrainHeight(...platformToWorld(ua + w, RAMP.v + side * RAMP.halfWidth)),
      );
      const low = lowest(ua, RAMP.v + side * (RAMP.halfWidth + 3), ua + w, RAMP.v + side * (RAMP.halfWidth + 3));
      const base = Math.min(low, inner) - 3;
      const top = inner + 0.75 + rng() * 0.3;
      out.at(x, z, base + 3);
      out.add('masonry', large(mud({ w: w + 0.03, d: 1.5, radius: 0.04, wobble: 0.01, step: 4, ragged: 0.12, rings: [[0, 0], [0.05, top - base - 0.08], [0.12, top - base]] }, x, base, z, P.yaw, WARM.clone().multiplyScalar(0.86 + rng() * 0.12)), 0.7));
    }
  }
  {
    const [gx, gz] = platformToWorld(-hu - t / 2, RAMP.v);
    out.at(gx, gz, P.y);
    const yaw = P.yaw + Math.PI / 2;
    const f = frameAt(gx, gz, yaw);
    const span = 4.1;
    for (const s of [-1, 1]) {
      const [px, pz] = f.at(s * (span + 2.1), 0);
      const h = s > 0 ? 9.4 : 7.6;
      out.add('masonry', large(mud({ w: 4.2, d: t + 0.6, radius: 0.05, wobble: 0.015, ragged: 0.1, step: 2, rings: [[0, 0], [0, h - 0.1], [0.06, h]] }, px, P.y - 3, pz, yaw, WARM), 0.75));
      const [ix, iz] = f.at(s * (span + 0.05), 0);
      out.add('masonry', box(0.5, 0.35, t + 0.9, ix, P.y + 3.1, iz, yaw, hex(0xcfc3aa)));
    }
    arch(out, f, span, P.y + 3.4, t * 0.62, 0.95, hex(0xc9bc9f));
    // Fallen stones of its upper part beside it.
    for (let i = 0; i < 12; i++) {
      const [x, z] = f.at((rng() < 0.5 ? -1 : 1) * (6 + rng() * 6), t / 2 + 1.5 + rng() * 7);
      stone(out, x, z, 0.5 + rng() * 0.6, rng, pick());
    }
  }

  // ------------------------------------------------------- ruins on the platform
  const clear = (u: number, v: number, r: number): boolean =>
    Math.hypot(u - ROCK.u, v - ROCK.v) > 24 + r && Math.hypot(u - LANDING.u, v - LANDING.v) > 24 + r && Math.hypot(u + 20, v - 212) > 16 + r && !(Math.abs(v - RAMP.v) < 10 + r && u < -hu + 46);
  const spot = (r: number): [number, number] | null => {
    for (let i = 0; i < 20; i++) {
      // Most of it lies along the edges, where colonnades and halls had stood.
      const edge = rng() < 0.62;
      const u = edge && rng() < 0.6 ? (rng() < 0.5 ? -1 : 1) * (hu - 10 - rng() * 26) : (rng() * 2 - 1) * (hu - 14);
      const v = edge && Math.abs(u) < hu - 40 ? (rng() < 0.45 ? -1 : 1) * (hv - 10 - rng() * 34) : (rng() * 2 - 1) * (hv - 14);
      if (clear(u, v, r)) return [u, v];
    }
    return null;
  };
  const much = 0.45 + 0.55 * quality.density;
  // What is left of one row, beyond the place where the light comes to rest.
  [5.4, 1.1, 4.7, 5.6, 0, 1.9].forEach((tall, i) => {
    const [x, z] = platformToWorld(LANDING.u + 17 + i * 0.4, LANDING.v + 9 - i * 5.6);
    column(out, x, z, rng, obstacles, tall);
  });

  // Rows of column stumps, some still standing higher, with their drums beside them.
  for (const [u0, v0, du, dv, n] of [[-128, -206, 0, 7.4, 19], [-116, -206, 0, 7.4, 12], [-96, 216, 7.6, 0, 24], [-96, 206, 7.6, 0, 11], [126, -120, 0, 7.4, 36], [30, -214, 7.6, 0, 11]] as const) {
    for (let i = 0; i < n; i++) {
      if (rng() < 0.3) continue;
      const u = u0 + du * i;
      const v = v0 + dv * i;
      if (!clear(u, v, 2)) continue;
      const [x, z] = platformToWorld(u, v);
      out.at(x, z, P.y);
      column(out, x, z, rng, obstacles);
    }
  }
  for (let k = 0; k < 96 * much; k++) {
    const at = spot(7);
    if (!at) continue;
    const [x, z] = platformToWorld(...at);
    out.at(x, z, P.y);
    if (rng() < 0.62) {
      // A heap: small stones thick in the middle, larger ones around.
      const r = 1.6 + Math.pow(rng(), 1.6) * 5.6;
      const n = Math.round((8 + r * 9) * much);
      out.add('stone', heapOf(x, z, r, 0.3 + r * 0.13, pick()));
      for (let i = 0; i < n; i++) {
        const a = rng() * Math.PI * 2;
        const d = Math.sqrt(rng()) * r * 1.25;
        stone(out, x + Math.cos(a) * d, z + Math.sin(a) * d, (0.22 + rng() * 0.5) * (d < r * 0.5 ? 0.8 : 1), rng, pick(), Math.max(0, 1 - (d * d) / (r * r)) * (0.2 + r * 0.1));
      }
      obstacles.push({ kind: 'circle', x, z, r: r * 0.9 });
    } else {
      // The corner of a building, broken off at different heights.
      const yaw = P.yaw + (rng() < 0.5 ? 0 : Math.PI / 2) + (rng() - 0.5) * 0.1;
      const w = 4 + rng() * 11;
      const h = 0.9 + Math.pow(rng(), 1.8) * 5.2;
      const col = pick();
      brokenWall(out, x, z, yaw, w, 0.95, h, col, rng);
      obstacles.push({ kind: 'box', x, z, halfX: w / 2 + 0.2, halfZ: 0.75, yaw });
      if (rng() < 0.6) {
        const w2 = 2 + rng() * 4;
        const h2 = h * (0.4 + rng() * 0.5);
        const f = frameAt(x, z, yaw);
        const [x2, z2] = f.at(w / 2 - 0.48, w2 / 2 + 0.3);
        brokenWall(out, x2, z2, yaw + Math.PI / 2, w2, 0.95, h2, col, rng);
        obstacles.push({ kind: 'box', x: x2, z: z2, halfX: 0.75, halfZ: w2 / 2 + 0.2, yaw });
      }
      for (let i = 0; i < 5; i++) stone(out, x + (rng() - 0.5) * w, z + (rng() - 0.5) * 4, 0.25 + rng() * 0.4, rng, pick());
    }
  }
  // Single blocks lying about.
  for (let k = 0; k < 170 * much; k++) {
    const at = spot(1);
    if (!at) continue;
    const [x, z] = platformToWorld(...at);
    out.at(x, z, P.y);
    stone(out, x, z, 0.25 + rng() * 0.55, rng, pick());
  }

  // ------------------------------------------------------------------- the rock
  const [rx, rz] = platformToWorld(ROCK.u, ROCK.v);
  out.at(rx, rz, P.y);
  out.add('stone', rockGeometry(quality.level === 'low' ? 0.6 : 1));
  obstacles.push({ kind: 'circle', x: rx, z: rz, r: Math.max(ROCK.rx, ROCK.rz) + 0.4 });
}

/** A stretch of wall broken off in steps, course by course; it falls away toward one end. */
function brokenWall(out: PieceCollector, x: number, z: number, yaw: number, w: number, d: number, high: number, col: Color, rng: () => number): void {
  const COURSE = 0.52;
  const n = Math.max(2, Math.round(w / 0.85));
  const lean = rng() < 0.5 ? -1 : 1;
  const phase = rng() * 50;
  const f = frameAt(x, z, yaw);
  let from = 0;
  let last = -1;
  const flush = (to: number): void => {
    if (last > 0 && to > from) {
      const [bx, bz] = f.at(((from + to) / 2 / n - 0.5) * w, 0);
      out.add('masonry', box(((to - from) / n) * w, last * COURSE + 0.3, d, bx, P.y - 0.3, bz, yaw, col));
    }
    from = to;
  };
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const k = 0.5 + lean * (t - 0.5);
    const h = high * (0.25 + 0.75 * k) * (0.8 + 0.45 * rough.noise(i * 0.55 + phase, 3));
    const courses = Math.max(0, Math.round(h / COURSE));
    if (courses !== last) flush(i);
    last = courses;
  }
  flush(n);
}

const m4 = new Matrix4();
const turn = new Matrix4();
const axis = new Vector3();

/** A tumbled block, half sunk in the ground. */
function stone(out: PieceCollector, x: number, z: number, s: number, rng: () => number, col: Color, lift = 0): void {
  const g = mud({ w: s * (1.1 + rng() * 0.9), d: s * (0.8 + rng() * 0.5), radius: s * 0.12, wobble: s * 0.09, step: 9, rings: [[0.02, -s * 0.4], [0, s * 0.25], [s * 0.1, s * 0.42]] }, 0, 0, 0, 0, col);
  axis.set(rng() - 0.5, rng() * 0.4, rng() - 0.5).normalize();
  m4.makeRotationAxis(axis, (rng() - 0.5) * 0.7).premultiply(turn.makeRotationY(rng() * Math.PI));
  m4.setPosition(x, P.y + lift + s * 0.16, z);
  out.add('stone', placed(g, m4));
}

function heapOf(x: number, z: number, r: number, h: number, col: Color): BufferGeometry {
  const [nr, na] = [8, 22];
  const pos: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= nr; i++) {
    const k = i / nr;
    for (let j = 0; j < na; j++) {
      const a = (j / na) * Math.PI * 2;
      const rr = r * 1.15 * k * (1 + 0.22 * rough.noise(Math.cos(a) * 1.4 + x, Math.sin(a) * 1.4 + z));
      const y = i === nr ? -0.15 : h * (1 - k * k) * (1 - 0.35 * k) * (0.8 + 0.5 * rough.noise(x + rr * 0.8 * Math.cos(a), z + rr * 0.8 * Math.sin(a))) + 0.09 * (1 - k) * rough.noise(x * 3 + rr * 2.6 * Math.cos(a), z * 3 + rr * 2.6 * Math.sin(a));
      pos.push(x + Math.cos(a) * rr, P.y + y, z + Math.sin(a) * rr);
    }
  }
  for (let i = 0; i < nr; i++) {
    for (let j = 0; j < na; j++) {
      const [a, b] = [i * na + j, i * na + ((j + 1) % na)];
      index.push(a, b, a + na, b, b + na, a + na);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return paint(g, col.clone().multiplyScalar(0.82));
}

/** The stump of a column on its base; its drums and capital may lie beside it. */
function column(out: PieceCollector, x: number, z: number, rng: () => number, obstacles: Obstacle[], tall?: number): void {
  const col = hex(0xc6baa1).multiplyScalar(0.88 + rng() * 0.16);
  const r = 0.42;
  out.add('stone', box(1.25, 0.34, 1.25, x, P.y - 0.08, z, P.yaw + (rng() - 0.5) * 0.06, col));
  out.add('stone', drum(x, P.y + 0.24, P.y + 0.42, z, r + 0.14, r + 0.06, 14, col));
  const h = tall ?? (rng() < 0.2 ? 3.6 + rng() * 1.4 : rng() < 0.55 ? 0.6 + rng() * 1.6 : 0);
  if (h > 0) {
    out.add('stone', drum(x, P.y + 0.4, P.y + 0.4 + h, z, r, r - 0.03, 14, col));
    const lid = new CylinderGeometry(r - 0.03, r - 0.03, 0.02, 14);
    lid.translate(x, P.y + 0.4 + h, z);
    out.add('stone', paint(lid, col.clone().multiplyScalar(0.9)));
    if (h > 3) out.add('stone', box(1.08, 0.5, 1.08, x, P.y + 0.38 + h, z, P.yaw, col));
  }
  obstacles.push({ kind: 'circle', x, z, r: 0.8 });
  if (rng() < 0.62) {
    const a = rng() * Math.PI * 2;
    let along = 1.6;
    const n = 1 + Math.floor(rng() * 3);
    for (let i = 0; i < n; i++) {
      const len = 1 + rng() * 1.5;
      const g = new CylinderGeometry(r - 0.02, r, len, 14, 1);
      paint(g, col.clone().multiplyScalar(0.86 + rng() * 0.2));
      const bend = a + (rng() - 0.5) * 0.5;
      m4.makeRotationZ(Math.PI / 2).premultiply(turn.makeRotationY(-bend));
      m4.setPosition(x + Math.cos(bend) * (along + len / 2), P.y + r - 0.1, z + Math.sin(bend) * (along + len / 2));
      out.add('stone', placed(g, m4));
      along += len + 0.15 + rng() * 0.9;
    }
    obstacles.push({ kind: 'circle', x: x + Math.cos(a) * (along / 2 + 0.6), z: z + Math.sin(a) * (along / 2 + 0.6), r: along / 2 - 0.4 });
  }
}

/** Bare limestone rising from the platform: a low back, stepped and split. */
function rockGeometry(detail: number): BufferGeometry {
  const rings = Math.round(22 * detail);
  const seg = Math.round(88 * detail);
  const pos: number[] = [];
  const index: number[] = [];
  const e = (v: number, a: number, b: number): number => smoothstep(a, b, v);
  for (let i = 0; i <= rings; i++) {
    const k = i / rings;
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2;
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      const wob = 1 + 0.13 * rough.noise(ca * 1.6, sa * 1.6) + 0.05 * rough.noise(ca * 5, sa * 5);
      const pu = ca * ROCK.rx * k * wob;
      const pv = sa * ROCK.rz * k * wob;
      // Higher and steeper on the west, sloping down to the east.
      let h = Math.pow(1 - Math.pow(k, 3.2), 0.6) * (0.78 - 0.26 * (pu / ROCK.rx));
      const step = 0.17;
      const q = h / step + 0.4 * rough.noise(pu * 0.35, pv * 0.35);
      h = step * (Math.floor(q) + e(q - Math.floor(q), 0.55, 1)) * 0.75 + h * 0.25;
      h += 0.05 * rough.noise(pu * 0.9, pv * 0.9) + 0.02 * rough.noise(pu * 3, pv * 3);
      h -= 0.16 * Math.exp(-Math.pow((pu * 0.8 + pv * 0.35 + 0.8 * rough.noise(pv * 0.3, 2) - 1.4) / 0.16, 2)) * (1 - k);
      const [x, z] = platformToWorld(ROCK.u + pu, ROCK.v + pv);
      pos.push(x, P.y + (i === rings ? -0.3 : Math.max(0.02, clamp01(h) * ROCK.height * 1.25)), z);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < seg; j++) {
      const [a, b] = [i * seg + j, i * seg + ((j + 1) % seg)];
      index.push(a, b, a + seg, b, b + seg, a + seg);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return paint(g, hex(0xb3a790));
}

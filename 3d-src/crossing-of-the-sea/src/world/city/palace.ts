/**
 * The palace of Pharaoh: a gate between two towers, a court with colonnades, a
 * great hall, dwellings with roof terraces, storerooms, a garden with a pool,
 * and the quay on the river. ARTISTIC (see plan.ts); no idols, no inscriptions.
 */
import { BoxGeometry, type BufferGeometry, Color, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2 } from 'three';
import { awning, blockRings, box, jar, mud, paint, pole } from '../../build/kit';
import { createRng } from '../../core/noise';
import type { QualityLevel } from '../../core/types';
import { PLAIN_Y, RIVER_Y } from '../layout';
import type { PieceCollector } from './pieces';
import { AVENUE_HALF, AVENUE_Y, AXIS_X, COURT, FLOOR_Y, HALL, POOL, PRECINCT, QUAY, QUAY_Y } from './plan';

const hex = (h: number): Color => new Color().setHex(h);
const STONE = hex(0xd2bf9b);
const PALE = hex(0xe0d2b4);
const PLASTER = hex(0xddcfb3);
const BRICK = hex(0xb59a72);
const PAVING = hex(0xbfab88);
const WOOD = hex(0x6b5038);
const CEDAR = hex(0x7c5636);
const DARK = hex(0x0d0a08);
const LINEN = [0xd8ccb2, 0xc3b394, 0xb7a68a].map(hex);
const OCHRE = hex(0xa87f4c);

/** Rings of a building that ends in a hollow cornice with a flat band above it. */
function corniced(base: number, top: number, lean: number, flare: number): Array<[number, number]> {
  const h = flare * 1.25;
  return [
    [0, base],
    [lean * 0.5, base + (top - h - base) * 0.5],
    [lean, top - h - 0.25],
    [lean - 0.14, top - h - 0.17],
    [lean - 0.14, top - h - 0.03],
    [lean, top - h],
    [lean - flare * 0.08, top - h * 0.7],
    [lean - flare * 0.3, top - h * 0.38],
    [lean - flare * 0.72, top - h * 0.12],
    [lean - flare, top],
    [lean - flare, top + flare * 0.42],
    [lean - flare + 0.08, top + flare * 0.42 + 0.02],
  ];
}

/** Column shaped like a bundle of stems, with a bell or a bud for its head. */
function column(x: number, y: number, z: number, h: number, r: number, open: boolean, sides: number): BufferGeometry[] {
  const p: Array<[number, number]> = [[r * 1.5, 0], [r * 1.5, 0.2], [r * 1.42, 0.27], [r * 0.93, 0.28], [r * 1.02, 0.09 * h], [r, 0.3 * h], [r * 0.86, 0.74 * h], [r * 0.93, 0.745 * h], [r * 0.93, 0.76 * h], [r * 0.84, 0.77 * h], [r * 0.92, 0.79 * h], [r * 0.92, 0.805 * h], [r * 0.84, 0.81 * h]];
  if (open) p.push([r * 0.9, 0.85 * h], [r * 1.12, 0.91 * h], [r * 1.62, 0.955 * h], [r * 1.66, 0.965 * h], [r * 0.9, 0.968 * h]);
  else p.push([r * 1.18, 0.84 * h], [r * 1.12, 0.89 * h], [r * 0.82, 0.965 * h]);
  const shaft = new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)), sides);
  const pos = shaft.getAttribute('position');
  // Fluted like stems bound together.
  if (sides >= 20) {
    for (let i = 0; i < pos.count; i++) {
      const py = pos.getY(i);
      if (py < 0.3 || py > 0.965 * h) continue;
      const a = Math.atan2(pos.getZ(i), pos.getX(i));
      const k = 1 + 0.045 * Math.abs(Math.cos(a * 4)) - 0.03;
      pos.setX(i, pos.getX(i) * k);
      pos.setZ(i, pos.getZ(i) * k);
    }
    shaft.computeVertexNormals();
  }
  shaft.translate(x, y, z);
  const cap = new BoxGeometry(r * 1.7, 0.045 * h, r * 1.7).translate(x, y + 0.985 * h, z);
  return [paint(shaft, STONE), paint(cap, PALE)];
}

export function buildPalace(out: PieceCollector, level: QualityLevel): void {
  const rng = createRng(4096);
  const sides = level === 'high' ? 24 : level === 'medium' ? 14 : 9;
  const step = level === 'low' ? 14 : 5;
  const mason = (w: number, d: number, x: number, z: number, rings: Array<[number, number]>, color = STONE, radius = 0.12): void => out.add('masonry', mud({ w, d, rings, radius, wobble: 0.015, step }, x, 0, z, 0, color));
  const plaster = (w: number, d: number, x: number, z: number, rings: Array<[number, number]>, color = PLASTER): void => out.add('adobe', mud({ w, d, rings, radius: 0.2, wobble: 0.03, step }, x, 0, z, 0, color));
  const F = FLOOR_Y;
  const P = PRECINCT;
  const cx = AXIS_X;

  // The raised ground, paved, with a ramp up to the gate.
  out.at(cx, 2740);
  mason(P.x1 - P.x0 + 6, P.z1 - P.z0 + 6, cx, (P.z0 + P.z1) / 2, [[0, PLAIN_Y - 3], [0.35, F - 0.12], [0.5, F]], PAVING);
  {
    const ramp = new BoxGeometry(12, 3, 17, 1, 1, 8);
    const p = ramp.getAttribute('position');
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 1.5 - ((p.getZ(i) + 8.5) / 17) * 1.75);
    ramp.computeVertexNormals();
    ramp.userData.layer = 0.2;
    out.add('masonry', paint(ramp.translate(cx, F - 1.49, P.z1 + 8.4), PAVING));
  }

  // Enclosing wall, with shallow buttresses, open at the gate.
  const wallTop = F + 8.2;
  const wall = (x0: number, z0: number, x1: number, z1: number): void => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const n = Math.max(1, Math.round(len / 34));
    for (let i = 0; i < n; i++) {
      const [ax, az] = [x0 + ((x1 - x0) * (i + 0.5)) / n, z0 + ((z1 - z0) * (i + 0.5)) / n];
      out.at(ax, az);
      const along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      const l = len / n + 0.2;
      plaster(along ? l : 3, along ? 3 : l, ax, az, blockRings(PLAIN_Y - 2, wallTop, 0.35, 0.3), BRICK);
      const [bx, bz] = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n];
      plaster(4.4, 4.4, bx, bz, blockRings(PLAIN_Y - 2, wallTop + 1.1, 0.4, 0.3), BRICK);
    }
  };
  wall(P.x0, P.z0, P.x1, P.z0);
  wall(P.x1, P.z0, P.x1, P.z1);
  wall(P.x0, P.z1, P.x0, P.z0);
  wall(P.x1, P.z1, cx + 34, P.z1);
  wall(cx - 34, P.z1, P.x0, P.z1);

  // The gate: two leaning towers, a lintel between them, masts with plain linen.
  out.at(cx, P.z1);
  for (const s of [-1, 1]) {
    mason(31, 9.5, cx + s * 20.5, P.z1 - 1, corniced(F - 1.6, F + 24, 2.1, 1.15), STONE, 0.3);
    for (const k of [12, 27]) {
      const mx = cx + s * k;
      const mz = P.z1 + 4.4;
      out.add('wood', pole([mx, F - 1.5, mz], [mx, F + 31, mz - 0.6], 0.24, 0.12, CEDAR, 9));
      const f = awning([[mx + 0.1, F + 26.2, mz - 0.5], [mx + 0.1, F + 30.6, mz - 0.6], [mx + 3.4, F + 29.4, mz - 0.2], [mx + 3.7, F + 25.7, mz + 0.2]], 0.35, 0, LINEN[0], s * k);
      out.add('cloth', f);
    }
  }
  mason(11.5, 7.6, cx, P.z1 - 1, corniced(F + 12.6, F + 17.4, 0, 0.8));
  for (const s of [-1, 1]) {
    mason(1.4, 7.4, cx + s * 5.6, P.z1 - 1, [[0, F - 0.5], [0, F + 12.8]], PALE);
    // Great leaves of cedar, standing open.
    for (let i = 0; i < 6; i++) out.add('wood', box(0.16, 11.6, 0.62, cx + s * 4.75, F, P.z1 - 3.9 + i * 0.66, 0, CEDAR.clone().multiplyScalar(0.8 + rng() * 0.35)));
  }

  // The court: a roofed colonnade on three sides around open paving.
  const C = COURT;
  const colH = 8.6;
  const posts: Array<[number, number]> = [];
  for (let x = C.x0; x <= C.x1 + 0.1; x += 100 / 15) {
    posts.push([x, C.z0]);
    if (Math.abs(x - cx) > 9) posts.push([x, C.z1]);
  }
  for (let z = C.z0 + 7.5; z < C.z1 - 4; z += 7.5) posts.push([C.x0, z], [C.x1, z]);
  for (const [x, z] of posts) {
    out.at(x, z);
    for (const g of column(x, F, z, colH, 0.62, false, sides)) out.add('stone', g);
  }
  out.at(cx, (C.z0 + C.z1) / 2);
  const roofBand = (w: number, d: number, x: number, z: number): void => mason(w, d, x, z, corniced(F + colH, F + colH + 1.7, 0, 0.35), PALE);
  roofBand(C.x1 - C.x0 + 9, 5.4, cx, C.z0 - 1.6);
  for (const s of [-1, 1]) {
    roofBand(5.4, C.z1 - C.z0 + 2, cx + s * ((C.x1 - C.x0) / 2 + 1.8), (C.z0 + C.z1) / 2);
    roofBand((C.x1 - C.x0) / 2 - 7, 5, cx + s * ((C.x1 - C.x0) / 4 + 5), C.z1 + 1.2);
    plaster(1.4, C.z1 - C.z0 + 4, cx + s * ((C.x1 - C.x0) / 2 + 5), (C.z0 + C.z1) / 2, blockRings(F - 0.5, F + colH + 0.2, 0.1, 0.1));
  }

  // The great hall: open front of tall columns, higher in the middle.
  const H = HALL;
  out.at(cx, (H.z0 + H.z1) / 2);
  const hallW = H.x1 - H.x0;
  mason(hallW, H.z1 - H.z0 - 9, cx, (H.z0 + H.z1) / 2 - 4.5, corniced(F - 0.5, F + 13.8, 0.8, 0.9), STONE, 0.2);
  mason(hallW * 0.4, H.z1 - H.z0 - 4, cx, (H.z0 + H.z1) / 2 - 1, corniced(F + 13, F + 19.4, 0.3, 0.9), PALE, 0.2);
  for (let i = 0; i < 9; i++) {
    const x = H.x0 + 5 + (i * (hallW - 10)) / 8;
    const high = Math.abs(i - 4) < 1.5;
    for (const g of column(x, F, H.z1 - 2.6, high ? 17 : 12, high ? 1.25 : 0.95, true, sides)) out.add('stone', g);
    if (i !== 4) {
      // Dark openings high up between the columns.
      out.add('dark', box(2.6, 1.6, 0.3, x, F + 9.6, H.z1 - 9.05, 0, DARK), 'main', 0.5);
    }
  }
  mason(hallW * 0.4, 5, cx, H.z1 - 2.6, corniced(F + 17, F + 19.4, 0, 0.9), PALE, 0.2);
  for (const s of [-1, 1]) mason(hallW * 0.3 + 0.4, 5, cx + s * hallW * 0.35, H.z1 - 2.6, corniced(F + 12, F + 13.8, 0, 0.7), PALE, 0.2);
  out.add('dark', box(6.2, 10.5, 0.4, cx, F, H.z1 - 8.95, 0, DARK), 'main', 0.8);
  mason(8.6, 1, cx, H.z1 - 8.9, corniced(F + 10.4, F + 12.6, 0, 0.5), PALE);
  for (const s of [-1, 1]) mason(1.2, 1, cx + s * 3.7, H.z1 - 8.9, [[0, F - 0.2], [0, F + 10.5]], PALE);
  for (let k = 0; k < 3; k++) mason(16 - k * 1.4, 2.4, cx, H.z1 + 1.8 - k * 0.55, [[0, F - 0.3], [0, F + 0.16 * (k + 1)]], PALE);

  // Dwellings behind the hall: stepped blocks, terraces with light shades, slender porches.
  const block = (x: number, z: number, w: number, d: number, base: number, h: number, faces: readonly number[]): void => {
    out.at(x, z);
    plaster(w, d, x, z, [[0, base], [0.12, base + h * 0.6], [0.2, base + h + 0.55], [0.2, base + h + 0.95], [0.32, base + h + 1.02], [0.62, base + h + 1.0], [0.68, base + h]]);
    out.add('masonry', mud({ w: w + 0.12, d: d + 0.12, radius: 0.2, wobble: 0, step, rings: [[0, base + h - 0.05], [-0.12, base + h + 0.3], [-0.12, base + h + 0.42], [0.3, base + h + 0.42]] }, x, 0, z, 0, OCHRE.clone().lerp(PLASTER, 0.45)));
    for (const f of faces) {
      const alongX = f % 2 === 0;
      const len = alongX ? w : d;
      const n = Math.floor(len / 3.6);
      for (let i = 0; i < n; i++) {
        const a = -len / 2 + (len * (i + 0.5)) / n;
        const o = (alongX ? d : w) / 2 - 0.05;
        const [px, pz] = f === 0 ? [x + a, z - o] : f === 2 ? [x + a, z + o] : f === 1 ? [x + o, z + a] : [x - o, z + a];
        const yaw = alongX ? 0 : Math.PI / 2;
        const lit = rng() < 0.6 ? 1 : 0;
        const big = base <= F + 0.1 && i === Math.floor(n / 2);
        const [ww, wh, wy] = big ? [1.5, 2.6, 0] : [0.95, 1.15, h * 0.52];
        out.add('dark', box(ww, wh, 0.16, px, base + wy, pz, yaw, DARK), 'main', lit);
        out.add('stone', box(ww + 0.5, 0.24, 0.42, px, base + wy + wh, pz, yaw, PALE), 'fine');
        if (!big) {
          out.add('stone', box(ww + 0.4, 0.14, 0.4, px, base + wy - 0.14, pz, yaw, PALE), 'fine');
          for (const b of [-0.24, 0, 0.24]) out.add('wood', box(alongX ? 0.05 : 0.22, wh, alongX ? 0.22 : 0.05, alongX ? px + b : px, base + wy, alongX ? pz : pz + b, 0, CEDAR), 'fine');
        }
      }
    }
  };
  const shade = (x: number, z: number, w: number, d: number, y: number, seed: number): void => {
    out.at(x, z);
    const top: Array<[number, number, number]> = [];
    for (const [i, j] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      const [px, pz] = [x + (i * w) / 2, z + (j * d) / 2];
      out.add('wood', pole([px, y - 0.05, pz], [px, y + 2.7 - j * 0.15, pz], 0.09, 0.07, CEDAR, 7));
      top.push([px, y + 2.66 - j * 0.15, pz]);
    }
    out.add('cloth', awning(top, 0.42, 0.32, LINEN[seed % LINEN.length], seed * 3.1));
  };
  for (const s of [-1, 1]) {
    block(cx + s * 32, 2648, 44, 26, F, 6.2, [0, 1, 2, 3]);
    block(cx + s * 38, 2645, 24, 18, F + 6.2, 4.6, [0, 1, 2, 3]);
    shade(cx + s * 19, 2648, 9, 6, F + 6.2, 2 + s);
    shade(cx + s * 41, 2643, 8, 7, F + 10.8, 5 + s);
    block(cx + s * 68, 2640, 17, 40, F, 5.2, [1, 2, 3]);
    // A porch of slender columns looking on the inner court.
    out.at(cx + s * 32, 2664);
    for (let i = 0; i < 7; i++) for (const g of column(cx + s * 32 - 18 + i * 6, F, 2664.6, 4.9, 0.34, true, Math.max(8, sides - 8))) out.add('stone', g);
    mason(40, 4.4, cx + s * 32, 2663.4, corniced(F + 4.9, F + 5.8, 0, 0.25), PALE);
  }
  block(cx, 2632, 18, 16, F, 9.4, [0, 1, 2, 3]);
  shade(cx, 2632, 9, 8, F + 9.4, 1);

  // Storerooms: long vaults of mud brick side by side ("treasures", 26:58).
  for (let i = 0; i < 7; i++) {
    const z = 2690 + i * 7.4;
    out.at(-977, z);
    const v = new CylinderGeometry(3.4, 3.4, 30, level === 'low' ? 10 : 18, 6, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).rotateY(Math.PI / 2);
    v.scale(1, 0.72, 1);
    out.add('adobe', paint(v.translate(-977, F + 2.5, z), BRICK));
    plaster(30.4, 7.2, -977, z, blockRings(F - 0.4, F + 2.7, 0.02, 0.1), BRICK);
    out.add('dark', box(1.3, 2.1, 0.2, -961.75, F, z, Math.PI / 2, DARK), 'main', 0);
    for (let j = 0; j < 3; j++) out.add('clay', jar(j, -960.6 + rng() * 0.5, F, z + 1.4 + j * 0.8, 0.8 + rng() * 0.4, rng() * 6, OCHRE, 12), 'fine');
  }

  // The garden pool with its stone rim.
  out.at((POOL.x0 + POOL.x1) / 2, (POOL.z0 + POOL.z1) / 2);
  const [pw, pd] = [POOL.x1 - POOL.x0, POOL.z1 - POOL.z0];
  const [px, pz] = [(POOL.x0 + POOL.x1) / 2, (POOL.z0 + POOL.z1) / 2];
  for (const s of [-1, 1]) {
    mason(1.2, pd + 2.4, px + s * (pw / 2 + 0.6), pz, blockRings(F - 0.5, F + 0.5, 0.02, 0.08), PALE);
    mason(pw, 1.2, px, pz + s * (pd / 2 + 0.6), blockRings(F - 0.5, F + 0.5, 0.02, 0.08), PALE);
  }

  // The avenue: paved, with low stone basins where trees stand.
  out.at(cx, 2856);
  out.add('masonry', box(AVENUE_HALF * 2 - 2, 0.4, QUAY.z0 - P.z1 - 12, cx, AVENUE_Y - 0.4, (QUAY.z0 + P.z1) / 2 + 7, 0, PAVING));

  // The quay, its stairs into the river and its mooring posts.
  for (let i = 0; i < 4; i++) {
    const w = (QUAY.x1 - QUAY.x0) / 4;
    const x = QUAY.x0 + w * (i + 0.5);
    out.at(x, QUAY.z1);
    mason(w + 0.05, QUAY.z1 - QUAY.z0, x, (QUAY.z0 + QUAY.z1) / 2, [[0, RIVER_Y - 4], [0.12, QUAY_Y - 0.3], [-0.12, QUAY_Y - 0.28], [-0.12, QUAY_Y - 0.03], [0, QUAY_Y]], PAVING, 0.05);
  }
  out.at(cx, QUAY.z1);
  for (let k = 0; k < 12; k++) mason(18, 0.62, cx, QUAY.z1 + 0.25 + k * 0.55, [[0, RIVER_Y - 3], [0, QUAY_Y - 0.36 * (k + 1)]], STONE, 0.03);
  for (let i = 0; i < 12; i++) {
    const x = QUAY.x0 + 6 + i * 12;
    if (Math.abs(x - cx) < 11) continue;
    out.at(x, QUAY.z1);
    out.add('wood', pole([x, QUAY_Y - 0.4, QUAY.z1 - 0.7], [x, QUAY_Y + 0.95, QUAY.z1 - 0.7], 0.17, 0.14, WOOD, 9));
    out.add('wood', paint(new TorusGeometry(0.19, 0.035, 6, 14).rotateX(Math.PI / 2).translate(x, QUAY_Y + 0.55, QUAY.z1 - 0.7), hex(0x9a8560)), 'fine');
  }
  // Goods waiting to be loaded.
  for (let i = 0; i < 16; i++) {
    const x = QUAY.x0 + 8 + rng() * (QUAY.x1 - QUAY.x0 - 16);
    if (Math.abs(x - cx) < 12) continue;
    const z = QUAY.z0 + 3 + rng() * 11;
    out.at(x, z);
    for (let j = 0; j < 5; j++) out.add('clay', jar(j, x + (j % 3) * 0.72, QUAY_Y - 0.01, z + Math.floor(j / 3) * 0.7, 0.75 + rng() * 0.35, rng() * 6, [OCHRE, hex(0xa8764e), hex(0x8f6445)][j % 3], 12), 'fine');
  }
}

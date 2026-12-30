import type { BufferGeometry } from 'three';
import { smoothstep } from '../../core/math';

/** A heap of rubble: where, how it is turned and stretched, and when it starts to grow (damage 0..1). */
export interface Heap {
  x: number;
  y: number;
  z: number;
  turn: number;
  sx: number;
  sy: number;
  sz: number;
  delay: number;
}

const CELL = 8;
/** The model's upper side as heights on a small grid. */
const RES = 28;
const HALF = 1.35;

/** The heaps of rubble as ground: one climbs over them instead of walking through. */
export class Heaps {
  private readonly tops = new Float32Array(RES * RES).fill(-Infinity);
  private readonly grid = new Map<number, Heap[]>();

  constructor(model: BufferGeometry) {
    const p = model.getAttribute('position');
    const n = model.index ? model.index.count : p.count;
    const at = (k: number): number => (model.index ? model.index.getX(k) : k);
    for (let t = 0; t < n; t += 3) {
      const [a, b, c] = [at(t), at(t + 1), at(t + 2)];
      const [ax, az, bx, bz, cx, cz] = [p.getX(a), p.getZ(a), p.getX(b), p.getZ(b), p.getX(c), p.getZ(c)];
      const area = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
      if (Math.abs(area) < 1e-9) continue;
      for (let j = 0; j < RES; j++) {
        for (let i = 0; i < RES; i++) {
          const x = -HALF + (2 * HALF * i) / (RES - 1);
          const z = -HALF + (2 * HALF * j) / (RES - 1);
          const u = ((x - ax) * (cz - az) - (cx - ax) * (z - az)) / area;
          const v = ((bx - ax) * (z - az) - (x - ax) * (bz - az)) / area;
          if (u < 0 || v < 0 || u + v > 1) continue;
          const y = p.getY(a) + (p.getY(b) - p.getY(a)) * u + (p.getY(c) - p.getY(a)) * v;
          if (y > this.tops[j * RES + i]) this.tops[j * RES + i] = y;
        }
      }
    }
  }

  add(h: Heap): void {
    const reach = HALF * Math.max(h.sx, h.sz);
    for (let i = Math.floor((h.x - reach) / CELL); i <= Math.floor((h.x + reach) / CELL); i++) {
      for (let j = Math.floor((h.z - reach) / CELL); j <= Math.floor((h.z + reach) / CELL); j++) {
        const key = (i + 4096) * 8192 + j + 4096;
        const list = this.grid.get(key);
        if (list) list.push(h);
        else this.grid.set(key, [h]);
      }
    }
  }

  /** Height of the highest heap over (x, z) when the damage has come so far; -Infinity where there is none. */
  top(x: number, z: number, damage: number): number {
    let most = -Infinity;
    if (damage <= 0) return most;
    const list = this.grid.get((Math.floor(x / CELL) + 4096) * 8192 + Math.floor(z / CELL) + 4096);
    if (!list) return most;
    for (const h of list) {
      const grown = smoothstep(h.delay, h.delay + 0.09, damage);
      if (grown <= 0.01) continue;
      const c = Math.cos(h.turn);
      const s = Math.sin(h.turn);
      const dx = x - h.x;
      const dz = z - h.z;
      const y = this.model((dx * c - dz * s) / (h.sx * grown), (dx * s + dz * c) / (h.sz * grown));
      if (y > -1) most = Math.max(most, h.y + y * h.sy * grown);
    }
    return most;
  }

  private model(x: number, z: number): number {
    const gx = ((x + HALF) / (2 * HALF)) * (RES - 1);
    const gz = ((z + HALF) / (2 * HALF)) * (RES - 1);
    if (gx < 0 || gz < 0 || gx >= RES - 1 || gz >= RES - 1) return -Infinity;
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    // Its rim is rounded down to the ground rather than cut off.
    const at = (k: number): number => Math.max(-0.4, this.tops[k]);
    const k = j * RES + i;
    const [a, b, c, d] = [at(k), at(k + 1), at(k + RES), at(k + RES + 1)];
    if (Math.max(a, b, c, d) <= -0.4) return -Infinity;
    return a + (b - a) * (gx - i) + (c - a + (a - b - c + d) * (gx - i)) * (gz - j);
  }
}

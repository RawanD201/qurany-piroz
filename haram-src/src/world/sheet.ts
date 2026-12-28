// Sheets: many painted parts (a pier, a window, a carved band) side by side in one texture, so that a
// whole gallery or façade is drawn at once; the brushes they share; and the geometry that shows them.

import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import type { Vec2 } from '../data/layout';
import { makeCanvas, normalCanvas, readChannel, type Painted } from './canvas';
import type { StaticBatcher } from './geometry';

const TAU = Math.PI * 2;

/** A part of the sheet: its place in 1024ths from the top left, and the size it stands for, metres. */
export interface Region {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Metres across and up. */
  size: readonly [number, number];
}

// ---- painting -----------------------------------------------------------------------------------------

export type Pass = 'color' | 'height';
export type Ctx = CanvasRenderingContext2D;


/** Draws one part of the sheet in metres, from its top left corner. */
function within(ctx: Ctx, scale: number, region: Region, draw: (width: number, height: number) => void): void {
  ctx.save();
  const x = region.x * scale;
  const y = region.y * scale;
  const w = region.w * scale;
  const h = region.h * scale;
  // A little beyond its edges, so that nothing of its neighbours shows when seen from afar.
  const bleed = 6 * scale;
  ctx.beginPath();
  ctx.rect(x - bleed, y - bleed, w + 2 * bleed, h + 2 * bleed);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(w / region.size[0], h / region.size[1]);
  draw(region.size[0], region.size[1]);
  ctx.restore();
}

/** Wandering veins and clouds over a rectangle of marble. */
export function veins(ctx: Ctx, random: () => number, x: number, y: number, w: number, h: number, color: string, count: number, width: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  for (let k = 0; k < count; k++) {
    let px = x + random() * w;
    let py = y + random() * h;
    let heading = 0.7 + random() * 0.9;
    const step = 0.06 + random() * 0.08;
    ctx.lineWidth = width * (0.35 + random());
    ctx.globalAlpha = 0.25 + random() * 0.6;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let i = 0; i < 14; i++) {
      heading += (random() - 0.5) * 0.9;
      px += Math.cos(heading) * step;
      py += Math.sin(heading) * step;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Stepped mouldings: pairs of [height, tone]. */
export function mouldings(ctx: Ctx, pass: Pass, x: number, y: number, w: number, steps: readonly (readonly [number, string, number])[]): number {
  let at = y;
  for (const [tall, tone, raised] of steps) {
    ctx.fillStyle = pass === 'color' ? tone : `rgb(${raised}, ${raised}, ${raised})`;
    ctx.fillRect(x, at, w, tall + 0.004);
    if (pass === 'color') {
      ctx.fillStyle = 'rgba(80,62,38,0.28)';
      ctx.fillRect(x, at + tall - 0.012, w, 0.012);
    }
    at += tall;
  }
  return at;
}

type Painter = (ctx: Ctx, pass: Pass, width: number, height: number) => void;

/** Paints every part of a sheet, in colour and (with `detail`) in relief. */
export function paintSheet<K extends string>(size: number, detail: boolean, ground: string, regions: Record<K, Region>, painters: Record<K, Painter>): Painted {
  const paint = (scale: number, pass: Pass) => {
    const { canvas, ctx } = makeCanvas(1024 * scale, 1024 * scale);
    ctx.fillStyle = pass === 'color' ? ground : '#ddd';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const key of Object.keys(regions) as K[]) within(ctx, scale, regions[key], (w, h) => painters[key](ctx, pass, w, h));
    return canvas;
  };
  const color = paint(size >= 1024 ? 2 : 1, 'color');
  if (!detail) return { color, normalStrength: 1 };
  return { color, normal: normalCanvas(readChannel(paint(1, 'height')), 1024, 1024, 2.2), normalStrength: 0.7 };
}

// ---- geometry ------------------------------------------------------------------------------------------

/** Collects quads that each show one part of a sheet. */
export class Sheet {
  private readonly position: number[] = [];
  private readonly normal: number[] = [];
  private readonly uv: number[] = [];
  private readonly index: number[] = [];

  get empty(): boolean {
    return this.index.length === 0;
  }

  /** Corners: bottom left, bottom right, top right, top left, as seen from the side it faces. */
  quad(region: Region, corners: readonly Vector3[], normals: Vector3 | readonly Vector3[], u0 = 0, u1 = 1, v0 = 0, v1 = 1): void {
    const start = this.position.length / 3;
    const U = (u: number) => (region.x + u * region.w) / 1024;
    const V = (v: number) => 1 - (region.y + (1 - v) * region.h) / 1024;
    const uv = [U(u0), V(v0), U(u1), V(v0), U(u1), V(v1), U(u0), V(v1)];
    corners.forEach((c, i) => {
      const n = Array.isArray(normals) ? (normals as readonly Vector3[])[i] : (normals as Vector3);
      this.position.push(c.x, c.y, c.z);
      this.normal.push(n.x, n.y, n.z);
      this.uv.push(uv[i * 2], uv[i * 2 + 1]);
    });
    this.index.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }

  /** An upright strip from a to b, facing left of the way from a to b (in x, z seen from above, z down). */
  strip(region: Region, a: Vec2, b: Vec2, y0: number, y1: number, unit = region.size[0]): void {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (length < 0.05) return;
    const n = Math.max(1, Math.round(length / unit));
    const dx = (b.x - a.x) / length;
    const dz = (b.z - a.z) / length;
    const face = new Vector3(-dz, 0, dx);
    for (let k = 0; k < n; k++) {
      const s0 = (k / n) * length;
      const s1 = ((k + 1) / n) * length;
      const p = (s: number, y: number) => new Vector3(a.x + dx * s, y, a.z + dz * s);
      this.quad(region, [p(s0, y0), p(s1, y0), p(s1, y1), p(s0, y1)], face);
    }
  }

  /** A band round a circle, facing its middle (`inward`) or away from it. */
  round(region: Region, c: Vec2, r: number, y0: number, y1: number, inward: boolean): void {
    const n = Math.max(3, Math.round((TAU * r) / region.size[0]));
    const parts = 4;
    for (let k = 0; k < n * parts; k++) {
      const sign = inward ? 1 : -1;
      const a0 = (sign * k * TAU) / (n * parts);
      const a1 = (sign * (k + 1) * TAU) / (n * parts);
      const p = (a: number, y: number) => new Vector3(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r);
      const normal = (a: number) => new Vector3(-sign * Math.cos(a), 0, -sign * Math.sin(a));
      const j = k % parts;
      this.quad(region, [p(a0, y0), p(a1, y0), p(a1, y1), p(a0, y1)], [normal(a0), normal(a1), normal(a1), normal(a0)], j / parts, (j + 1) / parts);
    }
  }

  /** The underside of a beam from a to b, `width` wide. */
  under(region: Region, a: Vec2, b: Vec2, width: number, y: number): void {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.max(1, Math.round(length / region.size[0]));
    const dx = (b.x - a.x) / length;
    const dz = (b.z - a.z) / length;
    const down = new Vector3(0, -1, 0);
    const p = (s: number, w: number) => new Vector3(a.x + dx * s + dz * w, y, a.z + dz * s - dx * w);
    for (let k = 0; k < n; k++) {
      const s0 = (k / n) * length;
      const s1 = ((k + 1) / n) * length;
      this.quad(region, [p(s0, width / 2), p(s1, width / 2), p(s1, -width / 2), p(s0, -width / 2)], down);
    }
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.position), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.normal), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2));
    g.setIndex(this.index);
    return g;
  }
}

/** Adds what `draw` puts on a sheet of its own (one per part of a building, so that far parts can be skipped). */
export function addSheet(batch: StaticBatcher, material: 'masa' | 'facade', draw: (s: Sheet) => void, castShadow = false): void {
  const s = new Sheet();
  draw(s);
  if (!s.empty) batch.add(s.build(), material, { uv: 'keep', castShadow });
}

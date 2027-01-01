/**
 * The oasis as a map, drawn from the same data as the scene: shaded land, lava, valley
 * beds, palm gardens, ways and houses, the numbers of the places, and the visitor; after
 * the Prophet's arrival also the trench, the new market and the graves of al-Baqi'.
 * North is at the top. Drag to move, wheel or two fingers to zoom, click to choose.
 */
import { era } from '../core/era';
import { clamp, clamp01, smoothstep } from '../core/math';
import { num } from '../i18n';
import { palmsOf } from '../world/Vegetation';
import { curve } from '../world/cover';
import { BAQI, DRYING_FLOOR, LAVA, NEW_MARKET, NEW_MARKET_HALF, TRENCH, VALLEYS, WORLD, type XZ } from '../world/map/geography';
import { COLUMNS, DOOR, DOORS, EAVES, HALF, ROOMS, ROWS, SITE, SUFFA, WALL } from '../world/map/mosque';
import { oasis } from '../world/map/plan';
import { WITHIN, type NamedPlace, type PlaceId, type PlaceKind } from '../world/places';
import { baseLevel, terrainHeight } from '../world/terrainHeight';
import { gravesOf } from '../world/town/things';

export type MapChoice = { id: PlaceId } | { x: number; z: number };

export interface MapViewOptions {
  places: readonly NamedPlace[];
  name: (id: PlaceId) => string;
  me: { x: number; z: number; yaw: number } | null;
  onChoose: (c: MapChoice | null) => void;
  /** The letter for north, and the short words for a length. */
  north: string;
  scale: (metres: number) => string;
}

export const KIND_COLORS: Record<PlaceKind, string> = { place: '#9a7412', clan: '#3c3a36', tower: '#7a3d2a', well: '#1c7c91', market: '#2f55b8', valley: '#2f7a45', lava: '#5b3f7a', mountain: '#a8641c' };
/** Metres of land for one point of the shaded picture. */
const CELL = 17;
/** From how many pixels a metre on the names of a kind are written. */
const NAMED_AT: Record<PlaceKind, number> = { place: 0.34, clan: 0.1, tower: 0.42, well: 0.42, market: 0.3, valley: 0.12, lava: 0.05, mountain: 0.05 };

interface Drawing {
  land: HTMLCanvasElement;
  lava: Path2D;
  beds: ReadonlyArray<{ path: Path2D; wide: number }>;
  roads: Path2D;
  lanes: Path2D;
  /** After the Prophet's arrival: the trench, and the graves of al-Baqi'. */
  trench: Path2D | null;
  graves: Path2D | null;
}

let drawn: Drawing | null = null;

function pathOf(p: readonly XZ[], closed = false): Path2D {
  const out = new Path2D();
  p.forEach(([x, z], i) => (i ? out.lineTo(x, z) : out.moveTo(x, z)));
  if (closed) out.closePath();
  return out;
}

/** What stays the same however the map is moved, made once. */
function drawing(): Drawing {
  if (drawn) return drawn;
  const lava = new Path2D();
  for (const l of LAVA) lava.addPath(pathOf(curve(l.edge, 45, 26, true), true));
  const [roads, lanes] = [new Path2D(), new Path2D()];
  for (const l of oasis().lanes) (l.road ? roads : lanes).addPath(pathOf(l.line));
  const [trench, graves] = era() === 'after' ? [new Path2D(), new Path2D()] : [null, null];
  if (trench) for (const l of TRENCH) trench.addPath(pathOf(curve(l, 14, 5)));
  if (graves) for (const { x, z } of gravesOf()) graves.rect(x - 1.1, z - 0.5, 2.2, 1);
  return (drawn = { trench, graves, land: land(), lava, beds: VALLEYS.map((v) => ({ path: pathOf(curve(v.line, 45, v.half)), wide: v.half * 2 })), roads, lanes });
}

/** Land seen from above with light from the north-west. */
function land(): HTMLCanvasElement {
  const { x0, x1, z0, z1 } = WORLD;
  const w = Math.round((x1 - x0) / CELL);
  const h = Math.round((z1 - z0) / CELL);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const img = g.createImageData(w, h);
  const high = new Float32Array((w + 1) * (h + 1));
  for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) high[j * (w + 1) + i] = terrainHeight(x0 + i * CELL, z0 + j * CELL);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * (w + 1) + i;
      const [dx, dz] = [(high[k + 1] - high[k]) / CELL, (high[k + w + 1] - high[k]) / CELL];
      const light = clamp01((dx * 0.52 + dz * 0.52 + 0.68) / Math.hypot(dx, dz, 1));
      const up = high[k] - baseLevel(x0 + i * CELL, z0 + j * CELL);
      const rock = smoothstep(9, 34, up);
      const s = 0.42 + 0.86 * light;
      const mix = (sand: number, stone: number, top: number): number => (sand + (stone + (top - stone) * smoothstep(60, 320, up) - sand) * rock) * s;
      img.data.set([mix(222, 176, 140), mix(200, 134, 92), mix(158, 100, 66), 255], (j * w + i) * 4);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

export class MapView {
  readonly canvas = document.createElement('canvas');
  chosen: MapChoice | null = null;
  private readonly g: CanvasRenderingContext2D;
  /** Pixels for a metre, and the point in the middle. */
  private zoom = 0;
  private cx = 0;
  private cz = 0;
  private w = 0;
  private h = 0;
  private readonly fingers = new Map<number, { x: number; y: number }>();
  private moved = 0;
  private asked = false;
  private readonly observer: ResizeObserver;

  constructor(private readonly o: MapViewOptions) {
    this.canvas.className = 'mk-map-canvas';
    this.canvas.tabIndex = 0;
    this.g = this.canvas.getContext('2d')!;
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(this.canvas);
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => this.down(e));
    c.addEventListener('pointermove', (e) => this.move(e));
    c.addEventListener('pointerup', (e) => this.up(e, true));
    c.addEventListener('pointercancel', (e) => this.up(e, false));
    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0022)), e.offsetX, e.offsetY);
    }, { passive: false });
    c.addEventListener('keydown', (e) => this.key(e));
  }

  private get least(): number {
    const { x0, x1, z0, z1 } = WORLD;
    return Math.min(this.w / (x1 - x0), this.h / (z1 - z0)) * 0.98;
  }

  private resize(): void {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    [this.w, this.h] = [r.width, r.height];
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    if (!this.zoom) this.start();
    this.settle();
  }

  /** First sight: the quarters around the visitor, or around the middle of the oasis. */
  private start(): void {
    const { me } = this.o;
    const inside = me && me.x > WORLD.x0 && me.x < WORLD.x1 && me.z > WORLD.z0 && me.z < WORLD.z1;
    this.zoom = Math.max(this.least, Math.min(this.w, this.h) / 2600);
    [this.cx, this.cz] = inside ? [me.x, me.z] : [100, 350];
    if (this.chosen) this.centre(this.chosen);
  }

  private spot(c: MapChoice): { x: number; z: number } {
    return 'id' in c ? this.o.places.find((p) => p.id === c.id)! : c;
  }

  private centre(c: MapChoice): void {
    const p = this.spot(c);
    [this.cx, this.cz] = [p.x, p.z];
  }

  show(c: MapChoice): void {
    this.chosen = c;
    if (this.zoom) {
      this.zoom = Math.max(this.zoom, Math.min(this.w, this.h) / 1300);
      this.centre(c);
      this.settle();
    }
    this.o.onChoose(c);
  }

  /** Back to the visitor. */
  home(): void {
    this.chosen = null;
    this.o.onChoose(null);
    this.start();
    this.settle();
  }

  zoomBy(k: number): void {
    this.zoomAt(k, this.w / 2, this.h / 2);
  }

  private zoomAt(k: number, px: number, py: number): void {
    const [x, z] = this.toLand(px, py);
    this.zoom = clamp(this.zoom * k, this.least, 6);
    this.cx = x - (px - this.w / 2) / this.zoom;
    this.cz = z - (py - this.h / 2) / this.zoom;
    this.settle();
  }

  /** Keeps the map within the frame. */
  private settle(): void {
    this.zoom = Math.max(this.zoom, this.least);
    const { x0, x1, z0, z1 } = WORLD;
    const [hw, hh] = [this.w / 2 / this.zoom, this.h / 2 / this.zoom];
    this.cx = x1 - x0 < hw * 2 ? (x0 + x1) / 2 : clamp(this.cx, x0 + hw, x1 - hw);
    this.cz = z1 - z0 < hh * 2 ? (z0 + z1) / 2 : clamp(this.cz, z0 + hh, z1 - hh);
    if (this.asked) return;
    this.asked = true;
    requestAnimationFrame(() => {
      this.asked = false;
      this.draw();
    });
  }

  private toLand(px: number, py: number): [number, number] {
    return [this.cx + (px - this.w / 2) / this.zoom, this.cz + (py - this.h / 2) / this.zoom];
  }

  private toScreen(x: number, z: number): [number, number] {
    return [(x - this.cx) * this.zoom + this.w / 2, (z - this.cz) * this.zoom + this.h / 2];
  }

  private down(e: PointerEvent): void {
    if (!this.fingers.size) this.moved = 0;
    this.fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    this.canvas.setPointerCapture(e.pointerId);
  }

  private move(e: PointerEvent): void {
    const f = this.fingers.get(e.pointerId);
    if (!f) {
      this.canvas.style.cursor = this.pick(e.offsetX, e.offsetY) ? 'pointer' : 'grab';
      return;
    }
    const other = [...this.fingers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(f.x - other.x, f.y - other.y);
      const after = Math.hypot(e.offsetX - other.x, e.offsetY - other.y);
      this.moved += 20;
      this.zoomAt(after / (before || 1), (e.offsetX + other.x) / 2, (e.offsetY + other.y) / 2);
    } else {
      this.moved += Math.hypot(e.offsetX - f.x, e.offsetY - f.y);
      this.cx -= (e.offsetX - f.x) / this.zoom;
      this.cz -= (e.offsetY - f.y) / this.zoom;
      this.canvas.style.cursor = 'grabbing';
      this.settle();
    }
    [f.x, f.y] = [e.offsetX, e.offsetY];
  }

  private up(e: PointerEvent, choose: boolean): void {
    if (!this.fingers.delete(e.pointerId) || !choose || this.fingers.size || this.moved > 8) return;
    const id = this.pick(e.offsetX, e.offsetY);
    const [x, z] = this.toLand(e.offsetX, e.offsetY);
    this.chosen = id ? { id } : { x, z };
    this.o.onChoose(this.chosen);
    this.settle();
  }

  private key(e: KeyboardEvent): void {
    const step = 60 / this.zoom;
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (by) {
      this.cx += by[0] * step;
      this.cz += by[1] * step;
      this.settle();
    } else if (e.key === '+' || e.key === '=') this.zoomBy(1.3);
    else if (e.key === '-') this.zoomBy(1 / 1.3);
    else return;
    e.preventDefault();
  }

  /** Radius of the numbered marks. */
  private get mark(): number {
    return clamp(5.5 + this.zoom * 14, 7, 12.5);
  }

  /** From far off the smaller places leave the map to the quarters. */
  private marked(p: NamedPlace): boolean {
    if (this.chosen && 'id' in this.chosen && this.chosen.id === p.id) return true;
    if (p.id === 'mirbad' || p.kind === 'mountain' || p.kind === 'clan' || p.kind === 'lava' || p.kind === 'valley') return true;
    return this.zoom > (WITHIN.includes(p.id) ? 1.5 : p.kind === 'place' ? 0.11 : 0.16);
  }

  private pick(px: number, py: number): PlaceId | null {
    let best: PlaceId | null = null;
    let near = this.mark + 7;
    for (const p of this.o.places) {
      if (!this.marked(p)) continue;
      const [x, y] = this.toScreen(p.x, p.z);
      const d = Math.hypot(x - px, y - py);
      if (d < near) [near, best] = [d, p.id];
    }
    return best;
  }

  private draw(): void {
    const { g, zoom: s, w, h } = this;
    const dpr = this.canvas.width / w;
    const D = drawing();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#b99a6c';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2 - this.cx * s, h / 2 - this.cz * s);
    g.scale(s, s);
    const { x0, x1, z0, z1 } = WORLD;
    g.beginPath();
    g.rect(x0, z0, x1 - x0, z1 - z0);
    g.clip();
    g.imageSmoothingQuality = 'high';
    g.drawImage(D.land, x0, z0, x1 - x0, z1 - z0);
    g.lineCap = 'round';
    g.lineJoin = 'round';

    g.fillStyle = 'rgba(62, 52, 50, 0.62)';
    g.fill(D.lava);
    for (const b of D.beds) {
      g.strokeStyle = 'rgba(232, 222, 196, 0.95)';
      g.lineWidth = Math.max(b.wide, 2.4 / s);
      g.stroke(b.path);
      g.strokeStyle = 'rgba(112, 142, 128, 0.6)';
      g.lineWidth = Math.max(b.wide * 0.34, 1 / s);
      g.stroke(b.path);
    }
    const [vx, vz] = [w / 2 / s + 70, h / 2 / s + 70];
    const seen = (p: { x: number; z: number }): boolean => Math.abs(p.x - this.cx) < vx && Math.abs(p.z - this.cz) < vz;
    const plan = oasis();
    for (const f of plan.fields) {
      if (!seen(f)) continue;
      g.save();
      g.translate(f.x, f.z);
      g.rotate(-f.yaw);
      g.fillStyle = f.crop === 'clover' ? '#a3b06a' : '#d2b569';
      g.fillRect(-f.w / 2, -f.d / 2, f.w, f.d);
      g.restore();
    }
    for (const p of plan.gardens) {
      if (!seen(p)) continue;
      g.save();
      g.translate(p.x, p.z);
      g.rotate(-p.yaw);
      g.fillStyle = s > 0.9 ? '#a9ad78' : '#74894c';
      g.strokeStyle = '#6d5234';
      g.lineWidth = Math.max(0.7, 0.6 / s);
      g.beginPath();
      g.rect(-p.w / 2, -p.d / 2, p.w, p.d);
      g.fill();
      if (s > 0.25) g.stroke();
      g.restore();
      if (s <= 0.9) continue;
      g.fillStyle = '#4b6b32';
      g.beginPath();
      for (const t of palmsOf(p, 7.4)) {
        g.moveTo(t.x + 2.6 * t.size, t.z);
        g.arc(t.x, t.z, 2.6 * t.size, 0, Math.PI * 2);
      }
      g.fill();
    }
    g.fillStyle = 'rgba(96, 112, 58, 0.5)';
    g.beginPath();
    g.ellipse(BAQI.x, BAQI.z, BAQI.rx, BAQI.rz, 0, 0, Math.PI * 2);
    g.fill();
    if (D.graves && s > 0.45) {
      g.fillStyle = '#7d6a4a';
      g.fill(D.graves);
    }
    if (D.trench) {
      g.strokeStyle = '#d8b98a';
      g.lineWidth = Math.max(13, 4.6 / s);
      g.stroke(D.trench);
      g.strokeStyle = '#4f3a24';
      g.lineWidth = Math.max(6, 2.2 / s);
      g.stroke(D.trench);
      g.fillStyle = 'rgba(244, 226, 184, 0.9)';
      g.fillRect(NEW_MARKET.x - NEW_MARKET_HALF[0] * 0.8, NEW_MARKET.z - NEW_MARKET_HALF[1] * 0.8, NEW_MARKET_HALF[0] * 1.6, NEW_MARKET_HALF[1] * 1.6);
    }
    for (const [path, wide, least] of [[D.roads, 4, 1.5], [D.lanes, 2.6, 0.8]] as const) {
      if (path === D.lanes && s < 0.16) continue;
      g.strokeStyle = 'rgba(250, 238, 208, 0.95)';
      g.lineWidth = Math.max(wide, least / s);
      g.stroke(path);
    }
    if (era() === 'after') this.mosque(s);
    else {
      const { x, z, yaw, half } = DRYING_FLOOR;
      g.save();
      g.translate(x, z);
      g.rotate(-yaw);
      g.fillStyle = '#f2dfae';
      g.strokeStyle = '#8a6a1c';
      g.lineWidth = Math.max(1, 1 / s);
      g.beginPath();
      g.rect(-half[0], -half[1], half[0] * 2, half[1] * 2);
      g.fill();
      g.stroke();
      g.restore();
    }
    const least = 3 / s;
    g.strokeStyle = '#4a321c';
    g.lineWidth = Math.max(0.45, 0.5 / s);
    for (const b of plan.buildings) {
      if (!seen(b)) continue;
      g.save();
      g.translate(b.x, b.z);
      g.rotate(-b.rot);
      const tower = b.kind === 'tower';
      g.fillStyle = tower ? '#6b2f1e' : b.name ? '#c98f55' : '#a97b4c';
      const [bw, bd] = tower ? [Math.max(b.w, least * 1.3), Math.max(b.d, least * 1.3)] : [Math.max(b.w, least * 0.8), Math.max(b.d, least * 0.8)];
      g.beginPath();
      g.rect(-bw / 2, -bd / 2, bw, bd);
      g.fill();
      if (b.kind === 'compound' && s > 0.8) {
        g.fillStyle = '#dcc498';
        g.fillRect(-b.w / 2 + 0.6, -b.d / 2 + 0.6, b.w - 1.2, b.d - 1.2);
        g.fillStyle = '#a97b4c';
        for (const r of b.rooms) g.fillRect(r.lx - r.w / 2, r.lz - r.d / 2, r.w, r.d);
      }
      if (s > 0.5) g.strokeRect(-bw / 2, -bd / 2, bw, bd);
      g.restore();
    }
    g.restore();
    this.marks();
    this.legend();
  }

  /** The mosque from above: its walls and doors, the roofed part and the Suffa, the columns and the rooms. */
  private mosque(s: number): void {
    const { g } = this;
    const [hx, hz] = HALF;
    g.save();
    g.translate(SITE.x, SITE.z);
    g.rotate(-SITE.rot);
    g.strokeStyle = '#4a321c';
    g.lineWidth = Math.max(0.35, 0.4 / s);
    for (const r of ROOMS) {
      g.fillStyle = '#b98a58';
      g.fillRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0);
      if (r.yard) {
        g.fillStyle = '#dcc498';
        g.fillRect(r.x0, r.z0, r.yard, r.z1 - r.z0);
      }
      if (s > 0.5) g.strokeRect(r.x0, r.z0, r.x1 - r.x0, r.z1 - r.z0);
    }
    g.fillStyle = '#f2dfae';
    g.fillRect(-hx, -hz, 2 * hx, 2 * hz);
    g.fillStyle = '#8f9a5c';
    g.fillRect(-hx, EAVES, 2 * hx, hz - EAVES);
    g.fillRect(SUFFA.x0, -hz, SUFFA.x1 - SUFFA.x0, SUFFA.front + hz);
    if (s > 2) {
      g.fillStyle = '#4f3a24';
      for (const z of ROWS) for (const x of COLUMNS) {
        g.beginPath();
        g.arc(x, z, 0.3, 0, Math.PI * 2);
        g.fill();
      }
    }
    // The walls are drawn no thinner than one can see, and the doors are gaps in them.
    const t = Math.max(WALL.thick, 1.6 / s);
    const gap = Math.max(DOOR.w, 3 / s) / 2;
    g.fillStyle = '#7a4a22';
    g.fillRect(-hx, hz - t, 2 * hx, t);
    for (const d of DOORS) {
      if (d.id === 'north') {
        g.fillRect(-hx, -hz, d.x - gap + hx, t);
        g.fillRect(d.x + gap, -hz, hx - d.x - gap, t);
        continue;
      }
      const x = d.id === 'west' ? -hx : hx - t;
      g.fillRect(x, -hz, t, d.z - gap + hz);
      g.fillRect(x, d.z + gap, t, hz - d.z - gap);
    }
    g.restore();
  }

  private marks(): void {
    const { g, zoom, w, h } = this;
    const r = this.mark;
    const family = getComputedStyle(this.canvas).fontFamily;
    const chosen = this.chosen && 'id' in this.chosen ? this.chosen.id : null;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const taken: Array<[number, number, number, number]> = [];
    const order = this.o.places.filter((p) => this.marked(p)).sort((a, b) => Number(b.id === chosen) - Number(a.id === chosen) || b.rank - a.rank);
    for (const p of [...order].reverse()) {
      const [x, y] = this.toScreen(p.x, p.z);
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      const big = p.id === chosen ? 1.35 : 1;
      g.fillStyle = KIND_COLORS[p.kind];
      g.strokeStyle = p.id === chosen ? '#ffffff' : 'rgba(255, 250, 238, 0.92)';
      g.lineWidth = p.id === chosen ? 3 : 1.4;
      g.beginPath();
      g.arc(x, y, r * big, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#fff';
      g.font = `700 ${Math.round(r * 1.08 * big)}px ${family}`;
      g.fillText(num(p.n), x, y + 0.5);
      taken.push([x - r, y - r, x + r, y + r]);
    }
    // Names where there is room for them.
    const size = clamp(10.5 + zoom * 2, 11, 14);
    g.font = `600 ${size}px ${family}`;
    for (const p of order) {
      if (zoom < NAMED_AT[p.kind] && p.id !== chosen && p.id !== 'mirbad') continue;
      const [x, y] = this.toScreen(p.x, p.z);
      if (x < 0 || y < 0 || x > w || y > h) continue;
      const text = this.o.name(p.id);
      const half = g.measureText(text).width / 2 + 3;
      const cy = y + r + size * 0.72;
      const box: [number, number, number, number] = [x - half, cy - size * 0.6, x + half, cy + size * 0.6];
      if (p.id !== chosen && taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) continue;
      taken.push(box);
      g.strokeStyle = 'rgba(255, 248, 230, 0.92)';
      g.lineWidth = 3.4;
      g.lineJoin = 'round';
      g.strokeText(text, x, cy);
      g.fillStyle = '#2a1d10';
      g.fillText(text, x, cy);
    }
    if (this.chosen && !('id' in this.chosen)) {
      const [x, y] = this.toScreen(this.chosen.x, this.chosen.z);
      g.fillStyle = '#c0392b';
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, 6.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    const { me } = this.o;
    if (!me) return;
    const [x, y] = this.toScreen(me.x, me.z);
    g.save();
    g.translate(clamp(x, 14, w - 14), clamp(y, 14, h - 14));
    g.rotate(-me.yaw);
    g.fillStyle = 'rgba(20, 110, 235, 0.2)';
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 46, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55);
    g.fill();
    g.fillStyle = '#146eeb';
    g.strokeStyle = '#fff';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(0, -12);
    g.lineTo(8.5, 9);
    g.lineTo(0, 4.5);
    g.lineTo(-8.5, 9);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  /** North, and how long a stretch of the map is on the ground. */
  private legend(): void {
    const { g } = this;
    g.save();
    g.translate(this.w - 26, 34);
    g.fillStyle = '#2a1d10';
    g.strokeStyle = 'rgba(255, 248, 230, 0.92)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -20);
    g.lineTo(7, 1);
    g.lineTo(0, -4);
    g.lineTo(-7, 1);
    g.closePath();
    g.stroke();
    g.fill();
    g.textAlign = 'center';
    g.strokeText(this.o.north, 0, 13);
    g.fillText(this.o.north, 0, 13);
    g.restore();
    const long = [20, 50, 100, 200, 500, 1000, 2000].filter((m) => m * this.zoom < 130).pop() ?? 20;
    const px = long * this.zoom;
    g.save();
    g.translate(16, this.h - 18);
    for (const [color, wide] of [['rgba(255, 248, 230, 0.92)', 5], ['#2a1d10', 2]] as const) {
      g.strokeStyle = color;
      g.lineWidth = wide;
      g.beginPath();
      g.moveTo(0, -5);
      g.lineTo(0, 0);
      g.lineTo(px, 0);
      g.lineTo(px, -5);
      g.stroke();
    }
    g.fillStyle = '#2a1d10';
    g.strokeStyle = 'rgba(255, 248, 230, 0.92)';
    g.lineWidth = 3;
    g.textAlign = 'center';
    const text = this.o.scale(long);
    g.strokeText(text, px / 2, -11);
    g.fillText(text, px / 2, -11);
    g.restore();
  }

  dispose(): void {
    this.observer.disconnect();
  }
}

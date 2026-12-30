/**
 * The town as a map, drawn from the same data as the scene: shaded land, lanes,
 * houses, tents, walls and trees, the numbers of the traced map, and the visitor.
 * North is at the top. Drag to move, wheel or two fingers to zoom, click to choose.
 */
import { clamp, clamp01, smoothstep } from '../core/math';
import { num } from '../i18n';
import { TREE_ROWS } from '../world/makkahMap';
import { MAKKAH_MAP, makkahLane, makkahMountains } from '../world/makkahGround';
import type { NamedPlace, PlaceId, PlaceKind } from '../world/places';
import { terrainHeight } from '../world/terrainHeight';
import { CEMETERY_WALLS, PLAN, YARD_WALLS } from '../world/town/makkahPlan';
import { KAABA, SANCTUARY_RADIUS } from '../world/layout';

export type MapChoice = { id: PlaceId } | { x: number; z: number };

export interface MapViewOptions {
  places: readonly NamedPlace[];
  name: (id: PlaceId) => string;
  me: { x: number; z: number; yaw: number } | null;
  onChoose: (c: MapChoice | null) => void;
  /** The letter for north. */
  north: string;
}

export const KIND_COLORS: Record<PlaceKind, string> = { mountain: '#a8641c', pass: '#7d4bb0', valley: '#2f7a45', house: '#3c3a36', market: '#2f55b8', sacred: '#9a7412', idol: '#a03a3a' };
/** Metres of land for one point of the shaded picture. */
const CELL = 2.6;
const TREES = TREE_ROWS.split('|').map((r) => r.split(',').map(Number));

let shaded: HTMLCanvasElement | null = null;

/** Land seen from above with light from the north-west, made once. */
function land(): HTMLCanvasElement {
  if (shaded) return shaded;
  const { x0, x1, z0, z1 } = MAKKAH_MAP;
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
      const [x, z] = [x0 + (i + 0.5) * CELL, z0 + (j + 0.5) * CELL];
      const [dx, dz] = [(high[k + 1] - high[k]) / CELL, (high[k + w + 1] - high[k]) / CELL];
      const l = Math.hypot(dx, dz, 1);
      const light = clamp01((-dx * -0.52 - dz * -0.52 + 0.68) / l);
      const up = makkahMountains(x, z);
      const rock = smoothstep(1.2, 7, up);
      const lane = makkahLane(x, z) * (1 - rock);
      const s = 0.42 + 0.86 * light;
      const mix = (sand: number, trod: number, stone: number, top: number): number => {
        const a = sand + (trod - sand) * lane;
        const b = stone + (top - stone) * smoothstep(20, 110, up);
        return (a + (b - a) * rock) * s;
      };
      img.data.set([mix(214, 240, 168, 128), mix(189, 221, 137, 98), mix(147, 184, 100, 70), 255], (j * w + i) * 4);
    }
  }
  g.putImageData(img, 0, 0);
  return (shaded = c);
}

export class MapView {
  readonly canvas = document.createElement('canvas');
  chosen: MapChoice | null = null;
  private readonly g: CanvasRenderingContext2D;
  /** Pixels for a metre, and the point in the middle. */
  private zoom = 0;
  private cx = (MAKKAH_MAP.x0 + MAKKAH_MAP.x1) / 2;
  private cz = (MAKKAH_MAP.z0 + MAKKAH_MAP.z1) / 2;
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
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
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

  /** First sight: where the visitor stands, or the whole middle of the town. */
  private start(): void {
    const { me } = this.o;
    const inside = me && me.x > MAKKAH_MAP.x0 && me.x < MAKKAH_MAP.x1 && me.z > MAKKAH_MAP.z0 && me.z < MAKKAH_MAP.z1;
    this.zoom = Math.max(this.least, Math.min(this.w, this.h) / 620);
    [this.cx, this.cz] = inside ? [me.x, me.z] : [0, 0];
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
      this.zoom = Math.max(this.zoom, Math.min(this.w, this.h) / 420);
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
    this.zoom = clamp(this.zoom * k, this.least, 7);
    this.cx = x - (px - this.w / 2) / this.zoom;
    this.cz = z - (py - this.h / 2) / this.zoom;
    this.settle();
  }

  /** Keeps the map within the frame. */
  private settle(): void {
    this.zoom = Math.max(this.zoom, this.least);
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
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
    return clamp(5.5 + this.zoom * 3.6, 7.5, 13);
  }

  private pick(px: number, py: number): PlaceId | null {
    let best: PlaceId | null = null;
    let near = this.mark + 7;
    for (const p of this.o.places) {
      const [x, y] = this.toScreen(p.x, p.z);
      const d = Math.hypot(x - px, y - py);
      if (d < near) [near, best] = [d, p.id];
    }
    return best;
  }

  private draw(): void {
    const { g, zoom: s, w, h } = this;
    const dpr = this.canvas.width / w;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = '#b99a6c';
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2 - this.cx * s, h / 2 - this.cz * s);
    g.scale(s, s);
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
    g.imageSmoothingQuality = 'high';
    g.drawImage(land(), x0, z0, x1 - x0, z1 - z0);

    // The open sanctuary, al-Hijr and the Kaaba.
    g.fillStyle = 'rgba(250, 240, 214, 0.55)';
    g.beginPath();
    g.arc(0, 0, SANCTUARY_RADIUS, 0, Math.PI * 2);
    g.fill();

    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [walls, wide, color] of [[YARD_WALLS, 0.9, '#6d5234'], [CEMETERY_WALLS, 1.5, '#5c452c']] as const) {
      g.strokeStyle = color;
      g.lineWidth = Math.max(wide, 0.7 / s);
      g.beginPath();
      for (const line of walls) line.forEach(([x, z], i) => (i ? g.lineTo(x, z) : g.moveTo(x, z)));
      g.stroke();
    }
    g.lineWidth = Math.max(0.45, 0.5 / s);
    const [vx, vz] = [w / 2 / s + 12, h / 2 / s + 12];
    for (const p of PLAN) {
      if (!p.built || Math.abs(p.x - this.cx) > vx || Math.abs(p.z - this.cz) > vz) continue;
      g.save();
      g.translate(p.x, p.z);
      g.rotate(-p.rot);
      g.fillStyle = p.kind === 't' ? '#33291f' : p.kind === 'u' ? '#d8c8a6' : p.kind === 'p' ? '#efe2c2' : p.name && p.name !== '*' ? '#c98f55' : '#cfa877';
      g.strokeStyle = '#6a4a2a';
      g.beginPath();
      g.rect(-p.w / 2, -p.d / 2, p.w, p.d);
      g.fill();
      g.stroke();
      g.restore();
    }
    for (const [x, z, size] of TREES) {
      g.fillStyle = '#4b6b32';
      g.beginPath();
      g.arc(x, z, 2 + size, 0, Math.PI * 2);
      g.fill();
    }
    g.save();
    g.rotate(-KAABA.yaw);
    g.fillStyle = '#2b2620';
    g.fillRect(-KAABA.halfX, -KAABA.halfZ, KAABA.halfX * 2, KAABA.halfZ * 2);
    g.strokeStyle = '#8d7a5c';
    g.lineWidth = 1.3;
    g.beginPath();
    g.arc(0, -KAABA.halfZ, 8, Math.PI + 0.2, Math.PI * 2 - 0.2);
    g.stroke();
    g.restore();
    g.restore();
    this.marks();
    this.north();
  }

  private marks(): void {
    const { g, zoom, w, h } = this;
    const r = this.mark;
    const family = getComputedStyle(this.canvas).fontFamily;
    const chosen = this.chosen && 'id' in this.chosen ? this.chosen.id : null;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const taken: Array<[number, number, number, number]> = [];
    const order = [...this.o.places].sort((a, b) => Number(b.id === chosen) - Number(a.id === chosen) || b.rank - a.rank);
    for (const p of [...order].reverse()) {
      const [x, y] = this.toScreen(p.x, p.z);
      if (x < -20 || y < -20 || x > w + 20 || y > h + 20) continue;
      const big = p.id === chosen ? 1.35 : 1;
      g.fillStyle = KIND_COLORS[p.kind];
      g.strokeStyle = p.id === chosen ? '#ffffff' : 'rgba(255, 250, 238, 0.92)';
      g.lineWidth = p.id === chosen ? 3 : 1.6;
      g.beginPath();
      g.arc(x, y, (p.n ? r : r * 0.62) * big, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      if (p.n) {
        g.fillStyle = '#fff';
        g.font = `700 ${Math.round(r * 1.08 * big)}px ${family}`;
        g.fillText(num(p.n), x, y + 0.5);
      }
      taken.push([x - r, y - r, x + r, y + r]);
    }
    // Names where there is room for them.
    const size = clamp(10.5 + zoom, 11, 14);
    g.font = `600 ${size}px ${family}`;
    for (const p of order) {
      if (zoom < (p.kind === 'house' ? 1.7 : p.kind === 'market' || p.kind === 'valley' ? 0.95 : 0.55) && p.id !== chosen && p.id !== 'kaaba') continue;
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

  /** The map is not to one scale with the land, so it carries only its north. */
  private north(): void {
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
  }

  dispose(): void {
    this.observer.disconnect();
  }
}

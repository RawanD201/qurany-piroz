/**
 * Names in the landscape: a small label over a place, for the few places that matter
 * most from where the camera is. Labels keep clear of each other and of the controls,
 * hide behind mountains and the Kaaba, and open the place's panel when chosen.
 */
import { Vector3, type PerspectiveCamera } from 'three';
import type { NamedPlace, PlaceId } from '../world/places';
import { behindKaaba } from '../world/layout';
import { terrainHeight } from '../world/terrainHeight';
import { h } from './dom';

export interface NamesView {
  camera: PerspectiveCamera;
  places: readonly NamedPlace[];
  /** The place one is shown the way to: named from any distance. */
  goal: PlaceId | null;
  /** Most labels at once. */
  most: number;
  /** Pixels kept free at the top and bottom. */
  top: number;
  bottom: number;
}

interface Label {
  el: HTMLButtonElement;
  place: NamedPlace;
  w: number;
  on: boolean;
  /** Seconds since it was last chosen; a label fades before it stops moving. */
  gone: number;
  x: number;
  y: number;
}

const FADE = 0.5;
const PICK_EVERY = 0.2;

export class Names {
  readonly layer = h('div', { class: 'mk-names' });
  private readonly labels = new Map<NamedPlace, Label>();
  private wait = 0;
  private readonly p = new Vector3();
  private readonly shown: Label[] = [];

  constructor(
    private readonly name: (p: NamedPlace) => string,
    private readonly open: (p: NamedPlace) => void,
  ) {}

  clear(): void {
    for (const l of this.labels.values()) l.el.remove();
    this.labels.clear();
    this.shown.length = 0;
    this.wait = 0;
  }

  update(dt: number, view: NamesView | null): void {
    this.wait -= dt;
    if (!view) {
      for (const l of this.shown) this.hide(l);
    } else if (this.wait <= 0) {
      this.wait = PICK_EVERY;
      this.pick(view);
    }
    if (!this.shown.length) return;
    const cam = view?.camera;
    const [W, H] = [this.layer.clientWidth, this.layer.clientHeight];
    for (let i = this.shown.length - 1; i >= 0; i--) {
      const l = this.shown[i];
      if (!l.on) {
        l.gone += dt;
        if (l.gone > FADE) {
          l.el.hidden = true;
          this.shown.splice(i, 1);
          continue;
        }
      }
      if (!cam || !this.project(cam, l.place, W, H)) continue;
      l.x = this.p.x;
      l.y = this.p.y;
      l.el.style.transform = `translate(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }

  /** The label nearest a point of the picture (normalised device coordinates), within `reach` pixels. */
  nearest(ndcX: number, ndcY: number, reach: number): NamedPlace | null {
    const [cx, cy] = [((ndcX + 1) / 2) * this.layer.clientWidth, ((1 - ndcY) / 2) * this.layer.clientHeight];
    let best: NamedPlace | null = null;
    let near = 1;
    for (const l of this.shown) {
      if (!l.on) continue;
      const d = Math.hypot((l.x - cx) / (reach + l.w / 2), (l.y - 10 - cy) / reach);
      if (d < near) {
        near = d;
        best = l.place;
      }
    }
    return best;
  }

  private hide(l: Label): void {
    if (!l.on) return;
    l.on = false;
    l.gone = 0;
    l.el.classList.remove('is-on');
  }

  /** Writes pixels into this.p; false when the point is behind the camera. */
  private project(cam: PerspectiveCamera, at: NamedPlace, W: number, H: number): boolean {
    this.p.set(at.x, at.y, at.z).applyMatrix4(cam.matrixWorldInverse);
    if (this.p.z > -1) return false;
    this.p.applyMatrix4(cam.projectionMatrix);
    this.p.set((this.p.x * 0.5 + 0.5) * W, (0.5 - this.p.y * 0.5) * H, 0);
    return true;
  }

  /** True when a mountain, or the Kaaba, stands between the camera and the place. */
  private hidden(cam: PerspectiveCamera, at: NamedPlace): boolean {
    const c = cam.position;
    if (!at.inside && behindKaaba(c, at)) return true;
    for (let i = 1; i < 22; i++) {
      const t = (i / 22) ** 1.4;
      if (terrainHeight(c.x + (at.x - c.x) * t, c.z + (at.z - c.z) * t) > c.y + (at.y - c.y) * t + 1) return true;
    }
    return false;
  }

  private pick(view: NamesView): void {
    const cam = view.camera;
    const [W, H] = [this.layer.clientWidth, this.layer.clientHeight];
    const found: Array<{ place: NamedPlace; x: number; y: number; score: number }> = [];
    for (const place of view.places) {
      const dist = Math.hypot(place.x - cam.position.x, place.y - cam.position.y, place.z - cam.position.z);
      const on = this.labels.get(place)?.on ?? false;
      const goal = place.id === view.goal;
      if (!goal && (dist < place.near * (on ? 0.85 : 1) || dist > place.far * (on ? 1.06 : 1))) continue;
      if (!this.project(cam, place, W, H)) continue;
      const { x, y } = this.p;
      if (x < 40 || x > W - 40 || y < view.top + 24 || y > H - view.bottom) continue;
      found.push({ place, x, y, score: goal ? Infinity : (place.rank / (0.22 + dist / place.far)) * (on ? 1.3 : 1) });
    }
    found.sort((a, b) => b.score - a.score);
    const kept: Array<{ x: number; y: number; w: number }> = [];
    const chosen = new Set<NamedPlace>();
    let looks = 0;
    for (const f of found) {
      if (kept.length >= view.most || looks > view.most * 3) break;
      const w = this.labels.get(f.place)?.w ?? this.name(f.place).length * 8 + 26;
      if (f.x - w / 2 < 8 || f.x + w / 2 > W - 8) continue;
      if (kept.some((k) => Math.abs(k.x - f.x) < (k.w + w) / 2 + 12 && Math.abs(k.y - f.y) < 34)) continue;
      looks++;
      if (this.hidden(cam, f.place)) continue;
      kept.push({ x: f.x, y: f.y, w });
      chosen.add(f.place);
    }
    for (const l of this.shown) if (!chosen.has(l.place)) this.hide(l);
    for (const place of chosen) {
      let l = this.labels.get(place);
      if (!l) {
        const el = h('button', { class: `mk-name mk-name-${place.kind}`, type: 'button', tabindex: -1, on: { click: () => this.open(place) } }, [h('span', {}, [this.name(place)])]);
        this.layer.appendChild(el);
        l = { el, place, w: el.offsetWidth, on: false, gone: FADE, x: 0, y: 0 };
        this.labels.set(place, l);
      }
      l.el.classList.toggle('is-goal', place.id === view.goal);
      if (l.on) continue;
      l.on = true;
      l.el.hidden = false;
      if (!this.shown.includes(l)) this.shown.push(l);
      const el = l.el;
      requestAnimationFrame(() => el.classList.add('is-on'));
    }
  }
}

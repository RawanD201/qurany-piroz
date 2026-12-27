/**
 * The sky as a small round plan: overhead in the middle, the horizon at the rim,
 * and at the top whatever the visitor is facing. Shows where the sun and the moon are.
 */
import { DEG, TAU } from '../core/math';
import type { SkyState } from '../sky/SkyState';
import type { Horizontal } from '../sky/astronomy';
import { svg } from './dom';

const R = 40;

/** The lit part of the moon's face, bright side to the right. */
export function moonPath(lit: number, r: number): string {
  const bend = Math.abs(1 - 2 * lit) * r;
  return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${bend.toFixed(2)} ${r} 0 0 ${lit < 0.5 ? 0 : 1} 0 ${-r}z`;
}

export class SkyDial {
  readonly el: SVGSVGElement;
  private readonly turn = svg('g');
  private readonly sun = svg('g', { class: 'mk-dial-sun' });
  private readonly moon = svg('g', { class: 'mk-dial-moon' });
  private readonly face = svg('path', { class: 'mk-dial-lit' });
  private readonly letters: SVGTextElement[] = [];
  private readonly disc = svg('circle', { r: R, class: 'mk-dial-sky' });
  private yaw = 0;

  /** `compass`: north, east, south, west; a small dial has room only for north. */
  constructor(compass: readonly string[], size: number) {
    this.letters = (size > 120 ? compass : compass.slice(0, 1)).map((c, i) => svg('text', { class: i ? 'mk-dial-side' : 'mk-dial-north', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, [c]));
    this.sun.append(svg('circle', { r: 5.2 }));
    this.moon.append(svg('circle', { r: 4.8, class: 'mk-dial-dark' }), this.face);
    this.turn.append(...[0, 90, 180, 270].map((a) => svg('line', { x1: 0, y1: -R + 1, x2: 0, y2: -R + 5, transform: `rotate(${a})` })), ...this.letters, this.sun, this.moon);
    this.el = svg('svg', { viewBox: '-54 -54 108 108', width: size, height: size, class: 'mk-dial', 'aria-hidden': 'true' }, [
      this.disc,
      svg('circle', { r: R * 0.5, class: 'mk-dial-ring' }),
      svg('path', { d: 'M-4 -47.5L0 -53L4 -47.5z', class: 'mk-dial-ahead' }),
      this.turn,
    ]);
    this.heading(0);
  }

  private put(el: SVGElement, { az, alt }: Horizontal): void {
    // Bodies below the horizon wait dimly just outside the rim.
    const r = alt >= 0 ? R * (1 - alt / (90 * DEG)) : R + 1.5;
    el.setAttribute('transform', `translate(${(Math.sin(az) * r).toFixed(1)} ${(-Math.cos(az) * r).toFixed(1)}) rotate(${(-this.degrees()).toFixed(1)})`);
    el.classList.toggle('is-down', alt < -0.6 * DEG);
  }

  private degrees(): number {
    return this.yaw / DEG;
  }

  /** Turned with the view: `yaw` as the camera has it (0 looks north, growing to the left). */
  heading(yaw: number): void {
    this.yaw = ((yaw % TAU) + TAU) % TAU;
    this.turn.setAttribute('transform', `rotate(${this.degrees().toFixed(1)})`);
    this.letters.forEach((l, i) => {
      const a = i * 90 * DEG;
      // Upright and wholly within the rim, however long the word.
      const wide = Math.max(3.5, (l.textContent?.length ?? 1) * 2.1);
      const r = R - 5 - Math.abs(Math.sin(a + this.yaw)) * wide - Math.abs(Math.cos(a + this.yaw)) * 4.5;
      l.setAttribute('transform', `translate(${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}) rotate(${(-this.degrees()).toFixed(1)})`);
    });
  }

  update(sky: SkyState): void {
    this.put(this.sun, sky.sun);
    this.put(this.moon, sky.moon);
    this.face.setAttribute('d', moonPath(sky.lit, 4.8));
    this.face.setAttribute('transform', sky.waxing ? '' : 'scale(-1 1)');
    this.disc.setAttribute('fill-opacity', (0.2 + 0.6 * sky.day).toFixed(2));
  }
}

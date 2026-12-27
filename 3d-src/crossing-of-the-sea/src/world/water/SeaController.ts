import { clamp01, easeInOutSine } from '../../core/math';
import type { ISeaController, SeaPhase } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import {
  SEA_FULLY_CLOSED_FRONT,
  SEA_FULLY_OPEN_FRONT,
  type SeaState,
  calmSeaState,
  isFullyOpen,
  overallOpenness,
} from '../seaMath';

interface Anim {
  kind: 'open' | 'close';
  t: number;
  duration: number;
  from: number;
}

/** Seconds for the post-closing swell to settle back to a calm sea. */
const SETTLE_SECONDS = 22;

/**
 * Drives the parting and the closing of the sea. The speeds are artistic:
 * the Quran does not describe how quickly the sea parted or closed.
 */
export class SeaController implements ISeaController {
  private readonly st: SeaState = calmSeaState();
  private ph: SeaPhase = 'calm';
  private anim: Anim | null = null;
  private settle = 0;
  private time = 0;
  private readonly listeners = new Set<(p: SeaPhase) => void>();

  constructor(private readonly shared: SharedUniforms) {
    this.write();
  }

  get state(): Readonly<SeaState> {
    return this.st;
  }

  get phase(): SeaPhase {
    return this.ph;
  }

  get openness(): number {
    return overallOpenness(this.st);
  }

  get isFullyOpen(): boolean {
    return isFullyOpen(this.st);
  }

  /** 0..1 progress of the current open/close animation (1 when idle). */
  get animationProgress(): number {
    return this.anim ? clamp01(this.anim.t) : 1;
  }

  onPhaseChange(cb: (phase: SeaPhase) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private setPhase(p: SeaPhase): void {
    if (p === this.ph) return;
    this.ph = p;
    for (const cb of [...this.listeners]) cb(p);
  }

  setCalm(): void {
    this.anim = null;
    this.st.openFront = 0;
    this.st.closeFront = 0;
    this.st.turbulence = 0;
    this.settle = 0;
    this.write();
    this.setPhase('calm');
  }

  setOpen(): void {
    this.anim = null;
    this.st.openFront = SEA_FULLY_OPEN_FRONT;
    this.st.closeFront = 0;
    this.st.turbulence = 0;
    this.settle = 0;
    this.write();
    this.setPhase('open');
  }

  open(durationSeconds = 14): void {
    if (this.ph === 'closing' || this.ph === 'settling') {
      this.st.closeFront = 0;
      this.st.openFront = 0;
      this.st.turbulence = 0;
    }
    if (this.isFullyOpen) {
      this.setPhase('open');
      return;
    }
    this.anim = { kind: 'open', t: 0, duration: Math.max(0.1, durationSeconds), from: this.st.openFront };
    this.setPhase('opening');
  }

  close(durationSeconds = 9): void {
    if (this.ph === 'calm' || this.ph === 'settling') return;
    if (!this.isFullyOpen) {
      // Closing a partly open sea: finish the parting instantly first so the
      // closing front sweeps a consistent passage.
      this.st.openFront = SEA_FULLY_OPEN_FRONT;
    }
    this.anim = { kind: 'close', t: 0, duration: Math.max(0.1, durationSeconds), from: 0 };
    this.st.closeFront = 0;
    this.setPhase('closing');
  }

  triggerRipple(x: number, z: number): void {
    this.shared.uRipple.value.set(x, z, this.time, 1);
  }

  update(dt: number, time: number): void {
    this.time = time;
    const a = this.anim;
    if (a) {
      a.t = Math.min(1, a.t + dt / a.duration);
      if (a.kind === 'open') {
        this.st.openFront = a.from + (SEA_FULLY_OPEN_FRONT - a.from) * easeInOutSine(a.t);
        if (a.t >= 1) {
          this.anim = null;
          this.st.openFront = SEA_FULLY_OPEN_FRONT;
          this.setPhase('open');
        }
      } else {
        // The front runs down the passage at an almost even pace.
        this.st.closeFront = SEA_FULLY_CLOSED_FRONT * (a.t + 0.45 * (easeInOutSine(a.t) - a.t));
        this.st.turbulence = Math.max(this.st.turbulence, clamp01(a.t * 1.4));
        if (a.t >= 1) {
          this.anim = null;
          // A fully closed passage is geometrically identical to a calm sea.
          this.st.openFront = 0;
          this.st.closeFront = 0;
          this.st.turbulence = 1;
          this.settle = 0;
          this.setPhase('settling');
        }
      }
    } else if (this.ph === 'settling') {
      this.settle += dt;
      this.st.turbulence = 1 - clamp01(this.settle / SETTLE_SECONDS);
      if (this.st.turbulence <= 0) {
        this.st.turbulence = 0;
        this.setPhase('calm');
      }
    }
    // Ripple fades out after ~10 s.
    const r = this.shared.uRipple.value;
    if (r.w > 0 && time - r.z > 10) r.w = 0;
    this.write();
  }

  private write(): void {
    this.shared.uOpenFront.value = this.st.openFront;
    this.shared.uCloseFront.value = this.st.closeFront;
    this.shared.uTurbulence.value = this.st.turbulence;
  }

  dispose(): void {
    this.listeners.clear();
  }
}

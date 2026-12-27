/**
 * The timeline of the event told in 105:3–4: birds in flocks are sent against
 * the army and pelt it with stones of baked clay. The verses give no duration,
 * order, direction or mechanics; this timeline is an ARTISTIC RECONSTRUCTION,
 * kept deterministic so chapters can be replayed and skipped exactly.
 *
 * Pure functions (no three.js) plus a small controller that is the only
 * writer of the live EventState.
 */
import { clamp01, smooth01, smoothstep } from '../core/math';
import { createRng } from '../core/noise';
import type { EventPhase, EventState } from '../core/types';

/** Seconds into the sequence. */
export const TIMING = {
  /** Flocks come in from the west until they are over the army. */
  arriveEnd: 40,
  /** Stones begin to fall. */
  peltStart: 38,
  /** The last stones fall. */
  peltEnd: 72,
  /** The flocks leave. */
  departStart: 66,
  departEnd: 84,
  /** Dust settles; the plain is still. */
  settleEnd: 94,
} as const;

export const EVENT_SECONDS = TIMING.settleEnd;

export function phaseAt(t: number): EventPhase {
  if (t < 0) return 'none';
  if (t < TIMING.peltStart) return 'arrival';
  if (t < TIMING.departStart) return 'pelting';
  if (t < TIMING.departEnd) return 'departure';
  if (t < TIMING.settleEnd) return 'settling';
  return 'done';
}

/** Event values at `t` seconds into the sequence (t < 0: nothing has happened). */
export function eventAt(t: number, out?: EventState): EventState {
  const s: EventState = out ?? { phase: 'none', time: -1, progress: 0, arrive: 0, pelting: 0, depart: 0, dust: 0, settled: 0 };
  if (t < 0) {
    s.phase = 'none';
    s.time = -1;
    s.progress = 0;
    s.arrive = 0;
    s.pelting = 0;
    s.depart = 0;
    s.dust = 0;
    s.settled = 0;
    return s;
  }
  const T = TIMING;
  s.phase = phaseAt(t);
  s.time = t;
  s.progress = clamp01(t / EVENT_SECONDS);
  s.arrive = smooth01(t / T.arriveEnd);
  s.pelting = smoothstep(T.peltStart, T.peltStart + 4, t) * (1 - smoothstep(T.peltEnd - 7, T.peltEnd, t));
  s.depart = smoothstep(T.departStart, T.departEnd, t);
  s.dust = smoothstep(T.peltStart + 2, T.peltStart + 20, t) * (1 - 0.85 * smoothstep(T.peltEnd, T.settleEnd, t));
  s.settled = smoothstep(T.peltEnd - 4, T.settleEnd, t);
  return s;
}

/**
 * When each formation unit is reached by the stones (seconds into the
 * sequence): from the head of the army to its rear, with some irregularity.
 * `order` is any increasing measure of distance from the head (0 = first).
 */
export function unitStrikeTimes(order: readonly number[]): number[] {
  const max = Math.max(1e-6, ...order);
  const rng = createRng(4040);
  const first = TIMING.peltStart + 4;
  const last = TIMING.peltEnd - 13;
  return order.map((o) => first + (o / max) * (last - first) + (rng() - 0.5) * 4);
}

/** Seconds after its unit is struck that a soldier falls (flee time included), from its seed (0..1). */
export const SOLDIER_FALL_SPREAD = 7;

/** Keeps the live state and plays the sequence. */
export class EventController {
  readonly state: EventState = eventAt(-1);
  private playing = false;
  private t = -1;
  private aftermath = false;
  private readonly phaseListeners = new Set<(p: EventPhase) => void>();

  /** True when the whole sequence has completed or the aftermath was set directly. */
  get isAftermath(): boolean {
    return this.aftermath || this.state.phase === 'done';
  }

  /** Seconds into the sequence (-1 before it). */
  get time(): number {
    return this.t;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  onPhase(fn: (p: EventPhase) => void): () => void {
    this.phaseListeners.add(fn);
    return () => this.phaseListeners.delete(fn);
  }

  /** Starts the sequence, optionally part-way through. */
  play(from = 0): void {
    this.aftermath = false;
    this.playing = true;
    this.t = Math.max(0, from);
    this.apply();
  }

  /** The time before the event. */
  setBefore(): void {
    this.playing = false;
    this.aftermath = false;
    this.t = -1;
    this.apply();
  }

  /** The completed aftermath. */
  setAftermath(): void {
    this.playing = false;
    this.aftermath = true;
    this.t = EVENT_SECONDS + 1;
    this.apply();
  }

  update(dt: number): void {
    if (!this.playing) return;
    this.t += dt;
    if (this.t >= EVENT_SECONDS + 1) {
      this.t = EVENT_SECONDS + 1;
      this.playing = false;
      this.aftermath = true;
    }
    this.apply();
  }

  private apply(): void {
    const prev = this.state.phase;
    eventAt(this.t, this.state);
    if (this.state.phase !== prev) for (const fn of this.phaseListeners) fn(this.state.phase);
  }
}

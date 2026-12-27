/**
 * Chapter playback: chapter index, time within the chapter, the current shot
 * (and its normalised time), play/pause, the evaluated EnvState, the active
 * caption and the "cut" fade between shots. Free exploration holds the
 * chapter's explore state.
 */
import type { ChapterDef, EnvState, NarrationCue, ShotDef } from '../core/types';
import { EnvTimeline, createEnv } from '../core/env';
import { clamp01, smoothstep } from '../core/math';
import { chapterDuration } from '../content/chapters';

export type PlayMode = 'guided' | 'free';

/** Seconds of the dip to black on each side of a cut between shots. */
export const CUT_HALF = 0.55;

export class Timeline {
  index = 0;
  /** Seconds since the start of the current chapter. */
  time = 0;
  playing = false;
  mode: PlayMode = 'guided';
  readonly env: EnvState = createEnv();

  private readonly evaluators: EnvTimeline[][];
  private readonly starts: number[][];
  private readonly durations: number[];
  private shotIdx = 0;
  private activeCueIndex = -1;

  constructor(readonly chapters: readonly ChapterDef[]) {
    this.evaluators = chapters.map((c) => c.shots.map((s) => new EnvTimeline(s.env)));
    this.starts = chapters.map((c) => {
      let t = 0;
      return c.shots.map((s) => {
        const at = t;
        t += s.duration;
        return at;
      });
    });
    this.durations = chapters.map((c) => chapterDuration(c));
    this.evaluate();
  }

  get chapter(): ChapterDef {
    return this.chapters[this.index];
  }

  get count(): number {
    return this.chapters.length;
  }

  get duration(): number {
    return this.durations[this.index];
  }

  get progress(): number {
    return clamp01(this.time / this.duration);
  }

  get ended(): boolean {
    return this.time >= this.duration;
  }

  get isLast(): boolean {
    return this.index === this.chapters.length - 1;
  }

  get shotIndex(): number {
    return this.shotIdx;
  }

  get shot(): ShotDef {
    return this.chapter.shots[this.shotIdx];
  }

  /** Normalised time (0..1) within the current shot. */
  get shotU(): number {
    if (this.mode === 'free') return this.chapter.explore.u;
    const s = this.shot;
    return clamp01((this.time - this.starts[this.index][this.shotIdx]) / s.duration);
  }

  /** Seconds since the start of the current shot. */
  get shotTime(): number {
    return this.time - this.starts[this.index][this.shotIdx];
  }

  /** 0..1 black dip around cuts between shots (guided playback only). */
  get cut(): number {
    if (this.mode !== 'guided') return 0;
    const starts = this.starts[this.index];
    let k = 0;
    for (let i = 1; i < starts.length; i++) {
      const d = Math.abs(this.time - starts[i]);
      k = Math.max(k, 1 - smoothstep(0, CUT_HALF, d));
    }
    return k;
  }

  get activeCue(): NarrationCue | null {
    return this.activeCueIndex >= 0 ? this.shot.cues[this.activeCueIndex] : null;
  }

  /** Start time of shot i of the current chapter. */
  shotStart(i: number): number {
    return this.starts[this.index][i] ?? 0;
  }

  goTo(index: number, time = 0): void {
    this.index = Math.max(0, Math.min(this.chapters.length - 1, index));
    this.time = Math.max(0, Math.min(time, this.duration));
    this.evaluate();
  }

  update(dt: number): void {
    if (this.playing && this.mode === 'guided') this.time = Math.min(this.time + dt, this.duration);
    this.evaluate();
  }

  private evaluate(): void {
    const ch = this.chapter;
    if (this.mode === 'free') {
      this.shotIdx = ch.explore.shot;
      this.evaluators[this.index][this.shotIdx].evaluate(ch.explore.u, this.env);
      this.activeCueIndex = -1;
      return;
    }
    const starts = this.starts[this.index];
    let s = 0;
    while (s < starts.length - 1 && this.time >= starts[s + 1]) s++;
    this.shotIdx = s;
    this.evaluators[this.index][s].evaluate(this.shotU, this.env);
    this.activeCueIndex = -1;
    const t = this.time - starts[s];
    const cues = ch.shots[s].cues;
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      if (t >= c.at && t < c.at + c.dur) {
        this.activeCueIndex = i;
        break;
      }
    }
  }
}

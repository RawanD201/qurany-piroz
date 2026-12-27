/**
 * Chapter playback: chapter index, time within the chapter, play/pause, the
 * evaluated EnvState (with smooth blending on chapter changes) and the active
 * narration cue.
 */
import type { ChapterDef, EnvState, NarrationCue } from '../core/types';
import { EnvTimeline, copyEnv, createEnv, lerpEnv } from '../core/env';
import { clamp01, easeInOutSine } from '../core/math';

export type PlayMode = 'guided' | 'free';

export class Timeline {
  index = 0;
  /** Seconds since the start of the current chapter. */
  time = 0;
  playing = false;
  mode: PlayMode = 'guided';
  /** Narration pace: chapter time advances by dt × pace (0.75 = slower, more time to read). */
  pace = 1;
  /** The environment for this frame. */
  readonly env: EnvState = createEnv();

  private readonly evaluators: EnvTimeline[];
  private readonly target: EnvState = createEnv();
  private readonly blendFrom: EnvState = createEnv();
  private blendElapsed = 0;
  private blendDuration = 0;
  private activeCueIndex = -1;

  constructor(readonly chapters: readonly ChapterDef[]) {
    this.evaluators = chapters.map((c) => new EnvTimeline(c.env));
    this.evaluate();
  }

  get chapter(): ChapterDef {
    return this.chapters[this.index];
  }

  get count(): number {
    return this.chapters.length;
  }

  /** 0..1 progress through the current chapter. */
  get progress(): number {
    return clamp01(this.time / this.chapter.duration);
  }

  get ended(): boolean {
    return this.time >= this.chapter.duration;
  }

  get isLast(): boolean {
    return this.index === this.chapters.length - 1;
  }

  /** The narration cue on screen now (guided mode only), or null. */
  get activeCue(): NarrationCue | null {
    return this.activeCueIndex >= 0 ? this.chapter.cues[this.activeCueIndex] : null;
  }

  /**
   * Switch chapter. 'smooth' blends the environment from its current state over
   * `blendSeconds`; 'snap' jumps immediately (use behind a fade).
   */
  goTo(index: number, transition: 'smooth' | 'snap', time = 0, blendSeconds = 3.5): void {
    this.index = Math.max(0, Math.min(this.chapters.length - 1, index));
    this.time = Math.max(0, time);
    if (transition === 'smooth') {
      copyEnv(this.blendFrom, this.env);
      this.blendElapsed = 0;
      this.blendDuration = blendSeconds;
    } else {
      this.blendDuration = 0;
    }
    this.evaluate();
  }

  /** Advance by dt seconds (only while playing). */
  update(dt: number): void {
    if (this.playing) {
      this.time = Math.min(this.time + dt * this.pace, this.chapter.duration);
    }
    if (this.blendDuration > 0) {
      this.blendElapsed += dt;
      if (this.blendElapsed >= this.blendDuration) this.blendDuration = 0;
    }
    this.evaluate();
  }

  private evaluate(): void {
    this.evaluators[this.index].evaluate(this.progress, this.target);
    if (this.blendDuration > 0) {
      const t = easeInOutSine(this.blendElapsed / this.blendDuration);
      lerpEnv(this.env, this.blendFrom, this.target, t);
    } else {
      copyEnv(this.env, this.target);
    }

    this.activeCueIndex = -1;
    if (this.mode === 'guided') {
      const cues = this.chapter.cues;
      for (let i = 0; i < cues.length; i++) {
        const c = cues[i];
        if (this.time >= c.at && this.time < c.at + c.dur) {
          this.activeCueIndex = i;
          break;
        }
      }
    }
  }
}

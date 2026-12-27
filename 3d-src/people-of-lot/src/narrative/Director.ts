import type * as THREE from 'three';
import { Emitter } from '../core/events';
import type { DirectorEvents, ICameraRig, IDirector } from '../core/modules';
import type { ChapterDefinition, DirectorState, WorldControl } from '../core/types';

export interface DirectorOptions {
  chapters: readonly ChapterDefinition[];
  world: WorldControl;
  rig: ICameraRig;
  /** Seconds to wait at the end of a chapter before auto-advancing. */
  autoAdvanceDelay?: number;
}

/**
 * Runs the scripted guided narrative: applies each chapter's world snapshot,
 * fires its timeline events, plays its camera shots and reports narration.
 * Fully local and deterministic — no network service is involved.
 */
export class Director implements IDirector {
  readonly chapters: readonly ChapterDefinition[];
  autoAdvance = true;
  private readonly world: WorldControl;
  private readonly rig: ICameraRig;
  private readonly emitter = new Emitter<DirectorEvents>();
  private readonly delay: number;
  private fired = new Set<number>();
  private countdown: number | null = null;
  private readonly st: DirectorState = {
    active: false,
    chapterIndex: -1,
    chapterId: null,
    time: 0,
    duration: 0,
    paused: false,
    narrationIndex: -1,
    finished: false,
    chapterEnded: false,
  };

  constructor(opts: DirectorOptions) {
    this.chapters = opts.chapters;
    this.world = opts.world;
    this.rig = opts.rig;
    this.delay = opts.autoAdvanceDelay ?? 7;
  }

  get state(): Readonly<DirectorState> {
    return this.st;
  }

  get autoAdvanceIn(): number | null {
    return this.countdown;
  }

  on<K extends keyof DirectorEvents>(type: K, cb: (payload: DirectorEvents[K]) => void): () => void {
    return this.emitter.on(type, cb);
  }

  private emitState(): void {
    this.emitter.emit('state', { ...this.st });
  }

  start(index = 0): void {
    this.st.active = true;
    this.st.finished = false;
    this.goTo(index);
  }

  goTo(index: number): void {
    const i = Math.max(0, Math.min(this.chapters.length - 1, index));
    const ch = this.chapters[i];
    this.st.active = true;
    this.st.chapterIndex = i;
    this.st.chapterId = ch.id;
    this.st.time = 0;
    this.st.duration = ch.duration;
    this.st.paused = false;
    this.st.narrationIndex = -1;
    this.st.chapterEnded = false;
    this.st.finished = false;
    this.countdown = null;
    this.fired = new Set();
    this.world.applySnapshot(ch.initial);
    this.rig.play(ch.shots, { blendIn: 2.5 });
    this.emitter.emit('chapterStart', { index: i });
    this.processTimeline();
    this.emitState();
  }

  seek(index: number, time: number): void {
    const i = Math.max(0, Math.min(this.chapters.length - 1, index));
    const ch = this.chapters[i];
    const at = Math.max(0, Math.min(ch.duration - 0.1, time));
    this.st.active = true;
    this.st.chapterIndex = i;
    this.st.chapterId = ch.id;
    this.st.time = at;
    this.st.duration = ch.duration;
    this.st.narrationIndex = -1;
    this.st.chapterEnded = false;
    this.st.finished = false;
    this.countdown = null;
    this.fired = new Set();
    this.world.applySnapshot(ch.initial);
    // Everything that has happened by then, in its order and each in its time.
    const due = ch.events.map((e, k) => ({ e, k })).filter(({ e }) => e.at <= at);
    due.sort((a, b) => a.e.at - b.e.at);
    let now = 0;
    for (const { e, k } of due) {
      this.world.pass(e.at - now);
      now = e.at;
      this.fired.add(k);
      this.world.runEvent(e);
    }
    this.world.pass(at - now);
    this.rig.play(ch.shots, { blendIn: 0, startTime: at });
    this.emitter.emit('chapterStart', { index: i });
    this.processTimeline();
    this.emitState();
  }

  pause(): void {
    if (!this.st.active || this.st.paused) return;
    this.st.paused = true;
    this.emitState();
  }

  resume(): void {
    if (!this.st.active || !this.st.paused) return;
    this.st.paused = false;
    this.emitState();
  }

  togglePause(): void {
    if (this.st.paused) this.resume();
    else this.pause();
  }

  next(): void {
    if (!this.st.active) return;
    if (this.st.chapterIndex >= this.chapters.length - 1) {
      this.finish();
      return;
    }
    this.goTo(this.st.chapterIndex + 1);
  }

  prev(): void {
    if (!this.st.active) return;
    this.goTo(Math.max(0, this.st.chapterIndex - 1));
  }

  replay(): void {
    if (!this.st.active) return;
    this.goTo(this.st.chapterIndex);
  }

  stop(): void {
    this.st.active = false;
    this.st.paused = false;
    this.countdown = null;
    this.rig.stop();
    this.emitState();
  }

  private finish(): void {
    this.st.finished = true;
    this.st.chapterEnded = true;
    this.countdown = null;
    this.emitter.emit('finished', {});
    this.emitState();
  }

  /** Fires every event and narration line whose time has been reached. */
  private processTimeline(): void {
    const ch = this.chapters[this.st.chapterIndex];
    ch.events.forEach((e, idx) => {
      if (!this.fired.has(idx) && e.at <= this.st.time) {
        this.fired.add(idx);
        this.world.runEvent(e);
      }
    });
    let line = -1;
    ch.narrationTimes.forEach((at, i) => {
      if (at <= this.st.time) line = i;
    });
    if (line !== this.st.narrationIndex) {
      this.st.narrationIndex = line;
      if (line >= 0) this.emitter.emit('narration', { chapterIndex: this.st.chapterIndex, lineIndex: line });
    }
  }

  update(dt: number, camera: THREE.PerspectiveCamera): void {
    if (!this.st.active) return;
    if (!this.st.paused) {
      const ch = this.chapters[this.st.chapterIndex];
      this.st.time = Math.min(this.st.time + dt, ch.duration + 3600);
      this.processTimeline();
      if (!this.st.chapterEnded && this.st.time >= ch.duration) {
        this.st.chapterEnded = true;
        this.emitter.emit('chapterEnd', { index: this.st.chapterIndex });
        if (this.st.chapterIndex >= this.chapters.length - 1) {
          this.finish();
        } else if (this.autoAdvance) {
          // Starts counting from the next frame, so a long frame cannot skip the pause.
          this.countdown = this.delay;
        }
        this.emitState();
      } else if (this.countdown !== null) {
        if (!this.autoAdvance) this.countdown = null;
        else {
          this.countdown -= dt;
          if (this.countdown <= 0) {
            this.countdown = null;
            this.next();
          }
        }
      }
    }
    this.rig.update(this.st.paused ? 0 : dt, camera);
  }

  dispose(): void {
    this.emitter.clear();
    this.rig.stop();
  }
}

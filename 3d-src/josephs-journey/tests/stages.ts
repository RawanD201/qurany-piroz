/** Every stage as it is really built, without a renderer, and its shots played as the app plays them. */
import { PerspectiveCamera } from 'three';
import { CameraDirector } from '../src/app/CameraDirector';
import { CHAPTERS } from '../src/content/chapters';
import { EnvTimeline, createEnv } from '../src/core/env';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FigureState, FrameContext, ShotDef, StageId } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { evaluateBlocking } from '../src/narrative/blocking';
import { FACTORIES } from '../src/world/StageManager';
import type { BaseStage } from '../src/world/stages/BaseStage';

const context = { quality: QUALITY_PRESETS.low, uniforms: createSharedUniforms() };
const built = new Map<StageId, BaseStage>();

export function stageOf(id: StageId): BaseStage {
  let s = built.get(id);
  if (!s) {
    built.set(id, (s = FACTORIES[id](context)));
    s.setActive(true);
  }
  return s;
}

export interface Shot {
  name: string;
  shot: ShotDef;
  stage: BaseStage;
}

export const SHOTS: ReadonlyArray<{ name: string; shot: ShotDef }> = CHAPTERS.flatMap((ch) => ch.shots.map((shot, i) => ({ name: `${ch.id}/${i}`, shot })));

/** Plays shots: camera, figures and animals at any moment. */
export class Play {
  readonly camera = new PerspectiveCamera();
  readonly director = new CameraDirector(this.camera);
  private readonly states: FigureState[] = [];
  private readonly env = createEnv();
  private readonly timelines = new Map<ShotDef, EnvTimeline>();
  people: FigureState[] = [];

  /** The camera first, then the world, as in the app. */
  at(shot: ShotDef, u: number, time: number, dt: number, reducedMotion = false): BaseStage {
    const stage = stageOf(shot.stage);
    this.director.update(stage, shot, u, time, dt, reducedMotion);
    this.world(shot, u, time, dt);
    return stage;
  }

  world(shot: ShotDef, u: number, time: number, dt: number): BaseStage {
    const stage = stageOf(shot.stage);
    let t = this.timelines.get(shot);
    if (!t) this.timelines.set(shot, (t = new EnvTimeline(shot.env)));
    const env = t.evaluate(u, this.env);
    const n = evaluateBlocking({ layout: stage.layout, duration: shot.duration, ways: stage.waysOf(shot) }, shot.actors, u, this.states);
    this.people = this.states.slice(0, n);
    stage.update({ dt, time, env, figures: this.people, camera: this.camera, quality: context.quality, reducedMotion: false, highlight: null } as unknown as FrameContext);
    return stage;
  }
}

/** The highest ground within a step: on a stair, or beside a low floor, one's feet are not in it. */
export function footing(stage: BaseStage, x: number, z: number): number {
  let h = stage.layout.ground(x, z);
  for (const [a, b] of [[0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42]]) {
    const g = stage.layout.ground(x + a, z + b);
    if (g > h && g < h + 0.45) h = g;
  }
  return h;
}

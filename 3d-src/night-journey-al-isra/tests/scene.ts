/** The places of the journey as they are really built, without a renderer, and its story played as the app plays it. */
import { Group, PerspectiveCamera } from 'three';
import { CameraDirector } from '../src/app/CameraDirector';
import { CAMERA_WAYS, CHAPTERS } from '../src/content/chapters';
import { EnvTimeline, createEnv } from '../src/core/env';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { Jerusalem } from '../src/world/Jerusalem';
import { LightPoseSolver } from '../src/world/journeyPath';
import { Makkah } from '../src/world/Makkah';
import { Towns } from '../src/world/Towns';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';

const quality = QUALITY_PRESETS[(process.env.LEVEL as 'low' | undefined) ?? 'low'];
const uniforms = createSharedUniforms();
export const makkah = new Makkah({ quality, uniforms });
export const jerusalem = new Jerusalem({ quality, uniforms });
export const towns = new Towns({ quality, uniforms });
const built = [...makkah.obstacles, ...jerusalem.obstacles, ...towns.obstacles];
export const vegetation = new Vegetation({ quality, uniforms, taken: built, open: CAMERA_WAYS });
export const walk = createWalkWorld([...built, ...vegetation.obstacles], [...makkah.solids, ...jerusalem.solids, ...towns.solids, ...vegetation.solids]);
export const world = new Group();
world.add(makkah.object, jerusalem.object, towns.object, vegetation.object);

/** Plays the chapters: where the camera is at any moment. */
export class Play {
  readonly camera = new PerspectiveCamera(55, 1.6);
  readonly director = new CameraDirector(this.camera, walk.air);
  readonly light = new LightPoseSolver();
  readonly env = createEnv();
  private readonly timelines = CHAPTERS.map((c) => new EnvTimeline(c.env));

  /** Begins a chapter with a cut. */
  begin(chapter: number, u = 0): void {
    this.director.setKeys(CHAPTERS[chapter].camera, CHAPTERS[chapter].duration);
    this.director.cut();
    this.director.snapLight(this.light.update(this.timelines[chapter].evaluate(u, this.env)));
  }

  at(chapter: number, u: number, time: number, dt: number, reduced = false): void {
    this.timelines[chapter].evaluate(u, this.env);
    this.director.update(u, this.light.update(this.env), time, dt, reduced);
  }
}

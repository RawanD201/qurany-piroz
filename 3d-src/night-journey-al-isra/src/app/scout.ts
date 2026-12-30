/** Where the story's camera is at a moment of a chapter, found without moving the camera there. */
import { PerspectiveCamera, type Vector3 } from 'three';
import { CHAPTERS } from '../content/chapters';
import type { Air } from '../controls/solid/guard';
import { EnvTimeline, createEnv } from '../core/env';
import { LightPoseSolver } from '../world/journeyPath';
import { CameraDirector } from './CameraDirector';

export class Scout {
  private readonly camera = new PerspectiveCamera();
  private readonly director: CameraDirector;
  private readonly light = new LightPoseSolver();
  private readonly env = createEnv();

  constructor(air: Air) {
    this.director = new CameraDirector(this.camera, air);
  }

  at(chapter: number, u: number): Vector3 {
    const { env, camera, duration } = CHAPTERS[chapter];
    const pose = this.light.update(new EnvTimeline(env).evaluate(u, this.env));
    this.director.setKeys(camera, duration);
    this.director.cut();
    this.director.snapLight(pose);
    this.director.update(u, pose, 0, 0, true);
    return this.camera.position;
  }
}

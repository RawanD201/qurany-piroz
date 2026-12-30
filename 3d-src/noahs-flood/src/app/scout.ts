/** Where the story's camera is at a moment of a chapter, found without moving the camera there. */
import { PerspectiveCamera } from 'three';
import { terrainHeight } from '../world/terrainHeight';
import { CHAPTERS } from '../content/chapters';
import { EnvTimeline, createEnv } from '../core/env';
import { ArkPoseSolver } from '../world/arkPose';
import { CameraDirector, type View } from './CameraDirector';

export class Scout {
  private readonly camera = new PerspectiveCamera();
  private readonly director = new CameraDirector(this.camera);
  private readonly ark = new ArkPoseSolver();
  private readonly env = createEnv();

  /** `u`: how much of the chapter has gone by (0..1); `time`: the animation clock, for the waves. */
  at(chapter: number, u: number, time: number): View {
    const def = CHAPTERS[chapter];
    new EnvTimeline(def.env).evaluate(u, this.env);
    const ark = this.ark.snap(this.env, time);
    this.director.setChapter(def);
    this.director.update(u, ark, this.env, time, 0, true);
    return { position: this.camera.position, ark };
  }

  /** Where it comes down among the people of the town: nobody is to stand there. */
  low(): Array<[number, number]> {
    const out: Array<[number, number]> = [];
    CHAPTERS.forEach((c, i) => {
      if (!c.env.some((k) => (k.crowd ?? 0) > 0)) return;
      for (let u = 0; u <= 1; u += 0.5 / c.duration) {
        const { x, y, z } = this.at(i, u, 0).position;
        if (y - terrainHeight(x, z) < 3) out.push([x, z]);
      }
    });
    return out;
  }
}

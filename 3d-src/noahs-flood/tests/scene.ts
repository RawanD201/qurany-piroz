/** The land, the town and the ark as they are really built, without a renderer, and the story played as the app plays it. */
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { CameraDirector } from '../src/app/CameraDirector';
import { Scout } from '../src/app/scout';
import { CHAPTERS } from '../src/content/chapters';
import { PlayerController } from '../src/controls/PlayerController';
import { QUALITY_PRESETS } from '../src/core/quality';
import type { FrameContext, WalkWorld } from '../src/core/types';
import { createSharedUniforms } from '../src/core/uniforms';
import { Timeline } from '../src/narrative/Timeline';
import { Ark } from '../src/world/Ark';
import { ArkPoseSolver } from '../src/world/arkPose';
import { Figures } from '../src/world/Figures';
import { WORLD } from '../src/world/layout';
import { Settlement } from '../src/world/Settlement';
import { SolidWorld } from '../src/world/SolidWorld';
import { terrainHeight } from '../src/world/terrainHeight';
import { Vegetation } from '../src/world/Vegetation';

const quality = QUALITY_PRESETS[(process.env.LEVEL as 'low' | undefined) ?? 'low'];
const uniforms = createSharedUniforms();

export const settlement = new Settlement({ quality, uniforms });
export const vegetation = new Vegetation({ quality, uniforms, palms: settlement.palms });
export const ark = new Ark({ quality, uniforms });
export const figures = new Figures({ quality, uniforms });
export const land = new Group();
land.add(settlement.object, vegetation.object, ark.site);

export const camera = new PerspectiveCamera(55, 1.6);
export const timeline = new Timeline(CHAPTERS);
export const solver = new ArkPoseSolver();
const clock = { time: 5 };
export const solid = new SolidWorld({ settlement, vegetation, ark, env: () => timeline.env, pose: () => solver.pose, time: () => clock.time });
export const scout = new Scout();
figures.settle(solid, scout.low());
export const director = new CameraDirector(camera, solid);

const ctx: FrameContext = {
  dt: 0, jumped: false, time: 0, env: timeline.env, ark: solver.pose, camera, quality, reducedMotion: false,
  viewer: { onArk: false, inHold: true, sheltered: false },
};
let seen = -1;

/** One frame, in the order of the app; `lead` moves the camera. */
export function frame(dt: number, lead: () => void = story(dt)): void {
  clock.time += dt;
  timeline.update(dt);
  solver.update(timeline.env, clock.time, dt, false);
  lead();
  ctx.dt = dt;
  ctx.time = clock.time;
  ctx.jumped = timeline.jumps !== seen;
  seen = timeline.jumps;
  settlement.update(ctx);
  ark.update(ctx);
  solid.look();
  figures.update(ctx);
}

const story = (dt: number) => (): void => director.update(timeline.progress, solver.pose, timeline.env, clock.time, dt, false);

/** To a moment of the story, through a fade. */
export function jump(chapter: number, seconds = 0): void {
  timeline.goTo(chapter, 'snap', seconds);
  timeline.playing = true;
  solver.snap(timeline.env, clock.time);
  director.setChapter(timeline.chapter);
  director.cut();
  frame(0);
}

/** Whether the app would glide there from where the camera is. */
export const canGlide = (chapter: number, seconds: number): boolean =>
  director.open(solver.pose, timeline.env, scout.at(chapter, seconds / CHAPTERS[chapter].duration, clock.time));

/** Someone on foot, moved by the visitor's own rules. */
export interface Visitor {
  space: 'world' | 'ark';
  x: number;
  z: number;
  feet: number;
  /** Takes a step in the world. */
  moveWorldDelta(dx: number, dz: number): void;
  spawn(p: (typeof CHAPTERS)[number]['spawn']): void;
  /** Where the eyes are. */
  readonly eye: Vector3;
  applyCamera(dt: number): void;
}

export const walk: WalkWorld = {
  groundHeight: terrainHeight,
  waterLevel: () => timeline.env.waterLevel,
  arkSurfaces: ark.surfaces,
  solid,
  ark: () => solver.pose,
  boundsRadius: WORLD.playRadius,
};

/** The controller without its buttons, which need a browser. */
export function visitor(): Visitor {
  const none = (): void => undefined;
  const o: unknown = Object.assign(Object.create(PlayerController.prototype) as object, {
    walk, camera, x: 0, z: 0, feet: 0, feetSmooth: 0, yaw: 0, pitch: 0, space: 'world', surface: null, pushed: [0, 0], blockedTimer: 0, lastArkYaw: 0,
    tmp: new Vector3(), tmp2: new Vector3(), eye: new Vector3(), viewer: {}, euler: camera.rotation.clone(), controls: { fieldOfView: 55 },
    walker: { stop: none }, head: { release: none },
  });
  return o as Visitor;
}

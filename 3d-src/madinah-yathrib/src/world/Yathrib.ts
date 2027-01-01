/**
 * The oasis of Yathrib shortly before the Hijrah, or some years after it (core/era.ts): quarters of clans that lived apart, each
 * with its lanes, courtyards, tower-houses, wells and walled palm gardens, on true ground
 * between the lava fields. Built after the plan (map/plan.ts).
 *
 * Where the Prophet's Mosque was soon to be built lies a drying floor of dates; in the later
 * time the mosque stands there with the rooms of his family (town/mosque.ts), empty. Idols and weapons are left out, and nobody stands for anyone known by name.
 */
import { Group } from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { LampLight } from '../gfx/nightLight';
import { oasis, type Plan } from './map/plan';
import { terrainHeight } from './terrainHeight';
import { YATHRIB_STYLE } from './town/HouseBuilder';
import { Town } from './town/Town';
import { toWorld, type Block, type Building } from './town/building';
import { thingsOf, type Things } from './town/things';

export interface YathribOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Courtyards can be entered: only their walls and rooms stand in the way. */
function solidsOf(b: Building): Obstacle[] {
  const box = (r: Pick<Block, 'lx' | 'lz' | 'w' | 'd'>, high: number): Obstacle => {
    const [x, z] = toWorld(b, r.lx, r.lz);
    return { kind: 'box', x, z, halfX: r.w / 2, halfZ: r.d / 2, yaw: b.rot, top: b.baseY + high };
  };
  // The parapets rise a little above the roofs.
  const roof = Math.max(...b.rooms.map((r) => r.h)) + (b.kind === 'tower' ? 0.85 : 0.6);
  return b.kind === 'compound' ? [...b.walls.map((w) => box(w, w.h + 0.15)), ...b.rooms.map((r) => box(r, r.h + 0.6))] : [box({ lx: 0, lz: 0, w: b.w, d: b.d }, roof)];
}

export class Yathrib implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[];
  readonly plan: Plan;
  readonly things: Things;
  readonly town: Town;
  private readonly light: LampLight;

  constructor(o: YathribOptions) {
    this.object.name = 'yathrib';
    this.plan = oasis();
    this.things = thingsOf(this.plan);
    this.obstacles = [...this.plan.buildings.flatMap(solidsOf), ...this.things.obstacles];
    this.town = new Town({ ...o, style: YATHRIB_STYLE, buildings: this.plan.buildings, things: this.things.things, ground: terrainHeight });
    this.object.add(this.town.object);
    this.light = new LampLight(this.town.spots, o.uniforms);
  }

  settle(x: number, z: number): void {
    this.town.settle(x, z);
    this.light.follow(x, z);
  }

  update(ctx: FrameContext): void {
    this.town.update(ctx);
    this.light.follow(ctx.camera.position.x, ctx.camera.position.z);
  }

  dispose(): void {
    this.light.dispose();
    this.town.dispose();
    this.object.removeFromParent();
  }
}

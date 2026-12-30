/**
 * Common machinery of a stage: its root group, figures, inspectable objects
 * (invisible pick proxies with marker anchors), the walking model (ground,
 * static obstacles from the layout, and the figures standing there) and clean
 * disposal of everything it created.
 */
import type {
  Vector3} from 'three';
import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  SphereGeometry,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three';
import type { EnvState, FrameContext, Interactable, ObjectId, QualityProfile, ShotDef, Stage, StageId, StageLighting, WalkWorld } from '../../core/types';
export { createWalkWorld } from '../walk';
import type { SharedUniforms } from '../../core/uniforms';
import { EnvTimeline, createEnv } from '../../core/env';
import { CameraGuard } from '../../controls/solid/guard';
import type { StageLayout } from '../../narrative/blocking';
import { planWays, type Ways } from '../../narrative/ways';
import { isAvailable } from '../../content/objects';
import { disposeObject3D } from '../../core/dispose';
import { FigureLayer } from '../creatures/figure';
import { createWalkWorld } from '../walk';
import type { PointLightSpec } from './lights';
import { Standing } from './standing';

export interface StageContext {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export abstract class BaseStage implements Stage {
  readonly object = new Group();
  readonly figures: FigureLayer;
  readonly interactables: Interactable[] = [];
  readonly walk: WalkWorld;
  /** Everything that stands here, people and animals too. */
  readonly standing: Standing;
  /** Keeps a camera out of it. */
  readonly guard: CameraGuard;
  abstract readonly lighting: StageLighting;
  /** True for large stages where shadows follow the camera. */
  readonly followShadows: boolean = false;
  /** Warm point lights this stage wants this frame (see lights.ts). */
  readonly lights: PointLightSpec[] = [];
  protected readonly owned: Array<{ dispose(): void }> = [];
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  protected readonly q: QualityProfile;
  protected readonly U: SharedUniforms;
  private readonly ways = new Map<ShotDef, Ways>();

  constructor(readonly id: StageId, readonly layout: StageLayout, c: StageContext) {
    this.q = c.quality;
    this.U = c.uniforms;
    this.object.name = `stage-${id}`;
    this.object.visible = false;
    this.figures = new FigureLayer(c.quality.shadows);
    this.object.add(this.figures.object);
    const standing = new Standing(this.object, layout);
    this.standing = standing;
    this.walk = createWalkWorld(layout, {
      blocked: (x, z, r) => standing.solids.hit(x, z, r) || standing.doorAt(x, z, r),
      crowd: (x, z, r) => standing.crowd(x, z, r),
    });
    this.guard = new CameraGuard(standing.air, { room: 0.35 });
  }

  update(ctx: FrameContext): void {
    this.standing.see(ctx.figures);
    this.figures.update(ctx.figures, ctx.figures.length, ctx.time, this.U.uNight.value, ctx.reducedMotion);
    this.updateStage(ctx);
  }

  protected abstract updateStage(ctx: FrameContext): void;

  /** Puts the stage's animals where they are in this state of the world. */
  protected placeHerds(_env: Readonly<EnvState>, _time: number): void {}

  /** The ways of a shot's figures around what stands here, the animals and each other; found once. */
  waysOf(shot: ShotDef): Ways {
    let w = this.ways.get(shot);
    if (!w) {
      const env = createEnv();
      const timeline = new EnvTimeline(shot.env);
      w = planWays(this.layout, shot, {
        solids: this.standing.solids,
        herds: (u) => {
          if (this.standing.herds.length) this.placeHerds(timeline.evaluate(u, env), 0);
          return this.standing.herds;
        },
      });
      this.ways.set(shot, w);
    }
    return w;
  }

  setActive(active: boolean): void {
    this.object.visible = active;
  }

  /** Adds a mesh to the stage (optionally casting/receiving shadows). */
  protected mesh(geo: BufferGeometry, mat: Material, opts: { cast?: boolean; receive?: boolean; parent?: Object3D; name?: string } = {}): Mesh {
    const m = new Mesh(geo, mat);
    m.castShadow = !!opts.cast && this.q.shadows;
    m.receiveShadow = (opts.receive ?? true) && this.q.shadows;
    if (opts.name) m.name = opts.name;
    (opts.parent ?? this.object).add(m);
    return m;
  }

  /** An invisible sphere or box used as a pick target. */
  protected proxy(x: number, y: number, z: number, size: number | [number, number, number]): Mesh {
    const geo = typeof size === 'number' ? new SphereGeometry(size, 8, 6) : new BoxGeometry(size[0], size[1], size[2]);
    const m = new Mesh(geo, this.proxyMat);
    m.position.set(x, y, z);
    m.name = 'pick-proxy';
    this.object.add(m);
    return m;
  }

  /** Registers an inspectable object with a fixed (or dynamic) marker anchor. */
  protected inspectable(
    id: ObjectId,
    targets: Object3D[],
    anchor: Vector3 | ((out: Vector3, env: Readonly<EnvState>) => boolean),
    maxDistance = 40,
    available?: (env: Readonly<EnvState>) => boolean,
  ): void {
    const a = anchor;
    this.interactables.push({
      id,
      targets,
      maxDistance,
      isAvailable: (env) => isAvailable(id, env) && (available ? available(env) : true),
      anchor: typeof a === 'function' ? a : (out) => (out.copy(a), true),
    });
  }

  /** Joseph (and Jacob) are inspectable where they appear. */
  protected inspectFigures(): void {
    for (const kind of ['joseph', 'jacob'] as const) {
      const target = new Group();
      const proxy = new Mesh(new BoxGeometry(0.7, 1.8, 0.6), this.proxyMat);
      proxy.position.y = 0.9;
      target.add(proxy);
      this.object.add(target);
      this.interactables.push({
        id: kind,
        targets: [target],
        maxDistance: 30,
        isAvailable: () => {
          const f = this.figures.first(kind);
          if (!f) return false;
          target.position.copy(f.mesh.position);
          target.scale.setScalar(f.mesh.scale.x);
          target.updateMatrixWorld(true);
          return true;
        },
        anchor: (out) => {
          const f = this.figures.first(kind);
          if (!f) return false;
          out.copy(f.mesh.position);
          out.y += 2.2 * f.mesh.scale.x;
          return true;
        },
      });
    }
  }

  dispose(): void {
    for (const o of this.owned) o.dispose();
    this.owned.length = 0;
    this.figures.dispose();
    disposeObject3D(this.object);
    this.proxyMat.dispose();
  }
}

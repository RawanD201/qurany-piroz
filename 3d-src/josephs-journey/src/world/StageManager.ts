/**
 * Builds every stage at load (so switching between them never stalls),
 * shows one at a time, applies its light preset and copies its lamp requests
 * into a fixed rig of point lights (the light count never changes, so no
 * shader recompiles on a switch).
 */
import { Color, Group, PointLight, type Scene } from 'three';
import type { FrameContext, StageId } from '../core/types';
import type { Atmosphere } from '../env/Atmosphere';
import type { BaseStage, StageContext } from './stages/BaseStage';
import { MAX_POINT_LIGHTS } from './stages/lights';
import { STAGE_IDS } from './stages/layouts';
import { HomelandStage } from './stages/homeland/HomelandStage';
import { WellStage } from './stages/well/WellStage';
import { RoadStage } from './stages/road/RoadStage';
import { HouseholdStage } from './stages/household/HouseholdStage';
import { PrisonStage } from './stages/prison/PrisonStage';
import { CourtStage } from './stages/court/CourtStage';
import { DreamStage } from './stages/dream/DreamStage';
import { StorehousesStage } from './stages/storehouses/StorehousesStage';
import { MarketStage } from './stages/market/MarketStage';
import { ReunionStage } from './stages/reunion/ReunionStage';

type Factory = (c: StageContext) => BaseStage;

export const FACTORIES: Record<StageId, Factory> = {
  homeland: (c) => new HomelandStage(c),
  well: (c) => new WellStage(c),
  road: (c) => new RoadStage(c),
  household: (c) => new HouseholdStage(c),
  prison: (c) => new PrisonStage(c),
  court: (c) => new CourtStage(c),
  dream: (c) => new DreamStage(c),
  storehouses: (c) => new StorehousesStage(c),
  market: (c) => new MarketStage(c),
  reunion: (c) => new ReunionStage(c),
};

export class StageManager {
  readonly object = new Group();
  readonly stages = new Map<StageId, BaseStage>();
  active: BaseStage | null = null;
  private readonly rig: PointLight[] = [];
  private readonly tmp = new Color();

  constructor(scene: Scene) {
    this.object.name = 'stages';
    scene.add(this.object);
    for (let i = 0; i < MAX_POINT_LIGHTS; i++) {
      const l = new PointLight(0xffa860, 0, 10, 2);
      l.castShadow = false;
      this.rig.push(l);
      this.object.add(l);
    }
  }

  /** Builds all stages, yielding between them (onStep before each). */
  async build(c: StageContext, onStep: (id: StageId, index: number, total: number) => Promise<void>): Promise<void> {
    let i = 0;
    for (const id of STAGE_IDS) {
      await onStep(id, i++, STAGE_IDS.length);
      const stage = FACTORIES[id](c);
      this.stages.set(id, stage);
      this.object.add(stage.object);
    }
  }

  get(id: StageId): BaseStage {
    const s = this.stages.get(id);
    if (!s) throw new Error(`Stage ${id} not built`);
    return s;
  }

  activate(id: StageId, atmosphere: Atmosphere): BaseStage {
    const next = this.get(id);
    if (this.active === next) return next;
    this.active?.setActive(false);
    next.setActive(true);
    this.active = next;
    atmosphere.setStage(next.lighting, next.followShadows);
    return next;
  }

  update(ctx: FrameContext): void {
    const s = this.active;
    if (!s) return;
    s.update(ctx);
    for (let i = 0; i < this.rig.length; i++) {
      const spec = s.lights[i];
      const l = this.rig[i];
      if (!spec || spec.intensity <= 0.001) {
        l.intensity = 0;
        continue;
      }
      l.position.copy(spec.pos);
      l.color.copy(this.tmp.setHex(spec.color));
      l.intensity = spec.intensity;
      l.distance = spec.distance;
    }
  }

  dispose(): void {
    for (const s of this.stages.values()) {
      try {
        s.dispose();
      } catch (err) {
        console.warn('[joseph] stage dispose failed', err);
      }
    }
    this.stages.clear();
    for (const l of this.rig) l.dispose();
    this.object.clear();
  }
}

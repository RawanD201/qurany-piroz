import * as THREE from 'three';
import type { FrameContext, IWater, QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { Ocean } from './Ocean';
import { SeaController } from './SeaController';
import { Trough } from './Trough';
import { WaterWalls } from './WaterWalls';

export interface WaterOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
}

/** Sea surface + water walls + the sea-state controller. */
export class Water implements IWater {
  readonly object = new THREE.Group();
  readonly sea: SeaController;
  readonly ocean: Ocean;
  readonly walls: WaterWalls;
  readonly trough: Trough;
  /** Picking of the sea is analytic (see Picker); no meshes are raycast. */
  readonly pickables: THREE.Object3D[] = [];
  private quality: QualityProfile;

  constructor(opts: WaterOptions) {
    this.quality = opts.quality;
    this.object.name = 'Water';
    this.sea = new SeaController(opts.shared);
    this.ocean = new Ocean(opts.shared, opts.quality);
    this.walls = new WaterWalls(opts.shared, opts.quality);
    this.trough = new Trough(opts.shared, opts.quality);
    this.object.add(this.ocean.mesh, this.walls.mesh, this.trough.mesh);
  }

  update(ctx: FrameContext): void {
    this.sea.update(ctx.dt, ctx.time);
    this.walls.calmFlow.value = ctx.reducedMotion ? 1 : 0;
    // Walls are only drawn while some part of the passage is parted.
    this.walls.visible = this.sea.phase !== 'calm' && this.sea.phase !== 'settling';
    this.trough.mesh.visible = this.sea.phase === 'opening' || this.sea.phase === 'closing';
  }

  setQuality(q: QualityProfile): void {
    if (q.waterSpacing !== this.quality.waterSpacing) {
      this.ocean.setQuality(q);
      this.trough.setQuality(q);
    }
    if (q.wallSpacing !== this.quality.wallSpacing) this.walls.setQuality(q);
    this.quality = q;
  }

  dispose(): void {
    this.ocean.dispose();
    this.walls.dispose();
    this.trough.dispose();
    this.sea.dispose();
    this.object.removeFromParent();
  }
}

import * as THREE from 'three';
import type { Obstacle } from '../../controls/solid/solids';
import type { FrameContext, QualityProfile } from '../../core/types';
import { Flora, type Plant, type PlantKind } from '../../plants/Flora';
import { Grass } from '../../plants/Grass';
import { FLOOR_Y, PRECINCT, inCity } from '../city/plan';
import { LOCATIONS } from '../layout';
import { patchStandardMaterial } from '../shaders/standardPatch';
import { type SharedUniforms, kitUniforms } from '../sharedUniforms';
import { planting } from './planting';

/** The line of hills between the sea and the valley (z). */
const DIVIDE = 1900;
/** Square around the valley that the grass reads its ground from. */
const MEADOW = { minX: -1760, minZ: 2140, size: 1720 };

/** Palms, trees, bushes, reeds, boulders, and the grass and crops of the valley. */
export class Vegetation {
  readonly object = new THREE.Group();
  /** Desert and shores; the valley of the city. The hills between them hide each from the other. */
  private readonly shores: Flora;
  private readonly valley: Flora;
  private readonly grass: Grass | null;
  private readonly map: THREE.DataTexture | null = null;

  constructor(shared: SharedUniforms, q: QualityProfile, private readonly ground: (x: number, z: number) => number, growth: (x: number, z: number) => number) {
    this.object.name = 'Vegetation';
    const uniforms = kitUniforms(shared);
    const raised = (x: number, z: number): number => (x > PRECINCT.x0 && x < PRECINCT.x1 && z > PRECINCT.z0 && z < PRECINCT.z1 ? FLOOR_Y : ground(x, z));
    const all = planting(q.vegetationScale, raised, growth);
    const grow = (key: string, here: (p: Plant) => boolean): Flora =>
      new Flora({
        uniforms,
        level: q.level,
        shadows: q.shadows,
        ground: raised,
        plants: Object.fromEntries(Object.entries(all).map(([kind, list]) => [kind, list.filter(here)])) as Record<PlantKind, Plant[]>,
        finish: (m, name) => patchStandardMaterial(m, shared, { key: `${key}-${name}`, passageLighting: key === 'shores' }),
      });
    this.shores = grow('shores', (p) => p.z < DIVIDE);
    this.valley = grow('valley', (p) => p.z >= DIVIDE);
    this.object.add(this.shores.object, this.valley.object);
    const count = q.level === 'high' ? 24000 : q.level === 'medium' ? 10000 : 0;
    if (count) {
      const n = 344;
      const data = new Float32Array(n * n * 4);
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const x = MEADOW.minX + ((i + 0.5) / n) * MEADOW.size;
          const z = MEADOW.minZ + ((j + 0.5) / n) * MEADOW.size;
          data.set([ground(x, z), inCity(x, z, 3) ? 0 : growth(x, z), 0.35, 1], (j * n + i) * 4);
        }
      }
      this.map = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.FloatType);
      this.map.minFilter = this.map.magFilter = THREE.LinearFilter;
      this.map.needsUpdate = true;
      this.grass = new Grass({ uniforms, count, map: this.map, bounds: MEADOW, flowers: false, ground });
      this.object.add(this.grass.mesh);
    } else this.grass = null;
  }

  get solids(): Obstacle[] {
    return [...this.shores.solids, ...this.valley.solids];
  }

  update(ctx: FrameContext): void {
    const eye = ctx.camera.position;
    this.valley.object.visible = eye.z > DIVIDE - 700;
    this.shores.object.visible = eye.z < DIVIDE + 200;
    if (this.valley.object.visible) this.valley.update(eye);
    if (this.shores.object.visible) this.shores.update(eye);
    if (!this.grass) return;
    this.grass.mesh.visible = Math.hypot(eye.x - LOCATIONS.city.x, eye.z - LOCATIONS.city.z) < 1100 && eye.y - this.ground(eye.x, eye.z) < 48;
    if (this.grass.mesh.visible) this.grass.update(eye);
  }

  dispose(): void {
    this.shores.dispose();
    this.valley.dispose();
    this.grass?.dispose();
    this.map?.dispose();
    this.object.removeFromParent();
  }
}

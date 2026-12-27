import * as THREE from 'three';
import type { FrameContext, QualityProfile } from '../../core/types';
import { Flora, type Plant, type PlantKind } from '../../plants/Flora';
import { Grass } from '../../plants/Grass';
import { GLSL_RUIN } from '../destruction';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { GROUND_MAP, palmPlacements, reedPlacements, rockPlacements, shrubPlacements, townDistance, treePlacements, tuftPlacements } from '../layout';
import { GLSL_PLATE, plateDistance } from '../plate';
import type { SharedUniforms } from '../sharedUniforms';

/** How far beyond the wall scenery is torn up when the ground is overturned (metres). */
export const RUIN_SCENERY_REACH = 85;

/**
 * Palms, trees, bushes, boulders, grass and the standing crops. What grows near
 * the township is kept apart, so that it is gone once the ground is overturned.
 */
export class Vegetation {
  readonly object = new THREE.Group();
  /** What grows on the land that is turned over; it rides on the plate. */
  readonly within: THREE.Group;
  private readonly town: Flora;
  private readonly near: Flora;
  private readonly rest: Flora;
  private readonly grass: Grass | null;
  private readonly ground: (x: number, z: number) => number;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; info: THREE.Texture; groundMap: THREE.Texture }) {
    this.object.name = 'Vegetation';
    const { quality: q, shared } = opts;
    const k = q.vegetationScale;
    const all: Record<PlantKind, Plant[]> = {
      palm: palmPlacements(k),
      tree: treePlacements(k),
      shrub: shrubPlacements(k),
      tuft: tuftPlacements(k),
      reed: reedPlacements(k),
      rock: rockPlacements(k),
    };
    const ground = (x: number, z: number): number => sampleGrid(opts.grid, x, z);
    this.ground = ground;
    const zone = (p: Plant): number => (plateDistance(p.x, p.z) < -1.5 ? 0 : townDistance(p.x, p.z) < RUIN_SCENERY_REACH ? 1 : 2);
    const flora = (which: number): Flora =>
      new Flora({
        uniforms: shared,
        level: q.level,
        shadows: q.shadows,
        ground,
        plants: Object.fromEntries(Object.entries(all).map(([kind, list]) => [kind, list.filter((p) => zone(p) === which)])),
      });
    this.town = flora(0);
    this.near = flora(1);
    this.rest = flora(2);
    this.within = this.town.object;
    this.object.add(this.near.object, this.rest.object);
    const count = q.level === 'high' ? 26000 : q.level === 'medium' ? 11000 : 0;
    this.grass = count
      ? new Grass({
          uniforms: shared,
          count,
          map: opts.info,
          bounds: GROUND_MAP,
          flowers: true,
          ground,
          hook: {
            uniforms: { uGroundMap: { value: opts.groundMap }, uRuinMap: shared.uRuinMap, uRuinBounds: shared.uRuinBounds, uRuin: shared.uRuin, uPlateMap: shared.uPlateMap, uPit: shared.uPit },
            pars: `uniform sampler2D uGroundMap;\nuniform float uRuin;\n${GLSL_RUIN}\n${GLSL_PLATE}\nfloat cropKind;`,
            // Corn grows along the ridges of its plot.
            place: /* glsl */ `
  vec4 plot = texture2D(uGroundMap, (xz - vec2(${GROUND_MAP.minX.toFixed(1)}, ${GROUND_MAP.minZ.toFixed(1)})) / ${GROUND_MAP.size.toFixed(1)});
  grassCrop = step(0.6, plot.g);
  cropKind = plot.a;
  if (grassCrop > 0.5) {
    vec2 across = vec2(sin(plot.b * 3.14159265), cos(plot.b * 3.14159265));
    float row = dot(xz, across) / 0.92;
    xz += across * (floor(row + 0.5) - row) * 0.92 * 0.72;
  }`,
            ground: /* glsl */ `
  if (grassCrop > 0.5) {
    float ripe = smoothstep(0.25, 0.4, cropKind);
    vGrass = mix(vec3(0.12, 0.165, 0.04), vec3(0.56, 0.41, 0.16), ripe) * (0.8 + aSeed.z * 0.25);
    grassSize = aSeed.z * edge * (aSeed.w < 0.5 ? 0.85 : 1.15) * step(cropKind, 0.75);
  } else {
    grassSize *= 1.0 - smoothstep(0.1, 0.35, plot.r);
  }
  if (uPit > 0.0 && plateAt(xz) < 0.5) grassSize = 0.0;
  if (uRuin > 0.0) {
    vec4 torn = ruinSample(xz);
    grassGround.r += torn.x * uRuin;
    grassSize *= 1.0 - uRuin * smoothstep(0.02, 0.2, torn.w);
  }`,
          },
        })
      : null;
    if (this.grass) this.object.add(this.grass.mesh);
  }

  update(ctx: FrameContext): void {
    const eye = ctx.camera.position;
    if (this.within.visible) this.town.update(eye);
    if (this.near.object.visible) this.near.update(eye);
    this.rest.update(eye);
    if (this.grass) {
      // From high up single blades cannot be made out; the ground's own colour stands for them.
      this.grass.mesh.visible = eye.y - this.ground(eye.x, eye.z) < 48;
      this.grass.update(eye);
    }
  }

  /** Scenery near the township is gone once the ground has been overturned. */
  setRuin(ruin: number): void {
    this.within.visible = ruin < 0.95;
    this.near.object.visible = ruin < 0.55;
  }

  dispose(): void {
    this.town.dispose();
    this.near.dispose();
    this.rest.dispose();
    this.grass?.dispose();
    this.object.removeFromParent();
  }
}

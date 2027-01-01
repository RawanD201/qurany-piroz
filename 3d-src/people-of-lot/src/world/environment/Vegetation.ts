import * as THREE from 'three';
import { type Obstacle, boulder } from '../../controls/obstacles';
import { clamp01 } from '../../core/math';
import type { FrameContext, QualityProfile } from '../../core/types';
import { Flora, type Plant, type PlantKind, standing } from '../../plants/Flora';
import { Grass } from '../../plants/Grass';
import { GLSL_RUIN } from '../destruction';
import { Pebbles } from '../../gfx/Pebbles';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { GROUND_MAP, buildings, groundKind, palmPlacements, reedPlacements, rockPlacements, shrubPlacements, toLocal, townDistance, treePlacements, tuftPlacements } from '../layout';
import { GLSL_PLATE, plateDistance } from '../plate';
import type { SharedUniforms } from '../sharedUniforms';

/** How far beyond the wall scenery is torn up when the ground is overturned (metres). */
export const RUIN_SCENERY_REACH = 85;

/** Inside a house, its walls included. */
function inBuilding(x: number, z: number): boolean {
  return buildings().some((b) => {
    if (Math.abs(b.x - x) > 14 || Math.abs(b.z - z) > 14) return false;
    const [lx, lz] = toLocal(b, x, z);
    return Math.abs(lx) < b.w / 2 + 0.1 && Math.abs(lz) < b.d / 2 + 0.1;
  });
}

/** Trunks and crowns as circles one over another, boulders as they lie. */
function solidPlants(flora: Flora, all: Record<PlantKind, Plant[]>, here: (p: Plant) => boolean, ground: (x: number, z: number) => number): Obstacle[] {
  const out: Obstacle[] = [];
  const [pos, turn, size, v] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3()];
  for (const kind of ['palm', 'tree', 'shrub'] as const) {
    const layers = flora.layers[kind] ?? [];
    const [low, high] = [Math.min(...layers.map((l) => l.from)), Math.max(...layers.map((l) => l.to))];
    for (const p of all[kind].filter(here)) {
      standing(kind, p, ground, pos, turn, size);
      for (const l of layers) {
        v.set(l.x, (l.from + l.to) / 2, l.z).multiply(size).applyQuaternion(turn).add(pos);
        const half = ((l.to - l.from) / 2) * size.y;
        const r = l.r * p.scale;
        // It leans: one side of it is higher than the other.
        out.push({ kind: 'circle', tag: 'plant', x: v.x, z: v.z, r, y0: v.y - half - (l.from > low ? r * 0.06 : 1), y1: v.y + half + (l.to < high ? r * 0.06 : 0) });
      }
    }
  }
  for (const p of all.rock.filter(here)) {
    standing('rock', p, ground, pos, turn, size);
    out.push(boulder('rock', pos, turn, size));
  }
  return out;
}

/**
 * Palms, trees, bushes, boulders, grass and the standing crops. What grows near
 * the township is kept apart, so that it is gone once the ground is overturned.
 */
export class Vegetation {
  readonly object = new THREE.Group();
  /** What grows on the land that is turned over; it rides on the plate. */
  readonly within: THREE.Group;
  /** What of it stands in the way (grass and reeds are walked through), and what is left of that after the overturning. */
  readonly solids: Obstacle[];
  readonly solidsAfter: Obstacle[];
  private readonly town: Flora;
  private readonly near: Flora;
  private readonly rest: Flora;
  private readonly grass: Grass | null;
  private readonly pebbles: Pebbles;
  /** 1 once the ground has been turned over. */
  private ruin = 0;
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
    const solid = (f: Flora, which: number): Obstacle[] => solidPlants(f, all, (p) => zone(p) === which, ground);
    this.solidsAfter = solid(this.rest, 2);
    this.solids = [...this.solidsAfter, ...solid(this.town, 0), ...solid(this.near, 1)];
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
    xz += across * (floor(row + 0.5) - row) * 0.92 * 0.3;
  }`,
            ground: /* glsl */ `
  if (grassCrop > 0.5) {
    float ripe = smoothstep(0.25, 0.4, cropKind);
    vGrass = mix(vec3(0.13, 0.16, 0.06), vec3(0.54, 0.42, 0.21), ripe) * (0.8 + aSeed.z * 0.25);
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
    this.pebbles = new Pebbles({
      uniforms: shared,
      level: q.level,
      ground,
      much: (x, z) => {
        const kind = groundKind(x, z);
        const off = townDistance(x, z);
        // None indoors or on the paving; fewer where many feet go and where the land is ploughed.
        if (kind === 'square' || inBuilding(x, z)) return 0;
        const rise = Math.hypot(ground(x + 1, z) - ground(x - 1, z), ground(x, z + 1) - ground(x, z - 1)) / 2;
        return clamp01((kind === 'fields' ? 0.12 : off < 0 ? 0.3 : 0.4) + rise * 1.6);
      },
      dark: new THREE.Color(0x6b5f50),
      pale: new THREE.Color(0xc2b49a),
    });
    this.object.add(this.pebbles.object);
  }

  update(ctx: FrameContext): void {
    const eye = ctx.camera.position;
    if (this.within.visible) this.town.update(eye);
    if (this.near.object.visible) this.near.update(eye);
    this.rest.update(eye);
    // They lie where the ground was: once it is torn up they are gone.
    if (this.ruin < 0.02) this.pebbles.update(eye);
    else this.pebbles.object.visible = false;
    if (this.grass) {
      // From high up single blades cannot be made out; the ground's own colour stands for them.
      this.grass.mesh.visible = eye.y - this.ground(eye.x, eye.z) < 48;
      this.grass.update(eye);
    }
  }

  /** Scenery near the township is gone once the ground has been overturned. */
  setRuin(ruin: number): void {
    this.ruin = ruin;
    this.within.visible = ruin < 0.95;
    this.near.object.visible = ruin < 0.55;
  }

  dispose(): void {
    this.town.dispose();
    this.near.dispose();
    this.rest.dispose();
    this.grass?.dispose();
    this.pebbles.dispose();
    this.object.removeFromParent();
  }
}

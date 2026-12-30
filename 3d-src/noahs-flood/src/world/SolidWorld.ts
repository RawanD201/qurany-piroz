/**
 * Everything one could run into, in one place: the town (or, after the flood, its ruins), plants
 * and rocks, the building site, the ark with all its parts wherever it is at this moment, and the
 * people and animals. The visitor on foot, the story's camera and the figures all ask here.
 */
import { InstancedMesh, Vector3, type Object3D } from 'three';
import type { Air } from '../controls/solid/guard';
import { Solids } from '../controls/solid/solids';
import type { ArkPose, EnvState, Obstacle } from '../core/types';
import { waveHeightAt } from '../env/waves';
import type { Ark } from './Ark';
import { ARK } from './layout';
import type { Settlement } from './Settlement';
import { landSink, seenHeight, sinkShare, terrainHeight } from './terrainHeight';
import type { Vegetation } from './Vegetation';

export type Space = 'world' | 'ark';

/** People and animals, as they stand now (see Figures). */
export interface Crowd {
  /** How deep a body of radius `r` between two heights reaches into one of them; 0 or less where it touches no one. */
  depth(x: number, z: number, low: number, high: number, r: number): number;
}

/** From its feet to its head. */
const TALL = 1.8;
/** How far the ark's parts reach out from its middle. */
const REACH_X = ARK.beam / 2 + 5.5;
const REACH_Z = ARK.length / 2 + 3;

export interface SolidWorldOptions {
  settlement: Settlement;
  vegetation: Vegetation;
  ark: Ark;
  env: () => Readonly<EnvState>;
  pose: () => Readonly<ArkPose>;
  /** The animation clock, for the waves. */
  time: () => number;
}

/** Whether it and all it belongs to is shown. */
function shown(o: Object3D): boolean {
  for (let p: Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

/** Of a shape that stands in many places, how many of them are shown (the frames go up one by one). */
const count = (o: Object3D): number => (o instanceof InstancedMesh ? o.count : Infinity);

export class SolidWorld {
  crowd: Crowd | null = null;
  private readonly town: Solids;
  private readonly ruins: Solids;
  private readonly plants: Solids;
  private readonly site: Solids;
  private readonly p = new Vector3();
  private readonly doorLeaf: { at: Solids; yaw: number };
  /** The parts of the ark that are shown now. */
  private shownParts: Ark['parts'] = [];

  constructor(private readonly o: SolidWorldOptions) {
    const { settlement, vegetation, ark } = o;
    const take = (list: Obstacle[]): Solids => new Solids(list.splice(0));
    // The lists of drawn pieces are long and wanted only here, so they are taken away.
    this.town = new Solids([...settlement.obstacles, ...settlement.solids.splice(0)]);
    this.ruins = take(settlement.remains);
    this.plants = new Solids([...vegetation.obstacles, ...vegetation.solids.splice(0)]);
    this.site = new Solids(ark.siteObstacles);
    this.doorLeaf = { at: this.leaf(), yaw: ark.door.yaw };
    this.look();
  }

  private leaf(): Solids {
    return new Solids([{ ...this.o.ark.door, space: 'ark' }]);
  }

  /** Once a frame, after the ark has been brought up to date: what of it is shown now. */
  look(): void {
    const { ark } = this.o;
    this.shownParts = ark.parts.filter((p) => shown(p.mesh));
    if (Math.abs(ark.door.yaw - this.doorLeaf.yaw) > 1e-3) Object.assign(this.doorLeaf, { at: this.leaf(), yaw: ark.door.yaw });
  }

  // --------------------------------------------------------------- on the land

  /** Plants on hills that have gone down below the sea are not there. */
  private drowned(x: number, z: number): boolean {
    return landSink(this.o.env()) * sinkShare(x, z) > 1;
  }

  private get dwellings(): Solids {
    return this.o.settlement.postFlood ? this.ruins : this.town;
  }

  /** Whether something that never moves stands there, for a body of radius `r` with its feet at `feet`. */
  readonly landHit = (x: number, z: number, r: number, feet = terrainHeight(x, z)): boolean =>
    this.dwellings.hit(x, z, feet, r) || (this.plants.hit(x, z, feet, r) && !this.drowned(x, z)) || (this.o.ark.site.visible && this.site.hit(x, z, feet, r));

  /** The same whatever the hour: with the town still there and nothing below the sea, for whoever plans a way. */
  readonly standing = (x: number, z: number, r: number): boolean => {
    const feet = terrainHeight(x, z);
    return this.town.hit(x, z, feet, r) || this.plants.hit(x, z, feet, r) || this.site.hit(x, z, feet, r);
  };

  private landHitAt(x: number, y: number, z: number, r: number): boolean {
    return this.dwellings.hitAt(x, y, z, r) || (this.plants.hitAt(x, y, z, r) && !this.drowned(x, z)) || (this.o.ark.site.visible && this.site.hitAt(x, y, z, r));
  }

  // -------------------------------------------------------- the ark, in its space

  private get doorShown(): boolean {
    return this.o.env().arkBuild > 0.93;
  }

  private arkHit(x: number, z: number, feet: number, r: number): boolean {
    if (Math.abs(x) > REACH_X || Math.abs(z) > REACH_Z || feet > ARK.roofY + 3) return false;
    if (this.o.env().arkBuild > 0.05 && this.o.ark.footprint.hit(x, z, feet, r)) return true;
    if (this.doorShown && this.doorLeaf.at.hit(x, z, feet, r)) return true;
    for (const p of this.shownParts) if (p.solids.hit(x, z, feet, r, count(p.mesh))) return true;
    return false;
  }

  /** The same for the finished ark, whatever is shown of it now. */
  readonly stowed = (x: number, z: number, feet: number, r: number): boolean => this.o.ark.parts.some((p) => p.solids.hit(x, z, feet, r));

  private arkHitAt(x: number, y: number, z: number, r: number): boolean {
    if (Math.abs(x) > REACH_X || Math.abs(z) > REACH_Z || y > ARK.roofY + 4) return false;
    if (this.doorShown && this.doorLeaf.at.hitAt(x, y, z, r)) return true;
    for (const p of this.shownParts) if (p.solids.hitAt(x, y, z, r, count(p.mesh))) return true;
    return false;
  }

  // ---------------------------------------------------------------- on foot

  /** Whether a visitor with their feet at `feet` (in the same space) would stand in something that is built or grows. */
  hit(space: Space, x: number, z: number, feet: number, r: number): boolean {
    const { p } = this;
    const { matrix, inverse } = this.o.pose();
    if (space === 'ark') {
      if (this.arkHit(x, z, feet, r)) return true;
      // Within the hull nothing of the land is met, whatever the ark floats over.
      if (Math.abs(x) < ARK.beam / 2) return false;
      p.set(x, feet, z).applyMatrix4(matrix);
      return this.landHit(p.x, p.z, r, p.y);
    }
    if (this.landHit(x, z, r, feet)) return true;
    p.set(x, feet, z).applyMatrix4(inverse);
    return this.arkHit(p.x, p.z, p.y, r);
  }

  /** Moves a visitor out of what they reach into, so that they slide along walls. */
  push(space: Space, at: [number, number], feet: number, r: number): void {
    const { p } = this;
    const { matrix, inverse } = this.o.pose();
    for (let i = 0; i < 2; i++) {
      if (space === 'world') {
        this.dwellings.push(at, feet, r);
        if (!this.drowned(at[0], at[1])) this.plants.push(at, feet, r);
        if (this.o.ark.site.visible) this.site.push(at, feet, r);
        p.set(at[0], feet, at[1]).applyMatrix4(inverse);
        if (Math.abs(p.x) > REACH_X || Math.abs(p.z) > REACH_Z) continue;
      } else p.set(at[0], feet, at[1]);
      const { x, y, z } = p;
      const here: [number, number] = [x, z];
      if (this.o.env().arkBuild > 0.05) this.o.ark.footprint.push(here, y, r);
      if (this.doorShown) this.doorLeaf.at.push(here, y, r);
      for (const part of this.shownParts) part.solids.push(here, y, r, count(part.mesh));
      if (here[0] === x && here[1] === z) continue;
      if (space === 'world') p.set(here[0], y, here[1]).applyMatrix4(matrix);
      else p.set(here[0], y, here[1]);
      at[0] = p.x;
      at[1] = p.z;
    }
  }

  /** How deep a visitor would stand in a person or an animal. */
  crowdAt(space: Space, x: number, z: number, feet: number, r: number): number {
    if (!this.crowd) return 0;
    if (space === 'ark') {
      const p = this.p.set(x, feet, z).applyMatrix4(this.o.pose().matrix);
      return this.crowd.depth(p.x, p.z, p.y, p.y + TALL, r);
    }
    return this.crowd.depth(x, z, feet, feet + TALL, r);
  }

  // ------------------------------------------------------------ in the air

  /** What a camera must not enter, and what it stays above: the land and the sea as they are seen now. */
  readonly air: Air = {
    blockedAt: (x, y, z, r) => {
      if (this.landHitAt(x, y, z, r) || (this.crowd?.depth(x, z, y, y, r) ?? 0) > 0) return true;
      const p = this.p.set(x, y, z).applyMatrix4(this.o.pose().inverse);
      return this.arkHitAt(p.x, p.y, p.z, r);
    },
    groundHeight: (x, z) => this.floor(x, z),
  };

  /** The same in the ark's own space, for a camera that rides with it. */
  readonly arkAir: Air = {
    blockedAt: (x, y, z, r) => {
      if (this.arkHitAt(x, y, z, r)) return true;
      const p = this.p.set(x, y, z).applyMatrix4(this.o.pose().matrix);
      return this.landHitAt(p.x, p.y, p.z, r) || (this.crowd?.depth(p.x, p.z, p.y, p.y, r) ?? 0) > 0;
    },
    // Over the hull, its own floors and roof hold the camera up.
    groundHeight: (x, z) => {
      if (this.o.env().arkBuild > 0.9 && Math.abs(x) < ARK.beam / 2 + 0.5 && Math.abs(z) < ARK.length / 2) return -Infinity;
      const { matrix, position } = this.o.pose();
      const p = this.p.set(x, 0, z).applyMatrix4(matrix);
      return this.floor(p.x, p.z) - position.y;
    },
  };

  private floor(x: number, z: number): number {
    const env = this.o.env();
    return Math.max(seenHeight(x, z, env), env.waterLevel + waveHeightAt(x, z, this.o.time(), env.waves));
  }
}

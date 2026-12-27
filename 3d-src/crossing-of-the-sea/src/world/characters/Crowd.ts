import * as THREE from 'three';
import { smoothstep } from '../../core/math';
import type { CrowdFormation, FrameContext, ICrowd } from '../../core/types';
import { CAMPFIRES, CAMP_RADIUS, LOCATIONS, PASSAGE_HALF_WIDTH, WADE_LIMIT, campTentLayout, israeliteRoute, terrainHeight } from '../layout';
import { type SeaState, isInsideOpenPassage } from '../seaMath';
import { animalModel, type Model } from '../../figures/Company';
import { camelWithPack, donkeyWithPack } from '../../figures/loads';
import { PERSON, UNDYED } from '../../figures/people';
import { type Cast, type FormationSpec, Travellers } from './Travellers';

export interface CrowdOptions extends Cast {
  people: readonly Model[];
  /** When given, figures that end up in the sea (e.g. the passage closed) fade out instead of standing in water. */
  getSeaState?: () => Readonly<SeaState>;
}

const COATS = [0xffffff, 0xe6d8c6, 0xcdb79c, 0xf2e8da];

/**
 * The Children of Israel, shown only as a distant, featureless travelling
 * community (ARTISTIC RECONSTRUCTION). No individual — and no prophet — is
 * singled out or depicted.
 */
export class Crowd implements ICrowd {
  readonly object = new THREE.Group();
  private readonly t: Travellers;
  private _formation: CrowdFormation = 'hidden';
  private readonly specs: Record<Exclude<CrowdFormation, 'hidden'>, FormationSpec>;

  constructor(opts: CrowdOptions) {
    this.object.name = 'Crowd';
    const { quality } = opts;
    const fine = quality.level === 'high' ? 1.35 : quality.level === 'medium' ? 1.7 : 2.3;
    const beast = PERSON.soldier;
    const models = [...opts.people.slice(0, beast), camelWithPack(fine), donkeyWithPack(fine), animalModel('sheep', fine, 2.8), animalModel('goat', fine, 2.8)];
    this.t = new Travellers(
      opts,
      israeliteRoute(20),
      models,
      0,
      [
        { model: PERSON.man, weight: 0.24, tints: UNDYED, scale: [0.95, 1.05] },
        { model: PERSON.man, night: PERSON.torch, weight: 0.06, tints: UNDYED, scale: [0.95, 1.05] },
        { model: PERSON.woman, weight: 0.26, tints: UNDYED, scale: [0.91, 0.98] },
        { model: PERSON.bearer, weight: 0.1, tints: UNDYED, scale: [0.95, 1.05] },
        { model: PERSON.jar, weight: 0.04, tints: UNDYED, scale: [0.91, 0.98] },
        // Children.
        { model: PERSON.man, weight: 0.05, tints: UNDYED, scale: [0.58, 0.75] },
        { model: PERSON.woman, weight: 0.05, tints: UNDYED, scale: [0.56, 0.74] },
        { model: beast, weight: 0.04, tints: COATS, scale: [0.95, 1.05], flock: 3 },
        { model: beast + 1, weight: 0.05, tints: COATS, scale: [0.95, 1.08], flock: 2 },
        { model: beast + 2, weight: 0.07, tints: COATS, scale: [0.9, 1.05], flock: 9 },
        { model: beast + 3, weight: 0.04, tints: COATS, scale: [0.9, 1.05], flock: 7 },
      ],
      quality.crowdCount,
      7001,
      'israelites',
    );
    this.object.add(this.t.group);
    const getSea = opts.getSeaState;
    if (getSea) {
      this.t.coverTest = (x: number, z: number) => terrainHeight(x, z) < WADE_LIMIT && !isInsideOpenPassage(x, z, getSea(), 0);
    }

    const route = this.t.route;
    const U0 = route.project(0, 0);
    const U1 = route.project(LOCATIONS.northShore.x, LOCATIONS.northShore.z);
    const end = route.length;
    const lane = 2 * (PASSAGE_HALF_WIDTH - 7);
    const tents = campTentLayout();
    this.t.prepareScatter(
      LOCATIONS.camp,
      CAMP_RADIUS * 0.95,
      CAMPFIRES,
      (x, z) => tents.every((tt) => Math.hypot(tt.x - x, tt.z - z) > tt.radius + 0.8) && CAMPFIRES.every((f) => Math.hypot(f.x - x, f.z - z) > 2.2),
      7002,
    );
    this.specs = {
      camp: { mode: 'scatter' },
      departing: { mode: 'flow', tail: 8, head: U0 - 25, width: () => 11, speed: 1.35 },
      shore: {
        mode: 'idle',
        tail: U0 - 170,
        // The place where the sea is struck stays empty: nobody there could be taken for Moses.
        head: U0 - 30,
        width: (u) => 30 + 84 * smoothstep(U0 - 170, U0 - 34, u),
        face: { x: 0, z: -400 },
      },
      entering: { mode: 'flow', tail: U0 - 120, head: U0 + 480, width: (u) => (u < U0 ? 46 : lane), speed: 1.55 },
      crossing: { mode: 'flow', tail: U0 + 1240, head: U0 + 1860, width: () => lane, speed: 1.7 },
      // The last of them climb out of the sea.
      leaving: { mode: 'flow', tail: U1 - 420, head: U1 + 90, width: (u) => (u < U1 - 10 ? lane : 70), speed: 1.7 },
      farShore: { mode: 'idle', tail: U1 + 6, head: end, width: (u) => 70 + 40 * smoothstep(U1, end, u), face: { x: 0, z: -1800 } },
    };
  }

  get formation(): CrowdFormation {
    return this._formation;
  }

  get pickables(): THREE.Object3D[] {
    return this.t.meshes;
  }

  get movingFraction(): number {
    return this.t.movingFraction;
  }

  setFormation(f: CrowdFormation, instant = false): void {
    this._formation = f;
    this.t.applyFormation(f === 'hidden' ? { mode: 'hidden' } : this.specs[f], instant);
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return this.t.focus(out);
  }

  /** 0..1: torches carried at night (artistic). */
  setNight(night: number): void {
    this.t.setNight(night > 0.45);
  }

  update(ctx: FrameContext): void {
    this.t.update(ctx.dt, ctx.time, ctx.camera);
  }

  dispose(): void {
    this.t.dispose();
    this.object.removeFromParent();
  }
}

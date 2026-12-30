import * as THREE from 'three';
import { damp, smoothstep, wrapAngle } from '../../core/math';
import type { FrameContext, HouseholdFormation, QualityProfile, WifeState } from '../../core/types';
import type { Throng } from '../../controls/solid/throng';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { DEPARTURE_ROUTE, LOCATIONS, ROUTE_GATE_U, ROUTE_PASS_U, pointOnPolyline } from '../layout';
import { Company, type Model, type Walker, createWalker, personStride, stride } from '../../figures/Company';
import type { Footprints } from '../../figures/Footprints';
import type { FigureMaterials } from '../../figures/material';
import { PERSON } from '../../figures/people';
import type { SharedUniforms } from '../sharedUniforms';

/** Number of silhouettes in the departing group. The Quran does not give a number. */
export const HOUSEHOLD_SIZE = 6;
/** Hurried walking pace along the route (m/s). Reconstruction. */
const PACE = 1.7;
/** Distance between consecutive walkers (m). */
const SPACING = 2.3;
/** Room a walker needs beside the visitor, from the middle of one to the middle of the other (m). */
const APART = 0.65;

/** Who walks in the file: figure, height, sideways of the line (m), shade of undyed cloth. No elder among them. */
const FILE = [
  { model: PERSON.woman, scale: 0.98, side: 0, cloth: 0xa89878 },
  { model: PERSON.bearer, scale: 1.02, side: -0.5, cloth: 0x8b7b62 },
  { model: PERSON.woman, scale: 0.96, side: 0.55, cloth: 0xb9aa8c },
  { model: PERSON.woman, scale: 0.8, side: -0.45, cloth: 0xc4b496 },
  { model: PERSON.man, scale: 1.0, side: 0.5, cloth: 0x9d8a6b },
  { model: PERSON.bearer, scale: 0.99, side: -0.35, cloth: 0xaa9b80 },
] as const;

/**
 * Lot's household and the believers leaving by night (11:81, 15:65; "the last
 * watch of the night", 54:34), shown as a small group of faceless figures
 * walking in file along the reconstructed route. No figure is singled out:
 * Lot himself is not depicted individually. The Quran instructs him to
 * "follow their backs" (15:65), i.e. to walk behind them.
 *
 * Lot's wife "was of those who stayed behind" (7:83, 27:57): one silhouette
 * remains at the doorway while the others leave (one reading; see the
 * information panel for the commentators' views).
 */
export class Household {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly group: Company;
  private readonly behind: Company;
  private readonly walkers: Walker[];
  private readonly tints = FILE.map((f) => new THREE.Color().setHex(f.cloth));
  private readonly wifeWalker = createWalker(0.41, 0.97);
  private readonly wifeTint = new THREE.Color().setHex(0x7e6a50);
  private _formation: HouseholdFormation = 'hidden';
  private _wife: WifeState = 'hidden';
  /** Arc length of the group's head on DEPARTURE_ROUTE. */
  private headU = 0;
  private moving = false;
  private readonly focus = new THREE.Vector3();
  /** Their places among everybody; hers is the last. */
  private readonly bodies: number[];

  constructor(
    private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; models: readonly Model[]; materials: FigureMaterials; prints: Footprints; throng: Throng },
  ) {
    this.object.name = 'Household';
    const company = (capacity: number): Company =>
      new Company({
        uniforms: opts.shared,
        models: opts.models,
        materials: opts.materials,
        prints: opts.prints,
        capacity,
        distances: opts.quality.level === 'low' ? [16, 60] : [45, 140],
        shadows: opts.quality.shadows,
        ground: (x, z) => sampleGrid(opts.grid, x, z),
      });
    this.group = company(HOUSEHOLD_SIZE);
    this.behind = company(1);
    this.walkers = FILE.map((f, i) => {
      const w = createWalker((i * 0.618) % 1, f.scale);
      w.stride = personStride(PACE);
      return w;
    });
    this.bodies = [...this.walkers, this.wifeWalker].map((w) => opts.throng.add(undefined, w.scale));
    for (const m of this.group.meshes) m.userData.hotspot = 'household';
    for (const m of this.behind.meshes) m.userData.hotspot = 'wife';
    this.object.add(this.group.object, this.behind.object);
    this.pickables.push(...this.group.meshes, ...this.behind.meshes);
    const d = LOCATIONS.lotsDoor;
    this.wifeWalker.x = d.x - 0.8;
    this.wifeWalker.z = d.z - 0.9;
    // Standing at the doorway, facing the street (north, -z).
    this.wifeWalker.yaw = Math.PI;
    this.setFormation('hidden', true);
  }

  get formation(): HouseholdFormation {
    return this._formation;
  }

  setFormation(f: HouseholdFormation, _instant = false): void {
    this._formation = f;
    switch (f) {
      case 'hidden':
        this.moving = false;
        break;
      case 'departing':
        this.headU = 1;
        this.moving = true;
        break;
      case 'onRoute':
        this.headU = ROUTE_GATE_U + 260;
        this.moving = true;
        break;
      case 'beyond':
        this.headU = DEPARTURE_ROUTE.length;
        this.moving = false;
        break;
    }
    this.place(0);
  }

  setWife(s: WifeState): void {
    this._wife = s;
    const body = this.bodies[HOUSEHOLD_SIZE];
    if (s === 'hidden') this.opts.throng.take(body);
    else this.opts.throng.put(body, this.wifeWalker.x, this.wifeWalker.z);
  }

  get wife(): WifeState {
    return this._wife;
  }

  /** Centre of the group (for the follow camera). */
  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.focus);
  }

  /** 0..1 how far along the route the group is (0 at the door, 1 at the pass). */
  get progress(): number {
    return Math.min(1, this.headU / ROUTE_PASS_U);
  }

  /** `visitor`: whoever explores the place on foot; the file waits for them. */
  update(ctx: FrameContext, visitor: { x: number; z: number } | null = null): void {
    if (this._formation !== 'hidden' && this.moving && ctx.dt > 0 && !this.barred(visitor)) {
      this.headU += PACE * ctx.dt;
      if (this.headU >= DEPARTURE_ROUTE.length - 2) {
        this.headU = DEPARTURE_ROUTE.length - 2;
        this.moving = false;
      }
    }
    this.place(ctx.dt);
    this.group.begin(ctx.camera, ctx.time);
    if (this._formation === 'departing' || this._formation === 'onRoute') {
      // Those still inside the house are not yet seen.
      this.walkers.forEach((w, i) => {
        if (this.present(i)) this.group.add(FILE[i].model, w, this.tints[i]);
      });
    }
    this.group.end();
    this.behind.begin(ctx.camera, ctx.time);
    if (this._wife !== 'hidden') this.behind.add(PERSON.woman, this.wifeWalker, this.wifeTint);
    this.behind.end();
  }

  private present(i: number): boolean {
    return (this._formation === 'departing' || this._formation === 'onRoute') && this.headU - i * SPACING >= 0;
  }

  /** Whether the visitor stands where one of them would walk next, or come out of the door. */
  private barred(visitor: { x: number; z: number } | null): boolean {
    if (!visitor) return false;
    return this.walkers.some((w, i) => {
      if (!this.present(i)) return this.headU - i * SPACING > -0.5 && Math.hypot(visitor.x - LOCATIONS.lotsDoor.x, visitor.z - LOCATIONS.lotsDoor.z + 1) < 1;
      const dx = visitor.x - w.x;
      const dz = visitor.z - w.z;
      const ahead = Math.sin(w.yaw) * dx + Math.cos(w.yaw) * dz;
      return ahead > -0.2 && ahead < 1 && Math.abs(Math.cos(w.yaw) * dx - Math.sin(w.yaw) * dz) < APART;
    });
  }

  /** The way at `u`, with its corners walked round, and `side` metres beside it. */
  private along(u: number, side: number): { x: number; z: number; yaw: number } {
    let [x, z, n] = [0, 0, 0];
    for (let d = -2; d <= 2; d += 0.5) {
      // As much of the way is looked at behind as ahead, or they would start too far along.
      const p = pointOnPolyline(DEPARTURE_ROUTE, u + d * Math.min(1, u / 2));
      x += p.x;
      z += p.z;
      n++;
    }
    const [a, b] = [pointOnPolyline(DEPARTURE_ROUTE, u - 2), pointOnPolyline(DEPARTURE_ROUTE, u + 2)];
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    // Through the doorway they come one behind the other.
    const off = side * smoothstep(0, 5, u);
    return { x: x / n - Math.cos(yaw) * off, z: z / n + Math.sin(yaw) * off, yaw };
  }

  /** Puts everyone where the file has got to; after a jump (dt 0) without turning or striding there. */
  private place(dt: number): void {
    let cx = 0;
    let cz = 0;
    let n = 0;
    this.walkers.forEach((w, i) => {
      const u = this.headU - i * SPACING;
      if (u < 0) return;
      const { x, z, yaw: want } = this.along(u, FILE[i].side);
      const moved = Math.hypot(x - w.x, z - w.z);
      if (dt > 0 && moved < 1) {
        w.yaw += wrapAngle(want - w.yaw) * damp(5, dt);
        stride(w, moved, dt);
      } else if (moved >= 1) {
        w.yaw = want;
        w.gait = this.moving ? 1 : 0;
      }
      w.x = x;
      w.z = z;
      cx += x;
      cz += z;
      n++;
    });
    const { throng } = this.opts;
    this.walkers.forEach((w, i) => (this.present(i) ? throng.put(this.bodies[i], w.x, w.z) : throng.take(this.bodies[i])));
    if (n > 0) this.focus.set(cx / n, sampleGrid(this.opts.grid, cx / n, cz / n) + 1.2, cz / n);
    else this.focus.set(LOCATIONS.lotsDoor.x, sampleGrid(this.opts.grid, LOCATIONS.lotsDoor.x, LOCATIONS.lotsDoor.z) + 1.2, LOCATIONS.lotsDoor.z);
  }

  dispose(): void {
    this.group.dispose();
    this.behind.dispose();
    this.object.removeFromParent();
  }
}

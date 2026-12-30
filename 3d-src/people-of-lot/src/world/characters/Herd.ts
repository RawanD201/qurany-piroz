import * as THREE from 'three';
import { damp, wrapAngle } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import type { Shape, Throng, Walls } from '../../controls/solid/throng';
import { Company, type Walker, animalModel, createWalker, stride } from '../../figures/Company';
import type { Footprints } from '../../figures/Footprints';
import type { FigureMaterials } from '../../figures/material';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { LOCATIONS, PASTURE } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

interface Beast {
  w: Walker;
  model: number;
  tint: THREE.Color;
  /** Where it lives, and how far it strays from there. */
  home: [number, number];
  range: number;
  goal: [number, number];
  wait: number;
  /** Its place among everybody (see Throng). */
  body: number;
}

const KINDS = ['sheep', 'goat', 'donkey'] as const;
/** The room each takes up from tail to muzzle, and its height. */
const ROOM: readonly Shape[] = [
  [[-0.3, 0.23], [0.02, 0.24], [0.32, 0.22], [0.54, 0.15]],
  [[-0.29, 0.2], [0, 0.2], [0.3, 0.2], [0.5, 0.15]],
  [[-0.46, 0.22], [-0.12, 0.23], [0.22, 0.23], [0.55, 0.19], [0.85, 0.14]],
];
const TALL = [0.95, 1.28, 1.58];
const COATS: ReadonlyArray<readonly number[]> = [
  [0xffffff, 0xeadfcb, 0xf4ecdd, 0x7d6a58],
  [0xffffff, 0x8f7a68, 0xd8c6b0, 0x5c4c42],
  [0xffffff, 0xd8c6b0, 0xc2b4a4],
];

/** The township's animals on an ordinary day: a flock at pasture, and donkeys waiting at the troughs (reconstruction). */
export class Herd {
  readonly object = new THREE.Group();
  private readonly company: Company;
  private readonly beasts: Beast[] = [];
  private readonly rng = createRng(6106);
  private out = false;

  /** `throng`, `walls`: everybody who is about, and what is solid for them. */
  constructor(private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; materials: FigureMaterials; prints: Footprints; throng: Throng; walls: Walls }) {
    this.object.name = 'Herd';
    const { quality } = opts;
    const fine = quality.level === 'high' ? 1.45 : quality.level === 'medium' ? 1.8 : 2.2;
    this.company = new Company({
      uniforms: opts.shared,
      models: KINDS.map((k) => animalModel(k, fine)),
      materials: opts.materials,
      prints: opts.prints,
      capacity: 24,
      distances: [quality.level === 'low' ? 9 : 17],
      shadows: quality.shadows,
      ground: (x, z) => sampleGrid(opts.grid, x, z),
    });
    const rng = this.rng;
    const add = (model: number, x: number, z: number, range: number, yaw: number): void => {
      const w = createWalker(rng(), (model === 0 ? 0.92 : 0.9) + rng() * 0.16);
      w.x = x;
      w.z = z;
      w.yaw = yaw;
      w.stride = model === 2 ? 1.08 : 0.72;
      const coats = COATS[model];
      this.beasts.push({ w, model, tint: new THREE.Color().setHex(coats[Math.floor(rng() * rng() * coats.length)]), home: [x, z], range, goal: [x, z], wait: rng() * 14, body: opts.throng.add(ROOM[model], w.scale, TALL[model]) });
    };
    const flock = quality.level === 'low' ? 12 : 26;
    for (let i = 0; i < flock; i++) {
      const a = i * 2.4;
      const r = 1.6 * Math.sqrt(i + 0.6) + rng() * 0.8;
      add(i % 4 === 3 ? 1 : 0, PASTURE.x + Math.cos(a) * r * 1.4, PASTURE.z + Math.sin(a) * r, 3.4, 0.6 + (rng() - 0.5) * 2.4);
    }
    const { westGate, eastGate, well } = LOCATIONS;
    add(2, westGate.x + 10.2, westGate.z + 8.2, 0, Math.PI + 0.1);
    add(2, westGate.x + 12.1, westGate.z + 8.4, 0, Math.PI - 0.15);
    add(2, eastGate.x - 11.2, eastGate.z - 8.6, 0, 0.05);
    add(2, well.x - 4.9, well.z - 3.9, 0, 0.45);
    this.object.add(this.company.object);
  }

  /** Whether they are out today. */
  setPresent(on: boolean): void {
    if (on === this.out) return;
    this.out = on;
    const { throng } = this.opts;
    for (const { body } of this.beasts) throng.take(body);
    if (!on) return;
    for (const b of this.beasts) {
      const { w } = b;
      // Those of the flock that would stand in one another move apart.
      for (let k = 0; k < 40 && b.range > 0 && this.meets(b, w.x, w.z, w.yaw) > 0; k++) {
        const a = k * 2.4;
        w.x = b.home[0] + Math.cos(a) * 0.12 * k;
        w.z = b.home[1] + Math.sin(a) * 0.12 * k;
      }
      throng.put(b.body, w.x, w.z, w.yaw);
    }
  }

  /** How deep it would reach into somebody, or 1 into a thing, if it stood there. */
  private meets({ body, model, w }: Beast, x: number, z: number, yaw: number): number {
    const { throng, walls } = this.opts;
    for (const [ahead, r] of ROOM[model]) if (walls(x + Math.sin(yaw) * ahead * w.scale, z + Math.cos(yaw) * ahead * w.scale, r)) return 1;
    return throng.depthOf(body, x, z, yaw);
  }

  update(ctx: FrameContext, present: boolean): void {
    this.setPresent(present);
    this.object.visible = present;
    if (!present) return;
    const { dt } = ctx;
    const rng = this.rng;
    this.company.begin(ctx.camera, ctx.time);
    for (const b of this.beasts) {
      const { w } = b;
      let moved = 0;
      if (b.wait > 0) {
        b.wait -= dt;
        if (b.wait <= 0 && b.range > 0) {
          const a = rng() * 6.28;
          b.goal = [b.home[0] + Math.cos(a) * b.range * rng(), b.home[1] + Math.sin(a) * b.range * rng()];
        }
      } else if (b.range > 0) {
        const dx = b.goal[0] - w.x;
        const dz = b.goal[1] - w.z;
        const d = Math.hypot(dx, dz);
        const turn = wrapAngle(Math.atan2(dx, dz) - w.yaw);
        const yaw = w.yaw + turn * damp(1.8, dt);
        moved = Math.min(d, 0.5 * dt * Math.max(0, Math.cos(turn)));
        const x = w.x + Math.sin(yaw) * moved;
        const z = w.z + Math.cos(yaw) * moved;
        const there = this.meets(b, x, z, yaw);
        if (there > 0 && there >= this.meets(b, w.x, w.z, w.yaw)) {
          // Somebody is in its way: it stays where it is, and goes elsewhere after a while.
          moved = 0;
          b.wait = 0.6 + rng() * 3;
        } else {
          w.x = x;
          w.z = z;
          w.yaw = yaw;
          this.opts.throng.put(b.body, x, z, yaw);
        }
        if (d < 0.35 || (Math.abs(turn) > 1.2 && d < 0.8)) b.wait = 5 + rng() * 16;
      }
      stride(w, moved, dt);
      this.company.add(b.model, w, b.tint);
    }
    this.company.end();
  }

  dispose(): void {
    this.company.dispose();
    this.object.removeFromParent();
  }
}

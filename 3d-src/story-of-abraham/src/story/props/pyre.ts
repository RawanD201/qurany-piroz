/** The structure that was built for the fire (37:97): a round wall of mud brick, filled with wood. ARTISTIC. */
import { type BufferGeometry, Group, type Mesh } from 'three';
import { blockRings, branch, mud } from '../../build/kit';
import { fit } from '../../controls/solid/fit';
import type { Obstacle } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import { type Kit, hex } from '../Kit';

/** Radius of the wall, and of the open middle in which he stands. */
export const PYRE_R = 9.6;
export const PYRE_HEART = 2.7;
/** So far from the middle no wood lies (m). */
const CLEAR = 3.55;

export class Pyre {
  readonly object = new Group();
  private readonly wood: Mesh[] = [];
  private readonly walls: Mesh[] = [];

  constructor(kit: Kit) {
    const rng = createRng(3797);
    // The wall, in stretches that are built one after another; open toward the town (+x).
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = ((i + 1) / (n + 2)) * Math.PI * 2;
      const [s, c] = [Math.sin(a), Math.cos(a)];
      const w = (Math.PI * 2 * PYRE_R) / (n + 2) + 0.3;
      const g = mud({ w, d: 0.85, radius: 0.12, wobble: 0.05, ragged: 0.08, step: kit.fine ? 0.7 : 1.4, rings: blockRings(0, 2.1 + rng() * 0.16, 0.08, 0.14) }, c * PYRE_R, -0.5, s * PYRE_R, Math.PI / 2 - a, hex(0xa98a62));
      const room = fit(g);
      const m = kit.mesh(g, kit.surface('adobe'));
      // As it stands when it is done: nobody walks where it is being built.
      m.userData.room = room satisfies Obstacle[];
      this.walls.push(m);
      this.object.add(m);
    }
    // Wood, heaped in five loads.
    for (let l = 0; l < 5; l++) {
      const parts: BufferGeometry[] = [];
      const count = kit.quality.level === 'low' ? 34 : 96;
      for (let i = 0; i < count; i++) {
        const a = ((l + rng()) / 5) * Math.PI * 2;
        const r = PYRE_HEART + 0.8 + rng() ** 0.8 * (PYRE_R - PYRE_HEART - 2.2);
        const h = (1 - Math.abs(r - 5.6) / 5) * 2.5 * rng();
        const t = a + Math.PI / 2 + (rng() - 0.5) * 1.5;
        const len = 0.6 + rng() * 1.0;
        // None of it reaches into the middle, where one also looks about.
        const along = Math.max(-len, Math.min(len, -r * Math.cos(t - a)));
        const near = Math.hypot(r + along * Math.cos(t - a), along * Math.sin(t - a));
        const from = r + Math.max(0, CLEAR - near) * 1.15;
        const [x, z] = [Math.cos(a) * from, Math.sin(a) * from];
        const rad = 0.045 + rng() * 0.075;
        parts.push(branch([x - Math.cos(t) * len, h + rng() * 0.2, z - Math.sin(t) * len], [x + Math.cos(t) * len, h + 0.05 + rng() * 0.5, z + Math.sin(t) * len], rad, rad * (0.6 + rng() * 0.3), hex([0x4a3a2c, 0x5a4632, 0x3d3026][i % 3]), rng, kit.quality.level === 'low' ? 5 : 8, kit.quality.level === 'low' ? 3 : 6));
      }
      const m = kit.solid('wood', parts);
      this.wood.push(m);
      this.object.add(m);
    }
  }

  /** `walls`, `wood`: how much is there (0..1); `burnt`: how far the wood has sunk down. */
  build(walls: number, wood: number, burnt = 0): void {
    this.walls.forEach((m, i) => {
      const k = Math.min(1, Math.max(0, walls * 1.6 - (i / this.walls.length) * 0.6));
      m.visible = k > 0.02;
      m.position.y = (k - 1) * 1.7;
    });
    this.wood.forEach((m, i) => {
      const k = Math.min(1, Math.max(0, wood * this.wood.length - i));
      m.visible = k > 0.02;
      m.scale.set(1, Math.max(0.02, k * (1 - 0.82 * burnt)), 1);
    });
  }
}

/**
 * The House whose foundations he raised (2:127): four plain walls of rough-hewn stone, laid course by
 * course. The Quran gives no measure and no picture of it. ARTISTIC.
 */
import { BoxGeometry, type BufferGeometry, Color, Group, type Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../../build/kit';
import type { Obstacle } from '../../controls/solid/solids';
import { moves } from '../../controls/solid/things';
import { createRng } from '../../core/noise';
import { worldNoise } from '../../core/simplex';
import type { Kit } from '../Kit';

/** Length along x and z, thickness of the walls (m). */
export const HOUSE = { w: 10.6, d: 12.4, wall: 0.95, course: 0.46, courses: 14 } as const;
export const HOUSE_HEIGHT = HOUSE.course * HOUSE.courses;
/** Turned as the slope of the valley lets it stand. */
export const HOUSE_YAW = -0.55;

const TINTS = [0x7b7369, 0x6c655d, 0x8a8175, 0x615b55, 0x958b7d].map((h) => new Color().setHex(h));

/** One stone, its edges worn and its faces uneven. */
export function ashlar(w: number, h: number, d: number, seed: number, detail: number): BufferGeometry {
  const g = new BoxGeometry(w, h, d, detail + 1, detail, detail);
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)];
    const edge = [Math.abs(x) / (w / 2), Math.abs(y) / (h / 2), Math.abs(z) / (d / 2)].sort((a, b) => b - a);
    const round = 1 - 0.035 * (edge[1] ** 5 + edge[2] ** 5);
    const n = worldNoise.noise(x * 2.4 + seed, y * 2.8 + z * 2.4) * 0.03;
    P.setXYZ(i, x * round + n * Math.sign(x) * (edge[0] === Math.abs(x) / (w / 2) ? 1 : 0.2), y * round, z * round + n * Math.sign(z) * (edge[0] === Math.abs(z) / (d / 2) ? 1 : 0.2));
  }
  g.computeVertexNormals();
  return g;
}

export class House {
  readonly object = new Group();
  private readonly walls: Mesh;
  private readonly top: Mesh;
  /** Index at which each stone begins, in the order of laying. */
  private readonly starts: number[] = [];
  private readonly perCourse: number;
  /** The four walls, as high as they stand. */
  private readonly room: Obstacle[];

  constructor(kit: Kit) {
    this.object.name = 'House';
    const rng = createRng(2127);
    const detail = kit.fine ? 3 : kit.quality.level === 'medium' ? 2 : 1;
    const parts: BufferGeometry[] = [];
    const { w, d, wall, course, courses } = HOUSE;
    let index = 0;
    const side = (len: number, place: (at: number) => [number, number], yaw: number, y: number, shift: number): void => {
      // Stones of uneven length that fill the side.
      const n = Math.round(len / 1.02);
      const cuts = Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? i / n : (i + (rng() - 0.5) * 0.4 + shift) / n) * len);
      for (let i = 0; i < n; i++) {
        const l = cuts[i + 1] - cuts[i];
        const h = course * (0.965 + rng() * 0.02);
        const g = ashlar(l - 0.02, h, wall * (0.97 + rng() * 0.05), rng() * 90, detail);
        g.rotateY(yaw + (rng() - 0.5) * 0.012);
        const [x, z] = place(cuts[i] + l / 2 - len / 2);
        g.translate(x + (rng() - 0.5) * 0.02, y + course / 2, z + (rng() - 0.5) * 0.02);
        this.starts.push(index);
        index += g.index!.count;
        parts.push(paint(g, TINTS[Math.floor(rng() * TINTS.length)].clone().multiplyScalar(0.88 + rng() * 0.24)));
      }
    };
    for (let c = 0; c < courses; c++) {
      const y = c * course;
      const s = c % 2 ? 0.25 : -0.25;
      // Corners bind: the long and the short sides take turns in running through.
      const a = c % 2 ? w : w - 2 * wall;
      const b = c % 2 ? d - 2 * wall : d;
      side(a, (t) => [t, d / 2 - wall / 2], 0, y, s);
      side(b, (t) => [w / 2 - wall / 2, -t], Math.PI / 2, y, s);
      side(a, (t) => [-t, -d / 2 + wall / 2], 0, y, s);
      side(b, (t) => [-w / 2 + wall / 2, t], Math.PI / 2, y, s);
    }
    this.starts.push(index);
    this.perCourse = (this.starts.length - 1) / courses;
    const geo = mergeGeometries(parts);
    if (!geo) throw new Error('house geometry merge failed');
    for (const p of parts) p.dispose();
    this.walls = kit.mesh(geo, kit.surface('stone'));
    this.walls.frustumCulled = false;
    const slab = new BoxGeometry(w - 0.3, 0.3, d - 0.3);
    slab.translate(0, HOUSE_HEIGHT - 0.12, 0);
    this.top = kit.mesh(paint(slab, new Color().setHex(0x8d8373)), kit.surface('adobe'));
    const half = wall / 2 + 0.04;
    this.room = [-1, 1].flatMap((s): Obstacle[] => [
      { kind: 'box', x: 0, z: s * (d / 2 - wall / 2), halfX: w / 2 + 0.04, halfZ: half, yaw: 0, from: 0, top: HOUSE_HEIGHT },
      { kind: 'box', x: s * (w / 2 - wall / 2), z: 0, halfX: half, halfZ: d / 2 + 0.04, yaw: 0, from: 0, top: HOUSE_HEIGHT },
    ]);
    this.walls.userData.room = this.room;
    this.top.userData.room = [{ kind: 'box', x: 0, z: 0, halfX: w / 2, halfZ: d / 2, yaw: 0, from: 0, top: HOUSE_HEIGHT + 0.05 }] satisfies Obstacle[];
    this.object.add(this.walls, this.top);
    // They grow while the scene is played.
    moves(this.object);
    this.object.rotation.y = HOUSE_YAW;
  }

  /** Courses that have been laid, with parts of one: 0 .. HOUSE.courses. */
  raise(courses: number): void {
    const n = Math.max(0, Math.min(this.starts.length - 1, Math.floor(courses * this.perCourse)));
    this.walls.geometry.setDrawRange(0, this.starts[n]);
    this.walls.visible = n > 0;
    for (const o of this.room) o.top = Math.ceil(n / this.perCourse) * HOUSE.course;
    this.top.visible = n === this.starts.length - 1;
  }
}

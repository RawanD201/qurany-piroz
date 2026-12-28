// The gold embroidery sewn on the outside of the kiswah, hung piece by piece as data/kiswah-plan.ts
// lays it out: the belt round the four walls; under it the row of panels, lantern shapes and corner
// squares; the five «الله أكبر» down the Black Stone's corner; the piece round the Mizab's root; and
// the edging round the openings at the Black Stone's corner and the Yamani corner.
//
// All of it is one geometry in the Kaaba's local frame (see layout.ts), textured from one picture
// (assets/kiswah/embroidery.webp, or the generated stand-in with the same layout). Every piece lies
// a finger's breadth off the cloth and faces outwards; those on a corner are folded round it.

import { BufferGeometry, Float32BufferAttribute } from 'three';
import { KAABA, KAABA_HALF_D, KAABA_HALF_W } from '../data/layout';
import {
  EDGING,
  EMBROIDERY,
  IKHLAS_SQUARE,
  KISWAH_BELT,
  KISWAH_LANTERNS,
  KISWAH_PANELS,
  LANTERN_OUTLINE,
  LANTERN_PLACES,
  LOWER_ROW,
  MIZAB_PIECE,
  beltRect,
  type AtlasRect,
  type KiswahSide,
  type LanternKind,
} from '../data/kiswah-plan';

/** Which way each side faces, in the Kaaba's local frame. */
export const SIDE_NORMAL: Record<KiswahSide, readonly [number, number]> = {
  door: [0, 1],
  hijr: [1, 0],
  west: [0, -1],
  yemeni: [-1, 0],
};

/** How far each kind of piece lies off the cloth, metres. */
const OFF = { belt: 0.02, wall: 0.02, corner: 0.03, edging: 0.014 } as const;

/** The middle of the row under the belt, metres above the floor. */
export const LOWER_ROW_Y = KAABA.hizam.bottom - LOWER_ROW.drop;

/** The corners left bare by an opening in the cloth: the Black Stone's, and the Yamani corner.
 *  Half-width along each wall and half-height, metres (estimated from photographs). */
export const CORNER_OPENINGS = [
  { sx: -1, sz: 1, y: KAABA.blackStoneHeight, across: 0.52, up: 0.47 },
  { sx: -1, sz: -1, y: 1.35, across: 0.36, up: 0.5 },
] as const;

/** A place on the cloth: `u` metres to the right (as seen from outside) and `y` metres up. */
type Cloth = (u: number, y: number) => { x: number; y: number; z: number; nx: number; nz: number };

/** A wall, with u counted from `fromRight`, a fraction of its length from its right-hand end. */
function onWall(side: KiswahSide, fromRight: number, off: number): Cloth {
  const [nx, nz] = SIDE_NORMAL[side];
  const length = nx !== 0 ? KAABA.depth : KAABA.width;
  const reach = (nx !== 0 ? KAABA_HALF_W : KAABA_HALF_D) + off;
  const start = length / 2 - fromRight * length;
  return (u, y) => ({ x: nx * reach + nz * (start + u), y, z: nz * reach - nx * (start + u), nx, nz });
}

/** The two walls meeting at a corner, u counted from the corner: the left one holds u < 0. */
export function onCorner(sx: number, sz: number, off: number): { left: Cloth; right: Cloth } {
  const cx = sx * (KAABA_HALF_W + off);
  const cz = sz * (KAABA_HALF_D + off);
  const wall = (nx: number, nz: number): Cloth => (u, y) => ({ x: cx + nz * u, y, z: cz - nx * u, nx, nz });
  const zWall = wall(0, sz);
  const xWall = wall(sx, 0);
  // Going right along the wall that faces ±Z leads to −x or +x: away from the corner, or round it.
  return sx * sz < 0 ? { left: xWall, right: zWall } : { left: zWall, right: xWall };
}

/** A point of a piece: its place on the cloth and in the picture (pixels from the top left). */
type Stitch = readonly [u: number, y: number, s: number, t: number];

class Pieces {
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly uvs: number[] = [];
  private readonly index: number[] = [];

  /** A four-sided patch: its corners anticlockwise as seen from outside. */
  quad(cloth: Cloth, a: Stitch, b: Stitch, c: Stitch, d: Stitch): void {
    const base = this.positions.length / 3;
    for (const [u, y, s, t] of [a, b, c, d]) {
      const p = cloth(u, y);
      this.positions.push(p.x, p.y, p.z);
      this.normals.push(p.nx, 0, p.nz);
      this.uvs.push(s / EMBROIDERY.width, 1 - t / EMBROIDERY.height);
    }
    this.index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  /** An upright rectangle showing the part of `rect` from fraction `from` to `to` across. */
  rectangle(cloth: Cloth, u0: number, u1: number, bottom: number, top: number, rect: AtlasRect, from = 0, to = 1): void {
    const s0 = rect.x + rect.w * from;
    const s1 = rect.x + rect.w * to;
    const t1 = rect.y + rect.h;
    this.quad(cloth, [u0, bottom, s0, t1], [u1, bottom, s1, t1], [u1, top, s1, rect.y], [u0, top, s0, rect.y]);
  }

  /** A lantern shape cut out along its outline, its axis at u = 0 (`left` and `right` may be two walls). */
  lantern(left: Cloth, right: Cloth, centreY: number, kind: LanternKind): void {
    const { width, height } = LOWER_ROW.lantern;
    const { rect } = KISWAH_LANTERNS[kind];
    const at = (across: number, down: number): Stitch => [across * width, centreY + (0.5 - down) * height, rect.x + (0.5 + across) * rect.w, rect.y + down * rect.h];
    for (let i = 0; i + 1 < LANTERN_OUTLINE.length; i++) {
      const [x0, y0] = LANTERN_OUTLINE[i];
      const [x1, y1] = LANTERN_OUTLINE[i + 1];
      this.quad(right, at(0, y1), at(x1, y1), at(x0, y0), at(0, y0));
      this.quad(left, at(-x1, y1), at(0, y1), at(0, y0), at(-x0, y0));
    }
  }

  /** An oval band folded round a corner, made of whole lengths of edging. */
  ring(left: Cloth, right: Cloth, y: number, across: number, up: number): void {
    const { rect, width } = EDGING;
    const lengths = Math.max(2, Math.round((Math.PI * (across + up + width)) / ((width * rect.w) / rect.h) / 2));
    const steps = 6;
    for (const [cloth, start] of [
      [right, -Math.PI / 2],
      [left, Math.PI / 2],
    ] as const) {
      for (let k = 0; k < lengths * steps; k++) {
        const s0 = rect.x + (rect.w * (k % steps)) / steps;
        const at = (step: number, out: number, s: number): Stitch => {
          const a = start + (Math.PI * step) / (lengths * steps);
          return [Math.cos(a) * (across + out), y + Math.sin(a) * (up + out), s, rect.y + rect.h * (1 - out / width)];
        };
        const s1 = s0 + rect.w / steps;
        this.quad(cloth, at(k, 0, s0), at(k, width, s0), at(k + 1, width, s1), at(k + 1, 0, s1));
      }
    }
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uvs, 2));
    geometry.setIndex(this.index);
    return geometry;
  }
}

/** Every embroidered piece on the outside of the kiswah but the door's curtain, in the Kaaba's local frame. */
export function kiswahEmbroidery(): BufferGeometry {
  const pieces = new Pieces();
  const { bottom, height } = KAABA.hizam;

  // The belt: each side's four pieces in one strip, meeting the next side's at the corners.
  for (const { side } of KISWAH_BELT) {
    const half = (SIDE_NORMAL[side][0] !== 0 ? KAABA_HALF_D : KAABA_HALF_W) + OFF.belt;
    pieces.rectangle(onWall(side, 0.5, OFF.belt), -half, half, bottom, bottom + height, beltRect(side));
  }

  // The row beneath it.
  for (const panel of KISWAH_PANELS) {
    const length = SIDE_NORMAL[panel.side][0] !== 0 ? KAABA.depth : KAABA.width;
    const half = (panel.width * length) / 2;
    pieces.rectangle(onWall(panel.side, panel.centre, OFF.wall), -half, half, LOWER_ROW_Y - LOWER_ROW.panelHeight / 2, LOWER_ROW_Y + LOWER_ROW.panelHeight / 2, panel.rect);
  }
  for (const { side } of KISWAH_BELT) {
    for (const { kind, centre } of LANTERN_PLACES[side]) {
      const wall = onWall(side, centre, OFF.wall);
      pieces.lantern(wall, wall, LOWER_ROW_Y, kind);
    }
  }

  // On the corners: Surat al-Ikhlas, half on each wall.
  const half = LOWER_ROW.square / 2;
  for (const [sx, sz] of [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]) {
    const { left, right } = onCorner(sx, sz, OFF.corner);
    pieces.rectangle(left, -half, 0, LOWER_ROW_Y - half, LOWER_ROW_Y + half, IKHLAS_SQUARE.rect, 0, 0.5);
    pieces.rectangle(right, 0, half, LOWER_ROW_Y - half, LOWER_ROW_Y + half, IKHLAS_SQUARE.rect, 0.5, 1);
  }

  // Down the Black Stone's corner, showing from afar where tawaf begins.
  const stone = onCorner(-1, 1, OFF.corner);
  for (let k = 0; k < LOWER_ROW.takbir.count; k++) {
    pieces.lantern(stone.left, stone.right, LOWER_ROW_Y - LOWER_ROW.takbir.first - k * LOWER_ROW.takbir.step, 'takbir');
  }

  // The openings at that corner and the Yamani, edged in gold.
  for (const { sx, sz, y, across, up } of CORNER_OPENINGS) {
    const { left, right } = onCorner(sx, sz, OFF.edging);
    pieces.ring(left, right, y, across, up);
  }

  // Round the root of the Mizab.
  const top = KAABA.height - 0.06;
  pieces.rectangle(onWall('hijr', 0.5, OFF.wall), -MIZAB_PIECE.width / 2, MIZAB_PIECE.width / 2, top - MIZAB_PIECE.height, top, MIZAB_PIECE.rect);

  return pieces.build();
}

/** The bare stone showing through those openings: ovals folded round the corners. */
export function openingStones(): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const steps = 20;
  for (const { sx, sz, y, across, up } of CORNER_OPENINGS) {
    const { left, right } = onCorner(sx, sz, 0.006);
    for (const [cloth, start] of [
      [right, -Math.PI / 2],
      [left, Math.PI / 2],
    ] as const) {
      const base = positions.length / 3;
      const points = [[0, y], ...Array.from({ length: steps + 1 }, (_, k) => [Math.cos(start + (Math.PI * k) / steps) * (across + 0.01), y + Math.sin(start + (Math.PI * k) / steps) * (up + 0.01)])];
      for (const [u, v] of points) {
        const p = cloth(u, v);
        positions.push(p.x, p.y, p.z);
        normals.push(p.nx, 0, p.nz);
        uvs.push(u, v);
      }
      for (let k = 1; k <= steps; k++) index.push(base, base + k, base + k + 1);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}

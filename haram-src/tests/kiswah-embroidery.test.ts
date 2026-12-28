import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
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
  type KiswahSide,
} from '../src/data/kiswah-plan';
import { KAABA, KAABA_HALF_D, KAABA_HALF_W } from '../src/data/layout';
import { CORNER_OPENINGS, LOWER_ROW_Y, SIDE_NORMAL, kiswahEmbroidery, openingStones } from '../src/world/kiswah-embroidery';

const SIDES: KiswahSide[] = ['door', 'hijr', 'west', 'yemeni'];
const lengthOf = (side: KiswahSide) => (SIDE_NORMAL[side][0] !== 0 ? KAABA.depth : KAABA.width);
/** A text's letters alone. */
const bare = (text: string) => text.replace(/[\u064B-\u0652]/g, '');

describe('the plan of the embroidery', () => {
  it('keeps every piece in its own part of the picture', () => {
    const rects = [
      ...SIDES.map(beltRect),
      ...KISWAH_PANELS.map((p) => p.rect),
      ...Object.values(KISWAH_LANTERNS).map((l) => l.rect),
      IKHLAS_SQUARE.rect,
      EDGING.rect,
      MIZAB_PIECE.rect,
    ];
    rects.forEach((a, i) => {
      expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= EMBROIDERY.width && a.y + a.h <= EMBROIDERY.height).toBe(true);
      for (const b of rects.slice(i + 1)) expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false);
    });
  });

  it('has the belt’s sixteen pieces, and the counts published for the row beneath', () => {
    expect(KISWAH_BELT.flatMap((s) => s.pieces)).toHaveLength(16);
    expect(KISWAH_PANELS.filter((p) => p.verses)).toHaveLength(6);
    expect(SIDES.flatMap((s) => LANTERN_PLACES[s])).toHaveLength(12);
    expect(LOWER_ROW.takbir.count).toBe(5);
  });

  it('begins each side of the belt with the basmala, and runs in the order of the verses', () => {
    for (const { pieces, joins } of KISWAH_BELT) {
      expect(bare(pieces[0].text).startsWith('بسم الله الرحمن الرحيم')).toBe(true);
      const order = pieces.map((p) => p.verses.split(/[:-]/).map(Number)).map(([sura, ayah]) => sura * 1000 + ayah);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
      expect(0 < joins[0] && joins[0] < joins[1] && joins[1] < joins[2] && joins[2] < 1).toBe(true);
    }
  });

  it('writes words only with letters the lettering has', () => {
    const texts = [...KISWAH_BELT.flatMap((s) => s.pieces.map((p) => p.text)), ...KISWAH_PANELS.filter((p) => p.verses).map((p) => p.text), ...Object.values(KISWAH_LANTERNS).map((l) => l.text), IKHLAS_SQUARE.text];
    for (const text of texts) expect(text).toMatch(/^[\u0621-\u063A\u0641-\u0652\u0660-\u0669 ]+$/);
  });

  it('hangs the pieces of each side clear of one another, of the corners and of the door’s curtain', () => {
    for (const side of SIDES) {
      const length = lengthOf(side);
      const spans = [
        ...KISWAH_PANELS.filter((p) => p.side === side).map((p) => [p.centre * length, (p.width * length) / 2]),
        ...LANTERN_PLACES[side].map((l) => [l.centre * length, LOWER_ROW.lantern.width / 2]),
        [0, LOWER_ROW.square / 2],
        [length, LOWER_ROW.square / 2],
        ...(side === 'door' ? [[length / 2 - KAABA.door.centerX, KAABA.sitara.width / 2]] : []),
      ].sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < spans.length; i++) expect(spans[i][0] - spans[i][1] - (spans[i - 1][0] + spans[i - 1][1])).toBeGreaterThan(0.03);
    }
  });

  it('draws the lantern shape from its tip to its foot', () => {
    for (let i = 1; i < LANTERN_OUTLINE.length; i++) expect(LANTERN_OUTLINE[i][1]).toBeGreaterThan(LANTERN_OUTLINE[i - 1][1]);
    expect(LANTERN_OUTLINE[0]).toEqual([0, 0]);
    expect(LANTERN_OUTLINE[LANTERN_OUTLINE.length - 1]).toEqual([0, 1]);
  });
});

describe('the embroidery on the cloth', () => {
  for (const [name, geometry] of [
    ['the pieces', kiswahEmbroidery()],
    ['the bare stone in the openings', openingStones()],
  ] as const) {
    it(`${name} face outwards and lie just off the walls`, () => {
      const position = geometry.getAttribute('position');
      const normal = geometry.getAttribute('normal');
      const index = geometry.getIndex()!;
      const [a, b, c, n] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()];
      for (let i = 0; i < index.count; i += 3) {
        [a, b, c].forEach((v, k) => v.fromBufferAttribute(position, index.getX(i + k)));
        n.fromBufferAttribute(normal, index.getX(i));
        const face = b.sub(a).cross(c.sub(a));
        // (The tips of the lantern shapes come to a point: an empty triangle there is no matter.)
        if (face.length() > 1e-9) expect(face.normalize().dot(n)).toBeGreaterThan(0.99);
        const off = Math.abs(a.x * n.x + a.z * n.z) - (Math.abs(n.x) > 0.5 ? KAABA_HALF_W : KAABA_HALF_D);
        expect(off).toBeGreaterThan(0.004);
        expect(off).toBeLessThan(0.05);
      }
    });
  }

  it('reads the right way round: the picture runs from left to right as seen from outside', () => {
    const geometry = kiswahEmbroidery();
    const position = geometry.getAttribute('position');
    const normal = geometry.getAttribute('normal');
    const uv = geometry.getAttribute('uv');
    // The first four quads are the belt's four sides.
    for (let side = 0; side < 4; side++) {
      const [l, r] = [side * 4, side * 4 + 1];
      const along = (position.getX(r) - position.getX(l)) * normal.getZ(l) - (position.getZ(r) - position.getZ(l)) * normal.getX(l);
      expect(along).toBeGreaterThan(10);
      expect(uv.getX(r)).toBeGreaterThan(uv.getX(l));
    }
  });

  it('keeps the second row between the belt and the door, and «الله أكبر» above the Black Stone', () => {
    expect(LOWER_ROW_Y + LOWER_ROW.square / 2).toBeLessThan(KAABA.hizam.bottom - 0.3);
    const lowest = LOWER_ROW_Y - LOWER_ROW.takbir.first - (LOWER_ROW.takbir.count - 1) * LOWER_ROW.takbir.step - LOWER_ROW.lantern.height / 2;
    const [stone] = CORNER_OPENINGS;
    expect(lowest).toBeGreaterThan(stone.y + stone.up + EDGING.width);
  });
});

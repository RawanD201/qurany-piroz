import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { KAABA, KAABA_HALF_D, KAABA_HALF_W } from '../src/data/layout';
import { blackStoneParts, shadharwan } from '../src/world/kaaba';

describe('the marble skirting', () => {
  it('slopes from the wall down to the floor, and never reaches past its overhang', () => {
    const position = shadharwan().getAttribute('position');
    const { overhang, height } = KAABA.base;
    for (let i = 0; i < position.count; i++) {
      expect(Math.abs(position.getX(i))).toBeLessThanOrEqual(KAABA_HALF_W + overhang + 1e-6);
      expect(Math.abs(position.getZ(i))).toBeLessThanOrEqual(KAABA_HALF_D + overhang + 1e-6);
      expect(position.getY(i)).toBeLessThanOrEqual(height + 1e-6);
    }
  });

  it('faces outwards or upwards everywhere', () => {
    const geometry = shadharwan();
    const position = geometry.getAttribute('position');
    const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
    for (let i = 0; i < position.count; i += 3) {
      [a, b, c].forEach((v, k) => v.fromBufferAttribute(position, i + k));
      const face = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).normalize();
      // The sloping sides only (the Hijr's step is a box, with a hidden back and foot).
      if (a.x > KAABA_HALF_W + 0.01 || b.x > KAABA_HALF_W + 0.01 || c.x > KAABA_HALF_W + 0.01) continue;
      if (Math.abs(face.x) > 0.99) continue;
      expect(face.y > 0.5 || face.dot(new Vector3(a.x, 0, a.z)) > 0).toBe(true);
    }
  });
});

describe('the Black Stone and its frame', () => {
  const { frame, stone } = blackStoneParts();

  it('sit wholly outside the Kaaba walls, on the eastern corner (never hidden in the kiswah)', () => {
    for (const geometry of [frame, stone]) {
      const position = geometry.getAttribute('position');
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i);
        const y = position.getY(i);
        const z = position.getZ(i);
        // Outside the box: beyond at least one of the two walls that meet at the corner.
        expect(Math.max(-KAABA_HALF_W - x, z - KAABA_HALF_D)).toBeGreaterThan(0);
        // On the eastern corner (local −X, +Z), round the stone's height.
        expect(x).toBeLessThan(-KAABA_HALF_W + 0.6);
        expect(z).toBeGreaterThan(KAABA_HALF_D - 0.6);
        expect(Math.abs(y - KAABA.blackStoneHeight)).toBeLessThan(0.5);
      }
    }
  });

  it('show the stone facing out of the corner', () => {
    const position = stone.getAttribute('position');
    const index = stone.getIndex();
    expect(index).not.toBeNull();
    const out = new Vector3(-1, 0, 1).normalize();
    const a = new Vector3();
    const b = new Vector3();
    const c = new Vector3();
    for (let i = 0; i < (index?.count ?? 0); i += 3) {
      a.fromBufferAttribute(position, index!.getX(i));
      b.fromBufferAttribute(position, index!.getX(i + 1));
      c.fromBufferAttribute(position, index!.getX(i + 2));
      const normal = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).normalize();
      expect(normal.dot(out)).toBeGreaterThan(0.3);
    }
  });
});

/**
 * Irregular rocks and boulders: a displaced icosphere with flattened base,
 * seeded so the same id always gives the same stone.
 */
import { IcosahedronGeometry, type BufferGeometry } from 'three';
import { mulberry32 } from '../../core/math';
import { SimplexNoise2D } from '../../core/noise';

const noise = new SimplexNoise2D(911);

export function rockGeometry(seed: number, size: number, detail = 1): BufferGeometry {
  const rand = mulberry32(seed * 7919 + 13);
  const g = new IcosahedronGeometry(size, detail);
  const p = g.getAttribute('position');
  const sx = 0.8 + rand() * 0.6;
  const sy = 0.5 + rand() * 0.4;
  const sz = 0.8 + rand() * 0.6;
  const o = rand() * 100;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const n = noise.fbm(x / size * 1.3 + o, z / size * 1.3 + y / size * 0.7, 3);
    const k = 1 + n * 0.28;
    x = (x / len) * size * k * sx;
    y = (y / len) * size * k * sy;
    z = (z / len) * size * k * sz;
    if (y < -size * 0.25) y = -size * 0.25 + (y + size * 0.25) * 0.2;
    p.setXYZ(i, x, y, z);
  }
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  return g;
}

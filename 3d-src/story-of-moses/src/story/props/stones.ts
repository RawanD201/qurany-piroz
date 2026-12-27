/** Loose and laid stones. */
import { type BufferGeometry, type Color, IcosahedronGeometry } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from '../../build/kit';
import { worldNoise } from '../../core/simplex';

type Rand = () => number;

/** An uneven stone standing on y, its three radii given. */
export function stone(x: number, y: number, z: number, r: readonly [number, number, number], rand: Rand, color: Color, detail = 3): BufferGeometry {
  let g: BufferGeometry = new IcosahedronGeometry(1, detail);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-3);
  const p = g.getAttribute('position');
  const s = rand() * 90;
  const turn = rand() * Math.PI * 2;
  const [c, d] = [Math.cos(turn), Math.sin(turn)];
  for (let i = 0; i < p.count; i++) {
    const [a, b, e] = [p.getX(i), p.getY(i), p.getZ(i)];
    // Broken faces: the ball is flattened toward a few planes, then roughened.
    const n = 1 + worldNoise.noise(a * 1.3 + s, b * 1.3 + e * 0.9 + s) * 0.2 + worldNoise.noise(a * 3.4 + s, e * 3.4 - b * 2.1) * 0.07;
    const box = 1 / Math.max(Math.abs(a), Math.abs(b), Math.abs(e));
    const k = n * (0.62 + 0.38 * Math.min(box, 1.45));
    p.setXYZ(i, (a * c + e * d) * r[0] * k, Math.max(b * k, -0.75) * r[1] + r[1] * 0.75, (e * c - a * d) * r[2] * k);
  }
  g.computeVertexNormals();
  g.translate(x, y, z);
  return paint(g, color.clone().multiplyScalar(0.8 + rand() * 0.4));
}

/** Courses of rough stones laid in a ring. */
export function ringWall(radius: number, height: number, thick: number, rand: Rand, color: Color, detail = 3): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  const rows = Math.max(1, Math.round(height / 0.27));
  const h = height / rows;
  for (let j = 0; j < rows; j++) {
    const n = Math.round((Math.PI * 2 * radius) / 0.46);
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5 + (rand() - 0.5) * 0.2) / n) * Math.PI * 2;
      const rr = radius + (rand() - 0.5) * 0.05;
      const g = stone(0, 0, 0, [thick * (0.5 + rand() * 0.08), h * (0.62 + rand() * 0.1), 0.27 + rand() * 0.04], () => 0.001 + rand() * 0.001, color, detail);
      g.rotateY(-a);
      g.translate(Math.cos(a) * rr, j * h - 0.04, Math.sin(a) * rr);
      out.push(g);
    }
  }
  return out;
}

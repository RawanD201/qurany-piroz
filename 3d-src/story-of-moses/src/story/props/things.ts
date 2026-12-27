/** Small things the verses name: sandals, a staff lying on the ground, tablets, a chest, gold. */
import { BoxGeometry, type BufferGeometry, type Color, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { box, paint, pole } from '../../build/kit';
import { hex } from '../Kit';

const LEATHER = hex(0x5d422c);
const SLAB = hex(0x9a9184);

/** A pair of sandals set side by side (20:12). */
export function sandals(): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const sole = new CylinderGeometry(1, 1, 0.022, 26, 1);
    const p = sole.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i);
      p.setX(i, p.getX(i) * (0.046 + 0.008 * z - 0.012 * Math.exp(-((z + 0.15) ** 2) * 9)) + s * 0.006 * z);
      p.setZ(i, z * 0.142);
    }
    sole.computeVertexNormals();
    const [x, z, a] = [s * 0.085, s * 0.05, s * 0.16];
    const place = (g: BufferGeometry): BufferGeometry => paint(g.rotateY(a).translate(x, 0.012, z), LEATHER);
    out.push(place(sole));
    for (const [d, r] of [[0.055, 0.045], [-0.075, 0.04]]) out.push(place(new TorusGeometry(r, 0.0055, 6, 16, Math.PI).scale(1, 0.9, 1.6).translate(0, 0.008, d)));
    out.push(place(new CylinderGeometry(0.005, 0.005, 0.1, 6).rotateX(Math.PI / 2 + 0.35).translate(0, 0.035, 0.02)));
  }
  return out;
}

/** A plain slab, rounded above. Nothing can be read on it: no one knows its writing. */
export function slab(w: number, h: number, thick: number): BufferGeometry {
  const g = new CylinderGeometry(1, 1, thick, 56, 1).rotateX(Math.PI / 2);
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const [a, b] = [P.getX(i), P.getY(i)];
    const l = Math.hypot(a, b);
    const k = 1 / Math.max(Math.abs(a), Math.abs(b), 1e-3);
    const r = l < 0.01 ? 0 : b < 0 ? k : Math.min(k, 1.16);
    P.setXY(i, (a * r * w) / 2, (b * r * h) / 2 + h / 2);
  }
  g.computeVertexNormals();
  return paint(g, SLAB);
}

/** The chest of 20:39: planks pegged together, its lid closed, seams dark with pitch. */
export function chest(): { wood: BufferGeometry[]; dark: BufferGeometry[] } {
  const wood: BufferGeometry[] = [];
  const dark: BufferGeometry[] = [];
  const [L, W, H] = [0.78, 0.42, 0.34];
  const C = [0x7d5f3f, 0x86684a, 0x745638].map(hex);
  for (let r = 0; r < 3; r++) {
    for (const s of [-1, 1]) {
      wood.push(box(L, H / 3 - 0.008, 0.028, 0, (r * H) / 3, (s * W) / 2, 0, C[(r + (s > 0 ? 1 : 0)) % 3]));
      wood.push(box(0.028, H / 3 - 0.008, W - 0.02, (s * L) / 2 - s * 0.02, (r * H) / 3, 0, 0, C[(r + 2) % 3]));
    }
  }
  // Lid: planks laid in a low arch.
  for (let i = 0; i < 5; i++) {
    const a = ((i - 2) / 2) * 0.62;
    const g = new BoxGeometry(L + 0.05, 0.024, 0.1).rotateX(a).translate(0, H + 0.035 + Math.cos(a) * 0.12 - 0.09, Math.sin(a) * 0.33);
    wood.push(paint(g, C[i % 3]));
  }
  for (const s of [-1, 1]) for (const t of [-1, 1]) wood.push(pole([s * (L / 2 - 0.05), -0.01, t * (W / 2 + 0.016)], [s * (L / 2 - 0.05), H + 0.01, t * (W / 2 + 0.016)], 0.016, 0.016, C[2], 8));
  for (let r = 1; r < 3; r++) dark.push(box(L + 0.004, 0.012, W + 0.012, 0, (r * H) / 3 - 0.008, 0, 0, hex(0x1b140d)));
  dark.push(box(L - 0.03, 0.02, W - 0.02, 0, H - 0.004, 0, 0, hex(0x1b140d)));
  return { wood, dark };
}

/** Rings, beads and cups of gold heaped up, for a material that shines. */
export function gold(n: number, r: number, rand: () => number, color: Color = hex(0xd9a441)): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  for (let i = 0; i < n; i++) {
    const a = rand() * 6.28;
    const d = Math.sqrt(rand()) * r;
    const y = (1 - d / r) * r * 0.45;
    const pick = rand();
    const g: BufferGeometry = pick < 0.6 ? new TorusGeometry(0.03 + rand() * 0.035, 0.007 + rand() * 0.006, 7, 18) : pick < 0.85 ? new SphereGeometry(0.016 + rand() * 0.014, 9, 7) : new CylinderGeometry(0.05, 0.035, 0.07, 14, 1);
    g.rotateX(rand() * 3).rotateY(rand() * 6);
    g.translate(Math.cos(a) * d, y + 0.03, Math.sin(a) * d);
    out.push(paint(g, color.clone().multiplyScalar(0.8 + rand() * 0.35)));
  }
  return out;
}

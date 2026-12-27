/** The roasted calf that he brings to his guests (11:69, 51:26), on a broad wooden platter. */
import { type BufferGeometry, Color, LatheGeometry, Vector2 } from 'three';
import { smoothstep } from '../core/math';
import { worldNoise } from '../core/simplex';
import { Sculpt, type VolumeOptions } from '../gfx/sculpt';

const WOOD = new Color().setHex(0x6d4e30);
const MEAT = new Color().setHex(0x7a3d1c);
const GOLD = new Color().setHex(0xa9672c);
const CHAR = new Color().setHex(0x2c1409);
const BONE = new Color().setHex(0xd8c9a8);

/** Its foot stands on y = 0; `coarse` 1 is finest. */
export function roast(coarse = 1): Array<{ g: BufferGeometry; color: Color }> {
  const dish = new LatheGeometry([[0.001, 0.012], [0.5, 0.012], [0.58, 0.032], [0.63, 0.085], [0.645, 0.08], [0.61, 0.02], [0.52, 0], [0.001, 0]].map(([r, y]) => new Vector2(r, y)), coarse > 1 ? 20 : 48);
  dish.computeVertexNormals();
  // Crisp, wrinkled skin; the ribs show through it on the flanks.
  const skin = (x: number, y: number, z: number): number => 0.0035 * worldNoise.noise(x * 13 + z * 6, y * 15) + 0.0012 * worldNoise.noise(z * 60 + y * 20, x * 55) + 0.0032 * Math.sin(x * 105 + z * 6) * smoothstep(0.05, 0.1, Math.abs(z)) * (1 - smoothstep(0.1, 0.17, Math.abs(x + 0.03)));
  const o = (k = 0.05): VolumeOptions => ({ color: MEAT, k, relief: skin });
  const bone = (k = 0.008): VolumeOptions => ({ color: BONE, k });
  const s = new Sculpt();
  // Lying on its belly, legs folded out to the sides, without a head.
  s.blob([-0.02, 0.15, 0], [0.24, 0.115, 0.135], o())
    .blob([0.21, 0.165, 0], [0.13, 0.115, 0.125], o(0.06))
    .blob([-0.22, 0.17, 0], [0.13, 0.125, 0.14], o(0.06))
    .limb([0.29, 0.19, 0], [0.42, 0.22, 0], 0.07, 0.052, o(0.05));
  for (const sz of [1, -1]) {
    s.limb([-0.24, 0.17, 0.1 * sz], [-0.12, 0.09, 0.23 * sz], 0.088, 0.056, o(0.04))
      .limb([-0.12, 0.09, 0.23 * sz], [-0.3, 0.055, 0.29 * sz], 0.046, 0.028, o(0.03))
      .limb([-0.3, 0.055, 0.29 * sz], [-0.36, 0.05, 0.31 * sz], 0.016, 0.018, bone())
      .limb([0.22, 0.14, 0.09 * sz], [0.12, 0.08, 0.2 * sz], 0.066, 0.045, o(0.04))
      .limb([0.12, 0.08, 0.2 * sz], [0.3, 0.05, 0.25 * sz], 0.038, 0.025, o(0.03))
      .limb([0.3, 0.05, 0.25 * sz], [0.36, 0.045, 0.265 * sz], 0.014, 0.016, bone());
  }
  s.limb([0.41, 0.222, 0], [0.45, 0.228, 0], 0.02, 0.018, bone());
  const meat = s.build({
    parts: [{ lo: [-0.46, 0, -0.38], hi: [0.52, 0.34, 0.38], cell: 0.013 * coarse }],
    finish: (p) => {
      if (p.color.r > 0.42) return; // bone
      const n = worldNoise.noise(p.x * 6 + p.z * 4, p.y * 7 - p.z * 5);
      const f = worldNoise.noise(p.x * 38, p.z * 41 + p.y * 30);
      p.color.lerp(GOLD, smoothstep(-0.4, 0.8, n + f * 0.15) * 0.8);
      // Darkest on the ridges, where the fire was nearest.
      p.color.lerp(CHAR, smoothstep(0.22, 0.36, p.y + n * 0.04 + f * 0.008) * 0.6);
    },
  });
  return [{ g: dish, color: WOOD }, { g: meat, color: MEAT }];
}

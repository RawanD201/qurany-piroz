/**
 * Analytic shape of a sandstone massif (inselberg): a star-shaped solid whose
 * radius r(θ, y) around a vertical axis gives near-vertical walls with an
 * undercut base, vertical fluting, horizontal strata and a rounded top.
 *
 * Carved facades flatten the wall onto a plane recessed into the rock, so the
 * carved panel sits inside a cut with natural rock flanks on either side.
 *
 * The same functions drive the mesh (world/Rocks.ts), walking collision, the
 * terrain's sand banks and the tests, so they always agree.
 */
import { SimplexNoise2D } from '../../core/noise';
import { clamp01, smoothstep, wrapAngle } from '../../core/math';
import type { FacadeDef, MassifDef } from '../layout';

/** Wall bottom (below every ground height near a massif). */
export const MASSIF_BOTTOM = -5;
/** Fraction of the height where vertical walls give way to the rounded top. */
export const WALL_FRACTION = 0.84;

export interface FacadeFrame {
  def: FacadeDef;
  index: number;
  /** Unit outward normal (x, z) and tangent (x, z): tangent = normal rotated so +x is to the viewer's right. */
  nx: number;
  nz: number;
  tx: number;
  tz: number;
  /** Plane distance from the massif centre along the normal. */
  dist: number;
  /** Foot of the panel on the plane (world), base height of the panel (world y). */
  footX: number;
  footZ: number;
  base: number;
  /** Ground height at the foot. */
  ground: number;
  /** Angular half-width of the fully flat zone and of the transition (radians). */
  halfAngle: number;
  fade: number;
}

/**
 * The angle at which the mesh was built there: it goes from 0 to 2π, and the noise of the
 * wall is not the same a full turn on. Whoever asks where the drawn rock is uses this one.
 */
export function drawnAngle(theta: number): number {
  return theta - Math.floor(theta / (Math.PI * 2)) * Math.PI * 2;
}

export class MassifShape {
  readonly def: MassifDef;
  readonly cx: number;
  readonly cz: number;
  /** Conservative bounding radius at ground level (with apron and lobes). */
  readonly maxRadius: number;
  readonly facades: FacadeFrame[] = [];
  private readonly noise: SimplexNoise2D;
  private readonly lobeAmp: number;

  constructor(def: MassifDef) {
    this.def = def;
    this.cx = def.center[0];
    this.cz = def.center[1];
    this.noise = new SimplexNoise2D(def.seed);
    let amp = 0;
    for (const l of def.lobes) amp += Math.abs(l[1]);
    this.lobeAmp = amp;
    this.maxRadius = def.radius * Math.max(def.squash[0], def.squash[1]) * (1 + amp + 0.12) + 8;

    def.facades.forEach((f, index) => {
      const nx = Math.cos(f.angle);
      const nz = Math.sin(f.angle);
      // A viewer facing the panel looks along d = -n; their right-hand side is (-d.z, d.x) = (nz, -nx).
      const tx = nz;
      const tz = -nx;
      const rEst = this.footprint(f.angle);
      const halfAngle = Math.atan2(f.width / 2 + 0.8, rEst);
      const fade = Math.atan2(3.5, rEst);
      // Plane: recessed behind the most-inward point of the natural wall over the panel.
      let minD = Infinity;
      const y0 = f.level - 1.5;
      const y1 = f.level + f.height + 1;
      for (let i = 0; i <= 16; i++) {
        const a = f.angle - halfAngle + (2 * halfAngle * i) / 16;
        for (let j = 0; j <= 10; j++) {
          const y = y0 + ((y1 - y0) * j) / 10;
          const r = this.natural(a, y) * Math.cos(a - f.angle);
          if (r < minD) minD = r;
        }
      }
      const dist = minD - 0.7;
      const footX = this.cx + nx * dist;
      const footZ = this.cz + nz * dist;
      this.facades.push({
        def: f, index, nx, nz, tx, tz, dist, footX, footZ, base: f.level, ground: 0, halfAngle, fade,
      });
    });
  }

  /** Sets each facade's ground and base heights (called once the terrain function exists). */
  resolveGround(groundAt: (x: number, z: number) => number): void {
    for (const f of this.facades) {
      f.ground = groundAt(f.footX + f.nx * 1.5, f.footZ + f.nz * 1.5);
      f.base = f.ground + f.def.level;
    }
  }

  /** 0 in front of a carved facade (no sand may bank up there), rising to 1 away from it. */
  facadeClearance(theta: number): number {
    let c = 1;
    for (const f of this.facades) {
      const da = Math.abs(wrapAngle(theta - f.def.angle));
      const inner = f.halfAngle + f.fade;
      c = Math.min(c, smoothstep(inner, inner + 0.1, da));
    }
    return c;
  }

  /** Footprint radius at angle θ (no erosion). */
  footprint(theta: number): number {
    const d = this.def;
    const a = theta - d.rot;
    const c = Math.cos(a) / d.squash[0];
    const s = Math.sin(a) / d.squash[1];
    let r = d.radius / Math.sqrt(c * c + s * s);
    let lob = 0;
    for (const [k, amp, ph] of d.lobes) lob += amp * Math.cos(k * theta + ph);
    r *= 1 + lob;
    return r;
  }

  /** Height where the near-vertical wall gives way to the rounded top (varies around the rock). */
  wallHeight(theta: number): number {
    const d = this.def;
    const s = theta * d.radius;
    const n = this.noise.noise(s / 55 + 13, 2.7) * 0.7 + this.noise.noise(s / 21 - 4, 8.1) * 0.3;
    return d.height * WALL_FRACTION * (0.9 + 0.1 * (n + 1));
  }

  /** Height of the rounded top above the wall at angle θ. */
  capHeight(theta: number): number {
    const d = this.def;
    const s = theta * d.radius;
    return d.height * (1 - WALL_FRACTION) * (0.45 + 0.3 * (this.noise.noise(s / 35 + 70, 5.5) + 1));
  }

  /** Natural (uncarved) wall radius at angle θ and height y. */
  natural(theta: number, y: number): number {
    const d = this.def;
    const R = this.footprint(theta);
    const Hw = this.wallHeight(theta);
    const u = clamp01(y / Hw);
    const s = theta * d.radius;
    const n = this.noise;
    // Gentle taper, an undercut notch above the ground and a rounded shoulder at the top.
    let r = R * (1 - 0.08 * Math.pow(u, 1.5));
    r -= R * 0.035 * Math.exp(-(((u - 0.06) / 0.045) ** 2));
    const sh = smoothstep(0.7, 1, u);
    r *= 1 - 0.2 * sh * sh;
    // Large lumps and hollows that change with height, so no wall is a straight extrusion.
    r += R * 0.065 * n.noise(s / 24 + 3.3, y / 15);
    // Vertical runnels and small bumps.
    r += R * 0.035 * (1 - 2 * Math.abs(n.noise(s / 6.5, y / 30)));
    r += R * 0.014 * n.noise(s / 2.4, y / 8);
    // Softer beds eroded back unevenly (irregular strata).
    const phase = y * 0.55 + 2.2 * n.noise(s / 45, y / 18);
    const band = 0.5 + 0.5 * Math.sin(phase);
    r -= (0.25 + 0.5 * (0.5 + 0.5 * n.noise(s / 60 + 9, y / 25))) * Math.pow(band, 8);
    // Talus apron near the ground.
    if (y < 2.5) r += (2.5 - y) * 1.15;
    return r;
  }

  /** Wall radius at (θ, y), including the flattening of carved facades. */
  radiusAt(theta: number, y: number): number {
    let r = this.natural(theta, y);
    for (const f of this.facades) {
      const w = this.facadeWeight(f, theta, y);
      if (w <= 0) continue;
      const c = Math.cos(theta - f.def.angle);
      if (c < 0.2) continue;
      const rp = f.dist / c;
      if (rp < r) r = r + (rp - r) * w;
    }
    return r;
  }

  /** 0..1 flattening weight of facade f at (θ, y). */
  facadeWeight(f: FacadeFrame, theta: number, y: number): number {
    const da = Math.abs(wrapAngle(theta - f.def.angle));
    const wa = 1 - smoothstep(f.halfAngle, f.halfAngle + f.fade, da);
    if (wa <= 0) return 0;
    const top = f.base + f.def.height;
    let wy = 1 - smoothstep(top, top + 3.5, y);
    if (f.def.level > 0) wy *= smoothstep(f.base - 3, f.base - 0.6, y);
    return wa * wy;
  }

  /** Radius of the solid at height y (walls, then the rounded top). */
  heightProfileRadius(theta: number, y: number): number {
    const Hw = this.wallHeight(theta);
    if (y <= Hw) return this.radiusAt(theta, y);
    const capT = clamp01((y - Hw) / Math.max(0.5, this.capHeight(theta)));
    return this.radiusAt(theta, Hw) * Math.pow(Math.max(0, 1 - capT * capT), 0.55);
  }

  /** Height of the rounded top at angle θ and normalised radius q (0 = centre, 1 = rim). */
  topHeight(theta: number, q: number): number {
    const Hw = this.wallHeight(theta);
    const cap = this.capHeight(theta);
    const s = theta * this.def.radius;
    const bump = this.noise.noise(s / 18 + 40, q * 3) * 0.05 * this.def.height;
    // Rounded shoulders falling quickly from the rim, a broad, gently domed crown.
    return Hw + cap * (1 - q * q * q) + bump * (1 - q);
  }

  /**
   * Signed horizontal distance from (x, z) to the wall at height y (positive outside).
   * Approximate (radial), which is what walking and placement need.
   */
  radialDistance(x: number, z: number, y: number): number {
    const dx = x - this.cx;
    const dz = z - this.cz;
    const d = Math.hypot(dx, dz);
    if (d > this.maxRadius + 40) return d - this.maxRadius;
    const theta = Math.atan2(dz, dx);
    return d - this.radiusAt(theta, y);
  }

  /** Footprint radius at ground level (y ≈ 0.5) for quick tests. */
  groundRadius(theta: number): number {
    return this.radiusAt(theta, 0.5);
  }

  /** Bounding "amplitude" of the lobes (for conservative tests). */
  get lobeAmplitude(): number {
    return this.lobeAmp;
  }
}

/** World point → facade-local coordinates (x right, y up from base, z outward from the plane). */
export function toFacadeLocal(f: FacadeFrame, x: number, y: number, z: number, out: [number, number, number]): [number, number, number] {
  const dx = x - f.footX;
  const dz = z - f.footZ;
  out[0] = dx * f.tx + dz * f.tz;
  out[1] = y - f.base;
  out[2] = dx * f.nx + dz * f.nz;
  return out;
}

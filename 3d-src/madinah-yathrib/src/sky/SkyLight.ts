/**
 * The daylight sky. Sunlight is followed through air, dust and ozone to every part of
 * the sky, which gives the blue of noon, the gold of a low sun and the bands of
 * twilight without any painted colours. The result is a small table by height above
 * the horizon and bearing from the sun; it is worked out anew whenever the sun has
 * moved enough to matter.
 */
import { ClampToEdgeWrapping, Color, DataTexture, DataUtils, HalfFloatType, LinearFilter, RGBAFormat } from 'three';
import { DEG, clamp, clamp01, lerp } from '../core/math';

const R = 6371;
const TOP = 6471;
const RAY = [0.005802, 0.013558, 0.0331] as const;
/** More dust than over greener lands. */
const MIE = 0.0066;
const MIE_LOST = 0.0076;
const OZONE = [0.00065, 0.001881, 0.000085] as const;
const G = 0.79;
/** Light scattered a second time has passed through more blue air. */
const TWICE = [0.66, 0.94, 1.22] as const;
/** Colour of what has been scattered so often that it comes from everywhere. */
const DEEP = [0.4, 0.66, 1.5] as const;
const WARM = [0.3, -0.22, -0.62] as const;

/** Optical paths from height h in a direction with cosine mu, as light that gets through. */
const TH = 28;
const TM = 64;
const through = new Float32Array(TH * TM * 3);

const muOf = (j: number): number => {
  const v = (j / (TM - 1)) * 2 - 1;
  return Math.sign(v) * v * v;
};
const hOf = (i: number): number => 100 * (i / (TH - 1)) ** 2;

function airAt(h: number): [number, number, number] {
  return [Math.exp(-h / 8), Math.exp(-h / 1.25), Math.max(0, 1 - Math.abs(h - 25) / 15)];
}

/** Distance to the top of the air, or -1 when the ground is in the way. */
function reach(r: number, mu: number): number {
  const d = r * r * (mu * mu - 1);
  if (mu < 0 && d + R * R > 0) return -1;
  return -r * mu + Math.sqrt(Math.max(0, d + TOP * TOP));
}

let built = false;
function build(): void {
  if (built) return;
  built = true;
  for (let i = 0; i < TH; i++) {
    const r = R + hOf(i) + 0.002;
    for (let j = 0; j < TM; j++) {
      const mu = muOf(j);
      const far = reach(r, mu);
      const k = (i * TM + j) * 3;
      if (far < 0) continue;
      let [a, b, c] = [0, 0, 0];
      const n = 40;
      let was = 0;
      for (let s = 0; s < n; s++) {
        const next = far * ((s + 1) / n) ** 2;
        const t = (was + next) / 2;
        const h = Math.sqrt(r * r + t * t + 2 * r * t * mu) - R;
        const [x, y, z] = airAt(h);
        a += x * (next - was);
        b += y * (next - was);
        c += z * (next - was);
        was = next;
      }
      for (let q = 0; q < 3; q++) through[k + q] = Math.exp(-(RAY[q] * a + MIE_LOST * b + OZONE[q] * c));
    }
  }
}

const got = [0, 0, 0];
/** Sunlight that arrives at height h from a direction with cosine mu. */
function lightAt(h: number, mu: number): number[] {
  const u = clamp(Math.sqrt(h / 100) * (TH - 1), 0, TH - 1.001);
  const v = clamp((Math.sign(mu) * Math.sqrt(Math.abs(mu)) * 0.5 + 0.5) * (TM - 1), 0, TM - 1.001);
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const [f, g] = [u - i, v - j];
  for (let q = 0; q < 3; q++) {
    const at = (a: number, b: number): number => through[((i + a) * TM + j + b) * 3 + q];
    got[q] = lerp(lerp(at(0, 0), at(0, 1), g), lerp(at(1, 0), at(1, 1), g), f);
  }
  return got;
}

export const LUT = { width: 40, height: 48 } as const;
/** Heights above the horizon (radians) of the rows: fine near the horizon. */
const rowAlt = (j: number): number => {
  const v = (j / (LUT.height - 1)) * 1.14 - 0.14;
  return Math.sign(v) * v * v * (Math.PI / 2);
};

/** `vec3 daySky(dir)`: the table above, by direction. Needs uSkyLut and uSunDir. */
export const DAY_SKY_GLSL = /* glsl */ `
uniform sampler2D uSkyLut;
uniform vec3 uSunDir;
vec3 daySky(vec3 d) {
  float a = asin(clamp(d.y, -0.03, 1.0)) / 1.5707963;
  float v = (sign(a) * sqrt(abs(a)) + 0.14) / 1.14;
  float along = dot(d.xz, uSunDir.xz) / max(length(d.xz) * length(uSunDir.xz), 1e-4);
  float u = acos(clamp(along, -1.0, 1.0)) / 3.1415927;
  return texture2D(uSkyLut, (vec2(u, v) * vec2(${LUT.width - 1}.0, ${LUT.height - 1}.0) + 0.5) / vec2(${LUT.width}.0, ${LUT.height}.0)).rgb;
}
`;

/** How bright the whole sky should look to an eye that has grown used to it, by the sun's height in degrees. */
const SEEN: ReadonlyArray<readonly [number, number]> = [[-18, 0], [-15, 0.0025], [-12, 0.011], [-9, 0.034], [-6, 0.085], [-3, 0.17], [0, 0.25], [4, 0.31], [12, 0.36], [30, 0.38], [90, 0.38]];

function seen(alt: number): number {
  for (let i = 1; i < SEEN.length; i++) {
    const [[a, x], [b, y]] = [SEEN[i - 1], SEEN[i]];
    if (alt <= b) return alt <= a ? x : lerp(x, y, (alt - a) / (b - a));
  }
  return SEEN[SEEN.length - 1][1];
}

/** The glare around the sun, eased so that it does not wash out half of the view. */
const soften = (v: number): number => (v < 0.8 ? v : 0.8 + (v - 0.8) / (1 + (v - 0.8) / 0.95));

const luma = (r: number, g: number, b: number): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export class SkyLight {
  readonly texture: DataTexture;
  /** Sunlight on the ground (irradiance on a surface that faces the sun). */
  readonly sun = new Color();
  /** Sunlight on thin clouds nine kilometres up. */
  readonly clouds = new Color();
  /** Light of the whole sky on open ground. */
  readonly sky = new Color();
  private readonly data = new Uint16Array(LUT.width * LUT.height * 4);
  private readonly column = new Float32Array(LUT.height * 3);
  private readonly raw = new Float32Array(LUT.width * LUT.height * 3);
  private last = Infinity;

  constructor() {
    build();
    this.texture = new DataTexture(this.data, LUT.width, LUT.height, RGBAFormat, HalfFloatType);
    this.texture.magFilter = this.texture.minFilter = LinearFilter;
    this.texture.wrapS = this.texture.wrapT = ClampToEdgeWrapping;
  }

  /** `alt`: the sun's height in radians. */
  update(alt: number): void {
    const deg = alt / DEG;
    if (Math.abs(deg - this.last) < (Math.abs(deg) < 12 ? 0.05 : 0.2)) return;
    this.last = deg;
    const { width: W, height: H } = LUT;
    if (deg < -18) {
      this.data.fill(0);
      this.texture.needsUpdate = true;
      this.sun.setRGB(0, 0, 0);
      this.clouds.setRGB(0, 0, 0);
      this.sky.setRGB(0, 0, 0);
      return;
    }
    const [sx, sy] = [Math.cos(alt), Math.sin(alt)];
    const eye = R + 0.3;
    let whole = 0;
    let weight = 0;
    const sum = [0, 0, 0];
    for (let j = 0; j < H; j++) {
      const el = rowAlt(j);
      const [ce, se] = [Math.cos(el), Math.sin(el)];
      // Just under the horizon the air ends at the ground, as far away as the horizon itself.
      let far = reach(eye, Math.max(se, -0.004));
      if (far < 0) far = 160;
      const part = Math.max(0, se) * ce * (Math.abs(rowAlt(Math.min(H - 1, j + 1)) - rowAlt(Math.max(0, j - 1))) / 2);
      for (let i = 0; i < W; i++) {
        const az = (i / (W - 1)) * Math.PI;
        const nu = ce * Math.cos(az) * sx + se * sy;
        const pr = 0.0596831 * (1 + nu * nu);
        const pm = ((0.1193662 * (1 - G * G)) / (2 + G * G)) * ((1 + nu * nu) / Math.pow(1 + G * G - 2 * G * nu, 1.5));
        const c = [0, 0, 0];
        let [a, b, o] = [0, 0, 0];
        let was = 0;
        const n = 18;
        for (let s = 0; s < n; s++) {
          const next = far * ((s + 1) / n) ** 2;
          const t = (was + next) / 2;
          const step = next - was;
          was = next;
          const [x, y] = [t * ce, eye + t * se];
          const r = Math.hypot(x, y);
          const h = Math.max(0, r - R);
          const [dr, dm, dz] = airAt(h);
          // The sun as that part of the air sees it, over the curve of the Earth.
          const mu = (x * Math.cos(az) * sx + y * sy) / r;
          const [ar, ag, ab] = lightAt(Math.min(100, h + 6), Math.min(1, mu * 0.8 + 0.1));
          const twice = [ar, ag, ab];
          const once = lightAt(h, mu);
          for (let q = 0; q < 3; q++) {
            const lost = RAY[q] * (a + dr * step * 0.5) + MIE_LOST * (b + dm * step * 0.5) + OZONE[q] * (o + dz * step * 0.5);
            const more = 0.024 * TWICE[q] * twice[q] * clamp01(0.5 + mu * 3);
            c[q] += Math.exp(-lost) * step * (RAY[q] * dr * (once[q] * pr + more) + MIE * dm * (once[q] * pm + more));
          }
          a += dr * step;
          b += dm * step;
          o += dz * step;
        }
        const k = (j * W + i) * 3;
        this.raw.set(c, k);
        const w = i === 0 || i === W - 1 ? part * 0.5 : part;
        whole += luma(c[0], c[1], c[2]) * w;
        weight += w;
        for (let q = 0; q < 3; q++) sum[q] += c[q] * w;
      }
    }
    // Once the sun is well below the horizon no direct light reaches the air overhead; what is
    // left there has been scattered many times. Without it the sky would be black above a glaring rim.
    const mean = whole / weight;
    const late = clamp01((-deg - 1) / 8);
    if (late > 0 && mean > 0) {
      whole = sum[0] = sum[1] = sum[2] = 0;
      for (let j = 0; j < H; j++) {
        const el = rowAlt(j);
        const rim = Math.exp(-Math.max(0, el) * 2.4);
        const part = Math.max(0, Math.sin(el)) * Math.cos(el) * (Math.abs(rowAlt(Math.min(H - 1, j + 1)) - rowAlt(Math.max(0, j - 1))) / 2);
        for (let i = 0; i < W; i++) {
          const k = (j * W + i) * 3;
          const toward = 0.5 + 0.5 * Math.cos((i / (W - 1)) * Math.PI);
          const ease = 1 / (1 + (luma(this.raw[k], this.raw[k + 1], this.raw[k + 2]) / (4.5 * mean)) * late);
          const deep = mean * late * (0.42 + rim * (0.35 + 0.5 * toward));
          const w = i === 0 || i === W - 1 ? part * 0.5 : part;
          // The last light comes through the whole depth of the air and is warm at its foot.
          const warm = late * rim * rim * toward;
          for (let q = 0; q < 3; q++) {
            this.raw[k + q] = this.raw[k + q] * ease * (1 + warm * WARM[q]) + deep * DEEP[q];
            sum[q] += this.raw[k + q] * w;
          }
          whole += luma(this.raw[k], this.raw[k + 1], this.raw[k + 2]) * w;
        }
      }
    }
    if (late > 0) this.blurShadow(late);
    const scale = seen(deg) / Math.max(1e-9, whole / weight);
    const green = 1 - 0.09 * clamp01(1 - Math.abs(deg - 1) / 13);
    for (let k = 0; k < W * H; k++) {
      // Where yellow light meets blue air it must not turn green at evening.
      const [r, b] = [this.raw[k * 3], this.raw[k * 3 + 2]];
      // Nor violet: red light from below and blue from above pass through green between them.
      const g = Math.max(this.raw[k * 3 + 1], lerp(0.9, 0.97, late) * Math.sqrt(r * b));
      const cut = 1 - (1 - green) * clamp01((r / Math.max(b, 1e-9) - 0.45) * 2);
      this.data[k * 4] = DataUtils.toHalfFloat(soften(r * scale));
      this.data[k * 4 + 1] = DataUtils.toHalfFloat(soften(g * scale * cut));
      this.data[k * 4 + 2] = DataUtils.toHalfFloat(soften(b * scale));
      this.data[k * 4 + 3] = 15360;
    }
    this.texture.needsUpdate = true;
    this.sky.setRGB(sum[0], sum[1], sum[2]).multiplyScalar((scale / weight) * Math.PI);

    // The eye opens up toward evening, but not as far as the light fails.
    const near = lightAt(0.3, sy);
    const open = clamp01((deg + 0.9) / 1.6);
    const lum = luma(near[0], near[1], near[2]);
    this.sun.setRGB(near[0], near[1], near[2]).multiplyScalar((4.3 * open) / Math.pow(Math.max(lum, 0.02), 0.42));
    const high = lightAt(9, sy);
    this.clouds.setRGB(high[0], high[1], high[2]).multiplyScalar(1.5 * clamp01((deg + 5.5) / 5));
  }

  /** The shadow of the Earth has no edge in the sky: the air lit beyond it shines into it. */
  private blurShadow(late: number): void {
    const { width: W, height: H } = LUT;
    for (let i = 0; i < W; i++) {
      for (let j = 0; j < H; j++) for (let q = 0; q < 3; q++) this.column[j * 3 + q] = this.raw[(j * W + i) * 3 + q];
      for (let j = 0; j < H; j++) {
        const el = rowAlt(j);
        // Nothing of the band along the horizon is lost.
        const soft = late * 0.2 * clamp01(el / 0.3);
        if (soft < 0.01) continue;
        let all = 0;
        const c = [0, 0, 0];
        for (let m = 0; m < H; m++) {
          const off = (rowAlt(m) - el) / soft;
          if (off < -3 || off > 3 || rowAlt(m) < 0) continue;
          const w = Math.exp(-off * off) * Math.abs(rowAlt(Math.min(H - 1, m + 1)) - rowAlt(Math.max(0, m - 1)));
          all += w;
          for (let q = 0; q < 3; q++) c[q] += this.column[m * 3 + q] * w;
        }
        for (let q = 0; q < 3; q++) this.raw[(j * W + i) * 3 + q] = c[q] / all;
      }
    }
  }

  dispose(): void {
    this.texture.dispose();
  }
}

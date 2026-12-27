/**
 * The sounds of heavy things striking the ground, computed once from noise and
 * a few falling notes. What the ear takes for a boom is four things at the same
 * instant: a crack that is bright for a few thousandths of a second, a blow
 * that falls in pitch, a roar that tears and rolls, and rubble afterwards. The
 * blow is driven hard, so that its overtones carry it on small loudspeakers,
 * which cannot give the deepest notes.
 */
export type Channel = Float32Array<ArrayBuffer>;

/** How often filters follow their moving settings (samples). */
const HOLD = 24;

export class Blast {
  readonly left: Channel;
  readonly right: Channel;
  private readonly n: number;
  private seed: number;

  constructor(
    private readonly rate: number,
    seconds: number,
    seed: number,
  ) {
    this.n = Math.floor(rate * seconds);
    this.left = new Float32Array(this.n);
    this.right = new Float32Array(this.n);
    this.seed = seed >>> 0;
  }

  rand(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  private pole(hz: number): number {
    return 1 - Math.exp((-2 * Math.PI * Math.min(hz, this.rate * 0.45)) / this.rate);
  }

  /** The instant of the blow: noise that is wide open and shuts at once. */
  crack(at: number, level: number, length: number, bright: number, pan = 0): void {
    const { rate, left, right } = this;
    const s0 = Math.floor(at * rate);
    const m = Math.min(this.n - s0, Math.floor(length * 7 * rate));
    let k = 0;
    let a = 0;
    let b = 0;
    for (let i = 0; i < m; i++) {
      const t = i / rate;
      if (i % HOLD === 0) k = this.pole(300 + bright * Math.exp(-t / (length * 0.45)));
      const env = Math.min(1, t / 0.0006) * Math.exp(-t / length) * level;
      const both = this.rand() * 2 - 1;
      a += (both * 0.75 + (this.rand() - 0.5) * 0.9 - a) * k;
      b += (both * 0.75 + (this.rand() - 0.5) * 0.9 - b) * k;
      left[s0 + i] += a * env * (1 - pan);
      right[s0 + i] += b * env * (1 + pan);
    }
  }

  /** The blow itself: a note that drops from `from` to `to`, unsteady like anything that is not an instrument. */
  blow(at: number, level: number, from: number, to: number, drop: number, length: number, drive: number): void {
    const { rate, left, right } = this;
    const s0 = Math.floor(at * rate);
    const m = Math.min(this.n - s0, Math.floor(length * 8 * rate));
    const loud = level / Math.tanh(drive);
    const kj = this.pole(9);
    let phase = 0;
    let jitter = 0;
    for (let i = 0; i < m; i++) {
      const t = i / rate;
      jitter += ((this.rand() * 2 - 1) * 5 - jitter) * kj;
      phase += (2 * Math.PI * (to + (from - to) * Math.exp(-t / drop)) * (1 + jitter * 0.9)) / rate;
      const env = Math.min(1, t / 0.0025) * Math.exp(-t / length);
      // Driven a little off its middle: even and odd overtones.
      const v = (Math.tanh((Math.sin(phase) + 0.22) * drive * env) - Math.tanh(0.22 * drive * env)) * loud * Math.min(1, env * 3);
      left[s0 + i] += v;
      right[s0 + i] += v;
    }
  }

  /** Earth and stone tearing and rolling: noise in uneven bursts, brightest at the start. */
  roar(at: number, level: number, open: number, shut: number, closing: number, length: number, rough: number): void {
    const { rate, n } = this;
    const s0 = Math.floor(at * rate);
    const m = Math.min(n - s0, Math.floor(length * 8 * rate));
    const deep = this.pole(38);
    const quick = this.pole(26);
    // Both sides tear together, each a little in its own way.
    const bursts: number[] = [];
    for (let t = 0; t < length * 8; ) {
      const strong = this.rand() < 0.22 ? 1.5 + this.rand() * 1.4 : 0.35 + this.rand() * 0.75;
      bursts.push(t, 1 + (strong - 1) * rough);
      t += 0.03 + this.rand() ** 2 * 0.17;
    }
    for (const [side, ch] of [this.left, this.right].entries()) {
      let k = 0;
      let norm = 1;
      let a = 0;
      let b = 0;
      let c = 0;
      let swell = 1;
      let next = 0;
      let aim = 1;
      const late = side * 0.006;
      for (let i = 0; i < m; i++) {
        const t = i / rate;
        if (i % HOLD === 0) {
          k = this.pole(shut + open * Math.exp(-t / closing));
          norm = 1 / Math.sqrt(k * 1.25);
          while (next < bursts.length && bursts[next] <= t - late) {
            aim = bursts[next + 1] * (0.85 + this.rand() * 0.3);
            next += 2;
          }
        }
        swell += (aim - swell) * quick;
        a += (this.rand() * 2 - 1 - a) * k;
        b += (a - b) * k;
        c += (b - c) * deep;
        ch[s0 + i] += (b - c) * norm * swell * Math.min(1, t / 0.003) * Math.exp(-t / length) * level;
      }
    }
  }

  /** Masonry and rock breaking and coming to rest: single knocks, close together at first. */
  rubble(at: number, count: number, spread: number, level: number, low: number, high: number): void {
    const { rate, left, right, n } = this;
    for (let q = 0; q < count; q++) {
      const when = spread * this.rand() ** 2.2;
      // Small pieces are many and bright, large ones few and dull.
      const f = low * (high / low) ** this.rand();
      const size = Math.sqrt(low / f);
      const loud = level * (0.35 + 0.65 * this.rand() ** 2) * (0.45 + 0.55 * size) * Math.exp((-when / spread) * 1.9);
      const len = 0.008 + 0.07 * size * (0.5 + this.rand());
      const pan = 0.18 + this.rand() * 0.64;
      const s0 = Math.floor((at + when) * rate);
      const m = Math.min(n - s0, Math.floor(len * 6 * rate));
      // Noise ringing briefly around one pitch.
      const w = (2 * Math.PI * f) / rate;
      const r = Math.exp(-Math.PI * f * 0.45 * (1 / rate));
      const c1 = 2 * r * Math.cos(w);
      const c2 = -r * r;
      const gain = (1 - r) * 3.2;
      let y1 = 0;
      let y2 = 0;
      for (let i = 0; i < m; i++) {
        const t = i / rate;
        const y = (this.rand() * 2 - 1) * gain + c1 * y1 + c2 * y2;
        y2 = y1;
        y1 = y;
        const v = y * Math.min(1, t / 0.0008) * Math.exp(-t / len) * loud;
        left[s0 + i] += v * (1 - pan) * 2;
        right[s0 + i] += v * pan * 2;
      }
    }
  }

  /** The mountains give it back: later, duller and more spread out each time. */
  echo(delay: number, level: number, hz: number, l: number, r: number): void {
    const { rate, n, left, right } = this;
    const k = this.pole(hz);
    const dry = new Float32Array(n);
    for (let i = 0; i < n; i++) dry[i] = (left[i] + right[i]) * 0.5;
    for (const [late, share] of [[0, 0.5], [0.031 + this.rand() * 0.03, 0.4], [0.083 + this.rand() * 0.05, 0.32]] as const) {
      const d = Math.floor((delay + late) * rate);
      let a = 0;
      for (let i = 0; i + d < n; i++) {
        a += (dry[i] - a) * k;
        left[i + d] += a * level * share * l;
        right[i + d] += a * level * share * r;
      }
    }
  }

  /** Presses it to full strength without a hard edge, and lets the end die away. */
  finish(drive: number, peak: number, fade: number): [Channel, Channel] {
    const { left, right, n, rate } = this;
    // Measured by its loudest moment, not its highest peak: the crack may be pressed flat, the body must not shrink for it.
    const m = Math.floor(rate * 0.06);
    let top = 0;
    for (let s = 0; s + m <= n; s += m) {
      let e = 0;
      for (let i = s; i < s + m; i++) e += left[i] ** 2 + right[i] ** 2;
      top = Math.max(top, Math.sqrt(e / (2 * m)));
    }
    const k = drive / (top * 2.2 || 1);
    const out = peak / Math.tanh(drive);
    for (let i = 0; i < n; i++) {
      const end = Math.min(1, (n - i) / (rate * fade)) * out;
      left[i] = Math.tanh(left[i] * k) * end;
      right[i] = Math.tanh(right[i] * k) * end;
    }
    return [left, right];
  }
}

/** One of several stones of baked clay striking the earth at speed. */
export const STONE_SECONDS = 2.8;
export const STONE_KINDS = 5;

export function renderStone(rate: number, kind: number): [Channel, Channel] {
  const b = new Blast(rate, STONE_SECONDS, 7013 + kind * 977);
  const heavy = 0.8 + b.rand() * 0.45;
  b.crack(0, 1.9, 0.028, 10500);
  b.crack(0.018 + b.rand() * 0.02, 0.9, 0.04, 5200, b.rand() * 0.6 - 0.3);
  b.blow(0, 0.95, 230 / heavy, 62 / heavy, 0.045, 0.2 * heavy, 3);
  b.blow(0.004, 0.6, 96 / heavy, 40 / heavy, 0.12, 0.42 * heavy, 1.6);
  b.roar(0, 1.15, 4600, 230, 0.14, 0.3 * heavy, 0.8);
  b.roar(0.02, 0.3, 700, 130, 0.5, 0.8, 1);
  b.rubble(0.03, 46, 1.5, 0.5, 170, 3200);
  b.echo(0.42 + b.rand() * 0.25, 0.34, 900, 1, 0.5);
  b.echo(0.95 + b.rand() * 0.3, 0.2, 520, 0.4, 1);
  return b.finish(2.1, 0.95, 0.8);
}

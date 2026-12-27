/**
 * What is heard of the people, animals, fires and stones of a scene. Everything is computed or
 * played from noise and simple tones; the people talk far off and no word can be made out.
 */
import type { SceneSound } from '../core/types';

type Noise = Record<'white' | 'pink' | 'brown', AudioBuffer>;
type Steady = 'crowd' | 'fire' | 'rumble';
type Now = 'flock' | 'birds' | 'crickets' | 'work' | 'crackle' | 'stones';

/** Seconds between two single sounds when their source is at its loudest, and how much that varies. */
const EVERY: Record<Now, readonly [number, number]> = {
  flock: [0.7, 1.9],
  birds: [0.5, 2.2],
  crickets: [0.16, 0.5],
  work: [0.28, 0.75],
  crackle: [0.03, 0.22],
  stones: [0.05, 0.3],
};

const between = (a: number, b: number): number => a + Math.random() * (b - a);

/** Many people talking at some distance: a few seconds that can be looped. */
function murmur(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const rate = 11025;
  const n = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, n, rate);
  const [left, right] = [buf.getChannelData(0), buf.getChannelData(1)];
  for (let v = 0; v < 18; v++) {
    const pitch = v % 3 === 0 ? between(165, 215) : between(95, 140);
    const pan = Math.random();
    const loud = between(0.35, 1);
    let phase = Math.random();
    let bend = 1;
    let aim = 1;
    // Two resonances of the mouth, moving from syllable to syllable.
    const f = [500, 1300];
    const to = [500, 1300];
    const y = [0, 0, 0, 0];
    let open = 0;
    let want = 0;
    let left0 = Math.floor(Math.random() * rate);
    for (let i = 0; i < n; i++) {
      if (--left0 <= 0) {
        const speaking = Math.random() < 0.72;
        left0 = Math.floor(rate * (speaking ? between(0.1, 0.24) : between(0.15, 1.1)));
        want = speaking ? between(0.4, 1) : 0;
        aim = between(0.88, 1.14);
        to[0] = between(300, 750);
        to[1] = between(900, 1900);
      }
      open += (want - open) * 0.0035;
      bend += (aim - bend) * 0.001;
      phase += (pitch * bend) / rate;
      if (phase > 1) phase -= 1;
      const src = (phase < 0.4 ? Math.sin((phase / 0.4) * Math.PI) - 0.64 : -0.2) * open + (Math.random() - 0.5) * 0.05 * open;
      let out = 0;
      for (let k = 0; k < 2; k++) {
        f[k] += (to[k] - f[k]) * 0.002;
        const r = 0.972;
        const c = 2 * r * Math.cos((2 * Math.PI * f[k]) / rate);
        const z = src * (1 - r) + c * y[k * 2] - r * r * y[k * 2 + 1];
        y[k * 2 + 1] = y[k * 2];
        y[k * 2] = z;
        out += z * (k ? 0.5 : 1);
      }
      // The end runs into the beginning.
      const seam = Math.min(1, i / 2000, (n - 1 - i) / 2000);
      left[i] += out * loud * (1 - pan * 0.8) * seam;
      right[i] += out * loud * (0.2 + pan * 0.8) * seam;
    }
  }
  let peak = 1e-6;
  for (const ch of [left, right]) for (const s of ch) peak = Math.max(peak, Math.abs(s));
  for (const ch of [left, right]) for (let i = 0; i < n; i++) ch[i] /= peak;
  return buf;
}

export class SceneSounds {
  private readonly steady: Record<Steady, { gain: GainNode; level: number }>;
  private readonly wait: Record<Now, number> = { flock: 0.5, birds: 1, crickets: 0.4, work: 0.2, crackle: 0, stones: 0 };

  constructor(
    private readonly ctx: AudioContext,
    private readonly noise: Noise,
    private readonly out: AudioNode,
    private readonly echo: AudioNode,
  ) {
    const talk = this.loop(murmur(ctx, 9), 'lowpass', 1500, 0.4);
    this.steady = {
      crowd: { gain: talk, level: 0 },
      fire: { gain: this.loop(noise.pink, 'bandpass', 620, 0.6), level: 0 },
      rumble: { gain: this.loop(noise.brown, 'lowpass', 95, 0.8), level: 0 },
    };
  }

  private loop(buffer: AudioBuffer, type: BiquadFilterType, hz: number, q: number): GainNode {
    const { ctx } = this;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(f).connect(g).connect(this.out);
    src.start(0, Math.random() * 3);
    return g;
  }

  private hold(name: Steady, level: number, seconds: number): void {
    const s = this.steady[name];
    if (Math.abs(s.level - level) < 0.002) return;
    s.level = level;
    s.gain.gain.setTargetAtTime(level, this.ctx.currentTime, seconds);
  }

  update(p: SceneSound, dt: number): void {
    const breath = 0.8 + 0.2 * Math.sin(this.ctx.currentTime * 0.7);
    this.hold('crowd', (p.crowd ?? 0) * 0.32, 0.6);
    this.hold('fire', (p.fire ?? 0) * 0.1 * breath, 0.4);
    this.hold('rumble', (p.rumble ?? 0) * 1.5 * breath, 0.35);
    this.now('flock', p.flock ?? 0, dt, (l) => this.bleat(l));
    this.now('birds', p.birds ?? 0, dt, (l) => this.chirp(l));
    this.now('crickets', p.crickets ?? 0, dt, (l) => this.trill(l));
    this.now('work', p.work ?? 0, dt, (l) => this.knock(l, between(620, 1500), 0.07, 7));
    this.now('crackle', p.fire ?? 0, dt, (l) => this.knock(l * 0.5, between(1700, 4200), between(0.008, 0.03), 2));
    this.now('stones', p.rumble ?? 0, dt, (l) => this.knock(l * 1.5, between(120, 480), between(0.08, 0.3), 1.2));
  }

  private now(name: Now, level: number, dt: number, sound: (level: number) => void): void {
    this.wait[name] -= dt * (0.25 + 0.75 * level);
    if (this.wait[name] > 0) return;
    this.wait[name] = between(...EVERY[name]);
    if (level > 0.03) sound(level * between(0.35, 1));
  }

  /** Somewhere to the left or the right, with a little echo. */
  private place(level: number, seconds: number, rise: number): GainNode {
    const { ctx } = this;
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    const pan = ctx.createStereoPanner();
    pan.pan.value = between(-0.8, 0.8);
    const send = ctx.createGain();
    send.gain.value = 0.25;
    g.connect(pan).connect(this.out);
    g.connect(send).connect(this.echo);
    return g;
  }

  /** A sheep or a goat. */
  private bleat(level: number): void {
    const { ctx } = this;
    const t = ctx.currentTime;
    const long = between(0.45, 0.95);
    const g = this.place(level * 0.085, long, 0.07);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const hz = between(270, 470);
    o.frequency.setValueAtTime(hz * 1.06, t);
    o.frequency.linearRampToValueAtTime(hz * 0.9, t + long);
    const shake = ctx.createOscillator();
    shake.frequency.value = between(7, 11);
    const depth = ctx.createGain();
    depth.gain.value = 0.42;
    const tremble = ctx.createGain();
    tremble.gain.value = 0.58;
    shake.connect(depth).connect(tremble.gain);
    const mouth = ctx.createBiquadFilter();
    mouth.type = 'bandpass';
    mouth.frequency.value = between(850, 1300);
    mouth.Q.value = 1.6;
    o.connect(mouth).connect(tremble).connect(g);
    for (const x of [o, shake]) {
      x.start(t);
      x.stop(t + long);
    }
  }

  private chirp(level: number): void {
    const { ctx } = this;
    const hz = between(2300, 4300);
    const notes = 1 + Math.floor(Math.random() * 4);
    const g = this.place(level * 0.03, 0.12 * notes + 0.1, 0.02);
    for (let i = 0; i < notes; i++) {
      const t = ctx.currentTime + i * 0.12;
      const o = ctx.createOscillator();
      const e = ctx.createGain();
      o.frequency.setValueAtTime(hz * between(0.92, 1.1), t);
      o.frequency.exponentialRampToValueAtTime(hz * between(0.75, 1.35), t + 0.07);
      e.gain.setValueAtTime(0.0001, t);
      e.gain.linearRampToValueAtTime(1, t + 0.015);
      e.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(e).connect(g);
      o.start(t);
      o.stop(t + 0.1);
    }
  }

  /** A cricket: one thin tone in a few quick beats. */
  private trill(level: number): void {
    const { ctx } = this;
    const beats = 3 + Math.floor(Math.random() * 3);
    const step = between(0.032, 0.042);
    const g = this.place(level * 0.018, beats * step + 0.05, 0.004);
    const o = ctx.createOscillator();
    o.frequency.value = between(4100, 5000);
    const beat = ctx.createGain();
    beat.gain.value = 0;
    for (let i = 0; i < beats; i++) {
      const t = ctx.currentTime + i * step;
      beat.gain.setValueAtTime(0, t);
      beat.gain.linearRampToValueAtTime(1, t + step * 0.25);
      beat.gain.linearRampToValueAtTime(0, t + step * 0.8);
    }
    o.connect(beat).connect(g);
    o.start();
    o.stop(ctx.currentTime + beats * step + 0.05);
  }

  /** A blow on wood or brick, a spark, a falling stone: noise through one resonance. */
  private knock(level: number, hz: number, seconds: number, q: number): void {
    const { ctx } = this;
    const g = this.place(level * 0.16, seconds, 0.002);
    const src = ctx.createBufferSource();
    src.buffer = this.noise.white;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = hz;
    f.Q.value = q;
    src.connect(f).connect(g);
    src.start(ctx.currentTime, Math.random() * 3, seconds + 0.05);
  }
}

/**
 * Procedural Web Audio, quiet by design. There are NO continuous noise beds
 * (no steady wind, crowd or water hiss): silence most of the time, with sparse
 * discrete sounds tied to the place and the story —
 *   night: short cricket trills; day: birds, an occasional sheep or camel;
 *   rare soft gusts outdoors; drips in the well and the prison;
 *   events: doors closing (12:23), the pail and its splash (12:19), the cup's
 *   clink (12:76), grain poured, and soft bell-like chimes as the dream's
 *   lights appear (12:4, 12:100) and as the king's dream unfolds.
 * No voices and no music. Everything is generated; no audio files.
 */
import type { EnvState, StageId } from '../core/types';
import { clamp01 } from '../core/math';
import { copyEnv, createEnv } from '../core/env';

type State = 'locked' | 'running' | 'suspended' | 'disabled';

interface Ctx {
  stage: StageId;
  env: Readonly<EnvState>;
  dt: number;
  /** Distance from the camera to the stage's focus sound (well, hearth...) in metres. */
  near: number;
  night: number;
  playing: boolean;
}

export class AudioEngine {
  state: State = 'locked';
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private wet: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private enabled = true;
  private volume = 0.5;
  private timers: Record<string, number> = {};
  private readonly prev: EnvState = createEnv();
  private hasPrev = false;
  private lastStage: StageId | null = null;

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (this.master) this.master.gain.value = on ? this.volume * 0.9 : 0;
  }

  setVolume(v: number): void {
    this.volume = clamp01(v);
    if (this.master && this.enabled) this.master.gain.value = this.volume * 0.9;
  }

  /** Create/resume the audio context (must follow a user gesture). */
  async unlock(): Promise<boolean> {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) {
          this.state = 'disabled';
          return false;
        }
        const ctx = new AC();
        this.ctx = ctx;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 3;
        this.master = ctx.createGain();
        this.master.gain.value = this.enabled ? this.volume * 0.9 : 0;
        this.master.connect(comp).connect(ctx.destination);
        this.reverb = ctx.createConvolver();
        this.reverb.buffer = this.impulse(2.6, 2.2);
        this.wet = ctx.createGain();
        this.wet.gain.value = 0.35;
        this.reverb.connect(this.wet).connect(this.master);
        this.noise = this.noiseBuffer(2);
      }
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      this.state = this.ctx.state === 'running' ? 'running' : 'locked';
      return this.state === 'running';
    } catch {
      this.state = 'disabled';
      return false;
    }
  }

  suspend(): void {
    if (this.ctx && this.ctx.state === 'running') void this.ctx.suspend().catch(() => undefined);
    if (this.state === 'running') this.state = 'suspended';
  }

  resume(): void {
    if (this.ctx && this.state === 'suspended') {
      void this.ctx.resume().then(() => (this.state = 'running')).catch(() => undefined);
    }
  }

  /** Called every frame. */
  update(c: Ctx): void {
    const ctx = this.ctx;
    if (!ctx || this.state !== 'running' || !this.enabled) return;
    const e = c.env;
    if (c.stage !== this.lastStage) {
      this.lastStage = c.stage;
      this.hasPrev = false;
      this.timers = {};
    }
    const outdoors = c.stage !== 'prison' && c.stage !== 'court';
    const tick = (name: string, min: number, max: number, fn: () => void) => {
      const t = (this.timers[name] ?? min + Math.random() * (max - min)) - c.dt;
      if (t <= 0) {
        fn();
        this.timers[name] = min + Math.random() * (max - min);
      } else this.timers[name] = t;
    };

    // Ambient sparse sounds.
    if (outdoors && c.stage !== 'dream') {
      if (c.night > 0.6) tick('cricket', 2.5, 7, () => this.cricket(0.035 + Math.random() * 0.02));
      else if (c.stage === 'household' || c.stage === 'storehouses' || c.stage === 'reunion') tick('bird', 5, 14, () => this.bird(0.05));
      else tick('bird', 9, 24, () => this.bird(0.03));
      tick('gust', 22, 45, () => this.gust(0.05));
    }
    if (c.stage === 'homeland' && c.night < 0.5 && e.campLife > 0.5) tick('bleat', 9, 22, () => this.bleat(0.06));
    if (c.stage === 'homeland' && e.lamps > 0.3) tick('crackle', 0.6, 2.2, () => this.crackle(Math.max(0, 0.05 - c.near * 0.002)));
    if ((c.stage === 'road' || (c.stage === 'well' && e.wellCaravan > 0.5) || (c.stage === 'market' && e.marketCamels > 0.5)) && c.playing) {
      tick('camel', 10, 22, () => this.grumble(0.06));
      if (c.stage === 'road') tick('bell', 1.4, 3.2, () => this.bell(0.035));
    }
    if (c.stage === 'well') tick('drip', 3, 8, () => this.drip(Math.max(0, 0.05 - c.near * 0.004)));
    if (c.stage === 'prison') tick('drip', 4, 11, () => this.drip(0.04));
    if (c.stage === 'court') tick('crackle', 0.8, 2.6, () => this.crackle(0.02));

    // Story events (crossings since the previous frame).
    const P = this.prev;
    const has = this.hasPrev;
    const rose = (k: keyof EnvState, th: number) => has && P[k] < th && e[k] >= th;
    const fell = (k: keyof EnvState, th: number) => has && P[k] > th && e[k] <= th;
    if (c.stage === 'homeland' || c.stage === 'reunion') {
      for (let i = 0; i < 13; i++) {
        const th = (i < 11 ? i / 11 : i === 11 ? 0.86 : 0.93) * 0.85 + 0.08;
        if (rose('bodies', th)) this.chime(i < 11 ? 880 * Math.pow(2, ((i * 5) % 12) / 12) : i === 11 ? 440 : 660, 0.045);
      }
      if (rose('bow', 0.5)) this.chime(330, 0.06, 4);
    }
    if (c.stage === 'household') {
      if (rose('doors', 0.3) || rose('doors', 0.95) || rose('exitDoor', 0.9)) this.thud(0.16);
      if (fell('exitDoor', 0.5) || fell('doors', 0.5)) this.creak(0.05);
      if (rose('amazed', 0.5)) this.clatter(0.08);
    }
    if (c.stage === 'well') {
      if (rose('pail', 0.95)) this.splash(0.08);
      if (rose('pail', 0.05) || fell('pail', 0.9)) this.creak(0.05);
    }
    if (c.stage === 'prison' && (rose('prisonDoor', 0.5) || fell('prisonDoor', 0.5))) this.creak(0.06);
    if (c.stage === 'dream') {
      if (rose('fatCows', 0.5)) this.chime(523, 0.05, 5);
      if (rose('leanCows', 0.5)) this.chime(392, 0.05, 5);
      if (rose('greenEars', 0.5)) this.chime(659, 0.045, 5);
      if (rose('dryEars', 0.5)) this.chime(587, 0.045, 5);
      const y = Math.floor(e.year + 1e-3);
      const py = has ? Math.floor(P.year + 1e-3) : y;
      if (y !== py && y > 0) this.chime(y <= 7 ? 784 : y <= 14 ? 523 : 1046, 0.03, 2.5);
    }
    if (c.stage === 'market' && rose('cup', 0.9)) this.clink(0.1);
    if (c.stage === 'storehouses' && c.playing) tick('pour', 7, 15, () => this.pour(0.035));
    if (c.stage === 'reunion' && c.night > 0.4) tick('cricket', 3, 8, () => this.cricket(0.03));
    copyEnv(this.prev, e);
    this.hasPrev = true;
  }

  // ---------------------------------------------------------------------------
  // Voices of the world (all short)
  // ---------------------------------------------------------------------------

  private out(gain: number, reverb = 0.3): { g: GainNode; t: number } | null {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.reverb) return null;
    const g = ctx.createGain();
    g.gain.value = gain;
    g.connect(this.master);
    if (reverb > 0) {
      const s = ctx.createGain();
      s.gain.value = reverb;
      g.connect(s).connect(this.reverb);
    }
    return { g, t: ctx.currentTime + 0.02 };
  }

  private env(param: AudioParam, t: number, a: number, peak: number, d: number): void {
    param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    param.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  private chime(freq: number, gain: number, decay = 3): void {
    const o = this.out(gain, 0.8);
    if (!o || !this.ctx) return;
    for (const [mul, amp] of [[1, 1], [2.01, 0.35], [3.02, 0.12]] as const) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq * mul;
      const g = this.ctx.createGain();
      this.env(g.gain, o.t, 0.01, amp, decay / mul);
      osc.connect(g).connect(o.g);
      osc.start(o.t);
      osc.stop(o.t + decay + 0.2);
    }
  }

  private cricket(gain: number): void {
    const o = this.out(gain, 0.1);
    if (!o || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.frequency.value = 4300 + Math.random() * 500;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    const pulses = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < pulses; i++) {
      const t = o.t + i * 0.07;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(1, t + 0.01);
      g.gain.linearRampToValueAtTime(0, t + 0.045);
    }
    osc.connect(g).connect(o.g);
    osc.start(o.t);
    osc.stop(o.t + pulses * 0.07 + 0.1);
  }

  private bird(gain: number): void {
    const o = this.out(gain, 0.15);
    if (!o || !this.ctx) return;
    const notes = 2 + Math.floor(Math.random() * 3);
    const base = 2200 + Math.random() * 1400;
    for (let i = 0; i < notes; i++) {
      const t = o.t + i * (0.12 + Math.random() * 0.05);
      const osc = this.ctx.createOscillator();
      osc.frequency.setValueAtTime(base * (1 + Math.random() * 0.2), t);
      osc.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), t + 0.08);
      const g = this.ctx.createGain();
      this.env(g.gain, t, 0.01, 1, 0.09);
      osc.connect(g).connect(o.g);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  }

  private bleat(gain: number): void {
    const o = this.out(gain, 0.2);
    if (!o || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    const f = 300 + Math.random() * 120;
    osc.frequency.setValueAtTime(f, o.t);
    osc.frequency.linearRampToValueAtTime(f * 0.92, o.t + 0.55);
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 7;
    const lg = this.ctx.createGain();
    lg.gain.value = f * 0.03;
    lfo.connect(lg).connect(osc.frequency);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 900;
    bp.Q.value = 1.4;
    const g = this.ctx.createGain();
    this.env(g.gain, o.t, 0.05, 1, 0.55);
    osc.connect(bp).connect(g).connect(o.g);
    osc.start(o.t);
    lfo.start(o.t);
    osc.stop(o.t + 0.7);
    lfo.stop(o.t + 0.7);
  }

  private grumble(gain: number): void {
    const o = this.out(gain, 0.2);
    if (!o || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95 + Math.random() * 30, o.t);
    osc.frequency.linearRampToValueAtTime(70, o.t + 0.9);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    const am = this.ctx.createOscillator();
    am.frequency.value = 11;
    const amg = this.ctx.createGain();
    amg.gain.value = 0.4;
    const g = this.ctx.createGain();
    this.env(g.gain, o.t, 0.12, 1, 0.9);
    am.connect(amg).connect(g.gain);
    osc.connect(lp).connect(g).connect(o.g);
    osc.start(o.t);
    am.start(o.t);
    osc.stop(o.t + 1.1);
    am.stop(o.t + 1.1);
  }

  private bell(gain: number): void {
    const o = this.out(gain, 0.25);
    if (!o || !this.ctx) return;
    const f = 520 + Math.random() * 40;
    for (const [mul, amp] of [[1, 1], [2.7, 0.4]] as const) {
      const osc = this.ctx.createOscillator();
      osc.frequency.value = f * mul;
      const g = this.ctx.createGain();
      this.env(g.gain, o.t, 0.004, amp, 0.35);
      osc.connect(g).connect(o.g);
      osc.start(o.t);
      osc.stop(o.t + 0.5);
    }
  }

  private burst(gain: number, dur: number, type: BiquadFilterType, freq: number, q: number, reverb: number, attack = 0.005): void {
    const o = this.out(gain, reverb);
    if (!o || !this.ctx || !this.noise) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    this.env(g.gain, o.t, attack, 1, dur);
    src.connect(f).connect(g).connect(o.g);
    src.start(o.t, Math.random());
    src.stop(o.t + attack + dur + 0.05);
  }

  /** A rare, soft gust (fades in and out; never continuous). */
  private gust(gain: number): void {
    this.burst(gain, 3.2, 'bandpass', 420 + Math.random() * 200, 0.6, 0.1, 1.4);
  }

  private crackle(gain: number): void {
    if (gain <= 0.001) return;
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) setTimeout(() => this.burst(gain * (0.5 + Math.random()), 0.02, 'highpass', 1800, 0.7, 0.05, 0.001), i * 70);
  }

  private drip(gain: number): void {
    if (gain <= 0.001) return;
    const o = this.out(gain, 0.9);
    if (!o || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(1500 + Math.random() * 500, o.t);
    osc.frequency.exponentialRampToValueAtTime(500, o.t + 0.06);
    const g = this.ctx.createGain();
    this.env(g.gain, o.t, 0.002, 1, 0.08);
    osc.connect(g).connect(o.g);
    osc.start(o.t);
    osc.stop(o.t + 0.12);
  }

  private thud(gain: number): void {
    const o = this.out(gain, 0.5);
    if (!o || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.frequency.setValueAtTime(110, o.t);
    osc.frequency.exponentialRampToValueAtTime(48, o.t + 0.18);
    const g = this.ctx.createGain();
    this.env(g.gain, o.t, 0.004, 1, 0.3);
    osc.connect(g).connect(o.g);
    osc.start(o.t);
    osc.stop(o.t + 0.4);
    this.burst(gain * 0.4, 0.06, 'lowpass', 700, 0.7, 0.3, 0.002);
  }

  private creak(gain: number): void {
    const o = this.out(gain, 0.4);
    if (!o || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, o.t);
    osc.frequency.linearRampToValueAtTime(140 + Math.random() * 60, o.t + 0.5);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 900;
    bp.Q.value = 6;
    const g = this.ctx.createGain();
    this.env(g.gain, o.t, 0.05, 1, 0.45);
    osc.connect(bp).connect(g).connect(o.g);
    osc.start(o.t);
    osc.stop(o.t + 0.6);
  }

  private splash(gain: number): void {
    this.burst(gain, 0.5, 'bandpass', 1200, 0.8, 0.9, 0.004);
  }

  private clink(gain: number): void {
    const o = this.out(gain, 0.4);
    if (!o || !this.ctx) return;
    for (const f of [2637, 3951, 5274]) {
      const osc = this.ctx.createOscillator();
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      this.env(g.gain, o.t, 0.002, 1, 0.6);
      osc.connect(g).connect(o.g);
      osc.start(o.t);
      osc.stop(o.t + 0.7);
    }
  }

  private clatter(gain: number): void {
    for (let i = 0; i < 5; i++) setTimeout(() => this.clink(gain * (0.3 + Math.random() * 0.4)), i * (60 + Math.random() * 80));
  }

  private pour(gain: number): void {
    this.burst(gain, 1.4, 'bandpass', 2600, 0.5, 0.1, 0.25);
  }

  // ---------------------------------------------------------------------------

  private impulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  private noiseBuffer(seconds: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  dispose(): void {
    try {
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.state = 'disabled';
  }
}

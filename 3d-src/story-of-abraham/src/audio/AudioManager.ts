import { SceneSounds } from './SceneSounds';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices. (Natural sound only, by design.)
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may "interrupt" the context (calls, Siri); resume() and
 * the visibility handling in the App bring it back.
 */

type Ctx = AudioContext;

function makeNoise(ctx: Ctx, seconds: number, kind: 'white' | 'pink' | 'brown'): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w * 0.5;
      else if (kind === 'brown') {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.2;
      } else {
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    }
    // Crossfade the loop seam.
    const fade = Math.min(2048, Math.floor(len / 8));
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      d[len - fade + i] = d[len - fade + i] * (1 - k) + d[i] * k;
    }
  }
  return buf;
}

function makeImpulse(ctx: Ctx, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

interface Layer {
  gain: GainNode;
  filter: BiquadFilterNode;
  src: AudioBufferSourceNode;
  level: number;
}

export class AudioManager implements IAudio {
  private ctx: Ctx | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private noise: Record<'white' | 'pink' | 'brown', AudioBuffer> | null = null;
  private layers: Record<string, Layer> = {};
  private scene: SceneSounds | null = null;
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.8, effects: 0.9, muted: false };
  private stepTimer = 0;
  private suspended = false;
  private readonly onGesture = (): void => {
    if (this.ctx && this.ctx.state !== 'running' && !this.suspended) void this.ctx.resume().catch(() => undefined);
  };

  get unlocked(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  async unlock(): Promise<void> {
    if (!this.ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC({ latencyHint: 'playback' });
      this.build();
      window.addEventListener('touchend', this.onGesture, { passive: true });
      window.addEventListener('click', this.onGesture);
      window.addEventListener('keydown', this.onGesture);
    }
    this.suspended = false;
    if (this.ctx.state !== 'running') {
      try {
        await this.ctx.resume();
      } catch {
        /* will retry on the next gesture */
      }
    }
  }

  private build(): void {
    const ctx = this.ctx as Ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);
    this.ambience = ctx.createGain();
    this.effects = ctx.createGain();
    this.ambience.connect(this.master);
    this.effects.connect(this.master);
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = makeImpulse(ctx, 3.2, 2.6);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.35;
    this.reverbSend.connect(this.reverb).connect(this.effects);
    this.noise = { white: makeNoise(ctx, 4, 'white'), pink: makeNoise(ctx, 4, 'pink'), brown: makeNoise(ctx, 5, 'brown') };

    const layer = (name: string, kind: 'white' | 'pink' | 'brown', type: BiquadFilterType, freq: number, q = 0.7, dest: AudioNode = this.ambience): Layer => {
      const src = ctx.createBufferSource();
      src.buffer = (this.noise as Record<string, AudioBuffer>)[kind];
      src.loop = true;
      src.loopStart = Math.random();
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(dest);
      src.start(0, Math.random() * 3);
      const l = { gain, filter, src, level: 0 };
      this.layers[name] = l;
      return l;
    };
    layer('wind', 'pink', 'bandpass', 520, 0.6);
    layer('windHigh', 'white', 'bandpass', 2400, 1.2);

    this.scene = new SceneSounds(ctx, this.noise, this.ambience, this.reverbSend);
    this.applyVolumes(true);
  }

  setVolumes(v: AudioVolumes): void {
    this.volumes = { ...v };
    this.applyVolumes(false);
  }

  private applyVolumes(instant: boolean): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const m = this.volumes.muted || this.suspended ? 0 : this.volumes.master;
    const tc = instant ? 0.01 : 0.25;
    this.master.gain.setTargetAtTime(m, t, tc);
    this.ambience.gain.setTargetAtTime(this.volumes.ambience, t, tc);
    this.effects.gain.setTargetAtTime(this.volumes.effects, t, tc);
  }

  private set(name: string, level: number, tc = 0.4): void {
    const l = this.layers[name];
    if (!l || !this.ctx) return;
    if (Math.abs(l.level - level) < 0.002) return;
    l.level = level;
    l.gain.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
  }

  update(p: AudioFrameParams, dt: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;

    // Wind: always present, gusting.
    const gust = 0.75 + 0.25 * Math.sin(t * 0.37) * Math.sin(t * 0.13 + 1.7);
    const wind = Math.max(p.wind, p.scene.wind ?? 0);
    this.set('wind', (0.05 + 0.16 * wind) * gust);
    this.set('windHigh', 0.02 * wind * gust);
    this.layers.wind.filter.frequency.setTargetAtTime(380 + 420 * gust, t, 0.8);

    this.scene?.update(p.scene, dt);

    // Footsteps
    if (p.walkSpeed > 0.15 && p.surface !== 'none') {
      this.stepTimer -= dt * (1.2 + 1.6 * p.walkSpeed);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.62;
        this.footstep(p.surface, 0.35 + 0.4 * p.walkSpeed);
      }
    } else {
      this.stepTimer = 0.1;
    }
  }

  private footstep(surface: SurfaceKind, level: number): void {
    const ctx = this.ctx as Ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = (this.noise as Record<string, AudioBuffer>).pink;
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    let dur = 0.16;
    if (surface === 'sand') {
      f.type = 'lowpass';
      f.frequency.value = 900;
    } else {
      f.type = 'bandpass';
      f.frequency.value = 2600;
      f.Q.value = 1.6;
      dur = 0.07;
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level * 0.22, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.effects);
    src.start(t, Math.random() * 3, dur + 0.05);
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const noise = this.noise as Record<string, AudioBuffer>;
    const env = (g: GainNode, peak: number, attack: number, hold: number, release: number) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.setValueAtTime(peak, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    };
    switch (name) {
      case 'fall': {
        // Something heavy comes down: a deep blow with a short tail.
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(70, t);
        o.frequency.exponentialRampToValueAtTime(34, t + 0.9);
        const g = ctx.createGain();
        env(g, 0.5, 0.008, 0.04, 1.1);
        o.connect(g);
        g.connect(this.effects);
        g.connect(this.reverbSend);
        o.start(t);
        o.stop(t + 1.4);
        const n = ctx.createBufferSource();
        n.buffer = noise.brown;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 520;
        const ng = ctx.createGain();
        env(ng, 0.7, 0.006, 0.05, 0.9);
        n.connect(f).connect(ng);
        ng.connect(this.effects);
        ng.connect(this.reverbSend);
        n.start(t, 0, 1.2);
        break;
      }
      case 'uiSelect':
      case 'uiOpen':
      case 'uiClose': {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = name === 'uiClose' ? 520 : name === 'uiOpen' ? 760 : 660;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.035, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        o.connect(g).connect(this.effects);
        o.start(t);
        o.stop(t + 0.15);
        break;
      }
    }
  }

  suspend(): void {
    this.suspended = true;
    if (!this.ctx) return;
    this.applyVolumes(false);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (this.suspended && ctx.state === 'running') void ctx.suspend().catch(() => undefined);
    }, 400);
  }

  resume(): void {
    this.suspended = false;
    if (!this.ctx) return;
    void this.ctx.resume().catch(() => undefined);
    this.applyVolumes(false);
  }

  dispose(): void {
    window.removeEventListener('touchend', this.onGesture);
    window.removeEventListener('click', this.onGesture);
    window.removeEventListener('keydown', this.onGesture);
    for (const l of Object.values(this.layers)) {
      try {
        l.src.stop();
      } catch {
        /* already stopped */
      }
    }
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.scene = null;
    this.layers = {};
  }
}

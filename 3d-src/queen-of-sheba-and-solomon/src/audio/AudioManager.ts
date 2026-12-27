import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural sound built with the Web Audio API. Every sound is synthesised at
 * run time — no recordings, no music, no voices.
 *
 * By design there is no continuous background "bed" (filtered noise reads as
 * surf or wind): the surroundings are quiet, with sparse, discrete sounds —
 * birds in the gardens, footsteps, a faint crackle near incense — and short
 * cues for story events.
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may interrupt the context; resume() and the visibility
 * handling in the App bring it back.
 */

type NoiseKind = 'white' | 'pink' | 'brown';

function makeNoise(ctx: AudioContext, seconds: number, kind: NoiseKind): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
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
  return buf;
}

function makeImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

export class AudioManager implements IAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  private reverbSend!: GainNode;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private suspended = false;
  private stepTimer = 0;
  private birdTimer = 2;
  private crackleTimer = 0;
  private crowdTimer = 0;
  private indoor = 0;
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
      try {
        this.ctx = new AC({ latencyHint: 'playback' });
      } catch {
        return;
      }
      this.build();
      window.addEventListener('touchend', this.onGesture, { passive: true });
      window.addEventListener('click', this.onGesture);
      window.addEventListener('keydown', this.onGesture);
    }
    this.suspended = false;
    this.applyVolumes(false);
    if (this.ctx.state !== 'running') {
      try {
        await this.ctx.resume();
      } catch {
        /* will retry on the next gesture */
      }
    }
  }

  private build(): void {
    const ctx = this.ctx as AudioContext;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.ambience = ctx.createGain();
    this.effects = ctx.createGain();
    this.ambience.connect(this.master);
    this.effects.connect(this.master);
    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx, 2.8, 2.6);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.35;
    this.reverbSend.connect(reverb).connect(this.effects);
    this.noise = { white: makeNoise(ctx, 2, 'white'), pink: makeNoise(ctx, 2, 'pink'), brown: makeNoise(ctx, 2, 'brown') };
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

  update(p: AudioFrameParams, dt: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    this.indoor = p.indoor;
    // Birds in daylight near gardens and trees (muffled and rarer indoors).
    const birds = clamp01(p.daylight * 1.2 - 0.2) * (0.25 + 0.75 * p.garden) * (1 - 0.7 * p.indoor);
    if (birds > 0.05) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 2.2 + Math.random() * 6 / (0.4 + birds);
        this.chirp(birds);
      }
    }
    // A faint crackle of embers near the incense burners.
    if (p.incense > 0.05) {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = 0.4 + Math.random() * 1.6;
        this.envNoise('white', 'bandpass', 2400 + Math.random() * 2400, 2, 0.012 * p.incense, 0.002, 0.03, this.ambience);
      }
    }
    // A group walking nearby: soft, sparse footsteps (no voices).
    if (p.crowd > 0.05) {
      this.crowdTimer -= dt;
      while (this.crowdTimer <= 0) {
        this.crowdTimer += 1 / (2 + 8 * p.crowd);
        this.envNoise('pink', 'bandpass', 600 + Math.random() * 700, 1.1, (0.008 + Math.random() * 0.012) * p.crowd, 0.004, 0.06, this.ambience, Math.random() * 0.05, (Math.random() - 0.5) * 1.2);
      }
    }
    // The walker's footsteps.
    if (p.walkSpeed > 0.05 && p.surface !== 'none') {
      this.stepTimer -= dt * (0.9 + p.walkSpeed * 1.6);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.52;
        this.step(p.surface, p.walkSpeed);
      }
    } else {
      this.stepTimer = 0.1;
    }
  }

  private envNoise(kind: NoiseKind, type: BiquadFilterType, freq: number, q: number, peak: number, attack: number, decay: number, dest: AudioNode, delay = 0, pan = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.noise) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise[kind];
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    let out: AudioNode = g;
    if (pan !== 0 && ctx.createStereoPanner) {
      const pn = ctx.createStereoPanner();
      pn.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(pn);
      out = pn;
    }
    src.connect(f).connect(g);
    out.connect(dest);
    src.start(t, Math.random() * 1.5);
    src.stop(t + attack + decay + 0.1);
  }

  private tone(freqFrom: number, freqTo: number, peak: number, attack: number, decay: number, dest: AudioNode, type: OscillatorType = 'sine', delay = 0, pan = 0): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freqFrom, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t + attack + decay);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    let out: AudioNode = g;
    if (pan !== 0 && ctx.createStereoPanner) {
      const pn = ctx.createStereoPanner();
      pn.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(pn);
      out = pn;
    }
    o.connect(g);
    out.connect(dest);
    o.start(t);
    o.stop(t + attack + decay + 0.1);
  }

  private chirp(level: number): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2400 + Math.random() * 1800;
    const pan = (Math.random() - 0.5) * 1.4;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.2 + Math.random() * 0.35), 0.011 * (0.5 + level), 0.01, 0.08, this.ambience, 'sine', i * 0.13, pan);
  }

  /** The hoopoe's soft, hollow "oop-oop-oop". */
  private hoopoeCall(): void {
    const n = 3;
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < n; i++) {
        const t0 = r * 1.4 + i * 0.22;
        this.tone(420, 380, 0.07, 0.03, 0.14, this.effects, 'sine', t0);
        this.tone(840, 760, 0.012, 0.03, 0.1, this.effects, 'sine', t0);
      }
    }
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = (0.5 + speed * 0.5) * (1 - 0.2 * this.indoor);
    if (surface === 'glass') {
      this.tone(2600 + Math.random() * 300, 2500, 0.012 * k, 0.001, 0.09, this.effects, 'triangle');
      this.envNoise('white', 'bandpass', 3200, 2.5, 0.02 * k, 0.001, 0.04, this.effects);
    } else if (surface === 'stone') {
      this.envNoise('white', 'bandpass', 1600, 1.4, 0.04 * k, 0.002, 0.06, this.effects);
      if (this.indoor > 0.5) this.envNoise('white', 'bandpass', 1600, 1.4, 0.02 * k, 0.002, 0.08, this.reverbSend);
    } else if (surface === 'grass') {
      this.envNoise('pink', 'bandpass', 1400, 0.8, 0.03 * k, 0.01, 0.1, this.effects);
    } else {
      this.envNoise('pink', 'bandpass', 700, 0.9, 0.045 * k, 0.005, 0.1, this.effects);
    }
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'hoopoe':
        this.hoopoeCall();
        break;
      case 'wings':
        for (let i = 0; i < 4; i++) this.envNoise('pink', 'bandpass', 500, 0.9, 0.03, 0.01, 0.07, this.effects, i * 0.11);
        break;
      case 'letterDrop':
        this.envNoise('white', 'bandpass', 2600, 1.5, 0.03, 0.002, 0.06, this.effects);
        this.envNoise('pink', 'lowpass', 900, 0.7, 0.04, 0.003, 0.08, this.effects, 0.02);
        break;
      case 'letterOpen':
        for (let i = 0; i < 5; i++) this.envNoise('white', 'bandpass', 3000 + Math.random() * 2000, 1.2, 0.012, 0.01, 0.07, this.effects, i * 0.09);
        break;
      case 'transfer':
        // A soft, low swell with a faint high shimmer — quiet, short, no musical phrase.
        this.tone(70, 58, 0.12, 0.5, 2.4, this.effects);
        this.tone(105, 92, 0.05, 0.6, 2.2, this.reverbSend);
        this.tone(1760, 1900, 0.008, 0.8, 1.6, this.reverbSend);
        break;
      case 'disguise':
        this.tone(220, 214, 0.02, 0.4, 1.6, this.reverbSend);
        break;
      case 'glass':
        this.tone(2900, 2850, 0.016, 0.002, 0.5, this.reverbSend, 'sine');
        break;
      case 'chest':
        this.tone(110, 70, 0.1, 0.004, 0.25, this.effects);
        this.envNoise('brown', 'lowpass', 400, 0.8, 0.12, 0.004, 0.2, this.effects);
        break;
      case 'uiOpen':
        this.tone(660, 760, 0.02, 0.005, 0.12, this.effects);
        break;
      case 'uiClose':
        this.tone(560, 480, 0.02, 0.005, 0.1, this.effects);
        break;
      case 'uiSelect':
        this.tone(720, 720, 0.015, 0.003, 0.06, this.effects);
        break;
    }
  }

  suspend(): void {
    this.suspended = true;
    this.applyVolumes(false);
    const ctx = this.ctx;
    if (ctx && ctx.state === 'running') {
      window.setTimeout(() => {
        if (this.suspended && this.ctx && this.ctx.state === 'running') void this.ctx.suspend().catch(() => undefined);
      }, 400);
    }
  }

  resume(): void {
    if (!this.ctx) return;
    this.suspended = false;
    if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined);
    this.applyVolumes(false);
  }

  dispose(): void {
    window.removeEventListener('touchend', this.onGesture);
    window.removeEventListener('click', this.onGesture);
    window.removeEventListener('keydown', this.onGesture);
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}

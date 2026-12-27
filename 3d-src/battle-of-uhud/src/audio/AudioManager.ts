import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural, quiet soundscape built with the Web Audio API. Every sound is
 * synthesised at run time — no recordings, no music, no voices, and no sounds
 * of weapons or of people being hurt.
 *
 * By design there is no continuous noise bed (filtered noise heard all the
 * time sounds like surf): the background is silence with sparse, discrete
 * sounds — occasional gusts, birds by day, short insect trills at night,
 * shuffling footsteps of moving groups, hoof beats of horses, and a low tonal
 * swell while the circumstances of the battle change.
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may interrupt the context; resume() brings it back.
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
  private windGain!: GainNode;
  private windFilter!: BiquadFilterNode;
  /** A low tonal bed for the changing circumstances (sines, not noise). */
  private tumultGain!: GainNode;
  private tumultLevel = 0;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private gustTimer = 8;
  private gustEnd = 0;
  private birdTimer = 3;
  private insectTimer = 2;
  private shuffleTimer = 0;
  private hoofTimer = 0;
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
    reverb.buffer = makeImpulse(ctx, 3.2, 2.6);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.35;
    this.reverbSend.connect(reverb).connect(this.effects);
    this.noise = { white: makeNoise(ctx, 3, 'white'), pink: makeNoise(ctx, 3, 'pink'), brown: makeNoise(ctx, 3, 'brown') };

    // Wind: silent except during an occasional gust.
    const wind = ctx.createBufferSource();
    wind.buffer = this.noise.pink;
    wind.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 800;
    this.windFilter.Q.value = 1.3;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    wind.connect(this.windFilter).connect(this.windGain).connect(this.ambience);
    wind.start();
    this.sources.push(wind);

    // The tumult: two low, slowly beating sines.
    this.tumultGain = ctx.createGain();
    this.tumultGain.gain.value = 0;
    this.tumultGain.connect(this.effects);
    for (const f of [55, 82.5]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const wob = ctx.createOscillator();
      wob.frequency.value = 0.09 + Math.random() * 0.08;
      const wobGain = ctx.createGain();
      wobGain.gain.value = f * 0.025;
      wob.connect(wobGain).connect(o.frequency);
      o.connect(this.tumultGain);
      o.start();
      wob.start();
      this.oscillators.push(o, wob);
    }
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
    const t = ctx.currentTime;

    // Occasional gusts: fade in, hold, fade out; silence in between.
    this.gustTimer -= dt;
    if (this.gustTimer <= 0 && t > this.gustEnd) {
      const hold = 1.2 + Math.random() * 2;
      const peak = 0.005 + 0.012 * clamp01(p.wind);
      const g = this.windGain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.4);
      g.setValueAtTime(peak, t + 2.4 + hold);
      g.linearRampToValueAtTime(0, t + 6 + hold);
      const f = this.windFilter.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(650 + Math.random() * 250, t);
      f.linearRampToValueAtTime(1000 + Math.random() * 400, t + 2.4 + hold * 0.5);
      f.linearRampToValueAtTime(700, t + 6 + hold);
      this.gustEnd = t + 6 + hold;
      this.gustTimer = 6 + hold + 12 + Math.random() * 18;
    }

    // Birds by day, short insect trills at night — only when the scene is calm.
    const calm = p.tumult < 0.15 && p.horses < 0.2;
    if (calm && p.daylight > 0.55) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 3 + Math.random() * 7;
        this.chirp();
      }
    }
    const night = clamp01((0.4 - p.daylight) * 3);
    if (calm && night > 0.2) {
      this.insectTimer -= dt;
      if (this.insectTimer <= 0) {
        this.insectTimer = 1.4 + Math.random() * 3.5;
        this.trill(night);
      }
    }

    // Footsteps of moving groups: discrete, soft shuffles (no continuous bed).
    if (p.marching > 0.03) {
      this.shuffleTimer -= dt;
      while (this.shuffleTimer <= 0) {
        this.shuffleTimer += 1 / (4 + 18 * p.marching);
        this.envNoise('pink', 'bandpass', 450 + Math.random() * 700, 1.1, (0.008 + Math.random() * 0.012) * p.marching, 0.004, 0.05 + Math.random() * 0.05, this.ambience, Math.random() * 0.04, (Math.random() - 0.5) * 1.2);
      }
    }
    // Hoof beats: low, dull thuds in a three-beat rhythm.
    if (p.horses > 0.03) {
      this.hoofTimer -= dt;
      if (this.hoofTimer <= 0) {
        this.hoofTimer = 0.42 + Math.random() * 0.12;
        this.hoofRun(3, 0.1, 0.05 * p.horses);
      }
    }
    // The tumult bed follows the scene, gently.
    const tl = 0.06 * clamp01(p.tumult);
    if (Math.abs(tl - this.tumultLevel) > 0.002 || (tl === 0 && this.tumultLevel !== 0)) {
      this.tumultLevel = tl;
      this.tumultGain.gain.setTargetAtTime(tl, t, 1.2);
    }

    // The visitor's footsteps.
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
    src.start(t, Math.random() * 2);
    src.stop(t + attack + decay + 0.1);
  }

  private tone(freqFrom: number, freqTo: number, peak: number, attack: number, decay: number, dest: AudioNode, type: OscillatorType = 'sine', delay = 0): void {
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
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + attack + decay + 0.1);
  }

  private chirp(): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2500 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.2 + Math.random() * 0.3), 0.01, 0.01, 0.09, this.ambience, 'sine', i * 0.15);
  }

  private trill(level: number): void {
    const len = 0.25 + Math.random() * 0.35;
    const pulses = Math.floor(len / 0.035);
    const f = 4200 + Math.random() * 500;
    for (let i = 0; i < pulses; i++) this.tone(f, f, 0.0035 * level, 0.004, 0.02, this.ambience, 'sine', i * 0.035);
  }

  private hoofRun(beats: number, gap: number, peak: number): void {
    for (let i = 0; i < beats; i++) {
      const delay = i * gap + Math.random() * 0.02;
      this.tone(95 + Math.random() * 20, 55, peak, 0.003, 0.12, this.effects, 'sine', delay);
      this.envNoise('brown', 'lowpass', 260, 0.8, peak * 1.3, 0.003, 0.1, this.effects, delay, (Math.random() - 0.5) * 0.8);
    }
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    if (surface === 'rock') {
      this.envNoise('white', 'bandpass', 1500, 1.5, 0.04 * k, 0.002, 0.06, this.effects);
    } else if (surface === 'sand') {
      this.envNoise('pink', 'bandpass', 1100, 0.8, 0.03 * k, 0.01, 0.14, this.effects);
    } else if (surface === 'track') {
      this.envNoise('pink', 'bandpass', 850, 1.2, 0.045 * k, 0.004, 0.07, this.effects);
    } else {
      this.envNoise('pink', 'bandpass', 650, 0.9, 0.045 * k, 0.005, 0.1, this.effects);
    }
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'hooves':
        // A distant run of hoof beats.
        for (let i = 0; i < 8; i++) {
          const d = i * 0.36;
          for (let b = 0; b < 3; b++) {
            this.tone(90 + Math.random() * 20, 50, 0.07, 0.003, 0.13, this.effects, 'sine', d + b * 0.09);
            this.envNoise('brown', 'lowpass', 240, 0.8, 0.08, 0.003, 0.11, this.effects, d + b * 0.09, -0.3 + i * 0.08);
          }
        }
        break;
      case 'tumult':
        // A low swell (tones only).
        this.tone(55, 50, 0.12, 2.5, 4, this.effects);
        this.tone(41, 38, 0.1, 3, 5, this.reverbSend);
        break;
      case 'calm':
        // A soft, low resonance fading into silence.
        this.tone(110, 108, 0.04, 2, 5, this.reverbSend);
        this.tone(165, 163, 0.02, 2.5, 4.5, this.reverbSend);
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
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
    for (const o of this.oscillators) {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
    }
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}

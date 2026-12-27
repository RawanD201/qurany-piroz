import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices (natural and environmental sound only, by design).
 *
 * The ambience is deliberately sparse: there is no continuous noise bed
 * (a steady filtered "shhh" is heard as surf). Silence is the default, with
 * occasional discrete sounds — birds, water droplets near the river, a bee,
 * insects at night, a gust that fades in and out. While the gardens are
 * ruined there are wood creaks and low thuds of trellises falling.
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may interrupt the context; resume() and the visibility
 * handling in the App bring it back.
 */

type NoiseKind = 'white' | 'pink' | 'brown';

function makeNoise(ctx: AudioContext, seconds: number, kind: NoiseKind): AudioBuffer {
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
  }
  return buf;
}

export class AudioManager implements IAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private windGain!: GainNode;
  private windFilter!: BiquadFilterNode;
  private cricketGain!: GainNode;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 2;
  private dropTimer = 1;
  private beeTimer = 14;
  private cricketTimer = 0;
  private creakTimer = 0;
  private gustTimer = 7;
  private gustEnd = 0;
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
    this.noise = { white: makeNoise(ctx, 3, 'white'), pink: makeNoise(ctx, 4, 'pink'), brown: makeNoise(ctx, 4, 'brown') };

    // Wind: silent except during occasional gusts (scheduled in update()).
    const src = ctx.createBufferSource();
    src.buffer = this.noise.pink;
    src.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 900;
    this.windFilter.Q.value = 1.4;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    src.connect(this.windFilter).connect(this.windGain).connect(this.ambience);
    src.start(0, Math.random() * 3);
    this.sources.push(src);

    // Crickets at night: a high tone pulsed by a fast LFO, in short trills.
    const cricket = ctx.createOscillator();
    cricket.type = 'sine';
    cricket.frequency.value = 4300;
    const am = ctx.createGain();
    am.gain.value = 0;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 27;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.5;
    lfo.connect(lfoGain).connect(am.gain);
    this.cricketGain = ctx.createGain();
    this.cricketGain.gain.value = 0;
    cricket.connect(am).connect(this.cricketGain).connect(this.ambience);
    cricket.start();
    lfo.start();
    this.oscillators.push(cricket, lfo);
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
    const flourishing = clamp01(1 - p.ruin * 2.2);
    const destroying = clamp01(p.ruinRate * 30);

    // Occasional gusts: fade in, hold, fade out; silence in between (a little more often while the gardens are ruined).
    this.gustTimer -= dt;
    if (this.gustTimer <= 0 && t > this.gustEnd) {
      const windiness = clamp01(0.4 * p.wind + 0.4 * destroying);
      this.gust(0.006 + 0.012 * windiness, 1.5 + Math.random() * 2.5);
      this.gustTimer = this.gustEnd - t + (12 + Math.random() * 18) * (1 - 0.45 * destroying);
    }

    // Birds in daylight over the living gardens.
    const birdLevel = flourishing * clamp01((p.daylight - 0.45) * 3) * (0.35 + 0.65 * p.nearGardens);
    if (birdLevel > 0.05) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 1.8 + Math.random() * 5.5;
        if (Math.random() < 0.65) this.chirp(birdLevel);
        else this.warble(birdLevel);
      }
    }
    // Water: soft droplets and trickles near running water (discrete, never a continuous wash).
    if (p.waterDistance < 30) {
      const k = clamp01(1 - p.waterDistance / 30);
      this.dropTimer -= dt;
      if (this.dropTimer <= 0) {
        this.dropTimer = (0.2 + Math.random() * 0.9) / (0.4 + k);
        this.droplet(k);
      }
    }
    // A bee now and then among the vines on a warm day.
    if (flourishing > 0.8 && p.daylight > 0.7 && p.nearGardens > 0.6) {
      this.beeTimer -= dt;
      if (this.beeTimer <= 0) {
        this.beeTimer = 18 + Math.random() * 28;
        this.bee();
      }
    }
    // Night insects: short, quiet trills.
    const night = clamp01((0.45 - p.daylight) * 3) * flourishing;
    this.cricketTimer -= dt;
    if (night > 0.2 && this.cricketTimer <= 0) {
      this.cricketTimer = 1.2 + Math.random() * 3.5;
      const cg = this.cricketGain.gain;
      const len = 0.25 + Math.random() * 0.35;
      cg.cancelScheduledValues(t);
      cg.setValueAtTime(0, t);
      cg.linearRampToValueAtTime(0.004 * night, t + 0.03);
      cg.setValueAtTime(0.004 * night, t + len);
      cg.linearRampToValueAtTime(0, t + len + 0.05);
    }
    // While the gardens are being ruined: wood creaking and trellises falling (discrete, low).
    if (destroying > 0.05) {
      this.creakTimer -= dt;
      if (this.creakTimer <= 0) {
        this.creakTimer = (0.6 + Math.random() * 1.8) / (0.4 + destroying);
        if (p.ruin > 0.45 && Math.random() < 0.55) this.collapse(0.5 + Math.random() * 0.5, Math.random() * 0.15);
        else this.creak(0.5 + Math.random() * 0.5);
      }
    }

    // Footsteps.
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

  private gust(peak: number, hold: number): void {
    const ctx = this.ctx as AudioContext;
    const t = ctx.currentTime;
    const g = this.windGain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(peak, t + 2.5);
    g.setValueAtTime(peak, t + 2.5 + hold);
    g.linearRampToValueAtTime(0, t + 6.5 + hold);
    const f = this.windFilter.frequency;
    f.cancelScheduledValues(t);
    f.setValueAtTime(700 + Math.random() * 300, t);
    f.linearRampToValueAtTime(1100 + Math.random() * 500, t + 2.5 + hold * 0.5);
    f.linearRampToValueAtTime(750, t + 6.5 + hold);
    this.gustEnd = t + 6.5 + hold;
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
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      out = p;
    }
    src.connect(f).connect(g);
    out.connect(dest);
    src.start(t, Math.random() * 2);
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
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      out = p;
    }
    o.connect(g);
    out.connect(dest);
    o.start(t);
    o.stop(t + attack + decay + 0.1);
  }

  private chirp(level: number): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    const pan = (Math.random() - 0.5) * 1.4;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.012 * level, 0.01, 0.09, this.ambience, 'sine', i * 0.14, pan);
  }

  /** A short melodic phrase of a small songbird (tones only). */
  private warble(level: number): void {
    const pan = (Math.random() - 0.5) * 1.4;
    let f = 2200 + Math.random() * 900;
    const n = 4 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) {
      const next = f * (0.85 + Math.random() * 0.35);
      this.tone(f, next, 0.008 * level, 0.008, 0.07 + Math.random() * 0.05, this.ambience, 'sine', i * 0.09, pan);
      f = Math.min(4200, Math.max(1600, next));
    }
  }

  /** One water droplet / trickle "bloop": a quick rising sine, very quiet. */
  private droplet(k: number): void {
    const f = 450 + Math.random() * 500;
    this.tone(f, f * (1.6 + Math.random() * 0.6), 0.006 * k, 0.004, 0.05 + Math.random() * 0.04, this.ambience, 'sine', 0, (Math.random() - 0.5) * 1.2);
  }

  /** A bee passing: a buzzing tone that swells and fades (about 1.5 s). */
  private bee(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = 205 + Math.random() * 40;
    const vib = ctx.createOscillator();
    vib.frequency.value = 7;
    const vg = ctx.createGain();
    vg.gain.value = 9;
    vib.connect(vg).connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 2;
    const g = ctx.createGain();
    const dur = 1.2 + Math.random() * 1.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.004, t + dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    o.connect(f).connect(g);
    if (p) {
      p.pan.setValueAtTime(-0.8, t);
      p.pan.linearRampToValueAtTime(0.8, t + dur);
      g.connect(p).connect(this.ambience);
    } else g.connect(this.ambience);
    o.start(t);
    vib.start(t);
    o.stop(t + dur + 0.1);
    vib.stop(t + dur + 0.1);
  }

  /** Wood under strain: a slow, low, rough sweep. */
  private creak(k: number): void {
    const f = 110 + Math.random() * 90;
    const pan = (Math.random() - 0.5) * 1.4;
    this.tone(f, f * (0.75 + Math.random() * 0.4), 0.02 * k, 0.12, 0.45 + Math.random() * 0.4, this.effects, 'sawtooth', 0, pan);
    this.envNoise('brown', 'bandpass', 380, 3, 0.04 * k, 0.05, 0.35, this.effects, 0, pan);
  }

  /** A trellis falling: a crack, a soft crunch of dry leaves and a low thud. */
  private collapse(k: number, delay: number): void {
    const pan = (Math.random() - 0.5) * 1.4;
    this.envNoise('white', 'bandpass', 1500, 1.2, 0.035 * k, 0.002, 0.06, this.effects, delay, pan);
    this.envNoise('pink', 'bandpass', 2400, 0.8, 0.02 * k, 0.03, 0.4, this.effects, delay + 0.05, pan);
    this.tone(80 + Math.random() * 30, 40, 0.12 * k, 0.01, 0.5, this.effects, 'sine', delay + 0.12, pan);
    this.envNoise('brown', 'lowpass', 220, 0.7, 0.12 * k, 0.01, 0.4, this.effects, delay + 0.12, pan);
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    switch (surface) {
      case 'wood':
        this.tone(170, 120, 0.03 * k, 0.003, 0.09, this.effects);
        this.envNoise('pink', 'bandpass', 700, 2, 0.04 * k, 0.003, 0.06, this.effects);
        break;
      case 'leaves':
        this.envNoise('white', 'bandpass', 3200, 0.9, 0.035 * k, 0.01, 0.16, this.effects);
        this.envNoise('pink', 'bandpass', 900, 1.2, 0.03 * k, 0.005, 0.08, this.effects);
        break;
      case 'grass':
        this.envNoise('pink', 'bandpass', 1400, 0.8, 0.03 * k, 0.008, 0.11, this.effects);
        break;
      case 'stone':
        this.envNoise('white', 'bandpass', 1500, 1.5, 0.045 * k, 0.002, 0.06, this.effects);
        break;
      case 'path':
        this.envNoise('pink', 'bandpass', 900, 1.2, 0.05 * k, 0.004, 0.07, this.effects);
        break;
      default:
        this.envNoise('pink', 'bandpass', 650, 0.9, 0.05 * k, 0.005, 0.1, this.effects);
    }
  }

  cue(name: AudioCue, distance = 0): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const k = 1 / (1 + distance / 60);
    switch (name) {
      case 'creak':
        this.creak(k);
        break;
      case 'collapse':
        this.collapse(k, Math.min(2, distance / 343));
        break;
      case 'gust':
        if (ctx.currentTime > this.gustEnd) this.gust(0.016, 3);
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

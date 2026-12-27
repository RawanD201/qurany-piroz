import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices (natural and environmental sound only, by design). There
 * is no continuous noise bed: the valley is mostly quiet, with occasional
 * gusts and sparse, discrete sounds.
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
    const fade = Math.min(2048, Math.floor(len / 8));
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      d[len - fade + i] = d[len - fade + i] * (1 - k) + d[i] * k;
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

interface Layer {
  gain: GainNode;
  filter: BiquadFilterNode;
  level: number;
}

export class AudioManager implements IAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  private reverbSend!: GainNode;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private readonly layers: Record<string, Layer> = {};
  private cricketGain!: GainNode;
  private cricketLfo!: OscillatorNode;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 2;
  private crackleTimer = 0;
  private campTimer = 1.5;
  private camelTimer = 6;
  private footfallTimer = 0;
  /** Wind is silent by default; occasional gusts fade in and out. */
  private gustTimer = 6;
  private gustEnd = 0;
  private cricketTimer = 0;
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
    this.noise = { white: makeNoise(ctx, 4, 'white'), pink: makeNoise(ctx, 4, 'pink'), brown: makeNoise(ctx, 5, 'brown') };

    const layer = (name: string, kind: NoiseKind, type: BiquadFilterType, freq: number, q = 0.7, dest: AudioNode = this.ambience): Layer => {
      const src = ctx.createBufferSource();
      src.buffer = (this.noise as Record<NoiseKind, AudioBuffer>)[kind];
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(dest);
      src.start(0, Math.random() * 3);
      this.sources.push(src);
      const l = { gain, filter, level: 0 };
      this.layers[name] = l;
      return l;
    };
    // Occasional gusts of dry wind (see update()); silent between gusts.
    layer('wind', 'pink', 'bandpass', 900, 1.4);
    // Night insects: a high tone pulsed by a fast LFO, in short trills.
    const cricket = ctx.createOscillator();
    cricket.type = 'sine';
    cricket.frequency.value = 4300;
    const am = ctx.createGain();
    am.gain.value = 0;
    this.cricketLfo = ctx.createOscillator();
    this.cricketLfo.frequency.value = 27;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.5;
    this.cricketLfo.connect(lfoGain).connect(am.gain);
    this.cricketGain = ctx.createGain();
    this.cricketGain.gain.value = 0;
    cricket.connect(am).connect(this.cricketGain).connect(this.ambience);
    cricket.start();
    this.cricketLfo.start();
    this.oscillators.push(cricket, this.cricketLfo);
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
    const elevated = Math.min(1, Math.max(0, (p.listener.y - 20) / 120));
    const windiness = clamp01(0.3 * p.wind + 0.15 * elevated);
    this.gustTimer -= dt;
    if (this.gustTimer <= 0 && t > this.gustEnd) {
      const hold = 1.5 + Math.random() * 2.5;
      const peak = 0.006 + 0.012 * windiness;
      const g = this.layers.wind.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.5);
      g.setValueAtTime(peak, t + 2.5 + hold);
      g.linearRampToValueAtTime(0, t + 6.5 + hold);
      const f = this.layers.wind.filter.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(700 + Math.random() * 300, t);
      f.linearRampToValueAtTime(1100 + Math.random() * 500, t + 2.5 + hold * 0.5);
      f.linearRampToValueAtTime(750, t + 6.5 + hold);
      this.gustEnd = t + 6.5 + hold;
      this.gustTimer = 6.5 + hold + (12 + Math.random() * 18) * (1 - 0.6 * windiness);
    }

    // Camp life by day: now and then a tent peg, a pot set down, a water skin.
    const life = p.nearCamp * clamp01(p.daylight * 1.3);
    if (life > 0.05) {
      this.campTimer -= dt;
      if (this.campTimer <= 0) {
        this.campTimer = 2 + Math.random() * 5;
        this.campSound(life);
      }
    }
    // Camels: an occasional low grumble when near them.
    if (p.nearCamels > 0.1) {
      this.camelTimer -= dt;
      if (this.camelTimer <= 0) {
        this.camelTimer = 7 + Math.random() * 14;
        this.grumble(p.nearCamels);
      }
    }
    // A moving column: soft, irregular footfalls on sand (no voices).
    if (p.column > 0.05) {
      this.footfallTimer -= dt;
      while (this.footfallTimer <= 0) {
        this.footfallTimer += 1 / (5 + 20 * p.column);
        this.envNoise('pink', 'bandpass', 450 + Math.random() * 600, 1.1, (0.008 + Math.random() * 0.014) * p.column, 0.004, 0.06 + Math.random() * 0.05, this.ambience, Math.random() * 0.05, (Math.random() - 0.5) * 1.2);
      }
    }
    // Campfires at night: crackles when close.
    if (p.fire > 0.05) {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = 0.06 + Math.random() * 0.3;
        this.click(0.025 * p.fire, 1800 + Math.random() * 2400);
      }
    }
    // Night insects: short, quiet trills now and then.
    const night = clamp01((0.45 - p.daylight) * 3);
    this.cricketTimer -= dt;
    if (night > 0.2 && this.cricketTimer <= 0) {
      this.cricketTimer = 1.4 + Math.random() * 4;
      const cg = this.cricketGain.gain;
      const len = 0.25 + Math.random() * 0.35;
      cg.cancelScheduledValues(t);
      cg.setValueAtTime(0, t);
      cg.linearRampToValueAtTime(0.0035 * night, t + 0.03);
      cg.setValueAtTime(0.0035 * night, t + len);
      cg.linearRampToValueAtTime(0, t + len + 0.05);
    }
    // Birds in daylight among the acacias.
    if (p.daylight > 0.6) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 3 + Math.random() * 8;
        this.chirp();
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

  private click(peak: number, freq: number): void {
    this.envNoise('white', 'bandpass', freq, 2, peak, 0.002, 0.03, this.ambience);
  }

  /** One distant, everyday camp sound: a tent peg driven in, a pot set down, or a water skin. */
  private campSound(level: number): void {
    const pan = (Math.random() - 0.5) * 1.4;
    const k = level * (0.5 + Math.random() * 0.5);
    const r = Math.random();
    if (r < 0.4) {
      // Wooden mallet on a tent peg.
      const n = 2 + Math.floor(Math.random() * 3);
      const f = 650 + Math.random() * 400;
      const gap = 0.45 + Math.random() * 0.2;
      for (let i = 0; i < n; i++) {
        this.envNoise('white', 'bandpass', f, 4, 0.045 * k, 0.002, 0.06, this.ambience, i * gap, pan);
        this.tone(160 + Math.random() * 40, 110, 0.022 * k, 0.002, 0.08, this.ambience, 'sine', i * gap);
      }
    } else if (r < 0.7) {
      // A clay pot or a stone set down.
      const f = 1500 + Math.random() * 1200;
      this.tone(f, f * 0.98, 0.01 * k, 0.001, 0.12, this.ambience, 'triangle');
      this.envNoise('white', 'bandpass', f * 1.5, 6, 0.01 * k, 0.001, 0.04, this.ambience, 0, pan);
    } else {
      // Water poured from a skin (a short, soft gurgle).
      for (let i = 0; i < 4; i++) this.tone(380 + Math.random() * 260, 300 + Math.random() * 200, 0.008 * k, 0.01, 0.07, this.ambience, 'sine', i * 0.09);
    }
  }

  /** A camel's low grumble: a slow, rough, falling tone (synthesised, not a recording). */
  private grumble(level: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const k = Math.min(1, level) * (0.5 + Math.random() * 0.5);
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const f0 = 85 + Math.random() * 30;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f0 * 0.8, t + 0.9);
    const wob = ctx.createOscillator();
    wob.frequency.value = 18 + Math.random() * 8;
    const wobGain = ctx.createGain();
    wobGain.gain.value = f0 * 0.12;
    wob.connect(wobGain).connect(o.frequency);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.03 * k, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(lp).connect(g).connect(this.ambience);
    o.start(t);
    wob.start(t);
    o.stop(t + 1.2);
    wob.stop(t + 1.2);
  }

  private chirp(): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.01, 0.01, 0.09, this.ambience, 'sine', i * 0.14);
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    if (surface === 'gravel') {
      this.envNoise('white', 'bandpass', 2000, 0.9, 0.04 * k, 0.003, 0.08, this.effects);
      this.envNoise('pink', 'bandpass', 700, 1, 0.03 * k, 0.004, 0.07, this.effects);
    } else if (surface === 'track') {
      this.envNoise('pink', 'bandpass', 800, 1.2, 0.045 * k, 0.004, 0.07, this.effects);
    } else if (surface === 'rock') {
      this.envNoise('white', 'bandpass', 1500, 1.5, 0.04 * k, 0.002, 0.06, this.effects);
    } else {
      this.envNoise('pink', 'bandpass', 600, 0.9, 0.045 * k, 0.006, 0.11, this.effects);
    }
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'pledge':
        // A soft, airy swell (filtered noise only — no musical tones, no voices).
        this.envNoise('pink', 'bandpass', 1600, 2.2, 0.03, 1.6, 3, this.reverbSend);
        this.envNoise('white', 'bandpass', 4800, 3, 0.012, 1.8, 2.6, this.reverbSend);
        break;
      case 'tents':
        for (let i = 0; i < 6; i++) this.campSound(0.6);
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

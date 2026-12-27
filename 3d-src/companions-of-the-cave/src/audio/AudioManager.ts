import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Quiet, procedural soundscape (Web Audio). Every sound is synthesised at run
 * time — no recordings, no music, no voices.
 *
 * Silence is the default. Outside: occasional gusts that fade in and out,
 * birds by day, short insect trills at night. Inside the cave the world
 * outside falls away (an echo of "We sealed up their hearing in the Cave",
 * 18:11); there are only the visitor's own footsteps and, rarely, a drip of
 * water near the mouth. Near the sleepers there is silence. During a fast
 * time-lapse everything is still.
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may interrupt the context; resume() brings it back.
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

export class AudioManager implements IAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  /** Outdoor ambience (fades out inside the cave). */
  private outdoor!: GainNode;
  private effects!: GainNode;
  /** Reverb of the cave, fed by footsteps and drips inside. */
  private caveSend!: GainNode;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private windGain!: GainNode;
  private windFilter!: BiquadFilterNode;
  private cricketGain!: GainNode;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 3;
  private gustTimer = 7;
  private gustEnd = 0;
  private cricketTimer = 1;
  private dripTimer = 9;
  private shuffleTimer = 0;
  private outdoorLevel = 1;
  private inside = 0;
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
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);
    this.ambience = ctx.createGain();
    this.effects = ctx.createGain();
    this.outdoor = ctx.createGain();
    this.outdoor.connect(this.ambience);
    this.ambience.connect(this.master);
    this.effects.connect(this.master);
    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx, 2.6, 3.2);
    this.caveSend = ctx.createGain();
    this.caveSend.gain.value = 0;
    this.caveSend.connect(reverb).connect(this.effects);
    this.noise = { white: makeNoise(ctx, 4, 'white'), pink: makeNoise(ctx, 4, 'pink'), brown: makeNoise(ctx, 5, 'brown') };

    // Gusts of wind: silent between gusts (a continuous bed would sound like surf).
    const src = ctx.createBufferSource();
    src.buffer = this.noise.pink;
    src.loop = true;
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 800;
    this.windFilter.Q.value = 1.3;
    this.windGain = ctx.createGain();
    this.windGain.gain.value = 0;
    src.connect(this.windFilter).connect(this.windGain).connect(this.outdoor);
    src.start(0, Math.random() * 3);
    this.sources.push(src);

    // Insects at night: a high tone pulsed by a fast LFO, in short trills.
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
    cricket.connect(am).connect(this.cricketGain).connect(this.outdoor);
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
    // Fast time-lapse: stillness.
    const still = clamp01((p.timeRate - 0.3) * 2);
    // The outside world fades away inside the cave.
    const outdoor = (1 - clamp01(p.inside * 1.25)) * (1 - still);
    if (Math.abs(outdoor - this.outdoorLevel) > 0.01 || (outdoor === 0 && this.outdoorLevel !== 0)) {
      this.outdoorLevel = outdoor;
      this.outdoor.gain.setTargetAtTime(outdoor, t, 0.6);
    }
    if (Math.abs(p.inside - this.inside) > 0.02) {
      this.inside = p.inside;
      this.caveSend.gain.setTargetAtTime(0.55 * p.inside, t, 0.3);
    }

    // Occasional gusts: fade in, hold, fade out; silence in between.
    this.gustTimer -= dt;
    if (outdoor > 0.1 && this.gustTimer <= 0 && t > this.gustEnd) {
      const hold = 1.5 + Math.random() * 2.5;
      const peak = 0.006 + 0.012 * clamp01(p.wind);
      const g = this.windGain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.5);
      g.setValueAtTime(peak, t + 2.5 + hold);
      g.linearRampToValueAtTime(0, t + 6.5 + hold);
      const f = this.windFilter.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(650 + Math.random() * 300, t);
      f.linearRampToValueAtTime(1000 + Math.random() * 500, t + 2.5 + hold * 0.5);
      f.linearRampToValueAtTime(700, t + 6.5 + hold);
      this.gustEnd = t + 6.5 + hold;
      this.gustTimer = 6.5 + hold + 14 + Math.random() * 20;
    }

    // Birds by day (fewer in the dry season).
    if (outdoor > 0.2 && p.daylight > 0.55) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = (3 + Math.random() * 7) / (0.5 + p.green);
        this.chirp();
      }
    }
    // Short insect trills at night.
    const night = clamp01((0.4 - p.daylight) * 3);
    this.cricketTimer -= dt;
    if (outdoor > 0.2 && night > 0.2 && this.cricketTimer <= 0) {
      this.cricketTimer = 1.5 + Math.random() * 4;
      const cg = this.cricketGain.gain;
      const len = 0.25 + Math.random() * 0.35;
      const lvl = 0.0035 * night * outdoor;
      cg.cancelScheduledValues(t);
      cg.setValueAtTime(0, t);
      cg.linearRampToValueAtTime(lvl, t + 0.03);
      cg.setValueAtTime(lvl, t + len);
      cg.linearRampToValueAtTime(0, t + len + 0.05);
    }
    // A rare drip of water in the passage (not near the sleepers).
    if (p.inside > 0.4 && p.nearSleepers < 0.3 && still < 0.5) {
      this.dripTimer -= dt;
      if (this.dripTimer <= 0) {
        this.dripTimer = 16 + Math.random() * 26;
        this.drip();
      }
    }
    // The gathered people: shuffling footsteps only (no voices).
    if (p.crowd > 0.05 && still < 0.5) {
      this.shuffleTimer -= dt;
      while (this.shuffleTimer <= 0) {
        this.shuffleTimer += 1 / (4 + 10 * p.crowd);
        this.envNoise('pink', 'bandpass', 500 + Math.random() * 800, 1.1, (0.008 + Math.random() * 0.012) * p.crowd * (1 - p.inside * 0.7), 0.004, 0.06, this.ambience, Math.random() * 0.05, (Math.random() - 0.5) * 1.2);
      }
    }
    // Footsteps (quieter by the sleepers).
    if (p.walkSpeed > 0.05 && p.surface !== 'none') {
      this.stepTimer -= dt * (0.9 + p.walkSpeed * 1.6);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.55;
        this.step(p.surface, p.walkSpeed * (1 - 0.6 * p.nearSleepers));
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
    g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t + attack);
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
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.01, 0.01, 0.09, this.outdoor, 'sine', i * 0.14);
  }

  private drip(): void {
    const f = 900 + Math.random() * 500;
    this.tone(f * 1.6, f, 0.012, 0.002, 0.08, this.caveSend);
    this.tone(f * 1.6, f, 0.006, 0.002, 0.06, this.effects);
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = (0.5 + speed * 0.5) * 0.8;
    const dest = surface === 'cave' ? this.caveSend : this.effects;
    if (surface === 'cave') {
      this.envNoise('white', 'bandpass', 1700, 1.4, 0.03 * k, 0.002, 0.05, this.effects);
      this.envNoise('white', 'bandpass', 1700, 1.4, 0.05 * k, 0.002, 0.05, dest);
    } else if (surface === 'rock') {
      this.envNoise('white', 'bandpass', 1500, 1.5, 0.04 * k, 0.002, 0.06, this.effects);
    } else if (surface === 'grass') {
      this.envNoise('pink', 'bandpass', 2400, 0.8, 0.03 * k, 0.01, 0.12, this.effects);
    } else if (surface === 'street') {
      this.envNoise('pink', 'bandpass', 900, 1.2, 0.045 * k, 0.004, 0.07, this.effects);
    } else {
      this.envNoise('pink', 'bandpass', 650, 0.9, 0.045 * k, 0.005, 0.1, this.effects);
      this.envNoise('white', 'bandpass', 3200, 1.2, 0.008 * k, 0.003, 0.05, this.effects);
    }
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'rustle':
        // Soft cloth: two brief, low swishes.
        this.envNoise('pink', 'bandpass', 1200, 0.7, 0.03, 0.25, 0.6, this.effects);
        this.envNoise('pink', 'bandpass', 900, 0.7, 0.025, 0.3, 0.7, this.caveSend, 0.9);
        break;
      case 'coin':
        // A small clink of silver.
        this.tone(3400, 3350, 0.012, 0.001, 0.35, this.effects, 'triangle');
        this.tone(5100, 5050, 0.006, 0.001, 0.25, this.effects, 'sine', 0.06);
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

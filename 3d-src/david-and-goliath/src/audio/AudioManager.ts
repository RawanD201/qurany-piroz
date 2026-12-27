import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices (natural and environmental sound only, by design).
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
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.8, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 2;
  private crackleTimer = 0;
  private lifeTimer = 1.5;
  private marchTimer = 0;
  private waterTimer = 0;
  /**
   * Wind is silent by default; occasional gusts fade in and out. (A continuous
   * noise bed, however filtered, is heard as surf — there is no sea here.)
   */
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
    reverb.buffer = makeImpulse(ctx, 3.6, 2.4);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.4;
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

    // Crickets at night: a high tone pulsed by a fast LFO.
    const cricket = ctx.createOscillator();
    cricket.type = 'sine';
    cricket.frequency.value = 4400;
    const am = ctx.createGain();
    am.gain.value = 0;
    this.cricketLfo = ctx.createOscillator();
    this.cricketLfo.frequency.value = 28;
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
    const elevated = clamp01((p.listener.y - 20) / 120);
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

    // Daily life near the settlement in daylight: occasional distinct sounds.
    const life = p.nearSettlement * clamp01(p.daylight * 1.3);
    if (life > 0.05) {
      this.lifeTimer -= dt;
      if (this.lifeTimer <= 0) {
        this.lifeTimer = 1.6 + Math.random() * 4.5;
        this.dailySound(life);
      }
    }
    // The river: small, discrete trickles and bubbles — never a continuous wash.
    if (p.nearRiver > 0.05) {
      this.waterTimer -= dt;
      if (this.waterTimer <= 0) {
        this.waterTimer = 0.12 + Math.random() * (0.6 - 0.4 * p.nearRiver);
        this.trickle(p.nearRiver);
      }
    }
    // Many feet on the move: soft, low footfalls in an uneven cadence (no voices).
    if (p.marching > 0.03) {
      this.marchTimer -= dt;
      while (this.marchTimer <= 0) {
        this.marchTimer += 0.16 + Math.random() * 0.22;
        const k = p.marching * (0.6 + Math.random() * 0.4);
        const pan = (Math.random() - 0.5) * 1.4;
        this.envNoise('brown', 'lowpass', 220 + Math.random() * 120, 0.8, 0.07 * k, 0.006, 0.12, this.ambience, 0, pan);
        this.envNoise('pink', 'bandpass', 500 + Math.random() * 500, 1.3, 0.012 * k, 0.004, 0.06, this.ambience, 0.01, pan);
      }
    }
    // Campfires: crackles only.
    if (p.fire > 0.05) {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = 0.05 + Math.random() * 0.3;
        this.click(0.03 * p.fire, 1800 + Math.random() * 2400);
      }
    }
    // Night insects: short, quiet trills now and then.
    const night = clamp01((0.45 - p.daylight) * 3);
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
    // Birds in daylight (more by the river).
    if (p.daylight > 0.55) {
      this.birdTimer -= dt * (1 + p.nearRiver);
      if (this.birdTimer <= 0) {
        this.birdTimer = 2.5 + Math.random() * 6;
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

  /** One small water sound: a bubble or a short trickle. */
  private trickle(level: number): void {
    const pan = (Math.random() - 0.5) * 1.6;
    if (Math.random() < 0.55) {
      const f = 380 + Math.random() * 520;
      this.tone(f, f * (1.6 + Math.random() * 0.6), 0.008 * level, 0.004, 0.05 + Math.random() * 0.04, this.ambience, 'sine', 0);
    } else {
      this.envNoise('white', 'bandpass', 1400 + Math.random() * 2200, 3.5, 0.012 * level, 0.01, 0.08 + Math.random() * 0.12, this.ambience, 0, pan);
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

  /** One distant, everyday sound: wooden knocks, a pottery clink or a tool on stone. */
  private dailySound(level: number): void {
    const pan = (Math.random() - 0.5) * 1.4;
    const k = level * (0.5 + Math.random() * 0.5);
    const r = Math.random();
    if (r < 0.45) {
      // Wooden knocks (work with timber, a door, a mallet).
      const n = 2 + Math.floor(Math.random() * 4);
      const f = 700 + Math.random() * 500;
      const gap = 0.28 + Math.random() * 0.25;
      for (let i = 0; i < n; i++) {
        this.envNoise('white', 'bandpass', f, 4, 0.05 * k, 0.002, 0.06, this.ambience, i * gap, pan);
        this.tone(170 + Math.random() * 40, 120, 0.025 * k, 0.002, 0.08, this.ambience, 'sine', i * gap);
      }
    } else if (r < 0.75) {
      // Pottery set down / clinking.
      const n = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const f = 1800 + Math.random() * 1400;
        this.tone(f, f * 0.98, 0.012 * k, 0.001, 0.12, this.ambience, 'triangle', i * 0.18);
        this.envNoise('white', 'bandpass', f * 1.6, 6, 0.012 * k, 0.001, 0.04, this.ambience, i * 0.18, pan);
      }
    } else {
      // A tool tapping on stone.
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.envNoise('white', 'bandpass', 2600 + Math.random() * 800, 3, 0.03 * k, 0.001, 0.035, this.ambience, i * (0.42 + Math.random() * 0.1), pan);
    }
  }

  private chirp(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.012, 0.01, 0.09, this.ambience, 'sine', i * 0.14);
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    if (surface === 'water') {
      this.envNoise('white', 'bandpass', 1200, 1.1, 0.06 * k, 0.006, 0.16, this.effects);
      this.tone(320, 620, 0.012 * k, 0.004, 0.08, this.effects, 'sine', 0.03);
    } else if (surface === 'street') {
      this.envNoise('pink', 'bandpass', 900, 1.2, 0.05 * k, 0.004, 0.07, this.effects);
    } else if (surface === 'rock') {
      this.envNoise('white', 'bandpass', 1500, 1.5, 0.045 * k, 0.002, 0.06, this.effects);
    } else if (surface === 'grass') {
      this.envNoise('pink', 'bandpass', 2400, 0.9, 0.03 * k, 0.01, 0.12, this.effects);
    } else {
      this.envNoise('pink', 'bandpass', 650, 0.9, 0.05 * k, 0.005, 0.1, this.effects);
    }
  }

  cue(name: AudioCue, distance = 0): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    // Sound takes time to travel (about 343 m/s) and fades with distance.
    const delay = Math.min(3, distance / 343);
    const k = 1 / (1 + distance / 250);
    switch (name) {
      case 'reveal':
        // A soft, airy swell (filtered noise only — no musical tones).
        this.envNoise('pink', 'bandpass', 1800, 2.5, 0.05, 1.4, 2.6, this.reverbSend);
        this.envNoise('white', 'bandpass', 5200, 3, 0.02, 1.6, 2.2, this.reverbSend);
        break;
      case 'fall':
        // A muffled, distant thud — low frequencies only.
        this.tone(78, 36, 0.2 * k, 0.01, 0.7, this.effects, 'sine', delay);
        this.envNoise('brown', 'lowpass', 180, 0.7, 0.22 * k, 0.01, 0.6, this.effects, delay);
        this.envNoise('brown', 'lowpass', 120, 0.7, 0.08 * k, 0.05, 1.4, this.reverbSend, delay);
        break;
      case 'rout': {
        // Many feet withdrawing: a receding rumble of footfalls over several seconds.
        this.tone(52, 40, 0.07 * k, 1.2, 4.5, this.effects, 'sine', delay);
        for (let i = 0; i < 70; i++) {
          const d = delay + i * 0.09 + Math.random() * 0.08;
          const fade = 1 - i / 70;
          this.envNoise('brown', 'lowpass', 200 + Math.random() * 160, 0.8, 0.09 * k * fade, 0.006, 0.14, this.effects, d, (Math.random() - 0.5) * 1.4);
        }
        break;
      }
      case 'sling':
        // Traditional depiction only: a whirring cord, then a release.
        for (let i = 0; i < 5; i++) this.envNoise('pink', 'bandpass', 700 + i * 60, 2, 0.03 + i * 0.006, 0.12, 0.2, this.effects, delay + i * 0.38);
        this.envNoise('white', 'bandpass', 2600, 2.5, 0.05, 0.004, 0.08, this.effects, delay + 2.0);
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

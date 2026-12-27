import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices (natural and environmental sound only, by design).
 * There is no continuous noise bed: the valley is mostly quiet, with sparse
 * gusts and discrete sounds tied to what is happening.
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
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.8, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 2;
  private lifeTimer = 1.5;
  private marchTimer = 0;
  private clinkTimer = 2;
  private wingTimer = 0;
  private callTimer = 0;
  /**
   * Wind is silent by default; occasional gusts fade in and out. (A continuous
   * noise bed, however filtered, is heard as surf — there is no sea here.)
   */
  private gustTimer = 6;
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
    const ev = p.event;
    const eventActive = ev.phase !== 'none' && ev.phase !== 'done';
    // Occasional gusts: fade in, hold, fade out; silence in between (none during the event).
    const elevated = clamp01((p.listener.y - 20) / 120);
    const windiness = clamp01(0.3 * p.wind + 0.15 * elevated);
    if (eventActive && t < this.gustEnd) {
      const g = this.layers.wind.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 1.5);
      this.gustEnd = t;
    }
    this.gustTimer -= dt;
    if (!eventActive && this.gustTimer <= 0 && t > this.gustEnd) {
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

    // Daily life in the valley of Makkah: occasional distinct sounds.
    const life = p.aftermath || eventActive ? 0 : p.nearTown * clamp01(p.daylight * 1.3);
    if (life > 0.05) {
      this.lifeTimer -= dt;
      if (this.lifeTimer <= 0) {
        this.lifeTimer = 1.8 + Math.random() * 5;
        this.dailySound(life);
      }
    }
    // Small birds of the valley in daylight (not during the event or in the aftermath).
    if (!p.aftermath && p.daylight > 0.6 && !eventActive && p.nearTown > 0.2) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 4 + Math.random() * 9;
        this.chirp(0.6);
      }
    }

    // The marching army: the tramp of many feet as soft, low thumps, and now and then a clink of arms.
    const armyNear = clamp01(1.25 - p.armyDistance / 900);
    const march = p.marching * armyNear;
    if (march > 0.02) {
      this.marchTimer -= dt;
      while (this.marchTimer <= 0) {
        this.marchTimer += 0.13 + Math.random() * 0.16;
        const k = march * (0.5 + Math.random() * 0.5);
        const delay = Math.min(2.5, p.armyDistance / 343);
        this.envNoise('brown', 'lowpass', 200 + Math.random() * 120, 0.7, 0.05 * k, 0.006, 0.12, this.ambience, delay + Math.random() * 0.05, (Math.random() - 0.5) * 1.2);
      }
      this.clinkTimer -= dt;
      if (this.clinkTimer <= 0) {
        this.clinkTimer = 0.8 + Math.random() * 2.2;
        const f = 2200 + Math.random() * 1600;
        this.tone(f, f * 0.995, 0.008 * march, 0.001, 0.15, this.ambience, 'triangle', Math.min(2.5, p.armyDistance / 343));
      }
    }

    // The birds: bursts of wingbeats and short calls, more of them the closer the flocks are.
    if (p.birds > 0.02) {
      this.wingTimer -= dt;
      if (this.wingTimer <= 0) {
        this.wingTimer = 0.25 + Math.random() * (1.4 - p.birds);
        this.wings(p.birds);
      }
      this.callTimer -= dt;
      if (this.callTimer <= 0) {
        this.callTimer = 0.35 + Math.random() * (2.2 - 1.6 * p.birds);
        this.chirp(0.5 + 0.8 * p.birds);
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

  /** A short burst of wingbeats (filtered noise ticks at a wingbeat rate). */
  private wings(level: number): void {
    const n = 4 + Math.floor(Math.random() * 6);
    const rate = 0.045 + Math.random() * 0.03;
    const f = 500 + Math.random() * 600;
    const pan = (Math.random() - 0.5) * 1.6;
    for (let i = 0; i < n; i++) {
      this.envNoise('pink', 'bandpass', f, 1.4, (0.008 + 0.014 * level) * (1 - i / (n + 2)), 0.004, 0.035, this.ambience, i * rate, pan);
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

  private chirp(level = 1): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2400 + Math.random() * 1800;
    const k = Math.min(1.4, level);
    for (let i = 0; i < n; i++) this.tone(base, base * (1.2 + Math.random() * 0.35), 0.011 * k, 0.01, 0.08, this.ambience, 'sine', i * (0.1 + Math.random() * 0.08));
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    if (surface === 'gravel') {
      this.envNoise('white', 'bandpass', 2400, 0.9, 0.04 * k, 0.003, 0.08, this.effects);
      this.envNoise('brown', 'lowpass', 300, 0.7, 0.05 * k, 0.004, 0.07, this.effects);
    } else if (surface === 'packed') {
      this.envNoise('pink', 'bandpass', 900, 1.2, 0.05 * k, 0.004, 0.07, this.effects);
    } else if (surface === 'rock') {
      this.envNoise('white', 'bandpass', 1500, 1.5, 0.045 * k, 0.002, 0.06, this.effects);
    } else {
      this.envNoise('pink', 'bandpass', 650, 0.9, 0.05 * k, 0.005, 0.1, this.effects);
    }
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'trumpet':
        this.trumpet();
        break;
      case 'kneel':
        // A heavy body settling on sand: low and soft.
        this.envNoise('brown', 'lowpass', 140, 0.7, 0.22, 0.05, 0.9, this.effects);
        this.tone(62, 38, 0.1, 0.04, 0.8, this.effects);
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

  /** An elephant's call: a buzzing, rising and falling tone through two resonances (moderate level). */
  private trumpet(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + 0.05;
    const dur = 1.3 + Math.random() * 0.4;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.linearRampToValueAtTime(0.07, t + 0.12);
    out.gain.setValueAtTime(0.07, t + dur * 0.7);
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(this.effects);
    const send = ctx.createGain();
    send.gain.value = 0.35;
    out.connect(send).connect(this.reverbSend);
    const f0 = 330 + Math.random() * 60;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f0 * 0.8, t);
    osc.frequency.linearRampToValueAtTime(f0 * 1.45, t + dur * 0.3);
    osc.frequency.linearRampToValueAtTime(f0 * 1.25, t + dur * 0.75);
    osc.frequency.linearRampToValueAtTime(f0 * 0.9, t + dur);
    const vib = ctx.createOscillator();
    vib.frequency.value = 7 + Math.random() * 3;
    const vibG = ctx.createGain();
    vibG.gain.value = 9;
    vib.connect(vibG).connect(osc.frequency);
    for (const [f, q, g] of [
      [900, 5, 1],
      [1900, 6, 0.55],
    ] as const) {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = q;
      const gg = ctx.createGain();
      gg.gain.value = g;
      osc.connect(bp).connect(gg).connect(out);
    }
    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.1);
    vib.stop(t + dur + 0.1);
  }

  impact(distance: number, pan: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const k = 1 / (1 + distance / 70);
    if (k < 0.03) return;
    // Sound takes time to travel (about 343 m/s). A small, dull knock on hard ground and a puff of sand.
    const delay = Math.min(4, distance / 343);
    const f = 380 + Math.random() * 260;
    this.tone(f, f * 0.6, 0.05 * k, 0.002, 0.07, this.effects, 'triangle', delay);
    this.envNoise('brown', 'lowpass', 260 + 300 * k, 0.8, 0.12 * k, 0.003, 0.18, this.effects, delay, pan);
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

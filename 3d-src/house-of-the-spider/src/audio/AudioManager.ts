import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio } from '../core/types';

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

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices.
 *
 * Quiet by design: silence is the default. There is no continuous noise bed
 * (a steady filtered "shhh" is heard as surf); the breeze comes only in
 * occasional gusts that fade in and out (often and strong in the storm), with
 * sparse, discrete sounds: small birds at dawn, crickets at dusk and at night,
 * rain, the fly's buzz, the soft ticking of the spinning, and the cues of the
 * story (a pluck, a thread breaking, the rustle of wrapping).
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may interrupt the context; resume() and the visibility
 * handling in the App bring it back.
 */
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
  private buzzGain!: GainNode;
  private buzzOsc!: OscillatorNode;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private birdTimer = 2;
  private gustTimer = 5;
  private gustEnd = 0;
  private cricketTimer = 0;
  private spinTimer = 0;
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

    // Occasional gusts of dry wind (see update()); silent between gusts.
    const src = ctx.createBufferSource();
    src.buffer = this.noise.pink;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    filter.Q.value = 1.4;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(this.ambience);
    src.start(0, Math.random() * 3);
    this.sources.push(src);
    this.layers.wind = { gain, filter, level: 0 };

    // Crickets at night: a high tone pulsed by a fast LFO, in short trills only.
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

    // Rain: a soft, high patter (only while it rains).
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.noise.white;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'highpass';
    rainFilter.frequency.value = 2400;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter).connect(rainGain).connect(this.ambience);
    rainSrc.start(0, Math.random() * 3);
    this.sources.push(rainSrc);
    this.layers.rain = { gain: rainGain, filter: rainFilter, level: 0 };

    // The fly: a buzzing tone with a wavering pitch (only while it flies or struggles).
    this.buzzOsc = ctx.createOscillator();
    this.buzzOsc.type = 'sawtooth';
    this.buzzOsc.frequency.value = 190;
    const vib = ctx.createOscillator();
    vib.frequency.value = 7;
    const vibGain = ctx.createGain();
    vibGain.gain.value = 9;
    vib.connect(vibGain).connect(this.buzzOsc.frequency);
    const buzzFilter = ctx.createBiquadFilter();
    buzzFilter.type = 'lowpass';
    buzzFilter.frequency.value = 1400;
    this.buzzGain = ctx.createGain();
    this.buzzGain.gain.value = 0;
    this.buzzOsc.connect(buzzFilter).connect(this.buzzGain).connect(this.effects);
    this.buzzOsc.start();
    vib.start();
    this.oscillators.push(this.buzzOsc, vib);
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
    // Gusts of wind: fade in, hold, fade out; silence in between (frequent and strong in the storm).
    const windiness = clamp01(p.wind);
    this.gustTimer -= dt;
    if (this.gustTimer <= 0 && t > this.gustEnd) {
      const hold = 1.5 + Math.random() * 2.5;
      const peak = 0.004 + 0.022 * windiness;
      const g = this.layers.wind.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.2);
      g.setValueAtTime(peak, t + 2.2 + hold);
      g.linearRampToValueAtTime(0, t + 6 + hold);
      const f = this.layers.wind.filter.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(600 + Math.random() * 300, t);
      f.linearRampToValueAtTime(1000 + Math.random() * 600 + windiness * 500, t + 2.2 + hold * 0.5);
      f.linearRampToValueAtTime(700, t + 6 + hold);
      this.gustEnd = t + 6 + hold;
      this.gustTimer = 6 + hold + (16 + Math.random() * 18) * (1 - 0.85 * windiness);
    }
    // Rain.
    const rain = this.layers.rain;
    const rl = clamp01(p.rain) * 0.035;
    if (Math.abs(rl - rain.level) > 0.0005) {
      rain.level = rl;
      rain.gain.gain.setTargetAtTime(rl, t, 0.6);
    }
    // Night insects at dusk and at night: short, quiet trills now and then.
    const night = clamp01((0.5 - p.daylight) * 3) * (1 - clamp01(p.rain * 2));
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
    // Small birds by day, most at dawn.
    if (p.daylight > 0.5 && p.rain < 0.2) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 3 + Math.random() * 7;
        this.chirp(0.4 + 0.4 * (1 - windiness));
      }
    }
    // The fly.
    const near = clamp01(1 - p.buzzDistance / 120);
    this.buzzGain.gain.setTargetAtTime(p.buzz * (0.004 + 0.02 * near * near), t, 0.05);
    // Spinning: a faint, quick ticking of silk being drawn and fixed.
    if (p.spinning > 0) {
      this.spinTimer -= dt;
      if (this.spinTimer <= 0) {
        this.spinTimer = 0.18 + Math.random() * 0.25;
        this.envNoise('white', 'bandpass', 5200 + Math.random() * 1800, 4, 0.006, 0.002, 0.03, this.effects);
      }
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





  private chirp(level: number): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.011 * level, 0.01, 0.09, this.ambience, 'sine', i * 0.14);
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'pluck':
        // A plucked thread: a low, soft twang.
        this.tone(96, 88, 0.05, 0.004, 0.45, this.effects, 'triangle');
        this.tone(192, 180, 0.012, 0.004, 0.3, this.reverbSend);
        break;
      case 'snap':
        // A thread breaking.
        this.envNoise('white', 'bandpass', 3800, 3, 0.05, 0.001, 0.06, this.effects);
        this.tone(420, 260, 0.012, 0.002, 0.15, this.effects, 'triangle');
        break;
      case 'wrap':
        // Silk drawn around a parcel: a dry rustle, in a few strokes.
        for (let i = 0; i < 6; i++) this.envNoise('pink', 'bandpass', 2600 + Math.random() * 900, 2, 0.018, 0.08, 0.35, this.effects, i * 0.42);
        break;
      case 'hatch':
        // The young come out: tiny ticks.
        for (let i = 0; i < 14; i++) this.envNoise('white', 'bandpass', 6000 + Math.random() * 2500, 6, 0.006, 0.001, 0.02, this.effects, i * 0.28 + Math.random() * 0.2);
        break;
      case 'fade':
        // The mother is gone: a low, short hush.
        this.tone(74, 52, 0.05, 1.4, 3.2, this.effects);
        this.tone(37, 28, 0.035, 1.6, 3.6, this.reverbSend);
        break;
      case 'home':
        // The windows are lit: a warm swell.
        this.tone(110, 120, 0.035, 2.2, 3.8, this.effects);
        this.tone(165, 170, 0.015, 2.4, 3.4, this.reverbSend);
        this.envNoise('pink', 'lowpass', 500, 0.7, 0.02, 2.0, 3, this.reverbSend);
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

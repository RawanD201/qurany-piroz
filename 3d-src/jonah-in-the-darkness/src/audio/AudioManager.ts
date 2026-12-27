import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time — no recordings, no music, no voices.
 *
 * By design there is no continuous noise bed (a steady filtered "shhh" reads
 * as surf and becomes tiring). The default is near-silence with sparse,
 * discrete sounds tied to what is on screen: water against the hull and
 * creaking timbers near the ship, a few distant low calls in the deep, an
 * occasional wave washing up the shore, and silence within the darkness.
 * Nothing plays before the visitor starts (browsers also require a gesture).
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
  /** A very quiet, low tonal pressure under water (tones, not noise). */
  private hum!: GainNode;
  private humLevel = 0;
  private readonly oscillators: OscillatorNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private suspended = false;
  private slapTimer = 2;
  private creakTimer = 4;
  private swellTimer = 9;
  private callTimer = 18;
  private washTimer = 3;
  private birdTimer = 5;
  private townTimer = 2;
  private stepTimer = 0;
  private bubbleTimer = 1;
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
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.ambience = ctx.createGain();
    this.effects = ctx.createGain();
    this.ambience.connect(this.master);
    this.effects.connect(this.master);
    const reverb = ctx.createConvolver();
    reverb.buffer = makeImpulse(ctx, 4.2, 2.6);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.5;
    this.reverbSend.connect(reverb).connect(this.ambience);
    this.noise = { white: makeNoise(ctx, 3, 'white'), pink: makeNoise(ctx, 3, 'pink'), brown: makeNoise(ctx, 4, 'brown') };

    this.hum = ctx.createGain();
    this.hum.gain.value = 0;
    this.hum.connect(this.ambience);
    for (const f of [38, 57]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const wob = ctx.createOscillator();
      wob.frequency.value = 0.07 + Math.random() * 0.05;
      const wobGain = ctx.createGain();
      wobGain.gain.value = f * 0.04;
      wob.connect(wobGain).connect(o.frequency);
      o.connect(this.hum);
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
    const still = 1 - clamp01(p.stillness);

    // Under water: the faint low pressure (tonal), louder with depth; silence within the darkness.
    const humTarget = p.medium === 'water' ? (0.006 + 0.012 * clamp01(p.depth / 40)) * still : p.medium === 'belly' ? 0.004 * still : 0;
    if (Math.abs(humTarget - this.humLevel) > 0.0005 || (humTarget === 0 && this.humLevel !== 0)) {
      this.humLevel = humTarget;
      this.hum.gain.setTargetAtTime(humTarget, t, 1.2);
    }

    if (p.medium === 'air') {
      // Water against the hull and the ship's timbers, close to the ship only.
      const ship = clamp01(1 - p.shipDistance / 70);
      if (ship > 0.02) {
        this.slapTimer -= dt;
        if (this.slapTimer <= 0) {
          this.slapTimer = 1.6 + Math.random() * 3.4 * (1.3 - p.sea * 0.5);
          const k = ship * (0.4 + 0.6 * p.sea) * (0.6 + Math.random() * 0.4);
          this.envNoise('brown', 'lowpass', 300 + Math.random() * 200, 0.7, 0.16 * k, 0.015, 0.35 + Math.random() * 0.25, this.ambience, 0, (Math.random() - 0.5) * 1.2);
          this.tone(72, 44, 0.05 * k, 0.01, 0.25, this.ambience);
        }
        this.creakTimer -= dt;
        if (this.creakTimer <= 0) {
          this.creakTimer = 3.5 + Math.random() * 7;
          this.creak(ship * (0.5 + 0.5 * p.sea));
        }
      }
      // Now and then a swell passes (fades in and out; silence in between).
      const openSea = p.shoreDistance > 300 ? 1 : 0;
      this.swellTimer -= dt;
      if (openSea && this.swellTimer <= 0) {
        this.swellTimer = 12 + Math.random() * 16;
        this.envNoise('brown', 'lowpass', 420, 0.6, 0.05 * (0.4 + 0.6 * p.sea), 2.2, 3.4, this.ambience, 0, (Math.random() - 0.5) * 0.8);
      }
      // On the shore: a wave washing up, then quiet.
      const shore = clamp01(1 - p.shoreDistance / 90);
      if (shore > 0.05) {
        this.washTimer -= dt;
        if (this.washTimer <= 0) {
          this.washTimer = 7 + Math.random() * 6;
          const k = shore * (0.5 + Math.random() * 0.5);
          this.envNoise('pink', 'lowpass', 750 + Math.random() * 300, 0.6, 0.035 * k, 1.3, 2.6, this.ambience, 0, (Math.random() - 0.5) * 0.6);
          this.envNoise('pink', 'bandpass', 2600, 0.8, 0.008 * k, 2.0, 1.4, this.ambience, 0.6, (Math.random() - 0.5) * 0.6);
        }
        if (p.daylight > 0.5) {
          this.birdTimer -= dt;
          if (this.birdTimer <= 0) {
            this.birdTimer = 6 + Math.random() * 12;
            this.seabird();
          }
        }
      }
      // The town at dusk: distant everyday sounds, rare.
      const town = clamp01(1 - p.townDistance / 700) * p.townLife;
      if (town > 0.05) {
        this.townTimer -= dt;
        if (this.townTimer <= 0) {
          this.townTimer = 2.5 + Math.random() * 6;
          this.townSound(town);
        }
      }
    } else if (p.medium === 'water') {
      // Distant, low calls of the great fish (sparse).
      const near = clamp01(1 - p.whaleDistance / 320);
      if (near > 0.05 && still > 0.5) {
        this.callTimer -= dt;
        if (this.callTimer <= 0) {
          this.callTimer = 26 + Math.random() * 26;
          this.call(0.5 + 0.5 * near);
        }
      }
      if (p.moveSpeed > 0.4) {
        this.bubbleTimer -= dt * p.moveSpeed;
        if (this.bubbleTimer <= 0) {
          this.bubbleTimer = 1.5 + Math.random() * 3;
          this.bubbles(3 + Math.floor(Math.random() * 4), 0.4);
        }
      }
    }

    // Soft steps on sand.
    if (p.medium === 'air' && p.moveSpeed > 0.1 && p.shoreDistance < 1500 && p.depth === 0 && p.shipDistance > 8) {
      this.stepTimer -= dt * (0.8 + p.moveSpeed);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.55;
        this.envNoise('pink', 'bandpass', 700, 0.8, 0.03 * (0.5 + 0.5 * p.moveSpeed), 0.008, 0.12, this.effects);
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
    src.loop = attack + decay > 2.5;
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

  /** Timber or rope creaking: a rough tone with a wavering pitch. */
  private creak(level: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = 0.35 + Math.random() * 0.6;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const base = 95 + Math.random() * 90;
    o.frequency.setValueAtTime(base, t);
    o.frequency.linearRampToValueAtTime(base * (1.15 + Math.random() * 0.3), t + len);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 18 + Math.random() * 20;
    const lfoG = ctx.createGain();
    lfoG.gain.value = base * 0.12;
    lfo.connect(lfoG).connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 700 + Math.random() * 500;
    f.Q.value = 3;
    const g = ctx.createGain();
    const peak = 0.012 * level;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + len * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f).connect(g).connect(this.ambience);
    o.start(t);
    lfo.start(t);
    o.stop(t + len + 0.05);
    lfo.stop(t + len + 0.05);
  }

  /** A distant, low, calm call — long and soft (not a roar). */
  private call(level: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = 2.6 + Math.random() * 1.6;
    const from = 150 + Math.random() * 40;
    const to = 85 + Math.random() * 20;
    for (const [mul, gain] of [
      [1, 0.03],
      [0.5, 0.02],
    ]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(from * mul, t);
      o.frequency.exponentialRampToValueAtTime(to * mul, t + len);
      const vib = ctx.createOscillator();
      vib.frequency.value = 3.5;
      const vg = ctx.createGain();
      vg.gain.value = 2.5 * mul;
      vib.connect(vg).connect(o.frequency);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain * level, t + len * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g);
      g.connect(this.reverbSend);
      g.connect(this.ambience);
      o.start(t);
      vib.start(t);
      o.stop(t + len + 0.1);
      vib.stop(t + len + 0.1);
    }
  }

  private bubbles(n: number, level: number): void {
    for (let i = 0; i < n; i++) {
      const f = 500 + Math.random() * 900;
      this.tone(f, f * 1.9, 0.01 * level, 0.004, 0.05, this.effects, 'sine', i * (0.05 + Math.random() * 0.12));
    }
  }

  private seabird(): void {
    const n = 1 + Math.floor(Math.random() * 3);
    const base = 1600 + Math.random() * 900;
    for (let i = 0; i < n; i++) {
      this.tone(base * 1.15, base * 0.82, 0.006, 0.03, 0.22, this.ambience, 'triangle', i * 0.32);
    }
  }

  /** One distant, everyday sound from the town: knocks or a pottery clink. */
  private townSound(level: number): void {
    const pan = (Math.random() - 0.5) * 1.2;
    const k = level * (0.4 + Math.random() * 0.4);
    if (Math.random() < 0.6) {
      const n = 2 + Math.floor(Math.random() * 3);
      const f = 650 + Math.random() * 400;
      for (let i = 0; i < n; i++) this.envNoise('white', 'bandpass', f, 4, 0.03 * k, 0.002, 0.06, this.ambience, i * (0.3 + Math.random() * 0.2), pan);
    } else {
      const f = 1800 + Math.random() * 1200;
      this.tone(f, f * 0.98, 0.008 * k, 0.001, 0.12, this.ambience, 'triangle');
    }
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    switch (name) {
      case 'splash':
        // A soft entry into the water: a brief wash and a few bubbles (no crash).
        this.envNoise('pink', 'lowpass', 1400, 0.7, 0.08, 0.02, 0.6, this.effects);
        this.tone(90, 50, 0.05, 0.01, 0.35, this.effects);
        this.bubbles(7, 1);
        break;
      case 'call':
        this.call(0.9);
        break;
      case 'swallow':
        // A deep, gentle displacement of water.
        this.tone(55, 30, 0.12, 0.4, 2.2, this.effects);
        this.envNoise('brown', 'lowpass', 160, 0.7, 0.12, 0.6, 1.8, this.effects);
        break;
      case 'surface':
        this.envNoise('pink', 'lowpass', 900, 0.6, 0.05, 0.8, 2.4, this.effects);
        this.envNoise('white', 'bandpass', 3200, 0.7, 0.012, 0.5, 1.2, this.effects, 0.4);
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

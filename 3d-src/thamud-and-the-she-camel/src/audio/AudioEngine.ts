/**
 * Fully procedural Web Audio soundscape — no audio files, so no licensing
 * questions and nothing to download. No voices and no music.
 *
 * Quiet by design (the same approach as the people-of-lot simulation): there
 * is no constant noise bed. Wind comes only in occasional gusts and is silent
 * between them; town life is heard as occasional distinct sounds (wooden
 * knocks, pottery set down, a chisel on stone); a gathered crowd is a very low
 * bed under shuffling footsteps; insects give short trills now and then at
 * night; water at the well is a few pours and splashes. Events: birdsong, the
 * she-camel's footfalls and an occasional soft grumble, falling stones, a low
 * rumble while the ground trembles, and the Cry — one overwhelming, deep boom
 * with a long roar (the same synthesis as the boom in the people-of-lot
 * simulation).
 *
 * A compressor limits the loudest moments. AudioContext may be missing, locked
 * until a gesture, or interrupted (iOS): public methods never throw.
 */
import type { FrameContext } from '../core/types';
import { clamp01, smoothstep } from '../core/math';
import { SQUARE, WELL } from '../world/layout';

export type AudioState = 'locked' | 'running' | 'suspended' | 'unavailable';

type Ctor = typeof AudioContext;
type NoiseKind = 'white' | 'pink' | 'brown';

interface Layer {
  gain: GainNode;
  filter: BiquadFilterNode;
  level: number;
}

/** Looping stereo noise buffer (same generator as the people-of-lot simulation). */
function makeNoise(ctx: AudioContext, seconds: number, kind: NoiseKind): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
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

/** Decaying-noise impulse response for the reverberation. */
function makeImpulse(ctx: AudioContext, seconds: number, decay: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
  }
  return buf;
}

export class AudioEngine {
  state: AudioState = 'locked';

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private readonly layers: Record<string, Layer> = {};
  private readonly sources: AudioBufferSourceNode[] = [];
  private readonly oscillators: OscillatorNode[] = [];
  private cricketGain: GainNode | null = null;
  private drone: GainNode | null = null;
  private enabled = true;
  private volume = 0.8;
  private suspendedByApp = false;
  private lastBlast = 0;
  // Event timers (seconds).
  private gustTimer = 5;
  private gustEnd = 0;
  private lifeTimer = 1.5;
  private shuffleTimer = 0;
  private birdTimer = 2;
  private cricketTimer = 0;
  private waterTimer = 0;
  private stoneTimer = 0;
  private grumbleTimer = 8;

  /** Create/resume the AudioContext. Call from a user gesture. Resolves true if running. */
  async unlock(): Promise<boolean> {
    try {
      if (!this.ctx) {
        const w = window as unknown as { AudioContext?: Ctor; webkitAudioContext?: Ctor };
        const C = w.AudioContext ?? w.webkitAudioContext;
        if (!C) {
          this.state = 'unavailable';
          return false;
        }
        this.ctx = new C({ latencyHint: 'playback' });
        this.build();
        this.ctx.onstatechange = () => this.syncState();
      }
      if (this.ctx.state !== 'running' && !this.suspendedByApp) await this.ctx.resume();
      this.syncState();
      return this.ctx.state === 'running';
    } catch {
      this.syncState();
      return false;
    }
  }

  private syncState(): void {
    const c = this.ctx;
    if (!c) return;
    const s = c.state as string;
    if (s === 'running') this.state = 'running';
    else if (this.suspendedByApp) this.state = 'suspended';
    else this.state = 'locked';
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    this.applyMaster();
  }

  setVolume(v: number): void {
    this.volume = clamp01(v);
    this.applyMaster();
  }

  private applyMaster(): void {
    if (!this.ctx || !this.master) return;
    try {
      this.master.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.15);
    } catch {
      // ignore
    }
  }

  suspend(): void {
    this.suspendedByApp = true;
    try {
      void this.ctx?.suspend();
    } catch {
      // ignore
    }
    this.syncState();
  }

  resume(): void {
    this.suspendedByApp = false;
    try {
      if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume();
    } catch {
      // ignore
    }
    this.syncState();
  }

  // ---------------------------------------------------------------------------
  // Graph
  // ---------------------------------------------------------------------------

  private build(): void {
    const c = this.ctx!;
    this.master = c.createGain();
    this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    this.bus = c.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(comp);
    comp.connect(this.master);
    this.master.connect(c.destination);

    try {
      const reverb = c.createConvolver();
      reverb.buffer = makeImpulse(c, 3.6, 2.4);
      this.reverbSend = c.createGain();
      this.reverbSend.gain.value = 0.4;
      this.reverbSend.connect(reverb);
      reverb.connect(this.bus);
    } catch {
      this.reverbSend = null;
    }
    this.noise = { white: makeNoise(c, 4, 'white'), pink: makeNoise(c, 4, 'pink'), brown: makeNoise(c, 5, 'brown') };

    // Silent layers whose level is set by the story; none plays all the time.
    this.layer('wind', 'pink', 'bandpass', 900, 1.4);
    this.layer('crowd', 'pink', 'bandpass', 520, 1.3);
    this.layer('rumble', 'brown', 'lowpass', 110, 0.7);

    // Night insects: a high tone, gated into short trills.
    const cricket = c.createOscillator();
    cricket.type = 'sine';
    cricket.frequency.value = 4300;
    const am = c.createGain();
    am.gain.value = 0;
    const lfo = c.createOscillator();
    lfo.frequency.value = 26;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.5;
    lfo.connect(lfoGain);
    lfoGain.connect(am.gain);
    this.cricketGain = c.createGain();
    this.cricketGain.gain.value = 0;
    cricket.connect(am);
    am.connect(this.cricketGain);
    this.cricketGain.connect(this.bus);
    cricket.start();
    lfo.start();
    this.oscillators.push(cricket, lfo);

    // The dread: a low, slowly beating tone (no noise).
    this.drone = c.createGain();
    this.drone.gain.value = 0;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 200;
    for (const f of [41, 41.6, 61.5]) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(lp);
      o.start();
      this.oscillators.push(o);
    }
    lp.connect(this.drone);
    this.drone.connect(this.bus);
    this.applyMaster();
  }

  private layer(name: string, kind: NoiseKind, type: BiquadFilterType, freq: number, q: number): void {
    const c = this.ctx!;
    const src = c.createBufferSource();
    src.buffer = this.noise![kind];
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = c.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bus!);
    src.start(0, Math.random() * 3);
    this.sources.push(src);
    this.layers[name] = { gain, filter, level: 0 };
  }

  private set(name: string, level: number, tc = 0.4): void {
    const l = this.layers[name];
    if (!l || !this.ctx) return;
    if (Math.abs(l.level - level) < 0.002) return;
    l.level = level;
    try {
      l.gain.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
    } catch {
      // ignore
    }
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(f: FrameContext, wind: number): void {
    const c = this.ctx;
    const env = f.env;
    // The Cry is an event: it sounds when the story crosses it (not after a jump past it).
    const crossed = env.blast >= 0.07 && this.lastBlast < 0.07 && env.blast < 0.4;
    this.lastBlast = env.blast;
    if (!c || c.state !== 'running' || !this.enabled || !this.bus) return;
    if (crossed) this.cry();
    const bus = this.bus;
    const t = c.currentTime;
    const dt = f.dt;
    const cam = f.camera.position;
    const indoors = f.viewer.indoors;
    const day = smoothstep(-4, 10, env.sunElevation);
    const night = 1 - smoothstep(-8, -1, env.sunElevation);
    const alive = env.life * (1 - smoothstep(0.05, 0.2, env.blast));
    const eventActive = env.dread > 0.3 || env.quake > 0.01 || (env.blast > 0.01 && env.blast < 0.9);
    const dSq = Math.hypot(cam.x - SQUARE.center[0], cam.z - SQUARE.center[1]);

    // Occasional gusts of wind: fade in, hold, fade out; silence in between, none during the event.
    const wl = this.layers.wind;
    if (eventActive && t < this.gustEnd) {
      const g = wl.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 1.5);
      this.gustEnd = t;
    }
    this.gustTimer -= dt;
    if (!eventActive && this.gustTimer <= 0 && t > this.gustEnd) {
      const windiness = clamp01(wind * 1.5);
      const hold = 1.5 + Math.random() * 2.5;
      const peak = (0.012 + 0.03 * windiness) * (indoors ? 0.3 : 1);
      const g = wl.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.5);
      g.setValueAtTime(peak, t + 2.5 + hold);
      g.linearRampToValueAtTime(0, t + 6.5 + hold);
      const fq = wl.filter.frequency;
      fq.cancelScheduledValues(t);
      fq.setValueAtTime(700 + Math.random() * 300, t);
      fq.linearRampToValueAtTime(1100 + Math.random() * 500, t + 2.5 + hold * 0.5);
      fq.linearRampToValueAtTime(750, t + 6.5 + hold);
      this.gustEnd = t + 6.5 + hold;
      this.gustTimer = 6.5 + hold + (12 + Math.random() * 18) * (1 - 0.6 * windiness);
    }

    // Daily life near the town in daylight: occasional distinct sounds.
    const nearTown = 1 - smoothstep(60, 260, dSq);
    const life = alive * nearTown * clamp01(day * 1.3) * (1 - env.crowd * 0.6) * (indoors ? 0.4 : 1);
    if (life > 0.05) {
      this.lifeTimer -= dt;
      if (this.lifeTimer <= 0) {
        this.lifeTimer = 1.6 + Math.random() * 4.5;
        this.dailySound(life);
      }
    }

    // A gathered crowd: shuffling footsteps over a very low, steady bed (no voices).
    const crowdNear = env.crowd * alive * (1 - smoothstep(20, 160, dSq)) * (indoors ? 0.3 : 1);
    this.set('crowd', crowdNear * 0.035, 0.8);
    if (crowdNear > 0.03) {
      this.shuffleTimer -= dt;
      while (this.shuffleTimer <= 0) {
        this.shuffleTimer += 1 / (5 + 20 * crowdNear);
        this.envNoise('pink', 'bandpass', 500 + Math.random() * 900, 1.1, (0.01 + Math.random() * 0.018) * crowdNear, 0.004, 0.05 + Math.random() * 0.06, bus, Math.random() * 0.05);
      }
    }

    // Water at the well: a few pours and splashes while it is in use.
    const dW = Math.hypot(cam.x - WELL.center[0], cam.z - WELL.center[1]);
    const wellUse = Math.max(env.camelDrink * env.camel, env.waterDay < 0 ? -env.waterDay * alive : 0) * (1 - smoothstep(8, 50, dW));
    if (wellUse > 0.05) {
      this.waterTimer -= dt;
      if (this.waterTimer <= 0) {
        this.waterTimer = 1.4 + Math.random() * 3;
        this.splash(wellUse);
      }
    }

    // Night insects: short, quiet trills now and then (not after the punishment).
    this.cricketTimer -= dt;
    if (night * alive > 0.2 && !eventActive && this.cricketTimer <= 0 && this.cricketGain) {
      this.cricketTimer = 1.2 + Math.random() * 3.5;
      const level = 0.004 * night * (indoors ? 0.4 : 1);
      const len = 0.25 + Math.random() * 0.35;
      const g = this.cricketGain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(level, t + 0.03);
      g.setValueAtTime(level, t + len);
      g.linearRampToValueAtTime(0, t + len + 0.05);
    }

    // Birds by day while the town lives.
    if (day > 0.6 && alive > 0.3 && !eventActive) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 2.5 + Math.random() * 6;
        this.chirp();
      }
    }

    // The dread (a low tone, not noise) and the trembling of the ground (kept low).
    if (this.drone) {
      try {
        this.drone.gain.setTargetAtTime(env.dread * 0.08 * (1 - smoothstep(0.3, 0.8, env.blast)), t, 1.2);
      } catch {
        // ignore
      }
    }
    this.set('rumble', clamp01(env.quake * 1.2) * 0.32, 0.6);

    // Stones falling while the ground trembles and the houses fall.
    if (env.quake > 0.2 || (env.ruin > 0.1 && env.ruin < 0.8)) {
      this.stoneTimer -= dt;
      if (this.stoneTimer <= 0) {
        this.stoneTimer = 0.2 + Math.random() * 0.6;
        const k = Math.max(env.quake, 0.5);
        const n = 1 + Math.floor(Math.random() * 2);
        for (let i = 0; i < n; i++) {
          const d = Math.random() * 0.2;
          this.envNoise('brown', 'lowpass', 300 + Math.random() * 300, 0.8, 0.12 * k, 0.004, 0.25 + Math.random() * 0.3, bus, d);
          this.envNoise('white', 'bandpass', 1400 + Math.random() * 800, 1, 0.03 * k, 0.002, 0.12, this.reverbSend ?? bus, d);
        }
      }
    }

    // An occasional soft grumble from the she-camel when the viewer is near her.
    const camelDist = Math.hypot(cam.x - f.camel.position.x, cam.z - f.camel.position.z);
    if (env.camel > 0.8 && env.camelFall < 0.1 && camelDist < 25) {
      this.grumbleTimer -= dt;
      if (this.grumbleTimer <= 0) {
        this.grumbleTimer = 9 + Math.random() * 12;
        this.grumble(1 - camelDist / 25);
      }
    }
  }

  /** Footfall of the she-camel: a soft padded thud on sand. */
  footfall(distance: number): void {
    const c = this.ctx;
    if (!c || c.state !== 'running' || !this.enabled || distance > 40 || !this.bus) return;
    const k = 1 - distance / 40;
    this.envNoise('pink', 'bandpass', 650, 0.9, 0.05 * k, 0.005, 0.1, this.bus);
    this.envNoise('brown', 'lowpass', 180, 0.7, 0.05 * k, 0.006, 0.12, this.bus);
  }

  // ---------------------------------------------------------------------------
  // Sounds
  // ---------------------------------------------------------------------------

  /**
   * The Cry (al-ṣayḥa, 11:67): an overwhelming, deep boom with a long roar —
   * not a voice. The same synthesis as the boom in the people-of-lot simulation.
   */
  private cry(): void {
    if (!this.bus) return;
    this.tone(46, 22, 0.55, 0.06, 5.5, this.bus);
    this.tone(70, 30, 0.3, 0.05, 3.5, this.bus, 'triangle');
    this.envNoise('brown', 'lowpass', 260, 0.7, 0.9, 0.05, 6.5, this.bus);
    if (this.reverbSend) {
      this.envNoise('pink', 'bandpass', 420, 0.6, 0.35, 0.25, 5, this.reverbSend);
      this.envNoise('white', 'highpass', 1800, 0.5, 0.08, 0.02, 2.4, this.reverbSend);
    }
  }

  /** One distant, everyday sound: wooden knocks, a pottery clink or a chisel on stone. */
  private dailySound(level: number): void {
    const bus = this.bus!;
    const k = level * (0.5 + Math.random() * 0.5);
    const r = Math.random();
    if (r < 0.4) {
      const n = 2 + Math.floor(Math.random() * 4);
      const fq = 700 + Math.random() * 500;
      const gap = 0.28 + Math.random() * 0.25;
      for (let i = 0; i < n; i++) {
        this.envNoise('white', 'bandpass', fq, 4, 0.05 * k, 0.002, 0.06, bus, i * gap);
        this.tone(170 + Math.random() * 40, 120, 0.025 * k, 0.002, 0.08, bus, 'sine', i * gap);
      }
    } else if (r < 0.7) {
      const n = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const fq = 1800 + Math.random() * 1400;
        this.tone(fq, fq * 0.98, 0.012 * k, 0.001, 0.12, bus, 'triangle', i * 0.18);
        this.envNoise('white', 'bandpass', fq * 1.6, 6, 0.012 * k, 0.001, 0.04, bus, i * 0.18);
      }
    } else {
      // A chisel on stone — carvers at work in the rock.
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.envNoise('white', 'bandpass', 2600 + Math.random() * 800, 3, 0.03 * k, 0.001, 0.035, this.reverbSend ?? bus, i * (0.42 + Math.random() * 0.1));
    }
  }

  private chirp(): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.012, 0.01, 0.09, this.bus!, 'sine', i * 0.14);
  }

  /** Water poured into a trough or a bucket set down: a short, soft splash. */
  private splash(level: number): void {
    const k = level * (0.6 + Math.random() * 0.4);
    this.envNoise('pink', 'bandpass', 1300 + Math.random() * 600, 1.2, 0.03 * k, 0.02, 0.35 + Math.random() * 0.4, this.bus!);
    this.envNoise('white', 'bandpass', 3200, 2, 0.008 * k, 0.005, 0.15, this.bus!, 0.05);
  }

  private grumble(level: number): void {
    const c = this.ctx!;
    const t = c.currentTime;
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(92, t);
    o.frequency.linearRampToValueAtTime(76, t + 0.9);
    const f1 = c.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 420;
    f1.Q.value = 3;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.03 * level, t + 0.15);
    g.gain.linearRampToValueAtTime(0.018 * level, t + 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(f1);
    f1.connect(g);
    g.connect(this.bus!);
    o.start(t);
    o.stop(t + 1.2);
  }

  /** A filtered noise burst with an attack/decay envelope. */
  private envNoise(kind: NoiseKind, type: BiquadFilterType, freq: number, q: number, peak: number, attack: number, decay: number, dest: AudioNode, delay = 0): void {
    const c = this.ctx;
    if (!c || !this.noise) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = this.noise[kind];
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t, Math.random() * 2);
    src.stop(t + attack + decay + 0.1);
  }

  /** An oscillator sweeping between two frequencies under an attack/decay envelope. */
  private tone(freqFrom: number, freqTo: number, peak: number, attack: number, decay: number, dest: AudioNode, type: OscillatorType = 'sine', delay = 0): void {
    const c = this.ctx;
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freqFrom, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t + attack + decay);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + attack + decay + 0.1);
  }

  dispose(): void {
    try {
      for (const s of this.sources) s.stop();
      for (const o of this.oscillators) o.stop();
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.state = 'unavailable';
  }
}

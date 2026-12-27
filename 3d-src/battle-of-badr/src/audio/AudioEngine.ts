/**
 * Fully procedural Web Audio soundscape — no audio files, so no licensing
 * questions and nothing to download. No voices, no music, no weapons.
 *
 * Quiet by design (the approach of the sibling simulations): there is no
 * constant noise bed. Wind comes only in occasional gusts and is silent between
 * them; the rain is heard as scattered droplets, not as a hiss; a column on the
 * march is a soft shuffle of feet when near; camps give an occasional camel
 * grumble, a horse's snort, a crackle at the fires; insects trill now and then
 * at night and birds call by day. The encounter is heard only from afar: a low,
 * tonal rumble of many feet and scattered dull thuds — nothing more.
 *
 * A compressor limits the loudest moments. AudioContext may be missing, locked
 * until a gesture, or interrupted (iOS): public methods never throw.
 */
import type { FrameContext } from '../core/types';
import { clamp01, smoothstep } from '../core/math';
import { COLUMNS, FAR_CAMP, FIELD, FIRES, MECCA_ROAD, MEDINA_ROAD, NEAR_CAMP, columnHead } from '../world/layout';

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
  private lastRain = 0;
  // Event timers (seconds).
  private gustTimer = 5;
  private gustEnd = 0;
  private shuffleTimer = 0;
  private birdTimer = 2;
  private cricketTimer = 0;
  private dropTimer = 0;
  private crackleTimer = 0;
  private thudTimer = 0;
  private grumbleTimer = 8;
  private snortTimer = 12;
  private readonly xz: [number, number] = [0, 0];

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

    // The wind layer is silent except during an occasional gust.
    this.layer('wind', 'pink', 'bandpass', 900, 1.4);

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

    // The encounter heard from afar: a low, slowly beating tone of many feet (no noise).
    this.drone = c.createGain();
    this.drone.gain.value = 0;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 160;
    for (const f of [43, 43.7, 58.5]) {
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

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(f: FrameContext, wind: number): void {
    const c = this.ctx;
    const env = f.env;
    // A single distant roll of thunder as the rain begins (an event, not after a jump past it).
    const thunder = env.rain >= 0.3 && this.lastRain < 0.3 && env.rain < 0.6;
    this.lastRain = env.rain;
    if (!c || c.state !== 'running' || !this.enabled || !this.bus) return;
    if (thunder) this.thunder();
    const bus = this.bus;
    const t = c.currentTime;
    const dt = f.dt;
    const cam = f.camera.position;
    const sheltered = f.viewer.sheltered;
    const day = smoothstep(-4, 10, env.sunElevation);
    const night = 1 - smoothstep(-8, -1, env.sunElevation);
    const battle = clamp01(env.clash + env.advance * 0.4 * (1 - env.rout)) * (1 - env.gather);

    // Occasional gusts of wind: fade in, hold, fade out; silence in between.
    const wl = this.layers.wind;
    this.gustTimer -= dt;
    if (this.gustTimer <= 0 && t > this.gustEnd) {
      const windiness = clamp01(wind * 1.5);
      const hold = 1.5 + Math.random() * 2.5;
      const peak = (0.012 + 0.028 * windiness) * (sheltered ? 0.4 : 1);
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

    // Rain: scattered droplets on sand, cloth and stone (no continuous hiss).
    if (env.rain > 0.03) {
      this.dropTimer -= dt;
      const rate = 6 + 70 * env.rain;
      let guard = 0;
      while (this.dropTimer <= 0 && guard++ < 12) {
        this.dropTimer += (0.5 + Math.random()) / rate;
        const k = env.rain * (0.5 + Math.random() * 0.5) * (sheltered ? 0.6 : 1);
        const fq = sheltered ? 900 + Math.random() * 500 : 2200 + Math.random() * 2600;
        this.envNoise('white', 'bandpass', fq, 5, 0.012 * k, 0.001, 0.025 + Math.random() * 0.03, bus, Math.random() * 0.02);
        if (Math.random() < 0.08) this.tone(1400 + Math.random() * 900, 700, 0.004 * k, 0.002, 0.06, bus, 'sine');
      }
    }

    // A column on the march: a soft shuffle of feet when the viewer is near its head.
    const nearCol = Math.max(this.columnNear(cam.x, cam.z, 0, env.march), this.columnNear(cam.x, cam.z, 1, env.qMarch));
    if (nearCol > 0.03) {
      this.shuffleTimer -= dt;
      let guard = 0;
      while (this.shuffleTimer <= 0 && guard++ < 8) {
        this.shuffleTimer += 1 / (4 + 16 * nearCol);
        this.envNoise('pink', 'bandpass', 500 + Math.random() * 900, 1.1, (0.008 + Math.random() * 0.014) * nearCol, 0.004, 0.05 + Math.random() * 0.06, bus, Math.random() * 0.05);
      }
    }

    // Camps: an occasional camel grumble or a horse's snort; crackles at the fires.
    const dNear = Math.hypot(cam.x - NEAR_CAMP.center[0], cam.z - NEAR_CAMP.center[1]);
    const dFar = Math.hypot(cam.x - FAR_CAMP.center[0], cam.z - FAR_CAMP.center[1]);
    const campNear = Math.max(env.camp * (1 - smoothstep(40, 160, dNear)), env.qCamp * (1 - env.rout) * (1 - smoothstep(60, 220, dFar)));
    if (campNear > 0.05 && battle < 0.2) {
      this.grumbleTimer -= dt;
      if (this.grumbleTimer <= 0) {
        this.grumbleTimer = 10 + Math.random() * 14;
        this.grumble(campNear * 0.8);
      }
      this.snortTimer -= dt;
      if (this.snortTimer <= 0 && dFar < 200 && env.qCamp > 0.5) {
        this.snortTimer = 14 + Math.random() * 20;
        this.snort(campNear);
      }
    }
    let fireNear = 0;
    if (env.fires > 0.2) {
      for (const fi of FIRES) {
        const d = Math.hypot(cam.x - fi.x, cam.z - fi.z);
        fireNear = Math.max(fireNear, 1 - smoothstep(3, 30, d));
      }
      fireNear *= env.fires * (1 - env.rain * 0.6);
    }
    if (fireNear > 0.03) {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = 0.15 + Math.random() * 0.9;
        const n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) this.envNoise('white', 'highpass', 2500 + Math.random() * 2000, 0.7, 0.025 * fireNear, 0.001, 0.02 + Math.random() * 0.03, bus, i * 0.05);
      }
    }

    // Night insects: short, quiet trills now and then (not in the rain, not during the encounter).
    this.cricketTimer -= dt;
    if (night > 0.2 && env.rain < 0.1 && battle < 0.1 && this.cricketTimer <= 0 && this.cricketGain) {
      this.cricketTimer = 1.4 + Math.random() * 4;
      const level = 0.004 * night * (sheltered ? 0.5 : 1);
      const len = 0.25 + Math.random() * 0.35;
      const g = this.cricketGain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(level, t + 0.03);
      g.setValueAtTime(level, t + len);
      g.linearRampToValueAtTime(0, t + len + 0.05);
    }

    // Birds by day, away from the encounter.
    if (day > 0.6 && env.rain < 0.05 && battle < 0.1 && env.dust < 0.3) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 4 + Math.random() * 9;
        this.chirp();
      }
    }

    // The encounter, heard from afar: a low tone and scattered dull thuds; the withdrawal as fading hoofbeats.
    const dField = Math.hypot(cam.x - FIELD.center[0], cam.z - FIELD.center[1]);
    const near = 1 - smoothstep(120, 700, dField) * 0.7;
    if (this.drone) {
      try {
        this.drone.gain.setTargetAtTime(battle * 0.07 * near, t, 1.2);
      } catch {
        // ignore
      }
    }
    const thuds = Math.max(env.clash, smoothstep(0.02, 0.1, env.rout) * (1 - smoothstep(0.5, 0.9, env.rout)) * 0.6) * (1 - env.gather);
    if (thuds > 0.05) {
      this.thudTimer -= dt;
      if (this.thudTimer <= 0) {
        this.thudTimer = 0.12 + Math.random() * (0.6 - 0.4 * thuds);
        const k = thuds * near;
        this.envNoise('brown', 'lowpass', 140 + Math.random() * 90, 0.7, 0.06 * k, 0.006, 0.18 + Math.random() * 0.2, bus, Math.random() * 0.1);
      }
    }
  }

  /** 0..1 how near the viewer is to the head of a moving column. */
  private columnNear(x: number, z: number, side: 0 | 1, prog: number): number {
    if (prog <= 0.005 || prog >= 0.995) return 0;
    const road = side === 0 ? MEDINA_ROAD : MECCA_ROAD;
    const C = side === 0 ? COLUMNS.believers : COLUMNS.quraysh;
    const colLen = (side === 0 ? 60 : 120) * C.gap;
    const head = Math.min(road.length, columnHead(road, C.approach, colLen, C.tail, prog) - colLen * 0.3);
    road.at(Math.max(0, head), this.xz);
    const d = Math.hypot(x - this.xz[0], z - this.xz[1]);
    return 1 - smoothstep(15, 120, d);
  }

  // ---------------------------------------------------------------------------
  // Sounds
  // ---------------------------------------------------------------------------

  /** A single distant roll of thunder (low, tonal, soft). */
  private thunder(): void {
    if (!this.bus) return;
    this.tone(52, 30, 0.08, 0.6, 4.5, this.bus);
    this.envNoise('brown', 'lowpass', 120, 0.7, 0.12, 0.9, 4, this.reverbSend ?? this.bus, 0.2);
  }

  /** A horse's snort: a short, breathy burst. */
  private snort(level: number): void {
    const k = level * (0.6 + Math.random() * 0.4);
    this.envNoise('pink', 'bandpass', 700, 2.2, 0.03 * k, 0.01, 0.25, this.bus!);
    this.envNoise('pink', 'bandpass', 520, 2, 0.02 * k, 0.01, 0.2, this.bus!, 0.28);
  }

  private chirp(): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.012, 0.01, 0.09, this.bus!, 'sine', i * 0.14);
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

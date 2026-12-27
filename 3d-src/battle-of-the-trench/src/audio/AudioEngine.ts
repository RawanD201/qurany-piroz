/**
 * Fully procedural Web Audio soundscape — no audio files, so no licensing
 * questions and nothing to download. No voices and no music.
 *
 * Quiet by design (the approach used across these simulations): there is no
 * constant noise bed. A light wind comes only in occasional gusts with silence
 * between them; the town is heard as occasional distinct sounds (wooden
 * knocks, pottery set down); birds by day; short insect trills at night.
 * Scene sounds: tools biting into earth and stones knocked aside while the
 * trench is dug, baskets set down, the crack of the hard rock breaking;
 * hooves of passing riders; horses and camels in the camps; the crackle of
 * a nearby fire.
 *
 * The great wind (33:9) is built from overlapping gusts that swell and die
 * away (two alternating layers, so it is never a steady hiss), a resonant
 * howl that rises and falls with each gust, a low buffeting, and cloth
 * flapping near the tents. It fades as the clans leave.
 *
 * A compressor limits the loudest moments. AudioContext may be missing, locked
 * until a gesture, or interrupted (iOS): public methods never throw.
 */
import type { FrameContext } from '../core/types';
import { clamp01, smoothstep } from '../core/math';
import { GHATAFAN_CAMP, QURAYSH_CAMP, SETTLEMENT, TRENCH, TRENCH_ROCK } from '../world/layout';
import { trenchDistance } from '../world/terrainHeight';

export type AudioState = 'locked' | 'running' | 'suspended' | 'unavailable';

type Ctor = typeof AudioContext;
type NoiseKind = 'white' | 'pink' | 'brown';

interface Layer {
  gain: GainNode;
  filter: BiquadFilterNode;
  level: number;
}

/** Looping stereo noise buffer. */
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
  private volume = 0.5;
  private suspendedByApp = false;
  private lastDig = 0;
  // Event timers (seconds).
  private gustTimer = 4;
  private gustEnd = 0;
  private stormLayer = 0;
  private stormTimer = 0;
  private flapTimer = 0;
  private lifeTimer = 1.5;
  private birdTimer = 2;
  private cricketTimer = 0;
  private digTimer = 0;
  private hoofTimer = 0;
  private animalTimer = 6;
  private crackleTimer = 0;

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
      reverb.buffer = makeImpulse(c, 2.8, 2.6);
      this.reverbSend = c.createGain();
      this.reverbSend.gain.value = 0.35;
      this.reverbSend.connect(reverb);
      reverb.connect(this.bus);
    } catch {
      this.reverbSend = null;
    }
    this.noise = { white: makeNoise(c, 4, 'white'), pink: makeNoise(c, 4, 'pink'), brown: makeNoise(c, 5, 'brown') };

    // Silent layers whose level is scheduled per gust; none plays all the time.
    this.layer('breeze', 'pink', 'bandpass', 900, 1.4);
    this.layer('stormA', 'pink', 'bandpass', 520, 0.9);
    this.layer('stormB', 'pink', 'bandpass', 640, 0.9);
    this.layer('howl', 'pink', 'bandpass', 480, 9);
    this.layer('buffet', 'brown', 'lowpass', 140, 0.7);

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

    // The tension of the siege: a very low, slowly beating tone (no noise).
    this.drone = c.createGain();
    this.drone.gain.value = 0;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    for (const f of [43, 43.5, 64.5]) {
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

  /** Swell a layer up and back down: attack, hold, release (then silence). */
  private gust(l: Layer, t: number, peak: number, attack: number, hold: number, release: number, f0: number, f1: number): void {
    const g = l.gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(peak, t + attack);
    g.setValueAtTime(peak, t + attack + hold);
    g.linearRampToValueAtTime(0, t + attack + hold + release);
    const fq = l.filter.frequency;
    fq.cancelScheduledValues(t);
    fq.setValueAtTime(f0, t);
    fq.linearRampToValueAtTime(f1, t + attack + hold * 0.5);
    fq.linearRampToValueAtTime(f0 * 0.9, t + attack + hold + release);
  }

  private silence(l: Layer, t: number, seconds: number): void {
    const g = l.gain.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + seconds);
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(f: FrameContext): void {
    const c = this.ctx;
    const env = f.env;
    // The rock breaking is an event: it sounds when the story crosses it.
    const crossedRock = env.dig >= 0.585 && this.lastDig < 0.585 && env.dig < 0.64 && env.diggers > 0.3;
    this.lastDig = env.dig;
    if (!c || c.state !== 'running' || !this.enabled || !this.bus) return;
    const bus = this.bus;
    const t = c.currentTime;
    const dt = f.dt;
    const cam = f.camera.position;
    const day = smoothstep(-4, 10, env.sunElevation);
    const night = 1 - smoothstep(-8, -1, env.sunElevation);
    const storm = clamp01(env.wind);
    const stormy = storm > 0.25;

    if (crossedRock) {
      const d = Math.hypot(cam.x - TRENCH_ROCK[0], cam.z - TRENCH_ROCK[1]);
      if (d < 140) this.rockBreak(1 - d / 140);
    }

    // ---- The great wind --------------------------------------------------------------
    if (stormy) {
      this.silence(this.layers.breeze, t, 1.5);
      this.stormTimer -= dt;
      if (this.stormTimer <= 0) {
        // Alternate between two layers so gusts overlap; each swells and dies away.
        const l = this.stormLayer === 0 ? this.layers.stormA : this.layers.stormB;
        this.stormLayer = 1 - this.stormLayer;
        const attack = 1.2 + Math.random() * 1.6;
        const hold = 0.6 + Math.random() * 2.2;
        const release = 1.8 + Math.random() * 2.2;
        const peak = (0.05 + 0.06 * Math.random()) * storm;
        this.gust(l, t, peak, attack, hold, release, 380 + Math.random() * 200, 700 + Math.random() * 500);
        this.gust(this.layers.howl, t, peak * 0.55, attack, hold, release, 300 + Math.random() * 120, 520 + Math.random() * 260);
        this.gust(this.layers.buffet, t, peak * 1.5, attack * 0.7, hold, release * 0.8, 110, 170);
        // Sometimes a lull before the next gust.
        this.stormTimer = attack + hold * 0.6 + (Math.random() < 0.25 ? 2.5 + Math.random() * 2 : Math.random() * 1.2);
      }
      // Cloth flapping near tents.
      const dq = Math.hypot(cam.x - QURAYSH_CAMP.center[0], cam.z - QURAYSH_CAMP.center[1]) - QURAYSH_CAMP.radius;
      const dg = Math.hypot(cam.x - GHATAFAN_CAMP.center[0], cam.z - GHATAFAN_CAMP.center[1]) - GHATAFAN_CAMP.radius;
      const nearTents = (1 - smoothstep(0, 220, Math.min(dq, dg))) * env.camps * (1 - env.withdraw) * (1 - env.collapse * 0.6);
      if (nearTents > 0.05) {
        this.flapTimer -= dt;
        if (this.flapTimer <= 0) {
          this.flapTimer = 0.25 + Math.random() * 0.9;
          this.flap(nearTents * storm);
        }
      }
    } else {
      if (this.layers.stormA.gain.gain.value > 0.001 || this.layers.howl.gain.gain.value > 0.001) {
        for (const n of ['stormA', 'stormB', 'howl', 'buffet']) this.silence(this.layers[n], t, 3);
      }
      // A light breeze in occasional gusts, silent in between.
      this.gustTimer -= dt;
      if (this.gustTimer <= 0 && t > this.gustEnd) {
        const hold = 1.5 + Math.random() * 2.5;
        const peak = 0.012 + 0.02 * storm * 4;
        this.gust(this.layers.breeze, t, peak, 2.5, hold, 4, 700 + Math.random() * 300, 1100 + Math.random() * 500);
        this.gustEnd = t + 6.5 + hold;
        this.gustTimer = 6.5 + hold + 12 + Math.random() * 18;
      }
    }

    // ---- The siege's tension: a very low tone -----------------------------------------
    if (this.drone) {
      try {
        this.drone.gain.setTargetAtTime(env.tension * 0.035 * (1 - storm * 0.5), t, 1.5);
      } catch {
        // ignore
      }
    }

    // ---- Digging ------------------------------------------------------------------
    if (env.diggers > 0.05 && env.dig < 0.995) {
      const inX = cam.x > TRENCH.x0 && cam.x < TRENCH.x1;
      const d = inX ? Math.abs(trenchDistance(cam.x, cam.z)) : 200;
      const near = (1 - smoothstep(6, 90, d)) * env.diggers;
      if (near > 0.03) {
        this.digTimer -= dt;
        while (this.digTimer <= 0) {
          this.digTimer += 0.12 + Math.random() * (0.5 - near * 0.35);
          this.digStroke(near);
        }
      }
    }

    // ---- Riders (hooves) -------------------------------------------------------------
    const ridersNear = env.probe * (1 - smoothstep(10, 120, Math.abs(trenchDistance(cam.x, cam.z) + 16)));
    if (ridersNear > 0.05) {
      this.hoofTimer -= dt;
      if (this.hoofTimer <= 0) {
        this.hoofTimer = 0.55 + Math.random() * 0.3;
        for (let i = 0; i < 4; i++) this.envNoise('brown', 'lowpass', 260, 0.8, 0.05 * ridersNear, 0.004, 0.08, bus, i * (0.09 + Math.random() * 0.03));
      }
    }

    // ---- The camps: animals and fires -----------------------------------------------------
    const dq = Math.hypot(cam.x - QURAYSH_CAMP.center[0], cam.z - QURAYSH_CAMP.center[1]);
    const dg = Math.hypot(cam.x - GHATAFAN_CAMP.center[0], cam.z - GHATAFAN_CAMP.center[1]);
    const camp = (1 - smoothstep(60, 420, Math.min(dq, dg))) * env.camps * (1 - env.withdraw);
    if (camp > 0.05) {
      this.animalTimer -= dt;
      if (this.animalTimer <= 0) {
        this.animalTimer = (stormy ? 3 : 7) + Math.random() * 9;
        if (Math.random() < 0.55) this.horse(camp);
        else this.grumble(camp);
      }
      const fireNear = (1 - smoothstep(20, 90, Math.min(dq, dg) - 40)) * env.fires * (1 - env.fireOut);
      if (fireNear > 0.05) {
        this.crackleTimer -= dt;
        while (this.crackleTimer <= 0) {
          this.crackleTimer += 0.05 + Math.random() * 0.4;
          this.envNoise('white', 'highpass', 2000 + Math.random() * 2500, 0.7, 0.012 * fireNear, 0.001, 0.02, bus);
        }
      }
    }

    // ---- Daily life near the town -------------------------------------------------------
    const dTown = Math.hypot(cam.x - SETTLEMENT.center[0], cam.z - SETTLEMENT.center[1]);
    const nearTown = 1 - smoothstep(80, 320, dTown);
    const life = env.life * nearTown * clamp01(day * 1.3) * (1 - env.shelter * 0.7);
    if (life > 0.05 && !stormy) {
      this.lifeTimer -= dt;
      if (this.lifeTimer <= 0) {
        this.lifeTimer = 1.8 + Math.random() * 4.5;
        this.dailySound(life);
      }
    }

    // ---- Birds by day, insects at night (not in the storm) ---------------------------------
    if (day > 0.6 && !stormy && env.tension < 0.6) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 3 + Math.random() * 7;
        this.chirp();
      }
    }
    this.cricketTimer -= dt;
    if (night > 0.3 && !stormy && this.cricketTimer <= 0 && this.cricketGain) {
      this.cricketTimer = 1.5 + Math.random() * 4;
      const level = 0.0035 * night;
      const len = 0.25 + Math.random() * 0.35;
      const g = this.cricketGain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0, t);
      g.linearRampToValueAtTime(level, t + 0.03);
      g.setValueAtTime(level, t + len);
      g.linearRampToValueAtTime(0, t + len + 0.05);
    }
  }

  // ---------------------------------------------------------------------------
  // Sounds
  // ---------------------------------------------------------------------------

  /** A tool biting into earth, sometimes knocking a stone aside or a basket set down. */
  private digStroke(level: number): void {
    const bus = this.bus!;
    const k = level * (0.6 + Math.random() * 0.4);
    this.envNoise('brown', 'lowpass', 380 + Math.random() * 200, 0.9, 0.06 * k, 0.003, 0.09, bus);
    this.envNoise('pink', 'bandpass', 900 + Math.random() * 600, 1.4, 0.02 * k, 0.002, 0.05, bus);
    const r = Math.random();
    if (r < 0.15) {
      const fq = 1800 + Math.random() * 1500;
      this.tone(fq, fq * 0.97, 0.008 * k, 0.001, 0.08, bus, 'triangle', 0.05);
    } else if (r < 0.22) {
      this.envNoise('pink', 'bandpass', 500, 0.8, 0.03 * k, 0.01, 0.2, bus, 0.1);
    }
  }

  /** The hard rock breaking up: a few sharp cracks and a crumble (Bukhari 4101). */
  private rockBreak(level: number): void {
    const bus = this.bus!;
    for (let i = 0; i < 3; i++) {
      this.envNoise('white', 'bandpass', 2400 + Math.random() * 1200, 1.5, 0.08 * level, 0.001, 0.06, this.reverbSend ?? bus, i * 0.18);
      this.tone(220 + Math.random() * 60, 120, 0.05 * level, 0.002, 0.15, bus, 'triangle', i * 0.18);
    }
    this.envNoise('brown', 'lowpass', 700, 0.7, 0.09 * level, 0.05, 1.4, bus, 0.55);
    this.envNoise('pink', 'bandpass', 1500, 0.8, 0.03 * level, 0.08, 1.2, bus, 0.6);
  }

  /** A burst of cloth snapping in the wind. */
  private flap(level: number): void {
    const bus = this.bus!;
    const n = 2 + Math.floor(Math.random() * 4);
    const fq = 600 + Math.random() * 700;
    let at = 0;
    for (let i = 0; i < n; i++) {
      this.envNoise('pink', 'bandpass', fq * (0.9 + Math.random() * 0.2), 1.1, 0.05 * level, 0.004, 0.05 + Math.random() * 0.04, bus, at);
      at += 0.05 + Math.random() * 0.07;
    }
  }

  /** A horse snorting or whinnying in the distance. */
  private horse(level: number): void {
    const c = this.ctx!;
    const t = c.currentTime;
    if (Math.random() < 0.6) {
      this.envNoise('pink', 'bandpass', 700, 1.2, 0.04 * level, 0.02, 0.35, this.bus!);
      return;
    }
    const o = c.createOscillator();
    o.type = 'sawtooth';
    const f0 = 620 + Math.random() * 120;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f0 * 1.35, t + 0.25);
    o.frequency.linearRampToValueAtTime(f0 * 0.8, t + 0.9);
    const vib = c.createOscillator();
    vib.frequency.value = 18;
    const vg = c.createGain();
    vg.gain.value = 25;
    vib.connect(vg);
    vg.connect(o.frequency);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1300;
    bp.Q.value = 2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.012 * level, t + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    o.connect(bp);
    bp.connect(g);
    g.connect(this.reverbSend ?? this.bus!);
    o.start(t);
    vib.start(t);
    o.stop(t + 1.1);
    vib.stop(t + 1.1);
  }

  /** A camel's low grumble. */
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
    g.gain.linearRampToValueAtTime(0.025 * level, t + 0.15);
    g.gain.linearRampToValueAtTime(0.015 * level, t + 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(f1);
    f1.connect(g);
    g.connect(this.bus!);
    o.start(t);
    o.stop(t + 1.2);
  }

  /** One distant, everyday sound: wooden knocks or a pottery clink. */
  private dailySound(level: number): void {
    const bus = this.bus!;
    const k = level * (0.5 + Math.random() * 0.5);
    if (Math.random() < 0.55) {
      const n = 2 + Math.floor(Math.random() * 4);
      const fq = 700 + Math.random() * 500;
      const gap = 0.28 + Math.random() * 0.25;
      for (let i = 0; i < n; i++) {
        this.envNoise('white', 'bandpass', fq, 4, 0.045 * k, 0.002, 0.06, bus, i * gap);
        this.tone(170 + Math.random() * 40, 120, 0.022 * k, 0.002, 0.08, bus, 'sine', i * gap);
      }
    } else {
      const n = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const fq = 1800 + Math.random() * 1400;
        this.tone(fq, fq * 0.98, 0.011 * k, 0.001, 0.12, bus, 'triangle', i * 0.18);
        this.envNoise('white', 'bandpass', fq * 1.6, 6, 0.011 * k, 0.001, 0.04, bus, i * 0.18);
      }
    }
  }

  private chirp(): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.011, 0.01, 0.09, this.bus!, 'sine', i * 0.14);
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

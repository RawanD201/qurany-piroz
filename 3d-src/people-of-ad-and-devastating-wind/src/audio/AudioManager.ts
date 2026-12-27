import { clamp01, smoothstep } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';
import { windAlong } from '../world/layout';
import { ARRIVE_WALL } from '../world/storm';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices (environmental sound only, by design).
 *
 * There is no continuous noise bed: a steady, broadband "shhh" with slow
 * swells is heard as surf. Calm scenes are mostly silent with sparse,
 * discrete sounds; the storm's wind is made of narrow, pitched voices that
 * howl and whistle with the gusts, an irregular low buffeting, sparse ticks
 * of sand, creaks and distant thuds.
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. Volumes start at zero and rise gently (never loud at first).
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

interface Voice {
  gain: GainNode;
  filter: BiquadFilterNode;
  pan: StereoPannerNode | null;
  /** Centre frequency range (Hz). */
  lo: number;
  hi: number;
  level: number;
  /** Slowly wandering position in the range (0..1). */
  pos: number;
  target: number;
  retarget: number;
}

export class AudioManager implements IAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  private reverbSend!: GainNode;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private readonly voices: Voice[] = [];
  private gustLayer: { gain: GainNode; filter: BiquadFilterNode } | null = null;
  private buffet: { gain: GainNode; filter: BiquadFilterNode; level: number } | null = null;
  private rumble: { gain: GainNode; level: number } | null = null;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.5, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 3;
  private lifeTimer = 1.5;
  private gustTimer = 7;
  private gustEnd = 0;
  private tickAcc = 0;
  private creakTimer = 4;
  private flapTimer = 0;
  private buffetTimer = 0;
  private voiceTimer = 0;
  private lastStorm = -1;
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

    const loop = (kind: NoiseKind) => {
      const src = ctx.createBufferSource();
      src.buffer = (this.noise as Record<NoiseKind, AudioBuffer>)[kind];
      src.loop = true;
      src.start(0, Math.random() * 3);
      this.sources.push(src);
      return src;
    };

    // Occasional gusts before and after the storm (silent between them).
    {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 800;
      filter.Q.value = 2.2;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      loop('pink').connect(filter).connect(gain).connect(this.ambience);
      this.gustLayer = { gain, filter };
    }
    // The storm's wind: narrow, pitched voices (howling / whistling), each wandering in pitch.
    const ranges: Array<[number, number, number]> = [
      [230, 420, -0.5],
      [380, 700, 0.45],
      [620, 1100, -0.2],
      [1100, 1900, 0.3],
    ];
    for (const [lo, hi, pan] of ranges) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = lo;
      filter.Q.value = lo < 500 ? 9 : 14;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      let p: StereoPannerNode | null = null;
      const src = loop('pink');
      if (ctx.createStereoPanner) {
        p = ctx.createStereoPanner();
        p.pan.value = pan;
        src.connect(filter).connect(gain).connect(p).connect(this.ambience);
      } else {
        src.connect(filter).connect(gain).connect(this.ambience);
      }
      this.voices.push({ gain, filter, pan: p, lo, hi, level: 0, pos: Math.random(), target: Math.random(), retarget: 0 });
    }
    // Low, irregular buffeting (very low frequencies only, modulated quickly — not a steady bed).
    {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 120;
      filter.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      loop('brown').connect(filter).connect(gain).connect(this.ambience);
      this.buffet = { gain, filter, level: 0 };
    }
    // A deep, distant rumble as the cloud approaches (tones, not noise).
    {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.effects);
      for (const f of [37, 53]) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        const wob = ctx.createOscillator();
        wob.frequency.value = 0.11 + Math.random() * 0.08;
        const wobGain = ctx.createGain();
        wobGain.gain.value = f * 0.07;
        wob.connect(wobGain).connect(o.frequency);
        o.connect(gain);
        o.start();
        wob.start();
        this.oscillators.push(o, wob);
      }
      this.rumble = { gain, level: 0 };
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
    // Fade in gently (the first sound is never loud); muting is near-instant.
    const tc = instant ? 0.01 : 0.6;
    this.master.gain.setTargetAtTime(m, t, m === 0 ? 0.04 : tc);
    this.ambience.gain.setTargetAtTime(this.volumes.ambience, t, tc);
    this.effects.gain.setTargetAtTime(this.volumes.effects, t, tc);
  }

  update(p: AudioFrameParams, dt: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const s = p.storm;
    const active = s.phase !== 'calm' && s.phase !== 'done';
    // A jump in the storm clock (chapter change): let things restart quietly.
    if (Math.abs(s.time - this.lastStorm) > 3) this.flapTimer = 0;
    this.lastStorm = s.time;

    // ---------------------------------------------------------------- the storm's wind
    const w = p.localWind;
    // Howling grows from the strong gusts before the front to the full storm behind it.
    const howl = active ? smoothstep(0.32, 0.95, w) * (0.55 + 0.45 * p.inStorm) : 0;
    const nightDeep = 1 - 0.22 * s.night;
    // Pitch and level are re-aimed ~10 times a second (each change ramps smoothly).
    this.voiceTimer -= dt;
    const retune = this.voiceTimer <= 0;
    if (retune) this.voiceTimer = 0.08 + Math.random() * 0.06;
    for (const v of this.voices) {
      if (!retune && !(howl === 0 && v.level !== 0)) continue;
      v.retarget -= 0.1;
      if (v.retarget <= 0) {
        v.target = Math.random();
        v.retarget = 0.8 + Math.random() * 2.4;
      }
      v.pos += (v.target - v.pos) * Math.min(1, 0.1 * 0.9);
      const f = (v.lo + (v.hi - v.lo) * clamp01(v.pos * 0.7 + w * 0.3)) * nightDeep;
      v.filter.frequency.setTargetAtTime(f, t, 0.25);
      const flutter = 0.65 + 0.35 * Math.random();
      const weight = v.lo >= 1100 ? 0.35 : v.lo >= 620 ? 0.7 : 1;
      const lvl = howl * 0.075 * weight * flutter * (0.6 + 0.4 * s.gust);
      if (Math.abs(lvl - v.level) > 0.001 || (lvl === 0 && v.level !== 0)) {
        v.level = lvl;
        v.gain.gain.setTargetAtTime(lvl, t, lvl > 0 ? 0.35 : 0.8);
      }
    }
    // Buffeting: irregular low pulses (new target every 60–220 ms).
    if (this.buffet) {
      this.buffetTimer -= dt;
      const base = active ? smoothstep(0.45, 1, w) * p.inStorm * (1 + 0.3 * s.night) : 0;
      if (this.buffetTimer <= 0 || (base === 0 && this.buffet.level !== 0)) {
        this.buffetTimer = 0.06 + Math.random() * 0.16;
        const lvl = base * (0.05 + 0.16 * Math.random() * Math.random());
        this.buffet.level = lvl;
        this.buffet.gain.gain.setTargetAtTime(lvl, t, 0.07);
        this.buffet.filter.frequency.setTargetAtTime(90 + 90 * Math.random(), t, 0.1);
      }
    }
    // Sand peppering walls and ground: sparse, tiny ticks (not a hiss).
    if (active && w > 0.4 && p.inStorm > 0.2) {
      this.tickAcc += dt * (8 + 34 * smoothstep(0.4, 1, w)) * p.inStorm;
      let n = 0;
      while (this.tickAcc >= 1 && n < 6) {
        this.tickAcc -= 1;
        n++;
        this.envNoise('white', 'bandpass', 3200 + Math.random() * 3800, 2.5, 0.006 + Math.random() * 0.012, 0.001, 0.006 + Math.random() * 0.01, this.effects, Math.random() * 0.03, (Math.random() - 0.5) * 1.6);
      }
    } else {
      this.tickAcc = 0;
    }
    // Wood and beams creaking under the strain.
    if (active && p.inStorm > 0.5 && w > 0.6 && p.nearTown > 0.2) {
      this.creakTimer -= dt;
      if (this.creakTimer <= 0) {
        this.creakTimer = 3 + Math.random() * 6;
        this.creak(p.nearTown);
      }
    }
    // Cloth flapping in the first stretch of the storm.
    const sinceArrival = s.time - ARRIVE_WALL;
    if (active && sinceArrival > 0 && sinceArrival < 40 && p.nearTown > 0.3 && w > 0.5) {
      this.flapTimer -= dt;
      if (this.flapTimer <= 0) {
        this.flapTimer = 1.2 + Math.random() * 3.5;
        this.flap(p.nearTown);
      }
    }
    // The distant rumble while the cloud approaches; it gives way to the wind itself.
    if (this.rumble) {
      const frontDist = Math.abs(s.front - windAlong(p.listener.x, p.listener.z));
      const lvl = active && s.phase === 'approach' ? smoothstep(2600, 300, frontDist) * 0.16 * (1 - p.inStorm) : 0;
      if (Math.abs(lvl - this.rumble.level) > 0.002 || (lvl === 0 && this.rumble.level !== 0)) {
        this.rumble.level = lvl;
        this.rumble.gain.gain.setTargetAtTime(lvl, t, 1.2);
      }
    }

    // ---------------------------------------------------------------- calm: gusts and daily life
    const calm = !active || s.phase === 'settling';
    if (!calm && t < this.gustEnd && this.gustLayer) {
      const g = this.gustLayer.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 1.5);
      this.gustEnd = t;
    }
    this.gustTimer -= dt;
    if (calm && this.gustLayer && this.gustTimer <= 0 && t > this.gustEnd) {
      const hold = 1.2 + Math.random() * 2.2;
      const peak = 0.006 + 0.008 * clamp01(w * 2);
      const g = this.gustLayer.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.5);
      g.setValueAtTime(peak, t + 2.5 + hold);
      g.linearRampToValueAtTime(0, t + 6.5 + hold);
      const f = this.gustLayer.filter.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(650 + Math.random() * 250, t);
      f.linearRampToValueAtTime(950 + Math.random() * 400, t + 2.5 + hold * 0.5);
      f.linearRampToValueAtTime(700, t + 6.5 + hold);
      this.gustEnd = t + 6.5 + hold;
      this.gustTimer = 6.5 + hold + (14 + Math.random() * 18) * (p.aftermath ? 1.4 : 1);
    }
    // Daily life in the settlement before the storm: occasional distinct sounds.
    const life = s.phase === 'calm' ? p.nearTown * clamp01(p.daylight * 1.3) : 0;
    if (life > 0.05) {
      this.lifeTimer -= dt;
      if (this.lifeTimer <= 0) {
        this.lifeTimer = 1.8 + Math.random() * 4.5;
        this.dailySound(life);
      }
    }
    // Birds: in daylight before the storm; afterwards only a rare, lone call once the dust has settled.
    const birds = s.phase === 'calm' ? (p.daylight > 0.6 ? 1 : 0) : p.aftermath && s.settle > 0.9 ? 0.25 : 0;
    if (birds > 0) {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = (2.5 + Math.random() * 6) / birds;
        this.chirp();
      }
    }

    // ---------------------------------------------------------------- footsteps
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

  /** A wooden beam or door straining: a slow, low sawtooth glide through a resonant filter. */
  private creak(near: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const len = 0.5 + Math.random() * 0.9;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    const f0 = 55 + Math.random() * 45;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.linearRampToValueAtTime(f0 * (1.25 + Math.random() * 0.4), t + len);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 380 + Math.random() * 300;
    f.Q.value = 5;
    const g = ctx.createGain();
    const peak = 0.035 * near * (0.6 + Math.random() * 0.4);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + len * 0.3);
    g.gain.linearRampToValueAtTime(peak * 0.7, t + len * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.1);
    o.connect(f).connect(g).connect(this.effects);
    o.start(t);
    o.stop(t + len + 0.2);
  }

  /** Cloth snapping in the wind: a quick run of short, low pulses. */
  private flap(near: number): void {
    const n = 3 + Math.floor(Math.random() * 6);
    const gap = 0.07 + Math.random() * 0.05;
    const pan = (Math.random() - 0.5) * 1.4;
    for (let i = 0; i < n; i++) this.envNoise('pink', 'bandpass', 280 + Math.random() * 220, 1.6, 0.03 * near, 0.003, 0.05, this.effects, i * gap, pan);
  }

  /** One distant, everyday sound: wooden knocks, a pottery clink or a tool on stone. */
  private dailySound(level: number): void {
    const pan = (Math.random() - 0.5) * 1.4;
    const k = level * (0.5 + Math.random() * 0.5);
    const r = Math.random();
    if (r < 0.45) {
      const n = 2 + Math.floor(Math.random() * 4);
      const f = 700 + Math.random() * 500;
      const gap = 0.28 + Math.random() * 0.25;
      for (let i = 0; i < n; i++) {
        this.envNoise('white', 'bandpass', f, 4, 0.05 * k, 0.002, 0.06, this.ambience, i * gap, pan);
        this.tone(170 + Math.random() * 40, 120, 0.025 * k, 0.002, 0.08, this.ambience, 'sine', i * gap);
      }
    } else if (r < 0.75) {
      const n = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const f = 1800 + Math.random() * 1400;
        this.tone(f, f * 0.98, 0.012 * k, 0.001, 0.12, this.ambience, 'triangle', i * 0.18);
        this.envNoise('white', 'bandpass', f * 1.6, 6, 0.012 * k, 0.001, 0.04, this.ambience, i * 0.18, pan);
      }
    } else {
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.envNoise('white', 'bandpass', 2600 + Math.random() * 800, 3, 0.03 * k, 0.001, 0.035, this.ambience, i * (0.42 + Math.random() * 0.1), pan);
    }
  }

  private chirp(): void {
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.012, 0.01, 0.09, this.ambience, 'sine', i * 0.14);
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    if (surface === 'sand') {
      this.envNoise('pink', 'bandpass', 520, 0.8, 0.045 * k, 0.012, 0.12, this.effects);
      this.envNoise('white', 'highpass', 3500, 0.7, 0.008 * k, 0.01, 0.08, this.effects);
    } else if (surface === 'stone') {
      this.envNoise('white', 'bandpass', 1700, 1.6, 0.045 * k, 0.002, 0.05, this.effects);
    } else if (surface === 'street') {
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

  collapse(distance: number, pan: number, size: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const k = Math.min(1, 0.5 + size / 20) / (1 + distance / 70);
    if (k < 0.03) return;
    // Sound takes time to travel (about 343 m/s). Low thuds and a short rattle of falling brick.
    const delay = Math.min(3, distance / 343);
    this.tone(80 + 30 * k, 34, 0.24 * k, 0.006, 0.5 + size * 0.02, this.effects, 'sine', delay);
    this.envNoise('brown', 'lowpass', 160 + 220 * k, 0.8, 0.34 * k, 0.01, 0.5, this.effects, delay, pan);
    if (k > 0.25) {
      for (let i = 0; i < 5; i++) this.envNoise('pink', 'bandpass', 700 + Math.random() * 900, 1.4, 0.03 * k, 0.003, 0.06, this.effects, delay + 0.15 + i * (0.06 + Math.random() * 0.08), pan);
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

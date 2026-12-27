/**
 * Optional, quiet, fully procedural Web Audio — no audio files, no music, no
 * voices and no recitation.
 *
 * There is no continuous noise bed (it reads as surf and tires the ear), only
 * sparse, discrete sounds with silence between them: small birds in the morning,
 * pigeons over the roofs by day, crickets and a distant owl at night, and a rare
 * soft gust that fades in and out.
 *
 * AudioContext may be missing, locked until a gesture, or interrupted (iOS):
 * public methods never throw.
 */
import type { FrameContext } from '../core/types';
import { clamp01, smoothstep } from '../core/math';
import { terrainHeight } from '../world/terrainHeight';

export type AudioState = 'locked' | 'running' | 'suspended' | 'unavailable';

type Ctor = typeof AudioContext;

/** Brown noise (for the rare gusts only). */
function makeNoise(ctx: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.2;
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

export class AudioEngine {
  state: AudioState = 'locked';

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private reverb: GainNode | null = null;
  private brown: AudioBuffer | null = null;
  private enabled = true;
  private volume = 0.5;
  private suspendedByApp = false;

  private cricketTimer = 1.5;
  private owlTimer = 12;
  private gustTimer = 9;
  private birdTimer = 3;
  private cooTimer = 5;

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
    if ((c.state as string) === 'running') this.state = 'running';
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
      this.master.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.2);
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

  private build(): void {
    const c = this.ctx!;
    this.master = c.createGain();
    this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.bus = c.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(comp);
    comp.connect(this.master);
    this.master.connect(c.destination);
    const conv = c.createConvolver();
    conv.buffer = makeImpulse(c, 3.2, 2.6);
    this.reverb = c.createGain();
    this.reverb.gain.value = 0.35;
    this.reverb.connect(conv);
    conv.connect(this.bus);
    this.brown = makeNoise(c, 4);
    this.applyMaster();
  }

  /** Per-frame update: what is heard goes by the hour and the height above the ground. */
  update({ dt, camera, sky }: FrameContext): void {
    if (!this.ctx || this.state !== 'running' || !this.enabled) return;
    const at = camera.position;
    const low = 1 - smoothstep(40, 170, at.y - terrainHeight(at.x, at.z));
    const { day, hour } = sky;
    const night = 1 - day;
    this.cricketTimer -= dt * low * night * 0.5;
    if (this.cricketTimer <= 0) {
      this.cricketTimer = 1.2 + Math.random() * 3.5;
      this.trill(0.011 + 0.011 * Math.random());
    }
    this.owlTimer -= dt * night * 0.6;
    if (this.owlTimer <= 0) {
      this.owlTimer = 26 + Math.random() * 34;
      this.owl(0.024 * (0.5 + 0.5 * low));
    }
    this.gustTimer -= dt;
    if (this.gustTimer <= 0) {
      this.gustTimer = 18 + Math.random() * 20;
      this.gust(0.016 + 0.014 * (1 - low));
    }
    // Small birds are loudest just after sunrise and silent in the heat.
    const morning = day * (0.12 + 0.88 * (1 - smoothstep(8, 11, hour)) + 0.4 * smoothstep(15.5, 17.5, hour));
    this.birdTimer -= dt * low * morning;
    if (this.birdTimer <= 0) {
      this.birdTimer = 2.2 + Math.random() * 5;
      this.chirp(0.014);
    }
    this.cooTimer -= dt * low * day * 0.7;
    if (this.cooTimer <= 0) {
      this.cooTimer = 7 + Math.random() * 12;
      this.coo(0.02);
    }
  }

  /** The heavy wooden door on its pivots: it groans as it swings; closed, it strikes its frame. */
  door(opening: boolean): void {
    const c = this.ctx;
    if (!c || !this.bus || !this.reverb || !this.brown || this.state !== 'running') return;
    const t = c.currentTime + 0.02;
    const out = c.createGain();
    out.gain.value = 0.5;
    out.connect(this.bus);
    out.connect(this.reverb);
    const len = opening ? 1.5 : 1.15;
    // Wood sticking and slipping on wood: a rough, wandering tone in two resonances.
    const n = 48;
    const pitch = new Float32Array(n);
    const force = new Float32Array(n);
    let wander = 0;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      wander = wander * 0.7 + (Math.random() - 0.5) * 26;
      pitch[i] = Math.max(38, (opening ? 74 + 46 * u : 112 - 40 * u) + wander);
      force[i] = 0.95 * Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 0.6 * (0.35 + 0.65 * Math.random());
    }
    force[0] = force[n - 1] = 0;
    const saw = c.createOscillator();
    saw.type = 'sawtooth';
    saw.frequency.setValueCurveAtTime(pitch, t, len);
    const g = c.createGain();
    g.gain.setValueCurveAtTime(force, t, len);
    for (const [f, q, level] of [[520, 5, 1], [1280, 7, 0.55]] as const) {
      const b = c.createBiquadFilter();
      b.type = 'bandpass';
      b.frequency.value = f;
      b.Q.value = q;
      const l = c.createGain();
      l.gain.value = level;
      saw.connect(b).connect(l).connect(g);
    }
    g.connect(out);
    saw.start(t);
    saw.stop(t + len);
    // The bolt drawn back at the start, or the leaf striking the frame at the end.
    const knocks: ReadonlyArray<readonly [at: number, pitch: number, level: number, length: number]> = opening ? [[0, 420, 0.5, 0.05]] : [[len, 95, 1.5, 0.24], [len + 0.16, 380, 0.4, 0.05]];
    for (const [at, f, level, length] of knocks) {
      const s = c.createBufferSource();
      s.buffer = this.brown;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = f * 2.4;
      const k = c.createGain();
      k.gain.setValueAtTime(0, t + at);
      k.gain.linearRampToValueAtTime(level, t + at + 0.004);
      k.gain.exponentialRampToValueAtTime(0.001, t + at + length);
      s.connect(lp).connect(k).connect(out);
      s.start(t + at, Math.random() * 2, length + 0.05);
      const body = c.createOscillator();
      body.frequency.setValueAtTime(f, t + at);
      body.frequency.exponentialRampToValueAtTime(f * 0.7, t + at + length);
      const b = c.createGain();
      b.gain.setValueAtTime(0, t + at);
      b.gain.linearRampToValueAtTime(level * 0.35, t + at + 0.004);
      b.gain.exponentialRampToValueAtTime(0.001, t + at + length);
      body.connect(b).connect(out);
      body.start(t + at);
      body.stop(t + at + length + 0.05);
    }
  }

  /** A pigeon: a low, rolling double call. */
  private coo(level: number): void {
    const c = this.ctx;
    if (!c || !this.bus || !this.reverb) return;
    const t = c.currentTime;
    const pan = c.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(this.bus);
    pan.connect(this.reverb);
    const f = 330 + Math.random() * 60;
    for (const [at, len, up] of [[0, 0.24, 1], [0.32, 0.62, 1.12], [1.08, 0.4, 0.96]] as const) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f * up * 0.94, t + at);
      o.frequency.linearRampToValueAtTime(f * up, t + at + len * 0.4);
      o.frequency.linearRampToValueAtTime(f * up * 0.92, t + at + len);
      const roll = c.createOscillator();
      roll.frequency.value = 21 + Math.random() * 4;
      const depth = c.createGain();
      depth.gain.value = level * 0.32;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(level, t + at + 0.07);
      g.gain.linearRampToValueAtTime(0, t + at + len);
      const gate = c.createGain();
      gate.gain.setValueAtTime(0, t + at);
      gate.gain.linearRampToValueAtTime(1, t + at + 0.07);
      gate.gain.linearRampToValueAtTime(0, t + at + len);
      roll.connect(depth);
      depth.connect(g.gain);
      o.connect(g);
      g.connect(gate);
      gate.connect(pan);
      o.start(t + at);
      roll.start(t + at);
      o.stop(t + at + len + 0.05);
      roll.stop(t + at + len + 0.05);
    }
  }

  /** A cricket trill: a few quick pulses of a high tone. */
  private trill(level: number): void {
    const c = this.ctx;
    if (!c || !this.bus) return;
    const t = c.currentTime;
    const f = 4100 + Math.random() * 900;
    const pulses = 4 + Math.floor(Math.random() * 6);
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    const g = c.createGain();
    g.gain.value = 0;
    for (let i = 0; i < pulses; i++) {
      const s = t + i * 0.055;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(level, s + 0.012);
      g.gain.linearRampToValueAtTime(0, s + 0.04);
    }
    const pan = c.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    o.connect(g);
    g.connect(pan);
    pan.connect(this.bus);
    o.start(t);
    o.stop(t + pulses * 0.055 + 0.1);
  }

  /** Two soft, low hoots. */
  private owl(level: number): void {
    const c = this.ctx;
    if (!c || !this.bus || !this.reverb) return;
    const t = c.currentTime;
    const pan = c.createStereoPanner();
    pan.pan.value = Math.random() * 1.4 - 0.7;
    pan.connect(this.bus);
    pan.connect(this.reverb);
    for (const [delay, f0, len] of [[0, 395, 0.32], [0.55, 380, 0.6]] as const) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f0, t + delay);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.93, t + delay + len);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t + delay);
      g.gain.linearRampToValueAtTime(level, t + delay + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + delay + len);
      o.connect(g);
      g.connect(pan);
      o.start(t + delay);
      o.stop(t + delay + len + 0.05);
    }
  }

  /** A soft gust: band-limited noise that swells and fades over a few seconds. */
  private gust(level: number): void {
    const c = this.ctx;
    if (!c || !this.bus || !this.brown) return;
    const t = c.currentTime;
    const dur = 3.5 + Math.random() * 3;
    const src = c.createBufferSource();
    src.buffer = this.brown;
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(260 + Math.random() * 120, t);
    f.frequency.linearRampToValueAtTime(420 + Math.random() * 160, t + dur * 0.5);
    f.frequency.linearRampToValueAtTime(240, t + dur);
    f.Q.value = 0.7;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + dur * 0.45);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.bus);
    src.start(t, Math.random() * 3);
    src.stop(t + dur + 0.1);
  }

  /** A small bird's chirp. */
  private chirp(level: number): void {
    const c = this.ctx;
    if (!c || !this.bus) return;
    const t = c.currentTime;
    const n = 1 + Math.floor(Math.random() * 3);
    const pan = c.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(this.bus);
    for (let i = 0; i < n; i++) {
      const s = t + i * (0.12 + Math.random() * 0.08);
      const o = c.createOscillator();
      o.type = 'sine';
      const f0 = 2600 + Math.random() * 1600;
      o.frequency.setValueAtTime(f0, s);
      o.frequency.exponentialRampToValueAtTime(f0 * (1.2 + Math.random() * 0.4), s + 0.07);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, s);
      g.gain.linearRampToValueAtTime(level, s + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09);
      o.connect(g);
      g.connect(pan);
      o.start(s);
      o.stop(s + 0.12);
    }
  }

  dispose(): void {
    try {
      void this.ctx?.close();
    } catch {
      // ignore
    }
    this.ctx = null;
    this.state = 'unavailable';
  }
}

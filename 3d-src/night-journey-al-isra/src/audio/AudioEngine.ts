/**
 * Optional, quiet, fully procedural Web Audio — no audio files, no music, no
 * voices and no recitation.
 *
 * There is no continuous noise bed (it reads as surf and tires the ear). The
 * night is mostly silence with sparse, discrete sounds: short cricket trills
 * near the ground, a distant owl over the hills of Jerusalem, a rare soft gust
 * that fades in and out, and a few birds as dawn comes to Makkah. The light's
 * appearances, departure, arrival and rising are marked only by a very soft,
 * low tonal swell.
 *
 * AudioContext may be missing, locked until a gesture, or interrupted (iOS):
 * public methods never throw.
 */
import type { FrameContext } from '../core/types';
import { clamp01, smoothstep } from '../core/math';
import { JERUSALEM, OVERLOOK } from '../world/layout';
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
  private prevVisible = 0;
  private prevPath = 0;
  private prevAscend = 0;
  private swellCooldown = 0;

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

  /**
   * Per-frame update. `dawn` is 0..1 first light.
   */
  update(f: FrameContext, dawn: number): void {
    const c = this.ctx;
    if (!c || this.state !== 'running' || !this.enabled) {
      this.prevVisible = f.light.visible;
      this.prevPath = f.env.lightPath;
      this.prevAscend = f.env.ascend;
      return;
    }
    const dt = f.dt;
    const cam = f.camera.position;
    const ground = terrainHeight(cam.x, cam.z);
    const low = 1 - smoothstep(40, 160, cam.y - ground);
    const nearJ = 1 - smoothstep(1500, 3500, Math.hypot(cam.x - JERUSALEM.x, cam.z - JERUSALEM.z));
    const nearM = 1 - smoothstep(1200, 3000, Math.hypot(cam.x, cam.z));
    const nearO = 1 - smoothstep(600, 1500, Math.hypot(cam.x - OVERLOOK.x, cam.z - OVERLOOK.z));
    const night = 1 - dawn;

    // Crickets: short trills near the ground, more around Jerusalem's groves.
    const cricketRate = low * night * (0.25 + 0.5 * nearJ + 0.2 * nearM + 0.15 * nearO);
    this.cricketTimer -= dt * cricketRate;
    if (this.cricketTimer <= 0) {
      this.cricketTimer = 1.2 + Math.random() * 3.5;
      this.trill(0.012 + 0.012 * Math.random());
    }
    // A distant owl over the hills of Jerusalem.
    this.owlTimer -= dt * nearJ * night;
    if (this.owlTimer <= 0) {
      this.owlTimer = 24 + Math.random() * 30;
      this.owl(0.03 * (0.6 + 0.4 * low));
    }
    // Rare, soft gusts that fade in and out.
    this.gustTimer -= dt;
    if (this.gustTimer <= 0) {
      this.gustTimer = 16 + Math.random() * 18;
      this.gust(0.018 + 0.012 * (1 - low));
    }
    // Birds at dawn.
    this.birdTimer -= dt * smoothstep(0.25, 0.7, dawn) * low;
    if (this.birdTimer <= 0) {
      this.birdTimer = 2.5 + Math.random() * 5;
      this.chirp(0.016);
    }

    // The light: soft swells when it appears, departs, arrives and rises.
    this.swellCooldown = Math.max(0, this.swellCooldown - dt);
    const L = f.light;
    const d = L.position.distanceTo(cam);
    const audible = 1 - smoothstep(300, 4000, d);
    const appeared = this.prevVisible < 0.5 && L.visible >= 0.5;
    const departed = this.prevPath < 0.0005 && f.env.lightPath >= 0.0005 && f.env.trailAnchor < 0.5;
    const arrived = this.prevPath < 0.999 && f.env.lightPath >= 0.999 && f.env.trailAnchor < 0.5;
    const rising = this.prevAscend < 0.02 && f.env.ascend >= 0.02;
    if (this.swellCooldown <= 0 && audible > 0.05) {
      if (appeared) this.swell(110, 110, 7, 0.05 * audible);
      else if (departed || rising) this.swell(98, 147, 8, 0.05 * audible);
      else if (arrived) this.swell(147, 110, 8, 0.045 * audible);
      if (appeared || departed || rising || arrived) this.swellCooldown = 4;
    }
    this.prevVisible = L.visible;
    this.prevPath = f.env.lightPath;
    this.prevAscend = f.env.ascend;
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

  /** A very soft, low tonal swell (fundamental with a quiet octave), into the reverb. */
  private swell(from: number, to: number, dur: number, level: number): void {
    const c = this.ctx;
    if (!c || !this.bus || !this.reverb) return;
    const t = c.currentTime;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(this.bus);
    g.connect(this.reverb);
    for (const [mult, amp] of [[1, 1], [2, 0.25]] as const) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(from * mult, t);
      o.frequency.exponentialRampToValueAtTime(to * mult, t + dur);
      const a = c.createGain();
      a.gain.value = amp;
      o.connect(a);
      a.connect(g);
      o.start(t);
      o.stop(t + dur + 0.1);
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

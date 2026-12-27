/**
 * Fully procedural Web Audio soundscape — no audio files, so no licensing
 * questions. Continuous layers (wind, rain, swell, river, crowd murmur) are
 * filtered noise; events (birdsong, construction knocks, hull creaks, thunder)
 * are short synthesised voices scheduled on the audio clock.
 *
 * Resilient by design: AudioContext may be missing, blocked until a user
 * gesture, or interrupted (iOS). Public methods never throw.
 */
import type { FrameContext } from '../core/types';
import type { LightningEvent } from '../env/Atmosphere';
import { clamp01, distToSegment, mulberry32, smoothstep } from '../core/math';
import { ARK_SITE, RIVER, SETTLEMENT } from '../world/layout';

export type AudioState = 'locked' | 'running' | 'suspended' | 'unavailable';

interface NoiseLayer {
  src: AudioBufferSourceNode;
  filter: BiquadFilterNode;
  filter2?: BiquadFilterNode;
  gain: GainNode;
}

type Ctor = typeof AudioContext;

function riverDistance(x: number, z: number): number {
  const p = RIVER.points;
  let best = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const d = distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

export class AudioEngine {
  state: AudioState = 'locked';

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private wind: NoiseLayer | null = null;
  private rain: NoiseLayer | null = null;
  private surf: NoiseLayer | null = null;
  private river: NoiseLayer | null = null;
  private murmur: NoiseLayer | null = null;
  private roar: NoiseLayer | null = null;
  private enabled = true;
  private volume = 0.8;
  private suspendedByApp = false;
  private updateTimer = 0;
  private nextBird = 0;
  private nextKnock = 0;
  private nextCreak = 0;
  private gust = 0;
  private gustTarget = 0;
  private readonly rand = mulberry32(4711);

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
    else this.state = 'locked'; // suspended or 'interrupted' (iOS) — needs a gesture
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    this.applyMaster();
  }

  /** 0..1 master volume. */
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

  // ---------------------------------------------------------------------------
  // Graph
  // ---------------------------------------------------------------------------

  private build(): void {
    const c = this.ctx!;
    this.master = c.createGain();
    this.master.gain.value = 0;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.01;
    comp.release.value = 0.4;
    this.bus = c.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(comp);
    comp.connect(this.master);
    this.master.connect(c.destination);

    // Two seconds of white noise, shared by every noise layer.
    const len = c.sampleRate * 2;
    this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.wind = this.layer('bandpass', 500, 0.6, 'lowpass', 1400);
    this.rain = this.layer('highpass', 900, 0.5, 'lowpass', 7000);
    this.surf = this.layer('lowpass', 420, 0.7);
    this.river = this.layer('bandpass', 1500, 0.4, 'highpass', 400);
    this.murmur = this.layer('bandpass', 520, 1.4, 'lowpass', 1200);
    this.roar = this.layer('lowpass', 180, 0.9);
    this.applyMaster();
  }

  private layer(type: BiquadFilterType, freq: number, q: number, type2?: BiquadFilterType, freq2?: number): NoiseLayer {
    const c = this.ctx!;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    // Different start offsets so layers don't correlate.
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = c.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    let last: AudioNode = filter;
    let filter2: BiquadFilterNode | undefined;
    if (type2) {
      filter2 = c.createBiquadFilter();
      filter2.type = type2;
      filter2.frequency.value = freq2 ?? 1000;
      filter.connect(filter2);
      last = filter2;
    }
    last.connect(gain);
    gain.connect(this.bus!);
    src.start(0, this.rand() * 1.9);
    return { src, filter, filter2, gain };
  }

  private set(param: AudioParam, value: number, tc = 0.35): void {
    try {
      param.setTargetAtTime(value, this.ctx!.currentTime, tc);
    } catch {
      // ignore
    }
  }

  // ---------------------------------------------------------------------------
  // Per frame
  // ---------------------------------------------------------------------------

  update(f: FrameContext): void {
    const c = this.ctx;
    if (!c || c.state !== 'running' || !this.enabled) return;
    this.updateTimer -= f.dt;
    if (this.updateTimer > 0) return;
    this.updateTimer = 0.1;

    const env = f.env;
    const cam = f.camera.position;
    const inside = f.viewer.inHold;
    const storm = env.storm;
    const now = c.currentTime;

    // Wind with gusts.
    if (this.rand() < 0.08) this.gustTarget = this.rand();
    this.gust += (this.gustTarget - this.gust) * 0.1;
    const windAmt = (0.035 + storm * 0.3) * (0.65 + this.gust * 0.6) * (inside ? 0.35 : 1);
    this.set(this.wind!.gain.gain, windAmt, 0.6);
    this.set(this.wind!.filter.frequency, 380 + storm * 500 + this.gust * 300, 0.6);

    // Rain (muffled on the roof when inside the ark).
    const rainAmt = env.rain * (inside ? 0.28 : 0.42);
    this.set(this.rain!.gain.gain, rainAmt, 0.5);
    if (this.rain!.filter2) this.set(this.rain!.filter2.frequency, inside ? 900 : 7000, 0.4);

    // Swell and surf: louder near the water surface; slow rise and fall.
    const height = cam.y - env.waterLevel;
    const near = 1 - smoothstep(4, 60, height);
    const swell = 0.5 + 0.5 * Math.sin(f.time * 0.66);
    const surfAmt = (0.04 + env.waves * 0.32) * near * (0.6 + swell * 0.4) * (env.waterLevel > 2 ? 1 : 0.2) * (inside ? 0.5 : 1);
    this.set(this.surf!.gain.gain, surfAmt, 0.5);
    this.set(this.surf!.filter.frequency, 260 + env.waves * 420 + swell * 120, 0.5);

    // The river before the flood.
    const dr = riverDistance(cam.x, cam.z);
    const riverAmt = (1 - smoothstep(15, 140, dr)) * (1 - smoothstep(2, 4, env.waterLevel)) * 0.07 * (1 - storm * 0.6);
    this.set(this.river!.gain.gain, riverAmt, 0.6);

    // Murmur of people in the settlement.
    const dp = Math.hypot(cam.x - SETTLEMENT.center[0], cam.z - SETTLEMENT.center[1]);
    const murmurAmt = env.crowd * (1 - smoothstep(25, 160, dp)) * 0.05 * (1 - storm * 0.5);
    this.set(this.murmur!.gain.gain, murmurAmt, 0.8);
    this.set(this.murmur!.filter.frequency, 420 + Math.sin(f.time * 2.3) * 90 + Math.sin(f.time * 3.7) * 60, 0.08);

    // The great wave's deep roar.
    const roarAmt = smoothstep(0.08, 0.35, env.bigWave) * (1 - smoothstep(0.75, 0.98, env.bigWave)) * 0.55;
    this.set(this.roar!.gain.gain, roarAmt, 0.4);

    // ---- Events
    // Birdsong: calm daylight, away from the storm.
    const calm = (1 - smoothstep(0.2, 0.5, storm)) * smoothstep(-2, 10, env.sunElevation) * (inside ? 0 : 1);
    if (calm > 0.05 && now > this.nextBird) {
      this.bird(calm);
      this.nextBird = now + 0.6 + this.rand() * (4.5 / calm);
    }
    // Construction knocks near the site.
    const ds = Math.hypot(cam.x - ARK_SITE.center[0], cam.z - ARK_SITE.center[1]);
    const work = env.work * (1 - smoothstep(60, 320, ds));
    if (work > 0.03 && now > this.nextKnock) {
      this.knock(work);
      this.nextKnock = now + 0.28 + this.rand() * 1.1;
    }
    // Creaking timbers when aboard the floating ark.
    if (f.viewer.onArk && f.ark.floating && now > this.nextCreak) {
      this.creak(0.3 + env.waves * 0.7, inside);
      this.nextCreak = now + 2.5 + this.rand() * (7 - env.waves * 4);
    }
  }

  /** A lightning flash happened; schedule thunder after a distance-based delay. */
  lightning(e: LightningEvent): void {
    const c = this.ctx;
    if (!c || c.state !== 'running' || !this.enabled || !this.noise) return;
    try {
      const delay = 0.25 + e.distance * 5.5;
      const t0 = c.currentTime + delay;
      const dur = 2.5 + e.distance * 2.5;
      const src = c.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(e.distance < 0.4 ? 900 : 320, t0);
      lp.frequency.exponentialRampToValueAtTime(90, t0 + dur);
      const g = c.createGain();
      const peak = Math.min(0.9, e.intensity * (1.15 - e.distance * 0.6));
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + (e.distance < 0.4 ? 0.04 : 0.35));
      // Rolling rumble.
      for (let k = 1; k < 5; k++) g.gain.linearRampToValueAtTime(peak * (0.45 + this.rand() * 0.4) * (1 - k / 6), t0 + (dur * k) / 5);
      g.gain.linearRampToValueAtTime(0, t0 + dur);
      src.connect(lp);
      lp.connect(g);
      g.connect(this.bus!);
      src.start(t0, this.rand());
      src.stop(t0 + dur + 0.1);
      src.onended = () => {
        src.disconnect();
        lp.disconnect();
        g.disconnect();
      };
    } catch {
      // ignore
    }
  }

  private bird(level: number): void {
    const c = this.ctx!;
    try {
      const t0 = c.currentTime + 0.02;
      const notes = 2 + Math.floor(this.rand() * 4);
      const base = 2200 + this.rand() * 1800;
      const osc = c.createOscillator();
      osc.type = 'sine';
      const g = c.createGain();
      g.gain.setValueAtTime(0, t0);
      let t = t0;
      for (let i = 0; i < notes; i++) {
        const len = 0.06 + this.rand() * 0.09;
        const f0 = base * (0.85 + this.rand() * 0.3);
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * (this.rand() < 0.5 ? 1.35 : 0.75), t + len);
        g.gain.linearRampToValueAtTime(0.03 * level, t + 0.01);
        g.gain.linearRampToValueAtTime(0, t + len);
        t += len + 0.03 + this.rand() * 0.05;
      }
      let out: AudioNode = g;
      const panner = c.createStereoPanner?.();
      if (panner) {
        panner.pan.value = this.rand() * 1.6 - 0.8;
        g.connect(panner);
        out = panner;
      }
      osc.connect(g);
      out.connect(this.bus!);
      osc.start(t0);
      osc.stop(t + 0.05);
      osc.onended = () => {
        osc.disconnect();
        g.disconnect();
        panner?.disconnect();
      };
    } catch {
      // ignore
    }
  }

  private knock(level: number): void {
    const c = this.ctx!;
    try {
      const t0 = c.currentTime + 0.01;
      // Wooden mallet on timber: a damped low tone plus a short click.
      const osc = c.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170 + this.rand() * 90, t0);
      osc.frequency.exponentialRampToValueAtTime(90, t0 + 0.12);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.16 * level, t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      const src = c.createBufferSource();
      src.buffer = this.noise;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100 + this.rand() * 500;
      bp.Q.value = 2;
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.09 * level, t0);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05);
      osc.connect(g);
      src.connect(bp);
      bp.connect(g2);
      g.connect(this.bus!);
      g2.connect(this.bus!);
      osc.start(t0);
      osc.stop(t0 + 0.2);
      src.start(t0, this.rand());
      src.stop(t0 + 0.06);
      osc.onended = () => {
        osc.disconnect();
        g.disconnect();
        src.disconnect();
        bp.disconnect();
        g2.disconnect();
      };
    } catch {
      // ignore
    }
  }

  private creak(level: number, inside: boolean): void {
    const c = this.ctx!;
    try {
      const t0 = c.currentTime + 0.02;
      const dur = 0.5 + this.rand() * 0.7;
      const osc = c.createOscillator();
      osc.type = 'sawtooth';
      const f0 = 70 + this.rand() * 60;
      osc.frequency.setValueAtTime(f0, t0);
      osc.frequency.linearRampToValueAtTime(f0 * (0.75 + this.rand() * 0.2), t0 + dur);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 700 + this.rand() * 500;
      bp.Q.value = 6;
      const g = c.createGain();
      const peak = 0.05 * level * (inside ? 1.4 : 0.8);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + dur * 0.3);
      g.gain.linearRampToValueAtTime(0, t0 + dur);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.bus!);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
      osc.onended = () => {
        osc.disconnect();
        bp.disconnect();
        g.disconnect();
      };
    } catch {
      // ignore
    }
  }

  /** Pause all sound (experience paused / tab hidden). */
  suspend(): void {
    this.suspendedByApp = true;
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().then(() => this.syncState(), () => undefined);
    }
  }

  /** Resume after suspend() (only if enabled and unlocked). */
  resume(): void {
    this.suspendedByApp = false;
    if (this.ctx && this.ctx.state !== 'running') {
      this.ctx.resume().then(() => this.syncState(), () => this.syncState());
    }
  }

  dispose(): void {
    const c = this.ctx;
    this.ctx = null;
    if (!c) return;
    try {
      for (const l of [this.wind, this.rain, this.surf, this.river, this.murmur, this.roar]) {
        if (!l) continue;
        l.src.stop();
        l.src.disconnect();
      }
      void c.close();
    } catch {
      // ignore
    }
  }
}

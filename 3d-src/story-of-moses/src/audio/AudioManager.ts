import { SceneSounds } from './SceneSounds';
import { type WaterStory, renderWaters } from './waters';
import { clamp01 } from '../core/math';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices. (Natural sound only, by design.)
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may "interrupt" the context (calls, Siri); resume() and
 * the visibility handling in the App bring it back.
 */

type Ctx = AudioContext;

function makeNoise(ctx: Ctx, seconds: number, kind: 'white' | 'pink' | 'brown'): AudioBuffer {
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
    // Crossfade the loop seam.
    const fade = Math.min(2048, Math.floor(len / 8));
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      d[len - fade + i] = d[len - fade + i] * (1 - k) + d[i] * k;
    }
  }
  return buf;
}

function makeImpulse(ctx: Ctx, seconds: number, decay: number): AudioBuffer {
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
  src: AudioBufferSourceNode;
  level: number;
}

export class AudioManager implements IAudio {
  private ctx: Ctx | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private noise: Record<'white' | 'pink' | 'brown', AudioBuffer> | null = null;
  private layers: Record<string, Layer> = {};
  private scene: SceneSounds | null = null;
  private roarPan!: { left: StereoPannerNode; right: StereoPannerNode; leftGain: GainNode; rightGain: GainNode };
  private swarmOsc: OscillatorNode[] = [];
  private swarmGain!: GainNode;
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.8, effects: 0.9, muted: false };
  private stepTimer = 0;
  private crackleTimer = 0;
  private marchPhase = 0;
  private readonly stories: Partial<Record<WaterStory, AudioBuffer>> = {};
  private story: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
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
      this.ctx = new AC({ latencyHint: 'playback' });
      this.build();
      window.addEventListener('touchend', this.onGesture, { passive: true });
      window.addEventListener('click', this.onGesture);
      window.addEventListener('keydown', this.onGesture);
    }
    this.suspended = false;
    if (this.ctx.state !== 'running') {
      try {
        await this.ctx.resume();
      } catch {
        /* will retry on the next gesture */
      }
    }
  }

  private build(): void {
    const ctx = this.ctx as Ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);
    this.ambience = ctx.createGain();
    this.effects = ctx.createGain();
    this.ambience.connect(this.master);
    this.effects.connect(this.master);
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = makeImpulse(ctx, 3.2, 2.6);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.35;
    this.reverbSend.connect(this.reverb).connect(this.effects);
    this.noise = { white: makeNoise(ctx, 4, 'white'), pink: makeNoise(ctx, 4, 'pink'), brown: makeNoise(ctx, 5, 'brown') };

    const layer = (name: string, kind: 'white' | 'pink' | 'brown', type: BiquadFilterType, freq: number, q = 0.7, dest: AudioNode = this.ambience): Layer => {
      const src = ctx.createBufferSource();
      src.buffer = (this.noise as Record<string, AudioBuffer>)[kind];
      src.loop = true;
      src.loopStart = Math.random();
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(dest);
      src.start(0, Math.random() * 3);
      const l = { gain, filter, src, level: 0 };
      this.layers[name] = l;
      return l;
    };
    layer('wind', 'pink', 'bandpass', 520, 0.6);
    layer('windHigh', 'white', 'bandpass', 2400, 1.2);
    layer('sea', 'brown', 'lowpass', 420, 0.5);
    layer('surf', 'pink', 'lowpass', 1200, 0.5);
    layer('rain', 'white', 'highpass', 2500, 0.4);
    layer('fire', 'pink', 'bandpass', 900, 0.8);
    layer('march', 'brown', 'lowpass', 160, 0.7);
    layer('turbulence', 'brown', 'lowpass', 300, 0.6);

    // Roar of the water walls, panned left/right.
    const left = ctx.createStereoPanner();
    const right = ctx.createStereoPanner();
    left.pan.value = -0.75;
    right.pan.value = 0.75;
    const leftGain = ctx.createGain();
    const rightGain = ctx.createGain();
    leftGain.gain.value = 0;
    rightGain.gain.value = 0;
    for (const [pan, g] of [[left, leftGain], [right, rightGain]] as const) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise.brown;
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 700;
      const hiss = ctx.createBufferSource();
      hiss.buffer = this.noise.pink;
      hiss.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1800;
      bp.Q.value = 0.5;
      const hissGain = ctx.createGain();
      hissGain.gain.value = 0.35;
      src.connect(lp).connect(g);
      hiss.connect(bp).connect(hissGain).connect(g);
      g.connect(pan).connect(this.ambience);
      src.start(0, Math.random() * 4);
      hiss.start(0, Math.random() * 3);
    }
    this.roarPan = { left, right, leftGain, rightGain };

    // Swarm: a dense, distant hum of many detuned buzzing sources (no tonal music).
    this.swarmGain = ctx.createGain();
    this.swarmGain.gain.value = 0;
    const swarmFilter = ctx.createBiquadFilter();
    swarmFilter.type = 'bandpass';
    swarmFilter.frequency.value = 420;
    swarmFilter.Q.value = 1.4;
    this.swarmGain.connect(swarmFilter).connect(this.ambience);
    for (let i = 0; i < 6; i++) {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = 170 + i * 23 + Math.random() * 9;
      const g = ctx.createGain();
      g.gain.value = 0.05;
      o.connect(g).connect(this.swarmGain);
      o.start();
      this.swarmOsc.push(o);
    }
    this.scene = new SceneSounds(ctx, this.noise, this.ambience, this.reverbSend);
    this.applyVolumes(true);
    // Computed ahead, one after the other, so that neither is waited for when it is needed.
    window.setTimeout(() => this.waters('open'), 400);
    window.setTimeout(() => this.waters('close'), 1400);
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

  private set(name: string, level: number, tc = 0.4): void {
    const l = this.layers[name];
    if (!l || !this.ctx) return;
    if (Math.abs(l.level - level) < 0.002) return;
    l.level = level;
    l.gain.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
  }

  update(p: AudioFrameParams, dt: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;

    // Wind: always present, gusting.
    const gust = 0.75 + 0.25 * Math.sin(t * 0.37) * Math.sin(t * 0.13 + 1.7);
    const wind = Math.max(p.wind, p.scene.wind ?? 0);
    this.set('wind', (0.05 + 0.16 * wind) * gust);
    this.set('windHigh', 0.02 * wind * gust + 0.03 * p.insidePassage * p.seaOpenness);
    this.layers.wind.filter.frequency.setTargetAtTime(380 + 420 * gust, t, 0.8);

    // Open sea murmur and surf on the shore.
    const shore = Math.max(clamp01(1 - p.distanceToShore / 260), p.scene.sea ?? 0);
    const swell = 0.6 + 0.4 * Math.sin(t * 0.55 + Math.sin(t * 0.21) * 1.5);
    // Far inland, by the river, only a little of it is left.
    const reach = Math.max(p.nearSea * (0.25 + 0.75 * clamp01(1 - (p.distanceToShore - 200) / 900)), p.scene.sea ?? 0);
    this.set('sea', (0.12 + 0.08 * (1 - p.insidePassage)) * reach);
    this.set('surf', shore * 0.22 * swell, 0.25);

    // Roar of the walls: louder closer to a wall, panned to its side.
    const near = p.seaOpenness > 0.01 ? clamp01(1 - p.distanceToWall / 420) : 0;
    const roar = p.seaOpenness * (0.06 + 0.5 * near * near) + p.insidePassage * 0.12;
    const side = p.wallSide; // -1 left .. 1 right
    this.roarPan.leftGain.gain.setTargetAtTime(roar * (0.55 - 0.35 * side), t, 0.35);
    this.roarPan.rightGain.gain.setTargetAtTime(roar * (0.55 + 0.35 * side), t, 0.35);

    this.set('turbulence', p.turbulence * 0.35);
    this.set('rain', p.rain * 0.22, 0.8);
    this.swarmGain.gain.setTargetAtTime(p.swarm * 0.05, t, 0.6);

    // Campfire crackle at night near the camp.
    const fire = p.nearCamp * (1 - p.daylight);
    this.set('fire', fire * 0.04);
    this.crackleTimer -= dt;
    if (fire > 0.05 && this.crackleTimer <= 0) {
      this.crackleTimer = 0.04 + Math.random() * 0.35;
      this.click(1800 + Math.random() * 2400, 0.012 + Math.random() * 0.02, fire * (0.05 + Math.random() * 0.1), this.ambience);
    }

    // Distant marching / hooves of the pursuers (a low rhythmic rumble).
    this.marchPhase += dt * 2.6;
    const pulse = 0.55 + 0.45 * Math.max(0, Math.sin(this.marchPhase * Math.PI * 2));
    this.set('march', p.pursuers * 0.3 * pulse, 0.05);

    this.scene?.update(p.scene, dt);

    // Footsteps
    if (p.walkSpeed > 0.15 && p.surface !== 'none') {
      this.stepTimer -= dt * (1.2 + 1.6 * p.walkSpeed);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.62;
        this.footstep(p.surface, 0.35 + 0.4 * p.walkSpeed);
      }
    } else {
      this.stepTimer = 0.1;
    }
  }

  private click(freq: number, dur: number, level: number, dest: AudioNode): void {
    const ctx = this.ctx as Ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = (this.noise as Record<string, AudioBuffer>).white;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 2, dur + 0.05);
  }

  private footstep(surface: SurfaceKind, level: number): void {
    const ctx = this.ctx as Ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = (this.noise as Record<string, AudioBuffer>).pink;
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    let dur = 0.16;
    if (surface === 'sand') {
      f.type = 'lowpass';
      f.frequency.value = 900;
    } else if (surface === 'seabed') {
      f.type = 'bandpass';
      f.frequency.value = 1300;
      f.Q.value = 0.9;
      dur = 0.12;
    } else {
      f.type = 'bandpass';
      f.frequency.value = 2600;
      f.Q.value = 1.6;
      dur = 0.07;
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(level * 0.22, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.effects);
    src.start(t, Math.random() * 3, dur + 0.05);
  }

  private waters(kind: WaterStory): AudioBuffer {
    let buffer = this.stories[kind];
    if (!buffer) {
      const rate = 12000;
      const [left, right] = renderWaters(kind, rate);
      buffer = (this.ctx as Ctx).createBuffer(2, left.length, rate);
      buffer.copyToChannel(left, 0);
      buffer.copyToChannel(right, 1);
      this.stories[kind] = buffer;
    }
    return buffer;
  }

  private playWaters(kind: WaterStory, level: number): void {
    const ctx = this.ctx as Ctx;
    this.hush();
    const src = ctx.createBufferSource();
    src.buffer = this.waters(kind);
    const g = ctx.createGain();
    g.gain.value = level;
    src.connect(g).connect(this.effects);
    const send = ctx.createGain();
    send.gain.value = 0.18;
    src.connect(send).connect(this.reverbSend);
    src.start();
    this.story = { src, gain: g };
    src.onended = () => {
      if (this.story?.src === src) this.story = null;
    };
  }

  /** Fades out the sea's story (when leaving the moment it belongs to). */
  hush(): void {
    if (!this.story || !this.ctx) return;
    const { src, gain } = this.story;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    src.stop(this.ctx.currentTime + 1.2);
    this.story = null;
  }

  cue(name: AudioCue): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const noise = this.noise as Record<string, AudioBuffer>;
    const env = (g: GainNode, peak: number, attack: number, hold: number, release: number) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.setValueAtTime(peak, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
    };
    switch (name) {
      case 'strike': {
        // Deep resonant impact with a long tail.
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(70, t);
        o.frequency.exponentialRampToValueAtTime(32, t + 2.5);
        const g = ctx.createGain();
        env(g, 0.7, 0.01, 0.1, 3.5);
        o.connect(g);
        g.connect(this.effects);
        g.connect(this.reverbSend);
        o.start(t);
        o.stop(t + 4);
        const n = ctx.createBufferSource();
        n.buffer = noise.brown;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 260;
        const ng = ctx.createGain();
        env(ng, 0.6, 0.01, 0.05, 2.2);
        n.connect(f).connect(ng);
        ng.connect(this.effects);
        ng.connect(this.reverbSend);
        n.start(t, 0, 2.6);
        break;
      }
      case 'seaOpen':
        this.playWaters('open', 1);
        break;
      case 'seaClose':
        this.playWaters('close', 1.25);
        break;
      case 'thunder': {
        const n = ctx.createBufferSource();
        n.buffer = noise.brown;
        const f = ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(900, t);
        f.frequency.exponentialRampToValueAtTime(90, t + 4);
        const g = ctx.createGain();
        env(g, 0.55, 0.05, 0.4, 4.5);
        n.connect(f).connect(g);
        g.connect(this.effects);
        g.connect(this.reverbSend);
        n.start(t + Math.random() * 0.3, 0, 5);
        break;
      }
      case 'uiSelect':
      case 'uiOpen':
      case 'uiClose': {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = name === 'uiClose' ? 520 : name === 'uiOpen' ? 760 : 660;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.035, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
        o.connect(g).connect(this.effects);
        o.start(t);
        o.stop(t + 0.15);
        break;
      }
    }
  }

  suspend(): void {
    this.suspended = true;
    if (!this.ctx) return;
    this.applyVolumes(false);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (this.suspended && ctx.state === 'running') void ctx.suspend().catch(() => undefined);
    }, 400);
  }

  resume(): void {
    this.suspended = false;
    if (!this.ctx) return;
    void this.ctx.resume().catch(() => undefined);
    this.applyVolumes(false);
  }

  dispose(): void {
    window.removeEventListener('touchend', this.onGesture);
    window.removeEventListener('click', this.onGesture);
    window.removeEventListener('keydown', this.onGesture);
    for (const o of this.swarmOsc) {
      try {
        o.stop();
      } catch {
        /* already stopped */
      }
    }
    for (const l of Object.values(this.layers)) {
      try {
        l.src.stop();
      } catch {
        /* already stopped */
      }
    }
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    this.scene = null;
    this.layers = {};
  }
}

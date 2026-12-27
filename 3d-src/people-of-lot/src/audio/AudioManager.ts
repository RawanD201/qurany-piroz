import { clamp01 } from '../core/math';
import { renderStone, STONE_KINDS, type Channel } from './blast';
import { renderCrash } from './crash';
import RenderWorker from './render.worker?worker&inline';
import type { RenderedSound } from './render.worker';
import type { AudioCue, AudioFrameParams, AudioVolumes, IAudio, SurfaceKind } from '../core/types';

/**
 * Procedural soundscape built with the Web Audio API. Every sound is
 * synthesised at run time from noise and oscillators — no recordings, no
 * music, no voices (natural and environmental sound only, by design).
 *
 * Browsers only allow audio after a user gesture: call unlock() from a click
 * or tap. iOS Safari may interrupt the context; resume() and the visibility
 * handling in the App bring it back.
 */

type NoiseKind = 'white' | 'pink' | 'brown';

/** Sample rate of the computed sounds: enough for the crack at the start of a blow. */
const BLAST_RATE = 32000;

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

export class AudioManager implements IAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambience!: GainNode;
  private effects!: GainNode;
  /** Blows go past the compressor, which would press the life out of them, to a limiter of their own. */
  private blows!: GainNode;
  private blowMaster!: GainNode;
  private reverbSend!: GainNode;
  private noise: Record<NoiseKind, AudioBuffer> | null = null;
  private readonly layers: Record<string, Layer> = {};
  private cricketGain!: GainNode;
  /** Deep tonal rumble for the heaving ground (tones, not noise). */
  private rumbleTone!: GainNode;
  private rumbleLevel = 0;
  private cricketLfo!: OscillatorNode;
  private readonly oscillators: OscillatorNode[] = [];
  private readonly sources: AudioBufferSourceNode[] = [];
  private volumes: AudioVolumes = { master: 0.8, ambience: 0.8, effects: 0.9, muted: false };
  private stepTimer = 0;
  private birdTimer = 2;
  private crackleTimer = 0;
  private lifeTimer = 1.5;
  private shuffleTimer = 0;
  /**
   * Wind is silent by default; occasional gusts fade in and out. (A continuous
   * noise bed, however filtered, is heard as surf — there is no sea here.)
   */
  private gustTimer = 6;
  private gustEnd = 0;
  private cricketTimer = 0;
  private thudTimer = 0;
  private crash: AudioBuffer | null = null;
  private readonly stones: Array<AudioBuffer | undefined> = [];
  private worker: Worker | null = null;
  private lastStone = 0;
  /** Heavy sounds under way. */
  private readonly booming = new Set<AudioBufferSourceNode>();
  private lastLift = 0;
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
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -2;
    limit.knee.value = 0;
    limit.ratio.value = 20;
    limit.attack.value = 0.001;
    limit.release.value = 0.12;
    limit.connect(ctx.destination);
    this.master.connect(comp).connect(limit);
    this.blowMaster = ctx.createGain();
    this.blowMaster.gain.value = 0;
    this.blowMaster.connect(limit);
    this.blows = ctx.createGain();
    this.blows.connect(this.blowMaster);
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

    const layer = (name: string, kind: NoiseKind, type: BiquadFilterType, freq: number, q = 0.7, dest: AudioNode = this.ambience): Layer => {
      const src = ctx.createBufferSource();
      src.buffer = (this.noise as Record<NoiseKind, AudioBuffer>)[kind];
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(dest);
      src.start(0, Math.random() * 3);
      this.sources.push(src);
      const l = { gain, filter, level: 0 };
      this.layers[name] = l;
      return l;
    };
    // Occasional gusts of dry wind (see update()); silent between gusts.
    layer('wind', 'pink', 'bandpass', 900, 1.4);
    // A low, steady bed under the crowd's shuffling footsteps (no voices, no swell).
    layer('crowd', 'pink', 'bandpass', 520, 1.3);
    layer('fire', 'pink', 'bandpass', 1100, 0.8);
    // The destruction's continuous sound: a deep tonal rumble with only a trace of noise.
    layer('rumble', 'brown', 'lowpass', 70, 0.7, this.effects);
    this.rumbleTone = ctx.createGain();
    this.rumbleTone.gain.value = 0;
    this.rumbleTone.connect(this.effects);
    for (const f of [41, 59]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const wob = ctx.createOscillator();
      wob.frequency.value = 0.13 + Math.random() * 0.1;
      const wobGain = ctx.createGain();
      wobGain.gain.value = f * 0.06;
      wob.connect(wobGain).connect(o.frequency);
      o.connect(this.rumbleTone);
      o.start();
      wob.start();
      this.oscillators.push(o, wob);
    }

    // Crickets at night: a high tone pulsed by a fast LFO.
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
    this.prepare();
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
    this.blowMaster.gain.setTargetAtTime(m, t, tc);
    this.blows.gain.setTargetAtTime(this.volumes.effects, t, tc);
    this.ambience.gain.setTargetAtTime(this.volumes.ambience, t, tc);
    this.effects.gain.setTargetAtTime(this.volumes.effects, t, tc);
  }

  private set(name: string, level: number, tc = 0.4): void {
    const l = this.layers[name];
    if (!l || !this.ctx) return;
    // Small changes are skipped, but silence is always applied exactly.
    if (Math.abs(l.level - level) < 0.002 && !(level === 0 && l.level !== 0)) return;
    l.level = level;
    l.gain.gain.setTargetAtTime(level, this.ctx.currentTime, tc);
  }

  update(p: AudioFrameParams, dt: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    const d = p.destruction;
    // Occasional gusts: fade in, hold, fade out; silence in between.
    // None while the destruction is under way (its sound is kept low and discrete).
    const elevated = clamp01((p.listener.y - 20) / 120);
    // Gentle regardless of camera height (guided shots are often high in the air).
    const windiness = clamp01(0.3 * p.wind + 0.15 * elevated);
    const eventActive = d.phase !== 'none' && d.phase !== 'done';
    if (eventActive && t < this.gustEnd) {
      const g = this.layers.wind.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(0, t + 1.5);
      this.gustEnd = t;
    }
    this.gustTimer -= dt;
    if (!eventActive && this.gustTimer <= 0 && t > this.gustEnd) {
      const hold = 1.5 + Math.random() * 2.5;
      const peak = 0.006 + 0.012 * windiness;
      const g = this.layers.wind.gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(peak, t + 2.5);
      g.setValueAtTime(peak, t + 2.5 + hold);
      g.linearRampToValueAtTime(0, t + 6.5 + hold);
      const f = this.layers.wind.filter.frequency;
      f.cancelScheduledValues(t);
      f.setValueAtTime(700 + Math.random() * 300, t);
      f.linearRampToValueAtTime(1100 + Math.random() * 500, t + 2.5 + hold * 0.5);
      f.linearRampToValueAtTime(750, t + 6.5 + hold);
      this.gustEnd = t + 6.5 + hold;
      this.gustTimer = 6.5 + hold + (12 + Math.random() * 18) * (1 - 0.6 * windiness);
    }

    // Daily life near the living township in daylight: occasional distinct sounds.
    const life = p.aftermath || d.phase !== 'none' ? 0 : p.nearTown * clamp01(p.daylight * 1.3);
    if (life > 0.05) {
      this.lifeTimer -= dt;
      if (this.lifeTimer <= 0) {
        this.lifeTimer = 1.6 + Math.random() * 4.5;
        this.dailySound(life);
      }
    }
    // The crowd at Lot's door: many shuffling footsteps over a low steady bed (no voices).
    const crowdNear = p.crowd * clamp01(1 - p.distanceToTown / 900 + 0.3);
    this.set('crowd', crowdNear * 0.035, 0.8);
    if (crowdNear > 0.03) {
      this.shuffleTimer -= dt;
      while (this.shuffleTimer <= 0) {
        this.shuffleTimer += 1 / (6 + 26 * crowdNear);
        this.envNoise('pink', 'bandpass', 500 + Math.random() * 900, 1.1, (0.012 + Math.random() * 0.02) * crowdNear, 0.004, 0.05 + Math.random() * 0.06, this.ambience, Math.random() * 0.05, (Math.random() - 0.5) * 1.2);
      }
    }
    this.set('fire', p.fire * 0.06, 0.2);
    if (p.fire > 0.05) {
      this.crackleTimer -= dt;
      if (this.crackleTimer <= 0) {
        this.crackleTimer = 0.05 + Math.random() * 0.25;
        this.click(0.03 * p.fire, 1800 + Math.random() * 2400);
      }
    }
    // Night insects (not in the aftermath): short, quiet trills now and then.
    const night = clamp01((0.45 - p.daylight) * 3) * (p.aftermath ? 0 : 1) * (d.phase === 'none' ? 1 : 0);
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
    // Birds in daylight near the fields and palms.
    if (!p.aftermath && p.daylight > 0.6 && d.phase === 'none') {
      this.birdTimer -= dt;
      if (this.birdTimer <= 0) {
        this.birdTimer = 2.5 + Math.random() * 6;
        this.chirp();
      }
    }
    // Destruction: a deep rumble while the land breaks and turns, and low thuds as pieces fall from it.
    const rumble = eventActive ? clamp01(d.upheave * 1.2 + d.overturn * (1 - d.overturn) * 2.5) : 0;
    const distK = clamp01(1.2 - p.distanceToTown / 1600);
    // As it falls the air under it roars, louder the faster it comes; it breaks off at the blow.
    const speed = d.landedSince < 0 && dt > 0 ? Math.max(0, (this.lastLift - d.lift) / dt) : 0;
    this.lastLift = d.lift;
    const rush = clamp01(speed / 62) ** 1.6;
    const barrage = eventActive && d.landedSince >= 0 ? d.stones : 0;
    this.set('rumble', (rumble * 0.06 + rush * 0.45 + barrage * 0.16) * distK, d.landedSince >= 0 && !barrage ? 0.05 : 0.35);
    this.layers.rumble.filter.frequency.setTargetAtTime(70 + 360 * rush + 60 * barrage, t, 0.2);
    const rl = rumble * 0.22 * distK;
    if (Math.abs(rl - this.rumbleLevel) > 0.002 || (rl === 0 && this.rumbleLevel !== 0)) {
      this.rumbleLevel = rl;
      this.rumbleTone.gain.setTargetAtTime(rl, t, 0.8);
    }
    if (eventActive && d.overturn > 0 && d.overturn < 1) {
      this.thudTimer -= dt;
      if (this.thudTimer <= 0) {
        this.thudTimer = 0.35 + Math.random() * 0.9;
        const k = (0.4 + Math.random() * 0.6) * distK;
        this.boom(0.2 * k, 900, 0.5 + Math.random() * 0.25, (Math.random() - 0.5) * 1.2, Math.random() * 0.2);
      }
    }

    // Footsteps.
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

  private click(peak: number, freq: number): void {
    this.envNoise('white', 'bandpass', freq, 2, peak, 0.002, 0.03, this.ambience);
  }

  /** One distant, everyday sound: wooden knocks, a pottery clink or a tool on stone. */
  private dailySound(level: number): void {
    const pan = (Math.random() - 0.5) * 1.4;
    const k = level * (0.5 + Math.random() * 0.5);
    const r = Math.random();
    if (r < 0.45) {
      // Wooden knocks (work with timber, a door, a mallet).
      const n = 2 + Math.floor(Math.random() * 4);
      const f = 700 + Math.random() * 500;
      const gap = 0.28 + Math.random() * 0.25;
      for (let i = 0; i < n; i++) {
        this.envNoise('white', 'bandpass', f, 4, 0.05 * k, 0.002, 0.06, this.ambience, i * gap, pan);
        this.tone(170 + Math.random() * 40, 120, 0.025 * k, 0.002, 0.08, this.ambience, 'sine', i * gap);
      }
    } else if (r < 0.75) {
      // Pottery set down / clinking.
      const n = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const f = 1800 + Math.random() * 1400;
        this.tone(f, f * 0.98, 0.012 * k, 0.001, 0.12, this.ambience, 'triangle', i * 0.18);
        this.envNoise('white', 'bandpass', f * 1.6, 6, 0.012 * k, 0.001, 0.04, this.ambience, i * 0.18, pan);
      }
    } else {
      // A tool tapping on stone.
      const n = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.envNoise('white', 'bandpass', 2600 + Math.random() * 800, 3, 0.03 * k, 0.001, 0.035, this.ambience, i * (0.42 + Math.random() * 0.1), pan);
    }
  }

  private chirp(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) this.tone(base, base * (1.25 + Math.random() * 0.3), 0.012, 0.01, 0.09, this.ambience, 'sine', i * 0.14);
  }

  private step(surface: SurfaceKind, speed: number): void {
    const k = 0.5 + speed * 0.5;
    if (surface === 'rubble') {
      this.envNoise('white', 'bandpass', 2200, 0.9, 0.05 * k, 0.003, 0.09, this.effects);
      this.envNoise('brown', 'lowpass', 300, 0.7, 0.06 * k, 0.004, 0.08, this.effects);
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
      case 'cry':
        // An overwhelming, deep boom — low frequencies only, no hiss, not a voice.
        this.tone(48, 24, 0.55, 0.05, 4.5, this.effects);
        this.tone(72, 30, 0.28, 0.04, 3, this.effects, 'triangle');
        this.tone(36, 20, 0.35, 0.08, 5, this.reverbSend);
        this.envNoise('brown', 'lowpass', 150, 0.7, 0.7, 0.04, 2.6, this.effects);
        break;
      case 'rumble':
        this.envNoise('brown', 'lowpass', 90, 0.7, 0.45, 1.2, 5, this.effects);
        break;
      case 'crash':
        this.playCrash();
        break;
      case 'reveal':
        // A soft, airy swell (filtered noise only — no musical tones).
        this.envNoise('pink', 'bandpass', 1800, 2.5, 0.05, 1.4, 2.6, this.reverbSend);
        this.envNoise('white', 'bandpass', 5200, 3, 0.02, 1.6, 2.2, this.reverbSend);
        break;
      case 'door':
        this.envNoise('brown', 'lowpass', 320, 0.8, 0.3, 0.005, 0.25, this.effects);
        this.tone(95, 70, 0.12, 0.004, 0.2, this.effects);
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

  /** Computes the crash and the stones ahead of time, beside the page where that is possible. */
  private prepare(): void {
    const here = (): void => {
      // One at a time, with room to breathe in between.
      const kind = Array.from({ length: STONE_KINDS }, (_, i) => i).find((i) => !this.stones[i]);
      if (!this.ctx || (kind === undefined && this.crash)) return;
      if (kind === undefined) this.crashBuffer();
      else this.stoneBuffer(kind);
      window.setTimeout(here, 120);
    };
    try {
      const worker = new RenderWorker();
      this.worker = worker;
      worker.onmessage = (e: MessageEvent<RenderedSound>) => {
        const { kind, left, right } = e.data;
        if (!this.ctx) return;
        if (kind < 0) {
          this.crash ??= this.toBuffer(left, right);
          worker.terminate();
          this.worker = null;
        } else this.stones[kind] ??= this.toBuffer(left, right);
      };
      worker.onerror = () => {
        worker.terminate();
        this.worker = null;
        here();
      };
      worker.postMessage(BLAST_RATE);
    } catch {
      window.setTimeout(here, 400);
    }
  }

  private toBuffer(left: Channel, right: Channel): AudioBuffer {
    const buffer = (this.ctx as AudioContext).createBuffer(2, left.length, BLAST_RATE);
    buffer.copyToChannel(left, 0);
    buffer.copyToChannel(right, 1);
    return buffer;
  }

  private crashBuffer(): AudioBuffer {
    return (this.crash ??= this.toBuffer(...renderCrash(BLAST_RATE)));
  }

  private stoneBuffer(kind: number): AudioBuffer {
    return (this.stones[kind] ??= this.toBuffer(...renderStone(BLAST_RATE, kind)));
  }

  private play(buffer: AudioBuffer, level: number, echo: number, delay = 0, rate = 1, hz = 0, pan = 0): void {
    const ctx = this.ctx as AudioContext;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = level;
    let out: AudioNode = src;
    if (hz > 0) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = hz;
      f.Q.value = 0.5;
      out = out.connect(f);
    }
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      out = out.connect(p);
    }
    out.connect(g).connect(this.blows);
    // A little of it lingers in the valley.
    const send = ctx.createGain();
    send.gain.value = echo;
    g.connect(send).connect(this.reverbSend);
    src.start(ctx.currentTime + delay);
    this.booming.add(src);
    src.onended = () => this.booming.delete(src);
  }

  /** The land striking the ground. */
  private playCrash(): void {
    this.hush();
    this.play(this.crashBuffer(), 1.4, 0.16);
  }

  /** Something heavy striking the ground; never the same sound twice in a row. */
  private boom(level: number, hz: number, rate: number, pan: number, delay = 0): void {
    this.lastStone = (this.lastStone + 1 + Math.floor(Math.random() * (STONE_KINDS - 1))) % STONE_KINDS;
    this.play(this.stoneBuffer(this.lastStone), level, 0.2, delay, rate, hz, pan);
  }

  /** Silences the heavy sounds (when leaving the moment they belong to). */
  hush(): void {
    for (const src of this.booming) {
      try {
        src.stop();
      } catch {
        /* it had already ended */
      }
    }
    this.booming.clear();
  }

  /** The rush of a stone in the last second of its fall. */
  incoming(distance: number, pan: number, seconds: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.noise || ctx.state !== 'running') return;
    const near = 1 / (1 + distance / 300);
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise.pink;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2.2;
    f.frequency.setValueAtTime(900 + Math.random() * 500, t);
    f.frequency.exponentialRampToValueAtTime(260, t + seconds);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0005, t);
    g.gain.exponentialRampToValueAtTime(0.3 * near, t + seconds * 0.94);
    g.gain.linearRampToValueAtTime(0, t + seconds);
    let out: AudioNode = g;
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      out = g.connect(p);
    }
    src.connect(f).connect(g);
    out.connect(this.effects);
    src.start(t, Math.random() * 2);
    src.stop(t + seconds + 0.05);
    this.booming.add(src);
    src.onended = () => this.booming.delete(src);
  }

  impact(distance: number, pan: number, size: number): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    // Large stones are louder and deeper; distance takes the brightness away first.
    const heavy = clamp01((size - 0.35) / 1.1);
    const level = (0.5 + 0.5 * heavy) / (1 + distance / 480);
    const hz = 15000 / (1 + distance / 260);
    this.boom(level * (0.8 + Math.random() * 0.35), hz, 1.16 - 0.42 * heavy + (Math.random() - 0.5) * 0.16, pan, Math.min(0.4, distance / 1500));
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
    this.worker?.terminate();
    this.worker = null;
    void this.ctx?.close().catch(() => undefined);
    this.ctx = null;
  }
}

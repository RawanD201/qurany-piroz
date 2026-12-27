import * as THREE from 'three';
import { clamp01, lerp } from '../../core/math';
import type { ITimeOfDay, TimeOfDayName } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import type { Sky } from './Sky';

/**
 * A lighting preset. Colours are sRGB hex (converted to linear at load);
 * angles in degrees. Azimuth: 0 = east (+x), 90 = north (-z), 180 = west,
 * 270 = south.
 */
interface Preset {
  sunElev: number;
  sunAzim: number;
  /** Direction of the key light when the sun is below the horizon (moonlight / twilight). */
  keyElev?: number;
  keyAzim?: number;
  key: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  zenith: number;
  horizon: number;
  fog: number;
  fogDensity: number;
  glow: number;
  glowAmount: number;
  cloudCover: number;
  cloudLit: number;
  cloudShadow: number;
  stars: number;
  moon: number;
  exposure: number;
  wind: number;
  daylight: number;
}

/**
 * Times of day. The Quran states no time of day for this account. The arrival
 * in the morning and the revival late in the day follow a commentators'
 * explanation of "a day or part of a day" (labelled as interpretation); all
 * colours are artistic choices.
 */
const PRESETS: Record<TimeOfDayName, Preset> = {
  morning: {
    sunElev: 22, sunAzim: 70, key: 0xffe6c4, keyIntensity: 2.7,
    hemiSky: 0xb8c8da, hemiGround: 0x8a7458, hemiIntensity: 1.0,
    zenith: 0x5a86b8, horizon: 0xd8dcd6, fog: 0xd6cfbf, fogDensity: 0.00022,
    glow: 0xffe0b0, glowAmount: 0.45, cloudCover: 0.18, cloudLit: 0xffffff, cloudShadow: 0xa6aab2,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.3, daylight: 0.95,
  },
  midday: {
    sunElev: 52, sunAzim: 150, key: 0xfff2dc, keyIntensity: 3.0,
    hemiSky: 0xbcd0e2, hemiGround: 0x8f7a5c, hemiIntensity: 1.05,
    zenith: 0x4a7cb8, horizon: 0xd2d9dc, fog: 0xd4ccba, fogDensity: 0.00018,
    glow: 0xffe8c0, glowAmount: 0.3, cloudCover: 0.16, cloudLit: 0xffffff, cloudShadow: 0xa2aab4,
    stars: 0, moon: 0, exposure: 0.9, wind: 0.35, daylight: 1,
  },
  afternoon: {
    sunElev: 30, sunAzim: 235, key: 0xffe8cc, keyIntensity: 2.9,
    hemiSky: 0xbcccdc, hemiGround: 0x8a7458, hemiIntensity: 1.0,
    zenith: 0x4c7ab2, horizon: 0xd6d4cc, fog: 0xd6cab2, fogDensity: 0.0002,
    glow: 0xffd8a8, glowAmount: 0.45, cloudCover: 0.2, cloudLit: 0xfff6ea, cloudShadow: 0xa29a9a,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.3, daylight: 0.95,
  },
  golden: {
    sunElev: 9, sunAzim: 250, key: 0xffb46e, keyIntensity: 2.7,
    hemiSky: 0xc4b6aa, hemiGround: 0x6d5640, hemiIntensity: 0.85,
    zenith: 0x47699a, horizon: 0xf0c08c, fog: 0xe0b98e, fogDensity: 0.00021,
    glow: 0xffad6a, glowAmount: 0.95, cloudCover: 0.26, cloudLit: 0xffd3a0, cloudShadow: 0x8a7a80,
    stars: 0, moon: 0, exposure: 1.0, wind: 0.25, daylight: 0.85,
  },
  dusk: {
    sunElev: -2.5, sunAzim: 258, keyElev: 9, keyAzim: 255, key: 0xff9a6a, keyIntensity: 0.7,
    hemiSky: 0x7a7896, hemiGround: 0x3a2f2a, hemiIntensity: 0.55,
    zenith: 0x23325a, horizon: 0xdf8a5e, fog: 0x86686a, fogDensity: 0.00026,
    glow: 0xff7a40, glowAmount: 0.95, cloudCover: 0.3, cloudLit: 0xf09a7a, cloudShadow: 0x3a3448,
    stars: 0.15, moon: 0, exposure: 1.18, wind: 0.2, daylight: 0.35,
  },
  night: {
    sunElev: -30, sunAzim: 270, keyElev: 42, keyAzim: 125, key: 0x9fb4e0, keyIntensity: 0.62,
    hemiSky: 0x2e3a58, hemiGround: 0x15121a, hemiIntensity: 0.44,
    zenith: 0x060a17, horizon: 0x18203a, fog: 0x121828, fogDensity: 0.00028,
    glow: 0x000000, glowAmount: 0, cloudCover: 0.16, cloudLit: 0x495470, cloudShadow: 0x0b0e17,
    stars: 1, moon: 1, exposure: 1.4, wind: 0.15, daylight: 0.04,
  },
  dawn: {
    sunElev: 3, sunAzim: 82, key: 0xffa060, keyIntensity: 2.0,
    hemiSky: 0xa6a2b8, hemiGround: 0x4a3a30, hemiIntensity: 0.7,
    zenith: 0x37507f, horizon: 0xf2a46e, fog: 0xc89c84, fogDensity: 0.00024,
    glow: 0xff8f4f, glowAmount: 1.0, cloudCover: 0.24, cloudLit: 0xffb080, cloudShadow: 0x6a5068,
    stars: 0.1, moon: 0, exposure: 1.08, wind: 0.2, daylight: 0.55,
  },
};

interface Live {
  sunDir: THREE.Vector3;
  keyDir: THREE.Vector3;
  key: THREE.Color;
  keyIntensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  zenith: THREE.Color;
  horizon: THREE.Color;
  fog: THREE.Color;
  fogDensity: number;
  glow: THREE.Color;
  glowAmount: number;
  cloudCover: number;
  cloudLit: THREE.Color;
  cloudShadow: THREE.Color;
  stars: number;
  moon: number;
  exposure: number;
  wind: number;
  daylight: number;
}

function dirFrom(elev: number, azim: number, out = new THREE.Vector3()): THREE.Vector3 {
  const e = THREE.MathUtils.degToRad(elev);
  const a = THREE.MathUtils.degToRad(azim);
  return out.set(Math.cos(e) * Math.cos(a), Math.sin(e), -Math.cos(e) * Math.sin(a)).normalize();
}

function toLive(p: Preset): Live {
  return {
    sunDir: dirFrom(p.sunElev, p.sunAzim),
    keyDir: dirFrom(p.keyElev ?? p.sunElev, p.keyAzim ?? p.sunAzim),
    key: new THREE.Color(p.key),
    keyIntensity: p.keyIntensity,
    hemiSky: new THREE.Color(p.hemiSky),
    hemiGround: new THREE.Color(p.hemiGround),
    hemiIntensity: p.hemiIntensity,
    zenith: new THREE.Color(p.zenith),
    horizon: new THREE.Color(p.horizon),
    fog: new THREE.Color(p.fog),
    fogDensity: p.fogDensity,
    glow: new THREE.Color(p.glow),
    glowAmount: p.glowAmount,
    cloudCover: p.cloudCover,
    cloudLit: new THREE.Color(p.cloudLit),
    cloudShadow: new THREE.Color(p.cloudShadow),
    stars: p.stars,
    moon: p.moon,
    exposure: p.exposure,
    wind: p.wind,
    daylight: p.daylight,
  };
}

function lerpLive(a: Live, b: Live, t: number, out: Live): void {
  out.sunDir.copy(a.sunDir).lerp(b.sunDir, t).normalize();
  out.keyDir.copy(a.keyDir).lerp(b.keyDir, t).normalize();
  out.key.copy(a.key).lerp(b.key, t);
  out.hemiSky.copy(a.hemiSky).lerp(b.hemiSky, t);
  out.hemiGround.copy(a.hemiGround).lerp(b.hemiGround, t);
  out.zenith.copy(a.zenith).lerp(b.zenith, t);
  out.horizon.copy(a.horizon).lerp(b.horizon, t);
  out.fog.copy(a.fog).lerp(b.fog, t);
  out.glow.copy(a.glow).lerp(b.glow, t);
  out.cloudLit.copy(a.cloudLit).lerp(b.cloudLit, t);
  out.cloudShadow.copy(a.cloudShadow).lerp(b.cloudShadow, t);
  out.keyIntensity = lerp(a.keyIntensity, b.keyIntensity, t);
  out.hemiIntensity = lerp(a.hemiIntensity, b.hemiIntensity, t);
  out.fogDensity = lerp(a.fogDensity, b.fogDensity, t);
  out.glowAmount = lerp(a.glowAmount, b.glowAmount, t);
  out.cloudCover = lerp(a.cloudCover, b.cloudCover, t);
  out.stars = lerp(a.stars, b.stars, t);
  out.moon = lerp(a.moon, b.moon, t);
  out.exposure = lerp(a.exposure, b.exposure, t);
  out.wind = lerp(a.wind, b.wind, t);
  out.daylight = lerp(a.daylight, b.daylight, t);
}

/**
 * Owns the key light (sun or moon), the hemisphere light, the scene fog and
 * the sky uniforms, and blends between presets.
 */
export class TimeOfDay implements ITimeOfDay {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly fog: THREE.FogExp2;
  private name: TimeOfDayName = 'morning';
  private from: Live;
  private to: Live;
  private readonly live: Live;
  private t = 1;
  private duration = 0;
  /**
   * The hundred years: when not null, the light follows a slow, smooth cycle
   * of days and nights (phase in radians; one cycle every few seconds — far
   * below flashing rates) instead of the preset.
   */
  cyclePhase: number | null = null;
  private readonly cycleNight: Live;
  private readonly cycleDusk: Live;
  private readonly cycleDay: Live;
  private readonly cycleOut: Live;

  constructor(
    private readonly shared: SharedUniforms,
    private readonly sky: Sky,
    private readonly renderer: THREE.WebGLRenderer,
  ) {
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2);
    this.keyLight.name = 'KeyLight';
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.fog = new THREE.FogExp2(0xcccccc, 0.0002);
    this.from = toLive(PRESETS.morning);
    this.to = toLive(PRESETS.morning);
    this.live = toLive(PRESETS.morning);
    // Nights of the passing years are moonlit and softer than a real night, so the scene stays legible.
    this.cycleNight = toLive(PRESETS.night);
    lerpLive(this.cycleNight, toLive(PRESETS.dusk), 0.3, this.cycleNight);
    this.cycleDusk = toLive(PRESETS.dusk);
    this.cycleDay = toLive(PRESETS.midday);
    this.cycleOut = toLive(PRESETS.midday);
    this.apply();
  }

  get current(): TimeOfDayName {
    return this.name;
  }

  get daylight(): number {
    return this.cyclePhase === null ? this.live.daylight : this.cycleOut.daylight;
  }

  get wind(): number {
    return this.live.wind;
  }

  /** Current sun direction (also used for the sky glow when the key light is the moon). */
  get sunDir(): THREE.Vector3 {
    return this.live.sunDir;
  }

  /** Leaves the cycle of the hundred years, blending from its current light to a preset. */
  endCycle(name: TimeOfDayName, seconds: number): void {
    if (this.cyclePhase !== null) {
      lerpLive(this.cycleOut, this.cycleOut, 1, this.live);
      this.cyclePhase = null;
    }
    this.set(name, seconds);
  }

  set(name: TimeOfDayName, seconds = 0): void {
    this.name = name;
    this.from = { ...this.live, sunDir: this.live.sunDir.clone(), keyDir: this.live.keyDir.clone(), key: this.live.key.clone(), hemiSky: this.live.hemiSky.clone(), hemiGround: this.live.hemiGround.clone(), zenith: this.live.zenith.clone(), horizon: this.live.horizon.clone(), fog: this.live.fog.clone(), glow: this.live.glow.clone(), cloudLit: this.live.cloudLit.clone(), cloudShadow: this.live.cloudShadow.clone() };
    this.to = toLive(PRESETS[name]);
    this.duration = seconds;
    this.t = seconds > 0 ? 0 : 1;
    if (seconds <= 0) {
      lerpLive(this.to, this.to, 1, this.live);
      this.apply();
    }
  }

  update(dt: number): void {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / Math.max(0.001, this.duration));
      const e = this.t * this.t * (3 - 2 * this.t);
      lerpLive(this.from, this.to, e, this.live);
    }
    this.apply();
  }

  /** Evaluates the day/night cycle of the hundred years into `cycleOut`. */
  private evalCycle(phase: number): Live {
    const f = Math.sin(phase);
    const out = this.cycleOut;
    if (f >= 0) lerpLive(this.cycleDusk, this.cycleDay, Math.min(1, f / 0.55) ** 0.8, out);
    else lerpLive(this.cycleDusk, this.cycleNight, Math.min(1, -f / 0.45), out);
    // The sun crosses the southern sky from east to west.
    out.sunDir.set(Math.cos(phase), f * 0.9, 0.35).normalize();
    if (f > 0.05) out.keyDir.copy(out.sunDir);
    return out;
  }

  private apply(): void {
    const L = this.cyclePhase === null ? this.live : this.evalCycle(this.cyclePhase);
    this.keyLight.color.copy(L.key);
    this.keyLight.intensity = L.keyIntensity;
    this.hemi.color.copy(L.hemiSky);
    this.hemi.groundColor.copy(L.hemiGround);
    this.hemi.intensity = L.hemiIntensity;
    this.fog.color.copy(L.fog);
    this.fog.density = L.fogDensity;
    this.renderer.toneMappingExposure = L.exposure;

    const su = this.sky.uniforms;
    su.uSunDir.value.copy(L.sunDir);
    su.uMoonDir.value.copy(L.keyDir);
    su.uZenith.value.copy(L.zenith);
    su.uHorizon.value.copy(L.horizon);
    su.uFogColor.value.copy(this.fog.color);
    su.uSunColor.value.copy(L.key);
    su.uGlowColor.value.copy(L.glow);
    su.uGlow.value = L.glowAmount;
    su.uStars.value = L.stars;
    su.uMoon.value = L.moon;
    su.uCloudCover.value = L.cloudCover;
    su.uCloudLit.value.copy(L.cloudLit);
    su.uCloudShadow.value.copy(L.cloudShadow);

    const sh = this.shared;
    sh.uSunDir.value.copy(L.keyDir);
    sh.uSunColor.value.copy(L.key).multiplyScalar(this.keyLight.intensity / 3);
    sh.uSkyColor.value.copy(L.hemiSky).multiplyScalar(this.hemi.intensity);
    sh.uFogColor.value.copy(this.fog.color);
    sh.uFogDensity.value = this.fog.density;
    sh.uWind.value = this.wind;
    sh.uNight.value = clamp01(1 - L.daylight * 1.4);
  }
}

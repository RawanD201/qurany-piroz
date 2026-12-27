import * as THREE from 'three';
import { clamp01, damp, lerp } from '../../core/math';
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
 * Times of day. The Quran says the Prophet set forth "at daybreak" to assign
 * the believers their positions (3:121). Reports place the night before at
 * al-Shaykhayn, the battle on a Saturday, and the march to Hamraʾ al-Asad on
 * the next day. All colours and the other times are artistic choices.
 * Medina lies at about 24.5° N; the battle was in Shawwal 3 AH (early 625 CE).
 */
const PRESETS: Record<TimeOfDayName, Preset> = {
  afternoon: {
    sunElev: 40, sunAzim: 232, key: 0xfff0d8, keyIntensity: 3.0,
    hemiSky: 0xbcd0e2, hemiGround: 0x8a6c52, hemiIntensity: 1.0,
    zenith: 0x4a7cb8, horizon: 0xd4dadc, fog: 0xd6cab4, fogDensity: 0.00011,
    glow: 0xffe2b0, glowAmount: 0.35, cloudCover: 0.16, cloudLit: 0xffffff, cloudShadow: 0xa2aab4,
    stars: 0, moon: 0, exposure: 0.92, wind: 0.3, daylight: 1,
  },
  night: {
    sunElev: -32, sunAzim: 270, keyElev: 46, keyAzim: 215, key: 0x9fb4e0, keyIntensity: 0.62,
    hemiSky: 0x2e3a58, hemiGround: 0x17131a, hemiIntensity: 0.45,
    zenith: 0x060a17, horizon: 0x18203a, fog: 0x121828, fogDensity: 0.00018,
    glow: 0x000000, glowAmount: 0, cloudCover: 0.12, cloudLit: 0x495470, cloudShadow: 0x0b0e17,
    stars: 1, moon: 1, exposure: 1.42, wind: 0.15, daylight: 0.04,
  },
  predawn: {
    sunElev: -9, sunAzim: 352, keyElev: 34, keyAzim: 230, key: 0x8ea2cc, keyIntensity: 0.4,
    hemiSky: 0x3c4466, hemiGround: 0x16131a, hemiIntensity: 0.42,
    zenith: 0x0e1630, horizon: 0x5e5274, fog: 0x2e3048, fogDensity: 0.00017,
    glow: 0xc8704e, glowAmount: 0.6, cloudCover: 0.14, cloudLit: 0x7a6a88, cloudShadow: 0x161828,
    stars: 0.6, moon: 0.5, exposure: 1.36, wind: 0.15, daylight: 0.12,
  },
  dawn: {
    sunElev: 4, sunAzim: 352, key: 0xffa060, keyIntensity: 2.3,
    hemiSky: 0xa6a6bc, hemiGround: 0x4e3c30, hemiIntensity: 0.72,
    zenith: 0x37507f, horizon: 0xf2ac76, fog: 0xd8a888, fogDensity: 0.00015,
    glow: 0xff9455, glowAmount: 1.05, cloudCover: 0.2, cloudLit: 0xffb888, cloudShadow: 0x6a5068,
    stars: 0, moon: 0, exposure: 1.05, wind: 0.2, daylight: 0.62,
  },
  morning: {
    sunElev: 24, sunAzim: 340, key: 0xffe6c4, keyIntensity: 2.9,
    hemiSky: 0xb6cce2, hemiGround: 0x86684e, hemiIntensity: 0.95,
    zenith: 0x3f76b8, horizon: 0xd8dcdc, fog: 0xd8cbb2, fogDensity: 0.00012,
    glow: 0xffd6a0, glowAmount: 0.5, cloudCover: 0.12, cloudLit: 0xffffff, cloudShadow: 0xa8aeb6,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.3, daylight: 0.95,
  },
  midday: {
    sunElev: 58, sunAzim: 300, key: 0xfff4e4, keyIntensity: 3.1,
    hemiSky: 0xc4d4e2, hemiGround: 0x8e7052, hemiIntensity: 1.05,
    zenith: 0x4a80bc, horizon: 0xdcdcd6, fog: 0xdccdb2, fogDensity: 0.00013,
    glow: 0xfff0d0, glowAmount: 0.3, cloudCover: 0.1, cloudLit: 0xffffff, cloudShadow: 0xb0b4ba,
    stars: 0, moon: 0, exposure: 0.88, wind: 0.4, daylight: 1,
  },
  dusty: {
    sunElev: 50, sunAzim: 286, key: 0xffe2bc, keyIntensity: 2.6,
    hemiSky: 0xc8bca6, hemiGround: 0x7e6248, hemiIntensity: 1.0,
    zenith: 0x6a86a6, horizon: 0xd2bf9c, fog: 0xc6aa82, fogDensity: 0.00034,
    glow: 0xffe0b0, glowAmount: 0.4, cloudCover: 0.14, cloudLit: 0xf2e6d2, cloudShadow: 0xa69a88,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.6, daylight: 0.9,
  },
  lateAfternoon: {
    sunElev: 20, sunAzim: 238, key: 0xffd8a8, keyIntensity: 2.6,
    hemiSky: 0xb4bccc, hemiGround: 0x76583e, hemiIntensity: 0.9,
    zenith: 0x46699c, horizon: 0xe2c8a4, fog: 0xd6bb98, fogDensity: 0.00016,
    glow: 0xffc080, glowAmount: 0.7, cloudCover: 0.2, cloudLit: 0xffe0c0, cloudShadow: 0x948a8a,
    stars: 0, moon: 0, exposure: 0.98, wind: 0.25, daylight: 0.85,
  },
  dusk: {
    sunElev: -2.5, sunAzim: 180, keyElev: 9, keyAzim: 184, key: 0xff9a6a, keyIntensity: 0.7,
    hemiSky: 0x7a7896, hemiGround: 0x3a2f2a, hemiIntensity: 0.55,
    zenith: 0x23325a, horizon: 0xdf8a5e, fog: 0x86686a, fogDensity: 0.00017,
    glow: 0xff7a40, glowAmount: 0.95, cloudCover: 0.22, cloudLit: 0xf09a7a, cloudShadow: 0x3a3448,
    stars: 0.18, moon: 0, exposure: 1.18, wind: 0.15, daylight: 0.35,
  },
  golden: {
    sunElev: 8, sunAzim: 186, key: 0xffb26a, keyIntensity: 2.6,
    hemiSky: 0xc4b6aa, hemiGround: 0x6d5640, hemiIntensity: 0.85,
    zenith: 0x47699a, horizon: 0xf0c08c, fog: 0xe0b98e, fogDensity: 0.00014,
    glow: 0xffad6a, glowAmount: 0.95, cloudCover: 0.24, cloudLit: 0xffd3a0, cloudShadow: 0x8a7a80,
    stars: 0, moon: 0, exposure: 1.0, wind: 0.2, daylight: 0.82,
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
 * the sky uniforms, and blends between presets. Dust over the plain (set by
 * the App) warms and thickens the haze.
 */
export class TimeOfDay implements ITimeOfDay {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly fog: THREE.FogExp2;
  private name: TimeOfDayName = 'afternoon';
  private from: Live;
  private to: Live;
  private readonly live: Live;
  private t = 1;
  private duration = 0;
  /** 0..1 dust over the plain (warms and thickens the fog; set by the App). */
  dust = 0;
  private readonly dustFog = new THREE.Color(0xb39270);

  constructor(
    private readonly shared: SharedUniforms,
    private readonly sky: Sky,
    private readonly renderer: THREE.WebGLRenderer,
  ) {
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2);
    this.keyLight.name = 'KeyLight';
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.fog = new THREE.FogExp2(0xcccccc, 0.0002);
    this.from = toLive(PRESETS.afternoon);
    this.to = toLive(PRESETS.afternoon);
    this.live = toLive(PRESETS.afternoon);
    this.apply();
  }

  get current(): TimeOfDayName {
    return this.name;
  }

  get daylight(): number {
    return this.live.daylight;
  }

  get wind(): number {
    return Math.max(this.live.wind, this.smoothedDust * 0.5);
  }

  /** Current sun direction (also used for the sky glow when the key light is the moon). */
  get sunDir(): THREE.Vector3 {
    return this.live.sunDir;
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
    this.apply(dt);
  }

  private smoothedDust = 0;

  private apply(dt = 1): void {
    const L = this.live;
    this.smoothedDust += (this.dust - this.smoothedDust) * damp(2, dt);
    const du = this.smoothedDust;
    // Key light: the sun when it is up, otherwise moonlight / twilight from keyDir.
    this.keyLight.color.copy(L.key);
    this.keyLight.intensity = L.keyIntensity * (1 - 0.25 * du);
    this.hemi.color.copy(L.hemiSky);
    this.hemi.groundColor.copy(L.hemiGround);
    this.hemi.intensity = L.hemiIntensity;
    this.fog.color.copy(L.fog).lerp(this.dustFog, clamp01(du * 0.5));
    this.fog.density = L.fogDensity * (1 + 2.2 * du);
    this.renderer.toneMappingExposure = L.exposure;

    const su = this.sky.uniforms;
    su.uSunDir.value.copy(L.sunDir);
    su.uMoonDir.value.copy(L.keyDir);
    su.uZenith.value.copy(L.zenith);
    su.uHorizon.value.copy(L.horizon).lerp(this.fog.color, clamp01(du * 0.6));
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

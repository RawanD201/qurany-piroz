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
 * Times of day. Surah Al-Fil states no time; later reports place the army's
 * last advance in the morning. Every preset is an artistic choice.
 */
const PRESETS: Record<TimeOfDayName, Preset> = {
  dawn: {
    sunElev: 5, sunAzim: 352, key: 0xffa865, keyIntensity: 2.2,
    hemiSky: 0xa7a7bc, hemiGround: 0x5a4636, hemiIntensity: 0.72,
    zenith: 0x3c5583, horizon: 0xf0b07c, fog: 0xd8a882, fogDensity: 0.00017,
    glow: 0xff9858, glowAmount: 1.05, cloudCover: 0.32, cloudLit: 0xffbf8c, cloudShadow: 0x6e5e72,
    stars: 0, moon: 0, exposure: 1.02, wind: 0.2, daylight: 0.6,
  },
  morning: {
    sunElev: 24, sunAzim: 340, key: 0xffe6c4, keyIntensity: 2.9,
    hemiSky: 0xbacce0, hemiGround: 0x8a6c50, hemiIntensity: 1.0,
    zenith: 0x4f7fb8, horizon: 0xd8d6cf, fog: 0xd9c7aa, fogDensity: 0.00014,
    glow: 0xffe0b0, glowAmount: 0.5, cloudCover: 0.26, cloudLit: 0xffffff, cloudShadow: 0x9ea6b2,
    stars: 0, moon: 0, exposure: 0.92, wind: 0.3, daylight: 1,
  },
  day: {
    sunElev: 52, sunAzim: 300, key: 0xfff4e2, keyIntensity: 3.2,
    hemiSky: 0xbfd2e6, hemiGround: 0x96765a, hemiIntensity: 1.1,
    zenith: 0x3f74b4, horizon: 0xd6dbdc, fog: 0xdacbb2, fogDensity: 0.00013,
    glow: 0xfff0d0, glowAmount: 0.3, cloudCover: 0.3, cloudLit: 0xffffff, cloudShadow: 0xa4acb8,
    stars: 0, moon: 0, exposure: 0.86, wind: 0.35, daylight: 1,
  },
  hazy: {
    sunElev: 44, sunAzim: 292, key: 0xffe2bc, keyIntensity: 2.5,
    hemiSky: 0xb4b2ac, hemiGround: 0x7a6250, hemiIntensity: 1.0,
    zenith: 0x5a7194, horizon: 0xcdbca0, fog: 0xc8b090, fogDensity: 0.00022,
    glow: 0xffe0b8, glowAmount: 0.45, cloudCover: 0.62, cloudLit: 0xfff4e4, cloudShadow: 0x767680,
    stars: 0, moon: 0, exposure: 0.98, wind: 0.5, daylight: 0.9,
  },
  golden: {
    sunElev: 11, sunAzim: 200, key: 0xffc28a, keyIntensity: 2.6,
    hemiSky: 0xc0b8b0, hemiGround: 0x6d5a48, hemiIntensity: 0.9,
    zenith: 0x4a6c9c, horizon: 0xe8c39c, fog: 0xd6bea2, fogDensity: 0.00015,
    glow: 0xffad6a, glowAmount: 0.95, cloudCover: 0.34, cloudLit: 0xffd3a0, cloudShadow: 0x8a7a80,
    stars: 0, moon: 0, exposure: 1.0, wind: 0.3, daylight: 0.85,
  },
  dusk: {
    sunElev: -2.5, sunAzim: 195, keyElev: 9, keyAzim: 198, key: 0xff9a6a, keyIntensity: 0.75,
    hemiSky: 0x7a7896, hemiGround: 0x3a2f2a, hemiIntensity: 0.55,
    zenith: 0x23325a, horizon: 0xdf8a5e, fog: 0x86686a, fogDensity: 0.0002,
    glow: 0xff7a40, glowAmount: 0.95, cloudCover: 0.36, cloudLit: 0xf09a7a, cloudShadow: 0x3a3448,
    stars: 0.15, moon: 0, exposure: 1.18, wind: 0.25, daylight: 0.35,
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
  /** 0..1 airborne dust over the army (warms and thickens the fog; set by the App). */
  dust = 0;
  /** 0..1 how close the camera is to the dust (thicker haze inside it). */
  dustNear = 0;
  private readonly dustFog = new THREE.Color(0xb39570);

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
    this.apply();
  }

  get current(): TimeOfDayName {
    return this.name;
  }

  get daylight(): number {
    return this.live.daylight;
  }

  get wind(): number {
    return this.live.wind;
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
    const dustTarget = this.dust * (0.35 + 0.65 * this.dustNear);
    this.smoothedDust += (dustTarget - this.smoothedDust) * damp(2, dt);
    const du = this.smoothedDust;
    // Key light: the sun when it is up, otherwise twilight from keyDir.
    this.keyLight.color.copy(L.key);
    this.keyLight.intensity = L.keyIntensity * (1 - 0.3 * du);
    this.hemi.color.copy(L.hemiSky);
    this.hemi.groundColor.copy(L.hemiGround);
    this.hemi.intensity = L.hemiIntensity;
    this.fog.color.copy(L.fog).lerp(this.dustFog, clamp01(du * 0.6));
    this.fog.density = L.fogDensity * (1 + 2.2 * du);
    this.renderer.toneMappingExposure = L.exposure;

    const su = this.sky.uniforms;
    su.uSunDir.value.copy(L.sunDir);
    su.uMoonDir.value.copy(L.keyDir);
    su.uZenith.value.copy(L.zenith).lerp(this.dustFog, clamp01(du * 0.25));
    su.uHorizon.value.copy(L.horizon).lerp(this.fog.color, clamp01(du * 0.6));
    su.uFogColor.value.copy(this.fog.color);
    su.uSunColor.value.copy(L.key);
    su.uGlowColor.value.copy(L.glow);
    su.uGlow.value = L.glowAmount * (1 - 0.3 * du);
    su.uStars.value = L.stars;
    su.uMoon.value = L.moon;
    su.uCloudCover.value = Math.min(0.95, L.cloudCover);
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

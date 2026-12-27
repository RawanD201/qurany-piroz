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
 * Times of day. The Quran does not say at what time of day any part of the
 * parable took place; the Arabic of 18:40–42 speaks of the garden "becoming"
 * (by morning) ruined, so the ruin is revealed in the morning here. All
 * colours and the other times are artistic choices.
 */
const PRESETS: Record<TimeOfDayName, Preset> = {
  morning: {
    sunElev: 17, sunAzim: 328, key: 0xffe2b8, keyIntensity: 2.9,
    hemiSky: 0xb8cde4, hemiGround: 0x6f6040, hemiIntensity: 1.0,
    zenith: 0x4f80bf, horizon: 0xd9dfe0, fog: 0xd8d6c8, fogDensity: 0.00034,
    glow: 0xffe0b0, glowAmount: 0.7, cloudCover: 0.18, cloudLit: 0xfff6ea, cloudShadow: 0xa8b0bc,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.25, daylight: 0.95,
  },
  midday: {
    sunElev: 64, sunAzim: 262, key: 0xfff4e2, keyIntensity: 3.2,
    hemiSky: 0xbdd3ea, hemiGround: 0x7c6a4c, hemiIntensity: 1.1,
    zenith: 0x3f74b6, horizon: 0xcdd8de, fog: 0xd4d2c4, fogDensity: 0.00026,
    glow: 0xfff0d0, glowAmount: 0.25, cloudCover: 0.14, cloudLit: 0xffffff, cloudShadow: 0xa8b2be,
    stars: 0, moon: 0, exposure: 0.88, wind: 0.35, daylight: 1,
  },
  afternoon: {
    sunElev: 36, sunAzim: 222, key: 0xfff0d6, keyIntensity: 3.0,
    hemiSky: 0xbcd0e2, hemiGround: 0x7a6848, hemiIntensity: 1.05,
    zenith: 0x4a7cb8, horizon: 0xd2d9da, fog: 0xd6cfba, fogDensity: 0.00028,
    glow: 0xffe2b0, glowAmount: 0.35, cloudCover: 0.22, cloudLit: 0xffffff, cloudShadow: 0xa2aab4,
    stars: 0, moon: 0, exposure: 0.92, wind: 0.35, daylight: 1,
  },
  golden: {
    sunElev: 8.5, sunAzim: 198, key: 0xffb46c, keyIntensity: 2.7,
    hemiSky: 0xc4b8aa, hemiGround: 0x5e5038, hemiIntensity: 0.85,
    zenith: 0x48699a, horizon: 0xf0c28e, fog: 0xe0bc92, fogDensity: 0.00032,
    glow: 0xffad6a, glowAmount: 0.95, cloudCover: 0.28, cloudLit: 0xffd3a0, cloudShadow: 0x8a7a80,
    stars: 0, moon: 0, exposure: 1.0, wind: 0.3, daylight: 0.85,
  },
  storm: {
    sunElev: 16, sunAzim: 212, key: 0xc8b8a4, keyIntensity: 1.25,
    hemiSky: 0x8c9098, hemiGround: 0x3e362c, hemiIntensity: 0.9,
    zenith: 0x454c56, horizon: 0x9c9488, fog: 0x8c867a, fogDensity: 0.00055,
    glow: 0xc89a70, glowAmount: 0.15, cloudCover: 0.9, cloudLit: 0xa09a90, cloudShadow: 0x3c3c40,
    stars: 0, moon: 0, exposure: 1.12, wind: 0.85, daylight: 0.62,
  },
  dusk: {
    sunElev: -2.5, sunAzim: 190, keyElev: 9, keyAzim: 194, key: 0xff9a6a, keyIntensity: 0.65,
    hemiSky: 0x7a7896, hemiGround: 0x2e2a22, hemiIntensity: 0.5,
    zenith: 0x23325a, horizon: 0xdf8a5e, fog: 0x86686a, fogDensity: 0.0004,
    glow: 0xff7a40, glowAmount: 0.95, cloudCover: 0.34, cloudLit: 0xf09a7a, cloudShadow: 0x3a3448,
    stars: 0.15, moon: 0, exposure: 1.18, wind: 0.35, daylight: 0.35,
  },
  night: {
    sunElev: -30, sunAzim: 270, keyElev: 40, keyAzim: 130, key: 0x9fb4e0, keyIntensity: 0.55,
    hemiSky: 0x2e3a58, hemiGround: 0x121214, hemiIntensity: 0.4,
    zenith: 0x060a17, horizon: 0x18203a, fog: 0x121828, fogDensity: 0.00042,
    glow: 0x000000, glowAmount: 0, cloudCover: 0.3, cloudLit: 0x495470, cloudShadow: 0x0b0e17,
    stars: 1, moon: 1, exposure: 1.45, wind: 0.45, daylight: 0.05,
  },
  dawn: {
    sunElev: -3, sunAzim: 350, keyElev: 14, keyAzim: 345, key: 0xd0a490, keyIntensity: 1.0,
    hemiSky: 0x6a6a84, hemiGround: 0x2a2420, hemiIntensity: 0.62,
    zenith: 0x1a2440, horizon: 0xb07a6a, fog: 0x5a5260, fogDensity: 0.00048,
    glow: 0xd0805e, glowAmount: 0.7, cloudCover: 0.5, cloudLit: 0xa08088, cloudShadow: 0x2a2838,
    stars: 0.3, moon: 0.3, exposure: 1.3, wind: 0.3, daylight: 0.25,
  },
  overcast: {
    sunElev: 14, sunAzim: 338, key: 0xe8dccc, keyIntensity: 1.25,
    hemiSky: 0xaaa69e, hemiGround: 0x5e5446, hemiIntensity: 1.0,
    zenith: 0x7c838a, horizon: 0xc6bcac, fog: 0xbcb2a2, fogDensity: 0.00055,
    glow: 0xf0d8b8, glowAmount: 0.2, cloudCover: 0.78, cloudLit: 0xdcd4c8, cloudShadow: 0x8c867c,
    stars: 0, moon: 0, exposure: 1.0, wind: 0.2, daylight: 0.8,
  },
  reflection: {
    sunElev: 12, sunAzim: 204, key: 0xffcf98, keyIntensity: 2.3,
    hemiSky: 0xbab4ac, hemiGround: 0x5a4c3a, hemiIntensity: 0.9,
    zenith: 0x55709a, horizon: 0xe8cca4, fog: 0xd8c4a4, fogDensity: 0.00036,
    glow: 0xffc888, glowAmount: 0.7, cloudCover: 0.32, cloudLit: 0xffe2c0, cloudShadow: 0x8c8080,
    stars: 0, moon: 0, exposure: 0.98, wind: 0.15, daylight: 0.85,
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
  /** 0..1 storm cloud and darkness while the gardens are being ruined (set by the App). */
  gloom = 0;
  /** 0..1 airborne dust over the ruined, barren ground (thickens the fog). */
  dust = 0;
  private readonly dustFog = new THREE.Color(0x9a8a72);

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
    return this.live.daylight * (1 - 0.3 * this.gloom);
  }

  get wind(): number {
    return Math.max(this.live.wind, this.gloom * 0.9);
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

  private smoothedGloom = 0;
  private smoothedDust = 0;

  private apply(dt = 1): void {
    const L = this.live;
    this.smoothedGloom += (this.gloom - this.smoothedGloom) * damp(2, dt);
    this.smoothedDust += (this.dust - this.smoothedDust) * damp(2, dt);
    const g = this.smoothedGloom;
    const du = this.smoothedDust;
    // Key light: the sun when it is up, otherwise moonlight / twilight from keyDir.
    this.keyLight.color.copy(L.key);
    this.keyLight.intensity = L.keyIntensity * (1 - 0.2 * g) * (1 - 0.3 * du);
    this.hemi.color.copy(L.hemiSky);
    this.hemi.groundColor.copy(L.hemiGround);
    this.hemi.intensity = L.hemiIntensity * (1 - 0.12 * g);
    this.fog.color.copy(L.fog).lerp(this.dustFog, clamp01(du * 0.5));
    this.fog.density = L.fogDensity * (1 + 1.6 * du + 0.3 * g);
    this.renderer.toneMappingExposure = L.exposure;

    const su = this.sky.uniforms;
    su.uSunDir.value.copy(L.sunDir);
    su.uMoonDir.value.copy(L.keyDir);
    su.uZenith.value.copy(L.zenith).multiplyScalar(1 - 0.5 * g);
    su.uHorizon.value.copy(L.horizon).lerp(this.fog.color, clamp01(du * 0.6));
    su.uFogColor.value.copy(this.fog.color);
    su.uSunColor.value.copy(L.key);
    su.uGlowColor.value.copy(L.glow);
    su.uGlow.value = L.glowAmount * (1 - 0.4 * g);
    su.uStars.value = L.stars;
    su.uMoon.value = L.moon;
    su.uCloudCover.value = Math.min(0.95, L.cloudCover + 0.35 * g);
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

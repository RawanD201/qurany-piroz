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
  /** Direction of the key light when the sun is below the horizon (twilight). */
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
  exposure: number;
  wind: number;
  daylight: number;
}

/** The Quran gives no times of day for these scenes: every preset is an artistic choice. */
const PRESETS: Record<TimeOfDayName, Preset> = {
  dawn: {
    sunElev: 4, sunAzim: 4, key: 0xffa868, keyIntensity: 2.4,
    hemiSky: 0xaeb0c8, hemiGround: 0x5a4838, hemiIntensity: 0.95,
    zenith: 0x34507e, horizon: 0xf2b07c, fog: 0xc89a7c, fogDensity: 0.00016,
    glow: 0xff9a55, glowAmount: 1.1, cloudCover: 0.22, cloudLit: 0xffbe8a, cloudShadow: 0x6a5a70,
    stars: 0.02, exposure: 1.15, wind: 0.2, daylight: 0.6,
  },
  morning: {
    sunElev: 24, sunAzim: 344, key: 0xfff0d6, keyIntensity: 3.0,
    hemiSky: 0xbfd2e6, hemiGround: 0x8c7454, hemiIntensity: 1.0,
    zenith: 0x3f78bd, horizon: 0xd8e0e2, fog: 0xd8d0be, fogDensity: 0.00013,
    glow: 0xffe4b8, glowAmount: 0.45, cloudCover: 0.16, cloudLit: 0xffffff, cloudShadow: 0xa9b2bc,
    stars: 0, exposure: 0.95, wind: 0.3, daylight: 1,
  },
  midday: {
    sunElev: 66, sunAzim: 276, key: 0xfff6e6, keyIntensity: 3.2,
    hemiSky: 0xc4d6ea, hemiGround: 0x9a7e5a, hemiIntensity: 1.05,
    zenith: 0x3a72b8, horizon: 0xd6dde2, fog: 0xd9d3c4, fogDensity: 0.00012,
    glow: 0xfff0d0, glowAmount: 0.25, cloudCover: 0.12, cloudLit: 0xffffff, cloudShadow: 0xb0b8c2,
    stars: 0, exposure: 0.9, wind: 0.35, daylight: 1,
  },
  afternoon: {
    sunElev: 36, sunAzim: 228, key: 0xfff0d8, keyIntensity: 3.0,
    hemiSky: 0xbcd0e2, hemiGround: 0x8a7458, hemiIntensity: 1.0,
    zenith: 0x467cba, horizon: 0xd2dade, fog: 0xd6ccb8, fogDensity: 0.00014,
    glow: 0xffe2b0, glowAmount: 0.4, cloudCover: 0.2, cloudLit: 0xffffff, cloudShadow: 0xa2aab4,
    stars: 0, exposure: 0.92, wind: 0.3, daylight: 1,
  },
  golden: {
    sunElev: 10, sunAzim: 204, key: 0xffb46c, keyIntensity: 2.8,
    hemiSky: 0xc4b6aa, hemiGround: 0x6d5640, hemiIntensity: 0.85,
    zenith: 0x4a6a9a, horizon: 0xf0c08c, fog: 0xe0b98e, fogDensity: 0.00016,
    glow: 0xffad6a, glowAmount: 0.95, cloudCover: 0.26, cloudLit: 0xffd3a0, cloudShadow: 0x8a7a80,
    stars: 0, exposure: 1.0, wind: 0.25, daylight: 0.85,
  },
  dusk: {
    sunElev: -2, sunAzim: 196, keyElev: 9, keyAzim: 198, key: 0xff9a6a, keyIntensity: 0.8,
    hemiSky: 0x7a7896, hemiGround: 0x3a2f2a, hemiIntensity: 0.6,
    zenith: 0x23325a, horizon: 0xdf8a5e, fog: 0x86686a, fogDensity: 0.0002,
    glow: 0xff7a40, glowAmount: 0.95, cloudCover: 0.3, cloudLit: 0xf09a7a, cloudShadow: 0x3a3448,
    stars: 0.2, exposure: 1.2, wind: 0.2, daylight: 0.35,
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
    exposure: p.exposure,
    wind: p.wind,
    daylight: p.daylight,
  };
}

function copyLive(a: Live): Live {
  return {
    ...a,
    sunDir: a.sunDir.clone(),
    keyDir: a.keyDir.clone(),
    key: a.key.clone(),
    hemiSky: a.hemiSky.clone(),
    hemiGround: a.hemiGround.clone(),
    zenith: a.zenith.clone(),
    horizon: a.horizon.clone(),
    fog: a.fog.clone(),
    glow: a.glow.clone(),
    cloudLit: a.cloudLit.clone(),
    cloudShadow: a.cloudShadow.clone(),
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
  out.exposure = lerp(a.exposure, b.exposure, t);
  out.wind = lerp(a.wind, b.wind, t);
  out.daylight = lerp(a.daylight, b.daylight, t);
}

/**
 * Owns the sun (key light), the hemisphere light, the scene fog and the sky
 * uniforms, and blends between presets. `version` increases whenever the
 * lighting settles, so reflections can be refreshed.
 */
export class TimeOfDay implements ITimeOfDay {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  /** A soft, warm fill so roofed halls are not black (scaled with daylight). */
  readonly ambient: THREE.AmbientLight;
  readonly fog: THREE.FogExp2;
  private name: TimeOfDayName = 'morning';
  private from: Live;
  private to: Live;
  private readonly live: Live;
  private t = 1;
  private duration = 0;
  private refreshTimer = 0;
  /** Increments when the environment reflections should be regenerated. */
  version = 0;

  constructor(
    private readonly shared: SharedUniforms,
    private readonly sky: Sky,
    private readonly renderer: THREE.WebGLRenderer,
  ) {
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2);
    this.keyLight.name = 'Sun';
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.ambient = new THREE.AmbientLight(0xffe8cc, 0.3);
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

  get sunDir(): THREE.Vector3 {
    return this.live.sunDir;
  }

  /** Current sky colours (for the reflection environment). */
  get colors(): { zenith: THREE.Color; horizon: THREE.Color; ground: THREE.Color; sun: THREE.Color; glow: THREE.Color } {
    return { zenith: this.sky.uniforms.uZenith.value, horizon: this.sky.uniforms.uHorizon.value, ground: this.live.hemiGround, sun: this.live.key, glow: this.live.glow };
  }

  set(name: TimeOfDayName, seconds = 0): void {
    this.name = name;
    this.from = copyLive(this.live);
    this.to = toLive(PRESETS[name]);
    this.duration = seconds;
    this.t = seconds > 0 ? 0 : 1;
    if (seconds <= 0) {
      lerpLive(this.to, this.to, 1, this.live);
      this.apply();
      this.version++;
    }
  }

  update(dt: number): void {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / Math.max(0.001, this.duration));
      const e = this.t * this.t * (3 - 2 * this.t);
      lerpLive(this.from, this.to, e, this.live);
      // Refresh reflections now and then during a long blend, and when it ends.
      this.refreshTimer -= dt;
      if (this.t >= 1 || this.refreshTimer <= 0) {
        this.refreshTimer = 4;
        this.version++;
      }
    }
    this.apply();
  }

  private apply(): void {
    const L = this.live;
    this.keyLight.color.copy(L.key);
    this.keyLight.intensity = L.keyIntensity;
    this.hemi.color.copy(L.hemiSky);
    this.hemi.groundColor.copy(L.hemiGround);
    this.hemi.intensity = L.hemiIntensity;
    this.ambient.intensity = 0.12 + 0.3 * L.daylight;
    this.fog.color.copy(L.fog);
    this.fog.density = L.fogDensity;
    this.renderer.toneMappingExposure = L.exposure;

    const su = this.sky.uniforms;
    su.uSunDir.value.copy(L.sunDir);
    su.uMoonDir.value.set(0, -1, 0);
    su.uZenith.value.copy(L.zenith);
    su.uHorizon.value.copy(L.horizon);
    su.uFogColor.value.copy(this.fog.color);
    su.uSunColor.value.copy(L.key);
    su.uGlowColor.value.copy(L.glow);
    su.uGlow.value = L.glowAmount;
    su.uStars.value = L.stars;
    su.uMoon.value = 0;
    su.uCloudCover.value = L.cloudCover;
    su.uCloudLit.value.copy(L.cloudLit);
    su.uCloudShadow.value.copy(L.cloudShadow);

    const sh = this.shared;
    sh.uSunDir.value.copy(L.keyDir);
    sh.uSunColor.value.copy(L.key).multiplyScalar(this.keyLight.intensity / 3);
    sh.uSkyColor.value.copy(L.hemiSky).multiplyScalar(this.hemi.intensity);
    sh.uFogColor.value.copy(this.fog.color);
    sh.uFogDensity.value = this.fog.density;
    sh.uWind.value = L.wind;
    sh.uNight.value = clamp01(1 - L.daylight * 1.4);
  }

  /** Key light direction (towards the light). */
  get keyDir(): THREE.Vector3 {
    return this.live.keyDir;
  }
}

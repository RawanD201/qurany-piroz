import * as THREE from 'three';
import { clamp01, damp, lerp } from '../../core/math';
import type { ITimeOfDay, TimeOfDayName } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import type { Sky } from '../../gfx/Sky';
import type { SkyTurn } from '../../gfx/stars/stars';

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
 * Times of day. The Quran states only: departure in "a part of the night"
 * (11:81, 15:65), rescue "in the last watch of the night" (54:34), the Cry "at
 * the sunrise" (15:73), the punishment "early in the morning" (54:38). All
 * colours and the other times are artistic choices.
 */
export const PRESETS: Record<TimeOfDayName, Preset> = {
  afternoon: {
    sunElev: 36, sunAzim: 225, key: 0xffedd0, keyIntensity: 3.5,
    hemiSky: 0xa9c6ea, hemiGround: 0x9a7f5c, hemiIntensity: 0.95,
    zenith: 0x2f66ac, horizon: 0xbfd2de, fog: 0xcfcdc2, fogDensity: 0.00017,
    glow: 0xffe6bc, glowAmount: 0.45, cloudCover: 0.3, cloudLit: 0xffffff, cloudShadow: 0x8f9dae,
    stars: 0, moon: 0, exposure: 0.88, wind: 0.35, daylight: 1,
  },
  golden: {
    sunElev: 11, sunAzim: 202, key: 0xffc08c, keyIntensity: 3.6,
    hemiSky: 0xa3b0cf, hemiGround: 0x84654a, hemiIntensity: 0.88,
    zenith: 0x39619c, horizon: 0xeac193, fog: 0xdcb78c, fogDensity: 0.00023,
    glow: 0xffb67a, glowAmount: 1.05, cloudCover: 0.36, cloudLit: 0xffd2a2, cloudShadow: 0x7f7286,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.3, daylight: 0.85,
  },
  dusk: {
    sunElev: -2.5, sunAzim: 192, keyElev: 12, keyAzim: 196, key: 0xffbc98, keyIntensity: 1.0,
    hemiSky: 0x8093b4, hemiGround: 0x594d40, hemiIntensity: 1.15,
    zenith: 0x24426c, horizon: 0xd6a06c, fog: 0x83807c, fogDensity: 0.00026,
    glow: 0xffa25c, glowAmount: 0.7, cloudCover: 0.36, cloudLit: 0xd2a47c, cloudShadow: 0x454a63,
    stars: 0.22, moon: 0, exposure: 1.12, wind: 0.25, daylight: 0.35,
  },
  night: {
    sunElev: -30, sunAzim: 270, keyElev: 40, keyAzim: 125, key: 0xa0b9f0, keyIntensity: 1.45,
    hemiSky: 0x4a639a, hemiGround: 0x292a38, hemiIntensity: 0.85,
    zenith: 0x0c1730, horizon: 0x2a3954, fog: 0x1f2a42, fogDensity: 0.00032,
    glow: 0x000000, glowAmount: 0, cloudCover: 0.3, cloudLit: 0x566179, cloudShadow: 0x151b2a,
    stars: 1, moon: 1, exposure: 1.2, wind: 0.2, daylight: 0.04,
  },
  predawn: {
    sunElev: -8, sunAzim: 350, keyElev: 26, keyAzim: 140, key: 0x9fb2e6, keyIntensity: 1.05,
    hemiSky: 0x6576ab, hemiGround: 0x3a333e, hemiIntensity: 1.05,
    zenith: 0x13284d, horizon: 0x7d7f88, fog: 0x4a566c, fogDensity: 0.0003,
    glow: 0xd99f6c, glowAmount: 0.55, cloudCover: 0.3, cloudLit: 0x8b8d9c, cloudShadow: 0x262d45,
    stars: 0.62, moon: 0.75, exposure: 1.2, wind: 0.25, daylight: 0.12,
  },
  sunrise: {
    sunElev: 4.5, sunAzim: 352, key: 0xffc294, keyIntensity: 3.0,
    hemiSky: 0x9caccb, hemiGround: 0x6c5b48, hemiIntensity: 0.95,
    zenith: 0x33598f, horizon: 0xf0bd86, fog: 0xc7ab8a, fogDensity: 0.00025,
    glow: 0xffbb80, glowAmount: 1.05, cloudCover: 0.4, cloudLit: 0xffcb9c, cloudShadow: 0x6f6678,
    stars: 0, moon: 0, exposure: 1.0, wind: 0.35, daylight: 0.6,
  },
  wrath: {
    sunElev: 8, sunAzim: 322, key: 0xffc79a, keyIntensity: 3.9,
    hemiSky: 0x9aa1ab, hemiGround: 0x7a6552, hemiIntensity: 1.35,
    zenith: 0x33363d, horizon: 0xb59a7c, fog: 0x8d7f6e, fogDensity: 0.0003,
    glow: 0xffb176, glowAmount: 0.7, cloudCover: 0.82, cloudLit: 0xb3a08c, cloudShadow: 0x2c2d31,
    stars: 0, moon: 0, exposure: 1.02, wind: 1, daylight: 0.45,
  },
  aftermath: {
    sunElev: 24, sunAzim: 330, key: 0xf7e2c4, keyIntensity: 2.3,
    hemiSky: 0xa8b0bb, hemiGround: 0x75675a, hemiIntensity: 0.95,
    zenith: 0x64798f, horizon: 0xc4bcae, fog: 0xb5aa98, fogDensity: 0.00036,
    glow: 0xf0d8b0, glowAmount: 0.35, cloudCover: 0.66, cloudLit: 0xe2dcd2, cloudShadow: 0x7e7f84,
    stars: 0, moon: 0, exposure: 0.95, wind: 0.25, daylight: 0.8,
  },
};

/**
 * The stars over each hour. The Quran dates none of these nights, so which of the real stars stand
 * overhead is an artistic choice; the moon, where there is one, is kept among the stars of the
 * zodiac, the road it really travels.
 */
const EVENING: SkyTurn = { latitude: 31, north: 45, hour: 10 };
export const STARS: Partial<Record<TimeOfDayName, SkyTurn>> = { dusk: EVENING, night: EVENING, predawn: { latitude: 31, north: 45, hour: 14.6 } };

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

export function dirFrom(elev: number, azim: number, out = new THREE.Vector3()): THREE.Vector3 {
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
  private name: TimeOfDayName = 'afternoon';
  private from: Live;
  private to: Live;
  private readonly live: Live;
  private t = 1;
  private duration = 0;
  /** 0..1 extra darkening from the gathered cloud over the township (set by the App). */
  gloom = 0;
  /** 0..1 airborne dust (warms and thickens the fog). */
  dust = 0;
  private readonly dustFog = new THREE.Color(0x9c876c);
  /** Direction and strength of the visible shafts of light, for the picture's last pass. */
  readonly shaftDir = new THREE.Vector3(0, 1, 0);
  readonly shaftColor = new THREE.Color();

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
    sky.turn(EVENING);
    this.apply();
  }

  get current(): TimeOfDayName {
    return this.name;
  }

  get daylight(): number {
    return this.live.daylight * (1 - 0.3 * this.gloom);
  }

  get exposure(): number {
    return this.live.exposure;
  }

  /** 0..1 how cool and quiet the picture is graded. */
  get cool(): number {
    return clamp01(1 - this.live.daylight * 1.6);
  }

  /** 0..1 how far cloud or dust hides the sun. */
  get veil(): number {
    return clamp01(Math.max(this.smoothedGloom * 0.55, this.smoothedDust * 0.7));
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
    // The stars change place with the picture or by day, never before the eyes.
    const stars = STARS[name];
    if (stars && (seconds <= 0 || this.live.stars < 0.03)) this.sky.turn(stars);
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

  private readonly moonHaze = new THREE.Color();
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
    // The low sun still lights the scene from beneath the gathered cloud.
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
    sh.uSkyZenith.value.copy(su.uZenith.value);
    sh.uSkyHorizon.value.copy(su.uHorizon.value);
    // The sun (when it is up) warms the haze in front of it.
    const up = clamp01((L.sunDir.y + 0.16) / 0.2);
    sh.uFogSun.value.copy(up > 0 ? L.sunDir : L.keyDir);
    sh.uFogSunColor.value.copy(L.glow).multiplyScalar(L.glowAmount * up * 0.8 * (1 - 0.4 * g));
    if (L.moon > 0) sh.uFogSunColor.value.add(this.moonHaze.setRGB(0.1, 0.13, 0.19).multiplyScalar(L.moon * (1 - up)));
    this.shaftDir.copy(L.sunDir);
    this.shaftColor.copy(L.glow).multiplyScalar(L.glowAmount * up);
    sh.uFogColor.value.copy(this.fog.color);
    sh.uFogDensity.value = this.fog.density;
    sh.uWind.value = this.wind;
    sh.uWindV.value.set(0.86, 0.5).multiplyScalar(this.wind);
    sh.uNight.value = clamp01(1 - L.daylight * 1.4);
    sh.uWindowGlow.value = clamp01((0.6 - L.daylight) * 2.2);
  }
}

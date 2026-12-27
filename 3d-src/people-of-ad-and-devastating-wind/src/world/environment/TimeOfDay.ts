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
  exposure: number;
  daylight: number;
}

/**
 * Times of day around the storm. The Quran says only that "morning found them"
 * when nothing could be seen but their dwellings (46:25); the afternoon and
 * evening light before the storm, and all colours, are artistic choices. The
 * sun stands in the west-south-west, the direction the storm comes from, so
 * the approaching dust hides it.
 */
const PRESETS: Record<TimeOfDayName, Preset> = {
  afternoon: {
    sunElev: 34, sunAzim: 206, key: 0xfff0d6, keyIntensity: 3.1,
    hemiSky: 0xc4d2e0, hemiGround: 0x9a7c58, hemiIntensity: 1.05,
    zenith: 0x3f78bc, horizon: 0xd8dcd8, fog: 0xdccdb0, fogDensity: 0.00014,
    glow: 0xffe6b8, glowAmount: 0.35, cloudCover: 0.12, cloudLit: 0xffffff, cloudShadow: 0xb0b4b8,
    exposure: 0.9, daylight: 1,
  },
  golden: {
    sunElev: 13, sunAzim: 200, key: 0xffbe78, keyIntensity: 2.8,
    hemiSky: 0xc8bcac, hemiGround: 0x7a6044, hemiIntensity: 0.9,
    zenith: 0x4a6c9c, horizon: 0xf0c896, fog: 0xe2c296, fogDensity: 0.00017,
    glow: 0xffb070, glowAmount: 0.9, cloudCover: 0.16, cloudLit: 0xffd8a8, cloudShadow: 0x9a8a84,
    exposure: 0.98, daylight: 0.88,
  },
  aftermath: {
    sunElev: 16, sunAzim: 16, key: 0xf2dcbc, keyIntensity: 1.9,
    hemiSky: 0xb4aa9a, hemiGround: 0x6a5a48, hemiIntensity: 0.95,
    zenith: 0x7a8794, horizon: 0xd2c2a8, fog: 0xc8b698, fogDensity: 0.00034,
    glow: 0xf2d6a8, glowAmount: 0.4, cloudCover: 0.08, cloudLit: 0xe8e0d0, cloudShadow: 0x9a9284,
    exposure: 0.98, daylight: 0.85,
  },
};

interface Live {
  sunDir: THREE.Vector3;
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
  exposure: number;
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
    exposure: p.exposure,
    daylight: p.daylight,
  };
}

function cloneLive(l: Live): Live {
  return {
    ...l,
    sunDir: l.sunDir.clone(),
    key: l.key.clone(),
    hemiSky: l.hemiSky.clone(),
    hemiGround: l.hemiGround.clone(),
    zenith: l.zenith.clone(),
    horizon: l.horizon.clone(),
    fog: l.fog.clone(),
    glow: l.glow.clone(),
    cloudLit: l.cloudLit.clone(),
    cloudShadow: l.cloudShadow.clone(),
  };
}

function lerpLive(a: Live, b: Live, t: number, out: Live): void {
  out.sunDir.copy(a.sunDir).lerp(b.sunDir, t).normalize();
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
  out.exposure = lerp(a.exposure, b.exposure, t);
  out.daylight = lerp(a.daylight, b.daylight, t);
}

/** Storm values the App writes every frame (see StormState). */
export interface StormLight {
  /** 0..1 haze over the whole sky. */
  haze: number;
  /** 0..1 the sun hidden by dust. */
  dark: number;
  /** 0..1 the storm's nights. */
  night: number;
  /** 0..1 dust around the camera (behind the leading edge). */
  dust: number;
  /** 0..1 how far the camera is inside the storm. */
  inside: number;
  /** 0..1 gustiness (visibility pulses). */
  gust: number;
  /** 0..1 dust still settling in the aftermath (1 = settled). */
  settle: number;
  /** Camera height above the ground (m): the dust is densest near the ground. */
  height: number;
}

const DUST_DAY = new THREE.Color(0xa86e3c);
const DUST_HAZE = new THREE.Color(0xc49a6c);
const DUST_KEY = new THREE.Color(0xffa45c);
const DUST_HEMI = new THREE.Color(0x8e6a46);
const DUST_ZENITH = new THREE.Color(0x6a4a30);

/**
 * Owns the key light (sun), the hemisphere light, the scene fog and the sky
 * uniforms; blends between presets, then layers the storm over them: the
 * horizon hazes, the sun fades, the fog becomes dense, dust-coloured and
 * pulsing with the gusts, and the storm's nights fall almost dark.
 */
export class TimeOfDay implements ITimeOfDay {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly fog: THREE.FogExp2;
  /** Storm values (written by the App each frame). */
  readonly storm: StormLight = { haze: 0, dark: 0, night: 0, dust: 0, inside: 0, gust: 0, settle: 0, height: 2 };
  private name: TimeOfDayName = 'afternoon';
  private from: Live;
  private to: Live;
  private readonly live: Live;
  private t = 1;
  private duration = 0;
  private readonly smooth = { haze: 0, dark: 0, night: 0, dust: 0, inside: 0 };
  private readonly tmpC = new THREE.Color();
  private readonly dustLit = new THREE.Color();

  constructor(
    private readonly shared: SharedUniforms,
    private readonly sky: Sky,
    private readonly renderer: THREE.WebGLRenderer,
  ) {
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2);
    this.keyLight.name = 'Sun';
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.fog = new THREE.FogExp2(0xcccccc, 0.0002);
    this.from = toLive(PRESETS.afternoon);
    this.to = toLive(PRESETS.afternoon);
    this.live = toLive(PRESETS.afternoon);
    this.apply(1, true);
  }

  get current(): TimeOfDayName {
    return this.name;
  }

  /** Light level (0..1) after the storm's darkness. */
  get daylight(): number {
    return this.live.daylight * (1 - 0.6 * this.smooth.dark) * (1 - 0.85 * this.smooth.night);
  }

  /** How strongly the sun lights the scene (0..1); shadows are skipped when it is faint. */
  get sunStrength(): number {
    return clamp01((1 - this.smooth.dark * 1.1) * (1 - this.smooth.night) * (1 - this.smooth.dust));
  }

  get sunDir(): THREE.Vector3 {
    return this.live.sunDir;
  }

  set(name: TimeOfDayName, seconds = 0): void {
    this.name = name;
    this.from = cloneLive(this.live);
    this.to = toLive(PRESETS[name]);
    this.duration = seconds;
    this.t = seconds > 0 ? 0 : 1;
    if (seconds <= 0) {
      lerpLive(this.to, this.to, 1, this.live);
      this.apply(1, true);
    }
  }

  /** Jump the smoothed storm values to their targets (after a chapter jump). */
  snapStorm(): void {
    const s = this.storm;
    this.smooth.haze = s.haze;
    this.smooth.dark = s.dark;
    this.smooth.night = s.night;
    this.smooth.dust = s.dust * s.inside;
    this.smooth.inside = s.inside;
  }

  update(dt: number): void {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / Math.max(0.001, this.duration));
      const e = this.t * this.t * (3 - 2 * this.t);
      lerpLive(this.from, this.to, e, this.live);
    }
    this.apply(dt, false);
  }

  private apply(dt: number, snap: boolean): void {
    const L = this.live;
    const st = this.storm;
    const sm = this.smooth;
    const k = snap ? 1 : damp(2.5, dt);
    sm.haze += (st.haze - sm.haze) * k;
    sm.dark += (st.dark - sm.dark) * k;
    sm.night += (st.night - sm.night) * k;
    sm.dust += (st.dust * st.inside - sm.dust) * damp(4, dt);
    sm.inside += (st.inside - sm.inside) * damp(3, dt);
    const dark = sm.dark;
    const night = sm.night;
    const dust = sm.dust;
    // Overall light level under the dust: dim by day, almost black in the storm's nights.
    const light = (1 - 0.7 * dark) * (1 - 0.9 * night);

    this.keyLight.color.copy(L.key).lerp(DUST_KEY, clamp01(dark * 0.7));
    this.keyLight.intensity = L.keyIntensity * clamp01(1 - 0.92 * dark) * (1 - night) * (1 - 0.6 * dust);
    this.hemi.color.copy(L.hemiSky).lerp(DUST_HEMI, clamp01(Math.max(sm.haze * 0.45, dark)));
    this.hemi.groundColor.copy(L.hemiGround).lerp(DUST_HEMI, clamp01(dark * 0.6)).multiplyScalar(1 - 0.4 * dark);
    this.hemi.intensity = L.hemiIntensity * (1 - 0.45 * dark) * (1 - 0.85 * night) * (1 + 0.15 * dust);

    // Lit dust colour: warm by day, dull brown in the storm, very dark at night.
    this.dustLit.copy(DUST_DAY).lerp(DUST_HAZE, clamp01(1 - dark)).multiplyScalar(lerp(1, 0.42, dark) * (1 - 0.88 * night));
    this.fog.color.copy(L.fog).lerp(DUST_HAZE, clamp01(sm.haze * 0.7)).lerp(this.dustLit, clamp01(Math.max(dark * 0.8, dust)));
    // Visibility: the horizon dims as the haze grows; behind the leading edge it closes in to tens of metres.
    const settleHaze = (1 - st.settle) * 0.5;
    // From high above, the view looks down through the dust rather than along it: thin it out.
    const high = lerp(1, 0.3, clamp01((st.height - 15) / 125));
    this.fog.density = L.fogDensity * (1 + 5 * sm.haze + settleHaze * 6) + dust * (0.0105 + 0.0055 * st.gust) * high;
    this.renderer.toneMappingExposure = L.exposure * (1 + 0.12 * dark * (1 - night)) * (1 + 0.2 * night);

    const su = this.sky.uniforms;
    su.uSunDir.value.copy(L.sunDir);
    su.uZenith.value.copy(L.zenith).lerp(DUST_ZENITH, clamp01(sm.haze * 0.35 + dark * 0.6)).multiplyScalar(light);
    su.uHorizon.value.copy(L.horizon).lerp(DUST_HAZE, clamp01(sm.haze * 0.75)).lerp(this.dustLit, dark).multiplyScalar(lerp(1, light, 0.5));
    su.uFogColor.value.copy(this.fog.color);
    su.uSunColor.value.copy(L.key);
    su.uSunVisible.value = clamp01(1 - dark * 1.15) * (1 - night);
    su.uGlowColor.value.copy(L.glow).lerp(DUST_KEY, dark);
    su.uGlow.value = L.glowAmount * (1 - 0.5 * dark) * (1 - night) + 0.25 * sm.haze * (1 - dark);
    su.uCloudCover.value = L.cloudCover;
    su.uCloudLit.value.copy(L.cloudLit);
    su.uCloudShadow.value.copy(L.cloudShadow);
    su.uDustSky.value.copy(this.dustLit);
    su.uInside.value = clamp01(sm.inside * Math.max(dark, dust));
    su.uHaze.value = sm.haze;

    const sh = this.shared;
    sh.uSunDir.value.copy(L.sunDir);
    sh.uSunColor.value.copy(this.keyLight.color).multiplyScalar(this.keyLight.intensity / 3);
    sh.uSkyColor.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity);
    sh.uFogColor.value.copy(this.fog.color);
    sh.uFogDensity.value = this.fog.density;
    this.tmpC.copy(this.dustLit);
    sh.uDustColor.value.copy(this.tmpC);
    sh.uGloom.value = clamp01(dark * 0.6 + night * 0.4);
  }
}

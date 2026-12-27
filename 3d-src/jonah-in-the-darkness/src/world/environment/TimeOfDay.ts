import * as THREE from 'three';
import { clamp01, smooth01 } from '../../core/math';
import type { ITimeOfDay, TimeOfDayName } from '../../core/types';
import type { SkyUniforms } from './Sky';

/** One lighting preset. Colours are sRGB hex values. */
interface Preset {
  /** Direction towards the key light (sun or moon). */
  keyDir: [number, number, number];
  keyColor: number;
  keyIntensity: number;
  sunDir: [number, number, number];
  sunDisc: number;
  moonDir: [number, number, number];
  moon: number;
  zenith: number;
  horizon: number;
  skyFog: number;
  glowColor: number;
  glow: number;
  stars: number;
  clouds: number;
  cloudLit: number;
  cloudShadow: number;
  /** Air fog (exponential squared). */
  fogColor: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  /** Colour of the deep water seen from above, and of light scattered in it. */
  waterDeep: number;
  waterScatter: number;
  /** Fog and ambient light under water. */
  uwFog: number;
  uwDensity: number;
  exposure: number;
  daylight: number;
}

/**
 * Dusk for the departure, night for the sea and the darkness, dawn and
 * morning for the shore — all artistic choices (the Quran gives no times of
 * day for these scenes). Deep navy and near-black dominate; light is scarce.
 */
const PRESETS: Record<TimeOfDayName, Preset> = {
  dusk: {
    keyDir: [-0.96, 0.12, 0.25],
    keyColor: 0xff9e72,
    keyIntensity: 0.9,
    sunDir: [-0.97, -0.035, 0.24],
    sunDisc: 0,
    moonDir: [0.5, 0.25, -0.8],
    moon: 0.25,
    zenith: 0x0a1630,
    horizon: 0x40304a,
    skyFog: 0x3a2c3c,
    glowColor: 0xf0884a,
    glow: 1.1,
    stars: 0.25,
    clouds: 0.35,
    cloudLit: 0xd88a68,
    cloudShadow: 0x2a2236,
    fogColor: 0x2c2533,
    fogDensity: 0.00042,
    hemiSky: 0x34405e,
    hemiGround: 0x0b0d12,
    hemiIntensity: 0.9,
    waterDeep: 0x050f1c,
    waterScatter: 0x14303e,
    uwFog: 0x0a1c2a,
    uwDensity: 0.026,
    exposure: 0.95,
    daylight: 0.25,
  },
  night: {
    keyDir: [-0.48, 0.42, 0.5],
    keyColor: 0x9cb2d8,
    keyIntensity: 0.42,
    sunDir: [0.3, -0.6, -0.7],
    sunDisc: 0,
    moonDir: [-0.55, 0.3, 0.6],
    moon: 0.9,
    zenith: 0x01030a,
    horizon: 0x08111f,
    skyFog: 0x070d18,
    glowColor: 0x22324e,
    glow: 0.5,
    stars: 1,
    clouds: 0.3,
    cloudLit: 0x2a3348,
    cloudShadow: 0x05070c,
    fogColor: 0x060b14,
    fogDensity: 0.0006,
    hemiSky: 0x1b2642,
    hemiGround: 0x020306,
    hemiIntensity: 0.55,
    waterDeep: 0x01060d,
    waterScatter: 0x041624,
    uwFog: 0x061624,
    uwDensity: 0.016,
    exposure: 1.05,
    daylight: 0,
  },
  dawn: {
    keyDir: [0.93, 0.16, -0.3],
    keyColor: 0xffc08a,
    keyIntensity: 3.0,
    sunDir: [0.95, 0.045, -0.3],
    sunDisc: 1,
    moonDir: [-0.6, 0.35, 0.7],
    moon: 0.1,
    zenith: 0x1c3058,
    horizon: 0xe6a27c,
    skyFog: 0x9a8288,
    glowColor: 0xffaa68,
    glow: 1.0,
    stars: 0.08,
    clouds: 0.38,
    cloudLit: 0xffc6a0,
    cloudShadow: 0x5a5470,
    fogColor: 0x8d7d84,
    fogDensity: 0.00034,
    hemiSky: 0x7a8cb4,
    hemiGround: 0x4a3c30,
    hemiIntensity: 1.7,
    waterDeep: 0x082a3e,
    waterScatter: 0x2a6870,
    uwFog: 0x124454,
    uwDensity: 0.02,
    exposure: 0.82,
    daylight: 0.65,
  },
  morning: {
    keyDir: [0.72, 0.42, -0.36],
    keyColor: 0xfff0d8,
    keyIntensity: 3.6,
    sunDir: [0.72, 0.42, -0.36],
    sunDisc: 1,
    moonDir: [-0.6, 0.35, 0.7],
    moon: 0,
    zenith: 0x3a6aa8,
    horizon: 0xc6d4de,
    skyFog: 0xb8c6d0,
    glowColor: 0xfff0d0,
    glow: 0.45,
    stars: 0,
    clouds: 0.32,
    cloudLit: 0xffffff,
    cloudShadow: 0x8a96a8,
    fogColor: 0xb4c2cc,
    fogDensity: 0.00026,
    hemiSky: 0xa8c0e0,
    hemiGround: 0x6a5c4c,
    hemiIntensity: 1.8,
    waterDeep: 0x0a3550,
    waterScatter: 0x2c7c88,
    uwFog: 0x175a6a,
    uwDensity: 0.02,
    exposure: 0.72,
    daylight: 1,
  },
};

interface Blend {
  keyDir: THREE.Vector3;
  keyColor: THREE.Color;
  keyIntensity: number;
  sunDir: THREE.Vector3;
  sunDisc: number;
  moonDir: THREE.Vector3;
  moon: number;
  zenith: THREE.Color;
  horizon: THREE.Color;
  skyFog: THREE.Color;
  glowColor: THREE.Color;
  glow: number;
  stars: number;
  clouds: number;
  cloudLit: THREE.Color;
  cloudShadow: THREE.Color;
  fogColor: THREE.Color;
  fogDensity: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  waterDeep: THREE.Color;
  waterScatter: THREE.Color;
  uwFog: THREE.Color;
  uwDensity: number;
  exposure: number;
  daylight: number;
}

function toBlend(p: Preset): Blend {
  const v = (a: [number, number, number]) => new THREE.Vector3(...a).normalize();
  const c = (h: number) => new THREE.Color().setHex(h);
  return {
    keyDir: v(p.keyDir),
    keyColor: c(p.keyColor),
    keyIntensity: p.keyIntensity,
    sunDir: v(p.sunDir),
    sunDisc: p.sunDisc,
    moonDir: v(p.moonDir),
    moon: p.moon,
    zenith: c(p.zenith),
    horizon: c(p.horizon),
    skyFog: c(p.skyFog),
    glowColor: c(p.glowColor),
    glow: p.glow,
    stars: p.stars,
    clouds: p.clouds,
    cloudLit: c(p.cloudLit),
    cloudShadow: c(p.cloudShadow),
    fogColor: c(p.fogColor),
    fogDensity: p.fogDensity,
    hemiSky: c(p.hemiSky),
    hemiGround: c(p.hemiGround),
    hemiIntensity: p.hemiIntensity,
    waterDeep: c(p.waterDeep),
    waterScatter: c(p.waterScatter),
    uwFog: c(p.uwFog),
    uwDensity: p.uwDensity,
    exposure: p.exposure,
    daylight: p.daylight,
  };
}

function mixInto(out: Blend, a: Blend, b: Blend, t: number): void {
  for (const key of Object.keys(out) as Array<keyof Blend>) {
    const o = out[key];
    const x = a[key];
    const y = b[key];
    if (o instanceof THREE.Vector3) o.copy(x as THREE.Vector3).lerp(y as THREE.Vector3, t).normalize();
    else if (o instanceof THREE.Color) o.copy(x as THREE.Color).lerp(y as THREE.Color, t);
    else (out[key] as number) = (x as number) + ((y as number) - (x as number)) * t;
  }
}

/** Water colours shared with the ocean material. */
export interface WaterUniforms {
  uDeep: THREE.IUniform<THREE.Color>;
  uScatter: THREE.IUniform<THREE.Color>;
  uKeyDir: THREE.IUniform<THREE.Vector3>;
  uKeyColor: THREE.IUniform<THREE.Color>;
  uFogColor: THREE.IUniform<THREE.Color>;
  uFogDensity: THREE.IUniform<number>;
  uUwFog: THREE.IUniform<THREE.Color>;
  uUwDensity: THREE.IUniform<number>;
}

/**
 * Blends lighting presets and writes them to the lights, the sky uniforms and
 * the water uniforms. The App reads the fog values to set the scene fog for
 * the camera's medium (air, water or the enclosed darkness).
 */
export class TimeOfDay implements ITimeOfDay {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly water: WaterUniforms;
  private _current: TimeOfDayName = 'night';
  private from: Blend = toBlend(PRESETS.night);
  private to: Blend = toBlend(PRESETS.night);
  readonly value: Blend = toBlend(PRESETS.night);
  private t = 1;
  private duration = 0;

  constructor(private readonly sky: SkyUniforms) {
    this.keyLight = new THREE.DirectionalLight(0xffffff, 1);
    this.keyLight.name = 'KeyLight';
    this.hemi = new THREE.HemisphereLight(0x000000, 0x000000, 1);
    this.hemi.name = 'Ambient';
    this.water = {
      uDeep: { value: new THREE.Color() },
      uScatter: { value: new THREE.Color() },
      uKeyDir: { value: new THREE.Vector3(0, 1, 0) },
      uKeyColor: { value: new THREE.Color() },
      uFogColor: { value: new THREE.Color() },
      uFogDensity: { value: 0.0005 },
      uUwFog: { value: new THREE.Color() },
      uUwDensity: { value: 0.02 },
    };
    this.apply();
  }

  get current(): TimeOfDayName {
    return this._current;
  }

  get daylight(): number {
    return this.value.daylight;
  }

  set(name: TimeOfDayName, seconds = 0): void {
    this._current = name;
    if (seconds <= 0) {
      this.to = toBlend(PRESETS[name]);
      mixInto(this.value, this.to, this.to, 1);
      this.from = toBlend(PRESETS[name]);
      this.t = 1;
      this.duration = 0;
    } else {
      // Start from wherever the current blend is.
      this.from = toBlend(PRESETS[name]);
      mixInto(this.from, this.value, this.value, 0);
      this.to = toBlend(PRESETS[name]);
      this.t = 0;
      this.duration = seconds;
    }
    this.apply();
  }

  update(dt: number): void {
    if (this.t < 1) {
      this.t = clamp01(this.t + (this.duration > 0 ? dt / this.duration : 1));
      mixInto(this.value, this.from, this.to, smooth01(this.t));
      this.apply();
    }
  }

  private apply(): void {
    const v = this.value;
    const s = this.sky;
    s.uSunDir.value.copy(v.sunDir);
    s.uMoonDir.value.copy(v.moonDir);
    s.uZenith.value.copy(v.zenith);
    s.uHorizon.value.copy(v.horizon);
    s.uSkyFog.value.copy(v.skyFog);
    s.uSunColor.value.copy(v.keyColor);
    s.uGlowColor.value.copy(v.glowColor);
    s.uGlow.value = v.glow;
    s.uSunDisc.value = v.sunDisc;
    s.uStars.value = v.stars;
    s.uMoon.value = v.moon;
    s.uCloudCover.value = v.clouds;
    s.uCloudLit.value.copy(v.cloudLit);
    s.uCloudShadow.value.copy(v.cloudShadow);
    this.keyLight.color.copy(v.keyColor);
    this.keyLight.intensity = v.keyIntensity;
    this.hemi.color.copy(v.hemiSky);
    this.hemi.groundColor.copy(v.hemiGround);
    this.hemi.intensity = v.hemiIntensity;
    const w = this.water;
    w.uDeep.value.copy(v.waterDeep);
    w.uScatter.value.copy(v.waterScatter);
    w.uKeyDir.value.copy(v.keyDir);
    w.uKeyColor.value.copy(v.keyColor).multiplyScalar(v.keyIntensity);
    w.uFogColor.value.copy(v.fogColor);
    w.uFogDensity.value = v.fogDensity;
    w.uUwFog.value.copy(v.uwFog);
    w.uUwDensity.value = v.uwDensity;
  }

  /** Places the key light relative to a focus point (for consistent shading). */
  placeKeyLight(focus: THREE.Vector3): void {
    this.keyLight.position.copy(focus).addScaledVector(this.value.keyDir, 400);
    this.keyLight.target.position.copy(focus);
    this.keyLight.target.updateMatrixWorld();
  }

  dispose(): void {
    this.keyLight.dispose();
    this.hemi.dispose();
  }
}

import * as THREE from 'three';
import type { Heavens, ITimeOfDay, StageId, TimeOfDayName } from '../../core/types';
import { clamp01, degToRad, lerp, smooth01 } from '../../core/math';
import type { Sky } from '../../gfx/Sky';
import type { SkyTurn } from '../../gfx/stars/stars';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * Lighting presets. The Quran speaks of the night, of the star and the moon going down and of the
 * sun rising (6:76-78); every other time of day, and all colours and angles, are artistic choices.
 *
 * Angles: elevation above the horizon; azimuth clockwise from north (-z). Colours are sRGB.
 */
interface Preset {
  sun: [number, number];
  moon: [number, number];
  /** Direction of the key (shadow-casting) light: the sun, the moon or the brightening sky. */
  key: [number, number];
  keyColor: number;
  keyIntensity: number;
  ambientSky: number;
  ambientGround: number;
  ambient: number;
  zenith: number;
  horizon: number;
  ground: number;
  fog: number;
  fogDensity: number;
  glow: number;
  glowAmount: number;
  clouds: number;
  cloudLit: number;
  cloudShadow: number;
  stars: number;
  moonVis: number;
  storm: number;
  exposure: number;
  wind: number;
  daylight: number;
}

export const PRESETS: Record<TimeOfDayName, Preset> = {
  afternoon: {
    sun: [33, 262], moon: [-30, 0], key: [33, 262],
    keyColor: 0xffecd0, keyIntensity: 3.5,
    ambientSky: 0xa9c6ea, ambientGround: 0x9a8160, ambient: 0.95,
    zenith: 0x2c63aa, horizon: 0xbfd4e2, ground: 0x8e8572, fog: 0xc9d2d4, fogDensity: 0.00012,
    glow: 0xffe6bc, glowAmount: 0.45, clouds: 0.3, cloudLit: 0xffffff, cloudShadow: 0x8f9dae,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.88, wind: 0.35, daylight: 1,
  },
  dusk: {
    sun: [1.5, 291], moon: [12, 60], key: [8, 291],
    keyColor: 0xffa670, keyIntensity: 1.9,
    ambientSky: 0x8594b6, ambientGround: 0x6a5442, ambient: 1.0,
    zenith: 0x2a4a78, horizon: 0xe0a56c, ground: 0x5d4a40, fog: 0xa08c7a, fogDensity: 0.0002,
    glow: 0xffa050, glowAmount: 0.9, clouds: 0.38, cloudLit: 0xe8ae7e, cloudShadow: 0x50526a,
    stars: 0.1, moonVis: 0, storm: 0, exposure: 1.02, wind: 0.3, daylight: 0.5,
  },
  // The night that covered him (6:76): clear, and dark until the moon is up.
  starry: {
    sun: [-28, 0], moon: [-20, 100], key: [44, 262],
    keyColor: 0x9fb4e4, keyIntensity: 0.62,
    ambientSky: 0x44598c, ambientGround: 0x262833, ambient: 0.8,
    zenith: 0x0a0f1c, horizon: 0x1d2739, ground: 0x0b101c, fog: 0x151d2b, fogDensity: 0.00013,
    glow: 0x000000, glowAmount: 0, clouds: 0.08, cloudLit: 0x171d2a, cloudShadow: 0x0a0e17,
    stars: 1, moonVis: 0, storm: 0, exposure: 1.3, wind: 0.22, daylight: 0.03,
  },
  night: {
    sun: [-28, 180], moon: [34, -86], key: [34, -86],
    keyColor: 0xa6bff2, keyIntensity: 1.55,
    ambientSky: 0x4a639a, ambientGround: 0x2a2b36, ambient: 0.85,
    zenith: 0x0c1730, horizon: 0x2a3954, ground: 0x0b101c, fog: 0x1f2a42, fogDensity: 0.00018,
    glow: 0x000000, glowAmount: 0, clouds: 0.26, cloudLit: 0x566179, cloudShadow: 0x151b2a,
    stars: 1, moonVis: 1, storm: 0, exposure: 1.2, wind: 0.35, daylight: 0.04,
  },
  predawn: {
    sun: [-6, 62], moon: [22, -72], key: [18, 62],
    keyColor: 0xa9b8e2, keyIntensity: 1.15,
    ambientSky: 0x6c7fb0, ambientGround: 0x3e3a42, ambient: 1.1,
    zenith: 0x16305c, horizon: 0x9a8f96, ground: 0x23252e, fog: 0x5d6a80, fogDensity: 0.00017,
    glow: 0xe8a56c, glowAmount: 0.7, clouds: 0.32, cloudLit: 0x9a98a4, cloudShadow: 0x2a324b,
    stars: 0.5, moonVis: 0.6, storm: 0, exposure: 1.2, wind: 0.4, daylight: 0.22,
  },
  sunrise: {
    sun: [5, 68], moon: [10, -80], key: [7, 68],
    keyColor: 0xffb87c, keyIntensity: 3.3,
    ambientSky: 0x9fb0d0, ambientGround: 0x86705a, ambient: 1.05,
    zenith: 0x355f9c, horizon: 0xf2c390, ground: 0x6a5d56, fog: 0xcfb496, fogDensity: 0.00014,
    glow: 0xffb468, glowAmount: 1.05, clouds: 0.38, cloudLit: 0xffd0a2, cloudShadow: 0x74708a,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.95, wind: 0.5, daylight: 0.75,
  },
  forenoon: {
    sun: [52, 150], moon: [-20, 0], key: [52, 150],
    keyColor: 0xffe6c4, keyIntensity: 3.4,
    ambientSky: 0xa6c2e4, ambientGround: 0x97836a, ambient: 1.0,
    zenith: 0x2f69b0, horizon: 0xc9d9e2, ground: 0x7a7468, fog: 0xc9d4d8, fogDensity: 0.00011,
    glow: 0xffdcae, glowAmount: 0.6, clouds: 0.32, cloudLit: 0xffffff, cloudShadow: 0x93a1b4,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.9, wind: 0.4, daylight: 1,
  },
  morning: {
    sun: [24, 88], moon: [-20, 0], key: [24, 88],
    keyColor: 0xffe6c4, keyIntensity: 3.4,
    ambientSky: 0xa6c2e4, ambientGround: 0x97836a, ambient: 1.0,
    zenith: 0x2f69b0, horizon: 0xc9d9e2, ground: 0x7a7468, fog: 0xc9d4d8, fogDensity: 0.00011,
    glow: 0xffdcae, glowAmount: 0.6, clouds: 0.32, cloudLit: 0xffffff, cloudShadow: 0x93a1b4,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.9, wind: 0.4, daylight: 1,
  },
};

/**
 * The stars over each hour. The Quran dates none of these nights, so which of the real stars stand
 * overhead is an artistic choice; the moon, where there is one, is kept among the stars of the
 * zodiac, the road it really travels.
 */
const LATITUDE: Record<StageId, number> = { town: 31.5, hills: 31.5, valley: 21.4 };
/** Star time at night and before dawn: over the valley the Milky Way rises, elsewhere Orion goes down. */
const HOURS: Record<StageId, readonly [night: number, predawn: number]> = { town: [10, 11.7], hills: [10, 11.7], valley: [14.2, 10.5] };
export function starsOver(name: TimeOfDayName, stage: StageId): SkyTurn | null {
  if (name !== 'dusk' && name !== 'starry' && name !== 'night' && name !== 'predawn') return null;
  return { latitude: LATITUDE[stage], north: 0, hour: HOURS[stage][name === 'predawn' ? 1 : 0] };
}

const DIRS = ['sun', 'moon', 'key'] as const;
const COLORS = ['keyColor', 'ambientSky', 'ambientGround', 'zenith', 'horizon', 'ground', 'fog', 'glow', 'cloudLit', 'cloudShadow'] as const;
const NUMBERS = ['keyIntensity', 'ambient', 'fogDensity', 'glowAmount', 'clouds', 'stars', 'moonVis', 'storm', 'exposure', 'wind', 'daylight'] as const;

type State = Record<(typeof DIRS)[number], THREE.Vector3> & Record<(typeof COLORS)[number], THREE.Color> & Record<(typeof NUMBERS)[number], number>;

export function dirFrom([elev, az]: [number, number]): THREE.Vector3 {
  const e = degToRad(elev);
  const a = degToRad(az);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
}

function toState(name: TimeOfDayName): State {
  const p = PRESETS[name];
  const s = {} as State;
  for (const k of DIRS) s[k] = dirFrom(p[k]);
  for (const k of COLORS) s[k] = new THREE.Color(p[k]);
  for (const k of NUMBERS) s[k] = p[k];
  return s;
}

function cloneState(a: State): State {
  const s = {} as State;
  for (const k of DIRS) s[k] = a[k].clone();
  for (const k of COLORS) s[k] = a[k].clone();
  for (const k of NUMBERS) s[k] = a[k];
  return s;
}

function blendInto(out: State, a: State, b: State, t: number): void {
  for (const k of DIRS) out[k].copy(a[k]).lerp(b[k], t).normalize();
  for (const k of COLORS) out[k].copy(a[k]).lerp(b[k], t);
  for (const k of NUMBERS) out[k] = lerp(a[k], b[k], t);
}

/**
 * Owns the key directional light, the hemisphere light, the scene fog and the
 * sky, and writes every light and fog value the shaders share. Blends between
 * presets.
 */
export class TimeOfDay implements ITimeOfDay {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemiLight: THREE.HemisphereLight;
  readonly fog: THREE.FogExp2;
  /** Direction and strength of the visible shafts of light, for the picture's last pass. */
  readonly shaftDir = new THREE.Vector3(0, 1, 0);
  readonly shaftColor = new THREE.Color();
  private name: TimeOfDayName = 'morning';
  private from: State;
  private to: State;
  private readonly cur: State;
  private t = 1;
  private duration = 0;
  /** What the scene itself puts in the sky, when the story is about the sky. */
  heavens: Heavens | null = null;
  /** The land that is shown; set before set(). */
  stage: StageId = 'town';
  private readonly tmp = new THREE.Color();

  constructor(
    private readonly shared: SharedUniforms,
    private readonly sky: Sky,
    private readonly renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
  ) {
    this.cur = toState('morning');
    this.from = cloneState(this.cur);
    this.to = cloneState(this.cur);
    this.keyLight = new THREE.DirectionalLight(0xffffff, 1);
    this.keyLight.name = 'keyLight';
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.hemiLight.name = 'hemiLight';
    this.fog = new THREE.FogExp2(0xcdd6dc, 0.0002);
    scene.fog = this.fog;
    this.apply();
  }

  get current(): TimeOfDayName {
    return this.name;
  }

  get daylight(): number {
    return this.cur.daylight;
  }

  get wind(): number {
    return this.cur.wind;
  }

  get exposure(): number {
    return this.cur.exposure;
  }

  /** 0..1 how cool and quiet the picture is graded. */
  get cool(): number {
    return clamp01(1 - this.cur.daylight * 1.6);
  }

  /** 0..1 how far cloud hides the sun. */
  get veil(): number {
    return this.cur.storm;
  }

  set(name: TimeOfDayName, seconds = 0): void {
    this.name = name;
    this.from = cloneState(this.cur);
    // The stars change place with the picture or by day, never before the eyes.
    const stars = starsOver(name, this.stage);
    if (stars && (seconds <= 0 || this.cur.stars < 0.03)) this.sky.turn(stars);
    this.to = toState(name);
    this.duration = Math.max(0, seconds);
    this.t = this.duration > 0 ? 0 : 1;
    if (this.duration === 0) blendInto(this.cur, this.from, this.to, 1);
  }

  update(dt: number): void {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + (this.duration > 0 ? dt / this.duration : 1));
      blendInto(this.cur, this.from, this.to, smooth01(this.t));
    }
    this.apply();
  }

  private apply(): void {
    const s = this.cur;
    const u = this.shared;
    const storm = s.storm;
    const { heavens } = this;
    const moon = heavens ? heavens.moon.dir : s.moon;
    // A moon low in the sky gives less light.
    const moonVis = heavens ? heavens.moon.power * smooth01(clamp01((moon.y + 0.01) / 0.05)) : s.moonVis;
    const byMoon = heavens ? moonVis * clamp01(0.25 + moon.y * 1.6) : 0;

    this.fog.color.copy(s.fog);
    this.fog.density = s.fogDensity;
    this.keyLight.color.copy(s.keyColor);
    this.keyLight.intensity = s.keyIntensity + byMoon * 0.95 * (1 - s.daylight);
    this.hemiLight.color.copy(s.ambientSky);
    this.hemiLight.groundColor.copy(s.ambientGround);
    this.hemiLight.intensity = s.ambient;
    this.renderer.toneMappingExposure = s.exposure;

    const k = this.sky.uniforms;
    k.uSunDir.value.copy(s.sun);
    k.uMoonDir.value.copy(moon);
    k.uZenith.value.copy(s.zenith);
    k.uHorizon.value.copy(s.horizon);
    k.uFogColor.value.copy(this.fog.color);
    k.uSunColor.value.copy(s.keyColor).multiplyScalar(1 - storm);
    k.uGlowColor.value.copy(s.glow);
    k.uGlow.value = s.glowAmount;
    k.uStars.value = s.stars * (1 - storm);
    k.uMoon.value = moonVis * (1 - storm * 0.9);
    k.uCloudCover.value = Math.min(0.95, s.clouds);
    k.uCloudLit.value.copy(s.cloudLit);
    if (byMoon > 0) k.uCloudLit.value.add(this.tmp.setRGB(0.08, 0.1, 0.145).multiplyScalar(byMoon * (1 - s.daylight)));
    k.uCloudShadow.value.copy(s.cloudShadow);
    k.uStar.value = heavens ? heavens.star.power : 0;
    if (heavens) {
      k.uStarDir.value.copy(heavens.star.dir);
      this.sky.turn(heavens.turn);
    }

    u.uSunDir.value.copy(s.sun);
    u.uMoonDir.value.copy(moon);
    // The light that casts shadows leans towards the moon while the moon is what lights the ground.
    u.uLightDir.value.copy(s.key);
    if (byMoon > 0.02 && s.daylight < 0.3) u.uLightDir.value.copy(moon).setY(Math.max(moon.y, 0.22)).normalize();
    u.uLightColor.value.copy(this.keyLight.color).multiplyScalar(this.keyLight.intensity);
    u.uSunColor.value.copy(u.uLightColor.value).multiplyScalar(1 / 3);
    u.uAmbientSky.value.copy(s.ambientSky).multiplyScalar(s.ambient);
    u.uAmbientGround.value.copy(s.ambientGround).multiplyScalar(s.ambient);
    const wind = Math.max(s.wind, storm * 0.9);
    u.uWindV.value.set(0.55 * wind, -0.83 * wind);
    u.uFogColor.value.copy(this.fog.color);
    u.uFogDensity.value = this.fog.density;
    // The sun (when it is up) warms the haze in front of it; at night the moon silvers it.
    const up = clamp01((s.sun.y + 0.16) / 0.2) * (1 - 0.7 * storm);
    u.uFogSun.value.copy(moonVis > 0.5 ? moon : s.sun);
    u.uFogSunColor.value.copy(s.glow).multiplyScalar(s.glowAmount * up * 0.7);
    if (moonVis > 0) u.uFogSunColor.value.add(this.tmp.setRGB(0.09, 0.12, 0.18).multiplyScalar(moonVis * (1 - up)));
    this.shaftDir.copy(s.sun);
    this.shaftColor.copy(s.glow).multiplyScalar(s.glowAmount * up);
  }

  /** Positions the key light (and its shadow camera) around a focus point. */
  placeKeyLight(focus: THREE.Vector3, distance = 700): void {
    const dir = this.shared.uLightDir.value;
    this.keyLight.target.position.copy(focus);
    this.keyLight.position.copy(focus).addScaledVector(dir, distance);
    this.keyLight.target.updateMatrixWorld();
  }
}

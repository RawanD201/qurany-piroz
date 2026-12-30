import * as THREE from 'three';
import type { ITimeOfDay, TimeOfDayName } from '../../core/types';
import { clamp01, degToRad, lerp, smooth01 } from '../../core/math';
import type { Sky } from '../../gfx/Sky';
import type { SkyTurn } from '../../gfx/stars/stars';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * Lighting presets. Only two of them are anchored in the Quran: the departure
 * by night (20:77, 26:52, 44:23) and the pursuers overtaking them at sunrise
 * (26:60). All colours, angles and other times of day are artistic choices.
 *
 * Angles: elevation above the horizon; azimuth measured from -z (across the
 * sea, towards the far shore) towards +x. Colours are sRGB.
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
    sun: [33, 144], moon: [-30, 0], key: [33, 144],
    keyColor: 0xffecd0, keyIntensity: 3.5,
    ambientSky: 0xa9c6ea, ambientGround: 0x9a8160, ambient: 0.95,
    zenith: 0x2c63aa, horizon: 0xbfd4e2, ground: 0x8e8572, fog: 0xc9d2d4, fogDensity: 0.00012,
    glow: 0xffe6bc, glowAmount: 0.45, clouds: 0.3, cloudLit: 0xffffff, cloudShadow: 0x8f9dae,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.88, wind: 0.35, daylight: 1,
  },
  // The shade of the clouds over the people (2:57).
  clouded: {
    sun: [46, 120], moon: [-30, 0], key: [52, 120],
    keyColor: 0xf3ece0, keyIntensity: 1.55,
    ambientSky: 0xb4c2d2, ambientGround: 0x94836b, ambient: 1.35,
    zenith: 0x5b7ea6, horizon: 0xcfd6d8, ground: 0x847a68, fog: 0xc4c9c8, fogDensity: 0.00015,
    glow: 0xfff0d8, glowAmount: 0.4, clouds: 0.72, cloudLit: 0xf4f3f0, cloudShadow: 0x8a93a0,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.95, wind: 0.35, daylight: 0.95,
  },
  dusk: {
    sun: [1.5, 196], moon: [12, 60], key: [8, 196],
    keyColor: 0xffa670, keyIntensity: 1.9,
    ambientSky: 0x8594b6, ambientGround: 0x6a5442, ambient: 1.0,
    zenith: 0x2a4a78, horizon: 0xe0a56c, ground: 0x5d4a40, fog: 0xa08c7a, fogDensity: 0.0002,
    glow: 0xffa050, glowAmount: 0.9, clouds: 0.38, cloudLit: 0xe8ae7e, cloudShadow: 0x50526a,
    stars: 0.1, moonVis: 0, storm: 0, exposure: 1.02, wind: 0.3, daylight: 0.5,
  },
  storm: {
    sun: [24, 150], moon: [-30, 0], key: [38, 150],
    keyColor: 0xd6dbe0, keyIntensity: 1.35,
    ambientSky: 0x8b96a4, ambientGround: 0x5f574c, ambient: 1.25,
    zenith: 0x39424e, horizon: 0x7d868c, ground: 0x47453f, fog: 0x79817f, fogDensity: 0.00034,
    glow: 0x9aa0a4, glowAmount: 0.25, clouds: 0.92, cloudLit: 0x9aa3a8, cloudShadow: 0x2e343c,
    stars: 0, moonVis: 0, storm: 1, exposure: 1.02, wind: 0.95, daylight: 0.62,
  },
  night: {
    sun: [-28, 180], moon: [36, -38], key: [36, -38],
    keyColor: 0xa6bff2, keyIntensity: 1.55,
    ambientSky: 0x4a639a, ambientGround: 0x2a2b36, ambient: 0.85,
    zenith: 0x0c1730, horizon: 0x2a3954, ground: 0x0b101c, fog: 0x1f2a42, fogDensity: 0.00018,
    glow: 0x000000, glowAmount: 0, clouds: 0.26, cloudLit: 0x566179, cloudShadow: 0x151b2a,
    stars: 1, moonVis: 1, storm: 0, exposure: 1.2, wind: 0.35, daylight: 0.04,
  },
  predawn: {
    sun: [-6, 14], moon: [22, -72], key: [18, 4],
    keyColor: 0xa9b8e2, keyIntensity: 1.15,
    ambientSky: 0x6c7fb0, ambientGround: 0x3e3a42, ambient: 1.1,
    zenith: 0x16305c, horizon: 0x9a8f96, ground: 0x23252e, fog: 0x5d6a80, fogDensity: 0.00017,
    glow: 0xe8a56c, glowAmount: 0.7, clouds: 0.32, cloudLit: 0x9a98a4, cloudShadow: 0x2a324b,
    stars: 0.5, moonVis: 0.6, storm: 0, exposure: 1.2, wind: 0.4, daylight: 0.22,
  },
  sunrise: {
    sun: [5, 13], moon: [10, -80], key: [7, 13],
    keyColor: 0xffb87c, keyIntensity: 3.3,
    ambientSky: 0x9fb0d0, ambientGround: 0x86705a, ambient: 1.05,
    zenith: 0x355f9c, horizon: 0xf2c390, ground: 0x6a5d56, fog: 0xcfb496, fogDensity: 0.00014,
    glow: 0xffb468, glowAmount: 1.05, clouds: 0.38, cloudLit: 0xffd0a2, cloudShadow: 0x74708a,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.95, wind: 0.5, daylight: 0.75,
  },
  // High in the forenoon (20:59).
  forenoon: {
    sun: [52, 152], moon: [-20, 0], key: [52, 152],
    keyColor: 0xffe6c4, keyIntensity: 3.4,
    ambientSky: 0xa6c2e4, ambientGround: 0x97836a, ambient: 1.0,
    zenith: 0x2f69b0, horizon: 0xc9d9e2, ground: 0x7a7468, fog: 0xc9d4d8, fogDensity: 0.00011,
    glow: 0xffdcae, glowAmount: 0.6, clouds: 0.32, cloudLit: 0xffffff, cloudShadow: 0x93a1b4,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.9, wind: 0.4, daylight: 1,
  },
  morning: {
    sun: [24, 34], moon: [-20, 0], key: [24, 34],
    keyColor: 0xffe6c4, keyIntensity: 3.4,
    ambientSky: 0xa6c2e4, ambientGround: 0x97836a, ambient: 1.0,
    zenith: 0x2f69b0, horizon: 0xc9d9e2, ground: 0x7a7468, fog: 0xc9d4d8, fogDensity: 0.00011,
    glow: 0xffdcae, glowAmount: 0.6, clouds: 0.32, cloudLit: 0xffffff, cloudShadow: 0x93a1b4,
    stars: 0, moonVis: 0, storm: 0, exposure: 0.9, wind: 0.4, daylight: 1,
  },
};

/**
 * In the lands outside Egypt north is -z and the sun takes its summer course over them; by the sea the
 * light is placed for the crossing instead. Azimuth of the sun, clockwise from north.
 */
const LAND_SUN: Partial<Record<TimeOfDayName, number>> = { predawn: 62, sunrise: 68, morning: 88, clouded: 150, forenoon: 150, storm: 250, afternoon: 262, dusk: 291 };

/**
 * The stars over each hour. The Quran dates none of these nights, so which of the real stars stand
 * overhead is an artistic choice; the moon, where there is one, is kept among the stars of the
 * zodiac, the road it really travels.
 */
const EVENING_LAND: SkyTurn = { latitude: 29, north: 45, hour: 10.5 };
const EVENING_SEA: SkyTurn = { latitude: 29, north: -113, hour: 1.2 };
export function starsOver(name: TimeOfDayName, land: boolean): SkyTurn | null {
  if (name === 'predawn') return { latitude: 29, north: 0, hour: land ? 12.4 : 10.5 };
  return name === 'dusk' || name === 'night' ? (land ? EVENING_LAND : EVENING_SEA) : null;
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

function toState(name: TimeOfDayName, land = false): State {
  const p = PRESETS[name];
  const s = {} as State;
  const az = land ? LAND_SUN[name] : undefined;
  for (const k of DIRS) s[k] = dirFrom(az !== undefined && k !== 'moon' ? [p[k][0], az] : p[k]);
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

/** What the air between two mountains of water looks like. */
const PASSAGE_FOG = new THREE.Color(0x5f8f94);
const STORM_FOG = new THREE.Color(0x79817f);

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
  private stormOverride = 0;
  /** The sun of the lands outside Egypt; set before set(). */
  land = false;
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
    sky.turn(EVENING_SEA);
    this.apply(0);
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
    return Math.max(this.cur.storm, this.stormOverride);
  }

  set(name: TimeOfDayName, seconds = 0): void {
    this.name = name;
    this.from = cloneState(this.cur);
    // The stars change place with the picture or by day, never before the eyes.
    const stars = starsOver(name, this.land);
    if (stars && (seconds <= 0 || this.cur.stars < 0.03)) this.sky.turn(stars);
    this.to = toState(name, this.land);
    this.duration = Math.max(0, seconds);
    this.t = this.duration > 0 ? 0 : 1;
    if (this.duration === 0) blendInto(this.cur, this.from, this.to, 1);
  }

  /** Extra storminess (0..1) layered on top of the preset (used by the rain effect). */
  setStormOverride(amount: number): void {
    this.stormOverride = clamp01(amount);
  }

  update(dt: number, corridorFactor: number): void {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + (this.duration > 0 ? dt / this.duration : 1));
      blendInto(this.cur, this.from, this.to, smooth01(this.t));
    }
    this.apply(corridorFactor);
  }

  private apply(corridorFactor: number): void {
    const s = this.cur;
    const u = this.shared;
    const storm = Math.max(s.storm, this.stormOverride);
    const extra = Math.max(0, storm - s.storm);

    // Air: a little teal and thinner between the walls of water.
    this.tmp.copy(s.fog).lerp(PASSAGE_FOG, corridorFactor * 0.28 * (0.25 + 0.75 * s.daylight)).lerp(STORM_FOG, extra * 0.8 * s.daylight);
    this.fog.color.copy(this.tmp);
    this.fog.density = Math.max(s.fogDensity, extra * 0.00034) * (1 - corridorFactor * 0.25);

    this.keyLight.color.copy(s.keyColor);
    this.keyLight.intensity = s.keyIntensity * (1 - 0.55 * extra);
    this.hemiLight.color.copy(s.ambientSky);
    this.hemiLight.groundColor.copy(s.ambientGround);
    this.hemiLight.intensity = s.ambient;
    this.renderer.toneMappingExposure = s.exposure;

    const k = this.sky.uniforms;
    k.uSunDir.value.copy(s.sun);
    k.uMoonDir.value.copy(s.moon);
    k.uZenith.value.copy(s.zenith).multiplyScalar(1 - 0.45 * extra);
    k.uHorizon.value.copy(s.horizon).lerp(this.fog.color, extra * 0.7);
    k.uFogColor.value.copy(this.fog.color);
    k.uSunColor.value.copy(s.keyColor).multiplyScalar(1 - storm);
    k.uGlowColor.value.copy(s.glow);
    k.uGlow.value = s.glowAmount * (1 - 0.6 * extra);
    k.uStars.value = s.stars * (1 - storm);
    k.uMoon.value = s.moonVis * (1 - storm * 0.9);
    k.uCloudCover.value = Math.min(0.95, Math.max(s.clouds, storm * 0.92));
    k.uCloudLit.value.copy(s.cloudLit);
    k.uCloudShadow.value.copy(s.cloudShadow);

    u.uSunDir.value.copy(s.sun);
    u.uMoonDir.value.copy(s.moon);
    u.uLightDir.value.copy(s.key);
    u.uLightColor.value.copy(this.keyLight.color).multiplyScalar(this.keyLight.intensity);
    u.uSunColor.value.copy(u.uLightColor.value).multiplyScalar(1 / 3);
    u.uSkyZenith.value.copy(k.uZenith.value);
    u.uSkyHorizon.value.copy(k.uHorizon.value);
    u.uSkyGround.value.copy(s.ground);
    u.uSunGlow.value.copy(s.glow).multiplyScalar(k.uGlow.value);
    u.uSunDisc.value.copy(s.keyColor).multiplyScalar(s.sun.y > -0.02 ? 16 * (1 - storm) : 0);
    u.uMoonVisibility.value = k.uMoon.value;
    u.uStarVisibility.value = k.uStars.value;
    u.uAmbientSky.value.copy(s.ambientSky).multiplyScalar(s.ambient);
    u.uAmbientGround.value.copy(s.ambientGround).multiplyScalar(s.ambient);
    u.uCloudCover.value = k.uCloudCover.value;
    u.uCloudLit.value.copy(s.cloudLit);
    u.uStorm.value = storm;
    const wind = Math.max(s.wind, storm * 0.9);
    u.uWind.value.set(0.55, -0.83, wind);
    u.uWindV.value.set(0.55 * wind, -0.83 * wind);
    u.uFogColor.value.copy(this.fog.color);
    u.uFogDensity.value = this.fog.density;
    // The sun (when it is up) warms the haze in front of it; at night the moon silvers it.
    const up = clamp01((s.sun.y + 0.16) / 0.2) * (1 - 0.7 * storm);
    u.uFogSun.value.copy(s.moonVis > 0.5 ? s.moon : s.sun);
    u.uFogSunColor.value.copy(s.glow).multiplyScalar(s.glowAmount * up * 0.7);
    if (s.moonVis > 0) u.uFogSunColor.value.add(this.tmp.setRGB(0.09, 0.12, 0.18).multiplyScalar(s.moonVis * (1 - up)));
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

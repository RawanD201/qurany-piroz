import * as THREE from 'three';
import { clamp01, lerp, smoothstep } from '../../core/math';
import type { SeasonState, TimeView } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { celestialPole, declinationDeg, seasonAt, sunDirectionFor } from '../time';
import type { Sky } from './Sky';

/** Sun elevations (degrees) at which the colour stops below apply. */
const ELEV = [-18, -9, -4, 0, 4, 10, 25, 50];

/** sRGB colour stops by sun elevation (artistic). */
const STOPS = {
  zenith: [0x05080f, 0x0b1428, 0x1a2a50, 0x2d4472, 0x3a5a8c, 0x3f6aa6, 0x467ab8, 0x4a80c0],
  horizon: [0x0b111d, 0x1c2238, 0x5a4a62, 0xd88a5c, 0xf0b07a, 0xe8c7a0, 0xd0d6da, 0xc8d4dc],
  fog: [0x0d121c, 0x1d2333, 0x4a4252, 0x9a7666, 0xc8a084, 0xcfc0a8, 0xc4c6c2, 0xbcc4c6],
  sun: [0xff7a3a, 0xff7a3a, 0xff7a3a, 0xff8a4a, 0xffa868, 0xffc890, 0xffe8cc, 0xfff4e6],
  hemiSky: [0x101828, 0x1e2a44, 0x3a4060, 0x8a7a8a, 0xa8a4b0, 0xb4c0d0, 0xbcd0e2, 0xc0d4e6],
  hemiGround: [0x0c0a0c, 0x16120f, 0x2a221c, 0x5a4636, 0x6e5642, 0x7c654c, 0x8a7458, 0x8f7a5c],
  glow: [0x000000, 0x401a10, 0xa0482a, 0xff7a40, 0xff9a58, 0xffc890, 0xffe2b0, 0xffe8c0],
  cloudLit: [0x1a1f2c, 0x30344a, 0x8a6a78, 0xf0a07a, 0xffc8a0, 0xfff0e0, 0xffffff, 0xffffff],
  cloudShadow: [0x07090f, 0x111522, 0x302a3c, 0x6a5068, 0x8a7a88, 0x9aa0ac, 0xa2aab4, 0xa8b0ba],
};
const NUM = {
  hemiIntensity: [0.32, 0.36, 0.42, 0.55, 0.7, 0.9, 1.05, 1.1],
  glow: [0, 0.2, 0.7, 1.0, 1.0, 0.7, 0.35, 0.25],
  stars: [1, 0.85, 0.35, 0.05, 0, 0, 0, 0],
  exposure: [1.5, 1.42, 1.25, 1.1, 1.0, 0.98, 0.95, 0.92],
  fogDensity: [0.00024, 0.00024, 0.00022, 0.0002, 0.00019, 0.00017, 0.00016, 0.00015],
};

const COLORS = Object.fromEntries(Object.entries(STOPS).map(([k, v]) => [k, v.map((c) => new THREE.Color(c))])) as Record<keyof typeof STOPS, THREE.Color[]>;

function stopIndex(e: number): { i: number; t: number } {
  if (e <= ELEV[0]) return { i: 0, t: 0 };
  for (let i = 0; i < ELEV.length - 1; i++) {
    if (e < ELEV[i + 1]) return { i, t: (e - ELEV[i]) / (ELEV[i + 1] - ELEV[i]) };
  }
  return { i: ELEV.length - 2, t: 1 };
}

function colorAt(list: THREE.Color[], s: { i: number; t: number }, out: THREE.Color): THREE.Color {
  return out.copy(list[s.i]).lerp(list[s.i + 1], s.t);
}

function numAt(list: number[], s: { i: number; t: number }): number {
  return lerp(list[s.i], list[s.i + 1], s.t);
}

/** The averaged look of a day during a fast time-lapse (no day/night flicker). */
const AVG = {
  zenith: new THREE.Color(0x2f4a74),
  horizon: new THREE.Color(0x9eaab6),
  fog: new THREE.Color(0x9aa4ac),
  sun: new THREE.Color(0xfff0dc),
  hemiSky: new THREE.Color(0x9fb2c8),
  hemiGround: new THREE.Color(0x6e5c48),
  glow: new THREE.Color(0xffe0b0),
  cloudLit: new THREE.Color(0xe8ecf0),
  cloudShadow: new THREE.Color(0x8a929c),
  keyIntensity: 1.75,
  hemiIntensity: 0.85,
  glowAmount: 0.15,
  stars: 0.1,
  exposure: 1.06,
  fogDensity: 0.00018,
  daylight: 0.55,
};

/**
 * Turns the clock into light: the sun's position, sky colours, fog, the key
 * and hemisphere lights, the seasons, and the light reaching the cave mouth.
 * All of it is an artistic visualisation (see world/time.ts).
 */
export class Atmosphere {
  readonly keyLight: THREE.DirectionalLight;
  readonly hemi: THREE.HemisphereLight;
  readonly fog: THREE.FogExp2;
  /** Exposure before the App's adaptation to the dark of the cave. */
  exposure = 1;
  daylight = 1;
  wind = 0.35;
  season: SeasonState = seasonAt(160);
  sunElevation = 30;
  private readonly sun = new THREE.Vector3();
  private readonly moon = new THREE.Vector3();
  private readonly key = new THREE.Vector3();
  private readonly avgKey = new THREE.Vector3();
  private readonly c = new THREE.Color();
  private readonly c2 = new THREE.Color();
  private readonly pole = new THREE.Vector3();
  private cloudTime = 0;

  constructor(
    private readonly shared: SharedUniforms,
    private readonly sky: Sky,
  ) {
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2);
    this.keyLight.name = 'KeyLight';
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.fog = new THREE.FogExp2(0xcccccc, 0.00018);
    const p = celestialPole();
    this.pole.set(p.x, p.y, p.z);
  }

  update(tv: TimeView, realDt: number): void {
    const decl = declinationDeg(tv.dayOfYear);
    const s = sunDirectionFor(decl, tv.hour);
    this.sun.set(s.x, s.y, s.z);
    // A moon opposite the sun (artistic: always bright enough to see by at night).
    const m = sunDirectionFor(-decl * 0.8, (tv.hour + 12) % 24);
    this.moon.set(m.x, m.y, m.z);
    const elev = (Math.asin(Math.max(-1, Math.min(1, this.sun.y))) * 180) / Math.PI;
    this.sunElevation = elev;
    const st = stopIndex(elev);
    const b = tv.dayBlur;
    this.season = seasonAt(tv.dayOfYear, tv.seasonBlur);

    // Key light: the sun, or the moon at night.
    const sunUp = smoothstep(-5, -1.5, elev);
    this.key.copy(this.moon).lerp(this.sun, sunUp);
    if (this.key.y < 0.06) this.key.y = 0.06;
    this.key.normalize();
    // Averaged day: light from the noon sun of the (mean) season.
    const nd = sunDirectionFor(decl * (1 - tv.seasonBlur), 12);
    this.avgKey.set(nd.x, Math.max(0.2, nd.y), nd.z).normalize();
    const keyDir = this.key.lerp(this.avgKey, b).normalize();

    const sunI = smoothstep(-2, 8, elev) * lerp(1.8, 3.2, smoothstep(5, 40, elev));
    const moonI = 0.42 * (1 - smoothstep(-8, -2, elev));
    const keyI = lerp(sunI + moonI, AVG.keyIntensity, b);
    const keyCol = elev > -3 ? colorAt(COLORS.sun, st, this.c) : this.c.setHex(0x9fb4e0);
    if (elev > -5 && elev <= -3) keyCol.lerp(this.c2.setHex(0x9fb4e0), (-3 - elev) / 2);
    keyCol.lerp(AVG.sun, b);
    this.keyLight.color.copy(keyCol);
    this.keyLight.intensity = keyI;

    colorAt(COLORS.hemiSky, st, this.hemi.color).lerp(AVG.hemiSky, b);
    colorAt(COLORS.hemiGround, st, this.hemi.groundColor).lerp(AVG.hemiGround, b);
    this.hemi.intensity = lerp(numAt(NUM.hemiIntensity, st), AVG.hemiIntensity, b);
    colorAt(COLORS.fog, st, this.fog.color).lerp(AVG.fog, b);
    this.fog.density = lerp(numAt(NUM.fogDensity, st), AVG.fogDensity, b);
    this.exposure = lerp(numAt(NUM.exposure, st), AVG.exposure, b);
    this.daylight = lerp(smoothstep(-8, 8, elev), AVG.daylight, b);

    // Sky.
    const su = this.sky.uniforms;
    su.uSunDir.value.copy(this.sun);
    su.uMoonDir.value.copy(this.moon);
    colorAt(COLORS.zenith, st, su.uZenith.value).lerp(AVG.zenith, b);
    colorAt(COLORS.horizon, st, su.uHorizon.value).lerp(AVG.horizon, b);
    su.uFogColor.value.copy(this.fog.color);
    su.uSunColor.value.copy(colorAt(COLORS.sun, st, this.c2));
    colorAt(COLORS.glow, st, su.uGlowColor.value).lerp(AVG.glow, b);
    su.uGlow.value = lerp(numAt(NUM.glow, st), AVG.glowAmount, b);
    su.uStars.value = lerp(numAt(NUM.stars, st), AVG.stars, b);
    su.uMoon.value = (1 - smoothstep(-6, 2, elev)) * smoothstep(-0.05, 0.05, this.moon.y) * (1 - b);
    // Clouds come and go from day to day; in a time-lapse they drift quickly and thin out.
    const cover = 0.12 + 0.36 * clamp01(0.5 + 0.5 * Math.sin(tv.days * 0.9) * Math.sin(tv.days * 0.23 + 1.3));
    su.uCloudCover.value = lerp(cover, 0.22, b);
    colorAt(COLORS.cloudLit, st, su.uCloudLit.value).lerp(AVG.cloudLit, b);
    colorAt(COLORS.cloudShadow, st, su.uCloudShadow.value).lerp(AVG.cloudShadow, b);
    this.cloudTime += realDt * Math.min(40, 1 + tv.rate * 6);
    su.uCloudTime.value = this.cloudTime;
    su.uTrail.value = b;
    su.uPole.value.copy(this.pole);
    su.uDeclSin.value = Math.sin(((decl * (1 - tv.seasonBlur)) * Math.PI) / 180);
    su.uDeclSpread.value = Math.sin((23.44 * Math.PI) / 180) * tv.seasonBlur;

    // Shared uniforms for custom materials.
    const sh = this.shared;
    sh.uSunDir.value.copy(keyDir);
    sh.uTrueSunDir.value.copy(this.sun);
    sh.uSunColor.value.copy(this.keyLight.color).multiplyScalar(this.keyLight.intensity / 3);
    sh.uSkyColor.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity);
    sh.uGroundColor.value.copy(this.hemi.groundColor).multiplyScalar(this.hemi.intensity);
    sh.uFogColor.value.copy(this.fog.color);
    sh.uFogDensity.value = this.fog.density;
    sh.uWind.value = this.wind;
    sh.uNight.value = clamp01(1 - this.daylight * 1.3);
    sh.uDaylight.value = this.daylight;
    sh.uDayBlur.value = b;
    sh.uGreen.value = this.season.green;
    sh.uLeaf.value = this.season.leaf;
    sh.uAutumn.value = this.season.autumn;
    sh.uSnow.value = this.season.snow;
    // Light entering the mouth: the sky it faces plus light reflected from the sunlit valley.
    const bounce = Math.max(0, keyDir.y) * this.keyLight.intensity * 0.09;
    sh.uMouthLight.value.copy(this.hemi.color).multiplyScalar(this.hemi.intensity * 0.6);
    sh.uMouthLight.value.r += bounce * 1.0;
    sh.uMouthLight.value.g += bounce * 0.92;
    sh.uMouthLight.value.b += bounce * 0.8;
  }
}

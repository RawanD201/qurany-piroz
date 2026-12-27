import * as THREE from 'three';
import { clamp, clamp01 } from '../../core/math';
import type { FrameContext, IEffects, QualityProfile } from '../../core/types';
import { CAMPFIRES, LOCATIONS, PASSAGE_LENGTH, terrainHeight } from '../layout';
import { type SeaState, SEA_FULLY_CLOSED_FRONT, SEA_FULLY_OPEN_FRONT } from '../seaMath';
import type { SharedUniforms } from '../sharedUniforms';
import {
  GLSL_SPRAY_LIGHT,
  type ParticleUniforms,
  createParticleMaterial,
  createParticleUniforms,
  createSeedGeometry,
  createStreakGeometry,
  createStreakMaterial,
} from './particleMaterial';

export interface EffectsOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  getSeaState: () => Readonly<SeaState>;
}

type When = 'walls' | 'opening' | 'closing' | 'rain' | 'swarm' | 'embers';

interface System {
  object: THREE.Points | THREE.Mesh;
  material: THREE.ShaderMaterial;
  maxCount: number;
  when: When;
}

/** Windowed, world-anchored along-passage coordinate for a seed in [0,1). */
const GLSL_WINDOW = /* glsl */ `
float windowS(float seed, float win, out float edge) {
  float f = fract(seed - uWindowS / win);
  edge = 1.0 - smoothstep(0.36, 0.5, abs(f - 0.5));
  return uWindowS + (f - 0.5) * win;
}
/** Where along the crest a burst of spray is happening right now (0..1). Bursts come and go. */
float jetActivity(float s, float side, float T) {
  float a = vnoise(vec2(s * 0.045 + side * 17.0, T * 0.45));
  float b = vnoise(vec2(s * 0.13 + side * 5.0, T * 1.3));
  return smoothstep(0.45, 0.85, a * 0.7 + b * 0.3);
}
`;

const PARS = GLSL_WINDOW + GLSL_SPRAY_LIGHT;

// ------------------------------------------------------------------ mist (soft, irregular wisps)

/** Veils of fine spray torn off the crests by the wind. */
const CREST_MIST = /* glsl */ `
  float edge;
  float s = windowS(aSeed.x, 1300.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(4.0, 8.0, aSeed.w);
  float tt = uTime * (1.0 - 0.6 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 91.7, cycle));
  float r2 = hash12(vec2(aSeed.z * 53.3, cycle + 7.0));
  s += (r1 - 0.5) * 10.0;
  float line = crestLine(s, side);
  float top = heapHeight(s, side, line);
  float tsec = age * life;
  vec2 wind = uWind.xy * (2.0 + 9.0 * uWind.z);
  vec3 p0 = vec3(corridorCenterX(s) + side * (line + r2 * 9.0 - 3.0), top + 0.6, -s);
  pos = p0 + vec3(-side * (0.6 + r2 * 2.5), 1.2 + r1 * 2.6, (r2 - 0.5) * 1.5) * tsec + vec3(wind.x, 0.0, wind.y) * tsec * 0.8;
  pos.y -= 0.12 * tsec * tsec;
  sizeM = mix(4.0, 12.0, r2) * (0.6 + age * 1.6);
  ageOut = age;
  float jet = 0.3 + 0.7 * jetActivity(s, side, uTime);
  alpha = smoothstep(0.0, 0.18, age) * (1.0 - smoothstep(0.55, 1.0, age)) * 0.12 * jet * gapOpen(s) * (1.0 - smoothstep(0.3, 0.6, closeU(s))) * smoothstep(3.0, 16.0, top) * edge;
  color = sprayLight(pos, 1.0);
`;

/** Clouds of spray standing at the foot of the falling water. They keep to the walls: the path between stays clear and dry. */
const BASE_MIST = /* glsl */ `
  float edge;
  float s = windowS(aSeed.x, 1000.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(6.0, 12.0, aSeed.w);
  float tt = uTime * (1.0 - 0.5 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 17.3, cycle));
  float r2 = hash12(vec2(aSeed.z * 29.1, cycle + 11.0));
  float bay = wallBay(s, side);
  float hw = corridorHalfWidth(s) + bay;
  float tsec = age * life;
  float high = smoothstep(4.0, 40.0, wallTopY(s) - passageFloorY(s));
  pos = vec3(corridorCenterX(s) + side * (hw + 1.0 - r1 * 6.0), passageFloorY(s) + 0.5 + (r2 * 4.0 + tsec * (0.5 + 1.1 * r2)) * high, -s + (uWind.y * 0.8 - 0.4) * tsec);
  sizeM = mix(5.0, 15.0, r2) * (0.5 + 0.7 * high) * (0.7 + 0.6 * age);
  ageOut = age * 0.8;
  alpha = sin(3.14159 * age) * 0.2 * gapOpen(s) * (1.0 - smoothstep(0.0, 0.4, closeU(s))) * edge * high;
  color = sprayLight(pos, 0.95);
`;

/** Clouds of spray boiling up where the sea is tearing apart. */
const FRONT_MIST = /* glsl */ `
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(2.6, 5.4, aSeed.w);
  float tt = uTime / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 13.7, cycle));
  float r2 = hash12(vec2(aSeed.w * 41.3, cycle + 5.0));
  float r3 = hash12(vec2(aSeed.y * 77.1, cycle + 9.0));
  float s = uOpenFront + 60.0 - (OPEN_BAND * 0.72 + 60.0) * r1;
  float o = openU(s);
  float k = smoothstep(0.0, 0.05, o) * (1.0 - smoothstep(0.42, 0.72, o)) * step(4.0, s) * step(s, PASSAGE_LENGTH - 4.0) * min(shoreRamp(s) * 2.0, 1.0);
  float line = max(crestLine(s, side), 0.0);
  float tsec = age * life;
  float inside = step(0.55, r3);
  vec3 p0 = inside > 0.5
    ? vec3(corridorCenterX(s) + side * line * r2, passageFloorY(s) + max(troughDepth(s, line * r2, side), 0.0) + 1.0, -s)
    : vec3(corridorCenterX(s) + side * (line + r2 * 9.0 - 4.0), heapHeight(s, side, line + r2 * 9.0) + 0.5, -s);
  float power = 0.35 + 0.65 * shoreRamp(s);
  pos = p0 + vec3(side * mix(-4.0, 7.0, r2), mix(4.0, 15.0, r1 * r2 + 0.2), (r1 - 0.5) * 5.0) * tsec * power;
  pos.y -= 0.75 * tsec * tsec;
  sizeM = mix(6.0, 20.0, r2) * (0.55 + age * 1.5) * power;
  ageOut = age;
  alpha = smoothstep(0.0, 0.12, age) * (1.0 - smoothstep(0.45, 1.0, age)) * 0.5 * k;
  color = sprayLight(pos, 1.4);
`;

/** The great surge of spray where the two sides fall upon each other. */
const CLOSE_MIST = /* glsl */ `
  float life = mix(3.0, 6.4, aSeed.w);
  float tt = uTime / life + aSeed.z;
  float age = fract(tt);
  float cycle = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 19.7, cycle));
  float r2 = hash12(vec2(aSeed.w * 23.3, cycle + 2.0));
  float r3 = hash12(vec2(aSeed.y * 31.1, cycle + 5.0));
  float c0 = 0.1 + 0.72 * r1;
  float s = PASSAGE_LENGTH - uCloseFront + CLOSE_BAND * c0;
  float side = r2 < 0.5 ? -1.0 : 1.0;
  float k = step(4.0, s) * step(s, PASSAGE_LENGTH - 4.0) * min(shoreRamp(s) * 1.6, 1.0) * step(0.001, uCloseFront);
  float tsec = age * life;
  float line = max(crestLine(s, side), 0.0);
  float meet = smoothstep(0.32, 0.5, c0);
  // First at the feet of the falling crests, then out of the middle where they meet.
  float lateral = mix(line * (0.45 + 0.6 * r3), (r3 - 0.5) * 26.0, meet);
  float base = mix(passageFloorY(s) + max(troughDepth(s, abs(lateral), side), 0.0), heapHeight(s, side, abs(lateral)) + 4.0, meet);
  vec3 p0 = vec3(corridorCenterX(s) + side * lateral, base, -s);
  float power = 0.35 + 0.65 * shoreRamp(s);
  pos = p0 + vec3((r3 - 0.5) * 13.0, mix(5.0, 24.0, pow(r1 * r2, 0.5)) * mix(0.6, 1.0, meet), (r2 - 0.5) * 9.0) * tsec * power;
  pos.y -= 1.1 * tsec * tsec;
  sizeM = mix(8.0, 26.0, r3) * (0.5 + age * 1.5) * power;
  ageOut = age;
  alpha = smoothstep(0.0, 0.1, age) * (1.0 - smoothstep(0.45, 1.0, age)) * 0.62 * k * (1.0 - smoothstep(0.62, 0.82, c0));
  color = sprayLight(pos, 1.5);
`;

// ------------------------------------------------------------------ droplets (motion-blurred streaks)

/** Droplets thrown up from the crests in bursts and falling back. */
const CREST_JETS = /* glsl */ `
  float edge;
  float s = windowS(aSeed.x, 700.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(1.3, 2.8, aSeed.w);
  float tt = T * (1.0 - 0.6 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 91.7, seq));
  float r2 = hash12(vec2(aSeed.z * 53.3, seq + 7.0));
  float r3 = hash12(vec2(aSeed.w * 11.1, seq + 3.0));
  s += (r1 - 0.5) * 4.0;
  float line = crestLine(s, side);
  float top = heapHeight(s, side, line);
  float jet = jetActivity(s, side, T - age * life);
  float tsec = age * life;
  vec2 wind = uWind.xy * (2.0 + 8.0 * uWind.z);
  vec3 p0 = vec3(corridorCenterX(s) + side * (line + r2 * 4.0 - 2.5), top + 0.2, -s);
  float up = mix(2.0, 12.0, r1 * r1) * (0.4 + 0.7 * jet);
  vec3 v0 = vec3(-side * mix(-1.5, 6.0, r3), up, (r2 - 0.5) * 3.0);
  pos = p0 + v0 * tsec + vec3(wind.x, 0.0, wind.y) * tsec * 0.5;
  pos.y -= 0.5 * 9.81 * tsec * tsec;
  pos.y = max(pos.y, passageFloorY(s));
  widthM = mix(0.05, 0.16, r2);
  alpha = 0.5 * jet * gapOpen(s) * (1.0 - smoothstep(0.2, 0.5, closeU(s))) * smoothstep(3.0, 14.0, top) * edge * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.75, 1.0, age));
  color = dropletLight(pos, 1.05);
`;

/** Water flung clear of the faces as it falls. */
const FACE_STREAKS = /* glsl */ `
  float edge;
  float s = windowS(aSeed.x, 600.0, edge);
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(2.4, 4.2, aSeed.w);
  float tt = T * (1.0 - 0.6 * uCalm) / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 33.1, seq));
  float r2 = hash12(vec2(aSeed.w * 71.9, seq + 3.0));
  s += (r1 - 0.5) * 3.0;
  float line = crestLine(s, side);
  float top = heapHeight(s, side, line);
  float floorY = passageFloorY(s);
  float tsec = age * life;
  float y = top - r1 * 9.0 - 0.5 * 9.81 * 0.85 * tsec * tsec;
  pos = vec3(corridorCenterX(s) + side * (line - 5.0 - mix(0.3, 1.5, r2) * tsec), y, -s);
  widthM = mix(0.06, 0.2, r2);
  alpha = 0.38 * gapOpen(s) * (1.0 - smoothstep(0.0, 0.3, closeU(s))) * step(floorY + 0.3, y) * smoothstep(0.0, 0.06, age) * edge * smoothstep(5.0, 18.0, top);
  color = dropletLight(pos, 1.0);
`;

/** Violent jets where the sea is tearing open. */
const FRONT_JETS = /* glsl */ `
  float side = aSeed.y < 0.5 ? -1.0 : 1.0;
  float life = mix(1.5, 3.4, aSeed.w);
  float tt = T / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 13.7, seq));
  float r2 = hash12(vec2(aSeed.w * 41.3, seq + 5.0));
  float r3 = hash12(vec2(aSeed.y * 7.7, seq + 9.0));
  float s = uOpenFront + 40.0 - (OPEN_BAND * 0.6 + 40.0) * r1;
  float o = openU(s);
  float k = smoothstep(0.0, 0.05, o) * (1.0 - smoothstep(0.4, 0.68, o)) * step(4.0, s) * step(s, PASSAGE_LENGTH - 4.0) * min(shoreRamp(s) * 2.0, 1.0);
  float line = max(crestLine(s, side), 0.0);
  float tsec = age * life;
  float lat = line + r2 * 14.0 - 6.0;
  vec3 p0 = vec3(corridorCenterX(s) + side * lat, heapHeight(s, side, max(lat, line)) - 1.0, -s);
  float power = 0.4 + 0.6 * shoreRamp(s);
  vec3 v0 = vec3(side * mix(-9.0, 12.0, r3), mix(7.0, 27.0, r1 * r2 + 0.15), (r1 - 0.5) * 9.0) * power;
  pos = p0 + v0 * tsec;
  pos.y -= 0.5 * 9.81 * tsec * tsec;
  widthM = mix(0.09, 0.3, r3);
  alpha = 0.7 * k * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.75, 1.0, age));
  color = dropletLight(pos, 1.1);
`;

/** Torrents of water thrown up where the two sides meet. */
const CLOSE_JETS = /* glsl */ `
  float life = mix(1.8, 3.9, aSeed.w);
  float tt = T / life + aSeed.z;
  float age = fract(tt);
  seq = floor(tt);
  float r1 = hash12(vec2(aSeed.x * 19.7, seq));
  float r2 = hash12(vec2(aSeed.w * 23.3, seq + 2.0));
  float r3 = hash12(vec2(aSeed.y * 31.1, seq + 5.0));
  float c0 = 0.2 + 0.5 * r1;
  float s = PASSAGE_LENGTH - uCloseFront + CLOSE_BAND * c0;
  float side = r2 < 0.5 ? -1.0 : 1.0;
  float k = step(4.0, s) * step(s, PASSAGE_LENGTH - 4.0) * min(shoreRamp(s) * 1.6, 1.0) * step(0.001, uCloseFront);
  float tsec = age * life;
  float line = max(crestLine(s, side), 0.0);
  float meet = smoothstep(0.34, 0.5, c0);
  float lateral = mix(line, (r3 - 0.5) * 20.0, meet);
  vec3 p0 = vec3(corridorCenterX(s) + side * lateral, heapHeight(s, side, abs(lateral)), -s);
  float power = 0.4 + 0.6 * shoreRamp(s);
  vec3 v0 = vec3(-side * 12.0 * (1.0 - meet) * r3 + (r3 - 0.5) * 20.0 * meet, mix(3.0, 34.0, pow(r1 * r2, 0.45)) * mix(0.35, 1.0, meet), (r2 - 0.5) * 16.0) * power;
  pos = p0 + v0 * tsec;
  pos.y -= 0.5 * 9.81 * tsec * tsec;
  widthM = mix(0.14, 0.5, r3);
  alpha = 0.85 * k * smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.75, 1.0, age));
  color = dropletLight(pos, 1.1);
`;

const RAIN_PARS = /* glsl */ `
  uniform float uRain;
`;
const RAIN = /* glsl */ `
  float W = 70.0;
  float H = 45.0;
  float fx = fract(aSeed.x - uCameraPos.x / W) - 0.5;
  float fz = fract(aSeed.z - uCameraPos.z / W) - 0.5;
  float ft = aSeed.y - T * 15.0 / H;
  float fall = fract(ft);
  seq = floor(ft);
  pos = vec3(uCameraPos.x + fx * W, uCameraPos.y - H * 0.35 + fall * H, uCameraPos.z + fz * W);
  pos.xz += uWind.xy * (fall - 0.5) * 7.0;
  widthM = 0.025;
  alpha = 0.32 * uRain * step(aSeed.w, uRain * 1.2 + 0.1) * smoothstep(0.0, 0.08, fall) * (1.0 - smoothstep(0.92, 1.0, fall));
  color = vec3(0.62, 0.66, 0.72) * (luminance3(uAmbientSky) * 0.9 + 0.08);
`;

const SWARM_PARS = /* glsl */ `
  uniform float uSwarm;
  uniform vec3 uSwarmCenter;
`;
const SWARM_BODY = /* glsl */ `
  float t = uTime * (1.0 - 0.6 * uCalm);
  float a = aSeed.x * 6.2831 + t * (0.08 + aSeed.w * 0.12);
  float r = 40.0 + aSeed.y * 220.0;
  vec3 off = vec3(cos(a) * r, 8.0 + aSeed.z * 45.0 + sin(t * 0.7 + aSeed.x * 20.0) * 6.0, sin(a) * r * 0.6);
  off.xz += vec2(vnoise(vec2(aSeed.x * 9.0, t * 0.3)), vnoise(vec2(aSeed.y * 9.0, t * 0.3))) * 40.0 - 20.0;
  pos = uSwarmCenter + off;
  sizeM = 1.1;
  alpha = 0.85 * uSwarm * step(aSeed.w, uSwarm * 1.1);
  color = vec3(0.05, 0.045, 0.03);
`;

const EMBER_PARS = /* glsl */ `
  uniform vec3 uFires[4];
  uniform float uNight;
`;
const EMBER_BODY = /* glsl */ `
  int idx = int(floor(aSeed.x * 3.999));
  vec3 base = uFires[0];
  if (idx == 1) base = uFires[1];
  if (idx == 2) base = uFires[2];
  if (idx == 3) base = uFires[3];
  float life = mix(1.5, 3.5, aSeed.w);
  float age = fract(uTime / life + aSeed.z);
  float tsec = age * life;
  pos = base + vec3((aSeed.y - 0.5) * 0.8, 0.5 + tsec * mix(1.2, 2.8, aSeed.y), (aSeed.w - 0.5) * 0.8);
  pos.xz += vec2(sin(tsec * 3.0 + aSeed.x * 30.0), cos(tsec * 2.3 + aSeed.y * 20.0)) * 0.35 * tsec + uWind.xy * tsec * 0.8;
  sizeM = 0.12;
  alpha = (1.0 - age) * uNight * 0.9;
  color = vec3(1.6, 0.55, 0.12);
`;

/** Over the fields between the city and its river. */
export const SWARM_AT = { x: -930, z: 2900 } as const;

/** Spray, mist, droplets, rain, swarm and embers. */
export class Effects implements IEffects {
  readonly object = new THREE.Group();
  private readonly pu: ParticleUniforms = createParticleUniforms();
  private readonly systems: System[] = [];
  private readonly getSeaState: () => Readonly<SeaState>;
  private quality: QualityProfile;
  private readonly rainU = { uRain: { value: 0 } };
  private readonly swarmU = { uSwarm: { value: 0 }, uSwarmCenter: { value: new THREE.Vector3(SWARM_AT.x, 34, SWARM_AT.z) } };
  private readonly emberU = {
    uFires: { value: CAMPFIRES.map((f) => new THREE.Vector3(f.x, terrainHeight(f.x, f.z), f.z)) },
    uNight: { value: 0 },
  };
  private readonly campCentre = new THREE.Vector3(LOCATIONS.camp.x, 0, LOCATIONS.camp.z);
  private bufferHeight = 800;
  private rain = { cur: 0, target: 0, rate: 1 };
  private swarm = { cur: 0, target: 0, rate: 1 };

  constructor(opts: EffectsOptions) {
    this.object.name = 'Effects';
    this.getSeaState = opts.getSeaState;
    this.quality = opts.quality;
    const shared = opts.shared;

    // Mist veils (irregular sprites)
    this.addPoints(shared, 'CrestMist', 1800, 11, PARS, CREST_MIST, 'mist', 'walls');
    this.addPoints(shared, 'BaseMist', 1500, 13, PARS, BASE_MIST, 'mist', 'walls');
    this.addPoints(shared, 'FrontMist', 3200, 14, PARS, FRONT_MIST, 'mist', 'opening');
    this.addPoints(shared, 'CloseMist', 3600, 15, PARS, CLOSE_MIST, 'mist', 'closing');
    // Droplets (motion-blurred streaks)
    this.addStreaks(shared, 'CrestJets', 16000, 21, PARS, CREST_JETS, 0.045, 'walls');
    this.addStreaks(shared, 'FaceStreaks', 9000, 22, PARS, FACE_STREAKS, 0.05, 'walls');
    this.addStreaks(shared, 'FrontJets', 14000, 23, PARS, FRONT_JETS, 0.04, 'opening');
    this.addStreaks(shared, 'CloseJets', 16000, 24, PARS, CLOSE_JETS, 0.04, 'closing');
    this.addStreaks(shared, 'Rain', 7000, 25, RAIN_PARS, RAIN, 0.035, 'rain', this.rainU);
    // Others
    this.addPoints(shared, 'Swarm', 5000, 17, SWARM_PARS, SWARM_BODY, 'speck', 'swarm', this.swarmU);
    this.addPoints(shared, 'Embers', 220, 18, EMBER_PARS, EMBER_BODY, 'drop', 'embers', this.emberU, THREE.AdditiveBlending);

    this.applyQuality();
  }

  private addPoints(
    shared: SharedUniforms,
    name: string,
    maxCount: number,
    seed: number,
    pars: string,
    body: string,
    shape: 'mist' | 'drop' | 'speck',
    when: When,
    extra?: Record<string, THREE.IUniform>,
    blending?: THREE.Blending,
  ): void {
    const material = createParticleMaterial(shared, this.pu, { name, vertexPars: pars, vertexBody: body, shape, extraUniforms: extra, blending });
    const points = new THREE.Points(createSeedGeometry(maxCount, seed * 7919), material);
    points.name = name;
    points.frustumCulled = false;
    points.renderOrder = 30 + this.systems.length;
    this.object.add(points);
    this.systems.push({ object: points, material, maxCount, when });
  }

  private addStreaks(
    shared: SharedUniforms,
    name: string,
    maxCount: number,
    seed: number,
    pars: string,
    fn: string,
    blur: number,
    when: When,
    extra?: Record<string, THREE.IUniform>,
  ): void {
    const material = createStreakMaterial(shared, this.pu, { name, vertexPars: pars, particleFn: fn, blur, extraUniforms: extra });
    const mesh = new THREE.Mesh(createStreakGeometry(maxCount, seed * 7919), material);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.renderOrder = 30 + this.systems.length;
    this.object.add(mesh);
    this.systems.push({ object: mesh, material, maxCount, when });
  }

  private applyQuality(): void {
    for (const sys of this.systems) {
      const n = Math.max(32, Math.round(sys.maxCount * this.quality.particleScale));
      const geo = sys.object.geometry;
      if (geo instanceof THREE.InstancedBufferGeometry) geo.instanceCount = n;
      else geo.setDrawRange(0, n);
    }
  }

  /** Must be called on resize so particle sizes are correct in pixels. */
  setViewport(drawingBufferHeight: number, fovDeg: number, maxPointSize = 256, drawingBufferWidth = drawingBufferHeight * 1.6): void {
    this.bufferHeight = drawingBufferHeight;
    this.pu.uPxScale.value = drawingBufferHeight / (2 * Math.tan((fovDeg * Math.PI) / 360));
    this.pu.uMaxPx.value = Math.min(maxPointSize, Math.max(64, drawingBufferHeight * 0.2));
    this.pu.uViewport.value.set(drawingBufferWidth, drawingBufferHeight);
  }

  setRain(amount: number, fadeSeconds = 3): void {
    this.rain.target = clamp01(amount);
    this.rain.rate = 1 / Math.max(0.05, fadeSeconds);
  }

  setSwarm(amount: number, fadeSeconds = 3): void {
    this.swarm.target = clamp01(amount);
    this.swarm.rate = 1 / Math.max(0.05, fadeSeconds);
  }

  get rainAmount(): number {
    return this.rain.cur;
  }

  get swarmAmount(): number {
    return this.swarm.cur;
  }

  setNight(night: number): void {
    this.emberU.uNight.value = clamp01(night);
  }

  update(ctx: FrameContext): void {
    const st = this.getSeaState();
    const camS = -ctx.camera.position.z;
    this.pu.uWindowS.value = clamp(camS, 0, PASSAGE_LENGTH);
    this.pu.uCalm.value = ctx.reducedMotion ? 1 : 0;
    this.pu.uPxScale.value = this.bufferHeight / (2 * Math.tan((ctx.camera.fov * Math.PI) / 360));

    const walls = st.openFront > 1 && st.closeFront < SEA_FULLY_CLOSED_FRONT - 1;
    const opening = st.openFront > 0 && st.openFront < SEA_FULLY_OPEN_FRONT - 1 && st.closeFront <= 0;
    const closing = st.closeFront > 0 && st.closeFront < SEA_FULLY_CLOSED_FRONT;
    const step = (v: { cur: number; target: number; rate: number }) => {
      const d = v.target - v.cur;
      v.cur += Math.sign(d) * Math.min(Math.abs(d), v.rate * Math.max(ctx.dt, ctx.realDt * 0.5));
    };
    step(this.rain);
    step(this.swarm);
    this.rainU.uRain.value = this.rain.cur;
    this.swarmU.uSwarm.value = this.swarm.cur;

    for (const sys of this.systems) {
      let vis: boolean;
      switch (sys.when) {
        case 'walls':
          vis = walls;
          break;
        case 'opening':
          vis = opening;
          break;
        case 'closing':
          vis = closing;
          break;
        case 'rain':
          vis = this.rain.cur > 0.001;
          break;
        case 'swarm':
          vis = this.swarm.cur > 0.001;
          break;
        case 'embers':
          vis = this.emberU.uNight.value > 0.02 && ctx.camera.position.distanceTo(this.campCentre) < 700;
          break;
      }
      sys.object.visible = vis;
    }
  }

  setQuality(q: QualityProfile): void {
    this.quality = q;
    this.applyQuality();
  }

  dispose(): void {
    for (const sys of this.systems) {
      sys.object.geometry.dispose();
      sys.material.dispose();
    }
    this.object.removeFromParent();
  }
}

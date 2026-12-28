// Sky, light, fog and reflections — for day and for night.
//
// The light never moves while a view is shown, so the shadow map is drawn once and reused
// (shadowMap.autoUpdate = false), and redrawn only when switching between day and night. That
// keeps sharp shadows at almost no ongoing cost, which matters a great deal on phones.
//
// Night is an artistic impression of the mosque's floodlighting, not a lighting survey: one
// high "floodlight" stands in for the many real ones, outdoor stone glows warmly (see
// materials.ts, applyTimeOfDay), and reflections come from a warm, lamp-lit environment map.

import {
  BackSide,
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Texture,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import { MAIN_OUTER, MASA_OUTLINE } from '../data/plan-data';
import { bounds } from '../data/polygon';
import type { Bounds } from '../physics/collision';
import type { QualitySettings } from '../engine/quality';
import type { TimeOfDay } from './materials';

/** Direction towards the sun: high in the south-western sky. */
export const SUN_DIRECTION = new Vector3(-0.55, 1.3, 0.62).normalize();
/** Direction towards the stand-in floodlight at night: steep, so shadows stay short. */
const FLOOD_DIRECTION = new Vector3(0.32, 1, -0.22).normalize();

interface LightingPreset {
  skyTop: string;
  skyHorizon: string;
  skyGround: string;
  night: number;
  fog: string;
  fogNear: number;
  /** Multiplier on the quality tier's fog distance. */
  fogScale: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  lightColor: string;
  lightIntensity: number;
  lightDirection: Vector3;
  exposure: number;
}

const PRESETS: Record<TimeOfDay, LightingPreset> = {
  day: {
    skyTop: '#4a80c2',
    skyHorizon: '#dde7ef',
    skyGround: '#cdbfa6',
    night: 0,
    fog: '#dfe8ef',
    fogNear: 140,
    fogScale: 1,
    hemiSky: '#e8edf1',
    hemiGround: '#d6c8ac',
    hemiIntensity: 1.02,
    lightColor: '#fff0d8',
    lightIntensity: 2.75,
    lightDirection: SUN_DIRECTION,
    exposure: 1,
  },
  night: {
    skyTop: '#03060f',
    skyHorizon: '#1c2134',
    skyGround: '#131116',
    night: 1,
    fog: '#141a29',
    fogNear: 110,
    fogScale: 0.7,
    hemiSky: '#8b8a8c',
    hemiGround: '#8f8574',
    hemiIntensity: 1.5,
    lightColor: '#fff8ec',
    lightIntensity: 2.2,
    lightDirection: FLOOD_DIRECTION,
    exposure: 1.05,
  },
};

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww; // always at the far plane
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 horizonColor;
  uniform vec3 groundColor;
  uniform vec3 sunColor;
  uniform vec3 sunDirection;
  uniform float night;
  uniform float sunDisc;
  uniform float clouds;
  varying vec3 vDirection;

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  float hash12(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float cloudNoise(vec2 p) {
    float sum = 0.0;
    float size = 0.5;
    for (int i = 0; i < 5; i++) {
      vec2 cell = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      sum += size * mix(
        mix(hash12(cell), hash12(cell + vec2(1.0, 0.0)), f.x),
        mix(hash12(cell + vec2(0.0, 1.0)), hash12(cell + vec2(1.0, 1.0)), f.x),
        f.y);
      p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
      size *= 0.5;
    }
    return sum;
  }

  void main() {
    vec3 d = normalize(vDirection);
    float h = d.y;
    vec3 sky = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55));
    vec3 color = h >= 0.0 ? sky : mix(horizonColor, groundColor, clamp(-h * 6.0, 0.0, 1.0));
    // Haze thickens towards the horizon.
    color = mix(color, horizonColor, 0.55 * pow(1.0 - clamp(abs(h), 0.0, 1.0), 14.0));
    if (clouds > 0.0 && h > 0.015) {
      // A high, thin layer, seen in perspective: drawn-out wisps with a few thicker banks.
      vec2 p = d.xz / (h + 0.13);
      vec2 drawn = vec2(p.x * 0.75 + p.y * 0.35, p.y * 1.7 - p.x * 0.5);
      float wisps = cloudNoise(drawn * 1.15 + 1.4 * cloudNoise(p * 0.7 + 3.1));
      float banks = cloudNoise(p * 0.55 + 11.7);
      float cover = smoothstep(0.5, 0.82, wisps * 0.62 + banks * 0.46) * smoothstep(0.015, 0.2, h);
      float thick = smoothstep(0.62, 0.9, wisps * 0.62 + banks * 0.46);
      vec3 lit = mix(vec3(0.97, 0.98, 1.0), vec3(0.8, 0.83, 0.88), thick * 0.55);
      lit = mix(lit, vec3(0.055, 0.06, 0.085) + vec3(0.1, 0.066, 0.036) * pow(1.0 - h, 4.0), night);
      color = mix(color, lit, cover * clouds * mix(0.72, 0.6, night));
    }
    float s = max(dot(d, sunDirection), 0.0);
    color += sunColor * (pow(s, 900.0) * 2.5 * sunDisc + pow(s, 24.0) * 0.18) * (1.0 - night);
    if (night > 0.0 && h > 0.0) {
      // The city's lights glow low over the horizon.
      color += vec3(0.34, 0.21, 0.1) * pow(1.0 - h, 9.0) * 0.4 * night;
      // A sparse field of faint stars (the city's lights wash most of them out).
      vec3 cell = floor(d * 170.0);
      float rnd = hash13(cell);
      if (rnd > 0.9955) {
        float dist = length(fract(d * 170.0) - 0.5);
        float star = smoothstep(0.24, 0.0, dist) * (0.35 + (rnd - 0.9955) / 0.0045 * 0.65);
        color += vec3(0.85, 0.88, 1.0) * star * night * smoothstep(0.05, 0.3, h);
      }
    }
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function skyMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      topColor: { value: new Color() },
      horizonColor: { value: new Color() },
      groundColor: { value: new Color() },
      sunColor: { value: new Color('#fff1d6') },
      sunDirection: { value: SUN_DIRECTION.clone() },
      night: { value: 0 },
      // The sun's bright disc (1), or only the glow round it (0).
      sunDisc: { value: 1 },
      // How much cloud there is (0 on the low tier and in the reflections).
      clouds: { value: 0 },
    },
    vertexShader: SKY_VERTEX,
    fragmentShader: SKY_FRAGMENT,
    side: BackSide,
    depthWrite: false,
    fog: false,
  });
}

function setSkyUniforms(material: ShaderMaterial, preset: LightingPreset): void {
  const u = material.uniforms;
  (u.topColor.value as Color).set(preset.skyTop);
  (u.horizonColor.value as Color).set(preset.skyHorizon);
  (u.groundColor.value as Color).set(preset.skyGround);
  u.night.value = preset.night;
}

export interface Environment {
  sun: DirectionalLight;
  hemisphere: HemisphereLight;
  sky: Mesh;
  readonly time: TimeOfDay;
  /** Switches lighting, sky, fog and reflections, and redraws the static shadow map. */
  setTimeOfDay(time: TimeOfDay): void;
  /** Turns shadows on/off (e.g. when quality changes) and redraws the static shadow map. */
  setShadows(enabled: boolean, mapSize: number): void;
  /**
   * Fits the shadow map to another area (the miqat's), or to the Haram again (null), and redraws it.
   */
  setShadowArea(area: Bounds | null): void;
  /** Sets the quality tier's fog distance (scaled for the time of day). */
  setFogDistance(far: number): void;
  /** Recreates GPU-side resources after a lost WebGL context is restored. */
  restore(): void;
  dispose(): void;
}

/**
 * A prefiltered environment map so marble, silk and gold pick up soft reflections. By day it
 * is the sky; by night, the dark sky plus a ring of warm floodlights around the courtyard.
 */
function buildEnvironmentMap(renderer: WebGLRenderer, time: TimeOfDay): WebGLRenderTarget {
  const pmrem = new PMREMGenerator(renderer);
  const envScene = new Scene();
  const material = skyMaterial();
  setSkyUniforms(material, PRESETS[time]);
  envScene.add(new Mesh(new SphereGeometry(40, 32, 16), material));
  const lampMaterial = new MeshBasicMaterial({ color: new Color('#ffe6c2').multiplyScalar(4) });
  if (time === 'night') {
    // Many small lamps all round, so reflections in the polished floor read as an even glow
    // rather than a few hot spots.
    for (let k = 0; k < 36; k++) {
      const angle = (k / 36) * Math.PI * 2;
      const elevation = 0.18 + (k % 4) * 0.1;
      const lamp = new Mesh(new SphereGeometry(1.6, 8, 6), lampMaterial);
      lamp.position.set(Math.cos(angle) * 30 * Math.cos(elevation), 30 * Math.sin(elevation), Math.sin(angle) * 30 * Math.cos(elevation));
      envScene.add(lamp);
    }
  }
  const target = pmrem.fromScene(envScene, time === 'night' ? 0.06 : 0.035, 0.1, 100);
  pmrem.dispose();
  envScene.traverse((o) => {
    if (o instanceof Mesh) o.geometry.dispose();
  });
  material.dispose();
  lampMaterial.dispose();
  return target;
}

export function createEnvironment(
  renderer: WebGLRenderer,
  scene: Scene,
  quality: QualitySettings,
  initialTime: TimeOfDay,
  onEnvironment: (texture: Texture | null) => void
): Environment {
  const fog = new Fog('#ffffff', 140, quality.fogFar);
  scene.fog = fog;
  const background = new Color();
  scene.background = background;

  // The sky seen has only the sun's glow: the sun itself is the emblem drawn over it (sun-emblem.ts).
  // The reflection maps keep the bright disc, so polished surfaces still catch the sun.
  const material = skyMaterial();
  material.uniforms.sunDisc.value = 0;
  material.uniforms.clouds.value = quality.tier === 'low' ? 0 : 1;
  const sky = new Mesh(new SphereGeometry(2900, 32, 16), material);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);

  const hemisphere = new HemisphereLight();
  scene.add(hemisphere);

  const sun = new DirectionalLight();
  // The static shadow map covers the courtyard, the halls and the Mas'a.
  const covered = bounds([...MAIN_OUTER, ...MASA_OUTLINE]);
  const center = new Vector3();
  scene.add(sun, sun.target);
  const cam = sun.shadow.camera;
  cam.near = 200;
  cam.far = 900;
  const coverShadows = (area: Bounds) => {
    center.set((area.minX + area.maxX) / 2, 0, (area.minZ + area.maxZ) / 2);
    const half = Math.max(area.maxX - area.minX, area.maxZ - area.minZ) / 2 + 12;
    sun.target.position.copy(center);
    cam.left = -half;
    cam.right = half;
    cam.top = half;
    cam.bottom = -half;
    cam.updateProjectionMatrix();
    // Finer over a smaller area, so surfaces need less of an offset to stay clear of their own shadow.
    const scale = half / 230;
    sun.shadow.bias = -0.0004 * Math.min(1, scale + 0.25);
    sun.shadow.normalBias = 0.06 * Math.min(1, scale + 0.25);
  };
  coverShadows(covered);
  sun.shadow.radius = 2;

  // One reflection map per time of day, built the first time it is needed and then reused.
  // It is handed to each material individually (materials.ts, applyEnvironmentMap) rather than
  // set as scene.environment, so indoor surfaces can reflect much less than outdoor ones.
  const envTargets: Partial<Record<TimeOfDay, WebGLRenderTarget>> = {};
  let time: TimeOfDay = initialTime;
  let fogFar = quality.fogFar;

  const applyEnvironment = () => {
    if (!quality.environmentMap) return;
    try {
      const target = envTargets[time] ?? (envTargets[time] = buildEnvironmentMap(renderer, time));
      onEnvironment(target.texture);
    } catch (error) {
      // Reflections are a nicety; without them the materials still render.
      console.warn('Environment map unavailable', error);
      onEnvironment(null);
    }
  };

  const applyPreset = () => {
    const preset = PRESETS[time];
    setSkyUniforms(material, preset);
    background.set(preset.skyHorizon);
    fog.color.set(preset.fog);
    fog.near = preset.fogNear;
    fog.far = fogFar * preset.fogScale;
    hemisphere.color.set(preset.hemiSky);
    hemisphere.groundColor.set(preset.hemiGround);
    hemisphere.intensity = preset.hemiIntensity;
    sun.color.set(preset.lightColor);
    sun.intensity = preset.lightIntensity;
    sun.position.copy(center).addScaledVector(preset.lightDirection, 520);
    sun.updateMatrixWorld();
    sun.target.updateMatrixWorld();
    renderer.toneMappingExposure = preset.exposure;
    renderer.shadowMap.needsUpdate = true;
    applyEnvironment();
  };

  const setShadows = (enabled: boolean, mapSize: number) => {
    renderer.shadowMap.enabled = enabled;
    sun.castShadow = enabled;
    if (enabled && sun.shadow.mapSize.x !== mapSize) {
      sun.shadow.mapSize.set(mapSize, mapSize);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
    }
    renderer.shadowMap.needsUpdate = true;
    // Materials compile different shaders with and without shadows.
    scene.traverse((o) => {
      if (o instanceof Mesh && !Array.isArray(o.material)) o.material.needsUpdate = true;
    });
  };

  renderer.shadowMap.autoUpdate = false;
  applyPreset();
  setShadows(quality.shadows, quality.shadowMapSize);

  return {
    sun,
    hemisphere,
    sky,
    get time() {
      return time;
    },
    setTimeOfDay(next: TimeOfDay) {
      time = next;
      applyPreset();
    },
    setShadows,
    setShadowArea(area: Bounds | null) {
      coverShadows(area ?? covered);
      applyPreset();
    },
    setFogDistance(far: number) {
      fogFar = far;
      fog.far = far * PRESETS[time].fogScale;
    },
    restore() {
      // The GPU copies of the reflection maps were lost with the context.
      for (const key of Object.keys(envTargets) as TimeOfDay[]) {
        envTargets[key]?.dispose();
        delete envTargets[key];
      }
      applyEnvironment();
      renderer.shadowMap.needsUpdate = true;
    },
    dispose() {
      for (const target of Object.values(envTargets)) target?.dispose();
      material.dispose();
      sky.geometry.dispose();
    },
  };
}

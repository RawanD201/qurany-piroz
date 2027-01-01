/**
 * Sky dome (gradient, self-shadowed clouds, storm deck and rain curtains driven
 * by env.storm / env.rain), sun and ambient lighting (the shadow map follows what
 * the camera looks at), scene fog, GPU-animated rain around the
 * camera, and photosensitivity-safe lightning. Writes the shared atmosphere
 * uniforms every frame (see core/uniforms.ts).
 */
import {
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  SphereGeometry,
  UniformsLib,
  UniformsUtils,
  Vector3,
  AdditiveBlending,
  type Scene,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { DEG, clamp01, damp, lerp, mulberry32, smoothstep } from '../core/math';
import { SKY_GLSL, skyUniforms } from '../gfx/glsl';
import { fitShadowOffset } from '../gfx/shadowOffset';
import { seenHeight } from '../world/terrainHeight';
import { Splashes } from './Splashes';

export interface AtmosphereOptions {
  scene: Scene;
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export interface LightningEvent {
  /** 0..1 brightness of the flash (after photosensitivity limiting). */
  intensity: number;
  /** 0..1 distance of the strike: 0 = overhead, 1 = far on the horizon. Thunder is delayed accordingly. */
  distance: number;
}

/** Colours are authored in sRGB; Color.setHex converts them to the linear working space. */
const lin = (hex: number): Color => new Color().setHex(hex);

const SKY = {
  clearZenith: lin(0x2b62ab),
  clearHorizon: lin(0xb9cedd),
  duskZenith: lin(0x3b5688),
  duskHorizon: lin(0xe9b27c),
  stormZenith: lin(0x2b3138),
  stormHorizon: lin(0x667079),
  sunNoon: lin(0xfff1dc),
  sunLow: lin(0xffb472),
  hemiGroundClear: lin(0x7a6547),
  hemiGroundStorm: lin(0x5b564c),
};

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const SKY_FRAG = /* glsl */ `
${SKY_GLSL}
uniform sampler2D uNoiseTex;
uniform float uTime;
uniform float uRain;
uniform float uLightning;
uniform vec3 uFlashDir;
uniform float uHaze;
varying vec3 vDir;

float cloudField(vec2 p, vec2 drift) {
  vec2 w = texture2D(uNoiseTex, p * 0.038 + drift * 0.4).rg - 0.5;
  vec2 q = p * 0.085 + w * 0.13 + drift;
  float n = texture2D(uNoiseTex, q).r * 0.56 + texture2D(uNoiseTex, q * 2.6 + 0.31).g * 0.26;
#if CLOUD_OCTAVES > 3
  n += texture2D(uNoiseTex, q * 6.1 - drift * 1.5).r * 0.13;
#else
  n += 0.065;
#endif
#if CLOUD_OCTAVES > 4
  n += texture2D(uNoiseTex, q * 13.0 + 0.7).a * 0.05;
#else
  n += 0.025;
#endif
  return n;
}

void main() {
  vec3 dir = normalize(vDir);
  float up = dir.y;
  vec3 col = skyLight(dir);
  col = mix(col, uSkyHorizon * 0.7, smoothstep(0.0, -0.25, up));

  float sd = max(dot(dir, uSunDir), 0.0);
  float open = 1.0 - smoothstep(0.25, 0.8, uStorm);
  float disc = smoothstep(0.99955, 0.9998, sd) * 26.0 * open;

  if (up > 0.0) {
    vec2 p = dir.xz / (up + 0.13) * 2.3;
    vec2 drift = vec2(0.0011, 0.0006) * uTime * (1.0 + uStorm * 2.4);

    // High, thin cirrus in fair weather.
    float cirrus = texture2D(uNoiseTex, vec2(p.x * 0.018 + p.y * 0.012, p.y * 0.075 - p.x * 0.03) + drift * 0.3).g;
    cirrus *= texture2D(uNoiseTex, p * 0.03 + 0.4).r * 2.0;
    float thin = smoothstep(0.42, 0.95, cirrus) * open * smoothstep(0.05, 0.3, up);
    col = mix(col, vec3(0.86, 0.9, 0.95) + uSunColor * 0.25, thin * 0.42);

    float n = cloudField(p, drift);
    float edge = mix(0.535, 0.02, smoothstep(0.0, 0.62, uStorm));
    float dens = smoothstep(edge, edge + mix(0.15, 0.24, uStorm), n);
    if (dens > 0.001) {
      // Self-shadowing: how much cloud lies between this point and the sun.
      vec2 toSun = uSunDir.xz / (uSunDir.y + 0.35);
      float shadow = 0.0;
      for (int i = 1; i <= CLOUD_STEPS; i++) {
        float s = cloudField(p + toSun * float(i) * 0.34, drift);
        shadow += smoothstep(edge, edge + 0.3, s);
      }
      shadow *= 3.0 / float(CLOUD_STEPS);
      float light = exp(-shadow * 0.72) * 0.85 + 0.15 * (1.0 - dens);
      vec3 ambient = mix(uSkyZenith, uSkyHorizon, 0.62) * 0.92 + 0.05;
      vec3 fair = ambient + uSunColor * light * (0.92 + 1.7 * pow(sd, 7.0) * (1.0 - dens * 0.8));

      // Overcast: a lit-from-above deck; its hanging folds read through relief shading.
      vec2 bp = p * vec2(0.62, 0.62);
      float b0 = cloudField(bp + 3.7, drift);
      float relief = b0 - cloudField(bp + 3.7 + vec2(0.42, 0.27), drift);
      float belly = smoothstep(0.36, 0.66, b0 * 0.7 + n * 0.3);
      vec3 heavy = mix(uSkyHorizon * 1.02, uSkyZenith * 0.95, belly) * (1.0 + clamp(relief * 1.9, -0.3, 0.42));
      heavy = mix(heavy, uSkyHorizon * 0.98, 1.0 - smoothstep(0.04, 0.4, up));
      heavy += uSunColor * pow(sd, 5.0) * 0.16 * (1.0 - belly);

      vec3 cloud = mix(fair, heavy, smoothstep(0.08, 0.55, uStorm));
      // Lightning glows from inside the deck around the flash.
      float fl = uLightning * (0.22 + 0.78 * pow(max(dot(dir, uFlashDir), 0.0), 5.0));
      cloud += vec3(0.62, 0.7, 1.0) * fl * (0.35 + 1.3 * (1.0 - belly)) * 1.3;
      col = mix(col, cloud, dens * smoothstep(0.0, mix(0.14, 0.05, uStorm), up));
      disc *= 1.0 - dens;
    }

    // Distant curtains of rain under the deck.
    if (uRain > 0.01) {
      float az = atan(dir.z, dir.x);
      float veil = texture2D(uNoiseTex, vec2(az * 0.62 + up * 0.35 + uTime * 0.0012, 0.37)).r * 0.65
                 + texture2D(uNoiseTex, vec2(az * 2.4 + up * 0.9 + uTime * 0.002, 0.11)).g * 0.35;
      float fall = smoothstep(0.42, 0.72, veil) * (1.0 - smoothstep(0.02, 0.34, up)) * uRain;
      col = mix(col, uSkyHorizon * 0.6, fall * 0.55);
    }
  }
  col += uSunColor * disc;

  // Haze gathers along the horizon.
  col = mix(col, uSkyHorizon, (0.25 + uHaze * 0.7) * (1.0 - smoothstep(0.0, 0.2, abs(up))));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const RAIN_VERT = /* glsl */ `
attribute vec3 aOffset;
attribute vec2 aCorner;
uniform float uTime;
uniform vec2 uWind;
uniform float uBox;
uniform float uFall;
uniform float uLen;
varying float vAlpha;
varying float vBelow;
uniform float uWaterLevel;
#include <fog_pars_vertex>
void main() {
  vec3 vel = vec3(uWind.x * 5.0, -uFall, uWind.y * 5.0);
  vec3 p = aOffset * uBox + vel * uTime * (0.85 + fract(aOffset.x * 91.7) * 0.3);
  // Wrap into a box centred on the camera (stationary in the world).
  vec3 rel = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
  vec3 center = cameraPosition + rel;
  vec3 dir = normalize(vel);
  vec3 toCam = normalize(cameraPosition - center);
  vec3 side = normalize(cross(dir, toCam));
  float d = length(rel);
  float vary = fract(aOffset.z * 57.3);
  // Streaks never get wider than a hair on screen, however close they fall.
  float wide = (0.0024 + d * 0.0008) * smoothstep(0.0, 2.5, d);
  vec3 pos = center + dir * aCorner.y * uLen * (0.6 + vary * 0.8) + side * aCorner.x * wide;
  vBelow = pos.y - uWaterLevel;
  vAlpha = smoothstep(uBox * 0.5, uBox * 0.3, d) * smoothstep(0.7, 3.0, d) * (1.0 - abs(aCorner.y) * 0.9) * (0.4 + vary * 0.6);
  vec4 mvPosition = viewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const RAIN_FRAG = /* glsl */ `
uniform float uOpacity;
uniform float uLightning;
uniform vec3 uRainColor;
varying float vAlpha;
varying float vBelow;
#include <fog_pars_fragment>
void main() {
  if (vBelow < 0.0) discard;
  gl_FragColor = vec4(uRainColor * (0.75 + uLightning * 1.2), vAlpha * uOpacity);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Segments of the main channel and of each fork. */
const BOLT_MAIN = 34;
const BOLT_FORKS = 3;
const BOLT_FORK_SEGMENTS = 11;
const BOLT_SEGMENTS = BOLT_MAIN + BOLT_FORKS * BOLT_FORK_SEGMENTS;
const BOLT_VERTS = (BOLT_SEGMENTS + 1 + BOLT_FORKS) * 2;

export class Atmosphere implements SceneModule {
  readonly object = new Group();
  readonly sun = new DirectionalLight(0xffffff, 3);
  /** Renderer.toneMappingExposure to apply this frame (darker in the storm). */
  exposure = 1;
  /** Called when a lightning flash starts. */
  onLightning: ((e: LightningEvent) => void) | null = null;

  private readonly scene: Scene;
  private readonly u: SharedUniforms;
  private quality: QualityProfile;
  private readonly hemi = new HemisphereLight(0xffffff, 0x444444, 1);
  private readonly fog = new FogExp2(0xbccbd6, 0.0004);
  private readonly sky: Mesh;
  private readonly skyMat: ShaderMaterial;
  private readonly rain: Mesh;
  private readonly rainGeo: BufferGeometry;
  private readonly rainMat: ShaderMaterial;
  private readonly bolt: Mesh;
  private readonly boltGeo: BufferGeometry;
  private readonly boltMat: MeshBasicMaterial;
  private readonly sunDir = new Vector3();
  private readonly flashDir = new Vector3(0, 1, 0);
  private readonly tmpColor = new Color();
  private readonly tmpColor2 = new Color();
  private readonly rand = mulberry32(777);
  private nextFlash = 6;
  private sinceFlash = 99;
  private flashPeak = 0;
  private flash = 0;
  private boltLife = 0;
  private wetness = 0;
  private maxRain: number;
  private readonly splashes: Splashes | null;

  constructor(opts: AtmosphereOptions) {
    this.scene = opts.scene;
    this.u = opts.uniforms;
    this.quality = opts.quality;
    this.object.name = 'atmosphere';

    // --- Lights
    this.sun.castShadow = opts.quality.shadows;
    if (opts.quality.shadows) {
      const s = this.sun.shadow;
      s.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
      s.camera.left = -120;
      s.camera.right = 120;
      s.camera.top = 120;
      s.camera.bottom = -120;
      s.camera.near = 10;
      s.camera.far = 1100;
      s.camera.updateProjectionMatrix();
      fitShadowOffset(s);
    }
    this.object.add(this.sun, this.sun.target, this.hemi);

    // --- Sky
    this.skyMat = new ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      defines: { CLOUD_OCTAVES: opts.quality.cloudOctaves, CLOUD_STEPS: opts.quality.level === 'low' ? 1 : opts.quality.level === 'medium' ? 2 : 3 },
      uniforms: {
        ...skyUniforms(this.u),
        uNoiseTex: this.u.uNoiseTex,
        uTime: this.u.uTime,
        uRain: this.u.uRain,
        uLightning: this.u.uLightning,
        uFlashDir: { value: this.flashDir },
        uHaze: { value: 0 },
      },
      side: BackSide,
      depthWrite: false,
      depthTest: true,
    });
    this.sky = new Mesh(new SphereGeometry(1, 48, 24), this.skyMat);
    this.sky.name = 'sky';
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.object.add(this.sky);

    // --- Rain
    this.maxRain = opts.quality.rainCount;
    this.rainGeo = this.buildRainGeometry(this.maxRain);
    this.rainMat = new ShaderMaterial({
      vertexShader: RAIN_VERT,
      fragmentShader: RAIN_FRAG,
      uniforms: UniformsUtils.merge([
        UniformsLib.fog,
        {
          uBox: { value: 34 },
          uFall: { value: 16 },
          uLen: { value: 0.7 },
          uOpacity: { value: 0.35 },
          uRainColor: { value: new Color(0.72, 0.75, 0.8) },
        },
      ]),
      transparent: true,
      depthWrite: false,
      fog: true,
      side: DoubleSide,
    });
    // Shared uniforms must be the same objects (merge() clones), so attach after merging.
    this.rainMat.uniforms.uTime = this.u.uTime;
    this.rainMat.uniforms.uWind = this.u.uWind;
    this.rainMat.uniforms.uLightning = this.u.uLightning;
    this.rainMat.uniforms.uWaterLevel = this.u.uWaterLevel;
    this.rain = new Mesh(this.rainGeo, this.rainMat);
    this.rain.name = 'rain';
    this.rain.frustumCulled = false;
    this.rain.renderOrder = 5;
    this.rain.visible = false;
    this.object.add(this.rain);
    this.splashes = opts.quality.level === 'low' ? null : new Splashes(opts.quality.level === 'high' ? 1500 : 700, this.u);
    if (this.splashes) this.object.add(this.splashes.mesh);

    // --- Lightning bolt (a jagged ribbon far away)
    this.boltGeo = new BufferGeometry();
    this.boltGeo.setAttribute('position', new BufferAttribute(new Float32Array(BOLT_VERTS * 3), 3));
    const idx: number[] = [];
    let base = 0;
    for (const n of [BOLT_MAIN, ...Array<number>(BOLT_FORKS).fill(BOLT_FORK_SEGMENTS)]) {
      for (let i = 0; i < n; i++) {
        const a = base + i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      base += (n + 1) * 2;
    }
    this.boltGeo.setIndex(idx);
    this.boltMat = new MeshBasicMaterial({
      color: new Color(3.2, 3.6, 4.6),
      transparent: true,
      opacity: 0,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
      fog: false,
    });
    this.bolt = new Mesh(this.boltGeo, this.boltMat);
    this.bolt.frustumCulled = false;
    this.bolt.visible = false;
    this.object.add(this.bolt);

    this.scene.fog = this.fog;
    this.scene.background = null;
  }

  private buildRainGeometry(count: number): BufferGeometry {
    const geo = new BufferGeometry();
    const offsets = new Float32Array(count * 4 * 3);
    const corners = new Float32Array(count * 4 * 2);
    const index = new Uint32Array(count * 6);
    const rand = mulberry32(99);
    for (let i = 0; i < count; i++) {
      const ox = rand();
      const oy = rand();
      const oz = rand();
      for (let c = 0; c < 4; c++) {
        const k = i * 4 + c;
        offsets[k * 3] = ox;
        offsets[k * 3 + 1] = oy;
        offsets[k * 3 + 2] = oz;
        corners[k * 2] = c % 2 === 0 ? -1 : 1;
        corners[k * 2 + 1] = c < 2 ? -1 : 1;
      }
      const b = i * 4;
      index.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], i * 6);
    }
    // A dummy position attribute is required by three for draw counts.
    geo.setAttribute('position', new BufferAttribute(new Float32Array(count * 4 * 3), 3));
    geo.setAttribute('aOffset', new BufferAttribute(offsets, 3));
    geo.setAttribute('aCorner', new BufferAttribute(corners, 2));
    geo.setIndex(new BufferAttribute(index, 1));
    geo.setDrawRange(0, 0);
    return geo;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const u = this.u;
    const dt = ctx.dt;
    const storm = clamp01(env.storm);

    // --- Sun direction and colour
    const el = env.sunElevation * DEG;
    const az = env.sunAzimuth * DEG;
    this.sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    u.uSunDir.value.copy(this.sunDir);
    const low = 1 - smoothstep(4, 32, env.sunElevation);
    const sunCol = this.tmpColor.copy(SKY.sunNoon).lerp(SKY.sunLow, low);
    const sunStrength = lerp(1, 0.05, smoothstep(0.15, 0.8, storm));
    u.uSunColor.value.copy(sunCol).multiplyScalar(lerp(1, 0.3, smoothstep(0.1, 0.9, storm)));
    u.uFogSunColor.value.copy(sunCol).multiplyScalar((1 - smoothstep(0.2, 0.7, storm)) * lerp(0.22, 0.5, low));

    // --- Sky colours
    const zen = u.uSkyZenith.value.copy(SKY.clearZenith).lerp(SKY.duskZenith, low * 0.7).lerp(SKY.stormZenith, smoothstep(0.08, 0.68, storm));
    const hor = u.uSkyHorizon.value.copy(SKY.clearHorizon).lerp(SKY.duskHorizon, low * 0.75).lerp(SKY.stormHorizon, smoothstep(0.08, 0.68, storm));
    // Haze lifts the horizon slightly towards grey.
    hor.lerp(this.tmpColor2.setRGB(0.55, 0.57, 0.6), env.haze * 0.25);
    u.uStorm.value = storm;
    u.uRain.value = env.rain;
    this.skyMat.uniforms.uHaze.value = env.haze;

    // --- Wind
    const wAng = 0.6 + Math.sin(ctx.time * 0.021) * 0.45;
    const wStr = 0.12 + storm * 0.88;
    u.uWind.value.set(Math.cos(wAng) * wStr, Math.sin(wAng) * wStr);

    // --- Wetness: rises with rain, dries slowly afterwards.
    const wetTarget = clamp01(env.rain * 1.4);
    this.wetness = damp(this.wetness, wetTarget, wetTarget > this.wetness ? 0.5 : 0.04, dt);
    u.uWetness.value = this.wetness;

    // --- Lightning
    this.updateLightning(ctx);
    u.uLightning.value = this.flash;

    // --- Lights
    this.sun.color.copy(sunCol);
    this.sun.intensity = 3.7 * sunStrength * smoothstep(-2, 6, env.sunElevation);
    if (this.sun.castShadow) this.sun.shadow.intensity = 1 - smoothstep(0.35, 0.8, storm);
    // Under an overcast sky almost all light is diffuse: lift the ambient so the
    // storm stays readable (dark, but never black silhouettes).
    this.hemi.color.copy(zen).lerp(hor, lerp(0.4, 0.85, storm));
    this.hemi.groundColor.copy(SKY.hemiGroundClear).lerp(SKY.hemiGroundStorm, storm);
    this.hemi.intensity = lerp(2.7, 8.2, smoothstep(0.1, 0.8, storm)) + this.flash * 3.0;

    this.placeShadows(ctx);
    const cam = ctx.camera.position;

    // --- Fog (see gfx/fog.ts: mist thickens toward the water and thins with height)
    this.fog.density = 0.00014 + storm * 0.00065 + env.rain * 0.00062 + env.haze * 0.0007;
    this.fog.color.copy(hor).lerp(zen, lerp(0.22, 0.12, storm)).multiplyScalar(lerp(0.92, 0.9, storm));
    this.fog.color.lerp(this.tmpColor2.setRGB(0.6, 0.66, 0.75), this.flash * 0.25);
    u.uFogColor.value.copy(this.fog.color);
    u.uFogBase.value = Math.max(env.waterLevel, 6);

    // --- Exposure (keep the storm readable, never pitch black)
    this.exposure = lerp(0.98, 1.22, smoothstep(0.1, 0.9, storm));

    // --- Sky dome follows the camera
    const far = ctx.camera.far * 0.92;
    this.sky.position.copy(cam);
    this.sky.scale.setScalar(far);

    // --- Rain
    const rainOn = env.rain > 0.01 && !ctx.viewer.sheltered;
    this.rain.visible = rainOn;
    if (this.splashes) this.splashes.mesh.visible = rainOn;
    if (rainOn) {
      const n = Math.floor(this.maxRain * clamp01(env.rain));
      this.rainGeo.setDrawRange(0, n * 6);
      const m = this.rainMat.uniforms;
      m.uOpacity.value = lerp(0.3, 0.55, env.rain);
      m.uFall.value = lerp(8, 11, storm);
      // As far as a drop falls while the eye, or a camera, takes its picture.
      m.uLen.value = lerp(0.12, 0.27, env.rain);
    }
  }

  /**
   * The shadow map covers the ground the viewer is looking at: tight around the
   * viewer at eye level, wide for shots from the air. The size changes in steps
   * and the position snaps to texels so shadow edges do not crawl.
   */
  private placeShadows(ctx: FrameContext): void {
    const cam = ctx.camera.position;
    const fwd = ctx.camera.getWorldDirection(this.tmpFwd);
    const floor = Math.max(seenHeight(cam.x, cam.z, ctx.env), ctx.env.waterLevel);
    const above = Math.max(cam.y - floor, 1.5);
    const reach = fwd.y < -0.02 ? Math.min(above / -fwd.y, 420) : 420;
    const want = Math.max(70, Math.min(330, above * 1.6 + Math.min(reach, 260) * 0.45));
    // Hysteresis between steps.
    if (want > this.shadowHalf || want < this.shadowHalf * 0.6) {
      this.shadowHalf = Math.min(330, Math.ceil((want * 1.15) / 20) * 20);
      const c = this.sun.shadow.camera;
      c.left = c.bottom = -this.shadowHalf;
      c.right = c.top = this.shadowHalf;
      c.updateProjectionMatrix();
      fitShadowOffset(this.sun.shadow);
    }
    const ahead = Math.min(reach * 0.75, this.shadowHalf * 0.72);
    const flat = Math.hypot(fwd.x, fwd.z) || 1;
    const texel = (this.shadowHalf * 2) / (this.quality.shadowMapSize || 1024);
    // Snap in the light's own axes.
    const L = this.sunDir;
    const y = Math.max(L.y, 0.12);
    const right = this.tmpRight.set(L.z, 0, -L.x).normalize();
    const lit = this.tmpLight.set(L.x, y, L.z).normalize();
    const upv = this.tmpUp.crossVectors(lit, right);
    const target = this.sun.target.position.set(cam.x + (fwd.x / flat) * ahead, floor, cam.z + (fwd.z / flat) * ahead);
    const a = target.dot(right);
    const b = target.dot(upv);
    target.addScaledVector(right, Math.round(a / texel) * texel - a).addScaledVector(upv, Math.round(b / texel) * texel - b);
    this.sun.position.copy(target).addScaledVector(lit, 520);
    this.sun.target.updateMatrixWorld();
  }

  private updateLightning(ctx: FrameContext): void {
    const dt = ctx.dt;
    const rate = clamp01(ctx.env.lightning);
    this.sinceFlash += dt;
    if (rate > 0.02) {
      this.nextFlash -= dt;
      if (this.nextFlash <= 0 && this.sinceFlash > 1.2) {
        this.triggerFlash(ctx);
        const mean = lerp(14, 3.2, rate) * (ctx.reducedMotion ? 2.5 : 1);
        this.nextFlash = mean * (0.4 + this.rand() * 1.2);
      }
    } else {
      this.nextFlash = Math.max(this.nextFlash, 2);
    }

    // Double-pulse envelope over ~0.4 s.
    const t = this.sinceFlash;
    let f = 0;
    if (t < 0.6) {
      f = Math.exp(-t * 16);
      if (t > 0.13) f += 0.55 * Math.exp(-(t - 0.13) * 11);
    }
    this.flash = Math.min(1, f * this.flashPeak);

    if (this.boltLife > 0) {
      this.boltLife -= dt;
      this.boltMat.opacity = clamp01(this.boltLife / 0.22) * (ctx.reducedMotion ? 0.35 : 0.85);
      if (this.boltLife <= 0) this.bolt.visible = false;
    }
  }

  private triggerFlash(ctx: FrameContext): void {
    const r = this.rand;
    this.sinceFlash = 0;
    const distance = 0.25 + r() * 0.75;
    // Photosensitivity: capped brightness, softer still for reduced motion.
    this.flashPeak = (ctx.reducedMotion ? 0.3 : 0.75) * (1.15 - distance * 0.6);
    const ang = r() * Math.PI * 2;
    this.flashDir.set(Math.cos(ang), 0.35 + r() * 0.4, Math.sin(ang)).normalize();
    this.onLightning?.({ intensity: this.flashPeak, distance });

    // A visible bolt for distant strikes in front of the viewer.
    if (distance > 0.45 && r() < 0.7) {
      const cam = ctx.camera.position;
      const fwd = ctx.camera.getWorldDirection(this.tmpBoltDir);
      const yaw = Math.atan2(fwd.x, fwd.z) + (r() - 0.5) * 1.6;
      const dist = 600 + distance * 1000;
      const bx = cam.x + Math.sin(yaw) * dist;
      const bz = cam.z + Math.cos(yaw) * dist;
      this.buildBolt(bx, ctx.env.waterLevel, bz, 380 + r() * 200, Math.atan2(cam.x - bx, cam.z - bz));
      this.boltLife = 0.22;
      this.bolt.visible = true;
    }
  }

  private readonly tmpBoltDir = new Vector3();
  private readonly tmpFwd = new Vector3();
  private readonly tmpRight = new Vector3();
  private readonly tmpUp = new Vector3();
  private readonly tmpLight = new Vector3();
  private shadowHalf = 120;

  /** A jagged main channel to the ground with a few forks that die out in the air. */
  private buildBolt(x: number, groundY: number, z: number, height: number, facing: number): void {
    const pos = this.boltGeo.getAttribute('position') as BufferAttribute;
    const r = this.rand;
    const cx = Math.cos(facing);
    const cz = -Math.sin(facing);
    const path: Array<[number, number]> = [];
    let ox = 0;
    let lean = (r() - 0.5) * 6;
    for (let i = 0; i <= BOLT_MAIN; i++) {
      path.push([ox, groundY + height * (1 - i / BOLT_MAIN)]);
      lean = lean * 0.8 + (r() - 0.5) * 9;
      ox += lean + (r() - 0.5) * 12;
    }
    let k = 0;
    const put = (px: number, y: number, w: number): void => {
      pos.setXYZ(k++, x + (px - w) * cx, y, z + (px - w) * cz);
      pos.setXYZ(k++, x + (px + w) * cx, y, z + (px + w) * cz);
    };
    path.forEach(([px, y], i) => put(px, y, 1.5 * (1 - (i / BOLT_MAIN) * 0.55)));
    for (let f = 0; f < BOLT_FORKS; f++) {
      const from = 5 + Math.floor(r() * (BOLT_MAIN - 16));
      let [fx, fy] = path[from];
      const dir = r() < 0.5 ? -1 : 1;
      for (let i = 0; i <= BOLT_FORK_SEGMENTS; i++) {
        put(fx, fy, 0.75 * (1 - i / BOLT_FORK_SEGMENTS));
        fx += dir * (5 + r() * 9) + (r() - 0.5) * 8;
        fy -= (height / BOLT_MAIN) * (0.5 + r() * 0.6);
      }
    }
    pos.needsUpdate = true;
  }

  setQuality(q: QualityProfile): void {
    this.quality = q;
    // Rain buffers were sized for the initial profile; never exceed them.
    this.maxRain = Math.min(q.rainCount, this.rainGeo.getAttribute('aOffset').count / 4);
    if (this.skyMat.defines.CLOUD_OCTAVES !== q.cloudOctaves) {
      this.skyMat.defines.CLOUD_OCTAVES = q.cloudOctaves;
      this.skyMat.needsUpdate = true;
    }
    if (this.sun.castShadow && q.shadows) {
      const size = q.shadowMapSize;
      if (this.sun.shadow.mapSize.x !== size) {
        this.sun.shadow.mapSize.set(size, size);
        this.sun.shadow.map?.dispose();
        this.sun.shadow.map = null;
      }
    }
  }

  dispose(): void {
    this.sky.geometry.dispose();
    this.skyMat.dispose();
    this.rainGeo.dispose();
    this.rainMat.dispose();
    this.splashes?.dispose();
    this.boltGeo.dispose();
    this.boltMat.dispose();
    this.sun.shadow.map?.dispose();
    this.sun.dispose();
    this.hemi.dispose();
    if (this.scene.fog === this.fog) this.scene.fog = null;
    this.object.clear();
  }
}

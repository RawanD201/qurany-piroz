/**
 * Sky, light, fog and wind.
 *
 *   - Sky dome: a winter sky with sun, cloud (env.cloud), stars and a moon at
 *     night, and the storm (env.wind): low, dark cloud racing from the east.
 *   - One directional light (sun by day, moon by night) with shadows that
 *     follow the camera, plus a hemisphere light for sky and ground bounce.
 *   - The tension of the siege (env.tension): a colder, greyer light.
 *   - Fog thickens with haze and the dust of the storm.
 *   - Wind: a light breeze, rising to the great wind of Quran 33:9 (env.wind).
 *     It blows from the east (al-ṣabā of Sahih al-Bukhari 1035/4105).
 * Writes the shared atmosphere uniforms every frame (core/uniforms.ts).
 */
import {
  BackSide,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Scene,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { DEG, clamp01, damp, smoothstep } from '../core/math';
import { WIND_ANGLE } from '../world/layout';
import { fitShadowOffset } from '../gfx/shadowOffset';

export interface AtmosphereOptions {
  scene: Scene;
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const lin = (hex: number): Color => new Color().setHex(hex);

const SKY = {
  clearZenith: lin(0x5682b8),
  clearHorizon: lin(0xc9d0d2),
  greyZenith: lin(0x6f767d),
  greyHorizon: lin(0xb3b0a8),
  duskZenith: lin(0x3c4a74),
  duskHorizon: lin(0xdfa274),
  nightZenith: lin(0x050913),
  nightHorizon: lin(0x141b28),
  stormZenith: lin(0x2a2622),
  stormHorizon: lin(0x5b4c3d),
  sunNoon: lin(0xfff0dc),
  sunLow: lin(0xffae70),
  moon: lin(0x8fa3c6),
  groundBounce: lin(0x8a7158),
};

/** Fixed moon direction (high in the south-west). */
const MOON_DIR = new Vector3(Math.sin(215 * DEG) * Math.cos(52 * DEG), Math.sin(52 * DEG), -Math.cos(215 * DEG) * Math.cos(52 * DEG)).normalize();

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uRealSun;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uMoonDir;
uniform float uNight;
uniform float uCloud;
uniform float uStorm;
uniform float uHaze;
uniform float uTime;
uniform vec2 uWind;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 dir = normalize(vDir);
  float up = clamp(dir.y, -1.0, 1.0);
  float g = pow(clamp(up, 0.0, 1.0), 0.5);
  vec3 col = mix(uSkyHorizon, uSkyZenith, g);
  col = mix(col, uSkyHorizon * 0.7, smoothstep(0.0, -0.3, up));

  float cover = clamp(uCloud + uStorm * 0.6, 0.0, 1.0);
  float sd = max(dot(dir, uRealSun), 0.0);
  float sunVis = (1.0 - uNight) * (1.0 - 0.8 * cover);
  col += uSunColor * (pow(sd, 10.0) * 0.22 + pow(sd, 300.0) * 0.8) * sunVis;
  col += uSunColor * smoothstep(0.99955, 0.99975, sd) * 8.0 * sunVis;

  // Stars and the moon at night, behind any cloud.
  float clouds = 0.0;
  vec2 cp = dir.xz / (max(up, 0.0) + 0.12);
  vec2 drift = uWind * uTime * (0.01 + uStorm * 0.03) + vec2(uTime * 0.002, 0.0);
  if (up > 0.0) {
    float n = fbm(cp * 0.7 + drift);
    clouds = smoothstep(0.75 - cover * 0.45, 0.95 - cover * 0.3, n) * smoothstep(0.0, 0.18, up);
  }
  if (uNight > 0.01 && up > 0.0) {
    vec2 sp = dir.xz / (up + 0.25) * 140.0;
    vec2 cell = floor(sp);
    float star = step(0.9965, h21(cell)) * smoothstep(0.35, 0.0, length(fract(sp) - 0.5));
    float tw = 0.7 + 0.3 * sin(uTime * 2.0 + h21(cell + 3.1) * 30.0);
    col += vec3(0.85, 0.9, 1.0) * star * tw * uNight * (1.0 - clouds) * (1.0 - uStorm) * smoothstep(0.0, 0.25, up) * 1.4;
    float md = dot(dir, uMoonDir);
    col += vec3(0.85, 0.88, 0.95) * smoothstep(0.99935, 0.9996, md) * uNight * (1.0 - clouds * 0.85) * (1.0 - 0.9 * uStorm) * 1.6;
    col += vec3(0.22, 0.27, 0.38) * pow(max(md, 0.0), 40.0) * uNight * 0.3 * (1.0 - uStorm);
  }

  // Cloud: lit from the sun by day, dark grey at night; low and racing in the storm.
  if (up > 0.0) {
    vec3 lit = mix(vec3(0.95), uSunColor, 0.35) * (0.62 + 0.45 * pow(sd, 4.0)) * (1.0 - uNight * 0.92);
    vec3 shade = uSkyHorizon * 0.8;
    float n2 = fbm(cp * 0.33 + drift * 2.0 + 3.0);
    vec3 cloudCol = mix(shade, lit, smoothstep(0.35, 0.8, n2));
    col = mix(col, cloudCol, clouds * (0.55 + 0.35 * cover));
    float scud = smoothstep(0.4, 0.75, fbm(cp * 0.5 + drift * 4.0 + uTime * 0.01)) * uStorm;
    col = mix(col, uSkyHorizon * 0.5, scud * 0.75 * smoothstep(0.0, 0.3, up));
  }

  col = mix(col, uSkyHorizon, uHaze * (1.0 - smoothstep(0.0, 0.3, abs(up))));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export class Atmosphere implements SceneModule {
  readonly object = new Group();
  readonly sun = new DirectionalLight(0xffffff, 3);
  /** Renderer.toneMappingExposure to apply this frame. */
  exposure = 1;

  private readonly scene: Scene;
  private readonly u: SharedUniforms;
  private readonly hemi = new HemisphereLight(0xffffff, 0x8a7158, 1);
  private readonly fog = new FogExp2(0xc9d0d2, 0.0004);
  private readonly sky: Mesh;
  private readonly skyMat: ShaderMaterial;
  private readonly realSun = new Vector3();
  private readonly lightDir = new Vector3();
  private readonly tmpColor = new Color();
  private readonly tmpColor2 = new Color();
  private readonly sunCol = new Color();
  private readonly moonCol = new Color();
  private readonly fogCol = new Color();
  private readonly grey = new Color();
  private shadowExtent = 110;
  private windNow = 0;

  constructor(opts: AtmosphereOptions) {
    this.scene = opts.scene;
    this.u = opts.uniforms;
    this.object.name = 'atmosphere';

    this.sun.castShadow = opts.quality.shadows;
    if (opts.quality.shadows) {
      const s = this.sun.shadow;
      s.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
      this.shadowExtent = opts.quality.shadowMapSize >= 2048 ? 130 : 100;
      s.camera.left = -this.shadowExtent;
      s.camera.right = this.shadowExtent;
      s.camera.top = this.shadowExtent;
      s.camera.bottom = -this.shadowExtent;
      s.camera.near = 10;
      s.camera.far = 1000;
      s.camera.updateProjectionMatrix();
    }
    this.object.add(this.sun, this.sun.target, this.hemi);

    this.skyMat = new ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uSunColor: this.u.uSunColor,
        uSkyZenith: this.u.uSkyZenith,
        uSkyHorizon: this.u.uSkyHorizon,
        uTime: this.u.uTime,
        uWind: this.u.uWind,
        uStorm: this.u.uStorm,
        uRealSun: { value: this.realSun },
        uMoonDir: { value: MOON_DIR },
        uNight: { value: 0 },
        uCloud: { value: 0 },
        uHaze: { value: 0 },
      },
      side: BackSide,
      depthWrite: false,
    });
    this.sky = new Mesh(new SphereGeometry(6000, 32, 16), this.skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.object.add(this.sky);
    this.scene.fog = this.fog;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const U = this.u;
    const dt = ctx.dt > 0 ? ctx.dt : 1;
    const el = env.sunElevation;
    const az = env.sunAzimuth * DEG;
    const ce = Math.cos(el * DEG);
    this.realSun.set(Math.sin(az) * ce, Math.sin(el * DEG), -Math.cos(az) * ce).normalize();

    const day = smoothstep(-6, 12, el);
    const night = 1 - smoothstep(-9, -2, el);
    const dusk = smoothstep(25, 2, el) * smoothstep(-8, 2, el);
    const storm = clamp01(env.wind);
    const cover = clamp01(env.cloud + storm * 0.5);
    const tension = clamp01(env.tension);

    // Sky colours.
    const zen = this.tmpColor
      .copy(SKY.clearZenith)
      .lerp(SKY.greyZenith, cover * 0.7 + tension * 0.2)
      .lerp(SKY.duskZenith, dusk * (1 - cover * 0.5))
      .lerp(SKY.nightZenith, night)
      .lerp(SKY.stormZenith, storm * (1 - night * 0.55));
    const hor = this.tmpColor2
      .copy(SKY.clearHorizon)
      .lerp(SKY.greyHorizon, cover * 0.6 + tension * 0.2)
      .lerp(SKY.duskHorizon, dusk * (1 - cover * 0.6))
      .lerp(SKY.nightHorizon, night)
      .lerp(SKY.stormHorizon, storm * (1 - night * 0.35));
    U.uSkyZenith.value.copy(zen);
    U.uSkyHorizon.value.copy(hor);
    this.skyMat.uniforms.uNight.value = night;
    this.skyMat.uniforms.uCloud.value = clamp01(env.cloud);
    this.skyMat.uniforms.uHaze.value = clamp01(env.haze + env.dust * 0.8);

    // Direct light: the sun by day, the moon by night; dimmed by cloud and dust.
    const sunK = smoothstep(-3, 8, el);
    this.lightDir.copy(MOON_DIR).lerp(this.realSun, sunK).normalize();
    if (this.lightDir.y < 0.05) this.lightDir.y = 0.05;
    this.lightDir.normalize();
    U.uSunDir.value.copy(this.lightDir);
    const sunCol = this.sunCol.copy(SKY.sunNoon).lerp(SKY.sunLow, smoothstep(30, 3, el));
    // Tension: a colder, greyer light.
    sunCol.lerp(this.grey.setRGB(0.8, 0.82, 0.86), tension * 0.35);
    sunCol.multiplyScalar(sunK * (1 - 0.55 * cover) * (1 - 0.5 * env.dust));
    sunCol.add(this.moonCol.copy(SKY.moon).multiplyScalar((1 - sunK) * 0.42 * (1 - 0.6 * cover)));
    U.uSunColor.value.copy(sunCol);
    this.sun.color.copy(sunCol);
    this.sun.intensity = 3.1;
    this.hemi.color.copy(hor).lerp(zen, 0.4);
    this.hemi.groundColor.copy(SKY.groundBounce).multiplyScalar(0.4 + 0.6 * day);
    // Twilight keeps some sky light after sunset; the storm's dust scatters a little light at night.
    const twilight = smoothstep(-11, -1, el) * (1 - day);
    this.hemi.intensity = (0.1 + 0.95 * day + 0.35 * twilight + 0.18 * storm * night) * (1 + cover * 0.25) * (1 - 0.25 * tension);

    U.uDaylight.value = clamp01(day * (1 - 0.4 * cover));
    U.uNight.value = night;

    // Camera-following shadow frustum, snapped to texels to avoid shimmering.
    const cam = ctx.camera.position;
    const tex = (this.shadowExtent * 2) / Math.max(256, this.sun.shadow.mapSize.x);
    const tx = Math.round(cam.x / tex) * tex;
    const tz = Math.round(cam.z / tex) * tex;
    this.sun.target.position.set(tx, cam.y - 5, tz);
    this.sun.position.set(tx, cam.y - 5, tz).addScaledVector(this.lightDir, 480);
    this.sun.target.updateMatrixWorld();
    fitShadowOffset(this.sun.shadow);

    // Fog.
    const fogCol = this.fogCol.copy(hor).multiplyScalar(0.85 + 0.15 * day);
    U.uFogColor.value.copy(fogCol);
    this.fog.color.copy(fogCol);
    const density = 0.00022 + env.haze * 0.0009 + env.dust * 0.0034 + cover * 0.00015;
    this.fog.density = damp(this.fog.density, density, 3, dt);

    // Wind: a breeze, rising to the storm. It blows from the east (toward -X).
    this.windNow = damp(this.windNow, storm, 2.5, dt);
    const t = ctx.time;
    const gusting = 0.75 + 0.25 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1.3);
    const strength = (0.18 + 0.1 * Math.sin(t * 0.13)) * (1 - this.windNow) + this.windNow * 2.4 * gusting;
    U.uWind.value.set(-Math.cos(WIND_ANGLE) * strength, -Math.sin(WIND_ANGLE) * strength);
    U.uStorm.value = this.windNow;

    // Exposure: eyes adapt at night so the moonlit plain still reads.
    this.exposure = 1 + night * 0.95 + cover * 0.12 + storm * night * 0.45;

    this.sky.position.copy(cam);
  }

  /** Exposed for audio: the wind's current strength. */
  windStrength(): number {
    return this.u.uWind.value.length();
  }

  dispose(): void {
    this.sky.geometry.dispose();
    this.skyMat.dispose();
    this.sun.dispose();
    this.hemi.dispose();
    if (this.scene.fog === this.fog) this.scene.fog = null;
    this.object.clear();
  }
}

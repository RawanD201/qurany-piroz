/**
 * The night: sky dome, turning stars and the Milky Way, the moon, moonlight,
 * dawn, and fog, all derived from env.hour (and the moonlight, star and haze
 * tracks).
 *
 * The sky turns with the hours around the celestial pole, at about 26° north.
 * The stars and the Milky Way are the real ones, carried back to about 620 CE.
 * Which of them stood overhead, and the moon's phase and course, are artistic choices
 * (it keeps to the stars of the zodiac, the road the moon really travels):
 * the Quran does not mention the moon in this account and does not date the
 * journey. The moon goes down before the light rises above Jerusalem, so that
 * the stars come out fully. Dawn begins only in the last chapter.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  Matrix3,
  Matrix4,
  Mesh,
  Object3D,
  Points,
  LinearFilter,
  RepeatWrapping,
  type Scene,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  TextureLoader,
  Vector3,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { DEG, clamp, clamp01, smoothstep } from '../core/math';
import { fitShadowOffset } from '../gfx/shadowOffset';
import { platformDistance, worldToPlatform } from '../world/layout';
import { baseLevel, terrainHeight } from '../world/terrainHeight';
import { SKY_FRAG, SKY_VERT, STAR_FRAG, STAR_VERT } from './skyShader';
import milkyWay from './milky-way.jpg';
import { celestialDir, readStars, starTint } from './stars';

const LATITUDE = 26 * DEG;
const MOON_TRANSIT = 19.7;
const MOON_DEC = 5.5 * DEG;
/** Star time (hours) = clock time minus this. */
export const STAR_TIME = 7.8;

/** Direction (world) of a body with declination `dec` and hour angle `ha` (radians, positive west). */
function bodyDir(dec: number, ha: number, out: Vector3): Vector3 {
  const east = -Math.cos(dec) * Math.sin(ha);
  const north = Math.sin(dec) * Math.cos(LATITUDE) - Math.cos(dec) * Math.cos(ha) * Math.sin(LATITUDE);
  const up = Math.sin(dec) * Math.sin(LATITUDE) + Math.cos(dec) * Math.cos(ha) * Math.cos(LATITUDE);
  return out.set(east, up, -north).normalize();
}

/** Moon and sun directions for a clock time (hours, may exceed 24). */
export function skyBodies(hour: number, moon: Vector3, sun: Vector3): void {
  bodyDir(MOON_DEC, (hour - MOON_TRANSIT) * 15 * DEG, moon);
  bodyDir(0, (hour - 36) * 15 * DEG, sun);
}

/** 0..1 first light of dawn for a sun direction. */
export function dawnAmount(sunUp: number): number {
  const alt = Math.asin(Math.max(-1, Math.min(1, sunUp))) / DEG;
  return smoothstep(-17, -4, alt);
}

const HORIZON = Math.PI / 2;
const MOONLIGHT = new Color().setHex(0xa6bdf2);
const DAWNLIGHT = new Color(0.86, 0.72, 0.66);

export interface AtmosphereOptions {
  scene: Scene;
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export class Atmosphere implements SceneModule {
  readonly object = new Group();
  readonly moonLight: DirectionalLight;
  readonly hemi: HemisphereLight;
  /** Recommended renderer exposure for this frame. */
  exposure = 1.2;
  /** 0..1 how high the moon stands (for audio and others). */
  moonUp = 0;

  private readonly scene: Scene;
  private readonly fog: FogExp2;
  private readonly skyMat: ShaderMaterial;
  private readonly skyGeo: SphereGeometry;
  private readonly sky: Mesh;
  private readonly celestial = new Group();
  private readonly starMat: ShaderMaterial;
  private readonly starGeo: BufferGeometry;
  private readonly milky: Texture;
  private readonly moonDir = new Vector3();
  private readonly sunDir = new Vector3();
  private readonly tmp = new Vector3();
  private readonly ahead = new Vector3();
  private readonly bx = new Vector3();
  private readonly by = new Vector3();
  private readonly bz = new Vector3();
  private readonly lightView = new Matrix4();
  private readonly target = new Object3D();
  private readonly U: SharedUniforms;
  private readonly shadowSize: number;
  private readonly radius: number;
  private extent = 0;

  constructor(opts: AtmosphereOptions) {
    this.object.name = 'atmosphere';
    this.scene = opts.scene;
    this.U = opts.uniforms;
    this.shadowSize = opts.quality.shadowMapSize;
    this.radius = opts.quality.drawDistance * 0.9;

    this.fog = new FogExp2(0x0a0f1e, 0.00008);
    this.scene.fog = this.fog;
    this.scene.background = new Color(0x02030a);

    this.skyGeo = new SphereGeometry(1, 48, 24);
    const pole = celestialDir(192.86 / 15, 27.13, new Vector3());
    const centre = celestialDir(266.4 / 15, -28.94, new Vector3());
    this.milky = new TextureLoader().load(milkyWay);
    this.milky.wrapS = RepeatWrapping;
    this.milky.minFilter = LinearFilter;
    this.milky.generateMipmaps = false;
    const cirrus = { value: 0 };
    this.skyMat = new ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uNoiseTex: this.U.uNoiseTex,
        uTime: this.U.uTime,
        uZenith: this.U.uSkyZenith,
        uHorizon: this.U.uSkyHorizon,
        uMoonDir: this.U.uMoonDir,
        uSunDir: this.U.uSunDir,
        uDawn: this.U.uDawn,
        uMoonColor: { value: MOONLIGHT.clone() },
        uMoonUp: { value: 1 },
        uMilkyTex: { value: this.milky },
        uMilky: { value: 0 },
        uCirrus: cirrus,
        uPhase: { value: 0.72 },
        uGalPole: { value: pole },
        uGalCentre: { value: centre },
        uCelestial: { value: new Matrix3() },
      },
      side: BackSide,
      depthWrite: false,
      fog: false,
    });
    this.sky = new Mesh(this.skyGeo, this.skyMat);
    this.sky.scale.setScalar(this.radius);
    this.sky.frustumCulled = false;
    // Last among the solid things: only where nothing stands in front of it.
    this.sky.renderOrder = 4;
    this.object.add(this.sky);

    const list = readStars();
    const n = list.length;
    const pos = new Float32Array(n * 3);
    const mag = new Float32Array(n);
    const col = new Float32Array(n * 3);
    list.forEach((s, i) => {
      celestialDir(s.ra, s.dec, this.tmp).multiplyScalar(this.radius * 0.96).toArray(pos, i * 3);
      mag[i] = s.mag;
      col.set(starTint(s.bv, s.mag), i * 3);
    });
    this.starGeo = new BufferGeometry();
    this.starGeo.setAttribute('position', new BufferAttribute(pos, 3));
    this.starGeo.setAttribute('aMag', new BufferAttribute(mag, 1));
    this.starGeo.setAttribute('aColor', new BufferAttribute(col, 3));
    this.starMat = new ShaderMaterial({
      vertexShader: STAR_VERT,
      fragmentShader: STAR_FRAG,
      uniforms: {
        uNoiseTex: this.U.uNoiseTex,
        uTime: this.U.uTime,
        uMoonDir: this.U.uMoonDir,
        uCirrus: cirrus,
        uPixel: { value: 1 },
        uLimit: { value: 0 },
        uMoonlight: { value: 0 },
        uTwinkle: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    });
    const stars = new Points(this.starGeo, this.starMat);
    stars.frustumCulled = false;
    stars.onBeforeRender = (renderer) => {
      this.starMat.uniforms.uPixel.value = renderer.getPixelRatio();
      this.starMat.uniformsNeedUpdate = true;
    };
    stars.renderOrder = 4;
    this.celestial.matrixAutoUpdate = false;
    this.celestial.add(stars);
    this.object.add(this.celestial);

    this.moonLight = new DirectionalLight(MOONLIGHT, 1);
    this.moonLight.target = this.target;
    this.moonLight.castShadow = opts.quality.shadows;
    const s = this.moonLight.shadow;
    s.mapSize.set(this.shadowSize, this.shadowSize);
    s.camera.near = 20;
    s.camera.far = 3200;
    s.radius = 2.2;
    this.hemi = new HemisphereLight(0x4a639a, 0x292a38, 0.85);
    this.object.add(this.moonLight, this.target, this.hemi);
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const cam = ctx.camera;
    const U = this.U;

    skyBodies(env.hour, this.moonDir, this.sunDir);
    U.uMoonDir.value.copy(this.moonDir);
    U.uSunDir.value.copy(this.sunDir);
    const dawn = dawnAmount(this.sunDir.y);
    U.uDawn.value = dawn;
    U.uNight.value = 1 - dawn * 0.7;
    const alt = this.moonDir.y;
    this.moonUp = smoothstep(-0.03, 0.2, alt);
    const moon = clamp(env.moonlight, 0, 1.3) * this.moonUp;
    U.uMoonColor.value.copy(MOONLIGHT).multiplyScalar(moon);
    // A low moon is warmer.
    const warm = 1 - smoothstep(0.02, 0.4, alt);
    U.uMoonColor.value.r *= 1 + 0.55 * warm;
    U.uMoonColor.value.b *= 1 - 0.28 * warm;

    // Sky colours.
    const z = U.uSkyZenith.value;
    const hzn = U.uSkyHorizon.value;
    z.setRGB(0.0024, 0.0042, 0.0102).lerp(this.tint(0.0044, 0.0089, 0.0245), Math.min(1, moon));
    hzn.setRGB(0.0095, 0.0148, 0.027).lerp(this.tint(0.024, 0.041, 0.082), Math.min(1, moon));
    z.lerp(this.tint(0.03, 0.062, 0.17), dawn * 0.85);
    hzn.lerp(this.tint(0.135, 0.17, 0.27), dawn * 0.85);

    // The celestial sphere turns with the hours: its axes as directions in the world.
    const lst = (env.hour - STAR_TIME) * 15 * DEG;
    bodyDir(0, lst, this.bx);
    bodyDir(HORIZON, 0, this.by);
    bodyDir(0, lst + HORIZON, this.bz);
    const S = this.skyMat.uniforms;
    // Transposed: from the world into the celestial frame.
    (S.uCelestial.value as Matrix3).set(this.bx.x, this.bx.y, this.bx.z, this.by.x, this.by.y, this.by.z, this.bz.x, this.bz.y, this.bz.z);
    this.celestial.matrix.makeBasis(this.bx, this.by, this.bz).setPosition(cam.position);
    this.celestial.matrixWorldNeedsUpdate = true;
    this.sky.position.copy(cam.position);

    // The eye loses the faint stars first, under the moon as in the first light of day, and the Milky Way with them.
    const bright = Math.min(1, moon);
    const lost = 1.9 * bright + 8.5 * Math.pow(dawn, 0.7) + 0.7 * (1 - clamp01(env.stars));
    S.uMoonUp.value = Math.min(1.1, moon);
    S.uMilky.value = dawn < 0.7 ? 0.075 * Math.pow(10, -0.4 * lost) : 0;
    S.uCirrus.value = 0.85 * smoothstep(0.05, 0.4, moon) + 0.5 * dawn;
    const T = this.starMat.uniforms;
    T.uLimit.value = 8 - lost;
    T.uMoonlight.value = bright;
    T.uTwinkle.value = ctx.reducedMotion ? 0 : 1;

    // The key light: the moon, and at the very end the first grey light from the east.
    const groundY = terrainHeight(cam.position.x, cam.position.z);
    const byDawn = dawn > 0.02 && moon < 0.02;
    const dir = byDawn ? this.tmp.set(this.sunDir.x, 0.34, this.sunDir.z).normalize() : this.tmp.copy(this.moonDir).setY(Math.max(this.moonDir.y, 0.07)).normalize();
    this.moonLight.color.copy(byDawn ? DAWNLIGHT : MOONLIGHT);
    if (!byDawn) {
      this.moonLight.color.r *= 1 + 0.55 * warm;
      this.moonLight.color.b *= 1 - 0.28 * warm;
    }
    this.moonLight.intensity = byDawn ? 0.85 * dawn : 2.5 * moon;
    this.aimShadow(cam.getWorldDirection(this.ahead), cam.position, groundY, dir);

    this.hemi.intensity = 2.15 + 0.25 * Math.min(1, moon) + 1.4 * dawn;
    this.hemi.color.setRGB(0.062, 0.108, 0.27).lerp(this.tint(0.19, 0.26, 0.42), dawn);
    this.hemi.groundColor.setRGB(0.058, 0.053, 0.06).lerp(this.tint(0.1, 0.085, 0.08), dawn);

    // Mist lies on the valley floors and thins out with height.
    const height = Math.max(0, cam.position.y - groundY);
    U.uFogColor.value.copy(hzn).multiplyScalar(0.86);
    this.fog.color.copy(U.uFogColor.value);
    this.fog.density = (0.00021 + 0.00042 * clamp01(env.haze)) * (1 - 0.25 * smoothstep(200, 1200, height));
    U.uFogBase.value = baseLevel(cam.position.x, cam.position.z);
    U.uFogSun.value.copy(byDawn ? dir : this.moonDir);
    U.uFogSunColor.value.copy(byDawn ? DAWNLIGHT : U.uMoonColor.value).multiplyScalar(byDawn ? 0.12 * dawn : 0.085);

    this.exposure = 1.42 + 0.6 * (1 - Math.min(1, moon)) * (1 - dawn) - 0.3 * dawn;
  }

  /** Shadows cover what lies in front of the viewer, more widely from higher up. */
  private aimShadow(forward: Vector3, eye: Vector3, groundY: number, dir: Vector3): void {
    const high = Math.max(0, eye.y - groundY);
    // The great walls in Jerusalem throw long shadows across the valley.
    const [pu, pv] = worldToPlatform(eye.x, eye.z);
    const base = 84 + 150 * smoothstep(0, 60, platformDistance(pu, pv)) * (1 - smoothstep(700, 1100, Math.hypot(pu, pv)));
    const step = Math.round(Math.log(clamp(base + high * 1.5, 80, 620) / 80) / Math.log(1.3));
    const extent = 80 * Math.pow(1.3, step);
    const cam = this.moonLight.shadow.camera;
    if (extent !== this.extent) {
      this.extent = extent;
      cam.left = cam.bottom = -extent;
      cam.right = cam.top = extent;
      cam.updateProjectionMatrix();
      fitShadowOffset(this.moonLight.shadow);
    }
    const flat = Math.hypot(forward.x, forward.z) || 1;
    const reach = extent * 0.68;
    this.target.position.set(eye.x + (forward.x / flat) * reach, 0, eye.z + (forward.z / flat) * reach);
    this.target.position.y = terrainHeight(this.target.position.x, this.target.position.z);
    // Move in whole texels so that edges do not crawl.
    this.lightView.lookAt(dir, this.bz.set(0, 0, 0), this.by.set(0, 1, 0));
    this.bx.setFromMatrixColumn(this.lightView, 0);
    this.by.setFromMatrixColumn(this.lightView, 1);
    const texel = (extent * 2) / this.shadowSize;
    const u = this.target.position.dot(this.bx);
    const v = this.target.position.dot(this.by);
    this.target.position.addScaledVector(this.bx, Math.round(u / texel) * texel - u).addScaledVector(this.by, Math.round(v / texel) * texel - v);
    this.target.updateMatrixWorld();
    this.moonLight.position.copy(this.target.position).addScaledVector(dir, 1700);
  }

  private readonly scratch = new Color();
  private tint(r: number, g: number, b: number): Color {
    return this.scratch.setRGB(r, g, b);
  }

  dispose(): void {
    this.scene.fog = null;
    this.skyGeo.dispose();
    this.skyMat.dispose();
    this.starGeo.dispose();
    this.starMat.dispose();
    this.milky.dispose();
    this.moonLight.dispose();
    this.hemi.dispose();
    this.object.clear();
  }
}

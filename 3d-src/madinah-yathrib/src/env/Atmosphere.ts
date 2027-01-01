/**
 * Air and light over Madinah: the sky dome with sun, moon and stars where they truly
 * stand (sky/), the light that throws the shadows, the light of the sky itself, and
 * the haze. Night values are brighter than nature's, as an eye used to the dark sees them.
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
  LinearFilter,
  Matrix3,
  Matrix4,
  Mesh,
  Object3D,
  Points,
  RepeatWrapping,
  type Scene,
  ShaderMaterial,
  SphereGeometry,
  TextureLoader,
  Vector3,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { era } from '../core/era';
import { DEG, clamp, clamp01, damp, lerp, smoothstep } from '../core/math';
import { fitShadowOffset } from '../gfx/shadowOffset';
import { SkyLight } from '../sky/SkyLight';
import { PLACE } from '../sky/astronomy';
import milkyWay from '../sky/milky-way.jpg';
import { celestialDir, readStars, starTint } from '../sky/stars';
import { toMosque } from '../world/map/mosque';
import { baseLevel, terrainHeight } from '../world/terrainHeight';
import { SKY_FRAG, SKY_VERT, STAR_FRAG, STAR_VERT } from './skyShader';

const LATITUDE = PLACE.lat * DEG;
const MOONLIGHT = new Color().setHex(0xa6bdf2);

/** Direction (world) of a body with declination `dec` and hour angle `ha` (radians, positive west). */
function bodyDir(dec: number, ha: number, out: Vector3): Vector3 {
  const east = -Math.cos(dec) * Math.sin(ha);
  const north = Math.sin(dec) * Math.cos(LATITUDE) - Math.cos(dec) * Math.cos(ha) * Math.sin(LATITUDE);
  const up = Math.sin(dec) * Math.sin(LATITUDE) + Math.cos(dec) * Math.cos(ha) * Math.cos(LATITUDE);
  return out.set(east, up, -north).normalize();
}

export interface AtmosphereOptions {
  scene: Scene;
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export class Atmosphere implements SceneModule {
  readonly object = new Group();
  readonly keyLight: DirectionalLight;
  readonly hemi: HemisphereLight;
  /** Recommended renderer exposure for this frame. */
  exposure = 1;

  private readonly scene: Scene;
  private readonly light = new SkyLight();
  private readonly fog: FogExp2;
  private readonly skyMat: ShaderMaterial;
  private readonly skyGeo: SphereGeometry;
  private readonly sky: Mesh;
  private readonly celestial = new Group();
  private readonly starMat: ShaderMaterial;
  private readonly starGeo: BufferGeometry;
  private readonly milky = new TextureLoader().load(milkyWay);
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
  private adapted = 0;
  private readonly was = new Vector3(1e6, 0, 0);

  constructor(opts: AtmosphereOptions) {
    this.object.name = 'atmosphere';
    this.scene = opts.scene;
    this.U = opts.uniforms;
    this.U.uSkyLut.value = this.light.texture;
    this.shadowSize = opts.quality.shadowMapSize;
    this.radius = opts.quality.drawDistance * 0.9;

    this.fog = new FogExp2(0x000000, 0.0001);
    this.scene.fog = this.fog;
    this.scene.background = new Color(0x02030a);

    // Read as it is: the shader turns its numbers into light. No smaller copies, so no seam where the circle closes.
    this.milky.generateMipmaps = false;
    this.milky.minFilter = LinearFilter;
    this.milky.wrapS = RepeatWrapping;

    this.skyGeo = new SphereGeometry(1, 48, 24);
    this.skyMat = new ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uNoiseTex: this.U.uNoiseTex,
        uTime: this.U.uTime,
        uSkyLut: this.U.uSkyLut,
        uSunDir: this.U.uSunDir,
        uMoonDir: this.U.uMoonDir,
        uZenith: { value: new Color() },
        uHorizon: { value: new Color() },
        uMoonColor: { value: MOONLIGHT.clone() },
        uSunDisc: { value: new Color() },
        uCloudLight: { value: this.light.clouds },
        uMoonUp: { value: 1 },
        uMoonBright: { value: 1 },
        uMilkyTex: { value: this.milky },
        uMilky: { value: 0 },
        uLit: { value: 0.5 },
        uPole: { value: bodyDir(Math.PI / 2, 0, new Vector3()) },
        uGalPole: { value: celestialDir(192.86 / 15, 27.13, new Vector3()) },
        uGalCentre: { value: celestialDir(266.4 / 15, -28.94, new Vector3()) },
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
    list.forEach((star, i) => {
      celestialDir(star.ra, star.dec, this.tmp).multiplyScalar(this.radius * 0.96).toArray(pos, i * 3);
      mag[i] = star.mag;
      col.set(starTint(star.bv, star.mag), i * 3);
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
        uMoonDir: this.U.uMoonDir,
        uPixel: { value: 1 },
        uLimit: { value: 0 },
        uMoonlight: { value: 0 },
        uTwinkle: { value: 1 },
        uTime: this.U.uTime,
      },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    });
    const stars = new Points(this.starGeo, this.starMat);
    stars.frustumCulled = false;
    stars.renderOrder = 4;
    stars.onBeforeRender = (renderer) => {
      this.starMat.uniforms.uPixel.value = renderer.getPixelRatio();
      this.starMat.uniformsNeedUpdate = true;
    };
    this.celestial.matrixAutoUpdate = false;
    this.celestial.add(stars);
    this.object.add(this.celestial);

    this.keyLight = new DirectionalLight(0xffffff, 1);
    this.keyLight.target = this.target;
    this.keyLight.castShadow = opts.quality.shadows;
    const s = this.keyLight.shadow;
    s.mapSize.set(this.shadowSize, this.shadowSize);
    s.camera.near = 20;
    s.camera.far = 3200;
    s.radius = 1.3;
    this.hemi = new HemisphereLight(0xffffff, 0xffffff, 1);
    this.object.add(this.keyLight, this.target, this.hemi);
  }

  update(ctx: FrameContext): void {
    const { sky, camera } = ctx;
    const U = this.U;
    const L = this.light;
    const alt = sky.sun.alt / DEG;
    L.update(sky.sun.alt);
    U.uSunDir.value.copy(sky.sunDir);
    U.uMoonDir.value.copy(sky.moonDir);
    const night = 1 - smoothstep(-14, -5, alt);
    U.uNight.value = night;
    U.uLamps.value = sky.lamps;

    // One light throws the shadows: the sun while it is up, the moon once the last of the day has gone.
    const moon = sky.moonlight;
    const warm = 1 - smoothstep(0.02, 0.4, sky.moonDir.y);
    const byMoon = alt < -1.5;
    const key = U.uKeyColor.value;
    if (byMoon) key.setRGB(MOONLIGHT.r * (1 + 0.55 * warm), MOONLIGHT.g, MOONLIGHT.b * (1 - 0.28 * warm)).multiplyScalar(2.5 * moon);
    else key.copy(L.sun);
    const dir = this.tmp.copy(byMoon ? sky.moonDir : sky.sunDir);
    dir.y = Math.max(dir.y, byMoon ? 0.07 : 0.018);
    dir.normalize();
    U.uKeyDir.value.copy(dir);
    this.keyLight.color.copy(key);
    this.keyLight.intensity = 1;

    // What reaches the ground from all of the sky, and from the lit ground onto walls and undersides.
    const bounce = Math.max(0, sky.sunDir.y);
    // An eye in the shade sees it paler than it is; lit walls and dust add warmth.
    const pale = L.sky.r * 0.3 + L.sky.g * 0.55 + L.sky.b * 0.15;
    // At dusk the eye opens, and the land does not sink into black under a bright sky.
    const dusk = smoothstep(4, -2, alt) * smoothstep(-15, -6, alt);
    const open = 1.32 * (1 + 0.55 * dusk);
    this.hemi.color
      .setRGB(0.15, 0.25, 0.56)
      .multiplyScalar((1.12 + 0.1 * moon) * night)
      .add(this.tint(open * 1.05 * lerp(L.sky.r, pale, 0.62) + 0.05 * L.sun.r * bounce, open * 0.945 * lerp(L.sky.g, pale, 0.62) + 0.036 * L.sun.g * bounce, open * lerp(L.sky.b, pale, 0.62) + 0.02 * L.sun.b * bounce));
    U.uSkyFill.value.copy(this.hemi.color);
    this.hemi.groundColor.setRGB(
      0.62 * (L.sun.r * bounce * 0.5 + L.sky.r * 0.62) + 0.125 * night,
      0.52 * (L.sun.g * bounce * 0.5 + L.sky.g * 0.62) + 0.115 * night,
      0.4 * (L.sun.b * bounce * 0.5 + L.sky.b * 0.62) + 0.13 * night,
    );

    const S = this.skyMat.uniforms;
    const bright = Math.min(1, moon);
    (S.uZenith.value as Color).setRGB(0.0027, 0.0043, 0.0094).lerp(this.tint(0.0042, 0.0095, 0.031), bright).multiplyScalar(0.25 + 0.75 * night);
    const horizon = (S.uHorizon.value as Color).setRGB(0.0095, 0.0142, 0.0245).lerp(this.tint(0.024, 0.044, 0.098), bright).multiplyScalar(0.25 + 0.75 * night);
    (S.uSunDisc.value as Color).copy(L.sun).multiplyScalar(alt > -1 ? 1.6 : 0);
    (S.uMoonColor.value as Color).setRGB(MOONLIGHT.r * (1 + 0.55 * warm), MOONLIGHT.g, MOONLIGHT.b * (1 - 0.28 * warm));
    S.uLit.value = sky.lit;
    S.uMoonUp.value = moon;
    // White against the blue of day, brilliant at night.
    S.uMoonBright.value = 0.42 + 2.9 * night;
    // The faintest star that shows: dusk takes them one after another, moonlight all but the brighter.
    const lost = 9 * clamp01((alt + 18) / 18) ** 2 + 2.9 * bright;
    S.uMilky.value = 0.062 * Math.pow(10, -0.4 * lost);

    // The celestial sphere turns with the hours: its axes as directions in the world.
    const { lst } = sky;
    bodyDir(0, lst, this.bx);
    bodyDir(Math.PI / 2, 0, this.by);
    bodyDir(0, lst + Math.PI / 2, this.bz);
    // Transposed: from the world into the celestial frame.
    (S.uCelestial.value as Matrix3).set(this.bx.x, this.bx.y, this.bx.z, this.by.x, this.by.y, this.by.z, this.bz.x, this.bz.y, this.bz.z);
    this.celestial.matrix.makeBasis(this.bx, this.by, this.bz).setPosition(camera.position);
    this.celestial.matrixWorldNeedsUpdate = true;
    this.celestial.visible = alt < -2;
    this.sky.position.copy(camera.position);
    const stars = this.starMat.uniforms;
    stars.uLimit.value = 7.9 - lost;
    stars.uMoonlight.value = bright;
    stars.uTwinkle.value = ctx.reducedMotion ? 0 : 1;

    const groundY = terrainHeight(camera.position.x, camera.position.z);
    this.aimShadow(camera.getWorldDirection(this.ahead), camera.position, groundY, dir);

    U.uFogBase.value = baseLevel(camera.position.x, camera.position.z);
    this.fog.color.copy(horizon).multiplyScalar(0.86);
    // Dust hangs in the air by day; the nights are clearer.
    this.fog.density = 0.000105 + 0.00003 * smoothstep(0, 1, 1 - Math.abs(alt) / 14);
    U.uFogSun.value.copy(byMoon ? sky.moonDir : sky.sunDir);
    U.uFogSunColor.value.copy(key).multiplyScalar(byMoon ? 0.034 : 0.02);

    // The eye opens in the shade of a mountain.
    const shade = !byMoon && alt > 0 ? this.shaded(camera.position, sky.sunDir) : 0;
    this.adapted = Math.hypot(camera.position.x - this.was.x, camera.position.z - this.was.z) > 60 ? shade : damp(this.adapted, shade, 1.1, ctx.dt);
    this.was.copy(camera.position);

    this.exposure = (1 + 0.42 * this.adapted) * 0.94 + night * (0.62 + 0.68 * (1 - bright));
  }

  /** 1 where the land stands between the eye and the sun. */
  private shaded(eye: Vector3, sun: Vector3): number {
    let most = -1;
    for (let d = 14; d < 1500; d *= 1.32) {
      const over = (terrainHeight(eye.x + sun.x * d, eye.z + sun.z * d) - eye.y - sun.y * d) / d;
      most = Math.max(most, over);
    }
    return smoothstep(-0.03, 0.05, most);
  }

  /** Shadows cover what lies in front of the viewer, more widely from higher up. */
  private aimShadow(forward: Vector3, eye: Vector3, groundY: number, dir: Vector3): void {
    const high = Math.max(0, eye.y - groundY);
    // Within the mosque no more is in view than its court and roof: there light falls between fronds.
    const within = era() === 'after' && high < 3 && toMosque(eye.x, eye.z) === 0;
    const step = within ? -2 : Math.round(Math.log(clamp(84 + high * 1.6, 80, 760) / 80) / Math.log(1.3));
    const extent = 80 * Math.pow(1.3, step);
    const cam = this.keyLight.shadow.camera;
    if (extent !== this.extent) {
      this.extent = extent;
      cam.left = cam.bottom = -extent;
      cam.right = cam.top = extent;
      cam.updateProjectionMatrix();
      fitShadowOffset(this.keyLight.shadow);
    }
    const flat = Math.hypot(forward.x, forward.z) || 1;
    // Looking down, the ground in view is nearer.
    const reach = extent * 0.68 * clamp01(flat * 1.6);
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
    this.keyLight.position.copy(this.target.position).addScaledVector(dir, 1700);
  }

  private readonly scratch = new Color();
  private tint(r: number, g: number, b: number): Color {
    return this.scratch.setRGB(r, g, b);
  }

  dispose(): void {
    this.scene.fog = null;
    this.light.dispose();
    this.skyGeo.dispose();
    this.skyMat.dispose();
    this.starGeo.dispose();
    this.starMat.dispose();
    this.milky.dispose();
    this.keyLight.dispose();
    this.hemi.dispose();
    this.object.clear();
  }
}

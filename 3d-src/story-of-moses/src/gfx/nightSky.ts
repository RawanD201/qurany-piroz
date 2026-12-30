/**
 * The stars and the Milky Way as they are: every star the naked eye can see, in its true place and
 * brightness, and the light of the galaxy as it has been measured. Which of them stand over a story
 * is an artistic choice: the Quran does not date these nights.
 */
import * as THREE from 'three';
import { clamp01 } from '../core/math';
import milkyWay from './stars/milky-way.jpg';
import { type SkyTurn, celestialDir, readStars, seenAt, starTint } from './stars/stars';

/** The air between the eye and the stars: `airMass(up)` and `throughAir(up)`. */
const AIR_GLSL = /* glsl */ `
/** How much more air there is toward a height than overhead (Kasten & Young 1989). */
float airMass(float up) {
  up = max(up, 0.0);
  return 1.0 / (up + 0.50572 * pow(degrees(asin(min(up, 1.0))) + 6.07995, -1.6364));
}
/** Share of a star's light, by colour, that comes through it: low down it grows dim and warm. */
vec3 throughAir(float up) { return pow(vec3(10.0), vec3(-0.056, -0.088, -0.14) * (airMass(up) - 1.0)); }
`;

/** Light of the stars too faint to be seen one by one: `milkyWay(dir)` toward a direction in the world. Needs `uNoiseTex`. */
export const MILKY_WAY_GLSL = /* glsl */ `
/** The Milky Way in galactic coordinates, how bright it is drawn, and the turn from the world into the frame of the stars. */
uniform sampler2D uMilkyTex;
uniform float uMilky;
uniform mat3 uCelestial;
uniform vec3 uGalPole;
uniform vec3 uGalCentre;
${AIR_GLSL}
vec3 milkyWay(vec3 d) {
  vec3 c = uCelestial * d;
  float b = asin(clamp(dot(c, uGalPole), -1.0, 1.0)) / radians(50.0);
  float l = atan(dot(c, cross(uGalPole, uGalCentre)), dot(c, uGalCentre)) / 6.2831853;
  vec3 v = texture2D(uMilkyTex, vec2(l, b * 0.5 + 0.5)).rgb;
  // It is made of stars by the million: a fine, uneven grain, not a smooth cloud.
  vec2 g = vec2(l * 36.0, b * 5.0);
  v *= 0.72 + 0.56 * (0.55 * textureLod(uNoiseTex, g, 0.0).a + 0.45 * textureLod(uNoiseTex, g * 2.0 + 0.37, 0.0).a);
  // The picture holds the square root of the light, and ends 50 degrees from the band.
  // A dark-adapted eye evens it out a little, so the dust does not look like smoke.
  return pow(mix(v * v, vec3(0.003), smoothstep(0.86, 0.97, abs(b))), vec3(0.8)) * throughAir(d.y) * uMilky;
}
`;

/** `clouds` gives `float openSky(vec3 dir)`: the share of the light that the clouds let through. */
const starVert = (clouds: string): string => /* glsl */ `
attribute float aMag;
attribute vec3 aColor;
uniform vec3 uMoonDir;
/** Pixels of the picture to one point of the page. */
uniform float uPixel;
/** The faintest magnitude that shows overhead. */
uniform float uLimit;
/** 0..1 how much of the moon's light is about. */
uniform float uMoonlight;
/** 0 keeps the stars still. */
uniform float uTwinkle;
varying vec3 vColor;
varying float vGlow;
varying float vCore;
varying float vHalf;
${clouds}
${AIR_GLSL}
void main() {
  vec3 dir = normalize(mat3(modelMatrix) * position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position.z = gl_Position.w * 0.999999; // just in front of the sky, behind everything else

  float air = airMass(dir.y);
  float moon = max(dot(dir, normalize(uMoonDir)), 0.0);
  // In the lit air around the moon only the brighter ones hold out; behind it, none.
  float limit = uLimit - uMoonlight * (0.7 * pow(moon, 6.0) + 1.6 * pow(moon, 60.0)) - 0.22 * (air - 1.0);
  float seen = smoothstep(0.0, 1.1, limit - aMag) * (1.0 - uMoonlight * step(0.99995, moon)) * step(0.0, dir.y);
  if (seen > 0.0) seen *= openSky(dir);
  if (seen <= 0.002) {
    gl_PointSize = 0.0;
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }

  // The eye takes equal steps of magnitude as nearly equal steps of brightness; the screen does with this.
  float I = 0.135 * pow(10.0, -0.28 * (aMag - 6.0)) * seen;
  // Haze along the horizon.
  I *= 1.0 - 0.62 * exp(-dir.y * 8.5);

  // The unsteady air makes the low ones flicker, in colour too; overhead they burn almost still.
  float phase = fract(sin(dot(position, vec3(0.0129, 0.0782, 0.0377))) * 437.58) * 6.2831853;
  float shake = uTwinkle * min(0.05 * pow(air, 1.4), 0.5);
  float beat = 0.5 * sin(uTime * 6.3 + phase) + 0.3 * sin(uTime * 10.7 + phase * 2.3) + 0.2 * sin(uTime * 17.1 + phase * 3.7);
  I *= exp(shake * beat * 1.5);
  vec3 split = 1.0 + 0.35 * shake * sin(uTime * 8.1 + phase * 1.7 + vec3(0.0, 2.1, 4.2));

  vColor = aColor * throughAir(dir.y) * split;
  // A point of light is as wide as the eye blurs it, never narrower than the screen can draw.
  float fine = 0.42 * (1.0 + 0.09 * max(0.0, 2.6 - aMag));
  vCore = max(fine, 0.62 / uPixel);
  float glow = I * (fine / vCore);
  vColor *= glow;
  // Around the brightest, a little of the light strays.
  vGlow = 0.055 * smoothstep(0.45, 3.6, glow);
  vHalf = vCore * 3.2 + 8.0 * smoothstep(0.45, 5.4, glow);
  gl_PointSize = 2.0 * vHalf * uPixel;
}
`;

const STAR_FRAG = /* glsl */ `
varying vec3 vColor;
varying float vGlow;
varying float vCore;
varying float vHalf;
void main() {
  vec2 p = (gl_PointCoord * 2.0 - 1.0) * vHalf;
  float r2 = dot(p, p);
  float edge = 1.0 - r2 / (vHalf * vHalf);
  if (edge <= 0.0) discard;
  float a = exp(-0.5 * r2 / (vCore * vCore)) + vGlow * edge * edge / (1.0 + r2 * 0.6);
  gl_FragColor = vec4(vColor * a, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** What the stars share with the dome of the sky. */
export interface StarsOptions {
  clouds: string;
  defines: Record<string, number>;
  uniforms: Record<string, THREE.IUniform>;
  moonDir: THREE.IUniform<THREE.Vector3>;
}

export class NightSky {
  /** The stars, to be hung on something that follows the camera. */
  readonly stars: THREE.Points;
  /** For the dome (MILKY_WAY_GLSL). */
  readonly milky: {
    uMilkyTex: THREE.IUniform<THREE.Texture>;
    uMilky: THREE.IUniform<number>;
    uCelestial: THREE.IUniform<THREE.Matrix3>;
    uGalPole: THREE.IUniform<THREE.Vector3>;
    uGalCentre: THREE.IUniform<THREE.Vector3>;
  };
  private readonly own = { uPixel: { value: 1 }, uLimit: { value: -9 }, uMoonlight: { value: 0 }, uTwinkle: { value: 1 } };
  private readonly material: THREE.ShaderMaterial;
  private readonly at: readonly [THREE.Vector3, THREE.Vector3, THREE.Vector3] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

  constructor(o: StarsOptions, radius: number) {
    const texture = new THREE.TextureLoader().load(milkyWay);
    texture.wrapS = THREE.RepeatWrapping;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    this.milky = {
      uMilkyTex: { value: texture },
      uMilky: { value: 0 },
      uCelestial: { value: new THREE.Matrix3() },
      uGalPole: { value: celestialDir(192.86 / 15, 27.13, new THREE.Vector3()) },
      uGalCentre: { value: celestialDir(266.4 / 15, -28.94, new THREE.Vector3()) },
    };

    const list = readStars();
    const pos = new Float32Array(list.length * 3);
    const mag = new Float32Array(list.length);
    const col = new Float32Array(list.length * 3);
    const v = new THREE.Vector3();
    list.forEach((s, i) => {
      celestialDir(s.ra, s.dec, v).multiplyScalar(radius).toArray(pos, i * 3);
      mag[i] = s.mag;
      col.set(starTint(s.bv, s.mag), i * 3);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    this.material = new THREE.ShaderMaterial({
      name: 'Stars',
      uniforms: { ...o.uniforms, ...this.own, uMoonDir: o.moonDir },
      defines: o.defines,
      vertexShader: starVert(o.clouds),
      fragmentShader: STAR_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.stars = new THREE.Points(geometry, this.material);
    this.stars.name = 'Stars';
    this.stars.frustumCulled = false;
    this.stars.matrixAutoUpdate = false;
    // Before every other thing that light passes through.
    this.stars.renderOrder = -10;
    this.stars.onBeforeRender = (renderer) => {
      this.own.uPixel.value = renderer.getPixelRatio();
      this.material.uniformsNeedUpdate = true;
    };
  }

  /** Turns the sphere of the sky. */
  turn(turn: SkyTurn): void {
    const [x, y, z] = this.at;
    seenAt(0, 0, turn, x);
    seenAt(0, 90, turn, y);
    seenAt(18, 0, turn, z);
    this.stars.matrix.makeBasis(x, y, z);
    this.stars.matrixWorldNeedsUpdate = true;
    // Transposed: from the world into the frame of the stars.
    this.milky.uCelestial.value.set(x.x, x.y, x.z, y.x, y.y, y.z, z.x, z.y, z.z);
  }

  /**
   * dark: 0 day .. 1 full night; moon: 0..1 how strongly the moon lights the air. The eye loses the
   * faint stars first, in the last light of day as under the moon, and the Milky Way with them.
   */
  update(dark: number, moon: number, still: boolean): void {
    const lost = 9 * Math.pow(1 - clamp01(dark), 1.6) + 1.8 * clamp01(moon);
    this.own.uLimit.value = 7.7 - lost;
    this.own.uMoonlight.value = clamp01(moon);
    this.own.uTwinkle.value = still ? 0 : 1;
    this.milky.uMilky.value = dark > 0.01 ? 0.105 * Math.pow(10, -0.4 * lost) : 0;
    this.stars.visible = this.own.uLimit.value > -1.4;
  }

  dispose(): void {
    this.stars.geometry.dispose();
    this.material.dispose();
    this.milky.uMilkyTex.value.dispose();
  }
}

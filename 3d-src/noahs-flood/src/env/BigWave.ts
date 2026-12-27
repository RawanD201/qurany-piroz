/**
 * The great wave of Quran 11:43 ("the wave came in between them"), driven by
 * env.bigWave: 0 = absent; 0..0.3 rises at BIG_WAVE.origin; 0.3..0.8 rolls along
 * BIG_WAVE.direction by BIG_WAVE.travel metres; 0.8..1 sinks into the swell;
 * 1 = absent. Shaded like the rest of the water, with light in its thin crest,
 * foam torn down its face, a foaming foot and blown spray.
 */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector2,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { BIG_WAVE } from '../world/layout';
import { fogUniforms } from '../gfx/fog';
import { createWaterUniforms } from './Water';
import { WATER_COMMON, WATER_SHADING } from './water/waterShader';

export interface BigWaveOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Cross-section of a breaking wave: [forward distance in H units, height 0..1]. */
const PROFILE: ReadonlyArray<readonly [number, number]> = [
  [-5.2, 0.0],
  [-3.9, 0.05],
  [-2.7, 0.17],
  [-1.7, 0.4],
  [-0.95, 0.68],
  [-0.42, 0.89],
  [-0.05, 0.985],
  [0.22, 0.99],
  [0.45, 0.93],
  [0.6, 0.83],
  [0.62, 0.72],
  [0.5, 0.62],
  [0.36, 0.5],
  [0.32, 0.36],
  [0.42, 0.2],
  [0.72, 0.08],
  [1.25, 0.0],
];

/** Samples across the profile (smoothed with a Catmull-Rom spline). */
const ACROSS = 64;

function profileAt(t: number): [number, number] {
  const n = PROFILE.length - 1;
  const x = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(x);
  const s = x - i;
  const p = (k: number, c: 0 | 1): number => PROFILE[Math.max(0, Math.min(n, k))][c];
  const cr = (c: 0 | 1): number => {
    const a = p(i - 1, c);
    const b = p(i, c);
    const d = p(i + 1, c);
    const e = p(i + 2, c);
    return 0.5 * (2 * b + (d - a) * s + (2 * a - 5 * b + 4 * d - e) * s * s + (3 * b - a - 3 * d + e) * s * s * s);
  };
  return [cr(0), Math.max(0, cr(1))];
}

const VERT = /* glsl */ `
${WATER_COMMON}
attribute vec2 aProfile; // x: forward (H units), y: height 0..1
attribute vec2 aTangent; // direction along the profile
attribute float aAlong;  // -1..1 along the crest
attribute float aFace;   // 0 back .. 1 front/lip
attribute float aArc;    // distance along the profile (H units)
uniform sampler2D uNoiseTex;
uniform vec2 uOrigin;
uniform vec2 uDir;
uniform float uTravel;
uniform float uHeight;
uniform float uCrestHalf;
varying vec3 vWorld;
varying float vFace;
varying float vRise;
varying float vAlongM;
varying float vArcM;
varying vec3 vNormalW;
invariant gl_Position;
#include <fog_pars_vertex>

float crestHeight(float along) {
  float env = pow(max(cos(along * 1.5707963), 0.0), 1.5);
  float wob = sin(along * 9.0 + uTime * 0.7) * 0.07 + sin(along * 21.0 - uTime * 1.1) * 0.035;
  // The crest is uneven: it peaks and sags as it runs.
  wob += (textureLod(uNoiseTex, vec2(along * 0.9 + uTime * 0.004, 0.23), 0.0).r - 0.5) * 0.34;
  return uHeight * env * (1.0 + wob);
}
vec3 wavePoint(float along) {
  vec2 side = vec2(-uDir.y, uDir.x);
  float h = crestHeight(along);
  float fwd = aProfile.x * max(h, 0.001) + sin(along * 5.0 + uTime * 0.5) * 3.0 + sin(along * 13.0 - uTime * 0.4) * 1.2;
  // The ends of the crest lag behind the middle.
  fwd -= along * along * 26.0;
  vec2 xz = uOrigin + uDir * (uTravel + fwd) + side * along * uCrestHalf;
  float y = uWaterLevel + aProfile.y * h;
  y += (sin(xz.x * 0.21 + uTime * 2.1) * 0.4 + sin(xz.y * 0.17 - uTime * 1.7) * 0.35) * aProfile.y;
  // Lumps and hollows across the face; the lip is torn.
  float am = along * uCrestHalf;
  float lump = textureLod(uNoiseTex, vec2(am * 0.021, aArc * h * 0.021 - uTime * 0.05), 1.0).r - 0.5;
  float torn = textureLod(uNoiseTex, vec2(am * 0.06, uTime * 0.03), 0.0).g - 0.5;
  float front = smoothstep(0.35, 0.55, aFace);
  float lip = smoothstep(0.4, 0.5, aFace) * (1.0 - smoothstep(0.56, 0.68, aFace));
  vec2 push = uDir * (lump * 3.4 * aProfile.y * (0.4 + front * 0.6) + torn * 4.5 * lip) * smoothstep(3.0, 12.0, h);
  y += (lump * 2.2 * aProfile.y + torn * 3.4 * lip) * smoothstep(3.0, 12.0, h);
  return vec3(xz.x + push.x, y, xz.y + push.y);
}
void main() {
  vec3 wp = wavePoint(aAlong);
  vec3 alongT = wavePoint(aAlong + 0.004) - wavePoint(aAlong - 0.004);
  vec3 acrossT = vec3(uDir.x * aTangent.x, aTangent.y, uDir.y * aTangent.x);
  vNormalW = normalize(cross(alongT, acrossT));
  vWorld = wp;
  vFace = aFace;
  vRise = aProfile.y * smoothstep(1.0, 6.0, crestHeight(aAlong));
  vAlongM = aAlong * uCrestHalf;
  vArcM = aArc * crestHeight(aAlong);
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const FRAG = /* glsl */ `
${WATER_COMMON}
${WATER_SHADING}
varying vec3 vWorld;
varying float vFace;
varying float vRise;
varying float vAlongM;
varying float vArcM;
varying vec3 vNormalW;
#include <fog_pars_fragment>
uniform vec2 uDirF;
void main() {
  float dist = length(cameraPosition - vWorld);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 N = normalize(vNormalW);
  if (dot(N, V) < 0.0) N = -N;
  // Metres over the surface itself. The face is drawn up into the crest, so its pattern climbs.
  vec2 q = vec2(vAlongM, vArcM * 0.72 + uTime * 5.5);
  q += (texture2D(uNoiseTex, q * 0.012).rg - 0.5) * 7.0;
  vec3 side = normalize(vec3(-uDirF.y, 0.0, uDirF.x));
  vec3 climb = normalize(cross(N, side));
  vec2 r = texture2D(uWaterTex, q * vec2(0.062, 0.041)).rg - 0.5;
  vec2 r2 = texture2D(uWaterTex, q.yx * vec2(0.017, 0.023) + 0.4).rg - 0.5;
  vec2 r3 = texture2D(uWaterTex, q * 0.21).rg - 0.5;
  float fineFade = 1.0 - smoothstep(40.0, 220.0, dist);
  vec2 g = r * 0.5 + r2 * 0.75 + r3 * 0.6 * fineFade;
  N = normalize(N + side * g.x + climb * g.y);

  // Foam: a torn lip that spills down the face in broken rags, and a boiling white foot.
  float big = texture2D(uNoiseTex, q * vec2(0.013, 0.009)).r;
  float rag = texture2D(uNoiseTex, q * vec2(0.041, 0.026) + 0.3).g;
  float front = smoothstep(0.46, 0.56, vFace);
  float lip = smoothstep(0.4, 0.47, vFace) * (1.0 - smoothstep(0.52, 0.66, vFace));
  float spill = front * smoothstep(0.42, 0.72, big * 0.62 + rag * 0.46) * (1.0 - smoothstep(0.5, 0.95, vFace) * 0.55);
  float foot = smoothstep(0.8 + (rag - 0.5) * 0.16, 0.93, vFace);
  float back = (1.0 - front) * smoothstep(0.12, 0.46, vFace) * smoothstep(0.46, 0.74, big * 0.5 + rag * 0.55) * 0.75;
  float foam = max(max(lip * (0.5 + rag * 0.8), foot * (0.72 + rag * 0.4)), max(spill * 0.9, back));
  float edge = smoothstep(0.0, 0.09, vRise);
  // Light comes through where the sheet is thin: strongest just under the lip.
  float thin = smoothstep(0.55, 0.98, vRise) * (0.55 + front * 0.65);
  vec4 c = shadeWater(vWorld, N, -1.0, 0.0, thin, dist, foam * smoothstep(0.0, 0.2, vRise + foot * 0.2), q);
  // The hollow under the lip lies in the wave's own shade.
  c.rgb *= mix(1.0, 0.62, smoothstep(0.6, 0.7, vFace) * (1.0 - smoothstep(0.76, 0.9, vFace)) * (1.0 - foam * 0.6));
  gl_FragColor = vec4(c.rgb, max(edge, foot * 0.8 * smoothstep(0.0, 0.03, vRise)));
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Depth only: lets the GPU skip the sea, land and sky that the wave hides. */
const HIDE_FRAG = /* glsl */ `
varying float vRise;
void main() {
  // The see-through foot of the wave must leave what is behind it alone.
  if (vRise < 0.13) discard;
  gl_FragColor = vec4(0.0);
}
`;

const SPRAY_VERT = /* glsl */ `
uniform float uTime;
uniform float uWaterLevel;
uniform vec2 uOrigin;
uniform vec2 uDir;
uniform float uTravel;
uniform float uHeight;
uniform float uCrestHalf;
uniform float uPixel;
attribute vec4 aSeed;
varying float vAlpha;
varying float vSpin;
#include <fog_pars_vertex>
void main() {
  vec2 side = vec2(-uDir.y, uDir.x);
  float mist = step(0.79, aSeed.y); // big, soft and slow; the rest is thrown water
  float life = mix(2.4, 4.6, mist);
  float t = mod(uTime * (0.8 + aSeed.w * 0.4) + aSeed.z * life, life) / life;
  float thrown = fract(aSeed.y * 13.7);
  float along = aSeed.x * 2.0 - 1.0;
  float env = pow(max(cos(along * 1.5707963), 0.0), 1.5);
  float h = uHeight * env;
  float foot = step(0.62, aSeed.w); // the rest boils up at the foot of the wave
  float fwd = mix(0.3 * h + t * mix(5.0 + thrown * 13.0, -26.0 * thrown, mist), 1.0 * h + t * 7.0, foot) - along * along * 26.0;
  vec2 xz = uOrigin + uDir * (uTravel + fwd) + side * (along * uCrestHalf + (thrown - 0.5) * 6.0);
  float y = uWaterLevel + mix(h * 0.96 + mix(t * (7.0 + thrown * 7.0) - t * t * 15.0, t * 5.0, mist), mix(t * (5.0 + thrown * 8.0) - t * t * 9.0, 1.0 + t * 5.0, mist), foot);
  vec4 mvPosition = viewMatrix * vec4(xz.x, y, xz.y, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = min(uPixel * mix(1.0 + thrown * 2.6, 7.0 + thrown * 8.0, mist) * (0.5 + t * 1.6) / max(1.0, -mvPosition.z), uPixel * mix(0.1, 0.28, mist));
  vAlpha = (1.0 - t) * smoothstep(0.0, 0.16, t) * smoothstep(3.0, 9.0, h) * mix(1.0, 0.42, mist);
  vSpin = aSeed.z * 6.28;
  #include <fog_vertex>
}
`;

const SPRAY_FRAG = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform vec3 uSkyHorizon;
uniform float uLightning;
varying float vAlpha;
varying float vSpin;
#include <fog_pars_fragment>
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float n = texture2D(uNoiseTex, c * 0.35 + vSpin).a * 0.6 + texture2D(uNoiseTex, c * 0.12 + vSpin * 1.7).r * 0.7;
  float a = smoothstep(0.5, 0.05, d) * smoothstep(0.35, 0.85, n);
  gl_FragColor = vec4(uSkyHorizon * 1.15 + 0.12 + uLightning * 0.6, vAlpha * a * 0.6);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export class BigWave implements SceneModule {
  readonly object = new Group();
  private readonly mesh: Mesh;
  private readonly material: ShaderMaterial;
  private readonly hideMat: ShaderMaterial;
  private readonly geometry: BufferGeometry;
  private readonly spray: Points;
  private readonly sprayGeo: BufferGeometry;
  private readonly sprayMat: ShaderMaterial;
  private readonly pixels = new Vector2();

  constructor(opts: BigWaveOptions) {
    this.object.name = 'big-wave';
    const alongSegs = opts.quality.level === 'low' ? 80 : 200;
    this.geometry = this.buildGeometry(alongSegs);

    const uniforms = createWaterUniforms(opts.uniforms);
    Object.assign(uniforms, {
      uOrigin: { value: [BIG_WAVE.origin[0], BIG_WAVE.origin[1]] },
      uDir: { value: [BIG_WAVE.direction[0], BIG_WAVE.direction[1]] },
      uDirF: { value: [BIG_WAVE.direction[0], BIG_WAVE.direction[1]] },
      uTravel: { value: 0 },
      uHeight: { value: 0 },
      uCrestHalf: { value: BIG_WAVE.crestLength / 2 },
    });
    this.material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, defines: opts.quality.level === 'low' ? {} : { FINE_RIPPLES: '' }, fog: true, side: DoubleSide, transparent: true });
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.name = 'big-wave-sheet';

    this.hideMat = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: HIDE_FRAG,
      uniforms,
      fog: true,
      side: DoubleSide,
      colorWrite: false,
      // A hair behind the visible sheet, so the sheet itself always passes.
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 2,
    });
    const hide = new Mesh(this.geometry, this.hideMat);
    hide.frustumCulled = false;
    hide.renderOrder = -10;
    hide.name = 'big-wave-hide';

    // Spray particles share the wave's placement uniforms.
    const count = opts.quality.level === 'low' ? 600 : 2300;
    this.sprayGeo = new BufferGeometry();
    const seeds = new Float32Array(count * 4);
    const rand = mulberry32(4242);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rand();
    this.sprayGeo.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    this.sprayGeo.setAttribute('aSeed', new BufferAttribute(seeds, 4));
    const sprayUniforms = UniformsUtils.merge([UniformsLib.fog, { uPixel: { value: 1 } }]);
    Object.assign(sprayUniforms, fogUniforms(opts.uniforms), {
      uNoiseTex: opts.uniforms.uNoiseTex,
      uSkyHorizon: opts.uniforms.uSkyHorizon,
      uLightning: opts.uniforms.uLightning,
      uTime: opts.uniforms.uTime,
      uWaterLevel: opts.uniforms.uWaterLevel,
      uOrigin: uniforms.uOrigin,
      uDir: uniforms.uDir,
      uTravel: uniforms.uTravel,
      uHeight: uniforms.uHeight,
      uCrestHalf: uniforms.uCrestHalf,
    });
    this.sprayMat = new ShaderMaterial({
      vertexShader: SPRAY_VERT,
      fragmentShader: SPRAY_FRAG,
      uniforms: sprayUniforms,
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    this.spray = new Points(this.sprayGeo, this.sprayMat);
    this.spray.frustumCulled = false;

    this.spray.renderOrder = 2;
    // One metre at one metre's distance, in device pixels.
    this.spray.onBeforeRender = (renderer, _scene, camera) => {
      this.sprayMat.uniforms.uPixel.value = renderer.getDrawingBufferSize(this.pixels).y * 0.5 * camera.projectionMatrix.elements[5];
      this.sprayMat.uniformsNeedUpdate = true;
    };
    this.object.add(hide, this.mesh, this.spray);
    this.object.visible = false;
  }

  private buildGeometry(alongSegs: number): BufferGeometry {
    const P = ACROSS;
    const verts = (alongSegs + 1) * P;
    const prof = new Float32Array(verts * 2);
    const tang = new Float32Array(verts * 2);
    const along = new Float32Array(verts);
    const face = new Float32Array(verts);
    const arc = new Float32Array(verts);
    const arcAt: number[] = [0];
    for (let j = 1; j < P; j++) {
      const [ax, ay] = profileAt((j - 1) / (P - 1));
      const [bx, by] = profileAt(j / (P - 1));
      arcAt.push(arcAt[j - 1] + Math.hypot(bx - ax, by - ay));
    }
    let k = 0;
    for (let i = 0; i <= alongSegs; i++) {
      const a = (i / alongSegs) * 2 - 1;
      for (let j = 0; j < P; j++) {
        const t = j / (P - 1);
        const [x, y] = profileAt(t);
        const [x0, y0] = profileAt(Math.max(0, t - 0.01));
        const [x1, y1] = profileAt(Math.min(1, t + 0.01));
        prof[k * 2] = x;
        prof[k * 2 + 1] = y;
        const len = Math.hypot(x1 - x0, y1 - y0) || 1;
        tang[k * 2] = (x1 - x0) / len;
        tang[k * 2 + 1] = (y1 - y0) / len;
        along[k] = a;
        face[k] = t;
        arc[k] = arcAt[j];
        k++;
      }
    }
    const idx: number[] = [];
    for (let i = 0; i < alongSegs; i++) {
      for (let j = 0; j < P - 1; j++) {
        const a = i * P + j;
        const b = a + 1;
        const c = a + P;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(verts * 3), 3));
    geo.setAttribute('aProfile', new BufferAttribute(prof, 2));
    geo.setAttribute('aTangent', new BufferAttribute(tang, 2));
    geo.setAttribute('aAlong', new BufferAttribute(along, 1));
    geo.setAttribute('aFace', new BufferAttribute(face, 1));
    geo.setAttribute('aArc', new BufferAttribute(arc, 1));
    geo.setIndex(idx);
    return geo;
  }

  update(ctx: FrameContext): void {
    const p = ctx.env.bigWave;
    const visible = p > 0.001 && p < 0.999;
    this.object.visible = visible;
    if (!visible) return;
    const rise = smoothstep(0, 0.3, p);
    const roll = smoothstep(0.3, 0.8, p);
    const sink = 1 - smoothstep(0.8, 1, p);
    const u = this.material.uniforms;
    u.uHeight.value = BIG_WAVE.height * rise * sink;
    u.uTravel.value = roll * BIG_WAVE.travel;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.hideMat.dispose();
    this.sprayGeo.dispose();
    this.sprayMat.dispose();
    this.object.clear();
  }
}

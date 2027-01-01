/**
 * The ark's timber: a procedural plank texture ("a thing of planks and nails",
 * 54:13) and the shader patch that ages it — every plank its own tone, rain
 * running down the sides, "pitch within and without" (Genesis 6:14), a wet sheen
 * from the sky — and lights it with the oil lamps inside the hull.
 */
import {
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  RGBAFormat,
  RepeatWrapping,
  SRGBColorSpace,
  UnsignedByteType,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { clamp01, mulberry32, smoothstep } from '../../core/math';
import { worldNoise } from '../../core/noise';
import { applyArkLight } from '../../gfx/arkLight';
import { SKY_GLSL, skyUniforms } from '../../gfx/glsl';

/** Planks across one texture tile. */
const PLANKS = 8;

/** RGB: colour (sRGB) · A: surface height, used for bump. */
export function createWoodTexture(width = 512, seed = 7, base: [number, number, number] = [150, 112, 74]): DataTexture {
  const height = width / 2;
  const data = new Uint8Array(width * height * 4);
  const rand = mulberry32(seed);
  const ph = height / PLANKS;
  const planks = Array.from({ length: PLANKS }, () => ({
    tint: 0.86 + rand() * 0.26,
    warm: rand() - 0.5,
    joint: rand(),
    off: rand() * 50,
    knotU: rand(),
    knotV: 0.3 + rand() * 0.4,
    knot: rand() < 0.6 ? 1 : 0,
  }));
  // Noise that repeats along u: blend two copies one tile apart.
  const along = (u: number, fu: number, v: number): number => {
    const a = worldNoise.noise(u * fu, v);
    const b = worldNoise.noise((u - 1) * fu, v);
    const t = smoothstep(0.75, 1, u);
    return a + (b - a) * t;
  };
  for (let y = 0; y < height; y++) {
    const p = planks[Math.floor(y / ph)];
    const v = (y % ph) / ph;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      // Knots push the grain lines aside.
      let du = u - p.knotU;
      du -= Math.round(du);
      const dk = Math.hypot(du * 26, (v - p.knotV) * 2.6);
      const knot = p.knot * Math.exp(-dk * dk * 1.8);
      const warp = along(u, 3, p.off) * 0.7 + knot * 1.4 * Math.sign(v - p.knotV || 1);
      const line = worldNoise.noise(p.off + 9, (v + warp * 0.16) * 13) * 0.6 + along(u, 7, p.off + (v + warp * 0.1) * 31) * 0.5;
      const pores = along(u, 40, p.off + v * 60);
      let tone = p.tint * (0.94 + line * 0.2 + pores * 0.09);
      let h = 0.72 + line * 0.12 + pores * 0.1;
      const core = p.knot * (1 - smoothstep(0.25, 0.85, dk));
      tone *= 1 - core * 0.5;
      const edge = Math.min(v, 1 - v) * ph;
      const gap = 1 - smoothstep(0.3, 1.9, edge);
      let dj = u - p.joint;
      dj -= Math.round(dj);
      const jd = Math.abs(dj) * width;
      const butt = 1 - smoothstep(0.3, 1.8, jd);
      const seam = Math.max(gap, butt);
      tone *= 1 - seam * 0.55;
      h -= seam * 0.62;
      const nail = 1 - smoothstep(1.1, 2.1, Math.hypot(jd - 6, Math.min(Math.abs(v - 0.27), Math.abs(v - 0.73)) * ph));
      tone *= 1 - nail * 0.68;
      h += nail * 0.16;
      const k = (y * width + x) * 4;
      data[k] = Math.min(255, base[0] * tone * (1 + p.warm * 0.07));
      data[k + 1] = Math.min(255, base[1] * tone);
      data[k + 2] = Math.min(255, base[2] * tone * (1 - p.warm * 0.1));
      data[k + 3] = Math.round(clamp01(h) * 255);
    }
  }
  const tex = new DataTexture(data, width, height, RGBAFormat, UnsignedByteType);
  // Where along the tile each plank ends: the shader gives every board between two ends its own tone.
  tex.userData.joints = planks.map((p) => p.joint);
  tex.colorSpace = SRGBColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface WoodOptions {
  uniforms: SharedUniforms;
  /** Pitch coat 0..1. */
  pitch?: { value: number };
  /** Hides everything above this ark-local height (walls going up). */
  buildY?: { value: number };
  /** Raised grain and seams (off on low quality). */
  bump: boolean;
}

const COLOR = /* glsl */ `
#include <color_fragment>
{
  // No two planks alike, and no plank even along its length.
  float row = floor(vMapUv.y * ${PLANKS}.0);
  float board = floor(vMapUv.x - JOINT[int(mod(row, ${PLANKS}.0))]);
  float tone = fract(sin(row * 91.73 + board * 37.11 + 4.1) * 4375.85);
  // Every board reads its own piece of the noise: without the true gradients a pale line shows where two meet.
  vec2 gx = dFdx(vMapUv), gy = dFdy(vMapUv);
  float drift = textureGrad(uNoiseTex, vec2(vMapUv.x * 0.055 + tone * 7.0, row * 0.137 + board * 0.311), gx * vec2(0.055, 0.0), gy * vec2(0.055, 0.0)).r;
  diffuseColor.rgb *= 0.72 + tone * 0.26 + drift * 0.38;
  // Weather turns bare wood grey, some boards sooner than others.
  float aged = smoothstep(0.35, 0.8, drift * 0.6 + tone * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.07, 1.0, 0.92), aged * 0.5);
  // Close by, the grain itself: fine lines along the board, split here and there.
  float closeBy = 1.0 - smoothstep(0.0025, 0.012, fwidth(vMapUv.y));
  if (closeBy > 0.0) {
    vec4 fine = textureGrad(uNoiseTex, vec2(vMapUv.x * 0.9 + tone * 3.0, vMapUv.y * 9.7), gx * vec2(0.9, 9.7), gy * vec2(0.9, 9.7));
    float lines = textureGrad(uNoiseTex, vec2(vMapUv.x * 0.37 + tone, vMapUv.y * 23.0 + fine.r * 0.25), gx * vec2(0.37, 23.0), gy * vec2(0.37, 23.0)).a;
    float split = smoothstep(0.74, 0.82, textureGrad(uNoiseTex, vec2(vMapUv.x * 0.21 + tone * 5.0, vMapUv.y * 11.0), gx * vec2(0.21, 11.0), gy * vec2(0.21, 11.0)).a);
    diffuseColor.rgb *= mix(1.0, (0.78 + lines * 0.32 + fine.a * 0.14) * (1.0 - split * 0.45), closeBy);
  }
#ifdef WOOD_PITCH
  // Pitch: a dark coat, thicker in some places, through which the planks still show.
  float brush = texture2D(uNoiseTex, vArkP.zy * vec2(0.05, 0.21) + vArkP.x * 0.05).g;
  vec3 coat = vec3(0.068, 0.047, 0.033) + diffuseColor.rgb * mix(0.26, 0.52, smoothstep(0.35, 0.7, brush));
  diffuseColor.rgb = mix(diffuseColor.rgb, coat, uPitch);
#endif
  // Rain has run down the sides and settled dirt along the foot of the walls.
  float side = 1.0 - smoothstep(0.35, 0.75, abs(vArkN.y));
  float across = vArkP.z + vArkP.x;
  float patches = texture2D(uNoiseTex, vec2(across * 0.041, vArkP.y * 0.06 + 0.4)).r;
  float run = texture2D(uNoiseTex, vec2(across * 0.83, vArkP.y * 0.031)).a * 0.6 + texture2D(uNoiseTex, vec2(across * 0.31, vArkP.y * 0.024)).r * 0.4;
  diffuseColor.rgb *= 1.0 - side * smoothstep(0.46, 0.7, run) * smoothstep(0.34, 0.62, patches) * 0.36;
  diffuseColor.rgb *= 0.88 + 0.24 * patches;
  woodWet = uWetness * (1.0 - uLampOn * arkInside(vArkP));
  diffuseColor.rgb *= mix(1.0, 0.62, woodWet);
}
`;

const SHEEN = /* glsl */ `
#include <emissivemap_fragment>
{
  float gloss = woodWet * 0.5;
#ifdef WOOD_PITCH
  gloss = max(gloss, uPitch * 0.3 * (1.0 - uLampOn * arkInside(vArkP)));
#endif
  if (gloss > 0.01) {
    vec3 V = normalize(vViewPosition);
    float fres = 0.03 + 0.97 * pow(1.0 - clamp(dot(normal, V), 0.0, 1.0), 5.0);
    vec3 R = transpose(mat3(viewMatrix)) * reflect(-V, normal);
    float open = smoothstep(-0.25, 0.25, R.y);
    totalEmissiveRadiance += skyLight(vec3(R.x, abs(R.y), R.z)) * open * fres * gloss;
  }
}
`;

export function createWoodMaterial(map: DataTexture, o: WoodOptions): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ map, roughness: 0.84, metalness: 0 });
  const u = o.uniforms;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, skyUniforms(u), { uWetness: u.uWetness, uNoiseTex: u.uNoiseTex });
    const joints = (map.userData.joints as number[]).map((j) => j.toFixed(4)).join(', ');
    const defs = [`const float JOINT[${PLANKS}] = float[${PLANKS}](${joints});`, o.pitch ? '#define WOOD_PITCH' : '', o.buildY ? '#define WOOD_BUILD' : '', o.bump ? '#define WOOD_BUMP' : ''].join('\n');
    if (o.pitch) shader.uniforms.uPitch = o.pitch;
    if (o.buildY) shader.uniforms.uBuildY = o.buildY;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vArkP;\nvarying vec3 vArkN;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef USE_INSTANCING
  vArkP = (instanceMatrix * vec4(transformed, 1.0)).xyz;
  vArkN = mat3(instanceMatrix) * normal;
#else
  vArkP = transformed;
  vArkN = normal;
#endif`,
      );
    applyArkLight(shader, u);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `${defs}
#include <common>
${SKY_GLSL}
uniform float uWetness;
uniform sampler2D uNoiseTex;
#ifdef WOOD_PITCH
uniform float uPitch;
#endif
#ifdef WOOD_BUILD
uniform float uBuildY;
#endif
varying vec3 vArkP;
varying vec3 vArkN;
float woodWet;`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n#ifdef WOOD_BUILD\nif (vArkP.y > uBuildY) discard;\n#endif',
      )
      .replace('#include <color_fragment>', COLOR)
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
#ifdef WOOD_PITCH
roughnessFactor = mix(roughnessFactor, 0.5, uPitch);
#endif
roughnessFactor = mix(roughnessFactor, 0.42, woodWet * 0.8);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
#ifdef WOOD_BUMP
{
  float bumpFade = 1.0 - smoothstep(12.0, 70.0, length(vViewPosition));
  if (bumpFade > 0.0) {
    vec2 du = dFdx(vMapUv);
    vec2 dv = dFdy(vMapUv);
    float h0 = texture2D(map, vMapUv).a;
    float hx = texture2D(map, vMapUv + du).a - h0;
    float hy = texture2D(map, vMapUv + dv).a - h0;
    vec3 sx = dFdx(-vViewPosition);
    vec3 sy = dFdy(-vViewPosition);
    vec3 r1 = cross(sy, normal);
    vec3 r2 = cross(normal, sx);
    float det = dot(sx, r1) * faceDirection;
    vec3 grad = sign(det) * (hx * r1 + hy * r2) * 0.022 * bumpFade;
    normal = normalize(max(abs(det), 1e-7) * normal - grad);
  }
}
#endif`,
      )
      .replace('#include <emissivemap_fragment>', SHEEN);
  };
  return mat;
}

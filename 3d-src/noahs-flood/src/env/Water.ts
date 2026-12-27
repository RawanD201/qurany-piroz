/**
 * Animated water surface at env.waterLevel.
 *
 * A single polar grid follows the camera: vertices are dense near the viewer
 * and stretch geometrically to the horizon (WORLD.waterRadius). Displacement
 * uses the shared wave model (env/waves.ts) and fades with distance, so the far
 * ocean never "swims". Depth (tint, transparency at the edge, shoreline foam)
 * comes from the terrain map, which has the exact heights of the drawn ground.
 * Around a floating hull the swell is calmed toward the hull's waterline, and no
 * water is drawn inside the hull footprint.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector2,
  Vector4,
  type IUniform,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { skyUniforms } from '../gfx/glsl';
import { fogUniforms } from '../gfx/fog';
import { ARK, WORLD } from '../world/layout';
import { WAVE_COUNT, packWaveUniforms } from './waves';
import { LAND_SINK_GLSL } from '../world/terrainHeight';
import { WATER_COMMON, WATER_SHADING } from './water/waterShader';

export interface WaterOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const VERT = /* glsl */ `
${WATER_COMMON}
varying vec3 vWorld;
varying vec2 vBase;
varying float vCrest;
varying float vDist;
#include <fog_pars_vertex>

void main() {
  vec4 base = modelMatrix * vec4(position, 1.0);
  vec3 wp = vec3(base.x, uWaterLevel, base.z);
  float dist = length(position.xz);
  float fadeAll = 1.0 - smoothstep(380.0, 1100.0, dist);
  vec3 disp = vec3(0.0);
  for (int i = 0; i < WAVE_COUNT; i++) {
    vec4 a = uWaveA[i];
    vec4 b = uWaveB[i];
    float lambda = 6.2831853 / a.z;
    float w = (1.0 - smoothstep(lambda * 4.0, lambda * 14.0, dist)) * fadeAll;
    float theta = a.z * dot(a.xy, wp.xz) - a.w * uTime + b.z;
    float amp = b.x * uWaves * w;
    disp.y += amp * sin(theta);
    disp.xz += b.y * amp * a.xy * cos(theta);
  }
  // Calm the swell around a floating hull so it never washes through the deck.
  vec2 local = arkLocal(wp.xz);
  vec2 outside = max(abs(local) - uArkHalf, 0.0);
  float calm = uArkFloat * (1.0 - smoothstep(0.0, 28.0, length(outside)));
  disp = mix(disp, vec3(0.0, uArkPos.y - uWaterLevel, 0.0), calm * 0.95);

  vBase = wp.xz;
  wp += disp;
  vWorld = wp;
  vCrest = disp.y / max(0.35, 5.0 * uWaves);
  vDist = dist;
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const FRAG = /* glsl */ `
${WATER_COMMON}
${WATER_SHADING}
uniform sampler2D uTerrainTex;
uniform vec2 uTerrainUv;
${LAND_SINK_GLSL}
varying vec3 vWorld;
varying vec2 vBase;
varying float vCrest;
varying float vDist;
#include <fog_pars_fragment>

void main() {
  if (uArkHull > 0.5) {
    vec2 l = abs(arkLocal(vWorld.xz));
    if (l.x < uArkHalf.x - 0.15 && l.y < uArkHalf.y - 0.15) discard;
  }
  vec3 s = waterSurface(vBase, vDist);
  vec3 N = normalize(vec3(-s.x, 1.0, -s.y));
  vec2 huv = vWorld.xz * uTerrainUv.x + uTerrainUv.y;
  bool inside = all(greaterThan(huv, vec2(0.002))) && all(lessThan(huv, vec2(0.998))) && dot(vWorld.xz, vWorld.xz) < 608400.0;
  float depth = -1.0;
  if (inside) {
    depth = vWorld.y - texture2D(uTerrainTex, huv).r + landSunk(vWorld.xz);
    if (depth <= 0.0) discard;
  }
  gl_FragColor = shadeWater(vWorld, N, depth, s.z, vCrest, vDist, 0.0, vWorld.xz);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Polar grid: ring radii grow geometrically from ~firstSpacing to `radius`. */
function buildPolarGrid(radius: number, rings: number, segments: number, firstSpacing: number): BufferGeometry {
  // Solve A·(e^{b·i} − 1): r1 = firstSpacing, rN = radius.
  const ratio = radius / firstSpacing;
  let lo = 1e-4;
  let hi = 1;
  for (let it = 0; it < 60; it++) {
    const b = (lo + hi) / 2;
    const v = (Math.exp(b * rings) - 1) / (Math.exp(b) - 1);
    if (v > ratio) hi = b;
    else lo = b;
  }
  const b = (lo + hi) / 2;
  const A = firstSpacing / (Math.exp(b) - 1);

  const verts = 1 + rings * segments;
  const pos = new Float32Array(verts * 3);
  let k = 3; // vertex 0 is the centre
  for (let r = 1; r <= rings; r++) {
    const rad = A * (Math.exp(b * r) - 1);
    for (let s = 0; s < segments; s++) {
      const a = (s / segments) * Math.PI * 2;
      pos[k++] = Math.cos(a) * rad;
      pos[k++] = 0;
      pos[k++] = Math.sin(a) * rad;
    }
  }
  const idx: number[] = [];
  for (let s = 0; s < segments; s++) {
    const a = 1 + s;
    const bb = 1 + ((s + 1) % segments);
    idx.push(0, bb, a);
  }
  for (let r = 1; r < rings; r++) {
    const row = 1 + (r - 1) * segments;
    const next = row + segments;
    for (let s = 0; s < segments; s++) {
      const s1 = (s + 1) % segments;
      const a = row + s;
      const bq = row + s1;
      const c = next + s;
      const d = next + s1;
      idx.push(a, bq, c, bq, d, c);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setIndex(verts > 65535 ? new BufferAttribute(new Uint32Array(idx), 1) : new BufferAttribute(new Uint16Array(idx), 1));
  geo.computeBoundingSphere();
  return geo;
}

/** Builds the uniform set shared by the water and the great wave. */
export function createWaterUniforms(u: SharedUniforms): Record<string, IUniform> {
  const { a, b } = packWaveUniforms();
  const A: Vector4[] = [];
  const B: Vector4[] = [];
  for (let i = 0; i < WAVE_COUNT; i++) {
    A.push(new Vector4(a[i * 4], a[i * 4 + 1], a[i * 4 + 2], a[i * 4 + 3]));
    B.push(new Vector4(b[i * 4], b[i * 4 + 1], b[i * 4 + 2], b[i * 4 + 3]));
  }
  const uniforms: Record<string, IUniform> = UniformsUtils.merge([UniformsLib.fog]);
  Object.assign(uniforms, {
    uWaveA: { value: A },
    uWaveB: { value: B },
    uTime: u.uTime,
    uWaterLevel: u.uWaterLevel,
    uLandSink: u.uLandSink,
    uWaves: u.uWaves,
    uArkPos: u.uArkPos,
    uArkYaw: u.uArkYaw,
    uArkFloat: u.uArkFloat,
    uArkHull: u.uArkHull,
    uArkHalf: { value: new Vector2(ARK.beam / 2, ARK.length / 2) },
    ...skyUniforms(u),
    ...fogUniforms(u),
    uNoiseTex: u.uNoiseTex,
    uWaterTex: u.uWaterTex,
    uTerrainTex: u.uTerrainTex,
    uTerrainUv: u.uTerrainUv,
    uMudLine: u.uMudLine,
    uRain: u.uRain,
    uLightning: u.uLightning,
  });
  return uniforms;
}

export class Water implements SceneModule {
  readonly object = new Group();
  private readonly mesh: Mesh;
  private readonly material: ShaderMaterial;
  private geometry: BufferGeometry;
  private segments: number;

  constructor(opts: WaterOptions) {
    this.object.name = 'water';
    const uniforms = createWaterUniforms(opts.uniforms);
    this.material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      defines: opts.quality.level === 'low' ? {} : { FINE_RIPPLES: '' },
      fog: true,
      // Blended only at the very edge, over the ground that shows through; it still
      // writes depth and is drawn before every other transparent object.
      transparent: true,
    });
    this.segments = opts.quality.waterSegments;
    this.geometry = this.build(opts.quality);
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.name = 'water-surface';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -1;
    this.object.add(this.mesh);
  }

  private build(q: QualityProfile): BufferGeometry {
    const segs = Math.max(64, q.waterSegments);
    const rings = Math.round(segs * 0.62);
    const first = q.level === 'high' ? 0.35 : q.level === 'medium' ? 0.5 : 0.8;
    return buildPolarGrid(WORLD.waterRadius, rings, segs, first);
  }

  update(ctx: FrameContext): void {
    // Follow the camera horizontally (the grid itself is flat; the shader positions it).
    this.mesh.position.set(ctx.camera.position.x, 0, ctx.camera.position.z);
  }

  setQuality(q: QualityProfile): void {
    if (q.waterSegments === this.segments) return;
    this.segments = q.waterSegments;
    const old = this.geometry;
    this.geometry = this.build(q);
    this.mesh.geometry = this.geometry;
    old.dispose();
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.object.clear();
  }
}

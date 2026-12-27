/**
 * Dust, smoke and flying lumps: a ring buffer of camera-facing puffs animated on
 * the GPU. Each puff is a ball of billows cut out of the shared noise, lit from
 * the side the light comes from, so that a crowd of them reads as one cloud.
 */
import { DynamicDrawUsage, type IUniform, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Sphere, Vector2, Vector3, type Color } from 'three';
import type { SurfaceUniforms } from './uniforms';

export interface PuffUniforms extends SurfaceUniforms {
  uSunDir: IUniform<Vector3>;
  uSunColor: IUniform<Color>;
  uSkyColor: IUniform<Color>;
  uFogColor: IUniform<Color>;
  uFogDensity: IUniform<number>;
}

/** 0 dust (billows, settles), 1 smoke (rises), 2 lumps (thrown up, fall). */
export type PuffKind = 0 | 1 | 2;

export interface EmitOptions {
  x: number;
  y: number;
  z: number;
  count: number;
  /** Horizontal radius of the emission area (m). */
  spread: number;
  /** Vertical spread (m). */
  spreadY?: number;
  vel: readonly [number, number, number];
  /** Random velocity added in every direction (m/s). */
  velSpread: number;
  life: readonly [number, number];
  /** Start and end size (m). */
  size: readonly [number, number];
  color: readonly [number, number, number];
  kind: PuffKind;
  /** How thick it is (1 usual). */
  thick?: number;
  /** Height of the ground there, so that the dust thins out into it instead of being cut off by it. */
  ground?: number;
}

export class Puffs {
  readonly mesh: Mesh;
  private readonly cap: number;
  private head = 0;
  private dirtyMin = Infinity;
  private dirtyMax = -1;
  /** Four vec4 per puff (start+birth, velocity+life, colour+kind, sizes+seed+thickness), then the ground below it. */
  private readonly data: Float32Array[] = [];
  private readonly attrs: InstancedBufferAttribute[] = [];
  private readonly wind: IUniform<Vector2> = { value: new Vector2(1.2, 0.4) };
  private seed = 1;

  constructor(private readonly u: PuffUniforms, capacity: number) {
    this.cap = Math.max(64, Math.floor(capacity));
    const geo = new InstancedBufferGeometry();
    const quad = new PlaneGeometry(1, 1);
    geo.setIndex(quad.getIndex());
    geo.setAttribute('position', quad.getAttribute('position'));
    for (const name of ['aStart', 'aVel', 'aTint', 'aShape', 'aGround']) {
      const d = new Float32Array(this.cap * 4);
      const a = new InstancedBufferAttribute(d, 4).setUsage(DynamicDrawUsage);
      this.data.push(d);
      this.attrs.push(a);
      geo.setAttribute(name, a);
    }
    for (let i = 0; i < this.cap; i++) this.data[0][i * 4 + 3] = -1e6;
    geo.instanceCount = this.cap;
    geo.boundingSphere = new Sphere(new Vector3(), 1e5);
    const mat = new ShaderMaterial({
      name: 'Puffs',
      uniforms: {
        uDrift: this.wind,
        uTime: u.uTime,
        uNoiseTex: u.uNoiseTex,
        uSunDir: u.uSunDir,
        uSunColor: u.uSunColor,
        uSkyColor: u.uSkyColor,
        uFogColor: u.uFogColor,
        uFogDensity: u.uFogDensity,
      },
      vertexShader: /* glsl */ `
attribute vec4 aStart;
attribute vec4 aVel;
attribute vec4 aTint;
attribute vec4 aShape;
attribute vec4 aGround;
uniform float uTime;
uniform vec2 uDrift;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uFogColor;
uniform float uFogDensity;
varying vec2 vAt;
varying vec2 vTurn;
varying vec3 vShade;
varying vec3 vSun;
varying vec3 vLight;
varying vec4 vHaze;
varying float vAlpha;
varying float vSeed;
varying float vAge;
varying float vLump;
varying float vUp;
void main() {
  float age = uTime - aStart.w;
  float t = age / aVel.w;
  if (age < 0.0 || t > 1.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float kind = aTint.w;
  float k = kind < 0.5 ? 0.55 : (kind < 1.5 ? 0.3 : 0.08);
  vec3 p = aStart.xyz + aVel.xyz * (1.0 - exp(-k * age)) / k;
  if (kind > 1.5) p.y -= 4.9 * age * age;
  else p.y += (kind > 0.5 ? 1.2 : 0.25) * age;
  if (kind < 1.5) p.xz += uDrift * age;
  float size = mix(aShape.x, aShape.y, sqrt(t));
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float away = length(mv.xyz);
  vec3 corner = vec3(position.xy * size, 0.0);
  mv.xyz += corner;
  // Height above the ground, in sizes of the puff.
  vUp = (p.y + dot(viewMatrix[1].xyz, corner) - aGround.x) / size;
  gl_Position = projectionMatrix * mv;
  vAt = position.xy * 2.0;
  float a = aShape.z * 6.2831853 + (aShape.z - 0.5) * age * (kind > 1.5 ? 6.0 : 0.16);
  vTurn = vec2(cos(a), sin(a));
  vSeed = aShape.z;
  vAge = t;
  vLump = step(1.5, kind);
  float fade = smoothstep(0.0, kind < 0.5 ? 0.05 : 0.12, t) * (1.0 - smoothstep(0.45, 1.0, t));
  // Never a wall in front of the eye: a puff around the viewer thins out.
  fade *= smoothstep(size * 0.35, size * 1.1, away);
  vAlpha = (kind > 1.5 ? 1.0 - smoothstep(0.85, 1.0, t) : fade * (kind > 0.5 ? 0.42 : 0.5)) * aShape.w;
  // Light in the frame of the view: from the side, and through the dust when it is behind.
  vLight = (viewMatrix * vec4(uSunDir, 0.0)).xyz;
  vec3 toCam = normalize(cameraPosition - p);
  float through = pow(max(dot(-toCam, uSunDir), 0.0), 4.0);
  vShade = aTint.rgb * uSkyColor * 0.9;
  vSun = aTint.rgb * uSunColor * (0.95 + 0.9 * through);
  vHaze = vec4(uFogColor, 1.0 - exp(-uFogDensity * away));
}`,
      fragmentShader: /* glsl */ `
uniform sampler2D uNoiseTex;
varying vec2 vAt;
varying vec2 vTurn;
varying vec3 vShade;
varying vec3 vSun;
varying vec3 vLight;
varying vec4 vHaze;
varying float vAlpha;
varying float vSeed;
varying float vAge;
varying float vLump;
varying float vUp;
void main() {
  float r = length(vAt);
  if (r > 1.0) discard;
  vec2 q = vec2(vAt.x * vTurn.x - vAt.y * vTurn.y, vAt.x * vTurn.y + vAt.y * vTurn.x);
  float a;
  vec3 n;
  if (vLump > 0.5) {
    // A clod: a hard, uneven outline.
    float edge = 0.62 + 0.3 * texture2D(uNoiseTex, q * 0.05 + vSeed * 9.0).r;
    a = (1.0 - smoothstep(edge - 0.08, edge, r)) * vAlpha;
    n = normalize(vec3(vAt, 0.8));
  } else {
    vec2 uv = q * 0.11 + vSeed * vec2(7.3, 3.1);
    float b1 = texture2D(uNoiseTex, uv).r;
    float b2 = texture2D(uNoiseTex, uv * 2.7 + vAge * 0.05).g;
    float billow = b1 * 0.65 + b2 * 0.35;
    // Thick in the middle, eaten away along the billows toward the edge and with age.
    float body = 1.0 - r * r;
    float d = body * 1.15 - (1.0 - billow) * (0.95 + vAge * 0.35);
    a = smoothstep(0.0, 0.55, d) * vAlpha * smoothstep(0.0, 0.34, vUp);
    if (a < 0.004) discard;
    vec2 slope = vec2(b1 - texture2D(uNoiseTex, uv + vec2(0.012, 0.0)).r, b1 - texture2D(uNoiseTex, uv + vec2(0.0, 0.012)).r);
    slope = vec2(slope.x * vTurn.x + slope.y * vTurn.y, -slope.x * vTurn.y + slope.y * vTurn.x);
    n = normalize(vec3(vAt * 0.9 + slope * 5.0, sqrt(max(body, 0.05))));
  }
  float side = dot(n, vLight) * 0.5 + 0.5;
  vec3 col = vShade * (0.75 + 0.35 * n.y) + vSun * (0.18 + 0.82 * side * side);
  col = mix(col, vHaze.rgb, vHaze.a);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a);
}`,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      fog: false,
    });
    this.mesh = new Mesh(geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 30;
    this.mesh.name = 'Puffs';
  }

  setWind(x: number, z: number): void {
    this.wind.value.set(x, z);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return (this.seed - 1) / 2147483646;
  }

  emit(o: EmitOptions): void {
    const now = this.u.uTime.value;
    const [start, vel, tint, shape, ground] = this.data;
    for (let n = 0; n < o.count; n++) {
      const i = this.head;
      this.head = (this.head + 1) % this.cap;
      const k = i * 4;
      const a = this.rand() * Math.PI * 2;
      const r = Math.sqrt(this.rand()) * o.spread;
      start[k] = o.x + Math.cos(a) * r;
      start[k + 1] = o.y + (this.rand() - 0.5) * (o.spreadY ?? 0);
      start[k + 2] = o.z + Math.sin(a) * r;
      start[k + 3] = now - this.rand() * 0.05;
      for (let c = 0; c < 3; c++) vel[k + c] = o.vel[c] + (this.rand() - 0.5) * 2 * o.velSpread;
      vel[k + 3] = o.life[0] + this.rand() * (o.life[1] - o.life[0]);
      const tone = 0.88 + this.rand() * 0.24;
      for (let c = 0; c < 3; c++) tint[k + c] = o.color[c] * tone;
      tint[k + 3] = o.kind;
      const big = 0.8 + this.rand() * 0.45;
      shape[k] = o.size[0] * big;
      shape[k + 1] = o.size[1] * big;
      shape[k + 2] = this.rand();
      shape[k + 3] = o.thick ?? 1;
      ground[k] = o.ground ?? -1e5;
      this.dirtyMin = Math.min(this.dirtyMin, i);
      this.dirtyMax = Math.max(this.dirtyMax, i);
    }
  }

  /** Removes every puff (when jumping to another moment). */
  clear(): void {
    for (let i = 0; i < this.cap; i++) this.data[0][i * 4 + 3] = -1e6;
    this.dirtyMin = 0;
    this.dirtyMax = this.cap - 1;
  }

  /** Uploads what changed since the last frame drawn (the renderer clears the ranges it has uploaded). */
  flush(): void {
    if (this.dirtyMax < 0) return;
    for (const a of this.attrs) {
      a.addUpdateRange(this.dirtyMin * 4, (this.dirtyMax - this.dirtyMin + 1) * 4);
      a.needsUpdate = true;
    }
    this.dirtyMin = Infinity;
    this.dirtyMax = -1;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.removeFromParent();
  }
}

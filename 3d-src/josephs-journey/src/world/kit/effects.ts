/**
 * Light and air: lamp and torch flames (billboards with flicker), fake
 * volumetric light shafts (window beams, clerestories), drifting mist and dust
 * motes. All additive or soft-blended, no post-processing.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  NormalBlending,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector3,
} from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { mulberry32 } from '../../core/math';

// -----------------------------------------------------------------------------
// Flames
// -----------------------------------------------------------------------------

const FLAME_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSize;
uniform float uTime;
uniform float uLevel;
varying vec2 vUv;
varying float vFlick;
void main() {
  vec3 c = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec4 mv = viewMatrix * vec4(c, 1.0);
  float f = 0.82 + 0.12 * sin(uTime * 13.0 + aSeed * 31.0) + 0.08 * sin(uTime * 23.0 + aSeed * 7.0);
  vFlick = f;
  float s = aSize * uLevel * (0.85 + 0.15 * f);
  mv.xy += position.xy * vec2(s * 0.7, s);
  mv.y += s * 0.3;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
}
`;

const FLAME_FRAG = /* glsl */ `
uniform float uLevel;
varying vec2 vUv;
varying float vFlick;
void main() {
  vec2 p = vUv * 2.0;
  float body = 1.0 - smoothstep(0.0, 1.0, length(vec2(p.x * 1.6, (p.y + 0.35) * (p.y > -0.35 ? 0.75 : 1.4))));
  float glow = exp(-length(p) * 2.6) * 0.5;
  vec3 col = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.86, 0.55), body);
  float a = (body * 0.95 + glow) * uLevel * vFlick;
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a * 1.6, a);
}
`;

export class Flames {
  readonly mesh: InstancedMesh;
  private readonly mat: ShaderMaterial;

  constructor(points: ReadonlyArray<readonly [number, number, number, number?]>, U: SharedUniforms) {
    const geo = new PlaneGeometry(1, 1);
    const n = Math.max(1, points.length);
    const seed = new Float32Array(n);
    const size = new Float32Array(n);
    const rand = mulberry32(points.length * 13 + 1);
    points.forEach((p, i) => {
      seed[i] = rand();
      size[i] = p[3] ?? 0.12;
    });
    geo.setAttribute('aSeed', new InstancedBufferAttribute(seed, 1));
    geo.setAttribute('aSize', new InstancedBufferAttribute(size, 1));
    this.mat = new ShaderMaterial({
      vertexShader: FLAME_VERT,
      fragmentShader: FLAME_FRAG,
      uniforms: { uTime: U.uTime, uLevel: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.mesh = new InstancedMesh(geo, this.mat, n);
    const m = new Matrix4();
    points.forEach((p, i) => this.mesh.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])));
    this.mesh.count = points.length;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.mesh.name = 'light-flames';
  }

  set level(v: number) {
    this.mat.uniforms.uLevel.value = v;
    this.mesh.visible = v > 0.01;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}

// -----------------------------------------------------------------------------
// Light shafts
// -----------------------------------------------------------------------------

const BEAM_VERT = /* glsl */ `
varying vec3 vLocal;
varying vec3 vWorld;
varying vec3 vNormalW;
void main() {
  vLocal = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

const BEAM_FRAG = /* glsl */ `
uniform float uIntensity;
uniform vec3 uColor;
uniform float uTime;
uniform float uLength;
varying vec3 vLocal;
varying vec3 vWorld;
varying vec3 vNormalW;
float h(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vn(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z);
}
void main() {
  // Along the beam (local -y from the opening) it fades; edges soften by view angle.
  float t = clamp(-vLocal.y / uLength, 0.0, 1.0);
  vec3 V = normalize(cameraPosition - vWorld);
  float edge = pow(abs(dot(normalize(vNormalW), V)), 1.6);
  float dust = 0.75 + 0.25 * vn(vWorld * 2.2 + vec3(0.0, uTime * 0.05, uTime * 0.03));
  float a = uIntensity * edge * (1.0 - t) * (0.35 + 0.65 * smoothstep(0.0, 0.12, t)) * dust * 0.22;
  gl_FragColor = vec4(uColor * a, a);
}
`;

export class LightShaft {
  readonly mesh: Mesh;
  private readonly mat: ShaderMaterial;

  /**
   * A shaft from `from` (the opening) along `dir` for `length` m; `r0` at the
   * opening widening to `r1`. Rectangular-ish (4-sided) when `square`.
   */
  constructor(from: Vector3, dir: Vector3, length: number, r0: number, r1: number, color: number, U: SharedUniforms, square = true) {
    const geo = new CylinderGeometry(r0, r1, length, square ? 4 : 16, 1, true);
    geo.translate(0, -length / 2, 0);
    if (square) geo.rotateY(Math.PI / 4);
    this.mat = new ShaderMaterial({
      vertexShader: BEAM_VERT,
      fragmentShader: BEAM_FRAG,
      uniforms: { uIntensity: { value: 1 }, uColor: { value: new Color().setHex(color) }, uTime: U.uTime, uLength: { value: length } },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
    });
    this.mesh = new Mesh(geo, this.mat);
    this.mesh.position.copy(from);
    const down = new Vector3(0, -1, 0);
    this.mesh.quaternion.setFromUnitVectors(down, dir.clone().normalize());
    this.mesh.renderOrder = 6;
    this.mesh.name = 'light-shaft';
  }

  set intensity(v: number) {
    this.mat.uniforms.uIntensity.value = v;
    this.mesh.visible = v > 0.01;
  }

  /** Re-aim the shaft (e.g. as the sun moves across a window). */
  aim(dir: Vector3): void {
    this.mesh.quaternion.setFromUnitVectors(new Vector3(0, -1, 0), dir.clone().normalize());
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}

// -----------------------------------------------------------------------------
// Mist and motes
// -----------------------------------------------------------------------------

const MIST_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform float uLevel;
varying vec2 vUv;
varying float vA;
void main() {
  vec3 c = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  c.x += sin(uTime * 0.05 + aSeed.x * 6.28) * 6.0 + uTime * 0.25 * (aSeed.y - 0.5);
  c.z += cos(uTime * 0.04 + aSeed.y * 6.28) * 5.0;
  c.y += sin(uTime * 0.11 + aSeed.z * 6.28) * 0.3;
  vec4 mv = viewMatrix * vec4(c, 1.0);
  float s = 7.0 + aSeed.w * 9.0;
  mv.xy += position.xy * s;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  float dist = -mv.z;
  vA = uLevel * smoothstep(1.5, 9.0, dist) * (0.5 + 0.5 * aSeed.w);
}
`;

const MIST_FRAG = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
varying float vA;
void main() {
  float r = length(vUv) * 2.0;
  float a = (1.0 - smoothstep(0.0, 1.0, r)) * vA * 0.16;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor, a);
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
}
`;

export class Mist {
  readonly mesh: InstancedMesh;
  private readonly mat: ShaderMaterial;

  constructor(count: number, cx: number, cz: number, radius: number, y: number, color: number, U: SharedUniforms, seed = 3) {
    const geo = new PlaneGeometry(1, 1);
    const rand = mulberry32(seed);
    const s = new Float32Array(count * 4);
    for (let i = 0; i < count * 4; i++) s[i] = rand();
    geo.setAttribute('aSeed', new InstancedBufferAttribute(s, 4));
    this.mat = new ShaderMaterial({
      vertexShader: MIST_VERT,
      fragmentShader: MIST_FRAG,
      uniforms: { uTime: U.uTime, uLevel: { value: 1 }, uColor: { value: new Color().setHex(color) } },
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    });
    this.mesh = new InstancedMesh(geo, this.mat, count);
    const m = new Matrix4();
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * radius;
      m.makeTranslation(cx + Math.cos(a) * r, y + rand() * 1.5, cz + Math.sin(a) * r);
      this.mesh.setMatrixAt(i, m);
    }
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.name = 'light-mist';
  }

  set level(v: number) {
    this.mat.uniforms.uLevel.value = v;
    this.mesh.visible = v > 0.01;
  }

  setColor(c: Color): void {
    (this.mat.uniforms.uColor.value as Color).copy(c);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}

const MOTE_VERT = /* glsl */ `
uniform float uTime;
uniform float uSize;
attribute float aSeed;
varying float vA;
void main() {
  vec3 p = position;
  p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.25;
  p.y += mod(uTime * 0.05 + aSeed * 3.0, 1.0) * 0.6 - 0.3;
  p.z += cos(uTime * 0.25 + aSeed * 30.0) * 0.25;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (300.0 / max(1.0, -mv.z));
  vA = 0.5 + 0.5 * sin(uTime * 1.3 + aSeed * 20.0);
}
`;

const MOTE_FRAG = /* glsl */ `
uniform float uLevel;
uniform vec3 uColor;
varying float vA;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float a = (1.0 - smoothstep(0.2, 1.0, length(c))) * uLevel * vA;
  if (a < 0.01) discard;
  gl_FragColor = vec4(uColor * a, a);
}
`;

/** Dust motes floating in a box (visible in light shafts). */
export class Motes {
  readonly points: Points;
  private readonly mat: ShaderMaterial;

  constructor(count: number, min: Vector3, max: Vector3, U: SharedUniforms, color = 0xffe8c0, size = 0.025) {
    const rand = mulberry32(count + 17);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = min.x + rand() * (max.x - min.x);
      pos[i * 3 + 1] = min.y + rand() * (max.y - min.y);
      pos[i * 3 + 2] = min.z + rand() * (max.z - min.z);
      seed[i] = rand();
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new BufferAttribute(seed, 1));
    this.mat = new ShaderMaterial({
      vertexShader: MOTE_VERT,
      fragmentShader: MOTE_FRAG,
      uniforms: { uTime: U.uTime, uLevel: { value: 1 }, uSize: { value: size }, uColor: { value: new Color().setHex(color) } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.points = new Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 7;
  }

  set level(v: number) {
    this.mat.uniforms.uLevel.value = v;
    this.points.visible = v > 0.01;
  }

  dispose(): void {
    this.points.geometry.dispose();
    this.mat.dispose();
  }
}


// -----------------------------------------------------------------------------
// Soft glow (a round additive billboard)
// -----------------------------------------------------------------------------

const GLOW_VERT = /* glsl */ `
uniform float uSize;
varying vec2 vUv;
void main() {
  vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  mv.xy += position.xy * uSize;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy * 2.0;
}
`;

const GLOW_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uLevel;
varying vec2 vUv;
void main() {
  float r = length(vUv);
  float a = (exp(-r * 3.2) * 0.85 + exp(-r * 9.0) * 0.6) * (1.0 - smoothstep(0.85, 1.0, r)) * uLevel;
  if (a < 0.003) discard;
  gl_FragColor = vec4(uColor * a, a);
}
`;

export class Glow {
  readonly mesh: Mesh;
  private readonly mat: ShaderMaterial;

  constructor(x: number, y: number, z: number, size: number, color: number) {
    this.mat = new ShaderMaterial({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      uniforms: { uSize: { value: size }, uColor: { value: new Color().setHex(color) }, uLevel: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.mesh = new Mesh(new PlaneGeometry(1, 1), this.mat);
    this.mesh.position.set(x, y, z);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 6;
    this.mesh.name = 'light-glow';
  }

  set level(v: number) {
    this.mat.uniforms.uLevel.value = v;
    this.mesh.visible = v > 0.005;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}

/**
 * The symbolic lights of Joseph's dream (12:4): eleven stars (kawkab), the sun
 * and the moon, appearing one by one in an arc and then inclining and sinking
 * toward the dreamer — "I saw them prostrating themselves unto me". In the
 * reunion (12:100) the same arc returns as an echo. This is an illustration:
 * the Quran does not describe how the dream looked.
 */
import { AdditiveBlending, InstancedBufferAttribute, InstancedMesh, Matrix4, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { DEG, clamp01, smoothstep } from '../../core/math';

const VERT = /* glsl */ `
attribute float aType;
attribute float aSize;
attribute float aVis;
attribute float aSeed;
uniform float uTime;
varying vec2 vUv;
varying float vType;
varying float vVis;
varying float vSeed;
void main() {
  vec3 c = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec4 mv = viewMatrix * vec4(c, 1.0);
  float tw = aType < 0.5 ? 0.9 + 0.1 * sin(uTime * 2.1 + aSeed * 17.0) : 1.0;
  mv.xy += position.xy * aSize * tw;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy * 2.0;
  vType = aType;
  vVis = aVis;
  vSeed = aSeed;
}
`;

const FRAG = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying float vType;
varying float vVis;
varying float vSeed;
void main() {
  float r = length(vUv);
  vec3 col;
  float a;
  if (vType < 0.5) {
    // A star: bright core, four soft rays and a halo.
    float core = exp(-r * 18.0) * 2.2;
    float rays = (exp(-abs(vUv.x) * 40.0) * exp(-abs(vUv.y) * 3.5) + exp(-abs(vUv.y) * 40.0) * exp(-abs(vUv.x) * 3.5)) * 0.55;
    float halo = exp(-r * 4.5) * 0.35;
    col = mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.95, 0.85), fract(vSeed * 7.3));
    a = core + rays + halo;
  } else if (vType < 1.5) {
    // The sun: a warm disc with a corona.
    float disc = 1.0 - smoothstep(0.2, 0.235, r);
    float corona = exp(-max(r - 0.2, 0.0) * 6.0) * 0.6;
    col = mix(vec3(1.0, 0.62, 0.25), vec3(1.0, 0.92, 0.7), disc);
    a = disc * 2.0 + corona;
  } else {
    // The moon: a crescent (a disc minus an offset disc) with a cool glow.
    float d1 = 1.0 - smoothstep(0.2, 0.215, r);
    float d2 = 1.0 - smoothstep(0.19, 0.205, length(vUv - vec2(0.085, 0.04)));
    float crescent = clamp(d1 - d2, 0.0, 1.0);
    float glow = exp(-r * 5.0) * 0.32;
    col = vec3(0.85, 0.9, 1.0);
    a = crescent * 1.8 + glow;
  }
  a *= vVis;
  if (a < 0.004) discard;
  gl_FragColor = vec4(col * a, a);
}
`;

export interface DreamBodiesOptions {
  /** The dreamer (the point the bodies bow toward). */
  center: Vector3;
  /** Direction of the arc's middle: azimuth (0 = north, 90 = east) and elevation, degrees. */
  azimuth: number;
  elevation: number;
  distance: number;
  /** Angular width of the arc (degrees). */
  spread?: number;
  uniforms: SharedUniforms;
}

const N = 13;
const tmpM = new Matrix4();
const tmpV = new Vector3();
const tmpQ = new Quaternion();
const ONE = new Vector3(1, 1, 1);

export class DreamBodies {
  readonly mesh: InstancedMesh;
  private readonly mat: ShaderMaterial;
  private readonly vis: InstancedBufferAttribute;
  private readonly o: DreamBodiesOptions;
  /** World positions this frame (index 11 = sun, 12 = moon). */
  readonly positions: Vector3[] = Array.from({ length: N }, () => new Vector3());

  constructor(o: DreamBodiesOptions) {
    this.o = o;
    const geo = new PlaneGeometry(1, 1);
    const type = new Float32Array(N);
    const size = new Float32Array(N);
    const seed = new Float32Array(N);
    const k = o.distance / 600;
    for (let i = 0; i < N; i++) {
      type[i] = i < 11 ? 0 : i === 11 ? 1 : 2;
      size[i] = (i < 11 ? 26 : 70) * k;
      seed[i] = (i * 0.618) % 1;
    }
    this.vis = new InstancedBufferAttribute(new Float32Array(N), 1);
    geo.setAttribute('aType', new InstancedBufferAttribute(type, 1));
    geo.setAttribute('aSize', new InstancedBufferAttribute(size, 1));
    geo.setAttribute('aSeed', new InstancedBufferAttribute(seed, 1));
    geo.setAttribute('aVis', this.vis);
    this.mat = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uTime: o.uniforms.uTime },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: AdditiveBlending,
      fog: false,
    });
    this.mesh = new InstancedMesh(geo, this.mat, N);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = -5;
    this.mesh.name = 'dream-bodies';
  }

  /**
   * `appear` 0..1 brings the bodies in one by one (stars first, then the sun and
   * the moon); `bow` 0..1 inclines and lowers them toward the dreamer.
   */
  update(appear: number, bow: number): void {
    const o = this.o;
    const spread = (o.spread ?? 54) * DEG;
    this.mesh.visible = appear > 0.003;
    if (!this.mesh.visible) return;
    for (let i = 0; i < N; i++) {
      // Arc layout: eleven stars across, the sun at the left end above, the moon at the right.
      let u: number;
      let lift: number;
      if (i < 11) {
        u = (i / 10 - 0.5) * spread;
        lift = Math.cos((i / 10 - 0.5) * Math.PI) * 7 * DEG;
      } else {
        u = (i === 11 ? -0.56 : 0.56) * spread;
        lift = 4 * DEG;
      }
      const order = i < 11 ? i / 11 : i === 11 ? 0.86 : 0.93;
      const vis = smoothstep(order * 0.85, order * 0.85 + 0.15, appear);
      // Bowing travels along the arc from the middle outward and settles low.
      const bOrder = Math.abs(i < 11 ? i / 10 - 0.5 : 0.5) * 0.5;
      const b = smoothstep(bOrder, bOrder + 0.5, bow);
      const az = o.azimuth * DEG + u * (1 - 0.35 * b);
      const el = o.elevation * DEG + lift - b * (o.elevation * DEG * 0.72 + lift * 0.6);
      const d = o.distance * (1 - 0.25 * b);
      const ce = Math.cos(el);
      tmpV.set(Math.sin(az) * ce, Math.sin(el), -Math.cos(az) * ce).multiplyScalar(d).add(o.center);
      this.positions[i].copy(tmpV);
      tmpM.compose(tmpV, tmpQ.identity(), ONE);
      this.mesh.setMatrixAt(i, tmpM);
      this.vis.setX(i, clamp01(vis) * (1 - 0.25 * b));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.vis.needsUpdate = true;
  }

  /** Centre of the arc (for camera framing and the inspect marker). */
  anchor(out: Vector3): Vector3 {
    const o = this.o;
    const az = o.azimuth * DEG;
    const el = o.elevation * DEG;
    const ce = Math.cos(el);
    return out.set(Math.sin(az) * ce, Math.sin(el), -Math.cos(az) * ce).multiplyScalar(o.distance).add(o.center);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}

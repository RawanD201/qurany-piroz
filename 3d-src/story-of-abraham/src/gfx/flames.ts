/**
 * Small open flames (torches, lamps, hearths): upright quads that turn toward
 * the camera, their tongues shaped by noise that runs upward. Positions and
 * sizes are written by the owner each frame with setFlame().
 */
import { AdditiveBlending, DynamicDrawUsage, InstancedMesh, Matrix4, PlaneGeometry, ShaderMaterial } from 'three';
import type { SurfaceUniforms } from './uniforms';

const m = new Matrix4();

export class Flames {
  readonly mesh: InstancedMesh;
  private n = 0;
  /** 0 a burning flame, 1 pale light without heat. */
  readonly cool = { value: 0 };
  /** Brightness: many flames in one place need less each. */
  readonly power = { value: 1 };
  /** 0 a flame on a wick, 1 a fire that is broad at its foot. */
  readonly broad = { value: 0 };

  constructor(u: SurfaceUniforms, private readonly capacity: number) {
    const material = new ShaderMaterial({
      name: 'Flames',
      uniforms: { uTime: u.uTime, uNoiseTex: u.uNoiseTex, uWindV: u.uWindV, uCool: this.cool, uPower: this.power, uBroad: this.broad },
      vertexShader: /* glsl */ `
uniform float uTime;
uniform vec2 uWindV;
varying vec2 vAt;
varying float vSeed;
varying float vFar;
void main() {
  vec3 c = instanceMatrix[3].xyz;
  float s = instanceMatrix[0].x;
  vSeed = fract(c.x * 0.37 + c.z * 0.71 + instanceMatrix[1].x);
  vec3 toCam = cameraPosition - c;
  vFar = length(toCam);
  vec3 side = normalize(vec3(toCam.z, 0.0, -toCam.x) + vec3(1e-5, 0.0, 0.0));
  vAt = position.xy;
  float lean = max(position.y, 0.0);
  vec3 p = c + side * position.x * s + vec3(0.0, position.y * s, 0.0);
  p.xz += uWindV * lean * lean * s * (0.35 + 0.2 * sin(uTime * 5.0 + vSeed * 40.0));
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,
      fragmentShader: /* glsl */ `
uniform float uTime;
uniform float uCool;
uniform float uPower;
uniform float uBroad;
uniform sampler2D uNoiseTex;
varying vec2 vAt;
varying float vSeed;
varying float vFar;
void main() {
  // y: 0 at the wick .. 1 at the tip of a steady flame.
  float y = vAt.y;
  vec2 q = vec2(vAt.x * 0.34 + vSeed * 7.0, y * 0.3 - uTime * 0.62 + vSeed * 3.0);
  float n = texture2D(uNoiseTex, q).r;
  float n2 = texture2D(uNoiseTex, q * vec2(2.3, 2.1) + 0.37).b;
  float sway = (n - 0.5) * 0.6 * clamp(y, 0.0, 1.2);
  float tall = 0.86 + 0.24 * sin(uTime * 9.0 + vSeed * 50.0) * n2 + (n - 0.5) * 0.5;
  float w = 0.25 * sqrt(clamp((y + 0.1) * 5.0, 0.0, 1.0)) * (1.0 - smoothstep(0.1, 1.0, y / tall));
  w *= 1.0 + uBroad * (0.75 + 0.8 * n2) * (1.0 - smoothstep(0.0, 0.75, y));
  float body = 1.0 - smoothstep(w * mix(0.45, 0.2, uBroad), w + 0.03, abs(vAt.x + sway));
  body *= mix(1.0, smoothstep(-0.12, 0.22, y + (n - 0.5) * 0.2), uBroad);
  body *= 1.0 - smoothstep(0.55, 1.05, y / tall - (n2 - 0.5) * 0.4);
  float core = body * (1.0 - smoothstep(0.0, 0.62, y)) * (1.0 - smoothstep(0.0, w * 0.8 + 0.01, abs(vAt.x + sway)));
  float halo = exp(-dot(vAt - vec2(0.0, 0.3), vAt - vec2(0.0, 0.3)) * 5.5) * 0.09;
  halo *= 1.0 - smoothstep(0.55, 0.85, length(vAt - vec2(0.0, 0.3)));
  vec3 col = mix(vec3(1.0, 0.24, 0.03), vec3(1.0, 0.66, 0.22), smoothstep(0.9, 0.1, y)) * body * 2.6 + vec3(1.0, 0.86, 0.6) * core * 3.0 + vec3(1.0, 0.45, 0.14) * halo;
  col = mix(col, vec3(0.5, 0.74, 1.0) * dot(col, vec3(0.05, 0.075, 0.03)), uCool);
  col *= smoothstep(0.5, 2.6, vFar) * uPower;
  // Far off a flame is a point of light: keep it from vanishing between pixels.
  col *= 1.0 + smoothstep(40.0, 200.0, vFar) * 1.6;
  if (max(col.r, col.g) < 0.004) discard;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    });
    this.mesh = new InstancedMesh(new PlaneGeometry(1.7, 1.9).translate(0, 0.42, 0), material, Math.max(1, capacity));
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 31;
    this.mesh.count = 0;
    this.mesh.name = 'Flames';
  }

  begin(): void {
    this.n = 0;
  }

  /** `size`: height of the flame in metres. */
  add(x: number, y: number, z: number, size: number, seed = 0): void {
    if (this.n >= this.capacity) return;
    m.makeScale(size, size, size).setPosition(x, y, z);
    m.elements[4] = seed;
    this.mesh.setMatrixAt(this.n++, m);
  }

  end(): void {
    this.mesh.count = this.n;
    this.mesh.visible = this.n > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
    this.mesh.dispose();
  }
}

/**
 * The light in place of the prophet's face: a soft, steady glow that turns toward the eye. Seen from behind, the
 * head stands before it and only its rim is lit. No feature can be made out in it from anywhere.
 */
import { AdditiveBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, Sphere, Vector3 } from 'three';
import type { SurfaceUniforms } from './uniforms';

export class FaceLight {
  readonly mesh: Mesh;
  private readonly at: InstancedBufferAttribute;
  private readonly dir: InstancedBufferAttribute;
  private readonly geo: InstancedBufferGeometry;
  private n = 0;

  /** `core`: 1 a face that is all light, 0 only a glow. */
  constructor(u: SurfaceUniforms, private readonly capacity: number, core = 1, warm: readonly [number, number, number] = [1, 0.92, 0.74]) {
    const quad = new PlaneGeometry(2, 2);
    const g = new InstancedBufferGeometry();
    g.setIndex(quad.getIndex());
    g.setAttribute('position', quad.getAttribute('position'));
    this.at = new InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage);
    this.dir = new InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage);
    g.setAttribute('aAt', this.at);
    g.setAttribute('aDir', this.dir);
    g.boundingSphere = new Sphere(new Vector3(), 1e6);
    this.geo = g;
    const material = new ShaderMaterial({
      name: 'FaceLight',
      uniforms: { uTime: u.uTime, uQuality: u.uQuality, uCore: { value: core }, uWarm: { value: new Vector3(...warm) } },
      vertexShader: /* glsl */ `
attribute vec4 aAt;  // place, size
attribute vec4 aDir; // which way it looks, strength
varying vec2 vAt;
varying float vFront;
varying float vPower;
varying float vFar;
void main() {
  vec3 to = cameraPosition - aAt.xyz;
  float d = length(to);
  to /= d;
  vFar = smoothstep(14.0, 160.0, d);
  vFront = smoothstep(-0.45, 0.3, dot(normalize(aDir.xyz), to));
  vPower = aDir.w;
  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), to) + vec3(1e-5, 0.0, 0.0));
  vec3 up = cross(to, side);
  float s = aAt.w * (1.0 + 1.6 * vFar);
  // Before the face when it is seen, behind the head when it is not.
  vec3 p = aAt.xyz + to * mix(-0.02, 0.17, vFront) * min(aAt.w / 0.62, 1.0) + (side * position.x + up * position.y) * s;
  vAt = position.xy;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`,
      fragmentShader: /* glsl */ `
uniform float uTime;
uniform float uQuality;
uniform float uCore;
uniform vec3 uWarm;
varying vec2 vAt;
varying float vFront;
varying float vPower;
varying float vFar;
void main() {
  vec2 q = vAt * vec2(1.0, 0.86);
  float r = length(q);
  float edge = 1.0 - smoothstep(0.6, 1.0, r);
  float breath = 1.0 + 0.04 * sin(uTime * 0.9);
  // The face itself is all light; around it the light thins out softly.
  // Far away it is a round point of light, close by it has the oval of a face within the headcloth.
  float oval = length(vAt * mix(vec2(1.42, 0.98), vec2(1.0, 0.86), vFar));
  float core = 1.0 - smoothstep(0.02, 0.25, oval);
  core *= core * (3.0 - 2.0 * core);
  float glow = exp(-r * r * 15.0) * 0.5 + exp(-r * 4.6) * 0.24;
  vec3 col = vec3(1.0, 0.965, 0.87) * core * uCore * 3.0 * vFront + uWarm * glow * breath * mix(0.55, 1.0, vFront);
  col *= vPower * edge * (1.0 + 0.8 * vFar);
  // Drawn straight to the screen, lights that overlap would add up to plain white.
  if (uQuality < 0.5) col *= mix(0.3, 0.7, uCore);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    });
    this.mesh = new Mesh(g, material);
    this.mesh.name = 'FaceLight';
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 32;
  }

  begin(): void {
    this.n = 0;
  }

  /** `size`: how far the glow reaches (m). */
  add(x: number, y: number, z: number, dir: readonly [number, number, number], size: number, power: number): void {
    if (this.n >= this.capacity || power <= 0.01) return;
    this.at.setXYZW(this.n, x, y, z, size);
    this.dir.setXYZW(this.n, dir[0], dir[1], dir[2], power);
    this.n++;
  }

  end(): void {
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    this.at.needsUpdate = true;
    this.dir.needsUpdate = true;
  }

  dispose(): void {
    this.geo.dispose();
    (this.mesh.material as ShaderMaterial).dispose();
  }
}

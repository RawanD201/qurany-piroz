/**
 * Oil-lamp glows in windows and doorways: one instanced, camera-facing quad per
 * lamp with a soft core and halo, a gentle flicker, and a minimum on-screen size
 * so distant lamps read as small points instead of shimmering.
 */
import {
  AdditiveBlending,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  ShaderMaterial,
} from 'three';
import type { SharedUniforms } from '../core/uniforms';

export interface LampSpot {
  x: number;
  y: number;
  z: number;
  /** Core size in metres. */
  size: number;
}

const VERT = /* glsl */ `
attribute float aPhase;
uniform float uTime;
varying vec2 vUv;
varying float vFlicker;
varying float vFade;
void main() {
  vec3 center = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float scale = length(instanceMatrix[0].xyz);
  vec4 mv = viewMatrix * vec4(center, 1.0);
  float dist = max(-mv.z, 0.1);
  float minSize = dist * 0.0042;
  float size = max(scale * 2.6, minSize);
  // Keep total brightness similar when the sprite is enlarged for distance.
  vFade = clamp((scale * 2.6) / size, 0.18, 1.0);
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vFlicker = 0.86 + 0.08 * sin(uTime * 7.3 + aPhase * 11.0) + 0.06 * sin(uTime * 13.1 + aPhase * 5.0);
}
`;

const FRAG = /* glsl */ `
uniform float uLamps;
varying vec2 vUv;
varying float vFlicker;
varying float vFade;
void main() {
  float r = length(vUv) * 2.0;
  float core = exp(-r * r * 22.0);
  float halo = exp(-r * 4.2) * 0.3;
  float a = (core * 1.6 + halo) * uLamps * vFlicker * vFade;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vec3(1.0, 0.62, 0.3) * a * 2.2, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export class Lamps {
  readonly mesh: InstancedMesh;
  private readonly material: ShaderMaterial;
  private readonly geometry: PlaneGeometry;

  constructor(spots: readonly LampSpot[], uniforms: SharedUniforms) {
    this.geometry = new PlaneGeometry(1, 1);
    this.material = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uTime: uniforms.uTime, uLamps: uniforms.uLamps },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      toneMapped: false,
    });
    const n = Math.max(1, spots.length);
    this.mesh = new InstancedMesh(this.geometry, this.material, n);
    const phase = new Float32Array(n);
    const m = new Matrix4();
    spots.forEach((s, i) => {
      m.makeScale(s.size, s.size, s.size).setPosition(s.x, s.y, s.z);
      this.mesh.setMatrixAt(i, m);
      phase[i] = (i * 0.618) % 1;
    });
    this.mesh.count = spots.length;
    this.geometry.setAttribute('aPhase', new InstancedBufferAttribute(phase, 1));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.mesh.name = 'lamps';
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.mesh.dispose();
    this.mesh.removeFromParent();
  }
}

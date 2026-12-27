import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { SharedUniforms } from '../sharedUniforms';
import { windUniforms } from '../sharedUniforms';
import { GLSL_WIND } from '../storm';

/**
 * One layer of wind-driven particles that lives in a box around the camera.
 * Positions are a pure function of time (each particle travels downwind and
 * wraps around the box), so the CPU never touches a particle: per frame only
 * a few uniforms change. Particles appear only where the wind field is strong
 * (behind the storm's leading edge, or in strong gusts before it).
 */
export interface LayerSpec {
  name: string;
  count: number;
  /** Box size around the camera (x, height band, z), metres. */
  box: [number, number, number];
  /** Height of the band's bottom above the camera's ground (m). */
  yOffset: number;
  /** Travel speed range (m/s) at full wind. */
  speed: [number, number];
  /** Particle size range (m). */
  size: [number, number];
  /** Streak length / size ratio (1 = round). */
  stretch: number;
  /** Turbulence amplitudes (horizontal, vertical, metres). */
  turb: [number, number];
  /** Peak opacity. */
  alpha: number;
  /** Minimum local wind for this layer to show. */
  windMin: number;
  /** 0 streak (sand), 1 soft puff (dust), 2 debris (opaque fleck). */
  kind: 0 | 1 | 2;
  /** Fade particles closer than this to the camera (m). */
  nearFade: number;
  /** Colour multiplier (relative to the lit dust colour). */
  tone: number;
}

export class StormLayer {
  readonly mesh: THREE.Mesh;
  private readonly uniforms: {
    uCam: THREE.IUniform<THREE.Vector3>;
    uGroundY: THREE.IUniform<number>;
    uAmount: THREE.IUniform<number>;
  };

  constructor(shared: SharedUniforms, spec: LayerSpec, seed: number) {
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const n = Math.max(1, Math.floor(spec.count));
    const seeds = new Float32Array(n * 4);
    const rng = createRng(seed);
    for (let i = 0; i < n * 4; i++) seeds[i] = rng();
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));
    geo.instanceCount = n;
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    this.uniforms = {
      uCam: { value: new THREE.Vector3() },
      uGroundY: { value: 0 },
      uAmount: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      name: `Storm:${spec.name}`,
      uniforms: {
        ...this.uniforms,
        ...windUniforms(shared),
        uBox: { value: new THREE.Vector3(...spec.box) },
        uYOffset: { value: spec.yOffset },
        uSpeed: { value: new THREE.Vector2(...spec.speed) },
        uSize: { value: new THREE.Vector2(...spec.size) },
        uStretch: { value: spec.stretch },
        uTurb: { value: new THREE.Vector2(...spec.turb) },
        uAlpha: { value: spec.alpha },
        uWindMin: { value: spec.windMin },
        uNearFade: { value: spec.nearFade },
        uTone: { value: spec.tone },
        uDustColor: shared.uDustColor,
        uFogColor: shared.uFogColor,
        uFogDensity: shared.uFogDensity,
        uSunDir: shared.uSunDir,
        uSunColor: shared.uSunColor,
      },
      defines: { KIND: spec.kind },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform vec3 uCam;
        uniform float uGroundY;
        uniform float uAmount;
        uniform vec3 uBox;
        uniform float uYOffset;
        uniform vec2 uSpeed;
        uniform vec2 uSize;
        uniform float uStretch;
        uniform vec2 uTurb;
        uniform float uAlpha;
        uniform float uWindMin;
        uniform float uNearFade;
        uniform float uTone;
        uniform vec3 uDustColor;
        uniform vec3 uFogColor;
        uniform float uFogDensity;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        ${GLSL_WIND}
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSeed;
        void main() {
          float speed = mix(uSpeed.x, uSpeed.y, aSeed.w);
          vec3 W = vec3(uWindDir.x, 0.0, uWindDir.y);
          float t = uTime;
          vec3 p = aSeed.xyz * uBox;
          p += W * speed * t;
          p.xz += vec2(sin(t * 0.9 + aSeed.y * 31.0), cos(t * 1.13 + aSeed.z * 23.0)) * uTurb.x;
          float h = fract(aSeed.y + 0.37 * aSeed.x) * uBox.y + sin(t * (1.1 + aSeed.x) + aSeed.z * 40.0) * uTurb.y;
          vec3 rel = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 world = vec3(uCam.x + rel.x, uGroundY + uYOffset + h, uCam.z + rel.z);
          float w = windAt(world.xz);
          float f = stormFactor(world.xz);
          float show = uAmount * smoothstep(uWindMin, uWindMin + 0.25, w) * mix(0.25, 1.0, f);
          vec2 e = abs(rel.xz) / (uBox.xz * 0.5);
          float edge = 1.0 - smoothstep(0.7, 1.0, max(e.x, e.y));
          vec4 mv = viewMatrix * vec4(world, 1.0);
          float near = smoothstep(uNearFade * 0.4, uNearFade, -mv.z);
          vAlpha = show * edge * near * uAlpha;
          if (vAlpha < 0.002 || mv.z > -0.2) {
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }
          float size = mix(uSize.x, uSize.y, aSeed.y);
          vec2 off;
          #if KIND == 0
            vec3 vel = (viewMatrix * vec4(W * speed * (0.5 + w), 0.0)).xyz;
            vec2 dir = vel.xy;
            float l = length(dir);
            dir = l > 1e-4 ? dir / l : vec2(1.0, 0.0);
            vec2 perp = vec2(-dir.y, dir.x);
            float len = size * uStretch * (0.4 + w) * clamp(l / max(speed, 1.0) * 1.4, 0.25, 1.4);
            off = position.x * dir * len + position.y * perp * size;
          #elif KIND == 2
            float ang = t * (3.0 + 9.0 * aSeed.z) + aSeed.x * 20.0;
            float sq = 0.25 + 0.75 * abs(cos(t * (4.0 + 6.0 * aSeed.w) + aSeed.y * 9.0));
            mat2 rot = mat2(cos(ang), sin(ang), -sin(ang), cos(ang));
            off = rot * (position.xy * vec2(size, size * sq * uStretch));
          #else
            float ang = t * (0.05 + 0.2 * aSeed.z) + aSeed.x * 6.28;
            mat2 rot = mat2(cos(ang), sin(ang), -sin(ang), cos(ang));
            off = rot * position.xy * size * (0.85 + 0.3 * w);
          #endif
          mv.xy += off;
          gl_Position = projectionMatrix * mv;
          vUv = position.xy + 0.5;
          vSeed = aSeed.z;
          vec3 toCam = normalize(-mv.xyz);
          vec3 c = uDustColor * uTone * (0.85 + 0.3 * aSeed.z);
          #if KIND == 2
            c *= 0.45;
          #else
            c = mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, 0.7);
          #endif
          c += uSunColor * 0.06 * pow(max(0.0, dot(normalize(cameraPosition - world), -normalize(uSunDir))), 4.0);
          float dist = length(mv.xyz);
          float fogF = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
          vColor = mix(c, uFogColor, clamp(fogF, 0.0, 1.0) * 0.85);
          vAlpha *= 1.0 - 0.5 * fogF;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSeed;
        float ph(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }
        void main() {
          vec2 c = vUv - 0.5;
          float a;
          #if KIND == 0
            float across = 1.0 - abs(c.y) * 2.0;
            float along = smoothstep(-0.5, -0.1, c.x) * (1.0 - smoothstep(0.25, 0.5, c.x));
            a = across * across * along;
          #elif KIND == 2
            a = step(abs(c.x), 0.45) * step(abs(c.y), 0.45);
          #else
            float d = length(c) * 2.0;
            vec2 q = (vUv + vSeed * 7.0) * 3.0;
            vec2 i = floor(q);
            vec2 f = fract(q);
            f = f * f * (3.0 - 2.0 * f);
            float n = mix(mix(ph(i), ph(i + vec2(1.0, 0.0)), f.x), mix(ph(i + vec2(0.0, 1.0)), ph(i + vec2(1.0, 1.0)), f.x), f.y);
            a = exp(-d * d * 3.0) * (0.5 + 0.5 * n) * (1.0 - smoothstep(0.8, 1.0, d));
          #endif
          a *= vAlpha;
          if (a < 0.003) discard;
          gl_FragColor = vec4(vColor * a, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      blending: THREE.NormalBlending,
      fog: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.name = `Storm:${spec.name}`;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = spec.kind === 1 ? 26 : 28;
  }

  /** Per frame: the camera position, its ground height and the layer's overall amount. */
  update(cam: THREE.Vector3, groundY: number, amount: number): void {
    this.uniforms.uCam.value.copy(cam);
    this.uniforms.uGroundY.value = groundY;
    this.uniforms.uAmount.value = amount;
    this.mesh.visible = amount > 0.002;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.removeFromParent();
  }
}

/** The layers used by the experience, scaled by the quality's particle multiplier. */
export function stormLayerSpecs(scale: number): LayerSpec[] {
  return [
    // Sand driven low along the ground in long streaks.
    { name: 'sand', count: 5200 * scale, box: [56, 2.2, 56], yOffset: 0.05, speed: [18, 32], size: [0.02, 0.045], stretch: 14, turb: [0.6, 0.3], alpha: 0.28, windMin: 0.35, kind: 0, nearFade: 0.8, tone: 0.8 },
    // Fine dust filling the air.
    { name: 'motes', count: 2200 * scale, box: [90, 26, 90], yOffset: 0.3, speed: [12, 24], size: [0.04, 0.1], stretch: 4, turb: [2.5, 1.5], alpha: 0.3, windMin: 0.3, kind: 0, nearFade: 1.5, tone: 0.75 },
    // Great billows of dust sweeping through streets and over roofs.
    { name: 'billows', count: 220 * scale, box: [380, 46, 380], yOffset: -4, speed: [11, 22], size: [14, 42], stretch: 1, turb: [6, 3], alpha: 0.2, windMin: 0.25, kind: 1, nearFade: 14, tone: 0.72 },
    // Torn leaves, fibres and chaff tumbling in the wind.
    { name: 'debris', count: 380 * scale, box: [110, 22, 110], yOffset: 0.4, speed: [14, 28], size: [0.07, 0.24], stretch: 0.6, turb: [3, 2.5], alpha: 0.85, windMin: 0.55, kind: 2, nearFade: 1.2, tone: 0.8 },
  ];
}

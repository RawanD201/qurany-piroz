import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, StoryState, WorldSystem } from '../../core/types';

const BOX = new THREE.Vector3(70, 46, 70);

/**
 * Underwater particles: "marine snow" drifting around the camera (wrapped in a
 * box that follows it, so only the GPU moves them), and bubbles rising where
 * the light entered the sea. Both are faint by design; darkness dominates.
 */
export class Particles implements WorldSystem {
  readonly object = new THREE.Group();
  private readonly snow: THREE.Points;
  private readonly bubbles: THREE.Points;
  private readonly snowU = {
    uTime: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uBox: { value: BOX.clone() },
    uVisible: { value: 0 },
    uColor: { value: new THREE.Color(0.25, 0.32, 0.4) },
    uLightPos: { value: new THREE.Vector3() },
    uLightK: { value: 0 },
    uScale: { value: 600 },
    uFog: { value: 0.02 },
  };
  private readonly bubbleU = {
    uTime: { value: 0 },
    uOrigin: { value: new THREE.Vector3() },
    uStrength: { value: 0 },
    uScale: { value: 600 },
    uFog: { value: 0.02 },
  };

  constructor(q: QualityProfile, time: THREE.IUniform<number>) {
    this.object.name = 'Particles';
    this.snowU.uTime = time;
    this.bubbleU.uTime = time;
    const rng = createRng(77);
    const n = Math.round(1800 * q.particleScale);
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = rng() * BOX.x;
      pos[i * 3 + 1] = rng() * BOX.y;
      pos[i * 3 + 2] = rng() * BOX.z;
      seed[i] = rng();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    this.snow = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        name: 'MarineSnow',
        uniforms: this.snowU,
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime;
          uniform vec3 uCam;
          uniform vec3 uBox;
          uniform float uScale;
          uniform vec3 uLightPos;
          uniform float uLightK;
          varying float vA;
          varying float vNear;
          varying float vDist;
          void main() {
            vec3 drift = vec3(sin(uTime * 0.05 + aSeed * 30.0) * 1.5, -uTime * (0.04 + aSeed * 0.05), cos(uTime * 0.04 + aSeed * 17.0) * 1.5);
            vec3 p = mod(position + drift - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
            vec4 mv = viewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            vDist = -mv.z;
            gl_PointSize = clamp(uScale * (0.025 + aSeed * 0.03) / -mv.z, 1.0, 6.0);
            vA = 0.35 + 0.65 * fract(aSeed * 7.7);
            vNear = exp(-dot(p - uLightPos, p - uLightPos) / 60.0) * uLightK;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uVisible;
          uniform vec3 uColor;
          uniform float uFog;
          varying float vA;
          varying float vNear;
          varying float vDist;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = (1.0 - smoothstep(0.1, 0.5, d)) * vA * uVisible * exp(-pow(uFog * vDist, 2.0));
            if (a < 0.01) discard;
            vec3 col = uColor * 0.5 + vec3(1.0, 0.82, 0.55) * vNear * 1.5;
            gl_FragColor = vec4(col * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        toneMapped: false,
      }),
    );
    this.snow.frustumCulled = false;
    this.snow.renderOrder = 20;

    const nb = Math.round(90 * Math.max(0.5, q.particleScale));
    const bp = new Float32Array(nb * 3);
    const bs = new Float32Array(nb);
    for (let i = 0; i < nb; i++) {
      bp[i * 3] = (rng() - 0.5) * 1.6;
      bp[i * 3 + 1] = 0;
      bp[i * 3 + 2] = (rng() - 0.5) * 1.6;
      bs[i] = rng();
    }
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
    bg.setAttribute('aSeed', new THREE.BufferAttribute(bs, 1));
    this.bubbles = new THREE.Points(
      bg,
      new THREE.ShaderMaterial({
        name: 'Bubbles',
        uniforms: this.bubbleU,
        vertexShader: /* glsl */ `
          attribute float aSeed;
          uniform float uTime;
          uniform vec3 uOrigin;
          uniform float uScale;
          varying float vA;
          varying float vDist;
          void main() {
            float life = fract(uTime * (0.12 + aSeed * 0.1) + aSeed * 9.1);
            vec3 p = uOrigin + position * (1.0 + life) + vec3(sin(uTime * 3.0 + aSeed * 40.0) * 0.12, life * 7.0, cos(uTime * 2.6 + aSeed * 21.0) * 0.12);
            p.y = min(p.y, -0.15);
            vec4 mv = viewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            vDist = -mv.z;
            gl_PointSize = clamp(uScale * (0.03 + aSeed * 0.05) / -mv.z, 1.0, 16.0);
            vA = sin(life * 3.14159);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uStrength;
          uniform float uFog;
          varying float vA;
          varying float vDist;
          void main() {
            vec2 q = gl_PointCoord - 0.5;
            float d = length(q);
            float ring = smoothstep(0.5, 0.36, d) * (0.35 + 0.65 * smoothstep(0.2, 0.42, d));
            float a = ring * vA * uStrength * exp(-pow(uFog * vDist, 2.0));
            if (a < 0.01) discard;
            gl_FragColor = vec4(vec3(0.7, 0.75, 0.72) * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        toneMapped: false,
      }),
    );
    this.bubbles.frustumCulled = false;
    this.bubbles.renderOrder = 21;
    this.object.add(this.snow, this.bubbles);
  }

  setViewportScale(s: number): void {
    this.snowU.uScale.value = s;
    this.bubbleU.uScale.value = s;
  }

  /**
   * `underwater` shows the marine snow; `fog` is the current density; the
   * story places the bubbles and the light that brightens nearby motes.
   */
  setState(st: StoryState, underwater: boolean, fog: number, color: THREE.Color): void {
    this.snowU.uVisible.value = underwater ? 1 : 0;
    this.snow.visible = underwater;
    this.snowU.uFog.value = fog;
    this.snowU.uColor.value.copy(color);
    const l = st.light;
    this.snowU.uLightPos.value.set(l.pos.x, l.pos.y, l.pos.z);
    this.snowU.uLightK.value = l.phase === 'inside' ? 0 : l.intensity;
    this.bubbleU.uStrength.value = st.bubbles;
    this.bubbleU.uFog.value = fog;
    this.bubbles.visible = st.bubbles > 0.01 && underwater;
    // Bubbles rise from the light as it sinks.
    this.bubbleU.uOrigin.value.set(l.pos.x, Math.min(-1, l.pos.y), l.pos.z);
  }

  update(ctx: FrameContext): void {
    this.snowU.uCam.value.copy(ctx.camera.position);
  }

  dispose(): void {
    for (const p of [this.snow, this.bubbles]) {
      p.geometry.dispose();
      (p.material as THREE.Material).dispose();
    }
    this.object.removeFromParent();
  }
}

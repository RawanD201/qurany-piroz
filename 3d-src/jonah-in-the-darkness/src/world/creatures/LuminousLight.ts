import * as THREE from 'three';
import { damp } from '../../core/math';
import type { FrameContext, StoryState, WorldSystem } from '../../core/types';

const MOTES = 40;

/**
 * The symbolic light that stands for Prophet Yunus in this experience.
 *
 * It is a deliberate artistic choice: a soft, upright golden-white glow with
 * no face, body or any physical detail. It is NOT a description of how he
 * looked, and it does not claim that he emitted light — the Quran says
 * neither. The UI labels it as a symbol wherever it appears.
 */
export class LuminousLight implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly light: THREE.PointLight;
  private readonly glow: THREE.Mesh;
  private readonly motes: THREE.Points;
  private readonly hit: THREE.Mesh;
  private readonly glowU = {
    uIntensity: { value: 0 },
    uWarmth: { value: 0.6 },
    uAspect: { value: 1 },
    uFogDensity: { value: 0 },
    uTime: { value: 0 },
  };
  private readonly moteU = { uIntensity: { value: 0 }, uTime: { value: 0 }, uScale: { value: 600 }, uFogDensity: { value: 0 } };
  private shown = 0;
  private motesShown = 0;

  constructor(time: THREE.IUniform<number>) {
    this.object.name = 'SymbolicLight';
    this.glowU.uTime = time;
    this.moteU.uTime = time;
    const glowMat = new THREE.ShaderMaterial({
      name: 'SymbolicLightGlow',
      uniforms: this.glowU,
      vertexShader: /* glsl */ `
        uniform float uAspect;
        varying vec2 vUv;
        varying float vDist;
        void main() {
          vUv = uv;
          vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float s = length(modelMatrix[0].xyz);
          // Keep the form upright on screen: align the quad's y with world up as seen by the camera.
          vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
          float upLen = length(up.xy);
          vec2 ay = upLen > 0.05 ? up.xy / upLen : vec2(0.0, 1.0);
          vec2 ax = vec2(ay.y, -ay.x);
          float h = mix(0.55, 1.0, upLen) * uAspect;
          vec2 off = ax * position.x * 0.62 + ay * position.y * h;
          c.xy += off * s;
          vDist = -c.z;
          gl_Position = projectionMatrix * c;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform float uWarmth;
        uniform float uFogDensity;
        uniform float uTime;
        varying vec2 vUv;
        varying float vDist;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          // A soft vertical core, a gentle halo and a faint outer glow — no figure.
          float core = exp(-(p.x * p.x * 18.0 + (p.y - 0.04) * (p.y - 0.04) * 3.4));
          float inner = exp(-(p.x * p.x * 60.0 + (p.y - 0.12) * (p.y - 0.12) * 9.0)) * 0.6;
          float halo = exp(-(p.x * p.x * 3.2 + p.y * p.y * 1.4)) * 0.32;
          float outer = exp(-dot(p, p) * 0.9) * 0.1;
          float breath = 0.97 + 0.03 * sin(uTime * 0.9);
          float a = (core + inner + halo + outer) * uIntensity * breath;
          // Attenuated like any light in fog or water, and softened when very close.
          a *= exp(-pow(uFogDensity * vDist, 2.0));
          a *= mix(0.45, 1.0, smoothstep(1.5, 5.0, vDist));
          if (a < 0.002) discard;
          vec3 gold = vec3(1.0, 0.8, 0.52);
          vec3 white = vec3(1.0, 0.96, 0.88);
          vec3 col = mix(gold, white, clamp(core * 0.8 + inner, 0.0, 1.0));
          col = mix(col * vec3(0.92, 0.95, 1.05), col, uWarmth);
          gl_FragColor = vec4(col * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMat);
    this.glow.scale.setScalar(1.45);
    this.glow.frustumCulled = false;
    this.glow.renderOrder = 35;

    const mp = new Float32Array(MOTES * 3);
    const seeds = new Float32Array(MOTES);
    for (let i = 0; i < MOTES; i++) seeds[i] = i / MOTES;
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    mg.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    const moteMat = new THREE.ShaderMaterial({
      name: 'SymbolicLightMotes',
      uniforms: this.moteU,
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uScale;
        varying float vA;
        varying float vDist;
        void main() {
          float life = fract(uTime * (0.05 + aSeed * 0.05) + aSeed * 7.3);
          float a = aSeed * 6.2831 * 5.0 + uTime * 0.15;
          float r = 0.3 + fract(aSeed * 13.7) * 1.4;
          vec3 p = vec3(cos(a) * r, -0.6 + life * 3.2, sin(a) * r);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uScale * 0.05 / -mv.z, 1.0, 14.0);
          vA = sin(life * 3.14159) * (0.5 + 0.5 * sin(uTime * 1.7 + aSeed * 30.0));
          vDist = -mv.z;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        uniform float uFogDensity;
        varying float vA;
        varying float vDist;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = (1.0 - smoothstep(0.0, 0.5, d)) * vA * uIntensity * exp(-pow(uFogDensity * vDist, 2.0));
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.88, 0.62) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    this.motes = new THREE.Points(mg, moteMat);
    this.motes.frustumCulled = false;
    this.motes.renderOrder = 36;

    this.hit = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), new THREE.MeshBasicMaterial({ visible: false }));
    this.hit.userData.hotspot = 'light';
    this.light = new THREE.PointLight(0xffd9a0, 0, 22, 2);
    this.light.name = 'SymbolicPointLight';
    this.object.add(this.glow, this.motes, this.hit, this.light);
    this.pickables.push(this.hit);
  }

  /** Pixel scale for mote sizes (viewport height / (2 tan(fov/2))). */
  setViewportScale(scale: number): void {
    this.moteU.uScale.value = scale;
  }

  setFogDensity(d: number): void {
    this.glowU.uFogDensity.value = d;
    this.moteU.uFogDensity.value = d;
  }

  /**
   * Applies the story pose. `cameraInside` decides whether the glow can be
   * seen while the light is within the fish (from outside only its faint
   * warmth through the body is shown, by the fish's own material).
   */
  setPose(st: StoryState, cameraInside: boolean, realDt: number, reducedMotion: boolean): void {
    const l = st.light;
    const p = l.pos;
    this.object.position.set(p.x, p.y, p.z);
    const target = l.phase === 'hidden' ? 0 : l.intensity;
    // Quick but smooth: the story can jump (chapter changes), the glow should not pop.
    this.shown += (target - this.shown) * damp(6, realDt);
    if (target === 0 && this.shown < 0.01) this.shown = 0;
    const visibleGlow = l.phase !== 'inside' || cameraInside;
    const k = visibleGlow ? this.shown : 0;
    this.glowU.uIntensity.value = k;
    this.glowU.uWarmth.value = l.warmth;
    this.glowU.uAspect.value = l.phase === 'resting' || l.phase === 'released' ? 0.62 : 1;
    this.glow.visible = k > 0.003;
    this.motesShown += ((reducedMotion ? 0.5 : 1) * l.motes * (visibleGlow ? 1 : 0) - this.motesShown) * damp(2, realDt);
    this.moteU.uIntensity.value = this.motesShown * this.shown;
    this.motes.visible = this.motesShown > 0.01;
    this.hit.visible = this.shown > 0.05 && visibleGlow;
    // Inside the fish the light is the only light: gentler and closer.
    const inside = l.phase === 'inside';
    this.light.intensity = this.shown * (inside ? 3.2 : 18);
    this.light.distance = inside ? 9 : 24;
    this.light.color.setRGB(1, 0.78 + 0.12 * l.warmth, 0.5 + 0.2 * l.warmth);
  }

  update(_ctx: FrameContext): void {
    /* driven by setPose */
  }

  dispose(): void {
    for (const o of [this.glow, this.motes, this.hit]) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    this.light.dispose();
    this.object.removeFromParent();
  }
}

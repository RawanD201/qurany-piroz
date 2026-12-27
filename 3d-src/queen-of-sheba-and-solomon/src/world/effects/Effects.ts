import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { COURT, SHEBA, cx, sx } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

interface Source {
  x: number;
  y: number;
  z: number;
  /** Strength 0..1. */
  k: number;
}

/**
 * Small, restrained atmosphere: incense smoke rising from the burners, lamp
 * flames, and dust motes drifting in the light of the two halls. All
 * artistic; none of it is described in the Quran.
 */
export class Effects implements WorldSystem {
  readonly object = new THREE.Group();
  private readonly smoke: THREE.Points;
  private readonly smokeU: { uTime: THREE.IUniform<number>; uScale: THREE.IUniform<number>; uLight: THREE.IUniform<THREE.Color> };
  private readonly motes: THREE.Points;
  private readonly motesU: { uTime: THREE.IUniform<number>; uScale: THREE.IUniform<number>; uDay: THREE.IUniform<number> };
  private readonly flames: THREE.InstancedMesh;
  readonly incenseSources: Source[];
  private readonly flameSpots: THREE.Vector3[];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile }) {
    this.object.name = 'Effects';
    const top = SHEBA.podium.top;
    this.incenseSources = [
      ...SHEBA.burners.map((b) => ({ x: sx(b.x), y: top + 1.5, z: b.z, k: 1 })),
      { x: sx(SHEBA.altar.x), y: SHEBA.terrace.top + 1.3, z: SHEBA.altar.z, k: 1.3 },
    ];
    const f = COURT.hall.floor;
    this.flameSpots = [
      new THREE.Vector3(cx(-6), f + 2.95, COURT.dais.z1 + 1.6),
      new THREE.Vector3(cx(6), f + 2.95, COURT.dais.z1 + 1.6),
      ...SHEBA.burners.map((b) => new THREE.Vector3(sx(b.x), top + 1.55, b.z)),
    ];

    // ---- Incense smoke (points rising, widening and fading).
    const per = Math.round(36 * opts.quality.particleScale) + 6;
    const n = per * this.incenseSources.length;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n * 2);
    const rng = createRng(5);
    this.incenseSources.forEach((s, i) => {
      for (let k = 0; k < per; k++) {
        const j = i * per + k;
        pos.set([s.x, s.y, s.z], j * 3);
        seed.set([rng(), rng() * s.k], j * 2);
      }
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
    this.smokeU = { uTime: opts.shared.uTime, uScale: { value: 500 }, uLight: { value: new THREE.Color(0xd8cfc4) } };
    this.smoke = new THREE.Points(
      sg,
      new THREE.ShaderMaterial({
        uniforms: this.smokeU,
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uScale;
          attribute vec2 aSeed;
          varying float vA;
          void main() {
            float life = 9.0;
            float t = mod(uTime + aSeed.x * life, life) / life;
            vec3 p = position;
            p.y += t * 3.6;
            p.x += sin(t * 5.0 + aSeed.x * 20.0) * 0.25 * t + t * t * 0.6;
            p.z += cos(t * 4.0 + aSeed.x * 13.0) * 0.2 * t;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (0.25 + t * 1.3) * uScale / -mv.z;
            vA = (1.0 - t) * smoothstep(0.0, 0.08, t) * 0.22 * aSeed.y;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uLight;
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = (1.0 - smoothstep(0.15, 0.5, d)) * vA;
            if (a < 0.004) discard;
            gl_FragColor = vec4(uLight, a);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        fog: false,
      }),
    );
    this.smoke.frustumCulled = false;
    this.smoke.renderOrder = 30;
    this.object.add(this.smoke);

    // ---- Dust motes in the two halls.
    const motes = Math.round(420 * opts.quality.particleScale);
    const mp = new Float32Array(motes * 3);
    const ms = new Float32Array(motes);
    for (let i = 0; i < motes; i++) {
      const inSheba = i % 2 === 0;
      const x = inSheba ? sx(-9 + rng() * 18) : cx(-12 + rng() * 24);
      const y = inSheba ? top + 1 + rng() * 14 : f + 1 + rng() * 15;
      const z = inSheba ? -46 + rng() * 54 : -84 + rng() * 70;
      mp.set([x, y, z], i * 3);
      ms[i] = rng();
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    mg.setAttribute('aSeed', new THREE.BufferAttribute(ms, 1));
    this.motesU = { uTime: opts.shared.uTime, uScale: { value: 500 }, uDay: { value: 1 } };
    this.motes = new THREE.Points(
      mg,
      new THREE.ShaderMaterial({
        uniforms: this.motesU,
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uScale;
          attribute float aSeed;
          varying float vA;
          void main() {
            vec3 p = position;
            p.x += sin(uTime * 0.07 + aSeed * 30.0) * 0.8;
            p.y += sin(uTime * 0.05 + aSeed * 17.0) * 0.6;
            p.z += cos(uTime * 0.06 + aSeed * 11.0) * 0.8;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = 0.035 * uScale / -mv.z;
            vA = (0.35 + 0.65 * sin(uTime * 0.6 + aSeed * 40.0) * 0.5 + 0.5) * smoothstep(40.0, 4.0, -mv.z);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uDay;
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = (1.0 - smoothstep(0.1, 0.5, d)) * vA * 0.35 * uDay;
            if (a < 0.004) discard;
            gl_FragColor = vec4(vec3(1.0, 0.92, 0.78) * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    this.motes.frustumCulled = false;
    this.motes.renderOrder = 31;
    this.object.add(this.motes);

    // ---- Flames (lampstands in Solomon's hall, embers on the burners).
    const fg = new THREE.PlaneGeometry(0.42, 0.7).translate(0, 0.28, 0);
    const fm = new THREE.ShaderMaterial({
      uniforms: { uTime: opts.shared.uTime },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        varying float vSeed;
        void main() {
          vUv = uv;
          vec4 c = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vSeed = fract(c.x * 0.37 + c.z * 0.71);
          float s = length(instanceMatrix[0].xyz);
          vec4 mv = modelViewMatrix * c;
          float fl = 0.85 + 0.2 * sin(uTime * 11.0 + vSeed * 40.0) + 0.08 * sin(uTime * 23.0 + vSeed * 9.0);
          mv.xy += position.xy * s * vec2(1.0, fl);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        varying float vSeed;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          p.x *= 1.6 + p.y * 0.6;
          float wob = sin(p.y * 6.0 - uTime * 8.0 + vSeed * 20.0) * 0.1 * (p.y + 1.0);
          float d = length(vec2(p.x + wob, (p.y + 0.35) * 0.75));
          float core = 1.0 - smoothstep(0.0, 0.55, d);
          float halo = (1.0 - smoothstep(0.2, 1.0, d)) * 0.3;
          vec3 col = mix(vec3(1.0, 0.38, 0.08), vec3(1.0, 0.86, 0.52), core);
          float a = clamp(core + halo, 0.0, 1.0);
          if (a < 0.01) discard;
          gl_FragColor = vec4(col * a * 2.0, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.flames = new THREE.InstancedMesh(fg, fm, this.flameSpots.length);
    const d = new THREE.Object3D();
    this.flameSpots.forEach((p, i) => {
      d.position.copy(p);
      d.scale.setScalar(i < 2 ? 1 : 0.45);
      d.updateMatrix();
      this.flames.setMatrixAt(i, d.matrix);
    });
    this.flames.instanceMatrix.needsUpdate = true;
    this.flames.frustumCulled = false;
    this.flames.renderOrder = 32;
    this.object.add(this.flames);
  }

  setViewportScale(s: number): void {
    this.smokeU.uScale.value = s;
    this.motesU.uScale.value = s;
  }

  /** 0..1 how near the listener is to burning incense (for sound). */
  incenseNear(p: THREE.Vector3): number {
    let best = 0;
    for (const s of this.incenseSources) {
      const d = Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z);
      best = Math.max(best, 1 - d / 9);
    }
    return Math.max(0, best);
  }

  update(ctx: FrameContext, daylight = 1): void {
    this.motesU.uDay.value = 0.4 + 0.6 * daylight;
    const here = ctx.camera.position.x < 0;
    this.smoke.visible = here;
    this.motes.visible = true;
    this.flames.visible = true;
  }

  dispose(): void {
    for (const o of [this.smoke, this.motes]) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
    this.flames.geometry.dispose();
    (this.flames.material as THREE.Material).dispose();
    this.flames.dispose();
    this.object.removeFromParent();
  }
}

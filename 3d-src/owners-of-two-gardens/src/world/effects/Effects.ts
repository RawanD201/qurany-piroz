import * as THREE from 'three';
import { clamp01, damp, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import { gardenAt } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';

interface Leaf {
  x: number;
  y: number;
  z: number;
  vy: number;
  phase: number;
  spin: number;
  life: number;
  ground: number;
  landed: number;
  size: number;
  hue: number;
}

const LEAF_VERT = /* glsl */ `
  attribute vec4 aLeaf; // hue, alpha, spin, size
  varying vec2 vUv;
  varying float vHue;
  varying float vAlpha;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vHue = aLeaf.x;
    vAlpha = aLeaf.y;
    vec4 w = instanceMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const LEAF_FRAG = /* glsl */ `
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  uniform vec3 uCameraPos;
  varying vec2 vUv;
  varying float vHue;
  varying float vAlpha;
  varying vec3 vWorld;
  void main() {
    // A pointed leaf shape with a midrib.
    vec2 p = vUv * 2.0 - 1.0;
    float w = (1.0 - p.y * p.y) * (0.62 - 0.12 * p.y);
    if (abs(p.x) > w) discard;
    vec3 yellow = vec3(0.55, 0.42, 0.08);
    vec3 brown = vec3(0.24, 0.12, 0.05);
    vec3 green = vec3(0.16, 0.24, 0.05);
    vec3 col = mix(green, yellow, smoothstep(0.0, 0.5, vHue));
    col = mix(col, brown, smoothstep(0.45, 1.0, vHue));
    col *= 0.85 + 0.25 * (1.0 - abs(p.x) / max(w, 0.01));
    col *= 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.06, abs(p.x)));
    vec3 lit = col * (uSkyColor * 0.55 + uSunColor * 0.75);
    float d = length(vWorld - uCameraPos);
    lit = mix(lit, uFogColor, 1.0 - exp(-uFogDensity * uFogDensity * d * d));
    gl_FragColor = vec4(lit, vAlpha);
    if (vAlpha < 0.02) discard;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const BIRD_VERT = /* glsl */ `
  uniform float uTime;
  attribute float aPhase;
  varying float vShade;
  void main() {
    vec3 p = position;
    // Wings flap: the outer vertices (|x| > 0) move up and down.
    float flap = sin(uTime * 9.0 + aPhase * 6.2831) * 0.55;
    p.y += abs(p.x) * flap;
    vShade = 0.6 + 0.4 * abs(p.x);
    gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(p, 1.0);
  }
`;

const BIRD_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vShade;
  void main() {
    gl_FragColor = vec4(uColor * vShade, uOpacity);
    #include <colorspace_fragment>
  }
`;

/**
 * Falling leaves while the gardens wither (and a few blown about in the
 * ruin), and small flocks of birds over the flourishing gardens.
 */
export class Effects {
  readonly object = new THREE.Group();
  private readonly leaves: Leaf[] = [];
  private readonly leafMesh: THREE.InstancedMesh;
  private readonly leafAttr: THREE.InstancedBufferAttribute;
  private readonly leafMat: THREE.ShaderMaterial;
  private readonly birdMesh: THREE.InstancedMesh;
  private readonly birdMat: THREE.ShaderMaterial;
  private readonly birds: Array<{ cx: number; cz: number; r: number; h: number; speed: number; phase: number; offset: THREE.Vector3 }> = [];
  private readonly rng = createRng(909);
  private spawnAcc = 0;
  private birdFade = 1;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly fwd = new THREE.Vector3();
  /** Leaves per second to release (set by the App from the rate of ruin). */
  leafRate = 0;

  constructor(
    private readonly opts: { shared: SharedUniforms; quality: QualityProfile; ground: (x: number, z: number) => number },
  ) {
    this.object.name = 'Effects';
    const sh = opts.shared;
    const max = Math.round(520 * opts.quality.particleScale);
    const geo = new THREE.PlaneGeometry(1, 1);
    this.leafAttr = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.leafAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aLeaf', this.leafAttr);
    this.leafMat = new THREE.ShaderMaterial({
      name: 'FallingLeaves',
      uniforms: { uSunColor: sh.uSunColor, uSkyColor: sh.uSkyColor, uFogColor: sh.uFogColor, uFogDensity: sh.uFogDensity, uCameraPos: sh.uCameraPos },
      vertexShader: LEAF_VERT,
      fragmentShader: LEAF_FRAG,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: true,
    });
    this.leafMesh = new THREE.InstancedMesh(geo, this.leafMat, max);
    this.leafMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.leafMesh.count = 0;
    this.leafMesh.frustumCulled = false;
    this.leafMesh.name = 'FallingLeaves';
    for (let i = 0; i < max; i++) this.leaves.push({ x: 0, y: -999, z: 0, vy: 0, phase: 0, spin: 0, life: 0, ground: 0, landed: 0, size: 0, hue: 0 });

    // Birds: a few small flocks circling over the gardens.
    const birdGeo = new THREE.BufferGeometry();
    birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([-0.32, 0.02, 0.06, 0, 0, -0.1, 0, 0, 0.12, 0.32, 0.02, 0.06, 0, 0, 0.12, 0, 0, -0.1], 3));
    const flocks = [
      { cx: -140, cz: -10, r: 48, h: 26 },
      { cx: 140, cz: 20, r: 40, h: 31 },
      { cx: 4, cz: -120, r: 60, h: 22 },
    ];
    const perFlock = Math.max(4, Math.round(8 * opts.quality.particleScale));
    for (const f of flocks) {
      const speed = 0.12 + this.rng() * 0.06;
      for (let i = 0; i < perFlock; i++) {
        this.birds.push({ ...f, speed, phase: this.rng() * 6.28, offset: new THREE.Vector3((this.rng() - 0.5) * 9, (this.rng() - 0.5) * 4, (this.rng() - 0.5) * 9) });
      }
    }
    const phases = new Float32Array(this.birds.length);
    this.birds.forEach((b, i) => (phases[i] = b.phase));
    birdGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    this.birdMat = new THREE.ShaderMaterial({
      name: 'Birds',
      uniforms: { uTime: sh.uTime, uColor: { value: new THREE.Color(0x2a2622) }, uOpacity: { value: 1 } },
      vertexShader: BIRD_VERT,
      fragmentShader: BIRD_FRAG,
      side: THREE.DoubleSide,
      transparent: true,
    });
    this.birdMesh = new THREE.InstancedMesh(birdGeo, this.birdMat, this.birds.length);
    this.birdMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.birdMesh.frustumCulled = false;
    this.birdMesh.name = 'Birds';
    this.object.add(this.leafMesh, this.birdMesh);
  }

  /** Removes all leaves (on chapter changes and state jumps). */
  reset(): void {
    for (const l of this.leaves) l.life = 0;
    this.spawnAcc = 0;
  }

  private spawn(cam: THREE.Vector3, high: boolean): void {
    const leaf = this.leaves.find((l) => l.life <= 0);
    if (!leaf) return;
    for (let tries = 0; tries < 6; tries++) {
      const radius = high ? 70 : 24;
      const a = this.rng() * Math.PI * 2;
      const r = Math.sqrt(this.rng()) * radius;
      const ahead = high ? 50 : 10;
      const x = cam.x + this.fwd.x * ahead + Math.cos(a) * r;
      const z = cam.z + this.fwd.z * ahead + Math.sin(a) * r;
      if (!gardenAt(x, z, 2)) continue;
      const g = this.opts.ground(x, z);
      leaf.x = x;
      leaf.z = z;
      leaf.ground = g + 0.02;
      leaf.y = g + 1.4 + this.rng() * (high ? 9 : 2.4);
      leaf.vy = -(0.55 + this.rng() * 0.6);
      leaf.phase = this.rng() * 6.28;
      leaf.spin = (this.rng() - 0.5) * 6;
      leaf.life = 1;
      leaf.landed = 0;
      leaf.size = (0.11 + this.rng() * 0.07) * (high ? 2.2 : 1);
      leaf.hue = 0.2 + this.rng() * 0.8;
      return;
    }
  }

  update(ctx: FrameContext, env: { wind: number; daylight: number; ruin: number }): void {
    const dt = ctx.dt;
    const cam = ctx.camera.position;
    ctx.camera.getWorldDirection(this.fwd);
    this.fwd.y = 0;
    this.fwd.normalize();
    const high = cam.y - this.opts.ground(cam.x, cam.z) > 25;

    // Release leaves: many while the gardens wither, a few blown about afterwards.
    const idle = smoothstep(0.55, 0.9, env.ruin) * (0.6 + env.wind) * 1.6;
    const rate = (this.leafRate + idle) * this.opts.quality.particleScale * (ctx.reducedMotion ? 0.4 : 1);
    if (dt > 0) {
      this.spawnAcc += rate * dt;
      while (this.spawnAcc >= 1) {
        this.spawnAcc -= 1;
        this.spawn(cam, high);
      }
    }
    let n = 0;
    const attr = this.leafAttr.array as Float32Array;
    for (const l of this.leaves) {
      if (l.life <= 0) continue;
      if (dt > 0) {
        if (l.y > l.ground) {
          l.phase += dt * 2.6;
          l.y += l.vy * dt;
          const sway = Math.sin(l.phase) * 0.9;
          l.x += (sway * 0.6 + env.wind * 1.4) * dt;
          l.z += (Math.cos(l.phase * 0.7) * 0.4 + env.wind * 0.6) * dt;
          if (l.y <= l.ground) l.y = l.ground;
        } else {
          l.landed += dt;
          if (l.landed > 9) l.life -= dt * 0.5;
        }
      }
      const falling = l.y > l.ground;
      this.e.set(falling ? Math.sin(l.phase) * 0.9 : -Math.PI / 2, l.phase * l.spin * 0.2, falling ? Math.cos(l.phase * 1.3) * 0.7 : 0);
      this.q.setFromEuler(this.e);
      this.m.compose(this.p.set(l.x, l.y, l.z), this.q, this.s.set(l.size, l.size * 1.6, l.size));
      this.leafMesh.setMatrixAt(n, this.m);
      attr[n * 4] = l.hue;
      attr[n * 4 + 1] = clamp01(l.life * 2);
      n++;
    }
    this.leafMesh.count = n;
    this.leafMesh.instanceMatrix.needsUpdate = true;
    this.leafAttr.needsUpdate = true;

    // Birds: only over the living gardens, in daylight.
    const want = env.ruin < 0.25 && env.daylight > 0.45 ? 1 : 0;
    this.birdFade += (want - this.birdFade) * damp(1.5, ctx.realDt);
    this.birdMesh.visible = this.birdFade > 0.02;
    this.birdMat.uniforms.uOpacity.value = this.birdFade;
    if (this.birdMesh.visible) {
      const t = ctx.time;
      this.birds.forEach((b, i) => {
        const a = t * b.speed + b.phase * 0.05 + i * 0.002;
        const x = b.cx + Math.cos(a) * b.r + b.offset.x + Math.sin(t * 0.5 + b.phase) * 1.5;
        const z = b.cz + Math.sin(a) * b.r + b.offset.z;
        const y = this.opts.ground(b.cx, b.cz) + b.h + b.offset.y + Math.sin(t * 0.7 + b.phase) * 1.2 + (1 - this.birdFade) * 40;
        // Heading along the circle (tangent).
        const yaw = Math.atan2(Math.sin(a), -Math.cos(a)) + Math.PI;
        this.e.set(0, yaw, 0);
        this.q.setFromEuler(this.e);
        this.m.compose(this.p.set(x, y, z), this.q, this.s.setScalar(1.1));
        this.birdMesh.setMatrixAt(i, this.m);
      });
      this.birdMesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    this.leafMesh.geometry.dispose();
    this.leafMat.dispose();
    this.leafMesh.dispose();
    this.birdMesh.geometry.dispose();
    this.birdMat.dispose();
    this.birdMesh.dispose();
    this.object.removeFromParent();
  }
}

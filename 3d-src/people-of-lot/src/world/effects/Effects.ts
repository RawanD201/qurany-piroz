import * as THREE from 'three';
import { smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { DestructionState, FrameContext, QualityProfile } from '../../core/types';
import { DOME_HEIGHT, SLAM_SECONDS, domeShape, ruinHeight } from '../destruction';
import { PIT_DEPTH, PLATE_KEEL, ejecta, ejectaAt, plateDistance } from '../plate';
import { Plate } from '../settlement/Plate';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { TOWN_OUTLINE, randomTownPoint } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { buildRock } from '../../plants/geometry';
import { Puffs } from '../../gfx/puffs';

interface Stone {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  size: number;
  /** Whether it has been asked about yet, and whether it will be heard. */
  asked: boolean;
  heard: boolean;
}

/** Seconds before it strikes at which the rush of a stone begins. */
const INCOMING = 0.75;
const DUST = [0.385, 0.325, 0.25] as const;
const DARK_DUST = [0.215, 0.175, 0.13] as const;
const SMOKE = [0.3, 0.285, 0.27] as const;
const DEBRIS = [0.16, 0.105, 0.07] as const;

/**
 * Destruction and atmosphere effects. Every effect is an artistic
 * visualisation: a dark cloud gathering over the township (cf. "a fury from
 * the sky", 29:34), a shockwave of dust for the Cry (15:73), dust raised by
 * the overturning (11:82, 15:74) and falling stones (11:82, 15:74, 51:33,
 * 54:34). Also gentle hearth smoke in daily life and dust drifting afterwards.
 */
export class Effects {
  readonly object = new THREE.Group();
  readonly particles: Puffs;
  private readonly stones: Stone[] = [];
  private readonly stoneMesh: THREE.InstancedMesh;
  private readonly trailMesh: THREE.InstancedMesh;
  private readonly trailAttr: THREE.InstancedBufferAttribute;
  private readonly cloud: THREE.Mesh;
  private readonly cloudU: Record<string, THREE.IUniform>;
  private readonly wave: THREE.Mesh;
  private readonly waveU: { uRadius: THREE.IUniform<number>; uAlpha: THREE.IUniform<number>; uHigh: THREE.IUniform<number> } & Record<string, THREE.IUniform>;
  private readonly rng = createRng(6006);
  private spawnAcc = 0;
  private smokeAcc = 0;
  private driftAcc = 0;
  private quakeAcc = 0;
  private pourAcc = 0;
  private crySpawned = false;
  private crashSpawned = false;
  private blastAcc = 0;
  /** Current heaving of the ground (0..1), so effects spawn on the moving surface. */
  private upheave = 0;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly v = new THREE.Vector3();
  private readonly sv = new THREE.Vector3();
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly scale: number;
  /** Called on a stone impact (world x, z) — throttled by the App for sound. */
  onImpact: ((x: number, z: number, size: number) => void) | null = null;
  /** Asked of each stone as it nears the ground, `seconds` before it strikes: will it be heard? */
  onIncoming: ((x: number, z: number, size: number, seconds: number) => boolean) | null = null;
  smokeSources: THREE.Vector3[] = [];
  /** The land that is turned over, for the earth that runs off it. */
  plate: Plate | null = null;

  constructor(
    private readonly opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid },
  ) {
    this.object.name = 'Effects';
    const q = opts.quality;
    this.scale = q.particleScale;
    this.particles = new Puffs(opts.shared, 11000 * q.particleScale);

    // Falling stones: lumps of baked clay, dark and still hot, each drawing a streak of dust after it.
    const n = q.stoneCount;
    for (let i = 0; i < n; i++) this.stones.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, size: 1, asked: false, heard: false });
    const sm = new THREE.MeshStandardMaterial({ color: 0x6b4433, roughness: 0.9, metalness: 0, vertexColors: true, emissive: 0x4a1606, emissiveIntensity: 0.4 });
    sm.name = 'Stones';
    this.stoneMesh = new THREE.InstancedMesh(buildRock(1), sm, n);
    this.stoneMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.stoneMesh.frustumCulled = false;
    this.stoneMesh.castShadow = q.shadows;
    this.stoneMesh.count = 0;

    const tg = new THREE.PlaneGeometry(1, 1, 1, 6);
    this.trailAttr = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.trailAttr.setUsage(THREE.DynamicDrawUsage);
    tg.setAttribute('aTrail', this.trailAttr);
    const tm = new THREE.ShaderMaterial({
      name: 'StoneTrails',
      uniforms: { uFogColor: opts.shared.uFogColor, uFogDensity: opts.shared.uFogDensity, uNoiseTex: opts.shared.uNoiseTex, uTime: opts.shared.uTime, uSunColor: opts.shared.uSunColor, uSkyColor: opts.shared.uSkyColor },
      vertexShader: /* glsl */ `
        attribute vec4 aTrail;
        uniform float uFogDensity;
        varying vec2 vAt; // across -1..1, metres behind the stone
        varying float vT;
        varying float vFog;
        varying float vSeed;
        void main() {
          vec3 head = instanceMatrix[3].xyz;
          float size = instanceMatrix[0].x;
          vec3 dir = normalize(aTrail.xyz);
          float tt = position.y + 0.5;
          vec3 view = normalize(cameraPosition - head);
          vec3 side = normalize(cross(dir, view));
          // It spreads out behind the stone.
          float w = size * (1.5 + 3.4 * tt);
          vec3 p = head - dir * aTrail.w * tt + side * position.x * w;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vT = tt;
          vAt = vec2(position.x * 2.0, tt * aTrail.w);
          vSeed = fract(size * 91.7);
          vFog = 1.0 - exp(-uFogDensity * length(mv.xyz));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uFogColor;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform sampler2D uNoiseTex;
        uniform float uTime;
        varying vec2 vAt;
        varying float vT;
        varying float vFog;
        varying float vSeed;
        void main() {
          float n = texture2D(uNoiseTex, vec2(vAt.x * 0.07 + vSeed * 5.0, vAt.y * 0.02 - uTime * 0.5)).r;
          float across = 1.0 - vAt.x * vAt.x;
          float a = smoothstep(0.0, 0.5, across - (1.0 - n) * (0.5 + vT * 0.7)) * pow(1.0 - vT, 1.4) * 0.8;
          float ember = exp(-vT * 26.0) * smoothstep(0.35, 1.0, across) * 0.35;
          if (a + ember < 0.01) discard;
          vec3 dust = vec3(0.2, 0.145, 0.1) * (uSkyColor + uSunColor * 0.8);
          vec3 col = mix(dust, uFogColor, vFog) * a + vec3(0.75, 0.27, 0.08) * ember * (1.0 - vFog * 0.8);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.trailMesh = new THREE.InstancedMesh(tg, tm, n);
    this.trailMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.trailMesh.frustumCulled = false;
    this.trailMesh.count = 0;
    this.trailMesh.renderOrder = 32;

    // The dark cloud gathering over the township.
    this.cloudU = { uGather: opts.shared.uGather, uTime: opts.shared.uTime, uSunColor: opts.shared.uSunColor, uSkyColor: opts.shared.uSkyColor, uFogColor: opts.shared.uFogColor, uFogDensity: opts.shared.uFogDensity, uNoiseTex: opts.shared.uNoiseTex, uSunDir: opts.shared.uSunDir };
    const cm = new THREE.ShaderMaterial({
      name: 'StormCloud',
      uniforms: this.cloudU,
      vertexShader: /* glsl */ `
        uniform float uGather;
        varying vec3 vP;
        void main() {
          // It hangs lower in the middle, and sinks as it gathers.
          float r = length(position.xz) / 1250.0;
          vec3 p = position;
          p.y += 150.0 * r * r + (1.0 - uGather) * 60.0;
          vP = (modelMatrix * vec4(p, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uGather;
        uniform float uTime;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform vec3 uFogColor;
        uniform vec3 uSunDir;
        uniform float uFogDensity;
        uniform sampler2D uNoiseTex;
        varying vec3 vP;
        /** Thickness of the cloud over a point: broad masses turning slowly about the township, broken into billows. */
        float thick(vec2 p) {
          float r = length(p);
          float a = uTime * 0.02 + r * 0.0009;
          float c = cos(a);
          float s = sin(a);
          vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
          float broad = texture2D(uNoiseTex, q * 0.00062 + 0.13).r;
          float mid = texture2D(uNoiseTex, q * 0.0021 + uTime * 0.0011).g;
          float fine = texture2D(uNoiseTex, q * 0.0067 - uTime * 0.0017).r;
          float n = broad * 0.5 + mid * 0.32 + fine * 0.18;
          float reach = 1.0 - smoothstep(250.0, 1150.0, r + (broad - 0.5) * 520.0);
          return n * 0.75 + reach * 0.62 - 0.62;
        }
        void main() {
          float r = length(vP.xz);
          float d = thick(vP.xz);
          float a = smoothstep(0.0, 0.3, d) * uGather;
          a *= 1.0 - smoothstep(1000.0, 1240.0, r);
          if (a < 0.01) discard;
          // Lit where it thins toward the sun, dark where it hangs thick.
          float toSun = thick(vP.xz + normalize(uSunDir.xz + 1e-4) * 55.0);
          float lit = clamp((d - toSun) * 3.2 + 0.32, 0.0, 1.0);
          float deep = smoothstep(0.05, 0.55, d);
          vec3 col = mix(vec3(0.2, 0.18, 0.165), vec3(0.042, 0.04, 0.042), deep) * (uSkyColor * 0.9 + 0.12);
          col += uSunColor * vec3(0.26, 0.19, 0.135) * lit * (1.0 - deep * 0.78);
          // Dust rising from below glows dully on the underside.
          col += vec3(0.05, 0.032, 0.02) * (1.0 - smoothstep(80.0, 620.0, r)) * (0.35 + 0.65 * lit);
          float away = length(cameraPosition - vP);
          col = mix(col, uFogColor, (1.0 - exp(-uFogDensity * away * 0.8)) * 0.75);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      side: THREE.DoubleSide,
      fog: false,
    });
    this.cloud = new THREE.Mesh(new THREE.RingGeometry(1, 1250, 64, 12).rotateX(Math.PI / 2), cm);
    this.cloud.position.set(0, 360, 0);
    this.cloud.renderOrder = 25;
    this.cloud.frustumCulled = false;
    this.cloud.name = 'StormCloud';

    // Shockwave of dust for the Cry.
    this.waveU = { uRadius: { value: 0 }, uAlpha: { value: 0 }, uHigh: { value: 1 }, uFogColor: opts.shared.uFogColor, uNoiseTex: opts.shared.uNoiseTex, uSunColor: opts.shared.uSunColor, uSkyColor: opts.shared.uSkyColor, uFogDensity: opts.shared.uFogDensity };
    const wm = new THREE.ShaderMaterial({
      name: 'Shockwave',
      uniforms: { ...this.waveU, uTime: opts.shared.uTime },
      vertexShader: /* glsl */ `
        uniform float uRadius;
        uniform float uHigh;
        uniform sampler2D uNoiseTex;
        varying vec2 vAt; // metres along the front, 0..1 up it
        varying float vAway;
        varying float vFace;
        void main() {
          float ang = uv.x * 6.2831853;
          vAt = vec2(ang * uRadius, uv.y);
          vec3 p = position;
          // A ragged front, leaning outward.
          float n = texture2D(uNoiseTex, vec2(uv.x * 3.0, uRadius * 0.0006)).r;
          float m = texture2D(uNoiseTex, vec2(uv.x * 11.0, 0.37 + uRadius * 0.0011)).g;
          p.xz *= uRadius * (0.86 + n * 0.28) + uv.y * (8.0 + 26.0 * m * uHigh);
          p.y = p.y * uHigh * (0.35 + 0.9 * n + 0.75 * m) * (16.0 + 30.0 * (1.0 - smoothstep(0.0, 1400.0, uRadius))) - 7.0;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          // Seen along its length it would show as a sheet: it thins out there.
          vFace = abs(dot(normalize(p.xz), normalize(cameraPosition.xz - p.xz + 0.01)));
          vAway = length(mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAlpha;
        uniform float uTime;
        uniform vec3 uFogColor;
        uniform vec3 uSunColor;
        uniform vec3 uSkyColor;
        uniform float uFogDensity;
        uniform sampler2D uNoiseTex;
        varying vec2 vAt;
        varying float vAway;
        varying float vFace;
        void main() {
          vec2 q = vec2(vAt.x * 0.0036, vAt.y * 0.21 - uTime * 0.05);
          float n = texture2D(uNoiseTex, q).r * 0.6 + texture2D(uNoiseTex, q * 2.9 + 0.4).g * 0.4;
          // Thickest along the ground, breaking up into billows above.
          float a = smoothstep(0.0, 0.7, 1.05 - vAt.y * 1.35 - (1.0 - n) * 1.15) * uAlpha * smoothstep(0.3, 0.85, vFace) * smoothstep(0.1, 0.42, vAt.y);
          if (a < 0.01) discard;
          vec3 col = vec3(0.36, 0.295, 0.22) * (uSkyColor * 0.9 + uSunColor * (0.25 + 0.6 * n * vAt.y));
          col = mix(col, uFogColor, 1.0 - exp(-uFogDensity * vAway));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      premultipliedAlpha: true,
      side: THREE.DoubleSide,
      fog: false,
    });
    const wg = new THREE.CylinderGeometry(1, 1, 1, 160, 3, true).translate(0, 0.5, 0);
    this.wave = new THREE.Mesh(wg, wm);
    this.wave.visible = false;
    this.wave.frustumCulled = false;
    this.wave.renderOrder = 29;
    this.wave.name = 'Shockwave';

    this.object.add(this.particles.mesh, this.stoneMesh, this.trailMesh, this.cloud, this.wave);
  }

  /** Reset transient effects (e.g. when a chapter is replayed). */
  reset(): void {
    this.particles.clear();
    for (const s of this.stones) s.active = false;
    this.crySpawned = false;
    this.crashSpawned = false;
  }

  private ground(x: number, z: number, ruin: number): number {
    return sampleGrid(this.opts.grid, x, z) + ruinHeight(x, z, ruin) + domeShape(x, z) * this.upheave * DOME_HEIGHT;
  }

  update(ctx: FrameContext, d: Readonly<DestructionState>, env: { daylight: number; wind: number; intact: boolean }): void {
    const dt = ctx.dt;
    const P = this.particles;
    const sc = this.scale * (ctx.reducedMotion ? 0.6 : 1);
    this.upheave = d.upheave;
    const windDir = 0.6;
    P.setWind(Math.cos(windDir) * (0.6 + env.wind * 3.2), Math.sin(windDir) * (0.6 + env.wind * 3.2) * 0.5);

    // Cloud
    this.cloud.visible = d.gather > 0.01;

    this.updateFronts(ctx, d, sc);
    if (dt > 0) this.updateOverturning(ctx, d, sc);

    // Falling stones.
    this.updateStones(ctx, d, sc);

    // Hearth smoke on a living day; dust drifting over the ruins afterwards.
    if (dt > 0) {
      if (env.intact && env.daylight > 0.75 && d.phase === 'none' && this.opts.quality.level !== 'low') {
        this.smokeAcc += dt * this.smokeSources.length * 0.9;
        while (this.smokeAcc > 1) {
          this.smokeAcc -= 1;
          const s = this.smokeSources[Math.floor(this.rng() * this.smokeSources.length)];
          if (s) P.emit({ x: s.x, y: s.y, z: s.z, count: 1, spread: 0.2, vel: [0, 0.6, 0], velSpread: 0.15, life: [9, 14], size: [0.7, 7], color: SMOKE, kind: 1, thick: 0.6 });
        }
      }
      if (d.ruin > 0.6 && d.stones < 0.05) {
        this.driftAcc += dt * 2.2 * sc * (0.4 + d.dust);
        while (this.driftAcc > 1) {
          this.driftAcc -= 1;
          const [x, z] = randomTownPoint(this.rng, 34);
          P.emit({ x, y: this.ground(x, z, d.ruin) + 1.5, z, ground: this.ground(x, z, d.ruin) - 1, count: 1, spread: 6, vel: [0.8, 0.2, 0.3], velSpread: 0.4, life: [12, 18], size: [6, 26], color: DUST, kind: 0, thick: 0.32 });
        }
      }
    }
    P.flush();
  }

  /** Fronts of dust rolling outward: from the Cry, and from the land striking the ground. */
  private updateFronts(ctx: FrameContext, d: Readonly<DestructionState>, sc: number): void {
    const P = this.particles;
    const calm = ctx.reducedMotion ? 0.5 : 0.85;
    this.wave.visible = false;
    if (d.landedSince >= SLAM_SECONDS && d.landedSince < 9) {
      this.wave.visible = true;
      const since = d.landedSince - SLAM_SECONDS;
      this.waveU.uRadius.value = 150 + 540 * (1 - Math.exp(-since * 0.5));
      this.waveU.uAlpha.value = 0.55 * smoothstep(0.1, 0.8, since) * (1 - smoothstep(1, 7, since)) * calm;
      this.waveU.uHigh.value = 1.5;
    } else if (d.crySince >= 0 && d.crySince < 7) {
      this.wave.visible = true;
      this.waveU.uRadius.value = 30 + d.crySince * 240;
      this.waveU.uAlpha.value = (1 - smoothstep(0, 7, d.crySince)) * calm * 0.8;
      this.waveU.uHigh.value = 0.75;
    }
    if (ctx.dt <= 0) return;
    if (d.crySince < 0) this.crySpawned = false;
    else if (!this.crySpawned) {
      this.crySpawned = true;
      for (let i = 0; i < 26; i++) {
        const [ox, oz] = TOWN_OUTLINE[i % TOWN_OUTLINE.length];
        const x = ox * (0.95 + this.rng() * 0.3);
        const z = oz * (0.95 + this.rng() * 0.3);
        const a = Math.atan2(z, x);
        P.emit({ x, y: this.ground(x, z, 0) + 2, ground: this.ground(x, z, 0), z, count: Math.ceil(4 * sc), spread: 18, spreadY: 3, vel: [Math.cos(a) * 14, 3, Math.sin(a) * 14], velSpread: 3, life: [6, 10], size: [8, 26], color: DUST, kind: 0, thick: 0.7 });
      }
    }
    // The air it drives before it: dust is blown out from under it before it lands, and all along until it lies still.
    const { edge = [] } = this.plate ?? {};
    const near = d.pit > 0 && d.turn > 1.6 && d.landedSince < 0 ? 1 - smoothstep(16, 70, d.lift) : 0;
    const blast = d.landedSince >= 0 ? 1.6 * (1 - smoothstep(0.3, 1.6, d.landedSince)) : near;
    if (blast > 0 && edge.length) {
      this.blastAcc += ctx.dt * 230 * sc * blast;
      while (this.blastAcc > 1) {
        this.blastAcc -= 1;
        const [ex, ey, ez] = edge[Math.floor(this.rng() * edge.length)];
        const len = Math.hypot(ex, ez) || 1;
        const out = (22 + this.rng() * 42) * (0.4 + 0.6 * Math.min(1, blast));
        P.emit({ x: ex, y: ey + 1.5, z: ez, ground: ey - 1, count: 1, spread: 5, spreadY: 2, vel: [(ex / len) * out, 1.5 + this.rng() * 5, (ez / len) * out], velSpread: 3, life: [5, 10], size: [6, 34], color: this.rng() < 0.7 ? DUST : DARK_DUST, kind: 0, thick: 0.8 });
      }
    }
    // Every great piece that flies out draws dust after it, and raises more where it falls.
    if (d.landedSince > 0 && d.landedSince < 7) {
      const list = ejecta();
      const n = Math.round(70 * sc);
      for (let i = 0; i < n; i++) {
        const e = list[i];
        const f = d.landedSince - e.t0;
        if (f < 0 || f > e.rest || this.rng() > ctx.dt * 11) continue;
        ejectaAt(e, d.landedSince, this.v);
        const flying = f < e.flight;
        P.emit({ x: this.v.x, y: this.v.y, z: this.v.z, count: 1, spread: 0.4, vel: [0, flying ? 0 : 2.5, 0], velSpread: 1.2, life: [2.5, 5], size: [e.size * 0.9, e.size * (flying ? 3.4 : 5)], color: DARK_DUST, kind: 0, thick: flying ? 0.6 : 0.8 });
      }
    }
    if (d.landedSince < 0) this.crashSpawned = false;
    else if (!this.crashSpawned && d.landedSince >= SLAM_SECONDS && d.landedSince < 2.5) {
      this.crashSpawned = true;
      const n = Math.round(230 * sc);
      for (let i = 0; i < n && edge.length; i++) {
        // Driven out from under the land as it comes down, then billowing up.
        const [ex, ey, ez] = edge[Math.floor((i / n) * edge.length)];
        const len = Math.hypot(ex, ez) || 1;
        const out = 16 + this.rng() ** 2 * 74;
        P.emit({ x: ex, y: ey + 3, z: ez, ground: ey - 1, count: 3, spread: 14, spreadY: 8, vel: [(ex / len) * out, 6 + this.rng() ** 2 * 50, (ez / len) * out], velSpread: 8, life: [15, 28], size: [14, 80], color: this.rng() < 0.6 ? DUST : DARK_DUST, kind: 0 });
        if (this.rng() < 0.6) P.emit({ x: ex, y: ey + 2, z: ez, count: 2, spread: 6, vel: [(ex / len) * out * 0.6, 15 + this.rng() * 14, (ez / len) * out * 0.6], velSpread: 8, life: [3, 5.5], size: [1.2, 1], color: DEBRIS, kind: 2 });
      }
      for (let i = 0; i < 120 * sc; i++) {
        const [x, z] = randomTownPoint(this.rng, 6);
        P.emit({ x, y: this.ground(x, z, 0) + 12, z, ground: this.ground(x, z, 0), count: 2, spread: 14, spreadY: 14, vel: [0, 12 + this.rng() ** 1.5 * 52, 0], velSpread: 9, life: [16, 30], size: [16, 84], color: this.rng() < 0.5 ? DUST : DARK_DUST, kind: 0 });
      }
    }
  }

  /** Dust along the break, earth running off the torn land, and the pit smoking under it. */
  private updateOverturning(ctx: FrameContext, d: Readonly<DestructionState>, sc: number): void {
    if (d.overturn <= 0 || d.overturn >= 1 || !this.plate) return;
    const P = this.particles;
    const { edge, matrix } = this.plate;
    if (d.lift < 30 && d.landedSince < 0) {
      this.quakeAcc += ctx.dt * 95 * sc * Math.min(1, d.overturn * 14);
      while (this.quakeAcc > 1) {
        this.quakeAcc -= 1;
        const [x, y, z] = edge[Math.floor(this.rng() * edge.length)];
        const len = Math.hypot(x, z) || 1;
        P.emit({ x, y: y + 1, z, ground: y - 1, count: 1, spread: 4, spreadY: 2, vel: [(x / len) * 4, 3 + this.rng() * 5, (z / len) * 4], velSpread: 2, life: [6, 11], size: [5, 22], color: this.rng() < 0.6 ? DUST : DARK_DUST, kind: 0, thick: 0.8 });
        if (this.rng() < 0.4) P.emit({ x, y: y + 1, z, count: 2, spread: 2, vel: [0, 9, 0], velSpread: 5, life: [1.6, 2.6], size: [0.6, 0.5], color: DEBRIS, kind: 2 });
      }
    }
    const pour = Plate.pouring(d);
    if (pour <= 0) return;
    this.pourAcc += ctx.dt * 90 * sc * pour;
    while (this.pourAcc > 1) {
      this.pourAcc -= 1;
      const [x, y, z] = edge[Math.floor(this.rng() * edge.length)];
      const k = 1 - this.rng() ** 2 * 0.6;
      this.v.set(x * k, y - (k > 0.94 ? this.rng() * 13 : PLATE_KEEL * 0.8), z * k).applyMatrix4(matrix);
      const low = this.v.y < 40;
      P.emit({ x: this.v.x, y: this.v.y, z: this.v.z, count: 1, spread: 2, spreadY: 3, vel: [0, low ? -4 : -13, 0], velSpread: 1.6, life: [3, 5], size: [5, 24], color: this.rng() < 0.5 ? DUST : DARK_DUST, kind: 0, thick: 0.26 });
      P.emit({ x: this.v.x, y: this.v.y, z: this.v.z, count: 2, spread: 3, spreadY: 4, vel: [0, -4, 0], velSpread: 2.5, life: [2.5, 4.5], size: [0.9, 0.7], color: DEBRIS, kind: 2 });
      if (this.rng() < 0.3) {
        // What has fallen raises dust in the pit.
        const [px, pz] = randomTownPoint(this.rng, 0);
        const floor = plateDistance(px, pz) < -6 ? PIT_DEPTH - 3 : 0;
        P.emit({ x: px, y: this.ground(px, pz, 0) - floor, z: pz, count: 2, spread: 9, spreadY: 2, vel: [0, 3 + this.rng() * 4, 0], velSpread: 2.5, life: [7, 13], size: [8, 32], color: this.rng() < 0.5 ? DUST : DARK_DUST, kind: 0, thick: 0.55 });
      }
    }
  }

  private updateStones(ctx: FrameContext, d: Readonly<DestructionState>, sc: number): void {
    const dt = ctx.dt;
    const S = this.stones;
    if (dt > 0 && d.stones > 0.01) {
      const meanFall = 2.6;
      this.spawnAcc += (d.stones * S.length * dt) / meanFall;
      while (this.spawnAcc > 1) {
        this.spawnAcc -= 1;
        const s = S.find((x) => !x.active);
        if (!s) break;
        const [tx, tz] = randomTownPoint(this.rng, 45);
        const vy = -(105 + this.rng() * 45);
        const vx = -18 - this.rng() * 10;
        const vz = 8 + (this.rng() - 0.5) * 10;
        const ty = this.ground(tx, tz, d.ruin);
        const T = (360 + this.rng() * 60 - ty) / -vy;
        s.active = true;
        s.asked = s.heard = false;
        s.x = tx - vx * T;
        s.y = ty - vy * T;
        s.z = tz - vz * T;
        s.vx = vx;
        s.vy = vy;
        s.vz = vz;
        s.spin = this.rng() * 10;
        s.size = 0.35 + this.rng() * this.rng() * 1.1;
      }
    }
    let n = 0;
    for (const s of S) {
      if (!s.active) continue;
      if (dt > 0) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.z += s.vz * dt;
        s.spin += dt * 6;
        const g = this.ground(s.x, s.z, d.ruin);
        const left = (s.y - g) / -s.vy;
        if (!s.asked && left < INCOMING) {
          s.asked = true;
          s.heard = this.onIncoming?.(s.x + s.vx * left, s.z + s.vz * left, s.size, Math.max(0, left)) ?? false;
        }
        if (s.y <= g) {
          s.active = false;
          this.particles.emit({ x: s.x, y: g + 0.8, z: s.z, ground: g - 0.5, count: Math.max(1, Math.round(3 * sc)), spread: 2.5, spreadY: 1, vel: [-3, 5.5, 1.5], velSpread: 4, life: [3.5, 7], size: [3, 17], color: this.rng() < 0.5 ? DUST : DARK_DUST, kind: 0, thick: 0.62 });
          if (this.rng() < 0.35) this.particles.emit({ x: s.x, y: g + 0.5, z: s.z, count: Math.round(3 * sc) + 1, spread: 0.5, vel: [0, 6, 0], velSpread: 4, life: [1.2, 2.2], size: [0.35, 0.3], color: DEBRIS, kind: 2 });
          if (s.heard) this.onImpact?.(s.x, s.z, s.size);
          continue;
        }
      }
      this.e.set(s.spin, s.spin * 0.7, 0);
      this.q.setFromEuler(this.e);
      this.v.set(s.x, s.y, s.z);
      this.sv.setScalar(s.size);
      this.m.compose(this.v, this.q, this.sv);
      this.stoneMesh.setMatrixAt(n, this.m);
      this.m.makeScale(s.size, s.size, s.size).setPosition(s.x, s.y, s.z);
      this.trailMesh.setMatrixAt(n, this.m);
      this.trailAttr.setXYZW(n, s.vx, s.vy, s.vz, 16 + s.size * 22);
      n++;
    }
    for (let i = n; i < this.stoneMesh.count; i++) this.stoneMesh.setMatrixAt(i, this.zero);
    this.stoneMesh.count = n;
    this.trailMesh.count = n;
    this.stoneMesh.instanceMatrix.needsUpdate = true;
    this.trailMesh.instanceMatrix.needsUpdate = true;
    this.trailAttr.needsUpdate = true;
  }

  dispose(): void {
    this.particles.dispose();
    for (const m of [this.stoneMesh, this.trailMesh]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      m.dispose();
    }
    for (const m of [this.cloud, this.wave]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.object.removeFromParent();
  }
}

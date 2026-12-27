import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { clamp01, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import { COURT, cx } from '../layout';

const GLASS_SHADER = {
  name: 'GlassFloor',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uDeep: { value: new THREE.Color(0x1a4a52) },
    uGleam: { value: 0 },
    uGleamPos: { value: 0 },
    uReading: { value: 0 },
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;
    #include <common>
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 uDeep;
    uniform float uGleam;
    uniform float uGleamPos;
    uniform float uReading;
    uniform float uTime;
    varying vec4 vUv;
    varying vec3 vWorld;
    void main() {
      vec3 refl = texture2DProj(tDiffuse, vUv).rgb;
      vec3 v = normalize(cameraPosition - vWorld);
      float cosT = clamp(v.y, 0.0, 1.0);
      float fres = 0.06 + 0.94 * pow(1.0 - cosT, 4.0);
      // Polished and still: a deep, clear body that mirrors the hall like a pool.
      float r = mix(0.42, 1.0, fres);
      vec3 col = mix(uDeep, refl, r);
      float diag = vWorld.x * 0.8 + vWorld.z * 0.6;
      float g = exp(-pow((diag - uGleamPos) * 0.45, 2.0)) * uGleam;
      col += vec3(1.0, 0.97, 0.9) * g * (0.18 + 0.32 * fres);
      float alpha = mix(1.0, 0.28 + 0.72 * fres, uReading);
      gl_FragColor = vec4(col, alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

/**
 * The floor of the hall: "a hall, made smooth, of glass" (27:44). It is drawn
 * as a perfectly still, polished surface that mirrors the hall, so that — as
 * the verse says of the Queen — one could take it for a pool. Nothing more is
 * shown by default. The optional commentators' reading (water beneath the
 * glass, with fish) is labelled as an interpretation and is off unless chosen.
 */
export class GlassFloor {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly surface: THREE.Mesh;
  private readonly reflector: Reflector | null = null;
  private readonly uniforms: typeof GLASS_SHADER.uniforms | null = null;
  private readonly basin = new THREE.Group();
  private readonly waterU = { uTime: { value: 0 }, uOpacity: { value: 0 } };
  private readonly fish: THREE.InstancedMesh;
  private readonly fishData: Array<{ cx: number; cz: number; r: number; speed: number; phase: number; depth: number }> = [];
  private readonly dummy = new THREE.Object3D();
  private reading = 0;
  private readingTarget = 0;
  private gleamT = -1;
  private readonly bounds = COURT.glass;

  constructor(opts: { quality: QualityProfile; envMaterial: (m: THREE.MeshStandardMaterial) => void; viewport: () => { w: number; h: number } }) {
    this.object.name = 'GlassFloor';
    const g = COURT.glass;
    const w = g.x1 - g.x0;
    const d = g.z1 - g.z0;
    const geo = new THREE.PlaneGeometry(w, d);
    geo.rotateX(-Math.PI / 2);
    const centre = new THREE.Vector3(cx((g.x0 + g.x1) / 2), 0.016, (g.z0 + g.z1) / 2);
    if (opts.quality.reflections) {
      const vp = opts.viewport();
      const s = opts.quality.reflectionScale;
      // Reflector reflects about its local +z: build it as a vertical plane and lay it down.
      const plane = new THREE.PlaneGeometry(w, d);
      const r = new Reflector(plane, {
        clipBias: 0.003,
        textureWidth: Math.max(256, Math.round(vp.w * s)),
        textureHeight: Math.max(256, Math.round(vp.h * s)),
        shader: GLASS_SHADER,
        multisample: opts.quality.level === 'high' ? 4 : 0,
      });
      r.rotation.x = -Math.PI / 2;
      r.position.copy(centre);
      const mat = r.material as THREE.ShaderMaterial;
      mat.transparent = true;
      mat.depthWrite = true;
      r.renderOrder = 3;
      this.reflector = r;
      this.uniforms = mat.uniforms as unknown as typeof GLASS_SHADER.uniforms;
      this.surface = r;
      geo.dispose();
    } else {
      const mat = new THREE.MeshStandardMaterial({ color: 0x123c42, roughness: 0.03, metalness: 0.0, envMapIntensity: 1.6, transparent: true, opacity: 1 });
      mat.name = 'GlassFloorLow';
      opts.envMaterial(mat);
      this.surface = new THREE.Mesh(geo, mat);
      this.surface.position.copy(centre);
      this.surface.renderOrder = 3;
    }
    this.surface.userData.hotspot = 'glassHall';
    this.surface.receiveShadow = false;
    this.object.add(this.surface);
    this.pickables.push(this.surface);

    // ---- The commentators' reading: a shallow basin of water beneath the glass, with fish.
    const depth = 1.3;
    const basinMat = new THREE.MeshStandardMaterial({ color: 0x2c4a4a, roughness: 0.9 });
    const bottom = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), basinMat);
    bottom.position.set(centre.x, -depth, centre.z);
    this.basin.add(bottom);
    for (const [bw, bd, ox, oz] of [
      [w, 0.2, 0, -d / 2],
      [w, 0.2, 0, d / 2],
      [0.2, d, -w / 2, 0],
      [0.2, d, w / 2, 0],
    ]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(bw, depth, bd), basinMat);
      side.position.set(centre.x + ox, -depth / 2, centre.z + oz);
      this.basin.add(side);
    }
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms: this.waterU,
        vertexShader: /* glsl */ `
          varying vec2 vXZ;
          void main() {
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vXZ = wp.xz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOpacity;
          varying vec2 vXZ;
          void main() {
            vec2 p = vXZ * 0.35;
            float c = sin(p.x * 3.1 + uTime * 0.7) * sin(p.y * 2.7 - uTime * 0.6) + sin((p.x + p.y) * 2.2 + uTime * 0.9);
            float caustic = smoothstep(0.9, 1.9, c);
            vec3 col = mix(vec3(0.06, 0.32, 0.34), vec3(0.45, 0.8, 0.75), caustic * 0.6);
            gl_FragColor = vec4(col, 0.55 * uOpacity);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
      }),
    );
    water.position.set(centre.x, -0.32, centre.z);
    water.renderOrder = 2;
    this.basin.add(water);
    const fishGeo = new THREE.ConeGeometry(0.12, 0.6, 6);
    fishGeo.rotateX(Math.PI / 2);
    fishGeo.scale(0.55, 1, 1);
    this.fish = new THREE.InstancedMesh(fishGeo, new THREE.MeshStandardMaterial({ color: 0xd8873a, roughness: 0.6 }), 26);
    this.fish.frustumCulled = false;
    const rng = createRng(4444);
    for (let i = 0; i < this.fish.count; i++) {
      this.fishData.push({
        cx: centre.x + (rng() - 0.5) * w * 0.6,
        cz: centre.z + (rng() - 0.5) * d * 0.6,
        r: 2 + rng() * 9,
        speed: (0.15 + rng() * 0.25) * (rng() < 0.5 ? -1 : 1),
        phase: rng() * Math.PI * 2,
        depth: -0.6 - rng() * 0.5,
      });
    }
    this.basin.add(this.fish);
    this.basin.visible = false;
    this.object.add(this.basin);
  }

  /** Commentators' reading on/off (fades). */
  setReading(on: boolean, instant = false): void {
    this.readingTarget = on ? 1 : 0;
    if (instant) this.reading = this.readingTarget;
  }

  get readingOn(): boolean {
    return this.readingTarget > 0.5;
  }

  /** A slow highlight passes across the surface: it is solid and smooth. */
  gleam(): void {
    this.gleamT = 0;
  }

  update(ctx: FrameContext): void {
    const cam = ctx.camera.position;
    const g = this.bounds;
    const lx = cam.x - cx(0);
    const near = lx > g.x0 - 160 && lx < g.x1 + 120 && cam.z > g.z0 - 140 && cam.z < g.z1 + 140 && cam.y < 120;
    this.object.visible = near;
    if (!near) return;
    if (this.reading !== this.readingTarget) {
      const step = ctx.realDt / 1.5;
      this.reading = this.readingTarget > this.reading ? Math.min(1, this.reading + step) : Math.max(0, this.reading - step);
    }
    this.basin.visible = this.reading > 0.01;
    this.waterU.uTime.value = ctx.time;
    this.waterU.uOpacity.value = this.reading;
    let gleam = 0;
    let gleamPos = 0;
    if (this.gleamT >= 0) {
      this.gleamT += ctx.dt;
      const u = clamp01(this.gleamT / 4);
      gleam = smoothstep(0, 0.15, u) * (1 - smoothstep(0.75, 1, u));
      const a = cx(g.x1) * 0.8 + g.z1 * 0.6;
      const b = cx(g.x0) * 0.8 + g.z0 * 0.6;
      gleamPos = a + (b - a) * u;
      if (u >= 1) this.gleamT = -1;
    }
    if (this.uniforms) {
      this.uniforms.uReading.value = this.reading;
      this.uniforms.uGleam.value = gleam;
      this.uniforms.uGleamPos.value = gleamPos;
      this.uniforms.uTime.value = ctx.time;
    } else {
      const m = this.surface.material as THREE.MeshStandardMaterial;
      m.opacity = 1 - this.reading * 0.6;
      m.emissive.setRGB(gleam * 0.25, gleam * 0.24, gleam * 0.22);
    }
    if (this.basin.visible) {
      for (let i = 0; i < this.fishData.length; i++) {
        const f = this.fishData[i];
        const a = f.phase + ctx.time * f.speed;
        this.dummy.position.set(f.cx + Math.cos(a) * f.r, f.depth, f.cz + Math.sin(a) * f.r);
        this.dummy.rotation.set(0, -a + (f.speed > 0 ? 0 : Math.PI), 0);
        this.dummy.updateMatrix();
        this.fish.setMatrixAt(i, this.dummy.matrix);
      }
      this.fish.instanceMatrix.needsUpdate = true;
    }
  }

  /** Resizes the reflection target with the viewport. */
  setSize(w: number, h: number, scale: number): void {
    this.reflector?.getRenderTarget().setSize(Math.max(256, Math.round(w * scale)), Math.max(256, Math.round(h * scale)));
  }

  dispose(): void {
    this.reflector?.dispose();
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | undefined;
      if (mat && o !== this.reflector) mat.dispose();
    });
    this.object.removeFromParent();
  }
}

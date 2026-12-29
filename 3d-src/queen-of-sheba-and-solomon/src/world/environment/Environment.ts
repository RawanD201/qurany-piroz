import * as THREE from 'three';
import type { FrameContext, LocationId, QualityProfile } from '../../core/types';
import { sampleGrid } from '../heightGrid';
import { locationAt, originX } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { Sky } from './Sky';
import { Terrain } from './Terrain';
import { TimeOfDay } from './TimeOfDay';
import { fitShadowOffset } from '../../gfx/shadowOffset';

export interface EnvironmentOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  detail: THREE.Texture;
}

/**
 * Sky, sun, fog and the ground of both places, plus a small reflection
 * environment (generated from the current sky colours) for polished stone,
 * gold and glass. Only the place the camera is in is drawn.
 */
export class Environment {
  readonly object = new THREE.Group();
  readonly sky: Sky;
  readonly timeOfDay: TimeOfDay;
  readonly terrains: Record<LocationId, Terrain>;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly envScene = new THREE.Scene();
  private readonly envUniforms = {
    uZenith: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  };
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private envVersion = -1;
  private readonly envMaterials = new Set<THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial>();
  private shadowsOn = true;
  private quality: QualityProfile;

  constructor(opts: EnvironmentOptions) {
    this.renderer = opts.renderer;
    this.quality = opts.quality;
    this.object.name = 'Environment';
    this.sky = new Sky(opts.shared.uTime);
    this.timeOfDay = new TimeOfDay(opts.shared, this.sky, opts.renderer);
    opts.scene.fog = this.timeOfDay.fog;
    const key = this.timeOfDay.keyLight;
    key.castShadow = opts.quality.shadows;
    key.shadow.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
    const cam = key.shadow.camera;
    cam.near = 1;
    cam.far = 900;
    this.object.add(this.sky.mesh, this.timeOfDay.hemi, this.timeOfDay.ambient, key, key.target);
    this.terrains = {
      sheba: new Terrain({ location: 'sheba', quality: opts.quality, detail: opts.detail }),
      court: new Terrain({ location: 'court', quality: opts.quality, detail: opts.detail }),
    };
    this.object.add(this.terrains.sheba.mesh, this.terrains.court.mesh);

    this.pmrem = new THREE.PMREMGenerator(opts.renderer);
    const envMat = new THREE.ShaderMaterial({
      uniforms: this.envUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        uniform vec3 uSun;
        uniform vec3 uSunDir;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          vec3 sky = mix(uHorizon, uZenith, pow(clamp(d.y, 0.0, 1.0), 0.45));
          vec3 ground = mix(uHorizon * 0.55, uGround * 0.7, clamp(-d.y * 3.0, 0.0, 1.0));
          vec3 col = d.y >= 0.0 ? sky : ground;
          float s = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSun * (pow(s, 400.0) * 12.0 + pow(s, 12.0) * 0.35);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), envMat));
  }

  /** Walkable-independent ground height of the drawn terrain (world coordinates). */
  terrainHeight(x: number, z: number): number {
    const loc = locationAt(x);
    return sampleGrid(this.terrains[loc].grid, x - originX(loc), z);
  }

  /** Materials that should reflect the environment (refreshed as the light changes). */
  registerReflective(m: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial): void {
    this.envMaterials.add(m);
    if (this.envTarget) {
      m.envMap = this.envTarget.texture;
      m.needsUpdate = true;
    }
  }

  setShadowsEnabled(on: boolean): void {
    this.shadowsOn = on;
    const key = this.timeOfDay.keyLight;
    key.castShadow = on && this.quality.shadows;
    this.renderer.shadowMap.enabled = key.castShadow;
    this.renderer.shadowMap.needsUpdate = true;
  }

  setQuality(q: QualityProfile): void {
    this.quality = q;
    this.setShadowsEnabled(this.shadowsOn && q.shadows);
  }

  /** Centres the sun's shadow frustum on `center` with the given radius. */
  setShadowFocus(center: THREE.Vector3, radius: number): void {
    const key = this.timeOfDay.keyLight;
    const dir = this.timeOfDay.keyDir;
    // Snap to texels to avoid shimmering edges.
    const texel = (radius * 2) / key.shadow.mapSize.x;
    const fx = Math.round(center.x / texel) * texel;
    const fz = Math.round(center.z / texel) * texel;
    key.target.position.set(fx, center.y, fz);
    key.position.set(fx + dir.x * 400, center.y + Math.max(0.15, dir.y) * 400, fz + dir.z * 400);
    const cam = key.shadow.camera;
    if (cam.right !== radius) {
      cam.left = -radius;
      cam.right = radius;
      cam.top = radius;
      cam.bottom = -radius;
      cam.updateProjectionMatrix();
    }
    fitShadowOffset(key.shadow);
    key.target.updateMatrixWorld();
  }

  private refreshEnvironment(): void {
    const c = this.timeOfDay.colors;
    this.envUniforms.uZenith.value.copy(c.zenith);
    this.envUniforms.uHorizon.value.copy(c.horizon);
    this.envUniforms.uGround.value.copy(c.ground);
    this.envUniforms.uSun.value.copy(c.sun).multiplyScalar(Math.max(0, this.timeOfDay.sunDir.y > -0.05 ? 1 : 0.2));
    this.envUniforms.uSunDir.value.copy(this.timeOfDay.sunDir);
    const prev = this.envTarget;
    this.envTarget = this.pmrem.fromScene(this.envScene, 0, 0.1, 100);
    for (const m of this.envMaterials) {
      m.envMap = this.envTarget.texture;
      if (!prev) m.needsUpdate = true;
    }
    prev?.dispose();
  }

  update(ctx: FrameContext): void {
    this.sky.update(ctx.camera);
    this.timeOfDay.update(ctx.realDt > 0 && ctx.dt === 0 ? 0 : ctx.dt);
    if (this.timeOfDay.version !== this.envVersion) {
      this.envVersion = this.timeOfDay.version;
      this.refreshEnvironment();
    }
    const here = locationAt(ctx.camera.position.x);
    this.terrains.sheba.mesh.visible = here === 'sheba';
    this.terrains.court.mesh.visible = here === 'court';
  }

  dispose(): void {
    this.terrains.sheba.dispose();
    this.terrains.court.dispose();
    this.sky.dispose();
    this.envTarget?.dispose();
    this.pmrem.dispose();
    this.envScene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose();
    });
    this.timeOfDay.keyLight.dispose();
    this.timeOfDay.hemi.dispose();
    this.timeOfDay.ambient.dispose();
    this.object.removeFromParent();
  }
}

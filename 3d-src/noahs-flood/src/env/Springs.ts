/**
 * Water gushing from the ground at SPRINGS (world/layout.ts), intensity from
 * env.springs. Quran 54:12 says the earth was made to gush forth springs; the
 * "oven" of 11:40 is depicted as ground springs (labelled as interpretation).
 */
import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector2,
  Vector3,
} from 'three';
import type { EnvState, FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32 } from '../core/math';
import { OBJECT_AVAILABILITY } from '../content/objects';
import { SPRINGS } from '../world/layout';
import { terrainHeight } from '../world/terrainHeight';

export interface SpringsOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const COLUMN_VERT = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
varying float vY;
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vec3 p = position;
  float t = uv.y;
  // Churning wobble that grows toward the top of the gush.
  float a = uv.x * 6.2831853;
  float w = sin(a * 3.0 + uTime * 9.0 + t * 7.0) * 0.12 + sin(a * 5.0 - uTime * 6.0) * 0.06;
  p.xz *= 1.0 + w * t;
  p.y += sin(a * 2.0 + uTime * 5.0) * 0.12 * t;
  vY = t;
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const COLUMN_FRAG = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyZenith;
uniform float uLightning;
varying vec2 vUv;
varying float vY;
#include <fog_pars_fragment>
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
void main() {
  // Streaks of water rushing upward, breaking into foam near the top.
  float streak = vn(vec2(vUv.x * 28.0, vUv.y * 2.5 - uTime * 7.0)) * 0.65 + vn(vec2(vUv.x * 60.0, vUv.y * 6.0 - uTime * 11.0)) * 0.35;
  float foam = smoothstep(0.45, 1.0, vY) * vn(vec2(vUv.x * 14.0, uTime * 3.0));
  float a = smoothstep(0.35, 0.8, streak + foam * 0.5);
  a *= smoothstep(0.0, 0.08, vY) * (1.0 - smoothstep(0.75, 1.0, vY));
  vec3 water = vec3(0.3, 0.27, 0.21);
  vec3 white = vec3(0.8, 0.8, 0.76);
  vec3 light = uSkyHorizon * 0.9 + uSkyZenith * 0.35 + 0.05;
  vec3 col = mix(water, white, clamp(streak * 0.55 + foam * 0.9, 0.0, 1.0)) * light * (1.0 + uLightning);
  gl_FragColor = vec4(col, a * 0.72 * uIntensity);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const FOAM_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uSkyHorizon;
uniform float uIntensity;
varying vec2 vUv;
#include <fog_pars_fragment>
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y); }
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c) * 2.0;
  float ang = atan(c.y, c.x);
  float n = vn(vec2(ang * 3.0, r * 6.0 - uTime * 2.5)) * 0.6 + vn(vec2(ang * 7.0, r * 12.0 - uTime * 4.0)) * 0.4;
  float a = (1.0 - smoothstep(0.35, 1.0, r)) * smoothstep(0.3, 0.75, n + (1.0 - r) * 0.3);
  gl_FragColor = vec4(vec3(0.72, 0.7, 0.62) * (uSkyHorizon + 0.06), a * 0.6 * uIntensity);
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const FOAM_VERT = /* glsl */ `
varying vec2 vUv;
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const DROP_VERT = /* glsl */ `
uniform float uTime;
uniform float uIntensity;
uniform float uHeight;
uniform float uPixel;
attribute vec3 aSeed;
varying float vAlpha;
#include <fog_pars_vertex>
void main() {
  float life = 1.4;
  float t = mod(uTime * (0.8 + aSeed.z * 0.4) + aSeed.z * life, life) / life;
  float ang = aSeed.x * 6.2831853;
  float speed = 1.5 + aSeed.y * 3.5;
  vec3 p = vec3(cos(ang) * speed * t, uHeight * (0.6 + aSeed.y * 0.6) * (4.0 * t * (1.0 - t)) , sin(ang) * speed * t);
  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = uPixel * (0.1 + aSeed.y * 0.26) * (0.7 + t) / max(1.0, -mvPosition.z);
  vAlpha = uIntensity * (1.0 - t) * smoothstep(0.0, 0.1, t);
  #include <fog_vertex>
}
`;

const DROP_FRAG = /* glsl */ `
uniform vec3 uSkyHorizon;
varying float vAlpha;
#include <fog_pars_fragment>
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uSkyHorizon * 1.1 + 0.08, vAlpha * 0.5 * smoothstep(0.5, 0.1, d));
  #include <fog_fragment>
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

interface Spring {
  x: number;
  z: number;
  ground: number;
  group: Group;
  column: Mesh;
  colMat: ShaderMaterial;
  drops: Points;
  dropMat: ShaderMaterial;
  ring: Mesh;
}

export class Springs implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];

  private readonly springs: Spring[] = [];
  private readonly colGeo: LatheGeometry;
  private readonly dropGeo: BufferGeometry;
  private readonly ringGeo: PlaneGeometry;
  private readonly ringMat: ShaderMaterial;
  private readonly proxyGeo: CylinderGeometry;
  private readonly proxyMat = new MeshBasicMaterial();
  private readonly camPos = new Vector3();
  /** Device pixels covered by one metre at one metre's distance. */
  private readonly pixel = { value: 600 };
  private readonly size = new Vector2();

  constructor(opts: SpringsOptions) {
    this.object.name = 'springs';
    const u = opts.uniforms;
    // Flared gush: narrow at the ground, spreading as it rises.
    const prof: Vector2[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      prof.push(new Vector2(0.28 + 0.25 * t + 0.75 * Math.pow(t, 3), t));
    }
    this.colGeo = new LatheGeometry(prof, 18);
    this.ringGeo = new PlaneGeometry(7, 7, 1, 1);
    this.ringGeo.rotateX(-Math.PI / 2);
    this.ringMat = new ShaderMaterial({
      vertexShader: FOAM_VERT,
      fragmentShader: FOAM_FRAG,
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uIntensity: { value: 0 } }]),
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    this.ringMat.uniforms.uTime = u.uTime;
    this.ringMat.uniforms.uSkyHorizon = u.uSkyHorizon;
    this.proxyGeo = new CylinderGeometry(3.5, 3.5, 8, 8, 1, true);
    this.proxyGeo.translate(0, 3, 0);

    const dropCount = opts.quality.level === 'low' ? 60 : 220;
    this.dropGeo = new BufferGeometry();
    const seeds = new Float32Array(dropCount * 3);
    const rand = mulberry32(555);
    for (let i = 0; i < seeds.length; i++) seeds[i] = rand();
    this.dropGeo.setAttribute('position', new BufferAttribute(new Float32Array(dropCount * 3), 3));
    this.dropGeo.setAttribute('aSeed', new BufferAttribute(seeds, 3));
    this.dropGeo.boundingSphere = null;

    const proxies: Mesh[] = [];
    for (const [x, z] of SPRINGS) {
      const ground = terrainHeight(x, z);
      const group = new Group();
      group.position.set(x, ground, z);

      const colMat = new ShaderMaterial({
        vertexShader: COLUMN_VERT,
        fragmentShader: COLUMN_FRAG,
        uniforms: UniformsUtils.merge([UniformsLib.fog, { uIntensity: { value: 0 } }]),
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        fog: true,
      });
      colMat.uniforms.uTime = u.uTime;
      colMat.uniforms.uSkyHorizon = u.uSkyHorizon;
      colMat.uniforms.uSkyZenith = u.uSkyZenith;
      colMat.uniforms.uLightning = u.uLightning;
      const column = new Mesh(this.colGeo, colMat);

      const dropMat = new ShaderMaterial({
        vertexShader: DROP_VERT,
        fragmentShader: DROP_FRAG,
        uniforms: UniformsUtils.merge([UniformsLib.fog, { uIntensity: { value: 0 }, uHeight: { value: 3 } }]),
        transparent: true,
        depthWrite: false,
        fog: true,
      });
      dropMat.uniforms.uTime = u.uTime;
      dropMat.uniforms.uSkyHorizon = u.uSkyHorizon;
      dropMat.uniforms.uPixel = this.pixel;
      const drops = new Points(this.dropGeo, dropMat);
      drops.frustumCulled = false;
      drops.onBeforeRender = (renderer, _scene, camera) => {
        this.pixel.value = renderer.getDrawingBufferSize(this.size).y * 0.5 * camera.projectionMatrix.elements[5];
      };

      const ring = new Mesh(this.ringGeo, this.ringMat);
      ring.position.y = 0.08;

      const proxy = new Mesh(this.proxyGeo, this.proxyMat);
      proxy.visible = false;
      proxy.position.set(x, ground, z);
      proxies.push(proxy);

      group.add(column, drops, ring);
      group.visible = false;
      this.object.add(group, proxy);
      this.springs.push({ x, z, ground, group, column, colMat, drops, dropMat, ring });
    }

    const camPos = this.camPos;
    const springs = this.springs;
    this.interactables.push({
      id: 'springs',
      targets: proxies,
      maxDistance: 220,
      isAvailable: OBJECT_AVAILABILITY.springs,
      anchor(out: Vector3, env: Readonly<EnvState>): boolean {
        let best: Spring | null = null;
        let bestD = Infinity;
        for (const s of springs) {
          const d = Math.hypot(s.x - camPos.x, s.z - camPos.z);
          if (d < bestD) {
            bestD = d;
            best = s;
          }
        }
        if (!best) return false;
        out.set(best.x, Math.max(best.ground, env.waterLevel) + 4 + 3 * env.springs, best.z);
        return true;
      },
    });
  }

  update(ctx: FrameContext): void {
    this.camPos.copy(ctx.camera.position);
    const s = ctx.env.springs;
    const water = ctx.env.waterLevel;
    let anyVisible = false;
    for (const sp of this.springs) {
      const depth = water - sp.ground;
      // Gushing is visible until the spring is deep under the flood.
      const submerge = 1 - Math.min(1, Math.max(0, depth - 0.5) / 4);
      const intensity = s * submerge;
      const visible = intensity > 0.01;
      sp.group.visible = visible;
      if (!visible) continue;
      anyVisible = true;
      const baseY = Math.max(sp.ground, water) - sp.ground;
      const height = (1.2 + 4.2 * intensity) * (0.9 + Math.sin(ctx.time * 3.1 + sp.x) * 0.1);
      sp.column.position.y = baseY - 0.2;
      sp.column.scale.set(0.8 + intensity * 0.7, height, 0.8 + intensity * 0.7);
      sp.colMat.uniforms.uIntensity.value = Math.min(1, intensity * 1.3);
      sp.drops.position.y = baseY;
      sp.dropMat.uniforms.uIntensity.value = intensity;
      sp.dropMat.uniforms.uHeight.value = height;
      sp.ring.position.y = baseY + 0.06;
      sp.ring.scale.setScalar(0.5 + intensity * 0.8);
    }
    this.ringMat.uniforms.uIntensity.value = anyVisible ? Math.min(1, s * 1.2) : 0;
  }

  dispose(): void {
    for (const sp of this.springs) {
      sp.colMat.dispose();
      sp.dropMat.dispose();
    }
    this.colGeo.dispose();
    this.dropGeo.dispose();
    this.ringGeo.dispose();
    this.ringMat.dispose();
    this.proxyGeo.dispose();
    this.proxyMat.dispose();
    this.object.clear();
  }
}

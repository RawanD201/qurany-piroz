/**
 * Picking of inspectable objects and their hotspot markers.
 *
 *   - focusCenter(): what the middle of the view points at.
 *   - pickAt(): what is under a tap/click.
 * Registered interactables are raycast (respecting maxDistance and availability);
 * terrain occludes via heightfield ray marching; nearest hit wins. When nothing
 * registered is hit and the view points at the open sky, the sky itself is
 * inspectable while it rains ('rain') or while the symbolic light of the
 * promised help is shown ('support').
 *
 * Markers: small screen-facing rings with constant on-screen size, brighter for
 * the current chapter's focus objects; gentle pulse unless reduced motion.
 */
import {
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  NormalBlending,
  PlaneGeometry,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
  type Intersection,
  type Object3D,
  type PerspectiveCamera,
} from 'three';
import type { EnvState, FrameContext, Interactable, ObjectId } from '../core/types';
import { OBJECT_AVAILABILITY } from '../content/objects';
import { terrainHeight } from '../world/terrainHeight';

export interface InteractionsOptions {
  camera: PerspectiveCamera;
}

export interface FocusInfo {
  id: ObjectId;
  distance: number;
}

const MAX_MARKERS = 32;

const MARKER_VERT = /* glsl */ `
attribute float aAlpha;
attribute float aScale;
uniform float uTime;
uniform float uPulse;
varying vec2 vUv;
varying float vAlpha;
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec4 mv = viewMatrix * vec4(center, 1.0);
  float dist = max(-mv.z, 0.1);
  float pulse = 1.0 + uPulse * 0.08 * sin(uTime * 2.4 + center.x * 0.1);
  float size = dist * 0.032 * aScale * pulse;
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vAlpha = aAlpha;
}
`;

const MARKER_FRAG = /* glsl */ `
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = length(vUv) * 2.0;
  float ring = smoothstep(0.52, 0.58, r) * (1.0 - smoothstep(0.66, 0.72, r));
  float outline = smoothstep(0.46, 0.52, r) * (1.0 - smoothstep(0.72, 0.8, r));
  float diamond = 1.0 - smoothstep(0.17, 0.21, abs(vUv.x * 2.0) + abs(vUv.y * 2.0));
  float glow = exp(-r * 4.0) * 0.25;
  vec3 warm = vec3(1.0, 0.87, 0.58);
  float a = max(max(ring, diamond), glow);
  vec3 col = mix(vec3(0.05, 0.04, 0.03), warm, clamp((ring + diamond + glow) / max(a, 1e-3), 0.0, 1.0));
  float alpha = max(a, outline * 0.45) * vAlpha;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
}
`;

export class Interactions {
  /** Hotspot markers; added to the scene by the app. */
  readonly object = new Group();

  private readonly camera: PerspectiveCamera;
  private readonly items: Interactable[] = [];
  private readonly raycaster = new Raycaster();
  private readonly ndc = new Vector2();
  private readonly hits: Intersection[] = [];
  private readonly markers: InstancedMesh;
  private readonly markerMat: ShaderMaterial;
  private readonly markerGeo: PlaneGeometry;
  private readonly alpha: InstancedBufferAttribute;
  private readonly scale: InstancedBufferAttribute;
  private readonly anchor = new Vector3();
  private readonly m4 = new Matrix4();
  private readonly fades = new Float32Array(128);
  private readonly result: FocusInfo = { id: 'valley', distance: 0 };

  constructor(opts: InteractionsOptions) {
    this.object.name = 'interactions';
    this.camera = opts.camera;
    this.markerGeo = new PlaneGeometry(1, 1);
    this.alpha = new InstancedBufferAttribute(new Float32Array(MAX_MARKERS), 1);
    this.scale = new InstancedBufferAttribute(new Float32Array(MAX_MARKERS).fill(1), 1);
    this.alpha.setUsage(DynamicDrawUsage);
    this.scale.setUsage(DynamicDrawUsage);
    this.markerGeo.setAttribute('aAlpha', this.alpha);
    this.markerGeo.setAttribute('aScale', this.scale);
    this.markerMat = new ShaderMaterial({
      vertexShader: MARKER_VERT,
      fragmentShader: MARKER_FRAG,
      uniforms: { uTime: { value: 0 }, uPulse: { value: 1 } },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      toneMapped: false,
      // Normal blending (with a dark outline) stays readable on bright skies and in storms.
      blending: NormalBlending,
    });
    this.markers = new InstancedMesh(this.markerGeo, this.markerMat, MAX_MARKERS);
    this.markers.instanceMatrix.setUsage(DynamicDrawUsage);
    this.markers.frustumCulled = false;
    this.markers.renderOrder = 20;
    this.markers.count = 0;
    this.object.add(this.markers);
  }

  register(items: readonly Interactable[]): void {
    this.items.push(...items);
  }

  /** What the middle of the view points at (during mouse look and on touch screens), or null. */
  focusCenter(env: Readonly<EnvState>): FocusInfo | null {
    return this.cast(0, 0, env);
  }

  /** What is under the given normalised device coordinates, or null. */
  pickAt(ndcX: number, ndcY: number, env: Readonly<EnvState>): ObjectId | null {
    return this.cast(ndcX, ndcY, env)?.id ?? null;
  }

  private cast(nx: number, ny: number, env: Readonly<EnvState>): FocusInfo | null {
    this.ndc.set(nx, ny);
    this.camera.updateMatrixWorld();
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const ray = this.raycaster.ray;

    let bestId: ObjectId | null = null;
    let bestD = Infinity;
    for (const it of this.items) {
      if (!it.isAvailable(env)) continue;
      this.raycaster.far = it.maxDistance;
      this.hits.length = 0;
      this.raycaster.intersectObjects(it.targets as Object3D[], false, this.hits);
      const h = this.hits[0];
      if (h && h.distance < bestD) {
        bestD = h.distance;
        bestId = it.id;
      }
    }
    this.raycaster.far = Infinity;

    // Terrain occludes whatever is behind it.
    const limit = bestId ? bestD : 2500;
    const tTerrain = this.terrainHit(limit);
    if (bestId && tTerrain < bestD - 1) {
      bestId = null;
      bestD = Infinity;
    }

    if (!bestId && ray.direction.y > 0.12 && tTerrain >= limit) {
      if (OBJECT_AVAILABILITY.support(env)) bestId = 'support';
      else if (OBJECT_AVAILABILITY.rain(env)) bestId = 'rain';
      bestD = 0;
    }
    if (!bestId) return null;
    this.result.id = bestId;
    this.result.distance = bestD;
    return this.result;
  }

  /** Distance along the current ray to the terrain, or `limit` if none. */
  private terrainHit(limit: number): number {
    const o = this.raycaster.ray.origin;
    const d = this.raycaster.ray.direction;
    let t = 0.5;
    while (t < limit) {
      const x = o.x + d.x * t;
      const y = o.y + d.y * t;
      const z = o.z + d.z * t;
      if (y < terrainHeight(x, z)) return t;
      t += Math.min(8, 0.6 + t * 0.03);
    }
    return limit;
  }

  /**
   * Animate markers. `showMarkers` reflects the user setting and mode;
   * `emphasis` lists objects relevant to the current chapter (draw these more prominently).
   */
  update(ctx: FrameContext, showMarkers: boolean, emphasis: readonly ObjectId[]): void {
    this.markerMat.uniforms.uTime.value = ctx.time;
    this.markerMat.uniforms.uPulse.value = ctx.reducedMotion ? 0 : 1;
    const cam = ctx.camera.position;
    let n = 0;
    for (let i = 0; i < this.items.length && n < MAX_MARKERS; i++) {
      const it = this.items[i];
      let target = 0;
      let visible = false;
      if (showMarkers && it.anchor && it.isAvailable(ctx.env) && it.anchor(this.anchor, ctx.env)) {
        const d = this.anchor.distanceTo(cam);
        const near = Math.min(1, Math.max(0, (d - 3) / 4));
        const far = 1 - Math.min(1, Math.max(0, (d - it.maxDistance * 0.75) / (it.maxDistance * 0.25)));
        const emph = emphasis.includes(it.id);
        target = near * far * (emph ? 0.95 : 0.5);
        visible = true;
        this.scale.setX(n, emph ? 1.15 : 0.85);
      }
      // Smooth fade per marker slot (slots are stable because items are fixed).
      const f = this.fades[i] + (target - this.fades[i]) * Math.min(1, ctx.dt * 4);
      this.fades[i] = ctx.dt > 0 ? f : target;
      if (!visible || this.fades[i] < 0.01) continue;
      this.m4.makeTranslation(this.anchor.x, this.anchor.y, this.anchor.z);
      this.markers.setMatrixAt(n, this.m4);
      this.alpha.setX(n, this.fades[i]);
      n++;
    }
    this.markers.count = n;
    this.markers.instanceMatrix.needsUpdate = true;
    this.alpha.needsUpdate = true;
    this.scale.needsUpdate = true;
  }

  dispose(): void {
    this.markerGeo.dispose();
    this.markerMat.dispose();
    this.object.clear();
  }
}

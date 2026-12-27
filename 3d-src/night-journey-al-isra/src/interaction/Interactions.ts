/**
 * Picking of inspectable places and their hotspot markers.
 *
 *   - focusAt(): what one points at, with the mouse or the middle of the view.
 *   - pickAt(): what is under a tap or click.
 * Registered interactables are raycast (respecting maxDistance and availability);
 * the ground occludes by heightfield ray marching; nearest hit wins. When no
 * registered object is hit, the ground itself answers by region (Makkah, the
 * country on the way, Jerusalem, the Mount of Olives, the platform), and the
 * open sky answers as the night sky — or as the ascension above Jerusalem while
 * the light rises.
 *
 * Markers: small screen-facing rings with constant on-screen size, brighter for
 * the current chapter's focus places; a gentle pulse unless reduced motion.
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
import type { FrameContext, Interactable, ObjectId } from '../core/types';
import { terrainHeight } from '../world/terrainHeight';
import { JERUSALEM, OVERLOOK, SANCTUARY_RADIUS, platformDistance, worldToPlatform } from '../world/layout';

export interface InteractionsOptions {
  camera: PerspectiveCamera;
}

export interface FocusInfo {
  id: ObjectId;
  distance: number;
}

/** Which place the ground at (x, z) belongs to. */
export function regionAt(x: number, z: number): ObjectId {
  const rm = Math.hypot(x, z);
  if (rm < SANCTUARY_RADIUS) return 'sanctuary';
  if (rm < 1500) return 'makkah';
  const rj = Math.hypot(x - JERUSALEM.x, z - JERUSALEM.z);
  if (rj < 2200) {
    const [u, v] = worldToPlatform(x, z);
    if (platformDistance(u, v) < 7) return 'aqsa';
    if (u > 300) return 'olives';
    return 'jerusalem';
  }
  if (Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z) < 2500) return 'desert';
  return 'desert';
}

const MAX_MARKERS = 24;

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
  float pulse = 1.0 + uPulse * 0.08 * sin(uTime * 2.2 + center.x * 0.1);
  float size = dist * 0.03 * aScale * pulse;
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
  float dot2 = 1.0 - smoothstep(0.12, 0.17, r);
  float glow = exp(-r * 4.0) * 0.22;
  vec3 warm = vec3(1.0, 0.9, 0.66);
  float a = max(max(ring, dot2), glow);
  vec3 col = mix(vec3(0.02, 0.03, 0.06), warm, clamp((ring + dot2 + glow) / max(a, 1e-3), 0.0, 1.0));
  float alpha = max(a, outline * 0.45) * vAlpha;
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col, alpha);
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
  private readonly fades = new Float32Array(64);
  private readonly result: FocusInfo = { id: 'kaaba', distance: 0 };
  private readonly hitPoint = new Vector3();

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

  /** What the screen centre is pointing at, or null. */
  focusAt(ndcX: number, ndcY: number, ctx: Readonly<FrameContext>): FocusInfo | null {
    return this.cast(ndcX, ndcY, ctx, false);
  }

  /** What is under the given normalised device coordinates, or null. */
  pickAt(ndcX: number, ndcY: number, ctx: Readonly<FrameContext>): ObjectId | null {
    return this.cast(ndcX, ndcY, ctx, true)?.id ?? null;
  }

  private cast(nx: number, ny: number, ctx: Readonly<FrameContext>, allowRegions: boolean): FocusInfo | null {
    this.ndc.set(nx, ny);
    this.camera.updateMatrixWorld();
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const ray = this.raycaster.ray;

    let bestId: ObjectId | null = null;
    let bestD = Infinity;
    for (const it of this.items) {
      if (!it.targets.length || !it.isAvailable(ctx)) continue;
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

    // The ground occludes whatever is behind it.
    const limit = bestId ? bestD : 6000;
    const tGround = this.groundHit(limit);
    if (bestId && tGround < bestD - 1) {
      bestId = null;
      bestD = Infinity;
    }

    if (!bestId && tGround < limit) {
      // Inspecting the ground by region: on a tap anywhere, but while
      // pointing only nearby (so the prompt does not follow every glance).
      if (allowRegions || tGround < 140) {
        this.hitPoint.copy(ray.origin).addScaledVector(ray.direction, tGround);
        bestId = regionAt(this.hitPoint.x, this.hitPoint.z);
        bestD = tGround;
      }
    } else if (!bestId && ray.direction.y > 0.12) {
      const cam = this.camera.position;
      const nearJerusalem = Math.hypot(cam.x - JERUSALEM.x, cam.z - JERUSALEM.z) < 3000;
      bestId = nearJerusalem && ctx.env.ascend > 0.04 && ctx.env.ascend < 0.999 ? 'ascension' : 'night-sky';
      bestD = 0;
    }
    if (!bestId) return null;
    this.result.id = bestId;
    this.result.distance = bestD;
    return this.result;
  }

  /** Distance along the current ray to the ground, or `limit` if none. */
  private groundHit(limit: number): number {
    const o = this.raycaster.ray.origin;
    const d = this.raycaster.ray.direction;
    let t = 0.5;
    let prev = 0;
    while (t < limit) {
      const x = o.x + d.x * t;
      const y = o.y + d.y * t;
      const z = o.z + d.z * t;
      if (y < terrainHeight(x, z)) {
        // Refine between the last two samples.
        let lo = prev;
        let hi = t;
        for (let k = 0; k < 6; k++) {
          const mid = (lo + hi) / 2;
          if (o.y + d.y * mid < terrainHeight(o.x + d.x * mid, o.z + d.z * mid)) hi = mid;
          else lo = mid;
        }
        return hi;
      }
      prev = t;
      t += Math.min(25, 0.6 + t * 0.025);
    }
    return limit;
  }

  /**
   * Animate markers. `showMarkers` reflects the setting and mode; `emphasis`
   * lists places relevant to the current chapter (drawn more prominently).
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
      if (showMarkers && it.anchor && it.isAvailable(ctx) && it.anchor(this.anchor, ctx)) {
        const d = this.anchor.distanceTo(cam);
        const near = Math.min(1, Math.max(0, (d - 4) / 6));
        const far = 1 - Math.min(1, Math.max(0, (d - it.maxDistance * 0.75) / (it.maxDistance * 0.25)));
        const emph = emphasis.includes(it.id);
        target = near * far * (emph ? 0.95 : 0.5);
        visible = target > 0;
        this.scale.setX(n, emph ? 1.15 : 0.85);
      }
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

import * as THREE from 'three';
import type { IHotspotMarkers } from '../core/modules';
import type { FrameContext, HotspotDefinition, HotspotId } from '../core/types';

export interface HotspotMarkersOptions {
  time: THREE.IUniform<number>;
  defs: readonly HotspotDefinition[];
  /** World position of a marker this frame (its anchor plus offset). */
  position: (def: HotspotDefinition, out: THREE.Vector3) => THREE.Vector3;
  /** Whether a marker may be shown now (world, inside / outside the fish, anchor visible). */
  allowed: (def: HotspotDefinition) => boolean;
}

interface Marker {
  def: HotspotDefinition;
  sprite: THREE.Mesh;
  hit: THREE.Mesh;
  uniforms: { uHighlight: THREE.IUniform<number>; uOpacity: THREE.IUniform<number>; uTime: THREE.IUniform<number> };
  opacity: number;
}

/**
 * Floating markers for interactive objects. They keep a constant on-screen
 * size, face the camera, follow moving objects (the ship, the fish, the
 * light) and carry a larger invisible sphere so they are easy to tap.
 */
export class HotspotMarkers implements IHotspotMarkers {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly markers: Marker[] = [];
  /** Pin quad; translated so the pin's tip sits exactly on the marker position. */
  private readonly geometry = new THREE.PlaneGeometry(1, 1.3).translate(0, 0.625, 0);
  private readonly hitGeometry = new THREE.SphereGeometry(1, 10, 8);
  private readonly hitMaterial = new THREE.MeshBasicMaterial({ visible: false });
  private highlighted: HotspotId | null = null;
  private readonly tmpUp = new THREE.Vector3();
  private readonly base = new THREE.Vector3();
  private visible = true;

  constructor(private readonly opts: HotspotMarkersOptions) {
    this.object.name = 'HotspotMarkers';
    for (const def of opts.defs) {
      if (!def.marker) continue;
      const uniforms = { uHighlight: { value: 0 }, uOpacity: { value: 1 }, uTime: opts.time };
      const mat = new THREE.ShaderMaterial({
        name: `Marker:${def.id}`,
        uniforms,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uHighlight;
          uniform float uOpacity;
          uniform float uTime;
          varying vec2 vUv;
          // A location pin: round head with an inner dot and a point at the bottom.
          void main() {
            vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y * 2.6 - 0.6);
            vec2 headC = vec2(0.0, 1.25);
            float dHead = length(p - headC) - 0.62;
            // Tapered tail from the head down to the tip at (0, -0.55).
            float tailT = clamp((headC.y - p.y) / 1.8, 0.0, 1.0);
            float tailW = mix(0.5, 0.0, tailT);
            float dTail = abs(p.x) - tailW;
            float inTail = step(-0.55, p.y) * step(p.y, headC.y);
            float d = min(dHead, mix(1.0, dTail, inTail));
            float aa = 0.06;
            float body = 1.0 - smoothstep(-aa, aa, d);
            float outline = 1.0 - smoothstep(-aa, aa, d - 0.1);
            float inner = 1.0 - smoothstep(0.22 - aa, 0.22 + aa, length(p - headC));
            float pulse = 0.5 + 0.5 * sin(uTime * 2.0);
            float halo = (1.0 - smoothstep(0.62, 1.05 + 0.1 * pulse, length(p - headC))) * 0.25 * (1.0 - body);
            vec3 gold = mix(vec3(0.86, 0.62, 0.24), vec3(0.98, 0.8, 0.42), uHighlight);
            vec3 col = mix(vec3(0.08, 0.06, 0.03), gold, body);
            col = mix(col, vec3(0.08, 0.06, 0.03), inner);
            float a = max(max(outline, body), halo) * uOpacity;
            if (a < 0.01) discard;
            col = mix(gold * 0.8, col, step(0.001, outline));
            gl_FragColor = vec4(col * a, a);
            #include <colorspace_fragment>
          }
        `,
        toneMapped: false,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        premultipliedAlpha: true,
        fog: false,
      });
      const sprite = new THREE.Mesh(this.geometry, mat);
      sprite.renderOrder = 40;
      sprite.frustumCulled = false;
      sprite.userData.hotspot = def.id;
      const hit = new THREE.Mesh(this.hitGeometry, this.hitMaterial);
      hit.userData.hotspot = def.id;
      // Invisible meshes are skipped by Picker's visibility filter, so keep it "visible" but non-rendering.
      hit.visible = true;
      this.object.add(sprite, hit);
      this.pickables.push(hit);
      this.markers.push({ def, sprite, hit, uniforms, opacity: 0 });
    }
  }

  setHighlighted(id: HotspotId | null): void {
    this.highlighted = id;
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
  }

  update(ctx: FrameContext): void {
    const cam = ctx.camera;
    const pxPerUnit = 2 * Math.tan((cam.fov * Math.PI) / 360);
    for (const m of this.markers) {
      const allowed = this.visible && this.opts.allowed(m.def);
      const base = this.opts.position(m.def, this.base);
      const dist = cam.position.distanceTo(base);
      const far = m.def.id === 'town' ? 4000 : 1400;
      const target = allowed && dist > 1.2 && dist < far ? 1 : 0;
      m.opacity += (target - m.opacity) * Math.min(1, ctx.realDt * 4);
      const show = m.opacity > 0.02;
      m.sprite.visible = show;
      m.hit.visible = show && m.opacity > 0.5;
      if (!show) continue;
      const hl = this.highlighted === m.def.id ? 1 : 0;
      m.uniforms.uHighlight.value += (hl - m.uniforms.uHighlight.value) * Math.min(1, ctx.realDt * 8);
      m.uniforms.uOpacity.value = m.opacity;
      // Constant on-screen size (~3.4% of the view height), slightly larger when highlighted.
      const size = dist * pxPerUnit * (0.034 + 0.008 * m.uniforms.uHighlight.value);
      const bob = ctx.reducedMotion ? 0 : Math.sin(ctx.time * 1.4 + base.x) * size * 0.08;
      m.sprite.position.set(base.x, base.y + bob, base.z);
      m.sprite.quaternion.copy(cam.quaternion);
      m.sprite.scale.setScalar(size);
      // Tap target centred on the pin's head (head centre is 0.9 × size above the tip).
      this.tmpUp.set(0, 1, 0).applyQuaternion(cam.quaternion);
      m.hit.position.copy(m.sprite.position).addScaledVector(this.tmpUp, size * 0.9);
      m.hit.scale.setScalar(size * 0.55);
    }
  }

  dispose(): void {
    for (const m of this.markers) (m.sprite.material as THREE.Material).dispose();
    this.geometry.dispose();
    this.hitGeometry.dispose();
    this.hitMaterial.dispose();
    this.object.removeFromParent();
  }
}

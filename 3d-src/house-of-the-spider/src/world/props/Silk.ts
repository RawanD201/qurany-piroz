import * as THREE from 'three';
import { clamp01, smooth01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, HotspotId, WorldSystem } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { motionFrom, webOffset } from '../webMath';

/** Crossing strands of silk, for parcels and the egg sac. */
export function silkTexture(seed: number, tint: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, 256, 128);
  const rng = createRng(seed);
  for (let i = 0; i < 420; i++) {
    const y = rng() * 128;
    const slope = (rng() - 0.5) * 60;
    ctx.strokeStyle = `rgba(255, 255, 250, ${0.12 + rng() * 0.35})`;
    ctx.lineWidth = 0.6 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.bezierCurveTo(80, y + slope, 170, y - slope, 276, y + slope * 0.3);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/**
 * A parcel of silk on the web: what is left of the fly, or of the male, once
 * she has wrapped it. `wrap` grows it from a few strands to a full parcel.
 */
export class SilkParcel implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.Mesh;
  private readonly mat: THREE.MeshStandardMaterial;
  private readonly tex: THREE.CanvasTexture;
  private readonly geo: THREE.SphereGeometry;
  private _wrap = 0;
  private target = 0;
  private rate = 0;
  private readonly rest = new THREE.Vector3();
  private readonly off = { x: 0, y: 0, z: 0 };
  private spin = 0;
  private readonly size: THREE.Vector3;

  constructor(
    private readonly shared: SharedUniforms,
    hotspot: HotspotId,
    size: [number, number, number],
    shadows: boolean,
  ) {
    this.object.name = `Parcel:${hotspot}`;
    this.size = new THREE.Vector3(...size);
    this.tex = silkTexture(hotspot === 'male' ? 5 : 3, '#d8d6cf');
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.75, color: 0xffffff, alphaHash: true, opacity: 0 });
    this.geo = new THREE.SphereGeometry(1, 20, 14);
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.castShadow = shadows;
    this.mesh.userData.hotspot = hotspot;
    this.pickables.push(this.mesh);
    this.object.add(this.mesh);
    this.object.visible = false;
  }

  /** Puts the parcel on the web at (x, y), `z` in front of the threads, tilted by `tilt`. */
  setAt(x: number, y: number, z: number, tilt: number): void {
    this.rest.set(x, y, z);
    this.mesh.rotation.set(0, 0, tilt);
  }

  get wrap(): number {
    return this._wrap;
  }

  /** Sets the wrapping at once. */
  setWrap(v: number): void {
    this._wrap = clamp01(v);
    this.target = this._wrap;
    this.apply();
  }

  /** Wraps up to `to` over `seconds`. */
  wrapTo(to: number, seconds: number): void {
    this.target = clamp01(to);
    this.rate = seconds > 0 ? Math.abs(this.target - this._wrap) / seconds : Infinity;
  }

  get wrapping(): boolean {
    return this._wrap < this.target;
  }

  private apply(): void {
    const w = smooth01(this._wrap);
    this.mat.opacity = Math.min(1, w * 1.4);
    this.object.visible = w > 0.01;
    const s = 0.55 + 0.45 * w;
    this.mesh.scale.set(this.size.x * s, this.size.y * (0.7 + 0.3 * w), this.size.z * s);
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.object.position);
  }

  update(ctx: FrameContext): void {
    if (this._wrap !== this.target && ctx.dt > 0) {
      const d = this.target - this._wrap;
      const step = Math.min(Math.abs(d), this.rate * ctx.dt);
      this._wrap += Math.sign(d) * step;
      this.apply();
      // The parcel turns as she wraps it.
      this.spin += ctx.dt * (ctx.reducedMotion ? 1 : 4);
      this.mesh.rotation.y = this.spin;
    }
    if (!this.object.visible) return;
    webOffset(motionFrom(this.shared), this.rest.x, this.rest.y, this.off);
    this.object.position.set(this.rest.x + this.off.x, this.rest.y + this.off.y, this.rest.z + this.off.z);
  }

  dispose(): void {
    this.geo.dispose();
    this.mat.dispose();
    this.tex.dispose();
    this.object.removeFromParent();
  }
}

/** Her egg sac: a fluffy ball of yellowish silk at the mouth of the retreat. */
export class EggSac implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly mesh: THREE.Mesh;
  private readonly fluff: THREE.Mesh;
  private readonly mat: THREE.MeshStandardMaterial;
  private readonly fluffMat: THREE.MeshStandardMaterial;
  private readonly tex: THREE.CanvasTexture;
  private readonly geo: THREE.SphereGeometry;
  private _spent = 0;

  constructor(position: { x: number; y: number; z: number }, shadows: boolean) {
    this.object.name = 'EggSac';
    this.tex = silkTexture(9, '#cdb98a');
    this.geo = new THREE.SphereGeometry(1, 24, 18);
    this.mat = new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.9, color: 0xfff2d6 });
    this.fluffMat = new THREE.MeshStandardMaterial({ map: this.tex, roughness: 1, color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false });
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.scale.set(0.78, 0.9, 0.7);
    this.mesh.castShadow = shadows;
    this.fluff = new THREE.Mesh(this.geo, this.fluffMat);
    this.fluff.scale.set(0.92, 1.05, 0.84);
    this.mesh.userData.hotspot = 'eggSac';
    this.pickables.push(this.mesh);
    this.object.add(this.mesh, this.fluff);
    this.object.position.set(position.x, position.y, position.z);
    // A few threads tie it up under the leaf.
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.8, 0),
      new THREE.Vector3(0.4, 1.9, -0.3),
      new THREE.Vector3(-0.2, 0.85, 0.1),
      new THREE.Vector3(-0.7, 1.7, -0.4),
    ]);
    const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xe8e4da, transparent: true, opacity: 0.6 }));
    this.object.add(lines);
    this.object.visible = false;
  }

  /** 0..1 how empty it is after the young have come out (it slackens). */
  set spent(v: number) {
    this._spent = clamp01(v);
    this.mesh.scale.set(0.78, 0.9 - 0.18 * this._spent, 0.7 - 0.12 * this._spent);
    this.mat.color.setHex(0xfff2d6).multiplyScalar(1 - 0.18 * this._spent);
  }

  get spent(): number {
    return this._spent;
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.object.position);
  }

  update(_ctx: FrameContext): void {
    /* static */
  }

  dispose(): void {
    this.geo.dispose();
    this.mat.dispose();
    this.fluffMat.dispose();
    this.tex.dispose();
    this.object.traverse((o) => {
      if (o instanceof THREE.LineSegments) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    this.object.removeFromParent();
  }
}

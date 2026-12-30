import * as THREE from 'three';
import { clamp01, smooth01 } from '../../core/math';
import type { FrameContext, WorldSystem } from '../../core/types';
import { LOCATIONS } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { motionFrom, webOffset } from '../webMath';

/** Seconds the fly takes to fly in and strike the web. */
export const FLIGHT_SECONDS = 3.2;

function wingTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.clearRect(0, 0, 128, 64);
  ctx.fillStyle = 'rgba(210, 220, 230, 0.32)';
  ctx.beginPath();
  ctx.ellipse(64, 32, 62, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 35, 30, 0.75)';
  ctx.lineWidth = 1.4;
  for (const y of [14, 24, 34, 44]) {
    ctx.beginPath();
    ctx.moveTo(4, 32);
    ctx.quadraticCurveTo(60, y, 122, y + (y - 32) * 0.2);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * The fly that strikes the web: it flies in, sticks to the glue of the spiral
 * and struggles, sending its struggle through the threads to her. Built in
 * code (thorax, abdomen, head with red-brown eyes, wings and legs).
 */
export class Fly implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly body = new THREE.Group();
  private readonly wings: THREE.Mesh[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly wingTex: THREE.CanvasTexture;
  private readonly path: THREE.CatmullRomCurve3;
  private mode: 'hidden' | 'flying' | 'caught' = 'hidden';
  private t = 0;
  private struggleTimer = 0.5;
  private burst = 0;
  private _fade = 0;
  private readonly off = { x: 0, y: 0, z: 0 };
  /** Called when the fly struggles (its position on the web, the strength). */
  onStruggle: ((x: number, y: number, strength: number) => void) | null = null;
  /** Called when it strikes the web. */
  onCaught: (() => void) | null = null;
  private readonly world = new THREE.Vector3();

  constructor(private readonly shared: SharedUniforms, shadows: boolean) {
    this.object.name = 'Fly';
    this.wingTex = wingTexture();
    const dark = new THREE.MeshStandardMaterial({ color: 0x2a2b2e, roughness: 0.42, metalness: 0.15, alphaHash: true });
    const grey = new THREE.MeshStandardMaterial({ color: 0x55575c, roughness: 0.55, alphaHash: true });
    const eye = new THREE.MeshStandardMaterial({ color: 0x7a2416, roughness: 0.25, metalness: 0.1, alphaHash: true });
    const wing = new THREE.MeshBasicMaterial({ map: this.wingTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.materials.push(dark, grey, eye, wing);
    const sphere = new THREE.SphereGeometry(1, 16, 12);
    const leg = new THREE.CylinderGeometry(0.012, 0.018, 1, 5);
    leg.translate(0, 0.5, 0);
    const wingGeo = new THREE.PlaneGeometry(0.62, 0.24);
    wingGeo.translate(0.31, 0, 0);
    this.geometries.push(sphere, leg, wingGeo);

    const part = (mat: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
      const m = new THREE.Mesh(sphere, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.castShadow = shadows;
      this.body.add(m);
      return m;
    };
    // Local frame: +y forward, +z up.
    const thorax = part(grey, 0, 0, 0, 0.17, 0.2, 0.16);
    const abdomen = part(dark, 0, -0.3, -0.02, 0.17, 0.22, 0.13);
    const head = part(dark, 0, 0.24, 0.0, 0.13, 0.1, 0.12);
    part(eye, -0.09, 0.26, 0.03, 0.07, 0.07, 0.08);
    part(eye, 0.09, 0.26, 0.03, 0.07, 0.07, 0.08);
    for (const side of [-1, 1]) {
      const w = new THREE.Mesh(wingGeo, wing);
      w.position.set(side * 0.05, -0.02, 0.15);
      w.rotation.set(0, 0, 0);
      w.scale.x = side;
      w.renderOrder = 12;
      this.wings.push(w);
      this.body.add(w);
      for (let i = 0; i < 3; i++) {
        const l = new THREE.Mesh(leg, dark);
        l.position.set(side * 0.1, 0.1 - i * 0.12, -0.08);
        l.rotation.set(0, 0, side * (1.9 + i * 0.25));
        l.rotateX(-0.6);
        l.scale.set(1, 0.36, 1);
        this.body.add(l);
      }
    }
    for (const o of [thorax, abdomen, head]) {
      o.userData.hotspot = 'prey';
      this.pickables.push(o);
    }
    this.object.add(this.body);
    this.object.visible = false;
    const c = LOCATIONS.preyCatch;
    this.path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(78, 96, 120),
      new THREE.Vector3(52, 84, 72),
      new THREE.Vector3(28, 66, 26),
      new THREE.Vector3(c.x + 1.5, c.y + 0.4, 4),
      new THREE.Vector3(c.x, c.y, 0.2),
    ]);
  }

  get state(): 'hidden' | 'flying' | 'caught' {
    return this.mode;
  }

  /** 0..1 how loudly it buzzes (for the sound). */
  get buzz(): number {
    if (!this.object.visible) return 0;
    if (this.mode === 'flying') return 1;
    if (this.mode === 'caught') return this.burst > 0 ? 0.8 : 0;
    return 0;
  }

  /** Fades away as the silk covers it. */
  set fade(v: number) {
    this._fade = clamp01(v);
    for (const m of this.materials) {
      if (m instanceof THREE.MeshStandardMaterial) m.opacity = 1 - smooth01(this._fade);
      else m.opacity = 1 - smooth01(this._fade * 1.4);
    }
  }

  get fade(): number {
    return this._fade;
  }

  setState(s: 'hidden' | 'flying' | 'caught'): void {
    this.mode = s;
    this.t = 0;
    this.object.visible = s !== 'hidden';
    this.fade = 0;
    if (s === 'caught') this.placeCaught();
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.world);
  }

  private placeCaught(): void {
    const c = LOCATIONS.preyCatch;
    webOffset(motionFrom(this.shared), c.x, c.y, this.off);
    this.world.set(c.x + this.off.x, c.y + this.off.y, 0.22 + this.off.z);
    this.object.position.copy(this.world);
    // Stuck on its side against the web, belly to the threads.
    this.body.rotation.set(-1.25, 0.35, 0.6);
  }

  update(ctx: FrameContext): void {
    if (!this.object.visible) return;
    const dt = ctx.dt;
    if (this.mode === 'flying') {
      this.t += dt / FLIGHT_SECONDS;
      const u = smooth01(Math.min(1, this.t) * 0.6 + Math.min(1, this.t) * 0.4);
      this.path.getPointAt(Math.min(1, u), this.world);
      // At the end it meets the web where the wind holds it.
      webOffset(motionFrom(this.shared), LOCATIONS.preyCatch.x, LOCATIONS.preyCatch.y, this.off);
      this.world.x += this.off.x * u ** 4;
      this.world.y += this.off.y * u ** 4;
      this.world.z += this.off.z * u ** 4;
      this.object.position.copy(this.world);
      const ahead = this.path.getPointAt(Math.min(1, u + 0.02));
      const dir = ahead.sub(this.world);
      if (dir.lengthSq() > 1e-8) {
        this.body.rotation.set(0, 0, Math.atan2(-dir.x, dir.y));
        this.body.rotateX(Math.atan2(dir.z, Math.hypot(dir.x, dir.y)) * 0.6 - 0.2);
      }
      // Wings beat far faster than frames: show them as a blur at random angles.
      for (const w of this.wings) w.rotation.y = (Math.random() - 0.5) * 1.6;
      if (this.t >= 1) {
        this.mode = 'caught';
        this.placeCaught();
        this.onCaught?.();
      }
      return;
    }
    if (this.mode === 'caught') {
      const c = LOCATIONS.preyCatch;
      webOffset(motionFrom(this.shared), c.x, c.y, this.off);
      this.world.set(c.x + this.off.x, c.y + this.off.y, 0.22 + this.off.z);
      this.object.position.copy(this.world);
      if (this._fade > 0.05) {
        this.burst = 0;
        return;
      }
      this.struggleTimer -= dt;
      if (this.struggleTimer <= 0) {
        this.burst = 0.35 + Math.random() * 0.5;
        this.struggleTimer = this.burst + 0.6 + Math.random() * 1.6;
        this.onStruggle?.(c.x, c.y, 0.5 + Math.random() * 0.4);
      }
      if (this.burst > 0) {
        this.burst -= dt;
        const j = ctx.reducedMotion ? 0.02 : 0.12;
        this.body.rotation.set(-1.25 + (Math.random() - 0.5) * j, 0.35 + (Math.random() - 0.5) * j, 0.6 + (Math.random() - 0.5) * j);
        this.wings[0].rotation.y = (Math.random() - 0.5) * 1.2;
        this.wings[1].rotation.y = 0.15;
      } else {
        this.wings[0].rotation.y = 0.2;
        this.wings[1].rotation.y = 0.15;
      }
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.wingTex.dispose();
    this.object.removeFromParent();
  }
}

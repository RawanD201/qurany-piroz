// The WebGL renderer and the camera.

import { NeutralToneMapping, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, WebGLRenderer } from 'three';
import type { DeviceProfile } from '../boot/support';
import { CAMERA } from '../config';
import type { CollisionWorld } from '../physics/collision';
import type { Player } from '../player/player';
import type { QualitySettings } from './quality';

export function createRenderer(canvas: HTMLCanvasElement, quality: QualitySettings, profile: DeviceProfile): WebGLRenderer {
  const renderer = new WebGLRenderer({
    canvas,
    // Antialiasing is fixed when the context is created; the low tier goes without it.
    antialias: quality.tier !== 'low',
    alpha: false,
    // The pilgrim's shadow on the floor darkens each spot once (world/floor-shadow.ts).
    stencil: true,
    depth: true,
    // Discrete GPU on desktops with two; the battery-friendly default on phones and tablets.
    powerPreference: profile.isMobile ? 'default' : 'high-performance',
    preserveDrawingBuffer: false,
    failIfMajorPerformanceCaveat: false,
  });
  renderer.outputColorSpace = SRGBColorSpace;
  // Neutral tone mapping keeps white marble white and gold gold, rather than filmic.
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.type = PCFShadowMap;
  return renderer;
}

/** The pixel ratio to render at: the screen's, capped by the quality tier and scaled down by
 *  the adaptive controller when frames are slow. */
export function renderPixelRatio(quality: QualitySettings, adaptiveScale: number): number {
  const device = window.devicePixelRatio || 1;
  return Math.max(0.5, Math.min(device, quality.maxPixelRatio) * adaptiveScale);
}

/** A first-person camera that follows the player. */
export class CameraRig {
  readonly camera = new PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far);

  constructor() {
    // Yaw first, then pitch: the usual first-person order, so looking up never rolls the view.
    this.camera.rotation.order = 'YXZ';
  }

  /** Keeps a comfortable horizontal field of view on narrow (portrait) screens. */
  setAspect(aspect: number): void {
    const toRad = Math.PI / 180;
    let fov = CAMERA.fov;
    const horizontal = 2 * Math.atan(Math.tan((fov * toRad) / 2) * aspect) / toRad;
    if (horizontal < CAMERA.minHorizontalFov) {
      fov = (2 * Math.atan(Math.tan((CAMERA.minHorizontalFov * toRad) / 2) / aspect)) / toRad;
    }
    this.camera.fov = Math.min(CAMERA.maxFov, fov);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  /** Zoom factor: 1 = normal view; 4 = a quarter of the field of view (like binoculars). */
  get zoom(): number {
    return this.camera.zoom;
  }

  setZoom(zoom: number): void {
    const z = Math.min(CAMERA.maxZoom, Math.max(1, zoom));
    if (z === this.camera.zoom) return;
    this.camera.zoom = z;
    this.camera.updateProjectionMatrix();
  }

  /** The clipping planes (the balcony draws in two depth ranges). */
  setClip(near: number, far: number): void {
    if (this.camera.near === near && this.camera.far === far) return;
    this.camera.near = near;
    this.camera.far = far;
    this.camera.updateProjectionMatrix();
  }

  /** The share of the view's height, from the bottom, that a card covers: the middle of the view moves up out of it. */
  covered = 0;
  private raised = 0;

  /** Eases the middle of the view clear of the card; true while it moves. */
  private clearCard(dt: number): boolean {
    if (this.raised === this.covered) return false;
    this.raised += (this.covered - this.raised) * (1 - Math.exp(-7 * dt));
    if (Math.abs(this.raised - this.covered) < 0.002) this.raised = this.covered;
    const { camera } = this;
    if (this.raised > 0) camera.setViewOffset(camera.aspect, 1, 0, this.raised / 2, camera.aspect, 1);
    else camera.clearViewOffset();
    return true;
  }

  /** Whether the camera follows behind the visitor's pilgrim (the guided Umrah) or looks through their eyes. */
  following = false;
  /** How far behind the camera is now (it eases there, and comes closer when a wall is in the way). */
  private behind = 0;

  /** Whether the pilgrim should be drawn: not when the camera is in, or almost in, their head. */
  get seesPilgrim(): boolean {
    return this.behind > 0.85;
  }

  /** Eases the camera behind the pilgrim or back to their eyes; true while it moves. */
  follow(player: Player, world: CollisionWorld, dt: number): boolean {
    let wanted = 0;
    if (this.following) {
      const { distance } = CAMERA.follow;
      const pitch = this.followPitch(player);
      const level = Math.cos(pitch);
      const reach = distance * level;
      const free = world.castRay(player.x, player.z, Math.sin(player.yaw), Math.cos(player.yaw), reach + 0.4) - 0.4;
      wanted = Math.max(0, Math.min(distance, free / Math.max(0.2, level)));
    }
    const raising = this.clearCard(dt);
    const before = this.behind;
    // Closer at once, so a wall never comes between; further away gently.
    this.behind += (wanted - this.behind) * (1 - Math.exp(-(wanted < this.behind && this.following ? 22 : 5) * dt));
    if (Math.abs(this.behind - wanted) < 0.004) this.behind = wanted;
    return raising || this.behind !== before;
  }

  /** Behind the pilgrim the camera swings up and down less than the view turns, and stays off the floor. */
  private followPitch(player: Player): number {
    return Math.max(-1.1, Math.min(0.06, player.pitch));
  }

  sync(player: Player): void {
    const eye = player.eye;
    this.camera.position.set(eye.x, eye.y, eye.z);
    if (this.behind > 0.001) {
      const pitch = this.followPitch(player);
      const share = Math.min(1, this.behind / 1.2);
      this.camera.position.x += Math.sin(player.yaw) * Math.cos(pitch) * this.behind;
      this.camera.position.z += Math.cos(player.yaw) * Math.cos(pitch) * this.behind;
      this.camera.position.y += -Math.sin(pitch) * this.behind + CAMERA.follow.above * share;
    }
    this.camera.rotation.set(player.pitch, player.yaw, 0);
    this.camera.updateMatrixWorld();
  }
}

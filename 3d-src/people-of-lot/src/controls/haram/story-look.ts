// While the story plays, the camera is led; the visitor can still turn their head. Left alone
// for a while, the view comes back to where the story is.

import { Euler, Quaternion, type PerspectiveCamera } from 'three';

/** Seconds the view stays where the visitor turned it, and how far up or down it can be turned. */
export const STORY_REST = 3.5;
const PITCH_LIMIT = 1.35;

export class StoryLook {
  private yaw = 0;
  private pitch = 0;
  private rest = 0;
  private turned = false;
  /** Where the story itself looks, without the visitor's turn. */
  private readonly story = new Quaternion();
  private readonly euler = new Euler(0, 0, 0, 'YXZ');

  constructor(private readonly camera: PerspectiveCamera) {}

  look(yaw: number, pitch: number): void {
    if (yaw === 0 && pitch === 0) return;
    this.yaw += yaw;
    this.pitch += pitch;
    this.rest = STORY_REST;
  }

  /** Before the story moves its camera: gives it back the direction it left. */
  before(): void {
    if (this.turned) this.camera.quaternion.copy(this.story);
    this.turned = false;
  }

  /** After the story moved its camera: turns the view as the visitor did. */
  after(dt: number): void {
    if (this.yaw === 0 && this.pitch === 0) return;
    this.rest -= dt;
    if (this.rest < 0) {
      this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
      const k = Math.exp(-2.2 * dt);
      this.yaw *= k;
      this.pitch *= k;
      if (Math.abs(this.yaw) + Math.abs(this.pitch) < 1e-4) {
        this.yaw = this.pitch = 0;
        return;
      }
    }
    this.story.copy(this.camera.quaternion);
    this.turned = true;
    this.euler.setFromQuaternion(this.story, 'YXZ');
    this.pitch = Math.max(-PITCH_LIMIT - this.euler.x, Math.min(PITCH_LIMIT - this.euler.x, this.pitch));
    this.euler.x += this.pitch;
    this.euler.y += this.yaw;
    this.camera.quaternion.setFromEuler(this.euler);
  }

  /** The story lets go of the camera (free exploring begins from the view as it is). */
  release(): void {
    this.yaw = this.pitch = 0;
    this.turned = false;
  }
}

/**
 * The few small lights of fires and lamps. Their number never changes, because every lit
 * material would be compiled anew for another number of lights; whoever needs one asks each frame.
 */
import { Group, PointLight } from 'three';

/** The restless light of a fire; `i` tells fires apart. */
export const flicker = (time: number, i = 0): number => 0.82 + 0.14 * Math.sin(time * 9.1 + i * 1.7) * Math.sin(time * 5.3 + i * 3.6) + 0.06 * Math.sin(time * 23 + i);

export class LightPool {
  readonly object = new Group();
  private readonly lights: PointLight[] = [];
  private used = 0;

  constructor(count: number) {
    this.object.name = 'Lights';
    for (let i = 0; i < count; i++) {
      const l = new PointLight(0xff9a4a, 0, 60, 1.7);
      this.lights.push(l);
      this.object.add(l);
    }
  }

  begin(): void {
    this.used = 0;
    for (const l of this.lights) l.intensity = 0;
  }

  /** Lights a place this frame; those asked for first are lit first. */
  shine(x: number, y: number, z: number, intensity: number, color = 0xff9a4a, reach = 60): void {
    const l = this.lights[this.used];
    if (!l || intensity <= 0) return;
    this.used++;
    l.position.set(x, y, z);
    l.color.setHex(color);
    l.intensity = intensity;
    l.distance = reach;
  }

  dispose(): void {
    for (const l of this.lights) l.dispose();
    this.object.removeFromParent();
  }
}

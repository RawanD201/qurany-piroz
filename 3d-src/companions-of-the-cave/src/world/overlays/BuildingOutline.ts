import * as THREE from 'three';
import type { FrameContext, WorldSystem } from '../../core/types';
import { CAVE_ORIGIN } from '../cave/caveShape';

/**
 * A faint, SYMBOLIC outline above the cave, shown while the narration reaches
 * 18:21: "Those who won their point said: We verily shall build a place of
 * worship over them." The Quran reports what they said; it does not describe a
 * building, so nothing solid is shown — only this outline, labelled as symbolic.
 */
export class BuildingOutline implements WorldSystem {
  readonly object = new THREE.Group();
  private readonly lines: THREE.LineSegments;
  private readonly material: THREE.LineBasicMaterial;
  private target = 0;
  private level = 0;

  constructor(ground: (x: number, z: number) => number) {
    this.object.name = 'BuildingOutline';
    const w = 11;
    const d = 8;
    const h = 5.5;
    const box = new THREE.BoxGeometry(w, h, d);
    box.translate(0, h / 2, 0);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    // A doorway outline on the north side, facing the valley.
    const door = new THREE.BufferGeometry();
    const dz = -d / 2 - 0.01;
    door.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, dz, -1, 2.6, dz, -1, 2.6, dz, 1, 2.6, dz, 1, 2.6, dz, 1, 0, dz], 3));
    const pos = [...(edges.getAttribute('position').array as Float32Array), ...(door.getAttribute('position').array as Float32Array)];
    edges.dispose();
    door.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.material = new THREE.LineBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0, depthWrite: false, fog: false });
    this.material.name = 'BuildingOutline';
    this.lines = new THREE.LineSegments(geo, this.material);
    this.lines.name = 'BuildingOutline';
    this.lines.renderOrder = 30;
    const x = CAVE_ORIGIN.x + 1;
    const z = CAVE_ORIGIN.z + 15;
    this.lines.position.set(x, ground(x, z) - 0.2, z);
    this.object.add(this.lines);
    this.object.visible = false;
  }

  setVisible(on: boolean): void {
    this.target = on ? 1 : 0;
    if (on) this.object.visible = true;
  }

  update(ctx: FrameContext): void {
    this.level += (this.target - this.level) * Math.min(1, ctx.realDt * 0.8);
    this.material.opacity = this.level * (0.62 + 0.14 * Math.sin(ctx.time * 1.3));
    if (this.target === 0 && this.level < 0.01) this.object.visible = false;
  }

  dispose(): void {
    this.lines.geometry.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }
}

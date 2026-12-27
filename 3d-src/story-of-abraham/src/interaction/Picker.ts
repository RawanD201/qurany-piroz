import * as THREE from 'three';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot. */
  getObjects: () => THREE.Object3D[];
}

/** Finds the marker under the pointer. */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();

  constructor(private readonly opts: PickerOptions) {
    this.raycaster.far = 8000;
  }

  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null {
    this.raycaster.setFromCamera(this.ndc.set(ndcX, ndcY), camera);
    const [hit] = this.raycaster.intersectObjects(
      this.opts.getObjects().filter((o) => o.visible),
      false,
    );
    if (!hit) return null;
    return { hotspot: hit.object.userData.hotspot as HotspotId, point: hit.point.clone(), distance: hit.distance };
  }
}

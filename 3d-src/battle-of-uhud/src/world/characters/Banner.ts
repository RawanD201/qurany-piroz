import * as THREE from 'three';
import { colorize, strut } from '../geo';
import type { SharedUniforms } from '../sharedUniforms';

/**
 * A plain standard on a pole, carried by one figure of a group. The cloth
 * carries no writing or emblem: the reports name who carried the standards,
 * not what they looked like, so the cloth and its colour are a reconstruction.
 */
export class Banner {
  readonly object = new THREE.Group();
  private readonly pole: THREE.Mesh;
  private readonly cloth: THREE.Mesh;

  constructor(shared: SharedUniforms, color: number, name: string) {
    this.object.name = name;
    const poleGeo = colorize(strut(new THREE.Vector3(0.32, 0.1, -0.05), new THREE.Vector3(0.34, 3.6, -0.08), 0.025, 0.022, 5), 0x4e3a28);
    this.pole = new THREE.Mesh(poleGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
    const clothGeo = new THREE.PlaneGeometry(1.1, 0.75, 10, 4);
    clothGeo.translate(0.34 + 0.56, 3.2, -0.08);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shared.uTime;
      shader.uniforms.uWind = shared.uWind;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform float uWind;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float k = clamp((position.x - 0.34) / 1.1, 0.0, 1.0);
          transformed.z += sin(uTime * (3.0 + uWind * 3.0) - position.x * 4.0) * 0.16 * k * (0.4 + uWind);
          transformed.y -= k * k * 0.1 * (1.0 - uWind);`,
        );
    };
    this.cloth = new THREE.Mesh(clothGeo, mat);
    this.cloth.castShadow = true;
    this.object.add(this.pole, this.cloth);
    this.object.visible = false;
  }

  set(visible: boolean, x: number, y: number, z: number, heading: number, scale: number): void {
    this.object.visible = visible && scale > 0.05;
    if (!this.object.visible) return;
    this.object.position.set(x, y, z);
    this.object.rotation.set(0, heading, 0);
    this.object.scale.setScalar(scale);
  }

  dispose(): void {
    for (const m of [this.pole, this.cloth]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.object.removeFromParent();
  }
}

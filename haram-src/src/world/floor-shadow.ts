// The shadow a moving figure casts on the floor. The scene's shadow map is drawn once and kept
// (environment.ts), so what moves is not in it. Instead, the figure's own meshes are drawn a second
// time, flattened onto the floor along the light: a true, sharp shadow for the cost of the figure.
// The stencil lets each spot be darkened only once, however many layers fall on it.

import { EqualStencilFunc, Group, IncrementStencilOp, KeepStencilOp, Matrix4, Mesh, MeshBasicMaterial, InstancedMesh, type Vector3 } from 'three';
import { contactShadow } from './figures';

export class FloorShadow {
  readonly group = new Group();
  private readonly material = new MeshBasicMaterial({
    color: '#0c0d14',
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -6,
    stencilWrite: true,
    stencilRef: 0,
    stencilFunc: EqualStencilFunc,
    stencilFail: KeepStencilOp,
    stencilZFail: KeepStencilOp,
    stencilZPass: IncrementStencilOp,
  });
  private readonly copies: Mesh[] = [];
  private readonly contact: InstancedMesh;
  private readonly flatten = new Matrix4();
  private shade = 1;

  constructor() {
    this.group.name = 'floor-shadow';
    const { geometry, material } = contactShadow();
    this.contact = new InstancedMesh(geometry, material, 1);
    this.contact.frustumCulled = false;
    this.group.add(this.contact);
  }

  /** How strongly the sun reaches the figure (0 in the shade of a building), easing to it. */
  setSunlit(amount: number, dt: number): boolean {
    const next = this.shade + (amount - this.shade) * (1 - Math.exp(-7 * dt));
    const changed = Math.abs(next - this.shade) > 0.002;
    this.shade = Math.abs(next - amount) < 0.004 ? amount : next;
    return changed;
  }

  /**
   * Draws the shadow of `meshes` (their world matrices up to date) on the floor at `floor`, cast by a
   * light in the direction `light`; `x`, `z` is where the figure stands.
   */
  update(meshes: readonly Mesh[], light: Vector3, floor: number, x: number, z: number): void {
    while (this.copies.length < meshes.length) {
      const copy = new Mesh(undefined, this.material);
      copy.matrixAutoUpdate = false;
      copy.matrixWorldAutoUpdate = false;
      copy.frustumCulled = false;
      copy.renderOrder = 1;
      this.copies.push(copy);
      this.group.add(copy);
    }
    const y = floor + 0.02;
    const kx = light.x / Math.max(0.2, light.y);
    const kz = light.z / Math.max(0.2, light.y);
    // Each point slides down along the light until it meets the floor.
    this.flatten.set(1, -kx, 0, kx * y, 0, 0, 0, y, 0, -kz, 1, kz * y, 0, 0, 0, 1);
    this.material.opacity = 0.4 * this.shade;
    this.copies.forEach((copy, i) => {
      const mesh = meshes[i];
      copy.visible = this.shade > 0.02 && i < meshes.length;
      if (!mesh) return;
      copy.geometry = mesh.geometry;
      copy.matrixWorld.multiplyMatrices(this.flatten, mesh.matrixWorld);
    });
    this.contact.setMatrixAt(0, new Matrix4().makeScale(0.42, 1, 0.42).setPosition(x, floor + 0.014, z));
    this.contact.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.material.dispose();
    this.contact.geometry.dispose();
    (this.contact.material as MeshBasicMaterial).dispose();
    this.contact.dispose();
  }
}

/** For the tests: the town and its plants as they are really drawn, with the leaves as full as the shader makes them. */
import * as THREE from 'three';
import { Shapes } from './shapes';

/** Leaves drawn smaller or larger about a point, as the vertex shader of Vegetation does. */
function filled(g: THREE.BufferGeometry, center: number, full: number): THREE.BufferGeometry {
  const p = g.getAttribute('position');
  const leaf = g.getAttribute('aLeaf');
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = leaf.getX(i) > 0.5 ? full : 1;
    out.set([p.getX(i) * k, center + (p.getY(i) - center) * k, p.getZ(i) * k], i * 3);
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(out, 3));
  return r;
}

const PLANT = /^(Olives|Shrubs|OldTree|Sapling)/;

/** `life`: how green the land is (0..1). */
export function drawnAt(roots: readonly THREE.Object3D[], life: number, box: THREE.Box3): Shapes {
  const all = new THREE.Group();
  const homes: Array<[THREE.Object3D, THREE.Object3D | null]> = roots.map((r) => [r, r.parent]);
  const plants: THREE.Mesh[] = [];
  for (const root of roots) {
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (o instanceof THREE.Mesh && PLANT.test(o.name)) plants.push(o);
    });
    all.add(root);
  }
  for (const m of plants) {
    const full = (0.72 + 0.28 * life) * ((m.userData.leafScale as { value: number } | undefined)?.value ?? 1);
    const g = filled(m.geometry as THREE.BufferGeometry, m.name === 'Shrubs' ? 0 : 2.8, full);
    const c = m instanceof THREE.InstancedMesh ? new THREE.InstancedMesh(g, m.material, m.count) : new THREE.Mesh(g, m.material);
    if (c instanceof THREE.InstancedMesh) c.instanceMatrix = (m as THREE.InstancedMesh).instanceMatrix;
    c.applyMatrix4(m.matrixWorld);
    c.name = `As drawn: ${m.name}`;
    all.add(c);
  }
  // Grass and flowers may be touched, and so may shards on the floor.
  const shapes = new Shapes(all, { box, cell: 1, skip: (m) => PLANT.test(m.name) || /^(Grass|Flowers|Pottery)$/.test(m.name) });
  for (const [r, home] of homes) if (home) home.add(r);
    else r.removeFromParent();
  return shapes;
}

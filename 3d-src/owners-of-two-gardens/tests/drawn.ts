/**
 * For the tests: the gardens as they are really drawn at a moment of the ruin, triangle by
 * triangle. The walls, which a shader tips over, are put where the shader puts them.
 */
import * as THREE from 'three';
import { itemRuin } from '../src/world/sharedUniforms';
import { Shapes } from './shapes';

/** The walls as wallVertex (Structures) moves them. */
function slumped(g: THREE.BufferGeometry, ruin: number): THREE.BufferGeometry {
  const p = g.getAttribute('position');
  const pivot = g.getAttribute('aPivot');
  const axis = g.getAttribute('aAxis');
  const out = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  const o = new THREE.Vector3();
  const a = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const r = axis.getZ(i);
    if (r >= 0) {
      const k = itemRuin(ruin, r, 0.5);
      const falls = r >= 0.62 ? 1 : 0;
      o.fromBufferAttribute(pivot, i);
      a.set(axis.getX(i), 0, axis.getY(i)).normalize();
      v.sub(o).applyAxisAngle(a, k * (falls * (0.5 + r * 0.6) + 0.04) * axis.getW(i)).add(o);
      v.y -= k * falls * 0.55;
    }
    v.toArray(out, i * 3);
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(out, 3));
  return r;
}

/** Only touched: grain, grapes, and withered fronds (a shader lets them hang). */
const SOFT = /^(GrainField|Grapes)$/;

/** `roots`: everything that stands there, as it is at that moment of the ruin. */
export function drawnAt(roots: readonly THREE.Object3D[], ruin: number, box: THREE.Box3): Shapes {
  const all = new THREE.Group();
  const homes: Array<[THREE.Object3D, THREE.Object3D | null]> = roots.map((r) => [r, r.parent]);
  let walls: THREE.Mesh | undefined;
  for (const root of roots) {
    root.traverse((o) => {
      if (o.name === 'GardenWalls') walls = o as THREE.Mesh;
    });
    all.add(root);
  }
  if (walls) {
    const m = new THREE.Mesh(slumped(walls.geometry, ruin), new THREE.MeshBasicMaterial());
    m.name = 'SlumpedWalls';
    all.add(m);
  }
  const shapes = new Shapes(all, { box, cell: 2, skip: (m) => SOFT.test(m.name) || m.name === 'GardenWalls' || (m.name === 'PalmFronds' && ruin > 0) });
  for (const [r, home] of homes) if (home) home.add(r);
    else r.removeFromParent();
  return shapes;
}

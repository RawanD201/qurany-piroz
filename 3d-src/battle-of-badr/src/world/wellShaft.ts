/**
 * The inside of a well: a lined shaft that grows dark toward the water far below.
 * The ground has no hole in it, so a lid known only to the depth buffer keeps the
 * ground out of the mouth. The order of drawing is: well (0), lid (1), ground (2).
 */
import { BufferAttribute, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, type BufferGeometry, type Material } from 'three';
import { turned } from './turned';

export const GROUND_ORDER = 2;

export function wellShaft(at: { x: number; y: number; z: number }, radius: number, depth: number, stone: Color, top = 0.3): { object: Group; dispose: () => void } {
  const object = new Group();
  object.name = 'well-shaft';
  const geometries: BufferGeometry[] = [];
  const materials: Material[] = [];
  const add = (g: BufferGeometry, m: Material, order: number): void => {
    geometries.push(g);
    materials.push(m);
    const mesh = new Mesh(g, m);
    mesh.renderOrder = order;
    object.add(mesh);
  };
  const rings = 14;
  // Seen from inside: turned the usual way, then each face the other way round.
  const wall = turned(Array.from({ length: rings + 1 }, (_, i): [number, number] => [radius, -depth + ((depth + top) * i) / rings]), 28);
  const index = wall.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const b = index.getX(i + 1);
    index.setX(i + 1, index.getX(i + 2));
    index.setX(i + 2, b);
  }
  wall.computeVertexNormals();
  const p = wall.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    // Courses of stone, a little uneven, and less and less light.
    const course = 0.9 + 0.1 * Math.sin(p.getY(i) * 9 + Math.atan2(p.getZ(i), p.getX(i)) * 4);
    const light = (0.05 + 0.6 * Math.exp(Math.min(0, p.getY(i)) * 0.7)) * course;
    colors.set([stone.r * light, stone.g * light, stone.b * light], i * 3);
  }
  wall.setAttribute('color', new BufferAttribute(colors, 3));
  add(wall, new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 0);
  add(new CircleGeometry(radius * 1.02, 28).rotateX(-Math.PI / 2).translate(0, -depth + 0.3, 0), new MeshStandardMaterial({ color: new Color(0.006, 0.013, 0.016), roughness: 0.1 }), 0);
  add(new CircleGeometry(radius * 0.99, 28).rotateX(-Math.PI / 2).translate(0, 0.12, 0), new MeshBasicMaterial({ colorWrite: false }), 1);
  object.position.set(at.x, at.y, at.z);
  return {
    object,
    dispose: () => {
      for (const d of [...geometries, ...materials]) d.dispose();
    },
  };
}

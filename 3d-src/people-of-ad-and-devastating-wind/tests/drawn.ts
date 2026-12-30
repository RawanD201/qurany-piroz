/**
 * For the tests: the world as it is really drawn at a moment of the storm, triangle by
 * triangle. What a shader moves (falling masonry, palms, heaps of rubble, loose things) is
 * put where the shader puts it, by the same sums.
 */
import * as THREE from 'three';
import { FALL_SPAN } from '../src/world/settlement/MeshBuilder';
import { Shapes } from './shapes';

export interface Moment {
  damage: number;
  strip: number;
  /** Storm clock (s). */
  time: number;
}

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Moves points of a merged mesh as GLSL_FALL_PARS does (without the trembling before a fall). */
function fallen(g: THREE.BufferGeometry, damage: number): THREE.BufferGeometry {
  const p = g.getAttribute('position');
  const pivot = g.getAttribute('aPivot');
  const fall = g.getAttribute('aFall');
  const out = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  const o = new THREE.Vector3();
  const a = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const lt = fall.getY(i) > 0 ? Math.min(1, Math.max(0, (damage - fall.getZ(i)) / FALL_SPAN)) : 0;
    if (lt > 0) {
      o.fromBufferAttribute(pivot, i);
      a.set(Math.cos(fall.getX(i)), 0, Math.sin(fall.getX(i)));
      v.sub(o).applyAxisAngle(a, fall.getY(i) * lt * lt).add(o);
      v.y -= fall.getW(i) * smooth(0.3, 1, lt);
    }
    v.toArray(out, i * 3);
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(out, 3));
  return r;
}

/** One mesh out of all instances, each point placed by `put` (local point, instance number) before the instance's matrix. */
function placed(im: THREE.InstancedMesh, put: (v: THREE.Vector3, i: number, k: number) => boolean): THREE.BufferGeometry {
  const g = im.geometry.index ? im.geometry.toNonIndexed() : im.geometry;
  const p = g.getAttribute('position');
  const out: number[] = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  for (let i = 0; i < im.count; i++) {
    im.getMatrixAt(i, m);
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k);
      if (!put(v, i, k)) break;
      v.applyMatrix4(m);
      out.push(v.x, v.y, v.z);
    }
  }
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  return r;
}

/** Everything solid as it stands or lies at that moment. */
export function drawnAt(roots: readonly THREE.Object3D[], at: Moment, box: THREE.Box3): Shapes {
  const all = new THREE.Group();
  const add = (name: string, g: THREE.BufferGeometry): void => {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
    m.name = name;
    all.add(m);
  };
  for (const root of roots) {
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const g = o.geometry as THREE.BufferGeometry;
      if (o.name === 'SettlementMesh') add('settlement', fallen(g, at.damage));
      else if (o.name === 'Rubble') {
        const delay = g.getAttribute('aDelay');
        add('rubble', placed(o as THREE.InstancedMesh, (v, i) => {
          v.multiplyScalar(smooth(delay.getX(i), delay.getX(i) + 0.09, at.damage));
          return at.damage > delay.getX(i);
        }));
      } else if (o.name === 'Palms') {
        const palm = g.getAttribute('aPalm');
        const frond = g.getAttribute('aFrond');
        const im = o as THREE.InstancedMesh;
        const m = new THREE.Matrix4();
        const fd = new THREE.Vector3();
        add('palms', placed(im, (v, i, k) => {
          const strip = smooth(palm.getZ(i), palm.getZ(i) + 0.07, at.strip);
          if (frond.getX(k) > 0) v.lerp(new THREE.Vector3(0.9, 10, 0), strip);
          const lt = Math.min(1, Math.max(0, (at.damage - palm.getX(i)) / 0.06)) * palm.getW(i);
          if (lt > 0) {
            im.getMatrixAt(i, m);
            fd.set(Math.cos(palm.getY(i)), 0, Math.sin(palm.getY(i))).transformDirection(m.clone().invert());
            v.applyAxisAngle(new THREE.Vector3(fd.z, 0, -fd.x).normalize(), 1.5 * lt * lt);
            v.y += 0.25 * lt;
          }
          return true;
        }));
      } else if (/^Loose:(jar|basket|crate)$/.test(o.name)) {
        // Until the wind takes them.
        const loose = g.getAttribute('aLoose');
        add(o.name, placed(o as THREE.InstancedMesh, (_v, i) => at.time < loose.getX(i)));
      } else if (/^(StallPosts|Rocks|Shrubs)$/.test(o.name)) add(o.name, placed(o as THREE.InstancedMesh, () => true));
    });
  }
  return new Shapes(all, { box, cell: 4 });
}

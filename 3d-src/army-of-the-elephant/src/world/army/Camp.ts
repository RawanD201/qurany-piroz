import * as THREE from 'three';
import { createRng } from '../../core/noise';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Tent, type XZ, tents } from '../layout';
import { MeshBuilder } from '../MeshBuilder';

const C = (hex: number) => new THREE.Color(hex);
const DARK_CLOTH = [C(0x3a2e26), C(0x2e2620), C(0x4a3a2c)];
const PALE_CLOTH = [C(0xcfc0a2), C(0xbfae8e), C(0xd8ccb2)];
const BAND = [C(0x7a2a1c), C(0x2e3a52), C(0x8a6a2a)];
const POLE = C(0x4a3626);
const STONE = C(0x5e554e);
const ASH = C(0x2a2622);

/** In front of a tent, or as near to that as the tents around it leave room. */
function firePlace(t: Tent): XZ {
  for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, Math.PI]) {
    const l = t.size + 2.5;
    const [x, z] = [t.x + Math.sin(t.rot + turn) * l, t.z + Math.cos(t.rot + turn) * l];
    if (tents().every((o) => o === t || Math.hypot(o.x - x, o.z - z) > o.size * 0.9 + 1.2)) return [x, z];
  }
  return [t.x + Math.sin(t.rot) * (t.size * 0.9 + 1.2), t.z + Math.cos(t.rot) * (t.size * 0.9 + 1.2)];
}

/**
 * The army's encampment far to the east: tents of dark goat-hair cloth and
 * pale canvas, a few larger pavilions and cooking fires. Later reports name
 * the place where the army camped near Makkah (al-Mughammis); its form here
 * is entirely an artistic reconstruction. The camp remains, abandoned, in the
 * aftermath.
 */
export class Camp {
  readonly object = new THREE.Group();
  /** Fire places (for smoke while the camp is occupied). */
  readonly fires: THREE.Vector3[] = [];
  private readonly mesh: THREE.Mesh;

  constructor(grid: HeightGrid) {
    this.object.name = 'Camp';
    const b = new MeshBuilder();
    const rng = createRng(2602);
    const ground = (x: number, z: number) => sampleGrid(grid, x, z);
    const m = new THREE.Matrix4();
    for (const t of tents()) {
      const y = ground(t.x, t.z) - 0.1;
      b.frame(t.x, y, t.z, t.rot);
      if (t.kind === 0) {
        // Low ridge tent of dark cloth, open at the front.
        const w = t.size * 1.5;
        const d = t.size;
        const h = t.size * 0.48;
        const prism = new THREE.CylinderGeometry(1, 1, w, 3, 1, false);
        prism.rotateZ(Math.PI / 2);
        prism.rotateX(-Math.PI / 2);
        m.makeScale(1, h / 1.5, d / 1.73).setPosition(0, h / 3, 0);
        b.geometry(prism, m, DARK_CLOTH[Math.floor(rng() * DARK_CLOTH.length)]);
        prism.dispose();
        b.box(-w / 2 + 0.1, h / 2, 0, 0.08, h, 0.08, POLE);
        b.box(w / 2 - 0.1, h / 2, 0, 0.08, h, 0.08, POLE);
      } else if (t.kind === 1) {
        // Round tent of pale canvas.
        const r = t.size * 0.55;
        const wall = new THREE.CylinderGeometry(r, r, 1.3, 10, 1, true);
        m.makeTranslation(0, 0.65, 0);
        b.geometry(wall, m, PALE_CLOTH[Math.floor(rng() * PALE_CLOTH.length)]);
        const roof = new THREE.ConeGeometry(r * 1.08, t.size * 0.5, 10, 1, true);
        m.makeTranslation(0, 1.3 + t.size * 0.25, 0);
        b.geometry(roof, m, PALE_CLOTH[Math.floor(rng() * PALE_CLOTH.length)]);
        wall.dispose();
        roof.dispose();
        b.box(0, 1.3 + t.size * 0.5 + 0.2, 0, 0.06, 0.4, 0.06, POLE);
      } else {
        // A larger pavilion with a coloured band (no emblem).
        const w = t.size;
        const d = t.size * 0.75;
        b.box(0, 1.3, 0, w, 2.6, d, PALE_CLOTH[0], { top: false });
        b.box(0, 2.45, 0, w + 0.04, 0.3, d + 0.04, BAND[Math.floor(rng() * BAND.length)], { top: false });
        const roof = new THREE.ConeGeometry(1, 1, 4, 1, true);
        roof.rotateY(Math.PI / 4);
        m.makeScale(w * 0.74, t.size * 0.32, d * 0.74).setPosition(0, 2.6 + t.size * 0.16, 0);
        b.geometry(roof, m, PALE_CLOTH[1]);
        roof.dispose();
        b.box(0, 2.6 + t.size * 0.32 + 0.5, 0, 0.08, 1.0, 0.08, POLE);
      }
      // Some tents have a fire place in front.
      if (rng() < 0.22) {
        const [fx, fz] = firePlace(t);
        const fy = ground(fx, fz);
        b.frame(fx, fy, fz, 0);
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          b.box(Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6, 0.25, 0.22, 0.2, STONE);
        }
        b.box(0, 0.03, 0, 0.9, 0.06, 0.9, ASH);
        this.fires.push(new THREE.Vector3(fx, fy + 0.4, fz));
      }
    }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
    mat.name = 'Camp';
    this.mesh = new THREE.Mesh(b.build(), mat);
    this.mesh.name = 'Tents';
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.userData.hotspot = 'camp';
    this.object.add(this.mesh);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.object.removeFromParent();
  }
}

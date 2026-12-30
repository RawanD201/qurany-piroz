import * as THREE from 'three';
import type { QualityProfile } from '../../core/types';
import { addRelief } from '../../gfx/relief';
import { type Block, type Tone, town } from '../town';

const TONES: Readonly<Record<Tone, THREE.Color>> = {
  mud: new THREE.Color(0xb59a76),
  pale: new THREE.Color(0xc4ab86),
  stone: new THREE.Color(0xa39079),
  wood: new THREE.Color(0x5c4330),
  dark: new THREE.Color(0x2a211a),
  frond: new THREE.Color(0x9a8058),
};

/** All blocks of one part as a single geometry; their undersides are never seen. */
function blocksGeometry(blocks: readonly Block[]): THREE.BufferGeometry {
  const FACES = 5;
  const pos = new Float32Array(blocks.length * FACES * 12);
  const nor = new Float32Array(blocks.length * FACES * 12);
  const col = new Float32Array(blocks.length * FACES * 12);
  const idx = new Uint32Array(blocks.length * FACES * 6);
  let v = 0;
  let k = 0;
  for (const b of blocks) {
    const c = Math.cos(b.rot);
    const s = Math.sin(b.rot);
    const [hw, hd] = [b.w / 2, b.d / 2];
    const tone = TONES[b.tone];
    const face = (nx: number, ny: number, nz: number, corners: ReadonlyArray<readonly [number, number, number]>): void => {
      for (const [x, y, z] of corners) {
        pos.set([b.x + x * c + z * s, y, b.z - x * s + z * c], v * 3);
        nor.set([nx * c + nz * s, ny, -nx * s + nz * c], v * 3);
        col.set([tone.r * b.shade, tone.g * b.shade, tone.b * b.shade], v * 3);
        v++;
      }
      idx.set([v - 4, v - 3, v - 2, v - 4, v - 2, v - 1], k);
      k += 6;
    };
    const { y0, y1 } = b;
    face(0, 1, 0, [[-hw, y1, hd], [hw, y1, hd], [hw, y1, -hd], [-hw, y1, -hd]]);
    face(0, 0, 1, [[-hw, y0, hd], [hw, y0, hd], [hw, y1, hd], [-hw, y1, hd]]);
    face(0, 0, -1, [[hw, y0, -hd], [-hw, y0, -hd], [-hw, y1, -hd], [hw, y1, -hd]]);
    face(1, 0, 0, [[hw, y0, hd], [hw, y0, -hd], [hw, y1, -hd], [hw, y1, hd]]);
    face(-1, 0, 0, [[-hw, y0, -hd], [-hw, y0, hd], [-hw, y1, hd], [-hw, y1, -hd]]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeBoundingSphere();
  return g;
}

/** The houses, towers, yards and garden walls of Medina where the map has them, quarter by quarter. */
export class Town {
  readonly object = new THREE.Group();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });

  constructor(opts: { quality: QualityProfile; ground: (x: number, z: number) => number }) {
    this.object.name = 'Medina';
    this.material.name = 'Medina';
    addRelief(this.material, { kind: 'wall', level: opts.quality.level });
    for (const part of town(opts.ground)) {
      const g = blocksGeometry(part.blocks);
      this.geometries.push(g);
      const m = new THREE.Mesh(g, this.material);
      m.name = part.id;
      m.castShadow = part.near && opts.quality.level !== 'low';
      m.receiveShadow = true;
      this.object.add(m);
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.object.removeFromParent();
  }
}

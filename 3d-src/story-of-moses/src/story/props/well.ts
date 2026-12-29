/** The water of Madyan (28:23): a ring of stones, a beam over it, a rope with a leather bucket, and a trough. ARTISTIC. */
import { BufferGeometry, CircleGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, Object3D, TorusGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint, pole } from '../../build/kit';
import { createRng } from '../../core/noise';
import { type Kit, hex } from '../Kit';
import { ringWall, stone } from './stones';
import { poolMaterial } from './water';

const WOOD = hex(0x6b5138);
const ROPE = hex(0x9a8562);
const HIDE = hex(0x54402c);

/** A rope drawn afresh between two points, sagging a little. */
export class Rope {
  readonly mesh: Mesh;
  private readonly pos: Float32BufferAttribute;
  private static readonly N = 14;
  private static readonly S = 5;

  constructor(kit: Kit, private readonly r = 0.014, color = ROPE) {
    const { N, S } = Rope;
    const g = new BufferGeometry();
    this.pos = new Float32BufferAttribute(new Float32Array((N + 1) * S * 3), 3);
    g.setAttribute('position', this.pos);
    const nor = new Float32Array((N + 1) * S * 3);
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j < S; j++) {
        nor[(i * S + j) * 3 + 1] = 1;
        if (i < N) {
          const a = i * S + j;
          const b = i * S + ((j + 1) % S);
          idx.push(a, b, a + S, b, b + S, a + S);
        }
      }
    }
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    paint(g, color);
    this.mesh = kit.mesh(g, kit.surface('wood'));
    this.mesh.frustumCulled = false;
  }

  /** `sag`: metres it hangs below the straight line in the middle. */
  set(a: Vector3, b: Vector3, sag: number): void {
    const { N, S } = Rope;
    const nor = this.mesh.geometry.getAttribute('normal');
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const l = Math.hypot(dx, dz);
    const [sx, sz] = l > 0.01 ? [-dz / l, dx / l] : [1, 0];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = a.x + dx * t;
      const y = a.y + (b.y - a.y) * t - 4 * sag * t * (1 - t);
      const z = a.z + dz * t;
      for (let j = 0; j < S; j++) {
        const k = (j / S) * Math.PI * 2;
        // Around a level rope: side and up; around a hanging one: side and across.
        const steep = l < 0.4;
        const [c, s] = [Math.cos(k), Math.sin(k)];
        const [nx, ny, nz] = steep ? [c, 0, s] : [sx * c, s, sz * c];
        this.pos.setXYZ(i * S + j, x + nx * this.r, y + ny * this.r, z + nz * this.r);
        nor.setXYZ(i * S + j, nx, ny, nz);
      }
    }
    this.pos.needsUpdate = true;
    nor.needsUpdate = true;
  }
}

/** The same surface seen from its other side: faces and light turned inward (the inside of a ring). */
function inward(g: BufferGeometry): BufferGeometry {
  const index = g.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const b = index.getX(i + 1);
    index.setX(i + 1, index.getX(i + 2));
    index.setX(i + 2, b);
  }
  const n = g.getAttribute('normal');
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}

export class Well {
  readonly object = new Group();
  readonly bucket = new Object3D();
  /** Where the rope runs over the beam. */
  readonly beam = new Vector3(0, 2.32, 0);
  private readonly down: Rope;
  private readonly out: Rope;
  private readonly water = { value: 0.25 };
  readonly troughWater: Mesh;
  private readonly from = new Vector3();
  private readonly to = new Vector3();

  constructor(kit: Kit) {
    const rng = createRng(2323);
    const grey = hex(0xa08e76);
    const stones = ringWall(1.42, 0.82, 0.5, rng, grey, kit.fine ? 3 : 2);
    for (let i = 0; i < 16; i++) {
      const a = rng() * 6.28;
      const r = 2.2 + rng() * 1.7;
      const k = 0.12 + rng() * 0.16;
      stones.push(stone(Math.cos(a) * r, -k * 0.5, Math.sin(a) * r, [k * 1.3, k * 0.7, k], rng, grey, 2));
    }
    // Worn slabs around the mouth.
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283;
      stones.push(stone(Math.cos(a) * 2.25, -0.13, Math.sin(a) * 2.25, [0.62, 0.16, 0.5], rng, grey, 2));
    }
    // The trough: a long low basin of stones.
    const [tx, tz] = [0, 3.6];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) stones.push(stone(tx - 2.3 + i * 0.575, -0.05, tz + side * 0.56, [0.33, 0.27, 0.17], rng, grey, 2));
      for (let i = 0; i < 2; i++) stones.push(stone(tx + side * 2.55, -0.05, tz - 0.25 + i * 0.5, [0.18, 0.27, 0.28], rng, grey, 2));
    }
    this.object.add(kit.solid('stone', stones));
    const inside = inward(new CylinderGeometry(1.2, 1.2, 3, 28, 1, true)).translate(0, -0.72, 0);
    const shaft = paint(inside, hex(0x2a231c));
    const floor = paint(new CircleGeometry(1.2, 28).rotateX(-Math.PI / 2).translate(0, -2.2, 0), hex(0x050607));
    this.object.add(kit.solid('stone', [shaft, floor], false));
    const wood = [
      pole([-1.75, -0.3, 0], [-1.62, 2.42, 0], 0.095, 0.075, WOOD, 9),
      pole([1.75, -0.3, 0.05], [1.62, 2.45, 0], 0.095, 0.075, WOOD, 9),
      pole([-1.62, 2.42, 0], [-1.92, 2.78, 0.04], 0.055, 0.04, WOOD, 7),
      pole([1.62, 2.45, 0], [1.93, 2.78, -0.03], 0.055, 0.04, WOOD, 7),
      pole([-1.95, 2.44, 0], [1.98, 2.48, 0.02], 0.07, 0.06, WOOD, 9),
      paint(new TorusGeometry(0.085, 0.022, 6, 16).rotateY(Math.PI / 2).translate(0, 2.44, 0), ROPE),
    ];
    this.object.add(kit.solid('wood', wood));
    const pool = poolMaterial(kit.shared, this.water);
    this.troughWater = new Mesh(new CircleGeometry(1, 4).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2).scale(3.4, 1, 0.68), pool);
    this.troughWater.position.set(tx, 0.2, tz);
    this.troughWater.renderOrder = 4;
    this.object.add(this.troughWater);
    // The bucket: a bag of hide drawn over a wooden hoop.
    const bag = paint(new LatheGeometry([[0.001, -0.42], [0.12, -0.4], [0.2, -0.28], [0.235, -0.08], [0.225, 0], [0.205, 0], [0.19, -0.1], [0.001, -0.14]].map(([r, y]) => new Vector2(r, y)), 18), HIDE);
    const hoop = paint(new TorusGeometry(0.22, 0.016, 6, 20).rotateX(Math.PI / 2), WOOD);
    const ears = [0, 1, 2].map((i) => pole([Math.cos(i * 2.094) * 0.21, 0, Math.sin(i * 2.094) * 0.21], [0, 0.34, 0], 0.009, 0.009, ROPE, 5));
    const b = mergeGeometries([bag, hoop, ...ears]);
    this.bucket.add(kit.mesh(b, kit.surface('wood')));
    this.object.add(this.bucket);
    this.down = new Rope(kit);
    this.out = new Rope(kit);
    this.object.add(this.down.mesh, this.out.mesh);
  }

  /** `depth`: metres the bucket hangs below the rim; the rope is held at a point beside the well (own coordinates). */
  draw(depth: number, hand: Vector3, sway: number): void {
    const y = 1.35 - depth;
    this.bucket.position.set(sway * 0.05, y, sway * 0.03);
    this.down.set(this.from.set(sway * 0.05, y + 0.33, sway * 0.03), this.to.set(0, 2.36, 0.0), 0);
    this.out.set(this.from.set(0, 2.36, 0.08), hand, 0.12);
  }

  /** How full the trough is (0..1), and how much it is stirred. */
  fill(k: number, stirred: number): void {
    this.troughWater.position.y = 0.1 + 0.26 * k;
    this.water.value = 0.12 + stirred * 0.5;
  }
}

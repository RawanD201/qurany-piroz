import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { FrameContext, WorldSystem } from '../../core/types';
import { LOCATIONS } from '../layout';

/**
 * His food and drink, set down beside him in the shade. The Quran says only
 * "thy food and drink which have not rotted" (2:259); it does not say what
 * they were. The woven basket of figs and grapes and the covered clay jug
 * are an artistic reconstruction (some commentators mention figs or grapes,
 * and juice or milk — attributed reports, see the information panels).
 * Through the hundred years they stay exactly as they were.
 */
export class Provisions implements WorldSystem {
  readonly object = new THREE.Group();
  readonly food: THREE.Group;
  readonly drink: THREE.Group;
  readonly pickables: THREE.Object3D[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private visible = false;
  private opacity = 0;

  constructor(opts: { groundAt: (x: number, z: number) => number }) {
    this.object.name = 'Provisions';
    const mat = (color: number, rough: number) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
      m.alphaHash = true;
      this.materials.push(m);
      return m;
    };
    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, hotspot: string) => {
      this.geometries.push(g);
      const me = new THREE.Mesh(g, m);
      me.castShadow = true;
      me.receiveShadow = true;
      me.userData.hotspot = hotspot;
      this.pickables.push(me);
      parent.add(me);
      return me;
    };

    // The basket: woven sides (alternating bands), a rim, figs and a bunch of grapes.
    this.food = new THREE.Group();
    const L = LOCATIONS;
    this.food.position.set(L.basket.x, opts.groundAt(L.basket.x, L.basket.z), L.basket.z);
    this.food.rotation.y = 0.4;
    const basketGeo = new THREE.CylinderGeometry(0.24, 0.18, 0.2, 18, 6, true);
    basketGeo.translate(0, 0.1, 0);
    {
      // Woven bands as vertex colours.
      const p = basketGeo.attributes.position;
      const col = new Float32Array(p.count * 3);
      const a = new THREE.Color(0xa4824e);
      const b = new THREE.Color(0x7c5e36);
      for (let i = 0; i < p.count; i++) {
        const band = Math.floor(p.getY(i) / 0.034 + Math.atan2(p.getZ(i), p.getX(i)) * 2.86) % 2 === 0;
        const c = band ? a : b;
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }
      basketGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    const basketMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    basketMat.alphaHash = true;
    this.materials.push(basketMat);
    add(this.food, basketGeo, basketMat, 'food');
    const bottom = new THREE.CircleGeometry(0.18, 18).rotateX(-Math.PI / 2).translate(0, 0.01, 0);
    add(this.food, bottom, mat(0x6e5230, 1), 'food');
    const rim = new THREE.TorusGeometry(0.24, 0.018, 6, 24).rotateX(Math.PI / 2).translate(0, 0.2, 0);
    add(this.food, rim, mat(0x8a6a3e, 0.95), 'food');
    const rng = createRng(19);
    const figs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const g = new THREE.SphereGeometry(0.045, 8, 6);
      g.scale(1, 1.15, 1);
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * 0.15;
      g.translate(Math.cos(a) * r, 0.17 + rng() * 0.04, Math.sin(a) * r);
      figs.push(g);
    }
    const figGeo = mergeGeometries(figs) as THREE.BufferGeometry;
    for (const f of figs) f.dispose();
    add(this.food, figGeo, mat(0x5a2c3a, 0.55), 'food');
    const grapes: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 22; i++) {
      const g = new THREE.SphereGeometry(0.022, 6, 5);
      const row = Math.floor(i / 5);
      g.translate(0.08 + (rng() - 0.5) * 0.06, 0.22 - row * 0.012 + rng() * 0.01, -0.04 + (i % 5) * 0.025 - row * 0.008);
      grapes.push(g);
    }
    const grapeGeo = mergeGeometries(grapes) as THREE.BufferGeometry;
    for (const g of grapes) g.dispose();
    add(this.food, grapeGeo, mat(0x6a7a3a, 0.4), 'food');

    // The jug: a clay jar with a cloth tied over the mouth, and a cup.
    this.drink = new THREE.Group();
    this.drink.position.set(L.jug.x, opts.groundAt(L.jug.x, L.jug.z), L.jug.z);
    const jugGeo = new THREE.LatheGeometry(
      [
        [0.0, 0.0],
        [0.08, 0.0],
        [0.13, 0.08],
        [0.145, 0.18],
        [0.12, 0.3],
        [0.06, 0.37],
        [0.05, 0.43],
        [0.065, 0.46],
        [0.0, 0.46],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
      16,
    );
    add(this.drink, jugGeo, mat(0xa8603a, 0.75), 'drink');
    const handle = new THREE.TorusGeometry(0.06, 0.012, 6, 12, Math.PI).rotateZ(-Math.PI / 2).translate(0.1, 0.33, 0);
    add(this.drink, handle, mat(0x9a5634, 0.75), 'drink');
    const cloth = new THREE.SphereGeometry(0.075, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 1).translate(0, 0.45, 0);
    add(this.drink, cloth, mat(0xd8ccb0, 1), 'drink');
    const cup = new THREE.CylinderGeometry(0.05, 0.04, 0.07, 12, 1, true).translate(0.2, 0.035, 0.05);
    add(this.drink, cup, mat(0xa0603c, 0.8), 'drink');

    this.object.add(this.food, this.drink);
    this.object.visible = false;
  }

  setVisible(v: boolean, instant = false): void {
    this.visible = v;
    if (instant) this.opacity = v ? 1 : 0;
  }

  getFocus(out: THREE.Vector3): THREE.Vector3 {
    return out.copy(this.food.position).add(this.drink.position).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.25, 0));
  }

  update(ctx: FrameContext): void {
    const target = this.visible ? 1 : 0;
    this.opacity += (target - this.opacity) * Math.min(1, ctx.realDt * 2.5);
    if (Math.abs(target - this.opacity) < 0.005) this.opacity = target;
    this.object.visible = this.opacity > 0.01;
    for (const m of this.materials) m.opacity = this.opacity;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}

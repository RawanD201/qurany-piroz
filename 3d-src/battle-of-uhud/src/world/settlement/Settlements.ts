import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile } from '../../core/types';
import { campCamelCount } from '../../controls/Collision';
import { CAMEL_COATS, CAMEL_HIP, HORSE_COATS, HORSE_HIP, animalGeometry, animalMaterial, createFlames } from '../characters/figures';
import { colorize, merge, place } from '../geo';
import { type Placement, campAnimals, campFires, campTents, medinaHouses, memorialStones } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { perPoint } from '../../gfx/whole';

/** A low, black goat-hair tent (reconstruction): a sagging ridge on poles, open at the front. */
function tentGeometry(): THREE.BufferGeometry {
  const L = 6;
  const W = 4.2;
  const H = 1.9;
  const segs = 8;
  const pos: number[] = [];
  // Roof: two sagging slopes from the ridge to the eaves.
  const ridge = (t: number) => H - 0.25 * Math.sin(Math.PI * ((t * 3) % 1));
  for (let s = 0; s < segs; s++) {
    const t0 = s / segs;
    const t1 = (s + 1) / segs;
    const x0 = (t0 - 0.5) * L;
    const x1 = (t1 - 0.5) * L;
    for (const side of [-1, 1]) {
      const e = 0.75;
      const a = [x0, ridge(t0), 0];
      const b = [x1, ridge(t1), 0];
      const c = [x1, e, side * W * 0.5];
      const d = [x0, e, side * W * 0.5];
      if (side > 0) pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      else pos.push(...a, ...c, ...b, ...a, ...d, ...c);
    }
  }
  // Back wall (the side away from the opening).
  for (let s = 0; s < segs; s++) {
    const x0 = (s / segs - 0.5) * L;
    const x1 = ((s + 1) / segs - 0.5) * L;
    pos.push(x0, 0, W * 0.5, x1, 0, W * 0.5, x1, 0.75, W * 0.5, x0, 0, W * 0.5, x1, 0.75, W * 0.5, x0, 0.75, W * 0.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const tent = colorize(g, 0x2c2420);
  const poles: THREE.BufferGeometry[] = [];
  for (const x of [-L / 2, -L / 6, L / 6, L / 2]) {
    poles.push(colorize(place(new THREE.CylinderGeometry(0.04, 0.05, H, 4), [x * 0.98, H / 2, 0]), 0x5a4632));
  }
  return merge([tent, ...poles]);
}

/** A grave marker: a low, rough upright stone (reconstruction). */
function stoneGeometry(): THREE.BufferGeometry {
  const g = new THREE.DodecahedronGeometry(0.5, 1);
  const p = g.attributes.position;
  const rng = createRng(5);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.85 + rough(i) * 0.25;
    p.setXYZ(i, p.getX(i) * k * 0.55, Math.max(0, p.getY(i) * k + 0.25) * 0.9, p.getZ(i) * k * 0.3);
  }
  g.computeVertexNormals();
  return colorize(g, 0x9a8676);
}

/** Houses: plastered mud brick with flat roofs and parapets; a few tower-houses (reconstruction). */
function houseGeometry(list: ReturnType<typeof medinaHouses>, ground: (x: number, z: number) => number): THREE.BufferGeometry {
  const rng = createRng(77);
  const parts: THREE.BufferGeometry[] = [];
  for (const h of list) {
    const y = ground(h.x, h.z);
    const tone = new THREE.Color(0xb59a76).multiplyScalar(0.85 + rng() * 0.25);
    const body = place(new THREE.BoxGeometry(h.w, h.h, h.d), [h.x, y + h.h / 2 - 0.3, h.z], [0, h.rot, 0]);
    parts.push(colorize(body, tone));
    const parapet = place(new THREE.BoxGeometry(h.w + 0.2, 0.35, h.d + 0.2), [h.x, y + h.h - 0.1, h.z], [0, h.rot, 0]);
    parts.push(colorize(parapet, tone.clone().multiplyScalar(0.9)));
  }
  return merge(parts);
}

export interface SettlementsOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  ground: (x: number, z: number) => number;
}

/**
 * The Quraysh camp (tents, camels and tethered horses, fires at night), the
 * hamlets and groves of Medina in the distance, and the simple stones that
 * mark where the fallen were buried at Uhud. All reconstruction: the sources
 * do not describe the camp, the houses or the graves' appearance.
 */
export class Settlements {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  private readonly camp = new THREE.Group();
  private readonly memorial: THREE.InstancedMesh;
  private readonly flames: THREE.InstancedMesh;
  private readonly fireLight: THREE.PointLight;
  private readonly fires = campFires();
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private campShown = true;
  private memorialShown = false;

  constructor(opts: SettlementsOptions) {
    this.object.name = 'Settlements';
    const ground = opts.ground;
    const standard = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    standard.name = 'Settlements';
    this.materials.push(standard);

    // --- The Quraysh camp
    this.camp.name = 'QurayshCamp';
    const tents = campTents();
    const tentGeo = tentGeometry();
    this.geometries.push(tentGeo);
    const tentMesh = this.instanced(tentGeo, standard, tents, ground, 0);
    tentMesh.userData.hotspot = 'qurayshCamp';
    tentMesh.castShadow = opts.quality.level !== 'low';
    tentMesh.receiveShadow = true;
    this.camp.add(tentMesh);
    this.pickables.push(tentMesh);
    const zeroWalk = (g: THREE.BufferGeometry, n: number) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
      const rng = createRng(n);
      for (let i = 0; i < n; i++) a.setX(i, rng() * 10);
      g.setAttribute('aWalk', a);
    };
    const camelList = campAnimals(campCamelCount(opts.quality), 1711);
    const camelGeo = animalGeometry('camel');
    zeroWalk(camelGeo, camelList.length);
    const camelMat = animalMaterial(opts.shared, 'Camels', CAMEL_HIP);
    this.geometries.push(camelGeo);
    this.materials.push(camelMat);
    const camels = this.instanced(camelGeo, camelMat, camelList, ground, 0, CAMEL_COATS);
    camels.userData.hotspot = 'qurayshCamp';
    this.camp.add(camels);
    this.pickables.push(camels);
    const horseList = campAnimals(opts.quality.level === 'low' ? 10 : 18, 1712).map((p) => ({ ...p, x: p.x + 30, z: p.z - 40 }));
    const horseGeo = animalGeometry('horse');
    zeroWalk(horseGeo, horseList.length);
    const horseMat = animalMaterial(opts.shared, 'CampHorses', HORSE_HIP);
    this.geometries.push(horseGeo);
    this.materials.push(horseMat);
    const horses = this.instanced(horseGeo, horseMat, horseList, ground, 0, HORSE_COATS);
    horses.userData.hotspot = 'qurayshCamp';
    this.camp.add(horses);
    this.pickables.push(horses);
    this.flames = createFlames(opts.shared, this.fires.length);
    this.flames.count = this.fires.length;
    this.fires.forEach(([x, z], i) => {
      this.m.compose(this.v.set(x, ground(x, z), z), this.q.identity(), this.s.setScalar(1));
      this.flames.setMatrixAt(i, this.m);
    });
    this.flames.instanceMatrix.needsUpdate = true;
    this.fireLight = new THREE.PointLight(0xff9a4a, 0, 160, 1.5);
    const c = this.fires[0];
    this.fireLight.position.set(c[0], ground(c[0], c[1]) + 6, c[1]);
    this.camp.add(this.flames, this.fireLight);
    this.object.add(this.camp);

    // --- Medina in the distance
    const houses = medinaHouses();
    const houseGeo = houseGeometry(houses, ground);
    this.geometries.push(houseGeo);
    const town = new THREE.Mesh(houseGeo, standard);
    town.name = 'Medina';
    town.userData.hotspot = 'medina';
    town.receiveShadow = true;
    this.object.add(town);
    this.pickables.push(town);

    // --- The resting place of the fallen
    const stones = memorialStones();
    const stoneGeo = stoneGeometry();
    this.geometries.push(stoneGeo);
    this.memorial = this.instanced(stoneGeo, standard, stones, ground, 0.05);
    this.memorial.name = 'Memorial';
    this.memorial.userData.hotspot = 'martyrs';
    this.memorial.visible = false;
    this.object.add(this.memorial);
    this.pickables.push(this.memorial);
  }

  private instanced(geo: THREE.BufferGeometry, mat: THREE.Material, list: Placement[], ground: (x: number, z: number) => number, sink: number, colors?: THREE.Color[]): THREE.InstancedMesh {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    const rng = createRng(list.length * 13 + 1);
    list.forEach((p, i) => {
      this.q.setFromAxisAngle(this.up, p.rot);
      this.m.compose(this.v.set(p.x, ground(p.x, p.z) - sink, p.z), this.q, this.s.setScalar(p.scale));
      im.setMatrixAt(i, this.m);
      if (colors) im.setColorAt(i, colors[Math.floor(rng() * colors.length)]);
    });
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    return im;
  }

  /** The camp is shown until the Quraysh leave. */
  setCamp(shown: boolean): void {
    this.campShown = shown;
    this.camp.visible = shown;
  }

  setMemorial(shown: boolean): void {
    this.memorialShown = shown;
    this.memorial.visible = shown;
  }

  get memorialVisible(): boolean {
    return this.memorialShown;
  }

  get campVisible(): boolean {
    return this.campShown;
  }

  update(_ctx: FrameContext, night: number): void {
    const fire = this.campShown ? night : 0;
    this.flames.visible = fire > 0.2;
    this.fireLight.intensity = fire * 90;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    (this.flames.material as THREE.Material).dispose();
    this.flames.geometry.dispose();
    this.fireLight.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp01 } from '../../core/math';
import { createRng, fbm2 } from '../../core/noise';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { HOME, groundHeight } from '../layout';
import { ball, type Solid } from '../solids';
import { createGroundTexture, createPlasterTexture, createTileTexture } from '../textures';
import { perPoint, smoothNormals } from '../../gfx/whole';

/**
 * Everything beyond the corner of the garden: the ground, the family home
 * whose windows light up at the end, trees and low hills on the horizon.
 */
export class Backdrop implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  /** The house and the trees, for whoever must not pass through them. */
  readonly solids: Solid[] = [];
  private readonly windowMat: THREE.MeshStandardMaterial;
  private readonly glow: THREE.PointLight;
  private lit = 0;
  private litTarget = 0;
  private litRate = 0;
  private readonly disposables: Array<{ dispose(): void }> = [];

  constructor(quality: QualityProfile) {
    this.object.name = 'Backdrop';
    const shadows = quality.shadows;

    // ---- Ground: a fine patch around the web on a wide, coarse field.
    const groundTex = createGroundTexture(quality.level === 'low' ? 256 : 512);
    const nearTex = groundTex;
    const farTex = groundTex.clone();
    nearTex.repeat.set(12, 12);
    farTex.repeat.set(140, 140);
    farTex.needsUpdate = true;
    const nearMat = new THREE.MeshStandardMaterial({ map: nearTex, roughness: 0.95 });
    const farMat = new THREE.MeshStandardMaterial({ map: farTex, roughness: 1, color: 0xd6dcc8 });
    this.disposables.push(nearTex, farTex, nearMat, farMat);
    const near = new THREE.PlaneGeometry(900, 900, 150, 150);
    near.rotateX(-Math.PI / 2);
    const p = near.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundHeight(p.getX(i), p.getZ(i)));
    near.computeVertexNormals();
    const nearMesh = new THREE.Mesh(near, nearMat);
    nearMesh.receiveShadow = shadows;
    const far = new THREE.PlaneGeometry(18000, 18000, 60, 60);
    far.rotateX(-Math.PI / 2);
    const fp = far.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i);
      const z = fp.getZ(i);
      const d = Math.hypot(x, z);
      // Sunk under the fine patch, rising gently far away.
      fp.setY(i, -1.2 + Math.max(0, d - 2500) * 0.02 * fbm2(x * 0.0004, z * 0.0004, 3, 4));
    }
    far.computeVertexNormals();
    const farMesh = new THREE.Mesh(far, farMat);
    nearMesh.name = farMesh.name = 'Ground';
    this.disposables.push(near, far);
    this.object.add(nearMesh, farMesh);

    // ---- The family home.
    const plaster = createPlasterTexture(quality.level === 'low' ? 128 : 256);
    plaster.repeat.set(3, 2);
    const tiles = createTileTexture(256);
    tiles.repeat.set(6, 3);
    const wallMat = new THREE.MeshStandardMaterial({ map: plaster, roughness: 0.9 });
    const roofMat = new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.8 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.7 });
    this.windowMat = new THREE.MeshStandardMaterial({ color: 0x1d2228, roughness: 0.25, metalness: 0.1, emissive: new THREE.Color(0xffb35c), emissiveIntensity: 0 });
    this.disposables.push(plaster, tiles, wallMat, roofMat, frameMat, this.windowMat);
    const house = new THREE.Group();
    house.name = 'House';
    house.position.set(HOME.x, 0, HOME.z);
    const walls = new THREE.Mesh(new THREE.BoxGeometry(HOME.width, HOME.wall, HOME.depth), wallMat);
    walls.position.y = HOME.wall / 2;
    walls.castShadow = shadows;
    walls.receiveShadow = shadows;
    // A gable roof.
    const half = HOME.width / 2 + 30;
    const shape = new THREE.Shape();
    shape.moveTo(-HOME.depth / 2 - 40, 0);
    shape.lineTo(0, 260);
    shape.lineTo(HOME.depth / 2 + 40, 0);
    shape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(shape, { depth: half * 2, bevelEnabled: false });
    roofGeo.rotateY(Math.PI / 2);
    roofGeo.translate(-half, HOME.wall, 0);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.castShadow = shadows;
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(60, 200, 60), wallMat);
    chimney.position.set(HOME.width * 0.28, HOME.wall + 190, -60);
    house.add(walls, roof, chimney);
    this.solids.push(
      // The door and the windows stand out a little in front.
      { kind: 'block', at: [HOME.x, HOME.wall / 2, HOME.z], half: [HOME.width / 2, HOME.wall / 2, HOME.depth / 2 + 8] },
      { kind: 'gable', at: [HOME.x, HOME.wall, HOME.z], hx: half, hz: HOME.depth / 2 + 40, rise: 260 },
      { kind: 'block', at: [HOME.x + chimney.position.x, chimney.position.y, HOME.z + chimney.position.z], half: [30, 100, 30] },
    );
    // Windows and a door on the side that faces the garden.
    const front = HOME.depth / 2 + 1;
    const windowGeo = new THREE.PlaneGeometry(110, 150);
    const frameGeo = new THREE.BoxGeometry(130, 170, 4);
    const panes: THREE.BufferGeometry[] = [];
    for (const [x, y] of [
      [-280, 130],
      [120, 130],
      [-280, 340],
      [-60, 340],
      [120, 340],
      [320, 340],
    ]) {
      const f = new THREE.Mesh(frameGeo, frameMat);
      // Kept a few centimetres apart: the house is seen from far away.
      f.position.set(x, y, front - 1);
      house.add(f);
      const w = new THREE.Mesh(windowGeo, this.windowMat);
      w.position.set(x, y, front + 3);
      w.userData.hotspot = 'home';
      this.pickables.push(w);
      house.add(w);
      // Glazing bars.
      const bar = new THREE.BoxGeometry(4, 150, 2);
      bar.translate(x, y, front + 5);
      const bar2 = new THREE.BoxGeometry(110, 4, 2);
      bar2.translate(x, y + 10, front + 5);
      panes.push(bar, bar2);
    }
    const bars = new THREE.Mesh(mergeGeometries(panes, false) as THREE.BufferGeometry, frameMat);
    for (const g of panes) g.dispose();
    house.add(bars);
    const door = new THREE.Mesh(new THREE.BoxGeometry(120, 230, 8), frameMat);
    door.position.set(-60, 115, front + 2);
    house.add(door);
    walls.userData.hotspot = 'home';
    this.pickables.push(walls);
    this.disposables.push(walls.geometry, roofGeo, chimney.geometry, windowGeo, frameGeo, bars.geometry, door.geometry);
    this.glow = new THREE.PointLight(0xffa860, 0, 900, 1.6);
    this.glow.position.set(-60, 220, front + 120);
    house.add(this.glow);
    this.object.add(house);

    // ---- Trees around the garden and beyond.
    const rng = createRng(808);
    const treeParts: THREE.BufferGeometry[] = [];
    const trunk = new THREE.CylinderGeometry(14, 22, 380, 6);
    trunk.translate(0, 190, 0);
    treeParts.push(trunk);
    const crowns: Array<{ at: THREE.Vector3; r: number }> = [];
    for (let i = 0; i < 5; i++) {
      const blob = new THREE.IcosahedronGeometry(170 + rng() * 80, 3);
      // Tufts of leaves: every point pushed in or out, the faces kept together.
      const rough = perPoint(blob, rng);
      const bp = blob.getAttribute('position');
      for (let k = 0; k < bp.count; k++) bp.setXYZ(k, bp.getX(k) * (0.84 + rough(k) * 0.26), bp.getY(k) * (0.78 + rough(k) * 0.26), bp.getZ(k) * (0.84 + rough(k) * 0.26));
      const middle = new THREE.Vector3((rng() - 0.5) * 220, 420 + rng() * 260, (rng() - 0.5) * 220);
      blob.computeBoundingSphere();
      crowns.push({ at: middle, r: (blob.boundingSphere as THREE.Sphere).center.length() + (blob.boundingSphere as THREE.Sphere).radius });
      blob.translate(middle.x, middle.y, middle.z);
      treeParts.push(blob);
    }
    const nonIndexed = treeParts.map((g) => {
      const n = g.index ? g.toNonIndexed() : g;
      if (n !== g) g.dispose();
      if (n.getAttribute('uv')) n.deleteAttribute('uv');
      return n;
    });
    const treeGeo = mergeGeometries(nonIndexed, false) as THREE.BufferGeometry;
    const trunkPoints = nonIndexed[0].getAttribute('position').count;
    for (const g of nonIndexed) g.dispose();
    smoothNormals(treeGeo);
    // Bark below, leaves above: darker inside the crown and paler toward its top.
    const tp = treeGeo.getAttribute('position');
    const tc = new Float32Array(tp.count * 3);
    const shade = new THREE.Color();
    for (let k = 0; k < tp.count; k++) {
      if (k < trunkPoints) shade.setHex(0x54432f);
      else shade.setHex(0x47632f).multiplyScalar(0.55 + 0.6 * THREE.MathUtils.clamp((tp.getY(k) - 260) / 560, 0, 1));
      shade.toArray(tc, k * 3);
    }
    treeGeo.setAttribute('color', new THREE.BufferAttribute(tc, 3));
    const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
    this.disposables.push(treeGeo, treeMat);
    const nTrees = 38;
    const trees = new THREE.InstancedMesh(treeGeo, treeMat, nTrees);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const v = new THREE.Vector3();
    const tint = new THREE.Color();
    let n = 0;
    while (n < nTrees) {
      const a = rng() * Math.PI * 2;
      const r = 1600 + rng() * 5200;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 600;
      // Keep the home and the view past the web open.
      if (Math.hypot(x - HOME.x, z - HOME.z) < 900) continue;
      // Nor on the way from the web to the home (the last chapter flies along it).
      const hx = HOME.x;
      const hz = HOME.z + HOME.depth / 2;
      const u = Math.max(0, Math.min(1, (x * hx + z * hz) / (hx * hx + hz * hz)));
      if (Math.hypot(x - hx * u, z - hz * u) < 650) continue;
      if (z > -200 && Math.abs(x) < 1200) continue;
      v.set(x, -2, z);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI * 2);
      const k = 0.7 + rng() * 0.9;
      s.set(k, k * (0.8 + rng() * 0.5), k);
      m4.compose(v, q, s);
      trees.setMatrixAt(n, m4);
      this.solids.push({ kind: 'rod', a: [x, -2, z], b: [x, -2 + 380 * s.y, z], ra: 22 * k, rb: 15 * k });
      for (const c of crowns) this.solids.push(ball(v.copy(c.at).applyMatrix4(m4).toArray(), c.r * Math.max(k, s.y)));
      trees.setColorAt(n, tint.setHSL(0.25 + rng() * 0.06, 0.35, 0.22 + rng() * 0.1));
      n++;
    }
    trees.name = 'Trees';
    trees.castShadow = false;
    this.disposables.push(trees);
    this.object.add(trees);

    // ---- Low hills on the horizon.
    const hillGeo = new THREE.CylinderGeometry(8200, 8200, 1, 96, 1, true);
    const hp = hillGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < hp.count; i++) {
      const y = hp.getY(i);
      const x = hp.getX(i);
      const z = hp.getZ(i);
      const a = Math.atan2(z, x);
      const h = 350 + fbm2(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 4, 12) * 1500;
      hp.setY(i, y > 0 ? h : -50);
    }
    hillGeo.computeVertexNormals();
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x4f6450, roughness: 1, side: THREE.BackSide });
    this.disposables.push(hillGeo, hillMat);
    const hills = new THREE.Mesh(hillGeo, hillMat);
    hills.name = 'Hills';
    this.object.add(hills);
  }

  /** Lights the windows to `to` (0..1) over `seconds`. */
  setLit(to: number, seconds = 0): void {
    this.litTarget = clamp01(to);
    if (seconds <= 0) {
      this.lit = this.litTarget;
      this.apply();
    } else this.litRate = Math.abs(this.litTarget - this.lit) / seconds;
  }

  get litAmount(): number {
    return this.lit;
  }

  private apply(): void {
    this.windowMat.emissiveIntensity = this.lit * 2.4;
    this.glow.intensity = this.lit * 6000;
  }

  update(ctx: FrameContext): void {
    if (this.lit !== this.litTarget && ctx.dt > 0) {
      const d = this.litTarget - this.lit;
      this.lit += Math.sign(d) * Math.min(Math.abs(d), this.litRate * ctx.dt);
      this.apply();
    }
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.glow.dispose();
    this.object.removeFromParent();
  }
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { smooth01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import { LEAF_PATH, POST, RETREAT, RETREAT_MOUTH, STALK, STEMS, groundHeight } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { createLeafTexture, createWoodTexture } from '../textures';

/** Seconds the falling leaf takes from the bush to the ground. */
export const LEAF_FALL_SECONDS = 3.6;

/** Adds wind sway to a material: vertices move by aSway (0 at the base) and the shared wind. */
function addSway(mat: THREE.Material, shared: SharedUniforms, amount: number): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = shared.uTime;
    shader.uniforms.uWind = shared.uWind;
    shader.uniforms.uBillow = shared.uBillow;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aSway;\nuniform float uTime;\nuniform float uWind;\nuniform float uBillow;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 0.11 + instanceMatrix[3].z * 0.07;
        #else
          float ph = 0.0;
        #endif
        float w = (0.15 + uWind + uBillow * 0.8) * aSway * ${amount.toFixed(3)};
        transformed.x += sin(uTime * 1.6 + ph) * w + sin(uTime * 4.3 + ph * 2.0) * w * 0.25;
        transformed.z += cos(uTime * 1.3 + ph * 1.4) * w * 0.6;`,
      );
  };
}

function withSway(g: THREE.BufferGeometry, sway: (p: THREE.Vector3) => number): THREE.BufferGeometry {
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  const a = new Float32Array(pos.count);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) a[i] = sway(v.fromBufferAttribute(pos, i));
  g.setAttribute('aSway', new THREE.BufferAttribute(a, 1));
  return g;
}

/** A leaf blade along +y (0..len), folded slightly along its midrib, with UVs for the leaf texture. */
function leafGeometry(len: number, width: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(width, len, 4, 6);
  g.translate(0, len / 2, 0);
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    p.setZ(i, Math.abs(x) * 0.35 - Math.pow(y / len, 2) * len * 0.12);
  }
  g.computeVertexNormals();
  return g;
}

/** A tube along a polyline, tapering from r0 to r1. */
function tube(pts: [number, number, number][], r0: number, r1: number, radial = 6): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const segs = Math.max(4, pts.length * 5);
  const g = new THREE.TubeGeometry(curve, segs, 1, radial, false);
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const centre = new THREE.Vector3();
  const v = new THREE.Vector3();
  // Rescale each ring around its point on the curve to taper the tube.
  for (let s = 0; s <= segs; s++) {
    const t = s / segs;
    curve.getPointAt(t, centre);
    const r = r0 + (r1 - r0) * t;
    for (let k = 0; k <= radial; k++) {
      const i = s * (radial + 1) + k;
      v.fromBufferAttribute(p, i).sub(centre).multiplyScalar(r).add(centre);
      p.setXYZ(i, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

export interface GardenOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
}

/**
 * The corner of the garden around the web: the fence post and its rails, the
 * bush with the two twigs that hold the web, the dry grass stalk, the grass
 * and a few daisies, her retreat (a curled leaf), and the leaf that falls in
 * the storm. All modelled in code.
 */
export class Garden implements WorldSystem {
  readonly object = new THREE.Group();
  /** Pickable parts, tagged with userData.hotspot. */
  readonly pickables: THREE.Object3D[] = [];
  readonly retreat: THREE.Mesh;
  private readonly fallingLeaf: THREE.Mesh;
  private readonly leafCurve: THREE.CatmullRomCurve3;
  private fall = -1;
  private leafZ = 1;
  /** Called when the falling leaf passes through the plane of the web. */
  onLeafThroughWeb: (() => void) | null = null;
  private readonly disposables: Array<{ dispose(): void }> = [];

  constructor(opts: GardenOptions) {
    this.object.name = 'Garden';
    const q = opts.quality;
    const shadows = q.shadows;
    const rng = createRng(2941);

    // ---- The fence: posts and two rails, weathered wood.
    const wood = createWoodTexture(q.level === 'low' ? 128 : 256);
    const woodMat = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.92, color: 0xd8d2c8 });
    this.disposables.push(wood, woodMat);
    const postGeo = new THREE.BoxGeometry(POST.half * 2, POST.height, POST.half * 2);
    postGeo.translate(0, POST.height / 2, 0);
    // Wood grain runs along the post.
    const cap = new THREE.ConeGeometry(POST.half * 1.45, 4, 4);
    cap.rotateY(Math.PI / 4);
    cap.translate(0, POST.height + 2, 0);
    const postParts = [postGeo, cap];
    const fence = new THREE.Group();
    // The fence runs away from the web, towards the house; nothing of it stands in front of the web.
    for (const z of [-690, -460, -230, 0]) {
      const lean = z === 0 ? 0 : (rng() - 0.5) * 0.03;
      for (const g of postParts) {
        const m = new THREE.Mesh(g, woodMat);
        m.position.set(POST.x, groundHeight(POST.x, z) - 3, z);
        m.rotation.z = lean;
        m.castShadow = shadows;
        m.receiveShadow = shadows;
        if (z === 0) {
          m.userData.hotspot = 'frame';
          this.pickables.push(m);
        }
        fence.add(m);
      }
    }
    for (const y of [36, 92]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3, 7, 720), woodMat);
      rail.position.set(POST.x - POST.half - 1.5, y, -350);
      rail.castShadow = shadows;
      rail.receiveShadow = shadows;
      this.disposables.push(rail.geometry);
      fence.add(rail);
    }
    this.disposables.push(postGeo, cap);
    this.object.add(fence);

    // ---- The bush: woody stems as tapered tubes.
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5b4632, roughness: 0.95 });
    this.disposables.push(barkMat);
    const stemGeos = STEMS.map((s, i) => tube(s.pts, s.radius, i < 2 ? 0.16 : s.radius * 0.25));
    const stems = new THREE.Mesh(mergeGeometries(stemGeos, false) as THREE.BufferGeometry, barkMat);
    for (const g of stemGeos) g.dispose();
    stems.castShadow = shadows;
    stems.receiveShadow = shadows;
    stems.userData.hotspot = 'frame';
    this.pickables.push(stems);
    this.disposables.push(stems.geometry);
    this.object.add(stems);

    // ---- Leaves along the stems (none in the plane of the web).
    const leafTex = createLeafTexture(0.15);
    const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
    addSway(leafMat, opts.shared, 0.5);
    this.disposables.push(leafTex, leafMat);
    const leafGeo = withSway(leafGeometry(4.6, 2.3), (p) => p.y / 4.6);
    this.disposables.push(leafGeo);
    const leafSpots: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const tmp = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    STEMS.forEach((s, si) => {
      const curve = new THREE.CatmullRomCurve3(s.pts.map((p) => new THREE.Vector3(...p)));
      const length = curve.getLength();
      const n = Math.floor((length / 2.4) * q.vegetationScale);
      for (let i = 0; i < n; i++) {
        const t = 0.28 + 0.72 * (i / Math.max(1, n));
        curve.getPointAt(Math.min(1, t), tmp);
        // Keep the threads clear: no leaves near the web on the twigs that hold it.
        if (si < 2 && t > 0.7) continue;
        if (tmp.x < 50 && Math.abs(tmp.z) < 4) continue;
        const scale = 0.7 + rng() * 0.6;
        const dir = new THREE.Vector3(rng() - 0.5, 0.5 + rng() * 0.5, rng() - 0.3).normalize();
        const qq = new THREE.Quaternion().setFromUnitVectors(up, dir);
        qq.multiply(new THREE.Quaternion().setFromAxisAngle(up, rng() * Math.PI * 2));
        leafSpots.push(new THREE.Matrix4().compose(tmp.clone(), qq, new THREE.Vector3(scale, scale, scale)));
        colors.push(new THREE.Color().setHSL(0.24 + rng() * 0.06, 0.45 + rng() * 0.2, 0.32 + rng() * 0.16));
      }
    });
    const leaves = new THREE.InstancedMesh(leafGeo, leafMat, leafSpots.length);
    leafSpots.forEach((m, i) => {
      leaves.setMatrixAt(i, m);
      leaves.setColorAt(i, colors[i]);
    });
    leaves.castShadow = shadows;
    leaves.receiveShadow = shadows;
    this.disposables.push(leaves);
    this.object.add(leaves);

    // ---- The dry grass stalk at the bottom corner.
    const straw = new THREE.MeshStandardMaterial({ color: 0xc8b07a, roughness: 0.8 });
    this.disposables.push(straw);
    const stalk = new THREE.Mesh(tube([...STALK], 0.2, 0.08, 5), straw);
    const head = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), straw);
    head.scale.set(0.35, 2.2, 0.35);
    head.position.set(STALK[STALK.length - 1][0], STALK[STALK.length - 1][1] + 1.8, STALK[STALK.length - 1][2]);
    stalk.castShadow = shadows;
    stalk.userData.hotspot = 'frame';
    this.pickables.push(stalk);
    this.disposables.push(stalk.geometry, head.geometry);
    this.object.add(stalk, head);

    // ---- Grass.
    const bladeGeo = new THREE.PlaneGeometry(1, 1, 1, 4);
    bladeGeo.translate(0, 0.5, 0);
    {
      const p = bladeGeo.getAttribute('position') as THREE.BufferAttribute;
      const col = new Float32Array(p.count * 3);
      const base = new THREE.Color(0x2f4a1c);
      const tip = new THREE.Color(0x8fa651);
      const c = new THREE.Color();
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        p.setX(i, p.getX(i) * (1 - y * 0.92));
        p.setZ(i, y * y * 0.22);
        c.copy(base).lerp(tip, y);
        col.set([c.r, c.g, c.b], i * 3);
      }
      bladeGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      bladeGeo.computeVertexNormals();
    }
    withSway(bladeGeo, (p) => p.y * p.y);
    const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 });
    addSway(grassMat, opts.shared, 1.6);
    this.disposables.push(bladeGeo, grassMat);
    const count = Math.round(5200 * q.vegetationScale);
    const grass = new THREE.InstancedMesh(bladeGeo, grassMat, count);
    const m4 = new THREE.Matrix4();
    const qq = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const pos = new THREE.Vector3();
    let placed = 0;
    for (let i = 0; i < count * 3 && placed < count; i++) {
      const r = Math.pow(rng(), 0.7) * 340;
      const a = rng() * Math.PI * 2;
      const x = Math.cos(a) * r + 10;
      const z = Math.sin(a) * r;
      if (Math.abs(x - POST.x) < 7 && Math.abs(z) < 7) continue;
      let h = 5 + rng() * 15;
      // Short where the lowest threads come down to the stalk.
      if (x > -40 && x < 42 && Math.abs(z) < 4) h = Math.min(h, 12);
      pos.set(x, groundHeight(x, z) - 0.3, z);
      qq.setFromAxisAngle(up, rng() * Math.PI * 2);
      qq.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (rng() - 0.5) * 0.4));
      s.set(0.32 + rng() * 0.25, h, 1);
      m4.compose(pos, qq, s);
      grass.setMatrixAt(placed++, m4);
    }
    grass.count = placed;
    grass.receiveShadow = shadows;
    this.disposables.push(grass);
    this.object.add(grass);

    // ---- A few daisies.
    const daisy = this.daisyGeometry();
    const daisyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide });
    addSway(daisyMat, opts.shared, 0.9);
    this.disposables.push(daisy, daisyMat);
    const nDaisy = Math.round(46 * q.vegetationScale) + 6;
    const daisies = new THREE.InstancedMesh(daisy, daisyMat, nDaisy);
    for (let i = 0; i < nDaisy; i++) {
      const r = 30 + rng() * 240;
      const a = rng() * Math.PI * 2;
      const x = Math.cos(a) * r + 20;
      const z = Math.sin(a) * r + 20;
      pos.set(x, groundHeight(x, z), z);
      qq.setFromAxisAngle(up, rng() * Math.PI * 2);
      const k = 0.8 + rng() * 0.6;
      s.set(k, k * (0.8 + rng() * 0.5), k);
      m4.compose(pos, qq, s);
      daisies.setMatrixAt(i, m4);
    }
    this.disposables.push(daisies);
    this.object.add(daisies);

    // ---- Her retreat: a leaf curled into a cone at the end of the top twig.
    const dryTex = createLeafTexture(0.75);
    const dryMat = new THREE.MeshStandardMaterial({ map: dryTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
    this.disposables.push(dryTex, dryMat);
    const retreatGeo = this.curledLeaf();
    this.retreat = new THREE.Mesh(retreatGeo, dryMat);
    this.retreat.castShadow = shadows;
    this.retreat.receiveShadow = shadows;
    this.retreat.userData.hotspot = 'retreat';
    this.pickables.push(this.retreat);
    this.disposables.push(retreatGeo);
    this.object.add(this.retreat);

    // ---- The leaf that falls in the storm.
    const fallGeo = leafGeometry(5, 2.6);
    fallGeo.translate(0, -2.5, 0);
    this.fallingLeaf = new THREE.Mesh(fallGeo, dryMat);
    this.fallingLeaf.castShadow = shadows;
    this.fallingLeaf.visible = false;
    this.disposables.push(fallGeo);
    this.object.add(this.fallingLeaf);
    this.leafCurve = new THREE.CatmullRomCurve3(LEAF_PATH.map((p) => new THREE.Vector3(...p)));
  }

  /** A daisy: a thin stem, a ring of white petals and a yellow heart (head about 2 cm across). */
  private daisyGeometry(): THREE.BufferGeometry {
    const parts: THREE.BufferGeometry[] = [];
    const paint = (g: THREE.BufferGeometry, color: number, swayK: number) => {
      const ng = g.index ? g.toNonIndexed() : g;
      if (ng !== g) g.dispose();
      const c = new THREE.Color(color);
      const n = ng.getAttribute('position').count;
      const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
      ng.setAttribute('color', new THREE.BufferAttribute(col, 3));
      if (ng.getAttribute('uv')) ng.deleteAttribute('uv');
      withSway(ng, (p) => (p.y / 16) * swayK);
      parts.push(ng);
    };
    const stem = new THREE.CylinderGeometry(0.08, 0.12, 15, 4, 1, true);
    stem.translate(0, 7.5, 0);
    paint(stem, 0x4d6b2a, 1);
    for (let i = 0; i < 14; i++) {
      const petal = new THREE.PlaneGeometry(0.32, 1.0);
      petal.translate(0, 0.65, 0);
      petal.rotateX(-Math.PI / 2 + 0.25);
      petal.rotateY((i / 14) * Math.PI * 2);
      petal.translate(0, 15, 0);
      paint(petal, 0xf4f1e8, 1);
    }
    const heart = new THREE.SphereGeometry(0.32, 8, 5);
    heart.scale(1, 0.5, 1);
    heart.translate(0, 15.1, 0);
    paint(heart, 0xe9b528, 1);
    const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
    for (const p of parts) p.dispose();
    g.computeVertexNormals();
    return g;
  }

  /** A leaf rolled into a cone, its mouth at RETREAT_MOUTH and its tip up and away. */
  private curledLeaf(): THREE.BufferGeometry {
    const L = 5.8;
    const W = 6.4;
    const segS = 14;
    const segA = 12;
    const mouth = new THREE.Vector3(RETREAT_MOUTH.x, RETREAT_MOUTH.y, RETREAT_MOUTH.z);
    const centre = new THREE.Vector3(RETREAT.x, RETREAT.y, RETREAT.z);
    const axis = centre.clone().sub(mouth).normalize();
    const n1 = new THREE.Vector3(0, 0, 1).cross(axis).normalize();
    const n2 = axis.clone().cross(n1).normalize();
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= segS; i++) {
      const s = i / segS;
      const half = (W / 2) * Math.sin(Math.PI * Math.pow(s * 0.92 + 0.04, 0.8));
      const curl = 2.3 + s * 1.0;
      const rho = Math.max(0.15, half / curl) * (1.0 - s * 0.35);
      const c = mouth.clone().addScaledVector(axis, s * L);
      for (let k = 0; k <= segA; k++) {
        const a = (k / segA - 0.5) * 2 * curl;
        const p = c.clone().addScaledVector(n1, Math.sin(a) * rho).addScaledVector(n2, (1 - Math.cos(a)) * rho - rho * 0.6);
        pos.push(p.x, p.y, p.z);
        uv.push(k / segA, s);
      }
    }
    for (let i = 0; i < segS; i++) {
      for (let k = 0; k < segA; k++) {
        const a = i * (segA + 1) + k;
        const b = a + segA + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  /** Lets the leaf fall from the bush, through the web, to the ground. */
  dropLeaf(): void {
    this.fall = 0;
    this.leafZ = 1;
    this.fallingLeaf.visible = true;
  }

  /** Puts the fallen leaf on the ground (or hides it). */
  setLeafFallen(fallen: boolean): void {
    this.fall = -1;
    this.fallingLeaf.visible = fallen;
    if (fallen) {
      const end = LEAF_PATH[LEAF_PATH.length - 1];
      this.fallingLeaf.position.set(end[0], groundHeight(end[0], end[2]) + 0.4, end[2]);
      this.fallingLeaf.rotation.set(-Math.PI / 2 + 0.1, 0, 0.6);
    }
  }

  update(ctx: FrameContext): void {
    if (this.fall >= 0 && ctx.dt > 0) {
      this.fall = Math.min(1, this.fall + ctx.dt / LEAF_FALL_SECONDS);
      const u = smooth01(this.fall) * 0.25 + this.fall * 0.75;
      const p = this.leafCurve.getPointAt(Math.min(1, u));
      // Sideways flutter and tumbling.
      const f = ctx.reducedMotion ? 0 : 1;
      p.x += Math.sin(this.fall * 18) * 1.5 * f * (1 - this.fall);
      this.fallingLeaf.position.copy(p);
      this.fallingLeaf.rotation.set(Math.sin(this.fall * 11) * 1.4 * f - 0.4, this.fall * 9 * f, Math.cos(this.fall * 7) * 0.9 * f);
      if (this.leafZ > 0 && p.z <= 0) this.onLeafThroughWeb?.();
      this.leafZ = p.z;
      if (this.fall >= 1) this.setLeafFallen(true);
    }
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.object.removeFromParent();
  }
}

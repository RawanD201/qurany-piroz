import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { clamp, lerp, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import type { FrameContext, StoryState, WorldSystem } from '../../core/types';
import { type Body, Plate, bough, rod } from '../solids';
import { DECK_Y, MAST } from '../story';
import { createPlankTexture, createSailTexture } from './textures';

/**
 * "The laden ship" (al-fulk al-mashhun, 37:140). The Quran gives no details of
 * the vessel; this is a generic reconstruction of an ancient merchant ship
 * (rounded hull, one mast with a square sail, steering oars, cargo jars and
 * bales), not a model of any specific historical ship.
 *
 * Local frame: bow towards +z, port side towards +x, waterline at y = 0.
 */

const LENGTH = 22;
const HALF = LENGTH / 2;
const BEAM = 3.2;

const halfBeam = (u: number): number => BEAM * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 2.4)), 0.62);
const keel = (u: number): number => -1.5 * (1 - Math.pow(Math.abs(2 * u - 1), 3.2));
/** Sheer line: rises at the stern (u = 0) and less at the bow (u = 1). */
const sheer = (u: number): number => 1.65 + 1.5 * Math.pow(1 - u, 5) + 0.9 * Math.pow(u, 5);

function hullPoint(u: number, v: number): [number, number, number] {
  const phi = v * (Math.PI / 2);
  const b = halfBeam(u);
  const k = keel(u);
  const s = sheer(u);
  const sx = Math.sin(phi);
  const x = b * Math.sign(sx) * Math.pow(Math.abs(sx), 0.8);
  const y = k + (s - k) * (1 - Math.cos(phi));
  return [x, y, -HALF + u * LENGTH];
}

function hullGeometry(): THREE.BufferGeometry {
  const nu = 40;
  const nv = 18;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= nu; i++) {
    const u = 0.004 + (i / nu) * 0.992;
    for (let j = 0; j <= nv; j++) {
      const v = -1 + (2 * j) / nv;
      pos.push(...hullPoint(u, v));
      uv.push(u * 4, (v + 1) * 0.5);
    }
  }
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j;
      const b = a + nv + 1;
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

/** Half-width of the hull at the deck's height. */
function deckHalfWidth(u: number): number {
  const k = keel(u);
  const s = sheer(u);
  const c = 1 - (DECK_Y - k) / (s - k);
  if (c <= 0) return halfBeam(u) * 0.96;
  const phi = Math.acos(clamp(c, -1, 1));
  return halfBeam(u) * Math.pow(Math.sin(phi), 0.8) * 0.98;
}

/** Half-width of the hull at any height; 0 below its keel. */
function halfWidthAt(u: number, y: number): number {
  const c = 1 - (y - keel(u)) / (sheer(u) - keel(u));
  return c >= 1 ? 0 : halfBeam(u) * Math.pow(Math.sin(Math.acos(clamp(c, 0, 1))), 0.8);
}

/** Up to here the laden deck is full of people and cargo, with a lantern above them. */
const DECK_TOP = DECK_Y + 3.2;

/** The hull in three layers, narrower towards the keel, the topmost with all that stands on the deck. */
function hullBodies(): Body[] {
  return [
    [-1.5, -0.9],
    [-0.9, 0],
    [0, DECK_TOP],
  ].map(([low, high]) => {
    const side: Array<[number, number]> = [];
    for (let i = 0; i <= 20; i++) {
      const u = 0.004 + (i / 20) * 0.992;
      const w = halfWidthAt(u, Math.min(high, sheer(u))) + 0.05;
      if (w > 0.05) side.push([w, -HALF + u * LENGTH]);
    }
    const outline = [...side, ...side.map(([x, z]): [number, number] => [-x, z]).reverse()];
    return new Plate(outline, new THREE.Vector3(0, (low + high) / 2, 0), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), (high - low) / 2, 0.05);
  });
}

/** The sail as the wind fills it. */
class SailBody implements Body {
  readonly lo = [-5.6, DECK_Y + 4, MAST.z] as const;
  readonly hi = [5.6, DECK_Y + 11.4, MAST.z + 2.2] as const;
  fill = 1;
  moored = false;

  distance(x: number, y: number, z: number): number {
    const cx = clamp(x, -5.5, 5.5);
    let v = clamp((DECK_Y + 11.3 - y) / 7.2, 0, 1);
    // When moored its foot is drawn up (by 1.8 v² of its 7.2 m).
    if (this.moored) v = Math.min(1, (1 - Math.sqrt(Math.max(0, 1 - v))) * 2);
    const cy = DECK_Y + 11.3 - 7.2 * v + (this.moored ? v * v * 1.8 : 0);
    const belly = (1 - (cx / 5.5) ** 2) * Math.sin(v * Math.PI * 0.9) * 1.3 * this.fill;
    // It is steepest near its rim; the wind breathes in it.
    const off = (Math.abs(z - MAST.z - 0.4 - belly) - 0.17 * this.fill) * 0.8;
    return Math.hypot(x - cx, y - cy, Math.max(off, 0)) + Math.min(off, 0) * (x === cx && Math.abs(y - cy) < 1e-6 ? 1 : 0);
  }
}

function deckGeometry(): THREE.BufferGeometry {
  const n = 30;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = 0.03 + (i / n) * 0.94;
    const w = deckHalfWidth(u);
    const z = -HALF + u * LENGTH;
    pos.push(-w, DECK_Y, z, w, DECK_Y, z);
    uv.push(-w * 0.5, u * 5, w * 0.5, u * 5);
  }
  for (let i = 0; i < n; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function tube(points: Array<[number, number, number]>, radius: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 16, radius, 6, false);
}

/** A faceless silhouette (no face or individual features), ~1.7 m tall. */
export function silhouetteGeometry(): THREE.BufferGeometry {
  const prof: Array<[number, number]> = [
    [0.0, 0.0],
    [0.3, 0.0],
    [0.28, 0.35],
    [0.23, 0.8],
    [0.21, 1.05],
    [0.24, 1.28],
    [0.22, 1.4],
    [0.13, 1.48],
    [0.0, 1.5],
  ];
  const body = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 9);
  body.scale(1.15, 1, 0.85);
  const head = new THREE.SphereGeometry(0.13, 9, 7);
  head.scale(1, 1.12, 1.05);
  head.translate(0, 1.62, 0);
  const parts = [body, head].map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    if (ng.attributes.uv) ng.deleteAttribute('uv');
    ng.computeVertexNormals();
    return ng;
  });
  const geo = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return geo;
}

/**
 * Where each sailor stands, and his way (x, z on the deck) to his place among those who gather
 * before the mast: round the mast, the cargo and the shelter. The places leave a gap for the
 * light (story.DECK_SPOT). `by`: the share of the gathering by which he has arrived; those at
 * the bow and the stern have further to go.
 */
const SAILORS: ReadonlyArray<{ way: ReadonlyArray<readonly [number, number]>; by: number }> = [
  { way: [[0, 2.7], [0.8, 1.7], [1.3, 0.67]], by: 0.6 },
  { way: [[-1.9, 1.6], [-1.31, -0.04]], by: 0.7 },
  { way: [[1.95, -0.2], [2.15, -0.7]], by: 0.7 },
  { way: [[-2.05, -2.1], [-1.55, -1.6]], by: 0.7 },
  { way: [[0.05, 8.2], [0, 2.9], [-0.75, 1.6], [-0.15, 0.72]], by: 1 },
  { way: [[2.25, -3.3], [1.91, -2.36]], by: 0.7 },
  { way: [[0, -9.8], [-1.25, -9.2], [-1.58, -8.6], [-1.68, -7.6], [-1.95, -6], [-2.25, -5.5], [-2.3, -2.9], [-1.7, -2.5], [-0.75, -2.45]], by: 1 },
];

/** A point of a way with `k` of its length done. */
function alongWay(way: ReadonlyArray<readonly [number, number]>, k: number, out: { x: number; z: number }): void {
  let length = 0;
  for (let i = 1; i < way.length; i++) length += Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]);
  let rest = length * k;
  for (let i = 1; i < way.length; i++) {
    const [a, b] = [way[i - 1], way[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = Math.min(1, rest / l);
    out.x = lerp(a[0], b[0], u);
    out.z = lerp(a[1], b[1], u);
    if (rest <= l) return;
    rest -= l;
  }
}

export interface ShipOptions {
  time: THREE.IUniform<number>;
  low: boolean;
}

export class Ship implements WorldSystem {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  readonly lantern: THREE.PointLight;
  private readonly lanternGlow: THREE.Mesh[] = [];
  private readonly lanternMat: THREE.MeshBasicMaterial;
  private readonly sail: THREE.Mesh;
  private readonly sailBase: Float32Array;
  private readonly sailors: THREE.InstancedMesh;
  private readonly sailorYaw: number[] = [];
  private readonly spot = { x: 0, z: 0 };
  private readonly textures: THREE.Texture[] = [];
  private readonly dummy = new THREE.Object3D();
  private gather = 0;
  /** What nobody can pass through, in the ship's own frame. */
  readonly solids: Body[] = hullBodies();
  private readonly sailBody = new SailBody();

  constructor(opts: ShipOptions) {
    this.object.name = 'LadenShip';
    const plank = createPlankTexture(opts.low ? 256 : 512);
    const plankDeck = plank.clone();
    plankDeck.needsUpdate = true;
    plankDeck.repeat.set(1, 1);
    const sailTex = createSailTexture(opts.low ? 128 : 256);
    this.textures.push(plank, plankDeck, sailTex);

    const hullMat = new THREE.MeshStandardMaterial({ map: plank, color: 0x8a7a68, roughness: 0.85, side: THREE.DoubleSide });
    hullMat.name = 'Hull';
    const hull = new THREE.Mesh(hullGeometry(), hullMat);
    hull.name = 'Hull';
    const deckMat = new THREE.MeshStandardMaterial({ map: plankDeck, color: 0x9a8a74, roughness: 0.9 });
    deckMat.name = 'Deck';
    const deck = new THREE.Mesh(deckGeometry(), deckMat);
    deck.name = 'Deck';

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x3e2f22, roughness: 0.85 });
    woodMat.name = 'Timber';
    const parts: THREE.BufferGeometry[] = [];
    // Stern post curling up and inward, and a lower stem at the bow.
    for (const [points, r] of [
      [[[0, 1.2, -HALF + 0.6], [0, 3.0, -HALF - 0.3], [0, 4.6, -HALF + 0.2], [0, 4.9, -HALF + 1.0]], 0.2],
      [[[0, 0.4, HALF - 0.4], [0, 2.2, HALF + 0.35], [0, 3.1, HALF + 0.2]], 0.17],
    ] as Array<[Array<[number, number, number]>, number]>) {
      parts.push(tube(points, r));
      this.solids.push(...bough(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 8, r));
    }
    // Mast and yard.
    const mast = new THREE.CylinderGeometry(0.14, 0.2, 12.6, 8);
    mast.translate(MAST.x, DECK_Y + 6.3, MAST.z);
    parts.push(mast);
    const yard = new THREE.CylinderGeometry(0.1, 0.1, 12.6, 6);
    yard.rotateZ(Math.PI / 2);
    yard.translate(MAST.x, DECK_Y + 11.4, MAST.z + 0.25);
    parts.push(yard);
    this.solids.push(rod([MAST.x, DECK_Y, MAST.z], [MAST.x, DECK_Y + 12.6, MAST.z], 0.2, 0.14), rod([MAST.x - 6.3, DECK_Y + 11.4, MAST.z + 0.25], [MAST.x + 6.3, DECK_Y + 11.4, MAST.z + 0.25], 0.1));
    // Gunwale rails.
    for (const side of [1, -1]) {
      const pts: Array<[number, number, number]> = [];
      for (let i = 0; i <= 10; i++) {
        const u = 0.06 + i * 0.088;
        const [x, y, z] = hullPoint(u, side);
        pts.push([x * 0.99, y + 0.05, z]);
      }
      parts.push(tube(pts, 0.09));
    }
    // Two steering oars at the stern quarters.
    for (const side of [1, -1]) {
      const shaft = new THREE.CylinderGeometry(0.08, 0.1, 6.4, 6);
      shaft.translate(0, -3.2, 0);
      shaft.rotateX(0.75);
      shaft.rotateZ(0.12 * side);
      shaft.translate(side * 2.3, 2.7, -HALF + 3.0);
      parts.push(shaft);
      const blade = new THREE.BoxGeometry(0.12, 2.0, 0.65);
      blade.translate(0, -5.6, 0);
      blade.rotateX(0.75);
      blade.rotateZ(0.12 * side);
      blade.translate(side * 2.3, 2.7, -HALF + 3.0);
      parts.push(blade);
      const along = (y: number): [number, number, number] => new THREE.Vector3(0, y, 0).applyEuler(new THREE.Euler(0.75, 0, 0.12 * side, 'ZYX')).add(new THREE.Vector3(side * 2.3, 2.7, -HALF + 3.0)).toArray();
      this.solids.push(rod(along(0), along(-6.4), 0.1), rod(along(-4.9), along(-6.3), 0.34));
    }
    // A small shelter at the stern.
    const hut = new THREE.BoxGeometry(2.4, 1.3, 2.2);
    hut.translate(0, DECK_Y + 0.65, -HALF + 3.6);
    parts.push(hut);
    const roof = new THREE.BoxGeometry(2.7, 0.12, 2.5);
    roof.translate(0, DECK_Y + 1.36, -HALF + 3.6);
    parts.push(roof);
    const timber = mergeGeometries(
      parts.map((g) => {
        const ng = g.index ? g.toNonIndexed() : g;
        if (ng !== g) g.dispose();
        if (ng.attributes.uv) ng.deleteAttribute('uv');
        return ng;
      }),
      false,
    ) as THREE.BufferGeometry;
    for (const g of parts) g.dispose();
    const timberMesh = new THREE.Mesh(timber, woodMat);
    timberMesh.name = 'Timbers';

    // Rigging.
    const top = new THREE.Vector3(MAST.x, DECK_Y + 12.4, MAST.z);
    const lines: number[] = [];
    const seg = (a: THREE.Vector3, b: THREE.Vector3): void => {
      lines.push(a.x, a.y, a.z, b.x, b.y, b.z);
      this.solids.push(rod(a.toArray(), b.toArray(), 0.03));
    };
    seg(top, new THREE.Vector3(0, 3.0, HALF + 0.2));
    seg(top, new THREE.Vector3(0, 4.6, -HALF + 0.3));
    for (const side of [1, -1]) {
      seg(top, new THREE.Vector3(side * 2.9, DECK_Y + 0.6, MAST.z - 1.0));
      seg(new THREE.Vector3(side * 6.2, DECK_Y + 11.4, MAST.z + 0.25), new THREE.Vector3(side * 2.8, DECK_Y + 0.6, -HALF + 6));
      seg(new THREE.Vector3(side * 5.4, DECK_Y + 4.1, MAST.z + 1.2), new THREE.Vector3(side * 2.6, DECK_Y + 0.6, MAST.z - 3.5));
    }
    const rigGeo = new THREE.BufferGeometry();
    rigGeo.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    const rigging = new THREE.LineSegments(rigGeo, new THREE.LineBasicMaterial({ color: 0x1a1410, transparent: true, opacity: 0.85 }));
    rigging.name = 'Rigging';

    // The square sail, set and filled with a gentle wind.
    const sailGeo = new THREE.PlaneGeometry(11, 7.2, 16, 10);
    sailGeo.translate(MAST.x, DECK_Y + 11.3 - 3.6, MAST.z + 0.4);
    this.sailBase = Float32Array.from(sailGeo.attributes.position.array as Float32Array);
    const sailMat = new THREE.MeshStandardMaterial({ map: sailTex, color: 0xd8ccb4, roughness: 0.95, side: THREE.DoubleSide });
    sailMat.name = 'Sail';
    this.sail = new THREE.Mesh(sailGeo, sailMat);
    this.sail.name = 'Sail';
    this.solids.push(this.sailBody);

    // Cargo: jars (amphorae) and bales — "laden".
    const jarProfile = [
      [0.0, 0.0],
      [0.06, 0.02],
      [0.17, 0.25],
      [0.26, 0.55],
      [0.25, 0.8],
      [0.14, 0.98],
      [0.07, 1.05],
      [0.08, 1.2],
      [0.0, 1.2],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const jarGeo = new THREE.LatheGeometry(jarProfile, 10);
    const jarMat = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.8 });
    jarMat.name = 'Jars';
    const rng = createRng(9901);
    const jarCount = 30;
    const jars = new THREE.InstancedMesh(jarGeo, jarMat, jarCount);
    jars.name = 'CargoJars';
    let n = 0;
    for (let row = 0; row < 5 && n < jarCount; row++) {
      for (let col = 0; col < 6 && n < jarCount; col++) {
        const z = -5.6 + row * 0.62;
        const x = -1.55 + col * 0.62;
        if (Math.abs(x - 0.7) < 0.7 && z > -4 && z < -2.4) continue; // keep the light's spot clear
        this.dummy.position.set(x + (rng() - 0.5) * 0.08, DECK_Y, z + (rng() - 0.5) * 0.08);
        this.dummy.rotation.set((rng() - 0.5) * 0.08, rng() * 6.28, (rng() - 0.5) * 0.08);
        this.dummy.scale.setScalar(0.85 + rng() * 0.2);
        this.dummy.updateMatrix();
        jars.setMatrixAt(n++, this.dummy.matrix);
      }
    }
    jars.count = n;
    jars.instanceMatrix.needsUpdate = true;
    jars.computeBoundingSphere();
    const baleGeo = new THREE.BoxGeometry(1.1, 0.7, 0.8);
    const baleMat = new THREE.MeshStandardMaterial({ color: 0x6e604c, roughness: 1 });
    baleMat.name = 'Bales';
    const bales = new THREE.InstancedMesh(baleGeo, baleMat, 10);
    bales.name = 'CargoBales';
    for (let i = 0; i < 10; i++) {
      const x = i % 2 === 0 ? -1.1 : 1.1;
      const z = 3.4 + Math.floor(i / 2) * 0.95;
      this.dummy.position.set(x, DECK_Y + 0.35 + (i >= 8 ? 0.7 : 0), z);
      this.dummy.rotation.set(0, (rng() - 0.5) * 0.2, 0);
      this.dummy.scale.set(1, 1, 1);
      this.dummy.updateMatrix();
      bales.setMatrixAt(i, this.dummy.matrix);
    }
    bales.instanceMatrix.needsUpdate = true;
    bales.computeBoundingSphere();

    // Lanterns: small warm glows and one point light.
    this.lanternMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, toneMapped: false });
    this.lanternMat.name = 'LanternGlow';
    const glowGeo = new THREE.SphereGeometry(0.13, 10, 8);
    for (const p of [
      [0, DECK_Y + 2.1, -HALF + 2.3],
      [0.25, DECK_Y + 3.0, MAST.z + 0.3],
    ]) {
      const m = new THREE.Mesh(glowGeo, this.lanternMat);
      m.position.set(p[0], p[1], p[2]);
      this.lanternGlow.push(m);
    }
    this.lantern = new THREE.PointLight(0xffb066, 0, 34, 1.8);
    this.lantern.position.set(0, DECK_Y + 2.6, -2.0);
    this.lantern.name = 'ShipLantern';

    // Sailors: faceless silhouettes standing about the deck.
    const sailorMat = new THREE.MeshStandardMaterial({ color: 0x3a3029, roughness: 1 });
    sailorMat.name = 'Sailors';
    this.sailors = new THREE.InstancedMesh(silhouetteGeometry(), sailorMat, SAILORS.length);
    this.sailors.name = 'Sailors';
    this.sailors.frustumCulled = false;
    for (let i = 0; i < SAILORS.length; i++) this.sailorYaw.push(rng() * 6.28);

    // Picking proxy.
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(BEAM * 2, 6, LENGTH), new THREE.MeshBasicMaterial({ visible: false }));
    proxy.position.set(0, 2, 0);
    proxy.userData.hotspot = 'ship';
    const sailProxy = new THREE.Mesh(new THREE.BoxGeometry(11, 7.5, 1), new THREE.MeshBasicMaterial({ visible: false }));
    sailProxy.position.set(0, DECK_Y + 7.6, MAST.z + 0.6);
    sailProxy.userData.hotspot = 'ship';
    this.object.add(hull, deck, timberMesh, rigging, this.sail, jars, bales, ...this.lanternGlow, this.lantern, this.sailors, proxy, sailProxy);
    this.pickables.push(proxy, sailProxy);
    this.placeSailors(0, 0);
  }

  /** Sailors stand about the deck; with `gather` they draw together around the mast (the casting of lots, 37:141). */
  private placeSailors(gather: number, time: number): void {
    const cx = 0.3;
    const cz = -1.2;
    for (const [i, { way, by }] of SAILORS.entries()) {
      const k = by === 1 ? gather : smoothstep(0, by, gather);
      alongWay(way, k, this.spot);
      const { x, z } = this.spot;
      const faceCentre = Math.atan2(cx - x, cz - z);
      this.dummy.position.set(x, DECK_Y, z);
      this.dummy.rotation.set(0, lerp(this.sailorYaw[i], faceCentre, k) + Math.sin(time * 0.4 + i) * 0.05, 0);
      this.dummy.scale.setScalar(0.96 + (i % 3) * 0.03);
      this.dummy.updateMatrix();
      this.sailors.setMatrixAt(i, this.dummy.matrix);
    }
    this.sailors.instanceMatrix.needsUpdate = true;
  }

  /** Sets the bodies as the sail is set at this moment of the story. */
  trim(st: StoryState): void {
    this.sailBody.moored = st.ship.moored;
    this.sailBody.fill = st.ship.moored ? 0.35 : 1;
  }

  setPose(st: StoryState, time: number, reducedMotion: boolean): void {
    const s = st.ship;
    this.object.visible = s.visible;
    if (!s.visible) {
      this.lantern.intensity = 0;
      return;
    }
    this.object.position.set(s.pos.x, s.pos.y, s.pos.z);
    this.object.rotation.set(-s.pitch, s.yaw, s.roll, 'YXZ');
    const flicker = reducedMotion ? 1 : 0.9 + 0.07 * Math.sin(time * 9.1) + 0.05 * Math.sin(time * 23.7);
    this.lantern.intensity = s.lantern * 26 * flicker;
    this.lanternMat.color.setRGB(1, 0.76, 0.48).multiplyScalar(0.4 + 1.6 * s.lantern * flicker);
    if (Math.abs(s.gather - this.gather) > 0.001 || !reducedMotion) {
      this.gather = s.gather;
      this.placeSailors(s.gather, time);
    }
    // Sail: billows forward with a slow breathing in the wind (furled a little when moored).
    const pos = this.sail.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const fill = s.moored ? 0.35 : 1;
    const breathe = reducedMotion ? 0 : Math.sin(time * 0.9) * 0.12 + Math.sin(time * 2.3) * 0.04;
    for (let i = 0; i < pos.count; i++) {
      const bx = this.sailBase[i * 3];
      const by = this.sailBase[i * 3 + 1];
      const u = bx / 5.5;
      const v = (DECK_Y + 11.3 - by) / 7.2;
      const belly = (1 - u * u) * Math.sin(Math.min(1, v) * Math.PI * 0.9) * (1.3 + breathe) * fill;
      arr[i * 3 + 2] = this.sailBase[i * 3 + 2] + belly;
      arr[i * 3 + 1] = by + (s.moored ? v * v * 1.8 : 0);
    }
    pos.needsUpdate = true;
    this.sail.geometry.computeVertexNormals();
  }

  update(_ctx: FrameContext): void {
    /* driven by setPose */
  }

  dispose(): void {
    for (const t of this.textures) t.dispose();
    this.object.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = (m as { material?: THREE.Material | THREE.Material[] }).material;
      if (mat) for (const x of Array.isArray(mat) ? mat : [mat]) x.dispose();
    });
    this.lantern.dispose();
    this.object.removeFromParent();
  }
}

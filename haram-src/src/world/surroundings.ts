// Scenery beyond the mosque: the surrounding city, the hills of Makkah, and the clock tower.
//
// All of it is schematic backdrop — generic blocks and hills give a sense of place and scale,
// and are not a map of the real city. The clock tower is a simplified outline at an
// approximate distance (see layout.ts).

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  InstancedMesh,
  Matrix4,
  PlaneGeometry,
  Shape,
  Quaternion,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type Material,
} from 'three';
import { BALCONY, CLOCK_TOWER, WORLD_BOUNDS, type Vec2 } from '../data/layout';
import { ABDULLAH_OUTLINE, LANDMARKS, NORTH_OUTLINE } from '../data/plan-data';
import { bounds, pairs } from '../data/polygon';
import { INSCRIPTION_ROWS, type InscriptionRow } from './clock-face';
import { crescent, extrudeAlong, placeRotY, pointedArch, translation, type StaticBatcher } from './geometry';
import type { MaterialLibrary } from './materials';

/** The middle of everything mapped: the mosque, its expansions and the Abraj Al-Bait. */
const CENTER = { x: -150, z: -90 };

/** Areas the generic city keeps clear: the mapped buildings and the mosque's expansions. */
const OCCUPIED = [
  ...LANDMARKS.map((l) => bounds(pairs(l.outline))),
  bounds(ABDULLAH_OUTLINE),
  bounds(NORTH_OUTLINE),
];

function occupied(x: number, z: number, w: number, d: number, margin: number): boolean {
  return OCCUPIED.some((b) => x + w > b.minX - margin && x - w < b.maxX + margin && z + d > b.minZ - margin && z - d < b.maxZ + margin);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** City blocks: one instanced mesh, so hundreds of buildings cost a single draw call. */
export function buildCity(materials: MaterialLibrary, detail: 'full' | 'reduced'): InstancedMesh {
  const count = detail === 'full' ? 420 : 150;
  const geometry = new BoxGeometry(1, 1, 1);
  geometry.translate(0, 0.5, 0);
  const mesh = new InstancedMesh(geometry, materials.city as Material, count);
  const random = mulberry32(2024);
  const matrix = new Matrix4();
  const q = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const palette = ['#efe9dd', '#e6dccb', '#f4f1ea', '#d9cdb8', '#e9e2d6', '#cfc4b2'].map((c) => new Color(c));
  let placed = 0;
  let attempts = 0;
  while (placed < count && attempts < count * 20) {
    attempts++;
    const angle = random() * Math.PI * 2;
    const radius = 600 + Math.pow(random(), 0.9) * 560;
    const x = CENTER.x + Math.cos(angle) * radius;
    const z = CENTER.z + Math.sin(angle) * radius;
    const w = 18 + random() * 34;
    const d = 18 + random() * 34;
    // Keep the plazas and the mapped buildings clear.
    if (x + w > WORLD_BOUNDS.minX - 14 && x - w < WORLD_BOUNDS.maxX + 14 && z + d > WORLD_BOUNDS.minZ - 14 && z - d < WORLD_BOUNDS.maxZ + 14) continue;
    if (occupied(x, z, w, d, 12)) continue;
    const h = 14 + Math.pow(random(), 2.2) * 70;
    q.setFromAxisAngle(up, (random() - 0.5) * 0.5);
    matrix.compose(new Vector3(x, 0, z), q, new Vector3(w, h, d));
    mesh.setMatrixAt(placed, matrix);
    mesh.setColorAt(placed, palette[Math.floor(random() * palette.length)]);
    placed++;
  }
  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

/** Smooth value noise (deterministic), for the terrain. */
function valueNoise(seed: number): (x: number, z: number) => number {
  const hash = (ix: number, iz: number) => {
    let h = (ix * 374761393 + iz * 668265263 + seed * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const fade = (t: number) => t * t * (3 - 2 * t);
  return (x, z) => {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = fade(x - ix);
    const fz = fade(z - iz);
    const a = hash(ix, iz) + (hash(ix + 1, iz) - hash(ix, iz)) * fx;
    const b = hash(ix, iz + 1) + (hash(ix + 1, iz + 1) - hash(ix, iz + 1)) * fx;
    return a + (b - a) * fz;
  };
}

function smooth(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * The land around: Makkah lies in a valley ringed by bare, rugged mountains. A flat valley floor
 * under the city (just below the mosque's paving), rising at the city's edge into ridged rocky
 * mountains cut by gullies. Their haze is baked into the vertex colours, so they read the same on every
 * quality tier (the material ignores the fog). Generic, not a map of the real mountains.
 */
export function buildHills(detail: 'full' | 'reduced' = 'full'): BufferGeometry {
  const around = detail === 'full' ? 420 : 220;
  // Rings: the flat valley floor in one step, then close together where the slopes are nearest.
  const radii = [0, 900];
  const rings = detail === 'full' ? 64 : 34;
  for (let i = 1; i <= rings; i++) radii.push(900 + 3300 * Math.pow(i / rings, 1.55));
  const noise = [valueNoise(3), valueNoise(7), valueNoise(11), valueNoise(19), valueNoise(23), valueNoise(29)];
  const ridged = (x: number, z: number) => {
    let sum = 0;
    let amplitude = 1;
    let norm = 0;
    let scale = 1 / 950;
    let previous = 1;
    for (const n of noise) {
      // Each finer ridge is strongest along the crest of the one before it, as erosion leaves them.
      const ridge = 1 - Math.abs(2 * n(x * scale + z * scale * 0.21, z * scale - x * scale * 0.17) - 1);
      sum += ridge * amplitude * (0.45 + 0.55 * previous);
      norm += amplitude;
      previous = ridge;
      amplitude *= 0.52;
      scale *= 2.07;
    }
    return Math.pow(sum / norm, 1.5);
  };
  const count = radii.length * (around + 1);
  const position = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const colors = new Float32Array(count * 3);
  const shape = new Float32Array(count);
  radii.forEach((r, ring) => {
    for (let k = 0; k <= around; k++) {
      const angle = (k / around) * Math.PI * 2;
      const x = CENTER.x + Math.cos(angle) * r;
      const z = CENTER.z + Math.sin(angle) * r;
      // The mountains' foot wanders in and out around the city.
      const foot = 1150 + 120 * Math.sin(3 * angle + 1) + 70 * Math.sin(7 * angle + 2.3);
      const rise = smooth(foot, foot + 700, r);
      const n = ridged(x, z);
      const h = rise * (70 + 430 * n) + rise * rise * 40 * noise[0](x / 260, z / 260);
      const i = ring * (around + 1) + k;
      position.set([x, rise > 0.001 ? h - 0.6 : -0.6, z], i * 3);
      uv.set([x / 95, (z + h * 1.3) / 95], i * 2);
      shape[i] = rise < 0.02 ? -1 : n;
    }
  });
  const index: number[] = [];
  for (let ring = 0; ring + 1 < radii.length; ring++) {
    for (let k = 0; k < around; k++) {
      const a = ring * (around + 1) + k;
      const b = a + around + 1;
      if (ring > 0) index.push(a, a + 1, b);
      index.push(a + 1, b + 1, b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('uv', new BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  const normal = geometry.getAttribute('normal');
  // The rock texture multiplies these: its own mid grey is made up for here.
  const ROCK_TEXTURE_LIFT = 2.1;
  const valley = new Color('#e9e2d6');
  const rockDark = new Color('#726a63');
  const rockLight = new Color('#c9beb0');
  const scree = new Color('#d6c8b2');
  const haze = new Color('#eef1f5');
  const c = new Color();
  for (let i = 0; i < count; i++) {
    const x = position[i * 3];
    const z = position[i * 3 + 2];
    const r = Math.hypot(x - CENTER.x, z - CENTER.z);
    const n = shape[i];
    if (n < 0) c.copy(valley);
    else {
      // Crests are bleached, gullies dark; sand and scree lie where it is less steep.
      c.copy(rockDark).lerp(rockLight, Math.min(1, n * 1.35 + (noise[1](x / 90, z / 90) - 0.5) * 0.3));
      c.lerp(scree, smooth(0.72, 0.95, normal.getY(i)) * 0.6);
    }
    c.lerp(haze, smooth(1400, 4000, r) * 0.75);
    c.multiplyScalar(ROCK_TEXTURE_LIFT).toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return geometry;
}

const FAR = { castShadow: false, receiveShadow: false } as const;

function raised(outline: readonly Vec2[], y0: number, y1: number, grow = 0): BufferGeometry {
  const cx = outline.reduce((sum, p) => sum + p.x, 0) / outline.length;
  const cz = outline.reduce((sum, p) => sum + p.z, 0) / outline.length;
  const shape = new Shape(
    outline.map((p) => {
      const r = Math.hypot(p.x - cx, p.z - cz) || 1;
      const k = (r + grow) / r;
      return new Vector2(cx + (p.x - cx) * k, -(cz + (p.z - cz) * k));
    })
  );
  const geometry = new ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, y0, 0);
  return geometry;
}

const STONE = { light: '#d8b390', warm: '#b98f6d', dark: '#4b3a30', green: '#4d6a60', white: '#efe9dc' } as const;

/** The crown of one of the Abraj al-Bait's towers: a stone cornice, a green parapet and a row of finials. */
function towerCrown(batch: StaticBatcher, outline: readonly Vec2[], top: number): void {
  batch.add(raised(outline, top - 8, top - 6.4, 1.3), 'towerParts', { ...FAR, tint: STONE.light });
  batch.add(raised(outline, top - 6.2, top - 5.7, 1.5), 'nightLamp', FAR);
  batch.add(raised(outline, top - 3.4, top - 0.6, 1.9), 'towerParts', { ...FAR, tint: STONE.warm });
  batch.add(raised(outline, top - 0.6, top + 2.2, 2.6), 'towerParts', { ...FAR, tint: STONE.green });
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.max(1, Math.round(length / 9));
    for (let k = 0; k < count; k++) {
      const t = k / count;
      const cone = new ConeGeometry(1.1, k % 2 ? 4 : 6.5, 6);
      batch.add(cone, 'towerParts', { ...FAR, tint: STONE.green, matrix: translation(a.x + (b.x - a.x) * t, top + (k % 2 ? 4.2 : 5.4), a.z + (b.z - a.z) * t) });
    }
  });
}

/** The great doorway in the middle of the Abraj al-Bait's front: a dark block with one tall pointed arch. */
function abrajPortal(batch: StaticBatcher, outline: readonly Vec2[], top: number): void {
  const { minX, maxX, minZ } = bounds([...outline]);
  const middle = (minX + maxX) / 2;
  batch.add(raised(outline, 0, top), 'towerParts', { ...FAR, tint: '#5d4c41' });
  batch.add(raised(outline, top, top + 1.6, 1), 'towerParts', { ...FAR, tint: STONE.light });
  const face = (half: number, y0: number, spring: number, tint: string, out: number, u = 0) => {
    const shape = new Shape();
    shape.moveTo(-half, y0);
    shape.lineTo(-half, spring);
    for (const p of pointedArch(-half, half, spring, 10).slice(1)) shape.lineTo(p.x, p.y);
    shape.lineTo(half, y0);
    shape.closePath();
    batch.add(extrudeAlong(shape, { x: middle + u, z: minZ }, { x: -1, z: 0 }, { x: 0, z: -1 }, out), 'towerParts', { ...FAR, tint });
  };
  face(7.4, 0, 24, STONE.light, 0.35);
  face(6.7, 0, 24, '#2b2320', 0.5);
  face(4.9, 0, 17, STONE.warm, 0.65);
  face(4.3, 0, 17, '#17191a', 0.8);
  for (const u of [-11.4, 11.4]) {
    for (const y of [4, 17, 30]) {
      face(2.5, y, y + 6, STONE.light, 0.35, u);
      face(2, y + 0.5, y + 6, '#3f6a68', 0.5, u);
    }
  }
  for (const u of [-6, -2, 2, 6]) face(1.3, 41, 46, '#5f918b', 0.4, u);
}

/**
 * The buildings around the mosque, from the map data: each outline raised between its mapped
 * heights (the Abraj Al-Bait podium and towers, the hotels, the Safa Palace…). The Abraj Al-Bait's
 * stone and glass, crowns and great doorway follow photographs of it.
 */
export function buildLandmarks(batch: StaticBatcher): void {
  for (const landmark of LANDMARKS) {
    const outline: Vec2[] = pairs(landmark.outline);
    const b = bounds(outline);
    const { name, y0, y1 } = landmark;
    const abraj = b.minX > -255 && b.maxX < 125 && b.minZ > 290 && b.maxZ < 515;
    if (abraj && Math.abs(b.minX + 81.3) < 1 && y1 === 55) abrajPortal(batch, outline, y1);
    else if (abraj && y0 > 200) continue; // (the towers' crowns: towerCrown)
    else if (/^Abraj Al Bait/.test(name)) {
      batch.add(raised(outline, y0, y1), 'tower', { receiveShadow: false });
      towerCrown(batch, outline, y1);
    } else {
      const grand = abraj || /Abraj|Palace/.test(name);
      batch.add(raised(outline, y0, y1), grand ? 'podium' : 'city', { receiveShadow: false });
      if (y1 < 25) continue;
      batch.add(raised(outline, y1 - 2.2, y1 - 1, grand ? 1.1 : 0.7), 'towerParts', { ...FAR, tint: grand ? STONE.light : '#e6d8c2' });
      batch.add(raised(outline, y1 - 1, y1 + 1.1, grand ? 1.7 : 0.9), 'towerParts', { ...FAR, tint: grand ? '#e2c09c' : '#f0e5d3' });
    }
  }
}

/** The Makkah Royal Clock Tower, rising from the Abraj Al-Bait podium (see buildLandmarks). */
export function buildClockTower(batch: StaticBatcher): void {
  const { x, z, base, shaftHalf, clockCenterY, clockRadius, inscription, height } = CLOCK_TOWER;
  const opts = FAR;
  const part = (geometry: BufferGeometry, tint: string, cx = x, y = 0, cz = z) => batch.add(geometry, 'towerParts', { ...opts, tint, matrix: translation(cx, y, cz) });
  const block = (half: number, y0: number, y1: number, tint: string) => part(new BoxGeometry(half * 2, y1 - y0, half * 2), tint, x, (y0 + y1) / 2);

  // The shaft, in glass between stone piers, and the gallery that steps out under the clock.
  const clockBottom = clockCenterY - clockRadius - 6;
  const textY = clockCenterY + clockRadius + inscription.gap + inscription.height / 2;
  const crownBottom = textY + inscription.height / 2 + 4;
  const gallery = clockBottom - 34;
  batch.add(new BoxGeometry(shaftHalf * 2, gallery - base, shaftHalf * 2), 'distant', { matrix: translation(x, (base + gallery) / 2, z), ...opts });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) part(new BoxGeometry(7, gallery - base, 7), STONE.warm, x + sx * (shaftHalf - 2.6), (base + gallery) / 2, z + sz * (shaftHalf - 2.6));
  block(shaftHalf + 1, gallery, gallery + 3, STONE.light);
  block(shaftHalf, gallery + 3, clockBottom, STONE.warm);
  block(shaftHalf + 2, gallery + 14, gallery + 16, STONE.light);
  block(shaftHalf + 3.4, gallery + 24, gallery + 27, STONE.light);
  // Two rows of tall arched windows round the gallery.
  for (const [y, tall, out] of [
    [gallery + 4, 9, 0.2],
    [gallery + 17, 6.4, 0.2],
  ]) {
    for (let k = -5; k <= 5; k++) {
      for (const [dx, dz] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        const w = new BoxGeometry(dx ? 0.8 : 3, tall, dx ? 3 : 0.8);
        part(w, k % 5 === 0 ? '#5f918b' : '#3a3230', x + (dx ? dx * (shaftHalf + out) : k * 4.4), y + tall / 2, z + (dx ? k * 4.4 : dz * (shaftHalf + out)));
      }
    }
  }

  // The clock block: dark stone, each dial on a gilded square, a white gable with the lettering over it.
  block(shaftHalf + 2, clockBottom, crownBottom, STONE.dark);
  const plate = clockRadius + 2.6;
  for (const [dx, dz] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const face = (w: number, h: number, y: number, out: number, tint: string) =>
      part(new BoxGeometry(dx ? 0.3 : w, h, dx ? w : 0.3), tint, x + dx * (shaftHalf + 2 + out), y, z + dz * (shaftHalf + 2 + out));
    face(plate * 2 + 2, plate * 2 + 2, clockCenterY, 0, '#8a6a2c');
    face(plate * 2, plate * 2, clockCenterY, 0.6, '#cfa851');
    face(inscription.width + 5, inscription.height + 3, textY, 0.95, STONE.white);
    // The gable's arched top.
    const gable = new CylinderGeometry(inscription.width / 2 + 2.5, inscription.width / 2 + 2.5, 1.4, 40, 1, false, 0, Math.PI);
    gable.rotateZ(Math.PI / 2);
    gable.rotateY(Math.PI / 2);
    gable.rotateX(0);
    gable.scale(1, 0.42, 1);
    if (dx) gable.rotateY(Math.PI / 2);
    part(gable, STONE.white, x + dx * (shaftHalf + 1.4), textY + inscription.height / 2 + 1.4, z + dz * (shaftHalf + 1.4));
  }
  // Four turrets at its corners, with white domes and gilded finials.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [tx, tz] = [x + sx * (shaftHalf + 3.4), z + sz * (shaftHalf + 3.4)];
      const top = crownBottom + 3;
      part(new CylinderGeometry(4.6, 4.6, top - clockBottom + 6, 8), '#5b4437', tx, (top + clockBottom - 6) / 2, tz);
      for (const y of [clockBottom - 5, clockCenterY - 12, clockCenterY + 12, top]) part(new CylinderGeometry(5.3, 5.3, 1.6, 8), '#c49a4a', tx, y, tz);
      part(new SphereGeometry(4.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, 1), STONE.white, tx, top + 0.8, tz);
      part(new ConeGeometry(0.9, 8, 8), '#d9b04e', tx, top + 9.5, tz);
    }
  }
  // Above: a stone drum, the dome of green glass with its gilded ribs, and the golden spire.
  block(shaftHalf - 3, crownBottom, crownBottom + 8, STONE.warm);
  const drum = crownBottom + 8;
  const dome = height - 23 - 74 - 20;
  part(new CylinderGeometry(17, 19, dome - drum, 16), STONE.light, x, (drum + dome) / 2, z);
  part(new CylinderGeometry(18.6, 18.6, 2, 16), '#c49a4a', x, dome, z);
  part(new SphereGeometry(16.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.28, 1), '#3f7f86', x, dome + 0.5, z);
  for (let k = 0; k < 8; k++) {
    const rib = new TorusGeometry(16.7, 0.55, 5, 20, Math.PI / 2);
    rib.scale(1, 1.28, 1);
    rib.rotateY((k / 8) * Math.PI * 2);
    part(rib, '#d9b04e', x, dome + 0.5, z);
    const post = new CylinderGeometry(0.9, 1.5, 58, 6);
    const a = (k / 8) * Math.PI * 2;
    part(post, '#d3a642', x + Math.cos(a) * 4.6, dome + 47, z + Math.sin(a) * 4.6);
  }
  part(new CylinderGeometry(3, 5.4, 58, 12), '#b98a34', x, dome + 47, z);
  for (const [y, r] of [
    [dome + 20, 7.4],
    [dome + 48, 6.6],
    [dome + 76, 7.6],
  ]) part(new CylinderGeometry(r, r * 0.86, 3, 12), '#e2bb5c', x, y, z);
  part(new ConeGeometry(4.8, height - 23 - dome - 77.5, 10), '#d9b04e', x, (height - 23 + dome + 77.5) / 2, z);
  batch.add(crescent(11.5, 2.2), 'gold', { matrix: translation(x, height - 11.5, z), uv: 'keep', ...opts });

  // Clock faces on all four sides: "Allahu akbar" above the north and south dials, the Shahada
  // above the east and west ones (see clock-face.ts). Set half a metre proud of the block, as
  // finer offsets flicker at this distance.
  const faceOffset = shaftHalf + 3.4;
  const sides: [number, number, number, InscriptionRow][] = [
    [0, -faceOffset, Math.PI, 'takbir'],
    [0, faceOffset, 0, 'takbir'],
    [faceOffset, 0, Math.PI / 2, 'shahada'],
    [-faceOffset, 0, -Math.PI / 2, 'shahada'],
  ];
  for (const [dx, dz, rotation, row] of sides) {
    batch.add(new CircleGeometry(clockRadius, 64), 'clockDial', {
      matrix: placeRotY(x + dx, clockCenterY, z + dz, rotation),
      uv: 'keep',
      ...opts,
    });
    const ring = new TorusGeometry(clockRadius, 0.9, 6, 64);
    batch.add(ring, 'gold', { matrix: placeRotY(x + dx * 1.01, clockCenterY, z + dz * 1.01, rotation), uv: 'keep', ...opts });

    const lettering = new PlaneGeometry(inscription.width, inscription.height);
    const uv = lettering.getAttribute('uv');
    const { v0, v1 } = INSCRIPTION_ROWS[row];
    for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + uv.getY(i) * (v1 - v0));
    batch.add(lettering, 'clockText', { matrix: placeRotY(x + dx, textY, z + dz, rotation), uv: 'keep', ...opts });
  }
}

/**
 * The viewing balcony under the north clock face (see BALCONY in layout.ts): a marble floor, a
 * glass balustrade with a metal handrail on its three open sides, and a glazed wall behind.
 */
export function buildBalcony(batch: StaticBatcher): void {
  const { minX, maxX, innerZ, depth, floorY, railHeight } = BALCONY;
  const opts = { castShadow: false, receiveShadow: false } as const;
  const width = maxX - minX;
  const cx = (minX + maxX) / 2;
  const outerZ = innerZ - depth;
  const midZ = innerZ - depth / 2;
  const add = (w: number, h: number, d: number, x: number, y: number, z: number, key: 'marbleWhite' | 'glass' | 'window' | 'distant') =>
    batch.add(new BoxGeometry(w, h, d), key, { matrix: translation(x, y, z), ...opts });

  add(width, 0.5, depth, cx, floorY - 0.25, midZ, 'marbleWhite');
  // The tower's face behind the balcony, up to the clock block, running on past the balcony's
  // ends: drawn in the balcony's own pass, as the tower is clipped within 2 m in the far pass.
  const wallHeight = CLOCK_TOWER.clockCenterY - CLOCK_TOWER.clockRadius - 6 - floorY;
  add(width + 6, wallHeight, 0.1, cx, floorY + wallHeight / 2, innerZ - 0.05, 'distant');
  // Balustrade: frameless glass with a slim dark handrail, and posts only at the corners, so
  // nothing stands between the visitor and the view of the mosque below.
  const railY = floorY + railHeight;
  add(width, railHeight, 0.03, cx, floorY + railHeight / 2, outerZ, 'glass');
  add(width + 0.05, 0.05, 0.05, cx, railY, outerZ, 'window');
  for (const x of [minX, maxX]) {
    add(0.03, railHeight, depth, x, floorY + railHeight / 2, midZ, 'glass');
    add(0.05, 0.05, depth, x, railY, midZ, 'window');
    add(0.07, railHeight, 0.07, x, floorY + railHeight / 2, outerZ, 'window');
  }
}

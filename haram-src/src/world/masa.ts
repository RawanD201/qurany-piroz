// The Mas'a with Safa and Marwah, as they look today: a gallery some forty metres wide in two halves,
// one for each direction, with rows of square marble piers under deep beams and coffers, bell lamps on
// long rods, the green tubes over the stretch where men hasten, the broad slab of Safa's bedrock under
// a great round opening, and Marwah's steep dark rock behind glass.
//
// Where it stands, its outline and the way's length are the mapped and published ones; the piers'
// spacing, the pattern of the ceiling and the rocks' exact shapes are a likeness from photographs.

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Matrix4,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HALL, MASA, WALL_THICKNESS, masaAxis, masaPoint, type Vec2 } from '../data/layout';
import { MARWAH_CENTER, MASA_OUTLINE, SAFA_CENTER } from '../data/plan-data';
import { rayDistance } from '../data/polygon';
import { exteriorWalls, masaBays, masaColumns, masaPiers, masaRails, masaSharedEdges, toMasa } from '../data/structure';
import { ROCK_FENCE, ROCK_RADIUS } from '../physics/build-colliders';
import { hash2, smoothstep } from './canvas';
import { archBetween } from './arches';
import { flatCeiling, placeRotY, scaleUVs, slab, translation, type StaticBatcher } from './geometry';
import { MASA_SHEET } from './masa-textures';
import { Sheet, addSheet } from './sheet';

const TAU = Math.PI * 2;
const LIE_FLAT = new Matrix4().makeRotationX(Math.PI / 2);
const PLAIN = { uv: 'keep', castShadow: false } as const;
const LAMP = { uv: 'keep', castShadow: false, receiveShadow: false } as const;

/** Height of the green tubes. */
const GREEN_Y = 8.9;

const axis = masaAxis();
const across: Vec2 = { x: -axis.dir.z, z: axis.dir.x };
const at = (along: number, side: number): Vec2 => masaPoint(along / axis.length, side);

const sheet = (batch: StaticBatcher, draw: (s: Sheet) => void, castShadow = false) => addSheet(batch, 'masa', draw, castShadow);

/** Lays the coffers along the way instead of along the compass. */
function alignCoffers(g: BufferGeometry): BufferGeometry {
  const position = g.getAttribute('position');
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    const p = toMasa({ x: position.getX(i), z: position.getZ(i) });
    uv.set([p.side / 4, (p.along - MASA.firstBay) / 4], i * 2);
  }
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
}

function circle(c: Vec2, r: number, segments = 64): Vec2[] {
  return Array.from({ length: segments }, (_, i) => ({ x: c.x + Math.cos((i / segments) * TAU) * r, z: c.z + Math.sin((i / segments) * TAU) * r }));
}

// ---- piers, beams, walls ----------------------------------------------------------------------------

function pier(batch: StaticBatcher, p: Vec2): void {
  const half = MASA.pier / 2;
  sheet(
    batch,
    (s) => {
      const corner = (u: number, v: number): Vec2 => ({ x: p.x + axis.dir.x * u * half + across.x * v * half, z: p.z + axis.dir.z * u * half + across.z * v * half });
      const c = [corner(-1, -1), corner(-1, 1), corner(1, 1), corner(1, -1)];
      for (let k = 0; k < 4; k++) s.strip(MASA_SHEET.pier, c[k], c[(k + 1) % 4], 0, MASA.beam, 10);
    },
    true
  );
  // The capital's slab, wider than the pier.
  batch.add(new BoxGeometry(MASA.pier + 0.3, 0.16, MASA.pier + 0.3), 'marbleWhite', { matrix: placeRotY(p.x, MASA.beam - 0.08, p.z, axis.angle), castShadow: false });
}

/** A beam from a to b: its two sides, and its underside. */
function beam(s: Sheet, a: Vec2, b: Vec2, width: number, y: number): void {
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  if (length < 0.5) return;
  const out = { x: (-(b.z - a.z) / length) * (width / 2), z: ((b.x - a.x) / length) * (width / 2) };
  s.strip(MASA_SHEET.beam, { x: a.x + out.x, z: a.z + out.z }, { x: b.x + out.x, z: b.z + out.z }, y, MASA.ceiling);
  s.strip(MASA_SHEET.beam, { x: b.x - out.x, z: b.z - out.z }, { x: a.x - out.x, z: a.z - out.z }, y, MASA.ceiling);
  s.under(MASA_SHEET.soffit, a, b, width, y);
}

function buildFrame(batch: StaticBatcher): void {
  const outline = [...MASA_OUTLINE];
  for (const p of [...masaPiers(), ...masaColumns()]) pier(batch, p);

  const bays = masaBays();
  const reach = (along: number, sign: 1 | -1) => {
    const d = rayDistance(at(along, 0), { x: across.x * sign, z: across.z * sign }, outline, true);
    return Number.isFinite(d) ? d : MASA.halfWidth;
  };
  bays.forEach((along, k) => {
    sheet(batch, (s) => {
      // Across the way, over each pair of piers and on to the walls.
      beam(s, at(along, -reach(along, -1)), at(along, reach(along, 1)), 1.1, MASA.beam);
      const next = bays[k + 1];
      if (next === undefined) return;
      for (const side of [-MASA.halfWidth, 0, MASA.halfWidth]) beam(s, at(along + 0.55, side), at(next - 0.55, side), 0.9, MASA.beam + 0.25);
    });
  });

  // The balustrades between the middle piers.
  for (const { a, b } of masaRails()) {
    const trim = (MASA.pier / 2) / Math.hypot(b.x - a.x, b.z - a.z);
    const from = { x: a.x + (b.x - a.x) * trim, z: a.z + (b.z - a.z) * trim };
    const to = { x: b.x + (a.x - b.x) * trim, z: b.z + (a.z - b.z) * trim };
    const mid = { x: (from.x + to.x) / 2, z: (from.z + to.z) / 2 };
    const length = Math.hypot(to.x - from.x, to.z - from.z);
    sheet(batch, (s) => {
      for (const side of [0.07, -0.07]) {
        const shift = (p: Vec2): Vec2 => ({ x: p.x + across.x * side, z: p.z + across.z * side });
        if (side > 0) s.strip(MASA_SHEET.rail, shift(from), shift(to), 0.08, 1.03);
        else s.strip(MASA_SHEET.rail, shift(to), shift(from), 0.08, 1.03);
      }
    });
    for (const [y, tall, wide] of [
      [1.08, 0.12, 0.3],
      [0.06, 0.12, 0.26],
    ])
      batch.add(new BoxGeometry(length, tall, wide), 'marbleWhite', { matrix: placeRotY(mid.x, y, mid.z, axis.angle) });
    // Turned posts between the panels.
    const n = Math.max(1, Math.round(length / 2));
    for (let k = 1; k < n; k++) {
      const p = { x: from.x + ((to.x - from.x) * k) / n, z: from.z + ((to.z - from.z) * k) / n };
      const post = new LatheGeometry([[0.12, 0], [0.12, 0.14], [0.075, 0.22], [0.12, 0.46], [0.08, 0.72], [0.12, 0.8], [0.12, 0.92]].map(([r, y]) => new Vector2(r, y)), 10);
      scaleUVs(post, 1, 0.4);
      batch.add(post, 'marbleWhite', { matrix: translation(p.x, 0.1, p.z), uv: 'keep' });
    }
  }

  // The outer walls' inner faces: tall lattice windows between half piers.
  for (const wall of exteriorWalls()) {
    if (wall.building !== 'masa') continue;
    const inward = WALL_THICKNESS / 2 + 0.04;
    const a = { x: wall.a.x - wall.outward.x * inward, z: wall.a.z - wall.outward.z * inward };
    const b = { x: wall.b.x - wall.outward.x * inward, z: wall.b.z - wall.outward.z * inward };
    // Facing into the gallery whichever way the wall was drawn.
    const facing = -(b.z - a.z) * -wall.outward.x + (b.x - a.x) * -wall.outward.z > 0;
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const region = length < 2.4 ? MASA_SHEET.plain : MASA_SHEET.wall;
    sheet(batch, (s) => (facing ? s.strip(region, a, b, 0, MASA.ceiling) : s.strip(region, b, a, 0, MASA.ceiling)));
  }

  // The arches towards the halls, pier to pier.
  const open = masaColumns();
  for (let k = 0; k + 1 < open.length; k++) {
    const a = open[k];
    const b = open[k + 1];
    const span = Math.hypot(b.x - a.x, b.z - a.z);
    if (span > 13) continue;
    batch.add(archBetween(span, { pier: MASA.pier / 2, spring: 6.3, apex: Math.min(9.2, 6.3 + span * 0.42), top: HALL.ceiling + 0.35, depth: 0.66 }, 8), 'plaster', {
      matrix: placeRotY(a.x, 0, a.z, Math.atan2(-(b.z - a.z), b.x - a.x)),
      uv: 'keep',
    });
    // The pier's own block, up to the halls' ceiling.
    batch.add(new BoxGeometry(MASA.pier - 0.02, HALL.ceiling + 0.35 - MASA.beam, MASA.pier - 0.02), 'marbleWhite', {
      matrix: placeRotY(a.x, (HALL.ceiling + 0.35 + MASA.beam) / 2, a.z, axis.angle),
      castShadow: false,
    });
  }
}

/** The dark lines and borders inlaid in the floor along the way. */
function buildFloorLines(batch: StaticBatcher): void {
  const from = MASA.firstBay - 9;
  const to = axis.length - from;
  const parts = 12;
  const run = (side: number, width: number, material: 'rosso' | 'darkStone', y: number) => {
    for (let k = 0; k < parts; k++) {
      const length = (to - from) / parts;
      const p = at(from + (k + 0.5) * length, side);
      const strip = new PlaneGeometry(length, width).rotateX(-Math.PI / 2);
      batch.add(strip, material, { matrix: placeRotY(p.x, y, p.z, axis.angle), castShadow: false });
    }
  };
  for (const sign of [-1, 1]) {
    run(sign * 1.1, 0.5, 'rosso', 0.018);
    run(sign * (MASA.halfWidth - 1.15), 0.5, 'rosso', 0.018);
    for (const side of [1.42, 7.6, 14, MASA.halfWidth - 1.48]) run(sign * side, 0.07, 'darkStone', 0.02);
  }
}

function buildLights(batch: StaticBatcher): void {
  const bell = new LatheGeometry([[0.02, 0.52], [0.1, 0.5], [0.13, 0.36], [0.2, 0.2], [0.33, 0.06], [0.36, 0]].map(([r, y]) => new Vector2(r, y)), 10);
  const bays = masaBays();
  for (let k = 0; k + 1 < bays.length; k++) {
    const along = bays[k] + MASA.bay / 2;
    for (let j = -3; j <= 3; j++) {
      if (j === 0) continue;
      const p = at(along, j * MASA.lampSpacing);
      batch.add(bell.clone(), 'lamp', { ...LAMP, matrix: translation(p.x, 7.9, p.z) });
      batch.add(new CylinderGeometry(0.02, 0.02, MASA.ceiling - 8.4, 5, 1, true), 'silver', { ...LAMP, matrix: translation(p.x, (MASA.ceiling + 8.4) / 2, p.z) });
    }
  }
  bell.dispose();
  // The green tubes, along the way.
  const from = MASA.greenFrom * axis.length;
  const to = MASA.greenTo * axis.length;
  const pieces = Math.round((to - from) / 4);
  const length = (to - from) / pieces;
  for (let k = 0; k < pieces; k++) {
    for (const side of [-4, -3, -2, -1, 1, 2, 3, 4]) {
      const p = at(from + (k + 0.5) * length, side * MASA.greenSpacing);
      batch.add(new CylinderGeometry(0.05, 0.05, length - 0.12, 6).rotateZ(Math.PI / 2), 'greenLight', { ...LAMP, matrix: placeRotY(p.x, GREEN_Y, p.z, axis.angle) });
      batch.add(new BoxGeometry(length - 0.1, 0.05, 0.2), 'silver', { ...LAMP, matrix: placeRotY(p.x, GREEN_Y + 0.09, p.z, axis.angle) });
    }
  }
}

// ---- the two hills ----------------------------------------------------------------------------------

/** Smooth noise over the plane, −1 to 1. */
function noise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smoothstep(0, 1, x - ix);
  const fy = smoothstep(0, 1, y - iy);
  const v = (i: number, j: number) => hash2(ix + i, iy + j, seed) * 2 - 1;
  return (v(0, 0) * (1 - fx) + v(1, 0) * fx) * (1 - fy) + (v(0, 1) * (1 - fx) + v(1, 1) * fx) * fy;
}

/** A rock seen from above: its height at each point of a disc, `front` running from −1 (back) to 1. */
function rockSurface(height: (front: number, side: number) => number, toWorldFront: Vec2, seed: number, wobble: number): BufferGeometry {
  const rings = 62;
  const sectors = 156;
  const position: number[] = [];
  const index: number[] = [];
  const left = { x: -toWorldFront.z, z: toWorldFront.x };
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j < sectors; j++) {
      const a = (j / sectors) * TAU;
      const edge = 0.93 + 0.07 * noise(Math.cos(a) * 2.3 + 9, Math.sin(a) * 2.3 + 9, seed);
      // Closer rings towards the edge, where the rock falls away.
      const q = Math.pow(i / rings, 0.8);
      let f = Math.cos(a) * q;
      let s = Math.sin(a) * q;
      const fall = 1 - smoothstep(0.86, 1, q);
      const h = Math.max(0, height(f, s)) * fall - (1 - fall) * 0.15;
      // Overhangs and cracks: points slide sideways a little with the height.
      f += noise(s * 5 + 3, h * 1.7, seed + 1) * wobble * fall * 0.1;
      s += noise(f * 5 + 7, h * 1.7, seed + 2) * wobble * fall * 0.1;
      const r = ROCK_RADIUS * edge;
      position.push((toWorldFront.x * f + left.x * s) * r, h, (toWorldFront.z * f + left.z * s) * r);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sectors; j++) {
      const a = i * sectors + j;
      const b = i * sectors + ((j + 1) % sectors);
      index.push(a, b, a + sectors, b, b + sectors, a + sectors);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  g.setIndex(index);
  const merged = mergeVertices(g, 1e-4);
  merged.computeVertexNormals();
  // Facing up, whichever way the front points.
  const normals = merged.getAttribute('normal');
  let up = 0;
  for (let i = 0; i < normals.count; i++) up += normals.getY(i);
  if (up < 0) {
    const order = merged.getIndex();
    if (order) for (let i = 0; i < order.count; i += 3) {
      const t = order.getX(i + 1);
      order.setX(i + 1, order.getX(i + 2));
      order.setX(i + 2, t);
    }
    merged.computeVertexNormals();
  }
  return merged;
}

/** Layers of rock: steps of `rise`, worn round. */
function terraces(h: number, rise: number, sharp: number): number {
  const k = Math.floor(h / rise);
  return (k + smoothstep(0.5 - sharp, 0.5 + sharp, h / rise - k)) * rise;
}

const ridge = (x: number, y: number, seed: number) => 1 - Math.abs(noise(x, y, seed));

/** Folds of stone running one way, broken here and there: finer with every octave. */
function folds(u: number, v: number, seed: number, octaves: number): number {
  let sum = 0;
  let size = 1;
  for (let k = 0; k < octaves; k++) {
    sum += (Math.pow(ridge(u * 0.9 + 0.35 * noise(v * 2, u, seed + k), v * 2.6, seed + k * 7), 3) - 0.35) * size;
    size *= 0.52;
    u *= 2.05;
    v *= 2.05;
  }
  return sum;
}

/** Safa: a broad, low slab of brown-grey bedrock, rising away from the gallery. */
function safaHeight(front: number, side: number): number {
  const slope = 0.35 + 3 * smoothstep(0.92, -0.8, front + side * 0.24);
  // The layers dip to one side.
  const u = front * 0.8 + side * 0.6;
  const v = side * 0.8 - front * 0.6;
  const h = slope + noise(front * 1.7 + 4, side * 1.7, 3) * 0.4 + folds(u * 1.6, v * 1.6, 11, 5) * 0.42;
  return terraces(h, 0.5, 0.3) * 0.4 + h * 0.6;
}

/** Marwah: a steep, broken face of dark rock, nearly upright towards the gallery. */
function marwahHeight(front: number, side: number): number {
  const face = 4.3 * smoothstep(0.93, 0.5, front + 0.16 * noise(side * 3.2, 2, 44) + 0.07 * noise(side * 9, 5, 47));
  const crest = face * (1 - 0.3 * smoothstep(0.35, 0.95, Math.abs(side)));
  const lumps = noise(front * 3.3, side * 3.3, 61) * 0.6 + folds(side * 2.2, front * 2.2, 67, 4) * 0.5;
  const h = crest + lumps * smoothstep(0, 1.2, crest);
  const cracks = Math.pow(ridge(front * 4 + side * 2.2, side * 5.2, 71), 8) * 0.6;
  return terraces(h, 0.72, 0.12) * 0.72 + h * 0.28 - cracks;
}

/** Broken boulders with sharp faces, piled against Marwah's front. */
function boulders(batch: StaticBatcher, front: Vec2): void {
  const left = { x: -front.z, z: front.x };
  const random = (k: number, n: number) => hash2(k, n, 97);
  for (let k = 0; k < 26; k++) {
    const side = (random(k, 1) * 2 - 1) * 0.72;
    const f = 0.62 + random(k, 2) * 0.2 - Math.abs(side) * 0.18;
    const size = 0.55 + random(k, 3) * 0.75;
    const g = new IcosahedronGeometry(1, 2);
    const position = g.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      const v = new Vector3().fromBufferAttribute(position, i);
      // Cut by a few planes, so that it breaks into flat faces.
      let grow = 1.12 + noise(v.x * 1.6 + k * 3.1, v.y * 1.6 + v.z, 101) * 0.3;
      for (let c = 0; c < 7; c++) {
        const cut = new Vector3(random(k * 9 + c, 11) - 0.5, random(k * 9 + c, 12) - 0.5, random(k * 9 + c, 13) - 0.5).normalize();
        const reach = v.dot(cut);
        if (reach > 0.01) grow = Math.min(grow, (0.62 + random(k * 9 + c, 14) * 0.24) / reach);
      }
      position.setXYZ(i, v.x * grow, v.y * grow, v.z * grow);
    }
    g.computeVertexNormals();
    const x = (front.x * f + left.x * side) * ROCK_RADIUS;
    const z = (front.z * f + left.z * side) * ROCK_RADIUS;
    const y = Math.max(0.1, marwahHeight(f - 0.05, side) * (0.35 + random(k, 4) * 0.6));
    const matrix = placeRotY(MARWAH_CENTER.x + x, y, MARWAH_CENTER.z + z, random(k, 5) * TAU)
      .multiply(new Matrix4().makeRotationX((random(k, 6) - 0.5) * 1.2))
      .multiply(new Matrix4().makeScale(size, size * (0.65 + random(k, 7) * 0.4), size * 0.9));
    batch.add(g, 'rockDark', { matrix });
  }
}

const ring = (c: Vec2, y: number, r: number, thickness: number, segments = 72): [TorusGeometry, Matrix4] => [
  new TorusGeometry(r, thickness, 6, segments),
  translation(c.x, y, c.z).multiply(LIE_FLAT),
];

/** A chandelier of several tiers of lamps, hanging from `top` with its lowest tier at `y`. */
function chandelier(batch: StaticBatcher, c: Vec2, y: number, top: number): void {
  batch.add(new CylinderGeometry(0.05, 0.05, top - y, 6, 1, true), 'brass', { ...PLAIN, matrix: translation(c.x, (top + y) / 2, c.z) });
  for (const [r, up, lamps] of [
    [2.7, 0, 24],
    [2.05, 0.95, 18],
    [1.4, 1.85, 12],
    [0.75, 2.7, 8],
  ] as const) {
    batch.add(new CylinderGeometry(r, r * 0.97, 0.22, 36, 1, true), 'brass', { ...PLAIN, matrix: translation(c.x, y + up, c.z) });
    batch.add(new CylinderGeometry(r * 0.96, r * 0.9, 0.3, 36, 1, true), 'lamp', { ...LAMP, matrix: translation(c.x, y + up - 0.06, c.z) });
    for (let k = 0; k < lamps; k++) {
      const a = (k / lamps) * TAU;
      batch.add(new IcosahedronGeometry(0.13, 0).scale(1, 1.7, 1), 'lamp', { ...LAMP, matrix: translation(c.x + Math.cos(a) * r, y + up + 0.3, c.z + Math.sin(a) * r) });
    }
    for (let k = 0; k < 6; k++) {
      batch.add(new BoxGeometry(r, 0.04, 0.04), 'brass', { ...PLAIN, matrix: placeRotY(c.x, y + up, c.z, (k / 6) * TAU).multiply(translation(r / 2, 0, 0)) });
    }
  }
}

function dome(batch: StaticBatcher, c: Vec2): void {
  const r = MASA.domeRadius;
  const drum = new CylinderGeometry(r + 0.3, r + 0.3, 1.6, 48, 1, true);
  batch.add(drum, 'stoneTrim', { matrix: translation(c.x, MASA.height + 0.8, c.z), castShadow: false });
  const shell = new SphereGeometry(r, 40, 14, 0, TAU, 0, Math.PI / 2);
  scaleUVs(shell, 6, 2);
  batch.add(shell, 'dome', { matrix: translation(c.x, MASA.height + 1.4, c.z), uv: 'keep' });
  for (const [y, k] of [
    [MASA.height + 1.55, 1],
    [MASA.height + 1.4 + r * 0.5, 0.866],
  ])
    batch.add(new TorusGeometry(r * k + 0.03, 0.12, 6, 48), 'gold', { matrix: ring(c, y, 1, 1)[1], uv: 'keep', castShadow: false });
}

/** The round space over Safa: the inlaid band and parapet of each floor above, and the dome. */
function buildSafaOpening(batch: StaticBatcher): void {
  const c = SAFA_CENTER;
  const r = MASA.domeRadius;
  const gallery = r + 4.4;
  const floors = [
    { lip: MASA.ceiling - 1.15, floor: 11.75, next: 20 },
    { lip: 18.9, floor: 20.6, next: MASA.height - 0.5 },
  ];
  sheet(batch, (s) => {
    for (const { lip, floor, next } of floors) {
      // The band faces the opening, and the gallery too.
      s.round(MASA_SHEET.ring, c, r, lip, lip + 1.3, true);
      s.round(MASA_SHEET.ring, c, r + 0.9, lip, lip + 1.15, false);
      s.round(MASA_SHEET.ornament, c, r - 0.02, lip + 1.3, floor + 0.05, true);
      s.round(MASA_SHEET.parapet, c, r + 0.02, floor + 0.05, floor + 1.15, true);
      s.round(MASA_SHEET.parapet, c, r + 0.24, floor, floor + 1.15, false);
      // The gallery behind it.
      s.round(MASA_SHEET.wall, c, gallery, floor, next, true);
      // Round columns along its edge.
      for (let k = 0; k < 16; k++) {
        const a = ((k + 0.5) / 16) * TAU;
        s.round(MASA_SHEET.plain, { x: c.x + Math.cos(a) * (r + 1), z: c.z + Math.sin(a) * (r + 1) }, 0.36, floor, next, false);
      }
    }
  });
  for (const { lip, floor, next } of floors) {
    // Undersides: of the band, and of the floor above the gallery.
    for (const [inner, outer, y] of [
      [r, r + 0.9, lip],
      [r, gallery, next],
    ]) {
      const flat = flatCeiling(circle(c, outer), [circle(c, inner)], y);
      batch.add(alignCoffers(flat), 'masaCeiling', PLAIN);
    }
    const [rail, place] = ring(c, floor + 1.2, r + 0.12, 0.13);
    batch.add(rail, 'marbleWhite', { matrix: place, castShadow: false });
    const [light, lit] = ring(c, next - 0.15, r + 2.4, 0.09);
    batch.add(light, 'lamp', { ...LAMP, matrix: lit });
  }
  const [crown, crownPlace] = ring(c, MASA.height - 0.2, r - 0.1, 0.16);
  batch.add(crown, 'lamp', { ...LAMP, matrix: crownPlace });
  chandelier(batch, c, 13.4, MASA.height + 1.4 + r);
}

function buildSafa(batch: StaticBatcher): void {
  const c = SAFA_CENTER;
  batch.add(rockSurface(safaHeight, axis.dir, 5, 0.5), 'rock', { matrix: translation(c.x, 0, c.z) });
  // The steel rail that curves round it: posts, a top rail and two thinner ones.
  for (const [y, thick] of [
    [1.08, 0.036],
    [0.74, 0.016],
    [0.4, 0.016],
  ]) {
    const [rail, place] = ring(c, y, ROCK_FENCE - 0.1, thick, 96);
    batch.add(rail, 'silver', { matrix: place, uv: 'keep' });
  }
  for (let k = 0; k < 36; k++) {
    const a = (k / 36) * TAU;
    batch.add(new CylinderGeometry(0.03, 0.03, 1.08, 8), 'silver', { matrix: translation(c.x + Math.cos(a) * (ROCK_FENCE - 0.1), 0.54, c.z + Math.sin(a) * (ROCK_FENCE - 0.1)), uv: 'keep' });
  }
  batch.add(new CylinderGeometry(ROCK_FENCE + 0.04, ROCK_FENCE + 0.04, 0.12, 64, 1, true), 'darkStone', { matrix: translation(c.x, 0.06, c.z), castShadow: false });
  buildSafaOpening(batch);
  dome(batch, c);
}

function buildMarwah(batch: StaticBatcher): void {
  const c = MARWAH_CENTER;
  const front = { x: -axis.dir.x, z: -axis.dir.z };
  batch.add(rockSurface(marwahHeight, front, 9, 1), 'rockDark', { matrix: translation(c.x, 0, c.z) });
  boulders(batch, front);
  // White marble behind the rock, and glass in steel frames before it.
  const facing = Math.atan2(front.z, front.x);
  const r = ROCK_FENCE - 0.1;
  const angle = (k: number, n: number, from: number, to: number) => facing + from + ((to - from) * k) / n;
  const point = (a: number, radius = r): Vec2 => ({ x: c.x + Math.cos(a) * radius, z: c.z + Math.sin(a) * radius });
  const wall = 18;
  sheet(batch, (s) => {
    for (let k = 0; k < wall; k++) {
      const a = point(angle(k, wall, 1.75, TAU - 1.75));
      const b = point(angle(k + 1, wall, 1.75, TAU - 1.75));
      // (Both faces: towards the rock, and towards whoever walks behind it.)
      for (let y = 0; y < MASA.ceiling - 0.1; y += 2.1) {
        const top = Math.min(MASA.ceiling, y + 2.1);
        s.strip(MASA_SHEET.plain, b, a, y, top);
        s.strip(MASA_SHEET.plain, a, b, y, top);
      }
    }
  });
  const panes = 16;
  for (let k = 0; k <= panes; k++) {
    const p = point(angle(k, panes, -1.75, 1.75));
    batch.add(new CylinderGeometry(0.035, 0.035, 1.62, 8), 'silver', { matrix: translation(p.x, 0.81, p.z), uv: 'keep' });
    if (k === panes) break;
    const q = point(angle(k + 1, panes, -1.75, 1.75));
    const mid = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 };
    const length = Math.hypot(q.x - p.x, q.z - p.z);
    const turn = Math.atan2(-(q.z - p.z), q.x - p.x);
    for (const [y, tall] of [
      [1.6, 0.07],
      [0.42, 0.05],
      [0.06, 0.08],
    ])
      batch.add(new BoxGeometry(length, tall, 0.06), 'silver', { matrix: placeRotY(mid.x, y, mid.z, turn), uv: 'keep' });
    batch.add(new BoxGeometry(length - 0.08, 1.1, 0.02), 'glass', { ...LAMP, matrix: placeRotY(mid.x, 1.01, mid.z, turn) });
    for (let b = 1; b < 7; b++) {
      const s = (b / 7 - 0.5) * length;
      batch.add(new BoxGeometry(0.02, 0.32, 0.02), 'silver', { ...PLAIN, matrix: placeRotY(mid.x, 0.24, mid.z, turn).multiply(translation(s, 0, 0)) });
    }
  }
  dome(batch, c);
}

export function buildMasa(batch: StaticBatcher): void {
  const outline = [...MASA_OUTLINE];
  const opening = circle(SAFA_CENTER, MASA.domeRadius);
  batch.add(alignCoffers(flatCeiling(outline, [opening], MASA.ceiling)), 'masaCeiling', PLAIN);
  // The floors above keep the sun out; the roof is open under Safa's dome.
  batch.add(slab(outline, [opening], MASA.ceiling + 0.02, 0.6), 'stoneShadow');
  batch.add(slab(outline, [opening], MASA.height - 0.5, 0.5), 'stoneTrim', { castShadow: false });
  // Where the gallery meets the halls, whose ceiling is a little lower: the wall between the two.
  for (const edge of masaSharedEdges()) {
    const mid = { x: (edge.a.x + edge.b.x) / 2, z: (edge.a.z + edge.b.z) / 2 };
    batch.add(new BoxGeometry(edge.length, MASA.height - HALL.ceiling - 0.9, 0.9), 'stoneTrim', {
      matrix: placeRotY(mid.x, (MASA.height + HALL.ceiling + 0.7) / 2, mid.z, Math.atan2(-edge.dir.z, edge.dir.x)),
    });
  }
  buildFrame(batch);
  buildFloorLines(batch);
  buildLights(batch);
  buildSafa(batch);
  buildMarwah(batch);
}

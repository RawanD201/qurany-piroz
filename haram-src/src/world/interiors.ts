// The inside of the mosque's covered halls and the Mas'a: columns with turned bases and gilded
// capitals, the arches between them, panelled walls, chandeliers, carpets laid in arcs facing the
// Kaaba, shelves of copies of the Quran, rows of Zamzam coolers, and the signs over Safa and Marwah.
//
// The columns' grid and the walls are the plan's (data/structure.ts); the shapes here are a likeness of
// the Saudi expansions' halls, not a survey of them.

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  TorusGeometry,
  Vector2,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CARPET_ROW, SHELF, carpetTiles, shelves } from '../data/hall-furniture';
import { COOLER_GAP, COOLER_ROWS } from '../data/journey-places';
import { HALL, MASA, WALL_THICKNESS, masaAxis, masaPoint, type Vec2 } from '../data/layout';
import { exteriorWalls, hallColumns, porticoColumns } from '../data/structure';
import { PORTICO } from '../data/layout';
import { PaintBatch, archRise, extrudeAlong, placeRotY, scaleUVs, translation, windowedOutline, type StaticBatcher } from './geometry';
import { archBetween, plain, type ArchShape } from './arches';
import type { InteriorLight } from './interior-light';
import { CARPET_REPEAT, carpetTexture, masaSignTexture, signTexture, type SignLine } from './painted';

/** The halls' arches: where they spring from the columns' capitals, and how high they rise, metres. */
const SPRING = 6.35;
const ARCH: ArchShape = { pier: 0.46, spring: SPRING, apex: 9.75, top: HALL.ceiling, depth: 0.62 };

/** A turned profile (radius, height pairs). */
const turned = (points: [number, number][], segments: number) => new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), segments);

/** A marble column from the floor to its capital at `height`, with a square block above up to `ceiling`. */
function column(batch: StaticBatcher, c: Vec2, radius: number, height: number, ceiling: number, detail: boolean): void {
  const segments = detail ? 16 : 8;
  const at = (y: number) => translation(c.x, y, c.z);
  const k = radius / HALL.columnRadius;
  const block = ceiling - height - 0.06;
  if (block > 0.1) batch.add(plain(new BoxGeometry(0.92 * k, block, 0.92 * k)), 'plaster', { matrix: at(height + 0.06 + block / 2), uv: 'keep' });
  batch.add(new BoxGeometry(1.34 * k, 0.16, 1.34 * k), 'marbleWhite', { matrix: at(height - 0.02) });
  if (!detail) {
    // From far off: the same outline in a few faces.
    const shaft = new CylinderGeometry(radius * 0.96, radius * 1.1, height - 0.7, segments, 1, true);
    scaleUVs(shaft, 3 * k, height / 3);
    batch.add(shaft, 'marbleWhite', { matrix: at(0.2 + (height - 0.7) / 2), uv: 'keep' });
    batch.add(new CylinderGeometry(radius * 1.45, radius * 0.98, 0.42, segments, 1, true), 'marbleWhite', { matrix: at(height - 0.3) });
    batch.add(new CylinderGeometry(radius * 1.03, radius * 1.03, 0.12, segments, 1, true), 'gold', { matrix: at(height - 0.6), uv: 'keep', castShadow: false });
    batch.add(new CylinderGeometry(0.74 * k, 0.8 * k, 0.4, 4, 1, true).rotateY(Math.PI / 4), 'darkStone', { matrix: at(0.2), castShadow: false });
    return;
  }
  batch.add(new BoxGeometry(1.24 * k, 0.2, 1.24 * k), 'darkStone', { matrix: at(0.1) });
  const base = turned([[radius * 1.36, 0], [radius * 1.36, 0.1], [radius * 1.24, 0.16], [radius * 1.13, 0.2], [radius * 1.2, 0.26], [radius * 1.2, 0.32], [radius * 1.04, 0.4]], segments);
  scaleUVs(base, 3, 0.2);
  batch.add(base, 'marbleWhite', { matrix: at(0.2), uv: 'keep' });
  const shaft = new CylinderGeometry(radius * 0.94, radius * 1.04, height - 1.25, segments, 1, true);
  scaleUVs(shaft, 3 * k, (height - 1.25) / 3);
  batch.add(shaft, 'marbleWhite', { matrix: at(0.6 + (height - 1.25) / 2), uv: 'keep' });
  // The capital: a gold ring at its neck, flaring out to a square slab.
  batch.add(new CylinderGeometry(radius * 1.06, radius * 1.02, 0.12, segments, 1, true), 'gold', { matrix: at(height - 0.62), uv: 'keep' });
  const capital = turned([[radius * 0.96, 0], [radius * 1.0, 0.14], [radius * 1.14, 0.3], [radius * 1.42, 0.42], [radius * 1.5, 0.46]], segments);
  scaleUVs(capital, 3, 0.2);
  batch.add(capital, 'marbleWhite', { matrix: at(height - 0.56), uv: 'keep' });
  batch.add(new CylinderGeometry(radius * 1.55, radius * 1.45, 0.07, segments, 1, true), 'gold', { matrix: at(height - 0.12), uv: 'keep' });
}

function buildColumns(batch: StaticBatcher, detail: boolean): void {
  const s = HALL.columnSpacing;
  const halls = hallColumns();
  const has = new Set(halls.map((c) => `${c.x},${c.z}`));
  const segments = detail ? 9 : 4;
  const arch = archBetween(s, ARCH, segments);
  for (const c of halls) {
    column(batch, c, HALL.columnRadius, SPRING, HALL.ceiling, detail);
    if (has.has(`${c.x + s},${c.z}`)) batch.add(arch.clone(), 'plaster', { matrix: translation(c.x, 0, c.z), uv: 'keep' });
    if (has.has(`${c.x},${c.z + s}`)) batch.add(arch.clone(), 'plaster', { matrix: placeRotY(c.x, 0, c.z, -Math.PI / 2), uv: 'keep' });
  }
  arch.dispose();
  if (detail) {
    // Gold medallions in the corners between the arches.
    const medal = (x: number, z: number, turn: number) => {
      for (const side of [1, -1]) {
        const frame = placeRotY(x, 9.55, z, turn).multiply(translation(0, 0, side * (ARCH.depth / 2 + 0.03)));
        batch.add(new CylinderGeometry(0.24, 0.24, 0.05, 16).rotateX(Math.PI / 2), 'gold', { matrix: frame, uv: 'keep', castShadow: false });
        batch.add(new TorusGeometry(0.33, 0.03, 5, 20), 'gold', { matrix: frame, uv: 'keep', castShadow: false });
      }
    };
    for (const c of halls) {
      for (const sign of [1, -1]) {
        if (has.has(`${c.x + s * sign},${c.z}`)) medal(c.x + sign * 0.95, c.z, 0);
        if (has.has(`${c.x},${c.z + s * sign}`)) medal(c.x, c.z + sign * 0.95, Math.PI / 2);
      }
    }
  }
  for (const c of porticoColumns()) column(batch, c, 0.33, PORTICO.height - 0.35, PORTICO.height, detail);
}

/** Blind arches along the inside of the outer walls, over a band of dark granite. */
function buildPanelling(batch: StaticBatcher): void {
  for (const wall of exteriorWalls()) {
    // (The Mas'a's own walls: masa.ts.)
    if (wall.building !== 'main') continue;
    const length = Math.hypot(wall.b.x - wall.a.x, wall.b.z - wall.a.z);
    if (length < 2.6) continue;
    const dir = { x: (wall.b.x - wall.a.x) / length, z: (wall.b.z - wall.a.z) / length };
    const inward = { x: -wall.outward.x, z: -wall.outward.z };
    const face = { x: wall.a.x + inward.x * (WALL_THICKNESS / 2), z: wall.a.z + inward.z * (WALL_THICKNESS / 2) };
    const height = HALL.ceiling - 0.02;
    const bays = Math.max(1, Math.round(length / 4.6));
    const width = (length / bays) * 0.68;
    const spring = 6.2 - archRise(width);
    const outline = windowedOutline(length, height, bays, [{ bottom: 1.35, spring: Math.max(2.2, spring) }], 0.68);
    batch.add(plain(extrudeAlong(outline, face, dir, inward, 0.16)), 'plaster', { uv: 'keep', castShadow: false });
    const angle = Math.atan2(-dir.z, dir.x);
    const mid = (out: number) => ({ x: (wall.a.x + wall.b.x) / 2 + inward.x * (WALL_THICKNESS / 2 + out), z: (wall.a.z + wall.b.z) / 2 + inward.z * (WALL_THICKNESS / 2 + out) });
    const low = mid(0.12);
    batch.add(new BoxGeometry(length, 1.1, 0.24), 'darkStone', { matrix: placeRotY(low.x, 0.55, low.z, angle), castShadow: false });
    const line = mid(0.17);
    batch.add(new BoxGeometry(length, 0.07, 0.05), 'gold', { matrix: placeRotY(line.x, 1.14, line.z, angle), castShadow: false });
    batch.add(new BoxGeometry(length, 0.1, 0.06), 'gold', { matrix: placeRotY(line.x, 7.1, line.z, angle), castShadow: false });
  }
}

/**
 * The halls' chandeliers: a wheel of pearly glass panels on brass spokes round a lit drum, with small
 * lanterns hanging from its rim, in every other bay each way.
 */
function buildChandeliers(batch: StaticBatcher, detail: boolean): void {
  const s = HALL.columnSpacing;
  const has = new Set(hallColumns().map((c) => `${c.x},${c.z}`));
  const plain = { uv: 'keep', castShadow: false } as const;
  const lit = { ...plain, receiveShadow: false } as const;
  for (const c of hallColumns()) {
    const x = c.x + s / 2;
    const z = c.z + s / 2;
    if ((Math.round(x / s) & 1) !== 0 || (Math.round(z / s) & 1) !== 0) continue;
    if (![[s, 0], [0, s], [s, s]].every(([dx, dz]) => has.has(`${c.x + dx},${c.z + dz}`))) continue;
    const y = 7.5;
    if (!detail) {
      batch.add(new CylinderGeometry(1.7, 1.55, 0.42, 12, 1, true), 'lamp', { ...lit, matrix: translation(x, y, z) });
      batch.add(new CylinderGeometry(0.42, 0.42, 0.6, 8, 1, true), 'lamp', { ...lit, matrix: translation(x, y + 0.1, z) });
      continue;
    }
    // The rim: glass between two brass hoops, with a rib between the panels.
    const ribs = 16;
    batch.add(new CylinderGeometry(1.7, 1.55, 0.42, 32, 1, true), 'lamp', { ...lit, matrix: translation(x, y, z) });
    for (const [r, v] of [
      [1.74, 0.23],
      [1.58, -0.23],
    ])
      batch.add(new TorusGeometry(r, 0.035, 5, 40), 'brass', { ...plain, matrix: translation(x, y + v, z).multiply(LIE_FLAT) });
    batch.add(new CylinderGeometry(0.42, 0.36, 0.62, 16), 'lamp', { ...lit, matrix: translation(x, y + 0.1, z) });
    for (const v of [0.42, -0.22]) batch.add(new CylinderGeometry(0.46, 0.46, 0.07, 16), 'brass', { ...plain, matrix: translation(x, y + v, z) });
    for (let k = 0; k < ribs; k++) {
      const a = (k / ribs) * Math.PI * 2;
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      batch.add(new BoxGeometry(0.05, 0.46, 0.05), 'brass', { ...plain, matrix: placeRotY(x + dx * 1.66, y, z + dz * 1.66, -a) });
      if (k % 2) continue;
      batch.add(new BoxGeometry(1.3, 0.045, 0.045), 'brass', { ...plain, matrix: placeRotY(x + dx * 1.02, y + 0.2, z + dz * 1.02, -a) });
      // A small lantern under every other rib.
      batch.add(new CylinderGeometry(0.1, 0.075, 0.24, 6), 'lamp', { ...lit, matrix: translation(x + dx * 1.6, y - 0.5, z + dz * 1.6) });
      batch.add(new CylinderGeometry(0.02, 0.12, 0.09, 6), 'brass', { ...plain, matrix: translation(x + dx * 1.6, y - 0.34, z + dz * 1.6) });
    }
    batch.add(new CylinderGeometry(0.03, 0.03, HALL.ceiling - y - 0.4, 6, 1, true), 'brass', { ...plain, matrix: translation(x, (HALL.ceiling + y + 0.4) / 2, z) });
  }
}

const LIE_FLAT = new Matrix4().makeRotationX(Math.PI / 2);

/** The halls' walls (columns, arches and chandeliers: buildColonnades). */
export function buildInteriorWalls(batch: StaticBatcher): void {
  buildPanelling(batch);
}

/**
 * The columns, the arches between them and the chandeliers. There are hundreds, so they are built
 * twice, closely (`detail`) and simply, and each patch of the map shows the one that suits its
 * distance (see build-world.ts, updateForView).
 */
export function buildColonnades(batch: StaticBatcher, detail: boolean): void {
  buildColumns(batch, detail);
  buildChandeliers(batch, detail);
}

// ---- what lies and stands in the halls ----------------------------------------------------------------

function carpetGeometry(): BufferGeometry {
  const tiles = carpetTiles();
  const position = new Float32Array(tiles.length * 12);
  const normal = new Float32Array(tiles.length * 12);
  const uv = new Float32Array(tiles.length * 8);
  const index = new Uint32Array(tiles.length * 6);
  tiles.forEach((t, i) => {
    const middle = (t.inner + t.outer) / 2;
    // A whole number of places to pray in each tile, so rows and tiles meet.
    const places = Math.max(1, Math.round(((t.to - t.from) * middle) / CARPET_REPEAT.width));
    const corners = [
      [t.from, t.inner, 0, 1],
      [t.to, t.inner, places, 1],
      [t.to, t.outer, places, 0],
      [t.from, t.outer, 0, 0],
    ];
    corners.forEach(([a, r, u, v], k) => {
      position.set([Math.cos(a) * r, 0.014, -Math.sin(a) * r], (i * 4 + k) * 3);
      normal.set([0, 1, 0], (i * 4 + k) * 3);
      uv.set([u, v], (i * 4 + k) * 2);
    });
    index.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2], i * 6);
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(new BufferAttribute(index, 1));
  return g;
}

function paintCoolers(paint: PaintBatch): void {
  for (const row of COOLER_ROWS) {
    const frame = placeRotY(row.x, 0, row.z, row.rotationY);
    const at = (x: number, y: number, z: number) => frame.clone().multiply(translation(x, y, z));
    const width = row.count * COOLER_GAP;
    paint.add(new BoxGeometry(width + 0.2, 0.07, 0.72), '#3d5148', at(0, 0.035, 0));
    paint.add(new BoxGeometry(width + 0.06, 0.46, 0.44), '#e9e4d8', at(0, 0.3, -0.05));
    paint.add(new BoxGeometry(width + 0.12, 0.04, 0.54), '#f6f3ec', at(0, 0.55, -0.03));
    paint.add(new BoxGeometry(width, 0.035, 0.13), '#aab0b4', at(0, 0.2, 0.25));
    for (let k = 0; k < row.count; k++) {
      const x = (k - (row.count - 1) / 2) * COOLER_GAP;
      paint.add(new CylinderGeometry(0.205, 0.19, 0.5, 18), '#efe2bd', at(x, 0.82, -0.06));
      paint.add(new CylinderGeometry(0.215, 0.215, 0.05, 18), '#b98a3c', at(x, 0.62, -0.06));
      paint.add(new CylinderGeometry(0.19, 0.22, 0.09, 18), '#b98a3c', at(x, 1.11, -0.06));
      paint.add(new CylinderGeometry(0.06, 0.07, 0.05, 12), '#8d6526', at(x, 1.18, -0.06));
      paint.add(new CylinderGeometry(0.02, 0.02, 0.09, 8).rotateX(Math.PI / 2), '#c9ccd0', at(x, 0.68, 0.18));
      paint.add(new BoxGeometry(0.03, 0.06, 0.03), '#2c6f94', at(x, 0.71, 0.225));
      // Stacks of cups between the coolers.
      if (k % 3 === 1) {
        paint.add(new CylinderGeometry(0.038, 0.034, 0.36, 10), '#fbfaf5', at(x + COOLER_GAP / 2, 0.75, 0.05));
        paint.add(new CylinderGeometry(0.043, 0.043, 0.03, 10), '#2c6f94', at(x + COOLER_GAP / 2, 0.585, 0.05));
      }
    }
  }
}

function paintShelves(paint: PaintBatch): void {
  const covers = ['#1f4d3a', '#28415f', '#5c2230', '#1f4d3a', '#3c3322', '#214a57'];
  shelves().forEach((shelf, n) => {
    const frame = placeRotY(shelf.x, 0, shelf.z, shelf.rotationY);
    const at = (x: number, y: number, z: number) => frame.clone().multiply(translation(x, y, z));
    const { halfWidth: w, halfDepth: d, height: h } = SHELF;
    const wood = '#7a5531';
    paint.add(new BoxGeometry(w * 2, h, 0.03), '#5f4125', at(0, h / 2, -d + 0.015));
    for (const side of [-1, 1]) paint.add(new BoxGeometry(0.04, h, d * 2), wood, at(side * (w - 0.02), h / 2, 0));
    for (const y of [0.1, 0.47, 0.84, h]) paint.add(new BoxGeometry(w * 2, 0.035, d * 2), y === h ? '#c79a4b' : wood, at(0, y, 0));
    for (let r = 0; r < 3; r++) {
      let x = -w + 0.07;
      for (let k = 0; x < w - 0.09; k++) {
        const thick = 0.045 + ((n * 7 + r * 5 + k * 3) % 4) * 0.008;
        const tall = 0.235 + ((n + r * 3 + k * 5) % 3) * 0.02;
        paint.add(new BoxGeometry(thick, tall, 0.17), covers[(n + r * 2 + Math.floor(k / 3)) % covers.length], at(x + thick / 2, 0.12 + r * 0.37 + tall / 2, 0.02));
        x += thick + 0.006;
      }
      paint.add(new BoxGeometry(w * 2 - 0.12, 0.014, 0.002), '#d9b45c', at(0, 0.28 + r * 0.37, 0.108));
    }
  });
}

export interface Furnishings {
  group: Group;
  /** Floors laid over the marble: to walk on. */
  walkables: Mesh[];
  dispose(): void;
}

interface MasaSign {
  lines: SignLine[];
  aspect: number;
  ground: readonly [string, string];
  ink: string;
  /** Arrows at both ends. */
  arrows: 'up' | 'down' | null;
  /** Metres from Safa (from Marwah when negative), and to the right of the way to Marwah. */
  along: number;
  side: number;
  y: number;
  width: number;
  towards: 1 | -1;
}

const WHITE = ['#fbfbf9', '#eceeee'] as const;
const NAVY_GREEN = ['#16305c', '#1d7a58'] as const;

const MASA_SIGNS: readonly MasaSign[] = [
  {
    lines: [
      { text: 'بداية السعي', size: 0.27 },
      { text: "Start of Sa'i", size: 0.15 },
      { text: 'إلى المروة · To Marwah', size: 0.13 },
    ],
    aspect: 2.9,
    ground: NAVY_GREEN,
    ink: '#ffffff',
    arrows: 'up',
    along: 24,
    side: 6,
    y: 6.6,
    width: 5,
    towards: 1,
  },
  {
    lines: [
      { text: 'الصفا', size: 0.4 },
      { text: 'SAFA', size: 0.22 },
    ],
    aspect: 2.6,
    ground: WHITE,
    ink: '#14191d',
    arrows: 'down',
    along: 24,
    side: -6,
    y: 6.6,
    width: 4,
    towards: -1,
  },
  {
    lines: [
      { text: 'المروة', size: 0.38 },
      { text: 'نهاية الشوط', size: 0.17 },
      { text: "End of Sa'i", size: 0.12 },
    ],
    aspect: 1.75,
    ground: WHITE,
    ink: '#14191d',
    arrows: 'down',
    along: -8.4,
    side: 0,
    y: 6.2,
    width: 2.9,
    towards: 1,
  },
  {
    lines: [
      { text: 'المروة', size: 0.4 },
      { text: 'MARWAH', size: 0.22 },
    ],
    aspect: 2.6,
    ground: WHITE,
    ink: '#14191d',
    arrows: 'up',
    along: -30,
    side: 6,
    y: 6.6,
    width: 4,
    towards: 1,
  },
  {
    lines: [
      { text: 'إلى الصفا', size: 0.36 },
      { text: 'To Safa', size: 0.2 },
    ],
    aspect: 2.9,
    ground: NAVY_GREEN,
    ink: '#ffffff',
    arrows: 'up',
    along: -30,
    side: -6,
    y: 6.6,
    width: 4.4,
    towards: -1,
  },
];

export function buildFurnishings(light: InteriorLight, anisotropy: number): Furnishings {
  const group = new Group();
  group.name = 'furnishings';
  const textures: Texture[] = [];
  const materials: MeshStandardMaterial[] = [];
  const material = (m: MeshStandardMaterial) => {
    light.apply(m);
    materials.push(m);
    return m;
  };
  const add = (geometry: BufferGeometry, m: MeshStandardMaterial) => {
    const mesh = new Mesh(geometry, m);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
    return mesh;
  };

  const carpet = carpetTexture('#1d5140', '#d8b765', '#143c30', anisotropy);
  textures.push(carpet);
  const rug = add(carpetGeometry(), material(new MeshStandardMaterial({ map: carpet, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));

  const paint = new PaintBatch();
  paintCoolers(paint);
  paintShelves(paint);
  add(paint.build(), material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })));

  // Signs: over the rows of coolers, and hanging in the Mas'a before each hill.
  const sign = (lines: { text: string; size: number }[], aspect: number, ground: string, ink: string, frames: Matrix4[], width: number) => {
    const texture = signTexture(lines, aspect, { ground, ink, edge: '#d8b765' });
    texture.anisotropy = anisotropy;
    textures.push(texture);
    const faces = frames.map((frame) => new PlaneGeometry(width, width / aspect).applyMatrix4(frame));
    const merged = mergeGeometries(faces);
    for (const f of faces) f.dispose();
    const m = new MeshStandardMaterial({ map: texture, roughness: 0.5, side: DoubleSide });
    // Lit from inside, so it reads in any light.
    m.emissive = new Color('#ffffff');
    m.emissiveMap = texture;
    m.emissiveIntensity = 0.35;
    materials.push(m);
    if (merged) add(merged, m);
  };
  sign(
    [{ text: 'ماء زمزم', size: 0.5 }],
    4.2,
    '#1f6c8c',
    '#ffffff',
    COOLER_ROWS.map((r) => placeRotY(r.x, 0, r.z, r.rotationY).multiply(translation(0, 1.62, -0.05))),
    1.9
  );
  const axis = masaAxis();
  const post = new PaintBatch();
  for (const r of COOLER_ROWS) {
    const frame = placeRotY(r.x, 0, r.z, r.rotationY);
    for (const side of [-1, 1]) post.add(new CylinderGeometry(0.02, 0.02, 1.4, 8), '#b8bcc0', frame.clone().multiply(translation(side * 0.8, 1.15, -0.08)));
  }
  // The hills' signs, hung where people turn to them: worded and coloured as the real ones.
  for (const { lines, aspect, ground, ink, arrows, along, side, y, width, towards } of MASA_SIGNS) {
    const p = masaPoint((along < 0 ? axis.length + along : along) / axis.length, side);
    // Read by whoever walks towards Marwah (1) or towards Safa (−1).
    const facing = Math.atan2(-axis.dir.x * towards, -axis.dir.z * towards);
    const frame = placeRotY(p.x, y, p.z, facing);
    const texture = masaSignTexture(lines, aspect, ground, ink, arrows, anisotropy);
    textures.push(texture);
    const m = new MeshStandardMaterial({ map: texture, roughness: 0.4, emissive: new Color('#ffffff'), emissiveMap: texture, emissiveIntensity: 0.5 });
    materials.push(m);
    add(new PlaneGeometry(width, width / aspect).applyMatrix4(frame.clone().multiply(translation(0, 0, 0.061))), m);
    post.add(new BoxGeometry(width + 0.08, width / aspect + 0.08, 0.12), '#8d9196', frame);
    const rod = MASA.ceiling - y - width / aspect / 2;
    for (const u of [-1, 1]) post.add(new CylinderGeometry(0.02, 0.02, rod, 6), '#b8bcc0', frame.clone().multiply(translation(u * width * 0.36, width / aspect / 2 + rod / 2, 0)));
  }
  add(post.build(), material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.2 })));

  return {
    group,
    walkables: [rug],
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of materials) m.dispose();
    },
  };
}

/** Depth of one row of the carpet, checked against its texture (tests). */
export const CARPET_FITS = CARPET_ROW === CARPET_REPEAT.depth;

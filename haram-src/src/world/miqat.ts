// The miqat (its plan: data/miqat-plan.ts): the first scene of the guided Umrah. Built only when a
// journey starts there, on ground of its own; while it is shown the Haram is hidden (explorer.ts).
//
// It is an illustration of a miqat mosque, not a survey of one: a courtyard with arcades, a prayer
// hall, palms, washrooms, a stall with the cloths of ihram, and a map of the five miqats, at their true
// bearings and distances, set in the paving. Its walls, gate and minarets are made to look like those of
// the miqat chosen, from photographs (MIQAT_LOOKS).

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  RingGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type CanvasTexture,
  type Material,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { MIQATS, miqatDistance, qiblaBearing, type MiqatId } from '../data/journey';
import {
  COACH,
  COACHES,
  FLOOR_MAP,
  GATE_TOWERS,
  IHRAM_STALL,
  MIQAT_ARCADE_THICKNESS,
  MIQAT_LOOKS,
  MIQAT_MINARET,
  MIQAT_MOSQUE,
  NOTICE_BOARD,
  PALMS,
  WASHROOMS,
  miqatArcades,
  miqatColumns,
  miqatMinarets,
  miqatWalls,
  type MiqatLook,
} from '../data/miqat-plan';
import { buildFigure, clothColor, contactShadow, figureMaterial, prayingFigure, skinColor, walkingFigure, type Dress, type Part } from './figures';
import { PaintBatch, StaticBatcher, arcadeOutline, archRise, crescent, extrudeAlong, placeRotY, pointedArch, scaleUVs, translation } from './geometry';
import type { MaterialKey, MaterialLibrary } from './materials';
import { ARABIC_FONTS, CARPET_REPEAT, carpetTexture, paintCanvas, palmLeafTexture, plasterTexture, signTexture, type SignLine } from './painted';

export interface MiqatScene {
  group: Group;
  walkables: Mesh[];
  occluders: Mesh[];
  /** Marks the pilgrim's own miqat on the map and the signs. */
  setMiqat(id: MiqatId): void;
  dispose(): void;
}

const LIE_FLAT = new Matrix4().makeRotationX(Math.PI / 2);

// ---- the mosque ---------------------------------------------------------------------------------

function box(batch: StaticBatcher, material: MaterialKey, x: number, y: number, z: number, w: number, h: number, d: number, options: { castShadow?: boolean } = {}): void {
  batch.add(new BoxGeometry(w, h, d), material, { matrix: translation(x, y, z), ...options });
}

/** A round column with a turned base and capital. */
function column(batch: StaticBatcher, x: number, z: number, height: number, radius: number): void {
  const shaft = new CylinderGeometry(radius * 0.94, radius, height - 0.9, 20, 1, true);
  scaleUVs(shaft, 2, height / 3);
  batch.add(shaft, 'marbleWhite', { matrix: translation(x, height / 2, z), uv: 'keep' });
  batch.add(new CylinderGeometry(radius * 1.2, radius * 1.32, 0.45, 20), 'stoneTrim', { matrix: translation(x, 0.225, z) });
  batch.add(new CylinderGeometry(radius * 1.55, radius * 1.02, 0.5, 20), 'stoneTrim', { matrix: translation(x, height - 0.25, z) });
  batch.add(new TorusGeometry(radius * 1.04, 0.035, 8, 24), 'gold', { matrix: translation(x, height - 0.52, z).multiply(LIE_FLAT) });
}

function dome(batch: StaticBatcher, x: number, y: number, z: number, radius: number): void {
  batch.add(new CylinderGeometry(radius, radius, radius * 0.34, 24, 1, true), 'stone', { matrix: translation(x, y + radius * 0.17, z) });
  batch.add(new TorusGeometry(radius * 1.02, radius * 0.045, 8, 32), 'stoneTrim', { matrix: translation(x, y + radius * 0.34, z).multiply(LIE_FLAT) });
  const shell = new SphereGeometry(radius * 0.98, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  shell.scale(1, 1.06, 1);
  batch.add(shell, 'dome', { matrix: translation(x, y + radius * 0.34, z), uv: 'keep' });
  if (radius < 2) return;
  const top = y + radius * 1.38;
  batch.add(new CylinderGeometry(0.05, 0.08, 1.3, 8), 'gold', { matrix: translation(x, top + 0.6, z) });
  batch.add(new SphereGeometry(0.17, 12, 8), 'gold', { matrix: translation(x, top + 0.55, z) });
  const crescent = new TorusGeometry(0.3, 0.05, 8, 24, Math.PI * 1.45);
  crescent.rotateZ(Math.PI * 0.78);
  batch.add(crescent, 'gold', { matrix: translation(x, top + 1.55, z) });
}

function buildMosque(batch: StaticBatcher, look: MiqatLook): void {
  const { half, front, hall, back, wall, height, pier, spring, arcade } = MIQAT_MOSQUE;

  for (const { a, b, outward } of miqatWalls()) {
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    const x = (a.x + b.x) / 2;
    const z = (a.z + b.z) / 2;
    const alongX = Math.abs(b.x - a.x) > Math.abs(b.z - a.z);
    const size = (extra: number): [number, number] => (alongX ? [length + extra, wall + extra] : [wall + extra, length + extra]);
    const put = (material: MaterialKey, y: number, h: number, extra: number) => {
      const [w, d] = size(extra);
      box(batch, material, x, y, z, w, h, d);
    };
    put('stone', height / 2 + 0.4, height + 0.8, 0);
    put('stoneTrim', 0.35, 0.7, 0.2);
    put('stoneTrim', height + 0.35, 0.34, 0.28);
    // Stepped crenellations along the top, and tall blind arches down the outside.
    const steps = Math.floor(length / 1.5);
    for (let k = 0; k < steps; k++) {
      const u = -length / 2 + (k + 0.5) * (length / steps);
      const cx = x + (alongX ? u : 0);
      const cz = z + (alongX ? 0 : u);
      const [w, d]: [number, number] = alongX ? [0.86, 0.42] : [0.42, 0.86];
      box(batch, 'stone', cx, height + 1.0, cz, w, 0.5, d);
      box(batch, 'stone', cx, height + 1.42, cz, alongX ? 0.42 : 0.42, 0.36, 0.42);
    }
    if (look.walls === 'ribs') {
      const ribs = Math.floor(length / 1.05);
      for (let k = 0; k <= ribs; k++) {
        const u = -length / 2 + (k * length) / ribs;
        const [rx, rz] = [x + (alongX ? u : 0) + outward.x * (wall / 2 + 0.12), z + (alongX ? 0 : u) + outward.z * (wall / 2 + 0.12)];
        box(batch, 'stone', rx, (height + 1) / 2, rz, alongX ? 0.34 : 0.3, height + 1, alongX ? 0.3 : 0.34);
      }
      continue;
    }
    const bays = Math.floor(length / 4.2);
    const dir = alongX ? { x: 1, z: 0 } : { x: 0, z: 1 };
    for (let k = 0; k < bays; k++) {
      const u = -length / 2 + (k + 0.5) * (length / bays);
      const arch = new Shape();
      arch.moveTo(-0.85, 1.5);
      arch.lineTo(-0.85, 3.6);
      for (const p of pointedArch(-0.85, 0.85, 3.6, 8).slice(1)) arch.lineTo(p.x, p.y);
      arch.lineTo(0.85, 1.5);
      arch.closePath();
      const at = { x: x + dir.x * u + outward.x * (wall / 2), z: z + dir.z * u + outward.z * (wall / 2) };
      batch.add(extrudeAlong(arch, at, dir, outward, 0.05), 'window', { castShadow: false });
      const frame = new Shape();
      frame.moveTo(-1.08, 1.28);
      frame.lineTo(1.08, 1.28);
      frame.lineTo(1.08, 5.3);
      frame.lineTo(-1.08, 5.3);
      frame.closePath();
      frame.holes.push(arch);
      batch.add(extrudeAlong(frame, at, dir, outward, 0.13), 'stoneTrim', { castShadow: false });
    }
  }

  buildGate(batch, look);

  // The arcades round the courtyard, their roofs and the small domes over them.
  for (const { a, dir, outward, length, bays } of miqatArcades()) {
    const outline = arcadeOutline(length, bays, height - 0.6, pier, spring);
    batch.add(extrudeAlong(outline, a, dir, outward, MIQAT_ARCADE_THICKNESS), 'stone');
    const mid = { x: a.x + dir.x * (length / 2) + outward.x * 0.35, z: a.z + dir.z * (length / 2) + outward.z * 0.35 };
    const along = length + pier;
    // On each pier a paler foot, and a stone at the spring of the arches that narrows them a little.
    for (let k = 0; k <= bays; k++) {
      const u = (k * length) / bays;
      const [px, pz] = [a.x + dir.x * u + outward.x * 0.35, a.z + dir.z * u + outward.z * 0.35];
      const size = (across: number, y: number, h: number, material: MaterialKey) => box(batch, material, px, y, pz, dir.x ? pier + across : MIQAT_ARCADE_THICKNESS + 0.08, h, dir.x ? MIQAT_ARCADE_THICKNESS + 0.08 : pier + across);
      size(0.08, 0.62, 1.24, 'marbleWhite');
      size(0.36, spring, 0.26, 'stoneTrim');
      size(0.2, spring - 0.2, 0.16, 'stoneTrim');
    }
    box(batch, 'stoneTrim', mid.x, height - 0.35, mid.z, dir.x ? along : 1.1, 0.5, dir.x ? 1.1 : along);
  }
  const yardDepth = front - hall;
  for (const side of [-1, 1]) {
    const x = side * (half - arcade / 2);
    box(batch, 'stoneTrim', x, height + 0.05, hall + yardDepth / 2, arcade + 0.6, 0.3, yardDepth);
    box(batch, 'ceiling', x, height - 0.13, hall + yardDepth / 2, arcade, 0.08, yardDepth, { castShadow: false });
    for (let k = 0; k < 4; k++) dome(batch, x, height + 0.2, hall + ((k + 0.5) * yardDepth) / 4, 1.45);
  }

  // The prayer hall: columns, a flat ceiling, a roof, and a great dome before the mihrab.
  const hallDepth = hall - back;
  for (const c of miqatColumns()) column(batch, c.x, c.z, height, 0.36);
  box(batch, 'ceiling', 0, height - 0.05, back + hallDepth / 2, half * 2 - wall, 0.12, hallDepth, { castShadow: false });
  box(batch, 'stoneTrim', 0, height + 0.18, back + hallDepth / 2, half * 2, 0.34, hallDepth + 0.8);
  dome(batch, 0, height + 0.35, back + hallDepth / 2, 4.4);
  for (const x of [-13, 13]) dome(batch, x, height + 0.35, back + hallDepth / 2, 2.6);
  // The mihrab: a tall niche in the qibla wall, faced with marble and edged with gold.
  const niche = new Shape();
  niche.moveTo(-1.05, 0);
  niche.lineTo(-1.05, 2.5);
  for (const p of pointedArch(-1.05, 1.05, 2.5, 12).slice(1)) niche.lineTo(p.x, p.y);
  niche.lineTo(1.05, 0);
  niche.closePath();
  const inside = { x: 0, z: back + wall / 2 };
  batch.add(extrudeAlong(niche, inside, { x: 1, z: 0 }, { x: 0, z: 1 }, 0.03), 'granite', { castShadow: false });
  const surround = new Shape();
  surround.moveTo(-1.75, 0);
  surround.lineTo(-1.05, 0);
  surround.lineTo(-1.05, 2.5);
  for (const p of pointedArch(-1.05, 1.05, 2.5, 12).slice(1)) surround.lineTo(p.x, p.y);
  surround.lineTo(1.05, 0);
  surround.lineTo(1.75, 0);
  surround.lineTo(1.75, 5.1);
  surround.lineTo(-1.75, 5.1);
  surround.closePath();
  batch.add(extrudeAlong(surround, inside, { x: 1, z: 0 }, { x: 0, z: 1 }, 0.16), 'marbleWhite', { castShadow: false });
  box(batch, 'gold', 0, 5.16, back + wall / 2 + 0.1, 3.7, 0.1, 0.22, { castShadow: false });
  // Lamps: rings hanging in the hall, a fitting in every bay of the arcades.
  for (const x of [-12.6, -4.2, 4.2, 12.6]) {
    const y = height - 1.5;
    batch.add(new TorusGeometry(0.85, 0.04, 8, 32), 'brass', { matrix: translation(x, y, -33).multiply(LIE_FLAT), castShadow: false });
    batch.add(new CylinderGeometry(0.015, 0.015, 1.4, 6), 'brass', { matrix: translation(x, y + 0.75, -33), castShadow: false });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      batch.add(new SphereGeometry(0.09, 10, 8), 'lamp', { matrix: translation(x + Math.cos(a) * 0.85, y + 0.12, -33 + Math.sin(a) * 0.85), castShadow: false, receiveShadow: false });
    }
  }
}

/** An arch through a block `width` wide and `top` high, `depth` deep, standing before `z`. */
function archedBlock(batch: StaticBatcher, material: MaterialKey, x: number, z: number, width: number, top: number, arch: number, archTop: number, depth: number, foot = 0): void {
  const shape = new Shape();
  const half = arch / 2;
  shape.moveTo(-width / 2, foot);
  shape.lineTo(-half, foot);
  shape.lineTo(-half, archTop - archRise(arch));
  for (const p of pointedArch(-half, half, archTop - archRise(arch), 12).slice(1)) shape.lineTo(p.x, p.y);
  shape.lineTo(half, foot);
  shape.lineTo(width / 2, foot);
  shape.lineTo(width / 2, top);
  shape.lineTo(-width / 2, top);
  shape.closePath();
  batch.add(extrudeAlong(shape, { x, z }, { x: 1, z: 0 }, { x: 0, z: 1 }, depth), material);
}

/** A small window with a pointed head and a pale frame, on a wall facing `turn` (0 = +Z). */
function smallWindow(batch: StaticBatcher, x: number, y: number, z: number, turn: number, half: number, tall: number): void {
  const at = placeRotY(x, y, z, turn);
  for (const [grow, material, out] of [
    [0.16, 'stoneTrim', 0.1],
    [0, 'window', 0.14],
  ] as const) {
    const shape = new Shape();
    const h = half + grow;
    shape.moveTo(-h, -grow);
    shape.lineTo(-h, tall - archRise(h * 2));
    for (const p of pointedArch(-h, h, tall + grow - archRise(h * 2), 8)) shape.lineTo(p.x, p.y);
    shape.lineTo(h, -grow);
    shape.closePath();
    batch.add(extrudeAlong(shape, { x: 0, z: 0 }, { x: 1, z: 0 }, { x: 0, z: 1 }, out), material, { matrix: at, castShadow: false });
  }
}

/** A square storey open on its four sides through pointed arches. */
function openStorey(batch: StaticBatcher, x: number, y: number, z: number, half: number, tall: number): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(batch, 'stone', x + sx * (half - 0.28), y + tall / 2, z + sz * (half - 0.28), 0.56, tall, 0.56);
  for (const [dx, dz] of [
    [0, 1],
    [0, -1],
  ]) archedBlock(batch, 'stone', x + dx, z + dz * half - (dz > 0 ? 0.4 : 0), half * 2, y + tall, half * 1.15, y + tall - 0.5, 0.4, y);
  for (const side of [-1, 1]) {
    const shape = new Shape();
    const arch = half * 0.575;
    shape.moveTo(-half, y);
    shape.lineTo(-arch, y);
    for (const p of pointedArch(-arch, arch, y + tall - 0.5 - archRise(arch * 2), 10)) shape.lineTo(p.x, p.y);
    shape.lineTo(arch, y);
    shape.lineTo(half, y);
    shape.lineTo(half, y + tall);
    shape.lineTo(-half, y + tall);
    shape.closePath();
    batch.add(extrudeAlong(shape, { x: x + side * half - (side > 0 ? 0.4 : 0), z }, { x: 0, z: 1 }, { x: 1, z: 0 }, 0.4), 'stone');
  }
  box(batch, 'stoneTrim', x, y + tall + 0.12, z, half * 2 + 0.5, 0.3, half * 2 + 0.5);
  box(batch, 'stoneTrim', x, y + 0.05, z, half * 2 + 0.3, 0.24, half * 2 + 0.3);
}

/** A dome with raised ribs, on a drum. */
function ribbedDome(batch: StaticBatcher, x: number, y: number, z: number, radius: number): void {
  dome(batch, x, y, z, radius);
  for (let k = 0; k < 8; k++) {
    const rib = new TorusGeometry(radius * 1, radius * 0.05, 6, 16, Math.PI / 2);
    rib.scale(1, 1.06, 1);
    rib.rotateY((k / 8) * Math.PI * 2);
    batch.add(rib, 'marbleWhite', { matrix: translation(x, y + radius * 0.34, z), castShadow: false });
  }
}

/** The way in, in the front wall: how it looks at each miqat. Its opening is the same in all of them. */
function buildGate(batch: StaticBatcher, look: MiqatLook): void {
  const { front, wall, height, gate, gateHeight } = MIQAT_MOSQUE;
  const g = gate / 2;
  const z = front - wall / 2 - 0.2;
  const face = front + wall / 2 + 0.7;
  if (look.gate === 'towers') {
    // A tall arch between two square towers with open lanterns and white ribbed domes.
    const top = height + 6.4;
    archedBlock(batch, 'stone', 0, z, 9.4, top, gate, gateHeight, wall + 0.9);
    // The great arch over the doorway, drawn as a shallow recess with a pale edge.
    archedBlock(batch, 'stoneTrim', 0, face, 8.4, top - 0.7, gate + 1.6, top - 1.3, 0.32);
    archedBlock(batch, 'stone', 0, face, 9.2, top - 0.1, 7.4, top - 0.9, 0.5);
    for (const u of [-1.5, 0, 1.5]) smallWindow(batch, u, gateHeight + 1.1, face, 0, 0.36, 1.7);
    box(batch, 'stoneTrim', 0, top + 0.1, front + 0.25, 9.8, 0.34, wall + 1.6);
    for (const sx of [-1, 1]) {
      const x = sx * GATE_TOWERS.x;
      const { z: tz, half } = GATE_TOWERS;
      const tall = top + 2.2;
      box(batch, 'stone', x, tall / 2, tz, half * 2, tall, half * 2);
      box(batch, 'marbleWhite', x, 0.6, tz, half * 2 + 0.12, 1.2, half * 2 + 0.12);
      for (const y of [4.6, 9.2, tall - 0.2]) box(batch, 'stoneTrim', x, y, tz, half * 2 + 0.3, 0.3, half * 2 + 0.3);
      for (const y of [1.6, 5.6, 10]) {
        smallWindow(batch, x, y, tz + half, 0, 0.62, 2.4);
        smallWindow(batch, x + sx * half, y, tz, (sx * Math.PI) / 2, 0.62, 2.4);
      }
      openStorey(batch, x, tall, tz, half - 0.35, 3.6);
      ribbedDome(batch, x, tall + 3.85, tz, half - 0.45);
    }
  } else if (look.gate === 'arch') {
    // One great pointed arch, its recess holding the doorway.
    const top = height + 7.4;
    archedBlock(batch, 'stone', 0, z, 13, top - 0.6, gate, gateHeight, wall + 0.5);
    archedBlock(batch, 'stone', 0, face - 0.42, 13, top, 9, top - 1.5, 1.5);
    archedBlock(batch, 'stoneTrim', 0, face + 1.06, 10, top - 0.8, 9.02, top - 1.52, 0.12);
    for (const u of [-1.5, 0, 1.5]) smallWindow(batch, u, gateHeight + 1.4, face - 0.4, 0, 0.42, 2.4);
    box(batch, 'stoneTrim', 0, top + 0.15, front + 1.1, 13.5, 0.34, 3);
  } else {
    archedBlock(batch, 'stoneTrim', 0, z, gate + 3.2, height + 3.2, gate, gateHeight, wall + 0.9);
    box(batch, 'stone', 0, height + 3.35, front + 0.25, gate + 3.7, 0.34, wall + 1.4);
  }
  const lamp = look.gate === 'arch' ? face + 0.25 : face + 0.28;
  for (const side of [-1, 1]) {
    // The doors stand open against the walls inside the gate.
    box(batch, 'brass', side * (g - 0.09), 2.05, front - wall / 2 - 1.35, 0.1, 4.1, 2.2);
    const lantern = translation(side * (g + (look.gate === 'towers' ? 0.45 : 0.8)), 4.3, lamp + 0.35);
    batch.add(new CylinderGeometry(0.16, 0.12, 0.5, 6), 'nightLamp', { matrix: lantern, castShadow: false });
    batch.add(new ConeGeometry(0.22, 0.24, 6), 'brass', { matrix: lantern.clone().multiply(translation(0, 0.36, 0)) });
  }
}

function buildMinaret(batch: StaticBatcher, { x, z }: { x: number; z: number }, look: MiqatLook): void {
  const { half } = MIQAT_MINARET;
  const top = look.height;
  const at = (y: number) => translation(x, y, z);
  const drum = (y0: number, y1: number, r0: number, r1: number, sides: number) => {
    const g = new CylinderGeometry(r1, r0, y1 - y0, sides);
    if (sides === 8) g.rotateY(Math.PI / 8);
    batch.add(g, 'stone', { matrix: at((y0 + y1) / 2) });
  };
  const balcony = (y: number, r: number) => {
    batch.add(new CylinderGeometry(r, r * 0.72, 1.2, 24), 'stoneTrim', { matrix: at(y) });
    batch.add(new CylinderGeometry(r * 0.98, r * 0.98, 0.95, 24, 1, true), 'stone', { matrix: at(y + 1.05) });
    batch.add(new TorusGeometry(r * 0.98, 0.08, 8, 40), 'stoneTrim', { matrix: at(y + 1.55).multiply(LIE_FLAT) });
    batch.add(new TorusGeometry(r * 0.8, 0.07, 8, 32), 'nightLamp', { matrix: at(y - 0.7).multiply(LIE_FLAT), castShadow: false });
  };
  const square = (y0: number, y1: number, h: number, windows: readonly number[]) => {
    box(batch, 'stone', x, (y0 + y1) / 2, z, h * 2, y1 - y0, h * 2);
    box(batch, 'stoneTrim', x, y1, z, h * 2 + 0.6, 0.5, h * 2 + 0.6);
    for (const y of windows) for (let k = 0; k < 4; k++) smallWindow(batch, x + Math.sin((k * Math.PI) / 2) * h, y, z + Math.cos((k * Math.PI) / 2) * h, (k * Math.PI) / 2, 0.5, 2.3);
  };
  const cap = (y: number, r: number) => {
    const g = new SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(1, 1.4, 1);
    batch.add(g, 'dome', { matrix: at(y), uv: 'keep' });
    batch.add(new CylinderGeometry(0.07, 0.11, top - y - r * 1.4, 8), 'gold', { matrix: at((top + y + r * 1.4) / 2 - 0.4) });
    batch.add(crescent(0.62, 0.14), 'gold', { matrix: at(top - 0.4) });
  };
  box(batch, 'stoneTrim', x, 0.6, z, half * 2 + 0.7, 1.2, half * 2 + 0.7);
  if (look.minaret === 'stepped') {
    // Square below, then eight-sided, then round, a ramp winding about it: like a spiral stair in the sky.
    const f = top / 64;
    square(0, 19 * f, half, [4, 9, 14]);
    square(19 * f, 30 * f, half - 0.7, [21.5 * f, 26 * f]);
    balcony(30.6 * f, half + 0.5);
    drum(31 * f, 41 * f, half - 0.9, half - 1, 8);
    balcony(41.4 * f, half - 0.2);
    drum(42 * f, 52 * f, 1.8, 1.55, 24);
    const turns = 2.6;
    const winding = new CatmullRomCurve3(
      Array.from({ length: 72 }, (_, i) => {
        const t = i / 71;
        const a = t * turns * Math.PI * 2;
        const r = 1.92 - t * 0.27;
        return new Vector3(Math.cos(a) * r, 43.6 * f + t * 7.6 * f, Math.sin(a) * r);
      })
    );
    batch.add(new TubeGeometry(winding, 150, 0.17, 6), 'stoneTrim', { matrix: at(0) });
    balcony(52.4 * f, 2.15);
    drum(53 * f, 57.4 * f, 1.1, 1, 16);
    cap(57.4 * f, 1.25);
  } else if (look.minaret === 'octagonal') {
    const f = top / 42;
    square(0, 9 * f, half * 0.86, [3.6]);
    drum(9 * f, 21 * f, 2.35, 2.2, 8);
    balcony(21.4 * f, 3.1);
    drum(22 * f, 31 * f, 1.8, 1.7, 8);
    balcony(31.4 * f, 2.45);
    // The open lantern at the top.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      batch.add(new CylinderGeometry(0.13, 0.15, 4 * f, 8), 'marbleWhite', { matrix: translation(x + Math.cos(a) * 1.15, 34 * f, z + Math.sin(a) * 1.15) });
    }
    drum(32 * f, 36 * f, 0.6, 0.6, 12);
    drum(36 * f, 36.6 * f, 1.5, 1.5, 16);
    cap(36.6 * f, 1.25);
  } else {
    const h = half * 0.84;
    square(0, top * 0.66, h, [4, 10, 16]);
    for (const y of [top * 0.22, top * 0.44]) box(batch, 'stoneTrim', x, y, z, h * 2 + 0.24, 0.3, h * 2 + 0.24);
    openStorey(batch, x, top * 0.66 + 0.25, z, h, 4.6);
    ribbedDome(batch, x, top * 0.66 + 5.1, z, h - 0.35);
  }
}

function buildWashrooms(batch: StaticBatcher, paint: PaintBatch): void {
  for (const w of WASHROOMS) {
    const side = w.x < 0 ? 1 : -1;
    box(batch, 'stone', w.x, 1.95, w.z, w.halfX * 2, 3.9, w.halfZ * 2);
    box(batch, 'stoneTrim', w.x, 4, w.z, w.halfX * 2 + 0.9, 0.3, w.halfZ * 2 + 0.9);
    box(batch, 'stoneTrim', w.x, 0.25, w.z, w.halfX * 2 + 0.12, 0.5, w.halfZ * 2 + 0.12);
    const face = w.x + side * w.halfX;
    box(batch, 'window', face + side * 0.03, 1.15, w.z + 5.2, 0.08, 2.3, 1.3, { castShadow: false });
    // A shade over the row of taps, with a stone seat before each one.
    box(batch, 'stoneTrim', face + side * 1.3, 2.95, w.z - 4, 2.6, 0.12, 7.6);
    for (const dz of [-7.6, -0.4]) batch.add(new CylinderGeometry(0.06, 0.06, 2.9, 10), 'silver', { matrix: translation(face + side * 2.45, 1.45, w.z + dz) });
    box(batch, 'marbleWhite', face + side * 0.35, 0.62, w.z - 4, 0.7, 1.24, 7.2);
    box(batch, 'granite', face + side * 0.78, 0.09, w.z - 4, 0.5, 0.18, 7.2);
    for (let k = 0; k < 7; k++) {
      const z = w.z - 7 + k;
      batch.add(new CylinderGeometry(0.026, 0.026, 0.2, 10), 'silver', { matrix: translation(face + side * 0.78, 1, z).multiply(new Matrix4().makeRotationZ(Math.PI / 2)) });
      batch.add(new CylinderGeometry(0.02, 0.024, 0.12, 10), 'silver', { matrix: translation(face + side * 0.88, 0.94, z) });
      batch.add(new CylinderGeometry(0.045, 0.045, 0.035, 12), 'silver', { matrix: translation(face + side * 0.76, 1.08, z) });
      paint.add(new CylinderGeometry(0.17, 0.19, 0.38, 16), '#cfc4ae', translation(face + side * 1.22, 0.19, z));
    }
  }
}

// ---- things in the forecourt ------------------------------------------------------------------------

/** A folded white sheet: a soft-cornered block with the lines of its folds. */
function foldedSheet(paint: PaintBatch, x: number, y: number, z: number, turn: number, layers: number): void {
  for (let k = 0; k < layers; k++) {
    const g = new RoundedBoxGeometry(0.42, 0.05, 0.31, 2, 0.02);
    paint.add(g, k % 2 ? '#f3f0e6' : '#fdfbf4', placeRotY(x + ((k * 13) % 5) * 0.003, y + 0.025 + k * 0.05, z, turn + ((k * 7) % 3) * 0.02), 0.9);
  }
}

function buildStall(batch: StaticBatcher, paint: PaintBatch): void {
  const { x, z, halfX, halfZ } = IHRAM_STALL;
  paint.add(new BoxGeometry(halfX * 2, 0.86, halfZ * 1.3), '#8a6242', translation(x, 0.43, z + 0.2));
  paint.add(new BoxGeometry(halfX * 2 + 0.12, 0.06, halfZ * 1.3 + 0.12), '#a87b54', translation(x, 0.89, z + 0.2));
  for (let k = -2; k <= 2; k++) paint.add(new BoxGeometry(1.14, 0.6, 0.02), '#9b7049', translation(x + k * 1.32, 0.42, z + 0.93));
  // Shelves behind, up to the canopy.
  paint.add(new BoxGeometry(halfX * 2, 2.5, 0.07), '#7a5539', translation(x, 1.25, z - 1));
  for (const y of [0.95, 1.5, 2.05]) paint.add(new BoxGeometry(halfX * 2, 0.05, 0.42), '#a87b54', translation(x, y, z - 0.78));
  for (let k = 0; k < 11; k++) {
    for (const y of [0.98, 1.53, 2.08]) foldedSheet(paint, x - halfX + 0.34 + k * 0.61, y, z - 0.78, 0, 3 + ((k * 5 + Math.round(y * 10)) % 5));
  }
  for (const side of [-1, 1]) {
    for (const dz of [-1, 1]) paint.add(new CylinderGeometry(0.045, 0.045, 2.75, 10), '#6b4a31', translation(x + side * halfX, 1.375, z + dz * 0.98));
  }
  // On the counter: the two sheets for a man, sandals, belts, and soap without perfume.
  foldedSheet(paint, x - 0.32, 0.92, z + 0.42, 0.1, 4);
  foldedSheet(paint, x + 0.32, 0.92, z + 0.42, -0.08, 4);
  for (let k = 0; k < 4; k++) {
    for (const side of [-1, 1]) {
      const at = placeRotY(x + 1.35 + k * 0.48 + side * 0.075, 0.935, z + 0.45, 0.04 * side);
      const sole = new CylinderGeometry(0.05, 0.05, 0.022, 20);
      sole.scale(1, 1, 2.6);
      paint.add(sole, k % 2 ? '#5b3d28' : '#2f2722', at);
      paint.add(new TorusGeometry(0.046, 0.009, 6, 12, Math.PI), '#7c5638', at.clone().multiply(translation(0, 0.008, -0.03)));
    }
  }
  for (let k = 0; k < 5; k++) paint.add(new RoundedBoxGeometry(0.1, 0.035, 0.065, 2, 0.012), k % 2 ? '#e7dfc4' : '#d5dcc4', placeRotY(x - 1.3 - k * 0.2, 0.94, z + 0.5, 0.2 * (k % 3)));
  for (let k = 0; k < 4; k++) paint.add(new TorusGeometry(0.075, 0.022, 8, 20), '#ded6c6', translation(x - 2.55 - (k % 2) * 0.2, 0.94, z + 0.28 + Math.floor(k / 2) * 0.24).multiply(LIE_FLAT));
  // The canopy, in broad stripes, sagging a little.
  const stripes = 12;
  for (let k = 0; k < stripes; k++) {
    const w = (halfX * 2 + 0.7) / stripes;
    const cloth = new PlaneGeometry(w, 3, 1, 8);
    const p = cloth.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) / 3 + 0.5;
      p.setXYZ(i, p.getX(i), 2.8 - (1 - v) * 0.42 - Math.sin(v * Math.PI) * 0.09, z - 1.2 + (1 - v) * 3);
    }
    cloth.computeVertexNormals();
    paint.add(cloth, k % 2 ? '#f5f0e2' : '#2f6b4f', translation(x - halfX - 0.35 + (k + 0.5) * w, 0, 0), 1);
  }
  void batch;
}

function buildNoticeBoard(paint: PaintBatch): void {
  const { x, z } = NOTICE_BOARD;
  for (const side of [-1, 1]) paint.add(new CylinderGeometry(0.06, 0.07, 2.9, 12), '#4b4f52', translation(x + side * 2.15, 1.45, z));
  paint.add(new RoundedBoxGeometry(4.5, 2.05, 0.12, 2, 0.04), '#5a5f62', translation(x, 1.75, z));
  paint.add(new BoxGeometry(4.9, 0.08, 0.7), '#2f6b4f', translation(x, 2.98, z + 0.12));
}

function buildCoaches(paint: PaintBatch, glass: PaintBatch): void {
  const { length, width, height } = COACH;
  COACHES.forEach((coach, i) => {
    const at = (x: number, y: number, z: number) => placeRotY(coach.x, 0, coach.z, coach.rotation).multiply(translation(x, y, z));
    const body = i === 1 ? '#e9e2cf' : '#f4f3ee';
    const stripe = ['#2f6b4f', '#9a6b2f', '#2f5b7a'][i % 3];
    paint.add(new RoundedBoxGeometry(length, height - 0.55, width, 4, 0.24), body, at(0, 0.45 + (height - 0.55) / 2, 0), 0.92);
    glass.add(new RoundedBoxGeometry(length - 0.7, 1.12, width + 0.03, 3, 0.12), '#22303a', at(0, 2.42, 0), 0.75);
    glass.add(new RoundedBoxGeometry(0.2, 1.75, width - 0.26, 3, 0.09), '#22303a', at(-length / 2 + 0.07, 2.25, 0), 0.75);
    glass.add(new RoundedBoxGeometry(0.2, 0.95, width - 0.4, 3, 0.09), '#22303a', at(length / 2 - 0.07, 2.5, 0), 0.75);
    for (const [y, h] of [
      [1.36, 0.26],
      [1.06, 0.08],
    ]) paint.add(new BoxGeometry(length - 0.42, h, width + 0.025), stripe, at(0, y, 0), 1);
    for (let k = -4; k <= 4; k++) paint.add(new BoxGeometry(0.07, 1.14, width + 0.05), body, at(k * 1.22, 2.42, 0), 1);
    for (const x of [-3.9, 3.1, 4.4]) {
      for (const side of [-1, 1]) {
        const wheel = at(x, 0.5, side * (width / 2 - 0.14)).multiply(LIE_FLAT);
        paint.add(new CylinderGeometry(0.5, 0.5, 0.3, 28), '#1d1d1f', wheel, 1);
        paint.add(new CylinderGeometry(0.27, 0.27, 0.32, 20), '#b9bcc0', wheel, 1);
      }
    }
    for (const side of [-1, 1]) {
      paint.add(new RoundedBoxGeometry(0.08, 0.2, 0.42, 2, 0.03), '#fff7dc', at(-length / 2 - 0.01, 0.95, side * 0.85), 1);
      paint.add(new RoundedBoxGeometry(0.08, 0.34, 0.2, 2, 0.03), '#a3271f', at(length / 2 + 0.01, 1.1, side * 1.02), 1);
      paint.add(new RoundedBoxGeometry(0.12, 0.42, 0.2, 2, 0.04), '#2a2c2e', at(-length / 2 - 0.22, 2.55, side * (width / 2 + 0.08)), 1);
    }
  });
}

function buildBenches(paint: PaintBatch): void {
  for (const x of [-20.5, 20.5]) {
    for (const z of [1.5, 9, 16, 23, 30]) {
      for (const dz of [-0.8, 0.8]) paint.add(new BoxGeometry(0.42, 0.42, 0.14), '#9d9484', translation(x, 0.21, z + dz));
      for (let k = 0; k < 4; k++) paint.add(new RoundedBoxGeometry(0.1, 0.05, 2.1, 1, 0.015), '#8a6242', translation(x - 0.17 + k * 0.115, 0.45, z));
    }
  }
  // Low beds round the feet of the palms.
  for (const p of PALMS) {
    paint.add(new CylinderGeometry(0.85, 0.92, 0.3, 24, 1, true), '#cbbfa9', translation(p.x, 0.15, p.z));
    paint.add(new RingGeometry(0.68, 0.86, 24), '#d8ccb6', translation(p.x, 0.3, p.z).multiply(new Matrix4().makeRotationX(-Math.PI / 2)), 1);
    paint.add(new CircleGeometry(0.7, 20), '#7b6347', translation(p.x, 0.24, p.z).multiply(new Matrix4().makeRotationX(-Math.PI / 2)), 1);
  }
}

function palmTrunk(): BufferGeometry {
  const paint = new PaintBatch();
  // Rings of old leaf bases, each a little cone flaring upward.
  const rings = 22;
  for (let k = 0; k < rings; k++) {
    const t = k / rings;
    const r = 0.23 - t * 0.07;
    const cone = new CylinderGeometry(r * 1.18, r * 0.9, 1 / rings + 0.012, 9, 1, true);
    paint.add(cone, k % 2 ? '#806449' : '#8d7052', placeRotY(0, (k + 0.5) / rings, 0, k * 0.7), 0.72);
  }
  paint.add(new SphereGeometry(0.24, 10, 8), '#6f5a3c', new Matrix4().makeScale(1, 0.12, 1).setPosition(0, 1, 0), 1);
  return paint.build();
}

/** The crown: arching leaves in three rings, each a strip folded along its stem. */
function palmCrown(): BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  const leaves = 30;
  const segments = 9;
  for (let k = 0; k < leaves; k++) {
    const ringIndex = k % 3;
    const turn = k * 2.399;
    const length = 2.9 - ringIndex * 0.25 + ((k * 7) % 5) * 0.09;
    const lift = [0.25, 0.75, 1.15][ringIndex];
    const droop = [1.75, 1.7, 1.45][ringIndex];
    const base = positions.length / 3;
    let x = 0.08;
    let y = 0;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pitch = lift - droop * t;
      if (i > 0) {
        x += (Math.cos(pitch) * length) / segments;
        y += (Math.sin(pitch) * length) / segments;
      }
      const w = 0.34;
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      for (const [side, fold] of [
        [-1, -0.13],
        [0, 0],
        [1, -0.13],
      ]) {
        const px = x - Math.sin(pitch) * fold * 0;
        const pz = side * w;
        positions.push(px * c + pz * s, y + fold, -px * s + pz * c);
        uvs.push(side * 0.5 + 0.5, t);
      }
      if (i === 0) continue;
      const a = base + (i - 1) * 3;
      const b = base + i * 3;
      index.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  g.setIndex(index);
  g.computeVertexNormals();
  // Leaves are lit from above whichever way they face, so the crown does not go black below.
  const normal = g.getAttribute('normal');
  for (let i = 0; i < normal.count; i++) {
    const v = new Vector3(normal.getX(i), Math.abs(normal.getY(i)) + 0.7, normal.getZ(i)).normalize();
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

// ---- the map in the paving ---------------------------------------------------------------------------

/** The five miqats round Makkah, north up, at their true bearings, and their distances to scale. */
function drawMap(ctx: CanvasRenderingContext2D, chosen: MiqatId): void {
  const { width } = ctx.canvas;
  const c = width / 2;
  ctx.clearRect(0, 0, width, width);
  ctx.save();
  ctx.beginPath();
  ctx.arc(c, c, c * 0.985, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#ece5d6';
  ctx.fillRect(0, 0, width, width);
  const glow = ctx.createRadialGradient(c, c, 0, c, c, c);
  glow.addColorStop(0, 'rgba(255,255,255,0.55)');
  glow.addColorStop(1, 'rgba(190,172,136,0.35)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, width);
  ctx.restore();
  const ring = (r: number, line: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.stroke();
  };
  ring(c * 0.955, c * 0.055, '#2c473d');
  ring(c * 0.918, c * 0.008, '#b8954a');
  ring(c * 0.985, c * 0.01, '#b8954a');
  for (let k = 0; k < 72; k++) {
    const a = (k / 72) * Math.PI * 2;
    const inner = k % 6 ? 0.9 : 0.875;
    ctx.strokeStyle = '#b8954a';
    ctx.lineWidth = c * 0.005;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * c * inner, c + Math.sin(a) * c * inner);
    ctx.lineTo(c + Math.cos(a) * c * 0.912, c + Math.sin(a) * c * 0.912);
    ctx.stroke();
  }
  // North, marked with an arrowhead on the rim.
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath();
  ctx.moveTo(c, c * 0.018);
  ctx.lineTo(c - c * 0.035, c * 0.075);
  ctx.lineTo(c + c * 0.035, c * 0.075);
  ctx.fill();
  const text = (label: string, x: number, y: number, size: number, color: string, direction: CanvasDirection = 'rtl') => {
    ctx.direction = direction;
    ctx.font = `bold ${size}px ${ARABIC_FONTS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = size * 0.28;
    ctx.strokeStyle = 'rgba(240,234,220,0.9)';
    ctx.lineJoin = 'round';
    ctx.strokeText(label, x, y);
    ctx.fillStyle = color;
    ctx.fillText(label, x, y);
  };
  // Distances to a square-root scale, so that the near miqats and the far one both fit.
  const reach = (km: number) => (Math.sqrt(km) / Math.sqrt(340)) * c * 0.74;
  for (const km of [100, 200, 300]) ring(reach(km), c * 0.003, 'rgba(120,104,72,0.45)');
  for (const miqat of MIQATS) {
    const own = miqat.id === chosen;
    const bearing = ((qiblaBearing(miqat) + 180) * Math.PI) / 180;
    const r = reach(miqatDistance(miqat));
    const x = c + Math.sin(bearing) * r;
    const y = c - Math.cos(bearing) * r;
    ctx.strokeStyle = own ? '#a8732a' : 'rgba(60,80,70,0.55)';
    ctx.lineWidth = c * (own ? 0.018 : 0.006);
    ctx.setLineDash(own ? [] : [c * 0.02, c * 0.016]);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(c, c);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = own ? '#a8732a' : '#2c473d';
    ctx.beginPath();
    ctx.arc(x, y, c * (own ? 0.036 : 0.024), 0, Math.PI * 2);
    ctx.fill();
    // Labels stand clear of the line, on the side away from Makkah.
    const above = y < c;
    text(miqat.arabic, x, y + (above ? -1 : 1) * c * 0.085, c * (own ? 0.092 : 0.074), own ? '#8a5a1a' : '#2c473d');
  }
  ctx.fillStyle = '#17181a';
  ctx.fillRect(c - c * 0.045, c - c * 0.045, c * 0.09, c * 0.09);
  ctx.fillStyle = '#d0a64a';
  ctx.fillRect(c - c * 0.045, c - c * 0.024, c * 0.09, c * 0.014);
  text('مكة', c, c + c * 0.115, c * 0.09, '#17181a');
}

// ---- people ---------------------------------------------------------------------------------------------

interface Person {
  x: number;
  z: number;
  facing: number;
}

function peopleMesh(parts: Part[], dress: Dress, people: readonly Person[], material: Material, seed: number): InstancedMesh {
  const geometry = buildFigure(parts, 'near');
  const skin = new Float32Array(people.length * 3);
  const color = new Color();
  const mesh = new InstancedMesh(geometry, material, people.length);
  const m = new Matrix4();
  people.forEach((p, i) => {
    const size = 0.95 + ((i * 37 + seed * 11) % 10) * 0.01;
    m.compose(new Vector3(p.x, 0.04, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.facing), new Vector3(size, size, size));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, clothColor(dress, ((i * 29 + seed * 17) % 100) / 100, color));
    skinColor(((i * 43 + seed * 23) % 100) / 100, color).toArray(skin, i * 3);
  });
  geometry.setAttribute('skinTone', new InstancedBufferAttribute(skin, 3));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Small groups in the forecourt, people coming and going, and a few praying in the hall. */
function buildPeople(group: Group): { material: Material; shadow: ReturnType<typeof contactShadow> } {
  const material = figureMaterial('miqat-people');
  const facing = (x: number, z: number, tx: number, tz: number) => Math.atan2(-(tx - x), -(tz - z));
  const circle = (cx: number, cz: number, r: number, n: number, turn: number): Person[] =>
    Array.from({ length: n }, (_, k) => {
      const a = turn + (k / n) * Math.PI * 2;
      const x = cx + Math.cos(a) * r;
      const z = cz + Math.sin(a) * r;
      return { x, z, facing: facing(x, z, cx, cz) };
    });
  const all: Person[] = [];
  const put = (parts: Part[], dress: Dress, people: Person[], seed: number) => {
    all.push(...people);
    group.add(peopleMesh(parts, dress, people, material, seed));
  };
  put(walkingFigure('ihram'), 'ihram', [...circle(12.5, 23, 0.85, 4, 0.4), ...circle(-23.5, 21, 0.8, 3, 1.2), { x: -4.6, z: -3.5, facing: 0.1 }, { x: 3.2, z: 0.5, facing: -0.15 }, { x: 8.6, z: 41.4, facing: Math.PI }, { x: 9.7, z: 40.9, facing: 2.8 }], 1);
  put(walkingFigure('kufi'), 'kufi', [...circle(-12.8, 27, 0.8, 3, 0.2), { x: -24.6, z: 3.1, facing: 1.4 }, { x: -11.4, z: 7.4, facing: 0.1 }, { x: -7, z: 7.5, facing: -0.1 }, { x: 13.2, z: 40.6, facing: 0.6 }], 2);
  put(walkingFigure('abaya'), 'abaya', [...circle(24, 21, 0.8, 4, 0.9), { x: 26, z: 11, facing: -1.5 }, { x: 25.4, z: 12.1, facing: -1.4 }, { x: 5.4, z: 4.6, facing: 0 }, { x: -12.2, z: 41, facing: 0.4 }], 3);
  const row = (z: number, xs: number[]): Person[] => xs.map((x) => ({ x, z, facing: 0 }));
  put(prayingFigure('standing', 'ihram'), 'ihram', row(-40.3, [-4.6, -3.9, 3.2, 3.9, 4.6]), 4);
  put(prayingFigure('sitting', 'ihram'), 'ihram', row(-38.4, [-9.2, 7.6, 11]), 5);
  put(prayingFigure('standing', 'kufi'), 'kufi', row(-40.3, [-5.3, 5.3, 6]), 6);
  put(prayingFigure('prostrating', 'kufi'), 'kufi', row(-38.4, [-11.4]), 7);
  const shadow = contactShadow();
  const shadows = new InstancedMesh(shadow.geometry, shadow.material, all.length);
  const m = new Matrix4();
  all.forEach((p, i) => shadows.setMatrixAt(i, m.makeScale(0.42, 1, 0.42).setPosition(p.x, 0.055, p.z)));
  group.add(shadows);
  return { material, shadow };
}

// ---- the land round it ----------------------------------------------------------------------------------

function buildLand(): BufferGeometry {
  const size = 5200;
  const segments = 150;
  const g = new PlaneGeometry(size, size, segments, segments);
  g.rotateX(-Math.PI / 2);
  const p = g.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  const sand = new Color('#cdb48c');
  const dark = new Color('#7d6850');
  const light = new Color('#b49a78');
  const haze = new Color('#dcd6cb');
  const c = new Color();
  const smooth = (a: number, b: number, v: number) => {
    const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const wave = (x: number, z: number) =>
    0.5 * Math.sin(x * 0.0047 + 1.3 * Math.sin(z * 0.0031)) + 0.3 * Math.sin(z * 0.0083 + 2 * Math.sin(x * 0.0059)) + 0.2 * Math.sin((x + z) * 0.0161 + 0.7);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const r = Math.hypot(x, z);
    const rise = smooth(430, 1500, r + 130 * Math.sin(Math.atan2(z, x) * 5));
    const n = 1 - Math.abs(wave(x, z));
    p.setY(i, -0.45 + rise * (30 + 210 * n ** 2.4) + smooth(140, 420, r) * 2.4 * wave(x * 6, z * 6));
    c.copy(sand).lerp(dark, rise * (0.55 + 0.45 * n)).lerp(light, rise * 0.35 * (1 - n));
    c.lerp(haze, smooth(700, 2500, r) * 0.62);
    c.toArray(colors, i * 3);
  }
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

// ---- all of it --------------------------------------------------------------------------------------------

export function buildMiqat(materials: MaterialLibrary, anisotropy: number): MiqatScene {
  const group = new Group();
  group.name = 'miqat';
  const walkables: Mesh[] = [];
  const occluders: Mesh[] = [];
  const textures: CanvasTexture[] = [];
  const own: Material[] = [];
  const material = <T extends Material>(m: T): T => {
    own.push(m);
    return m;
  };
  const add = <T extends Object3D>(object: T, y?: { shadow?: boolean; receive?: boolean }): T => {
    if (object instanceof Mesh) {
      object.castShadow = y?.shadow ?? false;
      object.receiveShadow = y?.receive ?? true;
    }
    group.add(object);
    return object;
  };

  // Plain plaster for the buildings, tinted for the miqat chosen (buildLook).
  const plasterMap = plasterTexture(anisotropy);
  textures.push(plasterMap);
  const plaster = (like: MaterialKey) => {
    const stone = materials[like] as MeshStandardMaterial;
    const made = material(new MeshStandardMaterial({ map: plasterMap, roughness: 0.92, envMap: stone.envMap, envMapIntensity: 0.8 }));
    // The very same colour object as the stone's, so that it glows at night as the stone does (materials.ts).
    made.emissive = stone.emissive;
    return made;
  };
  const wallMaterial = plaster('stone');
  const trimMaterial = plaster('stoneTrim');
  const library: MaterialLibrary = { ...materials, stone: wallMaterial, stoneTrim: trimMaterial };

  const batch = new StaticBatcher();
  const paint = new PaintBatch();
  const glass = new PaintBatch();
  // The paving of the forecourt and the road the coaches stand on.
  box(batch, 'plaza', 0, -0.06, 6, 104, 0.12, 100, { castShadow: false });
  const { half, front, hall, back, wall } = MIQAT_MOSQUE;
  box(batch, 'marbleFloor', 0, 0.02, (front + back) / 2, half * 2 - wall, 0.04, front - back - wall, { castShadow: false });
  buildWashrooms(batch, paint);
  buildStall(batch, paint);
  buildNoticeBoard(paint);
  buildBenches(paint);
  buildCoaches(paint, glass);
  paint.add(new BoxGeometry(150, 0.05, 16.5), '#565554', translation(0, 0.005, 48.4), 1);
  for (let x = -72; x < 72; x += 6) paint.add(new BoxGeometry(2.8, 0.01, 0.16), '#e9e6da', translation(x, 0.036, 52.3), 1);
  paint.add(new BoxGeometry(104, 0.16, 0.3), '#cfc6b4', translation(0, 0.05, 40.1), 1);
  for (const mesh of batch.build(library)) {
    const key = mesh.userData.materialKey as MaterialKey;
    if (key === 'plaza' || key === 'marbleFloor') walkables.push(mesh);
    else if (key !== 'glass' && key !== 'lamp') occluders.push(mesh);
    group.add(mesh);
  }
  const painted = material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: DoubleSide }));
  occluders.push(add(new Mesh(paint.build(), painted), { shadow: true }));
  const shiny = material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.35, envMap: (materials.silver as MeshStandardMaterial).envMap, envMapIntensity: 0.9 }));
  add(new Mesh(glass.build(), shiny), { shadow: true });

  // The carpet in the prayer hall, its rows across the hall.
  const carpet = carpetTexture('#7c2a2c', '#d9b877', '#5e1c20', anisotropy);
  textures.push(carpet);
  const carpetWidth = half * 2 - wall;
  const carpetDepth = hall - back - wall / 2 - 0.4;
  const rug = new PlaneGeometry(carpetWidth, carpetDepth);
  rug.rotateX(-Math.PI / 2);
  scaleUVs(rug, Math.round(carpetWidth / CARPET_REPEAT.width), Math.round(carpetDepth / CARPET_REPEAT.depth));
  const rugMesh = add(new Mesh(rug, material(new MeshStandardMaterial({ map: carpet, roughness: 0.95, emissive: new Color('#7c2a2c'), emissiveIntensity: 0.12 }))));
  rugMesh.position.set(0, 0.05, back + wall / 2 + carpetDepth / 2);
  walkables.push(rugMesh);

  // Signs.
  const sign = (lines: SignLine[], width: number, height: number, x: number, y: number, z: number, turn: number, ground = '#1f5a45', ink = '#f6efdc') => {
    const texture = signTexture(lines, width / height, { ground, ink, edge: '#d2b06a' });
    textures.push(texture);
    const mesh = add(new Mesh(new PlaneGeometry(width, height), material(new MeshStandardMaterial({ map: texture, roughness: 0.6, emissive: '#ffffff', emissiveMap: texture, emissiveIntensity: 0.22 }))));
    mesh.position.set(x, y, z);
    mesh.rotation.y = turn;
    return mesh;
  };
  const gateSign = sign([{ text: 'مسجد الميقات', size: 0.46 }], 5.2, 1.15, 0, 7.55, MIQAT_MOSQUE.front + wall / 2 + 0.52, 0);
  for (const w of WASHROOMS) {
    const side = w.x < 0 ? 1 : -1;
    sign([{ text: w.for === 'men' ? 'مغتسل الرجال' : 'مغتسل النساء', size: 0.44 }], 2.7, 0.72, w.x + side * (w.halfX + 0.06), 3.15, w.z + 5.2, (side * Math.PI) / 2, w.for === 'men' ? '#1f4f6b' : '#6b2f52');
  }
  sign([{ text: 'ملابس الإحرام', size: 0.5 }], 3.2, 0.62, IHRAM_STALL.x, 2.42, IHRAM_STALL.z + 1.86, 0);
  const board = sign(
    [
      { text: 'محظورات الإحرام', size: 0.17, color: '#a3271f' },
      { text: 'الطيب · قص الشعر · الصيد', size: 0.13 },
      { text: 'عقد النكاح · لبس المخيط للرجال', size: 0.13 },
      { text: 'النقاب والقفازان للنساء', size: 0.13 },
    ],
    4.2,
    1.78,
    NOTICE_BOARD.x,
    1.75,
    NOTICE_BOARD.z + 0.075,
    0,
    '#f3ecdb',
    '#26342c'
  );
  void board;

  // The map in the paving, redrawn for the pilgrim's own miqat.
  const mapCanvas = document.createElement('canvas');
  mapCanvas.width = mapCanvas.height = 1024;
  const mapContext = mapCanvas.getContext('2d');
  const mapTexture = paintCanvas(4, 4, () => undefined, anisotropy);
  mapTexture.image = mapCanvas;
  textures.push(mapTexture);
  const map = add(
    new Mesh(
      new CircleGeometry(FLOOR_MAP.radius, 72).rotateX(-Math.PI / 2),
      material(new MeshStandardMaterial({ map: mapTexture, roughness: 0.42, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
    )
  );
  map.position.set(FLOOR_MAP.x, 0.012, FLOOR_MAP.z);

  // Palms.
  const leaf = palmLeafTexture();
  textures.push(leaf);
  const trunks = add(new InstancedMesh(palmTrunk(), painted, PALMS.length), { shadow: true });
  const crowns = add(new InstancedMesh(palmCrown(), material(new MeshStandardMaterial({ map: leaf, alphaTest: 0.42, side: DoubleSide, roughness: 0.8 })), PALMS.length), { shadow: true });
  const m = new Matrix4();
  PALMS.forEach((p, i) => {
    trunks.setMatrixAt(i, m.compose(new Vector3(p.x, 0.2, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.turn), new Vector3(1.05, p.height, 1.05)));
    const size = 0.95 + (i % 4) * 0.06;
    crowns.setMatrixAt(i, m.compose(new Vector3(p.x, p.height + 0.24, p.z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.turn * 1.7), new Vector3(size, size, size)));
  });

  const { material: figures, shadow } = buildPeople(group);
  own.push(figures, shadow.material);

  const land = add(new Mesh(buildLand(), material(new MeshLambertMaterial({ vertexColors: true }))));
  land.receiveShadow = false;

  // A soft darkening where the buildings meet the ground.
  const foot = material(new MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.16, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  for (const w of WASHROOMS) {
    const shade = add(new Mesh(new PlaneGeometry(w.halfX * 2 + 0.7, w.halfZ * 2 + 0.7).rotateX(-Math.PI / 2), foot), { receive: false });
    shade.position.set(w.x, 0.008, w.z);
  }

  // The mosque and its minarets, in the look of the miqat chosen (built again when another is).
  let built: MiqatId | null = null;
  let mosque: Mesh[] = [];
  const buildLook = (id: MiqatId) => {
    if (built === id) return;
    built = id;
    for (const mesh of mosque) {
      group.remove(mesh);
      mesh.geometry.dispose();
      const i = occluders.indexOf(mesh);
      if (i >= 0) occluders.splice(i, 1);
    }
    const look = MIQAT_LOOKS[id];
    wallMaterial.color.set(look.wall);
    trimMaterial.color.set(look.trim);
    const parts = new StaticBatcher();
    buildMosque(parts, look);
    for (const m of miqatMinarets(look)) buildMinaret(parts, m, look);
    mosque = parts.build(library);
    for (const mesh of mosque) {
      const key = mesh.userData.materialKey as MaterialKey;
      if (key !== 'glass' && key !== 'lamp') occluders.push(mesh);
      group.add(mesh);
    }
    const above = look.gate === 'portal' ? 7.55 : 6.25;
    gateSign.position.set(0, above, MIQAT_MOSQUE.front + wall / 2 + (look.gate === 'portal' ? 0.52 : look.gate === 'towers' ? 0.95 : 0.4));
    gateSign.scale.setScalar(look.gate === 'portal' ? 1 : 0.82);
    group.updateMatrixWorld(true);
  };

  const setMiqat = (id: MiqatId) => {
    buildLook(id);
    if (mapContext) drawMap(mapContext, id);
    mapTexture.needsUpdate = true;
    const miqat = MIQATS.find((x) => x.id === id) ?? MIQATS[0];
    const texture = signTexture([{ text: 'مسجد الميقات', size: 0.34 }, { text: miqat.arabic, size: 0.24, color: '#e9cf8c' }], 5.2 / 1.15, { ground: '#1f5a45', ink: '#f6efdc', edge: '#d2b06a' });
    const signMaterial = gateSign.material as MeshStandardMaterial;
    signMaterial.map?.dispose();
    signMaterial.map = signMaterial.emissiveMap = texture;
    textures.push(texture);
    signMaterial.needsUpdate = true;
  };
  setMiqat(MIQATS[0].id);
  group.updateMatrixWorld(true);

  return {
    group,
    walkables,
    occluders,
    setMiqat,
    dispose() {
      group.traverse((o) => {
        if (o instanceof Mesh) o.geometry.dispose();
      });
      for (const x of own) x.dispose();
      for (const x of textures) x.dispose();
    },
  };
}

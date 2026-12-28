// What the mosque's gates and roof edges are finished with: name signs over the great gates and number
// plates over the others, their wooden doors standing open, lanterns in the arches, the battlements
// along the roofs, and the green lamp that marks the line of the Black Stone. The gates' names and
// numbers are the mapped ones; doors, lanterns and battlements are a likeness.

import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  Shape,
  type BufferGeometry,
  type Texture,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BUILDING_HEIGHT, HALL, PORTICO, WALL_THICKNESS, kaabaCorners, type GateId, type Vec2 } from '../data/layout';
import { MAIN_INNER } from '../data/plan-data';
import { rayDistance } from '../data/polygon';
import { HALL_FACADE_THICKNESS, exteriorWalls, gateFrames, hallFacadeEdges, porticoArcadeEdges, portalOf, type GateFrame } from '../data/structure';
import { PORTAL_DEPTH } from '../physics/build-colliders';
import { FACADE_SHEET } from './facade-textures';
import { PaintBatch, archRise, extrudeAlong, placeRotY, translation, type StaticBatcher } from './geometry';
import type { InteriorLight } from './interior-light';
import { MASA_SHEET } from './masa-textures';
import { CLOSED_GATE_OUT } from './mosque';
import { ARABIC_FONTS, paintCanvas, signTexture } from './painted';
import { addSheet } from './sheet';

const NAMES: Record<GateId, readonly [string, string]> = {
  kingAbdulazizGate: ['باب الملك عبد العزيز', 'King Abdulaziz Gate'],
  kingFahdGate: ['باب الملك فهد', 'King Fahd Gate'],
  babAlUmrah: ['باب العمرة', 'Al-Umrah Gate'],
  babAlFath: ['باب الفتح', 'Al-Fath Gate'],
  babAlSalam: ['باب السلام', 'Al-Salam Gate'],
  kingAbdullahGate: ['باب الملك عبد الله', 'King Abdullah Gate'],
};

const angleOf = (dir: Vec2) => Math.atan2(-dir.z, dir.x);

// ---- merged into the mosque -------------------------------------------------------------------------

/** One stretch of battlements, `length` long: a low rail with stepped, pointed merlons. */
function battlements(length: number): Shape {
  const count = Math.max(1, Math.round(length / 2.3));
  const pitch = length / count;
  const half = Math.min(0.62, pitch * 0.3);
  const shape = new Shape();
  shape.moveTo(0, 0);
  shape.lineTo(length, 0);
  shape.lineTo(length, 0.4);
  for (let k = count - 1; k >= 0; k--) {
    const c = (k + 0.5) * pitch;
    for (const [x, y] of [
      [half, 0.4],
      [half, 0.85],
      [half * 0.62, 0.85],
      [half * 0.62, 1.2],
      [0, 1.62],
      [-half * 0.62, 1.2],
      [-half * 0.62, 0.85],
      [-half, 0.85],
      [-half, 0.4],
    ])
      shape.lineTo(c + x, y);
  }
  shape.lineTo(0, 0.4);
  shape.closePath();
  return shape;
}

const HANGING = { castShadow: false, receiveShadow: false, uv: 'keep' } as const;

/** A lantern hanging in an arch (it glows at night). */
function lantern(batch: StaticBatcher, at: Vec2, y: number, size: number, chain: number): void {
  batch.add(new OctahedronGeometry(size, 0).scale(0.72, 1.25, 0.72), 'nightLamp', { ...HANGING, matrix: translation(at.x, y, at.z) });
  batch.add(new CylinderGeometry(size * 0.2, size * 0.75, size * 0.55, 6), 'brass', { ...HANGING, matrix: translation(at.x, y + size * 1.2, at.z) });
  batch.add(new CylinderGeometry(0.018, 0.018, chain, 4, 1, true), 'brass', { ...HANGING, matrix: translation(at.x, y + size * 1.4 + chain / 2, at.z) });
}

export function buildGateDetails(batch: StaticBatcher, detail: boolean): void {
  if (detail) {
    for (const wall of exteriorWalls()) {
      const length = Math.hypot(wall.b.x - wall.a.x, wall.b.z - wall.a.z);
      if (length < 1.6) continue;
      const dir = { x: (wall.b.x - wall.a.x) / length, z: (wall.b.z - wall.a.z) / length };
      batch.add(extrudeAlong(battlements(length), wall.a, dir, wall.outward, 0.4, wall.height), 'marbleWhite', { castShadow: false });
    }
  }
  // And over the great gates' portals.
  for (const frame of gateFrames()) {
    if (frame.gate.id === null) continue;
    const { top, width } = portalOf(frame);
    const { center, outward, tangent } = frame;
    const front = WALL_THICKNESS / 2 + PORTAL_DEPTH - 0.1;
    const from = { x: center.x - (tangent.x * width) / 2 + outward.x * front, z: center.z - (tangent.z * width) / 2 + outward.z * front };
    batch.add(extrudeAlong(battlements(width), from, tangent, outward, 0.4, top), 'marbleWhite', { castShadow: false });
  }
  for (const edge of hallFacadeEdges()) {
    // Carved bands between the storeys and under the roof, on the courtyard's side.
    const towards = { x: -edge.outward.x, z: -edge.outward.z };
    const faces = -edge.dir.z * towards.x + edge.dir.x * towards.z > 0;
    const shift = (p: Vec2, sign: number): Vec2 => ({ x: p.x + towards.x * 0.05 + edge.dir.x * sign * 0.9, z: p.z + towards.z * 0.05 + edge.dir.z * sign * 0.9 });
    const [from, to] = faces ? [shift(edge.a, -1), shift(edge.b, 1)] : [shift(edge.b, 1), shift(edge.a, -1)];
    addSheet(batch, 'facade', (s) => {
      s.strip(FACADE_SHEET.frieze, from, to, HALL.ceiling + 0.25, HALL.ceiling + 1.35);
      s.strip(FACADE_SHEET.cornice, from, to, BUILDING_HEIGHT - 2.4, BUILDING_HEIGHT - 0.8);
    });
    batch.add(extrudeAlong(battlements(edge.length), { x: edge.a.x + edge.outward.x * 0.7, z: edge.a.z + edge.outward.z * 0.7 }, edge.dir, edge.outward, 0.36, BUILDING_HEIGHT), 'marbleWhite', {
      castShadow: false,
    });
    for (let k = 0; k < edge.bays; k++) {
      const u = (k + 0.5) * edge.bayLength;
      const at = (out: number) => ({ x: edge.a.x + edge.dir.x * u + edge.outward.x * out, z: edge.a.z + edge.dir.z * u + edge.outward.z * out });
      // The upper gallery (its openings: buildHallFacade): a balustrade of black and gold lattice, and a lantern.
      const pitch = (edge.length + HALL.facadePier) / edge.bays;
      const v = (k + 0.5) * pitch - HALL.facadePier / 2;
      const upper = (out: number, along = 0): Vec2 => ({ x: edge.a.x + edge.dir.x * (v + along) + edge.outward.x * out, z: edge.a.z + edge.dir.z * (v + along) + edge.outward.z * out });
      const width = pitch * 0.55;
      const rail = upper(HALL_FACADE_THICKNESS * 0.35);
      const facing = -edge.dir.z * edge.outward.x + edge.dir.x * edge.outward.z < 0 ? 1 : -1;
      addSheet(batch, 'masa', (s) => s.strip(MASA_SHEET.rail, upper(HALL_FACADE_THICKNESS * 0.35, (-facing * width) / 2), upper(HALL_FACADE_THICKNESS * 0.35, (facing * width) / 2), HALL.ceiling + 1.82, HALL.ceiling + 2.92, 1.7));
      batch.add(new BoxGeometry(width, 0.13, 0.28), 'marbleWhite', { matrix: placeRotY(rail.x, HALL.ceiling + 2.96, rail.z, angleOf(edge.dir)), castShadow: false });
      lantern(batch, upper(HALL_FACADE_THICKNESS * 0.6), HALL.ceiling + 5.5, 0.42, 1.2);
      lantern(batch, at(HALL_FACADE_THICKNESS * 0.5), HALL.ceiling - 3, 0.5, 1.3);
    }
  }
  for (const edge of porticoArcadeEdges()) {
    for (let k = 0; k < edge.bays; k++) {
      const u = (k + 0.5) * edge.bayLength;
      const at = { x: edge.a.x + edge.dir.x * u + edge.outward.x * 0.45, z: edge.a.z + edge.dir.z * u + edge.outward.z * 0.45 };
      lantern(batch, at, PORTICO.springHeight + 0.35, 0.26, 1.1);
    }
  }

  // The green lamp on the façade across from the Black Stone: whoever is level with it begins the circuit.
  const corner = kaabaCorners().east;
  const reach = Math.hypot(corner.x, corner.z);
  const dir = { x: corner.x / reach, z: corner.z / reach };
  const d = rayDistance({ x: 0, z: 0 }, dir, MAIN_INNER, true) - 0.35;
  if (Number.isFinite(d)) {
    batch.add(new CylinderGeometry(0.22, 0.22, 4.2, 12), 'greenLight', { ...HANGING, matrix: translation(dir.x * d, HALL.ceiling + 4.2, dir.z * d) });
    for (const y of [2, 6.4]) batch.add(new CylinderGeometry(0.34, 0.34, 0.3, 12), 'brass', { ...HANGING, matrix: translation(dir.x * d, HALL.ceiling + y, dir.z * d) });
  }
}

// ---- drawn on their own: signs and doors ---------------------------------------------------------------

/** One leaf of a door, `width` by `height`: wood in panels with gilded bands. Its hinge is the frame's origin. */
function paintLeaf(paint: PaintBatch, frame: Matrix4, width: number, height: number): void {
  const at = (x: number, y: number, z: number) => frame.clone().multiply(translation(x, y, z));
  paint.add(new BoxGeometry(width, height, 0.1), '#5a3a20', at(width / 2, height / 2 + 0.02, 0));
  const rows = Math.max(2, Math.round(height / 1.7));
  const tall = (height - 0.3) / rows - 0.22;
  for (const face of [0.06, -0.06]) {
    for (let r = 0; r < rows; r++) {
      const y = ((r + 0.5) / rows) * (height - 0.3) + 0.15;
      for (const u of [0.25, 0.75]) {
        paint.add(new BoxGeometry(width * 0.4, tall, 0.03), '#7a5230', at(u * width, y, face));
        paint.add(new BoxGeometry(width * 0.16, width * 0.16, 0.035), '#c9a24b', at(u * width, y, face).multiply(new Matrix4().makeRotationZ(Math.PI / 4)));
      }
      paint.add(new BoxGeometry(width, 0.07, 0.03), '#c9a24b', at(width / 2, y + tall / 2 + 0.11, face));
    }
    paint.add(new BoxGeometry(width, 0.4, 0.03), '#c9a24b', at(width / 2, 0.24, face));
  }
}

/** The doors of a gate: standing open against its sides, or shut where the building is shown from outside only. */
function paintDoors(paint: PaintBatch, frame: GateFrame): void {
  const { gate, center, outward, tangent, open } = frame;
  const { arches, span, archTop } = portalOf(frame);
  const height = Math.max(2.6, Math.min(span > 6 ? 12 : 8, archTop - archRise(span)));
  const along = angleOf(tangent);
  const place = (u: number, out: number, turn: number) => placeRotY(center.x + tangent.x * u + outward.x * out, 0, center.z + tangent.z * u + outward.z * out, turn);
  if (!open) {
    const width = span / 2 - 0.05;
    const shut = WALL_THICKNESS / 2 + CLOSED_GATE_OUT + 0.2;
    for (const c of arches) {
      paintLeaf(paint, place(c - span / 2, shut, along), width, height);
      paintLeaf(paint, place(c + 0.05, shut, along), width, height);
    }
    return;
  }
  const width = Math.min(span / 2, 2.6);
  const inwards = angleOf({ x: -outward.x, z: -outward.z });
  for (const side of [-1, 1]) paintLeaf(paint, place(side * (gate.width / 2 - 0.1), -WALL_THICKNESS / 2 - 0.05, inwards), width, height);
}

const EASTERN = '٠١٢٣٤٥٦٧٨٩';
const eastern = (n: string) => n.replace(/\d/g, (d) => EASTERN[Number(d)]);

/** All the number plates in one texture, `columns` × `rows`. */
function plateTexture(refs: readonly string[], columns: number, rows: number): Texture {
  const cell = { w: 160, h: 80 };
  return paintCanvas(columns * cell.w, rows * cell.h, (ctx) => {
    refs.forEach((ref, i) => {
      const x = (i % columns) * cell.w;
      const y = Math.floor(i / columns) * cell.h;
      ctx.fillStyle = '#1b4a86';
      ctx.fillRect(x, y, cell.w, cell.h);
      ctx.strokeStyle = '#e8edf2';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 4, y + 4, cell.w - 8, cell.h - 8);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.direction = 'rtl';
      ctx.font = `bold 34px ${ARABIC_FONTS}`;
      ctx.fillText(`باب ${eastern(ref)}`, x + cell.w / 2, y + cell.h * 0.37, cell.w - 20);
      ctx.direction = 'ltr';
      ctx.font = `600 20px ${ARABIC_FONTS}`;
      ctx.fillText(`Gate ${ref}`, x + cell.w / 2, y + cell.h * 0.74, cell.w - 20);
    });
  });
}

export interface GateSigns {
  group: Group;
  dispose(): void;
}

export function buildGateSigns(light: InteriorLight, anisotropy: number): GateSigns {
  const group = new Group();
  group.name = 'gate-signs';
  const textures: Texture[] = [];
  const materials: MeshStandardMaterial[] = [];
  const add = (geometry: BufferGeometry | null, material: MeshStandardMaterial) => {
    materials.push(material);
    if (!geometry) return;
    const mesh = new Mesh(geometry, material);
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  };
  const lit = (map: Texture) => {
    map.anisotropy = anisotropy;
    textures.push(map);
    // Lit from inside, so they read in the shade and at night.
    return new MeshStandardMaterial({ map, roughness: 0.5, side: DoubleSide, emissive: new Color('#ffffff'), emissiveMap: map, emissiveIntensity: 0.4 });
  };

  const doors = new PaintBatch();
  const numbered: GateFrame[] = [];
  for (const frame of gateFrames()) {
    const { gate, center, outward } = frame;
    if (frame.open || gate.id) paintDoors(doors, frame);
    const facing = Math.atan2(outward.x, outward.z);
    if (gate.id) {
      const { archTop } = portalOf(frame);
      const height = 2.1;
      const y = archTop + 0.85 + height / 2;
      const width = Math.min(gate.width - 0.8, height * 4.4);
      const out = PORTAL_DEPTH + WALL_THICKNESS / 2 + 0.12;
      const [arabic, latin] = NAMES[gate.id];
      const texture = signTexture([{ text: arabic, size: 0.4 }, { text: latin, size: 0.17 }], width / height, { ground: '#1b4a86', ink: '#ffffff', edge: '#e8edf2' });
      add(new PlaneGeometry(width, height).applyMatrix4(placeRotY(center.x + outward.x * out, y, center.z + outward.z * out, facing)), lit(texture));
      // And inside, for those on their way out.
      const back = WALL_THICKNESS / 2 + 0.35;
      if (frame.open) {
        const inner = new PlaneGeometry(width * 0.5, height * 0.5).applyMatrix4(placeRotY(center.x - outward.x * back, HALL.ceiling - 0.95, center.z - outward.z * back, facing + Math.PI));
        if (gate.height < HALL.ceiling - 2) add(inner, lit(texture));
        else inner.dispose();
      }
    } else if (/^\d+$/.test(gate.ref)) numbered.push(frame);
  }

  const refs = [...new Set(numbered.map((f) => f.gate.ref))];
  if (refs.length) {
    const columns = 8;
    const rows = Math.ceil(refs.length / columns);
    const plates = numbered.map(({ gate, center, outward }) => {
      const i = refs.indexOf(gate.ref);
      const plate = new PlaneGeometry(2.4, 1.2);
      const uv = plate.getAttribute('uv');
      for (let k = 0; k < uv.count; k++) uv.setXY(k, ((i % columns) + uv.getX(k)) / columns, 1 - (Math.floor(i / columns) + 1 - uv.getY(k)) / rows);
      const out = 0.8 + WALL_THICKNESS / 2 + 0.06;
      return plate.applyMatrix4(placeRotY(center.x + outward.x * out, gate.height + 1.15, center.z + outward.z * out, Math.atan2(outward.x, outward.z)));
    });
    add(mergeGeometries(plates), lit(plateTexture(refs, columns, rows)));
    for (const p of plates) p.dispose();
  }
  if (!doors.empty) {
    const wood = new MeshStandardMaterial({ vertexColors: true, roughness: 0.5 });
    light.apply(wood);
    add(doors.build(), wood);
  }

  return {
    group,
    dispose() {
      for (const t of textures) t.dispose();
      for (const m of materials) m.dispose();
    },
  };
}

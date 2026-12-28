// The mosque around the Kaaba, following its real plan (plan-data.ts, from OpenStreetMap): the
// courtyard floor, the Ottoman portico, the halls of the first Saudi and King Fahd expansions
// with their columns and outer walls and gates, the Mas'a with Safa and Marwah, the King
// Abdullah expansion and the northern building (from outside), and the thirteen minarets.
//
// Outlines and positions are real; heights, interiors, counts and details are simplified.

import {
  BoxGeometry,
  CircleGeometry,
  CylinderGeometry,
  LatheGeometry,
  Matrix4,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import { BUILDING_HEIGHT, EXPANSIONS, HALL, PORTICO, WALL_THICKNESS, type Vec2 } from '../data/layout';
import { ABDULLAH_OUTLINE, MAIN_INNER, MAIN_OUTER, MASA_OUTLINE } from '../data/plan-data';
import {
  HALL_FACADE_THICKNESS,
  MINARET_BASE_HALF,
  PORTICO_ARCADE_THICKNESS,
  buildingHeight,
  exteriorWalls,
  gateFrames,
  hallColumns,
  hallFacadeEdges,
  minarets,
  northBlock,
  portalOf,
  porticoArcadeEdges,
  porticoDomes,
  porticoRing,
  type GateFrame,
} from '../data/structure';
import { pointInPolygon } from '../data/polygon';
import { PORTAL_DEPTH } from '../physics/build-colliders';
import { FACADE_SHEET } from './facade-textures';
import {
  archRise,
  crescent,
  arcadeOutline,
  extrudeAlong,
  flat,
  flatCeiling,
  placeRotY,
  pointedArch,
  scaleUVs,
  slab,
  translation,
  windowedOutline,
  type StaticBatcher,
} from './geometry';
import { buildMasa } from './masa';
import { Sheet, addSheet, type Region } from './sheet';

// ---- floors ---------------------------------------------------------------------------------------

function buildFloors(batch: StaticBatcher): void {
  // The courtyard and the portico: the Mataf's marble, laid in rows facing the Kaaba.
  batch.add(flat([...MAIN_INNER], [], 0), 'marbleFloor', { castShadow: false });
  // Under the roofs (shaded separately, see materials.ts).
  batch.add(flat([...MAIN_OUTER], [[...MAIN_INNER]], 0), 'marbleFloorInterior', { castShadow: false });
  batch.add(flat([...MASA_OUTLINE], [], 0.01), 'marbleFloorInterior', { castShadow: false });

  // The paved plazas around the mosque, slightly lower so they never fight with its floor; the
  // city beyond stands on the valley floor (surroundings.ts).
  const plaza = new CircleGeometry(740, 96);
  plaza.rotateX(-Math.PI / 2);
  plaza.translate(-100, -0.03, -40);
  batch.add(plaza, 'plaza', { castShadow: false });
}

// ---- the Ottoman portico ------------------------------------------------------------------------

function buildPortico(batch: StaticBatcher): void {
  // The arcade facing the courtyard, and across the portico's two open ends.
  for (const edge of porticoArcadeEdges()) {
    const outline = arcadeOutline(edge.length, edge.bays, PORTICO.height, PORTICO.pier, PORTICO.springHeight);
    batch.add(extrudeAlong(outline, edge.a, edge.dir, edge.outward, PORTICO_ARCADE_THICKNESS), 'stone');
  }
  // Roof slab over the whole C-shaped ring, and its underside as a ceiling.
  const ring = porticoRing();
  batch.add(slab(ring, [], PORTICO.height, PORTICO.roofThickness), 'stone');
  batch.add(flatCeiling(ring, [], PORTICO.height - 0.01), 'ceiling', { castShadow: false });

  // The rows of small domes that give the portico its character.
  const roofTop = PORTICO.height + PORTICO.roofThickness;
  for (const dome of porticoDomes()) {
    batch.add(new CylinderGeometry(dome.radius, dome.radius, 0.5, 12, 1, true), 'dome', {
      matrix: translation(dome.x, roofTop + 0.25, dome.z),
      uv: 'keep',
    });
    batch.add(new SphereGeometry(dome.radius, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 'dome', {
      matrix: translation(dome.x, roofTop + 0.5, dome.z),
      uv: 'keep',
    });
  }
}

// ---- the halls -------------------------------------------------------------------------------------

function buildHallFacade(batch: StaticBatcher): void {
  const upperHeight = BUILDING_HEIGHT - HALL.ceiling;
  for (const edge of hallFacadeEdges()) {
    // Ground floor: wide arched openings into the halls.
    const spring = HALL.ceiling - archRise(edge.bayLength - HALL.facadePier) - 0.8;
    const ground = arcadeOutline(edge.length, edge.bays, HALL.ceiling, HALL.facadePier, Math.max(2.5, spring));
    batch.add(extrudeAlong(ground, edge.a, edge.dir, edge.outward, HALL_FACADE_THICKNESS), 'stone');

    // Upper storey: a row of arched recesses (the floor behind is not modelled).
    const upper = windowedOutline(edge.length + HALL.facadePier, upperHeight, edge.bays, [{ bottom: 1.8, spring: 5.4 }], 0.55);
    const start = { x: edge.a.x - edge.dir.x * (HALL.facadePier / 2), z: edge.a.z - edge.dir.z * (HALL.facadePier / 2) };
    batch.add(extrudeAlong(upper, start, edge.dir, edge.outward, HALL_FACADE_THICKNESS, HALL.ceiling), 'stone');
    // Dark panel behind the recesses.
    const back = { x: start.x + edge.outward.x * (HALL_FACADE_THICKNESS + 0.6), z: start.z + edge.outward.z * (HALL_FACADE_THICKNESS + 0.6) };
    const panel = new Shape();
    panel.moveTo(0, 0);
    panel.lineTo(edge.length + HALL.facadePier, 0);
    panel.lineTo(edge.length + HALL.facadePier, upperHeight);
    panel.lineTo(0, upperHeight);
    panel.closePath();
    batch.add(extrudeAlong(panel, back, edge.dir, edge.outward, 0.3, HALL.ceiling), 'stoneShadow', { castShadow: false });
    // Cornice.
    const cornice = new BoxGeometry(edge.length + HALL.facadePier + 1, 0.8, HALL_FACADE_THICKNESS + 0.6);
    const mid = {
      x: (edge.a.x + edge.b.x) / 2 + edge.outward.x * (HALL_FACADE_THICKNESS / 2),
      z: (edge.a.z + edge.b.z) / 2 + edge.outward.z * (HALL_FACADE_THICKNESS / 2),
    };
    batch.add(cornice, 'marbleWhite', { matrix: placeRotY(mid.x, BUILDING_HEIGHT - 0.4, mid.z, Math.atan2(-edge.dir.z, edge.dir.x)) });
    // Floodlight fittings along the roof edge, facing the courtyard (they glow at night).
    for (let k = 0; k <= edge.bays; k += 2) {
      const u = k * edge.bayLength;
      batch.add(new BoxGeometry(1, 0.55, 0.8), 'nightLamp', {
        matrix: placeRotY(
          edge.a.x + edge.dir.x * u - edge.outward.x * 0.15,
          BUILDING_HEIGHT + 0.28,
          edge.a.z + edge.dir.z * u - edge.outward.z * 0.15,
          Math.atan2(-edge.dir.z, edge.dir.x)
        ),
        castShadow: false,
      });
    }
  }
}

function buildHallInterior(batch: StaticBatcher): void {
  const outer = [...MAIN_OUTER];
  const inner = [...MAIN_INNER];
  // Ceiling over the halls, and the roof above (seen from the clock tower).
  batch.add(slab(outer, [inner], HALL.ceiling, HALL.ceilingThickness), 'ceiling');
  batch.add(slab(outer, [inner], BUILDING_HEIGHT - 0.5, 0.5), 'stoneTrim', { castShadow: false });

  // Light fittings between the columns.
  const s = HALL.columnSpacing;
  const columns = new Set(hallColumns().map((c) => `${c.x},${c.z}`));
  for (const c of hallColumns()) {
    if (!columns.has(`${c.x + s},${c.z + s}`)) continue;
    // White tubes set in a square round each coffer.
    for (const [dx, dz, turned] of [
      [0, 1.5, false],
      [0, -1.5, false],
      [1.5, 0, true],
      [-1.5, 0, true],
    ] as const) {
      batch.add(new BoxGeometry(turned ? 0.16 : 2.9, 0.07, turned ? 2.9 : 0.16), 'lamp', {
        matrix: translation(c.x + s / 2 + dx, HALL.ceiling - 0.05, c.z + s / 2 + dz),
        castShadow: false,
        receiveShadow: false,
      });
    }
  }
}

// ---- outer walls, gates and the expansions -----------------------------------------------------------

/** The outer face of a wall: grey marble with cream bands, storey above storey of windows. */
function wallSkin(s: Sheet, a: Vec2, b: Vec2, outward: Vec2, from: number, height: number): void {
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const out = WALL_THICKNESS / 2 + 0.03;
  // Drawn so that it faces out, whichever way the wall was given.
  const facing = -(b.z - a.z) * outward.x + (b.x - a.x) * outward.z > 0;
  const [p, q] = (facing ? [a, b] : [b, a]).map((v) => ({ x: v.x + outward.x * out, z: v.z + outward.z * out }));
  const top = height - FACADE_SHEET.cornice.size[1];
  if (length < 5.5 || from > 0) {
    const rows = Math.max(1, Math.round((top - from) / 2.6));
    for (let r = 0; r < rows; r++) s.strip(FACADE_SHEET.grey, p, q, from + ((top - from) * r) / rows, from + ((top - from) * (r + 1)) / rows);
  } else {
    const first = FACADE_SHEET.base.size[1];
    s.strip(FACADE_SHEET.base, p, q, 0, first);
    const storeys = Math.max(1, Math.round((top - first) / 8.2));
    for (let k = 0; k < storeys; k++) s.strip(FACADE_SHEET.storey, p, q, first + ((top - first) * k) / storeys, first + ((top - first) * (k + 1)) / storeys);
  }
  s.strip(FACADE_SHEET.cornice, p, q, top, height);
}

function wallBox(batch: StaticBatcher, a: Vec2, b: Vec2, outward: Vec2, height: number, from = 0): void {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const length = Math.hypot(dx, dz);
  if (length < 0.1 || height - from < 0.1) return;
  const angle = Math.atan2(-dz, dx);
  const mx = (a.x + b.x) / 2;
  const mz = (a.z + b.z) / 2;
  batch.add(new BoxGeometry(length, height - from, WALL_THICKNESS), 'stone', { matrix: placeRotY(mx, (height + from) / 2, mz, angle) });
  addSheet(batch, 'facade', (s) => wallSkin(s, a, b, outward, from, height));
  // The bands and the cornice stand out from the wall, and half-pillars rise between the bays.
  const proud = (y: number, tall: number, deep: number) => {
    const out = WALL_THICKNESS / 2 + deep / 2;
    batch.add(new BoxGeometry(length, tall, deep), 'marbleWhite', { matrix: placeRotY(mx + outward.x * out, y, mz + outward.z * out, angle) });
  };
  proud(height - 0.14, 0.28, 0.6);
  proud(height - 1.82, 0.2, 0.26);
  if (from < HALL.ceiling) proud(HALL.ceiling - 0.05, 0.22, 0.34);
  const bays = Math.round(length / FACADE_SHEET.base.size[0]);
  if (length < 5.5 || from > 0) return;
  const top = height - 1.9;
  addSheet(
    batch,
    'facade',
    (s) => {
      const along = { x: dx / length, z: dz / length };
      for (let k = 0; k <= bays; k++) {
        const u = Math.min(length - 0.45, Math.max(0.45, (k / bays) * length));
        const at = (across: number, out: number): Vec2 => ({
          x: a.x + along.x * (u + across) + outward.x * (WALL_THICKNESS / 2 + out),
          z: a.z + along.z * (u + across) + outward.z * (WALL_THICKNESS / 2 + out),
        });
        const facing = -along.z * outward.x + along.x * outward.z > 0 ? 1 : -1;
        const corners = [at(-0.42 * facing, 0), at(-0.42 * facing, 0.32), at(0.42 * facing, 0.32), at(0.42 * facing, 0)];
        for (let i = 0; i < 3; i++) for (let y = 0; y < top - 0.1; y += 2.6) s.strip(FACADE_SHEET.grey, corners[i], corners[i + 1], y, Math.min(top, y + 2.6), 2);
      }
    },
    true
  );
}

function buildExteriorWalls(batch: StaticBatcher): void {
  for (const wall of exteriorWalls()) wallBox(batch, wall.a, wall.b, wall.outward, wall.height);
}

/** The King Abdullah expansion and the northern building, from outside: walls (with their
 *  gates as closed portals) and roofs. */
function buildExpansions(batch: StaticBatcher): void {
  batch.add(slab([...ABDULLAH_OUTLINE], [], EXPANSIONS.abdullahHeight - 0.5, 0.5), 'stoneTrim', { castShadow: false });
  const north = northBlock();
  const points = [...north.points];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const length = Math.hypot(b.x - a.x, b.z - a.z);
    if (length < 0.1) continue;
    // Outward: away from the building (the outline runs anticlockwise in x-z).
    wallBox(batch, a, b, { x: (b.z - a.z) / length, z: -(b.x - a.x) / length }, north.height);
  }
  batch.add(slab(points, [], north.height - 0.5, 0.5), 'stoneTrim', { castShadow: false });
}

/** Black and white stones round an arch, just before the plane `out` metres from the wall's middle. */
function voussoirs(s: Sheet, { center, outward, tangent }: GateFrame, u: number, span: number, spring: number, out: number, width: number): void {
  const points = pointedArch(u - span / 2, u + span / 2, spring, 9);
  const place = (x: number, y: number) => new Vector3(center.x + tangent.x * x + outward.x * out, y, center.z + tangent.z * x + outward.z * out);
  const normal = new Vector3(outward.x, 0, outward.z);
  // Seen from outside, does the wall run from left to right?
  const leftToRight = -tangent.z * outward.x + tangent.x * outward.z > 0;
  let along = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const [p, q] = [points[i], points[i + 1]];
    const edge = (k: number) => {
      const before = points[Math.max(0, k - 1)];
      const after = points[Math.min(points.length - 1, k + 1)];
      const t = new Vector2().subVectors(after, before).normalize();
      return new Vector2(points[k].x - t.y * width, points[k].y + t.x * width);
    };
    const [po, qo] = [edge(i), edge(i + 1)];
    const step = p.distanceTo(q) / 2.4;
    const u0 = along % 1;
    const u1 = Math.min(1, u0 + step);
    along += step;
    const corners = [place(p.x, p.y), place(q.x, q.y), place(qo.x, qo.y), place(po.x, po.y)];
    if (leftToRight) s.quad(FACADE_SHEET.voussoirs, corners, normal, u0, u1);
    else s.quad(FACADE_SHEET.voussoirs, [corners[1], corners[0], corners[3], corners[2]], normal, u1, u0);
  }
}

/** A lantern of glass and gilded brass, hung from `top`. */
function gateLantern(batch: StaticBatcher, at: Vec2, top: number, size: number): void {
  const place = (y: number) => ({ matrix: translation(at.x, y, at.z), uv: 'keep', castShadow: false }) as const;
  const y = top - 2.4 * size;
  batch.add(new CylinderGeometry(0.62 * size, 0.4 * size, 1.5 * size, 8), 'nightLamp', place(y));
  batch.add(new CylinderGeometry(0.12 * size, 0.74 * size, 0.5 * size, 8), 'gold', place(y + size));
  batch.add(new CylinderGeometry(0.46 * size, 0.1 * size, 0.45 * size, 8), 'gold', place(y - 0.97 * size));
  for (const v of [-0.72, 0, 0.72]) batch.add(new CylinderGeometry((0.52 + v * 0.14) * size + 0.03, (0.52 + v * 0.14) * size + 0.03, 0.09 * size, 8, 1, true), 'gold', place(y + v * size));
  batch.add(new CylinderGeometry(0.03, 0.03, 1.4 * size, 6, 1, true), 'gold', place(y + 1.8 * size));
}

/** How far a closed gate's glass stands out from the wall behind it (whose bands and half-pillars it hides). */
export const CLOSED_GATE_OUT = 0.42;

function buildGates(batch: StaticBatcher): void {
  for (const frame of gateFrames()) {
    const { gate, center, outward, tangent } = frame;
    const major = gate.id !== null;
    const wallHeight = buildingHeight(frame.building);
    const portal = portalOf(frame);
    const depth = major ? PORTAL_DEPTH : 0.8;
    const spring = portal.archTop - archRise(portal.span);
    // A projecting portal, its arches cut up from the ground; between them it rests on slim columns.
    const shape = new Shape();
    shape.moveTo(-portal.width / 2, 0);
    shape.lineTo(-gate.width / 2, 0);
    for (const c of portal.arches) {
      shape.lineTo(c - portal.span / 2, spring);
      for (const p of pointedArch(c - portal.span / 2, c + portal.span / 2, spring, 10).slice(1)) shape.lineTo(p.x, p.y);
    }
    shape.lineTo(gate.width / 2, 0);
    shape.lineTo(portal.width / 2, 0);
    shape.lineTo(portal.width / 2, portal.top);
    shape.lineTo(-portal.width / 2, portal.top);
    shape.closePath();
    const back = WALL_THICKNESS / 2 - 0.05;
    const inner = { x: center.x - outward.x * back, z: center.z - outward.z * back };
    batch.add(extrudeAlong(shape, inner, tangent, outward, back + WALL_THICKNESS / 2 + depth), major ? 'gatePattern' : 'marbleWhite');
    const angle = Math.atan2(-tangent.z, tangent.x);
    const at = (u: number, out: number): Vec2 => ({ x: center.x + tangent.x * u + outward.x * out, z: center.z + tangent.z * u + outward.z * out });
    if (!frame.open) {
      // The expansions are shown from outside: their doorways are dark recesses (their doors: gate-details.ts).
      const face = at(0, WALL_THICKNESS / 2 + CLOSED_GATE_OUT);
      batch.add(new BoxGeometry(gate.width, portal.archTop, 0.06), 'window', { matrix: placeRotY(face.x, portal.archTop / 2, face.z, angle), castShadow: false });
      if (major) {
        // Gilded bars over the glass above the doors.
        const bar = (u: number, y: number, w: number, h: number) => {
          const p = at(u, WALL_THICKNESS / 2 + CLOSED_GATE_OUT + 0.08);
          batch.add(new BoxGeometry(w, h, 0.14), 'brass', { matrix: placeRotY(p.x, y, p.z, angle), castShadow: false });
        };
        for (let y = 2; y < portal.archTop; y += 1.5) bar(0, y, gate.width, 0.09);
        for (let u = -gate.width / 2 + 0.6; u < gate.width / 2; u += 1.2) bar(u, portal.archTop / 2, 0.09, portal.archTop);
      }
    }
    // The wall goes on above the gate, up to the roof.
    if (frame.open && wallHeight > portal.top + 0.1) wallBox(batch, at(-gate.width / 2, 0), at(gate.width / 2, 0), outward, wallHeight, portal.top);
    const front = WALL_THICKNESS / 2 + depth;
    const leftToRight = -tangent.z * outward.x + tangent.x * outward.z > 0;
    addSheet(batch, 'facade', (s) => {
      const strip = (region: Region, u0: number, u1: number, y0: number, y1: number, out: number, unit?: number) => {
        const [p, q] = leftToRight ? [at(u0, out), at(u1, out)] : [at(u1, out), at(u0, out)];
        s.strip(region, p, q, y0, y1, unit);
      };
      for (const c of portal.arches) voussoirs(s, frame, c, portal.span, spring, front + 0.05, major ? 0.62 : 0.42);
      if (!major) return;
      const half = portal.width / 2;
      const window = Math.min(4.4, gate.width / 3 - 0.35);
      const sill = portal.archTop + 3.3;
      if (sill + window < portal.top - 3.4) {
        for (const u of [-1, 0, 1]) strip(FACADE_SHEET.triple, u * (window + 0.45) - window / 2, u * (window + 0.45) + window / 2, sill, sill + window, front + 0.06, 9);
      }
      strip(FACADE_SHEET.frieze, -half, half, portal.top - 3.2, portal.top - 2.1, front + 0.05);
      // The cornice of niches, stepping out under the battlements, along the front and its two ends.
      strip(FACADE_SHEET.gateCornice, -half - 0.3, half + 0.3, portal.top - 1.9, portal.top - 0.3, front + 0.32);
      for (const sign of [-1, 1]) {
        const [p, q] = [at(sign * (half + 0.3), WALL_THICKNESS / 2), at(sign * (half + 0.3), front + 0.32)];
        const outOf = sign > 0 === leftToRight;
        s.strip(FACADE_SHEET.gateCornice, outOf ? q : p, outOf ? p : q, portal.top - 1.9, portal.top - 0.3);
      }
    });
    if (!major) continue;
    const top = at(0, front / 2 + 0.3);
    batch.add(new BoxGeometry(portal.width + 1, 0.34, front + 1), 'marbleWhite', { matrix: placeRotY(top.x, portal.top - 0.14, top.z, angle) });
    // White shafts at the corners of the portal, and the slim columns its arches stand on.
    for (const u of [-portal.width / 2 + 0.2, portal.width / 2 - 0.2, -gate.width / 2 - 0.3, gate.width / 2 + 0.3]) {
      const p = at(u, front);
      batch.add(new CylinderGeometry(0.3, 0.3, spring, 12, 1, true), 'marbleWhite', { matrix: translation(p.x, spring / 2, p.z) });
      batch.add(new BoxGeometry(0.86, 0.5, 0.86), 'marbleWhite', { matrix: placeRotY(p.x, spring, p.z, angle) });
      batch.add(new BoxGeometry(0.86, 0.9, 0.86), 'darkStone', { matrix: placeRotY(p.x, 0.45, p.z, angle) });
    }
    for (const u of portal.columns) {
      for (const out of [front - 0.45, 0]) {
        const p = at(u, out);
        batch.add(new CylinderGeometry(0.29, 0.33, spring - 1.7, 16, 1, true), 'marbleWhite', { matrix: translation(p.x, 0.9 + (spring - 1.7) / 2, p.z) });
        batch.add(new CylinderGeometry(0.62, 0.3, 0.8, 8), 'marbleWhite', { matrix: translation(p.x, spring - 0.4, p.z) });
        batch.add(new CylinderGeometry(0.34, 0.34, 0.12, 16), 'gold', { matrix: translation(p.x, spring - 0.86, p.z), uv: 'keep', castShadow: false });
        batch.add(new CylinderGeometry(0.4, 0.46, 0.9, 8), 'darkStone', { matrix: translation(p.x, 0.45, p.z) });
      }
    }
    // A great lantern hanging in each arch.
    for (const c of portal.arches) gateLantern(batch, at(c, depth * 0.55), portal.archTop - 0.1, portal.arches.length > 1 ? portal.span / 4 : 1.2);
  }
}

const LIE_FLAT = new Matrix4().makeRotationX(Math.PI / 2);

// ---- minarets ------------------------------------------------------------------------------------

/** Height of the minaret model below, to the tip of its crescent. */
const MINARET_MODEL_HEIGHT = 104;

function buildMinaret(batch: StaticBatcher, p: Vec2, height: number): void {
  // Scaled to the minaret's mapped height: the older ones are shorter and more slender than
  // the King Abdullah expansion's.
  const k = height / MINARET_MODEL_HEIGHT;
  const at = (y: number) => translation(p.x, y * k, p.z);
  const turned = (points: [number, number][], y: number, segments: number, material: 'marbleWhite' | 'gold') => {
    const g = new LatheGeometry(points.map(([r, v]) => new Vector2(r * k, v * k)), segments);
    scaleUVs(g, 4, 1);
    batch.add(g, material, { matrix: at(y), uv: 'keep' });
  };
  const b = MINARET_BASE_HALF * k;
  const octagon = (r: number): Vec2[] => Array.from({ length: 8 }, (_, i) => ({ x: p.x + Math.cos(((i + 0.5) / 8) * Math.PI * 2) * r * k, z: p.z + Math.sin(((i + 0.5) / 8) * Math.PI * 2) * r * k }));
  addSheet(
    batch,
    'facade',
    (s) => {
      // The square foot in grey marble.
      const foot = [
        [-b, -b],
        [b, -b],
        [b, b],
        [-b, b],
      ].map(([x, z]) => ({ x: p.x + x, z: p.z + z }));
      // (Strips face the left of their way: going round clockwise as seen from above faces out.)
      for (let i = 0; i < 4; i++) s.strip(FACADE_SHEET.minaretBase, foot[(i + 1) % 4], foot[i], 0, 24 * k, 1e3);
      // The white eight-sided shafts, above it and above the first balcony.
      for (const [r, from, to, rows] of [
        [2.95, 27.2, 57, 3],
        [2.35, 61.5, 79, 2],
      ]) {
        const sides = octagon(r);
        for (let i = 0; i < 8; i++) {
          for (let row = 0; row < rows; row++) {
            const y = (v: number) => (from + ((to - from) * v) / rows) * k;
            s.strip(FACADE_SHEET.shaft, sides[(i + 1) % 8], sides[i], y(row), y(row + 1), 1e3);
          }
        }
      }
      for (const [r, y] of [
        [4.45, 61],
        [3.6, 82.6],
      ]) {
        s.round(FACADE_SHEET.balcony, p, r * k, y * k, (y + 1.25) * k, false);
        s.round(FACADE_SHEET.balcony, p, (r - 0.16) * k, y * k, (y + 1.25) * k, true);
        // Niches under the balcony, stepping out.
        for (let step = 0; step < 3; step++) s.round(FACADE_SHEET.gateCornice, p, (r - 0.25 - (2 - step) * 0.42) * k, (y - 3.5 + step * 1.05) * k, (y - 2.45 + step * 1.05) * k, false);
      }
    },
    true
  );
  // Where a minaret stands within the halls, its foot is faced with white marble like the columns.
  if (pointInPolygon(p.x, p.z, MAIN_OUTER)) {
    batch.add(new BoxGeometry(b * 2 + 0.16, HALL.ceiling, b * 2 + 0.16), 'marbleWhite', { matrix: translation(p.x, HALL.ceiling / 2, p.z) });
    batch.add(new BoxGeometry(b * 2 + 0.3, 1.1, b * 2 + 0.3), 'darkStone', { matrix: translation(p.x, 0.55, p.z), castShadow: false });
    batch.add(new BoxGeometry(b * 2 + 0.32, 0.08, b * 2 + 0.32), 'gold', { matrix: translation(p.x, 1.14, p.z), uv: 'keep', castShadow: false });
  }
  // From the square to the eight sides.
  batch.add(new BoxGeometry(b * 2 + 0.7 * k, 0.7 * k, b * 2 + 0.7 * k), 'marbleWhite', { matrix: at(24.3) });
  batch.add(new CylinderGeometry(3.15 * k, 4.7 * k, 2.6 * k, 8).rotateY(Math.PI / 8), 'marbleWhite', { matrix: at(25.9) });
  for (const [r, y] of [
    [4.45, 61],
    [3.6, 82.6],
  ]) {
    turned([[r - 1.5, -3.7], [r - 1.1, -3.5], [r - 1.09, -2.5], [r - 0.68, -2.45], [r - 0.67, -1.42], [r - 0.27, -1.4], [r - 0.2, -0.4], [r + 0.12, -0.32], [r + 0.12, 0], [0, 0.02]], y, 24, 'marbleWhite');
    turned([[r - 0.2, 0], [r + 0.08, 0.02], [r + 0.08, 0.14], [r - 0.2, 0.16]], y + 1.2, 24, 'marbleWhite');
  }
  // The open lantern above the second balcony, its dome and the gold crescent.
  batch.add(new CylinderGeometry(1.05 * k, 1.05 * k, 5.6 * k, 12), 'marbleWhite', { matrix: at(85.4) });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    batch.add(new CylinderGeometry(0.17 * k, 0.2 * k, 4.6 * k, 8), 'marbleWhite', { matrix: translation(p.x + Math.cos(a) * 1.75 * k, 85 * k, p.z + Math.sin(a) * 1.75 * k) });
  }
  turned([[0, 0], [2.05, 0], [2.3, 0.5], [2.3, 0.9], [1.85, 1.1], [1.75, 1.6], [1.95, 2.6], [1.8, 3.8], [1.2, 5.1], [0.5, 6.1], [0.24, 7], [0, 7.2]], 87.3, 20, 'marbleWhite');
  turned([[0, 0], [0.24, 0], [0.16, 0.5], [0.55, 1.1], [0.55, 1.4], [0.14, 1.9], [0.36, 2.4], [0.36, 2.6], [0.1, 3], [0.1, 4.6]], 94.3, 12, 'gold');
  batch.add(crescent(1.6 * k, 0.4 * k), 'gold', { matrix: at(100.4), uv: 'keep' });
  // Lamp rings under the balconies and below the cap: plain bands by day, lit at night.
  for (const [radius, y] of [
    [4.62, 60.6],
    [3.76, 82.2],
    [2.36, 88],
  ]) {
    batch.add(new TorusGeometry(radius * k, 0.1 * k, 6, 32), 'nightLamp', { matrix: at(y).multiply(LIE_FLAT), castShadow: false });
  }
}

function buildMinarets(batch: StaticBatcher): void {
  for (const m of minarets()) buildMinaret(batch, m, m.height);
}

export function buildMosque(batch: StaticBatcher): void {
  buildFloors(batch);
  buildPortico(batch);
  buildHallFacade(batch);
  buildHallInterior(batch);
  buildExteriorWalls(batch);
  buildExpansions(batch);
  buildGates(batch);
  buildMasa(batch);
  buildMinarets(batch);
}


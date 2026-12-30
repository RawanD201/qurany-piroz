import * as THREE from 'three';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { glassHallColumns, type Obstacle } from '../../controls/Collision';
import { COURT, COURT_X, courtTerrain } from '../layout';
import { Batch } from './Batch';
import type { Materials } from './materials';

/**
 * Solomon's court — an artistic reconstruction inspired by Iron Age Levantine
 * architecture (dressed limestone, cedar, columns with volute capitals). The
 * Quran describes only "a hall, made smooth, of glass" (27:44); its plan,
 * size, walls and roof here are invented, and kept deliberately plain.
 */
export class CourtPalace {
  readonly object = new THREE.Group();
  /** Everything built here that one could run into (world coordinates). */
  readonly solids: Obstacle[] = [];

  constructor(mat: Materials, q: QualityProfile) {
    this.object.name = 'CourtPalace';
    this.object.position.x = COURT_X;
    const stone = new Batch('Court:stone', 4);
    const paving = new Batch('Court:paving', 4);
    const floor = new Batch('Court:floor', 4, false);
    const wood = new Batch('Court:wood', 2);
    const gold = new Batch('Court:gold', 0);
    const bronze = new Batch('Court:bronze', 0);
    const cloth = new Batch('Court:cloth', 0);
    const ivory = new Batch('Court:ivory', 0);
    const plain = new Batch('Court:plain', 0, false);
    const plaster = new Batch('Court:plaster', 4);
    const dark = new Batch('Court:dark', 0, false);
    const frieze = new Batch('Court:frieze', 0, false);
    const C = COURT;
    const PALE = 0xfffaf0;
    const rng = createRng(1027);

    // ------------------------------------------------------------- platform, walls and gate
    const p = C.platform;
    // The platform, with an opening under the glass floor (only seen in the commentators' reading).
    const hole = C.glass;
    const around = (b: Batch, y0: number, y1: number, m: number) => {
      b.boxMinMax(p.x0 - m, y0, p.z0 - m, p.x1 + m, y1, hole.z0);
      b.boxMinMax(p.x0 - m, y0, hole.z1, p.x1 + m, y1, p.z1 + m);
      b.boxMinMax(p.x0 - m, y0, hole.z0, hole.x0, y1, hole.z1);
      b.boxMinMax(hole.x1, y0, hole.z0, p.x1 + m, y1, hole.z1);
    };
    around(paving, -0.35, 0, 0);
    around(stone, -16, -0.3, 0.6);
    const wt = C.wall.thickness;
    const wh = C.wall.height;
    const wall = (x0: number, z0: number, x1: number, z1: number) => {
      stone.boxMinMax(x0, -0.3, z0, x1, wh, z1);
      const alongX = x1 - x0 > z1 - z0;
      const len = alongX ? x1 - x0 : z1 - z0;
      for (let s = 1; s < len; s += 2.2) {
        const mx = alongX ? x0 + s : (x0 + x1) / 2;
        const mz = alongX ? (z0 + z1) / 2 : z0 + s;
        stone.box(mx, wh + 0.45, mz, alongX ? 1.1 : wt, 0.9, alongX ? wt : 1.1, 0, PALE);
      }
    };
    wall(p.x0, p.z0, p.x1, p.z0 + wt);
    wall(p.x0, p.z0, p.x0 + wt, p.z1);
    wall(p.x1 - wt, p.z0, p.x1, p.z1);
    wall(p.x0, p.z1 - wt, -C.gate.halfWidth, p.z1);
    wall(C.gate.halfWidth, p.z1 - wt, p.x1, p.z1);
    const gs = C.gate.towerSize;
    const gh = C.gate.towerHeight;
    for (const side of [-1, 1]) {
      const gx = side * (C.gate.halfWidth + gs / 2);
      const gz = p.z1 - 1;
      stone.box(gx, gh / 2 - 0.3, gz, gs, gh + 0.6, gs);
      stone.box(gx, gh + 0.2, gz, gs + 0.5, 0.4, gs + 0.5, 0, PALE);
      for (const [ox, oz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        stone.box(gx + (ox * (gs - 1)) / 2, gh + 0.9, gz + (oz * (gs - 1)) / 2, 1, 1, 1, 0, PALE);
      }
      // Gate leaves standing open against the inner face.
      wood.box(side * (C.gate.halfWidth - 0.3), 4.2, p.z1 - wt - 3.2, 0.25, 8.4, 5.8);
    }
    stone.boxMinMax(-C.gate.halfWidth, 9.4, p.z1 - wt - 0.3, C.gate.halfWidth, 11.4, p.z1 + 0.3, PALE);

    // ------------------------------------------------------------- courtyard
    paving.boxMinMax(-4, 0, -1, 4, 0.04, p.z1 - wt, 0xe8dcc6);
    for (const side of [-1, 1]) {
      for (const [z0, z1] of [
        [8, 44],
        [52, 88],
      ]) {
        const x0 = side < 0 ? -44 : 6;
        const x1 = side < 0 ? -6 : 44;
        plain.boxMinMax(x0 + 0.3, 0, z0 + 0.3, x1 - 0.3, 0.16, z1 - 0.3, 0x6c8445);
        stone.boxMinMax(x0, 0, z0, x1, 0.3, z0 + 0.3, PALE);
        stone.boxMinMax(x0, 0, z1 - 0.3, x1, 0.3, z1, PALE);
        stone.boxMinMax(x0, 0, z0, x0 + 0.3, 0.3, z1, PALE);
        stone.boxMinMax(x1 - 0.3, 0, z0, x1, 0.3, z1, PALE);
      }
      // Flower beds before the hall.
      const fx0 = side < 0 ? -30 : 8;
      plain.boxMinMax(fx0, 0, 2, fx0 + 22, 0.2, 6, 0x5d7a3c);
      for (let k = 0; k < 70 * q.vegetationScale; k++) {
        const fc = [0xc23b3b, 0xf2efe6, 0xe8b83a, 0xb84a8a][Math.floor(rng() * 4)];
        plain.box(fx0 + 0.5 + rng() * 21, 0.3, 2.5 + rng() * 3, 0.22, 0.2, 0.22, rng() * 3, fc);
      }
    }

    // ------------------------------------------------------------- colonnades
    const capital = (b: Batch, x: number, y: number, z: number, facingX: boolean) => {
      b.box(x, y + 0.18, z, facingX ? 0.8 : 1.5, 0.36, facingX ? 1.5 : 0.8, 0, PALE);
      for (const o of [-0.45, 0.45]) {
        if (facingX) b.cylinderX(x, y - 0.1, z + o, 0.27, 0.7, 12, PALE);
        else {
          const g = new THREE.CylinderGeometry(0.27, 0.27, 0.7, 12);
          g.rotateX(Math.PI / 2);
          b.geometry(g, x + o, y - 0.1, z, 0, PALE);
        }
      }
      b.box(x, y - 0.32, z, 0.5, 0.25, 0.5, 0, PALE);
    };
    const cz0 = C.colonnadeZ.z0;
    const cz1 = C.colonnadeZ.z1;
    for (const side of [-1, 1]) {
      const colX = side < 0 ? C.westColonnade.columnX : C.eastColonnade.columnX;
      const wallX = side < 0 ? C.westColonnade.wallX : C.eastColonnade.wallX;
      for (const z of C.colonnadeColumnsZ) {
        stone.box(colX, 0.17, z, 1.0, 0.34, 1.0, 0, PALE);
        stone.cylinder(colX, 0.34, z, 0.36, 0.42, 5.9, 14, PALE);
        capital(stone, colX, 6.6, z, true);
      }
      stone.boxMinMax(colX - 0.55, 6.96, cz0, colX + 0.55, 7.6, cz1, PALE);
      const rx0 = Math.min(colX - 0.7, wallX);
      const rx1 = Math.max(colX + 0.7, wallX + side * 1.2);
      plaster.boxMinMax(Math.min(rx0, rx1), 7.6, cz0, Math.max(rx0, rx1), 8.1, cz1, 0xefe6d6);
      for (let z = cz0 + 1; z < cz1; z += 2) wood.boxMinMax(Math.min(colX, wallX), 7.3, z - 0.12, Math.max(colX, wallX), 7.6, z + 0.12);
      const wx0 = side < 0 ? wallX - 1.2 : wallX;
      const wx1 = wx0 + 1.2;
      if (side < 0) {
        const o = C.westColonnade.opening;
        stone.boxMinMax(wx0, 0, cz0, wx1, 8, o.z0);
        stone.boxMinMax(wx0, 0, o.z1, wx1, 8, cz1);
        stone.boxMinMax(wx0, 6.2, o.z0, wx1, 8, o.z1);
        stone.boxMinMax(wx1, 0, o.z0 - 0.9, wx1 + 0.3, 6.6, o.z0, PALE);
        stone.boxMinMax(wx1, 0, o.z1, wx1 + 0.3, 6.6, o.z1 + 0.9, PALE);
        stone.boxMinMax(wx1, 6.2, o.z0 - 0.9, wx1 + 0.3, 6.6, o.z1 + 0.9, PALE);
      } else {
        stone.boxMinMax(wx0, 0, cz0, wx1, 8, cz1);
      }
    }

    // ------------------------------------------------------------- the audience hall
    const h = C.hall;
    const f = h.floor;
    const w = h.wall;
    const top = f + h.height;
    stone.boxMinMax(h.x0 - w, 0, h.z0 - w, h.x1 + w, f - 0.04, C.portico.z1, PALE);
    floor.boxMinMax(h.x0, f - 0.05, h.z0, h.x1, f + 0.02, h.z1);
    paving.boxMinMax(C.portico.x0, f - 0.1, C.portico.z0, C.portico.x1, f, C.portico.z1);
    paving.boxMinMax(C.porticoSteps.x0, -0.1, C.porticoSteps.z0, C.porticoSteps.x1, 0.6, C.porticoSteps.z0 + 1.5);
    paving.boxMinMax(C.porticoSteps.x0, -0.1, C.porticoSteps.z0 + 1.5, C.porticoSteps.x1, 0.3, C.porticoSteps.z1);
    stone.boxMinMax(h.x0 - w, f, h.z0 - w, h.x0, top, h.z1 + w);
    stone.boxMinMax(h.x1, f, h.z0 - w, h.x1 + w, top, h.z1 + w);
    stone.boxMinMax(h.x0 - w, f, h.z0 - w, h.x1 + w, top, h.z0);
    stone.boxMinMax(h.x0 - w, f, h.z1, -h.door, top, h.z1 + w);
    stone.boxMinMax(h.door, f, h.z1, h.x1 + w, top, h.z1 + w);
    stone.boxMinMax(-h.door, f + 9.5, h.z1, h.door, top, h.z1 + w);
    stone.boxMinMax(-12.6, top, h.z1, 12.6, f + 18.3, h.z1 + w);
    stone.boxMinMax(-12.6, top, h.z0 - w, 12.6, f + 18.3, h.z0);
    // Only around the walls: the nave inside is open up to its raised roof.
    stone.frame(h.x0 - w - 0.3, top - 0.5, h.z0 - w - 0.3, h.x1 + w + 0.3, top, h.z1 + w + 0.3, w + 0.3, PALE);
    // Door frame and open cedar leaves.
    stone.boxMinMax(-h.door - 0.9, f, h.z1 + w, -h.door, f + 10.4, h.z1 + w + 0.3, PALE);
    stone.boxMinMax(h.door, f, h.z1 + w, h.door + 0.9, f + 10.4, h.z1 + w + 0.3, PALE);
    stone.boxMinMax(-h.door - 0.9, f + 9.5, h.z1 + w, h.door + 0.9, f + 10.4, h.z1 + w + 0.3, PALE);
    for (const side of [-1, 1]) wood.box(side * (h.door + 0.3), f + 4.7, h.z1 - 3.4, 0.25, 9.4, 6.8);
    // Portico: columns, entablature and roof.
    for (const x of C.porticoColumnsX) {
      stone.box(x, f + 0.2, C.porticoColumnZ, 1.3, 0.4, 1.3, 0, PALE);
      stone.cylinder(x, f + 0.4, C.porticoColumnZ, 0.5, 0.58, 9.4, 16, PALE);
      capital(stone, x, f + 10.2, C.porticoColumnZ, false);
    }
    stone.boxMinMax(C.portico.x0 - 0.6, f + 10.56, C.portico.z0, C.portico.x1 + 0.6, f + 11.6, C.portico.z1 + 0.8, PALE);
    frieze.band(C.portico.x0 - 0.6, C.portico.z1 + 0.82, C.portico.x1 + 0.6, C.portico.z1 + 0.82, f + 10.62, f + 11.5, 0.55);
    plaster.boxMinMax(C.portico.x0 - 0.8, f + 11.6, C.portico.z0, C.portico.x1 + 0.8, f + 12.2, C.portico.z1 + 1.0, 0xefe6d6);
    // Interior: cedar panelling, palmette frieze, cedar-clad columns, coffered ceilings.
    const panel = f + 3.2;
    wood.boxMinMax(h.x0, f, h.z0, h.x0 + 0.1, panel, h.z1);
    wood.boxMinMax(h.x1 - 0.1, f, h.z0, h.x1, panel, h.z1);
    wood.boxMinMax(h.x0, f, h.z0, h.x1, panel, h.z0 + 0.1);
    wood.boxMinMax(h.x0, f, h.z1 - 0.1, -h.door, panel, h.z1);
    wood.boxMinMax(h.door, f, h.z1 - 0.1, h.x1, panel, h.z1);
    gold.boxMinMax(h.x0 + 0.1, panel - 0.12, h.z0, h.x0 + 0.13, panel, h.z1);
    gold.boxMinMax(h.x1 - 0.13, panel - 0.12, h.z0, h.x1 - 0.1, panel, h.z1);
    const fy0 = f + 9.4;
    const fy1 = f + 10.4;
    frieze.band(h.x0 + 0.02, h.z1, h.x0 + 0.02, h.z0, fy0, fy1, 0.55);
    frieze.band(h.x1 - 0.02, h.z0, h.x1 - 0.02, h.z1, fy0, fy1, 0.55);
    frieze.band(h.x0, h.z0 + 0.02, h.x1, h.z0 + 0.02, fy0, fy1, 0.55);
    for (const x of C.hallColumnX) {
      for (const z of C.hallColumnZ) {
        stone.box(x, f + 0.25, z, 1.4, 0.5, 1.4, 0, PALE);
        wood.cylinder(x, f + 0.5, z, 0.5, 0.56, 11.6, 16);
        bronze.cylinder(x, f + 0.5, z, 0.6, 0.6, 0.18, 16);
        bronze.cylinder(x, f + 11.95, z, 0.54, 0.54, 0.15, 16);
        capital(stone, x, f + 12.6, z, true);
      }
      stone.boxMinMax(x - 0.55, f + 12.96, h.z0, x + 0.55, f + 13.8, h.z1, PALE);
    }
    plaster.boxMinMax(h.x0 - w, top, h.z0 - w, -12.5, top + 0.8, h.z1 + w, 0xefe6d6);
    plaster.boxMinMax(12.5, top, h.z0 - w, h.x1 + w, top + 0.8, h.z1 + w, 0xefe6d6);
    for (let z = h.z0 + 1.2; z < h.z1; z += 2.4) {
      wood.boxMinMax(h.x0, top - 0.42, z - 0.15, -12.5, top, z + 0.15);
      wood.boxMinMax(12.5, top - 0.42, z - 0.15, h.x1, top, z + 0.15);
    }
    wood.boxMinMax(h.x0, top - 0.06, h.z0, -12.5, top, h.z1, 0x8a6a50);
    wood.boxMinMax(12.5, top - 0.06, h.z0, h.x1, top, h.z1, 0x8a6a50);
    for (const x of C.hallColumnX) {
      stone.boxMinMax(x - 0.45, f + 13.8, h.z0, x + 0.45, top, h.z1, PALE);
      stone.boxMinMax(x - 0.45, f + 17.6, h.z0, x + 0.45, f + 18, h.z1, PALE);
      for (let z = h.z0 + 0.6; z <= h.z1 - 0.5; z += 5) stone.boxMinMax(x - 0.45, top, z - 0.7, x + 0.45, f + 17.6, z + 0.7, PALE);
    }
    plaster.boxMinMax(-12.6, f + 18, h.z0 - w, 12.6, f + 18.8, h.z1 + w, 0xefe6d6);
    for (let z = h.z0 + 1; z < h.z1; z += 2.4) wood.boxMinMax(-12, f + 17.5, z - 0.15, 12, f + 18, z + 0.15);
    for (const x of [-8, -4, 0, 4, 8]) wood.boxMinMax(x - 0.15, f + 17.5, h.z0, x + 0.15, f + 18, h.z1);
    wood.boxMinMax(-12.5, f + 17.94, h.z0, 12.5, f + 18, h.z1, 0x7a5a42);
    // Dais, Solomon's seat, lampstands, hanging.
    const d = C.dais;
    stone.boxMinMax(d.x0, f, d.z0, d.x1, d.top, d.z1, PALE);
    floor.boxMinMax(d.x0 + 0.05, d.top - 0.03, d.z0, d.x1 - 0.05, d.top + 0.01, d.z1 - 0.05);
    gold.boxMinMax(d.x0, d.top - 0.14, d.z1, d.x1, d.top - 0.02, d.z1 + 0.04);
    const ds = C.daisSteps;
    paving.boxMinMax(ds.x0, f, ds.z0, ds.x1, d.top - 0.5, ds.z0 + 0.84);
    paving.boxMinMax(ds.x0, f, ds.z0 + 0.84, ds.x1, d.top - 1.0, ds.z0 + 1.68);
    const se = C.seat;
    ivory.box(se.x, d.top + 0.25, se.z, 1.7, 0.5, 1.5);
    wood.box(se.x, d.top + 0.56, se.z + 0.05, 1.5, 0.12, 1.3);
    cloth.box(se.x, d.top + 0.66, se.z + 0.05, 1.35, 0.1, 1.15, 0x3c2f6a);
    ivory.box(se.x, d.top + 1.75, se.z - 0.68, 1.7, 2.5, 0.22);
    gold.box(se.x, d.top + 3.05, se.z - 0.68, 1.8, 0.14, 0.3);
    for (const side of [-1, 1]) {
      ivory.box(se.x + side * 0.82, d.top + 1.0, se.z, 0.18, 0.5, 1.4);
      gold.box(se.x + side * 0.82, d.top + 1.28, se.z, 0.22, 0.08, 1.44);
    }
    ivory.box(se.x, d.top + 0.12, se.z + 1.15, 1.2, 0.24, 0.6);
    cloth.boxMinMax(-4, d.top + 0.05, h.z0 + 0.12, 4, f + 10.5, h.z0 + 0.18, 0x34305e);
    gold.boxMinMax(-4.1, f + 10.4, h.z0 + 0.18, 4.1, f + 10.6, h.z0 + 0.22);
    for (const side of [-1, 1]) {
      const lx = side * 6;
      const lz = d.z1 + 1.6;
      bronze.cylinder(lx, f, lz, 0.4, 0.5, 0.3, 14);
      bronze.cylinder(lx, f + 0.3, lz, 0.07, 0.1, 2.3, 8);
      bronze.cylinder(lx, f + 2.6, lz, 0.42, 0.18, 0.3, 14);
    }

    // ------------------------------------------------------------- passage to the hall of glass
    const ps = C.passage;
    stone.boxMinMax(ps.x0, 0, ps.z0 - 1, ps.x1, 9, ps.z0);
    stone.boxMinMax(ps.x0, 0, ps.z1, ps.x1, 9, ps.z1 + 1);
    plaster.boxMinMax(ps.x0, 9, ps.z0 - 1.2, ps.x1, 9.6, ps.z1 + 1.2, 0xefe6d6);
    for (let x = ps.x0 + 1; x < ps.x1; x += 2.2) wood.boxMinMax(x - 0.13, 8.7, ps.z0, x + 0.13, 9, ps.z1);
    floor.boxMinMax(ps.x0, -0.02, ps.z0, ps.x1, 0.02, ps.z1);

    // ------------------------------------------------------------- the hall of glass (walls, border, columns, roof)
    const g = C.glassHall;
    const gw = g.wall;
    const gg = C.glass;
    // North and south walls with tall windows.
    for (const [z0, z1] of [
      [g.z0 - gw, g.z0],
      [g.z1, g.z1 + gw],
    ]) {
      stone.boxMinMax(g.x0 - gw, 0, z0, g.x1 + gw, 3, z1);
      stone.boxMinMax(g.x0 - gw, 11, z0, g.x1 + gw, g.height, z1);
      // Six tall windows, evenly spaced; piers between them.
      const xa0 = g.x0 - gw;
      const xa1 = g.x1 + gw;
      const n = 6;
      const bay = (xa1 - xa0) / n;
      let from = xa0;
      for (let k = 0; k < n; k++) {
        const c = xa0 + (k + 0.5) * bay;
        stone.boxMinMax(from, 3, z0, c - 2, 11, z1);
        from = c + 2;
      }
      stone.boxMinMax(from, 3, z0, xa1, 11, z1);
    }
    stone.boxMinMax(g.x0 - gw, 0, g.z0, g.x0, g.height, g.z1);
    stone.boxMinMax(g.x1, 0, g.z0, g.x1 + gw, g.height, g.door.z0);
    stone.boxMinMax(g.x1, 0, g.door.z1, g.x1 + gw, g.height, g.z1);
    stone.boxMinMax(g.x1, 10, g.door.z0, g.x1 + gw, g.height, g.door.z1);
    // Only around the walls: the hall is open to the sky above the glass.
    stone.frame(g.x0 - gw - 0.3, g.height - 0.5, g.z0 - gw - 0.3, g.x1 + gw + 0.3, g.height + 0.2, g.z1 + gw + 0.3, gw + 0.3, PALE);
    // Stone border around the glass, and a slim darker edge where the glass begins.
    floor.boxMinMax(g.x0, -0.03, g.z0, g.x1, 0.015, gg.z0);
    floor.boxMinMax(g.x0, -0.03, gg.z1, g.x1, 0.015, g.z1);
    floor.boxMinMax(g.x0, -0.03, gg.z0, gg.x0, 0.015, gg.z1);
    floor.boxMinMax(gg.x1, -0.03, gg.z0, g.x1, 0.015, gg.z1);
    floor.boxMinMax(g.x1, -0.03, g.door.z0, g.x1 + gw, 0.015, g.door.z1);
    const edge = 0xb8ab94;
    stone.boxMinMax(gg.x0 - 0.18, -0.03, gg.z0 - 0.18, gg.x1 + 0.18, 0.018, gg.z0, edge);
    stone.boxMinMax(gg.x0 - 0.18, -0.03, gg.z1, gg.x1 + 0.18, 0.018, gg.z1 + 0.18, edge);
    stone.boxMinMax(gg.x0 - 0.18, -0.03, gg.z0, gg.x0, 0.018, gg.z1, edge);
    stone.boxMinMax(gg.x1, -0.03, gg.z0, gg.x1 + 0.18, 0.018, gg.z1, edge);
    for (const [x, z] of glassHallColumns()) {
      stone.box(x, 0.2, z, 1.4, 0.4, 1.4, 0, PALE);
      stone.cylinder(x, 0.4, z, 0.52, 0.58, 13.2, 16, PALE);
      stone.box(x, 13.85, z, 1.4, 0.5, 1.4, 0, PALE);
    }
    const ix0 = gg.x0 - 1.6;
    const ix1 = gg.x1 + 1.6;
    const iz0 = gg.z0 - 1.6;
    const iz1 = gg.z1 + 1.6;
    stone.boxMinMax(ix0 - 0.6, 14.1, iz0 - 0.6, ix1 + 0.6, 15, iz0 + 0.6, PALE);
    stone.boxMinMax(ix0 - 0.6, 14.1, iz1 - 0.6, ix1 + 0.6, 15, iz1 + 0.6, PALE);
    stone.boxMinMax(ix0 - 0.6, 14.1, iz0, ix0 + 0.6, 15, iz1, PALE);
    stone.boxMinMax(ix1 - 0.6, 14.1, iz0, ix1 + 0.6, 15, iz1, PALE);
    plaster.boxMinMax(g.x0 - gw, 15, g.z0 - gw, g.x1 + gw, 15.7, iz0 + 0.6, 0xefe6d6);
    plaster.boxMinMax(g.x0 - gw, 15, iz1 - 0.6, g.x1 + gw, 15.7, g.z1 + gw, 0xefe6d6);
    plaster.boxMinMax(g.x0 - gw, 15, iz0 + 0.6, ix0 + 0.6, 15.7, iz1 - 0.6, 0xefe6d6);
    plaster.boxMinMax(ix1 - 0.6, 15, iz0 + 0.6, g.x1 + gw, 15.7, iz1 - 0.6, 0xefe6d6);
    for (let x = g.x0 + 1; x < g.x1; x += 2.6) {
      wood.boxMinMax(x - 0.13, 14.6, g.z0, x + 0.13, 15, iz0);
      wood.boxMinMax(x - 0.13, 14.6, iz1, x + 0.13, 15, g.z1);
    }

    // ------------------------------------------------------------- houses on the slopes beyond the walls
    for (let k = 0; k < Math.round(70 * q.cityScale); k++) {
      const a = rng() * Math.PI * 2;
      const r = 440 + rng() * 380;
      const x = Math.cos(a) * r - 20;
      const z = Math.sin(a) * r;
      const y = courtTerrain(x, z);
      const bw = 7 + rng() * 6;
      const bd = 6 + rng() * 6;
      const bh = 4 + rng() * 4;
      const rot = rng() * Math.PI;
      stone.box(x, y + bh / 2 - 1.5, z, bw, bh + 3, bd, rot, 0xf2eadc);
      dark.box(x + Math.sin(rot) * (bd / 2 + 0.02), y + 1.2, z + Math.cos(rot) * (bd / 2 + 0.02), 1.1, 2, 0.1, rot);
    }

    const add = (b: Batch, m: THREE.Material, cast = true) => {
      const mesh = b.mesh(m, { castShadow: cast });
      if (mesh) this.object.add(mesh);
      for (const o of b.solids) this.solids.push({ ...o, x: o.x + COURT_X });
    };
    add(stone, mat.courtStone);
    add(paving, mat.courtPaving, false);
    add(floor, mat.courtFloor, false);
    add(wood, mat.wood);
    add(gold, mat.gold);
    add(bronze, mat.bronze);
    add(cloth, mat.cloth, false);
    add(ivory, mat.ivory);
    add(plain, mat.plain, false);
    add(plaster, mat.plaster);
    add(dark, mat.dark, false);
    add(frieze, mat.palmette, false);
    this.object.updateMatrixWorld(true);
  }

  dispose(): void {
    this.object.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.object.removeFromParent();
  }
}

import * as THREE from 'three';
import type { Obstacle } from '../../controls/Collision';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { SHEBA, SHEBA_X, towerHouses } from '../layout';
import { Batch } from './Batch';
import type { Materials } from './materials';

/** Rotates a local offset (ox, oz) by `rot` about (cx, cz). */
function rotPt(cx: number, cz: number, ox: number, oz: number, rot: number): [number, number] {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [cx + ox * c + oz * s, cz - ox * s + oz * c];
}

/**
 * The Queen's palace, city and gardens — an artistic reconstruction inspired
 * by ancient South Arabian (Sabaean) architecture: a stone podium, monolithic
 * square pillars, a pillared hall, tall tower houses and irrigated gardens.
 * The Quran describes none of this; it says only that she had been given
 * "(abundance) of all things" and "a mighty throne" (27:23).
 */
export class ShebaPalace {
  readonly object = new THREE.Group();
  /** Everything built here that one could run into (world coordinates). */
  readonly solids: Obstacle[] = [];

  constructor(mat: Materials, q: QualityProfile) {
    this.object.name = 'ShebaPalace';
    this.object.position.x = SHEBA_X;
    const stone = new Batch('Sheba:stone', 4);
    const paving = new Batch('Sheba:paving', 4);
    const floor = new Batch('Sheba:floor', 4, false);
    const wood = new Batch('Sheba:wood', 2);
    const gold = new Batch('Sheba:gold', 0);
    const bronze = new Batch('Sheba:bronze', 0);
    const cloth = new Batch('Sheba:cloth', 0);
    const dark = new Batch('Sheba:dark', 0, false);
    const plaster = new Batch('Sheba:plaster', 4);
    const ivory = new Batch('Sheba:alabaster', 0, false);
    const water = new Batch('Sheba:water', 0, false);
    const frieze = new Batch('Sheba:frieze', 0, false);

    const S = SHEBA;
    const top = S.podium.top;
    const pd = S.podium;
    const PALE = 0xfff3dc;

    // ------------------------------------------------------------- podium and stair
    stone.boxMinMax(pd.x0, -3, pd.z0, pd.x1, top - 0.25, pd.z1);
    stone.boxMinMax(pd.x0 - 0.5, -3, pd.z0 - 0.5, pd.x1 + 0.5, 0.45, pd.z1 + 0.5, 0xe8d4b0);
    stone.boxMinMax(pd.x0 - 0.25, top - 0.55, pd.z0 - 0.25, pd.x1 + 0.25, top - 0.25, pd.z1 + 0.25, PALE);
    paving.boxMinMax(pd.x0, top - 0.25, pd.z0, pd.x1, top, pd.z1);
    for (let i = 0; i < 12; i++) {
      const t = top - 0.25 * (i + 1);
      if (t <= 0.01) break;
      paving.boxMinMax(S.stair.x0, -1, S.stair.z0 + i, S.stair.x1, t, S.stair.z0 + i + 1);
      for (const sx0 of [S.stair.x0 - 1.2, S.stair.x1]) stone.boxMinMax(sx0, -1, S.stair.z0 + i, sx0 + 1.2, t + 0.9, S.stair.z0 + i + 1, PALE);
    }
    // Parapet with stepped merlons (opening for the stair).
    const parapet = (x0: number, z0: number, x1: number, z1: number, y: number, h: number) => {
      stone.boxMinMax(Math.min(x0, x1), y, Math.min(z0, z1), Math.max(x0, x1), y + h, Math.max(z0, z1), PALE);
      const len = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.floor(len / 1.6);
      for (let k = 0; k <= n; k++) {
        const t = n === 0 ? 0.5 : k / n;
        const mx = x0 + (x1 - x0) * t;
        const mz = z0 + (z1 - z0) * t;
        stone.box(mx, y + h + 0.17, mz, 0.62, 0.34, 0.62, 0, PALE);
        stone.box(mx, y + h + 0.48, mz, 0.34, 0.28, 0.34, 0, PALE);
      }
    };
    const pt = 0.6;
    parapet(pd.x0, pd.z0 + pt / 2, pd.x1, pd.z0 + pt / 2, top, 1.0);
    parapet(pd.x0 + pt / 2, pd.z0, pd.x0 + pt / 2, pd.z1, top, 1.0);
    parapet(pd.x1 - pt / 2, pd.z0, pd.x1 - pt / 2, pd.z1, top, 1.0);
    parapet(pd.x0, pd.z1 - pt / 2, S.stair.x0, pd.z1 - pt / 2, top, 1.0);
    parapet(S.stair.x1, pd.z1 - pt / 2, pd.x1, pd.z1 - pt / 2, top, 1.0);

    // ------------------------------------------------------------- gateway of monolithic pillars
    for (const x of S.propylonX) {
      stone.box(x, top + 0.2, S.propylonZ, 1.35, 0.4, 1.35, 0, PALE);
      stone.box(x, top + 0.4 + 4.6, S.propylonZ, 1.0, 9.2, 1.0, 0, PALE);
      stone.box(x, top + 9.75, S.propylonZ, 1.3, 0.5, 1.3, 0, PALE);
    }
    stone.boxMinMax(-21.7, top + 10.0, S.propylonZ - 0.7, 21.7, top + 10.9, S.propylonZ + 0.7, PALE);
    for (let x = -21.4; x <= 21.4; x += 0.7) {
      stone.box(x, top + 9.88, S.propylonZ - 0.78, 0.3, 0.24, 0.16, 0, PALE);
      stone.box(x, top + 9.88, S.propylonZ + 0.78, 0.3, 0.24, 0.16, 0, PALE);
    }
    gold.boxMinMax(-21.7, top + 10.55, S.propylonZ + 0.7, 21.7, top + 10.7, S.propylonZ + 0.74);

    // ------------------------------------------------------------- the audience hall
    const h = S.hall;
    const w = h.wall;
    const H = h.height;
    stone.boxMinMax(h.x0 - w, top, h.z0 - w, h.x0, top + H, h.z1 + w);
    stone.boxMinMax(h.x1, top, h.z0 - w, h.x1 + w, top + H, h.z1 + w);
    stone.boxMinMax(h.x0 - w, top, h.z0 - w, h.x1 + w, top + H, h.z0);
    stone.boxMinMax(h.x0 - w, top, h.z1, -h.door, top + H, h.z1 + w);
    stone.boxMinMax(h.door, top, h.z1, h.x1 + w, top + H, h.z1 + w);
    stone.boxMinMax(-h.door, top + 9, h.z1, h.door, top + H, h.z1 + w);
    // Gable infill up to the raised nave roof (front and back).
    stone.boxMinMax(-9.8, top + H, h.z1, 9.8, top + 16.8, h.z1 + w);
    stone.boxMinMax(-9.8, top + H, h.z0 - w, 9.8, top + 16.8, h.z0);
    // Doorway: stepped, recessed frame with a gilded band.
    const fz = h.z1 + w;
    stone.boxMinMax(-h.door - 1.1, top, fz, -h.door, top + 10.1, fz + 0.35, PALE);
    stone.boxMinMax(h.door, top, fz, h.door + 1.1, top + 10.1, fz + 0.35, PALE);
    stone.boxMinMax(-h.door - 1.1, top + 9, fz, h.door + 1.1, top + 10.1, fz + 0.35, PALE);
    gold.boxMinMax(-h.door, top + 9.0, fz + 0.35, h.door, top + 9.25, fz + 0.4);
    // Pilasters on the exterior and a cornice with merlons.
    for (let z = h.z0; z <= h.z1 + 0.1; z += 4) {
      stone.boxMinMax(h.x0 - w - 0.3, top, z - 0.3, h.x0 - w, top + H, z + 0.3, PALE);
      stone.boxMinMax(h.x1 + w, top, z - 0.3, h.x1 + w + 0.3, top + H, z + 0.3, PALE);
    }
    for (let x = h.x0 + 1; x <= h.x1 - 1; x += 4) {
      if (Math.abs(x) > h.door + 1.2) stone.boxMinMax(x - 0.3, top, fz, x + 0.3, top + H, fz + 0.3, PALE);
      stone.boxMinMax(x - 0.3, top, h.z0 - w - 0.3, x + 0.3, top + H, h.z0 - w, PALE);
    }
    // Only around the walls: the nave inside is open up to its raised roof.
    stone.frame(h.x0 - w - 0.4, top + H - 0.6, h.z0 - w - 0.4, h.x1 + w + 0.4, top + H, h.z1 + w + 0.4, w + 0.4, PALE);
    for (let z = h.z0 - w; z <= h.z1 + w; z += 1.6) {
      for (const x of [h.x0 - w, h.x1 + w]) {
        stone.box(x, top + H + 0.17, z, 0.6, 0.34, 0.6, 0, PALE);
        stone.box(x, top + H + 0.48, z, 0.32, 0.28, 0.32, 0, PALE);
      }
    }

    // Interior: polished floor, skirting, runner, frieze, pillars, architraves.
    floor.boxMinMax(h.x0, top - 0.02, h.z0, h.x1, top + 0.02, h.z1);
    cloth.boxMinMax(-1.6, top + 0.02, -36, 1.6, top + 0.045, h.z1 - 0.5, 0x7a1d1a);
    cloth.boxMinMax(-1.35, top + 0.045, -35.8, 1.35, top + 0.05, h.z1 - 0.7, 0xb8862e);
    cloth.boxMinMax(-1.2, top + 0.05, -35.7, 1.2, top + 0.055, h.z1 - 0.8, 0x7a1d1a);
    stone.boxMinMax(h.x0, top, h.z0, h.x0 + 0.1, top + 0.7, h.z1, 0xb89a72);
    stone.boxMinMax(h.x1 - 0.1, top, h.z0, h.x1, top + 0.7, h.z1, 0xb89a72);
    stone.boxMinMax(h.x0, top, h.z0, h.x1, top + 0.7, h.z0 + 0.1, 0xb89a72);
    const fy0 = top + 8.6;
    const fy1 = top + 9.6;
    frieze.band(h.x0 + 0.02, h.z1, h.x0 + 0.02, h.z0, fy0, fy1, 0.5);
    frieze.band(h.x1 - 0.02, h.z0, h.x1 - 0.02, h.z1, fy0, fy1, 0.5);
    frieze.band(h.x0, h.z0 + 0.02, h.x1, h.z0 + 0.02, fy0, fy1, 0.5);
    frieze.band(-h.door, h.z1 - 0.02, h.x0, h.z1 - 0.02, fy0, fy1, 0.5);
    frieze.band(h.x1, h.z1 - 0.02, h.door, h.z1 - 0.02, fy0, fy1, 0.5);
    for (const x of S.pillarX) {
      for (const z of S.pillarZ) {
        stone.box(x, top + 0.25, z, 1.5, 0.5, 1.5, 0, PALE);
        stone.box(x, top + 0.5 + 5.6, z, 1.1, 11.2, 1.1, 0, PALE);
        gold.box(x, top + 11.2, z, 1.16, 0.22, 1.16);
        stone.box(x, top + 11.9, z, 1.45, 0.6, 1.45, 0, PALE);
      }
      stone.boxMinMax(x - 0.6, top + 12.2, h.z0, x + 0.6, top + 13, h.z1, PALE);
    }
    // Aisle roofs with timber beams underneath.
    plaster.boxMinMax(h.x0 - w, top + H, h.z0 - w, -9.6, top + H + 0.8, h.z1 + w, 0xe9dcc4);
    plaster.boxMinMax(9.6, top + H, h.z0 - w, h.x1 + w, top + H + 0.8, h.z1 + w, 0xe9dcc4);
    for (let z = h.z0 + 1.2; z < h.z1; z += 2.5) {
      wood.boxMinMax(h.x0, top + H - 0.45, z - 0.16, -9.6, top + H, z + 0.16);
      wood.boxMinMax(9.6, top + H - 0.45, z - 0.16, h.x1, top + H, z + 0.16);
    }
    wood.boxMinMax(h.x0, top + H - 0.08, h.z0, -9.6, top + H, h.z1, 0x8a6a50);
    wood.boxMinMax(9.6, top + H - 0.08, h.z0, h.x1, top + H, h.z1, 0x8a6a50);
    // Clerestory: sill, piers and head band on both sides of the nave.
    for (const x of S.pillarX) {
      stone.boxMinMax(x - 0.45, top + 13, h.z0, x + 0.45, top + 13.4, h.z1, PALE);
      stone.boxMinMax(x - 0.45, top + 15.6, h.z0, x + 0.45, top + 16, h.z1, PALE);
      for (let z = h.z0 + 0.6; z <= h.z1 - 0.5; z += 4.5) stone.boxMinMax(x - 0.45, top + 13.4, z - 0.6, x + 0.45, top + 15.6, z + 0.6, PALE);
    }
    // Nave roof with a coffered timber ceiling and gilded rosettes.
    plaster.boxMinMax(-9.8, top + 16, h.z0 - w, 9.8, top + 16.8, h.z1 + w, 0xe9dcc4);
    for (let z = h.z0 + 1; z < h.z1; z += 2.2) wood.boxMinMax(-9, top + 15.55, z - 0.14, 9, top + 16, z + 0.14);
    for (const x of [-6, -3, 0, 3, 6]) wood.boxMinMax(x - 0.14, top + 15.55, h.z0, x + 0.14, top + 16, h.z1);
    wood.boxMinMax(-9.6, top + 15.92, h.z0, 9.6, top + 16, h.z1, 0x7a5a42);
    for (let z = h.z0 + 2.1; z < h.z1 - 1; z += 4.4) for (const x of [-4.5, 1.5, -1.5, 4.5]) gold.box(x, top + 15.85, z, 0.5, 0.1, 0.5);

    // ------------------------------------------------------------- dais, canopy and the sun-disc relief
    const d = S.dais;
    stone.boxMinMax(d.x0, top, d.z0, d.x1, d.top, d.z1, PALE);
    gold.boxMinMax(d.x0, d.top - 0.16, d.z1, d.x1, d.top - 0.02, d.z1 + 0.05);
    floor.boxMinMax(d.x0 + 0.05, d.top - 0.02, d.z0, d.x1 - 0.05, d.top + 0.01, d.z1 - 0.05);
    const st = S.daisSteps;
    paving.boxMinMax(st.x0, top, st.z0, st.x1, d.top - 0.4, st.z0 + 0.6);
    paving.boxMinMax(st.x0, top, st.z0 + 0.6, st.x1, d.top - 0.8, st.z0 + 1.2);
    cloth.boxMinMax(-1.4, d.top - 0.4, st.z0, 1.4, d.top - 0.38, st.z0 + 0.6, 0x7a1d1a);
    cloth.boxMinMax(-1.4, d.top - 0.8, st.z0 + 0.6, 1.4, d.top - 0.78, st.z0 + 1.2, 0x7a1d1a);
    const t = S.throne;
    for (const ox of [-2.6, 2.6]) {
      for (const oz of [-2.4, 2.6]) {
        gold.cylinder(t.x + ox, d.top, t.z + oz, 0.13, 0.17, 5.6, 10);
        gold.box(t.x + ox, d.top + 0.12, t.z + oz, 0.5, 0.24, 0.5);
      }
    }
    gold.boxMinMax(t.x - 3.05, d.top + 5.6, t.z - 2.85, t.x + 3.05, d.top + 6.05, t.z + 3.05);
    gold.boxMinMax(t.x - 2.4, d.top + 6.05, t.z - 2.2, t.x + 2.4, d.top + 6.35, t.z + 2.4);
    gold.boxMinMax(t.x - 1.4, d.top + 6.35, t.z - 1.2, t.x + 1.4, d.top + 6.6, t.z + 1.4);
    cloth.boxMinMax(t.x - 2.45, d.top + 0.05, t.z - 2.5, t.x + 2.45, d.top + 5.55, t.z - 2.38, 0x2c2a5a);
    gold.boxMinMax(t.x - 2.5, d.top + 5.3, t.z - 2.39, t.x + 2.5, d.top + 5.55, t.z - 2.34);
    // Sun disc and ibex panels on the back wall.
    const disc = new THREE.CylinderGeometry(2.3, 2.3, 0.18, 40);
    gold.geometry(disc, 0, top + 10.7, h.z0 + 0.1, 0, 0xffffff, 1, Math.PI / 2);
    const ring = new THREE.TorusGeometry(2.7, 0.12, 8, 48);
    gold.geometry(ring, 0, top + 10.7, h.z0 + 0.12);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      gold.geometry(new THREE.BoxGeometry(0.18, 0.7, 0.1), Math.cos(a) * 3.15, top + 10.7 + Math.sin(a) * 3.15, h.z0 + 0.1, 0, 0xffffff, 1, 0, a - Math.PI / 2);
    }

    // ------------------------------------------------------------- council benches, burners, the letter stand
    for (const bx of S.benchX) {
      const outer = bx < 0 ? bx - S.bench.depth / 2 : bx + S.bench.depth / 2;
      stone.boxMinMax(bx - S.bench.depth / 2, top, S.bench.z0, bx + S.bench.depth / 2, top + 0.4, S.bench.z1, PALE);
      cloth.boxMinMax(bx - S.bench.depth / 2 + 0.02, top + 0.4, S.bench.z0 + 0.1, bx + S.bench.depth / 2 - 0.02, top + S.bench.height, S.bench.z1 - 0.1, 0x8b2a22);
      wood.boxMinMax(outer - 0.08, top, S.bench.z0, outer + 0.08, top + 1.25, S.bench.z1);
      gold.boxMinMax(outer - 0.1, top + 1.22, S.bench.z0, outer + 0.1, top + 1.3, S.bench.z1);
    }
    for (const b of S.burners) {
      bronze.cylinder(b.x, top, b.z, 0.32, 0.4, 0.22, 12);
      bronze.cylinder(b.x, top + 0.22, b.z, 0.06, 0.08, 1.05, 8);
      bronze.cylinder(b.x, top + 1.27, b.z, 0.38, 0.16, 0.28, 14);
    }
    stone.cylinder(S.letterStand.x, top, S.letterStand.z, 0.22, 0.3, 0.95, 12, PALE);
    wood.geometry(new THREE.BoxGeometry(0.62, 0.06, 0.46), S.letterStand.x, top + 1.0, S.letterStand.z, 0, 0xffffff, 1, -0.35);

    // ------------------------------------------------------------- the sun terrace
    const tr = S.terrace;
    stone.boxMinMax(tr.x0, top - 0.1, tr.z0, tr.x1, tr.top - 0.2, tr.z1, PALE);
    paving.boxMinMax(tr.x0, tr.top - 0.2, tr.z0, tr.x1, tr.top, tr.z1);
    const ts = S.terraceSteps;
    paving.boxMinMax(ts.x0, top - 0.1, ts.z0, ts.x1, tr.top - 0.4, ts.z0 + 1.33);
    paving.boxMinMax(ts.x0, top - 0.1, ts.z0 + 1.33, ts.x1, tr.top - 0.8, ts.z0 + 2.66);
    parapet(tr.x0 + 0.25, tr.z0, tr.x0 + 0.25, tr.z1, tr.top, 0.9);
    parapet(tr.x0, tr.z0 + 0.25, tr.x1, tr.z0 + 0.25, tr.top, 0.9);
    parapet(tr.x0, tr.z1 - 0.25, ts.x0, tr.z1 - 0.25, tr.top, 0.9);
    parapet(ts.x1, tr.z1 - 0.25, tr.x1, tr.z1 - 0.25, tr.top, 0.9);
    stone.box(S.altar.x, tr.top + 0.3, S.altar.z, 1.6, 0.6, 1.6, 0, PALE);
    stone.box(S.altar.x, tr.top + 0.85, S.altar.z, 1.15, 0.5, 1.15, 0, PALE);
    bronze.cylinder(S.altar.x, tr.top + 1.1, S.altar.z, 0.42, 0.22, 0.24, 14);
    stone.box(S.stele.x, tr.top + 2.2, S.stele.z, 0.7, 4.4, 3.2, 0, PALE);
    stone.box(S.stele.x, tr.top + 4.55, S.stele.z, 0.9, 0.3, 3.5, 0, PALE);
    // Disc above a crescent (a symbol well attested in ancient South Arabia), on the west face.
    const crescent = new THREE.TorusGeometry(0.72, 0.13, 8, 28, Math.PI);
    crescent.rotateZ(Math.PI);
    crescent.rotateY(Math.PI / 2);
    gold.geometry(crescent, S.stele.x - 0.38, tr.top + 2.9, S.stele.z);
    const sdisc = new THREE.CylinderGeometry(0.52, 0.52, 0.12, 28);
    sdisc.rotateZ(Math.PI / 2);
    gold.geometry(sdisc, S.stele.x - 0.38, tr.top + 3.0, S.stele.z);

    // ------------------------------------------------------------- tower houses of the city
    const rng = createRng(77);
    for (const th of towerHouses()) {
      const base = th.stone;
      const box = (ox: number, oy: number, oz: number, bw: number, bh: number, bd: number, b: Batch, tint: THREE.ColorRepresentation = 0xffffff) => {
        const [x, z] = rotPt(th.x, th.z, ox, oz, th.rot);
        b.box(x, oy, z, bw, bh, bd, th.rot, tint);
      };
      box(0, (base - 1.5) / 2, 0, th.w, base + 1.5, th.d, stone);
      const tint = new THREE.Color(0xf4ead8).multiplyScalar(0.94 + rng() * 0.08);
      box(0, base + (th.h - base) / 2, 0, th.w - 0.12, th.h - base, th.d - 0.12, plaster, tint);
      box(0, base + 0.1, 0, th.w + 0.12, 0.25, th.d + 0.12, plaster, 0xffffff);
      box(0, th.h + 0.25, 0, th.w + 0.25, 0.5, th.d + 0.25, plaster, 0xffffff);
      for (const [sxk, szk] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        box((sxk * (th.w - 0.3)) / 2, th.h + 0.8, (szk * (th.d - 0.3)) / 2, 0.7, 0.6, 0.7, plaster, 0xffffff);
        box((sxk * (th.w - 0.3)) / 2, th.h + 1.25, (szk * (th.d - 0.3)) / 2, 0.38, 0.35, 0.38, plaster, 0xffffff);
      }
      // Windows on each storey of every face, with alabaster lights above; a door on the south.
      const faces: Array<{ nx: number; nz: number; len: number }> = [
        { nx: 0, nz: 1, len: th.w },
        { nx: 0, nz: -1, len: th.w },
        { nx: 1, nz: 0, len: th.d },
        { nx: -1, nz: 0, len: th.d },
      ];
      for (const f of faces) {
        const n = Math.max(1, Math.floor(f.len / 3.4));
        const depth = (f.nx !== 0 ? th.w : th.d) / 2 + 0.04;
        for (let y = base + 1.4; y + 2 < th.h; y += 3.2) {
          for (let k = 0; k < n; k++) {
            if (rng() > q.cityScale + 0.15) continue;
            const along = (k - (n - 1) / 2) * (f.len / n);
            const ox = f.nx !== 0 ? f.nx * depth : along;
            const oz = f.nz !== 0 ? f.nz * depth : along;
            const bw = f.nx !== 0 ? 0.1 : 0.85;
            const bd = f.nx !== 0 ? 0.85 : 0.1;
            box(ox, y + 0.7, oz, bw, 1.4, bd, dark);
            box(ox, y + 1.62, oz, bw * 1.05, 0.34, bd * 1.05, ivory);
          }
        }
        if (f.nz === 1) box(0, 1.1, depth, 1.3, 2.2, 0.12, dark);
      }
    }

    // ------------------------------------------------------------- gardens and the processional way
    const g = S.gardens;
    paving.boxMinMax(-g.way, -0.4, S.stair.z1 - 0.2, g.way, 0.06, g.z1 + 10);
    stone.boxMinMax(-g.way - 0.4, -0.3, S.stair.z1, -g.way, 0.22, g.z1 + 10, PALE);
    stone.boxMinMax(g.way, -0.3, S.stair.z1, g.way + 0.4, 0.22, g.z1 + 10, PALE);
    for (const x of S.channelX) {
      water.boxMinMax(x - 0.6, -0.3, g.z0, x + 0.6, 0.05, g.z1);
      stone.boxMinMax(x - 0.95, -0.3, g.z0, x - 0.6, 0.16, g.z1, PALE);
      stone.boxMinMax(x + 0.6, -0.3, g.z0, x + 0.95, 0.16, g.z1, PALE);
    }
    for (const z of S.channelZ) {
      for (const [x0, x1] of [
        [g.x0, -g.way - 0.5],
        [g.way + 0.5, g.x1],
      ]) {
        water.boxMinMax(x0, -0.3, z - 0.6, x1, 0.05, z + 0.6);
        stone.boxMinMax(x0, -0.3, z - 0.95, x1, 0.16, z - 0.6, PALE);
        stone.boxMinMax(x0, -0.3, z + 0.6, x1, 0.16, z + 0.95, PALE);
      }
    }

    // ------------------------------------------------------------- meshes
    const add = (b: Batch, m: THREE.Material, cast = true) => {
      const mesh = b.mesh(m, { castShadow: cast });
      if (mesh) this.object.add(mesh);
      for (const o of b.solids) this.solids.push({ ...o, x: o.x + SHEBA_X });
    };
    add(stone, mat.shebaStone);
    add(paving, mat.shebaPaving, false);
    add(floor, mat.shebaFloor, false);
    add(wood, mat.wood);
    add(gold, mat.gold);
    add(bronze, mat.bronze);
    add(cloth, mat.cloth, false);
    add(dark, mat.dark, false);
    add(plaster, mat.plaster);
    add(ivory, mat.ivory, false);
    add(water, mat.water, false);
    add(frieze, mat.ibex, false);
    this.object.updateMatrixWorld(true);
  }

  dispose(): void {
    this.object.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.object.removeFromParent();
  }
}

/**
 * The world: walkability, carved rooms, facade layout, routes and camera paths.
 * Builds the real rock, settlement and vegetation modules (no renderer needed).
 */
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import type { CamelPose, CameraKey } from '../src/core/types';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { CHAPTERS } from '../src/content/chapters';
import { CAMEL_ROUTE, CAMEL_STOPS, EXODUS_ROUTE, TROUGHS, WELL } from '../src/world/layout';
import { MASSIF_SHAPES, terrainHeight } from '../src/world/terrainHeight';
import { toFacadeLocal } from '../src/world/rock/massifShape';
import { Rocks } from '../src/world/Rocks';
import { Settlement } from '../src/world/Settlement';
import { Vegetation } from '../src/world/Vegetation';
import { createWalkWorld } from '../src/world/walkWorld';

const noCamel = (): CamelPose => ({ position: new Vector3(1e6, 0, 1e6), yaw: 0, speed: 0, visible: 0 });

for (const level of ['low', 'high'] as const) {
  describe(`walking (${level} quality)`, () => {
    const q = QUALITY_PRESETS[level];
    const u = createSharedUniforms();
    const rocks = new Rocks({ quality: q, uniforms: u });
    const settlement = new Settlement({ quality: q, uniforms: u });
    const vegetation = new Vegetation({ quality: q, uniforms: u });
    const walk = createWalkWorld(rocks, [...settlement.obstacles, ...vegetation.obstacles], noCamel);

    it('places every chapter spawn on open ground', () => {
      for (const ch of CHAPTERS) {
        expect(walk.blocked(ch.spawn.x, ch.spawn.z, 0.35), ch.id).toBe(false);
        expect(Math.hypot(ch.spawn.x, ch.spawn.z), ch.id).toBeLessThan(walk.boundsRadius);
      }
    });

    it('keeps the she-camel’s route clear of rock and structures (except her trough)', () => {
      const xz: [number, number] = [0, 0];
      for (let d = 0; d <= CAMEL_ROUTE.length; d += 0.5) {
        CAMEL_ROUTE.at(d, xz);
        expect(rocks.blocked(xz[0], xz[1], 0.6), `rock at ${d.toFixed(1)}`).toBe(false);
        // Her body is narrower than the route clearance; the trough she drinks from is in front of her.
        const nearTrough = Math.hypot(xz[0] - TROUGHS[0].x, xz[1] - TROUGHS[0].z) < 3.4;
        if (!nearTrough) expect(walk.blocked(xz[0], xz[1], 0.3), `obstacle at ${d.toFixed(1)} (${xz.map((v) => v.toFixed(1))})`).toBe(false);
      }
    });

    it('keeps the road out of the valley walkable', () => {
      const xz: [number, number] = [0, 0];
      for (let d = 0; d <= 60; d += 0.5) {
        EXODUS_ROUTE.at(d, xz);
        expect(walk.blocked(xz[0], xz[1], 0.3), `at ${d}`).toBe(false);
      }
    });

    it('lets the visitor walk up the steps into every enterable dwelling', () => {
      expect(rocks.rooms.length).toBe(4);
      const loc: [number, number, number] = [0, 0, 0];
      for (const room of rocks.rooms) {
        const f = room.facade;
        let prevFloor = walk.groundHeight(f.footX + f.nx * 3, f.footZ + f.nz * 3);
        // From 3 m in front of the door to the middle of the room.
        for (let lz = 3; lz >= (room.room.z0 + room.room.z1) / 2; lz -= 0.2) {
          const x = f.footX + f.nx * lz;
          const z = f.footZ + f.nz * lz;
          expect(walk.blocked(x, z, 0.35), `${room.massif.def.id} blocked at lz=${lz.toFixed(1)}`).toBe(false);
          const floor = walk.groundHeight(x, z);
          expect(floor - prevFloor, `step too high at lz=${lz.toFixed(1)}`).toBeLessThan(0.6);
          prevFloor = floor;
        }
        toFacadeLocal(f, room.center.x, 0, room.center.z, loc);
        expect(walk.indoors(room.center.x, room.center.z)).toBe(true);
        expect(walk.groundHeight(room.center.x, room.center.z)).toBeCloseTo(room.floorY, 5);
        // The walls hold: a point beside the room inside the rock is blocked.
        const sideX = room.center.x + f.tx * (room.room.x1 + 1.5);
        const sideZ = room.center.z + f.tz * (room.room.x1 + 1.5);
        expect(walk.blocked(sideX, sideZ, 0.35)).toBe(true);
      }
    });

    it('blocks walking into solid rock and through the well', () => {
      const north = MASSIF_SHAPES.find((s) => s.def.id === 'north')!;
      expect(walk.blocked(north.cx, north.cz, 0.35)).toBe(true);
      expect(walk.blocked(WELL.center[0], WELL.center[1], 0.35)).toBe(true);
    });
  });
}

describe('layout', () => {
  it('keeps carved facades on one massif from overlapping', () => {
    for (const s of MASSIF_SHAPES) {
      const f = s.facades;
      for (let i = 0; i < f.length; i++) {
        for (let j = i + 1; j < f.length; j++) {
          const a = f[i];
          const b = f[j];
          // Horizontal separation along the rock, measured at the panels' feet.
          const gap = Math.hypot(a.footX - b.footX, a.footZ - b.footZ) - (a.def.width + b.def.width) / 2;
          const yOverlap = Math.min(a.base + a.def.height, b.base + b.def.height) - Math.max(a.base, b.base);
          expect(gap > 0.3 || yOverlap < 0, `${s.def.id} facades ${i} and ${j}`).toBe(true);
        }
      }
    }
  });

  it('puts every carved room inside solid rock', () => {
    const loc: [number, number, number] = [0, 0, 0];
    for (const s of MASSIF_SHAPES) {
      for (const f of s.facades) {
        if (!f.def.room) continue;
        const r = f.def.room;
        for (const [lx, lz] of [[-r.w / 2, -0.9 - r.d], [r.w / 2, -0.9 - r.d], [-r.w / 2, -0.9], [r.w / 2, -0.9]]) {
          const x = f.footX + f.tx * lx + f.nx * lz;
          const z = f.footZ + f.tz * lx + f.nz * lz;
          // Inside the natural rock (the room is behind the facade plane).
          toFacadeLocal(f, x, f.base + 1, z, loc);
          expect(loc[2]).toBeLessThan(0);
          expect(s.radialDistance(x, z, f.base + r.h), `${s.def.id} room corner`).toBeLessThan(-0.5);
        }
      }
    }
  });

  it('stops the she-camel facing into her trough', () => {
    const xz: [number, number] = [0, 0];
    const yaw = CAMEL_ROUTE.at(CAMEL_STOPS.trough, xz);
    const t = TROUGHS[0];
    // Her muzzle (≈2.3 m ahead in the drinking pose) is over the trough.
    const mx = xz[0] + Math.sin(yaw) * 2.3;
    const mz = xz[1] + Math.cos(yaw) * 2.3;
    expect(Math.abs(mx - t.x)).toBeLessThan(t.length / 2);
    expect(Math.abs(mz - t.z)).toBeLessThan(t.width / 2 + 0.2);
  });

  it('keeps terrain heights finite and the valley floor flat', () => {
    for (let x = -700; x <= 700; x += 35) {
      for (let z = -700; z <= 700; z += 35) expect(Number.isFinite(terrainHeight(x, z))).toBe(true);
    }
    for (const [x, z] of [[0, 0], [34, 22], [100, 100], [168, 46]]) expect(Math.abs(terrainHeight(x, z))).toBeLessThan(1.5);
  });

  it('keeps guided camera keys out of the rock', () => {
    const camel = { position: new Vector3(), yaw: 0 };
    const xz: [number, number] = [0, 0];
    for (const ch of CHAPTERS) {
      for (const k of [...ch.camera, ...(ch.cameraGentle ?? [])] as CameraKey[]) {
        if (k.space === 'camel') continue;
        const [x, y, z] = k.pos;
        expect(y, `${ch.id} key ${k.t}`).toBeGreaterThan(terrainHeight(x, z) + 0.8);
        for (const s of MASSIF_SHAPES) {
          const d = s.radialDistance(x, z, y);
          const top = s.topHeight(Math.atan2(z - s.cz, x - s.cx), 0.5);
          expect(d > 0 || y > top, `${ch.id} key ${k.t} inside ${s.def.id}`).toBe(true);
        }
      }
    }
    void camel;
    void xz;
  });
});

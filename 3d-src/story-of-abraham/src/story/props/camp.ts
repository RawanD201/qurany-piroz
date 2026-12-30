/** Tents and hearths of people on the move: the same undyed cloth everywhere. ARTISTIC. */
import { type BufferGeometry, Color, Euler, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { jar, logs, pole } from '../../build/kit';
import type { SurfaceKind } from '../../build/surfaces';
import { fit } from '../../controls/solid/fit';
import type { Obstacle } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import { castAsSheet } from '../../gfx/shadowOffset';
import { TENT_CLOTH, TENT_SHAPES, buildTent } from '../../world/environment/tents';
import type { XZ } from '../../world/layout';
import { type Kit, hex } from '../Kit';
import { stone } from './stones';

export interface Pitch extends XZ {
  yaw: number;
  scale?: number;
}

/** Tents at the given places. */
export function tents(kit: Kit, places: readonly Pitch[], ground: (x: number, z: number) => number, seed = 1): { object: Group; obstacles: Obstacle[] } {
  const object = new Group();
  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Euler();
  const tint = new Color();
  const rng = createRng(seed + 400);
  const obstacles: Obstacle[] = [];
  TENT_SHAPES.forEach((shape, k) => {
    const mine = places.filter((_, i) => i % TENT_SHAPES.length === k);
    if (!mine.length) return;
    const lists = new Map<SurfaceKind, BufferGeometry[]>();
    buildTent(shape, 11 + k * 7 + seed, kit.detail, (kind, g) => {
      const l = lists.get(kind);
      if (l) l.push(g);
      else lists.set(kind, [g]);
    });
    const shades = mine.map(() => TENT_CLOTH[Math.floor(rng() * TENT_CLOTH.length)]);
    for (const [kind, list] of lists) {
      const geo = mergeGeometries(list);
      if (!geo) throw new Error('tent geometry merge failed');
      const mesh = new InstancedMesh(geo, kit.surface(kind), mine.length);
      mine.forEach((t, i) => {
        const s = t.scale ?? 1;
        // Pitched along the lie of the ground.
        const pitch = Math.atan2(ground(t.x - Math.sin(t.yaw) * 2, t.z - Math.cos(t.yaw) * 2) - ground(t.x + Math.sin(t.yaw) * 2, t.z + Math.cos(t.yaw) * 2), 4);
        const roll = Math.atan2(ground(t.x + Math.cos(t.yaw) * 2, t.z - Math.sin(t.yaw) * 2) - ground(t.x - Math.cos(t.yaw) * 2, t.z + Math.sin(t.yaw) * 2), 4);
        m.compose(new Vector3(t.x, ground(t.x, t.z) - 0.03, t.z), q.setFromEuler(e.set(pitch, t.yaw, roll, 'YXZ')), new Vector3(s, s, s));
        mesh.setMatrixAt(i, m);
        for (const g of list) obstacles.push(...fit(g, m));
        if (kind === 'cloth') mesh.setColorAt(i, tint.setHex(shades[i]));
      });
      for (const g of list) g.dispose();
      mesh.computeBoundingSphere();
      mesh.castShadow = kit.quality.shadows && kind !== 'clay';
      castAsSheet(mesh);
      mesh.receiveShadow = true;
      object.add(mesh);
    }
  });
  return { object, obstacles };
}

/** Places for tents in loose rings round a middle, open toward it. */
export function pitches(c: XZ, r0: number, r1: number, n: number, seed: number, free: (x: number, z: number) => boolean = () => true): Pitch[] {
  const rng = createRng(seed);
  const out: Pitch[] = [];
  for (let tries = 0; tries < n * 60 && out.length < n; tries++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * rng());
    const x = c.x + Math.cos(a) * r;
    const z = c.z + Math.sin(a) * r;
    if (!free(x, z) || out.some((p) => Math.hypot(p.x - x, p.z - z) < 8.2)) continue;
    out.push({ x, z, yaw: Math.atan2(c.x - x, c.z - z) + (rng() - 0.5) * 1.1, scale: 0.92 + rng() * 0.2 });
  }
  return out;
}

/** A ring of stones with half-burnt wood and a pot beside it, around (0, 0). */
export function hearth(seed: number): Record<'stone' | 'wood' | 'clay', BufferGeometry[]> {
  const rng = createRng(seed);
  const out: Record<'stone' | 'wood' | 'clay', BufferGeometry[]> = { stone: [], wood: [], clay: [] };
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rng() * 0.2;
    out.stone.push(stone(Math.cos(a) * 0.82, -0.05, Math.sin(a) * 0.82, [0.17 + rng() * 0.06, 0.13 + rng() * 0.06, 0.15 + rng() * 0.05], rng, hex(0x6f665b), 2));
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    out.wood.push(pole([Math.cos(a) * 0.55, 0.03, Math.sin(a) * 0.55], [Math.cos(a + 2.7) * 0.1, 0.34, Math.sin(a + 2.7) * 0.1], 0.055, 0.045, hex(0x2c211a), 7));
  }
  out.wood.push(...logs(2.1, 0, -1.3, 0.6 + seed, 2, 0.9, hex(0x7a6044), rng));
  out.clay.push(jar(2, -1.2, -0.02, 0.7, 0.55, 1, hex(0x7d5a40), 16), jar(1, -1.65, -0.02, 0.2, 0.62, 2, hex(0xa8764e), 14));
  return out;
}

/** The rock from which twelve springs gushed out (2:60, 7:160), with a runnel and a small pool for each. */
import { BufferGeometry, CircleGeometry, Float32BufferAttribute, Group, type IUniform, Mesh, type MeshStandardMaterial } from 'three';
import { createRng } from '../../core/noise';
import { worldNoise } from '../../core/simplex';
import type { LandLook } from '../../world/land/LandGround';
import type { XZ } from '../../world/layout';
import { type Kit, hex } from '../Kit';
import { crag } from './crag';
import { stone } from './stones';
import { poolMaterial, streamMaterial } from './water';

const SPRINGS = 12;

export class Springs {
  readonly object = new Group();
  /** Where the water of each spring gathers. */
  readonly pools: XZ[] = [];
  private readonly flow: IUniform<number> = { value: 0 };
  private readonly wet: Mesh[] = [];
  private readonly owned: Array<{ dispose(): void }> = [];

  constructor(kit: Kit, at: XZ, look: LandLook, ground: (x: number, z: number) => number) {
    const rock = crag(kit, [4.7, 3.5, 4.0], { ...look, dark: [0.4, 0.31, 0.22] }, true);
    const y0 = ground(at.x, at.z) + 0.9;
    rock.position.set(at.x, y0, at.z);
    this.object.add(rock);
    this.owned.push(rock.material as MeshStandardMaterial);
    // How far the rock reaches out, by direction and height.
    const NA = 72;
    const NY = 26;
    const reach = new Float32Array(NA * NY);
    const P = rock.geometry.getAttribute('position');
    const [lo, hi] = [-1.4, 5];
    for (let i = 0; i < P.count; i++) {
      const j = Math.floor(((P.getY(i) - lo) / (hi - lo)) * NY);
      if (j < 0 || j >= NY) continue;
      const a = Math.floor(((Math.atan2(P.getZ(i), P.getX(i)) / (Math.PI * 2) + 1) % 1) * NA) % NA;
      reach[j * NA + a] = Math.max(reach[j * NA + a], Math.hypot(P.getX(i), P.getZ(i)));
    }
    const out = (a: number, y: number): number => {
      const j = Math.min(NY - 1, Math.max(0, Math.floor(((y - lo) / (hi - lo)) * NY)));
      const k = Math.round(((a / (Math.PI * 2) + 1) % 1) * NA);
      return Math.max(reach[j * NA + (k % NA)], reach[j * NA + ((k + 1) % NA)], reach[j * NA + ((k + NA - 1) % NA)]);
    };
    const rng = createRng(260);
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    const stones: BufferGeometry[] = [];
    const pool = poolMaterial(kit.shared, { value: 0.4 }, true, [0.17, 0.235, 0.215]);
    this.owned.push(pool);
    for (let i = 0; i < SPRINGS; i++) {
      const a = ((i + 0.5) / SPRINGS) * Math.PI * 2 + (rng() - 0.5) * 0.12;
      const top = 1.5 + rng() * 1.1;
      const far = 10.5 + rng() * 2;
      const line: Array<[number, number, number, number]> = [];
      let r = 0;
      for (let k = 0; k <= 9; k++) {
        const y = top - ((top + 0.9) * k) / 9;
        r = Math.max(r, out(a, y) * 0.98 + 0.05);
        line.push([Math.cos(a) * r, y + y0, Math.sin(a) * r, 0.17 + k * 0.016]);
      }
      const from = r;
      for (let k = 1; k <= 14; k++) {
        const d = from + ((far - from) * k) / 14;
        const b = a + 0.09 * worldNoise.noise(d * 0.35, i * 7) * (k / 14);
        const [x, z] = [Math.cos(b) * d, Math.sin(b) * d];
        line.push([x, ground(at.x + x, at.z + z) + 0.045, z, 0.34 + 0.016 * k]);
      }
      let run = 0;
      const start = pos.length / 3;
      const [sx, sz] = [-Math.sin(a), Math.cos(a)];
      line.forEach(([x, y, z, w], k) => {
        if (k) run += Math.hypot(x - line[k - 1][0], y - line[k - 1][1], z - line[k - 1][2]);
        for (const e of [-1, 0, 1]) {
          // The runnel hugs the rock and lies in the ground.
          const [px, pz] = [x + sx * e * w, z + sz * e * w];
          pos.push(at.x + px, k > 9 ? Math.max(y, ground(at.x + px, at.z + pz) + 0.03) : y, at.z + pz);
          uv.push((e + 1) / 2, run);
        }
        if (k) for (const e of [0, 1]) {
          const p = start + (k - 1) * 3 + e;
          idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4);
        }
        if (k > 10 && k % 2) for (const e of [-1, 1]) if (rng() < 0.3) stones.push(stone(at.x + x + sx * e * (w + 0.16), y - 0.1, at.z + z + sz * e * (w + 0.16), [0.13 + rng() * 0.14, 0.1 + rng() * 0.08, 0.13 + rng() * 0.12], rng, hex(0x9a8468), 2));
      });
      const c = { x: at.x + Math.cos(a) * (far + 1.1), z: at.z + Math.sin(a) * (far + 1.1) };
      this.pools.push(c);
      const level = ground(c.x, c.z) + 0.09;
      const disc = new CircleGeometry(1, 30).rotateX(-Math.PI / 2);
      const D = disc.getAttribute('position');
      for (let k = 1; k < D.count; k++) {
        const q = Math.atan2(D.getZ(k), D.getX(k));
        const w = 1.35 + 0.3 * worldNoise.noise(Math.cos(q) * 1.2 + i * 5, Math.sin(q) * 1.2);
        D.setXYZ(k, Math.cos(q) * w, 0, Math.sin(q) * w);
        if (rng() < 0.16) stones.push(stone(c.x + Math.cos(q) * (w + 0.1 + rng() * 0.5), level - 0.24, c.z + Math.sin(q) * (w + 0.1 + rng() * 0.5), [0.2 + rng() * 0.12, 0.15 + rng() * 0.08, 0.17 + rng() * 0.1], rng, hex(0x94805f), 2));
      }
      const water = new Mesh(disc, pool);
      water.position.set(c.x, level, c.z);
      water.renderOrder = 3;
      this.wet.push(water);
      this.object.add(water);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mat = streamMaterial(kit.shared, this.flow);
    this.owned.push(mat);
    const streams = new Mesh(g, mat);
    streams.renderOrder = 4;
    streams.frustumCulled = false;
    this.object.add(streams, kit.solid('stone', stones));
  }

  /** `k` 0 dry .. 1 running in all twelve runnels and pools. */
  run(k: number): void {
    this.flow.value = k;
    const full = Math.max(0, (k - 0.55) / 0.45);
    for (const w of this.wet) {
      w.visible = full > 0.01;
      w.scale.setScalar(0.25 + 0.75 * Math.sqrt(full));
    }
  }

  dispose(): void {
    for (const o of this.owned) o.dispose();
  }
}

/**
 * The she-camel: mesh generation, skinning, and the procedural rig.
 */
import { describe, expect, it } from 'vitest';
import { Group, MeshBasicMaterial, SkinnedMesh, Vector3 } from 'three';
import { surfaceNets } from '../src/world/camel/surfaceNets';
import { buildCamelGeometry, createSkeleton } from '../src/world/camel/camelModel';
import { CamelRig } from '../src/world/camel/CamelRig';
import { B, BONES, LEG_STARTS } from '../src/world/camel/camelShape';
import { CAMEL_ROUTE, CAMEL_STOPS, TROUGHS } from '../src/world/layout';

function rigFixture(cell = 0.04) {
  const info = buildCamelGeometry(cell);
  const { bones, skeleton } = createSkeleton();
  const group = new Group();
  group.rotation.order = 'YXZ';
  const mesh = new SkinnedMesh(info.geometry, new MeshBasicMaterial());
  mesh.add(bones[0]);
  mesh.updateMatrixWorld(true);
  mesh.bind(skeleton);
  group.add(mesh);
  const rig = new CamelRig(bones, group);
  return { info, bones, group, rig };
}

const flat = () => 0;
const input = (o: Partial<Parameters<CamelRig['update']>[0]> = {}) => ({
  dt: 1 / 60,
  time: 0,
  speed: 0,
  drink: 0,
  graze: 0,
  fall: 0,
  look: 0,
  reducedMotion: false,
  ...o,
});

describe('surface nets', () => {
  it('meshes a sphere with outward faces', () => {
    const r = 1;
    const m = surfaceNets({ min: [-1.5, -1.5, -1.5], size: [31, 31, 31], cell: 0.1 }, (x, y, z) => Math.hypot(x, y, z) - r);
    expect(m.positions.length / 3).toBeGreaterThan(500);
    const p = m.positions;
    let outward = 0;
    const tris = m.indices.length / 3;
    for (let t = 0; t < tris; t++) {
      const [a, b, c] = [m.indices[t * 3], m.indices[t * 3 + 1], m.indices[t * 3 + 2]];
      const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2];
      const ux = p[b * 3] - ax, uy = p[b * 3 + 1] - ay, uz = p[b * 3 + 2] - az;
      const vx = p[c * 3] - ax, vy = p[c * 3 + 1] - ay, vz = p[c * 3 + 2] - az;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (nx * ax + ny * ay + nz * az > 0) outward++;
    }
    expect(outward / tris).toBeGreaterThan(0.99);
    for (let i = 0; i < p.length; i += 3) expect(Math.abs(Math.hypot(p[i], p[i + 1], p[i + 2]) - r)).toBeLessThan(0.06);
  });
});

describe('she-camel model', () => {
  const { info } = rigFixture(0.04);

  it('has dromedary proportions', () => {
    const bb = info.geometry.boundingBox!;
    expect(bb.max.y).toBeGreaterThan(2.15);
    expect(bb.max.y).toBeLessThan(2.45);
    expect(bb.min.y).toBeLessThan(0.02);
    expect(bb.max.z - bb.min.z).toBeGreaterThan(3.0);
    expect(bb.max.x - bb.min.x).toBeLessThan(0.85);
  });

  it('is skinned with normalised weights to valid bones', () => {
    const w = info.geometry.getAttribute('skinWeight');
    const i = info.geometry.getAttribute('skinIndex');
    for (let v = 0; v < w.count; v++) {
      expect(Math.abs(w.getX(v) + w.getY(v) + w.getZ(v) + w.getW(v) - 1)).toBeLessThan(1e-3);
      expect(i.getX(v)).toBeLessThan(BONES.length);
    }
  });

  it('stays within a mobile-friendly triangle budget', () => {
    expect(info.triangleCount).toBeLessThan(60000);
    expect(buildCamelGeometry(0.024).triangleCount).toBeLessThan(60000);
  });
});

describe('she-camel rig', () => {
  it('keeps planted feet on the ground while walking', () => {
    const { bones, group, rig } = rigFixture();
    rig.reset(flat);
    const v = new Vector3();
    let steps = 0;
    rig.onFootfall = () => steps++;
    let maxStanceErr = 0;
    for (let f = 0; f < 600; f++) {
      const speed = f < 60 ? (1.2 * f) / 60 : f < 540 ? 1.2 : (1.2 * (600 - f)) / 60;
      group.position.z += speed / 60;
      rig.update(input({ time: f / 60, speed }), flat);
      group.updateMatrixWorld(true);
      LEG_STARTS.forEach((s, i) => {
        const leg = (rig as unknown as { legs: Array<{ stepping: boolean }> }).legs[i];
        if (leg.stepping) return;
        const fet = bones[s + 3].getWorldPosition(v);
        const foot = rig.feet[i];
        maxStanceErr = Math.max(maxStanceErr, Math.hypot(fet.x - foot.x, fet.y - (foot.y + 0.15), fet.z - (foot.z - 0.08)));
        expect(foot.y).toBeCloseTo(0, 6);
      });
    }
    expect(steps).toBeGreaterThan(12);
    expect(maxStanceErr).toBeLessThan(0.05);
    // Coming to rest, every foot returns near its home under the body.
    for (let f = 0; f < 120; f++) rig.update(input({ time: 10 + f / 60 }), flat);
    const homes = [[0.18, 0.6], [-0.18, 0.6], [0.17, -0.67], [-0.17, -0.67]];
    rig.feet.forEach((p, i) => {
      expect(Math.abs(p.x - homes[i][0])).toBeLessThan(0.15);
      expect(Math.abs(p.z - group.position.z - homes[i][1])).toBeLessThan(0.15);
    });
  });

  it('lowers her muzzle into the trough when she drinks there', () => {
    const { bones, group, rig } = rigFixture();
    const xz: [number, number] = [0, 0];
    group.rotation.y = CAMEL_ROUTE.at(CAMEL_STOPS.trough, xz);
    group.position.set(xz[0], 0, xz[1]);
    rig.reset(flat);
    for (let k = 0; k < 30; k++) rig.update(input({ drink: 1 }), flat);
    group.updateMatrixWorld(true);
    const head = bones[B.head].getWorldPosition(new Vector3());
    const t = TROUGHS[0];
    expect(head.y).toBeLessThan(1.2);
    expect(Math.abs(head.x - t.x)).toBeLessThan(t.length / 2 + 0.4);
    expect(Math.abs(head.z - t.z)).toBeLessThan(1.2);
  });

  it('sinks to the ground when she falls, without moving her feet away', () => {
    const { bones, group, rig } = rigFixture();
    rig.reset(flat);
    rig.update(input({ fall: 1 }), flat);
    group.updateMatrixWorld(true);
    const body = bones[B.body].getWorldPosition(new Vector3());
    expect(body.y).toBeLessThan(0.65);
    for (const s of LEG_STARTS) {
      const knee = bones[s + 2].getWorldPosition(new Vector3());
      expect(knee.y).toBeLessThan(0.25);
      expect(knee.y).toBeGreaterThan(-0.05);
    }
    expect(bones[B.head].getWorldPosition(new Vector3()).y).toBeLessThan(0.8);
  });
});

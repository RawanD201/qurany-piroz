/**
 * The well in a rocky wilderness: a stone-paved well head with a deep shaft
 * (water at the bottom), a simple wooden frame with a rope and pail for the
 * caravan's water-drawer (12:19), boulders, an acacia and the caravan track.
 * At the bottom of the well a soft light stands for the inspiration Joseph
 * received (12:15) — a symbol, not a depiction of light.
 */
import { BackSide, CylinderGeometry, Group, Mesh, MeshStandardMaterial, RingGeometry, Vector3 } from 'three';
import type { EnvState, FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { moving } from '../standing';
import { ACACIA, APPROACH, BOULDERS, TRACK, WELL, WELL_LAYOUT, wellGround } from './layout';
import { buildHorizon, buildTerrain, mixHex, terrainCell } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildAcacia, buildShrub, buildTuft, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { rockGeometry } from '../../kit/rocks';
import { createWaterMaterial } from '../../kit/water';
import { Glow } from '../../kit/effects';
import { Herd } from '../../creatures/quadruped';
import { distToPolyline } from '../../kit/ground';
import { pointOnPath } from '../../../narrative/blocking';
import type { PointLightSpec } from '../lights';

const CAMELS = 6;

export class WellStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0, fog: 1, shadowRadius: 42, shadowCenter: [2, 0, 5] };
  override readonly lights: PointLightSpec[] = [{ pos: new Vector3(0, -6.8, 0), color: 0xfff0d0, intensity: 0, distance: 9 }];
  private readonly g0: number;
  private readonly pail: Group;
  private readonly rope: Mesh;
  private readonly glow: Glow;
  private readonly camelProxy: Mesh;
  private readonly camels: Herd;
  private readonly tmp: [number, number, number] = [0, 0, 0];

  constructor(c: StageContext) {
    super('well', WELL_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = wellGround;
    const g0 = g(0, 0);
    this.g0 = g0;
    this.lights[0].pos.set(0, g0 - 6.6, 0);

    // The terrain is cut around the shaft; a stone apron (sized to the grid) covers the cut.
    const cell = terrainCell(340, 340, q.terrainSegments);
    const apron = Math.max(2.7, 1.0 + cell * 1.42 + 0.35);
    this.object.add(
      buildTerrain({
        ground: g,
        cx: 0, cz: 0, sx: 340, sz: 340,
        segments: q.terrainSegments,
        uniforms: U, quality: q, receiveShadow: true,
        hole: (x0, z0, x1, z1) => Math.hypot(Math.max(x0, Math.min(0, x1)), Math.max(z0, Math.min(0, z1))) < 1.0,
        color: (x, z, _h, slope, out) => {
          const n = worldNoise.fbm(x * 0.04 - 3, z * 0.04 + 1, 3);
          mixHex(0xb49a72, 0x9c8664, 0.5 + 0.5 * n, out);
          out.lerp(tint(0x8a7f70), smoothstep(0.2, 0.55, slope));
          const d = Math.min(distToPolyline(x, z, TRACK), distToPolyline(x, z, APPROACH));
          out.lerp(tint(0xc4ad84), (1 - smoothstep(0.5, 3, d)) * 0.5);
          out.multiplyScalar(0.92 + 0.14 * worldNoise.noise(x * 0.5, z * 0.5));
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 0, radius: 900, base: 25, height: 110, color: 0x8a7a68, seed: 4.7 }));

    const rockMat = createSurfaceMaterial({ uniforms: U, kind: 'rock', octaves: q.level === 'low' ? 2 : 3 });
    const stoneMat = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    this.owned.push(rockMat, stoneMat, woodMat);

    // Boulders and scattered stones.
    const rocks = new GeoBuilder();
    const rand = mulberry32(77);
    BOULDERS.forEach(([x, z, r, h], i) => {
      const rg = rockGeometry(i + 10, r, 2);
      rg.scale(1, h / r, 1);
      rg.translate(x, g(x, z) + h * 0.32, z);
      rocks.add(rg, tint(0x9a8e7c, 0.85 + rand() * 0.25));
    });
    for (let i = 0; i < Math.round(160 * q.density); i++) {
      const a = rand() * Math.PI * 2;
      const r = 4 + Math.sqrt(rand()) * 110;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (distToPolyline(x, z, TRACK) < 3 || distToPolyline(x, z, APPROACH) < 2) continue;
      const s = 0.12 + rand() * rand() * 1.1;
      const rg = rockGeometry(i + 200, s, 1);
      rg.translate(x, g(x, z) + s * 0.2, z);
      rocks.add(rg, tint(0x968a78, 0.8 + rand() * 0.3));
    }
    this.mesh(rocks.build()!, rockMat, { cast: true });

    // The well head: paving, a two-course stone ring, the shaft and the water.
    const paving = new RingGeometry(WELL.innerR, apron, 48, 6);
    paving.rotateX(-Math.PI / 2);
    const pp = paving.getAttribute('position');
    for (let i = 0; i < pp.count; i++) {
      const r = Math.hypot(pp.getX(i), pp.getZ(i));
      // Flat near the well head, following the ground (slightly above it) further out.
      const h = g(pp.getX(i), pp.getZ(i)) + 0.12;
      pp.setY(i, Math.max(g0 + 0.08 + (h - g0 - 0.08) * smoothstep(1.8, 2.8, r), h) - (r > apron - 0.3 ? 0.06 : 0));
    }
    paving.computeVertexNormals();
    const pav = new GeoBuilder().add(paving, tint(0xa59a86)).build()!;
    this.mesh(pav, stoneMat);
    const rim = new GeoBuilder();
    const n = 18;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < n; i++) {
        const a = ((i + k * 0.5) / n) * Math.PI * 2;
        const r = (WELL.innerR + WELL.outerR) / 2;
        const sg = rockGeometry(i * 3 + k * 50 + 900, 0.24, 1);
        sg.scale(1.25, 1.2, 0.9);
        sg.rotateY(-a);
        sg.translate(Math.cos(a) * r, g0 + 0.18 + k * 0.33, Math.sin(a) * r);
        rim.add(sg, tint(0x9a9080, 0.85 + rand() * 0.25));
      }
    }
    this.mesh(rim.build()!, rockMat, { cast: true });
    const shaft = new CylinderGeometry(WELL.innerR, WELL.innerR * 0.92, 8.6, 20, 8, true);
    shaft.translate(0, g0 + 0.5 - 4.3, 0);
    const shaftMat = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2, variant: 'shaft' });
    shaftMat.side = BackSide;
    this.owned.push(shaftMat);
    this.mesh(new GeoBuilder().add(shaft, tint(0x6a6256), false).build()!, shaftMat);
    const waterMat = createWaterMaterial(U, { deep: [0.02, 0.03, 0.03], scale: 3 });
    this.owned.push(waterMat);
    const water = new Mesh(new CylinderGeometry(WELL.innerR * 0.93, WELL.innerR * 0.93, 0.02, 20), waterMat);
    water.position.set(0, g0 + WELL.water, 0);
    this.object.add(water);
    const ledge = rockGeometry(4242, 0.32, 1);
    ledge.scale(1.4, 0.5, 1.1);
    ledge.translate(0.2, g0 - 7.7, -0.15);
    this.mesh(new GeoBuilder().add(ledge, tint(0x6a6256)).build()!, rockMat);

    // Water-drawer's frame: two posts and a crossbeam (an artistic choice).
    const frame = new GeoBuilder();
    for (const s of [-1, 1]) {
      frame.cylinder(s * 1.55, g0 + 1.25, -0.25, 0.07, 0.09, 2.5, 7, 0x5a4632, 0, 0, s * 0.06);
    }
    frame.cylinder(0, g0 + 2.45, -0.25, 0.07, 0.07, 3.4, 7, 0x5a4632, 0, 0, Math.PI / 2);
    frame.cylinder(0, g0 + 2.32, -0.25, 0.1, 0.1, 0.18, 10, 0x6b5238, 0, Math.PI / 2, 0);
    this.mesh(frame.build()!, woodMat, { cast: true });
    // Rope and pail (moved each frame).
    const ropeMat = new MeshStandardMaterial({ color: tint(0x8a7350), roughness: 1 });
    this.owned.push(ropeMat);
    this.rope = new Mesh(new CylinderGeometry(0.012, 0.012, 1, 5), ropeMat);
    this.object.add(this.rope);
    this.pail = moving(new Group());
    const pailGeo = new GeoBuilder();
    pailGeo.lathe(0, 0, 0, [[0.001, 0], [0.13, 0], [0.16, 0.26], [0.17, 0.28], [0.15, 0.28], [0.13, 0.03], [0.001, 0.03]], 12, 0x6b4a2e);
    pailGeo.cylinder(0, 0.34, 0, 0.01, 0.01, 0.34, 4, 0x4a3a28, 0, 0, Math.PI / 2);
    const pailMesh = new Mesh(pailGeo.build()!, woodMat);
    pailMesh.castShadow = q.shadows;
    this.pail.add(pailMesh);
    this.object.add(this.pail);

    // The light at the bottom (12:15), a symbol of inspiration.
    this.glow = new Glow(0.1, g0 - 7.0, -0.1, 2.4, 0xfff0d0);
    this.owned.push(this.glow);
    this.object.add(this.glow.mesh);

    // Vegetation.
    const treeMat = createPlantMaterial({ uniforms: U, stiffness: 0.004, key: 'tree' });
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low' });
    this.owned.push(treeMat, lowMat);
    const acacia = buildAcacia(11);
    this.owned.push(acacia);
    const acaciaPlaces: Placement[] = [{ x: ACACIA.x, y: g(ACACIA.x, ACACIA.z) - 0.05, z: ACACIA.z, yaw: 0.6, s: 0.9 }];
    for (let i = 0; i < Math.round(9 * q.density); i++) {
      const a = rand() * Math.PI * 2;
      const r = 40 + rand() * 100;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      acaciaPlaces.push({ x, y: g(x, z) - 0.05, z, yaw: rand() * 6, s: 0.6 + rand() * 0.5 });
    }
    this.object.add(plantSet(acacia, treeMat, acaciaPlaces, q.shadows));
    const shrub = buildShrub(21, [0x8a8a5c, 0x7d7450, 0x9a8f68]);
    const tuft = buildTuft(23, 0.35, 0xa29a68);
    this.owned.push(shrub, tuft);
    const shrubs: Placement[] = [];
    const tufts: Placement[] = [];
    for (let i = 0; i < Math.round(220 * q.density); i++) {
      const a = rand() * Math.PI * 2;
      const r = 3.5 + Math.sqrt(rand()) * 100;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (distToPolyline(x, z, TRACK) < 2 || distToPolyline(x, z, APPROACH) < 1.5) continue;
      (i % 3 ? tufts : shrubs).push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.5 + rand() * 0.8 });
    }
    this.object.add(plantSet(shrub, lowMat, shrubs, false));
    this.object.add(plantSet(tuft, lowMat, tufts, false));

    // The caravan's camels.
    this.camels = new Herd({ species: 'camelLoaded', count: CAMELS, cell: q.creatureCell, uniforms: U, shadows: q.shadows });
    this.owned.push(this.camels);
    this.object.add(this.camels.mesh);
    this.standing.herds.push(this.camels);

    // Inspectables.
    this.inspectable('the-well', [this.proxy(0, g0 + 0.6, 0, 1.6)], new Vector3(0, g0 + 3.2, 0), 40);
    const b = BOULDERS[2];
    this.inspectable('wilderness', [this.proxy(b[0], g(b[0], b[1]) + 1, b[1], b[2] * 1.1)], new Vector3(b[0], g(b[0], b[1]) + b[3] + 1.2, b[1]), 60);
    const camelProxy = this.proxy(0, 1.5, 0, [3, 3, 14]);
    this.camelProxy = camelProxy;
    this.inspectable('caravan', [camelProxy], (out, env) => {
      if (env.wellCaravan < 0.5) return false;
      out.copy(camelProxy.position);
      out.y += 2.4;
      return true;
    }, 50, (env) => env.wellCaravan > 0.5);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const g0 = this.g0;
    // Rope and pail: hangs from the crossbeam's pulley down into the shaft.
    const top = g0 + 2.3;
    const bottomY = g0 + WELL.water + 0.05;
    const p = clamp01(env.pail);
    const pailY = env.pail > 0.001 || env.wellCaravan > 0.2 ? top - 0.9 - (top - 0.9 - bottomY) * p : top - 0.9;
    this.pail.position.set(0, pailY, 0);
    this.pail.visible = env.wellCaravan > 0.2 || p > 0.001;
    const len = Math.max(0.05, top - (pailY + 0.34));
    this.rope.scale.set(1, len, 1);
    this.rope.position.set(0, top - len / 2, -0.0);
    this.rope.visible = this.pail.visible;

    this.glow.level = env.wellLight * (0.75 + 0.15 * Math.sin(ctx.time * 1.3));
    this.lights[0].intensity = env.wellLight * 3.5;

    this.placeHerds(env, ctx.time);
    this.camels.commit();
    pointOnPath(TRACK, Math.max(0, 0.12 + 0.3 * smoothstep(0, 1, env.wellCaravan) - 0.045), this.tmp);
    this.camelProxy.position.set(this.tmp[0], wellGround(this.tmp[0], this.tmp[1]) + 1.5, this.tmp[1] + 0.6);
    this.camelProxy.rotation.y = this.tmp[2];
  }

  /** Camels arrive along the track and stand near the well. */
  protected override placeHerds(env: Readonly<EnvState>, t: number): void {
    for (let i = 0; i < CAMELS; i++) {
      const lead = 0.12 + 0.3 * smoothstep(0, 1, env.wellCaravan);
      const f = Math.max(0, lead - i * 0.018);
      pointOnPath(TRACK, f, this.tmp);
      const under = env.wellCaravan > 0.02 && env.wellCaravan < 0.98;
      this.camels.set(i, this.tmp[0], wellGround(this.tmp[0], this.tmp[1]), this.tmp[1] + (i % 2) * 1.2, this.tmp[2], 1, t * 3.2 + i * 0.7, under ? 0.8 : 0, env.wellCaravan > 0.01 ? 1 : 0, under ? 0 : 0.2 + 0.25 * Math.sin(t * 0.4 + i));
    }
    this.camels.mesh.visible = env.wellCaravan > 0.01;
  }
}

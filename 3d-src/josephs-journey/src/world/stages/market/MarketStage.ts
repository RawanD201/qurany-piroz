/**
 * The town gates and the grain distribution court (reconstruction): a town
 * wall with three gates ("go in by different gates", 12:67), a court with a
 * colonnade and a raised seat, measures, heaps and sacks of grain, houses
 * inside the walls, and outside the camel ground where the brothers load their
 * saddlebags — and where the king's cup is found in the youngest brother's bag
 * (12:70-76).
 */
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { EnvState, FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { DEPART, HEAPS, MARKET_LAYOUT, TOWN, marketGround } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildPalm, buildShrub, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { Glow } from '../../kit/effects';
import { Herd } from '../../creatures/quadruped';
import { cupGeometry, cushion, grainHeap, jar, measureVessel, rug, sack, saddlebags } from '../../kit/props';
import { flatRoof, papyrusColumn, steps, wallWithOpenings } from '../../kit/architecture';
import { pointOnPath } from '../../../narrative/blocking';
import { distToPolyline } from '../../kit/ground';

const MUD = 0xcbb48c;
const CAMELS = 8;

export class MarketStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0, fog: 0.6, shadowRadius: 46, shadowCenter: [0, 0, 12] };
  private readonly camels: Herd;
  private readonly cup: Group;
  private readonly cupGlow: Glow;
  private readonly bagsPos = new Vector3();
  private readonly measureGrain: Mesh;
  private readonly tmp: [number, number, number] = [0, 0, 0];

  constructor(c: StageContext) {
    super('market', MARKET_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = marketGround;
    const W = TOWN;

    this.object.add(
      buildTerrain({
        ground: g,
        cx: 0, cz: 30, sx: 360, sz: 300,
        segments: q.terrainSegments,
        uniforms: U, quality: q, receiveShadow: true,
        color: (x, z, _h, slope, out) => {
          const n = worldNoise.fbm(x * 0.03, z * 0.03, 3);
          if (z < W.wallZ) return mixHex(0xc4ad86, 0xb49c76, 0.5 + 0.5 * worldNoise.noise(x * 0.3, z * 0.3), out);
          mixHex(0xc8ae82, 0xb09468, 0.5 + 0.5 * n, out);
          out.lerp(tint(0x9a8a6a), smoothstep(0.25, 0.6, slope));
          out.lerp(tint(0xd2bb90), (1 - smoothstep(1.5, 4, distToPolyline(x, z, DEPART))) * 0.5);
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 30, radius: 950, base: 14, height: 80, color: 0xa08c70, seed: 2.9 }));

    const plaster = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    const stone = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    this.owned.push(plaster, stone, woodMat, clothMat);

    // The town wall with three gates, towers and a parapet.
    const walls = new GeoBuilder();
    wallWithOpenings(
      walls, W.wallX0, W.wallZ, W.wallX1, W.wallZ, 0, W.wallH, W.wallT, MUD,
      W.gates.map((x) => ({ at: x - W.wallX0, w: W.gateW, h: 4.4 })),
    );
    for (const x of W.gates) {
      for (const s of [-1, 1]) {
        const tx = x + s * (W.gateW / 2 + 1.6);
        walls.box(tx, (W.wallH + 2) / 2, W.wallZ + 0.4, 3.2, W.wallH + 2, W.wallT + 1.4, 0, tint(MUD, 1.04));
        walls.box(tx, W.wallH + 2.15, W.wallZ + 0.4, 3.5, 0.3, W.wallT + 1.7, 0, tint(MUD, 0.92));
      }
    }
    for (let x = W.wallX0 + 1; x < W.wallX1; x += 2.2) {
      if (W.gates.some((gx) => Math.abs(x - gx) < W.gateW / 2 + 3.4)) continue;
      walls.box(x, W.wallH + 0.4, W.wallZ, 1.1, 0.8, W.wallT * 0.6, 0, tint(MUD, 0.97));
    }
    // The distribution court: side and back walls (open toward the streets).
    const Cr = W.court;
    wallWithOpenings(walls, Cr.x0, Cr.z0, Cr.x1, Cr.z0, 0, 4.6, 0.7, MUD, [{ at: -Cr.x0 - 6, w: 1.6, h: 2.3 }, { at: -Cr.x0 + 6, w: 1.6, h: 2.3 }, { at: -Cr.x0, w: 1.8, h: 2.5 }]);
    wallWithOpenings(walls, Cr.x0, Cr.z0, Cr.x0, Cr.z1, 0, 4.6, 0.7, MUD, [{ at: 6 - Cr.z0, w: 4, h: 3.2 }]);
    wallWithOpenings(walls, Cr.x1, Cr.z0, Cr.x1, Cr.z1, 0, 4.6, 0.7, MUD, [{ at: 6 - Cr.z0, w: 4, h: 3.2 }]);
    // The colonnade's roof along the back of the court.
    flatRoof(walls, Cr.x0 + 0.4, Cr.x1 - 0.4, Cr.z0 + 0.4, W.colonnadeZ + 1.6, 4.4, MUD, 0.3);
    // Houses inside the walls.
    const rand = mulberry32(23);
    for (let i = 0; i < 30; i++) {
      const x = (rand() < 0.5 ? -1 : 1) * (20 + rand() * 46);
      const z = -40 + rand() * 58;
      const w = 5 + rand() * 6;
      const d = 5 + rand() * 6;
      const h = 3 + rand() * 3.5;
      walls.box(x, h / 2, z, w, h, d, 0, tint(MUD, 0.86 + rand() * 0.2));
      flatRoof(walls, x - w / 2, x + w / 2, z - d / 2, z + d / 2, h, tint(MUD, 0.92).getHex(), 0.35);
    }
    this.mesh(walls.build()!, plaster, { cast: true });

    // Colonnade columns, the raised seat and its steps.
    const st = new GeoBuilder();
    for (const x of [-14, -10, -6, 6, 10, 14]) papyrusColumn(st, x, 0, W.colonnadeZ, 4.2, 0.32, 0xd9c8a4, 0x9a3a2a);
    const S = W.seat;
    st.box(S.x, S.h / 2, S.z, S.w, S.h, S.d, 0, 0xc2ad86);
    steps(st, S.x, 0, S.z + S.d / 2, 2.6, 3, S.h / 4, 0.3, Math.PI, 0xb9a47e);
    st.box(0, 0.02, -2, 20, 0.04, 22, 0, 0xb9a47e);
    this.mesh(st.build()!, stone, { cast: true, receive: true });

    // Seat, rugs, awnings, measures, heaps, sacks.
    const wood = new GeoBuilder();
    const cloth = new GeoBuilder();
    wood.box(S.x, S.h + 0.24, S.z - 0.4, 1.0, 0.48, 0.8, 0, 0x8a6a3a);
    // A low back, so the seated figure stays visible from behind.
    wood.box(S.x, S.h + 0.62, S.z - 0.78, 1.0, 0.36, 0.1, 0, 0x8a6a3a);
    cushion(cloth, S.x, S.h + 0.48, S.z - 0.4, 0, 0x2f5a78, 1.1);
    rug(cloth, S.x, S.h, S.z, S.w - 0.4, S.d - 0.4, 0, 0x7a2e24, 0xb8923e);
    measureVessel(wood, 4.6, 0, -2.6, 1.2);
    measureVessel(wood, 5.6, 0, -3.4, 0.9);
    for (const [x, z, r, h] of HEAPS) grainHeap(cloth, x, 0, z, r, h);
    for (let i = 0; i < 22; i++) sack(cloth, -14 + (i % 6) * 0.9, 0, -11 + Math.floor(i / 6) * 0.9, i, 1);
    for (let i = 0; i < 18; i++) sack(cloth, 9 + (i % 6) * 0.9, 0, 9 + Math.floor(i / 6) * 0.9, i * 0.5, 0.95);
    // Awnings over the heaps.
    for (const [x, z] of [[-11, -6], [11, -6.5]] as const) {
      for (const [lx, lz] of [[-2.8, -2.4], [2.8, -2.4], [-2.8, 2.4], [2.8, 2.4]] as const) wood.cylinder(x + lx, 1.6, z + lz, 0.06, 0.07, 3.2, 6, 0x6b5238);
      cloth.box(x, 3.2, z, 6.2, 0.05, 5.4, 0, 0xd9cdb0, 0.06, 0);
    }
    const pots = new GeoBuilder();
    for (let i = 0; i < 6; i++) jar(pots, -4 + i * 0.6, 0, -12.6, 1, i % 2 ? 0x9a5a38 : 0xb06a42);
    this.mesh(wood.build()!, woodMat, { cast: true });
    this.mesh(cloth.build()!, clothMat, { cast: true });
    this.mesh(pots.build()!, plaster, { cast: true });
    // Grain heaped in the measure while it is in use.
    const mg = new GeoBuilder();
    grainHeap(mg, 4.6, 0.36, -2.6, 0.32, 0.18);
    this.measureGrain = this.mesh(mg.build()!, clothMat);

    // Outside: the camels, saddlebags and the cup.
    this.camels = new Herd({ species: 'camelLoaded', count: CAMELS, cell: q.creatureCell, uniforms: U, shadows: q.shadows });
    this.owned.push(this.camels);
    this.object.add(this.camels.mesh);
    this.standing.herds.push(this.camels);
    const bags = MARKET_LAYOUT.marks.bags;
    // The first bag, beside whoever stands there.
    this.bagsPos.set(bags.x + 0.6, g(bags.x, bags.z), bags.z);
    const bagB = new GeoBuilder();
    for (let i = 0; i < 6; i++) saddlebags(bagB, bags.x - i * 1.4 + 0.6, g(bags.x - i * 1.4, bags.z + i * 0.6), bags.z + i * 0.6, bags.yaw, [0x7a3e2a, 0x6a4a2e, 0x5a4632][i % 3]);
    this.mesh(bagB.build()!, clothMat, { cast: true });
    const gold = new MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.9, roughness: 0.25, emissive: 0x3a2a08 });
    this.owned.push(gold);
    this.cup = new Group();
    const cupMesh = new Mesh(cupGeometry(), gold);
    cupMesh.scale.setScalar(1.6);
    this.cup.add(cupMesh);
    this.object.add(this.cup);
    this.cupGlow = new Glow(0, 0, 0, 0.9, 0xffe0a0);
    this.owned.push(this.cupGlow);
    this.object.add(this.cupGlow.mesh);

    // Palms and shrubs outside the walls.
    const palmMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'palm', doubleSide: true });
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low' });
    const palm = buildPalm(81, 8.5);
    const shrub = buildShrub(83);
    this.owned.push(palmMat, lowMat, palm, shrub);
    const palms: Placement[] = [];
    const shrubs: Placement[] = [];
    for (let i = 0; i < Math.round(70 * q.density); i++) {
      const x = -150 + rand() * 300;
      const z = W.wallZ + 14 + rand() * 120;
      if (Math.abs(x - z * -0.45) < 8 && z < 90) continue;
      (i % 3 ? shrubs : palms).push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.7 + rand() * 0.5 });
    }
    this.object.add(plantSet(palm, palmMat, palms, q.shadows));
    this.object.add(plantSet(shrub, lowMat, shrubs, false));

    // Inspectables.
    this.inspectable('measure', [this.proxy(5, 0.4, -3, 1.2)], new Vector3(5, 1.8, -3), 30);
    this.inspectable('gates', W.gates.map((x) => this.proxy(x, 2.4, W.wallZ, [W.gateW + 1, 4.8, W.wallT + 1])), new Vector3(0, 6.2, W.wallZ + 2), 120);
    this.inspectable('saddlebags', [this.proxy(bags.x - 3, 0.5, bags.z + 1.5, [9, 1.2, 4])], new Vector3(bags.x - 3, 2.2, bags.z + 1.5), 40);
    const cupProxy = this.proxy(bags.x, this.bagsPos.y + 1.2, bags.z, 0.5);
    this.inspectable('cup', [cupProxy], (out) => {
      out.copy(this.cup.position);
      out.y += 0.8;
      cupProxy.position.copy(this.cup.position);
      cupProxy.updateMatrixWorld();
      return true;
    }, 30);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    this.placeHerds(env, t);
    this.camels.commit();
    this.measureGrain.visible = env.measure > 0.5;
    // The cup: hidden in the bag (0.5), then lifted out and shown (1).
    const shown = smoothstep(0.75, 1, env.cup);
    this.cup.visible = shown > 0.01;
    const lift = shown * 0.7 + (ctx.reducedMotion ? 0 : Math.sin(t * 1.6) * 0.02 * shown);
    this.cup.position.set(this.bagsPos.x, this.bagsPos.y + 0.35 + lift, this.bagsPos.z);
    this.cup.rotation.y = t * 0.4;
    this.cupGlow.mesh.position.set(this.cup.position.x, this.cup.position.y + 0.15, this.cup.position.z);
    this.cupGlow.level = clamp01(shown) * 0.35;
  }

  protected override placeHerds(env: Readonly<EnvState>, t: number): void {
    const g = marketGround;
    // Camels kneel-less resting in a line on the camel ground, ready to depart.
    const vis = env.marketCamels;
    for (let i = 0; i < CAMELS; i++) {
      pointOnPath(DEPART, 0.06 + i * 0.045, this.tmp);
      const x = this.tmp[0] + 2.4;
      const z = this.tmp[1] + 1.2;
      this.camels.set(i, x, g(x, z), z, this.tmp[2] + Math.PI * 0.5 + Math.sin(i * 1.7) * 0.25, 1, t + i, 0, vis, 0.2 + 0.2 * Math.sin(t * 0.3 + i));
    }
    this.camels.mesh.visible = vis > 0.02;
  }
}

/**
 * The road to Egypt (reconstruction): gravel plains and dunes crossed by a
 * caravan in a time-lapse of days and nights, ending at a green river valley
 * with palms, fields, reeds and a small riverside market where he is sold for
 * "a number of silver coins" (12:20).
 */
import { Mesh, PlaneGeometry, Vector3 } from 'three';
import type { EnvState, FrameContext, StageLighting } from '../../../core/types';
import { mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { RIVER, ROAD, ROAD_LAYOUT, STALLS, VALLEY_EDGE, roadGround } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildPalm, buildReeds, buildShrub, buildTuft, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { createWaterMaterial } from '../../kit/water';
import { Herd } from '../../creatures/quadruped';
import { basket, coins, jar, rug, sack } from '../../kit/props';
import { rockGeometry } from '../../kit/rocks';
import { distToPolyline } from '../../kit/ground';
import { pathLengthOf, pointOnPath } from '../../../narrative/blocking';

const CAMELS = 7;
/** From one camel to the next (m). */
const SPACING = 5.2;

export class RoadStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0, fog: 0.6, shadowRadius: 60, shadowCenter: [0, 0, 0] };
  override readonly followShadows = true;
  private readonly camels: Herd;
  private readonly coins: Mesh;
  private readonly caravanProxy: Mesh;
  private readonly tmp: [number, number, number] = [0, 0, 0];
  private readonly roadLen = pathLengthOf(ROAD_LAYOUT, 'road');

  constructor(c: StageContext) {
    super('road', ROAD_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = roadGround;
    this.object.add(
      buildTerrain({
        ground: g,
        cx: 30, cz: 10, sx: 720, sz: 420,
        segments: Math.round(q.terrainSegments * 1.4),
        uniforms: U, quality: q, receiveShadow: true,
        color: (x, z, h, slope, out) => {
          const n = worldNoise.fbm(x * 0.01, z * 0.01 + 5, 3);
          mixHex(0xd2b183, 0xc39c6c, 0.5 + 0.5 * n, out);
          out.lerp(tint(0xa88a68), smoothstep(0.25, 0.6, slope));
          // Gravel plain with darker desert pavement.
          out.lerp(tint(0x9a8264), smoothstep(0.55, 0.8, worldNoise.noise(x * 0.004 + 3, z * 0.004)) * 0.35);
          // The valley: fields and green banks.
          const valley = smoothstep(VALLEY_EDGE - 6, VALLEY_EDGE + 12, x);
          const field = 0.5 + 0.5 * Math.sin(z * 0.11) * Math.sin(x * 0.07);
          const green = mixHex(0x5f7a3a, 0x7d8f44, field, tmpC);
          out.lerp(green, valley * (1 - smoothstep(RIVER.halfWidth - 6, RIVER.halfWidth - 1, Math.abs(x - RIVER.x))));
          const d = distToPolyline(x, z, ROAD);
          out.lerp(tint(0xe0c597), (1 - smoothstep(1, 4, d)) * 0.45 * (1 - valley * 0.5));
          out.multiplyScalar(0.94 + 0.1 * worldNoise.noise(x * 0.3, z * 0.3) + h * 0.0006);
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 30, cz: 0, radius: 1100, base: 30, height: 140, color: 0xa08a6e, seed: 7.3 }));

    // The river.
    const waterMat = createWaterMaterial(U, { deep: [0.05, 0.1, 0.09], flow: [0, -0.06], scale: 0.4 });
    this.owned.push(waterMat);
    const river = new Mesh(new PlaneGeometry(RIVER.halfWidth * 2 - 2, 700, 1, 1), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(RIVER.x, -1.9, 0);
    this.object.add(river);

    const rand = mulberry32(5);
    // Rocks scattered on the plain.
    const rockMat = createSurfaceMaterial({ uniforms: U, kind: 'rock', octaves: 2 });
    this.owned.push(rockMat);
    const rocks = new GeoBuilder();
    for (let i = 0; i < Math.round(140 * q.density); i++) {
      const x = -280 + rand() * (VALLEY_EDGE + 250);
      const z = -140 + rand() * 280;
      if (distToPolyline(x, z, ROAD) < 4) continue;
      const s = 0.2 + rand() * rand() * 1.6;
      const rg = rockGeometry(i + 31, s, 1);
      rg.translate(x, g(x, z) + s * 0.2, z);
      rocks.add(rg, tint(0x9c8468, 0.85 + rand() * 0.25));
    }
    this.mesh(rocks.build()!, rockMat, { cast: true });

    // Palms, reeds, shrubs.
    const treeMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'tree', doubleSide: true });
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low' });
    const reedMat = createPlantMaterial({ uniforms: U, stiffness: 0.05, key: 'reed' });
    this.owned.push(treeMat, lowMat, reedMat);
    const palm = buildPalm(9);
    const reeds = buildReeds(3);
    const shrub = buildShrub(13, [0x8f8a5c, 0x7d7a50, 0xa09468]);
    const tuft = buildTuft(17, 0.35, 0xb0a46e);
    this.owned.push(palm, reeds, shrub, tuft);
    const palms: Placement[] = [];
    const reedPl: Placement[] = [];
    for (let i = 0; i < Math.round(170 * q.density); i++) {
      const x = VALLEY_EDGE + 4 + rand() * (RIVER.x - RIVER.halfWidth - VALLEY_EDGE - 4);
      const z = -200 + rand() * 400;
      if (Math.hypot(x - 284, z - 20) < 18 || distToPolyline(x, z, ROAD) < 4) continue;
      palms.push({ x, y: g(x, z) - 0.1, z, yaw: rand() * 6, s: 0.75 + rand() * 0.45 });
    }
    for (let i = 0; i < Math.round(220 * q.density); i++) {
      const side = rand() < 0.5 ? -1 : 1;
      const x = RIVER.x + side * (RIVER.halfWidth - 3 + rand() * 5);
      const z = -250 + rand() * 500;
      reedPl.push({ x, y: g(x, z) - 0.2, z, yaw: rand() * 6, s: 0.7 + rand() * 0.6 });
    }
    this.object.add(plantSet(palm, treeMat, palms, q.shadows));
    this.object.add(plantSet(reeds, reedMat, reedPl, false));
    const shrubs: Placement[] = [];
    const tufts: Placement[] = [];
    for (let i = 0; i < Math.round(300 * q.density); i++) {
      const x = -280 + rand() * (VALLEY_EDGE + 270);
      const z = -150 + rand() * 300;
      if (distToPolyline(x, z, ROAD) < 3) continue;
      (i % 3 ? tufts : shrubs).push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.5 + rand() * 0.8 });
    }
    this.object.add(plantSet(shrub, lowMat, shrubs, false));
    this.object.add(plantSet(tuft, lowMat, tufts, false));

    // Market stalls: awnings on poles with goods.
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    const clayMat = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    this.owned.push(woodMat, clothMat, clayMat);
    const wood = new GeoBuilder();
    const cloth = new GeoBuilder();
    const clay = new GeoBuilder();
    const awnings = [0xc9b48a, 0xa8573a, 0xd9cdb0, 0x6a7a8a, 0xb89a5a];
    STALLS.forEach(([x, z, yaw], i) => {
      const y = g(x, z);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      for (const [lx, lz] of [[-1.6, -1.1], [1.6, -1.1], [-1.6, 1.1], [1.6, 1.1]] as const) {
        wood.cylinder(x + lx * c + lz * s, y + 1.1, z - lx * s + lz * c, 0.05, 0.06, 2.2 + (lz > 0 ? 0.2 : 0), 6, 0x6b5238);
      }
      cloth.box(x, y + 2.3, z, 3.6, 0.04, 2.7, yaw, awnings[i % awnings.length], 0.12, 0);
      rug(cloth, x, y, z, 2.6, 1.8, yaw, [0x7a2e24, 0x2e4a5a, 0x8a6a2e][i % 3]);
      for (let k = 0; k < 4; k++) {
        const ox = (k - 1.5) * 0.6;
        jar(clay, x + ox * c, y + 0.02, z - ox * s, 0.7 + (k % 2) * 0.3, k % 2 ? 0x9a5a38 : 0xb06a42);
      }
      basket(clay, x + 0.9 * s, y, z + 0.9 * c, 0.3, [0xc9a85e, 0x8a3a2a, 0x6a8a3a][i % 3]);
      sack(cloth, x - 1.2 * c + 0.6 * s, y, z + 1.2 * s + 0.6 * c, yaw, 0.9);
    });
    this.mesh(wood.build()!, woodMat, { cast: true });
    this.mesh(cloth.build()!, clothMat, { cast: true });
    this.mesh(clay.build()!, clayMat, { cast: true });

    // The coins of the sale (12:20).
    const coinB = new GeoBuilder();
    const bm = ROAD_LAYOUT.marks.buyer;
    const cx = (bm.x + ROAD_LAYOUT.marks.sale.x) / 2 + 0.2;
    const cz = (bm.z + ROAD_LAYOUT.marks.sale.z) / 2 + 0.7;
    rug(coinB, cx, g(cx, cz), cz, 0.9, 0.7, 0.3, 0x4a3a5a);
    coins(coinB, cx, g(cx, cz) + 0.03, cz);
    const coinMat = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 1, roughness: 0.4, variant: 'coin' });
    coinMat.metalness = 0.6;
    this.owned.push(coinMat);
    this.coins = this.mesh(coinB.build()!, coinMat);

    // The caravan.
    this.camels = new Herd({ species: 'camelLoaded', count: CAMELS, cell: q.creatureCell, uniforms: U, shadows: q.shadows });
    this.owned.push(this.camels);
    this.object.add(this.camels.mesh);
    this.standing.herds.push(this.camels);

    // Inspectables.
    this.caravanProxy = this.proxy(0, 1.5, 0, [3, 3, 18]);
    this.inspectable('caravan', [this.caravanProxy], (out) => {
      out.copy(this.caravanProxy.position);
      out.y += 2.5;
      return true;
    }, 80);
    this.inspectable('coins', [this.proxy(cx, g(cx, cz) + 0.2, cz, 0.7)], new Vector3(cx, g(cx, cz) + 1.0, cz), 25);
    this.inspectable('nile', [this.proxy(RIVER.x, 0, 20, [RIVER.halfWidth * 2, 2, 200])], new Vector3(RIVER.x - 10, 3, 24), 200);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    this.placeHerds(env, t);
    this.camels.commit();
    pointOnPath(ROAD, Math.max(0, env.travel - (3 * SPACING) / this.roadLen), this.tmp);
    this.caravanProxy.position.set(this.tmp[0], roadGround(this.tmp[0], this.tmp[1]) + 1.5, this.tmp[1]);
    this.caravanProxy.rotation.y = this.tmp[2];
    this.caravanProxy.updateMatrixWorld();
    this.coins.visible = env.coins > 0.5;
  }

  protected override placeHerds(env: Readonly<EnvState>, t: number): void {
    // In free exploration (env.travel ~ end) the camels rest near the market.
    const under = env.travel > 0.005 && env.travel < 0.93;
    const [[ax, az], [bx, bz]] = ROAD;
    const first = Math.hypot(bx - ax, bz - az);
    for (let i = 0; i < CAMELS; i++) {
      const f = env.travel - (i * SPACING) / this.roadLen;
      pointOnPath(ROAD, Math.max(0, f), this.tmp);
      // Those who have not come to the road yet are still on their way to it.
      const before = Math.min(0, f) * this.roadLen;
      const side = (i % 2 ? 1 : -1) * 0.8;
      const x = this.tmp[0] + ((bx - ax) / first) * before + Math.cos(this.tmp[2]) * side;
      const z = this.tmp[1] + ((bz - az) / first) * before - Math.sin(this.tmp[2]) * side;
      this.camels.set(i, x, roadGround(x, z), z, this.tmp[2], 1, t * 3.2 + i * 0.9, under ? 0.85 : 0, 1, under ? 0 : 0.25 + 0.2 * Math.sin(t * 0.3 + i));
    }
  }
}

const tmpC = tint(0xffffff);

/**
 * Fields and storehouses (reconstruction): irrigated plots in a river valley
 * whose grain grows, ripens and is harvested through the years of plenty and
 * withers in the hard years (12:47-48); a walled yard of domed granaries that
 * fill and then empty; heaps and sacks of grain; the gate where grain is
 * measured out to those who come for it.
 */
import { BufferAttribute, Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import type { FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { CANAL_Z, GRANARIES, PLOTS, PLATFORM, STORE_LAYOUT, YARD, storeLand } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildGrain, buildPalm, buildReeds, createGrainMaterial, createPlantMaterial, plantSet, type GrainUniforms, type Placement } from '../../kit/plants';
import { createWaterMaterial } from '../../kit/water';
import { Birds } from '../../kit/birds';
import { grainHeap, jar, measureVessel, rug, sack, sheaf } from '../../kit/props';
import { wallWithOpenings } from '../../kit/architecture';

/** Plots with individual stalks near the yard; the others use a crop canopy. */
const NEAR_PLOTS = [1, 2];

export class StorehousesStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0, fog: 0.7, shadowRadius: 48, shadowCenter: [0, 0, 8] };
  private readonly grain: GrainUniforms;
  private readonly heaps: Group;
  private readonly sheaves: Group;
  private readonly birds: Birds;
  private readonly birdSeeds: number[] = [];

  constructor(c: StageContext) {
    super('storehouses', STORE_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = storeLand;
    const inPlot = (x: number, z: number) => PLOTS.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);

    this.object.add(
      buildTerrain({
        ground: g,
        cx: 0, cz: 40, sx: 420, sz: 360,
        segments: q.terrainSegments,
        uniforms: U, quality: q, receiveShadow: true,
        color: (x, z, _h, slope, out) => {
          const n = worldNoise.fbm(x * 0.03, z * 0.03, 3);
          if (inPlot(x, z)) return mixHex(0x5a4632, 0x4a3a2a, 0.5 + 0.5 * n, out);
          const desert = smoothstep(-10, -60, z);
          mixHex(0x8a8a50, 0x76804a, 0.5 + 0.5 * n, out);
          out.lerp(tint(0xc8ad80), desert);
          out.lerp(tint(0xa08a68), smoothstep(0.3, 0.7, slope));
          if (x > YARD.x0 - 2 && x < YARD.x1 + 2 && z > YARD.z0 - 2 && z < YARD.z1 + 2) out.copy(tint(0xbfa983));
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 40, radius: 1000, base: 15, height: 90, color: 0xa08c70, seed: 8.4, gap: { angle: Math.PI / 2, width: 0.9 } }));

    // Canal and the river beyond the fields.
    const waterMat = createWaterMaterial(U, { deep: [0.05, 0.1, 0.09], flow: [0.05, 0], scale: 0.8 });
    this.owned.push(waterMat);
    const canal = new Mesh(new PlaneGeometry(800, 3), waterMat);
    canal.rotation.x = -Math.PI / 2;
    canal.position.set(0, -0.75, CANAL_Z);
    this.object.add(canal);
    const river = new Mesh(new PlaneGeometry(900, 60), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -0.6, 160);
    this.object.add(river);

    // Grain: stalks in the near plots, a canopy elsewhere — all driven by one material.
    const { mat: grainMat, u } = createGrainMaterial(U);
    this.grain = u;
    this.owned.push(grainMat);
    const clump = buildGrain(5, q.level === 'low' ? 5 : 7, 1.0);
    this.owned.push(clump);
    const rand = mulberry32(12);
    const places: Placement[] = [];
    const spacing = q.level === 'high' ? 1.25 : q.level === 'medium' ? 1.45 : 1.75;
    for (const k of NEAR_PLOTS) {
      const [x0, x1, z0, z1] = PLOTS[k];
      for (let x = x0 + 1; x < x1 - 0.5; x += spacing) {
        for (let z = z0 + 1; z < z1 - 0.5; z += spacing) {
          const px = x + (rand() - 0.5) * spacing * 0.7;
          const pz = z + (rand() - 0.5) * spacing * 0.7;
          places.push({ x: px, y: g(px, pz), z: pz, yaw: rand() * 6, s: 0.85 + rand() * 0.35 });
        }
      }
    }
    this.object.add(plantSet(clump, grainMat, places, false));
    // A crop canopy over every plot (beneath the stalks in the near plots) reads as a field from afar.
    PLOTS.forEach(([x0, x1, z0, z1], k) => {
      const near = NEAR_PLOTS.includes(k);
      const geo = new PlaneGeometry(x1 - x0 - 1.5, z1 - z0 - 1.5, 12, 12);
      geo.rotateX(-Math.PI / 2);
      const p = geo.getAttribute('position');
      const n = p.count;
      const col = new Float32Array(n * 3);
      const ear = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (x0 + x1) / 2 + p.getX(i);
        const z = (z0 + z1) / 2 + p.getZ(i);
        p.setXYZ(i, x, (near ? 0.62 : 0.85) + worldNoise.noise(x * 0.6, z * 0.6) * 0.12, z);
        col[i * 3] = 1;
        col[i * 3 + 1] = 1;
        col[i * 3 + 2] = 1;
        ear[i] = 0.6;
      }
      geo.setAttribute('color', new BufferAttribute(col, 3));
      geo.setAttribute('aEar', new BufferAttribute(ear, 1));
      geo.computeVertexNormals();
      const m = new Mesh(geo, grainMat);
      m.name = 'grain';
      m.position.y = g((x0 + x1) / 2, (z0 + z1) / 2) - 0.02;
      m.receiveShadow = q.shadows;
      this.object.add(m);
    });

    // The granary yard.
    const plaster = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    this.owned.push(plaster, woodMat, clothMat);
    const walls = new GeoBuilder();
    const y0 = 0.3;
    wallWithOpenings(walls, YARD.x0, YARD.z1, YARD.x1, YARD.z1, y0, YARD.wallH, 0.8, 0xd2be98, [{ at: -YARD.x0, w: YARD.gateW, h: 3.0 }]);
    wallWithOpenings(walls, YARD.x0, YARD.z0, YARD.x1, YARD.z0, y0, YARD.wallH, 0.8, 0xd2be98);
    wallWithOpenings(walls, YARD.x0, YARD.z0, YARD.x0, YARD.z1, y0, YARD.wallH, 0.8, 0xd2be98);
    wallWithOpenings(walls, YARD.x1, YARD.z0, YARD.x1, YARD.z1, y0, YARD.wallH, 0.8, 0xd2be98);
    for (const [x, z, r, h] of GRANARIES) {
      const body = h * 0.55;
      walls.lathe(x, y0, z, [[0.001, 0], [r, 0], [r * 1.02, body * 0.5], [r, body], [r * 0.92, body + h * 0.12], [r * 0.72, body + h * 0.26], [r * 0.42, body + h * 0.38], [0.36, h - 0.15], [0.42, h], [0.001, h]], 20, tint(0xd8c6a0, 0.95 + (x % 3) * 0.02));
      // Hatch at the base and the opening at the top.
      walls.box(x, y0 + 0.55, z + r - 0.05, 0.7, 0.9, 0.2, 0, 0x6b4a2e);
      walls.cylinder(x, y0 + h + 0.05, z, 0.42, 0.42, 0.1, 12, 0x5a4632);
    }
    // The overseer's shaded platform and the scribes' place.
    walls.box(PLATFORM.x, y0 + PLATFORM.h / 2, PLATFORM.z, PLATFORM.w, PLATFORM.h, PLATFORM.d, 0, 0xc8b490);
    this.mesh(walls.build()!, plaster, { cast: true });
    const wood = new GeoBuilder();
    for (const [px, pz] of [[-8.3, 6], [-2.7, 6], [-8.3, 9], [-2.7, 9]] as const) wood.cylinder(px, y0 + 1.5, pz, 0.07, 0.08, 2.6, 6, 0x6b5238);
    // Ladders against two granaries.
    for (const [x, z, r, h] of [GRANARIES[1], GRANARIES[3]]) {
      for (const s of [-0.25, 0.25]) wood.box(x + s, y0 + h * 0.55, z + r + 0.6, 0.06, h * 1.05, 0.06, 0, 0x6b5238, -0.2, 0);
      for (let k = 0; k < 10; k++) wood.box(x, y0 + 0.4 + k * h * 0.1, z + r + 0.6 + 0.2 - k * 0.04, 0.55, 0.04, 0.05, 0, 0x5a4632);
    }
    measureVessel(wood, 2.6, y0, 8.2, 1.1);
    measureVessel(wood, 4.0, y0, 7.8, 0.9);
    this.mesh(wood.build()!, woodMat, { cast: true });
    const cloth = new GeoBuilder();
    cloth.box(-5.5, y0 + 2.85, 7.5, 6.4, 0.06, 3.8, 0, 0xd9cdb0, 0.08, 0);
    rug(cloth, -6.4, y0 + 0.4, 8.6, 1.6, 1.2, 0.3, 0x2f5a78);
    this.mesh(cloth.build()!, clothMat, { cast: true });
    const pots = new GeoBuilder();
    jar(pots, -7.6, y0 + 0.4, 8.0, 0.7);
    jar(pots, 6.5, y0, 9.5, 1.0);
    this.mesh(pots.build()!, plaster, { cast: true });

    // Heaps and sacks of grain (they grow as the grain is stored), sheaves in the yard.
    this.heaps = new Group();
    const hb = new GeoBuilder();
    for (const [x, z, r] of [[-11, 3, 2.6], [9, 3.5, 2.8], [0, -3, 2.2]] as const) grainHeap(hb, x, y0, z, r, r * 0.6);
    for (let i = 0; i < 14; i++) sack(hb, -14 + (i % 7) * 1.0, y0, 6.8 + Math.floor(i / 7) * 0.9, i * 0.7, 1);
    this.heaps.add(new Mesh(hb.build()!, clothMat));
    this.object.add(this.heaps);
    this.sheaves = new Group();
    const sb = new GeoBuilder();
    for (let i = 0; i < 24; i++) sheaf(sb, 12 + (i % 6) * 0.7 + (rand() - 0.5) * 0.2, y0, -3 + Math.floor(i / 6) * 0.8, 0.9);
    for (let i = 0; i < 18; i++) {
      const [x0, x1, z0, z1] = PLOTS[1];
      const x = x0 + 2 + rand() * (x1 - x0 - 4);
      const z = z0 + 2 + rand() * (z1 - z0 - 4);
      sheaf(sb, x, g(x, z), z, 0.9);
    }
    this.sheaves.add(new Mesh(sb.build()!, clothMat));
    this.object.add(this.sheaves);

    // Palms along the canal, reeds on its banks.
    const palmMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'palm', doubleSide: true });
    const reedMat = createPlantMaterial({ uniforms: U, stiffness: 0.05, key: 'reed' });
    const palm = buildPalm(71, 8);
    const reeds = buildReeds(9);
    this.owned.push(palmMat, reedMat, palm, reeds);
    const palms: Placement[] = [];
    for (let x = -190; x < 190; x += 9 + rand() * 8) palms.push({ x, y: g(x, CANAL_Z + 4), z: CANAL_Z + 4 + rand() * 3, yaw: rand() * 6, s: 0.8 + rand() * 0.4 });
    for (let i = 0; i < 40; i++) {
      const x = -180 + rand() * 360;
      const z = 110 + rand() * 30;
      palms.push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.8 + rand() * 0.4 });
    }
    this.object.add(plantSet(palm, palmMat, palms, q.shadows));
    const reedPl: Placement[] = [];
    for (let i = 0; i < Math.round(120 * q.density); i++) {
      const x = -200 + rand() * 400;
      const z = CANAL_Z + (rand() < 0.5 ? -2.4 : 2.4);
      reedPl.push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.6 + rand() * 0.4 });
    }
    this.object.add(plantSet(reeds, reedMat, reedPl, false));

    // Birds over the fields.
    this.birds = new Birds(9, U);
    for (let i = 0; i < 9; i++) this.birdSeeds.push(rand() * 100);
    this.owned.push(this.birds);
    this.object.add(this.birds.mesh);

    // Inspectables.
    this.inspectable('fields', [this.proxy(-17, 0.8, 39, [22, 1.6, 34]), this.proxy(20, 0.8, 39, [28, 1.6, 34])], new Vector3(-17, 3, 39), 120);
    const [gx, gz, , gh] = GRANARIES[2];
    this.inspectable('granaries', GRANARIES.map(([x, z, r, h]) => this.proxy(x, y0 + h / 2, z, [r * 2, h, r * 2])), new Vector3(gx, y0 + gh + 1.2, gz), 80);
    this.inspectable('measure', [this.proxy(3.2, y0 + 0.4, 8, 1.0)], new Vector3(3.2, y0 + 1.6, 8), 25);
    this.inspectable('nile', [this.proxy(0, 0, 160, [400, 2, 60])], new Vector3(0, 4, 150), 260);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    // Crop seasons: fraction 0 sown → 0.5 green → 0.8 ripe → harvested near 1.
    const f = env.crop - Math.floor(env.crop);
    const harvested = smoothstep(0.88, 0.97, f);
    const fertile = clamp01(env.fields);
    this.grain.uGrow.value = (smoothstep(0.03, 0.5, f) * (1 - harvested)) * fertile + (1 - fertile) * 0.25;
    this.grain.uRipe.value = smoothstep(0.55, 0.82, f) * fertile;
    this.grain.uDry.value = 1 - fertile;
    this.heaps.scale.y = Math.max(0.05, clamp01(env.stored * 1.2));
    this.heaps.visible = env.stored > 0.03;
    this.sheaves.visible = harvested > 0.5 && fertile > 0.5;
    // Birds wheel over the fields in good years.
    const bv = fertile;
    for (let i = 0; i < 9; i++) {
      const s = this.birdSeeds[i];
      const a = t * 0.18 + s;
      const x = Math.cos(a) * (30 + (s % 10)) + Math.sin(t * 0.07 + s) * 10;
      const z = 45 + Math.sin(a) * (16 + (s % 7));
      this.birds.set(i, x, 9 + Math.sin(t * 0.5 + s) * 2, z, -a, 1.4 * bv, 9, s);
    }
    this.birds.mesh.visible = bv > 0.1;
    this.birds.commit();
  }
}

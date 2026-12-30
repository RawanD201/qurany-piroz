/**
 * The household in Egypt (reconstruction): a walled compound with a gate, a
 * courtyard and pool, a portico of bundled-reed columns, the north wing, the
 * east wing whose inner doors close (12:23) and whose outer door opens in the
 * race to the door (12:25), a banquet hall with cushioned couches, knives and
 * fruit (12:31), and a garden that grows over the years (12:22).
 */
import { Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import type { FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { moving } from '../standing';
import { COUCHES, GARDEN_TREES, HOUSE, HOUSEHOLD_LAYOUT, PORTICO_COLUMNS, householdGround } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildPalm, buildPomegranate, buildShrub, buildSycamore, buildTuft, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { createWaterMaterial } from '../../kit/water';
import { Flames } from '../../kit/effects';
import { couch, cushion, fruitBowl, jar, knife, lampStand, lowTable, rug } from '../../kit/props';
import { doorLeaf, flatRoof, papyrusColumn, wallWithOpenings } from '../../kit/architecture';
import type { PointLightSpec } from '../lights';

const PLASTER = 0xe2d3b4;
const PLASTER_IN = 0xd8c39c;
const STONE = 0xcdbb98;

export class HouseholdStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0.55, fog: 0.5, shadowRadius: 34, shadowCenter: [2, 0, 0] };
  override readonly lights: PointLightSpec[] = [
    { pos: new Vector3(17, 2.6, 6), color: 0xffaa60, intensity: 0, distance: 16 },
    { pos: new Vector3(15, 2.3, -15), color: 0xffa860, intensity: 0, distance: 12 },
  ];
  private readonly doors: Group[] = [];
  private readonly growth = { value: 0.5 };
  private readonly flames: Flames;
  private readonly knivesUp: Mesh;
  private readonly knivesDown: Mesh;
  private readonly banquet: Group;

  constructor(c: StageContext) {
    super('household', HOUSEHOLD_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const H = HOUSE;
    const g = householdGround;

    // Ground: paved inside, garden earth, fields and paths outside.
    this.object.add(
      buildTerrain({
        ground: g,
        cx: 0, cz: 0, sx: 320, sz: 320,
        segments: q.terrainSegments,
        uniforms: U, quality: q, receiveShadow: true,
        color: (x, z, _h, _s, out) => {
          const inside = x > H.x0 && x < H.x1 && z > H.z0 && z < H.z1;
          const garden = x > H.garden.x0 && x < H.garden.x1 && z > H.garden.z0 && z < H.garden.z1;
          if (garden) return mixHex(0x6b5a3e, 0x5a6a34, 0.5 + 0.5 * worldNoise.noise(x * 0.4, z * 0.4), out);
          if (inside) return mixHex(0xcdbb98, 0xbfa985, 0.5 + 0.5 * worldNoise.noise(x * 0.8, z * 0.8), out);
          const n = worldNoise.fbm(x * 0.02, z * 0.02, 3);
          mixHex(0x8a8a4c, 0x6e7a3e, 0.5 + 0.5 * n, out);
          out.lerp(tint(0xb8a07a), smoothstep(0.3, 0.8, Math.abs(worldNoise.noise(x * 0.01, z * 0.01))) * 0.5);
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 0, radius: 900, base: 10, height: 60, color: 0x9a8e78, seed: 9.1 }));

    const plaster = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    const stone = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    this.owned.push(plaster, stone, woodMat, clothMat);

    // Walls.
    const walls = new GeoBuilder();
    const WH = H.wallH;
    const T = H.wall;
    // Outer wall with the gate (south), a pylon-like gateway frame.
    wallWithOpenings(walls, H.x0, H.z1, H.x1, H.z1, 0, WH, T, PLASTER, [{ at: H.x1, w: H.gateW, h: 3.4 }]);
    wallWithOpenings(walls, H.x0, H.z0, H.x1, H.z0, 0, WH, T, PLASTER);
    wallWithOpenings(walls, H.x0, H.z0, H.x0, H.z1, 0, WH, T, PLASTER);
    wallWithOpenings(walls, H.x1, H.z0, H.x1, H.z1, 0, WH, T, PLASTER);
    walls.box(-H.gateW / 2 - 0.9, WH / 2 + 0.4, H.z1, 1.8, WH + 0.8, T + 0.6, 0, tint(PLASTER, 1.02));
    walls.box(H.gateW / 2 + 0.9, WH / 2 + 0.4, H.z1, 1.8, WH + 0.8, T + 0.6, 0, tint(PLASTER, 1.02));
    // North wing front wall (reception door at x=0, the east wing's exit door at doorX).
    wallWithOpenings(walls, H.x0, H.northFront, H.x1, H.northFront, 0, H.roomH, 0.6, PLASTER_IN, [
      { at: -H.x0, w: 2.4, h: 2.8 },
      { at: H.doorX - H.x0, w: 1.9, h: 2.5 },
    ]);
    // East wing: its west wall and two inner walls with doorways.
    wallWithOpenings(walls, H.eastX, H.z0, H.eastX, H.northFront, 0, H.roomH, 0.6, PLASTER_IN);
    for (const z of H.innerWalls) wallWithOpenings(walls, H.eastX, z, H.x1, z, 0, H.roomH, 0.5, PLASTER_IN, [{ at: H.doorX - H.eastX, w: 1.8, h: 2.4 }]);
    // West rooms wall.
    wallWithOpenings(walls, -H.eastX, H.z0, -H.eastX, H.northFront, 0, H.roomH, 0.6, PLASTER_IN);
    // Banquet hall (east side of the courtyard) with its door to the west and high windows.
    const hall = H.hall;
    wallWithOpenings(walls, hall.x0, hall.z0, hall.x0, hall.z1, 0, hall.h, 0.6, PLASTER, [{ at: hall.doorZ - hall.z0, w: hall.doorW, h: 2.8 }]);
    wallWithOpenings(walls, hall.x0, hall.z0, H.x1, hall.z0, 0, hall.h, 0.6, PLASTER, [{ at: 4, w: 1.2, h: 0.7, sill: 3.6 }, { at: 9, w: 1.2, h: 0.7, sill: 3.6 }]);
    wallWithOpenings(walls, hall.x0, hall.z1, H.x1, hall.z1, 0, hall.h, 0.6, PLASTER, [{ at: 4, w: 1.2, h: 0.7, sill: 3.6 }, { at: 9, w: 1.2, h: 0.7, sill: 3.6 }]);
    // Roofs.
    flatRoof(walls, H.x0, H.x1, H.z0, H.northFront, H.roomH, PLASTER);
    flatRoof(walls, hall.x0, H.x1, hall.z0, hall.z1, hall.h, PLASTER);
    flatRoof(walls, -10.5, 10.5, H.northFront, H.porticoZ - 0.3, H.porticoH, PLASTER, 0);
    // Dado bands inside the hall and the portico.
    // On either side of the door.
    for (const [z0, z1] of [[hall.z0 + 0.3, hall.doorZ - hall.doorW / 2], [hall.doorZ + hall.doorW / 2, hall.z1 - 0.3]]) walls.box(hall.x0 + 0.33, 1.0, (z0 + z1) / 2, 0.04, 0.12, z1 - z0, 0, 0x2f5a78);
    walls.box((hall.x0 + H.x1) / 2, 1.0, hall.z0 + 0.33, H.x1 - hall.x0 - 0.6, 0.12, 0.04, 0, 0x2f5a78);
    walls.box((hall.x0 + H.x1) / 2, 1.0, hall.z1 - 0.33, H.x1 - hall.x0 - 0.6, 0.12, 0.04, 0, 0x2f5a78);
    walls.box(0, 3.6, H.northFront + 0.33, 20, 0.16, 0.04, 0, 0x9a3a2a);
    this.mesh(walls.build()!, plaster, { cast: true });

    // Floors, pool kerb, portico columns, steps.
    const stones = new GeoBuilder();
    stones.box((hall.x0 + H.x1) / 2, 0.02, (hall.z0 + hall.z1) / 2, H.x1 - hall.x0, 0.04, hall.z1 - hall.z0, 0, 0xc2ad86);
    stones.box(0, 0.02, (H.z0 + H.northFront) / 2, H.x1 - H.x0, 0.04, H.northFront - H.z0, 0, 0xbfa985);
    const P = H.pool;
    stones.box(0, 0.18, P.z0 - 0.2, P.x1 - P.x0 + 0.8, 0.36, 0.4, 0, STONE);
    stones.box(0, 0.18, P.z1 + 0.2, P.x1 - P.x0 + 0.8, 0.36, 0.4, 0, STONE);
    stones.box(P.x0 - 0.2, 0.18, (P.z0 + P.z1) / 2, 0.4, 0.36, P.z1 - P.z0, 0, STONE);
    stones.box(P.x1 + 0.2, 0.18, (P.z0 + P.z1) / 2, 0.4, 0.36, P.z1 - P.z0, 0, STONE);
    for (const x of PORTICO_COLUMNS) papyrusColumn(stones, x, 0, H.porticoZ, H.porticoH, 0.3, 0xd9c8a4);
    // Garden paths and the vine pergola along the garden edge.
    stones.box((H.garden.x0 + H.garden.x1) / 2, 0.03, 6, H.garden.x1 - H.garden.x0, 0.05, 1.4, 0, 0xc8b490);
    this.mesh(stones.build()!, stone, { cast: true, receive: true });
    const waterMat = createWaterMaterial(U, { deep: [0.06, 0.12, 0.12], scale: 1.2 });
    this.owned.push(waterMat);
    const pool = new Mesh(new PlaneGeometry(P.x1 - P.x0, P.z1 - P.z0), waterMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.12, (P.z0 + P.z1) / 2);
    this.object.add(pool);

    // Doors of the east wing: inner, middle (the two of env.doors) and the exit door.
    const doorSpecs: Array<[number, number]> = [[H.doorX - 0.9, H.innerWalls[0]], [H.doorX - 0.9, H.innerWalls[1]], [H.doorX - 0.95, H.northFront]];
    for (const [x, z] of doorSpecs) {
      const d = moving(doorLeaf(z === H.northFront ? 1.9 : 1.8, 2.4, woodMat, 0));
      d.position.set(x, 0, z);
      this.object.add(d);
      this.doors.push(d);
      this.standing.leaves.push({ group: d, width: z === H.northFront ? 1.9 : 1.8, height: 2.4 });
    }

    // Wood: pergola, couches' frames, tables, lamp stands. Cloth: couches, cushions, hangings, rugs.
    const wood = new GeoBuilder();
    const cloth = new GeoBuilder();
    const clay = new GeoBuilder();
    for (let z = -2; z <= 16; z += 3) {
      wood.cylinder(H.garden.x1 - 0.6, 1.4, z, 0.07, 0.08, 2.8, 6, 0x6b5238);
      wood.cylinder(H.garden.x1 - 3.4, 1.4, z, 0.07, 0.08, 2.8, 6, 0x6b5238);
      wood.box(H.garden.x1 - 2, 2.82, z, 3.2, 0.08, 0.1, 0, 0x5a4632);
    }
    wood.box(H.garden.x1 - 0.6, 2.9, 7, 0.1, 0.1, 18.5, 0, 0x5a4632);
    wood.box(H.garden.x1 - 3.4, 2.9, 7, 0.1, 0.1, 18.5, 0, 0x5a4632);
    const flamePts: Array<[number, number, number]> = [];
    // Reception (portico): a seat, jars, a lamp.
    jar(clay, 9.6, 0, -6.4, 1.2);
    jar(clay, 10.3, 0, -7.0, 0.9, 0x9a5a38);
    jar(clay, -9.6, 0, -6.6, 1.1);
    // East wing interior: a couch and a lamp in the inner room.
    cushion(cloth, 18.5, 0.05, -18.6, 0.3, 0x7a3a5a, 1.2);
    rug(cloth, 17, 0.02, -17.6, 4, 3, 0, 0x6a2e3a);
    flamePts.push(lampStand(wood, clay, 20.5, 0, -17, 1.3));
    // Banquet: couches, tables with fruit and knives, lamps, hangings.
    this.banquet = new Group();
    const bWood = new GeoBuilder();
    const bCloth = new GeoBuilder();
    const bClay = new GeoBuilder();
    const knivesUp = new GeoBuilder();
    const knivesDown = new GeoBuilder();
    const rand = mulberry32(31);
    COUCHES.forEach(([x, z, hx, hz], i) => {
      const along = hx > hz;
      couch(bCloth, bWood, x, 0, z, (along ? hx : hz) * 2, along ? 0 : Math.PI / 2, [0x8a3a3a, 0x2f5a78, 0x9a7a3a][i % 3]);
    });
    for (const [x, z] of [[15.6, 2.6], [18.4, 2.6], [15.6, 9.4], [18.4, 9.4], [21.1, 6]] as const) {
      lowTable(bWood, x, 0, z, 0.38, 0.42);
      fruitBowl(bClay, x, 0.47, z, Math.floor(x * 10 + z));
      for (let k = 0; k < 2; k++) {
        const kx = x + (k ? 0.22 : -0.22);
        const kz = z + (rand() - 0.5) * 0.2;
        knife(knivesUp, kx, 0.465, kz, rand() * 3);
        knife(knivesDown, kx + (rand() - 0.5) * 0.8, 0.02, kz + (z < 6 ? -0.5 : 0.5) * rand(), rand() * 6);
      }
    }
    rug(bCloth, 17.6, 0.03, 6, 9, 5.2, 0, 0x7a2e24, 0x2e1e18);
    for (const [x, z] of [[12.4, 0.4], [12.4, 11.6], [23.2, 1], [23.2, 11]] as const) flamePts.push(lampStand(bWood, bClay, x, 0, z, 1.5));
    // Wall hangings.
    for (const x of [14, 18, 22]) {
      bCloth.box(x, 2.8, hall.z0 + 0.36, 2.2, 1.6, 0.04, 0, [0x9a3a2a, 0x2f5a78, 0xb8923e][x % 3]);
      bCloth.box(x, 2.8, hall.z1 - 0.36, 2.2, 1.6, 0.04, 0, [0x2f5a78, 0xb8923e, 0x9a3a2a][x % 3]);
    }
    const bw = new Mesh(bWood.build()!, woodMat);
    const bc = new Mesh(bCloth.build()!, clothMat);
    const bcl = new Mesh(bClay.build()!, plaster);
    for (const m of [bw, bc, bcl]) {
      m.castShadow = q.shadows;
      m.receiveShadow = q.shadows;
      this.banquet.add(m);
    }
    const metal = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 1, roughness: 0.35, variant: 'metal' });
    metal.metalness = 0.7;
    this.owned.push(metal);
    this.knivesUp = new Mesh(knivesUp.build()!, metal);
    this.knivesDown = new Mesh(knivesDown.build()!, metal);
    this.banquet.add(this.knivesUp, this.knivesDown);
    this.object.add(this.banquet);
    this.mesh(wood.build()!, woodMat, { cast: true });
    this.mesh(cloth.build()!, clothMat);
    this.mesh(clay.build()!, plaster, { cast: true });
    this.flames = new Flames(flamePts.map((p) => [p[0], p[1], p[2], 0.1]), U);
    this.owned.push(this.flames);
    this.object.add(this.flames.mesh);

    // Neighbouring houses beyond the walls (simple blocks) to suggest a town.
    const town = new GeoBuilder();
    const tr = mulberry32(8);
    for (let i = 0; i < 26; i++) {
      const a = tr() * Math.PI * 2;
      const r = 48 + tr() * 70;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.abs(x) < 30 && z > 0) continue;
      const w = 6 + tr() * 8;
      const d = 6 + tr() * 8;
      const hgt = 3 + tr() * 3.5;
      const y = g(x, z);
      town.box(x, y + hgt / 2, z, w, hgt, d, tr() * 0.3, tint(PLASTER, 0.85 + tr() * 0.2));
      flatRoof(town, x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + hgt, tint(PLASTER, 0.9).getHex(), 0.4);
    }
    this.mesh(town.build()!, plaster, { cast: true });

    // Garden plants (they grow with env.garden) and palms outside.
    const treeMat = createPlantMaterial({ uniforms: U, stiffness: 0.004, key: 'tree', growth: this.growth });
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low', growth: this.growth });
    const palmMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'palm', doubleSide: true });
    this.owned.push(treeMat, lowMat, palmMat);
    const sycamore = buildSycamore(3);
    const palm = buildPalm(19, 7.5);
    const pomegranate = buildPomegranate(5);
    const shrub = buildShrub(27, [0x5f7a3a, 0x6b8a40, 0x4f6a2e, 0x8a9a4a]);
    const tuft = buildTuft(29, 0.5, 0x6a8a3a, 9);
    this.owned.push(sycamore, palm, pomegranate, shrub, tuft);
    const kinds: Placement[][] = [[], [], []];
    for (const [x, z, k, s] of GARDEN_TREES) kinds[k].push({ x, y: 0, z, yaw: x * 0.7, s });
    this.object.add(plantSet(sycamore, treeMat, kinds[0], q.shadows));
    const outerPalms: Placement[] = [];
    for (let i = 0; i < Math.round(60 * q.density); i++) {
      const a = tr() * Math.PI * 2;
      const r = 32 + tr() * 90;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      outerPalms.push({ x, y: g(x, z) - 0.1, z, yaw: tr() * 6, s: 0.8 + tr() * 0.4 });
    }
    this.object.add(plantSet(palm, palmMat, [...kinds[1], ...outerPalms], q.shadows));
    this.object.add(plantSet(pomegranate, treeMat, kinds[2], q.shadows));
    const beds: Placement[] = [];
    const grass: Placement[] = [];
    for (let i = 0; i < Math.round(160 * q.density); i++) {
      const x = H.garden.x0 + 1 + tr() * (H.garden.x1 - H.garden.x0 - 2);
      const z = H.garden.z0 + 1 + tr() * (H.garden.z1 - H.garden.z0 - 2);
      if (Math.abs(z - 6) < 1.2) continue;
      (i % 4 ? grass : beds).push({ x, y: 0, z, yaw: tr() * 6, s: 0.6 + tr() * 0.7 });
    }
    // Vines over the pergola.
    for (let z = -2; z <= 16; z += 0.9) beds.push({ x: H.garden.x1 - 2 + (tr() - 0.5) * 2.4, y: 2.7, z, yaw: tr() * 6, s: 1.1 });
    this.object.add(plantSet(shrub, lowMat, beds, false));
    this.object.add(plantSet(tuft, lowMat, grass, false));

    // Inspectables.
    this.inspectable('house', [this.proxy(0, 2.5, H.porticoZ - 1.5, [20, 5, 4])], new Vector3(0, 5.6, H.porticoZ - 1), 60);
    this.inspectable('garden', [this.proxy(-17.5, 1.5, 7, [11, 3, 20])], new Vector3(-17.5, 4.5, 7), 50);
    this.inspectable('doors', [this.proxy(H.doorX, 1.3, H.northFront, [2.2, 2.6, 0.8])], new Vector3(H.doorX, 3.2, H.northFront + 0.6), 35);
    this.inspectable('banquet', [this.proxy(17.6, 1, 6, [10, 2, 10])], new Vector3(17.6, 3.6, 6), 30);
    this.inspectable('torn-shirt', [], (out) => {
      const f = this.figures.first('joseph');
      if (!f) return false;
      out.copy(f.mesh.position);
      out.y += 2.3;
      return true;
    }, 25);
    this.inspectFigures();
    // The torn shirt is inspected through Joseph's figure.
    const tornTarget = this.interactables.find((i) => i.id === 'joseph');
    const torn = this.interactables.find((i) => i.id === 'torn-shirt');
    if (tornTarget && torn) torn.targets.push(...tornTarget.targets);
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const night = this.U.uNight.value;
    this.growth.value = clamp01(env.garden);
    // Doors: inner then middle close with env.doors; the exit door with env.exitDoor.
    const inner = smoothstep(0, 0.5, env.doors);
    const mid = smoothstep(0.5, 1, env.doors);
    const open = Math.PI / 2 * 0.95;
    this.doors[0].rotation.y = open * (1 - inner);
    this.doors[1].rotation.y = open * (1 - mid);
    // The outer door swings out toward the portico.
    this.doors[2].rotation.y = -open * (1 - clamp01(env.exitDoor));
    this.banquet.visible = env.banquet > 0.5;
    this.knivesUp.visible = env.amazed < 0.5;
    this.knivesDown.visible = env.amazed >= 0.5;
    const lamp = clamp01(env.lamps);
    this.flames.level = lamp * (0.5 + 0.5 * night) + env.banquet * 0.4;
    this.lights[0].intensity = env.banquet * 9 * (0.6 + 0.4 * lamp);
    this.lights[1].intensity = (0.4 + lamp) * 4;
  }
}

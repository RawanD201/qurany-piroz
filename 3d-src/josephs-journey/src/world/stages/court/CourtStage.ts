/**
 * The royal court (reconstruction): a columned hall with clerestory light, a
 * dais with steps and a throne, braziers, painted bands, and tall doors to the
 * south. Inspired by ancient Egyptian halls; no particular palace is copied.
 */
import { Vector3 } from 'three';
import type { FrameContext, StageLighting } from '../../../core/types';
import { mulberry32 } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { COURT, COURT_LAYOUT, courtGround } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { Flames, LightShaft, Motes } from '../../kit/effects';
import { brazier, cushion, jar, rug } from '../../kit/props';
import { flatRoof, papyrusColumn, steps, wallWithOpenings } from '../../kit/architecture';
import { buildPalm, createPlantMaterial, plantSet } from '../../kit/plants';
import type { PointLightSpec } from '../lights';

const WALL = 0xd6c4a0;
const FLOOR = 0xb9a786;

export class CourtStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 0.55, interiorAmbient: 0.6, fog: 0.25, shadowRadius: 26, shadowCenter: [0, 0, -4] };
  override readonly lights: PointLightSpec[] = [
    { pos: new Vector3(-8.6, 2.6, -13), color: 0xffa050, intensity: 0, distance: 18 },
    { pos: new Vector3(8.6, 2.6, -13), color: 0xffa050, intensity: 0, distance: 18 },
  ];
  private readonly flames: Flames;
  private readonly shafts: LightShaft[] = [];
  private readonly motes: Motes;

  constructor(c: StageContext) {
    super('court', COURT_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const C = COURT;
    const g = courtGround;

    this.object.add(
      buildTerrain({
        ground: (x, z) => (x > C.x0 - 1 && x < C.x1 + 1 && z > C.z0 - 1 && z < C.z1 + 1 ? g(x, z) : worldNoise.fbm(x * 0.02, z * 0.02, 2) * 0.6 * Math.min(1, Math.max(0, (Math.abs(z) - 20) / 30))),
        cx: 0, cz: 0, sx: 240, sz: 240,
        segments: Math.round(q.terrainSegments * 0.6),
        uniforms: U, quality: q, receiveShadow: true,
        hole: (x0, z0, x1, z1) => x0 > C.x0 && x1 < C.x1 && z0 > C.z0 && z1 < C.z1,
        color: (x, z, _h, _s, out) => mixHex(0xc2ae88, 0xa89474, 0.5 + 0.5 * worldNoise.noise(x * 0.05, z * 0.05), out),
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 0, radius: 800, base: 8, height: 40, color: 0xa09078, seed: 5.5 }));

    const stone = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2 });
    const plaster = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    this.owned.push(stone, plaster, woodMat, clothMat);

    const walls = new GeoBuilder();
    // Walls with clerestory openings along both sides.
    const clere = C.columnsZ.map((z) => ({ at: z - C.z0, w: 2.2, h: 1.2, sill: C.h - 2.0 }));
    wallWithOpenings(walls, C.x0, C.z0, C.x0, C.z1, 0, C.h, C.wall, WALL, clere);
    wallWithOpenings(walls, C.x1, C.z0, C.x1, C.z1, 0, C.h, C.wall, WALL, clere);
    wallWithOpenings(walls, C.x0, C.z0, C.x1, C.z0, 0, C.h, C.wall, WALL);
    wallWithOpenings(walls, C.x0, C.z1, C.x1, C.z1, 0, C.h, C.wall, WALL, [{ at: -C.x0, w: C.doorW, h: 5.2 }]);
    flatRoof(walls, C.x0 - C.wall / 2, C.x1 + C.wall / 2, C.z0 - C.wall / 2, C.z1 + C.wall / 2, C.h, tint(WALL, 0.95).getHex(), 0.6);
    // Painted bands: a dado and a frieze (blue, red, gold), on both side walls and the back wall.
    for (const [y, col, hgt] of [[1.1, 0x2f5a78, 0.18], [1.32, 0x9a3a2a, 0.08], [C.h - 2.4, 0xb8923e, 0.14], [C.h - 2.62, 0x2f5a78, 0.1]] as const) {
      walls.box(C.x0 + C.wall / 2 + 0.02, y, (C.z0 + C.z1) / 2, 0.04, hgt, C.z1 - C.z0 - 1.4, 0, col);
      walls.box(C.x1 - C.wall / 2 - 0.02, y, (C.z0 + C.z1) / 2, 0.04, hgt, C.z1 - C.z0 - 1.4, 0, col);
      walls.box(0, y + 1.2, C.z0 + C.wall / 2 + 0.02, C.x1 - C.x0 - 1.4, hgt, 0.04, 0, col);
    }
    this.mesh(walls.build()!, plaster, { cast: true });

    // Floor, dais and steps, columns.
    const st = new GeoBuilder();
    st.box(0, 0.02, (C.z0 + C.z1) / 2, C.x1 - C.x0, 0.04, C.z1 - C.z0, 0, FLOOR);
    const D = C.dais;
    st.box(0, D.h / 2, (D.z0 + D.z1) / 2, D.x1 - D.x0, D.h, D.z1 - D.z0, 0, tint(FLOOR, 0.95));
    steps(st, 0, 0, D.z1, D.x1 - D.x0 - 3, 3, D.h / 4, 0.4, Math.PI, tint(FLOOR, 0.92).getHex());
    // A floor runner of darker stone down the aisle.
    st.box(0, 0.045, 0, 3.2, 0.02, 26, 0, 0x8a7a62);
    for (const x of C.columnsX) for (const z of C.columnsZ) papyrusColumn(st, x, 0, z, C.h - 0.25, 0.62, 0xd9c8a4, 0x2f5a78);
    this.mesh(st.build()!, stone, { cast: true, receive: true });

    // Throne, canopy posts, rugs, braziers, jars.
    const wood = new GeoBuilder();
    const cloth = new GeoBuilder();
    const T = C.throne;
    const y0 = D.h;
    wood.box(T.x, y0 + 0.24, T.z, 1.2, 0.48, 0.9, 0, 0xb8923e);
    wood.box(T.x, y0 + 0.9, T.z - 0.42, 1.2, 1.3, 0.12, 0, 0xb8923e);
    for (const sx of [-0.62, 0.62]) wood.box(T.x + sx, y0 + 0.72, T.z, 0.1, 0.5, 0.9, 0, 0x9a7a30);
    wood.box(T.x, y0 + 0.08, T.z + 0.75, 1.0, 0.16, 0.5, 0, 0x8a6a2a);
    for (const [px, pz] of [[-2.4, -19.6], [2.4, -19.6], [-2.4, -16.4], [2.4, -16.4]] as const) wood.cylinder(px, y0 + 1.8, pz, 0.08, 0.1, 3.6, 8, 0x8a6a2a);
    cloth.box(0, y0 + 3.65, -18, 5.2, 0.1, 3.6, 0, 0x2f4a6a);
    rug(cloth, 0, y0, -17.6, 4.6, 3.6, 0, 0x7a2e24, 0xb8923e);
    rug(cloth, 0, 0, -9, 3.4, 8, 0, 0x6a2a24, 0xb8923e);
    cushion(cloth, T.x, y0 + 0.48, T.z, 0, 0x9a3a2a, 1.4);
    const stoneB = new GeoBuilder();
    const flamePts: Array<[number, number, number, number]> = [];
    for (const x of [-8.6, 8.6]) {
      const f = brazier(stoneB, x, 0, -13);
      flamePts.push([f[0], f[1], f[2], 0.35]);
    }
    for (const x of [-8.6, 8.6]) for (const z of [-4, 6]) {
      const f = brazier(stoneB, x, 0, z);
      flamePts.push([f[0], f[1], f[2], 0.25]);
    }
    jar(stoneB, -9.6, 0, -19.4, 1.3);
    jar(stoneB, 9.6, 0, -19.4, 1.3);
    this.mesh(wood.build()!, woodMat, { cast: true });
    this.mesh(cloth.build()!, clothMat, { cast: true });
    this.mesh(stoneB.build()!, stone, { cast: true });
    this.flames = new Flames(flamePts, U);
    this.owned.push(this.flames);
    this.object.add(this.flames.mesh);

    // Clerestory shafts and motes.
    for (const side of [-1, 1]) {
      for (const z of [-12, -3, 6]) {
        const s = new LightShaft(new Vector3(side * (C.x1 - C.wall / 2), C.h - 1.4, z), new Vector3(-side * 0.8, -1, 0.15), 9, 0.7, 1.6, 0xffe6b8, U);
        this.shafts.push(s);
        this.owned.push(s);
        this.object.add(s.mesh);
      }
    }
    this.motes = new Motes(Math.round(260 * q.density), new Vector3(-9, 0.5, -18), new Vector3(9, 7, 12), U);
    this.owned.push(this.motes);
    this.object.add(this.motes.points);

    // Palms outside the doors.
    const palmMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'palm', doubleSide: true });
    const palm = buildPalm(51, 8);
    this.owned.push(palmMat, palm);
    const rand = mulberry32(3);
    this.object.add(plantSet(palm, palmMat, Array.from({ length: 14 }, (_, i) => {
      const x = (i % 2 ? 1 : -1) * (6 + rand() * 30);
      const z = 22 + rand() * 40;
      return { x, y: 0, z, yaw: rand() * 6, s: 0.9 + rand() * 0.3 };
    }), q.shadows));

    // Inspectables.
    this.inspectable('throne', [this.proxy(T.x, y0 + 0.9, T.z, 1.3)], new Vector3(T.x, y0 + 4.4, T.z), 40);
    this.inspectable('notables', [this.proxy(-3.6, 1, -6.5, [1.5, 2, 8]), this.proxy(3.6, 1, -6.5, [1.5, 2, 8])], new Vector3(-3.6, 2.8, -6.5), 30, (e) => e.notables > 0.5);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const day = this.U.uDaylight.value;
    for (const s of this.shafts) s.intensity = day * 0.9;
    this.motes.level = 0.3 + 0.5 * day;
    const lamp = 0.5 + 0.5 * env.lamps;
    this.flames.level = lamp;
    this.lights[0].intensity = 6 * lamp;
    this.lights[1].intensity = 6 * lamp;
  }
}

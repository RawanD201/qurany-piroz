/**
 * The reunion (reconstruction): a raised terrace at dusk above a river valley,
 * with an open pergola, braziers, and the dais (al-ʿarsh, 12:100) on which
 * Joseph seats his parents. The family arrives from the south-east. As they
 * bow, the eleven lights, the sun and the moon of the first chapter return in
 * the sky — a symbolic echo of "This is the interpretation of my dream of old".
 */
import { Mesh, PlaneGeometry, Vector3 } from 'three';
import type { EnvState, FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';

import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { APPROACH, REUNION_LAYOUT, RIVER_Z, TERRACE, reunionGround } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildPalm, buildShrub, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { createWaterMaterial } from '../../kit/water';
import { Flames } from '../../kit/effects';
import { DreamBodies } from '../../kit/dreamBodies';
import { Herd } from '../../creatures/quadruped';
import { brazier, cushion, jar, rug } from '../../kit/props';
import { flatRoof, papyrusColumn, steps } from '../../kit/architecture';
import { distToPolyline } from '../../kit/ground';
import type { PointLightSpec } from '../lights';

const STONE = 0xd2bf9a;

export class ReunionStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0.35, fog: 0.6, shadowRadius: 34, shadowCenter: [0, 1, 0] };
  override readonly lights: PointLightSpec[] = [
    { pos: new Vector3(-5.5, 2.6, -9), color: 0xffa050, intensity: 0, distance: 16 },
    { pos: new Vector3(5.5, 2.6, -9), color: 0xffa050, intensity: 0, distance: 16 },
  ];
  private readonly flames: Flames;
  private readonly dream: DreamBodies;
  private readonly camels: Herd;

  constructor(c: StageContext) {
    super('reunion', REUNION_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = reunionGround;
    const T = TERRACE;

    this.object.add(
      buildTerrain({
        ground: g,
        cx: 0, cz: 40, sx: 380, sz: 340,
        segments: q.terrainSegments,
        uniforms: U, quality: q, receiveShadow: true,
        // The terrace's stone body covers the ground there.
        hole: (x0, z0, x1, z1) => x0 > T.x0 - 0.2 && x1 < T.x1 + 0.2 && z0 > T.z0 - 0.2 && z1 < T.z1 + 0.2,
        color: (x, z, _h, slope, out) => {
          const n = worldNoise.fbm(x * 0.03, z * 0.03, 3);
          if (x > T.x0 - 0.5 && x < T.x1 + 0.5 && z > T.z0 - 0.5 && z < T.z1 + 2) return out.copy(tint(0xc8b490));
          mixHex(0x7e8a4a, 0x6a7a40, 0.5 + 0.5 * n, out);
          out.lerp(tint(0xc4ab82), smoothstep(-20, -70, z));
          out.lerp(tint(0xa08a68), smoothstep(0.3, 0.7, slope));
          out.lerp(tint(0xc6b08a), (1 - smoothstep(1, 3.5, distToPolyline(x, z, APPROACH))) * 0.6);
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 40, radius: 1000, base: 12, height: 80, color: 0x8a7a68, seed: 1.7, gap: { angle: Math.PI / 2, width: 1.0 } }));
    const waterMat = createWaterMaterial(U, { deep: [0.05, 0.08, 0.1], flow: [0.04, 0], scale: 0.5 });
    this.owned.push(waterMat);
    const river = new Mesh(new PlaneGeometry(900, 70), waterMat);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -3.3, RIVER_Z + 10);
    this.object.add(river);

    const stone = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    const plaster = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    this.owned.push(stone, woodMat, clothMat, plaster);

    // Terrace, dais, steps, parapet and columns.
    const st = new GeoBuilder();
    st.box(0, T.h / 2, (T.z0 + T.z1) / 2, T.x1 - T.x0, T.h, T.z1 - T.z0, 0, STONE);
    const D = T.dais;
    st.box(0, T.h + D.h / 2, (D.z0 + D.z1) / 2, D.x1 - D.x0, D.h, D.z1 - D.z0, 0, tint(STONE, 0.95));
    steps(st, 0, T.h, D.z1, 3, 3, D.h / 4, 0.3, Math.PI, tint(STONE, 0.93).getHex());
    steps(st, 0, 0, T.z1, T.stepsW, 3, T.h / 4, 0.5, Math.PI, tint(STONE, 0.92).getHex());
    for (const [x0, x1, z] of [[T.x0, -T.stepsW / 2 - 0.2, T.z1], [T.stepsW / 2 + 0.2, T.x1, T.z1]] as const) st.box((x0 + x1) / 2, T.h + 0.45, z - 0.15, x1 - x0, 0.9, 0.3, 0, tint(STONE, 0.9));
    st.box(T.x0 + 0.15, T.h + 0.45, (T.z0 + T.z1) / 2, 0.3, 0.9, T.z1 - T.z0, 0, tint(STONE, 0.9));
    st.box(T.x1 - 0.15, T.h + 0.45, (T.z0 + T.z1) / 2, 0.3, 0.9, T.z1 - T.z0, 0, tint(STONE, 0.9));
    for (const x of T.columnsX) for (const z of T.columnsZ) papyrusColumn(st, x, T.h, z, 4.6, 0.36, 0xdccaa6, 0x2f5a78);
    this.mesh(st.build()!, stone, { cast: true, receive: true });
    // Pergola beams (open to the sky) and a back wall behind the dais.
    const wood = new GeoBuilder();
    for (const z of T.columnsZ) wood.box(0, T.h + 5.0, z, T.x1 - T.x0 + 1, 0.3, 0.4, 0, 0x7a5a38);
    for (let x = T.x0 + 1; x <= T.x1 - 1; x += 2) wood.box(x, T.h + 5.3, (T.columnsZ[0] + T.columnsZ[1]) / 2, 0.22, 0.24, T.columnsZ[1] - T.columnsZ[0] + 1.4, 0, 0x6b5238);
    this.mesh(wood.build()!, woodMat, { cast: true });
    const back = new GeoBuilder();
    back.box(0, T.h + 2.4, T.z0 + 0.25, T.x1 - T.x0, 4.8, 0.5, 0, 0xd9c8a6);
    back.box(0, T.h + 1.2, T.z0 + 0.52, T.x1 - T.x0 - 1, 0.16, 0.04, 0, 0x2f5a78);
    back.box(0, T.h + 3.6, T.z0 + 0.52, T.x1 - T.x0 - 1, 0.12, 0.04, 0, 0xb8923e);
    // Buildings of the city to either side.
    const rand = mulberry32(4);
    for (let i = 0; i < 18; i++) {
      const x = (rand() < 0.5 ? -1 : 1) * (26 + rand() * 60);
      const z = -40 + rand() * 50;
      const w = 6 + rand() * 7;
      const d = 6 + rand() * 7;
      const h = 3.5 + rand() * 4;
      const y = g(x, z);
      back.box(x, y + h / 2, z, w, h, d, 0, tint(0xd2bf9a, 0.85 + rand() * 0.2));
      flatRoof(back, x - w / 2, x + w / 2, z - d / 2, z + d / 2, y + h, tint(0xd2bf9a, 0.9).getHex(), 0.35);
    }
    this.mesh(back.build()!, plaster, { cast: true });

    // The dais seat with cushions, rugs, braziers, jars.
    const cloth = new GeoBuilder();
    const y1 = T.h + D.h;
    cloth.box(0, y1 + 0.24, -10.9, 3.2, 0.48, 0.9, 0, 0x8a3a3a);
    cloth.box(0, y1 + 0.8, -11.4, 3.2, 0.9, 0.18, 0, 0x7a2e2e);
    cushion(cloth, -1, y1 + 0.5, -10.8, 0, 0x2f5a78);
    cushion(cloth, 1, y1 + 0.5, -10.8, 0, 0x2f5a78);
    rug(cloth, 0, T.h, -4.5, 9, 7, 0, 0x7a2e24, 0xb8923e);
    rug(cloth, 0, y1, -10.4, 6.6, 3.6, 0, 0x6a2a24, 0xb8923e);
    this.mesh(cloth.build()!, clothMat, { cast: true });
    const bz = new GeoBuilder();
    const flamePts: Array<[number, number, number, number]> = [];
    for (const [x, z] of [[-5.5, -9], [5.5, -9], [-6.5, 5], [6.5, 5]] as const) {
      const f = brazier(bz, x, T.h, z);
      flamePts.push([f[0], f[1], f[2], 0.3]);
    }
    jar(bz, -12.5, T.h, -11.5, 1.2);
    jar(bz, 12.5, T.h, -11.5, 1.2);
    this.mesh(bz.build()!, stone, { cast: true });
    this.flames = new Flames(flamePts, U);
    this.owned.push(this.flames);
    this.object.add(this.flames.mesh);

    // Palms and shrubs; the family's camels at the foot of the approach.
    const palmMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'palm', doubleSide: true });
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low' });
    const palm = buildPalm(91, 8.5);
    const shrub = buildShrub(93, [0x5f7a3a, 0x6b8a40, 0x7a8a4a]);
    this.owned.push(palmMat, lowMat, palm, shrub);
    const palms: Placement[] = [];
    const shrubs: Placement[] = [];
    for (let i = 0; i < Math.round(110 * q.density); i++) {
      const x = -160 + rand() * 320;
      const z = 14 + rand() * 110;
      if (distToPolyline(x, z, APPROACH) < 4 || (Math.abs(x) < 16 && z < 20)) continue;
      (i % 3 ? palms : shrubs).push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.75 + rand() * 0.45 });
    }
    this.object.add(plantSet(palm, palmMat, palms, q.shadows));
    this.object.add(plantSet(shrub, lowMat, shrubs, false));
    this.camels = new Herd({ species: 'camelLoaded', count: 5, cell: q.creatureCell, uniforms: U, shadows: q.shadows });
    this.owned.push(this.camels);
    this.object.add(this.camels.mesh);
    this.standing.herds.push(this.camels);

    // The dream's lights return in the north-western sky above the dais.
    const center = new Vector3(0, T.h + 1.6, -4);
    this.dream = new DreamBodies({ center, azimuth: 345, elevation: 24, distance: 380, uniforms: U });
    this.owned.push(this.dream);
    this.object.add(this.dream.mesh);

    // Inspectables.
    this.inspectable('dais', [this.proxy(0, y1 + 0.5, -10.5, [D.x1 - D.x0, 1.2, D.z1 - D.z0])], new Vector3(0, y1 + 2.6, -10.5), 40);
    const a = this.dream.anchor(new Vector3());
    this.inspectable('reunion-sky', [this.proxy(a.x, a.y, a.z, 110)], a.clone(), 700);
    this.inspectable('nile', [this.proxy(0, -3, RIVER_Z + 10, [400, 2, 70])], new Vector3(0, 2, RIVER_Z), 260);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    const night = this.U.uNight.value;
    const lamp = clamp01(env.lamps);
    this.flames.level = lamp * (0.5 + 0.5 * night);
    this.lights[0].intensity = lamp * (1.5 + 3 * night);
    this.lights[1].intensity = lamp * (1.5 + 3 * night);
    this.dream.update(env.bodies, env.bow);
    this.placeHerds(env, t);
    this.camels.commit();
  }

  protected override placeHerds(_env: Readonly<EnvState>, t: number): void {
    const g = reunionGround;
    for (let i = 0; i < 5; i++) {
      // Beside the approach, on which the family comes.
      const x = 38.5 + i * 2.6 + Math.sin(i * 1.3) * 0.8;
      const z = 48 + Math.cos(i * 1.7) * 1.5 + i * 1.2;
      this.camels.set(i, x, g(x, z), z, -2.4 + Math.sin(i) * 0.3, 1, t + i, 0, 1, 0.3 + 0.2 * Math.sin(t * 0.4 + i));
    }
  }
}

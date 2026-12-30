/**
 * The prison (reconstruction): a stone hall with a heavy door, a high barred
 * window whose shaft of light crosses the floor as the years pass (12:42), mats
 * and a water jar, a walled yard and gate. Above the two young men their dreams
 * appear as symbolic images (12:36): one pressing grapes, the other carrying
 * bread on his head with birds eating from it.
 */
import { Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import type { FrameContext, StageLighting } from '../../../core/types';
import { clamp01, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { moving } from '../standing';
import { PRISON, PRISON_LAYOUT, prisonGround } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { Flames, Glow, LightShaft, Motes } from '../../kit/effects';
import { Birds } from '../../kit/birds';
import { basket, bowl, grapes, jar, loaf, rug } from '../../kit/props';
import { doorLeaf, flatRoof, wallWithOpenings } from '../../kit/architecture';
import { buildPalm, createPlantMaterial, plantSet } from '../../kit/plants';
import type { PointLightSpec } from '../lights';

const STONE = 0xa89a82;

export class PrisonStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 0.6, interiorAmbient: 0.45, fog: 0.3, shadowRadius: 24, shadowCenter: [0, 0, 5] };
  override readonly lights: PointLightSpec[] = [
    { pos: new Vector3(-5.6, 2.2, -4.4), color: 0xffa860, intensity: 0, distance: 10 },
    { pos: new Vector3(0.5, 2.8, -0.4), color: 0xc8b0ff, intensity: 0, distance: 8 },
  ];
  private readonly door: Group;
  private readonly shaft: LightShaft;
  private readonly motes: Motes;
  private readonly flame: Flames;
  private readonly wine: Group;
  private readonly bread: Group;
  private readonly wineGlow: Glow;
  private readonly breadGlow: Glow;
  private readonly birds: Birds;
  private readonly dreamMat: MeshStandardMaterial;
  private readonly dreamMat2: MeshStandardMaterial;
  private readonly dir = new Vector3();
  private readonly breadPos = new Vector3();

  constructor(c: StageContext) {
    super('prison', PRISON_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const P = PRISON;
    const g = prisonGround;

    this.object.add(
      buildTerrain({
        ground: g,
        cx: 0, cz: 6, sx: 260, sz: 260,
        segments: Math.round(q.terrainSegments * 0.7),
        uniforms: U, quality: q, receiveShadow: true,
        color: (x, z, _h, _s, out) => {
          const inside = x > P.yard.x0 && x < P.yard.x1 && z > P.z0 && z < P.yard.z1;
          if (inside) return mixHex(0xa8987c, 0x968870, 0.5 + 0.5 * worldNoise.noise(x * 0.7, z * 0.7), out);
          return mixHex(0xb8a27e, 0x9a8a68, 0.5 + 0.5 * worldNoise.fbm(x * 0.03, z * 0.03, 3), out);
        },
      }),
    );
    this.object.add(buildHorizon({ cx: 0, cz: 0, radius: 800, base: 10, height: 50, color: 0x9a8e78, seed: 3.3 }));

    const stone = createSurfaceMaterial({ uniforms: U, kind: 'stone', octaves: 2 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2 });
    const clay = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    this.owned.push(stone, woodMat, clothMat, clay);

    const walls = new GeoBuilder();
    // The hall: thick walls, the door (south) and the high window (east).
    wallWithOpenings(walls, P.x0, P.z1, P.x1, P.z1, 0, P.h, P.wall, STONE, [{ at: -P.x0, w: P.doorW, h: P.doorH }]);
    wallWithOpenings(walls, P.x0, P.z0, P.x1, P.z0, 0, P.h, P.wall, STONE);
    wallWithOpenings(walls, P.x0, P.z0, P.x0, P.z1, 0, P.h, P.wall, STONE);
    wallWithOpenings(walls, P.x1, P.z0, P.x1, P.z1, 0, P.h, P.wall, STONE, [{ at: P.window.z - P.z0, w: P.window.w, h: P.window.h, sill: P.window.y - P.window.h / 2 }]);
    flatRoof(walls, P.x0 - P.wall / 2, P.x1 + P.wall / 2, P.z0 - P.wall / 2, P.z1 + P.wall / 2, P.h, tint(STONE, 0.95).getHex(), 0.3);
    walls.box(0, 0.02, (P.z0 + P.z1) / 2, P.x1 - P.x0, 0.04, P.z1 - P.z0, 0, 0x8a7e6a);
    // Window bars.
    for (let i = 0; i < 4; i++) walls.box(P.x1, P.window.y, P.window.z - P.window.w / 2 + 0.18 + i * 0.18, P.wall + 0.1, P.window.h, 0.035, 0, 0x3a332c);
    // A lamp niche in the north-west corner.
    walls.box(-5.6, 2.0, P.z0 + 0.5, 0.6, 0.06, 0.4, 0, 0x8a7e6a);
    // Yard walls and gate posts.
    const Y = P.yard;
    wallWithOpenings(walls, Y.x0, Y.z1, Y.x1, Y.z1, 0, Y.wallH, 0.7, tint(STONE, 1.05).getHex(), [{ at: -Y.x0, w: P.gateW, h: 3 }]);
    wallWithOpenings(walls, Y.x0, P.z1, Y.x0, Y.z1, 0, Y.wallH, 0.7, tint(STONE, 1.05).getHex());
    wallWithOpenings(walls, Y.x1, P.z1, Y.x1, Y.z1, 0, Y.wallH, 0.7, tint(STONE, 1.05).getHex());
    wallWithOpenings(walls, Y.x0, P.z1, P.x0, P.z1, 0, Y.wallH, 0.7, tint(STONE, 1.05).getHex());
    wallWithOpenings(walls, P.x1, P.z1, Y.x1, P.z1, 0, Y.wallH, 0.7, tint(STONE, 1.05).getHex());
    this.mesh(walls.build()!, stone, { cast: true });

    // The door.
    this.door = moving(doorLeaf(P.doorW, P.doorH, woodMat, 0));
    this.standing.leaves.push({ group: this.door, width: P.doorW, height: P.doorH });
    this.door.position.set(-P.doorW / 2, 0, P.z1 - P.wall / 2 + 0.05);
    this.object.add(this.door);

    // Mats, a jar, cups.
    const props = new GeoBuilder();
    rug(props, -2.4, 0.04, -2.8, 1.6, 2.2, 0.7, 0x8a7a52, 0x5a4a32);
    rug(props, 1.0, 0.04, -1.8, 1.4, 2.0, -0.6, 0x7a6a4a, 0x5a4a32);
    rug(props, -0.4, 0.04, 1.0, 1.4, 2.0, 0.3, 0x857552, 0x5a4a32);
    rug(props, 4.6, 0.04, 2.6, 1.4, 2.0, 1.2, 0x7a6e50, 0x5a4a32);
    this.mesh(props.build()!, clothMat);
    const pots = new GeoBuilder();
    jar(pots, -4.8, 0, -4.2, 1.1);
    jar(pots, -4.2, 0, -4.6, 0.8, 0x8a5a3a);
    bowl(pots, -3.6, 0.04, -3.4, 0.12);
    bowl(pots, 2.4, 0.04, -0.4, 0.1);
    this.mesh(pots.build()!, clay, { cast: true });
    this.flame = new Flames([[-5.6, 2.12, -5.6 + 0.0, 0.08]], U);
    this.owned.push(this.flame);
    this.object.add(this.flame.mesh);

    // The window's shaft of light and dust motes.
    const win = new Vector3(P.x1 - P.wall / 2, P.window.y, P.window.z);
    this.shaft = new LightShaft(win, new Vector3(-1, -0.8, 0.1), 7, 0.4, 1.3, 0xffe2b0, U);
    this.owned.push(this.shaft);
    this.object.add(this.shaft.mesh);
    this.motes = new Motes(Math.round(160 * q.density), new Vector3(-3, 0.2, -4), new Vector3(6, 3.6, 2), U);
    this.owned.push(this.motes);
    this.object.add(this.motes.points);

    // Dream images.
    this.dreamMat = new MeshStandardMaterial({ color: 0x9a6ab0, emissive: 0x6a3a9a, emissiveIntensity: 0.9, roughness: 0.6, transparent: true, opacity: 0, depthWrite: false });
    this.dreamMat2 = new MeshStandardMaterial({ color: 0xd9b070, emissive: 0x9a6a2a, emissiveIntensity: 0.8, roughness: 0.6, transparent: true, opacity: 0, depthWrite: false });
    this.owned.push(this.dreamMat, this.dreamMat2);
    const A = PRISON_LAYOUT.marks.compA;
    const B = PRISON_LAYOUT.marks.compB;
    // Wine: grape clusters, a press vat, wine flowing into a cup.
    const wb = new GeoBuilder();
    grapes(wb, -0.25, 0.42, 0, 0x6a3a8a);
    grapes(wb, 0.05, 0.48, 0.1, 0x7a4a9a);
    grapes(wb, 0.28, 0.4, -0.05, 0x6a3a8a);
    wb.lathe(0, -0.25, 0, [[0.001, 0], [0.32, 0], [0.36, 0.22], [0.33, 0.24], [0.001, 0.2]], 16, 0x9a7a5a);
    wb.cylinder(0.42, -0.2, 0, 0.025, 0.02, 0.22, 6, 0x7a2a4a, 0, 0, 0.9);
    wb.lathe(0.62, -0.42, 0, [[0.001, 0], [0.04, 0], [0.012, 0.03], [0.012, 0.08], [0.05, 0.1], [0.07, 0.16]], 12, 0xd9c08a);
    this.wine = moving(new Group());
    this.wine.add(new Mesh(wb.build()!, this.dreamMat));
    this.wine.position.set(A.x + 0.3, 2.7, A.z + 0.2);
    this.object.add(this.wine);
    this.wineGlow = new Glow(A.x + 0.3, 2.75, A.z + 0.2, 2.2, 0xb08ad8);
    this.owned.push(this.wineGlow);
    this.object.add(this.wineGlow.mesh);
    // Bread on the head, birds eating from it.
    const bb = new GeoBuilder();
    basket(bb, 0, 0, 0, 0.32);
    for (let i = 0; i < 6; i++) loaf(bb, Math.cos(i * 1.05) * 0.16, 0.16 + (i % 2) * 0.04, Math.sin(i * 1.05) * 0.16, 1.1);
    this.bread = moving(new Group());
    this.bread.add(new Mesh(bb.build()!, this.dreamMat2));
    this.breadPos.set(B.x, 2.35, B.z);
    this.bread.position.copy(this.breadPos);
    this.object.add(this.bread);
    this.breadGlow = new Glow(B.x, 2.5, B.z, 2.4, 0xffd890);
    this.owned.push(this.breadGlow);
    this.object.add(this.breadGlow.mesh);
    this.birds = new Birds(5, U, 0x6a5040, 0x3a2a1a);
    this.owned.push(this.birds);
    this.object.add(this.birds.mesh);

    // Palms beyond the yard.
    const palmMat = createPlantMaterial({ uniforms: U, stiffness: 0.003, key: 'palm', doubleSide: true });
    const palm = buildPalm(41, 8);
    this.owned.push(palmMat, palm);
    this.object.add(plantSet(palm, palmMat, [[-18, 26], [16, 30], [24, 12], [-26, 6], [8, 44], [-10, 40]].map(([x, z], i) => ({ x, y: g(x, z), z, yaw: i, s: 0.9 + (i % 3) * 0.1 })), q.shadows));

    // Inspectables.
    this.inspectable('prison', [this.proxy(0, 2.7, P.z1, [P.x1 - P.x0, P.h, 1.2])], new Vector3(-3, P.h + 0.8, P.z1 + 0.5), 60);
    this.inspectable('window', [this.proxy(P.x1 - 0.6, P.window.y, P.window.z, 0.8)], new Vector3(P.x1 - 0.8, P.window.y + 0.8, P.window.z), 20);
    this.inspectable('companions-dreams', [this.proxy(A.x + 0.3, 2.7, A.z, 0.7), this.proxy(B.x, 2.4, B.z, 0.7)], new Vector3((A.x + B.x) / 2, 3.4, (A.z + B.z) / 2), 20);
    this.inspectFigures();
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const U = this.U;
    const t = ctx.time;
    this.door.rotation.y = -Math.PI / 2 * 0.92 * clamp01(env.prisonDoor);
    // The shaft follows the sun (light enters only by day).
    const sd = U.uSunDir.value;
    const day = U.uDaylight.value;
    this.dir.set(-Math.abs(sd.x) - 0.35, -Math.max(0.25, sd.y), -sd.z * 0.6).normalize();
    this.shaft.aim(this.dir);
    this.shaft.intensity = day * 1.2;
    this.motes.level = 0.25 + day * 0.6;
    this.flame.level = 0.6 + 0.4 * U.uNight.value;
    this.lights[0].intensity = 1.2 + 1.6 * U.uNight.value;

    // Dreams.
    const w = clamp01(env.wineDream);
    const b = clamp01(env.breadDream);
    this.dreamMat.opacity = w * 0.92;
    this.dreamMat2.opacity = b * 0.92;
    this.wine.visible = w > 0.01;
    this.bread.visible = b > 0.01;
    this.wine.rotation.y = t * 0.25;
    this.wine.position.y = 2.7 + Math.sin(t * 0.8) * 0.04;
    this.wineGlow.level = w * 0.45;
    this.breadGlow.level = b * 0.4;
    this.lights[1].intensity = Math.max(w, b) * 1.4;
    for (let i = 0; i < 5; i++) {
      const a = t * (0.9 + i * 0.12) + i * 1.3;
      const peck = smoothstep(0.6, 1, Math.sin(t * 0.7 + i * 2.1));
      const r = 0.55 - peck * 0.35;
      const x = this.breadPos.x + Math.cos(a) * r;
      const z = this.breadPos.z + Math.sin(a) * r;
      const y = this.breadPos.y + 0.35 + Math.sin(t * 1.7 + i) * 0.12 - peck * 0.18;
      this.birds.set(i, x, y, z, -a, b * (0.9 + (i % 2) * 0.2), peck > 0.5 ? 6 : 16, i * 0.3);
    }
    this.birds.mesh.visible = b > 0.05;
    this.birds.commit();
  }
}

/** Chapters in the wilderness, and accounts whose time the Quran does not tell. ARTISTIC beyond the words of the verses. */
import { DodecahedronGeometry, type Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { moves } from '../../controls/solid/things';
import { createRng } from '../../core/noise';
import type { Flames } from '../../gfx/flames';
import { LANDS, WILD } from '../../world/land/lands';
import type { XZ } from '../../world/layout';
import type { Kit, ModelName } from '../Kit';
import { flicker } from '../LightPool';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, column, ring } from '../Troupe';
import { hearth, pitches, tents } from '../props/camp';
import { Critters, strewn } from '../props/critters';
import { Springs } from '../props/springs';
import { gold } from '../props/things';
import { mansion, walledTown } from '../props/walls';

const { camp, rock, edge, cow } = WILD;

/** Clouds, manna and quails, and the rock with its twelve springs (2:57, 2:60-61, 7:160). */
class TwelveSprings extends Scene {
  private readonly flames: Flames;
  private readonly fires: XZ[] = [];
  private readonly quails: Critters;
  private readonly springs: Springs;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const ground = (x: number, z: number): number => stage.ground(x, z);
    const rng = createRng(257);
    const places = pitches(camp, 15, 82, kit.fine ? 30 : 20, 57, (x, z) => Math.hypot(x - rock.x, z - rock.z) > 34 && Math.abs(ground(x + 3, z) - ground(x - 3, z)) < 1.4);
    const t = tents(kit, places, ground, 57);
    this.add(t.object);
    this.obstacles.push(...t.obstacles);
    for (let i = 0; i < 4; i++) {
      const p = places[i * 3];
      const f = { x: p.x + Math.sin(p.yaw) * 5.2, z: p.z + Math.cos(p.yaw) * 5.2 };
      this.fires.push(f);
      const h = hearth(57 + i);
      for (const kind of ['stone', 'wood', 'clay'] as const) this.put(kind, h[kind], f.x, f.z);
    }
    this.flames = this.fire(20);
    // Manna on the ground: small pale grains, close by the tents.
    const spot = { x: camp.x - 4, z: camp.z + 4 };
    const grains = new InstancedMesh(new DodecahedronGeometry(0.011, 0), this.own(new MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.5 })), kit.fine ? 9000 : 3500);
    const m = new Matrix4();
    const q = new Quaternion();
    const [p, s] = [new Vector3(), new Vector3()];
    const heaps = strewn(spot, 9, 90, 5);
    for (let i = 0; i < grains.count; i++) {
      const h = heaps[i % heaps.length];
      const a = rng() * 6.28;
      const d = Math.abs(rng() + rng() - 1) * 0.8;
      p.set(h.x + Math.cos(a) * d, 0, h.z + Math.sin(a) * d);
      p.y = ground(p.x, p.z) + 0.006;
      m.compose(p, q.set(rng(), rng(), rng(), 1).normalize(), s.setScalar(0.7 + rng() * 1.1));
      grains.setMatrixAt(i, m);
    }
    grains.receiveShadow = true;
    grains.computeBoundingSphere();
    this.add(grains);
    this.quails = this.own(new Critters(kit, 'quail', strewn(spot, 11, kit.fine ? 130 : 60, 6, 0.8), ground, 7));
    this.add(this.quails.mesh);
    this.springs = this.own(new Springs(kit, rock, LANDS.wild.look, ground));
    this.add(this.springs.object);
    const roles: Role[] = [];
    // Gathering in the morning.
    for (const r of ring(spot, 2.2, 8.5, { n: 17, seed: 58, models: ['womanKneeling', 'kneeling', 'woman', 'womanKneeling', 'man'], face: rng() * 6, apart: 1.7 })) {
      r.face = rng() * 6.28;
      r.seen = [-10, 13];
      roles.push(r);
    }
    // Twelve tribes round the rock, each toward its own side; when the water comes each goes to its place.
    this.springs.pools.forEach((pool, i) => {
      const [dx, dz] = [pool.x - rock.x, pool.z - rock.z];
      const l = Math.hypot(dx, dz);
      const c = { x: rock.x + (dx / l) * 25, z: rock.z + (dz / l) * 25 };
      const group = ring(c, 0, 4.7, { n: kit.fine ? 15 : 9, seed: 600 + i, face: rock, children: 0.2, apart: 1.05 });
      for (const [k, b] of group.entries()) {
        b.seen = [12, 999];
        if (k < 7) {
          const a = Math.atan2(dz, dx) + (k - 3) * 0.55;
          const to = { x: pool.x + Math.cos(a) * 2.25, z: pool.z + Math.sin(a) * 2.25 };
          b.walks = [{ at: 34.5 + rng() * 3, points: [{ x: b.x, z: b.z }, to], speed: 1.15 }];
          b.turns = [{ at: 39.5 + rng() * 2.4, model: b.model === 'woman' ? 'womanKneeling' : b.model === 'man' && k % 2 ? 'kneeling' : b.model, face: pool }];
        }
        roles.push(b);
      }
      for (const b of ring({ x: rock.x + (dx / l) * 32, z: rock.z + (dz / l) * 32 }, 0, 3, { n: 3, seed: 700 + i, models: ['sheep', 'goat', 'sheep'], face: rock, apart: 1.4 })) {
        b.seen = [12, 999];
        b.walks = [{ at: 41 + rng() * 3, points: [{ x: b.x, z: b.z }, { x: pool.x + (dx / l) * (2.4 + rng()) + (rng() - 0.5) * 3, z: pool.z + (dz / l) * (2.4 + rng()) + (rng() - 0.5) * 3 }], speed: 0.9 }];
        roles.push(b);
      }
    });
    const front = { x: rock.x - 4.9, z: rock.z - 3.6 };
    roles.push({
      model: 'musa', x: front.x - 9, z: front.z - 6.6, seen: [12, 999], face: rock,
      walks: [{ at: 17, points: [{ x: front.x - 9, z: front.z - 6.6 }, front], speed: 1.15 }, { at: 48, points: [front, { x: front.x - 3, z: front.z - 4 }], speed: 1 }],
      turns: [{ at: 27.2, model: 'musaRaised', face: rock }, { at: 29.4, model: 'musaStriking', face: rock }, { at: 33.5, model: 'musa', face: rock }],
    });
    this.people(roles, 260);
  }

  protected play({ t, time, dt, night }: SceneFrame): void {
    this.quails.mesh.visible = t < 13;
    if (t < 13) this.quails.update(time, ramp(t, -4, 9));
    this.springs.run(ramp(t, 29.8, 40) ** 1.2);
    this.fires.forEach((f, k) => {
      const y = this.stage.ground(f.x, f.z) + 0.12;
      for (let i = 0; i < 3; i++) this.flames.add(f.x + Math.cos(i * 2.1) * 0.15, y, f.z + Math.sin(i * 2.1) * 0.15, 0.5 + 0.5 * night, (k * 0.3 + i * 0.2) % 1);
      this.kit.lights.shine(f.x, y + 1.3, f.z, night * 70 * flicker(time, k));
    });
    if (dt > 0 && t > 29.5 && t < 31.5 && Math.random() < dt * 30) this.kit.puffs.emit({ x: rock.x - 3.6, y: this.stage.ground(rock.x, rock.z) + 1.4, z: rock.z - 2.6, count: 2, spread: 0.8, vel: [-0.6, 0.6, -0.5], velSpread: 0.9, life: [1.4, 2.6], size: [0.3, 1.8], color: [0.75, 0.68, 0.56], kind: 0, thick: 0.6, ground: -99 });
    this.sound.water = 0.95 * ramp(t, 30, 38);
    this.sound.crowd = 0.25 + 0.4 * swell(t, 33, 37, 46, 58);
    this.sound.birds = 0.5 * (1 - ramp(t, 12, 15));
    this.sound.flock = 0.25;
  }
}

/** Before the holy land; "we are sitting here"; and forty years of wandering (5:20-26). */
class TheHolyLand extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const ground = (x: number, z: number): number => stage.ground(x, z);
    const rng = createRng(521);
    this.add(walledTown(kit, { x: 24, z: -520 }, 58, 0.05, ground, 5));
    const m = { x: edge.x, z: edge.z + 3 };
    const folk = ring({ x: edge.x, z: edge.z + 22 }, 0, 15.5, { n: kit.fine ? 170 : 100, seed: 521, face: m, children: 0.14, apart: 1.02, accept: (x, z) => Math.hypot(x - m.x, z - m.z) > 6.5 && Math.hypot(x - edge.x + 0.6, z - edge.z - 11.6) > 2.6 });
    for (const p of folk) {
      p.seen = [-10, 44.4];
      const at = 33.5 + rng() * 4.5;
      p.turns = [{ at, model: p.model === 'woman' ? 'womanSeated' : p.model === 'elder' ? 'elderSeated' : 'seated' }];
    }
    const two: Role[] = [-1, 1].map((s) => ({
      model: 'man', x: edge.x + s * 1.4 + 6.4, z: edge.z + 12.5, face: m, seen: [-10, 44.4],
      walks: [{ at: 22.5, points: [{ x: edge.x + s * 1.4 + 6.4, z: edge.z + 12.5 }, { x: edge.x + 3.6 + s * 0.8, z: edge.z + 7.4 }], speed: 1.05 }],
      turns: [{ at: 22.6, model: 'man', face: { x: edge.x + 2, z: edge.z + 24 } }],
    }));
    // The years: one way after another over the bare land.
    const roads: XZ[][] = [
      [{ x: 260, z: 178 }, { x: 150, z: 150 }, { x: 60, z: 140 }, { x: -40, z: 150 }, { x: -140, z: 168 }, { x: -270, z: 180 }],
      [{ x: -270, z: 118 }, { x: -120, z: 112 }, { x: 0, z: 128 }, { x: 120, z: 158 }, { x: 260, z: 196 }],
    ];
    const models: ModelName[] = ['man', 'woman', 'bearer', 'jar', 'packed camel', 'elder', 'woman', 'packed donkey', 'sheep', 'goat', 'sheep'];
    const wander: Role[] = [];
    roads.forEach((road, i) => {
      for (const r of column(road, { n: kit.fine ? 190 : 100, seed: 540 + i, models, speed: 1.2, width: 9, spread: 230, at: -250, children: 0.16 })) {
        r.seen = i ? [54.4, 999] : [43.8, 54.6];
        wander.push(r);
      }
    });
    this.people([
      {
        model: 'musa', ...m, face: { x: edge.x, z: edge.z + 24 }, seen: [-10, 999],
        walks: [{ at: 43.9, points: [{ x: 96, z: 143 }, { x: 60, z: 140 }, { x: -40, z: 150 }], speed: 1.2 }, { at: 54.4, points: [{ x: 60, z: 143 }, { x: 120, z: 158 }, { x: 260, z: 196 }], speed: 1.2 }],
        turns: [{ at: 11.5, model: 'musa', face: { x: 24, z: -520 } }, { at: 21, model: 'musa', face: { x: edge.x, z: edge.z + 24 } }],
      },
      ...two, ...folk, ...wander,
    ], 526);
  }

  protected play({ t, dt }: SceneFrame): void {
    if (dt > 0 && t > 44 && Math.random() < dt * 8) {
      const x = -60 + Math.random() * 180;
      const z = 146 + (Math.random() - 0.5) * 14;
      this.kit.puffs.emit({ x, y: this.stage.ground(x, z) + 0.2, z, count: 1, spread: 5, spreadY: 0.2, vel: [-0.6, 0.3, 0.2], velSpread: 0.4, life: [5, 9], size: [2, 8], color: [0.7, 0.58, 0.42], kind: 0, thick: 0.16, ground: this.stage.ground(x, z) });
    }
    this.sound.crowd = 0.35 * (1 - ramp(t, 30, 44)) + 0.3 * swell(t, 32, 35, 39, 43);
    this.sound.wind = 0.3 + 0.4 * ramp(t, 42, 48);
    this.sound.flock = 0.35 * ramp(t, 43, 47);
  }
}

/** The cow (2:67-73). Neither the slaughter nor the slain is shown: only the shroud, and the people around it. */
class TheCow extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const ground = (x: number, z: number): number => stage.ground(x, z);
    const rng = createRng(267);
    const places = pitches({ x: cow.x, z: cow.z }, 27, 62, kit.fine ? 13 : 9, 67, (x, z) => x < cow.x + 14 && Math.abs(ground(x + 3, z) - ground(x - 3, z)) < 1.6);
    const t = tents(kit, places, ground, 67);
    this.add(t.object);
    this.obstacles.push(...t.obstacles);
    const m = { x: cow.x, z: cow.z };
    const folk = ring({ x: m.x - 2, z: m.z + 7 }, 0, 9.5, { n: 44, seed: 68, face: m, children: 0.1, apart: 1.1, accept: (x, z) => Math.hypot(x - m.x, z - m.z) > 3.4 });
    for (const p of folk) p.seen = [-10, 12.6];
    // Three cows in the pasture: an old one, a young one, and one between the two.
    const field = { x: cow.x + 58, z: cow.z - 10 };
    const herd: Role[] = [
      { model: 'cow', x: field.x - 4.4, z: field.z + 0.6, face: 0.9, tint: 0x9d948c, scale: 1.08, seen: [11.6, 25] },
      { model: 'cow', x: field.x + 5.4, z: field.z + 1.6, face: -0.9, tint: 0xffe2c8, scale: 0.56, seen: [11.6, 25] },
      ...ring({ x: field.x - 8, z: field.z - 26 }, 0, 14, { n: 13, seed: 69, models: ['cattle', 'cow'], face: 1, apart: 4 }).map((r): Role => ({ ...r, face: rng() * 6.28, tint: [0xffffff, 0xd8b99a, 0xb79a84][Math.floor(rng() * 3)], seen: [11.6, 45] })),
    ];
    // Bright yellow, pleasing to those who look (2:69).
    const yellow: Role = {
      model: 'yellow cow', x: field.x + 0.4, z: field.z - 0.6, face: 0.35, tint: 0xffffff, scale: 0.98, seen: [11.6, 49],
      walks: [{ at: 24.6, points: [{ x: field.x - 7, z: field.z + 5 }, { x: field.x + 1, z: field.z + 6.4 }, { x: field.x + 10, z: field.z + 4.6 }], speed: 0.62 }, { at: 37, points: [{ x: cow.x + 15, z: cow.z + 1 }, { x: cow.x + 8, z: cow.z + 3 }, { x: cow.x + 2, z: cow.z + 4 }], speed: 0.95 }],
    };
    const lookers: Role[] = ring({ x: field.x + 2, z: field.z + 14 }, 0, 5, { n: 11, seed: 70, face: { x: field.x + 2, z: field.z + 5 }, apart: 1.1 }).map((r): Role => ({ ...r, seen: [24.6, 37.2] }));
    const leading: Role[] = [[2.4, -0.7], [2.2, 1.1], [-3.4, 0.9], [-3.8, -1.1], [-5.2, 0.2]].map(([a, b]) => ({
      model: a > 0 ? 'man' : 'elder', x: cow.x + 15 - a, z: cow.z + 1 + b, seen: [37, 49],
      walks: [{ at: 37, points: [{ x: cow.x + 15 - a, z: cow.z + 1 + b }, { x: cow.x + 8 - a, z: cow.z + 3 + b }, { x: cow.x + 2 - a, z: cow.z + 4 + b }], speed: 0.95 }],
    }));
    const waiting = ring({ x: cow.x - 8, z: cow.z + 5 }, 0, 7, { n: 26, seed: 71, face: { x: cow.x + 14, z: cow.z + 1 }, apart: 1.1 }).map((r): Role => ({ ...r, seen: [37, 49] }));
    // The slain man beneath his shroud; those around him accuse one another.
    const shroud = { x: cow.x - 6, z: cow.z - 8 };
    const mourners = ring(shroud, 1.9, 6.6, { n: 34, seed: 72, face: shroud, apart: 1, models: ['man', 'woman', 'man', 'elder', 'kneeling', 'womanKneeling'] }).map((r, i): Role => ({ ...r, face: i % 3 === 1 ? rng() * 6.28 : r.face, seen: [48.6, 999] }));
    this.people([
      {
        model: 'musa', ...m, face: { x: m.x - 2, z: m.z + 8 },
        walks: [{ at: 37, points: [{ x: cow.x - 3.4, z: cow.z + 1.4 }, { x: cow.x - 3, z: cow.z + 1.6 }], speed: 1 }, { at: 48.8, points: [{ x: shroud.x + 3.2, z: shroud.z + 4.6 }, { x: shroud.x + 1.1, z: shroud.z + 1.7 }], speed: 0.8 }],
        turns: [{ at: 37, model: 'musa', face: { x: cow.x + 14, z: cow.z + 2 } }, { at: 48.8, model: 'musa', face: shroud }],
        seen: [-10, 999],
      },
      ...folk, ...herd, yellow, ...lookers, ...leading, ...waiting,
      { model: 'lying', ...shroud, face: 1.2, seen: [48.6, 999] },
      ...mourners,
    ], 267);
  }

  protected play({ t }: SceneFrame): void {
    this.sound.crowd = 0.45 * (1 - ramp(t, 11, 13)) + 0.35 * ramp(t, 36, 39);
    this.sound.birds = 0.4;
    this.sound.wind = 0.2;
  }
}

/** Qarun and his treasures; the earth swallows him and his house (28:76-82). */
class Qarun extends Scene {
  private readonly house: Group;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(2876);
    this.house = this.add(moves(mansion(kit)));
    this.house.position.set(cow.x, stage.ground(cow.x, cow.z), cow.z);
    this.house.rotation.order = 'YXZ';
    // Open chests of gold in the court.
    const metal = this.own(new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.92 }));
    const heap = kit.solid('stone', gold(170, 0.85, rng));
    heap.material = metal;
    heap.position.set(2.6, 0.02, 3.4);
    const heap2 = kit.solid('stone', gold(130, 0.7, rng));
    heap2.material = metal;
    heap2.position.set(4.6, 0.02, 2.2);
    this.house.add(heap, heap2);
    const roles: Role[] = [];
    const [cx, cz] = [cow.x, cow.z];
    // Strong men who can hardly carry the keys.
    for (let i = 0; i < 9; i++) {
      // Three abreast there is just room in the gate.
      const [x, z] = [cx - 1.15 + (i % 3) * 1.15, cz + 8 - Math.floor(i / 3) * 1.7];
      roles.push({ model: 'bearer', x, z, walks: [{ at: -3, points: [{ x, z }, { x, z: z + 22 }], speed: 0.72 }], seen: [-10, 12.7] });
    }
    const lookers = (seen: readonly [number, number], n: number, seed: number, z0: number): Role[] => ring({ x: cx, z: cz + z0 }, 5, 14, { n, seed, face: { x: cx, z: cz + z0 }, apart: 1.1, children: 0.12, accept: (x, z) => Math.abs(x - cx) > 4.6 && z > cz + 14 }).map((r) => ({ ...r, seen }));
    roles.push(...lookers([-10, 12.7], 34, 281, 22));
    // Those who counsel him before his gate.
    roles.push({ model: 'elder', x: cx, z: cz + 13.4, face: 0, seen: [12.3, 25.6], tint: 0xf2ead8 });
    for (const s of [-1, 1]) roles.push({ model: 'soldier', x: cx + s * 1.9, z: cz + 13, face: 0, seen: [12.3, 25.6] });
    roles.push(...ring({ x: cx, z: cz + 18.4 }, 0, 3.4, { n: 13, seed: 283, face: { x: cx, z: cz + 13.4 }, models: ['elder', 'man', 'man'], apart: 1 }).map((r): Role => ({ ...r, seen: [12.3, 25.6] })));
    // He comes out in his splendour.
    const road = [{ x: cx, z: cz + 6 }, { x: cx, z: cz + 24 }, { x: cx + 7, z: cz + 42 }, { x: cx + 26, z: cz + 60 }];
    const train: Array<[ModelName, number, number]> = [];
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) train.push(['soldier', i * 1.8, s * 1.3]);
    train.push(['rider', 14, 0]);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) train.push([i % 2 ? 'jar' : 'bearer', 19 + i * 1.9, s * 1.3]);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) train.push(['rider', 33 + i * 4.2, s * 1.7]);
    // Jars stand where the last of them would wait.
    const beforeJars = { x: cx - 3.9, z: cz + 1.5 };
    for (const [model, back, side] of train) {
      let points = road.map((p) => ({ x: p.x + side, z: p.z }));
      // Whoever is not out yet when they are first seen comes from farther back in the court; the last riders wait along its sides and go out close together.
      const behind = back - (25.2 - 7) * 1.05;
      const s = Math.sign(side);
      if (model === 'rider' && behind > 0) points = [back > 45 && s < 0 ? beforeJars : { x: cx + s * 6.6, z: cz + 6.4 - (back - 33) * 0.71 }, { x: cx + s * 3.7, z: cz + 6.2 }, { x: cx + s * 0.94, z: cz + 8.6 }, { x: cx + s * 0.94, z: cz + 14 }, ...points.slice(1)];
      else if (behind > 0) points.unshift({ x: cx + side, z: cz + 6 - Math.min(7, behind) });
      // He passes before the gate when his turn in the train has come.
      const lead = points.slice(0, -3).reduce((sum, p, i) => sum + Math.hypot(points[i + 1].x - p.x, points[i + 1].z - p.z), 0);
      roles.push({ model, ...points[0], face: 0, seen: [25.2, 40.4], ...(back === 14 && { tint: 0xfff6e6, scale: 1.05 }), walks: [{ at: 7 + (back + 18 - lead) / 1.05, points, speed: 1.05 }] });
    }
    roles.push(...lookers([25.2, 40.4], 46, 284, 26));
    // Afterward: the bare place, and those who had wished to be like him.
    roles.push(...ring({ x: cx, z: cz + 2 }, 15, 24, { n: 54, seed: 285, face: { x: cx, z: cz }, from: -1.9, to: 1.9, apart: 1.1, children: 0.1 }).map((r): Role => ({ ...r, seen: [50.5, 999] })));
    this.people(roles, 2879);
  }

  protected play({ t, time, dt }: SceneFrame): void {
    const k = ramp(t, 41.5, 50);
    const sink = k ** 1.5;
    const quake = swell(t, 40.4, 41.6, 48.5, 50.5);
    const y = this.stage.ground(cow.x, cow.z);
    this.house.position.set(cow.x + quake * 0.06 * Math.sin(time * 41), y - sink * 17.5, cow.z + quake * 0.06 * Math.sin(time * 37 + 1));
    this.house.rotation.set(0.05 * sink * Math.sin(1 + k * 2), 0, -0.07 * swell(k, 0, 0.5, 0.8, 1.2));
    this.house.visible = sink < 0.995;
    if (dt > 0 && quake > 0.05) {
      const n = Math.floor(dt * 95 * quake + Math.random());
      for (let i = 0; i < n; i++) {
        const side = Math.floor(Math.random() * 4);
        const u = (Math.random() - 0.5) * 2;
        const [px, pz] = side < 2 ? [u * 15.5, side ? 12.5 : -13] : [side === 2 ? 15.5 : -15.5, u * 12.5];
        this.kit.puffs.emit({ x: cow.x + px, y: y + 0.4, z: cow.z + pz, count: 1, spread: 1.6, spreadY: 0.4, vel: [px * 0.09, 1.7, pz * 0.09], velSpread: 0.9, life: [4.5, 9], size: [2.5, 15], color: [0.68, 0.56, 0.41], kind: 0, thick: 0.85, ground: y });
        if (Math.random() < 0.3) this.kit.puffs.emit({ x: cow.x + px, y: y + 0.3, z: cow.z + pz, count: 3, spread: 1, vel: [px * 0.1, 4, pz * 0.1], velSpread: 1.8, life: [1.4, 2.4], size: [0.2, 0.3], color: [0.45, 0.36, 0.26], kind: 2, ground: y });
      }
    }
    this.sound.rumble = swell(t, 40.2, 41.6, 48, 53);
    this.sound.crowd = 0.45 * (1 - ramp(t, 40, 42)) + 0.25 * ramp(t, 52, 55);
    this.sound.wind = 0.2 + 0.3 * ramp(t, 50, 54);
  }
}

export const twelveSprings = (kit: Kit, stage: Stage): Scene => new TwelveSprings(kit, stage);
export const theHolyLand = (kit: Kit, stage: Stage): Scene => new TheHolyLand(kit, stage);
export const theCow = (kit: Kit, stage: Stage): Scene => new TheCow(kit, stage);
export const qarun = (kit: Kit, stage: Stage): Scene => new Qarun(kit, stage);

/** Chapters at the mount. ARTISTIC beyond the words of the verses; where the mount is, the Quran does not say. */
import { Color, type Mesh, MeshStandardMaterial } from 'three';
import { moves } from '../../controls/solid/things';
import { createRng } from '../../core/noise';
import { FaceLight } from '../../gfx/faceLight';
import type { Flames } from '../../gfx/flames';
import type { XZ } from '../../world/layout';
import type { LandStage } from '../LandStage';
import { LANDS, MOUNT } from '../../world/land/lands';
import type { Kit } from '../Kit';
import { flicker } from '../LightPool';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, column, ring } from '../Troupe';
import { hearth, pitches, tents } from '../props/camp';
import { crag } from '../props/crag';
import { Serpent, wayThrough } from '../props/serpent';
import { gold, sandals, slab } from '../props/things';

const { halt, tree, camp, ledge, falling } = MOUNT;

/** The fire on the side of the mount, the call from the tree, and the staff (20:9-23, 27:7-12, 28:29-32). */
class TheFire extends Scene {
  private readonly light: FaceLight;
  private readonly leaves: Array<[number, number, number, number]> = [];
  private readonly serpent: Serpent;
  private readonly way: (d: number) => XZ;
  private readonly at: XZ = { x: tree.x - 7.6, z: tree.z - 6.2 };

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(2030);
    this.light = this.own(new FaceLight(kit.uniforms, 40, 0, [1, 0.86, 0.6]));
    this.add(this.light.mesh);
    const y = stage.ground(tree.x, tree.z);
    for (let i = 0; i < 30; i++) {
      const a = rng() * 6.28;
      const r = Math.sqrt(rng()) * 3;
      this.leaves.push([tree.x + Math.cos(a) * r, y + 3.4 + rng() * 3.4, tree.z + Math.sin(a) * r, 0.9 + rng() * 1.5]);
    }
    const { at } = this;
    const shoes = this.put('wood', sandals(), at.x - 2.6, at.z - 1.5, { yaw: 0.9 });
    shoes.visible = true;
    this.shoes = shoes;
    this.serpent = this.own(new Serpent(kit));
    this.add(this.serpent.mesh);
    // From where it was thrown, about on the open ground, and back.
    this.way = wayThrough([{ x: at.x + 0.2, z: at.z + 1.2 }, { x: at.x + 2.6, z: at.z + 2.3 }, { x: at.x + 4.4, z: at.z + 0.6 }, { x: at.x + 3.4, z: at.z - 2.6 }, { x: at.x + 0.4, z: at.z - 3.4 }, { x: at.x - 2.4, z: at.z - 1.4 }, { x: at.x - 3.4, z: at.z + 1.6 }, { x: at.x - 1.2, z: at.z + 3.8 }, { x: at.x + 2.2, z: at.z + 4.2 }, { x: at.x + 5, z: at.z + 3 }]);
    this.people([
      {
        model: 'musa', x: halt.x + 5.4, z: halt.z + 2.4, face: tree,
        walks: [
          { at: 11, points: [{ x: halt.x + 5.4, z: halt.z + 2.4 }, { x: halt.x + 15, z: halt.z + 9 }], speed: 1.25 },
          { at: 14.9, points: [{ x: 214, z: 193 }, { x: 226, z: 203 }, { x: 240, z: 214 }], speed: 1.3 },
          { at: 25.9, points: [{ x: at.x - 6.5, z: at.z - 4.6 }, { x: at.x - 1.6, z: at.z - 1.0 }, at], speed: 1.0 },
          { at: 40.6, points: [at, { x: at.x - 5, z: at.z - 3 }, { x: at.x - 11, z: at.z - 7.4 }], speed: 3 },
          { at: 47.4, points: [{ x: at.x - 11, z: at.z - 7.4 }, { x: at.x - 4, z: at.z - 1.8 }, { x: at.x - 1, z: at.z - 0.2 }], speed: 1.6 },
        ],
        turns: [{ at: 1, model: 'musa', face: tree }, { at: 36.2, model: 'musaYoung', face: tree }, { at: 54.5, model: 'musaHand', face: tree }],
      },
      // His family, wrapped in their cloaks, and what they travel with. No fire: the night is cold.
      { model: 'womanSeated', x: halt.x - 0.6, z: halt.z + 0.4, face: 1.5 },
      { model: 'womanSeated', x: halt.x - 1.5, z: halt.z + 1.4, face: 1.3, scale: 0.62 },
      { model: 'seated', x: halt.x - 0.2, z: halt.z + 2.1, face: 1.4, scale: 0.55 },
      { model: 'packed camel', x: halt.x - 5.2, z: halt.z - 2.6, face: 0.9 },
      { model: 'packed donkey', x: halt.x - 3.6, z: halt.z + 5.4, face: 2.0 },
      ...ring({ x: halt.x - 8, z: halt.z + 7 }, 0, 4.4, { n: 9, seed: 14, models: ['goat', 'sheep', 'goat'], face: 1.2, apart: 1.3 }),
    ], 2010);
  }

  private readonly shoes: Mesh;

  protected play({ t, time, night }: SceneFrame): void {
    const breath = 1 + 0.06 * Math.sin(time * 0.8);
    const near = ramp(t, 14, 26);
    this.light.begin();
    for (const [i, [x, y, z, s]] of this.leaves.entries()) this.light.add(x, y, z, [0, 1, 0], s * 1.7, (0.3 + 0.12 * Math.sin(time * 0.7 + i * 2.1)) * breath);
    // From afar it is one light on the slope.
    this.light.add(tree.x, this.stage.ground(tree.x, tree.z) + 4.6, tree.z, [0, 1, 0], 15 - 6 * near, 1.2 - 0.6 * near);
    this.light.end();
    const y = this.stage.ground(tree.x, tree.z);
    this.kit.lights.shine(tree.x - 2.6, y + 3.4, tree.z - 2.2, 64 * breath * (0.35 + 0.65 * night), 0xffdca4, 80);
    this.kit.lights.shine(tree.x + 3, y + 6, tree.z + 3, 52 * breath, 0xffe2b4, 60);
    this.shoes.visible = t > 26;
    const k = ramp(t, 37, 39) * (1 - ramp(t, 51.2, 52.6));
    if (t > 36.3 && t < 53.6) {
      const go = t < 38 ? 0 : t < 51 ? (t - 38) * 1.35 : 13 * 1.35;
      this.serpent.update({ way: this.way, at: 1.6 + go, length: 1.65 + 2.5 * k, k, ground: (x, z) => this.stage.ground(x, z), rise: 0.42 * swell(t, 43, 45, 48.5, 51) });
    } else this.serpent.hide();
    this.sound.wind = 0.3;
    this.sound.fire = 0;
  }
}

/** What is common to the chapters in the camp below the mountain. */
abstract class CampScene extends Scene {
  protected readonly flames: Flames;
  protected readonly fires: XZ[] = [];
  protected readonly places: ReturnType<typeof pitches>;

  constructor(kit: Kit, stage: Stage, open: number, count: number) {
    super(kit, stage);
    const c = { x: camp.x, z: camp.z };
    this.places = pitches(c, open, 84, Math.round(count * (kit.fine ? 1 : 0.7)), 711, (x, z) => Math.abs(stage.ground(x + 3, z) - stage.ground(x - 3, z)) < 1.4 && !(x > camp.x + 8 && Math.abs(z - camp.z - (x - camp.x) * 1.2) < 11));
    const t = tents(kit, this.places, (x, z) => stage.ground(x, z), 71);
    this.add(t.object);
    this.obstacles.push(...t.obstacles);
    for (let i = 0; i < 5; i++) {
      const p = this.places[i * 3 + 1];
      const f = { x: p.x + Math.sin(p.yaw) * 5.2, z: p.z + Math.cos(p.yaw) * 5.2 };
      this.fires.push(f);
      const h = hearth(80 + i);
      for (const kind of ['stone', 'wood', 'clay'] as const) this.put(kind, h[kind], f.x, f.z);
    }
    this.flames = this.fire(40);
  }

  protected burn(time: number, night: number, first = 0): void {
    this.fires.forEach((f, k) => {
      const y = this.stage.ground(f.x, f.z) + 0.12;
      const s = 0.3 + 0.7 * night;
      for (let i = 0; i < 4; i++) this.flames.add(f.x + Math.cos(i * 1.57 + k) * (i ? 0.22 : 0), y, f.z + Math.sin(i * 1.57 + k) * (i ? 0.22 : 0), (i ? 0.7 : 1.1) * s, (k * 0.31 + i * 0.17) % 1);
      if (k >= first) this.kit.lights.shine(f.x, y + 1.4, f.z, night * 75 * flicker(time, k));
    });
  }
}

/** Thirty nights and ten more; the mountain levelled to dust; the tablets (7:142-145). */
class TheAppointment extends CampScene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage, 17, 26);
    const people = ring(camp, 3.2, 15, { n: 34, seed: 142, face: { x: camp.x + 9, z: camp.z + 11 }, children: 0.2, apart: 1.2, accept: (x, z) => z - camp.z < (x - camp.x) * 1.2 + 14 });
    this.people([
      {
        model: 'musa', x: camp.x + 7, z: camp.z + 9, face: camp,
        walks: [
          { at: 5, points: [{ x: camp.x + 7, z: camp.z + 9 }, { x: camp.x + 22, z: camp.z + 28 }], speed: 1.15 },
          { at: 11.9, points: [{ x: 150, z: 118 }, { x: 170, z: 134 }, { x: 184, z: 146 }], speed: 1.1 },
          { at: 23.9, points: [{ x: ledge.x - 1.6, z: ledge.z + 0.6 }, { x: ledge.x - 2.4, z: ledge.z }], speed: 0.8 },
        ],
        turns: [{ at: 4.4, model: 'musa' }, { at: 24.4, model: 'musaPraying', face: falling }, { at: 41.5, model: 'musaFallen', face: falling }, { at: 51.9, model: 'musaTablets', face: { x: ledge.x + 7, z: ledge.z + 8 } }],
      },
      ...people,
    ], 142);
  }

  override restart(): void {
    this.last = -1;
  }

  private last = -1;

  protected play({ t, time, night, dt }: SceneFrame): void {
    this.burn(time, night);
    const fall = ramp(t, 37.5, 47);
    if (Math.abs(fall - this.last) > 0.0005) {
      (this.stage as LandStage).setFall(fall);
      this.last = fall;
    }
    if (dt > 0 && t > 37.2 && t < 48) {
      const y = this.stage.ground(falling.x, falling.z);
      const n = Math.max(1, Math.round(dt * 46));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28;
        const r = Math.sqrt(Math.random()) * 520;
        const top = 30 + (y - 30) * (1 - fall) * (1 - r / 640);
        this.kit.puffs.emit({ x: falling.x + Math.cos(a) * r, y: top * (0.5 + Math.random() * 0.6), z: falling.z + Math.sin(a) * r, count: 1, spread: 40, spreadY: 20, vel: [Math.cos(a) * 12, 5, Math.sin(a) * 12], velSpread: 7, life: [9, 17], size: [90, 330], color: [0.55, 0.43, 0.33], kind: 0, thick: 0.75, ground: 20 });
      }
    }
    this.sound.crowd = 0.25 * (1 - ramp(t, 9, 12));
    this.sound.rumble = swell(t, 36.5, 39, 45, 51);
    this.sound.wind = 0.25 + 0.3 * ramp(t, 24, 30);
  }
}

/**
 * The calf (7:148, 20:85-98). It is not displayed: only a glint among the people who sit around it, seen from
 * behind them and from afar; then the fire in which it is burnt, and its dust in the wind.
 */
class TheCalf extends CampScene {
  private readonly glint: Mesh;
  private readonly heap: Mesh;
  private readonly spot: XZ = { x: camp.x - 2, z: camp.z - 2 };

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage, 20, 26);
    const rng = createRng(2088);
    const metal = new MeshStandardMaterial({ vertexColors: true, color: new Color(1, 1, 1), roughness: 0.32, metalness: 0.9 });
    this.own(metal);
    const pile = gold(70, 0.55, rng);
    this.heap = this.kit.solid('stone', pile);
    this.heap.material = metal;
    this.heap.position.set(this.spot.x, stage.ground(this.spot.x, this.spot.z), this.spot.z);
    this.add(this.heap);
    // Something low and golden behind the backs, without a shape that could be made out.
    this.glint = this.kit.solid('stone', gold(130, 0.62, rng));
    this.glint.material = metal;
    this.glint.position.copy(this.heap.position);
    this.glint.scale.set(1.25, 1.5, 0.8);
    this.add(this.glint);
    const roles: Role[] = [];
    // They bring their ornaments; then they stay sitting around it.
    for (const b of ring(this.spot, 2.6, 13, { n: 92, seed: 85, models: ['seated', 'womanSeated', 'elderSeated', 'seated', 'womanSeated', 'kneeling'], apart: 1.05 })) {
      b.seen = [11.4, 38];
      roles.push(b);
    }
    for (const b of ring(this.spot, 1.7, 6, { n: 26, seed: 86, apart: 1 })) {
      const [dx, dz] = [b.x - this.spot.x, b.z - this.spot.z];
      b.walks = [{ at: -3 + rng() * 7, points: [{ x: this.spot.x + dx * 2.6, z: this.spot.z + dz * 2.6 }, { x: b.x, z: b.z }], speed: 0.95 }];
      b.seen = [-10, 12];
      roles.push(b);
    }
    // When he comes back they have risen and draw away to both sides.
    const back = ring(this.spot, 5.5, 16, { n: 84, seed: 90, apart: 1.1, children: 0.12, accept: (x, z) => Math.abs((x - this.spot.x) * 0.77 - (z - this.spot.z) * 0.64) > 2.3 });
    for (const b of back) {
      const [dx, dz] = [b.x - this.spot.x, b.z - this.spot.z];
      const l = Math.hypot(dx, dz);
      b.seen = [36, 999];
      b.face = { x: this.spot.x + 5, z: this.spot.z + 6 };
      b.walks = [{ at: 37 + rng() * 5, points: [{ x: b.x, z: b.z }, { x: b.x + (dx / l) * 3, z: b.z + (dz / l) * 3 }], speed: 0.8 }];
      b.turns = [{ at: 43, model: b.model, face: this.spot }];
      roles.push(b);
    }
    roles.push({
      model: 'musa', x: camp.x + 66, z: camp.z + 82, seen: [34, 999], face: this.spot,
      walks: [{ at: 34, points: [{ x: camp.x + 40, z: camp.z + 50 }, { x: camp.x + 24, z: camp.z + 30 }, { x: camp.x + 12, z: camp.z + 14 }, { x: camp.x + 4.4, z: camp.z + 5.4 }], speed: 1.9 }],
      turns: [{ at: 64, model: 'musa', face: this.spot }],
    });
    this.people(roles, 850);
  }

  protected play({ t, time, night, dt }: SceneFrame): void {
    this.burn(time, night, 1);
    const made = ramp(t, 9, 12);
    this.heap.visible = t < 12;
    this.heap.scale.setScalar(0.5 + 0.5 * ramp(t, 0, 8));
    const { x, z } = this.spot;
    const y = this.stage.ground(x, z);
    const burnt = ramp(t, 47.5, 56);
    this.glint.visible = t >= 12 && t < 35;
    this.glint.scale.set(1.25 * (1 - burnt * 0.5), 1.5 * (1 - burnt), 0.8);
    if (made > 0 && t < 36) this.kit.lights.shine(x, y + 2, z, 26, 0xffc470, 16);
    const blaze = swell(t, 45.4, 46.9, 57, 61);
    if (blaze > 0.02) {
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4;
        const r = 0.16 * Math.sqrt(i) * 2;
        this.flames.add(x + Math.cos(a) * r, y + 0.1, z + Math.sin(a) * r, (2.4 - r * 1.1) * blaze, (i * 0.37) % 1);
      }
      this.kit.lights.shine(x, y + 2.4, z, 260 * blaze * flicker(time, 3));
      if (dt > 0 && Math.random() < dt * 9) this.kit.puffs.emit({ x, y: y + 2.4, z, count: 1, spread: 0.5, vel: [0.5, 2.6, 0.2], velSpread: 0.4, life: [6, 9], size: [0.9, 7], color: [0.17, 0.16, 0.15], kind: 1, thick: 0.9, ground: y });
    }
    // What is left of it, blown away.
    if (dt > 0 && t > 57.5 && t < 66 && Math.random() < dt * 14) this.kit.puffs.emit({ x, y: y + 0.4, z, count: 1, spread: 0.8, spreadY: 0.2, vel: [4.4, 1.5, -1.6], velSpread: 0.7, life: [4, 7], size: [0.5, 5], color: [0.42, 0.37, 0.3], kind: 0, thick: 0.6, ground: y });
    this.sound.crowd = 0.7 * (1 - 0.8 * ramp(t, 36, 42));
    this.sound.fire = 0.2 + 0.8 * blaze;
    this.sound.wind = 0.2 + 0.6 * ramp(t, 56, 60);
  }
}

/** The tablets taken up, the seventy, and the mountain above the people like a canopy (7:154-155, 7:171, 2:63-64). */
class RaisedMountain extends CampScene {
  private readonly rock: Mesh;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage, 26, 24);
    this.rock = crag(kit, [150, 46, 118], LANDS.mount.look);
    this.own(this.rock.material as MeshStandardMaterial);
    this.add(moves(this.rock));
    const rng = createRng(171);
    const roles: Role[] = [];
    const up = { x: 96, z: 70 };
    // Seventy men, chosen, on the way up; the tremor throws them down.
    const men = ring(up, 0, 13, { n: 70, seed: 70, models: ['man', 'elder', 'man'], face: { x: up.x + 30, z: up.z + 26 }, apart: 1.25 });
    for (const m of men) {
      m.walks = [{ at: 11.5 + rng(), points: [{ x: m.x - 13, z: m.z - 11 }, { x: m.x, z: m.z }], speed: 1.0 }];
      m.turns = [{ at: 21.6 + rng() * 1.6, model: rng() < 0.6 ? 'kneeling' : 'prostrate', face: rng() * 6.28 }];
      m.seen = [11, 27];
      roles.push(m);
    }
    roles.push({
      model: 'musa', x: ledge.x - 2, z: ledge.z, face: 2,
      walks: [
        { at: 0.5, points: [{ x: ledge.x - 3.4, z: ledge.z - 1 }, { x: ledge.x - 0.6, z: ledge.z + 0.4 }], speed: 0.8 },
        { at: 11.4, points: [{ x: up.x + 8, z: up.z + 7 }, { x: up.x + 21, z: up.z + 17 }], speed: 1.05 },
        { at: 27.4, points: [{ x: camp.x + 5, z: camp.z + 5 }, { x: camp.x + 5.4, z: camp.z + 5.4 }], speed: 1 },
      ],
      turns: [{ at: 4.8, model: 'musaTablets', face: { x: ledge.x + 6, z: ledge.z + 8 } }, { at: 11.4, model: 'musa' }, { at: 22.4, model: 'musaPraying', face: 0.6 }, { at: 27.4, model: 'musaTablets', face: { x: camp.x - 2, z: camp.z - 4 } }],
    });
    // The people in the camp: they look up, then they bow to the ground.
    for (const p of ring(camp, 5.5, 25, { n: 150, seed: 63, children: 0.16, apart: 1.35 })) {
      p.seen = [26.5, 999];
      const at = 37 + rng() * 3.5;
      p.turns = [{ at, model: p.model === 'woman' ? 'womanKneeling' : rng() < 0.75 ? 'prostrate' : 'kneeling' }];
      if (rng() < 0.5) p.walks = [{ at: 54 + rng() * 5, points: [{ x: p.x, z: p.z }, { x: p.x + (p.x - camp.x) * 1.3, z: p.z + (p.z - camp.z) * 1.3 }], speed: 1.0 }];
      p.turns = [...p.turns, { at: 52.5 + rng() * 1.4, model: p.model }];
      roles.push(p);
    }
    const y = stage.ground(ledge.x + 1.4, ledge.z + 0.4);
    this.lying = [0, 1].map((i) => this.put('stone', [slab(0.4, 0.6, 0.05).rotateX(-1.46).rotateY(1.1 + i * 0.25)], ledge.x + 0.9 + i * 0.3, ledge.z + 0.5 - i * 0.52, { y: y + 0.05 }));
    this.people(roles, 171);
  }

  private readonly lying: Mesh[];

  protected play({ t, time, night, dt }: SceneFrame): void {
    this.burn(time, night);
    for (const m of this.lying) m.visible = t < 5.2;
    const g = this.stage.ground(camp.x, camp.z);
    // Torn from the slope behind the camp, lifted, and held above them.
    // It is high before it comes over them, and is away from them before it comes down.
    const lift = ramp(t, 27.5, 35);
    const over = ramp(t, 30.5, 39.5) * (1 - ramp(t, 49.5, 56));
    const back = ramp(t, 52.5, 58.5);
    this.rock.visible = t > 27;
    const [x0, z0] = [camp.x - 210, camp.z - 190];
    const h = 72;
    this.rock.position.set(x0 + (camp.x - x0) * over, g - 60 + (60 + h) * lift * (1 - back) - 60 * back, z0 + (camp.z - z0) * over);
    this.rock.rotation.set(0.03 * Math.sin(time * 0.31), 0.5 + 0.12 * over, 0.025 * Math.sin(time * 0.27 + 1));
    if (dt > 0) {
      const p = this.rock.position;
      // Stones and earth fall from its torn root.
      if (t > 28 && t < 44) {
        const n = Math.random() < dt * 30 ? 1 : 0;
        if (n) this.kit.puffs.emit({ x: p.x + (Math.random() - 0.5) * 200, y: p.y - 34, z: p.z + (Math.random() - 0.5) * 150, count: 3, spread: 6, vel: [0, -2, 0], velSpread: 1.5, life: [3, 5], size: [0.6, 1.1], color: [0.4, 0.29, 0.21], kind: 2, thick: 1, ground: g });
        if (Math.random() < dt * 20) this.kit.puffs.emit({ x: p.x + (Math.random() - 0.5) * 230, y: p.y - 30 - Math.random() * 20, z: p.z + (Math.random() - 0.5) * 170, count: 1, spread: 12, vel: [0, -4, 0], velSpread: 2, life: [6, 11], size: [12, 48], color: [0.52, 0.41, 0.31], kind: 0, thick: 0.45, ground: g });
      }
      if (t > 21 && t < 25 && Math.random() < dt * 24) this.kit.puffs.emit({ x: 96 + (Math.random() - 0.5) * 40, y: this.stage.ground(96, 70), z: 70 + (Math.random() - 0.5) * 36, count: 2, spread: 5, vel: [0, 1.6, 0], velSpread: 0.8, life: [3, 6], size: [1.5, 7], color: [0.55, 0.43, 0.32], kind: 0, thick: 0.4, ground: 0 });
    }
    this.sound.rumble = Math.max(swell(t, 20.5, 22, 24, 27), swell(t, 27.5, 30, 40, 46) * 0.9, swell(t, 49, 51, 56, 60) * 0.6);
    this.sound.crowd = 0.2 + 0.5 * swell(t, 28, 32, 37, 40);
    this.sound.wind = 0.3;
  }
}

/** The people on their way, and the light over the land: what was left for them among later generations (37:114-120). */
class Peace extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const way = [{ x: -330, z: -60 }, { x: -220, z: -60 }, { x: -120, z: -66 }, { x: -20, z: -70 }, { x: 22, z: -18 }, { x: 60, z: 40 }, { x: 120, z: 92 }, { x: 190, z: 150 }];
    const folk = column(way, { n: kit.fine ? 260 : 140, seed: 37, models: ['man', 'woman', 'bearer', 'jar', 'elder', 'packed camel', 'man', 'woman', 'packed donkey', 'sheep', 'sheep', 'goat'], speed: 1.15, width: 11, spread: 230, at: -340, children: 0.18 });
    const lead: Role = { model: 'musa', x: -330, z: -60, walks: [{ at: -346, points: way, speed: 1.15 }] };
    this.people([lead, ...folk], 119);
  }

  protected play({ t }: SceneFrame): void {
    this.sound.flock = 0.35 * (1 - ramp(t, 30, 46));
    this.sound.birds = 0.4;
    this.sound.wind = 0.2 + 0.2 * ramp(t, 24, 44);
  }
}

export const theFire = (kit: Kit, stage: Stage): Scene => new TheFire(kit, stage);
export const theAppointment = (kit: Kit, stage: Stage): Scene => new TheAppointment(kit, stage);
export const theCalf = (kit: Kit, stage: Stage): Scene => new TheCalf(kit, stage);
export const raisedMountain = (kit: Kit, stage: Stage): Scene => new RaisedMountain(kit, stage);
export const peace = (kit: Kit, stage: Stage): Scene => new Peace(kit, stage);

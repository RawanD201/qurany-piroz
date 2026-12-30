/** At the sea (26:60-68, 20:77-78, 10:90-92) and at the meeting of the two seas (18:60-82). ARTISTIC beyond the words of the verses. */
import { CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { box, mud, blockRings, paint } from '../../build/kit';
import { moves } from '../../controls/solid/things';
import { createRng } from '../../core/noise';
import { FaceLight } from '../../gfx/faceLight';
import { HouseBuilder } from '../../world/city/HouseBuilder';
import { CARGO, boatRoom, cargoBoat, reedSkiff, waterline } from '../../world/city/boats';
import { PieceCollector } from '../../world/city/pieces';
import type { Building } from '../../world/city/plan';
import { LOCATIONS, type XZ, corridorCenterX, southCoastS, toZ } from '../../world/layout';
import { type Kit, hex } from '../Kit';
import { LANDS } from '../../world/land/lands';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, ring } from '../Troupe';
import { crag } from '../props/crag';

const FAR = LOCATIONS.northShore;
/** Where he stands when he strikes the sea. */
export const STRIKE: XZ = { x: 0.4, z: 6.5 };
/** On the far shore, looking back. */
export const SAVED: XZ = { x: 6, z: FAR.z - 40 };

/** Those close to him on the shore; the many behind them are the crowd of the world. */
function companions(c: XZ, n: number, seed: number, face: number, seen?: readonly [number, number]): Role[] {
  return ring(c, 5.5, 15, { n, seed, face, from: -1.25, to: 1.25, apart: 1.25, children: 0.12, models: ['man', 'woman', 'elder', 'man', 'woman', 'womanCarrying', 'bearer'] }).map((r) => ({ ...r, ...(seen && { seen }) }));
}

class TwoHosts extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const roles = companions(STRIKE, kit.fine ? 44 : 26, 2661, Math.PI);
    // They turn round to the host behind them.
    const rng = createRng(61);
    for (const r of roles) if (r.model === 'man' || r.model === 'woman' || r.model === 'elder') r.turns = [{ at: 13 + rng() * 3.5, model: r.model, face: { x: -140, z: 260 } }];
    roles.push({ model: 'musa', x: 1.4, z: 11, face: { x: -8, z: 40 }, walks: [{ at: 26.6, points: [{ x: 1.4, z: 11 }, STRIKE], speed: 0.8 }], turns: [{ at: 26.6, model: 'musa', face: Math.PI }] });
    this.people(roles, 262);
  }

  protected play({ t, dt }: SceneFrame): void {
    // The dust of those who come after them.
    if (dt > 0 && t < 30 && Math.random() < dt * 12) {
      const u = Math.random();
      const [x, z] = [-430 + u * 110 + Math.random() * 30, 590 - u * 150 + Math.random() * 30];
      this.kit.puffs.emit({ x, y: this.stage.ground(x, z) + 1, z, count: 1, spread: 9, spreadY: 1, vel: [1, 2.2, -0.6], velSpread: 0.8, life: [7, 12], size: [6, 34], color: [0.68, 0.55, 0.41], kind: 0, thick: 0.45, ground: this.stage.ground(x, z) });
    }
    this.sound.crowd = 0.35 + 0.45 * swell(t, 12, 15, 24, 28);
    this.sound.flock = 0.25;
  }
}

/** He strikes the sea, and it parts. */
class SeaOpens extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const roles = companions({ x: STRIKE.x, z: STRIKE.z + 5 }, kit.fine ? 56 : 30, 2663, Math.PI);
    roles.push({ model: 'musa', ...STRIKE, face: Math.PI, turns: [{ at: 3.6, model: 'musaRaised', face: Math.PI }, { at: 6.6, model: 'musaStriking', face: Math.PI }, { at: 14, model: 'musa', face: Math.PI }], walks: [{ at: 33.6, points: [STRIKE, { x: 1.2, z: -14 }], speed: 1.05 }] });
    this.people(roles, 263);
  }

  protected play({ t }: SceneFrame): void {
    this.sound.crowd = 0.25 + 0.35 * ramp(t, 9, 14);
    this.sound.rumble = 0.6 * swell(t, 7.2, 10, 24, 32);
  }
}

/** A few travellers close to the eye, among the many. */
function walkers(s0: number, s1: number, side: number, n: number, seed: number, seen: readonly [number, number], at: number): Role[] {
  const rng = createRng(seed);
  const out: Role[] = [];
  for (let i = 0; i < n; i++) {
    const s = s0 - i * 1.7;
    const dx = side + (rng() - 0.5) * 5;
    const P = (q: number): XZ => ({ x: corridorCenterX(q) + dx, z: toZ(q) });
    out.push({ model: (['man', 'woman', 'packed donkey', 'bearer', 'woman', 'elder', 'sheep', 'man', 'goat', 'womanCarrying'] as const)[i % 10], ...P(s), seen, walks: [{ at, points: [P(s), P(s + (s1 - s0) / 2), P(s + s1 - s0)], speed: 1.3 }] });
  }
  return out;
}

class Crossing extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const P = (s: number, dx: number): XZ => ({ x: corridorCenterX(s) + dx, z: toZ(s) });
    const roles: Role[] = [...walkers(34, 74, 2, 16, 771, [-10, 14.3], -6), ...walkers(1478, 1520, -12, 18, 772, [14, 28], 6)];
    roles.push({
      model: 'musa', ...P(20, -4),
      walks: [
        { at: -6, points: [P(20, -4), P(60, -4)], speed: 1.25 },
        { at: 13.9, points: [P(1478, -14.4), P(1510, -14)], speed: 1.3 },
        { at: 52.4, points: [{ x: SAVED.x - 2, z: SAVED.z - 3 }, SAVED], speed: 0.7 },
      ],
      turns: [{ at: 52.4, model: 'musa', face: 0 }],
    });
    for (const r of companions({ x: SAVED.x, z: SAVED.z - 2 }, kit.fine ? 46 : 26, 774, 0, [52, 999])) roles.push({ ...r, z: 2 * (SAVED.z - 2) - r.z, face: 0 });
    this.people(roles, 777);
  }

  protected play({ t }: SceneFrame): void {
    this.sound.crowd = 0.35 * (1 - swell(t, 38, 40, 51, 53));
    this.sound.flock = 0.35 * (1 - ramp(t, 27, 30));
    this.sound.water = 0.4 * (1 - ramp(t, 51, 54));
  }
}

class WatersClose extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const roles: Role[] = [];
    roles.push({ model: 'musa', ...SAVED, face: 0 });
    for (const r of companions({ x: SAVED.x, z: SAVED.z }, kit.fine ? 64 : 34, 1090, 0)) roles.push({ ...r, z: 2 * SAVED.z - r.z, face: 0 });
    // Some fall down in thanks.
    const rng = createRng(1092);
    for (const r of roles) if (r.model === 'man' && rng() < 0.5) r.turns = [{ at: 50 + rng() * 5, model: 'prostrate', face: 2.4 }];
    this.people(roles, 1090);
  }

  protected play({ t }: SceneFrame): void {
    this.sound.rumble = 0.8 * swell(t, 3.5, 7, 24, 31);
    this.sound.crowd = 0.15 + 0.25 * ramp(t, 44, 50);
  }
}

// ---------------------------------------------------------------------------
// The meeting of the two seas
// ---------------------------------------------------------------------------

/** A tongue of land between two waters. The Quran does not say where the two seas meet. */
const CAPE = 1040;
const shore = (x: number): number => -southCoastS(x);
export const TWO_SEAS = {
  cape: { x: CAPE, z: shore(CAPE) } as XZ,
  rock: { x: CAPE + 34, z: shore(CAPE + 34) + 5 } as XZ,
  ship: { x: CAPE - 62, z: shore(CAPE - 62) - 288 } as XZ,
  home: { x: CAPE + 64, z: shore(CAPE) + 168 } as XZ,
  wall: { x: CAPE - 16, z: shore(CAPE) + 182 } as XZ,
} as const;

/** A fish of two spans, its head toward +z. */
function fishShape(): CylinderGeometry {
  // Along the body from the head to the tail: place, half its height, half its width.
  const form = [[0, 0.01, 0.008], [0.05, 0.05, 0.03], [0.16, 0.09, 0.052], [0.34, 0.112, 0.06], [0.54, 0.094, 0.048], [0.72, 0.052, 0.024], [0.82, 0.032, 0.011], [0.9, 0.072, 0.005], [1, 0.135, 0.003]] as const;
  const g = new CylinderGeometry(1, 1, 1, 16, 32, false);
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const [x, y, z] = [P.getX(i), P.getZ(i), 0.5 - P.getY(i)];
    let k = 1;
    while (k < form.length - 1 && z > form[k][0]) k++;
    const [a, b] = [form[k - 1], form[k]];
    const u = (z - a[0]) / (b[0] - a[0]);
    const fork = Math.max(0, z - 0.86) * 0.7 * (1 - Math.abs(y));
    P.setXYZ(i, x * (a[2] + (b[2] - a[2]) * u), y * (a[1] + (b[1] - a[1]) * u), 0.33 - (z - fork) * 0.68);
  }
  g.computeVertexNormals();
  return g;
}

class TwoSeas extends Scene {
  private readonly ship: Group;
  private readonly line: Mesh;
  private readonly fleet: Group[] = [];
  private readonly fish: Mesh;
  private readonly glow: FaceLight;
  private readonly wall: Mesh;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const { cape: C, rock: R, ship: S, home: H, wall: W } = TWO_SEAS;
    const rng = createRng(1860);
    const roles: Role[] = [];
    // The rock by the water.
    for (const [x, z, a, b, c, yaw] of [[0, 0, 2.3, 1.5, 1.8, 0.4], [2.9, 1.0, 1.2, 0.8, 1.0, 1.7], [-1.5, 2.3, 0.7, 0.42, 0.6, 2.6]] as const) {
      const g = this.add(crag(kit, [a, b, c], LANDS.madyan.look, true));
      g.position.set(R.x + x, stage.ground(R.x + x, R.z + z) + b * 0.42, R.z + z);
      g.rotation.y = yaw;
    }
    // The fish that made its way into the sea.
    const fish = fishShape();
    this.fish = this.add(new Mesh(paint(fish, hex(0xb9c2c4)), this.own(new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.2, side: DoubleSide }))));
    // The ship of the poor people, and behind it those who seize every ship.
    const detail = kit.fine ? 1.2 : 0.7;
    const mirror = this.own(new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: DoubleSide }));
    const boat = (sailing: boolean): Group => {
      const b = cargoBoat(sailing, detail);
      const g = new Group();
      const [wood, cloth] = [kit.solid('wood', [b.wood]), kit.solid('cloth', [b.cloth])];
      wood.userData.room = boatRoom(sailing);
      cloth.userData.room = null;
      g.add(wood, cloth);
      return g;
    };
    this.ship = this.add(moves(boat(false)));
    this.line = this.add(new Mesh(waterline(CARGO), mirror));
    this.line.position.set(S.x, 0.1, S.z);
    this.line.renderOrder = 11;
    this.ship.add(kit.solid('clay', [box(0.7, 0.5, 0.05, CARGO.beam / 2 - 0.2, 0.05, 1.6, Math.PI / 2 - 0.05, hex(0x080605)), box(0.5, 0.2, 0.06, CARGO.beam / 2 - 0.14, 0.5, 2.3, Math.PI / 2 - 0.05, hex(0x080605))]));
    for (let i = 0; i < 4; i++) {
      const g = this.add(moves(boat(true)));
      g.position.set(S.x - 120 - i * 26, 0, S.z - 100 - (i % 2) * 20);
      this.fleet.push(g);
    }
    const skiff = this.put('wood', [reedSkiff(detail)], S.x + 40, shore(S.x + 40) + 3);
    skiff.rotation.set(0, 0.6, 0.06);
    const onShip = (dx: number, dz: number): XZ => ({ x: S.x + dx, z: S.z + dz });
    const seenShip = [25.8, 41] as const;
    for (const [m, dx, dz, f] of [['womanKneeling', 0.7, 2.6, 1.4], ['kneeling', 0.9, 0.2, 1.4], ['man', -0.9, 5.2, 2.4], ['elder', -0.6, -0.8, 1], ['man', 0.2, -5.6, 0.4]] as const) roles.push({ model: m, ...onShip(dx, dz), face: f, seen: seenShip });
    // Musa and his young companion come along the shore; what follows is a journey without the companion being told of.
    const way = (d: number, side: number): XZ => {
      const x = C.x - 46 + d;
      return { x, z: shore(x) + 7 + side };
    };
    const along = (a: number, b: number, side: number): XZ[] => Array.from({ length: 9 }, (_, i) => way(a + ((b - a) * i) / 8, side));
    roles.push({
      model: 'musa', ...way(0, 0),
      walks: [
        { at: -4, points: along(0, 26, 0), speed: 1.3 },
        { at: 13.9, points: along(98, 79, 6), speed: 1.2 },
        { at: 25.9, points: [onShip(-0.9, 1.9), onShip(-0.8, 2.1)], speed: 0.5 },
        { at: 53.6, points: [{ x: W.x + 5.4, z: W.z + 7.6 }, { x: W.x + 2.8, z: W.z + 5.0 }], speed: 0.9 },
        { at: 68.9, points: along(38, 60, 2), speed: 1.05 },
      ],
      turns: [{ at: 25.9, model: 'musa', face: 1.4 }, { at: 53.6, model: 'musa', face: { x: W.x, z: W.z } }],
      seen: [-10, 40.9],
    });
    const m = roles[roles.length - 1];
    roles.push({ ...m, seen: [53.5, 999] });
    roles.push({
      model: 'man', ...way(-2.4, 1.2), scale: 0.93, tint: 0xb9aa8c, seen: [-10, 26],
      walks: [{ at: -4, points: along(-2.4, 23.6, 1.2), speed: 1.3 }, { at: 13.9, points: along(100.4, 81.4, 7.4), speed: 1.2 }],
    });
    // A believing couple before their house, their hands raised to their Lord (18:80-81).
    const seenHome = [40.8, 54] as const;
    roles.push({ model: 'raising', x: H.x, z: H.z + 8.2, face: Math.PI - 0.5, seen: seenHome }, { model: 'womanSeated', x: H.x + 1.7, z: H.z + 8.4, face: Math.PI - 0.6, seen: seenHome, tint: 0xb9aa8c });
    // The town that refused to host them; two orphans beside the wall (18:77, 18:82).
    const seenTown = [53.5, 69] as const;
    for (const [dx, dz, sc] of [[-3.6, 3.4, 0.62], [-4.3, 4.1, 0.72]] as const) roles.push({ model: 'man', x: W.x + dx, z: W.z + dz, scale: sc, face: { x: W.x, z: W.z }, seen: seenTown });
    for (const [m2, dx, dz, f] of [['man', -14, 12, 2.6], ['woman', 13, 13, -2.4], ['elder', 15, 4, -1.8]] as const) roles.push({ model: m2, x: W.x + dx, z: W.z + dz, face: f, seen: seenTown });
    const deck = CARGO.depth - CARGO.draft - 0.42 + 0.03;
    this.people(roles, 1866, (x, z) => (Math.abs(x - S.x) < 3 && Math.abs(z - S.z) < 8 ? deck - 0.12 : stage.ground(x, z)));
    // The houses of the town.
    const houses: Building[] = [];
    const put = (x: number, z: number, w: number, d: number, h: number, side: 0 | 2, compound: boolean): void => {
      const b: Building = { id: houses.length, kind: compound ? 'compound' : 'house', x, z, rot: (rng() - 0.5) * 0.16, w, d, baseY: Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => stage.ground(x + (i * w) / 2, z + (j * d) / 2))) - 0.2, rooms: [], walls: [], doorSide: side, doorOffset: 0, seed: rng() };
      b.rooms.push({ lx: 0, lz: 0, w, d, h });
      houses.push(b);
    };
    put(W.x - 11, W.z - 3, 8, 7, 3.6, 2, false);
    put(W.x + 11, W.z - 4, 9, 7.5, 3.8, 2, false);
    for (let i = 0; i < (kit.fine ? 34 : 20); i++) {
      const x = W.x - 62 + rng() * 128;
      const z = W.z - 12 - rng() * 52 + (rng() < 0.3 ? 46 : 0);
      if (Math.abs(x - W.x) < 17 && z > W.z - 9) continue;
      if (houses.some((b) => Math.hypot(b.x - x, b.z - z) < 10.4)) continue;
      put(x, z, 6 + rng() * 3.4, 5.6 + rng() * 3, 3 + rng() * 1.2 + (rng() < 0.24 ? 2.8 : 0), rng() < 0.5 ? 0 : 2, false);
    }
    put(H.x, H.z + 3, 8.4, 7, 3.4, 2, false);
    const out = new PieceCollector();
    new HouseBuilder(out, (x, z) => stage.ground(x, z), kit.quality.level, houses);
    this.obstacles.push(...out.solids);
    for (const { kind, geometry } of out.build()) this.add(kit.mesh(geometry, kit.surface(kind)));
    // The wall about to fall.
    const wall = mud({ w: 9.4, d: 0.75, rings: blockRings(0, 3.1, 0.06, 0.12), radius: 0.12, wobble: 0.05, step: 0.7 }, 0, 0, 0, 0, hex(0xb59a72));
    this.wall = moves(this.put('adobe', [wall], W.x, W.z, { y: stage.ground(W.x, W.z) - 0.25 }));
    this.glow = this.own(new FaceLight(kit.uniforms, 2, 0, [1, 0.86, 0.55]));
    this.add(this.glow.mesh);
  }

  override dispose(): void {
    this.kit.shared.uMooring.value.z = 0;
    super.dispose();
  }

  protected play({ t, time, dt }: SceneFrame): void {
    const { rock: R, ship: S, wall: W } = TWO_SEAS;
    // Out of the sand by the rock, down into the shallows, and away.
    const f = ramp(t, 7.5, 13.5);
    const d = f * 11;
    const x = R.x - 2.6 + Math.sin(d * 0.9) * 0.3;
    const z = R.z - 1.2 - d;
    const y = Math.max(this.stage.ground(x, z) + 0.05, Math.min(-0.02, this.stage.ground(x, z) + 0.3));
    this.fish.visible = t > 6 && t < 14;
    this.fish.position.set(x, y, z);
    this.fish.rotation.set(0, Math.PI + 0.35 * Math.sin(time * 16), t < 8.2 ? 1.2 : 0, 'YXZ');
    if (dt > 0 && t > 8 && t < 13 && Math.random() < dt * 9) this.kit.puffs.emit({ x, y: 0.04, z, count: 2, spread: 0.15, vel: [0, 0.8, 0], velSpread: 0.5, life: [0.4, 0.8], size: [0.03, 0.09], color: [0.86, 0.9, 0.92], kind: 1, thick: 0.8, ground: -99 });
    // The ship lists as the water comes in.
    const leak = ramp(t, 26, 40);
    this.kit.shared.uMooring.value.set(S.x, S.z, t > 25 && t < 41.2 ? 60 : 0);
    this.ship.visible = this.line.visible = t > 25 && t < 41.2;
    this.ship.position.set(S.x, -0.12 * leak + 0.04 * Math.sin(time * 0.9), S.z);
    this.ship.rotation.set(0.012 * Math.sin(time * 0.7), 0, -0.02 - 0.05 * leak + 0.015 * Math.sin(time * 0.8), 'YXZ');
    this.fleet.forEach((b, i) => {
      b.visible = t > 25 && t < 41.2;
      b.position.x = S.x - 112 - i * 26 + (t - 26) * 2.4;
      b.position.y = 0.05 * Math.sin(time * 0.8 + i);
      b.rotation.set(0.01 * Math.sin(time * 0.7 + i), Math.PI / 2 + 0.12, 0.03, 'YXZ');
    });
    // He sets the wall upright (18:77).
    const up = ramp(t, 58, 61.5);
    this.wall.rotation.set(0.27 * (1 - up), 0, 0.03 * (1 - up));
    if (dt > 0 && t > 58 && t < 61.5 && Math.random() < dt * 22) this.kit.puffs.emit({ x: W.x + (Math.random() - 0.5) * 9, y: this.stage.ground(W.x, W.z) + 0.3 + Math.random() * 2, z: W.z + 0.5, count: 1, spread: 0.6, vel: [0, 0.3, 0.6], velSpread: 0.4, life: [2, 4], size: [0.6, 3], color: [0.7, 0.58, 0.42], kind: 0, thick: 0.4, ground: this.stage.ground(W.x, W.z) });
    this.glow.begin();
    // The treasure stays hidden; only a warm light in the ground tells of it.
    const warm = swell(t, 61.5, 63.5, 67, 69);
    if (warm > 0) this.glow.add(W.x, this.stage.ground(W.x, W.z) + 0.12, W.z + 0.7, [0, 1, 0], 1.7, 0.75 * warm);
    this.glow.end();
    this.sound.sea = t < 41 || t > 69 ? 0.7 : 0.2;
    this.sound.water = 0.5 * swell(t, 25, 28, 38, 41);
    this.sound.birds = 0.25;
    this.sound.crowd = 0.15 * swell(t, 53, 55, 67, 69);
  }
}

export const twoHosts = (kit: Kit, stage: Stage): Scene => new TwoHosts(kit, stage);
export const theSeaOpens = (kit: Kit, stage: Stage): Scene => new SeaOpens(kit, stage);
export const theCrossing = (kit: Kit, stage: Stage): Scene => new Crossing(kit, stage);
export const theWatersClose = (kit: Kit, stage: Stage): Scene => new WatersClose(kit, stage);
export const twoSeas = (kit: Kit, stage: Stage): Scene => new TwoSeas(kit, stage);

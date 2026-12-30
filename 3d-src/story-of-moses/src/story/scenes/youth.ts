/** The child in the river, in Pharaoh's house, and the flight (28:4-21, 20:38-40). ARTISTIC beyond the words of the verses. */
import { type BufferGeometry, Group, MeshBasicMaterial } from 'three';
import { box, paint, pole } from '../../build/kit';
import { moves } from '../../controls/solid/things';
import { createRng } from '../../core/noise';
import { FaceLight } from '../../gfx/faceLight';
import { AXIS_X, QUAY, QUAY_Y, bankZ } from '../../world/city/plan';
import { RIVER_Y, type XZ } from '../../world/layout';
import { type Kit, hex } from '../Kit';
import { Scene, type SceneFrame, type Stage, ramp } from '../Scene';
import { flicker } from '../LightPool';
import type { Role, Troupe } from '../Troupe';
import { chest } from '../props/things';

/** z at which the river's water ends on the side of the city. */
export function waterline(ground: (x: number, z: number) => number, x: number): number {
  let z = bankZ(x) - 26;
  while (ground(x, z) > RIVER_Y + 0.04 && z < bankZ(x) + 40) z += 0.25;
  return z;
}

/** The places of these chapters that cameras need as well. */
export const YOUTH = {
  /** A street running from the desert to the river, west of the palace. */
  street: -1088.5,
  /** Where his mother puts him in the river. */
  bank: -1052,
  garden: { x: -822, z: 2787 },
  court: { x: AXIS_X, z: 2782 },
} as const;

/** The closed chest, with the light of the child shining through the seams. */
class LitChest {
  readonly object = new Group();
  private readonly seams = new MeshBasicMaterial({ color: 0xffffff });

  constructor(kit: Kit) {
    const c = chest();
    this.object.add(kit.solid('wood', c.wood));
    const seams = kit.solid('wood', c.dark.map((g) => paint(g, hex(0xffffff))), false);
    seams.material = this.seams;
    this.object.add(seams);
  }

  light(k: number): void {
    this.seams.color.setRGB(3.2 * k, 2.2 * k, 1.05 * k);
  }

  dispose(): void {
    this.seams.dispose();
  }
}

/** A chest, its light, and the two placed together. */
abstract class ChestScene extends Scene {
  protected readonly chest: LitChest;
  protected readonly glow: FaceLight;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.chest = this.own(new LitChest(kit));
    this.add(moves(this.chest.object));
    this.glow = this.own(new FaceLight(kit.uniforms, 3, 0));
    this.add(this.glow.mesh);
  }

  protected floats(x: number, z: number, time: number, yaw: number, night: number): void {
    const { object } = this.chest;
    object.position.set(x, RIVER_Y - 0.12 + 0.025 * Math.sin(time * 1.3), z);
    object.rotation.set(0.03 * Math.sin(time * 1.1), yaw, 0.035 * Math.sin(time * 0.9 + 1), 'YXZ');
    this.lit(x, RIVER_Y + 0.3, z, night);
  }

  protected lit(x: number, y: number, z: number, night: number, size = 1.2): void {
    this.chest.light(0.45 + 0.55 * night);
    this.glow.add(x, y, z, [0, 1, 0], size, 0.35 + 0.45 * night);
    this.kit.lights.shine(x, y + 0.5, z, 6 * night, 0xffe2b0, 12);
  }
}

class TheRiver extends ChestScene {
  private readonly shore: number;
  private readonly folk: Troupe;
  private readonly torches: number[];

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    stage.city?.folk(false);
    const rng = createRng(2804);
    const X = YOUTH.street;
    const B = YOUTH.bank;
    this.shore = waterline((x, z) => stage.ground(x, z), B);
    const roles: Role[] = [];
    // Pharaoh's men go through the streets by night.
    for (let i = 0; i < 11; i++) {
      const side = (i % 2 ? 1 : -1) * (0.55 + rng() * 0.3);
      const z = 2808 - i * 1.5;
      roles.push({ model: i % 4 === 0 ? 'torch' : 'soldier', x: X + side, z, seen: [-10, 12.4], walks: [{ at: -3, points: [{ x: X + side, z }, { x: X + side + 0.7, z: 2866 }], speed: 1.35 }] });
    }
    for (let i = 0; i < 6; i++) {
      const z = 2828.7 + (i % 2 ? 0.8 : -0.8);
      roles.push({ model: i % 3 === 0 ? 'torch' : 'soldier', x: X - 26 - i * 1.6, z, seen: [-10, 25], walks: [{ at: 8, points: [{ x: X - 26 - i * 1.6, z }, { x: X + 60, z }], speed: 1.35 }] });
    }
    // A mother holds her child close in a doorway.
    roles.push({ model: 'womanCarrying', x: X + 1.75, z: 2834.5, face: -2.4, seen: [-10, 12.4] });
    // She brings the chest to the water, and lets it go.
    const s = this.shore;
    roles.push({ model: 'womanKneeling', x: B, z: s - 0.95, face: 0, seen: [22, 999], tint: 0xb9aa8c, turns: [{ at: 40, model: 'woman', face: 0.5 }] });
    // His sister follows along the bank, at a distance.
    roles.push({
      model: 'woman', x: B - 5, z: s - 7, face: { x: B, z: s }, scale: 0.86, tint: 0xcfc4ad, seen: [22, 999],
      walks: [{ at: 42, points: [{ x: B - 5, z: s - 7 }, { x: B + 8, z: s - 8.4 }, { x: B + 40, z: waterline((x, z) => stage.ground(x, z), B + 40) - 7.5 }], speed: 1 }],
    });
    // The light of the torches goes with them.
    this.folk = this.people(roles, 284);
    this.torches = roles.flatMap((r, i) => (r.model === 'torch' ? [i] : []));
  }

  protected play({ t, time, night }: SceneFrame): void {
    const B = YOUTH.bank;
    const s = this.shore;
    if (t < 22) {
      for (const i of this.torches.slice(0, 3)) {
        const p = this.folk.at(i, t);
        this.kit.lights.shine(p.x, this.stage.floor(p.x, p.z) + 2.3, p.z + 0.4, 30 * night * flicker(time, i), 0xff9a4a, 26);
      }
    }
    this.glow.begin();
    this.chest.object.visible = t > 22;
    if (t > 22) {
      const go = ramp(t, 32.5, 36.5);
      if (go <= 0) {
        this.chest.object.position.set(B, this.stage.ground(B, s - 0.28) - 0.01, s - 0.28);
        this.chest.object.rotation.set(0.05, 0, 0);
        this.lit(B, this.chest.object.position.y + 0.42, s - 0.28, night);
      } else {
        const d = Math.max(0, t - 35);
        this.floats(B + d * 0.72 - 0.2 * Math.min(1, d), s - 0.28 + 1.4 * go + 3.4 * ramp(t, 35, 50), time, 0.5 * ramp(t, 34, 48), night);
        this.chest.object.position.y += (1 - go) * 0.16;
      }
    }
    this.glow.end();
    this.sound.water = 0.12 + 0.35 * ramp(t, 21, 24);
    this.sound.wind = 0.15;
    this.sound.frogs = 0.35 * ramp(t, 10, 24);
  }
}

const D = QUAY_Y;
/** Height on the stairs from the quay down into the river. */
const stairs = (x: number, z: number, floor: number): number => (Math.abs(x - AXIS_X) < 9 && z > QUAY.z1 - 0.06 && z < QUAY.z1 + 7 ? D - 0.36 * (Math.min(11, Math.max(0, Math.round((z - QUAY.z1 - 0.25) / 0.55))) + 1) : floor);

/** Which way the mother looks with her child. */
const MOTHER = -Math.PI / 2 - 0.45;

class ThePalace extends ChestScene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    stage.city?.folk(false);
    const { garden: G, court: C } = YOUTH;
    const LINEN = 0xd6caae;
    const roles: Role[] = [];
    // The household at the stairs of the quay (28:8).
    const low = QUAY.z1 + 4.65;
    const at = (model: Role['model'], x: number, k: number, face: number | XZ, tint = LINEN): void => void roles.push({ model, x: AXIS_X + x, z: QUAY.z1 + 0.25 + k * 0.55, face, tint, seen: [-10, 12.4] });
    at('womanKneeling', 0.2, 8, { x: AXIS_X + 0.6, z: low + 3 });
    at('woman', 1.5, 6, { x: AXIS_X + 0.4, z: low + 2 });
    at('woman', -1.6, 5, { x: AXIS_X + 0.4, z: low + 2 });
    at('man', 3.1, 3, { x: AXIS_X, z: low + 2 });
    at('soldier', -5.6, 0, 0.4);
    at('soldier', 5.8, 0, -0.4);
    // In the garden: Pharaoh's wife speaks for him (28:9).
    const seen = [12, 25.6] as const;
    roles.push({ model: 'woman', x: G.x + 0.9, z: G.z - 0.3, face: { x: G.x - 2.4, z: G.z + 1.2 }, tint: 0xf4eedd, scale: 1, seen });
    roles.push({ model: 'enthroned', x: G.x - 3.4, z: G.z + 1.6, face: { x: G.x + 0.6, z: G.z - 0.4 }, tint: 0xf4eedd, seen });
    for (const [m, x, z] of [['woman', 2.6, -1.5], ['woman', 3.4, 0.1], ['womanKneeling', 0.7, -1.7], ['man', -5, 0.6], ['soldier', -5.2, 3.4], ['soldier', -2.6, 4.4], ['elder', -5.4, 2]] as const) roles.push({ model: m, x: G.x + x, z: G.z + z, face: { x: G.x, z: G.z }, tint: LINEN, seen });
    const stool = this.kit.solid('wood', throne());
    stool.position.set(G.x - 3.4, stage.floor(G.x - 3.4, G.z + 1.6), G.z + 1.6);
    stool.rotation.y = Math.atan2(4, -2);
    this.add(stool);
    // His mother, with an empty heart, where she let him go (28:10).
    const B = YOUTH.bank;
    const s = waterline((x, z) => stage.ground(x, z), B);
    roles.push({ model: 'womanSeated', x: B, z: s - 1.8, face: 0.35, tint: 0xb9aa8c, seen: [25, 36.6] });
    // The nurses in the court; he takes none of them. His sister comes nearer (28:12).
    const nurses = [25, 48.6] as const;
    for (let i = 0; i < 7; i++) roles.push({ model: i === 3 ? 'womanCarrying' : 'woman', x: C.x - 5.4 + i * 1.5, z: C.z - 3 - Math.abs(i - 3) * 0.35, face: { x: C.x + 0.4, z: C.z + 6 }, seen: nurses });
    roles.push({ model: 'womanCarrying', x: C.x + 0.6, z: C.z + 0.6, face: Math.PI, tint: LINEN, seen: nurses });
    for (const x of [-1.6, 2.6]) roles.push({ model: 'woman', x: C.x + x, z: C.z + 0.9, face: Math.PI + (x > 0 ? 0.3 : -0.3), tint: LINEN, seen: nurses });
    roles.push({ model: 'woman', x: C.x + 9.6, z: C.z + 7.6, scale: 0.86, tint: 0xcfc4ad, face: { x: C.x + 0.6, z: C.z + 0.6 }, seen: nurses, walks: [{ at: 37, points: [{ x: C.x + 9.6, z: C.z + 7.6 }, { x: C.x + 3.1, z: C.z + 2.7 }], speed: 1 }] });
    // Returned to his mother (28:13).
    const H = { x: YOUTH.street + 1.35, z: 2851 };
    roles.push({ model: 'womanHolding', ...H, face: MOTHER, tint: 0xb9aa8c, seen: [48, 999] });
    roles.push({ model: 'womanKneeling', x: H.x - 0.75, z: H.z + 1.5, face: { x: H.x, z: H.z }, scale: 0.86, tint: 0xcfc4ad, seen: [48, 999] });
    this.people(roles, 285, (x, z) => stairs(x, z, stage.floor(x, z)));
  }

  protected play({ t, time }: SceneFrame): void {
    const { garden: G, court: C } = YOUTH;
    this.glow.begin();
    this.chest.object.visible = t < 25;
    if (t < 12.2) {
      const k = Math.min(1, ramp(t, -9, 9));
      this.floats(AXIS_X - 9 + 9.7 * k, QUAY.z1 + 11.5 - 5.0 * k, time, 0.6 - 0.5 * k, 0.4);
    } else if (t < 25) {
      const y = this.stage.floor(G.x, G.z);
      this.chest.object.position.set(G.x, y, G.z);
      this.chest.object.rotation.set(0, 0.3, 0);
      this.lit(G.x, y + 0.45, G.z, 0.5);
    } else if (t > 36 && t < 48) {
      this.glow.add(C.x + 0.58, this.stage.floor(C.x, C.z) + 1.24, C.z + 0.3, [0, 0.3, -1], 0.85, 0.75);
    } else if (t > 48) {
      const a = MOTHER;
      const H = { x: YOUTH.street + 1.35, z: 2851 };
      const y = this.stage.floor(H.x, H.z);
      this.glow.add(H.x + Math.sin(a) * 0.24 + 0.02, y + 0.31, H.z + Math.cos(a) * 0.24, [Math.sin(a), 0.6, Math.cos(a)], 0.95, 0.95);
      this.kit.lights.shine(H.x + Math.sin(a) * 0.75, y + 0.85, H.z + Math.cos(a) * 0.75, 2.4, 0xffe6bc, 7);
    }
    this.glow.end();
    this.sound.water = t < 12 || (t > 25 && t < 36) ? 0.4 : 0.05;
    this.sound.birds = 0.45;
    this.sound.crowd = t > 36 && t < 48 ? 0.25 : 0.06;
  }
}

/** A seat of cedar with a back, 0.46 m high, looking along +z. */
export function throne(): BufferGeometry[] {
  const W = hex(0x6e4a2e);
  const G = hex(0xb98a3a);
  const out = [box(0.66, 0.05, 0.62, 0, 0.41, 0, 0, W), box(0.66, 0.72, 0.05, 0, 0.46, -0.31, 0, W), box(0.7, 0.05, 0.07, 0, 1.17, -0.31, 0, G), box(0.95, 0.12, 0.5, 0, 0, 0.62, 0, W)];
  for (const s of [-1, 1]) {
    for (const z of [-0.27, 0.27]) out.push(pole([s * 0.29, 0, z], [s * 0.29, 0.42, z], 0.03, 0.038, W, 9));
    out.push(box(0.06, 0.05, 0.6, s * 0.33, 0.68, 0, 0, W), pole([s * 0.33, 0.44, 0.27], [s * 0.33, 0.69, 0.27], 0.022, 0.022, G, 8));
  }
  return out;
}

class TheFlight extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const X = YOUTH.street;
    const B = YOUTH.bank;
    const shade = waterline((x, z) => stage.ground(x, z), B - 34) - 16.4;
    const roles: Role[] = [];
    roles.push({
      model: 'musaYoung', x: AXIS_X - 0.6, z: 2836, seen: [-10, 999],
      walks: [
        { at: -4, points: [{ x: AXIS_X - 0.6, z: 2836 }, { x: AXIS_X - 0.6, z: 2866 }], speed: 1.25 },
        { at: 11.9, points: [{ x: X + 0.3, z: 2806 }, { x: X + 0.2, z: 2775.5 }], speed: 1.95 },
        { at: 25.4, points: [{ x: B - 34.4, z: shade }, { x: B - 34, z: shade }], speed: 1 },
        { at: 35.9, points: [{ x: X - 0.9, z: 2805 }, { x: X - 0.7, z: 2800 }], speed: 0.8 },
        { at: 49.9, points: [{ x: X, z: 2619 }, { x: X + 1, z: 2606 }, { x: X + 12, z: 2570 }], speed: 1.35 },
      ],
      turns: [{ at: 25.4, model: 'musaPraying', face: 1.9 }, { at: 35.9, model: 'musaYoung', face: Math.PI }],
    });
    // Two men fighting, in a street with nobody else in it (28:15).
    for (const s of [-1, 1]) roles.push({ model: 'hauling', x: X + s * 0.27, z: 2772 + s * 0.16, face: s > 0 ? -Math.PI / 2 - 0.5 : Math.PI / 2 - 0.5, tint: s > 0 ? 0xe6ddc8 : 0x9d8a6b, seen: [11.8, 25.5] });
    // The next day: a man comes running from the farthest part of the city (28:20).
    roles.push({ model: 'man', x: X + 0.5, z: 2752, tint: 0xb9aa8c, seen: [35.8, 50], walks: [{ at: 36.4, points: [{ x: X + 0.5, z: 2752 }, { x: X + 0.2, z: 2797.6 }], speed: 4.1 }] });
    for (const [x, z, m] of [[-1.9, 2790, 'woman'], [1.8, 2783, 'elder'], [-1.7, 2771, 'jar'], [1.9, 2764, 'man']] as const) roles.push({ model: m, x: X + x, z, face: x > 0 ? -1.6 : 1.6, seen: [35.8, 50] });
    this.people(roles, 2815);
  }

  protected play({ t }: SceneFrame): void {
    this.stage.city?.folk(t < 11.9);
    this.sound.crowd = t < 11.9 ? 0.4 : t > 36 && t < 50 ? 0.18 : 0;
    this.sound.wind = 0.12 + 0.35 * ramp(t, 49, 52);
    this.sound.birds = t > 25 && t < 36 ? 0.4 : 0.15;
    this.sound.water = t > 25 && t < 36 ? 0.3 : 0;
  }
}

export const theRiver = (kit: Kit, stage: Stage): Scene => new TheRiver(kit, stage);
export const thePalace = (kit: Kit, stage: Stage): Scene => new ThePalace(kit, stage);
export const theFlight = (kit: Kit, stage: Stage): Scene => new TheFlight(kit, stage);

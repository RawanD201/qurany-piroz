/**
 * Makkah around 620 CE (artistic reconstruction): the Kaaba under its dark cloth
 * covering, its door raised above the ground, the low semicircular wall of
 * al-Hijr beside it, the well of Zamzam, and the open sanctuary closely ringed by
 * flat-roofed houses of stone and mud brick in a narrow valley between dark
 * mountains. A few lamps burn in windows.
 *
 * Deliberately left out: the idols that Islamic sources say stood around the
 * Kaaba until 630 CE, and any people (the night is quiet). The colonnades and
 * walls of today's mosque did not exist; the first wall around the sanctuary is
 * attributed to the caliph Umar (17 AH / 638 CE).
 */
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import type { FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import type { LampField } from '../gfx/nightLight';
import { Kaaba } from './Kaaba';
import { Sanctuary } from './Sanctuary';
import { HIJR, KAABA, KAABA_DOOR, KAABA_STEPS, SANCTUARY_RADIUS, ZAMZAM, kaabaToWorld } from './layout';
import { occupied } from './occupied';
import { terrainHeight } from './terrainHeight';
import { MAKKAH_STYLE } from './town/HouseBuilder';
import { Town } from './town/Town';
import { addExtras } from './town/makkahExtras';
import type { Building } from './town/building';
import { makkahBuildings } from './town/makkahPlan';

export interface MakkahOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Walls of al-Hijr as short straight segments (world space). */
export function hijrSegments(count = 14): Array<{ x: number; z: number; half: number; yaw: number }> {
  const out: Array<{ x: number; z: number; half: number; yaw: number }> = [];
  const r = HIJR.innerRadius + HIJR.thickness / 2;
  for (let i = 0; i < count; i++) {
    const a0 = HIJR.from + ((HIJR.to - HIJR.from) * i) / count;
    const a1 = HIJR.from + ((HIJR.to - HIJR.from) * (i + 1)) / count;
    const am = (a0 + a1) / 2;
    const lx = HIJR.center[0] + Math.cos(am) * r;
    const lz = HIJR.center[1] - Math.sin(am) * r;
    const [x, z] = kaabaToWorld(lx, lz);
    const half = r * Math.sin((a1 - a0) / 2) + 0.05;
    // Segment runs tangentially; tangent in local space is (-sin am, -cos am).
    const [tx, tz] = kaabaToWorld(-Math.sin(am), -Math.cos(am));
    out.push({ x, z, half, yaw: Math.atan2(-tz, tx) });
  }
  return out;
}

export class Makkah implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  readonly obstacles: Obstacle[] = [];
  /** The same, piece by piece as it is drawn. */
  readonly solids: Obstacle[];
  readonly lampField: LampField;
  readonly buildings: readonly Building[];
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly kaaba: Kaaba;
  private readonly sanctuary: Sanctuary;
  private readonly town: Town;

  constructor(opts: MakkahOptions) {
    this.object.name = 'makkah';
    this.kaaba = new Kaaba(opts);
    this.sanctuary = new Sanctuary(opts);
    const { level, density } = opts.quality;
    const buildings = (this.buildings = makkahBuildings(level, { density }));
    for (const b of buildings) {
      this.obstacles.push({ kind: 'box', x: b.x, z: b.z, halfX: b.w / 2, halfZ: b.d / 2, yaw: b.rot });
    }
    const busy = occupied([...this.obstacles]);
    this.town = new Town({
      ...opts,
      style: MAKKAH_STYLE,
      buildings,
      ground: terrainHeight,
      extra: (out) => {
        addExtras(out, this.obstacles, { busy, fine: level !== 'low' });
        return [];
      },
    });
    this.object.add(this.kaaba.object, this.sanctuary.object, this.town.object);
    this.lampField = { x: 40, z: 60, half: 620, spots: this.town.spots };
    const zg = terrainHeight(ZAMZAM.x, ZAMZAM.z);

    // ---------------------------------------------------------- walking blockers
    this.obstacles.push({ kind: 'box', x: 0, z: 0, halfX: KAABA.halfX + 0.25, halfZ: KAABA.halfZ + 0.25, yaw: KAABA.yaw });
    const [sx, sz] = kaabaToWorld((KAABA.halfX + KAABA_STEPS.to) / 2, KAABA_DOOR.z);
    this.obstacles.push({ kind: 'box', x: sx, z: sz, halfX: (KAABA_STEPS.to - KAABA.halfX) / 2, halfZ: KAABA_STEPS.half + 0.1, yaw: KAABA.yaw });
    this.obstacles.push({ kind: 'circle', x: ZAMZAM.x, z: ZAMZAM.z, r: ZAMZAM.radius + 0.3 });
    for (const s of hijrSegments()) {
      this.obstacles.push({ kind: 'box', x: s.x, z: s.z, halfX: s.half, halfZ: HIJR.thickness / 2 + 0.05, yaw: s.yaw, from: -0.3, top: HIJR.height + 0.05 });
    }
    this.solids = [this.kaaba, this.sanctuary, this.town].flatMap((part) => part.solids.splice(0));

    // ---------------------------------------------------------- inspectable places
    const proxy = (geo: BoxGeometry | CylinderGeometry, x: number, y: number, z: number, yaw = 0) => {
      const m = new Mesh(geo, this.proxyMat);
      m.position.set(x, y, z);
      m.rotation.y = yaw;
      m.updateMatrixWorld();
      this.object.add(m);
      return m;
    };
    const kaabaProxy = proxy(new BoxGeometry(KAABA.halfX * 2 + 0.6, KAABA.height + 0.6, KAABA.halfZ * 2 + 0.6), 0, KAABA.height / 2, 0, KAABA.yaw);
    const [hx, hz] = kaabaToWorld(HIJR.center[0], HIJR.center[1] - 3.2);
    const hijrProxy = proxy(new CylinderGeometry(6.2, 6.2, 1.6, 16), hx, 0.8, hz);
    const zamProxy = proxy(new CylinderGeometry(2.2, 2.2, 3.2, 12), ZAMZAM.x, zg + 1.4, ZAMZAM.z);
    const sanctProxy = proxy(new CylinderGeometry(SANCTUARY_RADIUS, SANCTUARY_RADIUS, 0.4, 32), 0, 0.05, 0);
    const always = () => true;
    this.interactables.push(
      {
        id: 'kaaba',
        targets: [kaabaProxy],
        maxDistance: 260,
        isAvailable: always,
        anchor: (out) => {
          out.set(0, KAABA.height + 2.2, 0);
          return true;
        },
      },
      {
        id: 'hijr',
        targets: [hijrProxy],
        maxDistance: 120,
        isAvailable: always,
        anchor: (out) => {
          const [ax, az] = kaabaToWorld(HIJR.center[0], HIJR.center[1] - HIJR.innerRadius - 0.6);
          out.set(ax, HIJR.height + 1.4, az);
          return true;
        },
      },
      {
        id: 'zamzam',
        targets: [zamProxy],
        maxDistance: 120,
        isAvailable: always,
        anchor: (out) => {
          out.set(ZAMZAM.x, zg + 3.6, ZAMZAM.z);
          return true;
        },
      },
      {
        id: 'sanctuary',
        targets: [sanctProxy],
        maxDistance: 200,
        isAvailable: always,
        anchor: (out) => {
          out.set(-24, 2.4, 26);
          return true;
        },
      },
      {
        id: 'makkah',
        targets: this.town.pickables,
        maxDistance: 900,
        isAvailable: always,
        anchor: (out) => {
          const ax = 84;
          const az = -96;
          out.set(ax, terrainHeight(ax, az) + 11, az);
          return true;
        },
      },
    );
  }

  update(ctx: FrameContext): void {
    this.town.update(ctx);
  }

  dispose(): void {
    this.kaaba.dispose();
    this.sanctuary.dispose();
    this.town.dispose();
    this.proxyMat.dispose();
    this.object.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    this.object.removeFromParent();
  }
}

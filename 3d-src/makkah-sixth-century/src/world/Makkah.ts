/**
 * Makkah about 600 CE (artistic reconstruction after the traced map): the Kaaba under
 * its undyed cloth covering, its door raised above the ground, the low semicircular wall
 * of al-Hijr beside it, the well of Zamzam, and the open sanctuary closely ringed by
 * flat-roofed houses of stone and mud brick in a narrow valley between dark mountains.
 *
 * Deliberately left out: the idols that Islamic sources say stood around the Kaaba
 * until 630 CE. The colonnades and walls of today's mosque did not exist; the first
 * wall around the sanctuary is attributed to the caliph Umar (17 AH / 638 CE).
 */
import { Group } from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import type { LampField } from '../gfx/nightLight';
import { Kaaba } from './Kaaba';
import { Sanctuary } from './Sanctuary';
import { kaabaObstacles } from './KaabaRoom';
import { HIJR, ZAMZAM, kaabaToWorld } from './layout';
import { MAKKAH_MAP } from './makkahGround';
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
  readonly obstacles: Obstacle[] = [];
  readonly lampField: LampField;
  readonly buildings: readonly Building[];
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
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
    this.lampField = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, half: (z1 - z0) / 2, spots: this.town.spots };

    // ---------------------------------------------------------- walking blockers
    this.obstacles.push(...kaabaObstacles(this.kaaba.shut));
    this.obstacles.push({ kind: 'circle', x: ZAMZAM.x, z: ZAMZAM.z, r: ZAMZAM.radius + 0.3 });
    for (const s of hijrSegments()) {
      this.obstacles.push({ kind: 'box', x: s.x, z: s.z, halfX: s.half, halfZ: HIJR.thickness / 2 + 0.05, yaw: s.yaw });
    }
  }

  /** The Kaaba: its door is opened and closed through it. */
  get door(): Kaaba {
    return this.kaaba;
  }

  /** 0..1 how far the door of the Kaaba stands open. */
  get doorOpen(): number {
    return this.kaaba.open;
  }

  update(ctx: FrameContext): void {
    this.kaaba.update(ctx);
    this.town.update(ctx);
  }

  dispose(): void {
    this.kaaba.dispose();
    this.sanctuary.dispose();
    this.town.dispose();
    this.object.removeFromParent();
  }
}

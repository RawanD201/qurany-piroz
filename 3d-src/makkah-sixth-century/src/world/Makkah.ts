/**
 * Makkah about 600 CE (artistic reconstruction after the traced map): the Kaaba under
 * its undyed cloth covering, its door raised above the ground, the low semicircular wall
 * of al-Hijr beside it, the well of Zamzam, and the open sanctuary closely ringed by
 * flat-roofed houses of stone and mud brick in a narrow valley between dark mountains.
 *
 * The idols that Islamic sources say stood in and around the Kaaba until 630 CE are seen
 * only in the time before the Prophet's mission (core/era.ts, Idols.ts). The colonnades and
 * walls of today's mosque did not exist; the first wall around the sanctuary is attributed
 * to the caliph Umar (17 AH / 638 CE).
 */
import { Group } from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import type { LampField } from '../gfx/nightLight';
import { Idols } from './Idols';
import { Kaaba } from './Kaaba';
import { Sanctuary, sanctuaryObstacles } from './Sanctuary';
import { idolObstacles } from './idolPlan';
import { kaabaObstacles } from './KaabaRoom';
import { HIJR, SANCTUARY_RADIUS, kaabaToWorld } from './layout';
import { MAKKAH_MAP, makkahLane } from './makkahGround';
import { occupied } from './occupied';
import { terrainHeight } from './terrainHeight';
import { MAKKAH_STYLE } from './town/HouseBuilder';
import { Town } from './town/Town';
import { addExtras } from './town/makkahExtras';
import { toWorld, type Block, type Building } from './town/building';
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

/** The walls of a house, as high as they are built. Yards are closed too: they belong to those who live there. */
function solidsOf(b: Building): Obstacle[] {
  const box = (r: Pick<Block, 'lx' | 'lz' | 'w' | 'd'>, high: number): Obstacle => {
    const [x, z] = toWorld(b, r.lx, r.lz);
    return { kind: 'box', x, z, halfX: r.w / 2, halfZ: r.d / 2, yaw: b.rot, top: b.baseY + high };
  };
  if (b.kind === 'compound') return [...b.walls.map((w) => box(w, w.h + 0.15)), ...b.rooms.map((r) => box(r, r.h + 0.6)), box({ lx: 0, lz: 0, w: b.w, d: b.d }, 1.2)];
  return [box({ lx: 0, lz: 0, w: b.w, d: b.d }, Math.max(...b.rooms.map((r) => r.h)) + 0.6)];
}

export class Makkah implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  readonly lampField: LampField;
  readonly buildings: readonly Building[];
  private readonly kaaba: Kaaba;
  private readonly sanctuary: Sanctuary;
  private readonly idols: Idols;
  private readonly town: Town;

  constructor(opts: MakkahOptions) {
    this.object.name = 'makkah';
    this.kaaba = new Kaaba(opts);
    this.sanctuary = new Sanctuary(opts);
    this.idols = new Idols(opts);
    const { level, density } = opts.quality;
    const buildings = (this.buildings = makkahBuildings(level, { density }));
    for (const b of buildings) {
      this.obstacles.push(...solidsOf(b));
    }
    const busy = occupied([...this.obstacles]);
    this.town = new Town({
      ...opts,
      style: MAKKAH_STYLE,
      buildings,
      ground: terrainHeight,
      room: (x, z, r) => makkahLane(x, z) < 0.5 && !busy(x, z, r) && Math.hypot(x, z) > SANCTUARY_RADIUS,
      onBuilt: (list) => this.obstacles.push(...list),
      extra: (out) => {
        addExtras(out, this.obstacles, { busy, fine: level !== 'low' });
        return [];
      },
    });
    this.object.add(this.kaaba.object, this.sanctuary.object, this.idols.object, this.town.object);
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
    this.lampField = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, half: (z1 - z0) / 2, spots: this.town.spots };

    // ---------------------------------------------------------- walking blockers
    this.obstacles.push(...kaabaObstacles(this.kaaba.shut));
    this.obstacles.push(...sanctuaryObstacles(level !== 'low'));
    this.obstacles.push(...idolObstacles());
    for (const s of hijrSegments()) {
      this.obstacles.push({ kind: 'box', x: s.x, z: s.z, halfX: s.half, halfZ: HIJR.thickness / 2 + 0.05, yaw: s.yaw, top: HIJR.height + 0.05 });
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
    this.idols.update(ctx);
    this.town.update(ctx);
  }

  dispose(): void {
    this.kaaba.dispose();
    this.sanctuary.dispose();
    this.idols.dispose();
    this.town.dispose();
    this.object.removeFromParent();
  }
}

import { type Blocked } from '../../controls/solid/detour';
import { type Body, PERSON, type Shape, Throng, apart, body } from '../../controls/solid/throng';
import { damp, wrapAngle } from '../../core/math';
import type { FrameContext } from '../../core/types';
import type { ColumnPose } from './column';

/** Somebody who sits reaches further forward than one who stands. */
export const SEATED: Shape = [[0.08, 0.4]];
/** A camel from its haunches to its head. */
export const CAMEL: Shape = [[-0.66, 0.44], [0.1, 0.48], [0.8, 0.36], [1.4, 0.28], [2.02, 0.26]];

/** Room around the places of those who stand, of those who sit and of camels (m). */
export const STAND_ROOM = 0.37;
export const SIT_ROOM = 0.45;
export const CAMEL_ROOM = 1.72;
/** The middle of a camel, with its neck, lies this far ahead of where it stands. */
const CAMEL_AHEAD = 0.6;

/** One of those who move about: somebody on foot, a camel, or a camel with its rider. */
export interface Mover {
  body: Body;
  /** Has just been set down somewhere: a free place is still to be found for him. */
  fresh: boolean;
}

export const mover = (shape: Shape = PERSON, yields = 1): Mover => ({ body: body(shape, yields), fresh: false });

/** A group of them: the companions, a herd, the envoys. */
export interface Group {
  /** Those who are shown now. */
  shown(): readonly Mover[];
  step(ctx: FrameContext, crowd: Crowd): void;
  write(ctx: FrameContext): void;
}

interface Spot {
  x: number;
  z: number;
  face: number;
  sit: boolean;
}

/** The same places, only that nobody would stand in anything there, nor in anybody else of the group. */
export function roomy<T extends Spot>(slots: readonly T[], camels: boolean, walls: Blocked): T[] {
  const ahead = camels ? CAMEL_AHEAD : 0;
  return apart(
    slots.map((s) => ({ ...s, x: s.x + Math.sin(s.face) * ahead, z: s.z + Math.cos(s.face) * ahead, r: camels ? CAMEL_ROOM : s.sit ? SIT_ROOM : STAND_ROOM })),
    STAND_ROOM,
    walls,
  ).map((s) => ({ ...s, x: s.x - Math.sin(s.face) * ahead, z: s.z - Math.cos(s.face) * ahead }));
}

/**
 * Everyone who moves in the valley, together: people, camels and riders go round
 * each other, round what stands there and round the visitor.
 */
export class Crowd {
  readonly throng: Throng;
  /** The visitor, or a camera of the story near the ground: everyone goes round it. */
  private readonly visitor: Body = body([[0, 0.35]], 0);
  private visitorHere = false;

  constructor(readonly walls: Blocked, private readonly groups: readonly Group[]) {
    this.throng = new Throng(walls);
  }

  /** Whom everyone goes round: the visitor, or a camera near the ground; null for nobody. */
  avoid(p: { x: number; z: number } | null, r = 0.35): void {
    this.visitorHere = p !== null;
    if (!p) return;
    this.visitor.x = p.x;
    this.visitor.z = p.z;
    this.visitor.shape = [[0, r]];
  }

  /** How deep a body there would reach into one of them (m). */
  depth(x: number, z: number, r: number): number {
    return this.throng.depth(x, z, r, this.visitor);
  }

  /** Those who have just been set down find a free place, beside everyone who is there already. */
  settle(): void {
    if (!this.groups.some((g) => g.shown().some((who) => who.fresh))) return;
    const all = this.groups.flatMap((g) =>
      g.shown().map((who) => {
        const b = who.body;
        const long = b.shape.length > 1;
        const ahead = long ? CAMEL_AHEAD : 0;
        return { who, ahead, x: b.x + Math.sin(b.yaw) * ahead, z: b.z + Math.cos(b.yaw) * ahead, r: long ? CAMEL_ROOM : b.shape === SEATED ? SIT_ROOM : STAND_ROOM };
      }),
    );
    const order = (p: (typeof all)[number]): number => (p.who.fresh ? 2 : 0) + (p.ahead ? 0 : 1);
    all.sort((p, q) => order(p) - order(q));
    for (const { who, ahead, x, z } of apart(all, STAND_ROOM, this.walls)) {
      if (!who.fresh) continue;
      const b = who.body;
      who.fresh = false;
      b.x = x - Math.sin(b.yaw) * ahead;
      b.z = z - Math.cos(b.yaw) * ahead;
    }
  }

  update(ctx: FrameContext): void {
    this.settle();
    const { throng } = this;
    throng.begin();
    if (this.visitorHere) {
      this.visitor.awake = true;
      throng.add(this.visitor);
    }
    for (const g of this.groups) for (const m of g.shown()) throng.add(m.body);
    if (ctx.dt > 0) for (const g of this.groups) g.step(ctx, this);
    throng.part();
    for (const g of this.groups) g.write(ctx);
  }

  /**
   * Keeps somebody at his place in the column. Only where the visitor stands does he go
   * round, and afterwards he comes back to it little by little. Returns whether he moves.
   */
  keepUp(b: Body, pose: ColumnPose, speed: number, dt: number): boolean {
    const [sx, sz] = [Math.sin(pose.heading), Math.cos(pose.heading)];
    const far = Math.hypot(pose.x - b.x, pose.z - b.z);
    if ((this.visitorHere && Math.hypot(this.visitor.x - b.x, this.visitor.z - b.z) < 4.5) || far > 3) {
      // Towards a point a little ahead of his place, or he would never catch up; whoever is ahead of it goes slowly.
      const d = pose.moving ? Math.min(2, speed * 1.2) : 0;
      const lead = (b.x - pose.x) * sx + (b.z - pose.z) * sz;
      return this.throng.walk(b, pose.x + sx * d, pose.z + sz * d, speed * (lead > 0.3 ? 0.6 : far > 0.5 ? 1.5 : 1), dt) > 0;
    }
    // At the pace of the column, with what is left of his way round fading out; those beside him let him in.
    const go = pose.moving ? speed * dt : 0;
    const k = Math.max(1 - damp(1.5, dt), 1 - (0.8 * dt) / Math.max(far, 1e-3));
    const [ox, oz] = [(b.x + sx * go - pose.x) * k, (b.z + sz * go - pose.z) * k];
    b.x = pose.x + ox;
    b.z = pose.z + oz;
    b.yaw += wrapAngle(pose.heading - b.yaw) * damp(4, dt);
    if (Math.hypot(ox, oz) > 0.05) b.awake = true;
    this.throng.moved(b);
    return pose.moving;
  }
}

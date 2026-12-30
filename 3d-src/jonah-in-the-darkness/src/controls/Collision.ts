import * as THREE from 'three';
import type { P3, StoryState } from '../core/types';
import type { FishBody } from '../world/creatures/fishShape';
import { type Body, BodyGrid, type Nearest, nearestOf, rod } from '../world/solids';
import { worldToWhaleLocal } from '../world/story';
import type { Air } from './solid/guard';

export interface CollisionParts {
  /** Height of the ground and of the sea floor as they are drawn. */
  ground: (x: number, z: number) => number;
  /** Rocks, houses and the jetty. */
  standing: readonly Body[];
  /** The plant on the shore, once it has grown. */
  gourd: readonly Body[];
  ship: { readonly solids: readonly Body[]; trim(st: StoryState): void };
  fish: FishBody;
}

/** Heights (m, from the eyes) at which someone on foot is looked at: the head, the chest, the knees. */
const STANDING = [0, -0.55, -1.1];
const FLOATING = [0];
/** How high one steps up: the planks of the jetty begin a good step above the sand. */
const STEP_UP = 1;
const EYE = 1.65;

/** The nearest solid thing and the frame it moves in. */
interface Touch extends Nearest {
  frame: THREE.Matrix4 | null;
}

/**
 * Everything the visitor and the cameras must not pass through: what stands on the coast, and
 * the ship and the great fish where the story has them at the moment. The space within the
 * fish is open; its wall is not.
 */
export class Collision implements Air {
  private readonly standing: BodyGrid;
  private readonly shipM = new THREE.Matrix4();
  private readonly fishM = new THREE.Matrix4();
  private readonly shipInv = new THREE.Matrix4();
  private story: StoryState | null = null;
  /** The light stands for a person: nobody goes through it. */
  private light: Body | null = null;
  private readonly hit: Touch = { body: null, d: Infinity, frame: null };
  private readonly v = new THREE.Vector3();
  private readonly w = new THREE.Vector3();
  private readonly n = new THREE.Vector3();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly fishP: P3 = { x: 0, y: 0, z: 0 };

  constructor(private readonly parts: CollisionParts) {
    this.standing = new BodyGrid(parts.standing);
  }

  /** Takes the ship, the fish, the light and the plant as they are at this moment. */
  place(st: StoryState): void {
    this.story = st;
    const { ship: s, whale: w, light: l } = st;
    if (s.visible) {
      this.parts.ship.trim(st);
      this.shipM.compose(this.v.set(s.pos.x, s.pos.y, s.pos.z), this.q.setFromEuler(this.e.set(-s.pitch, s.yaw, s.roll, 'YXZ')), this.w.set(1, 1, 1));
      this.shipInv.copy(this.shipM).invert();
    }
    if (w.visible) {
      this.parts.fish.pose(w.phase, w.stroke);
      this.fishM.compose(this.v.set(w.pos.x, w.pos.y, w.pos.z), this.q.setFromEuler(this.e.set(-w.pitch, w.yaw, 0, 'YXZ')), this.w.set(1, 1, 1));
    }
    this.light = l.phase === 'hidden' ? null : rod([l.pos.x, l.pos.y - 0.5, l.pos.z], [l.pos.x, l.pos.y + 0.5, l.pos.z], 0.3);
  }

  groundHeight(x: number, z: number): number {
    return this.parts.ground(x, z);
  }

  /** What one stands on: the ground, or a roof or the jetty below the head. */
  floorAt(x: number, y: number, z: number): number {
    return Math.max(this.parts.ground(x, z), this.standing.topUnder(x, y - 0.35, z));
  }

  blockedAt(x: number, y: number, z: number, r: number): boolean {
    return this.touch(x, y, z, r, Infinity).body !== null;
  }

  /** What a ball there touches, the deepest of it. `feet`: what they can step onto does not hold them up. */
  private touch(x: number, y: number, z: number, r: number, feet: number): Touch {
    const { hit, parts, story: st, v } = this;
    hit.body = null;
    hit.d = Infinity;
    hit.frame = null;
    this.standing.nearest(x, y, z, r, hit, feet === Infinity ? undefined : (b) => b.top !== undefined && b.top <= feet + STEP_UP);
    if (!st) return hit;
    if (st.gourd > 0.05) nearestOf(parts.gourd, x, y, z, r, hit);
    if (this.light && this.light.distance(x, y, z) < Math.min(r, hit.d)) {
      hit.body = this.light;
      hit.d = this.light.distance(x, y, z);
    }
    if (st.ship.visible && Math.hypot(x - st.ship.pos.x, z - st.ship.pos.z) < 16 + r) {
      const before = hit.d;
      v.set(x, y, z).applyMatrix4(this.shipInv);
      nearestOf(parts.ship.solids, v.x, v.y, v.z, r, hit);
      if (hit.d < before) hit.frame = this.shipM;
    }
    const w = st.whale;
    if (w.visible && Math.hypot(x - w.pos.x, y - w.pos.y, z - w.pos.z) < 20 + r) {
      const p = worldToWhaleLocal(v.set(x, y, z), w.pos, w.yaw, w.pitch, this.fishP);
      if (parts.fish.roomWithin(p.x, p.y, p.z) < r) {
        const before = hit.d;
        parts.fish.nearest(p.x, p.y, p.z, r, hit);
        if (hit.d < before) hit.frame = this.fishM;
      }
    }
    return hit;
  }

  /** Which way out of what was touched last, in the world. */
  private wayOut(x: number, y: number, z: number): THREE.Vector3 {
    const { body, frame } = this.hit;
    const { n, v } = this;
    v.set(x, y, z);
    if (frame) v.applyMatrix4(frame === this.shipM ? this.shipInv : this.w4.copy(frame).invert());
    const e = 0.01;
    const d = (dx: number, dy: number, dz: number): number => body!.distance(v.x + dx, v.y + dy, v.z + dz);
    n.set(d(e, 0, 0) - d(-e, 0, 0), d(0, e, 0) - d(0, -e, 0), d(0, 0, e) - d(0, 0, -e));
    if (n.lengthSq() < 1e-12) n.set(0, 1, 0);
    if (frame) n.transformDirection(frame);
    return n.normalize();
  }
  private readonly w4 = new THREE.Matrix4();

  /**
   * Moves the visitor out of whatever they touch, the shortest way; on foot only sideways.
   * False where there is no room.
   */
  settle(p: THREE.Vector3, r: number, onFoot: boolean): boolean {
    for (let pass = 0; pass < 10; pass++) {
      let free = true;
      for (const up of onFoot ? STANDING : FLOATING) {
        const { body, d } = this.touch(p.x, p.y + up, p.z, r, onFoot ? p.y - EYE : Infinity);
        if (!body || d > r - 1e-3) continue;
        free = false;
        const n = this.wayOut(p.x, p.y + up, p.z);
        let by = r - d + 1e-3;
        if (onFoot) {
          const level = Math.hypot(n.x, n.z);
          // On the very top of something: to any side.
          if (level < 0.05) n.set(1, 0, 0);
          else n.set(n.x / level, 0, n.z / level);
          by = Math.min(by / Math.max(level, 0.3), r);
        }
        p.addScaledVector(n, by);
      }
      if (free) return true;
    }
    return false;
  }

  /** The nearest place with room; for when something has come to where the visitor is. False where there is none. */
  free(p: THREE.Vector3, r: number): boolean {
    for (const far of [0.5, 1, 1.6, 2.4, 3.5, 5, 7, 10, 14, 20, 28]) {
      for (const up of [0, 0.5, -0.5, 1, -1]) {
        const level = far * Math.sqrt(1 - up * up);
        for (let k = 0; k < (level ? 12 : 1); k++) {
          const a = (k / 12) * Math.PI * 2;
          const x = p.x + Math.cos(a) * level;
          const y = p.y + up * far;
          const z = p.z + Math.sin(a) * level;
          if (y < this.groundHeight(x, z) + 1 || this.blockedAt(x, y, z, r)) continue;
          p.set(x, y, z);
          return true;
        }
      }
    }
    return false;
  }
}

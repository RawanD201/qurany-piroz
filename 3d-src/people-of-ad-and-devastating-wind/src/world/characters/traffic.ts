/**
 * How people and animals get past what stands and moves around them. Nobody takes a step
 * that would bring them into a wall, a tree, another body or the visitor: they step aside
 * or wait.
 */
import { VISITOR } from '../../controls/Collision';
import { Bodies, touches, type Shape } from '../../controls/solid/bodies';
import type { Blocked } from '../../controls/solid/detour';

/** Somebody who takes up room. */
export interface Mover {
  x: number;
  z: number;
  heading: number;
  shape: Shape;
  size: number;
  /** Where the body is entered this moment. */
  body: number;
  /** Steps aside in this direction, for that many seconds more. */
  dodge: number;
  dodging: number;
}

/** The visitor's body, and how low their eye must be to be in somebody's way. */
const ROOM = 0.4;
const EYE_LOW = 2.7;
/** Directions tried when someone is in the way: to the right first, so that two who meet pass each other. */
const ASIDE = [0, -0.55, 0.55, -1.1, 1.1, -1.7, 1.7];

export class Traffic {
  readonly bodies = new Bodies();
  /** Everyone who has to be entered, each group in its own way. */
  private readonly groups: Array<() => void> = [];
  private x = 0;
  private z = 0;
  private low = false;

  constructor(readonly solid: Blocked) {}

  join(enter: () => void): void {
    this.groups.push(enter);
  }

  /** A new moment: everyone is entered again. `up`: how high the visitor's eye is above the ground. */
  begin(x: number, z: number, up: number): void {
    this.x = x;
    this.z = z;
    this.low = up < EYE_LOW;
    this.refresh();
  }

  refresh(): void {
    this.empty();
    for (const enter of this.groups) enter();
  }

  /** Only the visitor is left. */
  empty(): void {
    this.bodies.begin();
    if (this.low) this.bodies.add(VISITOR, this.x, this.z, 0, [[0, ROOM]], 1);
  }

  enter(m: Mover, top: number): void {
    m.body = this.bodies.add(m, m.x, m.z, m.heading, m.shape, m.size, top);
  }

  private free(m: Mover, x: number, z: number, heading: number, deep: number, inside: boolean): boolean {
    if (!inside && touches(this.solid, x, z, heading, m.shape, m.size)) return false;
    const d = this.bodies.depthOf(m, x, z, heading, m.shape, m.size);
    return d <= 0 || d < deep;
  }

  /** Goes to a place, or turns, if there is room for it. */
  tryTo(m: Mover, x: number, z: number, heading: number): boolean {
    const deep = this.bodies.depthOf(m, m.x, m.z, m.heading, m.shape, m.size);
    if (!this.free(m, x, z, heading, deep, touches(this.solid, m.x, m.z, m.heading, m.shape, m.size))) return false;
    m.x = x;
    m.z = z;
    m.heading = heading;
    this.bodies.move(m.body, x, z, heading, m.shape, m.size);
    return true;
  }

  /** One step towards a point: straight on, or past whoever is in the way. False if there is no room for any. */
  step(m: Mover, tx: number, tz: number, dist: number, dt: number): boolean {
    const want = Math.atan2(-(tx - m.x), -(tz - m.z));
    const deep = this.bodies.depthOf(m, m.x, m.z, m.heading, m.shape, m.size);
    const inside = touches(this.solid, m.x, m.z, m.heading, m.shape, m.size);
    m.dodging -= dt;
    for (let i = m.dodging > 0 ? -1 : 0; i < ASIDE.length; i++) {
      const turn = i < 0 ? m.dodge : ASIDE[i];
      const x = m.x - Math.sin(want + turn) * dist;
      const z = m.z - Math.cos(want + turn) * dist;
      if (!this.free(m, x, z, m.heading, deep, inside)) continue;
      if (i > 0) {
        m.dodge = turn;
        m.dodging = 0.6;
      }
      m.x = x;
      m.z = z;
      this.bodies.move(m.body, x, z, m.heading, m.shape, m.size);
      return true;
    }
    return false;
  }

  /** Steps out of somebody's way, if anyone is too close. */
  makeRoom(m: Mover, dist: number): boolean {
    const deep = this.bodies.depthOf(m, m.x, m.z, m.heading, m.shape, m.size);
    if (deep <= 0.02) return false;
    let least = deep;
    let to = -1;
    for (let k = 0; k < 12; k++) {
      const x = m.x + Math.cos((k / 12) * Math.PI * 2) * dist;
      const z = m.z + Math.sin((k / 12) * Math.PI * 2) * dist;
      const d = this.bodies.depthOf(m, x, z, m.heading, m.shape, m.size);
      if (d < least && !touches(this.solid, x, z, m.heading, m.shape, m.size)) [least, to] = [d, k];
    }
    if (to < 0) return false;
    m.x += Math.cos((to / 12) * Math.PI * 2) * dist;
    m.z += Math.sin((to / 12) * Math.PI * 2) * dist;
    this.bodies.move(m.body, m.x, m.z, m.heading, m.shape, m.size);
    return true;
  }

  /** The nearest place to where someone was meant to be that nobody and nothing takes up. */
  place(m: Mover, x: number, z: number, heading: number, spare = 0.06): void {
    const taken = (px: number, pz: number): boolean =>
      touches(this.solid, px, pz, heading, m.shape, m.size + spare) || this.bodies.depthOf(m, px, pz, heading, m.shape, m.size + spare) > 0;
    m.heading = heading;
    m.x = x;
    m.z = z;
    for (let r = 0.3; r < 40 && taken(m.x, m.z); r += r < 4 ? 0.3 : 1) {
      const n = Math.max(8, Math.round(r * 8));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        if (taken(x + Math.cos(a) * r, z + Math.sin(a) * r)) continue;
        m.x = x + Math.cos(a) * r;
        m.z = z + Math.sin(a) * r;
        return;
      }
    }
  }
}

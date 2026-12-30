/**
 * The things of a scene, as `Kit.solid` has measured them piece by piece (`userData.room`). What
 * stays in its place goes into the list once; what moves (`userData.moves`) is asked where it is.
 */
import { type BufferGeometry, Matrix4, type Mesh, type Object3D, Vector3 } from 'three';
import { fit, moved } from './fit';
import { HEAD, type Obstacle, STEP, Solids } from './solids';

/** Marks a thing as one that moves. */
export function moves<T extends Object3D>(o: T): T {
  o.userData.moves = true;
  return o;
}

/** Heights (m) at which a walker looks out for what moves. */
const LEVELS = [STEP + 0.3, 1.1, HEAD - 0.3];

class Mover {
  private readonly own: Solids;
  private readonly back = new Matrix4();
  private readonly p = new Vector3();

  constructor(private readonly mesh: Object3D, private readonly shown: () => boolean, room: readonly Obstacle[]) {
    this.own = new Solids(() => 0, room);
  }

  /** Where it has got to; once a frame. */
  look(): void {
    this.mesh.updateWorldMatrix(true, false);
    this.back.copy(this.mesh.matrixWorld).invert();
  }

  hitAt(x: number, y: number, z: number, r: number): boolean {
    if (!this.shown()) return false;
    const { p } = this;
    p.set(x, y, z).applyMatrix4(this.back);
    return this.own.hitAt(p.x, p.y, p.z, r);
  }
}

export class Things {
  readonly solids: Solids;
  private readonly movers: Mover[] = [];

  constructor(root: Object3D, private readonly floor: (x: number, z: number) => number, more: readonly Obstacle[] = []) {
    this.solids = new Solids(floor, more);
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      const room = o.userData.room as Obstacle[] | undefined;
      if (!room?.length) return;
      const line: Object3D[] = [];
      for (let p: Object3D | null = o; p && p !== root; p = p.parent) line.push(p);
      const shown = (): boolean => line.every((p) => p.visible);
      if (line.some((p) => p.userData.moves)) {
        this.movers.push(new Mover(o, shown, room));
        return;
      }
      const e = o.matrixWorld.elements;
      // A thing that leans is measured again as it lies there.
      const upright = Math.abs(e[1]) + Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[9]) < 1e-3;
      this.solids.add(upright ? moved(room, o.matrixWorld, shown) : fit((o as Mesh).geometry as BufferGeometry, o.matrixWorld).map((b) => ({ ...b, when: shown })));
    });
    this.look();
  }

  look(): void {
    for (const m of this.movers) m.look();
  }

  hit(x: number, z: number, r: number, y = this.floor(x, z)): boolean {
    if (this.solids.hit(x, z, r, y)) return true;
    if (!this.movers.length) return false;
    return this.movers.some((m) => LEVELS.some((h) => m.hitAt(x, y + h, z, r)));
  }

  hitAt(x: number, y: number, z: number, r: number): boolean {
    return this.solids.hitAt(x, y, z, r) || this.movers.some((m) => m.hitAt(x, y, z, r));
  }
}

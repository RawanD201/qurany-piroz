/**
 * What stands in the way on a built stage: everything its geometry says it takes up (see
 * kit/geo and kit/plants), its doors as they swing, and its people and animals where they
 * are at this moment. The visitor, the story's camera and the figures' ways all ask here,
 * so whatever is drawn is solid without being listed anywhere else.
 */
import { InstancedMesh, Matrix4, Mesh, type Group, type Object3D } from 'three';
import type { FigureState } from '../../core/types';
import type { Air } from '../../controls/solid/guard';
import { Solids, type Obstacle } from '../../controls/solid/solids';
import type { StageLayout } from '../../narrative/blocking';
import type { Herd } from '../creatures/quadruped';
import { hitsObstacle } from '../kit/ground';

/** What rises less than this above the ground is stepped over. */
const STEP = 0.35;
/** Whoever has faded this far is not there. */
const SEEN = 0.25;
/** Half the width of a person. */
export const BODY = 0.3;

/** Whether it and all it belongs to is shown, up to the stage itself. */
function shown(o: Object3D, root: Object3D): boolean {
  for (let p: Object3D | null = o; p && p !== root; p = p.parent) if (!p.visible) return false;
  return true;
}

/** Marks a group that moves about: its parts are not where they were built. */
export function moving(g: Group): Group {
  g.userData.moves = true;
  g.name = 'moving';
  return g;
}

function gather(root: Object3D, ground: StageLayout['ground']): Solids {
  const solids = new Solids(ground);
  const m = new Matrix4();
  const visit = (o: Object3D): void => {
    if (o.userData.moves) return;
    const parts = o instanceof Mesh ? (o.geometry.userData.solids as Obstacle[] | undefined) : undefined;
    if (parts?.length) {
      const when = (): boolean => shown(o, root);
      const add = (list: readonly Obstacle[]): void => solids.add(list.filter((s) => s.top === undefined || s.top - ground(s.x, s.z) > STEP).map((s) => ({ ...s, when })));
      if (o instanceof InstancedMesh) {
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m);
          const e = m.elements;
          const size = Math.hypot(e[0], e[1], e[2]);
          add(parts.map((s) => {
            const at = { x: e[12] + s.x * e[0] + s.z * e[8], z: e[14] + s.x * e[2] + s.z * e[10], from: e[13] + (s.from ?? 0) * size, top: e[13] + (s.top ?? 4) * size };
            return s.kind === 'circle' ? { kind: 'circle', ...at, r: s.r * size } : { kind: 'box', ...at, halfX: s.halfX * size, halfZ: s.halfZ * size, yaw: s.yaw + Math.atan2(e[8], e[10]) };
          }));
        }
      } else add(parts);
    }
    for (const c of o.children) visit(c);
  };
  visit(root);
  return solids;
}

export class Standing {
  readonly herds: Herd[] = [];
  /** Door leaves, hinged where their group stands. */
  readonly leaves: Array<{ group: Group; width: number; height: number }> = [];
  private built: Solids | null = null;
  private people: readonly FigureState[] = [];
  private readonly leaf = { kind: 'box' as const, x: 0, z: 0, halfX: 0, halfZ: 0.06, yaw: 0 };

  constructor(private readonly root: Object3D, private readonly layout: StageLayout) {}

  /** Walls and things; known once the stage is built. */
  get solids(): Solids {
    return (this.built ??= gather(this.root, this.layout.ground));
  }

  see(people: readonly FigureState[]): void {
    this.people = people;
  }

  /** Whether a door leaf is there, as it stands now. */
  doorAt(x: number, z: number, r: number, y = 0): boolean {
    const { leaf } = this;
    for (const { group, width, height } of this.leaves) {
      if (y - r > group.position.y + height) continue;
      const yaw = group.rotation.y;
      leaf.x = group.position.x + (Math.cos(yaw) * width) / 2;
      leaf.z = group.position.z - (Math.sin(yaw) * width) / 2;
      leaf.halfX = width / 2;
      leaf.yaw = yaw;
      if (hitsObstacle(leaf, x, z, r)) return true;
    }
    return false;
  }

  /** How deep a circle reaches into a person or an animal whose body is at height `y` (any height where it is left out). */
  crowd(x: number, z: number, r: number, y?: number): number {
    let most = 0;
    for (const f of this.people) {
      if (f.vis < SEEN || (y !== undefined && (y < f.y - r || y > f.y + 1.8 * f.scale + r))) continue;
      const lying = (f.poseA === 'prostrate' ? 1 - f.blend : 0) + (f.poseB === 'prostrate' ? f.blend : 0);
      most = Math.max(most, BODY * f.scale + r - Math.hypot(x - f.x, z - f.z));
      if (lying > 0.3) most = Math.max(most, BODY + r - Math.hypot(x - f.x - Math.sin(f.yaw) * 0.6, z - f.z - Math.cos(f.yaw) * 0.6));
    }
    for (const h of this.herds) {
      if (!h.mesh.visible) continue;
      const { at, shape, tall } = h;
      for (let k = 0; k < at.length; k += 6) {
        const size = at[k + 4];
        if (at[k + 5] < SEEN || Math.abs(x - at[k]) > 3 + r || Math.abs(z - at[k + 2]) > 3 + r) continue;
        if (y !== undefined && (y < at[k + 1] - r || y > at[k + 1] + tall * size + r)) continue;
        for (const [ahead, w] of shape) most = Math.max(most, w * size + r - Math.hypot(x - at[k] - Math.sin(at[k + 3]) * ahead * size, z - at[k + 2] - Math.cos(at[k + 3]) * ahead * size));
      }
    }
    return most;
  }

  /** What a camera must not enter. */
  readonly air: Air = {
    blockedAt: (x, y, z, r) => this.solids.hitAt(x, y, z, r) || this.doorAt(x, z, r, y) || this.crowd(x, z, r, y) > 0,
    groundHeight: (x, z) => this.layout.ground(x, z),
  };
}

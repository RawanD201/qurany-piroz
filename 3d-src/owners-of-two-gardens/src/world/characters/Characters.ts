import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { type Bodies, PERSON_SHAPE } from '../../controls/solid/bodies';
import type { Solid } from '../../controls/solid/solids';
import { angleDelta, damp, degToRad } from '../../core/math';
import type { ActorAction, ActorId, ActorPlacement, FollowSubject, FrameContext } from '../../core/types';
import { WORKERS, type WorkerPlacement, type WorkerTask } from '../layout';
import { COMPANION_STYLE, Figure, OWNER_STYLE, WORK_POSES } from './Figure';

/** Walking pace of the two men (m/s). */
const PACE = 1.15;

interface Actor {
  id: ActorId;
  figure: Figure;
  visible: boolean;
  x: number;
  z: number;
  yaw: number;
  targetYaw: number;
  path: Array<[number, number]>;
  pace: number;
  /** Who or where to keep facing once standing (null = keep the current direction). */
  face: ActorId | [number, number] | null;
}

const WORKER_ROBES = [0x6e5a44, 0x5a4c3c, 0x7a6a52, 0x4e463c, 0x665846, 0x726250];

/**
 * The two men of the parable (18:32–43), shown as symbolic, faceless
 * figures, and the labourers of the gardens (reconstruction: the owner
 * boasts of being "stronger in respect of men", 18:34). Scripted by the
 * guided chapters through ActorAction events.
 */
export class Characters {
  readonly object = new THREE.Group();
  readonly pickables: THREE.Object3D[] = [];
  /** The labourers with what they carry, while they are shown. */
  readonly solids: Solid[] = [];
  private readonly actors: Record<ActorId, Actor>;
  private readonly workers: THREE.Mesh;
  private readonly workerMat: THREE.MeshStandardMaterial;

  constructor(private readonly ground: (x: number, z: number) => number) {
    this.object.name = 'Characters';
    const make = (id: ActorId, style: typeof OWNER_STYLE): Actor => {
      const figure = new Figure(style, id);
      this.object.add(figure.root);
      figure.root.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) this.pickables.push(o);
      });
      figure.root.visible = false;
      return { id, figure, visible: false, x: 0, z: 0, yaw: 0, targetYaw: 0, path: [], pace: PACE, face: null };
    };
    this.actors = { owner: make('owner', OWNER_STYLE), companion: make('companion', COMPANION_STYLE) };

    // Labourers: posed once, baked and merged into one static mesh.
    const parts: THREE.BufferGeometry[] = [];
    WORKERS.forEach((w, i) => {
      const fig = new Figure(
        { robe: WORKER_ROBES[i % WORKER_ROBES.length], mantle: null, sash: 0x3e342a, headCloth: 0xcfc4ac, turban: false, hands: 0x7a583e, height: 0.96 + (i % 3) * 0.03 },
        null,
      );
      fig.setPoseDef(WORK_POSES[w.task]);
      const g = fig.bake();
      fig.dispose();
      this.addSolid(g, w);
      for (const extra of this.props(w.task)) {
        this.addSolid(extra, w);
        parts.push(extra.applyMatrix4(placeMatrix(w.x, ground(w.x, w.z), w.z, w.yawDeg)));
      }
      g.applyMatrix4(placeMatrix(w.x, ground(w.x, w.z), w.z, w.yawDeg));
      parts.push(g);
    });
    const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
    for (const p of parts) p.dispose();
    this.workerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    this.workerMat.name = 'Workers';
    this.workers = new THREE.Mesh(merged, this.workerMat);
    this.workers.name = 'Workers';
    this.workers.castShadow = true;
    this.workers.receiveShadow = true;
    this.workers.userData.hotspot = 'workers';
    this.pickables.push(this.workers);
    this.object.add(this.workers);
  }

  /** Baskets and tools carried by the labourers (local to the figure, facing -z). */
  private props(task: WorkerTask): THREE.BufferGeometry[] {
    const out: THREE.BufferGeometry[] = [];
    const basket = (x: number, y: number, z: number, s: number) => {
      const b = new THREE.CylinderGeometry(0.24 * s, 0.17 * s, 0.24 * s, 10, 1, true).toNonIndexed();
      b.translate(x, y + 0.12 * s, z);
      out.push(colorize(b, 0xa8875a));
      const bottom = new THREE.CircleGeometry(0.17 * s, 10).rotateX(-Math.PI / 2).toNonIndexed();
      bottom.translate(x, y + 0.01, z);
      out.push(colorize(bottom, 0x8a6a44));
      const fill = new THREE.SphereGeometry(0.22 * s, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
      fill.scale(1, 0.5, 1);
      fill.translate(x, y + 0.2 * s, z);
      out.push(colorize(fill, task === 'carry' || task === 'pick' || task === 'walkBasket' ? 0x3c1838 : 0xb89a50));
    };
    if (task === 'pick') basket(0.42, 0, -0.25, 1);
    if (task === 'carry') basket(0, 1.86, 0, 1.1);
    if (task === 'walkBasket') basket(-0.34, 0.95, -0.15, 0.8);
    if (task === 'reap') {
      // A bound sheaf lying beside the reaper.
      const sheaf = new THREE.CylinderGeometry(0.12, 0.16, 0.9, 7, 1).toNonIndexed();
      sheaf.rotateZ(Math.PI / 2);
      sheaf.translate(0.6, 0.14, 0.3);
      out.push(colorize(sheaf, 0xc0a05a));
    }
    if (task === 'tend') {
      const stick = new THREE.CylinderGeometry(0.02, 0.02, 1.5, 4, 1).toNonIndexed();
      stick.rotateX(0.75);
      stick.translate(0.1, 0.62, -0.42);
      out.push(colorize(stick, 0x6a5038));
    }
    return out;
  }

  /** A labourer, or a thing beside them, takes up as much room as it is wide (before it is put in its place). */
  private addSolid(g: THREE.BufferGeometry, w: WorkerPlacement): void {
    g.computeBoundingBox();
    const { min, max } = g.boundingBox as THREE.Box3;
    const rot = degToRad(w.yawDeg);
    const [cx, cz] = [(min.x + max.x) / 2, (min.z + max.z) / 2];
    const y = this.ground(w.x, w.z);
    this.solids.push({
      kind: 'rect', x: w.x + cx * Math.cos(rot) + cz * Math.sin(rot), z: w.z - cx * Math.sin(rot) + cz * Math.cos(rot), rot,
      hw: (max.x - min.x) / 2, hd: (max.z - min.z) / 2, y0: y + min.y, y1: y + max.y, when: () => this.workers.visible,
    });
  }

  /** Enters the two men where they are at this moment. */
  enter(bodies: Bodies): void {
    for (const id of ['owner', 'companion'] as const) {
      const a = this.actors[id];
      if (a.visible) bodies.add(a, a.x, a.z, a.yaw, PERSON_SHAPE, 1.15, this.ground(a.x, a.z) + 1.85);
    }
  }

  setWorkersVisible(v: boolean): void {
    this.workers.visible = v;
  }

  get workersVisible(): boolean {
    return this.workers.visible;
  }

  place(id: ActorId, p: ActorPlacement | null): void {
    const a = this.actors[id];
    a.path = [];
    a.face = null;
    if (!p) {
      a.visible = false;
      a.figure.root.visible = false;
      return;
    }
    a.visible = true;
    a.figure.root.visible = true;
    a.x = p.x;
    a.z = p.z;
    a.yaw = degToRad(p.yawDeg);
    a.targetYaw = a.yaw;
    a.figure.walking = 0;
    a.figure.setPose(p.pose, true);
    this.writeTransform(a);
  }

  act(id: ActorId, action: ActorAction): void {
    const a = this.actors[id];
    switch (action.action) {
      case 'place':
        this.place(id, { x: action.x, z: action.z, yawDeg: action.yawDeg, pose: action.pose });
        break;
      case 'hide':
        this.place(id, null);
        break;
      case 'walk':
        a.path = action.path.map((p) => [p[0], p[1]] as [number, number]);
        a.pace = action.pace ?? PACE;
        a.face = null;
        if (a.visible) a.figure.setPose('walk');
        break;
      case 'pose':
        a.figure.setPose(action.pose);
        break;
      case 'face':
        a.face = action.target;
        break;
    }
  }

  isVisible(id: ActorId): boolean {
    return this.actors[id].visible;
  }

  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3 {
    if (subject === 'pair') {
      const o = this.actors.owner;
      const c = this.actors.companion;
      const x = c.visible ? (o.x + c.x) / 2 : o.x;
      const z = c.visible ? (o.z + c.z) / 2 : o.z;
      return out.set(x, this.ground(x, z) + 1.4, z);
    }
    const a = this.actors[subject];
    return out.set(a.x, this.ground(a.x, a.z) + 1.4, a.z);
  }

  private writeTransform(a: Actor): void {
    a.figure.root.position.set(a.x, this.ground(a.x, a.z), a.z);
    a.figure.root.rotation.set(0, a.yaw, 0);
  }

  update(ctx: FrameContext): void {
    const dt = ctx.dt;
    for (const a of Object.values(this.actors)) {
      if (!a.visible) continue;
      if (a.path.length && dt > 0) {
        const [tx, tz] = a.path[0];
        const dx = tx - a.x;
        const dz = tz - a.z;
        const d = Math.hypot(dx, dz);
        const step = a.pace * dt;
        if (d <= step) {
          a.x = tx;
          a.z = tz;
          a.path.shift();
          if (!a.path.length && a.figure.currentPose === 'walk') a.figure.setPose('stand');
        } else {
          a.x += (dx / d) * step;
          a.z += (dz / d) * step;
          // Facing (-sin yaw, -cos yaw) = direction of travel.
          a.targetYaw = Math.atan2(-dx, -dz);
        }
      }
      if (!a.path.length && a.face) {
        const [fx, fz] = typeof a.face === 'string' ? [this.actors[a.face].x, this.actors[a.face].z] : a.face;
        if (Math.hypot(fx - a.x, fz - a.z) > 0.2) a.targetYaw = Math.atan2(-(fx - a.x), -(fz - a.z));
      }
      a.yaw += angleDelta(a.yaw, a.targetYaw) * damp(4, dt);
      const walking = a.path.length > 0 ? 1 : 0;
      a.figure.walking += (walking - a.figure.walking) * damp(6, dt);
      a.figure.update(dt, ctx.time);
      this.writeTransform(a);
    }
  }

  dispose(): void {
    this.actors.owner.figure.dispose();
    this.actors.companion.figure.dispose();
    this.workers.geometry.dispose();
    this.workerMat.dispose();
    this.object.removeFromParent();
  }
}

function placeMatrix(x: number, y: number, z: number, yawDeg: number): THREE.Matrix4 {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), degToRad(yawDeg)), new THREE.Vector3(1, 1, 1));
}

function colorize(g: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  if (g.attributes.uv) g.deleteAttribute('uv');
  const c = new THREE.Color(hex);
  const col = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < col.length; i += 3) {
    col[i] = c.r;
    col[i + 1] = c.g;
    col[i + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** The whole scene without a renderer, put together as the App does it, so that tests can play the story in it. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { fieldOfView } from '../src/controls/haram/config';
import { OrbitController } from '../src/controls/OrbitController';
import type { FrameContext, QualityLevel, WorldControl } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { Environment } from '../src/world/environment/Environment';
import { TEARS, groundHeight, insideFrame, tearOpening } from '../src/world/layout';
import { createSharedUniforms } from '../src/world/sharedUniforms';
import { motionFrom, webOffset } from '../src/world/webMath';
import { WebStory } from '../src/world/WebStory';
import { Shapes, type Touch } from './shapes';

type P = { x: number; y: number; z: number };

/** Textures are painted on a canvas, which tests have not: one that takes every stroke and keeps none. */
function blankCanvas(): void {
  if (typeof document !== 'undefined') return;
  const gradient = { addColorStop: () => undefined };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (own, key: string) =>
      key in own ? own[key] : key === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : key.startsWith('create') ? () => gradient : () => undefined,
  });
  (globalThis as unknown as { document: unknown }).document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
}

interface Thread {
  a: [number, number, number];
  b: [number, number, number];
  kind: number;
  t0: number;
  t1: number;
  removeAt: number;
}

const along = (s: Thread, u: number): number[] => s.a.map((v, i) => v + (s.b[i] - v) * u);

/** What is left of a piece of a thread outside a tear of radius r. */
function outside(s: Thread, [from, to]: [number, number], t: { x: number; y: number }, r: number): Array<[number, number]> {
  const [ex, ey, px, py] = [s.b[0] - s.a[0], s.b[1] - s.a[1], s.a[0] - t.x, s.a[1] - t.y];
  const [a, b, c] = [ex * ex + ey * ey, ex * px + ey * py, px * px + py * py - r * r];
  const h = b * b - a * c;
  if (r <= 0 || h <= 0 || a <= 0) return [[from, to]];
  const [u, w] = [(-b - Math.sqrt(h)) / a, (-b + Math.sqrt(h)) / a];
  return ([[from, Math.min(to, u)], [Math.max(from, w), to]] as Array<[number, number]>).filter(([x, y]) => y > x);
}

export function createStage(level: QualityLevel) {
  blankCanvas();
  const quality = QUALITY_PROFILES[level];
  const shared = createSharedUniforms();
  const scene = new THREE.Scene();
  const env = new Environment({ shared, quality, renderer: { toneMappingExposure: 1 } as THREE.WebGLRenderer, scene });
  const story = new WebStory({ shared, quality });
  scene.add(...story.objects);
  const world: WorldControl = {
    applySnapshot: (s) => {
      env.timeOfDay.set(s.timeOfDay, 0);
      story.applySnapshot(s);
    },
    runEvent: (e) => {
      if (e.type === 'timeOfDay') env.timeOfDay.set(e.name, e.seconds ?? 0);
      else if (e.type !== 'audio' && e.type !== 'keyVerse') story.runEvent(e);
    },
    getFocus: (subject, out) => story.getFocus(subject, out),
    groundHeight,
  };
  const camera = new THREE.PerspectiveCamera(fieldOfView(1.6), 1.6, 0.05, 14000);
  const collision = new Collision(story.solids, story.webSolid, story);
  const orbit = new OrbitController(camera, collision);
  const cuts = { n: 0 };
  const rig = new CameraRig({ groundHeight, getFocus: world.getFocus, air: collision, onCut: () => cuts.n++ });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  let time = 0;
  /** Everything in the scene moves on; the camera has been placed before. */
  const move = (dt: number, reducedMotion = false): void => {
    time += dt;
    shared.uTime.value = time;
    const ctx: FrameContext = { dt, time, realDt: dt, camera, reducedMotion };
    story.update(ctx, env.timeOfDay.wind);
    env.timeOfDay.update(dt);
  };
  const play = (dt: number, reducedMotion = false): void => {
    director.update(dt, camera);
    move(dt, reducedMotion);
  };

  // ---- What is drawn.
  const soft = /Grass|Ground|Hills|FallingLeaf/;
  const still = new THREE.Group();
  const parents = [story.garden.object, story.backdrop.object];
  const shapesIn = (box: THREE.Box3, cell: number): Shapes => {
    still.children = parents;
    return new Shapes(still, { box, cell, skip: (_m, path) => soft.test(path) });
  };
  const near = shapesIn(new THREE.Box3(new THREE.Vector3(-70, -5, -120), new THREE.Vector3(140, 160, 120)), 4);
  const far = shapesIn(new THREE.Box3(new THREE.Vector3(-3500, -5, -4500), new THREE.Vector3(3500, 1500, 3500)), 120);
  /** The plants, the fence, the house and the trees. */
  const things = (p: P, r: number): Touch | null => {
    const n = near.near(p.x, p.y, p.z, r);
    const f = Math.hypot(p.x, p.z) > 100 ? far.near(p.x, p.y, p.z, r) : null;
    return n && f ? (n.d < f.d ? n : f) : (n ?? f);
  };
  const { segments } = story.web as unknown as { segments: Thread[] };
  const o = { x: 0, y: 0, z: 0 };
  const moved = (p: readonly number[], out: THREE.Vector3): THREE.Vector3 => {
    webOffset(motionFrom(shared), p[0], p[1], o);
    return out.set(p[0] + o.x, p[1] + o.y, p[2] + o.z);
  };
  /** The threads as they hang now, those torn or not yet spun left out. */
  const threadsNow = (): Array<THREE.Line3 & { kind: number }> => {
    const { build, damage } = story.web;
    const out: Array<THREE.Line3 & { kind: number }> = [];
    for (const s of segments) {
      if (s.t0 > build || build >= s.removeAt) continue;
      let left: Array<[number, number]> = [[0, 1]];
      if (s.kind > 0 && s.kind < 5) TEARS.forEach((t, i) => (left = left.flatMap((l) => outside(s, l, t, t.r * tearOpening(i, damage) * 0.72))));
      for (const [u, w] of left) out.push(Object.assign(new THREE.Line3(moved(along(s, u), new THREE.Vector3()), moved(along(s, w), new THREE.Vector3())), { kind: s.kind }));
    }
    return out;
  };
  const q = new THREE.Vector3();
  const v = new THREE.Vector3();
  const threads = (p: P, r: number): Touch | null => {
    if (Math.abs(p.z) > 14 + r || Math.abs(p.x) > 60 || p.y > 120) return null;
    let best = r;
    v.set(p.x, p.y, p.z);
    for (const l of threadsNow()) best = Math.min(best, l.closestPointToPoint(v, true, q).distanceTo(v));
    return best < r ? { name: 'thread', d: best } : null;
  };
  /** Whether the way from a to b goes through the web: from one side of it to the other within the frame, or through a thread outside it. */
  const throughWeb = (a: P, b: P): boolean => {
    if (Math.min(Math.abs(a.z), Math.abs(b.z)) > 14 && a.z * b.z > 0) return false;
    const n = Math.max(1, Math.min(4000, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.2)));
    const lines = threadsNow().filter((l) => l.kind === 0 || l.kind === 5);
    let was = 0;
    for (let i = 0; i <= n; i++) {
      const [x, y, z] = [a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, a.z + ((b.z - a.z) * i) / n];
      if (Math.abs(z) > 16) {
        was = 0;
        continue;
      }
      webOffset(motionFrom(shared), x, y, o);
      const [rx, ry] = [x - o.x, y - o.y];
      const torn = TEARS.some((t, k) => Math.hypot(rx - t.x, ry - t.y) < t.r * tearOpening(k, story.web.damage) * 0.72);
      const side = insideFrame(rx, ry) && !torn ? Math.sign(z - o.z) : 0;
      if (side * was < 0) return true;
      was = side;
      v.set(x, y, z);
      if (lines.some((l) => l.closestPointToPoint(v, true, q).distanceTo(v) < 0.15)) return true;
    }
    return false;
  };
  const riders = [story.female.object, story.male.object, story.fly.object, story.preyParcel.object, story.maleParcel.object, story.eggSac.object, story.young.object];
  const ball = new THREE.Sphere();
  const m4 = new THREE.Matrix4();
  /** The spiders, the fly, the parcels, the egg sac and the young. */
  const animals = (p: P, r: number, only = riders): Touch | null => {
    let best: Touch | null = null;
    v.set(p.x, p.y, p.z);
    for (const group of only) {
      if (!group.visible) continue;
      group.updateMatrixWorld(true);
      let close = false;
      group.traverseVisible((mesh) => {
        if (close || !(mesh instanceof THREE.Mesh)) return;
        mesh.geometry.computeBoundingSphere();
        for (let i = 0; i < (mesh instanceof THREE.InstancedMesh ? mesh.count : 1); i++) {
          m4.copy(mesh.matrixWorld);
          if (mesh instanceof THREE.InstancedMesh) {
            mesh.getMatrixAt(i, m4);
            m4.premultiply(mesh.matrixWorld);
          }
          if (ball.copy(mesh.geometry.boundingSphere!).applyMatrix4(m4).distanceToPoint(v) < r) {
            close = true;
            return;
          }
        }
      });
      if (!close) continue;
      const near = new Shapes(group, { box: new THREE.Box3(v.clone().subScalar(r), v.clone().addScalar(r)), cell: Math.max(0.5, r / 3) }).near(p.x, p.y, p.z, r);
      if (near && (!best || near.d < best.d)) best = near;
    }
    return best;
  };
  const between = (a: P, b: P): Touch | null => near.between(a, b) ?? (Math.max(Math.hypot(a.x, a.z), Math.hypot(b.x, b.z)) > 100 ? far.between(a, b) : null);
  return { quality, shared, scene, env, story, world, collision, camera, orbit, rig, cuts, director, move, play, drawn: { things, threads, animals, between, throughWeb, threadsNow, near, far }, time: () => time };
}
export type Stage = ReturnType<typeof createStage>;

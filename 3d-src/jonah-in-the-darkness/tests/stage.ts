/** The whole world without a renderer, put together as the App does it, so that tests can play the story and swim in it. */
import * as THREE from 'three';
import { QUALITY_PROFILES } from '../src/app/quality';
import { Collision } from '../src/controls/Collision';
import { SwimController } from '../src/controls/SwimController';
import { damp } from '../src/core/math';
import type { FreeWorld, QualityLevel, SceneId, WorldControl } from '../src/core/types';
import { CameraRig } from '../src/narrative/CameraRig';
import { CHAPTERS } from '../src/narrative/chapters';
import { Director } from '../src/narrative/Director';
import { FishBody, strokeY } from '../src/world/creatures/fishShape';
import { Whale } from '../src/world/creatures/Whale';
import { Terrain } from '../src/world/environment/Terrain';
import { Gourd } from '../src/world/objects/Gourd';
import { Ship } from '../src/world/objects/Ship';
import { Town } from '../src/world/objects/Town';
import { waveHeight } from '../src/world/ocean/waves';
import { createStoryState, evaluateStory, seaScale as seaOf } from '../src/world/story';
import { Shapes, type Touch } from './shapes';

const EVERYWHERE = new THREE.Box3(new THREE.Vector3(-4000, -400, -4000), new THREE.Vector3(4000, 400, 4000));
const ONE = new THREE.Vector3(1, 1, 1);

export function createStage(level: QualityLevel) {
  const quality = QUALITY_PROFILES[level];
  const uTime = { value: 0 };
  const terrain = new Terrain({ quality, time: uTime, daylight: { value: 0 } });
  const town = new Town({ quality, scale: { value: 600 } });
  const gourd = new Gourd();
  const ship = new Ship({ time: uTime, low: level === 'low' });
  const whale = new Whale({ quality, time: uTime, topLight: { value: new THREE.Color() } });
  const story = createStoryState();
  const fish = new FishBody();
  const collision = new Collision({ ground: (x, z) => terrain.heightAt(x, z), standing: [...terrain.solids, ...town.solids], gourd: gourd.solids, ship, fish });
  const camera = new THREE.PerspectiveCamera(68, 1.6, 0.1, 12000);
  let scene: SceneId = 'free-night';
  let time = 0;
  let freeTime = 0;
  let pace = 1;
  let free = false;
  let seaScale = 0.5;
  /** How dark the screen is (0..1), as the App fades it. */
  let fade = 0;
  let fadeTarget = 0;
  let fadeSpeed = 1;
  const setScene = (s: SceneId): void => {
    scene = s;
    evaluateStory(s, 0, time, story);
    seaScale = story.sea;
    collision.place(story);
  };
  const evaluate = (ahead = 0): void => {
    evaluateStory(scene, (free ? freeTime : director.state.time) + ahead, time + ahead, story);
    story.sea = seaScale;
    collision.place(story);
  };
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const world: WorldControl = {
    applySnapshot: (s) => {
      setScene(s.scene);
      fade = 1;
      fadeTarget = 0;
      fadeSpeed = 1 / 1.3;
    },
    runEvent: (ev) => {
      if (ev.type !== 'fade') return;
      fadeTarget = ev.to;
      fadeSpeed = 1 / Math.max(0.05, ev.seconds);
    },
    getFocus: (subject, out) => {
      const p = subject === 'ship' ? story.ship.pos : subject === 'whale' ? story.whale.pos : story.light.pos;
      return out.set(p.x, p.y + (subject === 'ship' ? 2 : 0), p.z);
    },
    getFrame: (frame, out) => {
      if (frame === 'world') return out.identity();
      const o = frame === 'whale' ? { ...story.whale, roll: 0 } : story.ship;
      return out.compose(v.set(o.pos.x, o.pos.y, o.pos.z), q.setFromEuler(e.set(-o.pitch, o.yaw, o.roll, 'YXZ')), ONE);
    },
    clampCamera: (p) => {
      const g = terrain.heightAt(p.x, p.z);
      if (p.y < g + 0.6) p.y = g + 0.6;
      if (g < -0.5) {
        const h = waveHeight(p.x, p.z, time, seaScale);
        if (Math.abs(p.y - h) < 0.4) p.y = h + (p.y >= h ? 0.4 : -0.4);
      }
      return p;
    },
  };
  const rig = new CameraRig({ getFocus: world.getFocus, getFrame: world.getFrame, clampCamera: world.clampCamera, air: collision, foresee: evaluate });
  const director = new Director({ chapters: CHAPTERS, world, rig });
  const swim = new SwimController(camera, collision);

  const pose = (): void => {
    ship.setPose(story, time, false);
    whale.setPose(story);
    gourd.setGrowth(story.gourd);
  };
  const advance = (dt: number): void => {
    seaScale += (seaOf(scene) - seaScale) * damp(0.8, dt);
    evaluate();
  };
  /** The story goes on. */
  const play = (dt: number): void => {
    time += dt;
    free = false;
    advance(dt);
    director.update(dt, camera);
    pose();
    fade = fade < fadeTarget ? Math.min(fadeTarget, fade + dt * fadeSpeed) : Math.max(fadeTarget, fade - dt * fadeSpeed);
  };
  const setFreeWorld = (w: FreeWorld): void => {
    setScene(w === 'night' ? 'free-night' : 'free-dawn');
    freeTime = 0;
    free = true;
    swim.setWorld(story, time);
    pose();
  };
  /** The visitor moves. */
  const explore = (dt: number, input: Parameters<SwimController['update']>[1]): void => {
    time += dt;
    free = true;
    pace += ((swim.aheadOfFish ? 0 : 1) - pace) * damp(1.5, dt);
    freeTime += dt * pace;
    advance(dt);
    swim.setWorld(story, time);
    swim.update(dt, input);
    pose();
  };

  // --------------------------------------------------------------- what is drawn
  const drawn = createDrawn({ terrain, town, gourd, ship, whale, story });
  pose();
  return { quality, collision, fish, terrain, town, gourd, ship, whale, story, camera, world, rig, director, swim, play, explore, setFreeWorld, drawn, time: () => time, fade: () => fade, freeTime: () => freeTime };
}
export type Stage = ReturnType<typeof createStage>;

/** What is drawn: the things that stay in their place, and the ship and the fish each in its own frame. */
function createDrawn(o: { terrain: Terrain; town: Town; gourd: Gourd; ship: Ship; whale: Whale; story: ReturnType<typeof createStoryState> }) {
  const place = (root: THREE.Object3D, skip?: (path: string) => boolean): Shapes => new Shapes(root, { box: EVERYWHERE, cell: 2, skip: (_, path) => skip?.(path) ?? false });
  const things = new THREE.Group();
  things.add(o.town.object);
  const rocks = o.terrain.object.getObjectByName('Rocks')!;
  const standing = [place(things), place(rocks)];
  o.gourd.setGrowth(1);
  const gourd = place(o.gourd.object);

  const still = o.ship.object.clone();
  still.position.set(0, 0, 0);
  still.quaternion.identity();
  still.visible = true;
  const timber = new Shapes(still, { box: EVERYWHERE, cell: 1, skip: (_, path) => !/Hull|Deck|Timbers|Cargo|LadenShip$/.test(path) });
  const ropes = (o.ship.object.getObjectByName('Rigging') as THREE.LineSegments).geometry.attributes.position;
  // The sail as the wind fills it now: the copy shares its shape.
  const sail = still.getObjectByName('Sail') as THREE.Mesh;
  const alive = (box: THREE.Box3): Shapes => new Shapes(sail, { box, cell: 1 });

  // The fish as its shader bends it, in slices along its length, so that only those near a point need to be bent and looked at.
  const slices: Array<{ mesh: THREE.Mesh; y: Float32Array; s: Float32Array; at: number }> = [];
  for (const name of ['FishBody', 'TheDarknessWithin']) {
    const { position, aS } = (o.whale.object.getObjectByName(name) as THREE.Mesh).geometry.attributes;
    const parts = new Map<string, number[]>();
    for (let i = 0; i < position.count; i += 3) {
      const key = `${Math.floor(position.getZ(i) / 2)},${Math.sign(position.getX(i))}`;
      parts.set(key, [...(parts.get(key) ?? []), i, i + 1, i + 2]);
    }
    for (const list of parts.values()) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((i) => [position.getX(i), position.getY(i), position.getZ(i)]), 3));
      geo.computeBoundingSphere();
      // The stroke lifts it by up to a metre.
      const ball = geo.boundingSphere!;
      ball.radius += 1.1;
      geo.computeBoundingSphere = () => undefined;
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial());
      mesh.name = name;
      slices.push({ mesh, y: Float32Array.from(list, (i) => position.getY(i)), s: Float32Array.from(list, (i) => aS.getX(i)), at: NaN });
    }
  }
  const fish = (box: THREE.Box3): Shapes => {
    const w = o.story.whale;
    const near = new THREE.Group();
    for (const part of slices) {
      const { center, radius } = part.mesh.geometry.boundingSphere!;
      if (box.distanceToPoint(center) > radius) continue;
      near.add(part.mesh);
      if (part.at === w.phase) continue;
      part.at = w.phase;
      const to = part.mesh.geometry.attributes.position;
      for (let i = 0; i < to.count; i++) to.setY(i, part.y[i] + strokeY(part.s[i], w.phase, w.stroke));
    }
    return new Shapes(near, { box, cell: 1 });
  };
  const box = new THREE.Box3();
  const round = (p: THREE.Vector3, r: number, also = p): THREE.Box3 => box.setFromPoints([p, also]).expandByScalar(r);
  const byShip = (l: THREE.Vector3, r: number): boolean => o.ship.object.visible && Math.abs(l.x) < 7 + r && Math.abs(l.z) < 12.5 + r && l.y > -5 - r && l.y < 15 + r;
  const bySail = (l: THREE.Vector3, r: number): boolean => byShip(l, r) && Math.abs(l.z - 2.5) < 1.5 + r && l.y > 4 - r;
  const byFish = (l: THREE.Vector3, r: number): boolean => o.whale.object.visible && Math.abs(l.x) < 6.5 + r && Math.abs(l.y) < 5 + r && Math.abs(l.z) < 18 + r;

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const seg = new THREE.Line3();
  const inShip = (p: THREE.Vector3, out = new THREE.Vector3()): THREE.Vector3 => o.ship.object.worldToLocal(out.copy(p));
  const inFish = (p: THREE.Vector3, out = new THREE.Vector3()): THREE.Vector3 => o.whale.object.worldToLocal(out.copy(p));
  /** The nearest rope in the ship's frame. */
  const rope = (p: THREE.Vector3): number => {
    let best = Infinity;
    for (let i = 0; i < ropes.count; i += 2) {
      seg.set(a.fromBufferAttribute(ropes, i), b.fromBufferAttribute(ropes, i + 1));
      best = Math.min(best, seg.closestPointToPoint(p, true, new THREE.Vector3()).distanceTo(p));
    }
    return best;
  };

  /** What is drawn within `r` of a point of the world. */
  const near = (p: THREE.Vector3, r: number): Touch | null => {
    const found: Touch[] = [];
    const add = (t: Touch | null): void => void (t && found.push(t));
    for (const s of standing) add(s.near(p.x, p.y, p.z, r));
    if (o.gourd.object.visible) add(gourd.near(p.x, p.y, p.z, r));
    const l = inShip(p);
    if (byShip(l, r)) {
      add(timber.near(l.x, l.y, l.z, r));
      if (bySail(l, r)) add(alive(round(l, r)).near(l.x, l.y, l.z, r));
      const d = rope(l);
      if (d < r) add({ name: 'Rigging', d });
    }
    if (byFish(inFish(p, l), r)) add(fish(round(l, r)).near(l.x, l.y, l.z, r));
    return found.sort((x, y) => x.d - y.d)[0] ?? null;
  };

  /** Follows a point from one moment to the next, also in the frames of the ship and of the fish, which move on. */
  const follow = (start: THREE.Vector3) => {
    const last = start.clone();
    const lastShip = inShip(start);
    const lastFish = inFish(start);
    return (p: THREE.Vector3, look = true): Touch | null => {
      let t: Touch | null = null;
      if (look) {
        for (const s of standing) t ??= s.between(last, p);
        if (o.gourd.object.visible) t ??= gourd.between(last, p);
        const l = inShip(p);
        if (byShip(l, 1)) t ??= timber.between(lastShip, l) ?? (bySail(l, 1) ? alive(round(l, 0.1, lastShip)).between(lastShip, l) : null);
        if (byFish(inFish(p, l), 1)) t ??= fish(round(l, 0.1, lastFish)).between(lastFish, l);
      }
      last.copy(p);
      inShip(p, lastShip);
      inFish(p, lastFish);
      return t;
    };
  };
  return { standing, gourd, timber, near, follow, inShip, inFish };
}

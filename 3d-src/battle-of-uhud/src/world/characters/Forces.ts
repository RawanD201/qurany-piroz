import * as THREE from 'three';
import { type Blocked, cleared } from '../../controls/solid/detour';
import { type Body, type Shape, Throng, apart, body, thinned } from '../../controls/solid/throng';
import type {
  ArchersFormation,
  BelieversFormation,
  CavalryFormation,
  FrameContext,
  QualityProfile,
  QurayshFormation,
  WithdrawFormation,
} from '../../core/types';
import {
  CAVALRY_ROUTE,
  DEPART_ROUTE,
  FACING,
  HAMRA_ROAD,
  HILL,
  LOCATIONS,
  MARCH_ROUTE,
  U_SHAWT,
  type XZ,
  closestOnPolyline,
  columnSlot,
  gatheredSlots,
  gorgeSlots,
  headingFor,
  hillSlots,
  pointOnPolyline,
  rankSlots,
  scatterSlots,
  subPath,
} from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { Banner } from './Banner';
import { type Agent, Crowd } from './Crowd';
import {
  BELIEVER_ROBES,
  HORSE_COATS,
  HORSE_HIP,
  QURAYSH_ROBES,
  animalGeometry,
  animalMaterial,
  figureGeometry,
  figureMaterial,
  spearGeometry,
} from './figures';

/**
 * Numbers given in the reports, used only to keep the proportions between the
 * groups. One silhouette stands for `menPerFigure` people (quality setting).
 *  - About 1,000 set out from Medina; about a third (some 300) turned back
 *    (Ibn Kathir on 3:121–122, citing the reports), leaving about 700.
 *  - Fifty archers (Sahih al-Bukhari 3039).
 *  - About 3,000 Quraysh (Ibn Kathir on 3:121).
 *  - The number of Quraysh horsemen is shown as representative only.
 */
export const REPORTED = { believers: 700, archers: 50, withdrawers: 300, quraysh: 3000, horsemen: 200, hamra: 70 } as const;

const FACE_QURAYSH = headingFor(FACING[0], FACING[1]);
const FACE_BELIEVERS = headingFor(-FACING[0], -FACING[1]);
/** March speed (m/s) shared by the whole column so it stays together. */
const MARCH_SPEED = 1.45;
/** Where the head of the column is when the march is shown (just beyond al-Shawt). */
const MARCH_HEAD_U = U_SHAWT + 150;

/** A horse and its rider, from the tail to the nose; people make room for them rather than they for people. */
const HORSE: Shape = [[-0.62, 0.38], [0.05, 0.4], [0.7, 0.34], [1.3, 0.28]];
/** Those who ride or walk away have faded from sight before they have come this far (m). */
const LEAVING = 420;
/** Room around the places of people and of horsemen (m). */
const ROOM = 0.36;
const HORSE_ROOM = 1.3;
/** The middle of a horse with its neck lies this far ahead of its rider. */
const HORSE_AHEAD = 0.3;

export interface ForcesOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  ground: (x: number, z: number) => number;
  /** Whether somebody of that radius would stand in a tent, a tree, a rock or an animal. */
  walls?: Blocked;
}

/**
 * The believers, those who turned back, the archers, the Quraysh and their
 * horsemen as faceless silhouettes. Each formation is staged to follow the
 * reports in outline only; positions, timings and paths are reconstruction.
 * Nobody is shown striking anyone; there are no weapons in use, no injuries
 * and no bodies.
 */
export class Forces {
  readonly object = new THREE.Group();
  readonly believers: Crowd;
  readonly withdrawers: Crowd;
  readonly archers: Crowd;
  readonly quraysh: Crowd;
  readonly cavalry: Crowd;
  readonly pickables: THREE.Object3D[] = [];
  private readonly banners: Array<{ banner: Banner; crowd: Crowd }> = [];
  private readonly materials: THREE.Material[] = [];
  private readonly ground: (x: number, z: number) => number;
  private believersF: BelieversFormation = 'hidden';
  private archersF: ArchersFormation = 'hidden';
  private qurayshF: QurayshFormation = 'hidden';
  private cavalryF: CavalryFormation = 'hidden';
  private withdrawersF: WithdrawFormation = 'hidden';
  /** Everyone on the field: nobody walks through anybody, nor through what stands there. */
  readonly throng: Throng;
  private readonly walls: Blocked;
  private readonly ways = new Map<string, XZ[]>();
  /** The visitor, or a camera of the story near the ground: people go round it. */
  private readonly visitor: Body = body([[0, 0.35]], 0);
  private visitorHere = false;
  /** Number of believers walking in the Hamraʾ al-Asad column. */
  readonly hamraCount: number;

  constructor(opts: ForcesOptions) {
    this.object.name = 'Forces';
    this.ground = opts.ground;
    this.walls = opts.walls ?? (() => false);
    this.throng = new Throng(this.walls);
    const n = opts.quality.menPerFigure;
    const count = (men: number) => Math.max(1, Math.round(men / n));
    const lowDetail = opts.quality.level === 'low' ? 'low' : 'high';
    const footMat = figureMaterial(opts.shared, 'Figures');
    const horseMat = animalMaterial(opts.shared, 'Horsemen', HORSE_HIP);
    this.materials.push(footMat, horseMat);
    const foot = (name: string, men: number, colors: THREE.Color[], hotspot: string, seed: number, spearRatio: number) =>
      new Crowd({
        name,
        count: count(men),
        geometry: figureGeometry(lowDetail),
        material: footMat,
        colors,
        ground: opts.ground,
        hotspot,
        spearRatio,
        spearGeometry: spearRatio > 0 ? spearGeometry() : undefined,
        seed,
        castShadow: opts.quality.level !== 'low',
        throng: this.throng,
      });
    this.believers = foot('Believers', REPORTED.believers - REPORTED.archers, BELIEVER_ROBES, 'believers', 11, 0.3);
    this.withdrawers = foot('Withdrawers', REPORTED.withdrawers, BELIEVER_ROBES, 'withdrawers', 12, 0.2);
    this.archers = foot('Archers', REPORTED.archers, BELIEVER_ROBES, 'archers', 13, 0);
    this.quraysh = foot('Quraysh', REPORTED.quraysh - REPORTED.horsemen, QURAYSH_ROBES, 'quraysh', 14, 0.3);
    this.cavalry = new Crowd({
      name: 'Horsemen',
      count: count(REPORTED.horsemen),
      geometry: animalGeometry('rider'),
      material: horseMat,
      colors: HORSE_COATS,
      ground: opts.ground,
      hotspot: 'cavalry',
      gait: { perMetre: 0.9, base: 2.5 },
      turnRate: 2.5,
      seed: 15,
      castShadow: opts.quality.level !== 'low',
      throng: this.throng,
      shape: HORSE,
      yields: 0.2,
    });
    this.hamraCount = Math.min(this.believers.count, count(REPORTED.hamra));
    for (const c of [this.believers, this.withdrawers, this.archers, this.quraysh, this.cavalry]) {
      this.object.add(c.object);
      this.pickables.push(c.mesh);
    }
    const bannerB = new Banner(opts.shared, 0xd8d0bc, 'BelieversStandard');
    const bannerQ = new Banner(opts.shared, 0x5a1e18, 'QurayshStandard');
    this.banners.push({ banner: bannerB, crowd: this.believers }, { banner: bannerQ, crowd: this.quraysh });
    this.object.add(bannerB.object, bannerQ.object);
  }

  // ------------------------------------------------------------------ helpers

  /** Swaps slot 0 to the front centre of a rank (the standard-bearer). */
  private frontCentre(slots: XZ[], cx: number, cz: number, facing: XZ): XZ[] {
    let best = 0;
    let bestScore = -Infinity;
    slots.forEach(([x, z], i) => {
      const f = (x - cx) * facing[0] + (z - cz) * facing[1];
      const l = Math.abs((x - cx) * facing[1] - (z - cz) * facing[0]);
      const score = f - l * 0.4;
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    });
    const out = slots.slice();
    [out[0], out[best]] = [out[best], out[0]];
    return out;
  }

  private get crowds(): Crowd[] {
    return [this.believers, this.withdrawers, this.archers, this.quraysh, this.cavalry];
  }

  /** The same places, only that nobody of the group would stand in anything, or in anybody else of it. */
  private roomy(slots: XZ[], c: Crowd): XZ[] {
    const room = c === this.cavalry ? HORSE_ROOM + HORSE_AHEAD : ROOM;
    return apart(slots.map(([x, z]) => ({ x, z })), room, this.walls).map(({ x, z }): XZ => [x, z]);
  }

  /** A long way, led around whatever stands there; several walk each of them side by side. */
  private way(key: string, plain: () => XZ[], room = ROOM + 0.15): XZ[] {
    let way = this.ways.get(key);
    if (!way) {
      const line = plain();
      const round = cleared(line, this.walls, room, { cell: 0.7, pad: 10 }) ?? line;
      way = thinned(round, this.walls, room, 9).map(([x, z]): XZ => [x, z]);
      this.ways.set(key, way);
    }
    return way;
  }

  /** Those who have just been set down find a free place, beside everyone who is there already. */
  private settle(): void {
    if (!this.crowds.some((c) => c.agents.some((a) => a.fresh && a.visible))) return;
    const all = this.crowds.flatMap((c) => {
      const ahead = c === this.cavalry ? HORSE_AHEAD : 0;
      return c.agents.filter((a) => a.visible).map((a) => ({ a, ahead, x: a.x - Math.sin(a.heading) * ahead, z: a.z - Math.cos(a.heading) * ahead, r: ahead ? HORSE_ROOM : ROOM }));
    });
    const order = (p: (typeof all)[number]): number => (p.a.fresh ? 2 : 0) + (p.ahead ? 0 : 1);
    all.sort((p, q) => order(p) - order(q));
    for (const { a, ahead, x, z } of apart(all, ROOM, this.walls)) {
      if (!a.fresh) continue;
      a.fresh = false;
      a.x = x + Math.sin(a.heading) * ahead;
      a.z = z + Math.cos(a.heading) * ahead;
      if (!a.path.length) {
        a.homeX = a.x;
        a.homeZ = a.z;
      }
    }
    for (const c of this.crowds) c.locate();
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

  /** Column position along the march route for agent `index` of the whole column. */
  private columnPath(index: number): { start: XZ; path: XZ[] } {
    const { back, lateral } = columnSlot(index);
    const u = MARCH_HEAD_U - back;
    const path = subPath(MARCH_ROUTE, u, MARCH_ROUTE.length - 4, lateral, 6);
    return { start: path[0], path: path.slice(1) };
  }

  private march(c: Crowd, offset: number, active: (i: number) => boolean = () => true): void {
    c.agents.forEach((a, i) => {
      if (!active(i)) {
        c.hide(a);
        return;
      }
      const { start, path } = this.columnPath(offset + i);
      const p0 = pointOnPolyline(MARCH_ROUTE, MARCH_HEAD_U);
      c.place(a, start[0], start[1], headingFor(p0.tx, p0.tz));
      a.path = path;
      a.seg = 0;
      a.speed = MARCH_SPEED;
      a.face = null;
      a.wander = 0;
    });
  }

  /** Moves every visible agent to its slot (or places it there if hidden or `instant`). */
  private toSlots(c: Crowd, places: XZ[], face: number | ((i: number) => number), instant: boolean, speed: [number, number], stagger: number): void {
    const slots = this.roomy(places, c);
    c.agents.forEach((a, i) => {
      const slot = slots[i % slots.length];
      const f = typeof face === 'number' ? face : face(i);
      a.face = f;
      a.wander = 0;
      if (instant || !a.visible) {
        c.place(a, slot[0], slot[1], f);
      } else {
        c.send(a, [slot], speed[0] + c.rng() * (speed[1] - speed[0]), c.rng() * stagger);
      }
    });
  }

  // ------------------------------------------------------------------ formations

  setBelievers(f: BelieversFormation, instant = false): void {
    this.believersF = f;
    const c = this.believers;
    const n = c.count;
    switch (f) {
      case 'hidden':
        c.hideAll();
        break;
      case 'march':
        this.march(c, 0);
        break;
      case 'deployed': {
        const b = LOCATIONS.believers;
        const slots = this.frontCentre(rankSlots(n, b.x, b.z, 170, 16, 101), b.x, b.z, FACING);
        this.toSlots(c, slots, FACE_QURAYSH, instant, [1.6, 2.2], 3);
        break;
      }
      case 'advance': {
        const p = LOCATIONS.advance;
        const slots = this.frontCentre(rankSlots(n, p.x, p.z, 185, 24, 102), p.x, p.z, FACING);
        this.toSlots(c, slots, FACE_QURAYSH, instant, [1.9, 2.6], 2.5);
        break;
      }
      case 'disorder': {
        const slots = scatterSlots(n, -150, -175, 175, 105, 103, 1.6);
        this.toSlots(c, slots, (i) => (i * 2.399) % (Math.PI * 2), instant, [2.2, 3.4], 4);
        c.agents.forEach((a) => (a.wander = 5));
        break;
      }
      case 'gorge': {
        const slots = gorgeSlots(n);
        const face = (i: number) => headingFor(-150 - slots[i % slots.length][0], -80 - slots[i % slots.length][1]);
        this.toSlots(c, slots, face, instant, [1.6, 2.6], 6);
        break;
      }
      case 'gathered': {
        const slots = gatheredSlots(n);
        const m = LOCATIONS.martyrs;
        this.toSlots(c, slots, (i) => headingFor(m.x - slots[i % slots.length][0], m.z - slots[i % slots.length][1]), instant, [1.1, 1.4], 3);
        break;
      }
      case 'hamra': {
        const head = 140;
        c.agents.forEach((a, i) => {
          if (i >= this.hamraCount) {
            c.hide(a);
            return;
          }
          const { back, lateral } = columnSlot(i, 2, 2.2, 1.2);
          const u = head - back;
          const path = subPath(HAMRA_ROAD, u, HAMRA_ROAD.length, lateral, 8);
          const p0 = pointOnPolyline(HAMRA_ROAD, u);
          c.place(a, path[0][0], path[0][1], headingFor(p0.tx, p0.tz));
          a.path = path.slice(1);
          a.seg = 0;
          a.speed = 1.5;
          a.face = null;
          a.wander = 0;
        });
        break;
      }
    }
  }

  setWithdrawers(f: WithdrawFormation): void {
    this.withdrawersF = f;
    const c = this.withdrawers;
    switch (f) {
      case 'hidden':
        c.hideAll();
        break;
      case 'march':
        this.march(c, this.believers.count + this.archers.count);
        break;
      case 'turnBack':
        c.agents.forEach((a) => {
          if (!a.visible) return;
          const u = closestOnPolyline(MARCH_ROUTE, a.x, a.z).u;
          const lateral = (c.rng() - 0.5) * 3;
          const path = subPath(MARCH_ROUTE, u, Math.max(0, u - 600), lateral, 8);
          c.send(a, path, 1.3 + c.rng() * 0.2, 1 + c.rng() * 5);
          a.face = null;
          a.life = 70 + c.rng() * 30;
        });
        break;
    }
  }

  setArchers(f: ArchersFormation, instant = false): void {
    this.archersF = f;
    const c = this.archers;
    const n = c.count;
    const onHill = this.roomy(hillSlots(n), c);
    const remain = Math.max(1, Math.round(n * 0.2));
    switch (f) {
      case 'hidden':
        c.hideAll();
        break;
      case 'march':
        this.march(c, this.believers.count);
        break;
      case 'atFoot': {
        const slots = scatterSlots(n, HILL.x - 8, HILL.z - 52, 16, 9, 201, 1.1);
        this.toSlots(c, slots, headingFor(HILL.x - slots[0][0], HILL.z - slots[0][1]), true, [1.4, 1.6], 0);
        break;
      }
      case 'onHill':
        this.toSlots(c, onHill, FACE_QURAYSH, instant, [1.0, 1.3], 4);
        break;
      case 'descend': {
        // Most leave the hill; a few stay at their posts (Sahih al-Bukhari 3039).
        const away = this.roomy(scatterSlots(n - remain, -420, 70, 95, 60, 202, 1.4), c);
        c.agents.forEach((a, i) => {
          const keep = i % Math.ceil(n / remain) === 0;
          if (keep) {
            a.face = FACE_QURAYSH;
            if (instant || !a.visible) c.place(a, onHill[i][0], onHill[i][1], FACE_QURAYSH);
            return;
          }
          const t = away[i % away.length];
          a.face = FACE_BELIEVERS;
          a.wander = 0;
          if (instant || !a.visible) c.place(a, t[0], t[1], FACE_BELIEVERS);
          else c.send(a, [...this.roomy([[a.x - 10 + c.rng() * 6, a.z + 28 + c.rng() * 10]], c), t], 2.2 + c.rng() * 0.8, 1 + c.rng() * 6);
        });
        break;
      }
      case 'scattered': {
        // The hill is left empty; those who had gone down are caught up in the confusion.
        const slots = this.roomy(scatterSlots(n, -230, -60, 150, 90, 203, 1.6), c);
        c.agents.forEach((a, i) => {
          const keep = i % Math.ceil(n / remain) === 0;
          if (keep) {
            c.hide(a, instant);
            return;
          }
          const t = slots[i];
          a.face = (i * 2.399) % (Math.PI * 2);
          if (instant || !a.visible) c.place(a, t[0], t[1], a.face);
          else c.send(a, [t], 2.4 + c.rng(), c.rng() * 3);
        });
        break;
      }
    }
  }

  setQuraysh(f: QurayshFormation, instant = false): void {
    this.qurayshF = f;
    const c = this.quraysh;
    const n = c.count;
    switch (f) {
      case 'hidden':
        c.hideAll();
        break;
      case 'camp': {
        const p = LOCATIONS.qurayshCamp;
        const slots = scatterSlots(n, p.x, p.z, 175, 120, 301, 1.5);
        this.toSlots(c, slots, (i) => (i * 1.7) % (Math.PI * 2), true, [1, 1.2], 0);
        c.agents.forEach((a) => (a.wander = 3));
        break;
      }
      case 'deployed': {
        const p = LOCATIONS.qurayshLine;
        const back: XZ = [-FACING[0], -FACING[1]];
        const slots = this.frontCentre(rankSlots(n, p.x, p.z, 380, 34, 302), p.x, p.z, back);
        this.toSlots(c, slots, FACE_BELIEVERS, instant, [1.4, 1.8], 3);
        break;
      }
      case 'fallBack': {
        const slots = scatterSlots(n, -700, 190, 230, 140, 303, 1.6);
        this.toSlots(c, slots, (i) => FACE_BELIEVERS + Math.sin(i) * 0.8, instant, [2.2, 3.4], 3);
        break;
      }
      case 'regroup': {
        const slots = scatterSlots(n, -300, -95, 210, 120, 304, 1.5);
        this.toSlots(c, slots, FACE_BELIEVERS, instant, [2.0, 3.0], 5);
        break;
      }
      case 'depart':
        c.agents.forEach((a) => {
          if (!a.visible) return;
          const lateral = Math.round((c.rng() - 0.5) * 8 * 1.4) / 1.4;
          const start = DEPART_ROUTE.pts[0];
          const path: XZ[] = [[start[0] + lateral, start[1] + c.rng() * 20], ...this.way(`depart ${lateral}`, () => subPath(DEPART_ROUTE, 0, LEAVING, lateral, 20))];
          c.send(a, path, 1.3 + c.rng() * 0.3, c.rng() * 12);
          a.face = null;
          a.life = 80 + c.rng() * 40;
        });
        break;
    }
  }

  setCavalry(f: CavalryFormation, instant = false): void {
    this.cavalryF = f;
    const c = this.cavalry;
    const n = c.count;
    switch (f) {
      case 'hidden':
        c.hideAll();
        break;
      case 'camp': {
        const p = LOCATIONS.qurayshCamp;
        const slots = scatterSlots(n, p.x - 120, p.z + 70, 50, 30, 401, 3);
        this.toSlots(c, slots, (i) => (i * 0.9) % (Math.PI * 2), true, [1, 1], 0);
        break;
      }
      case 'wing': {
        const [sx, sz] = CAVALRY_ROUTE.pts[0];
        const slots = scatterSlots(n, sx - 14, sz + 6, 26, 16, 402, 2.8);
        this.toSlots(c, slots, FACE_BELIEVERS, instant, [2.5, 3], 2);
        break;
      }
      case 'sweep':
        c.agents.forEach((a, i) => {
          const lateral = ((i % 4) - 1.5) * 3.2;
          const path = this.way(`sweep ${lateral}`, () => subPath(CAVALRY_ROUTE, 0, CAVALRY_ROUTE.length, lateral, 10), 0.8);
          if (!a.visible || instant) c.place(a, path[0][0], path[0][1], FACE_BELIEVERS);
          c.send(a, path, 7.5 + c.rng() * 1.5, Math.floor(i / 4) * 0.6 + c.rng() * 0.4);
          a.face = null;
        });
        break;
      case 'field': {
        const slots = scatterSlots(n, -110, -236, 70, 34, 403, 3);
        this.toSlots(c, slots, (i) => FACE_QURAYSH + Math.sin(i * 3.1) * 1.2, instant, [3, 5], 2);
        c.agents.forEach((a) => (a.wander = 8));
        break;
      }
      case 'depart':
        c.agents.forEach((a) => {
          if (!a.visible) return;
          const lateral = Math.round((c.rng() - 0.5) * 6);
          const path: XZ[] = [[-600 + lateral, 220], ...this.way(`ride ${lateral}`, () => subPath(DEPART_ROUTE, 0, LEAVING, lateral, 20), 0.8)];
          c.send(a, path, 2.8 + c.rng() * 0.8, c.rng() * 6);
          a.face = null;
          a.wander = 0;
          a.life = 70 + c.rng() * 20;
        });
        break;
    }
  }

  get formations(): {
    believers: BelieversFormation;
    withdrawers: WithdrawFormation;
    archers: ArchersFormation;
    quraysh: QurayshFormation;
    cavalry: CavalryFormation;
  } {
    return { believers: this.believersF, withdrawers: this.withdrawersF, archers: this.archersF, quraysh: this.qurayshF, cavalry: this.cavalryF };
  }

  // ------------------------------------------------------------------ frame

  update(ctx: FrameContext): void {
    this.settle();
    const { throng } = this;
    throng.begin();
    if (this.visitorHere) {
      this.visitor.awake = true;
      throng.add(this.visitor);
    }
    for (const c of this.crowds) c.enter();
    if (ctx.dt > 0) for (const c of this.crowds) c.steps(ctx.dt);
    throng.part();
    for (const c of this.crowds) c.finish();
    for (const { banner, crowd } of this.banners) {
      const a: Agent = crowd.agents[0];
      banner.set(a.visible, a.x, this.ground(a.x, a.z), a.z, a.heading, a.fade * a.size);
    }
  }

  /** Centre of a group (for the camera); falls back to a fixed place when the group is hidden. */
  focus(c: Crowd, out: THREE.Vector3, fallback: { x: number; z: number }): THREE.Vector3 {
    // A camera may ask right after everyone has been set down elsewhere.
    this.settle();
    if (c.visibleCount > 0) return out.copy(c.centroid);
    return out.set(fallback.x, this.ground(fallback.x, fallback.z), fallback.z);
  }

  dispose(): void {
    for (const c of [this.believers, this.withdrawers, this.archers, this.quraysh, this.cavalry]) c.dispose();
    for (const { banner } of this.banners) banner.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}

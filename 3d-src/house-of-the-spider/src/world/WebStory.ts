import * as THREE from 'three';
import { clamp01, smooth01 } from '../core/math';
import type {
  AudioCue,
  FemaleState,
  FollowSubject,
  FrameContext,
  MaleState,
  PreyState,
  QualityProfile,
  StorySnapshot,
  TimelineEvent,
  YoungState,
} from '../core/types';
import { Fly } from './characters/Fly';
import { Spider } from './characters/Spider';
import { Spiderlings } from './characters/Spiderlings';
import { Backdrop } from './environment/Backdrop';
import { Garden, LEAF_TEARS_SECONDS } from './environment/Garden';
import { Rain } from './effects/Rain';
import { HUB, LOCATIONS, POST_FACE_X, RETREAT, RETREAT_MOUTH, TEARS } from './layout';
import { EggSac, SilkParcel } from './props/Silk';
import type { SharedUniforms } from './sharedUniforms';
import type { Solid } from './solids';
import { OrbWeb } from './web/OrbWeb';
import { WebSolid } from './web/webSolid';

/** Seconds she takes to wrap a fly, and the male. */
export const WRAP_PREY_SECONDS = 11;
export const WRAP_MALE_SECONDS = 9;
/** Seconds over which the mother fades once the young cover her (symbolic). */
export const MOTHER_FADE_SECONDS = 15;

const HEAD_DOWN = -Math.PI / 2;
/** How near her middle comes to the post when she ties a thread to it: as far as her body reaches. */
const AT_POST = POST_FACE_X + 1.2;

interface Tween {
  value: number;
  to: number;
  rate: number;
}

const v3 = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export interface WebStoryOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
}

/**
 * The actors of the experience and what each story state means for them: the
 * web being spun and torn, the female and the male, the fly, the silk parcels,
 * the egg sac and the young, the weather, and the lit windows of the home.
 * The App applies snapshots and timeline events; this class turns them into
 * positions, paths and animations each frame.
 */
export class WebStory {
  readonly web: OrbWeb;
  readonly female: Spider;
  readonly male: Spider;
  readonly fly: Fly;
  readonly preyParcel: SilkParcel;
  readonly maleParcel: SilkParcel;
  readonly eggSac: EggSac;
  readonly young: Spiderlings;
  readonly garden: Garden;
  readonly backdrop: Backdrop;
  readonly rain: Rain;
  readonly objects: THREE.Object3D[];
  /** The web as something no camera passes through. */
  readonly webSolid: WebSolid;
  /** Sound cues the story asks for (the App plays them). */
  onCue: ((cue: AudioCue) => void) | null = null;

  private femaleState: FemaleState = 'hub';
  private maleState: MaleState = 'hidden';
  private preyState: PreyState = 'none';
  private youngState: YoungState = 'hidden';
  private readonly build: Tween = { value: 1, to: 1, rate: 0 };
  private readonly damage: Tween = { value: 0, to: 0, rate: 0 };
  private readonly dew: Tween = { value: 0, to: 0, rate: 0 };
  private readonly rainT: Tween = { value: 0, to: 0, rate: 0 };
  private gust: { strength: number; t: number; dur: number } | null = null;
  private pluckSlot = 0;
  private pluckTimer = 0;
  private stateTime = 0;
  private femaleArrived = false;
  private readonly tmp = new THREE.Vector3();
  private readonly preyPoint: THREE.Vector3;
  private readonly matePoint: THREE.Vector3;

  constructor(private readonly opts: WebStoryOptions) {
    const { shared, quality } = opts;
    const shadows = quality.shadows;
    this.web = new OrbWeb({ shared, quality });
    this.webSolid = new WebSolid(shared, this.web);
    this.female = new Spider({ male: false, shared, hotspot: 'female', shadows });
    this.male = new Spider({ male: true, shared, hotspot: 'male', shadows });
    this.fly = new Fly(shared, shadows);
    this.preyParcel = new SilkParcel(shared, 'prey', [0.42, 0.55, 0.36], shadows);
    this.maleParcel = new SilkParcel(shared, 'male', [0.3, 0.62, 0.26], shadows);
    const sac = LOCATIONS.eggSac;
    this.eggSac = new EggSac(sac, shadows);
    this.young = new Spiderlings({
      shared,
      count: 90 * quality.particleScale,
      sac: new THREE.Vector3(sac.x, sac.y, sac.z),
      motherPoint: (seed, out) => (this.female.visible && this.female.fade < 0.97 ? this.female.bodyPoint(seed, out) : null),
      offMother: (p) => {
        if (this.female.visible) this.female.pushOut(p);
      },
      shadows,
    });
    this.garden = new Garden({ shared, quality });
    this.backdrop = new Backdrop(quality);
    this.rain = new Rain(shared, 1800 * quality.particleScale);
    this.objects = [
      this.backdrop.object,
      this.garden.object,
      this.web.object,
      this.female.object,
      this.male.object,
      this.fly.object,
      this.preyParcel.object,
      this.maleParcel.object,
      this.eggSac.object,
      this.young.object,
      this.rain.object,
    ];
    const c = LOCATIONS.preyCatch;
    this.preyPoint = v3(c.x, c.y, 0);
    this.preyParcel.setAt(c.x, c.y, 0.25, 0.5);
    const m = LOCATIONS.maleMate;
    this.matePoint = v3(m.x, m.y, 0);
    this.maleParcel.setAt(m.x, m.y, 0.22, -0.4);

    this.fly.onCaught = () => {
      this.preyState = 'caught';
      this.pluck(c.x, c.y, 0.9);
    };
    this.fly.onStruggle = (x, y, s) => this.pluck(x, y, s);
    this.garden.onLeafThroughWeb = () => {
      this.tweenTo(this.damage, Math.max(this.damage.to, 0.55), LEAF_TEARS_SECONDS);
      this.pluck(TEARS[0].x, TEARS[0].y, 1.6);
      this.cue('snap');
    };
  }

  // ---------------------------------------------------------------- state

  /** Puts every actor into the snapshot at once. */
  applySnapshot(s: StorySnapshot): void {
    this.gust = null;
    this.pluckTimer = 0;
    const sh = this.opts.shared;
    sh.uPluck0.value.set(0, 0, 0, -100);
    sh.uPluck1.value.set(0, 0, 0, -100);
    this.set(this.build, s.build);
    this.set(this.damage, s.damage);
    this.set(this.dew, s.dew);
    this.set(this.rainT, s.rain);
    this.garden.setLeafFallen(s.damage > 0.3);
    this.backdrop.setLit(s.homeLit, 0);
    this.setYoung(s.young, true);
    this.setPrey(s.prey, true);
    this.setMale(s.male, true);
    this.setFemale(s.female, true);
    this.syncWeb();
  }

  runEvent(e: TimelineEvent): void {
    switch (e.type) {
      case 'build':
        this.tweenTo(this.build, e.to, e.seconds);
        break;
      case 'damage':
        this.tweenTo(this.damage, e.to, e.seconds);
        if (e.to > this.damage.value) this.cue('snap');
        break;
      case 'dew':
        this.tweenTo(this.dew, e.to, e.seconds);
        break;
      case 'rain':
        this.tweenTo(this.rainT, e.to, e.seconds);
        break;
      case 'gust':
        this.gust = { strength: e.strength, t: 0, dur: e.seconds };
        break;
      case 'leaf':
        this.garden.dropLeaf();
        break;
      case 'female':
        this.setFemale(e.state, false);
        break;
      case 'male':
        this.setMale(e.state, false);
        break;
      case 'prey':
        this.setPrey(e.state, false);
        break;
      case 'young':
        this.setYoung(e.state, false);
        break;
      case 'home':
        this.backdrop.setLit(e.to, e.seconds);
        if (e.to > 0.5) this.cue('home');
        break;
      default:
        break;
    }
  }

  get snapshotState(): { female: FemaleState; male: MaleState; prey: PreyState; young: YoungState; build: number; damage: number; rain: number } {
    return {
      female: this.femaleState,
      male: this.maleState,
      prey: this.preyState,
      young: this.youngState,
      build: this.build.value,
      damage: this.damage.value,
      rain: this.rainT.value,
    };
  }

  private set(t: Tween, v: number): void {
    t.value = t.to = clamp01(v);
    t.rate = 0;
  }

  private tweenTo(t: Tween, to: number, seconds: number): void {
    t.to = clamp01(to);
    if (seconds <= 0) t.value = t.to;
    else t.rate = Math.abs(t.to - t.value) / seconds;
  }

  private step(t: Tween, dt: number): void {
    if (t.value === t.to || dt <= 0) return;
    const d = t.to - t.value;
    t.value += Math.sign(d) * Math.min(Math.abs(d), t.rate * dt);
  }

  private cue(c: AudioCue): void {
    this.onCue?.(c);
  }

  /** Sends a vibration through the web from (x, y). */
  pluck(x: number, y: number, strength: number): void {
    const sh = this.opts.shared;
    const slot = this.pluckSlot++ % 2 === 0 ? sh.uPluck0 : sh.uPluck1;
    slot.value.set(x, y, strength * 0.45, sh.uTime.value);
  }

  // ---------------------------------------------------------------- actors

  private hubPoint(): THREE.Vector3 {
    return v3(LOCATIONS.hubRest.x, LOCATIONS.hubRest.y, 0);
  }

  private retreatInside(): THREE.Vector3 {
    // Just inside the mouth of the curled leaf.
    return v3(RETREAT_MOUTH.x + (RETREAT.x - RETREAT_MOUTH.x) * 0.45, RETREAT_MOUTH.y + (RETREAT.y - RETREAT_MOUTH.y) * 0.45, RETREAT_MOUTH.z - 0.5);
  }

  private guardPoint(): THREE.Vector3 {
    const s = LOCATIONS.eggSac;
    return v3(s.x + 0.4, s.y + 1.55, s.z + 0.35);
  }

  private setFemale(state: FemaleState, instant: boolean): void {
    const f = this.female;
    const prev = this.femaleState;
    this.femaleState = state;
    this.stateTime = 0;
    this.femaleArrived = false;
    f.fast = false;
    f.wrapping = null;
    f.plucking = false;
    f.visible = state !== 'hidden';
    if (state !== 'consumed') f.fade = 0;
    f.onWeb = !(state === 'guarding' || state === 'consumed' || (state === 'sheltering' && instant));
    const hub = this.hubPoint();
    switch (state) {
      case 'hidden':
        break;
      case 'hub':
      case 'courted': {
        const heading = state === 'courted' ? HEAD_DOWN + 0.35 : HEAD_DOWN;
        if (instant) f.place(hub.x, hub.y, 0, heading);
        else if (prev === 'sheltering') f.walk([v3(RETREAT_MOUTH.x, RETREAT_MOUTH.y, RETREAT_MOUTH.z), hub], 12, heading);
        else if (f.restPosition.distanceTo(hub) > 0.3) f.walk([hub], 9, heading);
        else f.turnTo(heading);
        break;
      }
      case 'building': {
        f.fast = true;
        const p = this.tmp;
        const h = this.web.builderAt(this.build.value, p);
        f.place(Math.max(AT_POST, p.x), p.y, p.z, h);
        f.fast = true;
        break;
      }
      case 'hunting': {
        const target = this.approach(this.preyPoint, 0.95);
        if (instant) {
          f.place(target.x, target.y, 0, this.headingTo(target, this.preyPoint));
          this.femaleArrived = true;
        } else f.walk([target], 22, this.headingTo(target, this.preyPoint));
        break;
      }
      case 'sheltering': {
        const inside = this.retreatInside();
        if (instant) {
          f.place(inside.x, inside.y, inside.z, Math.atan2(RETREAT.y - RETREAT_MOUTH.y, RETREAT.x - RETREAT_MOUTH.x) + Math.PI);
        } else {
          const from = f.restPosition.clone();
          const path = from.distanceTo(hub) > 1 ? [hub] : [];
          f.walk([...path, v3(RETREAT_MOUTH.x, RETREAT_MOUTH.y, RETREAT_MOUTH.z), inside], 16, Math.atan2(RETREAT.y - RETREAT_MOUTH.y, RETREAT.x - RETREAT_MOUTH.x) + Math.PI);
        }
        break;
      }
      case 'seizing': {
        const target = this.approach(this.matePoint, 0.85);
        if (instant) {
          f.place(target.x, target.y, 0, this.headingTo(target, this.matePoint));
          this.femaleArrived = true;
        } else f.walk([target], 30, this.headingTo(target, this.matePoint));
        break;
      }
      case 'guarding':
      case 'consumed': {
        const g = this.guardPoint();
        if (instant || prev !== 'guarding') f.place(g.x, g.y, g.z, HEAD_DOWN + 0.2);
        if (state === 'consumed' && instant) {
          f.fade = 1;
          f.visible = false;
        }
        break;
      }
    }
  }

  private setMale(state: MaleState, instant: boolean): void {
    const m = this.male;
    this.maleState = state;
    m.plucking = false;
    m.wrapping = null;
    m.visible = state !== 'hidden' && state !== 'wrapped';
    if (state !== 'seized') m.fade = 0;
    const W = LOCATIONS.maleWait;
    const P = LOCATIONS.malePluck;
    const toHub = (x: number, y: number) => Math.atan2(HUB.y - y, HUB.x - x);
    switch (state) {
      case 'hidden':
        this.maleParcel.setWrap(0);
        break;
      case 'waiting':
        m.place(W.x, W.y, 0, toHub(W.x, W.y));
        this.maleParcel.setWrap(0);
        break;
      case 'approaching':
        if (instant) m.place(P.x, P.y, 0, toHub(P.x, P.y));
        else m.walk([v3(P.x, P.y)], 2.2, toHub(P.x, P.y));
        this.maleParcel.setWrap(0);
        break;
      case 'plucking':
        if (instant) m.place(P.x, P.y, 0, toHub(P.x, P.y));
        m.plucking = true;
        this.pluckTimer = 0.4;
        break;
      case 'mating': {
        const t = this.matePoint;
        if (instant) m.place(t.x, t.y, 0, toHub(t.x, t.y));
        else m.walk([t.clone()], 1.4, toHub(t.x, t.y));
        break;
      }
      case 'seized':
        if (instant) m.place(this.matePoint.x, this.matePoint.y, 0, toHub(this.matePoint.x, this.matePoint.y));
        break;
      case 'wrapped':
        this.maleParcel.setWrap(1);
        break;
    }
  }

  private setPrey(state: PreyState, instant: boolean): void {
    this.preyState = state;
    switch (state) {
      case 'none':
        this.fly.setState('hidden');
        this.preyParcel.setWrap(0);
        break;
      case 'flying':
        this.fly.setState('flying');
        this.preyParcel.setWrap(0);
        break;
      case 'caught':
        this.fly.setState('caught');
        this.preyParcel.setWrap(0);
        break;
      case 'wrapped':
        if (instant) {
          this.fly.setState('hidden');
          this.preyParcel.setWrap(1);
        } else {
          if (this.fly.state === 'hidden') this.fly.setState('caught');
          this.preyParcel.wrapTo(1, WRAP_PREY_SECONDS);
          this.cue('wrap');
        }
        break;
    }
  }

  private setYoung(state: YoungState, instant: boolean): void {
    this.youngState = state;
    this.eggSac.object.visible = state !== 'hidden';
    if (state === 'eggs' || state === 'hidden') this.eggSac.spent = 0;
    else if (instant || state !== 'hatching') this.eggSac.spent = 1;
    this.young.setState(state, instant);
    if (state === 'hatching' && !instant) this.cue('hatch');
  }

  /** A point `dist` cm short of `target`, on the side of the hub. */
  private approach(target: THREE.Vector3, dist: number): THREE.Vector3 {
    const hub = this.hubPoint();
    const d = hub.clone().sub(target);
    const len = d.length();
    return len < 1e-3 ? target.clone() : target.clone().addScaledVector(d, dist / len);
  }

  private headingTo(from: THREE.Vector3, to: THREE.Vector3): number {
    return Math.atan2(to.y - from.y, to.x - from.x);
  }

  private syncWeb(): void {
    this.web.build = this.build.value;
    this.web.damage = this.damage.value;
    this.web.dew = Math.max(this.dew.value, this.rainT.value * 0.9);
    this.opts.shared.uRain.value = this.rainT.value;
  }

  // ---------------------------------------------------------------- frame

  /** 0..1 while she is laying a thread (for the sound). */
  get spinning(): number {
    return this.femaleState === 'building' && this.build.value < this.build.to && this.web.spinningAt(this.build.value) ? 1 : 0;
  }

  get buzz(): number {
    return this.fly.buzz;
  }

  update(ctx: FrameContext, wind: number): void {
    const dt = ctx.dt;
    this.stateTime += dt;
    this.step(this.build, dt);
    this.step(this.damage, dt);
    this.step(this.dew, dt);
    this.step(this.rainT, dt);
    this.syncWeb();

    // The wind bellies the web; a gust adds a slow swell.
    let billow = 0.06 + wind * 0.42;
    if (this.gust) {
      this.gust.t += dt;
      const k = this.gust.t / this.gust.dur;
      billow += this.gust.strength * Math.sin(Math.PI * clamp01(k)) * (0.85 + 0.15 * Math.sin(this.gust.t * 3.1));
      if (k >= 1) this.gust = null;
    }
    if (ctx.reducedMotion) billow *= 0.35;
    this.opts.shared.uBillow.value = billow;

    this.updateFemale();
    this.updateMale(ctx);
    this.updatePrey();

    this.web.update(ctx);
    this.female.update(ctx);
    this.male.update(ctx);
    this.fly.update(ctx);
    this.preyParcel.update(ctx);
    this.maleParcel.update(ctx);
    this.eggSac.update(ctx);
    this.young.update(ctx);
    this.garden.update(ctx);
    this.backdrop.update(ctx);
    this.rain.update(ctx);
  }

  private updateFemale(): void {
    const f = this.female;
    switch (this.femaleState) {
      case 'building': {
        const p = this.tmp;
        const h = this.web.builderAt(this.build.value, p);
        f.steer(Math.max(AT_POST, p.x), p.y, p.z, h);
        f.fast = this.build.value < this.build.to;
        if (this.build.value >= 1 && this.build.to >= 1) {
          // The web is done: she settles at the hub.
          this.femaleState = 'hub';
          f.fast = false;
          f.walk([this.hubPoint()], 6, HEAD_DOWN);
        }
        break;
      }
      case 'hunting':
        if (!f.walking && !this.femaleArrived) this.femaleArrived = true;
        if (this.femaleArrived) {
          if (this.preyState === 'caught') this.setPrey('wrapped', false);
          f.wrapping = this.preyParcel.wrapping ? this.preyPoint : null;
        }
        break;
      case 'seizing':
        if (!f.walking && !this.femaleArrived) {
          this.femaleArrived = true;
          if (this.maleState !== 'wrapped') {
            this.maleState = 'seized';
            this.maleParcel.wrapTo(1, WRAP_MALE_SECONDS);
            this.cue('wrap');
          }
        }
        if (this.femaleArrived) f.wrapping = this.maleParcel.wrapping ? this.matePoint : null;
        break;
      case 'sheltering':
        // Inside the leaf she is off the web.
        if (!f.walking) f.onWeb = false;
        break;
      case 'consumed':
        // The young climb over her first; then she fades (never shown in detail).
        if (this.stateTime > 4) f.fade = Math.max(f.fade, smooth01((this.stateTime - 4) / MOTHER_FADE_SECONDS));
        if (f.fade >= 0.999 && f.visible) {
          f.visible = false;
          this.cue('fade');
        }
        break;
      default:
        break;
    }
  }

  private updateMale(ctx: FrameContext): void {
    const m = this.male;
    if (this.maleState === 'plucking' && ctx.dt > 0) {
      this.pluckTimer -= ctx.dt;
      if (this.pluckTimer <= 0) {
        this.pluckTimer = 0.9 + Math.random() * 0.7;
        const p = m.restPosition;
        this.pluck(p.x, p.y, 0.55);
        this.cue('pluck');
      }
    }
    if (this.maleState === 'seized') {
      // He disappears into the silk as she wraps him.
      m.fade = smooth01(this.maleParcel.wrap * 1.25);
      if (this.maleParcel.wrap >= 1) {
        this.maleState = 'wrapped';
        m.visible = false;
      }
    }
  }

  private updatePrey(): void {
    if (this.preyState === 'wrapped' && this.fly.state !== 'hidden') {
      this.fly.fade = smooth01(this.preyParcel.wrap * 1.3);
      if (this.preyParcel.wrap >= 0.95) this.fly.setState('hidden');
    }
  }

  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3 {
    switch (subject) {
      case 'female':
        return this.female.getFocus(out);
      case 'male':
        return this.male.visible ? this.male.getFocus(out) : this.maleParcel.getFocus(out);
      case 'prey':
        return this.fly.state !== 'hidden' ? this.fly.getFocus(out) : this.preyParcel.getFocus(out);
      case 'young':
        return this.young.getFocus(out);
    }
  }

  /** The plants, the fence, the house and the trees. */
  get solids(): Solid[] {
    return [...this.garden.solids, ...this.backdrop.solids];
  }

  /** Whether a ball of radius `r` there touches one of those who live on the web, or the falling leaf. */
  touches(x: number, y: number, z: number, r: number): boolean {
    if (this.female.touches(x, y, z, r) || this.male.touches(x, y, z, r) || this.garden.leafTouches(x, y, z, r)) return true;
    for (const [o, size] of [[this.fly.object, 0.75], [this.preyParcel.object, 0.62], [this.maleParcel.object, 0.68], [this.eggSac.object, 1.3]] as const) {
      if (o.visible && Math.hypot(x - o.position.x, y - o.position.y, z - o.position.z) < size + r) return true;
    }
    return false;
  }

  /** Everything that can be clicked, tagged with userData.hotspot. */
  get pickables(): THREE.Object3D[] {
    const out: THREE.Object3D[] = [...this.garden.pickables, ...this.backdrop.pickables];
    if (this.female.visible) out.push(...this.female.pickables);
    if (this.male.visible) out.push(...this.male.pickables);
    if (this.fly.state !== 'hidden') out.push(...this.fly.pickables);
    if (this.preyParcel.object.visible) out.push(...this.preyParcel.pickables);
    if (this.maleParcel.object.visible) out.push(...this.maleParcel.pickables);
    if (this.eggSac.object.visible) out.push(...this.eggSac.pickables);
    if (this.young.object.visible) out.push(...this.young.pickables);
    return out;
  }

  dispose(): void {
    this.web.dispose();
    this.female.dispose();
    this.male.dispose();
    this.fly.dispose();
    this.preyParcel.dispose();
    this.maleParcel.dispose();
    this.eggSac.dispose();
    this.young.dispose();
    this.garden.dispose();
    this.backdrop.dispose();
    this.rain.dispose();
  }
}

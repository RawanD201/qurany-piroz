import * as THREE from 'three';
import { type Shape, type Throng, type Walls } from '../../controls/solid/throng';
import type {
  ArkState,
  DawudState,
  FollowSubject,
  FrameContext,
  JalutArmyFormation,
  JalutState,
  ProphetLightState,
  QualityProfile,
  TalutArmyFormation,
  TalutState,
  TimelineEvent,
  TownsFormation,
  WorldSnapshot,
} from '../../core/types';
import { GATHERING, PROPHET_DOOR } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { Ark } from './Ark';
import { Crowd } from './Crowd';
import { ELDER_COLORS, JALUT_COLOR, JALUT_COLORS, TALUT_COLOR, TALUT_COLORS, TOWNS_COLORS } from './figures';
import {
  ELDERS,
  KINGSHIP_FOCUS,
  type Pos,
  dawudAdvancePlan,
  isFew,
  jalutArmyPlans,
  jalutLayout,
  jalutPlan,
  talutArmyPlans,
  talutLeadPlan,
  talutRoles,
  talutTownPlan,
  townsPlans,
} from './formations';
import { SymbolicLight } from './SymbolicLight';

/** Jalut's height when the traditional depiction (1 Samuel 17:4) is switched on. */
export const TRADITIONAL_JALUT_SCALE = 1.55;
/** Talut is drawn taller than others (2:247, "increased him ... in stature"). */
const TALUT_SCALE = 1.16;
/** Room kept clear about the prophet's light, and about the ark with its poles (m). */
const LIGHT_ROOM: Shape = [[0, 0.75]];
const ARK_ROOM: Shape = [[-1.1, 0.5], [0, 0.6], [1.1, 0.5]];

export interface CastOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  ground: (x: number, z: number) => number;
  cloth: THREE.Texture;
  /** Height of the platform on which the ark is set down. */
  platformTop: number;
  /** Everybody who is about takes up room here. */
  throng: Throng;
  /** What nobody walks through. */
  walls: Walls;
  /** A camp appears with its army. */
  onCamp?: (camp: 0 | 1, visible: boolean) => void;
}

/**
 * Everybody in the account: the people of the settlement, both armies, Talut and Jalut, the
 * two symbolic lights and the ark, and what each of them is doing now.
 */
export class Cast {
  readonly object = new THREE.Group();
  readonly towns: Crowd;
  readonly talutArmy: Crowd;
  readonly talut: Crowd;
  readonly jalutArmy: Crowd;
  readonly jalut: Crowd;
  readonly prophetLight: SymbolicLight;
  readonly dawudLight: SymbolicLight;
  readonly ark: Ark;
  readonly roles: ReturnType<typeof talutRoles>;
  private readonly jLayout: ReturnType<typeof jalutLayout>;
  private readonly crowds: readonly Crowd[];
  private readonly prophetBody: number;
  private readonly arkBody: number;
  private readonly tmp = new THREE.Vector3();
  townsF: TownsFormation = 'hidden';
  talutArmyF: TalutArmyFormation = 'hidden';
  talutS: TalutState = 'hidden';
  jalutS: JalutState = 'hidden';
  dawudS: DawudState = 'hidden';

  constructor(private readonly opts: CastOptions) {
    this.object.name = 'Cast';
    const { shared, ground, cloth, throng, walls, quality: q } = opts;
    const roles = (this.roles = talutRoles(q.talutArmy, q.talutFew));
    this.jLayout = jalutLayout(q.jalutArmy);
    const common = { shared, ground, throng, walls };
    this.towns = new Crowd({
      ...common,
      name: 'Townspeople',
      count: q.townspeople,
      colors: (i) => (i < ELDERS ? ELDER_COLORS[i % ELDER_COLORS.length] : TOWNS_COLORS[i % TOWNS_COLORS.length]),
      lite: false,
      castShadow: q.level !== 'low',
      hotspot: () => 'leaders',
    });
    this.talutArmy = new Crowd({
      ...common,
      name: 'TalutArmy',
      count: q.talutArmy,
      colors: (i) => TALUT_COLORS[i % TALUT_COLORS.length],
      spear: (i) => ((i * 2654435761) >>> 0) % 100 < 42,
      standardBearers: roles.standardBearers,
      standardColors: [0xc8b48a, 0xb8a27a, 0xd0c09a].map((c) => new THREE.Color(c)),
      cloth,
      lite: true,
      castShadow: q.crowdShadows,
      hotspot: (i) => (this.talutArmyF === 'camp' || this.talutArmyF === 'march' ? 'army' : isFew(roles, i) ? 'few' : 'drank'),
    });
    // Dawud is one of the few, but he is NEVER drawn as a figure: only as a light.
    this.talutArmy.setGhost(roles.dawud, true);
    this.talut = new Crowd({ ...common, name: 'Talut', count: 1, colors: () => TALUT_COLOR, lite: false, castShadow: q.level !== 'low', hotspot: () => 'talut', scale: () => TALUT_SCALE });
    this.jalutArmy = new Crowd({
      ...common,
      name: 'JalutArmy',
      count: q.jalutArmy,
      colors: (i) => JALUT_COLORS[i % JALUT_COLORS.length],
      spear: (i) => ((i * 2246822519) >>> 0) % 100 < 58,
      standardBearers: this.jLayout.standardBearers,
      standardColors: [0x6a2e24, 0x5a2a22, 0x7a3a28].map((c) => new THREE.Color(c)),
      cloth,
      lite: true,
      castShadow: q.crowdShadows,
      hotspot: () => 'jalutArmy',
    });
    this.jalut = new Crowd({ ...common, name: 'Jalut', count: 1, colors: () => JALUT_COLOR, lite: false, castShadow: q.level !== 'low', hotspot: () => 'jalut' });
    this.prophetLight = new SymbolicLight({ name: 'ProphetLight', shared, hotspot: 'prophet', color: 0xfff6e2, halo: 0xffe6b8, size: [1.5, 2.3], motes: 28, lightIntensity: 14 });
    this.prophetLight.position.set(PROPHET_DOOR.x, ground(PROPHET_DOOR.x, PROPHET_DOOR.z) + 1.25, PROPHET_DOOR.z);
    this.dawudLight = new SymbolicLight({ name: 'DawudLight', shared, hotspot: 'dawud', color: 0xfff8ea, halo: 0xffdca0, size: [1.4, 2.2], motes: 36, lightIntensity: 22 });
    this.ark = new Ark(shared, ground, opts.platformTop);
    this.prophetBody = throng.add(LIGHT_ROOM);
    this.arkBody = throng.add(ARK_ROOM);
    this.crowds = [this.towns, this.talutArmy, this.talut, this.jalutArmy, this.jalut];
    this.object.add(...this.crowds.map((c) => c.object), this.prophetLight.object, this.dawudLight.object, this.ark.object);
  }

  // ---------------------------------------------------------------- what each of them does

  private positions(c: Crowd): Pos[] {
    return c.agents.map((a) => ({ x: a.x, z: a.z }));
  }

  private setTowns(f: TownsFormation, instant: boolean): void {
    this.townsF = f;
    this.towns.apply(townsPlans(f, this.towns.count, instant));
    if (instant) this.towns.settle();
  }

  private setTalutArmy(f: TalutArmyFormation, instant: boolean): void {
    this.talutArmyF = f;
    this.talutArmy.apply(talutArmyPlans(f, this.roles, instant, this.positions(this.talutArmy)));
    this.opts.onCamp?.(0, f !== 'hidden');
    if (this.talutS === 'leads') this.talut.applyOne(0, talutLeadPlan(f, instant));
    // Keep Dawud's place in the advance if he has left the ranks.
    if (this.dawudS === 'advance' && f !== 'victory') this.placeDawudAdvance(true);
  }

  private setTalut(s: TalutState, instant: boolean): void {
    this.talutS = s;
    if (s === 'hidden') this.talut.applyOne(0, { actions: [{ kind: 'hide' }], instant: true });
    else if (s === 'leads') this.talut.applyOne(0, talutLeadPlan(this.talutArmyF, true));
    else this.talut.applyOne(0, talutTownPlan(s, instant));
  }

  private setJalutArmy(f: JalutArmyFormation, instant: boolean): void {
    if (f !== 'routed') this.jalutArmy.hideAll();
    this.jalutArmy.apply(jalutArmyPlans(f, this.jLayout, instant));
    this.opts.onCamp?.(1, f !== 'hidden');
  }

  private setJalut(s: JalutState, instant: boolean): void {
    this.jalutS = s;
    if (s !== 'fallen') this.jalut.hideAll();
    this.jalut.applyOne(0, jalutPlan(s, instant));
  }

  /** Jalut falls, once. True when he does now. */
  jalutFalls(): boolean {
    if (this.jalutS === 'fallen') return false;
    this.setJalut('fallen', false);
    return true;
  }

  private setDawud(s: DawudState, instant: boolean): void {
    this.dawudS = s;
    const targets: Record<DawudState, number> = { hidden: 0, inRanks: 0.32, advance: 0.78, victory: 0.95, kingship: 1.0 };
    this.dawudLight.setTarget(targets[s], instant);
    if (s === 'advance') this.placeDawudAdvance(instant);
  }

  private placeDawudAdvance(instant: boolean): void {
    const i = this.roles.dawud;
    const a = this.talutArmy.agents[i];
    const plan = dawudAdvancePlan({ x: a.x, z: a.z });
    if (instant) plan.instant = true;
    this.talutArmy.applyOne(i, plan);
  }

  private setArk(s: ArkState, instant: boolean): void {
    this.ark.setState(s, instant);
  }

  private setProphet(s: ProphetLightState, instant: boolean): void {
    this.prophetLight.setTarget(s === 'present' ? 0.7 : 0, instant);
    if (s === 'present') this.opts.throng.put(this.prophetBody, PROPHET_DOOR.x, PROPHET_DOOR.z);
    else this.opts.throng.take(this.prophetBody);
  }

  apply(s: WorldSnapshot): void {
    this.setProphet(s.prophet, true);
    this.setArk(s.ark, true);
    this.setTowns(s.townspeople, true);
    this.dawudS = s.dawud;
    // Talut follows the army's formation when he leads it.
    this.talutS = s.talut;
    this.setTalutArmy(s.talutArmy, true);
    this.setTalut(s.talut, true);
    this.setJalutArmy(s.jalutArmy, true);
    this.setJalut(s.jalut, true);
    this.setDawud(s.dawud, true);
    for (const c of [this.towns, this.talutArmy, this.jalutArmy]) c.settle();
  }

  /** Runs an event if it is about somebody here. */
  run(e: TimelineEvent): void {
    switch (e.type) {
      case 'townspeople':
        this.setTowns(e.formation, !!e.instant);
        if (e.formation === 'gathered' && this.talutS === 'withArk') {
          const a = this.talut.agents[0];
          this.talut.applyOne(0, { actions: [{ kind: 'wait', seconds: 1 }, { kind: 'face', heading: Math.atan2(-(GATHERING.x + 9 - a.x), -(GATHERING.z + 7 - a.z)) }] });
        }
        break;
      case 'talutArmy':
        this.setTalutArmy(e.formation, !!e.instant);
        break;
      case 'talut':
        this.setTalut(e.state, !!e.instant);
        break;
      case 'jalutArmy':
        this.setJalutArmy(e.formation, !!e.instant);
        break;
      case 'jalut':
        this.setJalut(e.state, !!e.instant);
        break;
      case 'prophet':
        this.setProphet(e.state, false);
        break;
      case 'dawud':
        this.setDawud(e.state, !!e.instant);
        break;
      case 'ark':
        this.setArk(e.state, !!e.instant);
        break;
    }
  }

  // ---------------------------------------------------------------- where they are

  getFocus(subject: FollowSubject, out: THREE.Vector3): THREE.Vector3 {
    switch (subject) {
      case 'townspeople':
        return this.towns.focus(out);
      case 'talut': {
        if (this.talutS !== 'hidden') return this.talut.position(0, out).setY(out.y + 1.6);
        // Not there yet: the place from which he will come.
        const from = talutTownPlan('arrives', false).start as Pos;
        return out.set(from.x, this.opts.ground(from.x, from.z) + 1.6, from.z);
      }
      case 'talutArmy':
        return this.talutArmy.focus(out);
      case 'few':
        return this.talutArmy.focus(out, (i) => isFew(this.roles, i));
      case 'jalut':
        return this.jalut.position(0, out).setY(out.y + 1.6);
      case 'jalutArmy':
        return this.jalutArmy.focus(out);
      case 'dawud':
        return out.copy(this.dawudLight.position);
      case 'ark':
        return this.ark.getFocus(out);
    }
  }

  setJalutScale(traditional: boolean): void {
    this.jalut.setScale(0, traditional ? TRADITIONAL_JALUT_SCALE : 1);
  }

  setViewportScale(scale: number): void {
    this.prophetLight.setViewportScale(scale);
    this.dawudLight.setViewportScale(scale);
  }

  update(ctx: FrameContext): void {
    const { ground, throng } = this.opts;
    for (const c of this.crowds) c.update(ctx);
    // The symbolic lights.
    this.prophetLight.update(ctx);
    if (this.dawudS === 'kingship') {
      this.dawudLight.position.set(KINGSHIP_FOCUS.x, ground(KINGSHIP_FOCUS.x, KINGSHIP_FOCUS.z) + 1.3, KINGSHIP_FOCUS.z);
    } else {
      this.talutArmy.position(this.roles.dawud, this.dawudLight.position);
      this.dawudLight.position.y += 1.25;
    }
    this.dawudLight.update(ctx);
    this.ark.update(ctx);
    if (this.ark.state === 'arriving') {
      const at = this.ark.getFocus(this.tmp);
      throng.put(this.arkBody, at.x, at.z, this.ark.yaw);
    } else throng.take(this.arkBody);
  }

  dispose(): void {
    for (const c of this.crowds) c.dispose();
    this.prophetLight.dispose();
    this.dawudLight.dispose();
    this.ark.dispose();
    this.object.removeFromParent();
  }
}

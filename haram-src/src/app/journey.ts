// Runs the guided Umrah (data/journey.ts): leads the visitor's pilgrim from one task to the next,
// moves and dresses the figure, counts the circuits and laps, and remembers how far they came.
//
// Every task has the same shape: go to its place (by hand, led there, or skipping the walk), then do
// it there. The explorer gives this module what it needs through JourneyHost; in return it asks, each
// frame, how the journey changes the walk (locked while the pilgrim is acting, and its pace).

import type { Mesh, Scene, Vector3 } from 'three';
import { Raycaster, Vector3 as V3 } from 'three';
import { MOVEMENT } from '../config';
import {
  JOURNEY,
  RECITATIONS,
  getMiqat,
  ihramQuestions,
  taskIndex,
  type JourneyTask,
  type MiqatId,
  type PilgrimKind,
  type RecitationId,
  type TaskId,
} from '../data/journey';
import { BARBER_CHAIR, CIRCUIT_RADIUS, arrivalInMakkah, taskSpot, type TaskSpot } from '../data/journey-places';
import { kaabaCorners, masaPoint, masaAxis, type Vec2, type Vec3 } from '../data/layout';
import type { Level } from '../data/levels';
import { getPlaceContent, type PlaceId } from '../data/places';
import { MARWAH_CENTER, SAFA_CENTER } from '../data/plan-data';
import type { CameraRig } from '../engine/renderer';
import { localize, localizeDecimal } from '../i18n/locale';
import { BRISK_CIRCUITS, CIRCUITS, CircuitCounter, HILL_STAND, LAPS, LapCounter, angleOf, START_ANGLE, hillStand, roundKaaba, tawafSide } from '../journey/progress';
import { clearProgress, loadProgress, saveProgress, type JourneyProgress } from '../journey/saved';
import type { CollisionWorld } from '../physics/collision';
import type { Player, WalkOptions } from '../player/player';
import { el } from '../ui/dom';
import { JourneyPanel, JourneyRoad, JourneySetup, ihramQuiz, say, type CardAction } from '../ui/journey-panel';
import type { World } from '../world/build-world';
import { FloorShadow } from '../world/floor-shadow';
import type { GuideOverlays } from '../world/guide-overlays';
import { Barber, JourneyMarkers } from '../world/journey-props';
import { Pilgrim, type Look } from '../world/pilgrim';
import type { Movement } from '../world/pilgrim-pose';

/** A person's walking pace in the journey, metres a second (exploring freely is much faster). */
const PACE = 1.9;
const SPEEDS = [1, 2, 4] as const;
/** How much faster men walk in the first three circuits, and hasten between the green lights. */
const BRISK = 1.25;
const HASTEN = 1.8;
const ROAD_SECONDS = 17;

export interface JourneyHost {
  ui: HTMLElement;
  scene: Scene;
  world: World;
  player: Player;
  rig: CameraRig;
  overlays: GuideOverlays;
  reducedMotion: boolean;
  background(): HTMLElement[];
  /** The world the visitor walks in now. */
  collision(): CollisionWorld;
  /** Puts the visitor on a level at a spot (call it inside a fade). */
  place(level: Level, position: Vec2, lookAt: Vec3, miqat: MiqatId): void;
  fade(change: () => void): Promise<void>;
  path(to: Vec2): Vec2[] | null;
  toast(text: string, ms?: number): void;
  invalidate(): void;
  /** The journey begins or ends: other panels close, and the explorer's own controls adjust. */
  onActive(active: boolean): void;
  /** Called after leaving: puts the visitor back in the Haram if they were at the miqat. */
  returnToHaram(): void;
}

type Phase = 'going' | 'here' | 'doing';

export class UmrahJourney {
  private readonly panel: JourneyPanel;
  private readonly setup: JourneySetup;
  private readonly road: JourneyRoad;
  private readonly markers = new JourneyMarkers();
  private readonly shadow = new FloorShadow();
  private readonly barberShadow = new FloorShadow();
  private pilgrim: Pilgrim | null = null;
  private barber: Barber | null = null;
  private progress: JourneyProgress | null = null;
  private phase: Phase = 'here';
  private spot: TaskSpot | null = null;
  private speed: (typeof SPEEDS)[number] = 1;
  /** Counts up with every task, so that what an earlier one still waits for can tell it is over. */
  private turn = 0;
  private waits: { left: number; scaled: boolean; done: () => void }[] = [];
  private circuits = new CircuitCounter();
  private laps = new LapCounter();
  /** The pilgrim is being walked round (the tawaf, the sa'i) rather than walking by hand. */
  private led = false;
  private dhikrSaid = 0;
  private onRoad = -1;
  /** What the pilgrim turns to face while standing or acting; otherwise the way they walk. */
  private facing: Vec2 | null = null;
  private last: Vec2 = { x: 0, z: 0 };
  private unsaved = 0;
  private sunCheck = 0;
  private sunlit = 1;
  private readonly sunFrom = new V3(Infinity, 0, 0);
  private readonly ray = new Raycaster();
  private routeCheck = 0;

  constructor(private readonly host: JourneyHost) {
    this.panel = new JourneyPanel(host.ui, {
      onLeave: () => this.leave(),
      onView: () => this.setFollowing(!host.rig.following),
      onSpeed: () => this.setSpeed(SPEEDS[(SPEEDS.indexOf(this.speed) + 1) % SPEEDS.length]),
      onCollapse: () => host.invalidate(),
    });
    this.setup = new JourneySetup(host.ui, () => [...host.background(), this.panel.element], {
      onBegin: ({ who, miqat }) => void this.begin({ task: 'arrive', who, miqat, circuits: 0, laps: 0, seconds: 0, metres: 0 }),
      onResume: () => {
        const saved = loadProgress();
        if (saved) void this.begin(saved);
      },
    });
    this.road = new JourneyRoad(host.ui, () => this.arriveInMakkah());
    this.markers.group.visible = this.shadow.group.visible = this.barberShadow.group.visible = false;
    host.scene.add(this.markers.group, this.shadow.group, this.barberShadow.group);
  }

  // ---- for the explorer ---------------------------------------------------------------------------------

  get active(): boolean {
    return this.progress !== null;
  }

  /** While the pilgrim is acting, the controls only look round. */
  get locked(): boolean {
    return this.active && (this.phase === 'doing' || this.onRoad >= 0);
  }

  /** The visitor's walking speed, as a multiple of the explorer's own. */
  get pace(): number {
    if (!this.active) return 1;
    const brisk = this.task.id === 'circuits' && this.isBrisk ? BRISK : 1;
    return ((PACE * brisk) / MOVEMENT.walkSpeed) * this.speed;
  }

  /** The people going round keep step with the journey's speed. */
  get timeScale(): number {
    return this.active && this.task.id === 'circuits' ? this.speed : 1;
  }

  open(opener: HTMLElement | null): void {
    const saved = loadProgress();
    this.setup.open(opener, saved ? localize(JOURNEY[taskIndex(saved.task)].title) : null);
  }

  /** What the journey lays over the view, hidden from screen readers while a dialog is open. */
  get elements(): HTMLElement[] {
    return [this.panel.element, this.panel.counter.element, this.road.element];
  }

  /** The card with the present task, which lies over the view (explorer.ts keeps the view clear of it). */
  get sheet(): HTMLElement {
    return this.panel.element;
  }

  /** Back to the start of the present task (Settings: back to the starting point). */
  goBackToTask(): void {
    const { progress } = this;
    if (!progress || this.onRoad >= 0) return;
    this.turn++;
    this.waits = [];
    void this.host.fade(() => {
      this.unseat();
      this.put(this.startingPlace(progress));
      this.enter(progress.task);
    });
  }

  /** The panel steps aside while a place's own panel is open. */
  setCovered(covered: boolean): void {
    this.panel.element.classList.toggle('is-covered', covered);
  }

  // ---- starting and leaving -------------------------------------------------------------------------------

  private async begin(progress: JourneyProgress): Promise<void> {
    const { host } = this;
    this.progress = progress;
    this.phase = 'doing';
    host.onActive(true);
    this.pilgrim?.group.removeFromParent();
    this.pilgrim?.dispose();
    this.pilgrim = new Pilgrim(this.lookAt(progress.task), host.world.lightIndoors);
    host.scene.add(this.pilgrim.group);
    this.markers.group.visible = this.shadow.group.visible = true;
    this.circuits = new CircuitCounter();
    this.circuits.completed = progress.circuits;
    this.laps = new LapCounter();
    this.laps.completed = progress.laps;
    this.dhikrSaid = 0;
    this.setFollowing(true);
    this.setSpeed(this.speed);
    const start = this.startingPlace(progress);
    if (start.level === 'miqat') await host.world.prepareMiqat();
    await host.fade(() => {
      this.panel.open();
      this.put(start);
      this.enter(progress.task);
    });
  }

  /** Where a journey that starts or goes on from a task begins. */
  private startingPlace(progress: JourneyProgress): { level: Level; position: Vec2; lookAt: Vec3 } {
    const { task, who } = progress;
    if (task === 'travel' || task === 'gate') return { level: 'ground', ...arrivalInMakkah() };
    if (task === 'circuits' || task === 'greet') return { ...(taskSpot('line', who) as TaskSpot) };
    if (task === 'laps') {
      const hill = progress.laps % 2 ? 'marwah' : 'safa';
      const centre = hill === 'safa' ? MARWAH_CENTER : SAFA_CENTER;
      return { level: 'ground', position: hillStand(hill), lookAt: { ...centre, y: 1.6 } };
    }
    // Otherwise at the place of the task itself, or of the last one that has a place.
    for (let i = taskIndex(task); i >= 0; i--) {
      const spot = taskSpot(JOURNEY[i].id, who);
      if (spot) return spot;
    }
    return taskSpot('arrive', who) as TaskSpot;
  }

  /** `back`: leaving the miqat, the visitor is put back in the Haram (unless they are on their way elsewhere). */
  leave(back = true): void {
    if (!this.progress) return;
    const atMiqat = this.isAtMiqat;
    if (this.progress.task === 'done') clearProgress();
    else this.save();
    this.turn++;
    this.waits = [];
    this.onRoad = -1;
    this.road.close();
    this.panel.close();
    this.host.overlays.show(null);
    this.markers.show(null);
    this.host.world.makeWayFor(null);
    this.host.player.cancelWalk();
    this.progress = null;
    this.setFollowing(false);
    this.pilgrim?.group.removeFromParent();
    this.pilgrim?.dispose();
    this.pilgrim = null;
    this.removeBarber();
    this.markers.group.visible = this.shadow.group.visible = false;
    this.host.onActive(false);
    if (atMiqat && back) void this.host.fade(() => this.host.returnToHaram());
    this.host.invalidate();
  }

  private save(): void {
    const p = this.progress;
    if (!p) return;
    p.circuits = this.circuits.completed;
    p.laps = this.laps.completed;
    this.unsaved = 0;
    saveProgress(p);
  }

  // ---- small helpers ---------------------------------------------------------------------------------------

  private get task(): JourneyTask {
    return JOURNEY[this.progress ? taskIndex(this.progress.task) : 0];
  }

  private get who(): PilgrimKind {
    return this.progress?.who ?? 'man';
  }

  private get isAtMiqat(): boolean {
    return this.progress !== null && taskIndex(this.progress.task) <= taskIndex('travel') && this.onRoad < 0 && this.progress.task !== 'travel';
  }

  private get isBrisk(): boolean {
    return this.who === 'man' && this.circuits.current <= BRISK_CIRCUITS && !this.circuits.done;
  }

  /** What the pilgrim wears at a task. */
  private lookAt(task: TaskId): Look {
    const i = taskIndex(task);
    const sandals = i <= taskIndex('travel');
    if (this.who === 'woman') return { garb: 'abaya', hair: 'full', sandals };
    const garb = i <= taskIndex('clothes') ? 'thobe' : i > taskIndex('ready') && i < taskIndex('maqam') ? 'shoulder' : 'ihram';
    return { garb, hair: 'full', sandals, beard: true };
  }

  private dress(task: TaskId): void {
    const { pilgrim } = this;
    if (!pilgrim) return;
    const look = this.lookAt(task);
    const now = pilgrim.clothes;
    if (now.garb !== look.garb || now.sandals !== look.sandals || (now.hair !== look.hair && task !== 'done')) pilgrim.setClothes(look);
  }

  private setFollowing(following: boolean): void {
    this.host.rig.following = following;
    this.panel.setView(following);
    this.host.invalidate();
  }

  private setSpeed(speed: (typeof SPEEDS)[number]): void {
    this.speed = speed;
    this.panel.setSpeed(speed);
  }

  private put(at: { level: Level; position: Vec2; lookAt: Vec3 }): void {
    if (!this.progress) return;
    this.host.place(at.level, at.position, at.lookAt, this.progress.miqat);
    const { player } = this.host;
    if (this.host.rig.following) player.pitch = Math.max(-0.12, Math.min(0.02, player.pitch));
    this.last = { x: player.x, z: player.z };
    this.facing = at.lookAt;
    if (this.pilgrim) {
      this.pilgrim.heading = player.yaw;
      this.pilgrim.group.rotation.y = player.yaw;
    }
    this.sunFrom.set(Infinity, 0, 0);
  }

  /** Waits in the journey's own time (it stops while the tab is hidden); `scaled` goes faster with the speed. */
  private wait(seconds: number, scaled = false): Promise<void> {
    return new Promise((done) => this.waits.push({ left: seconds, scaled, done }));
  }

  /** Lights a recitation's phrases one after another, at a calm pace. */
  private async recite(id: RecitationId, light = (i: number) => this.panel.light(i)): Promise<void> {
    const turn = this.turn;
    const { phrases } = RECITATIONS[id];
    for (let i = 0; i < phrases.length; i++) {
      light(i);
      await this.wait(0.9 + phrases[i].replace(/[\u064b-\u0652\u0670]/g, '').length * 0.075);
      if (turn !== this.turn) return;
    }
    light(phrases.length);
  }

  /** Where to look to see a point: from behind the pilgrim nearly level, so that the view stays behind them. */
  private inView(target: Vec3): Vec3 {
    if (!this.host.rig.following) return target;
    const { x, z, eye } = this.host.player;
    const away = Math.hypot(target.x - x, target.z - z);
    return { ...target, y: Math.max(eye.y - away * 0.12, Math.min(eye.y + away * 0.1, target.y)) };
  }

  private card(actions: CardAction[], extra: HTMLElement | null = null): void {
    this.panel.show({ task: this.task, who: this.who, actions, extra });
  }

  private next = (): void => {
    if (!this.progress) return;
    const i = taskIndex(this.progress.task);
    if (i + 1 < JOURNEY.length) this.enter(JOURNEY[i + 1].id);
  };

  private get continueAction(): CardAction {
    return { label: say('continue'), primary: true, onClick: this.next };
  }

  // ---- the tasks ----------------------------------------------------------------------------------------------

  private enter(id: TaskId): void {
    if (!this.progress || !this.pilgrim) return;
    this.turn++;
    this.waits = [];
    this.progress.task = id;
    this.led = false;
    this.facing = null;
    this.save();
    this.dress(id);
    this.pilgrim.setGait('walk');
    this.pilgrim.holdCup(false);
    this.pilgrim.stop();
    this.host.player.cancelWalk();
    this.panel.setCollapsed(false);
    if (id !== 'circuits' && id !== 'laps') this.panel.counter.hide();
    this.host.overlays.show(id === 'line' || id === 'greet' || id === 'circuits' ? 'tawaf' : id === 'laps' || id === 'dhikr' ? 'sai' : null);
    if (id === 'hair' || id === 'laps') this.showBarber();
    this.spot = taskSpot(id, this.who);
    const { player } = this.host;
    const away = this.spot ? Math.hypot(player.x - this.spot.position.x, player.z - this.spot.position.z) : 0;
    if (this.spot && away > this.spot.radius) this.goTo(this.spot);
    else this.arrive();
    this.host.invalidate();
  }

  /** The way to the task's place: marked, to be walked by hand, led along it, or skipped. */
  private goTo(spot: TaskSpot): void {
    this.phase = 'going';
    this.facing = null;
    const { player } = this.host;
    this.markTheWay(spot);
    this.card([]);
    this.goingActions();
    this.panel.setDistance(Math.hypot(player.x - spot.position.x, player.z - spot.position.z));
    // The view turns to the way ahead (the first point of it that is not right at the feet).
    const way = this.host.path(spot.position) ?? [spot.position];
    const ahead = way.find((p) => Math.hypot(p.x - player.x, p.z - player.z) > 3) ?? spot.position;
    if (!this.host.reducedMotion) player.turnTowards(this.inView({ x: ahead.x, y: player.eye.y, z: ahead.z }), 1.2);
  }

  private markTheWay(spot: TaskSpot): void {
    const { player } = this.host;
    const floor = (x: number, z: number) => this.host.collision().groundHeight(x, z);
    const way = this.host.path(spot.position) ?? [spot.position];
    this.markers.show(spot.position, [{ x: player.x, z: player.z }, ...way], floor);
  }

  private goingActions(): void {
    const { player } = this.host;
    const spot = this.spot;
    if (!spot) return;
    const walking = player.isWalkingPath;
    this.panel.setActions([
      {
        label: say(walking ? 'stopWalk' : 'walkThere'),
        icon: walking ? 'pause' : 'walk',
        primary: true,
        onClick: () => {
          if (player.isWalkingPath) player.cancelWalk();
          else {
            const way = this.host.path(spot.position) ?? [spot.position];
            this.walk(way);
            if (window.matchMedia('(max-width: 719px)').matches) this.panel.setCollapsed(true);
          }
          this.goingActions();
          this.host.invalidate();
        },
      },
      {
        label: say('skipWalk'),
        icon: 'skip',
        onClick: () => {
          if (this.phase !== 'going') return;
          this.phase = 'doing';
          void this.host.fade(() => {
            this.put(spot);
            this.arrive();
          });
        },
      },
    ]);
  }

  /** Walks a way by itself, or — where the visitor wants no motion — goes straight to its end. */
  private walk(way: Vec2[], options: WalkOptions = {}): void {
    const { player, reducedMotion } = this.host;
    if (reducedMotion) {
      const end = way[way.length - 1];
      const before = way[way.length - 2] ?? { x: player.x, z: player.z };
      void this.host.fade(() => {
        player.teleport(end, { x: end.x * 2 - before.x, y: 1.6, z: end.z * 2 - before.z });
        this.host.invalidate();
      });
      return;
    }
    if (this.host.rig.following && player.pitch < -0.35) player.turnTowards({ x: way[0].x, y: 1.2, z: way[0].z }, 0.5);
    player.walkPath(way, options);
  }

  /** At the task's place (or a task done anywhere): what there is to do. */
  private arrive(): void {
    const { progress, spot, host } = this;
    if (!progress) return;
    this.phase = 'here';
    this.markers.show(null);
    this.panel.setDistance(null);
    this.panel.setCollapsed(false);
    host.player.cancelWalk();
    if (spot) {
      this.facing = spot.lookAt;
      host.player.turnTowards(this.inView(spot.lookAt), host.reducedMotion ? 0 : 1.1);
    }
    const { task } = this;
    const act = (run: () => Promise<void>, label = task.action): CardAction => ({
      label: label ? localize(label) : say('continue'),
      primary: true,
      onClick: () => {
        if (this.phase === 'doing') return;
        this.phase = 'doing';
        void run();
      },
    });
    switch (task.id) {
      case 'arrive':
        this.card([this.continueAction]);
        break;
      case 'wash':
        this.card([act(() => this.wash())]);
        break;
      case 'clothes':
        this.card([act(() => this.putOnIhram())]);
        break;
      case 'check':
        // The questions, then the way on.
        this.card([], ihramQuiz(this.who, () => this.panel.setActions([this.continueAction])));
        if (ihramQuestions(this.who).length === 0) this.next();
        break;
      case 'intention':
      case 'gate':
        this.card([act(() => this.sayThenGoOn())]);
        break;
      case 'talbiyah':
        this.card([act(() => this.sayThenGoOn())]);
        break;
      case 'travel':
        this.takeTheRoad();
        break;
      case 'sight':
        this.card([this.continueAction]);
        break;
      case 'ready':
        if (this.who === 'man') this.card([act(() => this.bareShoulder())]);
        else this.card([{ ...this.continueAction, label: localize(task.womanAction ?? task.title) }]);
        break;
      case 'line':
        this.card([this.continueAction]);
        break;
      case 'greet':
        this.card([act(() => this.greet())]);
        break;
      case 'circuits':
        this.beginCircuits();
        break;
      case 'maqam':
      case 'safa':
        this.card([this.continueAction]);
        void this.recite(task.recitation as RecitationId);
        break;
      case 'pray':
        this.card([act(() => this.pray())]);
        break;
      case 'drink':
        this.card([act(() => this.drink())]);
        break;
      case 'dhikr':
        this.dhikrCard();
        break;
      case 'laps':
        this.beginLaps();
        break;
      case 'hair':
        this.hairCard();
        break;
      case 'done':
        this.finish();
        break;
    }
  }

  private async wash(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([]);
    await this.pilgrim?.play('wash');
    if (turn !== this.turn) return;
    await this.pilgrim?.play('wash');
    if (turn !== this.turn) return;
    // Bathing itself is not shown.
    await this.host.fade(() => undefined);
    if (turn === this.turn) this.next();
  }

  private async putOnIhram(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([]);
    await this.pilgrim?.play([
      { pose: 'reach', move: 0.7, hold: 0.6 },
      { pose: 'stand', move: 0.6, hold: 0 },
    ]);
    if (turn !== this.turn) return;
    await this.host.fade(() => {
      if (turn !== this.turn) return;
      this.dress('check');
      // A moment to see the clothes from the front, before going on.
      this.lookAtPilgrim();
    });
    await this.wait(2.6);
    if (turn === this.turn) this.next();
  }

  private async bareShoulder(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([]);
    await this.host.fade(() => {
      if (turn !== this.turn) return;
      this.dress('line');
      this.lookAtPilgrim(-0.7);
    });
    await this.wait(2.6);
    if (turn === this.turn) this.next();
  }

  /** Turns the pilgrim, not the visitor's view, so that their front is seen. */
  private lookAtPilgrim(turn = 0.45): void {
    if (!this.host.rig.following) return;
    const { player } = this.host;
    const a = player.yaw + turn;
    this.facing = { x: player.x + Math.sin(a) * 5, z: player.z + Math.cos(a) * 5 };
  }

  private async sayThenGoOn(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([this.continueAction]);
    await this.recite(this.task.recitation as RecitationId);
    if (turn !== this.turn) return;
    await this.wait(1.1);
    if (turn === this.turn) this.next();
  }

  // ---- the road ----------------------------------------------------------------------------------------------------

  private takeTheRoad(): void {
    if (!this.progress) return;
    this.card([this.continueAction]);
    this.panel.element.hidden = true;
    this.phase = 'doing';
    this.onRoad = 0;
    this.road.open(getMiqat(this.progress.miqat));
    const turn = this.turn;
    const loop = async () => {
      while (turn === this.turn && this.onRoad >= 0) {
        await this.recite('talbiyah', (i) => (this.roadPhrase = i));
        await this.wait(0.8);
      }
    };
    void loop();
  }

  private roadPhrase = -1;

  private arriveInMakkah(): void {
    if (this.onRoad < 0 || !this.progress) return;
    this.onRoad = -1;
    this.turn++;
    this.waits = [];
    void this.host.fade(() => {
      this.road.close();
      this.panel.open();
      this.put({ level: 'ground', ...arrivalInMakkah() });
      this.enter('gate');
    });
  }

  // ---- the tawaf ------------------------------------------------------------------------------------------------------

  private async greet(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([]);
    void this.recite('takbir');
    await this.pilgrim?.play('point');
    if (turn === this.turn) this.next();
  }

  private beginCircuits(): void {
    const { player } = this.host;
    this.circuits.begin({ x: player.x, z: player.z });
    this.card([]);
    if (this.circuits.done) {
      this.next();
      return;
    }
    this.pilgrim?.setGait(this.isBrisk ? 'brisk' : 'walk');
    this.facing = null;
    this.circuitActions();
    this.showCircuits();
  }

  private circuitActions(): void {
    this.panel.setActions([
      { label: say(this.led ? 'stopWalk' : 'autoWalk'), icon: this.led ? 'pause' : 'walk', primary: true, onClick: () => this.leadRound(!this.led) },
      { label: say('circuits.next'), icon: 'skip', onClick: () => this.skipCircuit() },
    ]);
  }

  /** Walks the pilgrim round the rest of the present circuit, or lets the visitor walk. */
  private leadRound(lead: boolean): void {
    this.led = lead;
    const { player } = this.host;
    if (!lead) player.cancelWalk();
    else if (this.phase === 'here') this.walkCircuit();
    if (lead && window.matchMedia('(max-width: 719px)').matches) this.panel.setCollapsed(true);
    this.circuitActions();
    this.host.invalidate();
  }

  private walkCircuit(): void {
    const { player, reducedMotion } = this.host;
    const from = Math.hypot(player.x, player.z);
    const start = ((angleOf(player) - START_ANGLE + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    if (reducedMotion) {
      this.skipCircuit();
      return;
    }
    const way: Vec2[] = [];
    const end = Math.PI * 2 + 0.12;
    const steps = Math.max(2, Math.ceil((end - start) / 0.11));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const ease = Math.min(1, (t * (end - start)) / 0.7);
      way.push(roundKaaba(start + (end - start) * t, from + (CIRCUIT_RADIUS - from) * ease));
    }
    this.walk(way, { viewOffset: this.host.rig.following ? 0.62 : 0.3 });
  }

  private skipCircuit(): void {
    if (this.phase === 'doing') return;
    this.phase = 'doing';
    const turn = this.turn;
    void this.host.fade(() => {
      if (turn !== this.turn) return;
      const done = this.circuits.skip();
      this.put({ ...(taskSpot('line', this.who) as TaskSpot) });
      void this.circuitDone(done);
    });
  }

  private showCircuits(): void {
    const c = this.circuits;
    const names: Record<ReturnType<typeof tawafSide>, PlaceId> = { door: 'kaabaDoor', hijr: 'hijrIsmail', back: 'kaaba', yemeni: 'yemeniCorner' };
    const title = c.done ? say('circuits.done') : say('circuits.count', { n: c.current, total: CIRCUITS });
    let caption = localize(getPlaceContent(names[c.side]).name);
    if (c.warning) caption = say(c.warning === 'hijr' ? 'circuits.hijr' : 'circuits.wrongWay');
    else if (c.fraction < 0.12 && this.who === 'man') caption = say(this.isBrisk ? 'circuits.brisk' : 'circuits.normal');
    this.panel.counter.show({ total: CIRCUITS, done: c.completed, fraction: c.fraction, title, caption, warning: c.warning !== null });
  }

  /** Passing the Black Stone: the pilgrim points to it and says "Allahu akbar", then goes on. */
  private async circuitDone(count: number): Promise<void> {
    const turn = this.turn;
    this.phase = 'doing';
    this.save();
    this.panel.light(-1);
    this.host.player.cancelWalk();
    this.showCircuits();
    const stone = kaabaCorners().east;
    this.facing = stone;
    const again = this.led;
    this.host.toast(count >= CIRCUITS ? say('circuits.done') : `${RECITATIONS.takbir.phrases[0]}`, 2200);
    await this.pilgrim?.play('point');
    if (turn !== this.turn) return;
    this.facing = null;
    if (count >= CIRCUITS) {
      this.next();
      return;
    }
    this.phase = 'here';
    this.pilgrim?.setGait(this.isBrisk ? 'brisk' : 'walk');
    if (again) this.walkCircuit();
    this.host.invalidate();
  }

  private followCircuits(): void {
    if (this.phase !== 'here') return;
    const { player } = this.host;
    const was = this.circuits.side;
    const event = this.circuits.update({ x: player.x, z: player.z });
    if (event.repeat) this.host.toast(say('circuits.hijr'), 6000);
    if (event.completed) {
      void this.circuitDone(event.completed);
      return;
    }
    // Between the Yemeni Corner and the Black Stone: its words light up.
    if (this.circuits.side === 'yemeni' && was !== 'yemeni') {
      if (this.panel.element.classList.contains('is-collapsed')) this.host.toast(RECITATIONS.rabbana.phrases.join(' '), 6500);
      void this.recite('rabbana');
    }
    this.showCircuits();
    if (this.led && !player.isWalkingPath) {
      this.led = false;
      this.circuitActions();
    }
  }

  // ---- the prayer, Zamzam ------------------------------------------------------------------------------------------------

  private async pray(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([{ label: say('continue'), icon: 'skip', onClick: this.next }]);
    if (window.matchMedia('(max-width: 719px)').matches) {
      this.panel.setCollapsed(true);
      // A little from above, so that the bowing and the prostration are seen over the card.
      const { player, rig, reducedMotion } = this.host;
      const { lookAt } = this.spot ?? {};
      if (lookAt && rig.following) {
        const away = Math.hypot(lookAt.x - player.x, lookAt.z - player.z);
        player.turnTowards({ x: lookAt.x, y: player.eye.y - away * 0.36, z: lookAt.z }, reducedMotion ? 0 : 0.9);
      }
    }
    const names = { standing: 'pray.standing', bowing: 'pray.bowing', prostrating: 'pray.prostrating', sitting: 'pray.sitting', salam: 'pray.salam' } as const;
    await this.pilgrim?.play('pray', {
      onMovement: (m: Movement) => {
        if (!m.part || turn !== this.turn) return;
        this.panel.counter.show({ total: 2, done: (m.rakah ?? 1) - 1, fraction: 0.5, title: say('pray.rakah', { n: m.rakah ?? 1, total: 2 }), caption: say(names[m.part]), warning: false });
      },
    });
    if (turn === this.turn) this.next();
  }

  private async drink(): Promise<void> {
    const turn = this.turn;
    this.panel.setActions([]);
    this.pilgrim?.holdCup(true);
    await this.pilgrim?.play('drink');
    this.pilgrim?.holdCup(false);
    if (turn === this.turn) this.next();
  }

  // ---- the sa'i --------------------------------------------------------------------------------------------------------------

  private dhikrCard(): void {
    const total = 3;
    if (this.dhikrSaid >= total) this.dhikrSaid = 0;
    const action = (): CardAction[] => [
      { label: say('dhikr.action', { n: this.dhikrSaid + 1, total }), primary: true, onClick: () => void once() },
      ...(this.dhikrSaid > 0 ? [{ label: say('continue'), onClick: this.next }] : []),
    ];
    const once = async () => {
      if (this.phase === 'doing') return;
      const turn = this.turn;
      this.phase = 'doing';
      this.panel.setActions([{ label: say('continue'), onClick: this.next }]);
      if (this.dhikrSaid === 0) await this.pilgrim?.play('raiseHands');
      if (turn !== this.turn) return;
      await this.recite('dhikr');
      if (turn !== this.turn) return;
      this.dhikrSaid++;
      if (this.dhikrSaid >= total) {
        await this.pilgrim?.play('lowerHands');
        if (turn === this.turn) this.next();
        return;
      }
      await this.wait(0.8);
      if (turn !== this.turn) return;
      this.phase = 'here';
      this.panel.light(-1);
      this.panel.setActions(action());
    };
    this.card(action());
  }

  private beginLaps(): void {
    this.card([]);
    if (this.laps.done) {
      this.next();
      return;
    }
    this.facing = null;
    this.lapActions();
    this.showLaps();
  }

  private lapActions(): void {
    this.panel.setActions([
      { label: say(this.led ? 'stopWalk' : 'autoWalk'), icon: this.led ? 'pause' : 'walk', primary: true, onClick: () => this.leadAlong(!this.led) },
      { label: say('laps.next'), icon: 'skip', onClick: () => this.skipLap() },
    ]);
  }

  private leadAlong(lead: boolean): void {
    this.led = lead;
    if (!lead) this.host.player.cancelWalk();
    else if (this.phase === 'here') this.walkLap();
    if (lead && window.matchMedia('(max-width: 719px)').matches) this.panel.setCollapsed(true);
    this.lapActions();
    this.host.invalidate();
  }

  private walkLap(): void {
    if (this.host.reducedMotion) {
      this.skipLap();
      return;
    }
    const { length } = masaAxis();
    const towards = this.laps.towards;
    // Everyone keeps to the right of the way they are going.
    const side = towards === 'marwah' ? 2.6 : -2.6;
    const at = (metres: number, sideways: number) => masaPoint((towards === 'marwah' ? metres : length - metres) / length, sideways);
    const now = this.laps.fraction * (length - 2 * HILL_STAND) + HILL_STAND;
    const way: Vec2[] = [];
    for (const metres of [HILL_STAND + 12, length * 0.3, length * 0.5, length * 0.7, length - HILL_STAND - 12]) if (metres > now + 3) way.push(at(metres, side));
    way.push(hillStand(towards));
    this.walk(way, {
      paceAt: () => (this.who === 'man' && this.laps.inGreen ? HASTEN : 1),
    });
  }

  private skipLap(): void {
    if (this.phase === 'doing') return;
    this.phase = 'doing';
    const turn = this.turn;
    const hill = this.laps.towards;
    void this.host.fade(() => {
      if (turn !== this.turn) return;
      const done = this.laps.skip();
      this.put({ level: 'ground', position: hillStand(hill), lookAt: { x: 0, y: 3, z: 0 } });
      void this.lapDone(done, hill);
    });
  }

  private showLaps(): void {
    const l = this.laps;
    const to = localize(getPlaceContent(l.towards).name);
    let caption = to;
    if (l.wrongWay) caption = say('laps.wrongWay', { place: to });
    else if (l.inGreen && this.who === 'man') caption = say('laps.green');
    this.panel.counter.show({ total: LAPS, done: l.completed, fraction: l.fraction, title: say('laps.count', { n: l.current, total: LAPS }), caption, warning: l.wrongWay });
  }

  private async lapDone(count: number, hill: 'safa' | 'marwah'): Promise<void> {
    const turn = this.turn;
    this.phase = 'doing';
    this.save();
    this.host.player.cancelWalk();
    this.showLaps();
    const again = this.led;
    if (count >= LAPS) {
      await this.wait(0.8);
      if (turn === this.turn) this.next();
      return;
    }
    // On the hill: facing the Kaaba, hands raised, the same words as on Safa.
    this.facing = { x: 0, z: 0 };
    this.host.player.turnTowards({ x: 0, y: 3, z: 0 }, this.host.reducedMotion ? 0 : 0.8);
    this.host.toast(localize(getPlaceContent(hill).name), 1800);
    void this.recite('dhikr');
    await this.pilgrim?.play('dua');
    if (turn !== this.turn) return;
    this.facing = null;
    this.phase = 'here';
    if (again) this.walkLap();
    this.host.invalidate();
  }

  private followLaps(): void {
    if (this.phase !== 'here') return;
    const { player } = this.host;
    const hill = this.laps.towards;
    const event = this.laps.update({ x: player.x, z: player.z });
    if (event.completed) {
      void this.lapDone(event.completed, hill);
      return;
    }
    this.pilgrim?.setGait(this.laps.inGreen && this.who === 'man' ? 'hasten' : 'walk');
    this.showLaps();
    if (this.led && !player.isWalkingPath) {
      this.led = false;
      this.lapActions();
    }
  }

  // ---- the hair, and the end ---------------------------------------------------------------------------------------------------

  private showBarber(): void {
    if (this.barber) return;
    this.barber = new Barber(this.host.world.lightIndoors);
    this.host.scene.add(this.barber.group);
    this.barberShadow.group.visible = true;
  }

  private removeBarber(): void {
    this.barberShadow.group.visible = false;
    if (!this.barber) return;
    this.barber.group.removeFromParent();
    this.barber.dispose();
    this.barber = null;
  }

  private hairCard(): void {
    const cut = (hair: 'short' | 'shaved') => () => {
      if (this.phase === 'doing') return;
      this.phase = 'doing';
      void this.cutHair(hair);
    };
    if (this.who === 'man') {
      this.card([
        { label: say('hair.shave'), primary: true, onClick: cut('shaved') },
        { label: say('hair.shorten'), onClick: cut('short') },
      ]);
    } else this.card([{ label: say('hair.shorten'), primary: true, onClick: cut('short') }]);
  }

  private async cutHair(hair: 'short' | 'shaved'): Promise<void> {
    const turn = this.turn;
    const { pilgrim, barber, host } = this;
    if (!pilgrim || !barber) return;
    this.panel.setActions([]);
    if (this.who === 'woman') {
      // A woman's hair is not shown: she cuts a fingertip's length of it in private.
      await host.fade(() => undefined);
      await this.wait(0.6);
      if (turn === this.turn) this.next();
      return;
    }
    const chair = { x: BARBER_CHAIR.x, z: BARBER_CHAIR.z };
    const front = { x: chair.x - Math.sin(BARBER_CHAIR.facing) * 6, z: chair.z - Math.cos(BARBER_CHAIR.facing) * 6 };
    await host.fade(() => {
      if (turn !== this.turn) return;
      // In the chair, seen from the front and a little to the side.
      this.seat = { ...chair, facing: BARBER_CHAIR.facing };
      pilgrim.hold('seated');
      const view = BARBER_CHAIR.facing + 0.55;
      host.player.teleport({ x: chair.x - Math.sin(view) * 3.4, z: chair.z - Math.cos(view) * 3.4 }, { x: chair.x, y: 1.15, z: chair.z });
      host.rig.following = false;
      this.last = { x: host.player.x, z: host.player.z };
    });
    if (turn !== this.turn) return this.unseat();
    await barber.figure.play('cutHair', { rest: 'stand' });
    if (turn !== this.turn) return this.unseat();
    pilgrim.setClothes({ hair });
    await barber.figure.play('cutHair', { rest: 'stand' });
    if (turn !== this.turn) return this.unseat();
    await this.wait(0.9);
    if (turn !== this.turn) return this.unseat();
    await host.fade(() => {
      this.unseat();
      if (turn !== this.turn) return;
      // Well in front of the chair, so that the barber does not stand between the view and the pilgrim.
      host.player.teleport(front, { x: chair.x - Math.sin(BARBER_CHAIR.facing) * 20, y: 1.6, z: chair.z - Math.cos(BARBER_CHAIR.facing) * 20 });
      this.last = { x: host.player.x, z: host.player.z };
      this.next();
    });
  }

  /** Where the pilgrim sits in the barber's chair, away from where the visitor looks from. */
  private seat: { x: number; z: number; facing: number } | null = null;

  private unseat(): void {
    if (!this.seat) return;
    this.seat = null;
    this.pilgrim?.hold('stand');
    this.setFollowing(true);
  }

  private finish(): void {
    const { progress } = this;
    if (!progress) return;
    const stats = say('done.stats', { minutes: Math.max(1, Math.round(progress.seconds / 60)), km: localizeDecimal(progress.metres / 1000) });
    const extra = el('p', { className: 'journey__stats', text: stats });
    this.card(
      [
        { label: say('done.free'), primary: true, onClick: () => this.leave() },
        {
          label: say('done.again'),
          icon: 'reload',
          onClick: () => {
            clearProgress();
            this.open(null);
          },
        },
      ],
      extra
    );
    clearProgress();
    this.lookAtPilgrim(0.35);
  }

  // ---- every frame ------------------------------------------------------------------------------------------------------------------

  /** Moves the journey on; true when there is something new to draw. */
  update(dt: number): boolean {
    const { progress, pilgrim, host } = this;
    if (!progress || !pilgrim) return host.rig.follow(host.player, host.collision(), dt);
    const step = Math.min(dt, 0.1);
    const { player } = host;

    for (const w of [...this.waits]) {
      w.left -= w.scaled ? step * this.speed : step;
      if (w.left > 0) continue;
      this.waits.splice(this.waits.indexOf(w), 1);
      w.done();
    }

    if (this.onRoad >= 0) {
      this.onRoad = Math.min(1, this.onRoad + step / ROAD_SECONDS);
      this.road.update(this.onRoad, this.roadPhrase);
      if (this.onRoad >= 1) this.arriveInMakkah();
      return false;
    }

    // How far the pilgrim walked (not when they were put somewhere).
    const dx = player.x - this.last.x;
    const dz = player.z - this.last.z;
    const moved = Math.hypot(dx, dz);
    this.last = { x: player.x, z: player.z };
    if (this.task.id !== 'done') progress.seconds += step;
    if (moved < 3) progress.metres += moved;
    this.unsaved += step;
    if (this.unsaved > 8) this.save();

    if (this.phase === 'going' && this.spot) {
      const away = Math.hypot(player.x - this.spot.position.x, player.z - this.spot.position.z);
      this.panel.setDistance(away);
      if (away < this.spot.radius && !player.isWalkingPath) this.arrive();
      else if (away < Math.min(0.6, this.spot.radius)) this.arrive();
      else {
        this.routeCheck += step;
        if (this.routeCheck > 0.4) {
          this.routeCheck = 0;
          this.keepActions(player.isWalkingPath);
          // Off the marked way: a new one from here.
          if (this.markers.strayed > 6 && !player.isWalkingPath) this.markTheWay(this.spot);
        }
      }
    } else if (this.phase === 'here' && this.spot && Math.hypot(player.x - this.spot.position.x, player.z - this.spot.position.z) > this.spot.radius + 5) {
      // Wandered off before the task was done: the way back is marked.
      this.turn++;
      this.waits = [];
      this.goTo(this.spot);
    } else if (this.task.id === 'circuits') this.followCircuits();
    else if (this.task.id === 'laps') this.followLaps();

    // The figure: at the visitor's place, turning to where it walks or to what it is doing.
    const speed = this.seat || step <= 0 ? 0 : Math.min(moved / step, player.speed + 0.2);
    let heading = pilgrim.heading;
    if (this.seat) heading = this.seat.facing;
    else if (speed > 0.35) heading = Math.atan2(-dx, -dz);
    else if (this.facing) heading = Math.atan2(-(this.facing.x - player.x), -(this.facing.z - player.z));
    let turn = heading - pilgrim.group.rotation.y;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    pilgrim.heading = heading;
    const turning = Math.abs(turn) > 0.003;
    pilgrim.group.rotation.y += this.seat ? turn : turn * (1 - Math.exp(-7 * step));
    pilgrim.group.position.set(this.seat?.x ?? player.x, this.seat ? 0.02 : player.y, this.seat?.z ?? player.z);
    // Sped up, what the pilgrim does goes faster too, though never too fast to follow.
    const hurry = Math.min(2, this.speed);
    let changed = pilgrim.update(step * (pilgrim.acting ? hurry : 1), speed);
    if (this.barber) changed = this.barber.figure.update(step * hurry, 0) || changed;

    changed = host.rig.follow(player, host.collision(), step) || changed || turning || moved > 0;
    if (this.markers.shown) {
      this.markers.update(step, player, host.reducedMotion);
      changed = changed || !host.reducedMotion;
    }
    host.world.makeWayFor(this.isAtMiqat ? null : player);
    changed = this.updateShadow(step) || changed;
    return changed;
  }

  /** Keeps the walk's button in step with whether the pilgrim is being led. */
  private wasLed = false;
  private keepActions(led: boolean): void {
    if (led === this.wasLed) return;
    this.wasLed = led;
    this.goingActions();
  }

  private updateShadow(dt: number): boolean {
    const { pilgrim, host } = this;
    if (!pilgrim) return false;
    pilgrim.group.visible = host.rig.seesPilgrim || this.seat !== null;
    pilgrim.group.updateMatrixWorld(true);
    const { sun } = host.world.environment;
    const light: Vector3 = new V3().subVectors(sun.position, sun.target.position).normalize();
    const { x, z } = pilgrim.group.position;
    const floor = host.collision().groundHeight(x, z);
    this.sunCheck -= dt;
    if (this.sunCheck <= 0 && Math.hypot(this.sunFrom.x - x, this.sunFrom.z - z) > 0.45) {
      this.sunCheck = 0.12;
      this.sunFrom.set(x, 0, z);
      this.ray.set(new V3(x, floor + 0.9, z), light);
      this.ray.far = 400;
      this.sunlit = this.ray.intersectObjects(this.occluders(), false).length ? 0 : 1;
    }
    const changed = this.shadow.setSunlit(this.sunlit, dt);
    this.shadow.update(pilgrim.meshes, light, floor, x, z);
    if (this.barber) {
      const p = this.barber.figure.group.getWorldPosition(new V3());
      this.barberShadow.setSunlit(0, 1);
      this.barberShadow.update(this.barber.figure.meshes, light, 0, p.x, p.z);
    }
    return changed;
  }

  private miqatOccluders: Mesh[] | null = null;
  private occluders(): Mesh[] {
    if (!this.isAtMiqat) return this.host.world.occluders;
    if (!this.miqatOccluders) {
      this.miqatOccluders = [];
      void this.host.world.prepareMiqat().then((scene) => (this.miqatOccluders = scene.occluders));
    }
    return this.miqatOccluders;
  }

  dispose(): void {
    this.markers.dispose();
    this.shadow.dispose();
    this.barberShadow.dispose();
    this.pilgrim?.dispose();
    this.removeBarber();
  }
}

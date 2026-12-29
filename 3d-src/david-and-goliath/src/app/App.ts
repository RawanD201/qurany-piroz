import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { Disposer } from '../core/events';
import { clamp, clamp01, degToRad, smoothstep } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  ArkState,
  CaptionId,
  DawudState,
  FollowSubject,
  FrameContext,
  HotspotId,
  JalutArmyFormation,
  JalutState,
  Moment,
  ProphetLightState,
  QualityLevel,
  QualityProfile,
  Settings,
  TalutArmyFormation,
  TalutState,
  TimelineEvent,
  TownsFormation,
  ViewpointId,
  WorldControl,
  WorldSnapshot,
} from '../core/types';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CameraRig } from '../narrative/CameraRig';
import { CHAPTERS, CONFRONTATION_CHAPTER } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { Ark } from '../world/characters/Ark';
import { Crowd } from '../world/characters/Crowd';
import {
  ELDER_COLORS,
  JALUT_COLOR,
  JALUT_COLORS,
  TALUT_COLOR,
  TALUT_COLORS,
  TOWNS_COLORS,
} from '../world/characters/figures';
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
} from '../world/characters/formations';
import { SymbolicLight } from '../world/characters/SymbolicLight';
import { Effects } from '../world/effects/Effects';
import { Environment } from '../world/environment/Environment';
import { sampleGrid } from '../world/heightGrid';
import { GATHERING, PROPHET_DOOR, RIVER_HALF, SETTLEMENT, riverX } from '../world/layout';
import { Camps } from '../world/settlement/Camps';
import { Settlement } from '../world/settlement/Settlement';
import { type SharedUniforms, createSharedUniforms } from '../world/sharedUniforms';
import { createClothTexture, createGroundDetailTexture, createGroundMapTexture, createWallTextures } from '../world/textures';
import type { WebGLSupport } from './capabilities';
import { Picture } from '../gfx/PostFX';
import { fitCasters } from '../gfx/shadowOffset';
import { AdaptiveResolution, QUALITY_PROFILES, autoQuality, detectDevice, qualityProfile, type DeviceInfo } from './quality';
import { loadSettings, saveSettings } from './settings';

export interface AppOptions {
  viewport: HTMLElement;
  touchLayer: HTMLElement;
  uiRoot: HTMLElement;
  webgl: WebGLSupport;
  websiteUrl: string;
}

type Mode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'error';

/** Yields to the browser so loading progress can paint; falls back to a timer in background tabs. */
const nextFrame = () =>
  new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    requestAnimationFrame(finish);
    window.setTimeout(finish, 60);
  });

/** Jalut's height when the traditional depiction (1 Samuel 17:4) is switched on. */
const TRADITIONAL_JALUT_SCALE = 1.55;
/** Talut is drawn taller than others (2:247, "increased him ... in stature"). */
const TALUT_SCALE = 1.16;

/** World state for each moment of free exploration. */
const MOMENTS: Record<Moment, WorldSnapshot> = {
  settlement: { timeOfDay: 'morning', townspeople: 'daily', talutArmy: 'camp', talut: 'leads', jalutArmy: 'camp', jalut: 'inCamp', prophet: 'present', dawud: 'hidden', ark: 'atRest' },
  river: { timeOfDay: 'noon', townspeople: 'daily', talutArmy: 'atRiver', talut: 'leads', jalutArmy: 'camp', jalut: 'inCamp', prophet: 'hidden', dawud: 'hidden', ark: 'atRest' },
  battlefield: { timeOfDay: 'afternoon', townspeople: 'daily', talutArmy: 'field', talut: 'leads', jalutArmy: 'ranks', jalut: 'front', prophet: 'hidden', dawud: 'inRanks', ark: 'atRest' },
  aftermath: { timeOfDay: 'golden', townspeople: 'daily', talutArmy: 'victory', talut: 'leads', jalutArmy: 'gone', jalut: 'gone', prophet: 'hidden', dawud: 'victory', ark: 'atRest' },
};

const CAPTION_PANEL: Record<CaptionId, HotspotId> = {
  prophetLight: 'prophet',
  arkLight: 'ark',
  dawudLight: 'dawud',
  traditional: 'sling',
  numbers: 'army',
};

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.3, 14000);
  private readonly head = new StoryLook(this.camera);
  private shared!: SharedUniforms;
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private settlement!: Settlement;
  private camps!: Camps;
  private towns!: Crowd;
  private talutArmy!: Crowd;
  private talut!: Crowd;
  private jalutArmy!: Crowd;
  private jalut!: Crowd;
  private prophetLight!: SymbolicLight;
  private dawudLight!: SymbolicLight;
  private ark!: Ark;
  private effects!: Effects;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private collision!: Collision;
  private player!: PlayerController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly audio = new AudioManager();
  private readonly adaptive = new AdaptiveResolution();
  private picture: Picture | null = null;
  private readonly d = new Disposer();
  private readonly textures: THREE.Texture[] = [];
  private roles!: ReturnType<typeof talutRoles>;
  private jLayout!: ReturnType<typeof jalutLayout>;
  private mode: Mode = 'loading';
  private moment: Moment = 'settlement';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  private viewportH = 800;
  // Story state (what each actor is doing).
  private townsF: TownsFormation = 'hidden';
  private talutArmyF: TalutArmyFormation = 'hidden';
  private talutS: TalutState = 'hidden';
  private jalutS: JalutState = 'hidden';
  private dawudS: DawudState = 'hidden';
  private eventCaption: CaptionId | null = null;
  private shownCaption: CaptionId | null = null;
  private timers: Array<{ at: number; fn: () => void }> = [];
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly dust1: Array<[number, number]> = [];
  private readonly dust2: Array<[number, number]> = [];
  private readonly splash: Array<[number, number]> = [];
  /** Dev only: when set, the camera is placed here instead of following the player. */
  debugCam: { pos: [number, number, number]; target: [number, number, number] } | null = null;

  constructor(private readonly opts: AppOptions) {
    registerLocales();
  }

  // ======================================================================== init

  async init(): Promise<void> {
    this.ui = new UI({
      root: this.opts.uiRoot,
      actions: this.actions,
      settings: this.settings,
      isTouch: false,
      chapters: CHAPTERS,
      viewpoints: VIEWPOINT_IDS,
      hotspots: HOTSPOTS,
      websiteUrl: this.opts.websiteUrl,
    });
    if (!this.opts.webgl.ok) {
      this.mode = 'error';
      this.ui.showError('webgl', this.opts.webgl.reason);
      return;
    }
    this.ui.setLoading(0.03, t('loading.title'));
    await nextFrame();

    // The picture pass smooths edges itself; only the low level draws straight to the screen.
    const early = this.settings.quality === 'auto' ? autoQuality() : this.settings.quality;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: early === 'low', powerPreference: 'high-performance', stencil: false, alpha: false });
    } catch (err) {
      this.mode = 'error';
      this.ui.showError('webgl', String(err));
      return;
    }
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.device = detectDevice(gl);
    this.autoLevel = autoQuality(gl);
    this.quality = this.resolveQuality();
    this.picture = new Picture(this.renderer);
    this.adaptive.setMin(this.quality.minPixelRatio / this.quality.maxPixelRatio);
    this.ui.setQualityLabel(t(`settings.quality.${this.autoLevel}`));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.renderer.domElement);
    this.applyPixelRatio();

    this.shared = createSharedUniforms();
    this.shared.uQuality.value = this.quality.level === 'low' ? 0 : this.quality.level === 'medium' ? 1 : 2;

    this.ui.setLoading(0.1, t('loading.terrain'));
    await nextFrame();
    const low = this.quality.level === 'low';
    const detail = createGroundDetailTexture(256);
    const groundMap = createGroundMapTexture(low ? 1024 : 2048);
    const cloth = createClothTexture(128);
    this.textures.push(detail, groundMap, cloth);
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene, detail, groundMap });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);
    const grid = this.env.grid;
    const ground = (x: number, z: number) => sampleGrid(grid, x, z);

    this.ui.setLoading(0.42, t('loading.settlement'));
    await nextFrame();
    const wall = createWallTextures(low ? 256 : 512);
    this.textures.push(wall.map, wall.normalMap);
    this.settlement = new Settlement({ shared: this.shared, quality: this.quality, wallMap: wall.map, wallNormal: wall.normalMap, grid });
    this.camps = new Camps({ shared: this.shared, grid, cloth });
    this.scene.add(this.settlement.object, this.camps.object);

    this.ui.setLoading(0.6, t('loading.people'));
    await nextFrame();
    const q = this.quality;
    this.roles = talutRoles(q.talutArmy, q.talutFew);
    this.jLayout = jalutLayout(q.jalutArmy);
    const roles = this.roles;
    this.towns = new Crowd({
      name: 'Townspeople',
      shared: this.shared,
      ground,
      count: q.townspeople,
      colors: (i) => (i < ELDERS ? ELDER_COLORS[i % ELDER_COLORS.length] : TOWNS_COLORS[i % TOWNS_COLORS.length]),
      lite: false,
      castShadow: q.level !== 'low',
      hotspot: () => 'leaders',
    });
    this.talutArmy = new Crowd({
      name: 'TalutArmy',
      shared: this.shared,
      ground,
      count: q.talutArmy,
      colors: (i) => TALUT_COLORS[i % TALUT_COLORS.length],
      spear: (i) => ((i * 2654435761) >>> 0) % 100 < 42,
      standardBearers: roles.standardBearers,
      standardColors: [0xc8b48a, 0xb8a27a, 0xd0c09a].map((c) => new THREE.Color(c)),
      cloth,
      lite: true,
      castShadow: q.crowdShadows,
      hotspot: (i) => (this.talutArmyF === 'camp' || this.talutArmyF === 'march' ? 'army' : isFew(this.roles, i) ? 'few' : 'drank'),
    });
    // Dawud is one of the few, but he is NEVER drawn as a figure: only as a light.
    this.talutArmy.setGhost(roles.dawud, true);
    this.talut = new Crowd({ name: 'Talut', shared: this.shared, ground, count: 1, colors: () => TALUT_COLOR, lite: false, castShadow: q.level !== 'low', hotspot: () => 'talut', scale: () => TALUT_SCALE });
    this.jalutArmy = new Crowd({
      name: 'JalutArmy',
      shared: this.shared,
      ground,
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
    this.jalut = new Crowd({ name: 'Jalut', shared: this.shared, ground, count: 1, colors: () => JALUT_COLOR, lite: false, castShadow: q.level !== 'low', hotspot: () => 'jalut' });
    this.prophetLight = new SymbolicLight({ name: 'ProphetLight', shared: this.shared, hotspot: 'prophet', color: 0xfff6e2, halo: 0xffe6b8, size: [1.5, 2.3], motes: 28, lightIntensity: 14 });
    this.prophetLight.position.set(PROPHET_DOOR.x, ground(PROPHET_DOOR.x, PROPHET_DOOR.z) + 1.25, PROPHET_DOOR.z);
    this.dawudLight = new SymbolicLight({ name: 'DawudLight', shared: this.shared, hotspot: 'dawud', color: 0xfff8ea, halo: 0xffdca0, size: [1.4, 2.2], motes: 36, lightIntensity: 22 });
    this.ark = new Ark(this.shared, ground, Settlement.platformTop(grid));
    this.scene.add(this.towns.object, this.talutArmy.object, this.talut.object, this.jalutArmy.object, this.jalut.object, this.prophetLight.object, this.dawudLight.object, this.ark.object);

    this.ui.setLoading(0.8, t('loading.effects'));
    await nextFrame();
    this.effects = new Effects({ shared: this.shared, quality: this.quality });
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, groundHeight: ground, getMoment: () => this.moment });
    this.scene.add(this.effects.object, this.markers.object);

    this.collision = new Collision(grid);
    const locale = getLocale();
    this.input = new InputManager({
      view: this.opts.viewport,
      overlay: this.opts.touchLayer,
      camera: this.camera,
      language: locale.code,
      direction: locale.dir,
      reducedMotion: () => this.settings.reducedMotion,
      notify: (text) => this.ui.toast(text),
    });
    this.input.setLookSettings(this.settings.lookSensitivity, this.settings.reverseDrag);
    this.ui.setTouchActive(this.input.touchActive);
    this.player = new PlayerController(this.camera, this.collision);
    this.input.controls.enableWalking({ renderer: this.renderer, scene: this.scene, ...this.player.walking });
    this.player.walker.speedMultiplier = this.settings.walkSpeed;
    this.picker = new Picker({
      getObjects: () => [...this.markers.pickables, ...this.prophetLight.pickables, ...this.dawudLight.pickables, ...this.ark.pickables],
      getCrowds: () => [this.talut, this.jalut, this.towns, this.talutArmy, this.jalutArmy],
      getObstacles: () => this.collision.obstacles,
      groundHeight: (x, z) => this.groundAt(x, z),
    });
    this.rig = new CameraRig({ groundHeight: (x, z) => this.groundAt(x, z), getFocus: (s, out) => this.world.getFocus(s, out) });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Opening scene behind the intro: the settlement on a morning, seen from the east.
    this.setMoment('settlement');
    this.player.teleport(-560, 70, degToRad(102), degToRad(3));
    this.resize();

    this.ui.setLoading(0.92, t('loading.effects'));
    await nextFrame();
    try {
      this.picture.ready(this.quality.level);
      fitCasters(this.scene);
      this.renderer.compile(this.scene, this.camera);
      this.renderer.setRenderTarget(null);
    } catch {
      /* compile is an optimisation only */
    }
    this.ui.setLoading(1, t('loading.ready'));
    this.applySettings(this.settings, true);
    this.ui.hideLoading();
    this.setMode('intro');
    this.ui.showIntro();
    this.last = performance.now();
    this.running = true;
    this.raf = requestAnimationFrame(this.frame);
  }

  private resolveQuality(): QualityProfile {
    const level = this.settings.quality === 'auto' ? this.autoLevel : this.settings.quality;
    const base = qualityProfile(level);
    return { ...base, shadows: base.shadows && this.settings.shadows };
  }

  private applyPixelRatio(): void {
    const dpr = this.device?.dpr ?? window.devicePixelRatio ?? 1;
    const scale = this.settings.resolutionScale * (this.settings.adaptiveResolution ? this.adaptive.scale : 1);
    const pr = clamp(Math.min(dpr, this.quality.maxPixelRatio) * scale, 0.5, 3);
    if (Math.abs(this.renderer.getPixelRatio() - pr) > 0.01) {
      this.renderer.setPixelRatio(pr);
      this.resize();
    }
  }

  private groundAt(x: number, z: number): number {
    return sampleGrid(this.env.grid, x, z);
  }

  // ======================================================================== story state

  private positions(c: Crowd): Pos[] {
    return c.agents.map((a) => ({ x: a.x, z: a.z }));
  }

  private setTowns(f: TownsFormation, instant: boolean): void {
    this.townsF = f;
    this.towns.apply(townsPlans(f, this.towns.count, instant));
  }

  private setTalutArmy(f: TalutArmyFormation, instant: boolean): void {
    this.talutArmyF = f;
    this.talutArmy.apply(talutArmyPlans(f, this.roles, instant, this.positions(this.talutArmy)));
    this.camps.setVisible(0, f !== 'hidden');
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
    this.camps.setVisible(1, f !== 'hidden');
  }

  private setJalut(s: JalutState, instant: boolean): void {
    this.jalutS = s;
    if (s !== 'fallen') this.jalut.hideAll();
    this.jalut.applyOne(0, jalutPlan(s, instant));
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
  }

  private clearTimers(): void {
    this.timers = [];
  }

  private schedule(seconds: number, fn: () => void): void {
    this.timers.push({ at: this.time + seconds, fn });
  }

  private applyWorld(s: WorldSnapshot): void {
    this.clearTimers();
    this.effects.reset();
    this.env.timeOfDay.set(s.timeOfDay, 0);
    this.setTowns(s.townspeople, true);
    // Talut follows the army's formation when he leads it.
    this.talutS = s.talut;
    this.setTalutArmy(s.talutArmy, true);
    this.setTalut(s.talut, true);
    this.setJalutArmy(s.jalutArmy, true);
    this.setJalut(s.jalut, true);
    this.setProphet(s.prophet, true);
    this.setDawud(s.dawud, true);
    this.setArk(s.ark, true);
    this.eventCaption = null;
    this.updateJalutScale();
  }

  private setMoment(m: Moment): void {
    this.moment = m;
    this.applyWorld(MOMENTS[m]);
    this.ui?.setFreeMoment(m);
  }

  private updateJalutScale(): void {
    this.jalut?.setScale(0, this.settings.traditionalDepiction ? TRADITIONAL_JALUT_SCALE : 1);
  }

  // ======================================================================== world facade

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.applyWorld(s);
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name, e.seconds ?? 0);
          break;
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
        case 'confrontation':
          this.confrontation();
          break;
        case 'audio':
          this.audio.cue(e.cue, e.cue === 'rout' ? this.distanceTo(this.jalutArmy.focus(this.tmpV2)) : 0);
          break;
        case 'caption':
          this.eventCaption = e.caption;
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref);
          break;
      }
    },
    getFocus: (subject: FollowSubject, out) => {
      switch (subject) {
        case 'townspeople':
          return this.towns.focus(out);
        case 'talut':
          return this.talut.position(0, out).setY(out.y + 1.6);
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
    },
    groundHeight: (x, z) => this.groundAt(x, z),
  };

  private distanceTo(p: THREE.Vector3): number {
    return this.camera.position.distanceTo(p);
  }

  /**
   * "And David slew Goliath" (2:251). The Quran does not say how; by default
   * this is staged only as a brightening of the light and Jalut's fall, seen
   * at a distance. With the traditional depiction on, a sling and a stone's
   * arc (1 Samuel 17) are shown instead — always captioned as such.
   */
  private confrontation(): void {
    const from = this.tmpV.copy(this.dawudLight.position);
    const jp = this.jalut.position(0, new THREE.Vector3());
    const scale = this.settings.traditionalDepiction ? TRADITIONAL_JALUT_SCALE : 1;
    if (this.settings.traditionalDepiction) {
      this.audio.cue('sling', this.distanceTo(from));
      this.effects.playSling(from.clone().setY(from.y + 0.2), jp.clone().setY(jp.y + 1.62 * scale), 2.0, 0.6, () => this.jalutFalls());
    } else {
      this.dawudLight.pulse(0.7);
      this.audio.cue('reveal');
      this.schedule(2.6, () => this.jalutFalls());
    }
  }

  private jalutFalls(): void {
    if (this.jalutS === 'fallen') return;
    this.jalutS = 'fallen';
    this.jalut.applyOne(0, jalutPlan('fallen', false));
    const p = this.jalut.position(0, new THREE.Vector3());
    this.audio.cue('fall', this.distanceTo(p));
    this.schedule(1.1, () => this.effects.puff(p.x - 1.2, p.y, p.z, 1));
  }

  // ======================================================================== modes

  private setMode(mode: Mode): void {
    this.mode = mode;
    this.ui.setMode(mode);
    this.markers?.setVisible(mode === 'free');
    this.updateInputMode();
    if (mode !== 'free') this.ui.setCrosshair(false);
  }

  private updateInputMode(): void {
    if (!this.input || !this.ui) return;
    if (this.ui.blocking || this.mode === 'loading' || this.mode === 'error' || this.mode === 'complete' || this.mode === 'intro') {
      this.input.setMode('menu');
    } else if (this.mode === 'guided') {
      this.input.setMode('cinematic');
    } else {
      this.input.setMode('free');
    }
    const free = this.mode === 'free' && !this.ui.blocking;
    this.ui.setCrosshair(free && this.input.pointerLocked);
  }

  private startGuided(index: number): void {
    void this.audio.unlock();
    this.ui.closeInfo();
    this.setMode('guided');
    this.director.start(index);
    this.ui.setChapter(this.director.state.chapterIndex);
  }

  /** The story lets go of the camera, and the view gets the width it has for exploring. */
  private lookFreely(): void {
    this.head.release();
    this.camera.fov = fieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }

  private enterFree(spawn?: { x: number; z: number; yawDeg: number }, moment?: Moment): void {
    void this.audio.unlock();
    this.director.stop();
    this.speak(null);
    this.ui.showKeyVerse(null);
    this.eventCaption = null;
    this.lookFreely();
    if (moment) this.setMoment(moment);
    if (spawn) this.player.teleport(spawn.x, spawn.z, degToRad(spawn.yawDeg), 0);
    else this.player.syncFromCamera(this.camera);
    this.setMode('free');
    this.ui.setFreeMoment(this.moment);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      const vp = VIEWPOINTS.find((v) => v.id === 'gathering');
      this.enterFree(vp ? { x: vp.x, z: vp.z, yawDeg: vp.yawDeg } : undefined, 'settlement');
    },
    resume: () => {
      this.updateInputMode();
      this.audio.resume();
    },
    openPause: () => {
      this.ui.openPause();
      this.updateInputMode();
    },
    restart: () => this.startGuided(0),
    exitGuided: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : null;
      this.enterFree(undefined, ch?.exploreSpawn.moment);
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    },
    exploreHere: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : null;
      this.enterFree(ch ? ch.exploreSpawn : undefined, ch?.exploreSpawn.moment ?? this.moment);
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    },
    selectChapter: (i) => this.startGuided(i),
    guidedTogglePause: () => {
      this.director.togglePause();
      if (this.director.state.paused) this.speak(null);
    },
    guidedNext: () => this.director.next(),
    guidedPrev: () => this.director.prev(),
    guidedReplay: () => this.director.replay(),
    returnToWebsite: () => window.location.assign(this.opts.websiteUrl),
    goToViewpoint: (id: ViewpointId) => {
      const vp = VIEWPOINTS.find((v) => v.id === id);
      if (!vp) return;
      this.player.teleport(vp.x, vp.z, degToRad(vp.yawDeg), degToRad(vp.pitchDeg));
    },
    freeMoment: (m: Moment) => {
      void this.audio.unlock();
      this.setMoment(m);
      this.ui.toast(t('toast.moment', { name: getLocale().moments[m].name }));
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    },
    replayConfrontation: () => this.startGuided(CONFRONTATION_CHAPTER),
    openHotspot: (id) => {
      this.ui.openInfo(id);
      this.audio.cue('uiOpen');
    },
    settingsChanged: (s) => this.applySettings(s, false),
    overlayChanged: () => {
      if (!this.ui) return; // called while the UI is still being constructed
      this.updateInputMode();
      if (this.ui.blocking && (this.mode === 'free' || this.mode === 'guided')) this.audio.suspend();
      else this.audio.resume();
    },
  };

  private applySettings(s: Settings, initial: boolean): void {
    const prev = this.settings;
    this.settings = { ...s };
    saveSettings(this.settings);
    this.ui.setSettings(this.settings);
    this.audio.setVolumes({ master: s.masterVolume, ambience: s.ambienceVolume, effects: s.effectsVolume, muted: s.muted });
    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);
    if (this.player) this.player.walker.speedMultiplier = s.walkSpeed;
    if (this.rig) this.rig.reducedMotion = s.reducedMotion;
    if (this.director) this.director.autoAdvance = s.autoAdvance;
    if (!s.narrationVoice) this.speak(null);
    if (!this.env) return;
    if (!initial && prev.traditionalDepiction !== s.traditionalDepiction) {
      this.updateJalutScale();
      this.ui.toast(s.traditionalDepiction ? t('toast.traditionalOn') : t('toast.traditionalOff'));
    }
    if (!initial && prev.quality !== s.quality) {
      const level = s.quality === 'auto' ? this.autoLevel : s.quality;
      if (level !== this.quality.level) {
        // Geometry density, crowd sizes and texture sizes depend on the level: rebuild by reloading.
        window.setTimeout(() => window.location.reload(), 150);
        return;
      }
    }
    if (!initial && prev.shadows !== s.shadows) {
      this.quality = this.resolveQuality();
      this.env.setQuality(this.quality);
      this.env.setShadowsEnabled(s.shadows);
    }
    if (!s.adaptiveResolution) this.adaptive.reset();
    this.applyPixelRatio();
  }

  // ======================================================================== wiring

  private wireDirector(): void {
    this.director.on('chapterStart', ({ index }) => {
      this.ui.setChapter(index);
      this.speak(null);
    });
    this.director.on('narration', ({ chapterIndex, lineIndex }) => {
      this.ui.showNarration(lineIndex);
      if (this.settings.narrationVoice) this.speak(this.ui.narrationLine(chapterIndex, lineIndex));
    });
    this.director.on('finished', () => {
      this.speak(null);
      this.mode = 'complete';
      this.ui.showCompletion();
      this.updateInputMode();
    });
  }

  private wireInput(): void {
    const toNdc = (x: number, y: number) => {
      const r = this.renderer.domElement.getBoundingClientRect();
      return { nx: ((x - r.left) / r.width) * 2 - 1, ny: -(((y - r.top) / r.height) * 2 - 1) };
    };
    this.input.onSelect((x, y) => {
      if (this.mode !== 'free' && this.mode !== 'guided') return;
      if (this.ui.blocking) return;
      void this.audio.unlock();
      const { nx, ny } = toNdc(x, y);
      const hit = this.picker.pick(nx, ny, this.camera);
      if (hit) {
        this.ui.openInfo(hit.hotspot);
        this.audio.cue('uiOpen');
        return;
      }
    });
    this.input.onHover((x, y) => {
      this.hoverPos = x === null || y === null ? null : { x, y };
    });
    this.input.onPointerLockChange(() => this.updateInputMode());
    this.input.onShortcut((a) => this.onShortcut(a));
  }

  private onShortcut(a: ShortcutAction): void {
    if (this.mode === 'loading' || this.mode === 'error') return;
    if (a === 'escape') {
      if (!this.ui.handleEscape() && (this.mode === 'free' || this.mode === 'guided')) this.actions.openPause();
      return;
    }
    if (this.ui.blocking && a !== 'mute') return;
    switch (a) {
      case 'pause':
        if (this.mode === 'free' || this.mode === 'guided') this.actions.openPause();
        break;
      case 'help':
        this.ui.openHelp();
        break;
      case 'mute':
        this.applySettings({ ...this.settings, muted: !this.settings.muted }, false);
        this.ui.toast(this.settings.muted ? t('toast.muted') : t('toast.unmuted'));
        break;
      case 'chapters':
        this.ui.openChapters();
        break;
      case 'verses':
        if (this.mode === 'guided') {
          const ch = CHAPTERS[this.director.state.chapterIndex];
          this.ui.openVerses(ch.refs, getLocale().chapters[ch.id].title);
        } else this.ui.openPassages();
        break;
      case 'interact':
        if (this.mode === 'free') {
          const hit = this.picker.pick(0, 0, this.camera);
          if (hit) this.ui.openInfo(hit.hotspot);
        }
        break;
      case 'skip':
        if (this.mode === 'guided') this.director.next();
        break;
      case 'prev':
        if (this.mode === 'guided') this.director.prev();
        break;
      case 'replay':
        if (this.mode === 'guided') this.director.replay();
        break;
      case 'togglePlay':
        if (this.mode === 'guided') this.actions.guidedTogglePause();
        break;
    }
  }

  private wirePage(): void {
    this.d.listen(window, 'resize', () => this.resize());
    this.d.listen(window, 'orientationchange', () => window.setTimeout(() => this.resize(), 250));
    this.d.listen(document, 'visibilitychange', () => {
      if (document.hidden) {
        this.audio.suspend();
        this.speak(null);
        if (this.mode === 'guided' && !this.director.state.paused) this.director.pause();
      } else {
        this.last = performance.now();
        if (!this.ui.blocking) this.audio.resume();
      }
    });
    this.d.listen(window, 'pagehide', () => this.audio.suspend());
    const canvas = this.renderer.domElement;
    this.d.listen(canvas, 'webglcontextlost', ((e: Event) => {
      e.preventDefault();
      this.running = false;
      cancelAnimationFrame(this.raf);
      this.audio.suspend();
      this.mode = 'error';
      this.ui.showError('context-lost');
    }) as EventListener);
  }

  private resize(): void {
    if (!this.renderer) return;
    const w = this.opts.viewport.clientWidth || window.innerWidth;
    const h = this.opts.viewport.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    if (this.mode !== 'guided' && this.mode !== 'complete') this.camera.fov = fieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.viewportH = h * this.renderer.getPixelRatio();
  }

  // ======================================================================== speech (optional narrator voice)

  private speak(text: string | null): void {
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (!synth) return;
    try {
      synth.cancel();
      if (!text || !this.settings.narrationVoice || this.settings.muted) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = getLocale().code;
      u.rate = 0.95 * this.settings.playbackSpeed;
      u.volume = clamp01(this.settings.masterVolume);
      synth.speak(u);
    } catch {
      /* speech unavailable */
    }
  }

  // ======================================================================== frame loop

  private readonly frame = (now: number): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const realDt = Math.min(0.25, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    try {
      this.tick(realDt);
    } catch (err) {
      if (!this.failed) {
        this.failed = true;
        console.error(err);
        this.running = false;
        this.mode = 'error';
        this.ui.showError('generic', String(err));
      }
    }
  };

  /** Dev only: advance by `seconds` at a fixed step and render (works while the tab is hidden). */
  step(seconds = 0, fps = 30): void {
    const n = Math.max(1, Math.round(seconds * fps));
    for (let i = 0; i < n; i++) this.tick(1 / fps, i === n - 1);
  }

  private tick(realDt: number, render = true): void {
    const inWorld = this.mode === 'free' || this.mode === 'guided' || this.mode === 'intro' || this.mode === 'complete';
    const modalPaused = this.ui.blocking && this.mode !== 'intro';
    const guidedPaused = this.mode === 'guided' && this.director.state.paused;
    // The guided journey can play faster; the step keeps its cap so the world stays stable.
    const speed = this.mode === 'guided' ? this.settings.playbackSpeed : 1;
    const dt = !inWorld || modalPaused || guidedPaused ? 0 : Math.min(realDt * speed, 0.1);
    this.time += dt;

    const snap = this.input.consume(realDt);
    if (this.mode === 'guided') {
      // The visitor can turn their head while the story leads the camera.
      this.head.look(snap.lookYaw, snap.lookPitch);
      this.head.before();
      this.director.update(modalPaused ? 0 : Math.min(realDt * speed, 0.1), this.camera);
      this.head.after(this.director.state.paused ? 0 : realDt);
      this.input.controls.storyPaused = this.director.state.paused;
      const st = this.director.state;
      const view: GuidedView = {
        chapterIndex: st.chapterIndex,
        chapterCount: CHAPTERS.length,
        paused: st.paused,
        progress: st.duration > 0 ? st.time / st.duration : 0,
        chapterEnded: st.chapterEnded,
        // The countdown runs on the journey clock; show it in real seconds.
        autoAdvanceIn: this.director.autoAdvanceIn === null ? null : this.director.autoAdvanceIn / speed,
        canPrev: st.chapterIndex > 0,
        canNext: st.chapterIndex < CHAPTERS.length - 1,
      };
      this.ui.updateGuided(view);
    } else if (this.mode === 'free') {
      this.player.update(dt, snap);
      if (dt > 0 && this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    } else if (this.mode === 'intro' && !this.settings.reducedMotion) {
      // Gentle idle drift behind the intro screen.
      this.player.yaw += realDt * 0.01;
      this.player.update(0, { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0 });
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }

    // Scheduled moments (world time; they wait while paused).
    if (this.timers.length) {
      const due = this.timers.filter((x) => x.at <= this.time);
      if (due.length) {
        this.timers = this.timers.filter((x) => x.at > this.time);
        for (const x of due) x.fn();
      }
    }

    const sh = this.shared;
    sh.uTime.value = this.time;
    sh.uCameraPos.value.copy(this.camera.position);
    // Shadows: sharp around what the camera looks at; wider when it is high above the ground.
    const cam = this.camera.position;
    const above = cam.y - this.groundAt(cam.x, cam.z);
    this.camera.getWorldDirection(this.tmpV);
    const reach = above > 40 ? 160 : 55;
    this.tmpV2.set(cam.x + this.tmpV.x * reach, this.groundAt(cam.x + this.tmpV.x * reach, cam.z + this.tmpV.z * reach), cam.z + this.tmpV.z * reach);
    this.env.setShadowFocus(this.tmpV2, above > 40 ? 320 : 140);

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.env.update(ctx);
    this.settlement.update(ctx);
    this.camps.update(ctx, this.env.timeOfDay.daylight);
    this.towns.update(ctx);
    this.talutArmy.update(ctx);
    this.talut.update(ctx);
    this.jalutArmy.update(ctx);
    this.jalut.update(ctx);
    // The symbolic lights.
    this.prophetLight.update(ctx);
    if (this.dawudS === 'kingship') {
      this.dawudLight.position.set(KINGSHIP_FOCUS.x, this.groundAt(KINGSHIP_FOCUS.x, KINGSHIP_FOCUS.z) + 1.3, KINGSHIP_FOCUS.z);
    } else {
      this.talutArmy.position(this.roles.dawud, this.dawudLight.position);
      this.dawudLight.position.y += 1.25;
    }
    this.dawudLight.update(ctx);
    this.ark.update(ctx);
    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.effects.setViewportScale(scale);
    this.prophetLight.setViewportScale(scale);
    this.dawudLight.setViewportScale(scale);
    this.updateEffects(ctx);
    this.markers.update(ctx);
    this.updateCaption();

    if (this.mode === 'free') {
      this.updateHover(realDt);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    this.updateAudio(realDt);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) this.picture?.render(this.scene, this.camera, this.adaptive.exhausted ? 'low' : this.quality.level);
  }

  private updateEffects(ctx: FrameContext): void {
    this.dust1.length = 0;
    this.dust2.length = 0;
    this.splash.length = 0;
    const reduced = ctx.reducedMotion;
    this.talutArmy.sampleWalking(reduced ? 10 : 36, this.dust1);
    this.jalutArmy.sampleWalking(reduced ? 14 : 60, this.dust2);
    for (const [x, z] of this.dust1) if (Math.abs(x - riverX(z)) < RIVER_HALF) this.splash.push([x, z]);
    // Feet raise dust on the dry road and field, not on the green river banks.
    const dustIn = this.dust1.filter(([x, z]) => Math.abs(x - riverX(z)) > 90);
    this.env.timeOfDay.dust = clamp01(this.jalutArmy.walkingCount / 600) * 0.6;
    this.effects.update(ctx, {
      ground: (x, z) => this.groundAt(x, z),
      dust: [
        { points: dustIn.slice(0, 18), strength: 0.2 },
        { points: this.dust2, strength: 0.9 },
      ],
      splashes: this.splash.slice(0, 24),
      fires: this.camps.fires,
      fireLevel: this.camps.fireLevel,
      wind: this.env.timeOfDay.wind,
    });
  }

  /** The caption shown now: a timed one from the chapter, or the traditional-depiction label whenever its elements are visible. */
  private updateCaption(): void {
    let c: CaptionId | null = this.mode === 'guided' ? this.eventCaption : null;
    if (!c && this.settings.traditionalDepiction && (this.mode === 'guided' || this.mode === 'free')) {
      const jalutShown = this.jalutS === 'front' || this.jalutS === 'advance' || this.jalutS === 'fallen';
      if (jalutShown && this.distanceTo(this.jalut.position(0, this.tmpV)) < 900) c = 'traditional';
    }
    if (c !== this.shownCaption) {
      this.shownCaption = c;
      this.ui.showCaption(c);
    }
  }

  /** Panel to open from a caption's "Why?" button. */
  static captionPanel(c: CaptionId): HotspotId {
    return CAPTION_PANEL[c];
  }

  private updateHover(realDt: number): void {
    this.hoverTimer -= realDt;
    if (this.hoverTimer > 0) return;
    this.hoverTimer = 0.12;
    if (this.ui.blocking) return;
    let nx: number | null = null;
    let ny: number | null = null;
    if (this.input.pointerLocked) {
      nx = 0;
      ny = 0;
    } else if (this.hoverPos) {
      const r = this.renderer.domElement.getBoundingClientRect();
      nx = ((this.hoverPos.x - r.left) / r.width) * 2 - 1;
      ny = -(((this.hoverPos.y - r.top) / r.height) * 2 - 1);
    }
    const hit = nx === null || ny === null ? null : this.picker.pick(nx, ny, this.camera);
    const id = hit && hit.distance < 2500 ? hit.hotspot : null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.markers.setHighlighted(id);
    }
    this.ui.setHoverLabel(id ? t('free.inspect', { name: getLocale().hotspots[id].title }) : null);
    this.input.controls.setPickable(id !== null);
  }

  private updateAudio(realDt: number): void {
    const cam = this.camera.position;
    this.camera.getWorldDirection(this.tmpV);
    const e = Math.hypot((cam.x - SETTLEMENT.x) / SETTLEMENT.a, (cam.z - SETTLEMENT.z) / SETTLEMENT.b);
    const height = cam.y - this.groundAt(cam.x, cam.z);
    const low = 1 - smoothstep(20, 90, height);
    const riverD = Math.abs(cam.x - riverX(cam.z)) - RIVER_HALF;
    let marching = 0;
    for (const c of [this.talutArmy, this.jalutArmy]) {
      const n = c.walkingCount;
      if (n === 0) continue;
      const f = c.walkingFocus(this.tmpV2);
      marching = Math.max(marching, clamp01(n / 120) * clamp01(1 - this.distanceTo(f) / 380));
    }
    let fire = 0;
    if (this.camps.fireLevel > 0.05) {
      for (const f of this.camps.fires) fire = Math.max(fire, clamp01(1 - Math.hypot(f.x - cam.x, f.z - cam.z) / 60));
      fire *= this.camps.fireLevel;
    }
    this.audio.update(
      {
        listener: cam,
        forward: this.tmpV,
        daylight: this.env.timeOfDay.daylight,
        wind: this.env.timeOfDay.wind,
        nearSettlement: (1 - smoothstep(1.0, 2.6, e)) * low * (this.townsF === 'hidden' ? 0.3 : 1),
        nearRiver: clamp01(1 - riverD / 70) * low,
        marching,
        fire,
        walkSpeed: this.mode === 'free' ? this.player.walkIntensity : 0,
        surface: this.mode === 'free' ? this.player.surface : 'none',
      },
      realDt,
    );
  }

  // ======================================================================== teardown

  dispose(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.speak(null);
    this.d.dispose();
    this.director?.dispose();
    this.input?.dispose();
    this.markers?.dispose();
    this.effects?.dispose();
    for (const c of [this.towns, this.talutArmy, this.talut, this.jalutArmy, this.jalut]) c?.dispose();
    this.prophetLight?.dispose();
    this.dawudLight?.dispose();
    this.ark?.dispose();
    this.camps?.dispose();
    this.settlement?.dispose();
    this.env?.dispose();
    for (const tx of this.textures) tx.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

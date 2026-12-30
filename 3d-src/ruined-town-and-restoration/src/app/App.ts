import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { Bodies } from '../controls/solid/bodies';
import { CameraGuard } from '../controls/solid/guard';
import { Disposer } from '../core/events';
import { clamp, clamp01, degToRad, easeInOutSine, smooth01 } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  FollowSubject,
  FrameContext,
  FreeScene,
  HotspotDefinition,
  HotspotId,
  QualityLevel,
  QualityProfile,
  Settings,
  StorySnapshot,
  TimelineEvent,
  ViewpointId,
  WorldControl,
} from '../core/types';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CAMERA_ROOM, CameraRig } from '../narrative/CameraRig';
import { CHAPTERS, RESTORATION_CHAPTER } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { Donkey } from '../world/characters/Donkey';
import { Traveller } from '../world/characters/Traveller';
import { Birds } from '../world/effects/Birds';
import { Environment } from '../world/environment/Environment';
import { sampleGrid } from '../world/heightGrid';
import { LOCATIONS, TOWN_RADIUS } from '../world/layout';
import { Provisions } from '../world/props/Provisions';
import { RuinedTown } from '../world/ruins/RuinedTown';
import { createFooting } from '../world/ruins/footing';
import { createSharedUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { createGroundDetailTexture, createGroundMapTexture, createStoneTextures } from '../world/textures';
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

/** Where free exploration starts: on the road below the town, looking up at the ruins. */
const FREE_START = VIEWPOINTS.find((v) => v.id === 'gate') ?? VIEWPOINTS[0];

/** The three moments offered in free exploration. */
const FREE_SCENES: Record<FreeScene, StorySnapshot> = {
  ruins: { timeOfDay: 'morning', traveller: 'hidden', donkey: 'hidden', provisions: false, years: 0, life: 0 },
  hundred: { timeOfDay: 'afternoon', traveller: 'veiled', donkey: 'remains', provisions: true, years: 100, life: 0 },
  restored: { timeOfDay: 'golden', traveller: 'risen', donkey: 'restored', provisions: true, years: 100, life: 1 },
};

/** Seconds per passing day and per passing season during the hundred years (slow, smooth — no flashing). */
const DAY_SECONDS = 3.6;
const SEASON_SECONDS = 7;

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.1, 14000);
  private readonly head = new StoryLook(this.camera);
  private shared!: SharedUniforms;
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private town!: RuinedTown;
  private traveller!: Traveller;
  private donkey!: Donkey;
  private provisions!: Provisions;
  private birds!: Birds;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private collision!: Collision;
  /** Where the man and his donkey are at this moment. */
  private readonly bodies = new Bodies();
  /** Keeps the story's camera out of everything. */
  private guard!: CameraGuard;
  private player!: PlayerController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly audio = new AudioManager();
  private readonly adaptive = new AdaptiveResolution();
  private picture: Picture | null = null;
  private readonly d = new Disposer();
  private readonly textures: THREE.Texture[] = [];
  private mode: Mode = 'loading';
  private freeScene: FreeScene = 'ruins';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  /** Story values (see StorySnapshot). */
  private years = 0;
  private life = 0;
  private lifeTween: { from: number; to: number; t: number; dur: number } | null = null;
  private timelapse: { t: number; dur: number; fromYears: number } | null = null;
  private yearsHideTimer = 0;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly townCentre = new THREE.Vector3(0, 12, 0);
  private readonly treeTie = new THREE.Vector3();
  private readonly donkeyObstacle = { kind: 'circle' as const, tag: 'donkey' as const, x: 0, z: 0, r: 0.75, y0: -50, y1: 999 };
  private readonly travellerObstacle = { kind: 'circle' as const, tag: 'traveller' as const, x: 0, z: 0, r: 0.4, y0: -50, y1: 999 };
  /** Dev only: when set, the camera is placed here instead of following the player. */
  debugCam: { pos: [number, number, number]; target: [number, number, number] } | null = null;

  constructor(private readonly opts: AppOptions) {
    registerLocales();
    this.opts.viewport.setAttribute('aria-label', t('app.viewport'));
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
    const detail = createGroundDetailTexture(256);
    const groundMap = createGroundMapTexture(this.quality.level === 'low' ? 768 : 1024);
    this.textures.push(detail, groundMap);
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene, detail, groundMap });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);
    const grid = this.env.grid;
    const groundAt = (x: number, z: number) => sampleGrid(grid, x, z);

    this.ui.setLoading(0.4, t('loading.ruins'));
    await nextFrame();
    const stone = createStoneTextures(this.quality.level === 'low' ? 256 : 512);
    this.textures.push(stone.map, stone.normalMap);
    this.town = new RuinedTown({ shared: this.shared, quality: this.quality, stoneMap: stone.map, stoneNormal: stone.normalMap, grid });
    this.scene.add(this.town.object);

    this.ui.setLoading(0.65, t('loading.figures'));
    await nextFrame();
    this.traveller = new Traveller({ groundAt });
    this.donkey = new Donkey({ groundAt });
    this.provisions = new Provisions({ groundAt });
    this.scene.add(this.traveller.object, this.donkey.object, this.provisions.object);
    const tree = LOCATIONS.oldTree;
    this.treeTie.set(tree.x + 0.35, groundAt(tree.x, tree.z) + 0.9, tree.z + 0.2);

    this.ui.setLoading(0.8, t('loading.effects'));
    await nextFrame();
    this.markers = new HotspotMarkers({
      shared: this.shared,
      defs: HOTSPOTS,
      groundAt,
      isAvailable: (def) => this.markerAvailable(def),
    });
    this.scene.add(this.markers.object);

    this.collision = new Collision(grid, this.quality.vegetationScale, createFooting(grid, this.town.mounds, this.town.solids));
    this.collision.add(this.town.solids);
    this.collision.add(this.env.vegetation.solids);
    this.collision.bodies = this.bodies;
    this.guard = new CameraGuard(this.collision, CAMERA_ROOM);
    // The birds choose their height by the trees as they are when all is green and grown.
    this.life = 1;
    this.years = 100;
    this.showYears();
    this.birds = new Birds({ shared: this.shared, groundAt, scale: this.quality.particleScale, blockedAt: (x, y, z, r) => this.collision.blockedAt(x, y, z, r) });
    this.scene.add(this.birds.object);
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
      getObjects: () => [
        ...this.markers.pickables,
        ...this.traveller.pickables,
        ...this.donkey.pickables,
        ...this.provisions.pickables,
        this.env.vegetation.oldTree,
        this.env.vegetation.sapling,
      ],
      getObstacles: () => this.collision.obstacles,
      groundHeight: (x, z) => groundAt(x, z),
      isRestored: () => this.life > 0.5,
    });
    this.rig = new CameraRig({ groundHeight: (x, z) => groundAt(x, z), getFocus: (s, out) => this.world.getFocus(s, out), guard: this.guard });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Opening scene behind the intro: the ruins in the morning, seen from the road.
    this.world.applySnapshot(FREE_SCENES.ruins);
    this.player.teleport(-205, 196, degToRad(-46), degToRad(4));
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

  private markerAvailable(def: HotspotDefinition): boolean {
    switch (def.visibleWhen) {
      case 'always':
        return true;
      case 'withTraveller':
        return this.traveller.state !== 'hidden' && this.traveller.state !== 'veiled';
      case 'withProvisions':
        return this.provisions.object.visible;
      case 'withDonkey':
        return this.donkey.state === 'tethered' || this.donkey.state === 'restored';
      case 'withRemains':
        return this.donkey.state === 'remains';
      case 'afterHundred':
        return this.years > 50;
      case 'restored':
        return this.life > 0.5;
    }
  }

  // ======================================================================== world facade

  private setLife(value: number, seconds: number): void {
    if (seconds <= 0) {
      this.life = value;
      this.lifeTween = null;
    } else {
      this.lifeTween = { from: this.life, to: value, t: 0, dur: seconds };
    }
  }

  private readonly world: WorldControl = {
    applySnapshot: (s: StorySnapshot) => {
      this.timelapse = null;
      this.env.timeOfDay.cyclePhase = null;
      this.env.timeOfDay.set(s.timeOfDay, 0);
      this.traveller.setState(s.traveller, true);
      this.donkey.setState(s.donkey, true);
      if (s.donkey === 'arriving') {
        // Two or three steps behind the man on the road.
        const f = this.traveller.getFocus(this.tmpV);
        const yaw = this.traveller.yaw;
        this.donkey.placeAt(f.x - Math.sin(yaw) * 2.4, f.z - Math.cos(yaw) * 2.4, yaw);
      }
      this.provisions.setVisible(s.provisions, true);
      this.years = s.years;
      this.setLife(s.life, 0);
      this.showYears();
      this.enterBodies();
      this.yearsHideTimer = 0;
      this.ui?.setYears(null);
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.endCycle(e.name, e.seconds ?? 0);
          break;
        case 'traveller':
          this.traveller.setState(e.state);
          break;
        case 'donkey':
          this.donkey.setState(e.state);
          break;
        case 'provisions':
          this.provisions.setVisible(e.visible);
          break;
        case 'timelapse':
          this.timelapse = { t: 0, dur: e.duration, fromYears: this.years };
          if (this.settings.reducedMotion) this.env.timeOfDay.set('dusk', 3);
          break;
        case 'life':
          this.setLife(e.value, e.seconds);
          break;
        case 'audio':
          this.audio.cue(e.cue);
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.id);
          break;
      }
    },
    getFocus: (subject: FollowSubject, out) => {
      if (subject === 'traveller') return this.traveller.getFocus(out);
      if (subject === 'donkey') return this.donkey.getFocus(out);
      return this.provisions.getFocus(out);
    },
    groundHeight: (x, z) => this.groundAt(x, z),
  };

  /** Advances the story values that run on their own (the hundred years, life returning). */
  private updateStory(dt: number): void {
    const tl = this.timelapse;
    const tod = this.env.timeOfDay;
    if (tl) {
      tl.t += dt;
      const f = clamp01(tl.t / tl.dur);
      this.years = tl.fromYears + (100 - tl.fromYears) * easeInOutSine(f);
      // Days and nights pass slowly and smoothly (none with reduced motion), seasons green and fade.
      tod.cyclePhase = this.settings.reducedMotion ? null : -0.2 + (tl.t / DAY_SECONDS) * Math.PI * 2;
      const season = 0.5 - 0.5 * Math.cos((tl.t / SEASON_SECONDS) * Math.PI * 2);
      this.life = season * 0.42 * (1 - smooth01((f - 0.85) / 0.15));
      this.ui.setYears(this.years);
      if (f > 0.12 && this.donkey.state === 'tethered') this.donkey.setState('fading');
      if (f >= 1) {
        this.timelapse = null;
        this.years = 100;
        this.ui.setYears(100);
        this.yearsHideTimer = 6;
        if (tod.cyclePhase !== null) tod.endCycle('afternoon', 4);
        else tod.set('afternoon', 4);
        this.setLife(0, 2);
      }
    } else if (this.yearsHideTimer > 0) {
      this.yearsHideTimer -= dt;
      if (this.yearsHideTimer <= 0) this.ui.setYears(null);
    }
    const lt = this.lifeTween;
    if (lt) {
      lt.t += dt;
      const k = smooth01(lt.t / lt.dur);
      this.life = lt.from + (lt.to - lt.from) * k;
      if (lt.t >= lt.dur) this.lifeTween = null;
    }
    this.showYears();
    this.birds.life = this.life;
  }

  /** The land and the growing tree as they are after so many years. */
  private showYears(): void {
    this.shared.uLife.value = this.life;
    this.shared.uYears.value = this.years / 100;
    this.env.vegetation.setYears(this.years / 100);
  }

  private enterBodies(): void {
    this.bodies.begin();
    this.traveller.enter(this.bodies);
    this.donkey.enter(this.bodies);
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

  /** The free-mode moment closest to the current story state. */
  private sceneFromStory(): FreeScene {
    if (this.life > 0.5 || this.donkey.state === 'restored' || this.donkey.state === 'restoring') return 'restored';
    if (this.years > 50 || this.traveller.state === 'veiled') return 'hundred';
    return 'ruins';
  }

  /** The story lets go of the camera, and the view gets the width it has for exploring. */
  private lookFreely(): void {
    this.head.release();
    this.camera.fov = fieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }

  private enterFree(spawn?: { x: number; z: number; yawDeg: number }): void {
    void this.audio.unlock();
    this.director.stop();
    this.speak(null);
    this.ui.showKeyVerse(null);
    this.lookFreely();
    // Settle the story into the nearest free-mode moment (stops a time-lapse or restoration mid-way).
    this.freeScene = this.sceneFromStory();
    this.world.applySnapshot(FREE_SCENES[this.freeScene]);
    if (spawn) this.player.teleport(spawn.x, spawn.z, degToRad(spawn.yawDeg), 0);
    else this.player.syncFromCamera(this.camera);
    this.setMode('free');
    this.ui.setFreeWorldState(this.freeScene);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.world.applySnapshot(FREE_SCENES.ruins);
      this.enterFree({ x: FREE_START.x, z: FREE_START.z, yawDeg: FREE_START.yawDeg });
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
    exitGuided: () => this.enterFree(),
    exploreHere: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : null;
      this.enterFree(ch ? ch.exploreSpawn : undefined);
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
    freeWorld: (scene) => {
      void this.audio.unlock();
      this.freeScene = scene;
      this.world.applySnapshot(FREE_SCENES[scene]);
      this.ui.toast(t(scene === 'ruins' ? 'toast.ruins' : scene === 'hundred' ? 'toast.hundred' : 'toast.restored'));
      this.refreshDynamicObstacles();
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
      this.ui.setFreeWorldState(scene);
    },
    replayRestoration: () => this.startGuided(RESTORATION_CHAPTER),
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
    if (!initial && prev.quality !== s.quality) {
      const level = s.quality === 'auto' ? this.autoLevel : s.quality;
      if (level !== this.quality.level) {
        // Geometry density, counts and texture sizes depend on the level: rebuild by reloading.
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

  private refreshDynamicObstacles(): void {
    const dyn = this.collision.dynamic;
    dyn.length = 0;
    const ds = this.donkey.state;
    if (ds === 'tethered' || ds === 'restored' || ds === 'arriving') {
      const p = this.donkey.position;
      this.donkeyObstacle.x = p.x;
      this.donkeyObstacle.z = p.z;
      dyn.push(this.donkeyObstacle);
    }
    const ts = this.traveller.state;
    if (ts !== 'hidden' && ts !== 'veiled') {
      const f = this.traveller.getFocus(this.tmpV2);
      this.travellerObstacle.x = f.x;
      this.travellerObstacle.z = f.z;
      dyn.push(this.travellerObstacle);
    }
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
      this.guard.keep(this.camera.position, realDt * speed);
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
      this.refreshDynamicObstacles();
      this.player.update(dt, snap);
      if (dt > 0 && this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    } else if (this.mode === 'intro' && !this.settings.reducedMotion) {
      // Gentle idle drift behind the intro screen.
      this.player.yaw += realDt * 0.008;
      this.player.update(0, { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0 });
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }

    this.updateStory(dt);
    const sh = this.shared;
    sh.uTime.value = this.time;
    sh.uCameraPos.value.copy(this.camera.position);

    // Shadows: sharp around the camera's view, or over the whole town when the camera is far away.
    const cam = this.camera.position;
    const camDist = Math.hypot(cam.x, cam.z);
    if (camDist < 600 && cam.y < 120) {
      this.camera.getWorldDirection(this.tmpV);
      const ahead = cam.y - this.groundAt(cam.x, cam.z) < 6 ? 30 : 60;
      this.tmpV2.set(cam.x + this.tmpV.x * ahead, cam.y, cam.z + this.tmpV.z * ahead);
      this.env.setShadowFocus(this.tmpV2, ahead > 30 ? 120 : 75);
    } else {
      this.env.setShadowFocus(this.townCentre, TOWN_RADIUS + 70);
    }

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.env.update(ctx);
    this.traveller.update(ctx);
    this.donkey.leader = this.traveller.state === 'arriving' ? { x: this.traveller.getFocus(this.tmpV).x, z: this.tmpV.z, walking: this.traveller.walking } : null;
    this.donkey.ropeTarget = this.traveller.state === 'arriving' ? this.traveller.hand : this.donkey.state === 'tethered' ? this.treeTie : null;
    this.donkey.update(ctx);
    this.enterBodies();
    this.provisions.update(ctx);
    this.birds.update(ctx);
    this.markers.update(ctx);

    if (this.mode === 'free') {
      this.updateHover(realDt);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    this.updateAudio(realDt, camDist);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) this.picture?.render(this.scene, this.camera, this.adaptive.exhausted ? 'low' : this.quality.level);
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

  private updateAudio(realDt: number, camDist: number): void {
    const cam = this.camera.position;
    this.camera.getWorldDirection(this.tmpV);
    const dp = this.donkey.position;
    this.audio.update(
      {
        listener: cam,
        forward: this.tmpV,
        daylight: this.env.timeOfDay.daylight,
        wind: this.env.timeOfDay.wind,
        life: this.life,
        timelapse: this.timelapse !== null,
        donkeyWalk: this.donkey.state === 'hidden' ? 0 : this.donkey.walkAmount,
        donkeyDistance: Math.hypot(dp.x - cam.x, dp.y - cam.y, dp.z - cam.z),
        distanceToTown: camDist,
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
    this.birds?.dispose();
    this.provisions?.dispose();
    this.donkey?.dispose();
    this.traveller?.dispose();
    this.town?.dispose();
    this.env?.dispose();
    for (const tx of this.textures) tx.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

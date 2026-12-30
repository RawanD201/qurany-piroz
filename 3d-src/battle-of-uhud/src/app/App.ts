import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { CameraGuard } from '../controls/solid/guard';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { Disposer } from '../core/events';
import { clamp, clamp01, degToRad } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  ChapterId,
  FollowSubject,
  FrameContext,
  FreeSceneId,
  LightState,
  QualityLevel,
  QualityProfile,
  Settings,
  TimelineEvent,
  ViewpointId,
  WorldControl,
  WorldSnapshot,
} from '../core/types';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CameraRig } from '../narrative/CameraRig';
import { CHAPTERS } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { FREE_SCENES, FREE_SCENE_IDS, HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { Forces } from '../world/characters/Forces';
import { SymbolicLight } from '../world/characters/SymbolicLight';
import { Effects } from '../world/effects/Effects';
import { Environment } from '../world/environment/Environment';
import { sampleGrid } from '../world/heightGrid';
import { GORGE, LOCATIONS, outsideWalkArea, pointOnPolyline } from '../world/layout';
import { Settlements } from '../world/settlement/Settlements';
import { createSharedUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { createGroundDetailTexture, createGroundMapTexture } from '../world/textures';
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

/**
 * How close the picture begins (m). Near the ground one may stand right beside a wall, so it
 * must begin closer than that; from high up a larger distance keeps far things steady.
 */
const NEAR_LOW = 0.15;
const NEAR_HIGH = 0.3;

/** Free exploration starts on the plain, looking towards Uhud. */
const FREE_START = VIEWPOINTS.find((v) => v.id === 'plain') ?? { x: -200, z: -40, yawDeg: -40, pitchDeg: 0 };
/** Moment shown in free mode for "Explore from here" after each chapter. */
const CHAPTER_SCENE: Record<ChapterId, FreeSceneId> = {
  'mount-uhud': 'before',
  'setting-out': 'before',
  positions: 'positions',
  'first-encounter': 'encounter',
  'archers-hill': 'hill',
  reversal: 'reversal',
  'grief-and-security': 'reversal',
  'the-fallen': 'after',
  'hamra-al-asad': 'after',
  reflection: 'after',
};
const BATTLEFIELD = new THREE.Vector3(-150, 4, -100);
const GORGE_PLACE = pointOnPolyline(GORGE, GORGE.length * 0.28);

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, NEAR_LOW, 16000);
  private readonly head = new StoryLook(this.camera);
  private shared!: SharedUniforms;
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private settlements!: Settlements;
  private forces!: Forces;
  private light!: SymbolicLight;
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
  private mode: Mode = 'loading';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: string | null = null;
  private failed = false;
  private viewportH = 800;
  private audioTimer = 0;
  private marching = 0;
  private horses = 0;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly lightTarget = new THREE.Vector3();
  /** Dev only: when set, the camera is placed here instead of following the player. */
  debugCam: { pos: [number, number, number]; target: [number, number, number] } | null = null;

  constructor(private readonly opts: AppOptions) {
    registerLocales();
    this.opts.viewport.setAttribute('aria-label', t('app.viewportLabel'));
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
      scenes: FREE_SCENE_IDS,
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
    this.ui.setMenPerFigure(this.quality.menPerFigure);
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
    const ground = (x: number, z: number) => sampleGrid(grid, x, z);

    this.ui.setLoading(0.45, t('loading.settlements'));
    await nextFrame();
    this.settlements = new Settlements({ shared: this.shared, quality: this.quality, ground });
    this.scene.add(this.settlements.object);

    this.ui.setLoading(0.62, t('loading.people'));
    await nextFrame();
    this.collision = new Collision(
      grid,
      this.quality,
      () => this.settlements.campVisible,
      () => this.settlements.memorialVisible,
    );
    this.forces = new Forces({ shared: this.shared, quality: this.quality, ground, walls: (x, z, r) => this.collision.solidAt(x, z, r) });
    this.collision.crowd = this.forces;
    this.light = new SymbolicLight(this.shared, ground);
    this.light.enabled = this.settings.showSymbolicLight;
    this.scene.add(this.forces.object, this.light.object);

    this.ui.setLoading(0.8, t('loading.effects'));
    await nextFrame();
    const f = this.forces;
    this.effects = new Effects({ shared: this.shared, quality: this.quality, ground, crowds: [f.believers, f.archers, f.quraysh, f.withdrawers], horses: f.cavalry });
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, ground, memorialShown: () => this.settlements.memorialVisible });
    this.scene.add(this.effects.object, this.markers.object);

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
      getObjects: () => [...this.markers.pickables, ...this.forces.pickables, ...this.light.pickables, ...this.settlements.pickables],
      getObstacles: () => this.collision.obstacles,
      groundHeight: ground,
      memorialShown: () => this.settlements.memorialVisible,
    });
    this.rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => this.world.getFocus(s, out), guard: new CameraGuard(this.collision, { room: 0.6 }) });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Behind the intro: the plain on the afternoon before, the Quraysh camped.
    this.world.applySnapshot(FREE_SCENES.before);
    this.player.teleport(FREE_START.x, FREE_START.z, degToRad(FREE_START.yawDeg), degToRad(4));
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

  // ======================================================================== world facade

  /** Where the symbolic light belongs for a state (null keeps the current place). */
  private lightPlace(state: LightState, out: THREE.Vector3): THREE.Vector3 | null {
    const b = this.forces.believers;
    switch (state) {
      case 'march': {
        const a = b.agents[Math.floor(b.count * 0.3)];
        return a.visible ? out.set(a.x + 2.6, 0, a.z) : null;
      }
      case 'hamra': {
        const a = b.agents[Math.min(4, b.count - 1)];
        return a.visible ? out.set(a.x + 2.4, 0, a.z) : null;
      }
      case 'command':
        return out.set(LOCATIONS.command.x, 0, LOCATIONS.command.z);
      case 'gorge':
        return out.set(GORGE_PLACE.x + 6, 0, GORGE_PLACE.z);
      case 'gathered':
        return out.set(LOCATIONS.martyrs.x - 8, 0, LOCATIONS.martyrs.z - 30);
      default:
        return null;
    }
  }

  private setLight(state: LightState, instant: boolean): void {
    // Followed states are placed after the groups have been positioned.
    this.light.setState(state, this.lightPlace(state, this.lightTarget), instant);
  }

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.env.timeOfDay.set(s.timeOfDay, 0);
      // First what stands there: everyone takes his place beside it.
      this.settlements.setMemorial(s.memorial === 'shown');
      this.settlements.setCamp(s.quraysh !== 'hidden');
      const f = this.forces;
      f.setBelievers(s.believers, true);
      f.setWithdrawers(s.withdrawers);
      f.setArchers(s.archers, true);
      f.setQuraysh(s.quraysh, true);
      f.setCavalry(s.cavalry, true);
      this.setLight(s.light, true);
      this.effects.reset();
      this.effects.setDust(s.dust, true);
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      const f = this.forces;
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name, e.seconds ?? 0);
          break;
        case 'believers':
          f.setBelievers(e.formation, e.instant);
          break;
        case 'withdrawers':
          f.setWithdrawers(e.formation);
          break;
        case 'archers':
          f.setArchers(e.formation, e.instant);
          break;
        case 'quraysh':
          f.setQuraysh(e.formation, e.instant);
          break;
        case 'cavalry':
          f.setCavalry(e.formation, e.instant);
          break;
        case 'light':
          this.setLight(e.state, e.instant ?? false);
          break;
        case 'memorial':
          this.settlements.setMemorial(e.state === 'shown');
          break;
        case 'dust':
          this.effects.setDust(e.level);
          break;
        case 'audio':
          this.audio.cue(e.cue);
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref);
          break;
      }
    },
    getFocus: (subject: FollowSubject, out) => {
      const f = this.forces;
      switch (subject) {
        case 'believers':
          return f.focus(f.believers, out, LOCATIONS.believers);
        case 'withdrawers':
          return f.focus(f.withdrawers, out, LOCATIONS.shawt);
        case 'archers':
          return f.focus(f.archers, out, LOCATIONS.hill);
        case 'quraysh':
          return f.focus(f.quraysh, out, LOCATIONS.qurayshLine);
        case 'cavalry':
          return f.focus(f.cavalry, out, LOCATIONS.qurayshLine);
        default:
          return out.copy(this.light.position).setY(this.groundAt(this.light.position.x, this.light.position.z));
      }
    },
    groundHeight: (x, z) => this.groundAt(x, z),
  };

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

  private enterFree(spawn?: { x: number; z: number; yawDeg: number }): void {
    void this.audio.unlock();
    this.director.stop();
    this.speak(null);
    this.ui.showKeyVerse(null);
    this.lookFreely();
    if (spawn) this.player.teleport(spawn.x, spawn.z, degToRad(spawn.yawDeg), 0);
    else this.player.syncFromCamera(this.camera);
    this.setMode('free');
  }

  private showScene(id: FreeSceneId): void {
    this.world.applySnapshot(FREE_SCENES[id]);
    this.ui.setFreeScene(id);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.showScene('positions');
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
    exitGuided: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : null;
      if (ch) this.ui.setFreeScene(CHAPTER_SCENE[ch.id]);
      this.enterFree();
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    },
    exploreHere: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : null;
      if (ch) this.ui.setFreeScene(CHAPTER_SCENE[ch.id]);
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
    freeScene: (id) => {
      void this.audio.unlock();
      this.showScene(id);
      this.ui.toast(t('free.scene', { name: getLocale().scenes[id].title }));
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    },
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
    if (this.light) this.light.enabled = s.showSymbolicLight;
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

    // Nobody walks into the visitor, nor into a camera of the story that stands on the ground.
    const eye = this.camera.position;
    const above = eye.y - this.groundAt(eye.x, eye.z);
    this.forces.avoid(above < 3.2 ? eye : null, this.mode === 'free' ? 0.35 : 0.7);
    const near = above < 6 ? NEAR_LOW : NEAR_HIGH;
    if (this.camera.near !== near) {
      this.camera.near = near;
      this.camera.updateProjectionMatrix();
    }

    const sh = this.shared;
    sh.uTime.value = this.time;
    sh.uDust.value = this.effects.dust;
    sh.uCameraPos.value.copy(this.camera.position);
    this.env.timeOfDay.dust = this.effects.dust;

    // Shadows: sharp around the walker, or over the battlefield when the camera is high or far.
    const cam = this.camera.position;
    const camGround = this.groundAt(cam.x, cam.z);
    if (cam.y - camGround < 90 && outsideWalkArea(cam.x, cam.z) < 200) {
      this.camera.getWorldDirection(this.tmpV);
      this.tmpV2.set(cam.x + this.tmpV.x * 60, camGround, cam.z + this.tmpV.z * 60);
      this.env.setShadowFocus(this.tmpV2, 150);
    } else {
      this.env.setShadowFocus(BATTLEFIELD, 520);
    }

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    const night = sh.uNight.value;
    this.env.update(ctx);
    this.settlements.update(ctx, night);
    this.forces.update(ctx);
    // The light follows the column while it walks.
    const ls = this.light.current;
    if ((ls === 'march' || ls === 'hamra') && this.lightPlace(ls, this.lightTarget)) this.light.follow(this.lightTarget);
    this.light.update(ctx, this.env.timeOfDay.daylight, night);
    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.effects.setViewportScale(scale);
    this.effects.update(ctx, this.env.timeOfDay.wind);
    this.markers.update(ctx);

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
    const id = hit && hit.distance < 3000 ? hit.hotspot : null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.markers.setHighlighted(id);
    }
    this.ui.setHoverLabel(id ? t('free.inspect', { name: getLocale().hotspots[id].title }) : null);
    this.input.controls.setPickable(id !== null);
  }

  private updateAudio(realDt: number): void {
    const cam = this.camera.position;
    const f = this.forces;
    // Sampling the groups is cheap but not free: refresh a few times a second.
    this.audioTimer -= realDt;
    if (this.audioTimer <= 0) {
      this.audioTimer = 0.25;
      const foot = f.believers.nearMoving(cam.x, cam.z, 160) + f.quraysh.nearMoving(cam.x, cam.z, 160) + f.archers.nearMoving(cam.x, cam.z, 160) + f.withdrawers.nearMoving(cam.x, cam.z, 160);
      this.marching = clamp01(foot / 40);
      this.horses = clamp01(f.cavalry.nearMoving(cam.x, cam.z, 300) / 12);
    }
    this.camera.getWorldDirection(this.tmpV);
    const tumult = clamp01(this.effects.dust * 0.9 + (f.cavalry.movingShare > 0.5 ? 0.25 : 0));
    this.audio.update(
      {
        listener: cam,
        forward: this.tmpV,
        daylight: this.env.timeOfDay.daylight,
        wind: this.env.timeOfDay.wind,
        marching: this.marching,
        horses: this.horses,
        tumult,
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
    this.forces?.dispose();
    this.light?.dispose();
    this.settlements?.dispose();
    this.env?.dispose();
    for (const tx of this.textures) tx.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

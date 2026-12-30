import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { CameraGuard } from '../controls/solid/guard';
import { Throng } from '../controls/solid/throng';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { Disposer } from '../core/events';
import { clamp, clamp01, degToRad, smoothstep } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  CaptionId,
  FollowSubject,
  FrameContext,
  HotspotId,
  Moment,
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
import { CHAPTERS, CONFRONTATION_CHAPTER } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { Cast, TRADITIONAL_JALUT_SCALE } from '../world/characters/Cast';
import { Effects } from '../world/effects/Effects';
import { Environment } from '../world/environment/Environment';
import { sampleGrid } from '../world/heightGrid';
import { RIVER_HALF, SETTLEMENT, riverX } from '../world/layout';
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

/** Room kept around the story's camera, more than its near plane reaches (m). */
const CAMERA_ROOM = 0.5;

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
  private cast!: Cast;
  /** The room everybody takes up who is about. */
  private readonly throng = new Throng();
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
    const { throng } = this;
    this.collision = new Collision(grid, this.env.vegetation.solids, throng);
    this.collision.visitor = throng.add([[0, 0.3]]);
    this.cast = new Cast({
      shared: this.shared,
      quality: this.quality,
      ground,
      cloth,
      platformTop: Settlement.platformTop(grid),
      throng,
      walls: this.collision.hit,
      onCamp: (camp, visible) => this.camps.setVisible(camp, visible),
    });
    this.scene.add(this.cast.object);

    this.ui.setLoading(0.8, t('loading.effects'));
    await nextFrame();
    this.effects = new Effects({ shared: this.shared, quality: this.quality });
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, groundHeight: ground, getMoment: () => this.moment });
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
      getObjects: () => [...this.markers.pickables, ...this.cast.prophetLight.pickables, ...this.cast.dawudLight.pickables, ...this.cast.ark.pickables],
      getCrowds: () => [this.cast.talut, this.cast.jalut, this.cast.towns, this.cast.talutArmy, this.cast.jalutArmy],
      getObstacles: () => this.collision.obstacles,
      groundHeight: (x, z) => this.groundAt(x, z),
    });
    this.rig = new CameraRig({ groundHeight: (x, z) => this.groundAt(x, z), getFocus: (s, out) => this.world.getFocus(s, out), guard: new CameraGuard(this.collision, { room: CAMERA_ROOM, low: 0.8 }) });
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
    this.cast.apply(s);
    this.eventCaption = null;
    this.updateJalutScale();
  }

  private setMoment(m: Moment): void {
    this.moment = m;
    this.applyWorld(MOMENTS[m]);
    this.ui?.setFreeMoment(m);
  }

  private updateJalutScale(): void {
    this.cast?.setJalutScale(this.settings.traditionalDepiction);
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
        case 'confrontation':
          this.confrontation();
          break;
        case 'audio':
          this.audio.cue(e.cue, e.cue === 'rout' ? this.distanceTo(this.cast.jalutArmy.focus(this.tmpV2)) : 0);
          break;
        case 'caption':
          this.eventCaption = e.caption;
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref);
          break;
        default:
          this.cast.run(e);
      }
    },
    getFocus: (subject: FollowSubject, out) => this.cast.getFocus(subject, out),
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
    const from = this.tmpV.copy(this.cast.dawudLight.position);
    const jp = this.cast.jalut.position(0, new THREE.Vector3());
    const scale = this.settings.traditionalDepiction ? TRADITIONAL_JALUT_SCALE : 1;
    if (this.settings.traditionalDepiction) {
      this.audio.cue('sling', this.distanceTo(from));
      this.effects.playSling(from.clone().setY(from.y + 0.2), jp.clone().setY(jp.y + 1.62 * scale), 2.0, 0.6, () => this.jalutFalls());
    } else {
      this.cast.dawudLight.pulse(0.7);
      this.audio.cue('reveal');
      this.schedule(2.6, () => this.jalutFalls());
    }
  }

  private jalutFalls(): void {
    if (!this.cast.jalutFalls()) return;
    const p = this.cast.jalut.position(0, new THREE.Vector3());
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

    // Those who walk about go round the visitor.
    const { throng } = this;
    if (this.mode === 'free' || this.mode === 'intro') throng.put(this.collision.visitor, this.player.position.x, this.player.position.z);
    else throng.take(this.collision.visitor);
    this.updateNearPlane();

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
    this.cast.update(ctx);
    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.effects.setViewportScale(scale);
    this.cast.setViewportScale(scale);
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

  /** The near plane comes closer beside a wall or a person, or one would look into them. */
  private updateNearPlane(): void {
    const { x, y, z } = this.camera.position;
    const near = this.collision.blockedAt(x, y, z, 0.7) ? 0.1 : 0.3;
    if (near === this.camera.near) return;
    this.camera.near = near;
    this.camera.updateProjectionMatrix();
  }

  private updateEffects(ctx: FrameContext): void {
    this.dust1.length = 0;
    this.dust2.length = 0;
    this.splash.length = 0;
    const reduced = ctx.reducedMotion;
    this.cast.talutArmy.sampleWalking(reduced ? 10 : 36, this.dust1);
    this.cast.jalutArmy.sampleWalking(reduced ? 14 : 60, this.dust2);
    for (const [x, z] of this.dust1) if (Math.abs(x - riverX(z)) < RIVER_HALF) this.splash.push([x, z]);
    // Feet raise dust on the dry road and field, not on the green river banks.
    const dustIn = this.dust1.filter(([x, z]) => Math.abs(x - riverX(z)) > 90);
    this.env.timeOfDay.dust = clamp01(this.cast.jalutArmy.walkingCount / 600) * 0.6;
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
      const { jalutS } = this.cast;
      const jalutShown = jalutS === 'front' || jalutS === 'advance' || jalutS === 'fallen';
      if (jalutShown && this.distanceTo(this.cast.jalut.position(0, this.tmpV)) < 900) c = 'traditional';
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
    for (const c of [this.cast.talutArmy, this.cast.jalutArmy]) {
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
        nearSettlement: (1 - smoothstep(1.0, 2.6, e)) * low * (this.cast.townsF === 'hidden' ? 0.3 : 1),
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
    this.cast?.dispose();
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

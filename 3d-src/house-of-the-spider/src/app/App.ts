import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { Collision } from '../controls/Collision';
import { OrbitController } from '../controls/OrbitController';
import { Disposer } from '../core/events';
import { clamp, clamp01 } from '../core/math';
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
import { CameraRig } from '../narrative/CameraRig';
import { BUILD_CHAPTER, CHAPTERS } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINT_IDS, getViewpoint } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { Environment } from '../world/environment/Environment';
import { HUB, groundHeight } from '../world/layout';
import { createSharedUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { WebStory } from '../world/WebStory';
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

/** The parts of the web that brighten together when one is hovered. */
const WEB_PARTS: ReadonlySet<HotspotId> = new Set<HotspotId>(['web', 'hub', 'radii', 'spiral', 'frame', 'silk', 'dew', 'tear']);

/** The three moments offered in free exploration. */
const FREE_SCENES: Record<FreeScene, StorySnapshot> = {
  web: { timeOfDay: 'dawn', build: 1, damage: 0, dew: 1, rain: 0, female: 'hub', male: 'hidden', prey: 'wrapped', young: 'hidden', homeLit: 0 },
  storm: { timeOfDay: 'storm', build: 1, damage: 1, dew: 0.6, rain: 0.6, female: 'sheltering', male: 'hidden', prey: 'wrapped', young: 'hidden', homeLit: 0.4 },
  nest: { timeOfDay: 'overcast', build: 1, damage: 0.4, dew: 0.3, rain: 0, female: 'guarding', male: 'hidden', prey: 'none', young: 'clustered', homeLit: 0 },
};

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.05, 14000);
  private readonly head = new StoryLook(this.camera);
  private shared!: SharedUniforms;
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private story!: WebStory;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private orbit!: OrbitController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly audio = new AudioManager();
  private readonly adaptive = new AdaptiveResolution();
  private picture: Picture | null = null;
  private readonly d = new Disposer();
  private mode: Mode = 'loading';
  private freeScene: FreeScene = 'web';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly bufferSize = new THREE.Vector2();
  private readonly hub = new THREE.Vector3(HUB.x, HUB.y, 0);
  private readonly webFocus = new THREE.Vector3(12, 66, 0);
  private readonly noInput = { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0, zoom: 0 };
  /** Which way the view drifts behind the intro screen: back again where there is no way on. */
  private drift = 1;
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
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.renderer.domElement);

    this.shared = createSharedUniforms();
    this.shared.uQuality.value = this.quality.level === 'low' ? 0 : this.quality.level === 'medium' ? 1 : 2;

    this.ui.setLoading(0.12, t('loading.garden'));
    await nextFrame();
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);

    this.ui.setLoading(0.4, t('loading.web'));
    await nextFrame();
    this.story = new WebStory({ shared: this.shared, quality: this.quality });
    this.story.onCue = (c) => this.audio.cue(c);
    this.scene.add(...this.story.objects);

    this.ui.setLoading(0.72, t('loading.spiders'));
    await nextFrame();
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, isAvailable: (def) => this.markerAvailable(def) });
    this.scene.add(this.markers.object);

    const locale = getLocale();
    this.input = new InputManager({
      view: this.opts.viewport,
      overlay: this.opts.touchLayer,
      camera: this.camera,
      language: locale.code,
      direction: locale.dir,
      reducedMotion: () => this.settings.reducedMotion,
      notify: (text) => this.ui.toast(text),
      buttons: { hint: t('controls.hint') },
    });
    this.input.setLookSettings(this.settings.lookSensitivity, this.settings.reverseDrag);
    this.ui.setTouchActive(this.input.touchActive);
    const air = new Collision(this.story.solids, this.story.webSolid, this.story);
    this.orbit = new OrbitController(this.camera, air);
    this.orbit.speedMultiplier = this.settings.walkSpeed;
    this.input.controls.enableGoingTo({ renderer: this.renderer, scene: this.scene, go: (point) => this.orbit.goTo(point) });
    this.picker = new Picker({
      getObjects: () => [...this.markers.pickables, ...this.story.pickables],
      classifyWeb: (x, y) => this.story.web.classify(x, y),
    });
    this.rig = new CameraRig({ groundHeight: (x, z) => groundHeight(x, z), getFocus: (s, out) => this.world.getFocus(s, out), air, onCut: () => this.ui.flashCut() });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Opening scene behind the intro: the finished web at first light.
    this.world.applySnapshot(FREE_SCENES.web);
    this.goTo('front');
    this.applyPixelRatio();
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

  private markerAvailable(def: HotspotDefinition): boolean {
    const st = this.story.snapshotState;
    switch (def.visibleWhen) {
      case 'always':
        return true;
      case 'web':
        return st.build >= 0.95;
      case 'female':
        return this.story.female.visible && st.female !== 'sheltering';
      case 'male':
        return this.story.male.visible;
      case 'prey':
        return st.prey !== 'none';
      case 'torn':
        return st.damage > 0.3;
      case 'nest':
        return st.young !== 'hidden';
    }
  }

  // ======================================================================== world facade

  private readonly world: WorldControl = {
    applySnapshot: (s: StorySnapshot) => {
      this.env.timeOfDay.set(s.timeOfDay, 0);
      this.story.applySnapshot(s);
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name, e.seconds ?? 0);
          break;
        case 'audio':
          this.audio.cue(e.cue);
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.id);
          break;
        default:
          this.story.runEvent(e);
      }
    },
    getFocus: (subject: FollowSubject, out) => this.story.getFocus(subject, out),
    groundHeight: (x, z) => groundHeight(x, z),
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

  /** The free-mode moment closest to the current story state. */
  private sceneFromStory(): FreeScene {
    const st = this.story.snapshotState;
    if (st.young !== 'hidden' || st.female === 'guarding' || st.female === 'consumed') return 'nest';
    if (st.damage > 0.3 || st.rain > 0.3) return 'storm';
    return 'web';
  }

  private goTo(id: ViewpointId): void {
    const vp = getViewpoint(id);
    this.orbit.setView(this.tmpV.set(...vp.position), this.tmpV2.set(...vp.target));
  }

  /** The story lets go of the camera, and the view gets the width it has for exploring. */
  private lookFreely(): void {
    this.head.release();
    this.camera.fov = fieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }

  private enterFree(view?: ViewpointId): void {
    void this.audio.unlock();
    this.director.stop();
    this.speak(null);
    this.ui.showKeyVerse(null);
    this.lookFreely();
    // Settle the story into the nearest free-mode moment (stops the spinning or a storm mid-way).
    this.freeScene = this.sceneFromStory();
    this.world.applySnapshot(FREE_SCENES[this.freeScene]);
    if (view) this.goTo(view);
    else this.orbit.syncFromCamera(this.camera);
    this.setMode('free');
    this.ui.setFreeWorldState(this.freeScene);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.world.applySnapshot(FREE_SCENES.web);
      this.enterFree('front');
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
      this.enterFree(ch ? ch.exploreView : undefined);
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
    goToViewpoint: (id: ViewpointId) => this.goTo(id),
    freeWorld: (scene) => {
      void this.audio.unlock();
      this.freeScene = scene;
      this.world.applySnapshot(FREE_SCENES[scene]);
      this.ui.toast(t(scene === 'web' ? 'toast.web' : scene === 'storm' ? 'toast.storm' : 'toast.nest'));
      this.ui.setFreeWorldState(scene);
      if (scene === 'nest') this.goTo('retreat');
    },
    replayBuilding: () => this.startGuided(BUILD_CHAPTER),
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
    // Free exploration circles around the web; the mouse is never captured.
  };

  private applySettings(s: Settings, initial: boolean): void {
    const prev = this.settings;
    this.settings = { ...s };
    saveSettings(this.settings);
    this.ui.setSettings(this.settings);
    this.audio.setVolumes({ master: s.masterVolume, ambience: s.ambienceVolume, effects: s.effectsVolume, muted: s.muted });
    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);
    if (this.orbit) this.orbit.speedMultiplier = s.walkSpeed;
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
    const size = this.renderer.getDrawingBufferSize(this.bufferSize);
    this.story?.web.setViewport(size.x, size.y);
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
    this.shared.uTime.value = this.time;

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
      this.orbit.update(realDt, snap, this.settings.reducedMotion);
    } else if (this.mode === 'intro' && !this.settings.reducedMotion) {
      // A slow drift around the web behind the intro screen.
      this.orbit.update(realDt, { ...this.noInput, lookYaw: realDt * 0.04 * this.drift }, true);
      if (this.orbit.stopped) this.drift = -this.drift;
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }
    this.shared.uCameraPos.value.copy(this.camera.position);
    this.fitNearPlane();

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.story.update(ctx, this.env.timeOfDay.wind);

    // Shadows: sharp around the web, wider when the camera is far away.
    const camDist = this.camera.position.distanceTo(this.hub);
    if (camDist < 320) this.env.setShadowFocus(this.webFocus, 120);
    else {
      this.camera.getWorldDirection(this.tmpV);
      this.tmpV2.copy(this.camera.position).addScaledVector(this.tmpV, Math.min(camDist, 700));
      this.env.setShadowFocus(this.tmpV2, 700);
    }
    this.env.update(ctx);
    this.markers.update(ctx);

    if (this.mode === 'free') {
      this.updateHover(realDt);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.story.web.setHighlighted(false);
      this.ui.setHoverLabel(null);
    }

    this.updateAudio(realDt);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) this.picture?.render(this.scene, this.camera, this.adaptive.exhausted ? 'low' : this.quality.level);
  }

  /**
   * The scene spans half a millimetre (a spider's eye) to a hundred metres (the
   * hills). The near plane follows the camera's distance from the web, so that
   * close-ups keep their detail and distant things keep their depth precision.
   */
  private fitNearPlane(): void {
    const d = this.camera.position.distanceTo(this.hub);
    const near = clamp(d * 0.002, 0.05, 2.5);
    if (Math.abs(near - this.camera.near) > near * 0.1) {
      this.camera.near = near;
      this.camera.updateProjectionMatrix();
    }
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
    const id = hit ? hit.hotspot : null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.markers.setHighlighted(id);
      this.story.web.setHighlighted(id !== null && WEB_PARTS.has(id));
    }
    this.ui.setHoverLabel(id ? t('free.inspect', { name: getLocale().hotspots[id].title }) : null);
    this.input.controls.setPickable(id !== null);
  }

  private updateAudio(realDt: number): void {
    const cam = this.camera.position;
    this.camera.getWorldDirection(this.tmpV);
    const fly = this.story.getFocus('prey', this.tmpV2);
    const st = this.story.snapshotState;
    this.audio.update(
      {
        listener: cam,
        forward: this.tmpV,
        daylight: this.env.timeOfDay.daylight,
        wind: this.env.timeOfDay.wind,
        rain: st.rain,
        buzz: this.story.buzz,
        buzzDistance: fly.distanceTo(cam),
        spinning: this.story.spinning,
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
    this.story?.dispose();
    this.env?.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

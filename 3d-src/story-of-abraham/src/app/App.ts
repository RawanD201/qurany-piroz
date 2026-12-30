import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { present, visitor } from '../controls/solid/bodies';
import { Eye } from '../controls/solid/eye';
import { Disposer } from '../core/events';
import { clamp, clamp01, degToRad, smoothstep } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  AudioCue,
  ChapterId,
  FrameContext,
  HotspotId,
  QualityLevel,
  QualityProfile,
  SceneSound,
  Settings,
  StageId,
  TimelineEvent,
  ViewpointId,
  WorldControl,
  WorldSnapshot,
} from '../core/types';
import { createDetailTextures, disposeDetailTextures } from '../gfx/detailTextures';
import { connectFog } from '../gfx/fog';
import { PostFX } from '../gfx/PostFX';
import { type Model, personModels } from '../figures/Company';
import { Footprints } from '../figures/Footprints';
import { type FigureMaterials, createFigureMaterials } from '../figures/material';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CameraRig } from '../narrative/CameraRig';
import { CHAPTERS } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { Kit } from '../story/Kit';
import { Stages } from '../story/Stages';
import { UI } from '../ui/UI';
import { Environment } from '../world/environment/Environment';
import { EYE_HEIGHT } from '../world/layout';
import { createSharedUniforms, kitUniforms, type SharedUniforms } from '../world/sharedUniforms';
import type { WebGLSupport } from './capabilities';
import { AdaptiveResolution, QUALITY_PROFILES, autoQuality, detectDevice, qualityProfile, type DeviceInfo } from './quality';
import { loadSettings, saveSettings } from './settings';

export interface AppOptions {
  viewport: HTMLElement;
  touchLayer: HTMLElement;
  uiRoot: HTMLElement;
  webgl: WebGLSupport;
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
const QUIET: SceneSound = {};
const WEBSITE_URL: string = (import.meta.env.VITE_WEBSITE_URL as string | undefined) ?? '/';

export class App {
  private renderer!: THREE.WebGLRenderer;
  private post: PostFX | null = null;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.5, 30000);
  private readonly head = new StoryLook(this.camera);
  private readonly shared: SharedUniforms = createSharedUniforms();
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private prints!: Footprints;
  private figures!: { people: readonly Model[]; materials: FigureMaterials };
  private kit!: Kit;
  private stages!: Stages;
  /** Keeps the camera out of walls, trees and people. */
  private eye!: Eye;
  /** The next chapter is set in another land: no gliding there. */
  private away = true;
  /** Black over the picture between chapters: 0 clear .. 1 black, and frames to wait before it lifts. */
  private curtain = 0;
  private curtainHold = 0;
  private curtainEl!: HTMLElement;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private player!: PlayerController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly audio = new AudioManager();
  private readonly adaptive = new AdaptiveResolution();
  private readonly d = new Disposer();
  private mode: Mode = 'loading';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  private unheard = false;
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
      websiteUrl: WEBSITE_URL,
    });
    if (!this.opts.webgl.ok) {
      this.mode = 'error';
      // The technical reason is only available in English; other languages show the translated explanation alone.
      this.ui.showError('webgl', getLocale().code === 'en' ? this.opts.webgl.reason : undefined);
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
    this.adaptive.setMin(this.minScale(this.quality));
    this.ui.setQualityLabel(t(`settings.quality.${this.autoLevel}`));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.renderer.domElement);
    this.applyPixelRatio();
    this.shared.uQuality.value = this.quality.level === 'low' ? 0 : this.quality.level === 'medium' ? 1 : 2;

    this.ui.setLoading(0.12, t('loading.terrain'));
    await nextFrame();
    const detail = createDetailTextures(this.quality.level === 'low' ? 256 : 512);
    this.shared.uNoiseTex.value = detail.noise;
    this.shared.uGroundTex.value = detail.ground;
    this.shared.uRockTex.value = detail.rock;
    this.d.add(() => disposeDetailTextures(detail));
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);

    this.ui.setLoading(0.6, t('loading.people'));
    await nextFrame();
    const { level } = this.quality;
    const ground = (x: number, z: number): number => this.env.ground(x, z);
    const people = personModels(level === 'high' ? 1.3 : level === 'medium' ? 1.6 : 2.1);
    const materials = createFigureMaterials(kitUniforms(this.shared));
    this.prints = new Footprints(level === 'high' ? 6144 : level === 'medium' ? 3072 : 900, { uTime: this.shared.uTime, uSunDir: this.shared.uLightDir }, ground);
    this.figures = { people, materials };
    this.scene.add(this.prints.mesh);

    this.ui.setLoading(0.75, t('loading.town'));
    await nextFrame();
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS });
    this.scene.add(this.markers.object);
    this.kit = this.makeKit();
    this.stages = new Stages({ shared: this.shared, quality: this.quality, env: this.env, kit: this.kit });
    this.scene.add(this.stages.object);
    this.eye = new Eye(this.camera, this.stages.air);
    this.curtainEl = document.createElement('div');
    this.curtainEl.className = 'cos-curtain';
    this.curtainEl.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.curtainEl);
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
    this.player = new PlayerController(this.camera, this.stages);
    this.input.controls.enableWalking({ renderer: this.renderer, scene: this.scene, ...this.player.walking });
    this.player.walker.speedMultiplier = this.settings.walkSpeed;
    this.picker = new Picker({ getObjects: () => this.markers.pickables });
    this.rig = new CameraRig({ groundHeight: (x, z) => this.stages.height(x, z), way: (a, b) => (this.away ? null : this.eye.way(a, b)) });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Behind the intro: the town and its plain at dawn.
    this.goTo('town', null);
    this.env.timeOfDay.set('sunrise', 0);
    this.view('overCity');
    this.resize();

    // Compile shaders up front to avoid hitches when first seen.
    this.ui.setLoading(0.92, t('loading.sky'));
    await nextFrame();
    this.assemblePicture();
    try {
      this.renderer.setRenderTarget(this.post?.target ?? null);
      this.renderer.compile(this.scene, this.camera);
    } catch {
      /* compile is an optimisation only */
    }
    this.renderer.setRenderTarget(null);
    this.ui.setLoading(1, t('loading.ready'));
    this.applySettings(this.settings, true);
    this.ui.hideLoading();
    this.setMode('intro');
    this.ui.showIntro();
    this.last = performance.now();
    this.running = true;
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Haze on every material, and the last passes that turn the scene into the picture. */
  private assemblePicture(): void {
    connectFog(this.scene, this.shared);
    this.post?.dispose();
    this.post = this.quality.level !== 'low' && PostFX.supported(this.renderer) ? new PostFX(this.renderer, this.quality) : null;
  }

  private draw(): void {
    const tod = this.env.timeOfDay;
    if (this.post && !this.adaptive.exhausted) this.post.render(this.scene, this.camera, { exposure: tod.exposure, cool: tod.cool, veil: tod.veil, sunDir: tod.shaftDir, sunColor: tod.shaftColor });
    else this.renderer.render(this.scene, this.camera);
  }

  private resolveQuality(): QualityProfile {
    const level = this.settings.quality === 'auto' ? this.autoLevel : this.settings.quality;
    const base = qualityProfile(level);
    return { ...base, shadows: base.shadows && this.settings.shadows };
  }

  private minScale(q: QualityProfile): number {
    return q.minPixelRatio / Math.min(this.device?.dpr ?? window.devicePixelRatio ?? 1, q.maxPixelRatio);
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

  // ======================================================================== world facade

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.goTo(s.stage, s.scene);
      this.env.timeOfDay.set(s.timeOfDay, 0);
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name, e.seconds ?? 0);
          break;
        case 'audio':
          this.cue(e.cue);
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref);
          break;
      }
    },
    pass: (seconds) => {
      this.unheard = true;
      for (let left = seconds; left > 1e-3; ) {
        const step = Math.min(left, 0.15);
        this.time += step;
        this.advance(step, step);
        left -= step;
      }
      this.unheard = false;
    },
    groundHeight: (x, z) => this.stages.height(x, z),
  };

  private makeKit(): Kit {
    return new Kit({ shared: this.shared, quality: this.quality, prints: this.prints, lights: this.env.lights, ...this.figures });
  }

  /** Shows a land and its scene. */
  private goTo(stage: StageId, scene: ChapterId | null): void {
    this.away = stage !== this.stages.id;
    const made = this.stages.enter(stage, scene);
    this.markers.setStage(stage, (x, z) => this.stages.height(x, z));
    if (made) this.drop(3);
  }

  /** The picture goes black at once and comes back after `frames` have been drawn. */
  private drop(frames: number): void {
    this.curtain = 1;
    this.curtainHold = Math.max(this.curtainHold, frames);
  }

  private updateCurtain(dt: number): void {
    const left = this.mode === 'guided' ? this.director.autoAdvanceIn : null;
    if (this.curtainHold > 0) this.curtainHold--;
    else if (left !== null && left < 0.7) this.curtain = Math.max(this.curtain, 1 - left / 0.7);
    else this.curtain = Math.max(0, this.curtain - Math.min(dt, 0.05) / 0.9);
    const o = smoothstep(0, 1, this.curtain).toFixed(3);
    if (this.curtainEl.style.opacity !== o) this.curtainEl.style.opacity = o;
  }

  // ======================================================================== modes

  private setMode(mode: Mode): void {
    this.mode = mode;
    this.ui.setMode(mode);
    this.showMarkers();
    this.frameView();
    this.updateInputMode();
    if (mode !== 'free') this.ui.setCrosshair(false);
  }

  private showMarkers(): void {
    this.markers?.setVisible(this.mode === 'free');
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

  /** Places the walker at one of the named views, in its land. */
  private view(id: ViewpointId): void {
    const vp = VIEWPOINTS.find((v) => v.id === id);
    if (!vp) return;
    if (this.stages.id !== vp.stage) {
      this.goTo(vp.stage, null);
      if (this.mode !== 'loading') this.env.timeOfDay.set('morning', 0);
    }
    this.player.teleport(vp.x, vp.z, degToRad(vp.yawDeg), degToRad(vp.pitchDeg));
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.goTo('town', null);
      this.env.timeOfDay.set('morning', 0);
      this.enterFree();
      this.view('street');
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
    seek: (index, u) => this.seek(index, u * CHAPTERS[index].duration),
    returnToWebsite: () => window.location.assign(WEBSITE_URL),
    goToViewpoint: (id) => this.view(id),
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
    const qualityChanged = !initial && (prev.quality !== s.quality || prev.shadows !== s.shadows);
    if (qualityChanged) {
      const q = this.resolveQuality();
      const levelChanged = q.level !== this.quality.level;
      this.quality = q;
      this.shared.uQuality.value = q.level === 'low' ? 0 : q.level === 'medium' ? 1 : 2;
      if (levelChanged) {
        this.env.setQuality(q);
        this.kit.dispose();
        this.kit = this.makeKit();
        this.stages.setQuality(q, this.kit);
        this.assemblePicture();
      }
      this.env.setShadowsEnabled(s.shadows);
      this.adaptive.setMin(this.minScale(q));
    }
    if (!s.adaptiveResolution) this.adaptive.reset();
    this.applyPixelRatio();
  }

  // ======================================================================== wiring

  private wireDirector(): void {
    this.director.on('chapterStart', ({ index }) => {
      if (this.director.state.time < 1) this.drop(2);
      this.ui.setChapter(index);
      if (this.director.state.time < 1) this.ui.showTitle(index);
      else this.ui.hideTitle();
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

  /** Goes to a moment of a chapter. */
  private seek(index: number, time: number): void {
    if (this.mode !== 'guided') return;
    this.speak(null);
    this.director.seek(index, time);
  }

  /** Seconds on or back, across the borders of chapters. */
  private seekBy(seconds: number): void {
    const st = this.director.state;
    const to = Math.min(st.time, st.duration) + seconds;
    if (to < 0 && st.chapterIndex > 0) this.seek(st.chapterIndex - 1, CHAPTERS[st.chapterIndex - 1].duration + to);
    else if (to >= st.duration && st.chapterIndex < CHAPTERS.length - 1) this.seek(st.chapterIndex + 1, 0);
    else this.seek(st.chapterIndex, to);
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
      case 'back':
      case 'forward':
        if (this.mode === 'guided') this.seekBy((a === 'back') === (getLocale().dir === 'rtl') ? 5 : -5);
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
    this.frameView();
  }

  /** On an upright screen the words cover the lower part, so the story's camera looks a little lower there. */
  private frameView(): void {
    const { clientWidth: w, clientHeight: h } = this.opts.viewport;
    if (this.mode === 'guided' && h > w * 1.2) this.camera.setViewOffset(w, h, 0, h * 0.07, w, h);
    else if (this.camera.view?.enabled) this.camera.clearViewOffset();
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
      this.eye.keep(realDt);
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
      this.player.yaw += realDt * 0.012;
      this.player.update(0, { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0 });
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }

    this.eye.focus();
    this.advance(dt, realDt);
    if (this.mode === 'free') {
      this.updateHover(realDt);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    this.updateCurtain(realDt);
    this.updateAudio(realDt);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) this.draw();
  }

  /** Moves the world on by `dt` seconds. */
  private advance(dt: number, realDt: number): void {
    this.shared.uTime.value = this.time;
    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.env.timeOfDay.heavens = this.stages.scene?.heavens ?? null;
    this.env.update(ctx);
    const night = 1 - Math.min(1, this.env.timeOfDay.daylight * 1.6);
    // Whoever is drawn from here on enters himself anew.
    present.begin();
    visitor.here = false;
    if (this.mode === 'free' || this.mode === 'intro') visitor.enter(this.player.position.x, this.player.position.y - EYE_HEIGHT, this.player.position.z);
    this.stages.update(dt, this.time, this.camera, night, this.unheard);
    this.prints.hazed.value = clamp01(1 - this.env.timeOfDay.daylight * 1.4 + this.env.timeOfDay.veil * 0.7);
    this.prints.update();
    this.markers.update(ctx);
  }

  /** A sound of the story; silent while time is skipped. */
  private cue(name: AudioCue): void {
    if (!this.unheard) this.audio.cue(name);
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
    const id = hit && hit.distance < 4000 ? hit.hotspot : null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.markers.setHighlighted(id);
    }
    this.ui.setHoverLabel(id ? t('free.inspect', { name: getLocale().hotspots[id].title }) : null);
    this.input.controls.setPickable(id !== null);
  }

  private updateAudio(realDt: number): void {
    const free = this.mode === 'free';
    this.audio.update(
      {
        scene: this.stages.scene?.sound ?? QUIET,
        wind: this.env.timeOfDay.wind,
        walkSpeed: free ? this.player.walkIntensity : 0,
        surface: free ? this.player.surface : 'none',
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
    this.stages?.dispose();
    this.kit?.dispose();
    this.prints?.dispose();
    this.env?.dispose();
    this.post?.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

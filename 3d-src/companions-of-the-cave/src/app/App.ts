import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision, RESPECT_DISTANCE, distanceToSleepers, inCaveFootprint } from '../controls/Collision';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { Bodies } from '../controls/solid/bodies';
import { CameraGuard } from '../controls/solid/guard';
import { Disposer } from '../core/events';
import { clamp, clamp01, damp, degToRad, lerp, smoothstep } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type { FollowSubject, FrameContext, HotspotId, QualityLevel, QualityProfile, Settings, TimelineEvent, TimelineSpeed, ViewpointId, WorldControl, WorldSnapshot } from '../core/types';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CAMERA_ROOM, CameraRig } from '../narrative/CameraRig';
import { CHAPTERS, COMPARE_INSIDE, COMPARE_OUTSIDE } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { FREE_START, HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { CAVE_ORIGIN } from '../world/cave/caveShape';
import { Cave } from '../world/cave/Cave';
import { Dog } from '../world/cave/Dog';
import { Sleepers } from '../world/cave/Sleepers';
import { Companions } from '../world/characters/Companions';
import { Crowd } from '../world/characters/Crowd';
import { City } from '../world/city/City';
import { Environment } from '../world/environment/Environment';
import { sampleGrid } from '../world/heightGrid';
import { BuildingOutline } from '../world/overlays/BuildingOutline';
import { createSharedUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { createDetailTexture, createGroundMap, createPathMap } from '../world/textures';
import { STAY_DAYS, TimeController, YEAR_DAYS } from '../world/time';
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

type Mode = 'loading' | 'intro' | 'guided' | 'free' | 'complete' | 'error' | 'text';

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

/** Free timeline speeds (days per second). */
const SPEED_RATE: Record<TimelineSpeed, number> = {
  days: 1 / 14,
  seasons: YEAR_DAYS / 40,
  centuries: STAY_DAYS / 90,
};
/** Free exploration begins on the first morning of the stay. */
const FREE_DAYS = 0.43;

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.08, 14000);
  private readonly head = new StoryLook(this.camera);
  private readonly compareCam = new THREE.PerspectiveCamera(50, 1, 0.08, 14000);
  private shared!: SharedUniforms;
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private cave!: Cave;
  private sleepers!: Sleepers;
  private dog!: Dog;
  private city!: City;
  private companions!: Companions;
  private crowd!: Crowd;
  private outline!: BuildingOutline;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private collision!: Collision;
  /** Where the people of the story are at this moment. */
  private readonly bodies = new Bodies();
  /** Keeps the story's camera out of everything. */
  private guard!: CameraGuard;
  private player!: PlayerController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly timeCtl = new TimeController();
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
  private hovered: HotspotId | null = null;
  private failed = false;
  private viewportH = 800;
  private guidedCompare = false;
  private freeCompare = false;
  private speed: TimelineSpeed | null = null;
  private insideSmooth = 0;
  private respectTimer = 0;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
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
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false, alpha: false });
    } catch (err) {
      this.mode = 'error';
      this.ui.showError('webgl', String(err));
      return;
    }
    try {
      await this.build();
    } catch (err) {
      console.error(err);
      this.mode = 'error';
      this.ui.showError('generic', String(err));
    }
  }

  private async build(): Promise<void> {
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
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.renderer.domElement);
    this.applyPixelRatio();

    this.shared = createSharedUniforms();
    this.shared.uQuality.value = this.quality.level === 'low' ? 0 : this.quality.level === 'medium' ? 1 : 2;

    this.ui.setLoading(0.08, t('loading.terrain'));
    await nextFrame();
    const detail = createDetailTexture(256);
    const pathMap = createPathMap(this.quality.level === 'low' ? 0.8 : 1.2);
    const groundMap = createGroundMap(this.quality.level === 'low' ? 768 : 1024);
    this.textures.push(detail, pathMap, groundMap);
    this.env = new Environment({ shared: this.shared, quality: this.quality, scene: this.scene, detail, pathMap, groundMap });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);
    const grid = this.env.grid;
    this.collision = new Collision(grid, () => this.shared.uYear.value);
    this.collision.add(this.env.vegetation.solids);
    this.collision.bodies = this.bodies;
    this.guard = new CameraGuard(this.collision, CAMERA_ROOM);

    this.ui.setLoading(0.42, t('loading.cave'));
    await nextFrame();
    this.cave = new Cave({ shared: this.shared, quality: this.quality, ground: (x, z) => sampleGrid(grid, x, z), detail });
    this.sleepers = new Sleepers(this.shared, this.cave.uPatch);
    this.dog = new Dog(this.shared, this.cave.uPatch);
    this.scene.add(this.cave.object, this.sleepers.object, this.dog.object);

    this.ui.setLoading(0.62, t('loading.city'));
    await nextFrame();
    this.city = new City({ shared: this.shared, grid, quality: this.quality });
    this.collision.add(this.city.solids);
    this.scene.add(this.city.object);

    this.ui.setLoading(0.78, t('loading.people'));
    await nextFrame();
    const terrain = (x: number, z: number) => sampleGrid(grid, x, z);
    this.companions = new Companions(this.shared, (x, z) => this.collision.caveFloor(x, z) ?? terrain(x, z));
    this.crowd = new Crowd(this.shared, this.quality.peopleCount, terrain, (x, z, r) => !this.collision.fits(x, z, r));
    this.outline = new BuildingOutline(terrain);
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, ground: (x, z, inside) => (inside ? (this.collision.caveFloor(x, z) ?? terrain(x, z)) : terrain(x, z)) });
    this.scene.add(this.companions.object, this.crowd.object, this.outline.object, this.markers.object);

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
      getObjects: () => [...this.markers.pickables, ...this.sleepers.pickables, ...this.dog.pickables, ...this.companions.pickables, ...this.crowd.pickables],
      terrain,
      sunDir: () => this.shared.uSunDir.value,
    });
    this.rig = new CameraRig({ groundHeight: (x, z, y) => this.worldGround(x, z, y), getFocus: (s, out) => this.world.getFocus(s, out), guard: this.guard });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.timeCtl.onPlaybackEnd = () => {
      this.speed = null;
    };
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Behind the intro: the cliff and the mouth of the cave on a summer afternoon.
    this.world.applySnapshot({ days: 0.69, companions: 'hidden', companionsU: 0, dog: 'threshold', sleepers: 'asleep', crowd: 'hidden', compare: false, outline: false });
    this.player.teleport(28, -46, degToRad(150), degToRad(10), false);
    this.resize();

    this.ui.setLoading(0.92, t('loading.plants'));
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

  /** Ground under (x, z): the cave floor for points inside the hill, else the terrain. */
  private worldGround(x: number, z: number, y?: number): number {
    return y === undefined ? (this.collision.caveFloor(x, z) ?? sampleGrid(this.env.grid, x, z)) : this.collision.floorUnder(x, y, z);
  }

  /** 0..1 how deep inside the cave a point is (0 outside). */
  private insideness(p: THREE.Vector3): number {
    const lx = p.x - CAVE_ORIGIN.x;
    const lz = p.z - CAVE_ORIGIN.z;
    if (!inCaveFootprint(lx, lz)) return 0;
    if (p.y > sampleGrid(this.env.grid, p.x, p.z) - 0.4) return 0;
    return smoothstep(-0.6, 6.5, lz);
  }

  private get compareOn(): boolean {
    return this.mode === 'guided' ? this.guidedCompare : this.mode === 'free' && this.freeCompare;
  }

  // ======================================================================== world facade

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.timeCtl.set(s.days);
      this.companions.set(s.companions, s.companionsU);
      this.dog.setState(s.dog);
      this.sleepers.setState(s.sleepers);
      this.crowd.setState(s.crowd);
      this.guidedCompare = s.compare;
      this.outline.setVisible(s.outline);
      this.showYear();
      this.enterBodies();
      this.ui?.showKeyVerse(null);
      this.ui?.showOverlay(null);
      this.ui?.setReadout(false);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'time':
          this.timeCtl.tweenTo(e.to, e.seconds, e.ease);
          break;
        case 'companions':
          this.companions.set(e.mode, e.u, e.toU, e.seconds);
          break;
        case 'dog':
          this.dog.setState(e.state);
          break;
        case 'sleepers':
          this.sleepers.setState(e.state);
          break;
        case 'crowd':
          this.crowd.setState(e.state);
          break;
        case 'compare':
          this.guidedCompare = e.on;
          break;
        case 'outline':
          this.outline.setVisible(e.on);
          break;
        case 'overlay':
          this.ui.showOverlay(e.id, e.step);
          break;
        case 'timeReadout':
          this.ui.setReadout(e.on);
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
      if (subject === 'dog') return this.dog.getFocus(out);
      return this.companions.getFocus(out);
    },
    groundHeight: (x, z, y) => this.worldGround(x, z, y),
  };

  /** Plants and houses are what they are in this year. */
  private showYear(): void {
    this.shared.uYear.value = clamp(this.timeCtl.view().year, -2, 400);
  }

  private enterBodies(): void {
    this.bodies.begin();
    this.companions.enter(this.bodies, this.dog.current === 'walking');
    this.crowd.enter(this.bodies);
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
    if (this.ui.blocking || this.mode === 'loading' || this.mode === 'error' || this.mode === 'complete' || this.mode === 'intro' || this.mode === 'text') {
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
    this.ui.setTimelineOpen(false);
    this.speed = null;
    this.timeCtl.stop();
    this.setMode('guided');
    // The director's chapterStart event updates the UI (before the chapter's first events run).
    this.director.start(index);
  }

  /** Free-exploration world: the young men asleep, the dog on the threshold, no people. */
  private freeWorld(keepTime: boolean): void {
    const days = keepTime ? clamp(this.timeCtl.days, 0, STAY_DAYS) : FREE_DAYS;
    this.world.applySnapshot({ days, companions: 'hidden', companionsU: 0, dog: 'threshold', sleepers: 'asleep', crowd: 'hidden', compare: false, outline: false });
  }

  /** The story lets go of the camera, and the view gets the width it has for exploring. */
  private lookFreely(): void {
    this.head.release();
    this.camera.fov = fieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
  }

  private enterFree(spawn?: { x: number; z: number; yawDeg: number; inside?: boolean }): void {
    void this.audio.unlock();
    this.director.stop();
    this.speak(null);
    this.ui.showKeyVerse(null);
    this.lookFreely();
    if (spawn) this.player.teleport(spawn.x, spawn.z, degToRad(spawn.yawDeg), 0, spawn.inside ?? false);
    else this.player.syncFromCamera(this.camera);
    this.setMode('free');
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.freeWorld(false);
      this.enterFree(FREE_START);
    },
    startText: () => {
      this.director?.stop();
      this.speak(null);
      this.audio.suspend();
      this.mode = 'text';
      this.ui.showText(!!this.renderer && !this.failed && this.opts.webgl.ok);
      this.updateInputMode();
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
      const keep = this.director.state.chapterIndex;
      this.freeWorld(keep >= 2);
      this.enterFree();
    },
    exploreHere: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : null;
      this.freeWorld(st.chapterIndex >= 2);
      this.enterFree(ch ? ch.exploreSpawn : FREE_START);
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
      this.player.teleport(vp.x, vp.z, degToRad(vp.yawDeg), degToRad(vp.pitchDeg), vp.inside);
    },
    openHotspot: (id) => {
      this.ui.openInfo(id);
      this.audio.cue('uiOpen');
    },
    setYear: (year) => {
      const frac = this.timeCtl.days - Math.floor(this.timeCtl.days);
      this.timeCtl.scrub(clamp(Math.floor(clamp(year, 0, 309) * YEAR_DAYS) + frac, 0, STAY_DAYS));
    },
    playTimeline: (speed) => {
      this.speed = speed;
      if (!speed) {
        this.timeCtl.stop();
        return;
      }
      if (this.timeCtl.days >= STAY_DAYS - 0.5 && speed !== 'days') this.timeCtl.scrub(FREE_DAYS);
      this.timeCtl.play(SPEED_RATE[speed], 0, speed === 'days' ? STAY_DAYS + 2 : STAY_DAYS);
    },
    setCompare: (on) => {
      this.freeCompare = on;
      this.ui.toast(on ? t('toast.compareOn') : t('toast.compareOff'));
    },
    openTimeline: () => {
      if (this.mode !== 'free') {
        const keep = this.mode === 'guided' || this.mode === 'complete';
        this.freeWorld(keep);
        this.enterFree(this.mode === 'guided' || this.mode === 'complete' ? { x: 2, z: -8, yawDeg: 0 } : FREE_START);
      }
      this.ui.closeInfo();
      this.ui.setTimelineOpen(true);
    },
    settingsChanged: (s) => this.applySettings(s, false),
    overlayChanged: () => {
      if (!this.ui) return;
      this.updateInputMode();
      if (this.ui.blocking && (this.mode === 'free' || this.mode === 'guided')) this.audio.suspend();
      else if (this.mode !== 'text') this.audio.resume();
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

  /** Converts a click to the camera and normalised coordinates of the view it falls in (split screen aware). */
  private toView(x: number, y: number): { cam: THREE.PerspectiveCamera; nx: number; ny: number } {
    const r = this.renderer.domElement.getBoundingClientRect();
    let fx = (x - r.left) / r.width;
    let fy = (y - r.top) / r.height;
    if (!this.compareOn) return { cam: this.camera, nx: fx * 2 - 1, ny: -(fy * 2 - 1) };
    const vertical = r.height > r.width;
    const first = vertical ? fy < 0.5 : fx < 0.5;
    if (vertical) fy = first ? fy * 2 : (fy - 0.5) * 2;
    else fx = first ? fx * 2 : (fx - 0.5) * 2;
    return { cam: first ? this.compareCam : this.secondCam(), nx: fx * 2 - 1, ny: -(fy * 2 - 1) };
  }

  private wireInput(): void {
    this.input.onSelect((x, y) => {
      if (this.mode !== 'free' && this.mode !== 'guided') return;
      if (this.ui.blocking) return;
      void this.audio.unlock();
      const v = this.toView(x, y);
      const hit = this.picker.pick(v.nx, v.ny, v.cam);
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
    if (this.mode === 'loading' || this.mode === 'error' || this.mode === 'text') return;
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
      case 'timeline':
        if (this.mode === 'free') this.ui.setTimelineOpen(!this.ui.isTimelineOpen);
        else this.actions.openTimeline();
        break;
      case 'compare':
        if (this.mode === 'free') this.actions.setCompare(!this.freeCompare);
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
        else if (this.mode === 'free' && this.ui.isTimelineOpen) this.actions.playTimeline(this.speed ? null : 'seasons');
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
    this.ui?.setCompareLayout(h > w);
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
    if (this.mode === 'text') return;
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
      this.player.update(dt, snap);
      if (dt > 0 && this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
      this.checkRespect(realDt, snap.moveX !== 0 || snap.moveY !== 0);
    } else if (this.mode === 'intro' && !this.settings.reducedMotion) {
      this.player.yaw += realDt * 0.008;
      this.player.update(0, { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0 });
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }

    // The clock (guided tweens advance with world time; free playback too).
    this.timeCtl.update(dt);
    const tv = this.timeCtl.view();
    const sh = this.shared;
    sh.uTime.value = this.time;
    this.showYear();
    sh.uCameraPos.value.copy(this.camera.position);

    // Shadows: sharp around the camera near the cave, wider over the valley.
    const cam = this.camera.position;
    const camDist = Math.hypot(cam.x, cam.z);
    this.camera.getWorldDirection(this.tmpV);
    if (camDist < 140) {
      this.tmpV2.set(cam.x + this.tmpV.x * 22, cam.y, cam.z + this.tmpV.z * 22);
      this.env.setShadowFocus(this.tmpV2, 55);
    } else {
      this.tmpV2.set(cam.x + this.tmpV.x * 120, sampleGrid(this.env.grid, cam.x, cam.z), cam.z + this.tmpV.z * 120);
      this.env.setShadowFocus(this.tmpV2, 190);
    }

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.env.update(ctx, tv);
    this.cave.update(ctx);
    this.sleepers.update(ctx);
    this.companions.update(ctx);
    if (this.dog.current === 'walking') {
      this.dog.walkPos.copy(this.companions.dogPos);
      this.dog.walkYaw = this.companions.dogYaw;
      this.dog.walkAmount = this.companions.walking;
    }
    this.dog.update(ctx);
    this.crowd.update(ctx);
    this.enterBodies();
    this.outline.update(ctx);
    this.markers.update(ctx);
    sh.uSoftLight.value = 1;

    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.cave.setViewportScale(scale);

    if (this.mode === 'free') this.updateHover(realDt);
    else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    // Read-outs.
    this.ui.updateTimeline({
      year: tv.year,
      hour: tv.hour,
      season: this.env.atmosphere.season.name,
      dayBlur: tv.dayBlur,
      playing: this.speed && this.timeCtl.playing ? this.speed : null,
      compare: this.compareOn,
    });
    if (this.speed && !this.timeCtl.playing) this.speed = null;

    const inside = this.insideness(this.camera.position);
    this.insideSmooth += (inside - this.insideSmooth) * damp(2.2, realDt);
    this.updateAudio(realDt, tv.rate, inside);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) this.render();
  }

  /** Exposure, adapting to the dark of the cave like the eye (strong by day, mild at night). */
  private exposureFor(inside: number): number {
    const day = this.env.atmosphere.daylight;
    const boost = lerp(1.6, 5.2, day);
    return this.env.atmosphere.exposure * lerp(1, boost, inside);
  }

  /** The other half of the split view: the main camera, or a fixed view outside when the main camera is in the cave. */
  private secondCam(): THREE.PerspectiveCamera {
    return this.insideness(this.camera.position) > 0.2 ? this.outsideCam : this.camera;
  }

  private readonly outsideCam = new THREE.PerspectiveCamera(COMPARE_OUTSIDE.fov, 1, 0.08, 14000);

  private render(): void {
    const r = this.renderer;
    r.shadowMap.needsUpdate = true;
    if (!this.compareOn) {
      r.setScissorTest(false);
      r.toneMappingExposure = this.exposureFor(this.insideSmooth);
      this.env.followCamera(this.camera);
      this.picture?.render(this.scene, this.camera, this.adaptive.exhausted ? 'low' : this.quality.level);
      return;
    }
    const size = r.getSize(this.tmpSize);
    const w = size.x;
    const h = size.y;
    const vertical = h > w;
    const aW = vertical ? w : Math.floor(w / 2);
    const aH = vertical ? Math.floor(h / 2) : h;
    // View A: inside the cave (left or top).
    this.compareCam.position.set(...COMPARE_INSIDE.position);
    this.compareCam.lookAt(...COMPARE_INSIDE.target);
    this.compareCam.fov = COMPARE_INSIDE.fov;
    this.compareCam.aspect = aW / Math.max(1, aH);
    this.compareCam.updateProjectionMatrix();
    r.setScissorTest(true);
    const ay = vertical ? h - aH : 0;
    r.setViewport(0, ay, aW, aH);
    r.setScissor(0, ay, aW, aH);
    r.toneMappingExposure = this.exposureFor(1);
    // Nothing outside can be seen from this view: skip the landscape for speed.
    const hidden = [this.env.terrain.mesh, this.env.vegetation.object, this.city.object, this.crowd.object, this.markers.object, this.companions.object];
    const was = hidden.map((o) => o.visible);
    for (const o of hidden) o.visible = false;
    this.env.followCamera(this.compareCam);
    r.render(this.scene, this.compareCam);
    hidden.forEach((o, i) => (o.visible = was[i]));
    // View B: outside (right or bottom).
    const cam = this.secondCam();
    if (cam === this.outsideCam) {
      this.outsideCam.position.set(...COMPARE_OUTSIDE.position);
      this.outsideCam.lookAt(...COMPARE_OUTSIDE.target);
    }
    const bW = vertical ? w : w - aW;
    const bH = vertical ? h - aH : h;
    const prevAspect = cam.aspect;
    cam.aspect = bW / Math.max(1, bH);
    cam.updateProjectionMatrix();
    r.setViewport(vertical ? 0 : aW, 0, bW, bH);
    r.setScissor(vertical ? 0 : aW, 0, bW, bH);
    r.toneMappingExposure = this.exposureFor(cam === this.camera ? this.insideSmooth : 0);
    r.shadowMap.needsUpdate = false;
    this.env.followCamera(cam);
    r.render(this.scene, cam);
    cam.aspect = prevAspect;
    cam.updateProjectionMatrix();
    r.setScissorTest(false);
    r.setViewport(0, 0, w, h);
  }

  private readonly tmpSize = new THREE.Vector2();

  /** Free mode: a gentle reminder when the visitor walks up to the respectful distance. */
  private checkRespect(realDt: number, moving: boolean): void {
    this.respectTimer -= realDt;
    if (!moving || this.respectTimer > 0) return;
    const p = this.player.position;
    if (this.insideness(p) < 0.3) return;
    const dd = distanceToSleepers(p.x - CAVE_ORIGIN.x, p.z - CAVE_ORIGIN.z);
    if (dd < RESPECT_DISTANCE + 0.35) {
      this.ui.toast(t('free.respect'));
      this.respectTimer = 9;
    }
  }

  private updateHover(realDt: number): void {
    this.hoverTimer -= realDt;
    if (this.hoverTimer > 0) return;
    this.hoverTimer = 0.12;
    if (this.ui.blocking) return;
    let hit = null;
    if (this.input.pointerLocked) hit = this.picker.pick(0, 0, this.camera);
    else if (this.hoverPos) {
      const v = this.toView(this.hoverPos.x, this.hoverPos.y);
      hit = this.picker.pick(v.nx, v.ny, v.cam);
    }
    const id = hit && hit.distance < 2500 ? hit.hotspot : null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.markers.setHighlighted(id);
    }
    this.ui.setHoverLabel(id ? t('free.inspect', { name: getLocale().hotspots[id].title }) : null);
    this.input.controls.setPickable(id !== null);
  }

  private updateAudio(realDt: number, timeRate: number, inside: number): void {
    const cam = this.camera.position;
    this.camera.getWorldDirection(this.tmpV);
    const near = inside > 0.3 ? clamp01(1 - (distanceToSleepers(cam.x - CAVE_ORIGIN.x, cam.z - CAVE_ORIGIN.z) - 2) / 6) : 0;
    const crowdNear = this.crowd.level * clamp01(1 - Math.hypot(cam.x, cam.z + 10) / 160);
    this.audio.update(
      {
        listener: cam,
        forward: this.tmpV,
        daylight: this.env.atmosphere.daylight,
        wind: this.env.atmosphere.wind,
        inside,
        nearSleepers: near,
        timeRate,
        green: this.env.atmosphere.season.green,
        crowd: crowdNear,
        walkSpeed: this.mode === 'free' ? this.player.walkIntensity : 0,
        surface: this.mode === 'free' ? this.player.surface : 'none',
      },
      realDt,
    );
  }

  // ======================================================================== dev helpers (used by automated checks)

  /** Dev only: state summary for automated checks. */
  debugState(): Record<string, unknown> {
    const tv = this.timeCtl.view();
    return {
      mode: this.mode,
      chapter: this.director?.state.chapterIndex,
      year: tv.year,
      hour: tv.hour,
      dayBlur: tv.dayBlur,
      seasonBlur: tv.seasonBlur,
      compare: this.compareOn,
      camera: this.camera.position.toArray(),
      inside: this.insideness(this.camera.position),
      patch: this.cave?.uPatch.value,
      triangles: this.renderer?.info.render.triangles,
      calls: this.renderer?.info.render.calls,
    };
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
    this.companions?.dispose();
    this.crowd?.dispose();
    this.outline?.dispose();
    this.dog?.dispose();
    this.sleepers?.dispose();
    this.cave?.dispose();
    this.city?.dispose();
    this.env?.dispose();
    for (const tx of this.textures) tx.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}


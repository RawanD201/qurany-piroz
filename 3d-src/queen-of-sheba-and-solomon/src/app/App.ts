import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { everyone } from '../controls/solid/bodies';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { Disposer } from '../core/events';
import { clamp, clamp01, degToRad } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  FollowSubject,
  FrameContext,
  HotspotId,
  LocationId,
  QualityLevel,
  QualityProfile,
  Settings,
  ThroneState,
  TimelineEvent,
  ViewpointId,
  WorldControl,
  WorldSnapshot,
} from '../core/types';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CameraRig } from '../narrative/CameraRig';
import { CHAPTERS, THRONE_CHAPTER } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { FREE_START, HOTSPOTS, VIEWPOINTS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { CourtPalace } from '../world/architecture/CourtPalace';
import { GlassFloor } from '../world/architecture/GlassFloor';
import { createMaterials, disposeMaterials, type Materials } from '../world/architecture/materials';
import { ShebaPalace } from '../world/architecture/ShebaPalace';
import { Birds } from '../world/characters/Birds';
import { Crowds } from '../world/characters/Crowds';
import { Hoopoe, Letter } from '../world/characters/Hoopoe';
import { Queen } from '../world/characters/Queen';
import { SolomonLight } from '../world/characters/SolomonLight';
import { Throne } from '../world/characters/Throne';
import { Effects } from '../world/effects/Effects';
import { Environment } from '../world/environment/Environment';
import { Vegetation } from '../world/environment/Vegetation';
import { COURT, PLACES, PROCESSION_PATH, SHEBA, cx, gardenAt, indoorAt, locationAt, originX, surfaceAt, sx, walkHeight } from '../world/layout';
import { createSharedUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { groundDetailTexture } from '../world/textures';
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


/** The world as found in free exploration (before choosing a moment on the timeline). */
const FREE_WORLD: WorldSnapshot = {
  timeOfDay: 'morning',
  throne: 'sheba',
  queen: 'enthroned',
  solomon: 'enthroned',
  hoopoe: 'sheba',
  letter: 'stand',
  sheba: 'daily',
  advisers: 'council',
  courtiers: 'hall',
  envoys: 'hidden',
  attendants: 'hidden',
  birds: 'scattered',
};

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.1, 12000);
  private readonly head = new StoryLook(this.camera);
  private shared!: SharedUniforms;
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private env!: Environment;
  private materials!: Materials;
  private sheba!: ShebaPalace;
  private court!: CourtPalace;
  private glass!: GlassFloor;
  private shebaThrone!: Throne;
  private courtThrone!: Throne;
  private queen!: Queen;
  private solomon!: SolomonLight;
  private hoopoe!: Hoopoe;
  private letter!: Letter;
  private crowds!: Crowds;
  private birds!: Birds;
  private vegetation!: Vegetation;
  private effects!: Effects;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private collision!: Collision;
  private player!: PlayerController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly lights: THREE.PointLight[] = [];
  private readonly audio = new AudioManager();
  private readonly adaptive = new AdaptiveResolution();
  private picture: Picture | null = null;
  private readonly d = new Disposer();
  private readonly textures: THREE.Texture[] = [];
  private mode: Mode = 'loading';
  private location: LocationId = 'sheba';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  private viewportH = 800;
  private transferCountdown = -1;
  private transferDoneIn = -1;
  private glassSteps = 0;
  private readonly prevCam = new THREE.Vector3();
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
      viewpoints: VIEWPOINTS,
      hotspots: HOTSPOTS,
      websiteUrl: this.opts.websiteUrl,
    });
    if (!this.opts.webgl.ok) {
      this.mode = 'text';
      this.ui.showTextFallback(this.opts.webgl.reason);
      return;
    }
    this.ui.setLoading(0.03, t('loading.title'));
    await nextFrame();
    // The picture pass smooths edges itself; only the low level draws straight to the screen.
    const early = this.settings.quality === 'auto' ? autoQuality() : this.settings.quality;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: early === 'low', powerPreference: 'high-performance', stencil: false, alpha: false });
    } catch (err) {
      this.mode = 'text';
      this.ui.showTextFallback(String(err));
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
    this.renderer.shadowMap.enabled = this.quality.shadows;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.renderer.domElement);
    this.applyPixelRatio();
    this.shared = createSharedUniforms();

    this.ui.setLoading(0.1, t('loading.land'));
    await nextFrame();
    const detail = groundDetailTexture(256);
    this.textures.push(detail);
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene, detail });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);
    const terrain = (x: number, z: number) => this.env.terrainHeight(x, z);
    const ground = (x: number, z: number) => walkHeight(x, z, terrain);

    this.ui.setLoading(0.28, t('loading.sheba'));
    await nextFrame();
    this.materials = createMaterials(this.quality);
    this.sheba = new ShebaPalace(this.materials, this.quality);
    this.scene.add(this.sheba.object);

    this.ui.setLoading(0.46, t('loading.court'));
    await nextFrame();
    this.court = new CourtPalace(this.materials, this.quality);
    this.scene.add(this.court.object);
    const reflect = (m: THREE.MeshStandardMaterial) => this.env.registerReflective(m);
    this.glass = new GlassFloor({ quality: this.quality, envMaterial: reflect, viewport: () => this.viewportSize() });
    this.scene.add(this.glass.object);

    this.ui.setLoading(0.62, t('loading.people'));
    await nextFrame();
    this.shebaThrone = new Throne({ shared: this.shared, gold: this.materials.gold, stone: this.materials.shebaStone, reflect, anchor: PLACES.shebaThrone, yaw: 0 });
    this.courtThrone = new Throne({ shared: this.shared, gold: this.materials.gold, stone: this.materials.shebaStone, reflect, anchor: PLACES.courtThrone, yaw: 0 });
    this.queen = new Queen(this.shared, ground);
    this.solomon = new SolomonLight();
    this.hoopoe = new Hoopoe();
    this.letter = new Letter();
    this.crowds = new Crowds({ shared: this.shared, ground });
    this.birds = new Birds(this.shared);
    this.vegetation = new Vegetation({ shared: this.shared, quality: this.quality, ground: terrain });
    this.scene.add(
      this.shebaThrone.object,
      this.courtThrone.object,
      this.queen.object,
      this.solomon.object,
      this.hoopoe.object,
      this.letter.object,
      this.crowds.object,
      this.birds.object,
      this.vegetation.object,
    );
    this.wireCharacters();

    this.ui.setLoading(0.8, t('loading.light'));
    await nextFrame();
    for (const m of this.materials.reflective) reflect(m);
    this.effects = new Effects({ shared: this.shared, quality: this.quality });
    this.scene.add(this.effects.object);
    const shebaLamp = new THREE.PointLight(0xffb070, 22, 34, 1.6);
    shebaLamp.position.set(sx(0), SHEBA.podium.top + 7, -36);
    const courtLamp = new THREE.PointLight(0xffc080, 18, 30, 1.6);
    courtLamp.position.set(cx(0), COURT.hall.floor + 6, -70);
    this.lights.push(shebaLamp, courtLamp);
    this.scene.add(shebaLamp, courtLamp);
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, ground, resolve: (id, out) => this.resolveMarker(id, out) });
    this.scene.add(this.markers.object);

    const drawn = [...this.sheba.solids, ...this.court.solids, ...this.vegetation.solids];
    const people = everyone(this.crowds, this.queen, this.solomon, this.hoopoe, this.birds);
    this.collision = new Collision({ atSheba: () => this.shebaThrone.isPresent, atCourt: () => this.courtThrone.isPresent }, terrain, drawn, people);
    this.crowds.room = (x, z) => !this.collision.blocked(x, z, 0.4, 0.12);
    this.birds.room = (x, z, r) => this.collision.isFree(x, z, r, 0.24);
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
        ...this.queen.pickables,
        ...this.solomon.pickables,
        ...this.hoopoe.pickables,
        ...this.letter.pickables,
        ...this.shebaThrone.pickables,
        ...this.courtThrone.pickables,
        ...this.crowds.pickables,
        ...this.birds.pickables,
        ...this.glass.pickables,
      ],
      getObstacles: () => this.collision.obstacles,
      groundHeight: ground,
    });
    this.rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => this.world.getFocus(s, out), air: this.collision, onCut: () => this.ui.flashCut() });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Opening scene behind the intro: the gardens and palace of Sheba in the morning.
    this.world.applySnapshot(FREE_WORLD);
    this.player.teleport(sx(0), 150, 0, degToRad(5));
    this.resize();

    this.ui.setLoading(0.92, t('loading.light'));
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
    this.prevCam.copy(this.camera.position);
    this.running = true;
    this.raf = requestAnimationFrame(this.frame);
  }

  private resolveQuality(): QualityProfile {
    const level = this.settings.quality === 'auto' ? this.autoLevel : this.settings.quality;
    const base = qualityProfile(level);
    return { ...base, shadows: base.shadows && this.settings.shadows };
  }

  private viewportSize(): { w: number; h: number } {
    const pr = this.renderer.getPixelRatio();
    return { w: (this.opts.viewport.clientWidth || window.innerWidth) * pr, h: (this.opts.viewport.clientHeight || window.innerHeight) * pr };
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
    return this.collision ? this.collision.groundHeight(x, z) : walkHeight(x, z, (a, b) => this.env.terrainHeight(a, b));
  }

  // ======================================================================== characters

  private wireCharacters(): void {
    this.hoopoe.onDrop = (at) => this.letter.setState('falling', at);
    this.hoopoe.onFlap = () => {
      if (this.hoopoe.object.position.distanceTo(this.camera.position) < 25 && Math.random() < 0.35) this.audio.cue('wings');
    };
    this.letter.onLanded = () => this.audio.cue('letterDrop');
    this.letter.hoopoePoint = (out) => this.hoopoe.carryPoint(out);
    this.letter.handPoint = (out) => (this.queen.state === 'council' ? this.queen.leftHand(out).add(this.tmpV2.set(0, -0.02, 0.05)) : this.queen.handsCenter(out));
    this.letter.handYaw = () => this.queen.yaw;
    this.queen.onPickUp = () => this.letter.setState('inHand');
    this.queen.onStep = () => {
      const p = this.queen.object.position;
      if (surfaceAt(p.x, p.z) === 'glass' && this.glassSteps < 4) {
        this.glassSteps++;
        this.audio.cue('glass');
      }
    };
    this.queen.attendantsHeld = () => this.crowds.attendantsHeld;
    this.crowds.attendantsLeader = () => (this.queen.processionU >= 0 ? { path: PROCESSION_PATH, u: this.queen.processionU, moving: this.queen.walking } : null);
  }

  private setThrone(state: ThroneState): void {
    this.shebaThrone.setPresent(state === 'sheba');
    this.shebaThrone.setDisguised(false, true);
    this.courtThrone.setPresent(state !== 'sheba');
    this.courtThrone.setDisguised(state === 'courtDisguised', true);
  }

  private resolveMarker(id: HotspotId, out: THREE.Vector3): THREE.Vector3 | null {
    switch (id) {
      case 'throne': {
        const p = this.shebaThrone.isPresent ? PLACES.shebaThrone : this.courtThrone.isPresent ? PLACES.courtThrone : null;
        return p ? out.set(p.x, p.y, p.z) : null;
      }
      case 'letter':
        return this.letter.object.visible ? out.copy(this.letter.object.position) : null;
      case 'queen':
        return this.queen.object.visible ? out.copy(this.queen.object.position) : null;
      case 'hoopoe':
        return this.hoopoe.object.visible ? out.copy(this.hoopoe.object.position) : null;
      case 'solomon':
        return this.solomon.object.visible ? out.copy(this.solomon.object.position) : null;
      case 'gift':
        return this.crowds.envoysVisible ? this.crowds.envoyFocus(out).setY(out.y - 1.4) : null;
      default:
        return null;
    }
  }

  // ======================================================================== world facade

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.env.timeOfDay.set(s.timeOfDay, 0);
      this.setThrone(s.throne);
      this.queen.setState(s.queen, true);
      this.solomon.setState(s.solomon, true);
      this.hoopoe.setState(s.hoopoe);
      this.letter.setState(s.letter);
      this.crowds.setState('sheba', s.sheba);
      this.crowds.setState('advisers', s.advisers);
      this.crowds.setState('courtiers', s.courtiers);
      this.crowds.setState('envoys', s.envoys);
      this.crowds.setState('attendants', s.attendants);
      this.birds.setState(s.birds);
      this.transferCountdown = -1;
      this.transferDoneIn = -1;
      this.glassSteps = 0;
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      const rm = this.settings.reducedMotion;
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name, e.seconds ?? 0);
          break;
        case 'queen':
          this.queen.setState(e.state, false);
          break;
        case 'solomon':
          this.solomon.setState(e.state, false);
          break;
        case 'hoopoe':
          this.hoopoe.setState(e.state);
          break;
        case 'letter':
          this.letter.setState(e.state);
          break;
        case 'throne':
          if (e.action === 'transfer') {
            this.courtThrone.setDisguised(false, true);
            this.shebaThrone.vanish(rm);
            this.courtThrone.appear(rm);
          } else if (e.action === 'vanish') {
            this.shebaThrone.vanish(rm);
          } else if (e.action === 'appear') {
            this.courtThrone.setDisguised(false, true);
            this.courtThrone.appear(rm);
          } else {
            this.courtThrone.setDisguised(true, false);
          }
          break;
        case 'group':
          if (e.group === 'birds') this.birds.setState(e.state);
          else this.crowds.setState(e.group, e.state);
          break;
        case 'glass':
          this.glass.gleam();
          break;
        case 'audio':
          this.audio.cue(e.cue);
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref, e.passage);
          break;
      }
    },
    getFocus: (subject: FollowSubject, out) => {
      if (subject === 'queen') return this.queen.focus(out);
      if (subject === 'hoopoe') return this.hoopoe.focus(out);
      return this.crowds.envoyFocus(out);
    },
    groundHeight: (x, z) => this.groundAt(x, z),
  };

  // ======================================================================== modes

  private setMode(mode: Mode): void {
    this.mode = mode;
    if (mode !== 'text') this.ui.setMode(mode);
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
    this.tmpV.copy(this.camera.position);
    if (spawn) this.player.teleport(spawn.x, spawn.z, degToRad(spawn.yawDeg), 0);
    else this.player.syncFromCamera(this.camera);
    // From high up or far away one is set down on the ground: a cut, not a leap.
    if (this.camera.position.distanceTo(this.tmpV) > 1.5) this.ui.flashCut();
    this.setMode('free');
    this.location = locationAt(this.player.position.x);
    this.ui.setFreeLocation(this.location);
    this.ui.setTouchActive(this.input.touchActive);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.world.applySnapshot(FREE_WORLD);
      this.enterFree(FREE_START.sheba);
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
    exploreChapter: (i) => {
      const ch = CHAPTERS[i];
      this.world.applySnapshot({ ...ch.initial, ...(ch.final ?? {}) });
      this.enterFree(ch.exploreSpawn);
      this.ui.flashCut();
      this.ui.toast(t('toast.arrived', { place: getLocale().chapters[ch.id].title }));
    },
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
      const before = locationAt(this.player.position.x);
      this.player.teleport(vp.x, vp.z, degToRad(vp.yawDeg), degToRad(vp.pitchDeg));
      if (vp.location !== before) this.ui.flashCut();
    },
    travel: (loc) => {
      void this.audio.unlock();
      const s = FREE_START[loc];
      this.player.teleport(s.x, s.z, degToRad(s.yawDeg), degToRad(3));
      this.ui.flashCut();
      this.ui.toast(t('toast.arrived', { place: getLocale().locations[loc] }));
    },
    watchTransfer: () => {
      if (this.mode !== 'free') {
        this.startGuided(THRONE_CHAPTER);
        return;
      }
      this.setThrone('sheba');
      this.transferCountdown = 3;
      this.transferDoneIn = -1;
      this.ui.toast(locationAt(this.camera.position.x) === 'sheba' ? t('free.transferFar') : t('free.transferSoon'));
    },
    setGlassReading: (on) => {
      this.glass.setReading(on);
      this.ui.setGlassReading(on);
      this.ui.toast(on ? t('toast.glassOn') : t('toast.glassOff'));
    },
    openHotspot: (id) => {
      this.ui.openInfo(id);
      this.audio.cue('uiOpen');
    },
    settingsChanged: (s) => this.applySettings(s, false),
    overlayChanged: () => {
      if (!this.ui) return;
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
    // T opens the timeline (not part of the shared input module's shortcut set).
    this.d.listen(window, 'keydown', ((e: KeyboardEvent) => {
      if (e.code !== 'KeyT' || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'SELECT' || tgt.tagName === 'TEXTAREA')) return;
      if ((this.mode === 'free' || this.mode === 'guided') && !this.ui.blocking) this.ui.openTimeline();
    }) as EventListener);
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
    const pr = this.renderer.getPixelRatio();
    this.viewportH = h * pr;
    this.glass?.setSize(w * pr, h * pr, this.quality.reflectionScale);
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
      this.player.yaw += realDt * 0.008;
      this.player.update(0, { moveX: 0, moveY: 0, run: false, lookYaw: 0, lookPitch: 0 });
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }

    // A cut between the two places: a brief fade from black.
    const cam = this.camera.position;
    if (cam.distanceTo(this.prevCam) > 300) this.ui.flashCut();
    this.prevCam.copy(cam);
    const here = locationAt(cam.x);
    if (here !== this.location) {
      this.location = here;
      if (this.mode === 'free') this.ui.setFreeLocation(here);
    }

    // Free mode: watching the throne being brought.
    if (this.transferCountdown >= 0 && dt > 0) {
      this.transferCountdown -= dt;
      if (this.transferCountdown < 0) {
        this.world.runEvent({ at: 0, type: 'throne', action: 'transfer' });
        this.audio.cue('transfer');
        this.transferDoneIn = 3.2;
      }
    }
    if (this.transferDoneIn >= 0 && dt > 0) {
      this.transferDoneIn -= dt;
      if (this.transferDoneIn < 0 && this.mode === 'free') this.ui.toast(t('free.transferDone'));
    }

    this.crowds.visitor = this.queen.visitor = this.mode === 'free' || this.mode === 'intro' ? this.player.position : null;
    this.shared.uTime.value = this.time;
    this.shared.uCameraPos.value.copy(cam);

    // Shadows: sharp around the viewer; wider when the camera is high.
    this.camera.getWorldDirection(this.tmpV);
    const above = cam.y - this.groundAt(cam.x, cam.z);
    if (above < 40) {
      this.tmpV2.set(cam.x + this.tmpV.x * 28, cam.y, cam.z + this.tmpV.z * 28);
      this.env.setShadowFocus(this.tmpV2, indoorAt(cam.x, cam.z) > 0.5 ? 60 : 95);
    } else {
      this.tmpV2.set(originX(here), 0, here === 'sheba' ? -10 : -10);
      this.env.setShadowFocus(this.tmpV2, 180);
    }

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.env.update(ctx);
    this.sheba.object.visible = here === 'sheba';
    this.court.object.visible = here === 'court';
    this.shebaThrone.update(ctx);
    this.courtThrone.update(ctx);
    this.queen.update(ctx);
    this.solomon.update(ctx);
    this.hoopoe.update(ctx);
    this.letter.update(ctx);
    this.crowds.update(ctx);
    this.birds.update(ctx);
    this.vegetation.update(ctx);
    this.glass.update(ctx);
    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.effects.setViewportScale(scale);
    this.shebaThrone.setViewportScale(scale);
    this.courtThrone.setViewportScale(scale);
    this.effects.update(ctx, this.env.timeOfDay.daylight);
    this.markers.update(ctx);

    if (this.mode === 'free') this.updateHover(realDt);
    else if (this.hovered) {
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
    this.hoverTimer = 0.15;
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
    const id = hit && hit.distance < 1500 ? hit.hotspot : null;
    if (id !== this.hovered) {
      this.hovered = id;
      this.markers.setHighlighted(id);
    }
    this.ui.setHoverLabel(id ? t('free.inspect', { name: getLocale().hotspots[id].title }) : null);
    this.input.controls.setPickable(id !== null);
  }

  private updateAudio(realDt: number): void {
    const cam = this.camera.position;
    const q = this.queen.object.position;
    const nearGroup = this.crowds.crowdLevel * clamp01(1 - Math.min(cam.distanceTo(q), 60) / 60 + 0.3);
    this.audio.update(
      {
        listener: cam,
        daylight: this.env.timeOfDay.daylight,
        location: this.location,
        garden: gardenAt(cam.x, cam.z),
        indoor: indoorAt(cam.x, cam.z),
        crowd: nearGroup,
        incense: this.effects.incenseNear(cam),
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
    this.crowds?.dispose();
    this.birds?.dispose();
    this.vegetation?.dispose();
    this.queen?.dispose();
    this.solomon?.dispose();
    this.hoopoe?.dispose();
    this.letter?.dispose();
    this.shebaThrone?.dispose();
    this.courtThrone?.dispose();
    this.glass?.dispose();
    this.sheba?.dispose();
    this.court?.dispose();
    for (const l of this.lights) l.dispose();
    if (this.materials) disposeMaterials(this.materials);
    this.env?.dispose();
    for (const tx of this.textures) tx.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

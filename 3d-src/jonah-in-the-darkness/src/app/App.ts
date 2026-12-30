import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { SwimController } from '../controls/SwimController';
import { Disposer } from '../core/events';
import { clamp, clamp01, damp } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  FollowSubject,
  FrameContext,
  FreeWorld,
  HotspotDefinition,
  HotspotId,
  Medium,
  P3,
  QualityLevel,
  QualityProfile,
  SceneId,
  Settings,
  ShotFrame,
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
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS, lookAngles } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { LuminousLight } from '../world/creatures/LuminousLight';
import { FishBody } from '../world/creatures/fishShape';
import { Whale } from '../world/creatures/Whale';
import { Particles } from '../world/effects/Particles';
import { Sky, createSkyUniforms } from '../world/environment/Sky';
import { Terrain } from '../world/environment/Terrain';
import { TimeOfDay } from '../world/environment/TimeOfDay';
import { TOWN, distanceToShore } from '../world/layout';
import { Gourd } from '../world/objects/Gourd';
import { Ship } from '../world/objects/Ship';
import { Town } from '../world/objects/Town';
import { Ocean, createShoreTexture } from '../world/ocean/Ocean';
import { waveHeight } from '../world/ocean/waves';
import { FREE_SHIP, createStoryState, evaluateStory, insideCavity, seaScale, worldToWhaleLocal } from '../world/story';
import type { WebGLSupport } from './capabilities';
import { Picture } from '../gfx/PostFX';
import { AdaptiveResolution, QUALITY_PROFILES, autoQuality, detectDevice, qualityProfile, type DeviceInfo } from './quality';
import { loadSettings, saveSettings } from './settings';

export interface AppOptions {
  viewport: HTMLElement;
  vignette: HTMLElement | null;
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

const BELLY_FOG = new THREE.Color(0.006, 0.003, 0.003);
const ONE = new THREE.Vector3(1, 1, 1);

export class App {
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(68, 1, 0.1, 12000);
  private readonly head = new StoryLook(this.camera);
  private settings: Settings = loadSettings();
  private device!: DeviceInfo;
  private quality: QualityProfile = QUALITY_PROFILES.medium;
  private autoLevel: QualityLevel = 'medium';
  private ui!: UI;
  private sky!: Sky;
  private tod!: TimeOfDay;
  private ocean!: Ocean;
  private terrain!: Terrain;
  private town!: Town;
  private ship!: Ship;
  private whale!: Whale;
  private light!: LuminousLight;
  private gourd!: Gourd;
  private particles!: Particles;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private collision!: Collision;
  private swim!: SwimController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly audio = new AudioManager();
  private readonly adaptive = new AdaptiveResolution();
  private picture: Picture | null = null;
  private readonly d = new Disposer();
  private readonly textures: THREE.Texture[] = [];
  private readonly uTime = { value: 0 };
  private readonly uDaylight = { value: 0 };
  private readonly uTopLight = { value: new THREE.Color() };
  private readonly uPointScale = { value: 600 };
  private readonly fog = new THREE.FogExp2(0x000000, 0.001);
  private readonly story = createStoryState();
  private sceneId: SceneId = 'free-night';
  private freeWorldState: FreeWorld = 'night';
  private freeTime = 0;
  /** How fast the fish swims in free exploration (0..1): it waits for whoever is in its way. */
  private fishPace = 1;
  private introTime = 0;
  private mode: Mode = 'loading';
  private medium: Medium = 'air';
  private time = 0;
  private last = 0;
  private raf = 0;
  private running = false;
  private renderAccum = 0;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  private viewportH = 800;
  private fade = 0;
  private fadeTarget = 0;
  private fadeSpeed = 1;
  private seaScale = 0.5;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpQ = new THREE.Quaternion();
  private readonly tmpE = new THREE.Euler();
  private readonly p3: P3 = { x: 0, y: 0, z: 0 };
  private readonly p3b: P3 = { x: 0, y: 0, z: 0 };
  private readonly fogColor = new THREE.Color();
  private readonly tmpColor = new THREE.Color();
  /** Dev only: when set, the camera is placed here instead of following the mode. */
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
    this.quality = qualityProfile(this.settings.quality === 'auto' ? this.autoLevel : this.settings.quality);
    this.picture = new Picture(this.renderer);
    this.adaptive.setMin(this.quality.minPixelRatio / this.quality.maxPixelRatio);
    this.ui.setQualityLabel(t(`settings.quality.${this.autoLevel}`));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    this.opts.viewport.appendChild(this.renderer.domElement);
    this.applyPixelRatio();
    this.scene.fog = this.fog;
    this.scene.background = new THREE.Color(0x000000);

    this.ui.setLoading(0.1, t('loading.sea'));
    await nextFrame();
    const skyU = createSkyUniforms(this.uTime);
    this.sky = new Sky(skyU);
    this.tod = new TimeOfDay(skyU);
    this.scene.add(this.sky.mesh, this.tod.keyLight, this.tod.keyLight.target, this.tod.hemi);
    const shore = createShoreTexture();
    this.textures.push(shore);
    this.ocean = new Ocean({ sky: skyU, water: this.tod.water, quality: this.quality, shore, time: this.uTime });
    this.scene.add(this.ocean.object);

    this.ui.setLoading(0.3, t('loading.shore'));
    await nextFrame();
    this.terrain = new Terrain({ quality: this.quality, time: this.uTime, daylight: this.uDaylight });
    this.town = new Town({ quality: this.quality, scale: this.uPointScale });
    this.gourd = new Gourd();
    this.scene.add(this.terrain.object, this.town.object, this.gourd.object);

    this.ui.setLoading(0.55, t('loading.ship'));
    await nextFrame();
    this.ship = new Ship({ time: this.uTime, low: this.quality.level === 'low' });
    this.scene.add(this.ship.object);

    this.ui.setLoading(0.72, t('loading.fish'));
    await nextFrame();
    this.whale = new Whale({ quality: this.quality, time: this.uTime, topLight: this.uTopLight });
    this.light = new LuminousLight(this.uTime);
    this.particles = new Particles(this.quality, this.uTime);
    this.markers = new HotspotMarkers({
      time: this.uTime,
      defs: HOTSPOTS,
      position: (def, out) => this.markerPosition(def, out),
      allowed: (def) => this.markerAllowed(def),
    });
    this.scene.add(this.whale.object, this.light.object, this.particles.object, this.markers.object);

    const locale = getLocale();
    this.input = new InputManager({
      view: this.opts.viewport,
      overlay: this.opts.touchLayer,
      camera: this.camera,
      language: locale.code,
      direction: locale.dir,
      reducedMotion: () => this.settings.reducedMotion,
      notify: (text) => this.ui.toast(text),
      buttons: { hint: t('controls.hint'), rise: { up: t('controls.rise'), down: t('controls.sink') } },
    });
    this.input.setLookSettings(this.settings.lookSensitivity, this.settings.reverseDrag);
    this.ui.setTouchActive(this.input.touchActive);
    this.collision = new Collision({
      ground: (x, z) => this.terrain.heightAt(x, z),
      standing: [...this.terrain.solids, ...this.town.solids],
      gourd: this.gourd.solids,
      ship: this.ship,
      fish: new FishBody(),
    });
    this.swim = new SwimController(this.camera, this.collision);
    this.swim.speedMultiplier = this.settings.walkSpeed;
    this.input.controls.enableGoingTo({ renderer: this.renderer, scene: this.scene, go: (point) => this.swim.goTo(point, this.settings.reducedMotion) });
    this.picker = new Picker({
      getObjects: () => [...this.markers.pickables, ...this.light.pickables, ...this.whale.pickables, ...this.ship.pickables, ...this.gourd.pickables, ...this.town.pickables],
      seaHeight: (x, z) => waveHeight(x, z, this.time, this.seaScale),
      inside: () => this.medium === 'belly',
    });
    this.rig = new CameraRig({
      getFocus: (s, out) => this.world.getFocus(s, out),
      getFrame: (f, out) => this.world.getFrame(f, out),
      clampCamera: (p) => this.world.clampCamera(p),
      air: this.collision,
      foresee: (seconds) => this.evaluate(seconds),
    });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Behind the intro: the ship hove to on the night sea, seen from above the water.
    this.tod.set('night', 0);
    this.setScene('free-night');
    this.placeIntroCamera(0);
    this.resize();

    this.ui.setLoading(0.92, t('loading.fish'));
    await nextFrame();
    this.tick(0, false);
    try {
      this.picture.ready(this.quality.level);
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

  private applyPixelRatio(): void {
    const dpr = this.device?.dpr ?? window.devicePixelRatio ?? 1;
    const scale = this.settings.resolutionScale * (this.settings.adaptiveResolution ? this.adaptive.scale : 1);
    const pr = clamp(Math.min(dpr, this.quality.maxPixelRatio) * scale, 0.5, 3);
    if (Math.abs(this.renderer.getPixelRatio() - pr) > 0.01) {
      this.renderer.setPixelRatio(pr);
      this.resize();
    }
  }

  private placeIntroCamera(t: number): void {
    const a = 0.6 + t * 0.012;
    this.camera.position.set(FREE_SHIP.x + Math.cos(a) * 70, 16, FREE_SHIP.z + Math.sin(a) * 70);
    this.camera.lookAt(FREE_SHIP.x, 4, FREE_SHIP.z);
  }

  // ======================================================================== story & world facade

  private setScene(scene: SceneId): void {
    this.sceneId = scene;
    evaluateStory(scene, 0, this.time, this.story);
    this.seaScale = this.story.sea;
    this.collision.place(this.story);
  }

  /** The story `ahead` seconds from now, on the sea as it is. */
  private evaluate(ahead = 0): void {
    evaluateStory(this.sceneId, this.sceneTime() + ahead, this.time + ahead, this.story);
    this.story.sea = this.seaScale;
    this.collision.place(this.story);
  }

  private sceneTime(): number {
    if (this.mode === 'guided' || this.mode === 'complete') return this.director.state.time;
    if (this.mode === 'free') return this.freeTime;
    return this.introTime;
  }

  private startFade(fromBlack: boolean, seconds = 1.2): void {
    if (fromBlack) this.fade = 1;
    this.fadeTarget = 0;
    this.fadeSpeed = 1 / Math.max(0.05, seconds);
  }

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.tod.set(s.timeOfDay, 0);
      this.setScene(s.scene);
      this.ui?.showKeyVerse(null);
      this.ui?.showCaption(null);
      this.ui?.showSupplication(null);
      this.startFade(true, 1.3);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'timeOfDay':
          this.tod.set(e.name, e.seconds ?? 0);
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref);
          break;
        case 'caption':
          this.ui.showCaption(e.id);
          break;
        case 'supplication':
          this.ui.showSupplication(e.stage);
          break;
        case 'audio':
          this.audio.cue(e.cue);
          break;
        case 'fade':
          this.fadeTarget = e.to;
          this.fadeSpeed = 1 / Math.max(0.05, e.seconds);
          break;
      }
    },
    getFocus: (subject: FollowSubject, out) => {
      const st = this.story;
      if (subject === 'ship') return out.set(st.ship.pos.x, st.ship.pos.y + 2, st.ship.pos.z);
      if (subject === 'whale') return out.set(st.whale.pos.x, st.whale.pos.y, st.whale.pos.z);
      return out.set(st.light.pos.x, st.light.pos.y, st.light.pos.z);
    },
    getFrame: (frame: ShotFrame, out) => {
      const st = this.story;
      if (frame === 'whale') {
        this.tmpQ.setFromEuler(this.tmpE.set(-st.whale.pitch, st.whale.yaw, 0, 'YXZ'));
        return out.compose(this.tmpV.set(st.whale.pos.x, st.whale.pos.y, st.whale.pos.z), this.tmpQ, ONE);
      }
      if (frame === 'ship') {
        this.tmpQ.setFromEuler(this.tmpE.set(-st.ship.pitch, st.ship.yaw, st.ship.roll, 'YXZ'));
        return out.compose(this.tmpV.set(st.ship.pos.x, st.ship.pos.y, st.ship.pos.z), this.tmpQ, ONE);
      }
      return out.identity();
    },
    clampCamera: (p) => {
      const g = this.terrain.heightAt(p.x, p.z);
      if (p.y < g + 0.6) p.y = g + 0.6;
      if (g < -0.5) {
        const h = waveHeight(p.x, p.z, this.time, this.seaScale);
        if (Math.abs(p.y - h) < 0.4) p.y = h + (p.y >= h ? 0.4 : -0.4);
      }
      return p;
    },
  };

  private markerPosition(def: HotspotDefinition, out: THREE.Vector3): THREE.Vector3 {
    const [ox, oy, oz] = def.offset;
    const st = this.story;
    switch (def.anchor) {
      case 'ship':
        return out.set(st.ship.pos.x + ox, st.ship.pos.y + oy, st.ship.pos.z + oz);
      case 'whale':
        return out.set(st.whale.pos.x + ox, st.whale.pos.y + oy, st.whale.pos.z + oz);
      case 'light':
        return out.set(st.light.pos.x + ox, st.light.pos.y + oy, st.light.pos.z + oz);
      case 'gourd':
        return out.copy(this.gourd.centre).add(this.tmpV.set(ox, oy, oz));
      default:
        return out.set(ox, oy, oz);
    }
  }

  private markerAllowed(def: HotspotDefinition): boolean {
    if (def.world !== 'both' && def.world !== this.freeWorldState) return false;
    const inside = this.medium === 'belly';
    if (def.where === 'inside' && !inside) return false;
    if (def.where === 'outside' && inside) return false;
    const st = this.story;
    if (def.anchor === 'ship' && !st.ship.visible) return false;
    if (def.anchor === 'whale' && !st.whale.visible) return false;
    if (def.anchor === 'light') {
      if (st.light.phase === 'hidden') return false;
      if (st.light.phase === 'inside' && !inside) return false;
    }
    if (def.anchor === 'gourd' && st.gourd < 0.5) return false;
    return true;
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

  private enterFreeMode(): void {
    void this.audio.unlock();
    this.director.stop();
    this.speak(null);
    this.ui.showKeyVerse(null);
    this.ui.showCaption(null);
    this.fadeTarget = 0;
    this.lookFreely();
    this.setMode('free');
    this.ui.setTouchActive(this.input.touchActive);
  }

  /** Switches the free-exploration world (night sea / shore at dawn). */
  private setFreeWorld(world: FreeWorld): void {
    this.freeWorldState = world;
    this.tod.set(world === 'night' ? 'night' : 'dawn', 0);
    this.setScene(world === 'night' ? 'free-night' : 'free-dawn');
    this.freeTime = 0;
    this.swim.setWorld(this.story, this.time);
  }

  private goToViewpoint(id: ViewpointId): void {
    const vp = VIEWPOINTS.find((v) => v.id === id);
    if (!vp) return;
    if (vp.world !== this.freeWorldState || (this.sceneId !== 'free-night' && this.sceneId !== 'free-dawn')) this.setFreeWorld(vp.world);
    if (id === 'inside') {
      // Face the light (towards the fish's head, local +z).
      this.swim.enterInside(Math.PI);
      this.ui.toast(t('toast.inside'));
    } else {
      const a = lookAngles(vp.x, vp.y, vp.z, vp.look);
      this.swim.teleport(vp.x, vp.y, vp.z, a.yaw, a.pitch);
    }
    this.startFade(true, 0.8);
    this.ui.setFreeWorld(this.freeWorldState, this.swim.inside);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.enterFreeMode();
      this.goToViewpoint('ship');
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
      const wasInside = this.medium === 'belly';
      const idx = Math.max(0, this.director.state.chapterIndex);
      const world: FreeWorld = idx >= 5 ? 'dawn' : 'night';
      this.enterFreeMode();
      this.setFreeWorld(world);
      if (wasInside) this.goToViewpoint('inside');
      else {
        this.swim.syncFromCamera(this.camera);
        this.ui.setFreeWorld(this.freeWorldState, this.swim.inside);
      }
    },
    exploreHere: () => {
      const st = this.director.state;
      const ch = st.chapterIndex >= 0 ? CHAPTERS[st.chapterIndex] : CHAPTERS[CHAPTERS.length - 1];
      this.enterFreeMode();
      this.goToViewpoint(ch.explore);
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
      void this.audio.unlock();
      this.goToViewpoint(id);
    },
    freeWorld: (world) => {
      void this.audio.unlock();
      this.goToViewpoint(world === 'night' ? 'ship' : 'shore');
      this.ui.toast(world === 'night' ? t('toast.night') : t('toast.dawn'));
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
    setSoundEnabled: (on) => this.applySettings({ ...this.settings, muted: !on }, false),
  };

  private applySettings(s: Settings, initial: boolean): void {
    const prev = this.settings;
    this.settings = { ...s };
    saveSettings(this.settings);
    this.ui.setSettings(this.settings);
    this.audio.setVolumes({ master: s.masterVolume, ambience: s.ambienceVolume, effects: s.effectsVolume, muted: s.muted });
    this.input?.setLookSettings(s.lookSensitivity, s.reverseDrag);
    if (this.swim) this.swim.speedMultiplier = s.walkSpeed;
    if (this.rig) this.rig.reducedMotion = s.reducedMotion;
    if (this.director) this.director.autoAdvance = s.autoAdvance;
    if (!s.narrationVoice) this.speak(null);
    if (!this.renderer) return;
    if (!initial && prev.quality !== s.quality) {
      const level = s.quality === 'auto' ? this.autoLevel : s.quality;
      if (level !== this.quality.level) {
        // Geometry density, counts and texture sizes depend on the level: rebuild by reloading.
        window.setTimeout(() => window.location.reload(), 150);
        return;
      }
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
        this.openHotspot(hit.hotspot);
        return;
      }
    });
    this.input.onHover((x, y) => {
      this.hoverPos = x === null || y === null ? null : { x, y };
    });
    this.input.onPointerLockChange(() => this.updateInputMode());
    this.input.onShortcut((a) => this.onShortcut(a));
  }

  private openHotspot(id: HotspotId): void {
    if (id === 'supplication' && this.mode === 'free') this.ui.showSupplication('full', true);
    else this.ui.openInfo(id);
    this.audio.cue('uiOpen');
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
          if (hit) this.openHotspot(hit.hotspot);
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
    // Battery saver (and idle menus): about 30 frames per second.
    const limit = this.settings.batterySaver || this.mode === 'intro' || this.mode === 'complete' || (this.ui.blocking && this.mode !== 'loading');
    this.renderAccum += realDt;
    this.last = now;
    if (limit && this.renderAccum < 1 / 31) return;
    const dt = this.renderAccum;
    this.renderAccum = 0;
    try {
      this.tick(Math.min(0.25, dt));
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
    this.uTime.value = this.time;

    // 1. The story at this moment.
    const snap = this.input.consume(realDt);
    if (this.mode === 'free') {
      this.fishPace += ((this.swim.aheadOfFish ? 0 : 1) - this.fishPace) * damp(1.5, dt);
      this.freeTime += dt * this.fishPace;
    }
    if (this.mode === 'intro') this.introTime += realDt;
    this.seaScale += (seaScale(this.sceneId) - this.seaScale) * damp(0.8, realDt);
    this.evaluate();

    // 2. Camera.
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
      this.swim.setWorld(this.story, this.time);
      this.swim.update(dt, snap);
      if (dt > 0 && this.swim.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    } else if (this.mode === 'intro') {
      this.placeIntroCamera(this.settings.reducedMotion ? 0 : this.introTime);
    }
    if (import.meta.env.DEV && this.debugCam) {
      this.camera.position.set(...this.debugCam.pos);
      this.camera.lookAt(...this.debugCam.target);
    }

    // 3. Where is the camera: air, water, or within the darkness?
    const cam = this.camera.position;
    const st = this.story;
    let medium: Medium = 'air';
    const sea = waveHeight(cam.x, cam.z, this.time, this.seaScale);
    if (st.whale.visible) {
      this.p3.x = cam.x;
      this.p3.y = cam.y;
      this.p3.z = cam.z;
      worldToWhaleLocal(this.p3, st.whale.pos, st.whale.yaw, st.whale.pitch, this.p3b);
      if (insideCavity(this.p3b, 1.02)) medium = 'belly';
    }
    if (medium === 'air' && cam.y < sea && this.terrain.heightAt(cam.x, cam.z) < cam.y) medium = 'water';
    this.medium = medium;
    const depth = Math.max(0, sea - cam.y);

    // 4. Apply the story to the world.
    this.tod.update(dt > 0 ? dt : realDt * (this.mode === 'intro' ? 1 : 0));
    const v = this.tod.value;
    this.uDaylight.value = v.daylight;
    this.ship.setPose(st, this.time, this.settings.reducedMotion);
    this.whale.setPose(st);
    const nearFish = st.whale.visible && cam.distanceTo(this.tmpV.set(st.whale.pos.x, st.whale.pos.y, st.whale.pos.z)) < 40;
    this.whale.setCavityVisible(nearFish);
    this.light.setPose(st, medium === 'belly', realDt, this.settings.reducedMotion);
    this.gourd.setGrowth(st.gourd);
    this.town.setLights(st.townLights * (1 - v.daylight * 0.8));
    this.ocean.uniforms.uWaveTime.value = this.time;
    this.ocean.uniforms.uWaveScale.value = this.seaScale;
    this.ocean.uniforms.uUnderwater.value = medium === 'air' ? 0 : 1;
    this.ocean.uniforms.uSubLight.value = st.subLight.strength;
    this.ocean.uniforms.uSubLightPos.value.set(st.subLight.pos.x, st.subLight.pos.y, st.subLight.pos.z);

    // 5. Fog, background, light levels and exposure for the medium.
    let fogDensity: number;
    if (medium === 'air') {
      this.fogColor.copy(v.fogColor);
      fogDensity = v.fogDensity;
    } else if (medium === 'water') {
      // Darker with depth.
      this.fogColor.copy(v.uwFog).multiplyScalar(clamp(Math.exp(-depth / 140), 0.45, 1));
      fogDensity = v.uwDensity;
    } else {
      this.fogColor.copy(BELLY_FOG);
      fogDensity = 0.05;
    }
    this.fog.color.copy(this.fogColor);
    this.fog.density = fogDensity;
    // The surface seen from below fades into exactly the same water colour.
    if (medium === 'water') this.tod.water.uUwFog.value.copy(this.fogColor);
    else this.tod.water.uUwFog.value.copy(v.uwFog);
    (this.scene.background as THREE.Color).copy(this.fogColor);
    this.sky.uniforms.uOverride.value = medium === 'air' ? 0 : 1;
    this.sky.uniforms.uOverrideColor.value.copy(this.fogColor);
    this.ocean.object.visible = medium !== 'belly';
    this.terrain.object.visible = medium !== 'belly';
    this.town.object.visible = medium !== 'belly';
    // Within the darkness only the symbolic light shines; in the water the moon fades with depth.
    const dim = medium === 'belly' ? 0.0 : medium === 'water' ? clamp(Math.exp(-depth / 25), 0.15, 1) : 1;
    this.tod.keyLight.intensity = v.keyIntensity * dim;
    this.tod.hemi.intensity = v.hemiIntensity * (medium === 'belly' ? 0.015 : medium === 'water' ? Math.max(0.35, dim) : 1);
    this.uTopLight.value.copy(v.uwFog).multiplyScalar(2.2);
    this.tod.placeKeyLight(cam);
    this.renderer.toneMappingExposure = v.exposure * (medium === 'belly' ? 1.35 : medium === 'water' ? 1.15 : 1);
    this.light.setFogDensity(medium === 'air' ? fogDensity * 4 : fogDensity * (medium === 'water' ? 0.8 : 0.2));
    this.particles.setState(st, medium === 'water', fogDensity, this.tmpColor.copy(v.uwFog).multiplyScalar(3));

    // 6. Fade and vignette.
    // Played faster, the story also fades faster, or it would pass through the fish before it is dark.
    const fadeStep = realDt * speed * this.fadeSpeed;
    if (this.fade < this.fadeTarget) this.fade = Math.min(this.fadeTarget, this.fade + fadeStep);
    else if (this.fade > this.fadeTarget) this.fade = Math.max(this.fadeTarget, this.fade - fadeStep);
    if (this.opts.vignette) {
      this.opts.vignette.style.setProperty('--fade', this.fade.toFixed(3));
      this.opts.vignette.style.setProperty('--vig', medium === 'belly' ? '0.95' : medium === 'water' ? '0.8' : '0.55');
    }

    // 7. Systems that follow the camera.
    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.sky.update(this.camera);
    this.ocean.update(ctx);
    this.particles.update(ctx);
    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.uPointScale.value = scale;
    this.light.setViewportScale(scale);
    this.particles.setViewportScale(scale);
    this.markers.update(ctx);
    const lightOnScreen = st.light.phase !== 'hidden' && (st.light.phase !== 'inside' || medium === 'belly');
    this.ui.setSymbolNotice((this.mode === 'guided' || this.mode === 'free') && lightOnScreen && !this.ui.blocking);
    if (this.mode === 'free') {
      this.updateHover(realDt);
      this.ui.setFreeWorld(this.freeWorldState, this.swim.inside);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    this.updateAudio(realDt, medium, depth);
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

  private updateAudio(realDt: number, medium: Medium, depth: number): void {
    const cam = this.camera.position;
    const st = this.story;
    const dist = (p: P3, visible: boolean) => (visible ? Math.hypot(p.x - cam.x, p.y - cam.y, p.z - cam.z) : Infinity);
    const stillness = this.sceneId === 'supplication' && this.mode === 'guided' ? 1 : 0;
    this.audio.update(
      {
        medium,
        daylight: this.tod.daylight,
        shipDistance: dist(st.ship.pos, st.ship.visible),
        shoreDistance: distanceToShore(cam.x, cam.z),
        townDistance: Math.hypot(TOWN.x - cam.x, TOWN.z - cam.z),
        townLife: st.townLights * (this.sceneId === 'harbor' ? 1 : 0.25),
        whaleDistance: dist(st.whale.pos, st.whale.visible),
        sea: this.seaScale,
        depth,
        moveSpeed: this.mode === 'free' ? this.swim.moveIntensity : 0,
        stillness,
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
    this.particles?.dispose();
    this.light?.dispose();
    this.whale?.dispose();
    this.ship?.dispose();
    this.gourd?.dispose();
    this.town?.dispose();
    this.terrain?.dispose();
    this.ocean?.dispose();
    this.sky?.dispose();
    this.tod?.dispose();
    for (const tx of this.textures) tx.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

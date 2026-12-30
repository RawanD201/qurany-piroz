import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { CameraGuard } from '../controls/solid/guard';
import { Disposer } from '../core/events';
import { clamp, clamp01, damp, degToRad, smoothstep } from '../core/math';
import type { GuidedView, ShortcutAction, UIActions } from '../core/modules';
import type {
  FollowSubject,
  FrameContext,
  HotspotId,
  QualityLevel,
  QualityProfile,
  Settings,
  StormPhase,
  TimelineEvent,
  ViewpointId,
  WorldControl,
  WorldSnapshot,
  WorldState,
} from '../core/types';
import { HotspotMarkers } from '../interaction/HotspotMarkers';
import { Picker } from '../interaction/Picker';
import { CAMERA_ROOM, CameraRig } from '../narrative/CameraRig';
import { CHAPTERS, SKY_CHAPTER } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { UI } from '../ui/UI';
import { Herd } from '../world/characters/Herd';
import { Townspeople } from '../world/characters/Townspeople';
import { Traffic } from '../world/characters/traffic';
import { WALL_HEIGHT } from '../world/effects/DustWall';
import { StormEffects } from '../world/effects/StormEffects';
import { Environment } from '../world/environment/Environment';
import { createGround } from '../world/ground';
import { sampleGrid } from '../world/heightGrid';
import { WALL_RADIUS, WIND_DIR, windAcross, windAlong } from '../world/layout';
import { Settlement } from '../world/settlement/Settlement';
import { STORM, StormController, stormFactor, windAt } from '../world/storm';
import { createDriftTexture, createSharedUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { createGroundDetailTexture, createGroundMapTexture, createWallTextures } from '../world/textures';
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

/** Where free exploration starts: outside the west gate, looking east into the settlement. */
const FREE_START = { x: -262, z: 0, yawDeg: -90 };

const BEFORE: WorldSnapshot = { timeOfDay: 'afternoon', storm: 'calm', stormPlaying: false, townspeople: 'daily', herd: true };
const AFTER: WorldSnapshot = { timeOfDay: 'aftermath', storm: 'done', stormPlaying: false, townspeople: 'hidden', herd: false };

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
  private towns!: Townspeople;
  private herd!: Herd;
  private effects!: StormEffects;
  private markers!: HotspotMarkers;
  private input!: InputManager;
  private collision!: Collision;
  private traffic!: Traffic;
  /** Keeps the story's camera out of everything. */
  private guard!: CameraGuard;
  private player!: PlayerController;
  private picker!: Picker;
  private rig!: CameraRig;
  private director!: Director;
  private readonly storm = new StormController();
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
  private shake = 0;
  private viewportH = 800;
  /** Ground under (x, z) as it is now (world/ground.ts). */
  private groundAt: (x: number, z: number) => number = () => 0;
  private worldState: WorldState = 'before';
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly tmpV3 = new THREE.Vector3();
  private readonly screenDir = new THREE.Vector2(1, 0);
  private readonly centre = new THREE.Vector3(0, 8, 0);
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

    const driftTex = createDriftTexture();
    this.textures.push(driftTex);
    this.shared = createSharedUniforms(driftTex);
    this.shared.uQuality.value = this.quality.level === 'low' ? 0 : this.quality.level === 'medium' ? 1 : 2;

    this.ui.setLoading(0.1, t('loading.terrain'));
    await nextFrame();
    const detail = createGroundDetailTexture(256);
    const groundMap = createGroundMapTexture(this.quality.level === 'low' ? 768 : 1024);
    this.textures.push(detail, groundMap);
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene, detail, groundMap });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);

    this.ui.setLoading(0.38, t('loading.settlement'));
    await nextFrame();
    const wall = createWallTextures(this.quality.level === 'low' ? 256 : 512);
    this.textures.push(wall.map, wall.normalMap);
    this.settlement = new Settlement({ shared: this.shared, quality: this.quality, wallMap: wall.map, wallNormal: wall.normalMap, grid: this.env.grid });
    this.scene.add(this.settlement.object);

    this.ui.setLoading(0.6, t('loading.people'));
    await nextFrame();
    const isAfter = () => this.storm.isAftermath;
    const ground = createGround(this.env.grid, this.storm.state, this.settlement.heaps);
    this.groundAt = ground;
    this.collision = new Collision(ground, this.settlement.fallenPieces, isAfter, () => this.storm.state.sand);
    this.collision.add([...this.settlement.solids, ...this.env.vegetation.solids]);
    this.traffic = new Traffic(this.collision.hit);
    this.collision.bodies = this.traffic.bodies;
    this.guard = new CameraGuard(this.collision, CAMERA_ROOM);
    this.towns = new Townspeople({ shared: this.shared, quality: this.quality, ground, traffic: this.traffic });
    this.herd = new Herd(this.quality.level === 'low' ? 14 : 24, ground, this.traffic);
    this.scene.add(this.towns.object, this.herd.object);

    this.ui.setLoading(0.75, t('loading.effects'));
    await nextFrame();
    this.effects = new StormEffects({ shared: this.shared, quality: this.quality, grid: this.env.grid });
    this.settlement.onCollapse = (x, y, z, size) => this.onCollapse(x, y, z, size);
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, ground, worldState: () => this.worldState });
    this.scene.add(this.effects.object, this.markers.object);

    this.collision.add(this.effects.loose.solids);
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
      getObjects: () => [...this.markers.pickables, ...this.towns.pickables, ...this.herd.pickables],
      getObstacles: () => this.collision.obstacles,
      groundHeight: ground,
      isAftermath: isAfter,
      stormPick: (ray, maxDist) => this.stormPick(ray, maxDist),
    });
    this.rig = new CameraRig({ groundHeight: ground, getFocus: (s, out) => this.world.getFocus(s, out), guard: this.guard });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.d.add(this.storm.onPhase((phase, prev) => this.onStormPhase(phase, prev)));
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Opening scene behind the intro: the settlement on a clear afternoon, seen from the dunes.
    this.world.applySnapshot(BEFORE);
    this.player.teleport(-560, 160, degToRad(-72), degToRad(1));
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

  // ======================================================================== storm

  private setStormFromSnapshot(s: WorldSnapshot): void {
    if (s.storm === 'calm') this.storm.setCalm();
    else if (s.storm === 'done') this.storm.setDone();
    else {
      this.storm.setTime(s.storm);
      if (s.stormPlaying) this.storm.play();
      else this.storm.pause();
    }
    this.settlement.resync(this.storm.state);
    this.syncStormUniforms();
    this.env.timeOfDay.snapStorm();
    this.effects.reset();
    this.updateWorldState();
  }

  /** People go indoors when the wind arrives; they and the herd are not shown during the storm. */
  private onStormPhase(phase: StormPhase, prev: StormPhase): void {
    if (phase === 'approach' && prev === 'calm' && this.mode === 'free' && this.towns.formation === 'daily') {
      this.towns.setFormation('watching');
    }
    if (phase === 'arrival' && (this.towns.formation === 'watching' || this.towns.formation === 'daily' || this.towns.formation === 'assembly')) {
      this.towns.setFormation('sheltering');
      this.herd.setVisible(false);
    }
    if (phase === 'storm' || phase === 'abating' || phase === 'settling' || phase === 'done') {
      if (this.towns.formation !== 'hidden' && this.towns.formation !== 'sheltering') this.towns.setFormation('hidden', true);
      this.herd.setVisible(false);
    }
    if (phase === 'settling' && this.mode !== 'guided') this.env.timeOfDay.set('aftermath', 16);
    this.updateWorldState();
  }

  private updateWorldState(): void {
    const ws: WorldState = this.storm.isCalm ? 'before' : this.storm.isAftermath ? 'aftermath' : 'storm';
    if (ws !== this.worldState) {
      this.worldState = ws;
      this.ui?.setFreeWorldState(ws);
      if (this.player && this.mode === 'free' && this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
    }
  }

  private syncStormUniforms(): void {
    const s = this.storm.state;
    const sh = this.shared;
    sh.uStormT.value = s.time;
    sh.uFront.value = s.front;
    sh.uWindPre.value = s.windPre;
    sh.uWindIn.value = s.windIn;
    sh.uGust.value = s.gust;
    sh.uDust.value = s.dust;
    sh.uDamage.value = s.damage;
    sh.uSand.value = s.sand;
    sh.uStrip.value = s.strip;
  }

  /** The approaching cloud (a vertical plane at the leading edge) or, inside the storm, the wind itself. */
  private stormPick(ray: THREE.Ray, maxDist: number): HotspotId | null {
    const s = this.storm.state;
    if (s.phase === 'calm' || s.phase === 'done') return null;
    const o = ray.origin;
    const inside = stormFactor(o.x, o.z, s.front);
    if (inside > 0.6 && (s.phase === 'arrival' || s.phase === 'storm' || s.phase === 'abating')) return maxDist > 35 ? 'wind' : null;
    if (s.phase === 'approach' || s.phase === 'arrival') {
      const s0 = windAlong(o.x, o.z);
      const ds = ray.direction.x * WIND_DIR[0] + ray.direction.z * WIND_DIR[1];
      if (ds < -1e-4 && s0 > s.front) {
        const tt = (s.front - s0) / ds;
        if (tt > 0 && tt < maxDist) {
          const y = o.y + ray.direction.y * tt;
          if (y < WALL_HEIGHT * 0.8 && Math.abs(windAcross(o.x + ray.direction.x * tt, o.z + ray.direction.z * tt)) < 4500) return 'cloud';
        }
      }
    }
    return null;
  }

  // ======================================================================== world facade

  private readonly world: WorldControl = {
    applySnapshot: (s: WorldSnapshot) => {
      this.env.timeOfDay.set(s.timeOfDay, 0);
      this.setStormFromSnapshot(s);
      this.towns.setFormation(s.townspeople, true);
      this.herd.setVisible(s.herd);
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name, e.seconds ?? 0);
          break;
        case 'townspeople':
          this.towns.setFormation(e.formation, e.instant);
          break;
        case 'herd':
          this.herd.setVisible(e.visible);
          break;
        case 'stormPlay':
          this.storm.play();
          break;
        case 'keyVerse':
          this.ui.showKeyVerse(e.ref);
          break;
      }
    },
    getFocus: (subject: FollowSubject, out) => {
      if (subject === 'crowd') return this.towns.getFocus(out);
      const f = this.storm.state.front;
      return out.set(WIND_DIR[0] * f, 40, WIND_DIR[1] * f);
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
    this.ui.setFreeWorldState(this.worldState);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.world.applySnapshot(BEFORE);
      this.enterFree(FREE_START);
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
    freeWorld: (state) => {
      void this.audio.unlock();
      if (state === 'before') {
        this.world.applySnapshot(BEFORE);
        this.ui.toast(t('toast.before'));
      } else if (state === 'storm') {
        this.world.applySnapshot({ timeOfDay: 'golden', storm: 0, stormPlaying: true, townspeople: 'daily', herd: true });
        this.towns.setFormation('watching', true);
        this.ui.toast(t('toast.storm'));
      } else {
        this.world.applySnapshot(AFTER);
        this.ui.toast(t('toast.aftermath'));
      }
      if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
      this.ui.setFreeWorldState(this.worldState);
    },
    stormTogglePause: () => {
      const s = this.storm.state;
      if (s.phase === 'calm' || s.phase === 'done') return;
      if (s.playing) {
        this.storm.pause();
        this.ui.toast(t('toast.stormPaused'));
      } else {
        this.storm.play();
        this.ui.toast(t('toast.stormResumed'));
      }
    },
    replayStorm: () => this.startGuided(SKY_CHAPTER),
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
        else if (this.mode === 'free') this.actions.stormTogglePause();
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

  /** Dev only: jump the storm clock (seconds). */
  setStormTime(seconds: number, play = false): void {
    this.storm.setTime(seconds);
    if (play) this.storm.play();
    else this.storm.pause();
    this.settlement.resync(this.storm.state);
    this.syncStormUniforms();
    this.env.timeOfDay.snapStorm();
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
    // The storm clock first (the director's events may start it this frame).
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
    }
    this.storm.update(dt);
    const s = this.storm.state;
    this.syncStormUniforms();
    if (this.mode === 'free') {
      // Walking into the wind is slower.
      const camW = windAt(this.camera.position.x, this.camera.position.z, s, this.time);
      this.player.headwind = this.settings.reducedMotion ? camW * 0.5 : camW;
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

    // Storm values at the camera.
    const cam = this.camera.position;
    const inside = stormFactor(cam.x, cam.z, s.front);
    const localWind = windAt(cam.x, cam.z, s, this.time);
    const tod = this.env.timeOfDay;
    tod.storm.haze = s.haze;
    tod.storm.dark = s.dark;
    tod.storm.night = s.night;
    tod.storm.dust = s.dust;
    tod.storm.inside = inside;
    tod.storm.gust = s.gust;
    tod.storm.settle = s.phase === 'calm' ? 1 : s.settle;
    tod.storm.height = cam.y - this.groundAt(cam.x, cam.z);
    this.applyCameraBuffet(realDt, inside * smoothstep(0.5, 1, localWind));
    const sh = this.shared;
    sh.uTime.value = this.time;
    sh.uCameraPos.value.copy(cam);

    // Shadows: sharp around the walker, or over the whole settlement when the camera is far away.
    const camDist = Math.hypot(cam.x, cam.z);
    if (camDist < 520 && cam.y < 140) {
      this.camera.getWorldDirection(this.tmpV);
      this.tmpV2.set(cam.x + this.tmpV.x * 50, cam.y, cam.z + this.tmpV.z * 50);
      this.env.setShadowFocus(this.tmpV2, 130);
    } else {
      this.env.setShadowFocus(this.centre, WALL_RADIUS + 80);
    }

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    this.env.update(ctx);
    this.settlement.update(ctx, s);
    this.traffic.begin(cam.x, cam.z, cam.y - this.groundAt(cam.x, cam.z));
    this.towns.update(ctx);
    this.herd.update(ctx);
    const scale = this.viewportH / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.effects.setViewportScale(scale);
    this.updateScreenWind();
    const along = windAcross(cam.x, cam.z);
    const fx = WIND_DIR[0] * s.front - WIND_DIR[1] * along;
    const fz = WIND_DIR[1] * s.front + WIND_DIR[0] * along;
    this.effects.update(ctx, s, {
      camGround: this.groundAt(cam.x, cam.z),
      inside,
      frontGround: Math.abs(s.front) < 6000 ? sampleGrid(this.env.grid, fx, fz) : 0,
      screenDir: this.screenDir,
      aspect: this.camera.aspect,
    });
    this.updateSkyWall(inside);
    this.markers.update(ctx);
    this.updateWorldState();
    this.ui.setStormStatus(
      this.mode === 'guided' || this.mode === 'free'
        ? { phase: s.phase, period: s.period, paused: !s.playing && s.time < STORM.end, free: this.mode === 'free' }
        : null,
    );

    if (this.mode === 'free') {
      this.updateHover(realDt);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    this.updateAudio(realDt, camDist, inside, localWind);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) {
      // Beside a wall one must not see into it; farther off, depths are told apart better.
      const near = this.collision.blockedAt(cam.x, cam.y, cam.z, 0.8) ? 0.15 : 0.3;
      if (this.camera.near !== near) {
        this.camera.near = near;
        this.camera.updateProjectionMatrix();
      }
      this.picture?.render(this.scene, this.camera, this.adaptive.exhausted ? 'low' : this.quality.level);
      this.effects.renderOverlay(this.renderer);
    }
  }

  /** Projects the wind direction to the screen (for the dust veil's streaks). */
  private updateScreenWind(): void {
    const cam = this.camera.position;
    this.camera.getWorldDirection(this.tmpV);
    const p0 = this.tmpV2.copy(cam).addScaledVector(this.tmpV, 12);
    const p1 = this.tmpV3.copy(p0);
    p1.x += WIND_DIR[0] * 3;
    p1.z += WIND_DIR[1] * 3;
    p0.project(this.camera);
    p1.project(this.camera);
    this.screenDir.set((p1.x - p0.x) * this.camera.aspect, p1.y - p0.y);
  }

  /** The dust band on the sky's upwind horizon, matched to the dust wall's height. */
  private updateSkyWall(inside: number): void {
    const su = this.env.sky.uniforms;
    const s = this.storm.state;
    const cam = this.camera.position;
    const dist = Math.max(60, windAlong(cam.x, cam.z) - s.front);
    const top = WALL_HEIGHT * 0.9 - cam.y;
    su.uWallTop.value = top / Math.hypot(top, dist);
    su.uWallAmt.value = this.effects.wallAmount * (1 - inside);
    su.uWallDir.value.set(-WIND_DIR[0], -WIND_DIR[1]);
    su.uWallColor.value.copy(this.shared.uDustColor.value).multiplyScalar(0.55);
  }

  /** Small, irregular buffeting of the camera by the strongest gusts (off with reduced motion). */
  private applyCameraBuffet(realDt: number, target: number): void {
    this.shake += (target - this.shake) * damp(3, realDt);
    if (this.settings.reducedMotion || this.shake < 0.01 || realDt <= 0) return;
    const cam = this.camera.position;
    const amp = this.shake * 0.035;
    const tt = this.time;
    cam.x += (Math.sin(tt * 11.3) + Math.sin(tt * 17.9 + 1.2) * 0.5) * amp;
    cam.y += Math.sin(tt * 13.7 + 0.7) * amp * 0.6;
    cam.z += (Math.sin(tt * 9.1 + 2.1) + Math.sin(tt * 21.3) * 0.4) * amp;
  }

  private onCollapse(x: number, y: number, z: number, size: number): void {
    const cam = this.camera.position;
    const dist = Math.hypot(x - cam.x, z - cam.z, y - cam.y);
    this.effects.burst(x, y, z, size, dist);
    this.camera.getWorldDirection(this.tmpV);
    const rx = -this.tmpV.z;
    const rz = this.tmpV.x;
    const len = Math.hypot(rx, rz) || 1;
    const pan = clamp(((x - cam.x) * rx + (z - cam.z) * rz) / len / Math.max(1, dist), -1, 1);
    this.audio.collapse(dist, pan * 0.8, size);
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

  private updateAudio(realDt: number, camDist: number, inside: number, localWind: number): void {
    const cam = this.camera.position;
    this.camera.getWorldDirection(this.tmpV);
    this.audio.update(
      {
        listener: cam,
        forward: this.tmpV,
        daylight: this.env.timeOfDay.daylight,
        nearTown: clamp01(1 - (camDist - WALL_RADIUS) / 450),
        storm: this.storm.state,
        localWind,
        inStorm: inside,
        aftermath: this.storm.isAftermath,
        walkSpeed: this.mode === 'free' ? this.player.walkIntensity : 0,
        surface: this.mode === 'free' ? this.player.surface : 'none',
        crowd: this.towns.crowdLevel,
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
    this.towns?.dispose();
    this.herd?.dispose();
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

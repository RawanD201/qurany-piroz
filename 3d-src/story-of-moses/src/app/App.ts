import * as THREE from 'three';
import { AudioManager } from '../audio/AudioManager';
import { getLocale, t } from '../content/i18n';
import { registerLocales } from '../content/locales';
import { Collision } from '../controls/Collision';
import { InputManager } from '../controls/InputManager';
import { StoryLook, fieldOfView } from '../controls/haram';
import { PlayerController } from '../controls/PlayerController';
import { present, visitor } from '../controls/solid/bodies';
import { Eye } from '../controls/solid/eye';
import { Disposer } from '../core/events';
import { clamp, clamp01, damp, degToRad, smoothstep } from '../core/math';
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
  TimeOfDayName,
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
import { CHAPTERS, SEA_OPENING_CHAPTER } from '../narrative/chapters';
import { Director } from '../narrative/Director';
import { HOTSPOTS, VIEWPOINTS, VIEWPOINT_IDS } from '../narrative/hotspots';
import { Kit } from '../story/Kit';
import { Stages } from '../story/Stages';
import { UI } from '../ui/UI';
import { Crowd } from '../world/characters/Crowd';
import { Pursuers } from '../world/characters/Pursuers';
import { Effects, SWARM_AT } from '../world/effects/Effects';
import { Environment } from '../world/environment/Environment';
import { bakeHeightTexture, heightBoundsVector } from '../world/heightTexture';
import { CAMPFIRES, EYE_HEIGHT, LOCATIONS, PASSAGE_LENGTH, corridorCenterX, northCoastS, southCoastS, toS } from '../world/layout';
import { corridorHalfWidth, wallTopY } from '../world/seaMath';
import { patchStandardMaterial } from '../world/shaders/standardPatch';
import { createSharedUniforms, kitUniforms, type SharedUniforms } from '../world/sharedUniforms';
import { Water } from '../world/water/Water';
import { generateWaterTextures } from '../world/water/waterTextures';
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
  private water!: Water;
  private effects!: Effects;
  private crowd!: Crowd;
  private pursuers!: Pursuers;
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
  private collision!: Collision;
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
  private pointsFov = 0;
  private running = false;
  private hoverTimer = 0;
  private hoverPos: { x: number; y: number } | null = null;
  private hovered: HotspotId | null = null;
  private failed = false;
  private unheard = false;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly pursuerFocus = new THREE.Vector3();
  private readonly swarmCentre = new THREE.Vector3(SWARM_AT.x, 34, SWARM_AT.z);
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
    this.shared.uWaterTex.value = detail.water;
    this.d.add(() => disposeDetailTextures(detail));
    const heightTex = bakeHeightTexture(this.quality.heightTexSize);
    this.shared.uHeightTex.value = heightTex;
    this.shared.uHeightBounds.value.copy(heightBoundsVector());
    this.d.add(() => heightTex.dispose());
    const waterTex = generateWaterTextures(this.renderer, this.quality.level === 'low' ? 512 : 1024);
    this.shared.uFoamTex.value = waterTex.foam;
    this.shared.uFallsTex.value = waterTex.falls;
    this.d.add(() => waterTex.dispose());
    this.env = new Environment({ shared: this.shared, quality: this.quality, renderer: this.renderer, scene: this.scene });
    this.env.setShadowsEnabled(this.settings.shadows);
    this.scene.add(this.env.object);

    this.ui.setLoading(0.45, t('loading.water'));
    await nextFrame();
    this.water = new Water({ shared: this.shared, quality: this.quality });
    this.scene.add(this.water.object);
    const getSea = () => this.water.sea.state;

    this.ui.setLoading(0.6, t('loading.people'));
    await nextFrame();
    const { level } = this.quality;
    const ground = (x: number, z: number): number => this.env.ground(x, z);
    const people = personModels(level === 'high' ? 1.3 : level === 'medium' ? 1.6 : 2.1);
    const materials = createFigureMaterials(kitUniforms(this.shared));
    // Between the walls of water their shadow falls on people as well.
    for (const m of [materials.person, materials.animal]) patchStandardMaterial(m, this.shared, { key: 'figures' });
    this.prints = new Footprints(level === 'high' ? 6144 : level === 'medium' ? 3072 : 900, { uTime: this.shared.uTime, uSunDir: this.shared.uLightDir }, ground);
    this.env.populate(people, materials);
    this.figures = { people, materials };
    const cast = { shared: this.shared, quality: this.quality, materials, prints: this.prints, ground, people, getSeaState: getSea, solid: (x: number, z: number, r: number, y: number) => this.stages.hit(x, z, r, y) };
    this.crowd = new Crowd(cast);
    this.pursuers = new Pursuers(cast);
    this.crowd.t.heed(this.pursuers.t);
    this.scene.add(this.prints.mesh);
    this.scene.add(this.crowd.object, this.pursuers.object);

    this.ui.setLoading(0.75, t('loading.effects'));
    await nextFrame();
    this.effects = new Effects({ shared: this.shared, quality: this.quality, getSeaState: getSea });
    this.markers = new HotspotMarkers({ shared: this.shared, defs: HOTSPOTS, getSeaState: getSea });
    this.scene.add(this.effects.object, this.markers.object);

    this.collision = new Collision(getSea, (x, z, r) => this.stages.hit(x, z, r));
    this.kit = this.makeKit();
    this.stages = new Stages({ shared: this.shared, quality: this.quality, env: this.env, kit: this.kit, egypt: this.collision });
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
    this.picker = new Picker({
      getSeaState: getSea,
      active: () => !this.stages.onLand,
      getObjects: () => [...this.markers.pickables, ...this.crowd.pickables, ...this.pursuers.pickables, ...this.env.pickables],
      getSunDir: () => this.shared.uSunDir.value,
    });
    this.rig = new CameraRig({ groundHeight: (x, z) => this.stages.height(x, z), getFocus: (s, out) => this.world.getFocus(s, out), way: (a, b) => (this.away ? null : this.eye.way(a, b)) });
    this.rig.reducedMotion = this.settings.reducedMotion;
    this.director = new Director({ chapters: CHAPTERS, world: this.world, rig: this.rig });
    this.director.autoAdvance = this.settings.autoAdvance;
    this.wireDirector();
    this.wireInput();
    this.wirePage();

    // Opening scene behind the intro: the calm sea at dawn, seen from the shore.
    this.toTheSea('sunrise');
    this.player.teleport(-30, 90, degToRad(-12), degToRad(2));
    this.resize();

    // Compile shaders up front to avoid hitches when first seen.
    this.ui.setLoading(0.92, t('loading.effects'));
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
      if (s.sea === 'open') this.water.sea.setOpen();
      else this.water.sea.setCalm();
      this.crowd.setFormation(s.crowd, true);
      this.pursuers.setFormation(s.pursuers, true);
      this.effects.setRain(s.rain, 0.05);
      this.effects.setSwarm(s.swarm, 0.05);
      this.env.setRiver(0, 0.05);
      this.audio.hush();
      this.ui?.showKeyVerse(null);
    },
    runEvent: (e: TimelineEvent) => {
      switch (e.type) {
        case 'seaOpen':
          this.water.sea.open(e.duration);
          this.cue('seaOpen');
          break;
        case 'seaClose':
          this.water.sea.close(e.duration);
          break;
        case 'seaCalm':
          this.water.sea.setCalm();
          break;
        case 'seaOpenInstant':
          this.water.sea.setOpen();
          break;
        case 'ripple':
          this.water.sea.triggerRipple(e.x, e.z);
          break;
        case 'strike':
          this.water.sea.triggerRipple(e.x, e.z);
          this.cue('strike');
          break;
        case 'crowd':
          this.crowd.setFormation(e.formation, e.instant);
          break;
        case 'pursuers':
          this.pursuers.setFormation(e.formation, e.instant);
          break;
        case 'rain':
          this.effects.setRain(e.amount, e.fade);
          break;
        case 'river':
          this.env.setRiver(e.amount, e.fade ?? 4);
          break;
        case 'swarm':
          this.effects.setSwarm(e.amount, e.fade);
          break;
        case 'timeOfDay':
          this.env.timeOfDay.set(e.name as TimeOfDayName, e.seconds ?? 0);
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
    getFocus: (subject, out) => (subject === 'crowd' ? this.crowd.getFocus(out) : this.pursuers.getFocus(out)),
    groundHeight: (x, z) => this.stages.height(x, z),
  };

  private makeKit(): Kit {
    return new Kit({ shared: this.shared, quality: this.quality, prints: this.prints, lights: this.env.lights, ...this.figures });
  }

  /** Shows a land and its scene. What belongs to the sea is put away meanwhile. */
  private goTo(stage: StageId, scene: ChapterId | null): void {
    this.away = stage !== this.stages.id;
    const made = this.stages.enter(stage, scene);
    const sea = stage === 'egypt';
    for (const o of [this.water.object, this.effects.object, this.crowd.object, this.pursuers.object]) o.visible = sea;
    this.showMarkers();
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
    this.markers?.setVisible(this.mode === 'free' && !this.stages.onLand);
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
    this.ui.setFreeSeaState(this.water.sea.phase);
    // Not in the city either, from where the sea cannot be seen.
    this.ui.setBySea(!this.stages.onLand && this.player.position.z < 1300);
  }

  /** The shore and the calm sea, with the people resting beside it. */
  private toTheSea(timeOfDay: TimeOfDayName = 'morning'): void {
    this.world.applySnapshot({ stage: 'egypt', scene: null, timeOfDay, sea: 'calm', crowd: 'shore', pursuers: 'hidden', rain: 0, swarm: 0 });
    this.ui.setBySea(true);
  }

  // ======================================================================== UI actions

  private readonly actions: UIActions = {
    startGuided: () => this.startGuided(0),
    startFree: () => {
      this.toTheSea();
      this.enterFree({ x: -30, z: 90, yawDeg: -12 });
    },
    resume: () => {
      this.updateInputMode();
      this.audio.resume();
    },
    openPause: () => {
      this.ui.openPause();
      this.updateInputMode();
    },
    restart: () => {
      this.water.sea.setCalm();
      this.startGuided(0);
    },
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
    goToViewpoint: (id: ViewpointId) => {
      const vp = VIEWPOINTS.find((v) => v.id === id);
      if (!vp) return;
      if (this.stages.onLand) this.toTheSea();
      if (vp.requiresOpenSea && !this.water.sea.isFullyOpen) {
        this.ui.toast(t('free.passageClosed'));
        return;
      }
      this.player.teleport(vp.x, vp.z, degToRad(vp.yawDeg), degToRad(vp.pitchDeg));
    },
    freeSea: (action) => {
      void this.audio.unlock();
      if (action === 'open') {
        this.water.sea.open(16);
        this.audio.cue('seaOpen');
      } else if (action === 'calm') {
        this.water.sea.setCalm();
        this.moveCrowdOutOfSea();
        if (this.player.ensureValidPosition()) this.ui.toast(t('toast.moved'));
      } else {
        // Replay the parting, watched from the shore.
        this.water.sea.setCalm();
        this.moveCrowdOutOfSea();
        this.player.teleport(6, 60, 0, degToRad(4));
        this.water.sea.triggerRipple(LOCATIONS.strikePoint.x, LOCATIONS.strikePoint.z);
        this.audio.cue('strike');
        window.setTimeout(() => {
          if (this.water.sea.phase === 'calm') {
            this.water.sea.open(16);
            this.audio.cue('seaOpen');
          }
        }, 900);
      }
      this.ui.setFreeSeaState(this.water.sea.phase);
    },
    replaySeaOpening: () => this.startGuided(SEA_OPENING_CHAPTER),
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

  /** The community never stands in the sea: if the passage is gone, they gather on the shore. */
  private moveCrowdOutOfSea(): void {
    const f = this.crowd.formation;
    if (f === 'entering' || f === 'crossing') this.crowd.setFormation('shore', true);
  }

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
        this.water.setQuality(q);
        this.effects.setQuality(q);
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
    this.fitPoints();
  }

  /** On an upright screen the words cover the lower part, so the story's camera looks a little lower there. */
  private frameView(): void {
    const { clientWidth: w, clientHeight: h } = this.opts.viewport;
    if (this.mode === 'guided' && h > w * 1.2) this.camera.setViewOffset(w, h, 0, h * 0.07, w, h);
    else if (this.camera.view?.enabled) this.camera.clearViewOffset();
  }

  /** Tells what is drawn as points how large a metre is on the screen. */
  private fitPoints(): void {
    this.pointsFov = this.camera.fov;
    const w = this.opts.viewport.clientWidth || window.innerWidth;
    const h = this.opts.viewport.clientHeight || window.innerHeight;
    if (this.effects) {
      const gl = this.renderer.getContext();
      const range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array | null;
      const maxPt = range ? range[1] : 128;
      const bufH = h * this.renderer.getPixelRatio();
      const bufW = w * this.renderer.getPixelRatio();
      this.effects.setViewport(bufH, this.camera.fov, maxPt, bufW);
      this.pursuers.setViewport(bufH / (2 * Math.tan((this.camera.fov * Math.PI) / 360)), Math.min(maxPt, 256), bufW, bufH);
    }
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
    if (Math.abs(this.camera.fov - this.pointsFov) > 0.5) this.fitPoints();
    this.advance(dt, realDt);
    const cam = this.camera.position;
    const s = toS(cam.z);
    const { hw, lateral } = this.passageAt(cam.x, s);

    if (this.mode === 'free') {
      this.ui.setFreeSeaState(this.water.sea.phase);
      this.updateHover(realDt);
    } else if (this.hovered) {
      this.hovered = null;
      this.markers.setHighlighted(null);
      this.ui.setHoverLabel(null);
    }

    this.updateCurtain(realDt);
    this.updateAudio(realDt, hw, lateral, s);

    if (this.settings.adaptiveResolution && (this.mode === 'free' || this.mode === 'guided') && dt > 0) {
      if (this.adaptive.update(realDt)) this.applyPixelRatio();
    }
    if (render) this.draw();
  }

  /** Half the width of the open passage beside a point, and the point's distance from its middle. */
  private passageAt(x: number, s: number): { hw: number; lateral: number } {
    return { hw: s > 0 && s < PASSAGE_LENGTH ? corridorHalfWidth(s, this.water.sea.state) : 0, lateral: Math.abs(x - corridorCenterX(s)) };
  }

  /** Moves the world on by `dt` seconds. */
  private advance(dt: number, realDt: number): void {
    // Shared uniforms
    const cam = this.camera.position;
    this.shared.uTime.value = this.time;
    this.shared.uCameraPos.value.copy(cam);
    const s = toS(cam.z);
    const { hw, lateral } = this.passageAt(cam.x, s);
    const inside = hw > 1 && lateral < hw ? 1 : 0;
    const corridor = inside * clamp01((wallTopY(s, this.water.sea.state) - cam.y) / 30);
    this.shared.uCorridorFactor.value += (corridor - this.shared.uCorridorFactor.value) * damp(3, realDt);
    this.env.corridorFactor = this.shared.uCorridorFactor.value;

    const ctx: FrameContext = { dt, time: this.time, realDt, camera: this.camera, reducedMotion: this.settings.reducedMotion };
    const night = 1 - Math.min(1, this.env.timeOfDay.daylight * 1.6);
    this.env.timeOfDay.setStormOverride(this.effects.rainAmount);
    this.effects.setNight(night);
    this.crowd.setNight(night);
    // Whoever is drawn from here on enters himself anew.
    present.begin();
    visitor.here = false;
    if (this.mode === 'free' || this.mode === 'intro') visitor.enter(this.player.position.x, this.player.position.y - EYE_HEIGHT, this.player.position.z);
    this.water.update(ctx);
    this.env.update(ctx);
    this.effects.update(ctx);
    // First those whose places the story gives; the many go round them.
    this.stages.update(dt, this.time, this.camera, night, this.unheard);
    this.env.updateFolk(ctx);
    this.crowd.update(ctx);
    this.pursuers.update(ctx);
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

  private updateAudio(realDt: number, hw: number, lateral: number, s: number): void {
    const cam = this.camera.position;
    let distanceToWall = Infinity;
    let wallSide = 0;
    if (hw > 1 && s > 0 && s < PASSAGE_LENGTH) {
      const cx = corridorCenterX(s);
      const inside = lateral < hw;
      distanceToWall = inside ? hw - lateral : lateral - hw;
      const wallX = cx + Math.sign(cam.x - cx || 1) * hw;
      this.camera.getWorldDirection(this.tmpV);
      this.tmpV2.set(-this.tmpV.z, 0, this.tmpV.x).normalize(); // right-hand vector
      wallSide = clamp((wallX - cam.x) * this.tmpV2.x * 0.1, -1, 1);
      if (inside) wallSide *= 0.6;
    } else if (this.water.sea.openness > 0) {
      const sc = clamp(s, 0, PASSAGE_LENGTH);
      distanceToWall = Math.hypot(cam.x - corridorCenterX(sc), cam.z + sc);
    }
    const land = this.stages.onLand;
    const shoreDist = land ? 1e6 : Math.min(Math.abs(s - southCoastS(cam.x)), Math.abs(northCoastS(cam.x) - s));
    const nearCamp = land ? 0 : clamp01(1 - CAMPFIRES.reduce((m, f) => Math.min(m, Math.hypot(f.x - cam.x, f.z - cam.z)), Infinity) / 220);
    let pursuers = 0;
    if (this.pursuers.visibleFraction > 0.05) {
      this.pursuers.getFocus(this.pursuerFocus);
      pursuers = clamp01(1 - cam.distanceTo(this.pursuerFocus) / 1400) * (0.3 + 0.7 * this.pursuers.movingFraction) * this.pursuers.visibleFraction;
    }
    this.camera.getWorldDirection(this.tmpV);
    this.audio.update(
      {
        scene: this.stages.scene?.sound ?? QUIET,
        nearSea: land ? 0 : 1,
        listener: cam,
        forward: this.tmpV,
        seaOpenness: this.water.sea.openness,
        distanceToWall,
        wallSide,
        insidePassage: this.shared.uCorridorFactor.value,
        distanceToShore: shoreDist + Math.max(0, cam.y - EYE_HEIGHT - 3) * 2,
        daylight: this.env.timeOfDay.daylight,
        wind: this.env.timeOfDay.wind,
        nearCamp,
        pursuers,
        turbulence: this.water.sea.state.turbulence,
        rain: this.effects.rainAmount,
        swarm: this.effects.swarmAmount * smoothstep(3500, 600, cam.distanceTo(this.swarmCentre)),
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
    this.crowd?.dispose();
    this.pursuers?.dispose();
    this.stages?.dispose();
    this.kit?.dispose();
    this.prints?.dispose();
    this.water?.dispose();
    this.env?.dispose();
    this.post?.dispose();
    this.audio.dispose();
    this.ui?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
  }
}

/**
 * Application orchestrator: owns the renderer, scene, modules, timeline, camera,
 * controls, audio and UI, runs the frame loop and implements every mode change
 * (intro → guided ↔ free → complete), pausing, chapter jumps, the notice before
 * the attack chapter, and cleanup.
 */
import {
  ACESFilmicToneMapping,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  SRGBColorSpace,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three';
import type { EnvState, FrameContext, NarrationCue, ObjectId, QualityProfile, ViewerState, WalkWorld } from '../core/types';
import { createSharedUniforms, type SharedUniforms } from '../core/uniforms';
import { Picture } from '../gfx/PostFX';
import { fitCasters } from '../gfx/shadowOffset';
import { DynamicResolution, QUALITY_PRESETS, detectAutoQuality, isTouchDevice, qualityProfile } from '../core/quality';
import { loadSettings, resolveReducedMotion, saveSettings, type Settings } from '../core/settings';
import { ListenerBag } from '../core/events';
import { copyEnv, createEnv } from '../core/env';
import { clamp01, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { ATTACK_CHAPTER, CHAPTERS } from '../content/chapters';
import { format, resolveLanguage, strings, setLocale } from '../i18n';
import { Timeline } from '../narrative/Timeline';
import { CameraDirector } from './CameraDirector';
import { CamelPoseSolver } from '../world/camelPose';
import { MASSIF_SHAPES, terrainHeight } from '../world/terrainHeight';
import { Terrain } from '../world/Terrain';
import { Rocks } from '../world/Rocks';
import { Settlement } from '../world/Settlement';
import { Vegetation } from '../world/Vegetation';
import { Camel } from '../world/Camel';
import { People } from '../world/People';
import { Effects } from '../world/Effects';
import { createWalkWorld } from '../world/walkWorld';
import type { Air } from '../controls/solid/guard';
import { Solids } from '../controls/solid/solids';
import { orbitCamera } from './orbit';
import { Atmosphere } from '../env/Atmosphere';
import { AudioEngine } from '../audio/AudioEngine';
import { PlayerController, type BlockReason } from '../controls/PlayerController';
import { Interactions } from '../interaction/Interactions';
import { UI, type AppMode, type CaptionData, type UIHandlers } from '../ui/UI';

type Mode = 'loading' | 'intro' | 'guided' | 'free' | 'complete';

interface Modules {
  terrain: Terrain;
  rocks: Rocks;
  settlement: Settlement;
  vegetation: Vegetation;
  camel: Camel;
  people: People;
  effects: Effects;
  atmosphere: Atmosphere;
}

/** Yield to the browser so the loading screen can paint (falls back to a timeout in background tabs). */
const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    requestAnimationFrame(finish);
    setTimeout(finish, 60);
  });

export interface AppOptions {
  mainSiteUrl: string;
}

export class App {
  private readonly listeners = new ListenerBag();
  private readonly listenersCleanup: Array<() => void> = [];
  private readonly settings: Settings = loadSettings();
  private readonly touch = isTouchDevice();
  private readonly ui: UI;

  private renderer: WebGLRenderer | null = null;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(55, 1, 0.3, 5000);
  private readonly uniforms: SharedUniforms = createSharedUniforms();
  private quality: QualityProfile = QUALITY_PRESETS.medium;
  private dynRes: DynamicResolution | null = null;
  private picture: Picture | null = null;
  private m: Modules | null = null;
  private readonly timeline = new Timeline(CHAPTERS);
  private readonly director = new CameraDirector(this.camera, MASSIF_SHAPES.filter((s) => s.def.tier === 'near'));
  private readonly camelSolver = new CamelPoseSolver();
  /** What the camera must not go through, and the visitor's body, into which the she-camel does not walk. */
  private air: Air | null = null;
  private readonly body = { x: 0, z: 0, r: 0.4 };
  private player: PlayerController | null = null;
  private interactions: Interactions | null = null;
  private readonly audio = new AudioEngine();
  private resizeObserver: ResizeObserver | null = null;
  private readonly canvasHost: HTMLDivElement;
  private readonly touchRoot: HTMLDivElement;
  private readonly fadeEl: HTMLDivElement;

  private mode: Mode = 'loading';
  private paused = false;
  private running = false;
  private disposed = false;
  private reducedMotion = false;
  private time = 0;
  private lastNow = 0;
  private holdAfterEnd = 0;
  private resumeAfterPanel = false;
  private panelOpen = false;
  private transitioning = false;
  private focusId: ObjectId | null = null;
  private focusTimer = 0;
  private uiTimer = 0;
  private lastCueKey = '';
  private lastChip = '';
  private lastToast = 0;
  /** How the attack chapter is being presented in this session ('distant' or 'hidden'), once chosen. */
  private viewing: 'distant' | 'hidden' | null = null;
  /** Waiting for the viewer's answer to the notice before the attack chapter. */
  private awaitingNotice = false;
  /** Development aid: a fixed camera set from the debug handle. */
  private debugView: { pos: [number, number, number]; look: [number, number, number] } | null = null;

  /** The environment the modules see (the timeline's, adjusted for the viewing choice). */
  private readonly env: EnvState = createEnv();
  private readonly viewer: ViewerState = { indoors: false };
  private readonly ctx: FrameContext;
  private readonly tmpV = new Vector3();

  constructor(private readonly root: HTMLElement, private readonly opts: AppOptions) {
    setLocale(resolveLanguage());
    this.reducedMotion = resolveReducedMotion(this.settings);

    this.canvasHost = document.createElement('div');
    this.canvasHost.className = 'th-canvas-host';
    this.touchRoot = document.createElement('div');
    this.touchRoot.className = 'th-touch-root';
    this.fadeEl = document.createElement('div');
    this.fadeEl.className = 'th-fade';
    this.fadeEl.setAttribute('aria-hidden', 'true');
    this.root.append(this.canvasHost, this.touchRoot, this.fadeEl);

    this.ui = new UI(this.root, this.createHandlers(), this.settings, { mainSiteUrl: opts.mainSiteUrl, touch: this.touch });

    this.ctx = {
      dt: 0,
      time: 0,
      env: this.env,
      camel: this.camelSolver.pose,
      camera: this.camera,
      quality: this.quality,
      reducedMotion: this.reducedMotion,
      viewer: this.viewer,
    };
  }

  // ---------------------------------------------------------------------------
  // Boot
  // ---------------------------------------------------------------------------

  async boot(): Promise<void> {
    const s = strings().ui.app.loading;
    this.ui.setMode('loading');
    this.ui.setLoading(0, s.renderer);

    const support = probeWebGL2();
    if (!support.ok) {
      this.ui.showFallback('no-webgl');
      return;
    }

    try {
      await this.build(support.gl);
    } catch (err) {
      console.error('[thamud] Failed to start', err);
      this.ui.showFallback('error', err instanceof Error ? err.message : String(err));
      this.dispose();
      return;
    }
    if (this.disposed) return;

    this.attachGlobalListeners();
    this.ui.setLoading(1, s.ready);
    this.enterIntro();
    this.startLoop();
  }

  private async build(probeGl: WebGL2RenderingContext | null): Promise<void> {
    const s = strings().ui.app.loading;
    const step = async (p: number, msg: string): Promise<void> => {
      this.ui.setLoading(p, msg);
      await nextFrame();
    };

    const level = this.settings.quality === 'auto' ? detectAutoQuality(probeGl) : this.settings.quality;
    releaseProbe(probeGl);
    this.quality = qualityProfile(level);
    this.ctx.quality = this.quality;

    const renderer = new WebGLRenderer({
      antialias: this.quality.level === 'low',
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    this.renderer = renderer;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = this.quality.shadows;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.domElement.className = 'th-canvas';
    renderer.domElement.setAttribute('aria-label', strings().ui.app.title);
    this.canvasHost.appendChild(renderer.domElement);
    this.dynRes = new DynamicResolution(renderer, this.quality);
    this.picture = new Picture(renderer);
    this.camera.far = this.quality.drawDistance;
    this.resize();

    const q = this.quality;
    const u = this.uniforms;
    await step(0.06, s.terrain);
    const terrain = new Terrain({ quality: q, uniforms: u });
    this.scene.add(terrain.object);

    await step(0.2, s.rocks);
    const rocks = new Rocks({ quality: q, uniforms: u });
    this.scene.add(rocks.object);

    await step(0.38, s.settlement);
    const settlement = new Settlement({ quality: q, uniforms: u });
    this.scene.add(settlement.object);

    await step(0.48, s.vegetation);
    const vegetation = new Vegetation({ quality: q, uniforms: u });
    this.scene.add(vegetation.object);

    await step(0.58, s.camel);
    const camel = new Camel({ quality: q, uniforms: u });
    this.scene.add(camel.object);

    await step(0.7, s.people);
    const solids = new Solids(terrainHeight, [...settlement.obstacles, ...vegetation.obstacles, ...rocks.obstacles], rocks);
    const people = new People({ quality: q, uniforms: u, solids });
    const effects = new Effects({ quality: q, uniforms: u, hearths: settlement.hearths });
    this.scene.add(people.object, effects.object);
    camel.onFootfall = (_leg, pos) => {
      effects.footfall(pos);
      this.audio.footfall(pos.distanceTo(this.camera.position));
    };

    await step(0.78, s.atmosphere);
    const atmosphere = new Atmosphere({ scene: this.scene, quality: q, uniforms: u });
    this.scene.add(atmosphere.object);

    this.m = { terrain, rocks, settlement, vegetation, camel, people, effects, atmosphere };

    await step(0.84, s.audio);
    const walk: WalkWorld = createWalkWorld(rocks, solids);
    this.air = {
      blockedAt: (x, y, z, r) => walk.blockedAt(x, y, z, r) || people.touches(x, y, z, r),
      groundHeight: walk.groundHeight,
    };
    this.director.watch(this.air);
    const player = new PlayerController({
      camera: this.camera,
      canvas: renderer.domElement,
      touchRoot: this.touchRoot,
      renderer,
      scene: this.scene,
      walk,
      crowd: (x, z, r) => people.against(x, z, r),
      getSettings: () => this.settings,
      language: resolveLanguage(),
      direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
      reducedMotion: () => this.reducedMotion,
      notify: (text) => this.toast(text, true),
    });
    this.player = player;
    player.onTap = (x, y) => this.onTap(x, y);
    player.onInspect = () => this.inspectFocused();
    player.onBlocked = (r) => this.onBlocked(r);

    const interactions = new Interactions({ camera: this.camera });
    interactions.register([...rocks.interactables, ...settlement.interactables, ...camel.interactables, ...people.interactables]);
    this.interactions = interactions;
    this.scene.add(interactions.object);

    // Prime the world in its first chapter state, then compile shaders up front.
    await step(0.9, s.shaders);
    this.timeline.goTo(0, 'snap');
    this.syncEnv();
    this.camelSolver.snap(this.env);
    this.placeAttractCamera(0);
    this.updateModules(0);
    try {
      this.picture.ready(this.quality.level);
      fitCasters(this.scene);
      const compiled = renderer.compileAsync(this.scene, this.camera);
      renderer.setRenderTarget(null);
      await compiled;
    } catch {
      // compileAsync is an optimisation only.
    }
  }

  // ---------------------------------------------------------------------------
  // Frame loop
  // ---------------------------------------------------------------------------

  private startLoop(): void {
    if (!this.renderer || this.running || this.disposed) return;
    this.running = true;
    this.lastNow = performance.now();
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  private stopLoop(): void {
    this.running = false;
    this.renderer?.setAnimationLoop(null);
  }

  private frame(now: number): void {
    const renderer = this.renderer;
    const m = this.m;
    if (!renderer || !m) return;
    const frameMs = now - this.lastNow;
    this.lastNow = now;
    // Before anything is drawn: changing the resolution wipes the picture.
    this.dynRes?.update(frameMs);
    // The guided journey can play faster; the step keeps its cap so the world stays stable.
    const speed = this.mode === 'guided' && this.timeline.playing ? this.settings.playbackSpeed : 1;
    const dt = Math.min(Math.max(frameMs / 1000, 0) * speed, 0.1);
    this.time += dt;

    // Narrative / environment
    this.timeline.update(dt);
    this.handleChapterEnd(dt);
    this.syncEnv();
    const env = this.env;
    const { x, z } = this.camera.position;
    this.body.x = x;
    this.body.z = z;
    const camel = this.camelSolver.update(env, dt, this.mode === 'free' ? this.body : null);

    // Camera
    if (this.mode === 'free' && this.player) {
      this.player.update(this.fillCtx(dt));
      this.viewer.indoors = this.player.viewer.indoors;
    } else if (this.debugView) {
      this.camera.position.fromArray(this.debugView.pos);
      this.camera.lookAt(this.debugView.look[0], this.debugView.look[1], this.debugView.look[2]);
      this.viewer.indoors = false;
    } else if (this.mode === 'intro') {
      this.placeAttractCamera(this.time);
      this.viewer.indoors = false;
    } else {
      const lead = () => this.director.update(this.timeline.progress, camel, this.time, dt, this.reducedMotion);
      if (this.player && this.mode === 'guided') this.player.followStory(Math.min(frameMs / 1000, 0.1), !this.timeline.playing, lead);
      else lead();
      this.viewer.indoors = false;
    }
    this.shakeCamera(env);
    this.seeClose();

    // Shared uniforms written by the app
    const U = this.uniforms;
    U.uTime.value = this.time;
    U.uQuake.value = env.quake * (this.reducedMotion ? 0.3 : 1);
    U.uRuin.value = env.ruin;
    U.uLife.value = env.life;
    U.uDust.value = clamp01(env.dust * 1.2 + env.ruin * 0.35);

    this.updateModules(dt);
    this.audio.update(this.ctx, m.atmosphere.windStrength());
    this.updateInteractionUI(dt);
    this.draw();
  }

  private draw(): void {
    const { renderer, m } = this;
    if (!renderer || !m) return;
    renderer.toneMappingExposure = m.atmosphere.exposure;
    this.picture?.render(this.scene, this.camera, this.dynRes?.exhausted ? 'low' : this.quality.level);
  }

  /** Draws the picture as it stands: a new size or resolution has wiped it, and while paused no frame follows. */
  private redraw(): void {
    if (!this.renderer || !this.m || this.mode === 'loading' || this.disposed) return;
    this.updateModules(0);
    this.draw();
  }

  /** Beside a wall or a figure the picture begins nearer to the eye, so that one never sees into it. */
  private seeClose(): void {
    const { x, y, z } = this.camera.position;
    const near = this.air?.blockedAt(x, y, z, 0.8) ? 0.12 : 0.3;
    if (this.camera.near === near) return;
    this.camera.near = near;
    this.camera.updateProjectionMatrix();
  }

  /** Copies the timeline's environment and applies the viewer's choice for the attack chapter. */
  private syncEnv(): void {
    copyEnv(this.env, this.timeline.env);
    const hide =
      this.timeline.index === ATTACK_CHAPTER &&
      ((this.mode === 'guided' && this.viewing === 'hidden') || (this.mode === 'free' && this.settings.sensitive === 'hidden'));
    if (hide) {
      // She fades from view before anything happens; the narration continues.
      this.env.camel *= 1 - smoothstep(0.38, 0.48, this.env.plot);
    }
  }

  private shakeCamera(env: Readonly<EnvState>): void {
    const q = env.quake;
    if (q < 0.01) return;
    const amp = q * (this.reducedMotion ? 0.03 : 0.16);
    const t = this.time;
    this.camera.position.x += worldNoise.noise(t * 17, 1.1) * amp;
    this.camera.position.y += worldNoise.noise(t * 19, 4.3) * amp * 0.7;
    this.camera.position.z += worldNoise.noise(t * 15, 8.9) * amp;
    this.camera.rotation.z += worldNoise.noise(t * 11, 2.2) * amp * 0.06;
  }

  private fillCtx(dt: number): FrameContext {
    const c = this.ctx;
    c.dt = dt;
    c.time = this.time;
    c.reducedMotion = this.reducedMotion;
    c.quality = this.quality;
    return c;
  }

  private updateModules(dt: number): void {
    const m = this.m;
    if (!m) return;
    const ctx = this.fillCtx(dt);
    m.atmosphere.update(ctx);
    m.terrain.update(ctx);
    m.rocks.update(ctx);
    m.settlement.update(ctx);
    m.vegetation.update(ctx);
    m.camel.update(ctx);
    m.people.update(ctx);
    m.effects.update(ctx);
  }

  private handleChapterEnd(dt: number): void {
    const tl = this.timeline;
    if (this.mode !== 'guided' || !tl.playing || !tl.ended || this.transitioning) {
      this.holdAfterEnd = 0;
      return;
    }
    this.holdAfterEnd += dt;
    if (this.holdAfterEnd < 1.5) return;
    this.holdAfterEnd = 0;
    if (tl.isLast) this.complete();
    else this.goToChapter(tl.index + 1);
  }

  private updateInteractionUI(dt: number): void {
    const inter = this.interactions;
    if (!inter) return;
    const env = this.env;
    const showMarkers = this.settings.hotspots && (this.mode === 'free' || (this.mode === 'guided' && !this.timeline.playing));
    inter.update(this.ctx, showMarkers, this.timeline.chapter.focus);

    this.focusTimer -= dt;
    if (this.focusTimer <= 0) {
      this.focusTimer = 0.12;
      let id: ObjectId | null = null;
      if (this.mode === 'free' && !this.panelOpen && !this.paused) id = this.pointedAt();
      this.player?.controls.setPickable(id !== null);
      if (id !== this.focusId) {
        this.focusId = id;
        this.ui.setFocus(id);
      }
    }

    const cue = this.mode === 'guided' && !this.awaitingNotice ? this.timeline.activeCue : null;
    const cueKey = cue ? `${this.timeline.index}:${cue.key}` : '';
    if (cueKey !== this.lastCueKey) {
      this.lastCueKey = cueKey;
      this.ui.setCaption(cue ? this.captionFor(cue) : null);
    }
    this.uiTimer -= dt;
    if (this.uiTimer <= 0) {
      this.uiTimer = 0.25;
      if (this.mode === 'guided') this.ui.setGuidedState(this.timeline.playing, this.timeline.progress);
      const chip = this.mode === 'guided' || this.mode === 'free' ? this.dayChip(env) : '';
      if (chip !== this.lastChip) {
        this.lastChip = chip;
        this.ui.setDayChip(chip || null);
      }
    }
  }

  private dayChip(env: Readonly<EnvState>): string {
    const t = strings().ui.hud;
    if (env.waterDay > 0.5) return t.herDay;
    if (env.waterDay < -0.5) return t.theirDay;
    if (env.warningDay >= 0.5 && env.blast < 0.05 && this.timeline.chapter.id === 'warning') {
      return format(t.warningDay, { n: Math.min(3, Math.max(1, Math.round(env.warningDay))) });
    }
    return '';
  }

  private captionFor(cue: NarrationCue): CaptionData {
    const ch = strings().content.chapters[this.timeline.chapter.id];
    return { kind: cue.kind, text: ch.cues[cue.key] ?? '', refs: cue.refs };
  }

  // ---------------------------------------------------------------------------
  // Modes and navigation
  // ---------------------------------------------------------------------------

  private enterIntro(): void {
    this.mode = 'intro';
    this.timeline.mode = 'guided';
    this.timeline.playing = false;
    this.timeline.goTo(0, 'snap');
    this.snapWorld();
    this.ui.setCaption(null);
    this.lastCueKey = '';
    this.ui.setMode('intro');
    this.ui.setChapter(0);
    this.ui.showIntro();
    this.refreshControls();
  }

  private start(mode: 'guided' | 'free'): void {
    void this.unlockAudio();
    if (mode === 'guided') {
      this.setGuided(0);
    } else {
      this.fadeTransition(() => {
        this.timeline.goTo(0, 'snap');
        this.snapWorld();
        this.enterFree(true);
      });
    }
    if (!this.settings.seenHelp) {
      this.settings.seenHelp = true;
      saveSettings(this.settings);
      if (mode === 'free') this.ui.openHelp();
    }
  }

  /** Re-evaluate everything that depends on the environment after a jump. */
  private snapWorld(): void {
    this.syncEnv();
    this.camelSolver.snap(this.env);
    this.m?.people.snap();
  }

  /** Camera keys for the current chapter (the gentle path for the attack when chosen). */
  private applyChapterCamera(): void {
    const ch = this.timeline.chapter;
    const gentle = ch.cameraGentle && this.viewing === 'hidden';
    this.director.setKeys(gentle ? ch.cameraGentle! : ch.camera);
  }

  /** The same after the viewer's choice, while the chapter is on: over to the other path, if it is another one. */
  private changeChapterCamera(): void {
    const { path } = this.director;
    this.applyChapterCamera();
    if (this.director.path !== path) this.glide(this.reducedMotion ? 1 : 2);
  }

  /** Enter guided mode, playing chapter `index` from its start. */
  private setGuided(index: number): void {
    this.mode = 'guided';
    this.timeline.mode = 'guided';
    this.timeline.goTo(index, 'smooth', 0);
    this.timeline.playing = true;
    this.prepareChapter();
    this.glide(this.reducedMotion ? 1.2 : 2.5);
    this.ui.setMode('guided');
    this.ui.setChapter(this.timeline.index);
    this.refreshControls();
  }

  /** Glides from the current view into the chapter's, or fades over where something stands between. */
  private glide(seconds: number): void {
    if (this.director.blendFromCurrent(seconds, this.camelSolver.pose, this.timeline.progress)) return;
    if (this.transitioning) this.director.cut();
    else this.fadeTransition(() => this.director.cut());
  }

  /** Before guided playback of a chapter: the viewing choice for the attack chapter. */
  private prepareChapter(): void {
    const ch = this.timeline.chapter;
    if (ch.sensitive && this.mode === 'guided') {
      const pref = this.settings.sensitive;
      if (pref === 'distant' || pref === 'hidden') this.viewing = pref;
      else if (!this.viewing) {
        this.awaitingNotice = true;
        this.timeline.playing = false;
        this.ui.openSensitiveNotice();
      }
      if (this.viewing === 'hidden') this.toast(strings().ui.app.toasts.sensitiveHidden, true);
    }
    this.applyChapterCamera();
  }

  private onSensitiveChoice(choice: 'distant' | 'hidden' | 'skip', remember: boolean): void {
    this.awaitingNotice = false;
    if (choice === 'skip') {
      this.viewing = 'hidden';
      if (remember) {
        this.settings.sensitive = 'hidden';
        saveSettings(this.settings);
        this.ui.setSettings(this.settings);
      }
      this.goToChapter(this.timeline.index + 1);
      return;
    }
    this.viewing = choice;
    if (remember) {
      this.settings.sensitive = choice;
      saveSettings(this.settings);
      this.ui.setSettings(this.settings);
    }
    this.changeChapterCamera();
    if (this.mode === 'guided') this.timeline.playing = true;
    this.resumeAfterPanel = false;
    if (choice === 'hidden') this.toast(strings().ui.app.toasts.sensitiveHidden, true);
  }

  /** Enter free exploration at the current chapter. `spawn` = use the chapter's spawn point. */
  private enterFree(spawn: boolean): void {
    const player = this.player;
    if (!player) return;
    this.mode = 'free';
    this.timeline.mode = 'free';
    this.timeline.playing = true;
    this.awaitingNotice = false;
    this.ui.setCaption(null);
    this.lastCueKey = '';
    let placed = false;
    if (!spawn) {
      const dir = this.camera.getWorldDirection(this.tmpV);
      placed = player.placeAt(this.camera.position, Math.atan2(-dir.x, -dir.z), 0);
    }
    if (!placed) player.spawn(this.timeline.chapter.spawn);
    this.ui.setMode('free');
    this.ui.setChapter(this.timeline.index);
    this.refreshControls();
  }

  private goToChapter(index: number): void {
    const tl = this.timeline;
    if (index < 0 || index >= tl.count) return;
    const adjacentForward = index === tl.index + 1;
    if (this.mode === 'guided') {
      if (adjacentForward) {
        tl.goTo(index, 'smooth');
        tl.playing = true;
        this.prepareChapter();
        this.glide(this.reducedMotion ? 1 : 2);
        this.ui.setChapter(index);
      } else {
        this.fadeTransition(() => {
          tl.goTo(index, 'snap');
          tl.playing = true;
          this.snapWorld();
          this.prepareChapter();
          this.director.cut();
          this.ui.setChapter(index);
        });
      }
    } else if (this.mode === 'free') {
      this.fadeTransition(() => {
        tl.goTo(index, 'snap');
        tl.playing = true;
        this.snapWorld();
        this.player?.spawn(tl.chapter.spawn);
        this.ui.setChapter(index);
      });
    } else if (this.mode === 'complete' || this.mode === 'intro') {
      this.fadeTransition(() => {
        tl.goTo(index, 'snap');
        this.snapWorld();
        this.setGuided(index);
      });
    }
  }

  private complete(): void {
    this.mode = 'complete';
    this.timeline.playing = false;
    this.ui.setCaption(null);
    this.lastCueKey = '';
    this.ui.setMode('complete');
    this.refreshControls();
    this.ui.showCompletion();
  }

  /** Fade to black, run `mid`, fade back in. Instant for reduced motion. */
  private fadeTransition(mid: () => void): void {
    if (this.transitioning) return;
    this.transitioning = true;
    const half = this.reducedMotion ? 150 : 450;
    this.fadeEl.style.transitionDuration = `${half}ms`;
    this.fadeEl.classList.add('is-on');
    window.setTimeout(() => {
      if (this.disposed) return;
      mid();
      requestAnimationFrame(() => {
        this.fadeEl.classList.remove('is-on');
        window.setTimeout(() => {
          this.transitioning = false;
        }, half);
      });
    }, half);
  }

  // ---------------------------------------------------------------------------
  // Pause / panels / input callbacks
  // ---------------------------------------------------------------------------

  private pauseExperience(showMenu: boolean): void {
    if (this.paused) return;
    this.paused = true;
    this.stopLoop();
    this.audio.suspend();
    if (showMenu) this.ui.setPaused(true);
    this.refreshControls();
  }

  private resumeExperience(): void {
    if (!this.paused) return;
    this.paused = false;
    this.audio.resume();
    this.startLoop();
    this.refreshControls();
  }

  private onPanelChanged(open: boolean): void {
    this.panelOpen = open;
    if (open) {
      if (this.mode === 'guided' && this.timeline.playing) {
        this.timeline.playing = false;
        this.resumeAfterPanel = true;
      }
    } else {
      if (this.resumeAfterPanel && this.mode === 'guided' && !this.awaitingNotice) this.timeline.playing = true;
      this.resumeAfterPanel = false;
    }
    this.refreshControls();
  }

  /** Tells the controls whether one walks about, watches the story or has a panel open. */
  private refreshControls(): void {
    const { mode } = this;
    this.player?.setMode(this.paused || this.panelOpen ? 'off' : mode === 'free' ? 'explore' : mode === 'guided' ? 'story' : 'off', mode === 'free');
    if (mode === 'intro') this.player?.controls.resetZoom();
  }

  private onTap(ndcX: number, ndcY: number): void {
    if (this.panelOpen || this.paused || !this.interactions) return;
    if (this.mode !== 'guided' && this.mode !== 'free') return;
    const id = this.interactions.pickAt(ndcX, ndcY, this.env);
    if (id) this.ui.openInfo(id);
  }

  private inspectFocused(): void {
    if (this.panelOpen || this.paused) return;
    const id = this.pointedAt();
    if (id) this.ui.openInfo(id);
  }

  /** What the visitor points at: under the mouse, or in the middle of the view when it is captured and on touch screens. */
  private pointedAt(): ObjectId | null {
    const { player, interactions } = this;
    if (!player || !interactions) return null;
    if (player.controls.device.isTouch || player.controls.pointerLocked) return interactions.focusCenter(this.env)?.id ?? null;
    return player.pointer ? interactions.pickAt(player.pointer.x, player.pointer.y, this.env) : null;
  }

  private onBlocked(_reason: BlockReason): void {
    this.toast(strings().ui.app.toasts.edge);
  }

  private toast(msg: string, force = false): void {
    const now = performance.now();
    if (!force && now - this.lastToast < 2500) return;
    this.lastToast = now;
    this.ui.toast(msg);
  }

  private async unlockAudio(): Promise<void> {
    this.audio.setVolume(this.settings.volume);
    this.audio.setEnabled(this.settings.soundEnabled);
    const ok = await this.audio.unlock();
    if (!ok && this.settings.soundEnabled && this.audio.state === 'locked') {
      const retry = () => {
        void this.audio.unlock();
      };
      this.listeners.add(window, 'pointerdown', retry, { once: true });
      this.listeners.add(window, 'keydown', retry, { once: true });
    }
  }

  private applySettings(changed: ReadonlyArray<keyof Settings>): void {
    saveSettings(this.settings);
    if (changed.includes('soundEnabled') || changed.includes('volume')) {
      this.audio.setVolume(this.settings.volume);
      this.audio.setEnabled(this.settings.soundEnabled);
      if (this.settings.soundEnabled) void this.audio.unlock();
    }
    if (changed.includes('reducedMotion')) this.reducedMotion = resolveReducedMotion(this.settings);
    if (changed.includes('sensitive')) {
      const s = this.settings.sensitive;
      this.viewing = s === 'ask' ? this.viewing : s;
      if (this.timeline.chapter.sensitive && this.mode === 'guided') this.changeChapterCamera();
    }
    if (changed.includes('quality')) {
      const level = this.settings.quality === 'auto' ? detectAutoQuality(null) : this.settings.quality;
      this.applyQuality(qualityProfile(level));
    }
  }

  private applyQuality(q: QualityProfile): void {
    const renderer = this.renderer;
    const m = this.m;
    if (!renderer || !m || q === this.quality) return;
    const structural = q.terrainSegments !== this.quality.terrainSegments || q.rockCell !== this.quality.rockCell;
    const shadowsChanged = q.shadows !== this.quality.shadows;
    this.quality = q;
    this.ctx.quality = q;
    this.dynRes?.setProfile(q);
    this.camera.far = q.drawDistance;
    this.camera.updateProjectionMatrix();
    renderer.shadowMap.enabled = q.shadows;
    if (shadowsChanged) {
      this.scene.traverse((o) => {
        if (o instanceof Mesh) {
          const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
          for (const mat of mats) mat.needsUpdate = true;
        }
      });
    }
    if (!this.running) this.redraw();
    if (structural) this.toast(strings().ui.app.toasts.qualityReload, true);
  }

  private createHandlers(): UIHandlers {
    return {
      start: (mode) => this.start(mode),
      pauseChanged: (p) => (p ? this.pauseExperience(false) : this.resumeExperience()),
      restartChapter: () => {
        this.resumeExperience();
        if (this.mode === 'guided' || this.mode === 'complete') this.setGuidedReplay();
        else if (this.mode === 'free') this.goToChapterForce(this.timeline.index);
      },
      restartExperience: () => {
        this.resumeExperience();
        if (this.mode === 'free') this.goToChapterForce(0);
        else
          this.fadeTransition(() => {
            this.timeline.goTo(0, 'snap');
            this.snapWorld();
            this.setGuided(0);
          });
      },
      toIntro: () => {
        this.resumeExperience();
        this.fadeTransition(() => this.enterIntro());
      },
      selectChapter: (i) => {
        this.resumeExperience();
        if (this.mode === 'intro') void this.unlockAudio();
        this.goToChapter(i);
      },
      togglePlay: () => {
        if (this.mode !== 'guided' || this.awaitingNotice) return;
        if (this.timeline.ended && this.timeline.isLast) return;
        this.timeline.playing = !this.timeline.playing;
        this.ui.setGuidedState(this.timeline.playing, this.timeline.progress);
      },
      next: () => {
        if (this.timeline.isLast) this.complete();
        else this.goToChapter(this.timeline.index + 1);
      },
      prev: () => this.goToChapter(this.timeline.index - 1),
      replay: () => this.setGuidedReplay(),
      exploreHere: () => {
        this.resumeExperience();
        this.enterFree(false);
      },
      watchGuided: () => {
        this.resumeExperience();
        this.fadeTransition(() => {
          const i = this.timeline.index;
          this.timeline.goTo(i, 'snap');
          this.snapWorld();
          this.setGuided(i);
        });
      },
      exitToSite: () => this.exitToSite(),
      settingsChanged: (s, changed) => {
        Object.assign(this.settings, s);
        this.applySettings(changed);
      },
      panelChanged: (open) => this.onPanelChanged(open),
      inspect: () => {
        if (this.focusId) this.ui.openInfo(this.focusId);
      },
      sensitiveChoice: (choice, remember) => this.onSensitiveChoice(choice, remember),
    };
  }

  private setGuidedReplay(): void {
    this.fadeTransition(() => {
      const i = this.timeline.index;
      this.timeline.goTo(i, 'snap');
      this.snapWorld();
      this.setGuided(i);
    });
  }

  private goToChapterForce(index: number): void {
    const tl = this.timeline;
    this.fadeTransition(() => {
      tl.goTo(index, 'snap');
      tl.playing = true;
      this.snapWorld();
      this.player?.spawn(tl.chapter.spawn);
      this.ui.setChapter(index);
    });
  }

  private exitToSite(): void {
    const url = this.opts.mainSiteUrl;
    this.dispose();
    window.location.assign(url);
  }

  // ---------------------------------------------------------------------------
  // Camera for the intro screen
  // ---------------------------------------------------------------------------

  private placeAttractCamera(time: number): void {
    orbitCamera(time, this.reducedMotion, this.camera.position, this.tmpV);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(this.tmpV);
    if (this.camera.fov !== 55) {
      this.camera.fov = 55;
      this.camera.updateProjectionMatrix();
    }
  }

  // ---------------------------------------------------------------------------
  // Environment listeners
  // ---------------------------------------------------------------------------

  private attachGlobalListeners(): void {
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.root);
    this.listeners.add(window, 'orientationchange', () => window.setTimeout(() => this.resize(), 250));

    this.listeners.add(document, 'visibilitychange', () => {
      if (document.hidden) {
        if (this.mode === 'guided' || this.mode === 'free') this.pauseExperience(true);
        else {
          this.stopLoop();
          this.audio.suspend();
        }
      } else if (!this.paused) {
        this.audio.resume();
        this.startLoop();
      }
    });
    this.listeners.add(window, 'pagehide', () => this.audio.suspend());

    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (media) {
      const onChange = () => {
        this.reducedMotion = resolveReducedMotion(this.settings);
      };
      media.addEventListener('change', onChange);
      this.listenersCleanup.push(() => media.removeEventListener('change', onChange));
    }

    const canvas = this.renderer?.domElement;
    if (canvas) {
      this.listeners.add(canvas, 'webglcontextlost', (e: Event) => {
        e.preventDefault();
        this.stopLoop();
        this.audio.suspend();
        this.ui.showFallback('context-lost');
      });
    }
  }

  private resize(): void {
    const renderer = this.renderer;
    if (!renderer) return;
    const w = Math.max(1, this.root.clientWidth);
    const h = Math.max(1, this.root.clientHeight);
    renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.redraw();
  }

  // ---------------------------------------------------------------------------
  // Cleanup
  // ---------------------------------------------------------------------------

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();
    this.listeners.removeAll();
    for (const fn of this.listenersCleanup.splice(0)) fn();
    this.resizeObserver?.disconnect();
    this.player?.dispose();
    this.interactions?.dispose();
    this.audio.dispose();
    const m = this.m;
    if (m) {
      for (const mod of [m.terrain, m.rocks, m.settlement, m.vegetation, m.camel, m.people, m.effects, m.atmosphere]) {
        try {
          mod.dispose();
        } catch (err) {
          console.warn('[thamud] dispose failed', err);
        }
      }
    }
    this.scene.clear();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.renderer = null;
    this.ui.dispose();
  }

  private closeForDebug(): void {
    this.awaitingNotice = false;
    this.ui.closePanels();
    this.paused = false;
  }

  /** Debug handle for development builds only. */
  debug(): Record<string, unknown> {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const app = this;
    return {
      timeline: this.timeline,
      camel: this.camelSolver.pose,
      camera: this.camera,
      scene: this.scene,
      env: this.env,
      get renderer() {
        return app.renderer;
      },
      get picture() {
        return app.picture;
      },
      get modules() {
        return app.m;
      },
      get player() {
        return app.player;
      },
      get interactions() {
        return app.interactions;
      },
      get audio() {
        return app.audio;
      },
      mode: () => this.mode,
      goTo: (i: number) => this.goToChapter(i),
      start: (mode: 'guided' | 'free') => this.start(mode),
      setTime: (t: number) => {
        this.timeline.time = t;
      },
      setMode: (mode: AppMode) => this.ui.setMode(mode),
      view: (pos: [number, number, number] | null, look?: [number, number, number]) => {
        this.debugView = pos && look ? { pos, look } : null;
      },
      info: (id: ObjectId) => this.ui.openInfo(id),
      /** Run `n` frames synchronously (useful when rAF is throttled). */
      step: (n = 1, dtMs = 16.7) => {
        for (let k = 0; k < n; k++) this.frame(this.lastNow + dtMs);
      },
      chapterAt: (i: number, u: number) => {
        this.timeline.goTo(i, 'snap', u * CHAPTERS[i].duration);
        this.timeline.playing = false;
        this.snapWorld();
        this.director.setKeys(CHAPTERS[i].camera);
      },
      /** Freeze the story at chapter i, normalised time u, viewed by the guided camera (for screenshots). */
      freeze: (i: number, u: number, frames = 90) => {
        this.closeForDebug();
        this.mode = 'guided';
        this.timeline.mode = 'guided';
        this.debugView = null;
        this.ui.setMode('guided');
        this.refreshControls();
        this.ui.setChapter(i);
        this.timeline.goTo(i, 'snap', Math.max(0, u * CHAPTERS[i].duration - frames / 60));
        this.timeline.playing = true;
        this.snapWorld();
        this.director.setKeys(CHAPTERS[i].cameraGentle && this.viewing === 'hidden' ? CHAPTERS[i].cameraGentle! : CHAPTERS[i].camera);
        this.director.cut();
        for (let k = 0; k < frames; k++) this.frame(this.lastNow + 16.7);
        this.timeline.playing = false;
        return { chapter: i, time: this.timeline.time, camera: this.camera.position.toArray().map((v) => +v.toFixed(2)) };
      },
      stats: () => {
        const r = app.renderer;
        return r ? { calls: r.info.render.calls, triangles: r.info.render.triangles, geometries: r.info.memory.geometries, textures: r.info.memory.textures } : null;
      },
    };
  }
}

// -----------------------------------------------------------------------------
// WebGL capability probe
// -----------------------------------------------------------------------------

function probeWebGL2(): { ok: boolean; gl: WebGL2RenderingContext | null } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    return { ok: !!gl, gl };
  } catch {
    return { ok: false, gl: null };
  }
}

function releaseProbe(gl: WebGL2RenderingContext | null): void {
  try {
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    // ignore
  }
}

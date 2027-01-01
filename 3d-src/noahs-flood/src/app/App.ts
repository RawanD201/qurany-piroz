/**
 * Application orchestrator: owns the renderer, scene, modules, timeline, camera,
 * controls, audio and UI, runs the frame loop and implements every mode change
 * (intro → guided ↔ free → complete), pausing, chapter jumps and cleanup.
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
import type { FrameContext, NarrationCue, ObjectId, QualityProfile, ViewerState, WalkWorld } from '../core/types';
import { createSharedUniforms, type SharedUniforms } from '../core/uniforms';
import { DynamicResolution, QUALITY_PRESETS, detectAutoQuality, isTouchDevice, qualityProfile } from '../core/quality';
import { loadSettings, resolveReducedMotion, saveSettings, type Settings } from '../core/settings';
import { ListenerBag } from '../core/events';
import { damp, lerp } from '../core/math';
import { CHAPTERS } from '../content/chapters';
import { resolveLanguage, strings, setLocale } from '../i18n';
import { Timeline } from '../narrative/Timeline';
import { CameraDirector, NEAR } from './CameraDirector';
import { HERO, attractPlace } from './attract';
import { Scout } from './scout';
import { SolidWorld } from '../world/SolidWorld';
import { ArkPoseSolver } from '../world/arkPose';
import { landSink, terrainHeight } from '../world/terrainHeight';
import { connectFog } from '../gfx/fog';
import { PostFX, type PostFrame } from '../gfx/PostFX';
import { createDetailTextures, disposeDetailTextures, type DetailTextures } from '../gfx/textures';
import { ARK, WORLD } from '../world/layout';
import { Terrain } from '../world/Terrain';
import { Vegetation } from '../world/Vegetation';
import { Settlement } from '../world/Settlement';
import { Figures } from '../world/Figures';
import { Ark } from '../world/Ark';
import { Landmarks } from '../world/Landmarks';
import { Atmosphere } from '../env/Atmosphere';
import { Water } from '../env/Water';
import { BigWave } from '../env/BigWave';
import { Springs } from '../env/Springs';
import { AudioEngine } from '../audio/AudioEngine';
import { PlayerController, type BlockReason } from '../controls/PlayerController';
import { Interactions } from '../interaction/Interactions';
import { UI, type AppMode, type CaptionData, type UIHandlers } from '../ui/UI';

type Mode = 'loading' | 'intro' | 'guided' | 'free' | 'complete';

interface Modules {
  terrain: Terrain;
  vegetation: Vegetation;
  settlement: Settlement;
  figures: Figures;
  ark: Ark;
  landmarks: Landmarks;
  atmosphere: Atmosphere;
  water: Water;
  bigWave: BigWave;
  springs: Springs;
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
  private readonly camera = new PerspectiveCamera(55, 1, NEAR.story, 5000);
  private readonly uniforms: SharedUniforms = createSharedUniforms();
  private quality: QualityProfile = QUALITY_PRESETS.medium;
  private dynRes: DynamicResolution | null = null;
  private textures: DetailTextures | null = null;
  private post: PostFX | null = null;
  private m: Modules | null = null;
  private readonly timeline = new Timeline(CHAPTERS);
  /** Knows what stands where, so it comes once everything is built. */
  private director!: CameraDirector;
  private readonly scout = new Scout();
  private solid: SolidWorld | null = null;
  private readonly arkSolver = new ArkPoseSolver();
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
  private lastToast = 0;
  private arkFloat = 0;
  private interiorDim = 0;
  /** Development aid: a fixed camera set from the debug handle. */
  private debugView: { pos: [number, number, number]; look: [number, number, number] } | null = null;

  private readonly viewer: ViewerState = { onArk: false, inHold: false, sheltered: false };
  private readonly ctx: FrameContext;
  private readonly tmpV = new Vector3();
  private readonly postFrame: PostFrame = {
    exposure: 1,
    storm: 0,
    interior: 0,
    sunDir: this.uniforms.uSunDir.value,
    sunColor: this.uniforms.uSunColor.value,
  };

  constructor(private readonly root: HTMLElement, private readonly opts: AppOptions) {
    setLocale(resolveLanguage());
    this.reducedMotion = resolveReducedMotion(this.settings);

    this.canvasHost = document.createElement('div');
    this.canvasHost.className = 'nf-canvas-host';
    this.touchRoot = document.createElement('div');
    this.touchRoot.className = 'nf-touch-root';
    this.fadeEl = document.createElement('div');
    this.fadeEl.className = 'nf-fade';
    this.fadeEl.setAttribute('aria-hidden', 'true');
    this.root.append(this.canvasHost, this.touchRoot, this.fadeEl);

    this.ui = new UI(this.root, this.createHandlers(), this.settings, { mainSiteUrl: opts.mainSiteUrl, touch: this.touch });

    this.ctx = {
      dt: 0,
      jumped: true,
      time: 0,
      env: this.timeline.env,
      ark: this.arkSolver.pose,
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
      console.error('[noahs-flood] Failed to start', err);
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

    // With the HDR pipeline the scene is antialiased in its own render target.
    const wantsPost = this.quality.post;
    const renderer = new WebGLRenderer({
      antialias: this.quality.antialias && !wantsPost,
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
    renderer.domElement.className = 'nf-canvas';
    renderer.domElement.setAttribute('aria-label', strings().ui.app.title);
    this.canvasHost.appendChild(renderer.domElement);
    if (wantsPost && PostFX.supported(renderer)) this.post = new PostFX(renderer, this.quality);
    this.dynRes = new DynamicResolution(renderer, this.quality);
    this.camera.far = this.quality.drawDistance;
    this.resize();

    await step(0.08, s.terrain);
    const q = this.quality;
    const u = this.uniforms;
    this.textures = createDetailTextures(q.level === 'high' ? 512 : 256);
    u.uNoiseTex.value = this.textures.noise;
    u.uGroundTex.value = this.textures.ground;
    u.uRockTex.value = this.textures.rock;
    u.uWaterTex.value = this.textures.water;
    const terrain = new Terrain({ quality: q, uniforms: u });
    this.scene.add(terrain.object);

    await step(0.22, s.settlement);
    const settlement = new Settlement({ quality: q, uniforms: u });
    this.scene.add(settlement.object);

    await step(0.34, s.vegetation);
    const vegetation = new Vegetation({ quality: q, uniforms: u, palms: settlement.palms, ground: terrain });
    this.scene.add(vegetation.object);

    await step(0.46, s.ark);
    const ark = new Ark({ quality: q, uniforms: u });
    this.scene.add(ark.object);

    await step(0.56, s.figures);
    const figures = new Figures({ quality: q, uniforms: u });
    const landmarks = new Landmarks();
    this.scene.add(figures.object, landmarks.object);

    await step(0.64, s.water);
    const water = new Water({ quality: q, uniforms: u });
    const bigWave = new BigWave({ quality: q, uniforms: u });
    const springs = new Springs({ quality: q, uniforms: u });
    this.scene.add(water.object, bigWave.object, springs.object);

    await step(0.74, s.atmosphere);
    const atmosphere = new Atmosphere({ scene: this.scene, quality: q, uniforms: u });
    this.scene.add(atmosphere.object);
    atmosphere.onLightning = (e) => this.audio.lightning(e);

    this.m = { terrain, vegetation, settlement, figures, ark, landmarks, atmosphere, water, bigWave, springs };

    await step(0.82, s.audio);
    const solid = (this.solid = new SolidWorld({ settlement, vegetation, ark, env: () => this.timeline.env, pose: () => this.arkSolver.pose, time: () => this.time }));
    figures.settle(solid, this.scout.low());
    this.director = new CameraDirector(this.camera, solid);
    const walk: WalkWorld = {
      groundHeight: terrainHeight,
      waterLevel: () => this.timeline.env.waterLevel,
      arkSurfaces: ark.surfaces,
      solid,
      ark: () => this.arkSolver.pose,
      boundsRadius: WORLD.playRadius,
    };
    const player = new PlayerController({
      camera: this.camera,
      canvas: renderer.domElement,
      touchRoot: this.touchRoot,
      renderer,
      scene: this.scene,
      walk,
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
    interactions.register([
      ...settlement.interactables,
      ...figures.interactables,
      ...ark.interactables,
      ...springs.interactables,
      ...landmarks.interactables,
    ]);
    this.interactions = interactions;
    this.scene.add(interactions.object);

    // Prime the world in its first chapter state, then compile shaders up front
    // so the first seconds of the experience do not stutter.
    await step(0.9, s.shaders);
    connectFog(this.scene, u);
    this.timeline.goTo(0, 'snap');
    this.arkSolver.snap(this.timeline.env, 0);
    this.placeAttractCamera(0);
    this.updateModules(0);
    try {
      // Programs depend on the render target, so compile for the one that will be used.
      renderer.setRenderTarget(this.post?.target ?? null);
      await renderer.compileAsync(this.scene, this.camera);
    } catch {
      // compileAsync is an optimisation only.
    } finally {
      renderer.setRenderTarget(null);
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
    if (this.mode === 'intro') Object.assign(this.timeline.env, HERO.env);
    this.handleChapterEnd(dt);
    const env = this.timeline.env;

    // Ark
    const ark = this.arkSolver.update(env, this.time, dt, this.reducedMotion);

    // Camera
    if (this.mode === 'free' && this.player) {
      this.player.update(this.fillCtx(dt));
      this.viewer.onArk = this.player.viewer.onArk;
      this.viewer.inHold = this.player.viewer.inHold;
      this.viewer.sheltered = this.player.viewer.sheltered;
      if (!this.transitioning && this.player.isSubmerged()) this.rescueToArk();
    } else if (this.debugView) {
      this.camera.position.fromArray(this.debugView.pos);
      this.camera.lookAt(this.debugView.look[0], this.debugView.look[1], this.debugView.look[2]);
      this.viewer.onArk = this.viewer.inHold = this.viewer.sheltered = false;
    } else if (this.mode === 'intro') {
      this.placeAttractCamera(this.time);
      this.viewer.onArk = this.viewer.inHold = this.viewer.sheltered = false;
    } else {
      const lead = () => this.director.update(this.timeline.progress, ark, env, this.time, dt, this.reducedMotion);
      if (this.player && this.mode === 'guided') this.player.followStory(Math.min(frameMs / 1000, 0.1), !this.timeline.playing, lead);
      else lead();
      // The guided camera can travel through the inside of the ark.
      const local = this.tmpV.copy(this.camera.position).applyMatrix4(ark.inverse);
      const inside =
        env.arkBuild > 0.97 &&
        Math.abs(local.x) < ARK.innerHalfX &&
        Math.abs(local.z) < ARK.innerHalfZ &&
        local.y > 0.3 &&
        local.y < ARK.wallTop + 0.3;
      this.viewer.onArk = this.director.onArk || inside;
      this.viewer.inHold = inside;
      this.viewer.sheltered = inside;
    }

    const near = this.mode === 'free' ? NEAR.foot : NEAR.story;
    if (near !== this.camera.near) {
      this.camera.near = near;
      this.camera.updateProjectionMatrix();
    }

    // Shared uniforms written by the app
    const U = this.uniforms;
    U.uTime.value = this.time;
    U.uWaterLevel.value = env.waterLevel;
    U.uLandSink.value = landSink(env);
    U.uWaves.value = env.waves;
    U.uArkPos.value.set(ark.position.x, ark.position.y + ARK.draft, ark.position.z);
    U.uArkYaw.value = ark.yaw;
    U.uArkInv.value.copy(ark.inverse);
    this.arkFloat = damp(this.arkFloat, ark.floating ? 1 : 0, 2, dt);
    U.uArkFloat.value = this.arkFloat;
    U.uArkHull.value = env.arkBuild > 0.45 ? 1 : 0;
    // Once the ark has come to rest, everything the flood covered looks wet and muddy.
    U.uMudLine.value = env.arkPath > 0.95 ? WORLD.maxFloodLevel : 0;

    this.updateModules(dt);
    this.audio.update(this.ctx);
    this.updateInteractionUI(dt);

    // Eye adaptation between the storm outside and the lamplight in the ark.
    this.interiorDim = damp(this.interiorDim, this.viewer.inHold ? 1 : 0, 2.5, dt);
    this.draw();
  }

  private draw(): void {
    const { renderer, m } = this;
    if (!renderer || !m) return;
    const exposure = lerp(m.atmosphere.exposure, 1.05, this.interiorDim);
    if (this.post && !this.dynRes?.exhausted) {
      this.postFrame.exposure = exposure;
      this.postFrame.storm = this.timeline.env.storm;
      this.postFrame.interior = this.interiorDim;
      this.post.render(this.scene, this.camera, this.postFrame);
    } else {
      renderer.toneMappingExposure = exposure;
      renderer.render(this.scene, this.camera);
    }
  }

  /** Draws the picture as it stands: a new size or resolution has wiped it, and while paused no frame follows. */
  private redraw(): void {
    if (!this.renderer || !this.m || this.mode === 'loading' || this.disposed) return;
    this.updateModules(0);
    this.draw();
  }

  /** The timeline's jump count when the world last took up its positions. */
  private seenJumps = -1;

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
    ctx.jumped = this.timeline.jumps !== this.seenJumps;
    this.seenJumps = this.timeline.jumps;
    m.atmosphere.update(ctx);
    m.terrain.update(ctx);
    m.vegetation.update(ctx);
    m.settlement.update(ctx);
    m.ark.update(ctx);
    this.solid?.look();
    m.figures.update(ctx);
    m.water.update(ctx);
    m.bigWave.update(ctx);
    m.springs.update(ctx);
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
    // Markers stay out of the way while the guided journey plays; they appear when
    // it is paused (inviting a closer look) and throughout free exploration.
    const showMarkers = this.settings.hotspots && (this.mode === 'free' || (this.mode === 'guided' && !this.timeline.playing));
    inter.update(this.ctx, showMarkers, this.timeline.chapter.focus);

    // What the visitor points at (exploring only), throttled.
    this.focusTimer -= dt;
    if (this.focusTimer <= 0) {
      this.focusTimer = 0.12;
      let id: ObjectId | null = null;
      if (this.mode === 'free' && !this.panelOpen && !this.paused) {
        id = this.pointedAt();
      }
      this.player?.controls.setPickable(id !== null);
      if (id !== this.focusId) {
        this.focusId = id;
        this.ui.setFocus(id);
      }
    }

    // Captions and guided progress.
    this.uiTimer -= dt;
    const cue = this.mode === 'guided' ? this.timeline.activeCue : null;
    const cueKey = cue ? `${this.timeline.index}:${cue.key}` : '';
    if (cueKey !== this.lastCueKey) {
      this.lastCueKey = cueKey;
      this.ui.setCaption(cue ? this.captionFor(cue) : null);
    }
    if (this.uiTimer <= 0) {
      this.uiTimer = 0.25;
      if (this.mode === 'guided') this.ui.setGuidedState(this.timeline.playing, this.timeline.progress);
    }
  }

  private captionFor(cue: NarrationCue): CaptionData {
    const ch = strings().content.chapters[this.timeline.chapter.id];
    return { kind: cue.kind, text: ch.cues[cue.key] ?? '', refs: cue.refs, bible: cue.bible };
  }

  // ---------------------------------------------------------------------------
  // Modes and navigation
  // ---------------------------------------------------------------------------

  private enterIntro(): void {
    this.mode = 'intro';
    this.timeline.mode = 'guided';
    this.timeline.playing = false;
    // Behind the title: the ark afloat as the storm breaks (chapter 8).
    const hero = CHAPTERS.findIndex((c) => c.id === HERO.chapter);
    this.timeline.goTo(hero, 'snap', CHAPTERS[hero].duration * HERO.moment);
    Object.assign(this.timeline.env, HERO.env);
    this.arkSolver.snap(this.timeline.env, this.time);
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
      this.fadeTransition(() => this.setGuided(0, true));
    } else {
      this.fadeTransition(() => {
        this.timeline.goTo(0, 'snap');
        this.arkSolver.snap(this.timeline.env, this.time);
        this.enterFree(true);
      });
    }
    if (!this.settings.seenHelp) {
      this.settings.seenHelp = true;
      saveSettings(this.settings);
      if (mode === 'free') this.ui.openHelp();
    }
  }

  /** Enter guided mode, playing chapter `index` from its start; `cut` goes there at once (behind a fade). */
  private setGuided(index: number, cut = false): void {
    this.mode = 'guided';
    this.timeline.mode = 'guided';
    this.timeline.goTo(index, cut ? 'snap' : 'smooth', 0);
    if (cut) this.arkSolver.snap(this.timeline.env, this.time);
    this.timeline.playing = true;
    this.director.setChapter(this.timeline.chapter);
    if (cut) this.director.cut();
    else this.director.blendFromCurrent(this.reducedMotion ? 1.2 : 2.5);
    this.ui.setMode('guided');
    this.ui.setChapter(this.timeline.index);
    this.ui.showTitle(this.timeline.index);
    this.refreshControls();
  }

  /** Enter free exploration at the current chapter. `spawn` = use the chapter's spawn point. */
  private enterFree(spawn: boolean): void {
    const player = this.player;
    if (!player) return;
    this.mode = 'free';
    this.timeline.mode = 'free';
    this.timeline.playing = true;
    this.ui.setCaption(null);
    this.lastCueKey = '';
    let placed = false;
    if (!spawn) {
      // Try to continue from where the guided camera is, if that is a walkable spot.
      const yaw = Math.atan2(-this.camDir().x, -this.camDir().z);
      placed = player.placeAt(this.camera.position, yaw, 0);
    }
    if (!placed) player.spawn(this.timeline.chapter.spawn);
    this.ui.setMode('free');
    this.ui.setChapter(this.timeline.index);
    this.refreshControls();
  }

  private camDir(): Vector3 {
    return this.camera.getWorldDirection(this.tmpV);
  }

  private goToChapter(index: number): void {
    const tl = this.timeline;
    if (index < 0 || index >= tl.count) return;
    const adjacentForward = index === tl.index + 1;
    if (this.mode === 'guided') {
      if (adjacentForward && this.canGlide(index, 0)) {
        tl.goTo(index, 'smooth');
        tl.playing = true;
        this.director.setChapter(tl.chapter);
        this.director.blendFromCurrent(this.reducedMotion ? 1 : 2);
        this.ui.setChapter(index);
        this.ui.showTitle(index);
      } else {
        this.fadeTransition(() => {
          tl.playing = true;
          this.jump(index, 0);
        });
      }
    } else if (this.mode === 'free') {
      this.fadeTransition(() => {
        tl.goTo(index, 'snap');
        tl.playing = true;
        this.arkSolver.snap(tl.env, this.time);
        this.player?.spawn(tl.chapter.spawn);
        this.ui.setChapter(index);
      });
    } else if (this.mode === 'complete') {
      this.returnToStory(index);
    }
  }

  /** Whether the camera can go from where it is to a moment of the story without passing through anything. */
  private canGlide(index: number, progress: number): boolean {
    return this.director.open(this.arkSolver.pose, this.timeline.env, this.scout.at(index, progress, this.time));
  }

  /** Back to the guided journey, gliding there where the way is open and through a fade where it is not. */
  private returnToStory(index: number): void {
    if (this.canGlide(index, 0)) this.setGuided(index);
    else this.fadeTransition(() => this.setGuided(index, true));
  }

  /** Cut to a moment of the guided journey (behind a fade). */
  private jump(index: number, time: number): void {
    const tl = this.timeline;
    const changed = index !== tl.index;
    tl.goTo(index, 'snap', time);
    this.arkSolver.snap(tl.env, this.time);
    this.director.setChapter(tl.chapter);
    this.director.cut();
    this.ui.setChapter(index);
    if (changed && time < 2) this.ui.showTitle(index);
    else this.ui.hideTitle();
  }

  private seek(index: number, progress: number): void {
    const tl = this.timeline;
    if (this.mode !== 'guided' || this.transitioning || index < 0 || index >= tl.count) return;
    const time = Math.max(0, Math.min(1, progress)) * CHAPTERS[index].duration;
    if (index === tl.index && Math.abs(time - tl.time) < 12 && this.canGlide(index, time / tl.chapter.duration)) {
      // A short step: glide there.
      tl.goTo(index, 'smooth', time, 0.8);
      this.director.blendFromCurrent(0.8);
    } else {
      this.fadeTransition(() => this.jump(index, time));
    }
    this.ui.setGuidedState(tl.playing, tl.progress);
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

  private rescueToArk(): void {
    this.fadeTransition(() => {
      // The deck spawn of "The Rising Waters" is always on board.
      const onDeck = CHAPTERS.find((c) => c.id === 'rising')!.spawn;
      this.player?.spawn(onDeck);
      this.toast(strings().ui.app.toasts.rescued, true);
    });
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
      // Let one frame render the new state behind the black before revealing it.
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
      if (this.resumeAfterPanel && this.mode === 'guided') this.timeline.playing = true;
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
    // The first touch only brings the hidden controls back.
    if (this.touch && this.ui.justWoke) return;
    const id = this.interactions.pickAt(ndcX, ndcY, this.timeline.env);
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
    if (player.controls.device.isTouch || player.controls.pointerLocked) return interactions.focusCenter(this.timeline.env)?.id ?? null;
    return player.pointer ? interactions.pickAt(player.pointer.x, player.pointer.y, this.timeline.env) : null;
  }

  private onBlocked(reason: BlockReason): void {
    const t = strings().ui.app.toasts;
    this.toast(reason === 'deep-water' ? t.tooDeep : t.edge);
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
      // Some browsers need another gesture; retry on the next pointer/key event.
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
    if (changed.includes('reducedMotion')) {
      this.reducedMotion = resolveReducedMotion(this.settings);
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
    const structural = q.terrainSegments !== this.quality.terrainSegments || q.vegetationDensity !== this.quality.vegetationDensity;
    const shadowsChanged = q.shadows !== this.quality.shadows;
    this.quality = q;
    this.ctx.quality = q;
    this.dynRes?.setProfile(q);
    this.camera.far = q.drawDistance;
    this.camera.updateProjectionMatrix();
    renderer.shadowMap.enabled = q.shadows;
    this.post?.dispose();
    this.post = q.post && PostFX.supported(renderer) ? new PostFX(renderer, q) : null;
    if (shadowsChanged) {
      this.scene.traverse((o) => {
        if (o instanceof Mesh) {
          const mats: Material[] = Array.isArray(o.material) ? o.material : [o.material];
          for (const mat of mats) mat.needsUpdate = true;
        }
      });
    }
    m.atmosphere.setQuality?.(q);
    m.water.setQuality?.(q);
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
        else this.fadeTransition(() => this.setGuided(0, true));
      },
      toIntro: () => {
        this.resumeExperience();
        this.fadeTransition(() => this.enterIntro());
      },
      selectChapter: (i) => {
        this.resumeExperience();
        if (this.mode === 'intro') {
          this.fadeTransition(() => this.setGuided(i, true));
          void this.unlockAudio();
        } else this.goToChapter(i);
      },
      togglePlay: () => {
        if (this.mode !== 'guided') return;
        if (this.timeline.ended && this.timeline.isLast) return;
        this.timeline.playing = !this.timeline.playing;
        this.ui.setGuidedState(this.timeline.playing, this.timeline.progress);
      },
      seek: (i, u) => this.seek(i, u),
      seekBy: (sec) => this.seek(this.timeline.index, (this.timeline.time + sec) / this.timeline.chapter.duration),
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
        this.returnToStory(this.timeline.index);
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
    };
  }

  private setGuidedReplay(): void {
    this.fadeTransition(() => this.setGuided(this.timeline.index, true));
  }

  private goToChapterForce(index: number): void {
    const tl = this.timeline;
    this.fadeTransition(() => {
      tl.goTo(index, 'snap');
      tl.playing = true;
      this.arkSolver.snap(tl.env, this.time);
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

  /** The ark on the flood, a little to the side so that the title has room. */
  private placeAttractCamera(time: number): void {
    const cam = this.camera;
    const ark = this.arkSolver.pose;
    const wide = cam.aspect > 1.1;
    attractPlace(ark, this.timeline.env, this.reducedMotion ? 0 : time, wide, cam.position);
    cam.up.set(0, 1, 0);
    cam.lookAt(ark.position.x, ark.position.y + 9, ark.position.z);
    const up = Math.tan((HERO.fov * Math.PI) / 360);
    if (wide) cam.rotateY(Math.atan(0.36 * up * cam.aspect) * (strings().dir === 'rtl' ? -1 : 1));
    else cam.rotateX(-Math.atan(0.68 * up));
    if (cam.fov !== HERO.fov) {
      cam.fov = HERO.fov;
      cam.updateProjectionMatrix();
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
      for (const mod of [m.terrain, m.vegetation, m.settlement, m.figures, m.ark, m.atmosphere, m.water, m.bigWave, m.springs]) {
        try {
          mod.dispose();
        } catch (err) {
          console.warn('[noahs-flood] dispose failed', err);
        }
      }
      m.landmarks.dispose();
    }
    if (this.textures) disposeDetailTextures(this.textures);
    this.post?.dispose();
    this.post = null;
    this.scene.clear();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.renderer = null;
    this.ui.dispose();
  }

  /** Debug handle for development builds only. */
  debug(): Record<string, unknown> {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const app = this;
    return {
      hero: HERO,
      timeline: this.timeline,
      ark: this.arkSolver.pose,
      camera: this.camera,
      scene: this.scene,
      get renderer() {
        return app.renderer;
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
        this.jump(i, u * CHAPTERS[i].duration);
        this.timeline.playing = false;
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

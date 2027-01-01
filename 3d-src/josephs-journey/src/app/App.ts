/**
 * Application orchestrator: owns the renderer, scene, stages, timeline, camera,
 * controls, audio and UI; runs the frame loop and every mode change
 * (intro → guided ↔ free → complete), shot cuts and chapter jumps, the dream
 * explorer view, pausing and cleanup.
 */
import { ACESFilmicToneMapping, Mesh, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, Scene, Vector3, WebGLRenderer, type Material } from 'three';
import type { DreamSymbolId, EnvState, FigureState, FrameContext, NarrationCue, ObjectId, QualityProfile, ShotDef, StageId } from '../core/types';
import { createSharedUniforms, type SharedUniforms } from '../core/uniforms';
import { Picture } from '../gfx/PostFX';
import { fitCasters } from '../gfx/shadowOffset';
import { DynamicResolution, QUALITY_PRESETS, detectAutoQuality, isTouchDevice, qualityProfile } from '../core/quality';
import { loadSettings, resolveReducedMotion, saveSettings, type Settings } from '../core/settings';
import { ListenerBag } from '../core/events';
import { copyEnv, createEnv } from '../core/env';
import { clamp01, damp, smoothstep } from '../core/math';
import { CHAPTERS, KINGS_DREAM_CHAPTER } from '../content/chapters';
import { format, resolveLanguage, strings, setLocale } from '../i18n';
import { Timeline } from '../narrative/Timeline';
import { createFigureState, evaluateBlocking } from '../narrative/blocking';
import { CameraDirector } from './CameraDirector';
import { dreamView } from './dreamView';
import type { Path } from '../controls/solid/guard';
import { Atmosphere } from '../env/Atmosphere';
import { StageManager } from '../world/StageManager';
import type { BaseStage } from '../world/stages/BaseStage';
import { LAYOUTS } from '../world/stages/layouts';
import { AudioEngine } from '../audio/AudioEngine';
import { PlayerController } from '../controls/PlayerController';
import { Interactions } from '../interaction/Interactions';
import { UI, type AppMode, type CaptionData, type UIHandlers } from '../ui/UI';

type Mode = 'loading' | 'intro' | 'guided' | 'free' | 'complete';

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

/** The environment shown while the dream explorer is open: the four symbols, at rest. */
const DREAM_EXPLORER_SHOT = { chapter: KINGS_DREAM_CHAPTER, shot: 3, u: 0.02 };

export class App {
  private readonly listeners = new ListenerBag();
  private readonly listenersCleanup: Array<() => void> = [];
  private readonly settings: Settings = loadSettings();
  private readonly touch = isTouchDevice();
  private readonly ui: UI;

  private renderer: WebGLRenderer | null = null;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(50, 1, 0.1, 2400);
  private readonly uniforms: SharedUniforms = createSharedUniforms();
  private quality: QualityProfile = QUALITY_PRESETS.medium;
  private dynRes: DynamicResolution | null = null;
  private picture: Picture | null = null;
  private stages: StageManager | null = null;
  private atmosphere: Atmosphere | null = null;
  private readonly timeline = new Timeline(CHAPTERS);
  private readonly director = new CameraDirector(this.camera);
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
  private transitionFade = 0;
  private focusId: ObjectId | null = null;
  private focusTimer = 0;
  private uiTimer = 0;
  private lastCueKey = '';
  private lastChip = '';
  private lastToast = 0;
  private lastShotKey = '';
  /** The dream explorer: open, and the symbol it highlights. */
  private dreamOpen = false;
  private dreamSymbol: DreamSymbolId | null = null;
  private readonly dreamCam: { look: Vector3; ready: boolean; symbol: DreamSymbolId | null; path: Path | null; t: number } = { look: new Vector3(), ready: false, symbol: null, path: null, t: 1 };
  private debugView: { pos: [number, number, number]; look: [number, number, number] } | null = null;

  private readonly env: EnvState = createEnv();
  private readonly figures: FigureState[] = [];
  private figureCount = 0;
  private readonly ctx: FrameContext;
  private readonly tmpV = new Vector3();
  private readonly tmpL = new Vector3();

  constructor(private readonly root: HTMLElement, private readonly opts: AppOptions) {
    setLocale(resolveLanguage());
    this.reducedMotion = resolveReducedMotion(this.settings);
    this.canvasHost = document.createElement('div');
    this.canvasHost.className = 'jj-canvas-host';
    this.touchRoot = document.createElement('div');
    this.touchRoot.className = 'jj-touch-root';
    this.fadeEl = document.createElement('div');
    this.fadeEl.className = 'jj-fade';
    this.fadeEl.setAttribute('aria-hidden', 'true');
    this.root.append(this.canvasHost, this.touchRoot, this.fadeEl);
    this.ui = new UI(this.root, this.createHandlers(), this.settings, { mainSiteUrl: opts.mainSiteUrl, touch: this.touch });
    this.ctx = {
      dt: 0,
      time: 0,
      env: this.env,
      figures: [],
      camera: this.camera,
      quality: this.quality,
      reducedMotion: this.reducedMotion,
      highlight: null,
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
      console.error('[joseph] Failed to start', err);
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

    const renderer = new WebGLRenderer({ antialias: this.quality.level === 'low', powerPreference: 'high-performance', alpha: false, stencil: false });
    this.renderer = renderer;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = this.quality.shadows;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.domElement.className = 'jj-canvas';
    renderer.domElement.setAttribute('aria-label', strings().ui.app.title);
    this.canvasHost.appendChild(renderer.domElement);
    this.dynRes = new DynamicResolution(renderer, this.quality);
    this.picture = new Picture(renderer);
    this.camera.far = this.quality.drawDistance;
    this.resize();

    await step(0.04, s.atmosphere);
    const atmosphere = new Atmosphere({ scene: this.scene, quality: this.quality, uniforms: this.uniforms });
    this.atmosphere = atmosphere;
    this.scene.add(atmosphere.object);

    await step(0.08, s.figures);
    const stages = new StageManager(this.scene);
    this.stages = stages;
    const names = strings().ui.app.stages;
    await stages.build({ quality: this.quality, uniforms: this.uniforms }, async (id, i, n) => {
      await step(0.1 + (i / n) * 0.7, format(s.stage, { name: names[id] }));
    });

    await step(0.82, s.audio);
    const first = stages.get('homeland');
    const player = new PlayerController({ camera: this.camera, canvas: renderer.domElement, touchRoot: this.touchRoot, renderer, scene: this.scene, walk: first.walk, getSettings: () => this.settings, language: resolveLanguage(), direction: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr', reducedMotion: () => this.reducedMotion, notify: (text) => this.toast(text, true), });
    this.player = player;
    player.onTap = (x, y) => this.onTap(x, y);
    player.onInspect = () => this.inspectFocused();
    player.onBlocked = () => this.toast(strings().ui.app.toasts.edge);
    const interactions = new Interactions({ camera: this.camera });
    this.interactions = interactions;
    this.scene.add(interactions.object);

    // Compile every stage's shaders up front (each shown once in its first shot's state).
    await step(0.86, s.shaders);
    const seen = new Set<StageId>();
    for (let ci = 0; ci < CHAPTERS.length; ci++) {
      const ch = CHAPTERS[ci];
      for (let si = 0; si < ch.shots.length; si++) {
        const id = ch.shots[si].stage;
        if (seen.has(id)) continue;
        seen.add(id);
        this.timeline.goTo(ci, this.timeline.shotStart(si) + 0.01);
        this.syncFrame(0);
        try {
          this.picture.ready(this.quality.level);
          fitCasters(this.scene);
          const compiled = renderer.compileAsync(this.scene, this.camera);
          renderer.setRenderTarget(null);
          await compiled;
        } catch {
          // compileAsync is an optimisation only.
        }
        await step(0.86 + (seen.size / 10) * 0.12, s.shaders);
      }
    }
    this.timeline.goTo(0, 0);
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

  /** The shot currently shown (the dream explorer overrides it). */
  private currentShot(): { shot: ShotDef; u: number; stage: StageId } {
    if (this.dreamOpen) {
      const sh = CHAPTERS[DREAM_EXPLORER_SHOT.chapter].shots[DREAM_EXPLORER_SHOT.shot];
      return { shot: sh, u: DREAM_EXPLORER_SHOT.u, stage: 'dream' };
    }
    const sh = this.timeline.shot;
    return { shot: sh, u: this.timeline.shotU, stage: sh.stage };
  }

  /** Evaluate environment, stage and figures for this frame (no camera, no render). */
  private syncFrame(dt: number): BaseStage | null {
    const stages = this.stages;
    const atmo = this.atmosphere;
    if (!stages || !atmo) return null;
    const { shot, u, stage: stageId } = this.currentShot();
    copyEnv(this.env, this.timeline.env);
    if (this.dreamOpen) {
      // All four symbols at rest, softly lit; the selected one glows.
      Object.assign(this.env, { sunElevation: 7, sunAzimuth: 250, dream: 0.9, mist: 0.7, haze: 0.3, fatCows: 1, leanCows: 1, devour: 0, greenEars: 1, dryEars: 1, year: 0, cycleMix: 0 });
    }
    const stage = stages.activate(stageId, atmo);
    const key = `${stageId}`;
    if (key !== this.lastShotKey) {
      this.lastShotKey = key;
      this.interactions?.setStage(stage.interactables, stage.layout.ground);
      this.player?.setWalk(stage.walk);
    }
    this.figureCount = evaluateBlocking({ layout: LAYOUTS[stageId], duration: shot.duration, ways: stage.waysOf(shot) }, shot.actors, u, this.figures);
    this.ctx.figures = this.figureCount === this.figures.length ? this.figures : this.figures.slice(0, this.figureCount);
    stage.figures.tear = this.env.tornShirt;
    this.ctx.highlight = this.dreamOpen ? this.dreamSymbol : null;
    this.fillCtx(dt);
    atmo.update(this.ctx);
    stages.update(this.ctx);
    return stage;
  }

  private frame(now: number): void {
    const renderer = this.renderer;
    const stages = this.stages;
    const atmo = this.atmosphere;
    if (!renderer || !stages || !atmo) return;
    const frameMs = now - this.lastNow;
    this.lastNow = now;
    // Before anything is drawn: changing the resolution wipes the picture.
    this.dynRes?.update(frameMs);
    // The guided journey can play faster; the step keeps its cap so the world stays stable.
    const speed = this.mode === 'guided' && this.timeline.playing && !this.dreamOpen ? this.settings.playbackSpeed : 1;
    const dt = Math.min(Math.max(frameMs / 1000, 0) * speed, 0.1);
    this.time += dt;
    this.uniforms.uTime.value = this.time;

    this.timeline.update(this.dreamOpen ? 0 : dt);
    this.handleChapterEnd(dt);
    // Camera first (figures may be followed), then the world.
    const { shot, u, stage: stageId } = this.currentShot();
    if (this.mode === 'free' && this.player && !this.dreamOpen) {
      this.player.update(this.fillCtx(dt));
    } else if (this.debugView) {
      this.camera.position.fromArray(this.debugView.pos);
      this.camera.lookAt(this.debugView.look[0], this.debugView.look[1], this.debugView.look[2]);
    } else if (this.dreamOpen) {
      this.placeDreamCamera(dt);
    } else if (this.mode === 'intro') {
      this.placeAttractCamera(this.time);
    } else {
      const lead = () => this.director.update(stages.get(stageId), shot, u, this.time, dt, this.reducedMotion);
      if (this.player && this.mode === 'guided') this.player.followStory(Math.min(frameMs / 1000, 0.1), !this.timeline.playing, lead);
      else lead();
    }
    this.syncFrame(dt);

    this.audio.update({
      stage: stageId,
      env: this.env,
      dt,
      near: this.camera.position.length(),
      night: this.uniforms.uNight.value,
      playing: this.mode === 'guided' ? this.timeline.playing : true,
    });
    this.updateInteractionUI(dt);

    // Cut fades between shots (guided) and chapter transitions.
    const cut = this.mode === 'guided' && !this.dreamOpen ? this.timeline.cut : 0;
    const fade = Math.max(cut, this.transitionFade);
    this.fadeEl.style.opacity = fade > 0.001 ? fade.toFixed(3) : '0';
    this.draw();
  }

  private draw(): void {
    const { renderer, atmosphere } = this;
    if (!renderer || !atmosphere) return;
    renderer.toneMappingExposure = atmosphere.exposure;
    this.picture?.render(this.scene, this.camera, this.dynRes?.exhausted ? 'low' : this.quality.level);
  }

  /** Draws the picture as it stands: a new size or resolution has wiped it, and while paused no frame follows. */
  private redraw(): void {
    if (!this.renderer || !this.stages || this.mode === 'loading' || this.disposed) return;
    this.syncFrame(0);
    this.draw();
  }

  private fillCtx(dt: number): FrameContext {
    const c = this.ctx;
    c.dt = dt;
    c.time = this.time;
    c.reducedMotion = this.reducedMotion;
    c.quality = this.quality;
    return c;
  }

  private handleChapterEnd(dt: number): void {
    const tl = this.timeline;
    if (this.mode !== 'guided' || !tl.playing || !tl.ended || this.transitioning) {
      this.holdAfterEnd = 0;
      return;
    }
    this.holdAfterEnd += dt;
    if (this.holdAfterEnd < 1.2) return;
    this.holdAfterEnd = 0;
    if (tl.isLast) this.complete();
    else this.goToChapter(tl.index + 1);
  }

  private updateInteractionUI(dt: number): void {
    const inter = this.interactions;
    if (!inter) return;
    const showMarkers = this.settings.hotspots && !this.dreamOpen && (this.mode === 'free' || (this.mode === 'guided' && !this.timeline.playing));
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
    const cue = this.mode === 'guided' && !this.dreamOpen ? this.timeline.activeCue : null;
    const cueKey = cue ? `${this.timeline.index}:${this.timeline.shotIndex}:${cue.key}` : '';
    if (cueKey !== this.lastCueKey) {
      this.lastCueKey = cueKey;
      this.ui.setCaption(cue ? this.captionFor(cue) : null);
    }
    this.uiTimer -= dt;
    if (this.uiTimer <= 0) {
      this.uiTimer = 0.25;
      if (this.mode === 'guided') this.ui.setGuidedState(this.timeline.playing, this.timeline.progress);
      const chip = this.chipText();
      if (chip !== this.lastChip) {
        this.lastChip = chip;
        this.ui.setChip(chip || null);
      }
    }
  }

  private chipText(): string {
    const t = strings().ui.hud;
    if (this.mode !== 'guided' && this.mode !== 'free') return '';
    const y = this.env.year;
    if (y >= 0.5 && !this.dreamOpen) {
      const n = Math.min(15, Math.max(1, Math.floor(y + 0.5)));
      if (n <= 7) return format(t.yearPlenty, { n });
      if (n <= 14) return format(t.yearHardship, { n: n - 7 });
      return t.yearRelief;
    }
    if (this.mode === 'free') return format(t.place, { name: strings().ui.app.stages[this.currentShot().stage] });
    return '';
  }

  private captionFor(cue: NarrationCue): CaptionData {
    const ch = strings().content.chapters[this.timeline.chapter.id];
    return { kind: cue.kind, text: ch.shots[this.timeline.shotIndex]?.[cue.key] ?? '', refs: cue.refs };
  }

  // ---------------------------------------------------------------------------
  // Modes and navigation
  // ---------------------------------------------------------------------------

  private enterIntro(): void {
    this.mode = 'intro';
    this.timeline.mode = 'guided';
    this.timeline.playing = false;
    this.timeline.goTo(0, CHAPTERS[0].shots[0].duration + 2);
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
      this.fadeTransition(() => this.setGuided(0));
    } else {
      this.fadeTransition(() => {
        this.timeline.goTo(0, 0);
        this.enterFree(true);
      });
    }
    if (!this.settings.seenHelp) {
      this.settings.seenHelp = true;
      saveSettings(this.settings);
      if (mode === 'free') this.ui.openHelp();
    }
  }

  private setGuided(index: number): void {
    this.mode = 'guided';
    this.timeline.mode = 'guided';
    this.timeline.goTo(index, 0);
    this.timeline.playing = true;
    this.director.cancelBlend();
    this.ui.setMode('guided');
    this.ui.setChapter(this.timeline.index);
    this.refreshControls();
  }

  private enterFree(spawn: boolean): void {
    const player = this.player;
    if (!player) return;
    const fromGuided = this.mode === 'guided';
    const sameStage = this.timeline.shot.stage === this.timeline.chapter.shots[this.timeline.chapter.explore.shot].stage;
    this.mode = 'free';
    this.timeline.mode = 'free';
    this.timeline.playing = true;
    this.timeline.update(0);
    this.ui.setCaption(null);
    this.lastCueKey = '';
    const stage = this.syncFrame(0);
    if (stage) player.setWalk(stage.walk);
    let placed = false;
    if (!spawn && fromGuided && sameStage) {
      const dir = this.camera.getWorldDirection(this.tmpV);
      placed = player.placeAt(this.camera.position, Math.atan2(-dir.x, -dir.z), 0);
    }
    if (!placed) player.spawn(this.timeline.chapter.explore.spawn);
    this.ui.setMode('free');
    this.ui.setChapter(this.timeline.index);
    this.refreshControls();
  }

  private goToChapter(index: number): void {
    const tl = this.timeline;
    if (index < 0 || index >= tl.count) return;
    if (this.mode === 'guided' || this.mode === 'complete' || this.mode === 'intro') {
      this.fadeTransition(() => this.setGuided(index));
    } else if (this.mode === 'free') {
      this.fadeTransition(() => {
        tl.goTo(index, 0);
        this.enterFree(true);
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

  /** Fade to black, run `mid`, fade back in. Instant-ish for reduced motion. */
  private fadeTransition(mid: () => void): void {
    if (this.transitioning) return;
    this.transitioning = true;
    const half = this.reducedMotion ? 150 : 450;
    const start = performance.now();
    const tick = () => {
      if (this.disposed) return;
      const t = (performance.now() - start) / half;
      if (t < 1) {
        this.transitionFade = smoothstep(0, 1, t);
        requestAnimationFrame(tick);
        return;
      }
      this.transitionFade = 1;
      mid();
      const back = performance.now();
      const tick2 = () => {
        if (this.disposed) return;
        const k = (performance.now() - back) / half;
        this.transitionFade = 1 - smoothstep(0, 1, k);
        if (k < 1) requestAnimationFrame(tick2);
        else {
          this.transitionFade = 0;
          this.transitioning = false;
        }
      };
      requestAnimationFrame(tick2);
    };
    // Paused loops (hidden tab) still need the fade to complete.
    if (!this.running) {
      mid();
      this.transitioning = false;
      return;
    }
    requestAnimationFrame(tick);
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

  private onDreamView(open: boolean, symbol: DreamSymbolId | null): void {
    const wasOpen = this.dreamOpen;
    this.dreamOpen = open;
    this.dreamSymbol = symbol;
    if (open && !wasOpen) this.dreamCam.ready = false;
    if (!open && wasOpen) {
      this.lastShotKey = '';
      // Back to the story: gliding where it is in the same meadow, else a cut.
      if (this.mode === 'guided' && this.timeline.shot.stage === 'dream') this.director.blendFromCurrent(this.reducedMotion ? 0.3 : 1.2);
      else this.director.cancelBlend();
    }
  }

  /** Shows the selected dream symbol (or all four) while the explorer is open. */
  private placeDreamCamera(dt: number): void {
    const tp = this.tmpV;
    const tl = this.tmpL;
    dreamView(this.dreamSymbol, tp, tl);
    const c = this.dreamCam;
    const guard = this.stages!.get('dream').guard;
    if (!c.ready || c.symbol !== this.dreamSymbol) {
      // From one group to the next on a way that touches nothing; where there is none, at once.
      c.path = c.ready ? guard.route({ x: this.camera.position.x, y: this.camera.position.y, z: this.camera.position.z }, { x: tp.x, y: tp.y, z: tp.z }) : null;
      c.t = c.path ? 0 : 1;
      c.symbol = this.dreamSymbol;
      if (!c.path) {
        guard.reset();
        c.look.copy(tl);
      }
      c.ready = true;
    }
    const k = this.reducedMotion ? 20 : 2.4;
    c.t = damp(c.t, 1, k, dt);
    c.look.set(damp(c.look.x, tl.x, k, dt), damp(c.look.y, tl.y, k, dt), damp(c.look.z, tl.z, k, dt));
    this.camera.position.copy(c.path ? c.path(c.t) : tp);
    guard.keep(this.camera.position, dt);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.look);
    if (Math.abs(this.camera.fov - 46) > 0.01) {
      this.camera.fov = 46;
      this.camera.updateProjectionMatrix();
    }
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
      const retry = () => void this.audio.unlock();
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
    if (changed.includes('quality')) {
      const level = this.settings.quality === 'auto' ? detectAutoQuality(null) : this.settings.quality;
      this.applyQuality(qualityProfile(level));
    }
  }

  private applyQuality(q: QualityProfile): void {
    const renderer = this.renderer;
    if (!renderer || q === this.quality) return;
    const structural = q.terrainSegments !== this.quality.terrainSegments || q.density !== this.quality.density;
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
        if (this.mode === 'free') this.goToChapter(this.timeline.index);
        else this.fadeTransition(() => this.setGuided(this.timeline.index));
      },
      restartExperience: () => {
        this.resumeExperience();
        if (this.mode === 'free') this.goToChapter(0);
        else this.fadeTransition(() => this.setGuided(0));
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
        if (this.mode !== 'guided') return;
        if (this.timeline.ended && this.timeline.isLast) return;
        this.timeline.playing = !this.timeline.playing;
        this.ui.setGuidedState(this.timeline.playing, this.timeline.progress);
      },
      next: () => {
        if (this.timeline.isLast) {
          if (this.mode === 'guided') this.complete();
        } else this.goToChapter(this.timeline.index + 1);
      },
      prev: () => this.goToChapter(this.timeline.index - 1),
      replay: () => this.fadeTransition(() => this.setGuided(this.timeline.index)),
      exploreHere: () => {
        this.resumeExperience();
        this.fadeTransition(() => {
          if (this.mode === 'complete') this.timeline.goTo(this.timeline.index, 0);
          this.enterFree(this.mode !== 'guided');
        });
      },
      watchGuided: () => {
        this.resumeExperience();
        this.fadeTransition(() => this.setGuided(this.timeline.index));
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
      dreamView: (open, symbol) => this.onDreamView(open, symbol),
    };
  }

  private exitToSite(): void {
    const url = this.opts.mainSiteUrl;
    this.dispose();
    window.location.assign(url);
  }

  /** Slow orbit over the encampment at night for the intro screen. */
  private placeAttractCamera(time: number): void {
    const speed = this.reducedMotion ? 0.004 : 0.015;
    const a = 2.2 + time * speed;
    const r = 46;
    const x = -8 + Math.cos(a) * r;
    const z = 8 + Math.sin(a) * r;
    const y = Math.max(LAYOUTS.homeland.ground(x, z) + 10, 12);
    this.camera.position.set(x, y, z);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(-6, 3, 6);
    if (this.camera.fov !== 50) {
      this.camera.fov = 50;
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
    this.stages?.dispose();
    this.atmosphere?.dispose();
    this.scene.clear();
    this.picture?.dispose();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.renderer = null;
    this.ui.dispose();
  }

  /** Debug handle (development builds or ?debug). */
  debug(): Record<string, unknown> {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const app = this;
    return {
      timeline: this.timeline,
      camera: this.camera,
      scene: this.scene,
      env: this.env,
      get renderer() {
        return app.renderer;
      },
      get picture() {
        return app.picture;
      },
      get stages() {
        return app.stages;
      },
      get figures() {
        return app.figures.slice(0, app.figureCount);
      },
      mode: () => this.mode,
      goTo: (i: number) => this.goToChapter(i),
      start: (mode: 'guided' | 'free') => this.start(mode),
      view: (pos: [number, number, number] | null, look?: [number, number, number]) => {
        this.debugView = pos && look ? { pos, look } : null;
      },
      info: (id: ObjectId) => this.ui.openInfo(id),
      dream: (id: DreamSymbolId | null) => this.ui.openDream(id),
      step: (n = 1, dtMs = 16.7) => {
        for (let k = 0; k < n; k++) this.frame(this.lastNow + dtMs);
      },
      /** Freeze at chapter i, shot s, normalised shot time u, seen by the guided camera. */
      freeze: (i: number, s: number, u: number, frames = 30) => {
        this.ui.closePanels();
        this.paused = false;
        this.mode = 'guided';
        this.timeline.mode = 'guided';
        this.debugView = null;
        this.dreamOpen = false;
        this.ui.setMode('guided');
        this.ui.setChapter(i);
        this.timeline.goTo(i, 0);
        const shot = CHAPTERS[i].shots[s];
        const t = this.timeline.shotStart(s) + Math.max(0.6, Math.min(shot.duration - 0.6, u * shot.duration));
        this.timeline.goTo(i, Math.max(0, t - frames / 60));
        this.timeline.playing = true;
        this.director.cancelBlend();
        for (let k = 0; k < frames; k++) this.frame(this.lastNow + 16.7);
        this.timeline.playing = false;
        return { chapter: i, shot: this.timeline.shotIndex, time: +this.timeline.time.toFixed(2), stage: this.timeline.shot.stage, camera: this.camera.position.toArray().map((v) => +v.toFixed(2)) };
      },
      explore: (i: number) => {
        this.ui.closePanels();
        this.timeline.goTo(i, 0);
        this.mode = 'guided';
        this.enterFree(true);
        for (let k = 0; k < 10; k++) this.frame(this.lastNow + 16.7);
      },
      stats: () => {
        const r = app.renderer;
        return r ? { calls: r.info.render.calls, triangles: r.info.render.triangles, geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: r.info.programs?.length } : null;
      },
      setMode: (m: AppMode) => this.ui.setMode(m),
      clamp01,
      createFigureState,
    };
  }
}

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

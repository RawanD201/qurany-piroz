/**
 * Application orchestrator: owns the renderer, scene, modules, timeline, camera,
 * controls, audio and UI, runs the frame loop and implements every mode change
 * (intro → guided ↔ free → complete), pausing, waiting at the end of chapters,
 * chapter jumps, settings and cleanup.
 */
import {
  ACESFilmicToneMapping,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  type Material,
} from 'three';
import type { EnvState, FrameContext, Interactable, NarrationCue, ObjectId, QualityProfile, SpawnPoint, WalkWorld } from '../core/types';
import { createSharedUniforms, type SharedUniforms } from '../core/uniforms';
import { DynamicResolution, QUALITY_PRESETS, detectAutoQuality, isTouchDevice, qualityProfile } from '../core/quality';
import { loadSettings, resolveReducedMotion, saveSettings, type Settings } from '../core/settings';
import { ListenerBag } from '../core/events';
import { copyEnv, createEnv } from '../core/env';
import { clamp01 } from '../core/math';
import { CAMERA_WAYS, CHAPTERS } from '../content/chapters';
import { format, resolveLanguage, strings, setLocale } from '../i18n';
import { Timeline } from '../narrative/Timeline';
import { CameraDirector, attractPlace, nearPlane } from './CameraDirector';
import { Scout } from './scout';
import { JOURNEY, LightPoseSolver } from '../world/journeyPath';
import { terrainHeight } from '../world/terrainHeight';
import { Terrain } from '../world/Terrain';
import { Sea } from '../world/Sea';
import { Makkah } from '../world/Makkah';
import { Jerusalem } from '../world/Jerusalem';
import { Towns } from '../world/Towns';
import { Vegetation } from '../world/Vegetation';
import { LightForm } from '../world/LightForm';
import { viewpoint } from '../world/viewpoints';
import { createWalkWorld } from '../world/walkWorld';
import { Atmosphere, dawnAmount } from '../env/Atmosphere';
import { createDetailTextures, type DetailTextures } from '../gfx/detailTextures';
import { connectFog } from '../gfx/fog';
import { bakeLamps } from '../gfx/nightLight';
import { PostFX } from '../gfx/PostFX';
import { AudioEngine } from '../audio/AudioEngine';
import { PlayerController } from '../controls/PlayerController';
import { Interactions } from '../interaction/Interactions';
import { Names } from '../ui/Names';
import { TOWN_SITES } from '../world/townSites';
import { makkahNames, wayPlaces, type NamedPlace, type PlaceRef } from '../world/places';
import { UI, type AppMode, type CaptionData, type UIHandlers } from '../ui/UI';

type Mode = 'loading' | 'intro' | 'guided' | 'free' | 'complete';

interface Modules {
  terrain: Terrain;
  sea: Sea;
  makkah: Makkah;
  jerusalem: Jerusalem;
  towns: Towns;
  vegetation: Vegetation;
  light: LightForm;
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
  private readonly camera = new PerspectiveCamera(55, 1, 0.3, 40000);
  private readonly uniforms: SharedUniforms = createSharedUniforms();
  private quality: QualityProfile = QUALITY_PRESETS.medium;
  private dynRes: DynamicResolution | null = null;
  private post: PostFX | null = null;
  private textures: DetailTextures | null = null;
  private m: Modules | null = null;
  private readonly timeline = new Timeline(CHAPTERS);
  private readonly lightSolver = new LightPoseSolver();
  /** These know what stands where, so they come once everything is built. */
  private director!: CameraDirector;
  private scout!: Scout;
  private player: PlayerController | null = null;
  private interactions: Interactions | null = null;
  private readonly audio = new AudioEngine();
  private resizeObserver: ResizeObserver | null = null;
  private readonly canvasHost: HTMLDivElement;
  private readonly touchRoot: HTMLDivElement;
  private readonly fadeEl: HTMLDivElement;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly proxyGeo = new SphereGeometry(1, 10, 8);
  private lightProxy: Mesh | null = null;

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
  private focus: PlaceRef | null = null;
  private names: Names | null = null;
  private walk: WalkWorld | null = null;
  private way: NamedPlace[] = [];
  private town: NamedPlace[] = [];
  private focusTimer = 0;
  private uiTimer = 0;
  private lastCueKey = '';
  private lastToast = 0;
  private waitingAtEnd = false;
  /** Development aid: a fixed camera set from the debug handle. */
  private debugView: { pos: [number, number, number]; look: [number, number, number] } | null = null;

  private readonly env: EnvState = createEnv();
  private readonly ctx: FrameContext;
  private readonly tmpV = new Vector3();

  constructor(private readonly root: HTMLElement, private readonly opts: AppOptions) {
    setLocale(resolveLanguage());
    this.reducedMotion = resolveReducedMotion(this.settings);
    this.timeline.pace = this.settings.pace;

    this.canvasHost = document.createElement('div');
    this.canvasHost.className = 'nj-canvas-host';
    this.touchRoot = document.createElement('div');
    this.touchRoot.className = 'nj-touch-root';
    this.fadeEl = document.createElement('div');
    this.fadeEl.className = 'nj-fade';
    this.fadeEl.setAttribute('aria-hidden', 'true');
    this.root.append(this.canvasHost, this.touchRoot, this.fadeEl);

    this.ui = new UI(this.root, this.createHandlers(), this.settings, { mainSiteUrl: opts.mainSiteUrl, touch: this.touch });
    this.ui.setSound(this.settings.soundEnabled);

    this.ctx = {
      dt: 0,
      time: 0,
      env: this.env,
      light: this.lightSolver.pose,
      camera: this.camera,
      quality: this.quality,
      reducedMotion: this.reducedMotion,
      lightFigure: this.settings.lightStyle === 'figure',
      laterBuildings: this.settings.laterBuildings,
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
      console.error('[night-journey] Failed to start', err);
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
      antialias: this.quality.antialias,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    this.renderer = renderer;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.6;
    renderer.shadowMap.enabled = this.quality.shadows;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.domElement.className = 'nj-canvas';
    renderer.domElement.setAttribute('aria-label', strings().ui.app.title);
    this.canvasHost.appendChild(renderer.domElement);
    this.dynRes = new DynamicResolution(renderer, this.quality);
    this.camera.far = this.quality.drawDistance;
    this.resize();

    const q = this.quality;
    const u = this.uniforms;
    const textures = createDetailTextures(q.level === 'low' ? 256 : 512);
    this.textures = textures;
    for (const t of [textures.noise, textures.ground, textures.rock]) t.anisotropy = Math.min(q.level === 'low' ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
    u.uNoiseTex.value = textures.noise;
    u.uGroundTex.value = textures.ground;
    u.uRockTex.value = textures.rock;
    if (q.post && PostFX.supported(renderer)) this.post = new PostFX(renderer, q);

    await step(0.06, s.terrain);
    const terrain = new Terrain({ quality: q, uniforms: u });
    const sea = new Sea(u, q.level === 'low');
    this.scene.add(terrain.object, sea.object);

    await step(0.3, s.makkah);
    const makkah = new Makkah({ quality: q, uniforms: u });
    this.scene.add(makkah.object);

    await step(0.45, s.jerusalem);
    const jerusalem = new Jerusalem({ quality: q, uniforms: u });
    this.scene.add(jerusalem.object);

    await step(0.56, s.towns);
    const towns = new Towns({ quality: q, uniforms: u });
    this.scene.add(towns.object);

    await step(0.66, s.vegetation);
    const vegetation = new Vegetation({ quality: q, uniforms: u, taken: [...makkah.obstacles, ...jerusalem.obstacles, ...towns.obstacles], open: CAMERA_WAYS });
    this.scene.add(vegetation.object);

    await step(0.72, s.light);
    const light = new LightForm({ quality: this.quality, noise: this.uniforms.uNoiseTex });
    this.scene.add(light.object);

    await step(0.78, s.sky);
    const atmosphere = new Atmosphere({ scene: this.scene, quality: q, uniforms: u });
    this.scene.add(atmosphere.object);
    this.m = { terrain, sea, makkah, jerusalem, towns, vegetation, light, atmosphere };
    bakeLamps(makkah.lampField, jerusalem.lampField, towns.lampField, u);

    await step(0.84, s.audio);
    const places = [makkah, jerusalem, towns, vegetation];
    // The lists of drawn pieces are long and wanted only here, so they are taken away.
    const walk: WalkWorld = this.walk = createWalkWorld(places.flatMap((p) => p.obstacles), places.flatMap((p) => p.solids.splice(0)));
    this.director = new CameraDirector(this.camera, walk.air);
    this.scout = new Scout(walk.air);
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
    player.onBlocked = () => this.toast(strings().ui.app.toasts.edge);

    const interactions = new Interactions({ camera: this.camera });
    interactions.register([...makkah.interactables, ...jerusalem.interactables, ...this.extraInteractables()]);
    this.interactions = interactions;
    this.scene.add(interactions.object);
    this.way = wayPlaces();
    this.town = makkahNames(makkah.buildings);
    this.names = new Names(
      (p) => this.ui.placeName(p.ref),
      (p) => {
        this.ui.openPlace(p.ref);
      },
    );
    this.ui.setNames(this.names.layer);

    await step(0.9, s.shaders);
    this.timeline.goTo(0, 'snap');
    this.snapWorld();
    this.placeAttractCamera(0);
    this.updateModules(0);
    connectFog(this.scene, u);
    try {
      // Shaders differ between the screen and the target they are drawn into.
      if (this.post) renderer.setRenderTarget(this.post.target);
      await renderer.compileAsync(this.scene, this.camera);
    } catch {
      // compileAsync is an optimisation only.
    }
    renderer.setRenderTarget(null);
  }

  /** The light itself and the path of light are inspectable too. */
  private extraInteractables(): Interactable[] {
    this.lightProxy = new Mesh(this.proxyGeo, this.proxyMat);
    this.scene.add(this.lightProxy);
    const pathProxies: Mesh[] = [];
    const p = new Vector3();
    for (let i = 0; i < 14; i++) {
      const m = new Mesh(this.proxyGeo, this.proxyMat);
      JOURNEY.pointAt(0.06 + (0.88 * i) / 13, p);
      m.position.copy(p);
      m.scale.setScalar(110);
      m.updateMatrixWorld();
      this.scene.add(m);
      pathProxies.push(m);
    }
    return [
      {
        id: 'light',
        targets: [this.lightProxy],
        maxDistance: 20000,
        isAvailable: (ctx) => ctx.light.visible > 0.3,
        anchor: (out, ctx) => {
          if (ctx.light.upright < 0.5) return false;
          out.copy(ctx.light.position).y += 2.6;
          return true;
        },
      },
      {
        id: 'journey',
        targets: pathProxies,
        maxDistance: 5000,
        isAvailable: (ctx) => ctx.env.trail > 0.15,
      },
    ];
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

    this.timeline.update(dt);
    this.handleChapterEnd(dt);
    copyEnv(this.env, this.timeline.env);
    const light = this.lightSolver.update(this.env);

    if (this.mode === 'free' && this.player) {
      this.player.update(this.fillCtx(dt));
    } else if (this.debugView) {
      this.camera.position.fromArray(this.debugView.pos);
      this.camera.lookAt(this.debugView.look[0], this.debugView.look[1], this.debugView.look[2]);
    } else if (this.mode === 'intro') {
      this.placeAttractCamera(this.time);
    } else {
      const lead = () => this.director.update(this.timeline.progress, light, this.time, dt, this.reducedMotion);
      if (this.player && this.mode === 'guided') this.player.followStory(Math.min(frameMs / 1000, 0.1), !this.timeline.playing, lead);
      else lead();
    }
    this.updateNearPlane();

    // Shared uniforms written by the app.
    const U = this.uniforms;
    U.uTime.value = this.time;
    const dawn = U.uDawn.value;
    U.uLamps.value = this.env.lamps * (1 - 0.85 * dawn);
    U.uLightPos.value.copy(light.position);
    const figure = this.settings.lightStyle === 'figure';
    U.uLightGlow.value = light.visible * light.upright * (0.35 + 0.65 * this.env.glow) * (figure ? 1 : 0.6);
    U.uLightWide.value = light.visible * (1 - light.upright);
    if (this.lightProxy) {
      this.lightProxy.position.copy(light.position);
      this.lightProxy.scale.setScalar(Math.max(2.4, light.position.distanceTo(this.camera.position) * 0.02));
      this.lightProxy.updateMatrixWorld();
    }

    this.updateModules(dt);
    this.audio.update(this.ctx, dawnAmount(U.uSunDir.value.y));
    this.updateInteractionUI(dt);
    this.updateNames(dt);

    // High in the air the shadows are far below and barely move: every third frame will do.
    const height = this.camera.position.y - terrainHeight(this.camera.position.x, this.camera.position.z);
    const jumped = this.camera.position.distanceTo(this.shadowEye) > 60;
    if (height < 45 || jumped || ++this.shadowAge >= 3) {
      renderer.shadowMap.needsUpdate = true;
      this.shadowEye.copy(this.camera.position);
      this.shadowAge = 0;
    }
    this.draw();
  }

  private draw(): void {
    const { renderer, m } = this;
    if (!renderer || !m) return;
    const guided = this.mode === 'guided' && !this.debugView;
    const exposure = m.atmosphere.exposure * (guided ? this.director.shade : 1);
    const U = this.uniforms;
    renderer.toneMappingExposure = exposure;
    if (this.post && !this.dynRes?.exhausted) this.post.render(this.scene, this.camera, { exposure, cool: U.uNight.value, veil: 1, sunDir: U.uMoonDir.value, sunColor: U.uMoonColor.value });
    else renderer.render(this.scene, this.camera);
  }

  /** Draws the picture as it stands: a new size or resolution has wiped it, and while paused no frame follows. */
  private redraw(): void {
    if (!this.renderer || !this.m || this.mode === 'loading' || this.disposed) return;
    this.updateNearPlane();
    this.updateModules(0);
    this.updateNames(0);
    this.renderer.shadowMap.needsUpdate = true;
    this.draw();
  }

  /** Where the shadows were last drawn from, and how many frames ago. */
  private readonly shadowEye = new Vector3();
  private shadowAge = 0;

  private updateNearPlane(): void {
    const cam = this.camera;
    const near = nearPlane(cam.position.y - terrainHeight(cam.position.x, cam.position.z));
    if (Math.abs(near - cam.near) > 0.02) {
      cam.near = near;
      cam.updateProjectionMatrix();
    }
  }

  private fillCtx(dt: number): FrameContext {
    const c = this.ctx;
    c.dt = dt;
    c.time = this.time;
    c.reducedMotion = this.reducedMotion;
    c.quality = this.quality;
    c.lightFigure = this.settings.lightStyle === 'figure';
    c.laterBuildings = this.settings.laterBuildings;
    return c;
  }

  private updateModules(dt: number): void {
    const m = this.m;
    if (!m) return;
    const ctx = this.fillCtx(dt);
    m.atmosphere.update(ctx);
    m.terrain.update(ctx);
    m.sea.update(ctx);
    m.makkah.update(ctx);
    m.jerusalem.update(ctx);
    m.towns.update(ctx);
    m.vegetation.update(ctx);
    m.light.update(ctx);
  }

  /** At the end of a guided chapter: wait for the visitor, or continue automatically. */
  private handleChapterEnd(dt: number): void {
    const tl = this.timeline;
    if (this.mode !== 'guided' || !tl.ended || this.transitioning) {
      this.holdAfterEnd = 0;
      return;
    }
    if (!tl.playing && this.waitingAtEnd) return;
    if (!tl.playing) return;
    this.holdAfterEnd += dt;
    if (this.holdAfterEnd < 1.2) return;
    this.holdAfterEnd = 0;
    if (this.settings.continueMode === 'auto') {
      if (tl.isLast) this.complete();
      else this.goToChapter(tl.index + 1);
      return;
    }
    // Wait: the transport shows "Continue".
    tl.playing = false;
    this.waitingAtEnd = true;
    this.ui.setGuidedState(false, 1, true);
    this.toast(strings().ui.app.toasts.chapterEnded);
  }

  /**
   * What the visitor points at, with the mouse, or with the middle of the view when it is captured and on
   * touch screens: a name first, then whatever stands there.
   */
  private pointedAt(): PlaceRef | null {
    const { player } = this;
    if (!player) return null;
    const middle = player.controls.device.isTouch || player.controls.pointerLocked;
    const at = middle ? { x: 0, y: 0 } : player.pointer;
    if (!at) return null;
    const named = this.names?.nearest(at.x, at.y, middle ? 46 : 12);
    if (named) return named.ref;
    const id = this.interactions?.focusAt(at.x, at.y, this.ctx)?.id;
    // Among the houses of a town, the town itself is what one would ask about.
    if (!id || id === 'night-sky' || id === 'desert') {
      const { x, z } = this.camera.position;
      const here = TOWN_SITES.find((t) => Math.hypot(x - t.x, z - t.z) < t.r * 1.4);
      if (here) return { of: 'way', id: here.id };
    }
    return id ? { of: 'object', id } : null;
  }

  private goToPlace(ref: PlaceRef): void {
    const place = [...this.town, ...this.way].find((p) => p.ref.of === ref.of && p.ref.id === ref.id);
    const spot = place && this.walk && viewpoint(place, this.walk);
    if (!spot) return;
    const want = ref.of === 'makkah' ? 'makkah' : 'journey';
    const index = this.timeline.chapter.place === want ? this.timeline.index : CHAPTERS.findIndex((c) => c.place === want);
    if (this.mode === 'intro') void this.unlockAudio();
    this.resumeExperience();
    this.fadeTransition(() => {
      if (index !== this.timeline.index || this.mode === 'intro') this.timeline.goTo(index, 'snap');
      this.snapWorld();
      this.enterFree(spot);
    });
  }

  private updateNames(dt: number): void {
    if (!this.names) return;
    const ch = this.timeline.chapter;
    const free = this.mode === 'free';
    let places: NamedPlace[] | null = null;
    if (this.settings.names && !this.transitioning && (free || this.mode === 'guided')) {
      if (ch.id === 'journey') places = this.way;
      else if (ch.place === 'makkah' && free) places = this.town;
      else if (ch.id === 'makkah') places = this.town.filter((p) => p.kind === 'mountain');
    }
    const small = this.camera.aspect < 1 || window.innerWidth < 760;
    this.names.update(dt, places && { camera: this.camera, places, most: small ? 6 : free && ch.place === 'makkah' ? 14 : 9, top: 76, bottom: free ? 110 : small ? 250 : 190 });
  }

  private updateInteractionUI(dt: number): void {
    const inter = this.interactions;
    if (!inter) return;
    const showMarkers = this.settings.hotspots && (this.mode === 'free' || (this.mode === 'guided' && !this.timeline.playing));
    inter.update(this.ctx, showMarkers, this.timeline.chapter.focus);

    this.focusTimer -= dt;
    if (this.focusTimer <= 0) {
      this.focusTimer = 0.15;
      const ref = this.mode === 'free' && !this.panelOpen && !this.paused ? this.pointedAt() : null;
      this.player?.controls.setPickable(ref !== null);
      if (ref?.id !== this.focus?.id) {
        this.focus = ref;
        this.ui.setFocus(ref);
      }
    }

    const cue = this.mode === 'guided' ? this.timeline.activeCue : null;
    const cueKey = cue ? `${this.timeline.index}:${cue.key}:${this.settings.arabicCaptions}` : '';
    if (cueKey !== this.lastCueKey) {
      this.lastCueKey = cueKey;
      this.ui.setCaption(cue ? this.captionFor(cue) : null);
    }
    this.uiTimer -= dt;
    if (this.uiTimer <= 0) {
      this.uiTimer = 0.25;
      if (this.mode === 'guided') this.ui.setGuidedState(this.timeline.playing, this.timeline.progress, this.waitingAtEnd);
      else if (this.mode === 'free') this.ui.setFreeProgress(this.timeline.progress);
    }
  }

  private captionFor(cue: NarrationCue): CaptionData {
    const ch = strings().content.chapters[this.timeline.chapter.id];
    return { kind: cue.kind, text: ch.cues[cue.key] ?? '', refs: cue.refs, sources: cue.sources ?? [], ar: cue.ar };
  }

  // ---------------------------------------------------------------------------
  // Modes and navigation
  // ---------------------------------------------------------------------------

  private enterIntro(): void {
    this.mode = 'intro';
    this.timeline.mode = 'guided';
    this.timeline.playing = false;
    this.waitingAtEnd = false;
    this.timeline.goTo(0, 'snap');
    // A calm starting picture: the light already standing in al-Hijr.
    this.timeline.time = this.timeline.chapter.duration;
    this.timeline.update(0);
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
      this.fadeTransition(() => {
        this.timeline.goTo(0, 'snap');
        this.snapWorld();
        this.setGuided(0, true);
      });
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

  private snapWorld(): void {
    copyEnv(this.env, this.timeline.env);
    this.director.snapLight(this.lightSolver.update(this.env));
  }

  /** Enter guided mode, playing chapter `index` from its start. */
  private setGuided(index: number, snapCamera = false): void {
    this.mode = 'guided';
    this.timeline.mode = 'guided';
    this.waitingAtEnd = false;
    this.timeline.goTo(index, snapCamera ? 'snap' : 'smooth', 0);
    this.timeline.playing = true;
    this.director.setKeys(this.timeline.chapter.camera, this.timeline.chapter.duration);
    this.director.blendFromCurrent(snapCamera ? 0 : this.reducedMotion ? 1.2 : 2.5);
    this.ui.setMode('guided');
    this.ui.setChapter(this.timeline.index);
    this.ui.showTitle(this.timeline.index);
    this.ui.setGuidedState(true, 0, false);
    this.refreshControls();
  }

  /** Enter free exploration at the current chapter: at the chapter's spawn point (true), where the camera is (false), or at a given place. */
  private enterFree(spawn: boolean | SpawnPoint): void {
    const player = this.player;
    if (!player) return;
    this.mode = 'free';
    this.timeline.mode = 'free';
    this.timeline.playing = true;
    this.waitingAtEnd = false;
    this.ui.setCaption(null);
    this.lastCueKey = '';
    let placed = false;
    if (!spawn) {
      const dir = this.camera.getWorldDirection(this.tmpV);
      placed = player.placeAt(this.camera.position, Math.atan2(-dir.x, -dir.z), 0);
    }
    if (!placed) player.spawn(typeof spawn === 'object' ? spawn : this.timeline.chapter.spawn);
    this.ui.setMode('free');
    this.ui.setChapter(this.timeline.index);
    this.refreshControls();
  }

  private goToChapter(index: number): void {
    const tl = this.timeline;
    if (index < 0 || index >= tl.count) return;
    const target = CHAPTERS[index];
    // The next chapter is reached in one movement where the way there is short and open.
    const adjacentForward = index === tl.index + 1 && !target.cut && this.director.open(this.camera.position, this.scout.at(index, 0));
    this.waitingAtEnd = false;
    if (this.mode === 'guided') {
      if (adjacentForward && !this.transitioning) {
        tl.goTo(index, 'smooth');
        tl.playing = true;
        this.director.setKeys(target.camera, target.duration);
        this.director.blendFromCurrent(this.reducedMotion ? 1 : 2);
        this.ui.setChapter(index);
        this.ui.showTitle(index);
        this.ui.setGuidedState(true, 0, false);
      } else {
        this.fadeTransition(() => {
          tl.playing = true;
          this.jump(index, 0);
        }, target.cut && index === tl.index + 1 ? 900 : undefined);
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
      if (this.mode === 'intro') void this.unlockAudio();
      this.fadeTransition(() => {
        tl.goTo(index, 'snap');
        this.snapWorld();
        this.setGuided(index, true);
      });
    }
  }

  /** Cut to a moment of the guided journey (behind a fade). */
  private jump(index: number, time: number): void {
    const tl = this.timeline;
    const changed = index !== tl.index;
    tl.goTo(index, 'snap', time);
    this.snapWorld();
    this.director.setKeys(tl.chapter.camera, tl.chapter.duration);
    this.director.cut();
    this.ui.setChapter(index);
    if (time < 2 && (changed || time === 0)) this.ui.showTitle(index);
    else this.ui.hideTitle();
    this.ui.setGuidedState(tl.playing, tl.progress, false);
  }

  private seek(index: number, progress: number): void {
    const tl = this.timeline;
    if (this.mode !== 'guided' || this.transitioning || index < 0 || index >= tl.count) return;
    const chapter = CHAPTERS[index];
    const u = clamp01(progress);
    const time = u * chapter.duration;
    const [from, to] = [Math.min(u, tl.progress), Math.max(u, tl.progress)];
    const sameShot = index === tl.index && !chapter.camera.some((k) => k.cut && k.t > from && k.t <= to);
    if (this.waitingAtEnd) tl.playing = true;
    this.waitingAtEnd = false;
    if (sameShot && Math.abs(time - tl.time) < 12 && this.director.open(this.camera.position, this.scout.at(index, u))) {
      // A short step: glide there.
      tl.goTo(index, 'smooth', time, 0.8);
      this.director.blendFromCurrent(0.8);
    } else {
      this.fadeTransition(() => this.jump(index, time));
    }
    this.ui.setGuidedState(tl.playing, tl.progress, false);
  }

  private complete(): void {
    this.mode = 'complete';
    this.timeline.playing = false;
    this.waitingAtEnd = false;
    this.ui.setCaption(null);
    this.lastCueKey = '';
    this.ui.setMode('complete');
    this.refreshControls();
    this.ui.showCompletion();
  }

  /** Fade to black, run `mid`, fade back in. Short for reduced motion. */
  private fadeTransition(mid: () => void, halfMs?: number): void {
    if (this.transitioning) return;
    this.transitioning = true;
    const half = this.reducedMotion ? 150 : (halfMs ?? 500);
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
      if (this.resumeAfterPanel && this.mode === 'guided' && !this.waitingAtEnd) this.timeline.playing = true;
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
    // The first touch only brings the controls back.
    if (this.touch && this.ui.justWoke) return;
    if (this.panelOpen || this.paused || !this.interactions) return;
    if (this.mode !== 'guided' && this.mode !== 'free') return;
    const id = this.interactions.pickAt(ndcX, ndcY, this.ctx);
    if (id) this.ui.openInfo(id);
  }

  private inspectFocused(): void {
    if (this.panelOpen || this.paused || !this.interactions) return;
    const ref = this.pointedAt();
    if (ref) {
      this.ui.openPlace(ref);
    }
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
    if (!this.settings.soundEnabled) return;
    const ok = await this.audio.unlock();
    if (!ok && this.settings.soundEnabled && this.audio.state === 'locked') {
      const retry = () => {
        void this.audio.unlock();
      };
      this.listeners.add(window, 'pointerdown', retry, { once: true });
      this.listeners.add(window, 'keydown', retry, { once: true });
    }
  }

  private toggleSound(): void {
    this.settings.soundEnabled = !this.settings.soundEnabled;
    this.ui.setSettings(this.settings);
    this.applySettings(['soundEnabled']);
    const t = strings().ui.app.toasts;
    this.toast(this.settings.soundEnabled ? t.soundOn : t.soundOff, true);
  }

  private applySettings(changed: ReadonlyArray<keyof Settings>): void {
    saveSettings(this.settings);
    if (changed.includes('soundEnabled') || changed.includes('volume')) {
      this.audio.setVolume(this.settings.volume);
      this.audio.setEnabled(this.settings.soundEnabled);
      if (this.settings.soundEnabled) void this.audio.unlock();
      this.ui.setSound(this.settings.soundEnabled);
    }
    if (changed.includes('reducedMotion')) this.reducedMotion = resolveReducedMotion(this.settings);
    if (changed.includes('pace')) this.timeline.pace = this.settings.pace;
    if (changed.includes('arabicCaptions')) this.lastCueKey = '';
    if (changed.includes('quality')) {
      const level = this.settings.quality === 'auto' ? detectAutoQuality(null) : this.settings.quality;
      this.applyQuality(qualityProfile(level));
    }
  }

  private applyQuality(q: QualityProfile): void {
    const renderer = this.renderer;
    const m = this.m;
    if (!renderer || !m || q === this.quality) return;
    const structural = q.patchCell !== this.quality.patchCell || q.corridorCell !== this.quality.corridorCell || q.density !== this.quality.density;
    const shadowsChanged = q.shadows !== this.quality.shadows;
    this.quality = q;
    this.ctx.quality = q;
    this.dynRes?.setProfile(q);
    renderer.shadowMap.enabled = q.shadows;
    renderer.shadowMap.needsUpdate = true;
    this.post?.dispose();
    this.post = q.post && PostFX.supported(renderer) ? new PostFX(renderer, q) : null;
    if (shadowsChanged) {
      m.atmosphere.moonLight.castShadow = q.shadows;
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
        if (this.mode === 'guided' || this.mode === 'complete') this.replayChapter();
        else if (this.mode === 'free') this.goToChapter(this.timeline.index);
      },
      restartExperience: () => {
        this.resumeExperience();
        this.fadeTransition(() => {
          this.timeline.goTo(0, 'snap');
          this.snapWorld();
          if (this.mode === 'free') {
            this.player?.spawn(this.timeline.chapter.spawn);
            this.ui.setChapter(0);
          } else this.setGuided(0, true);
        });
      },
      goToPlace: (ref) => this.goToPlace(ref),
      toIntro: () => {
        this.resumeExperience();
        this.fadeTransition(() => this.enterIntro());
      },
      selectChapter: (i) => {
        this.resumeExperience();
        this.goToChapter(i);
      },
      seek: (i, u) => this.seek(i, u),
      seekBy: (sec) => this.seek(this.timeline.index, (this.timeline.time + sec) / this.timeline.chapter.duration),
      togglePlay: () => {
        if (this.mode !== 'guided') return;
        if (this.waitingAtEnd || this.timeline.ended) {
          if (this.timeline.isLast) this.complete();
          else this.goToChapter(this.timeline.index + 1);
          return;
        }
        this.timeline.playing = !this.timeline.playing;
        this.ui.setGuidedState(this.timeline.playing, this.timeline.progress, false);
      },
      next: () => {
        if (this.mode === 'guided' && this.timeline.isLast) this.complete();
        else this.goToChapter(this.timeline.index + 1);
      },
      prev: () => this.goToChapter(this.timeline.index - 1),
      replay: () => this.replayChapter(),
      exploreHere: () => {
        this.resumeExperience();
        this.enterFree(false);
      },
      watchGuided: () => {
        this.resumeExperience();
        this.replayChapter();
      },
      exitToSite: () => this.exitToSite(),
      settingsChanged: (s, changed) => {
        Object.assign(this.settings, s);
        this.applySettings(changed);
      },
      panelChanged: (open) => this.onPanelChanged(open),
      inspect: () => {
        if (this.focus) this.ui.openPlace(this.focus);
      },
      toggleSound: () => this.toggleSound(),
    };
  }

  private replayChapter(): void {
    this.fadeTransition(() => {
      const i = this.timeline.index;
      this.timeline.goTo(i, 'snap');
      this.snapWorld();
      this.setGuided(i, true);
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
    attractPlace(time, this.reducedMotion, this.camera.position);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(0, 22, 0);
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
      for (const mod of [m.terrain, m.sea, m.makkah, m.jerusalem, m.towns, m.vegetation, m.light, m.atmosphere]) {
        try {
          mod.dispose();
        } catch (err) {
          console.warn('[night-journey] dispose failed', err);
        }
      }
    }
    this.proxyGeo.dispose();
    this.proxyMat.dispose();
    this.post?.dispose();
    this.uniforms.uLampTex.value?.dispose();
    if (this.textures) for (const t of Object.values(this.textures) as Array<{ dispose(): void }>) t.dispose();
    this.scene.clear();
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.renderer = null;
    this.ui.dispose();
  }

  /** Debug handle for development builds (and ?debug). */
  debug(): Record<string, unknown> {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const app = this;
    return {
      timeline: this.timeline,
      camera: this.camera,
      scene: this.scene,
      env: this.env,
      light: this.lightSolver.pose,
      path: JOURNEY,
      ground: terrainHeight,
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
      goToPlace: (ref: PlaceRef) => this.goToPlace(ref),
      ui: this.ui,
      start: (mode: 'guided' | 'free') => this.start(mode),
      setMode: (mode: AppMode) => this.ui.setMode(mode),
      view: (pos: [number, number, number] | null, look?: [number, number, number]) => {
        this.debugView = pos && look ? { pos, look } : null;
      },
      info: (id: ObjectId) => this.ui.openInfo(id),
      /** Run `n` frames synchronously (useful when rAF is throttled). */
      step: (n = 1, dtMs = 16.7) => {
        for (let k = 0; k < n; k++) this.frame(this.lastNow + dtMs);
      },
      /** Freeze the story at chapter i, normalised time u, seen by the guided camera (for screenshots). */
      freeze: (i: number, u: number, frames = 90) => {
        this.ui.closePanels();
        this.paused = false;
        this.mode = 'guided';
        this.timeline.mode = 'guided';
        this.waitingAtEnd = false;
        this.debugView = null;
        this.ui.setMode('guided');
        this.refreshControls();
        this.ui.setChapter(i);
        this.timeline.goTo(i, 'snap', Math.max(0, u * CHAPTERS[i].duration - frames / 60));
        this.timeline.playing = true;
        this.snapWorld();
        this.director.setKeys(CHAPTERS[i].camera, CHAPTERS[i].duration);
        this.director.blendFromCurrent(0);
        const pace = this.timeline.pace;
        this.timeline.pace = 1;
        for (let k = 0; k < frames; k++) this.frame(this.lastNow + 16.7);
        this.timeline.pace = pace;
        this.timeline.playing = false;
        return { chapter: i, time: this.timeline.time, camera: this.camera.position.toArray().map((v) => +v.toFixed(1)) };
      },
      stats: () => {
        const r = app.renderer;
        return r ? { calls: r.info.render.calls, triangles: r.info.render.triangles, geometries: r.info.memory.geometries, textures: r.info.memory.textures } : null;
      },
      format,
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

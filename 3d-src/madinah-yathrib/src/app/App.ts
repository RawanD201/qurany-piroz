/**
 * Application orchestrator: owns the renderer, scene, clock, controls, sound and
 * interface, runs the frame loop, and takes the visitor from place to place and
 * from hour to hour. There is no story here: one walks or flies as one likes.
 */
import { ACESFilmicToneMapping, Mesh, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, Scene, Vector3, WebGLRenderer, type Material } from 'three';
import type { FrameContext, QualityProfile, WalkWorld } from '../core/types';
import { createSharedUniforms, type SharedUniforms } from '../core/uniforms';
import { DynamicResolution, QUALITY_PRESETS, detectAutoQuality, isTouchDevice, qualityProfile } from '../core/quality';
import { loadSettings, resolveReducedMotion, saveSettings, type Settings } from '../core/settings';
import { ListenerBag } from '../core/events';
import { clamp } from '../core/math';
import { resolveLanguage, setLocale, strings } from '../i18n';
import { Clock } from '../sky/Clock';
import { createSkyState, skyAt } from '../sky/SkyState';
import { terrainHeight } from '../world/terrainHeight';
import { bridgeFloor } from '../world/town/things';
import { Terrain } from '../world/Terrain';
import { laneEdge } from '../world/cover';
import { oasis } from '../world/map/plan';
import { Yathrib } from '../world/Yathrib';
import { Vegetation } from '../world/Vegetation';
import { Solids } from '../world/solids';
import { airView, startPoint, viewpoint } from '../world/viewpoints';
import { createWalkWorld, floorHeight } from '../world/walkWorld';
import { namedPlaces, reachable, type NamedPlace, type PlaceId } from '../world/places';
import { Birds } from '../life/Birds';
import { Townsfolk } from '../life/Townsfolk';
import { Atmosphere } from '../env/Atmosphere';
import { chooseEra, resolveEra, setEra, takeBack, type Back, type Era } from '../core/era';
import { createDetailTextures, type DetailTextures } from '../gfx/detailTextures';
import { connectFog } from '../gfx/fog';
import { PostFX } from '../gfx/PostFX';
import { AudioEngine } from '../audio/AudioEngine';
import { PlayerController, type AirView, type Travel } from '../controls/PlayerController';
import { Names } from '../ui/Names';
import { UI, type UIHandlers } from '../ui/UI';

type Mode = 'loading' | 'intro' | 'explore';

interface Modules {
  terrain: Terrain;
  yathrib: Yathrib;
  vegetation: Vegetation;
  folk: Townsfolk;
  birds: Birds;
  atmosphere: Atmosphere;
}

/** Above the southern gardens, looking north over the quarters to Uhud. */
const START_AIR: AirView = { x: -170, y: 172, z: 560, yaw: -0.26, pitch: -0.3 };

/** Yield to the browser so the loading screen can paint (falls back to a timeout in background tabs). */
const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    let done = false;
    const finish = (): void => {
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
  private readonly camera = new PerspectiveCamera(55, 1, 0.3, 20000);
  private readonly uniforms: SharedUniforms = createSharedUniforms();
  private quality: QualityProfile = QUALITY_PRESETS.medium;
  private dynRes: DynamicResolution | null = null;
  private post: PostFX | null = null;
  private textures: DetailTextures | null = null;
  private m: Modules | null = null;
  private readonly clock = new Clock();
  private readonly sky = createSkyState();
  private player: PlayerController | null = null;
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
  private panelOpen = false;
  private transitioning = false;
  private focus: PlaceId | null = null;
  private names: Names | null = null;
  private walk: WalkWorld | null = null;
  private places: NamedPlace[] = [];
  private uiTimer = 0;
  private lastToast = 0;
  /** Where the shadows were last drawn from, how many frames ago, and for which hour. */
  private readonly shadowEye = new Vector3();
  private shadowAge = 0;
  private shadowMs = 0;
  /** Development aid: a fixed camera set from the debug handle. */
  private debugView: { pos: [number, number, number]; look: [number, number, number]; fov?: number } | null = null;

  private readonly ctx: FrameContext;
  private readonly tmpV = new Vector3();

  constructor(private readonly root: HTMLElement, private readonly opts: AppOptions) {
    setEra(resolveEra());
    setLocale(resolveLanguage());
    this.reducedMotion = resolveReducedMotion(this.settings);
    const div = (cls: string): HTMLDivElement => {
      const el = document.createElement('div');
      el.className = cls;
      return el;
    };
    this.canvasHost = div('mk-canvas-host');
    this.touchRoot = div('mk-touch-root');
    this.fadeEl = div('mk-fade');
    this.fadeEl.setAttribute('aria-hidden', 'true');
    this.root.append(this.canvasHost, this.touchRoot, this.fadeEl);
    this.ui = new UI(this.root, this.createHandlers(), this.settings, { mainSiteUrl: opts.mainSiteUrl, touch: this.touch });
    this.ui.setSound(this.settings.soundEnabled);
    skyAt(this.clock.ms, this.sky);
    this.ctx = { dt: 0, time: 0, sky: this.sky, camera: this.camera, quality: this.quality, reducedMotion: this.reducedMotion };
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
      console.error('[madinah] Failed to start', err);
      this.ui.showFallback('error', err instanceof Error ? err.message : String(err));
      this.dispose();
      return;
    }
    if (this.disposed) return;
    this.attachGlobalListeners();
    this.ui.setLoading(1, s.ready);
    const back = takeBack();
    if (back) this.goOn(back);
    else this.enterIntro();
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
    const q = (this.quality = this.ctx.quality = qualityProfile(level));

    const renderer = new WebGLRenderer({ antialias: q.antialias, powerPreference: 'high-performance', alpha: false, stencil: false });
    this.renderer = renderer;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.shadowMap.enabled = q.shadows;
    renderer.shadowMap.type = PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.domElement.className = 'mk-canvas';
    renderer.domElement.setAttribute('aria-label', strings().ui.app.title);
    this.canvasHost.appendChild(renderer.domElement);
    this.dynRes = new DynamicResolution(renderer, q);
    this.camera.far = q.drawDistance;
    this.resize();

    const u = this.uniforms;
    const textures = (this.textures = createDetailTextures(q.level === 'low' ? 256 : 512));
    for (const t of [textures.noise, textures.ground, textures.rock]) t.anisotropy = Math.min(q.level === 'low' ? 2 : 8, renderer.capabilities.getMaxAnisotropy());
    u.uNoiseTex.value = textures.noise;
    u.uGroundTex.value = textures.ground;
    u.uRockTex.value = textures.rock;
    if (q.post && PostFX.supported(renderer)) this.post = new PostFX(renderer, q);

    await step(0.08, s.terrain);
    // Ways and gardens are drawn into the ground, so they are laid out first.
    const plan = oasis();
    const terrain = new Terrain({ quality: q, uniforms: u });
    this.scene.add(terrain.object);

    await step(0.36, s.town);
    const yathrib = new Yathrib({ quality: q, uniforms: u });
    this.scene.add(yathrib.object);

    await step(0.58, s.plants);
    const vegetation = new Vegetation({ quality: q, uniforms: u, plan, wells: yathrib.things.wells, taken: yathrib.obstacles, surface: (x, z) => terrain.surface(x, z) });
    this.scene.add(vegetation.object);

    await step(0.68, s.people);
    const solids = new Solids(floorHeight, [...yathrib.obstacles, ...vegetation.obstacles]);
    const folk = new Townsfolk({ uniforms: u, quality: q, plan, things: yathrib.things, solids, loose: vegetation.loose, ground: (x, z) => Math.max(terrain.surface(x, z), bridgeFloor(x, z)) });
    const birds = new Birds(q.birds, u);
    folk.object.visible = this.settings.people;
    this.scene.add(folk.object, birds.mesh);
    // Jars, benches and porches are set up once one comes near, but not on a lane nor where somebody stands.
    yathrib.town.room = (x, z, r) => laneEdge(x, z) > 0.1 && !solids.hit(x, z, r) && folk.leaves(x, z, r);
    yathrib.town.onBuilt = (list) => solids.add(list);

    await step(0.8, s.sky);
    const atmosphere = new Atmosphere({ scene: this.scene, quality: q, uniforms: u });
    this.scene.add(atmosphere.object);
    this.m = { terrain, yathrib, vegetation, folk, birds, atmosphere };

    const walk = (this.walk = createWalkWorld(solids, vegetation.loose));
    const player = (this.player = new PlayerController({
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
      texts: strings().ui.hud,
      crowd: (x, z, r) => (this.settings.people ? folk.traffic.against(x, z, r) : 0),
      jump: (mid) => this.fadeTransition(() => {
        mid();
        this.arrive(player.view.x, player.view.z);
      }),
    }));
    player.onInspect = () => this.inspectFocused();
    player.onTap = (x, y) => this.tap(x, y);
    player.onGoTo = (to) => this.flyThere(to);
    player.onBlocked = () => this.toast(strings().ui.app.toasts[player.travel === 'fly' ? 'edgeAir' : 'edge']);
    this.places = namedPlaces(plan, yathrib.things);
    this.names = new Names(
      (p) => this.ui.placeName(p.id),
      (p) => this.ui.openPlace(p.id),
    );
    this.ui.setNames(this.names.layer);
    this.ui.setPlaces(this.places);

    await step(0.9, s.shaders);
    skyAt(this.clock.ms, this.sky);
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
    const { renderer, m } = this;
    if (!renderer || !m) return;
    const frameMs = now - this.lastNow;
    this.lastNow = now;
    // Before anything is drawn: changing the resolution wipes the picture.
    this.dynRes?.update(frameMs);
    const dt = Math.min(Math.max(frameMs / 1000, 0), 0.1);
    this.time += dt;
    this.clock.update(dt);
    skyAt(this.clock.ms, this.sky);

    if (this.debugView) {
      this.camera.position.fromArray(this.debugView.pos);
      this.camera.lookAt(...this.debugView.look);
      const fov = this.debugView.fov ?? 60;
      if (this.camera.fov !== fov) {
        this.camera.fov = fov;
        this.camera.updateProjectionMatrix();
      }
    } else if (this.mode === 'explore') this.player?.update(this.fillCtx(dt));
    else this.placeAttractCamera(this.time);
    this.updateNearPlane();
    this.uniforms.uTime.value = this.time;
    this.updateModules(dt);
    this.audio.update(this.ctx);
    this.updateHud(dt);
    this.draw();
  }

  private draw(): void {
    const { renderer, m } = this;
    if (!renderer || !m) return;
    // High in the air the shadows are far below, and with the hour they creep: every third frame will do.
    const eye = this.camera.position;
    const height = eye.y - terrainHeight(eye.x, eye.z);
    if (height < 45 || eye.distanceTo(this.shadowEye) > 60 || ++this.shadowAge >= 3 || Math.abs(this.clock.ms - this.shadowMs) > 120000) {
      renderer.shadowMap.needsUpdate = true;
      this.shadowEye.copy(eye);
      this.shadowAge = 0;
      this.shadowMs = this.clock.ms;
    }
    const U = this.uniforms;
    const { exposure } = m.atmosphere;
    renderer.toneMappingExposure = exposure;
    if (this.post && !this.dynRes?.exhausted) this.post.render(this.scene, this.camera, { exposure, cool: U.uNight.value, veil: U.uNight.value, sunDir: U.uKeyDir.value, sunColor: U.uKeyColor.value });
    else renderer.render(this.scene, this.camera);
  }

  /** Draws the picture as it stands: a new size or resolution has wiped it, and while paused no frame follows. */
  private redraw(): void {
    if (!this.renderer || !this.m || this.mode === 'loading' || this.disposed) return;
    this.updateNearPlane();
    this.updateModules(0);
    this.updateHud(0);
    this.renderer.shadowMap.needsUpdate = true;
    this.draw();
  }

  /** A small near plane on the ground, a larger one high in the air (depth precision). */
  private updateNearPlane(): void {
    const cam = this.camera;
    const { x, y, z } = cam.position;
    const h = y - terrainHeight(x, z);
    // Closer still beside a wall, or one would look through it.
    const near = h < 90 && this.walk?.blockedAt(x, y, z, 2.2) ? 0.1 : clamp(h * 0.012, 0.2, 3);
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
    return c;
  }

  private updateModules(dt: number): void {
    const { m } = this;
    if (!m) return;
    const ctx = this.fillCtx(dt);
    m.atmosphere.update(ctx);
    m.terrain.update(ctx);
    m.yathrib.update(ctx);
    m.vegetation.update(ctx);
    if (this.settings.people) m.folk.update(ctx);
    m.birds.update(ctx);
  }

  private updateHud(dt: number): void {
    const on = this.mode === 'explore' && !this.transitioning;
    const small = this.camera.aspect < 1 || window.innerWidth < 760;
    this.names?.update(dt, on && this.settings.names ? { camera: this.camera, places: this.places, most: small ? 6 : 14, top: small ? 196 : 88, bottom: small ? 210 : window.innerHeight < 500 ? 84 : 156 } : null);
    this.uiTimer -= dt;
    if (this.uiTimer > 0) return;
    this.uiTimer = this.clock.turning || this.clock.running ? 0.06 : 0.25;
    this.ui.setSky(this.sky, this.clock);
    if (this.mode !== 'explore') return;
    const v = this.player?.view;
    if (v) this.ui.setPosition(v.x, v.z, v.yaw);
    const near = !this.panelOpen && !this.paused ? (this.pointedAt()?.id ?? null) : null;
    this.player?.controls.setPickable(near !== null);
    if (near !== this.focus) {
      this.focus = near;
      this.ui.setFocus(near);
    }
  }

  // ---------------------------------------------------------------------------
  // Going about
  // ---------------------------------------------------------------------------

  private enterIntro(): void {
    this.mode = 'intro';
    this.ui.setMode('intro');
    this.refreshControls();
  }

  private start(way: Travel): void {
    void this.unlockAudio();
    this.fadeTransition(() => this.enterExplore(() => (way === 'walk' ? this.player?.spawn(startPoint()) : this.player?.hover(START_AIR))));
  }

  /** The time was changed: one goes on where one was. */
  private goOn(b: Back): void {
    const { player } = this;
    if (!player) return;
    if (b.clock === 'hour') this.clock.set('hour', b.hour, true);
    else this.clock.set(b.clock, undefined, true);
    void this.unlockAudio();
    this.enterExplore(() => (b.travel === 'walk' ? player.spawn(b) : player.hover(b)));
  }

  private otherEra(e: Era): void {
    const { player, clock } = this;
    const v = player?.view;
    const back = this.mode === 'explore' && player && v ? { ...v, travel: player.travel, clock: clock.mode, hour: this.sky.hour } : null;
    this.fadeEl.classList.add('is-on');
    chooseEra(e, back);
  }

  private enterExplore(place: () => void): void {
    const { player } = this;
    if (!player) return;
    this.mode = 'explore';
    place();
    this.arrive(player.view.x, player.view.z);
    this.ui.setMode('explore');
    this.ui.setTravel(player.travel);
    this.refreshControls();
  }

  /** After a jump, the ground and the houses around are built before anyone sees them. */
  private arrive(x: number, z: number): void {
    this.m?.terrain.lay(x, z, 200, 60);
    this.m?.yathrib.settle(x, z);
  }

  private setTravel(way: Travel): void {
    const { player } = this;
    if (!player || player.flying || player.travel === way) return;
    if (way === 'fly') player.takeOff();
    else player.land();
    this.ui.setTravel(way);
    this.refreshControls();
  }

  private goTo(id: PlaceId, way: Travel): void {
    const { player, walk } = this;
    const place = this.places.find((p) => p.id === id);
    if (!place || !player || !walk) return;
    this.resumeExperience();
    if (this.mode === 'intro') void this.unlockAudio();
    if (way === 'walk' && reachable(place)) {
      const spot = viewpoint(place, walk, this.m?.folk.standing());
      if (spot) {
        this.fadeTransition(() => this.enterExplore(() => player.spawn(spot)));
        return;
      }
    }
    const to = airView(place, player.view, walk);
    if (this.mode === 'explore' && !this.reducedMotion && Math.hypot(to.x - player.view.x, to.z - player.view.z) < 3200) {
      player.flyTo(to);
      this.ui.setTravel('fly');
      this.refreshControls();
    } else this.fadeTransition(() => this.enterExplore(() => player.hover(to)));
  }

  /** To a point chosen on the map. */
  private goToPoint(x: number, z: number): void {
    const { player } = this;
    if (!player) return;
    this.resumeExperience();
    if (this.mode === 'intro') void this.unlockAudio();
    const v = player.view;
    if (this.mode === 'explore' && player.travel === 'fly') {
      const y = Math.max(terrainHeight(x, z) + 45, Math.min(v.y, terrainHeight(x, z) + 160));
      const to = { x, y, z, yaw: v.yaw, pitch: Math.min(v.pitch, -0.35) };
      this.flyThere(to);
      return;
    }
    this.fadeTransition(() => this.enterExplore(() => player.spawn({ x, z, yaw: v.yaw })));
  }

  /** Turns toward the sun or the moon. */
  private lookAt(body: 'sun' | 'moon'): void {
    const d = body === 'sun' ? this.sky.sunDir : this.sky.moonDir;
    this.player?.face(Math.atan2(-d.x, -d.z), Math.asin(clamp(d.y, -0.25, 1)));
  }

  /** Fade to black, run `mid`, fade back in. Short for reduced motion. */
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
    this.refreshControls();
  }

  /** Tells the controls whether one goes about or has a panel open. */
  private refreshControls(): void {
    const exploring = this.mode === 'explore';
    this.player?.setMode(exploring && !this.paused && !this.panelOpen ? 'explore' : 'off', exploring);
    if (!exploring) this.player?.controls.resetZoom();
  }

  private flyThere(to: AirView): void {
    const { player } = this;
    if (this.reducedMotion) this.fadeTransition(() => player?.hover(to));
    else player?.flyTo(to);
  }

  private inspectFocused(): void {
    if (this.panelOpen || this.paused || this.mode !== 'explore') return;
    const at = this.pointedAt();
    if (at) this.ui.openPlace(at.id);
  }

  /** A click or tap: reads about the place whose name is there. */
  private tap(ndcX: number, ndcY: number): void {
    if (this.panelOpen || this.paused || this.mode !== 'explore') return;
    const at = this.names?.nearest(ndcX, ndcY, this.player?.controls.pointerLocked ? 46 : 12);
    if (at) this.ui.openPlace(at.id);
  }

  /** The name the visitor points at, with the mouse, or with the middle of the view when it is captured and on touch screens. */
  private pointedAt(): NamedPlace | null {
    const { player } = this;
    if (!player) return null;
    const middle = player.controls.device.isTouch || player.controls.pointerLocked;
    const at = middle ? { x: 0, y: 0 } : player.pointer;
    return at ? (this.names?.nearest(at.x, at.y, middle ? 46 : 12) ?? null) : null;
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
      const retry = (): void => void this.audio.unlock();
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
    if (changed.includes('people') && this.m) this.m.folk.object.visible = this.settings.people;
    if (changed.includes('quality')) this.applyQuality(qualityProfile(this.settings.quality === 'auto' ? detectAutoQuality(null) : this.settings.quality));
  }

  private applyQuality(q: QualityProfile): void {
    const { renderer, m } = this;
    if (!renderer || !m || q === this.quality) return;
    const shadowsChanged = q.shadows !== this.quality.shadows;
    this.quality = q;
    this.dynRes?.setProfile(q);
    renderer.shadowMap.enabled = q.shadows;
    renderer.shadowMap.needsUpdate = true;
    this.post?.dispose();
    this.post = q.post && PostFX.supported(renderer) ? new PostFX(renderer, q) : null;
    if (shadowsChanged) {
      m.atmosphere.keyLight.castShadow = q.shadows;
      this.scene.traverse((o) => {
        if (o instanceof Mesh) for (const mat of (Array.isArray(o.material) ? o.material : [o.material]) as Material[]) mat.needsUpdate = true;
      });
    }
    if (!this.running) this.redraw();
    this.toast(strings().ui.app.toasts.qualityReload, true);
  }

  private createHandlers(): UIHandlers {
    return {
      start: (way) => this.start(way),
      pauseChanged: (p) => (p ? this.pauseExperience(false) : this.resumeExperience()),
      goTo: (id, way) => this.goTo(id, way),
      goToPoint: (x, z) => this.goToPoint(x, z),
      setTravel: (way) => this.setTravel(way),
      clock: (mode) => this.clock.set(mode, undefined, this.reducedMotion),
      dragHour: (h) => this.clock.drag(h),
      run: (on) => this.clock.run(on),
      lookAt: (body) => this.lookAt(body),
      toIntro: () => {
        this.resumeExperience();
        this.fadeTransition(() => this.enterIntro());
      },
      exitToSite: () => {
        const url = this.opts.mainSiteUrl;
        this.dispose();
        window.location.assign(url);
      },
      settingsChanged: (s, changed) => {
        Object.assign(this.settings, s);
        this.applySettings(changed);
      },
      panelChanged: (open) => this.onPanelChanged(open),
      inspect: () => {
        if (this.focus) this.ui.openPlace(this.focus);
      },
      toggleSound: () => this.toggleSound(),
      chooseEra: (e) => this.otherEra(e),
    };
  }

  /** A slow round over the middle of the oasis behind the opening screen. */
  private placeAttractCamera(time: number): void {
    const a = 1.25 + time * (this.reducedMotion ? 0.0015 : 0.006);
    const r = 330;
    const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
    this.camera.position.set(x, terrainHeight(x, z) + 62, z);
    // What is worth seeing stands clear of the text.
    const side = this.camera.aspect > 1.1 ? (strings().dir === 'rtl' ? -70 : 70) : 0;
    this.camera.lookAt(this.tmpV.set(Math.sin(a) * side, terrainHeight(0, 0) + 22, -Math.cos(a) * side));
    if (this.camera.fov !== 52) {
      this.camera.fov = 52;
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
        if (this.mode === 'explore') this.pauseExperience(true);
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
      const onChange = (): void => {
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
    const { renderer } = this;
    if (!renderer) return;
    const w = Math.max(1, this.root.clientWidth);
    const h = Math.max(1, this.root.clientHeight);
    renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.redraw();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stopLoop();
    this.listeners.removeAll();
    for (const fn of this.listenersCleanup.splice(0)) fn();
    this.resizeObserver?.disconnect();
    this.player?.dispose();
    this.audio.dispose();
    const { m } = this;
    if (m) {
      for (const mod of [m.terrain, m.yathrib, m.vegetation, m.folk, m.birds, m.atmosphere]) {
        try {
          mod.dispose();
        } catch (err) {
          console.warn('[madinah] dispose failed', err);
        }
      }
    }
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
      camera: this.camera,
      scene: this.scene,
      clock: this.clock,
      sky: this.sky,
      uniforms: this.uniforms,
      settings: this.settings,
      get modules() {
        return app.m;
      },
      get renderer() {
        return app.renderer;
      },
      get player() {
        return app.player;
      },
      get post() {
        return app.post;
      },
      get places() {
        return app.places;
      },
      mode: () => this.mode,
      ground: terrainHeight,
      goTo: (id: PlaceId, way: Travel) => this.goTo(id, way),
      explore: () => this.enterExplore(() => this.player?.spawn(startPoint())),
      hour: (h: number) => this.clock.drag(h),
      at: (ms: number) => {
        this.clock.drag(12);
        this.clock.ms = ms;
      },
      view: (pos: [number, number, number] | null, look?: [number, number, number], fov?: number) => {
        this.debugView = pos && look ? { pos, look, fov } : null;
      },
    };
  }
}

function probeWebGL2(): { ok: boolean; gl: WebGL2RenderingContext | null } {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    return { ok: !!gl, gl };
  } catch {
    return { ok: false, gl: null };
  }
}

function releaseProbe(gl: WebGL2RenderingContext | null): void {
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
}

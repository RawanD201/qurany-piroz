// The explorer itself: creates the renderer and the world, wires input, markers and panels
// together, and runs the frame loop.
//
// This module and everything it imports (three.js included) is downloaded only after the
// loading screen is up, as a separate chunk (see main.ts).
//
// The loop renders on demand: a frame is drawn only when something visible changed (the
// visitor moved or turned, a panel changed what is highlighted, the window resized…). A still
// view costs almost nothing, which saves battery and keeps phones cool.

import { Mesh, MeshBasicMaterial, RingGeometry, type WebGLRenderer } from 'three';
import type { DeviceProfile } from '../boot/support';
import type { LoadingScreen } from '../boot/loading-screen';
import { CAMERA } from '../config';
import { BALCONY, CLOCK_TOWER, PLAYER, SPAWN, worldToKaaba, type Vec2, type Vec3 } from '../data/layout';
import { KAABA_ENTRY, KAABA_EXIT } from '../data/kaaba-interior';
import { DOORWAY, KAABA_LANDING, inDoorSwing, inDoorway, nearStairs, sideOfDoorway } from '../data/kaaba-stairs';
import type { Level } from '../data/levels';
import { PLACE_LOCATIONS } from '../data/place-locations';
import { PLACES, getPlaceContent, type PlaceId } from '../data/places';
import { AdaptiveQuality, QUALITY_PRESETS, TIER_ORDER, resolveTier, type QualitySettings, type QualityTier } from '../engine/quality';
import { CameraRig, createRenderer, renderPixelRatio } from '../engine/renderer';
import { localize, rememberLocale } from '../i18n/locale';
import { t } from '../i18n/strings';
import { MarkerLayer } from '../interaction/markers';
import { Picker } from '../interaction/picking';
import { UmrahJourney } from './journey';
import { JOURNEY_TEXTS, type MiqatId } from '../data/journey';
import { buildMiqatWorld } from '../physics/miqat-colliders';
import { buildBalconyWorld, buildCollisionWorld, buildKaabaInteriorWorld, prayingPeople } from '../physics/build-colliders';
import type { CollisionWorld } from '../physics/collision';
import { NavGrid } from '../physics/navigation';
import { VirtualJoystick } from '../player/joystick';
import { KeyboardInput, isArrowKey, isTextEntry } from '../player/keyboard';
import { LookControls } from '../player/look-controls';
import { Player, type MoveIntent } from '../player/player';
import { loadSettings, saveSettings, type UserSettings } from '../settings';
import { AboutPanel } from '../ui/about-panel';
import { isModalOpen } from '../ui/dialog';
import { el, button } from '../ui/dom';
import { Fade, Toast } from '../ui/feedback';
import { HelpPanel, controlHints } from '../ui/help-panel';
import { Hud } from '../ui/hud';
import { InfoPanel } from '../ui/info-panel';
import { PlacesMenu } from '../ui/places-menu';
import { SettingsPanel } from '../ui/settings-panel';
import { BALCONY_LAYER, buildWorld } from '../world/build-world';
import { GuideOverlays, SAI_LAPS, SAI_LAP_POINTS, saiLaps, saiPace, saiPath, tawafOverview, tawafPath, tawafStart } from '../world/guide-overlays';
import { GuideChooser, GuidePanel } from '../ui/guide';
import type { GuideRoute, RiteStep } from '../data/rites';
import type { TimeOfDay } from '../world/materials';

export interface StartOptions {
  root: HTMLElement;
  loading: LoadingScreen;
  profile: DeviceProfile;
  homeHref: string;
}

/** Thrown when WebGL itself fails, so main.ts can show the right message. */
export class WebGLStartError extends Error {}

const KAABA_VIEW = PLACE_LOCATIONS.kaaba.lookAt;

function isPlaceId(value: string | null): value is PlaceId {
  return value !== null && PLACES.some((p) => p.id === value);
}

export async function startExplorer({ root, loading, profile, homeHref }: StartOptions): Promise<void> {
  let settings: UserSettings = loadSettings();
  let tier: QualityTier = resolveTier(settings.quality, profile);
  // GPUs that cannot hold the larger textures, or that render in software, start low.
  if ((profile.maxTextureSize > 0 && profile.maxTextureSize < 4096) || profile.majorPerformanceCaveat) tier = 'low';
  let quality: QualitySettings = QUALITY_PRESETS[tier];
  const reducedMotion = profile.prefersReducedMotion;
  // ?time=night (or day) opens in that light, e.g. for a shared link; otherwise the last choice.
  const requestedTime = new URLSearchParams(window.location.search).get('time');
  let timeOfDay: TimeOfDay = requestedTime === 'night' || requestedTime === 'day' ? requestedTime : settings.timeOfDay;

  // ---- page structure ------------------------------------------------------------------
  const canvas = el('canvas', { className: 'stage__canvas', attrs: { role: 'img', 'aria-label': t('hud.view3d') } });
  const stage = el('div', { className: 'stage', attrs: { tabindex: '-1' } }, canvas);
  const markerLayer = el('div', { className: 'markers', attrs: { role: 'group', 'aria-label': t('places.heading') } });
  const ui = el('div', { className: 'ui' });
  root.prepend(stage, markerLayer, ui);
  // The app fills the screen and must never scroll. Browsers without `overflow: clip` can still
  // scroll an overflow:hidden box to reveal a focused element; undo that immediately.
  for (const box of [root, ui]) {
    box.addEventListener('scroll', () => {
      if (box.scrollTop !== 0 || box.scrollLeft !== 0) box.scrollTo(0, 0);
    });
  }

  // ---- renderer ------------------------------------------------------------------------
  let renderer: WebGLRenderer;
  try {
    renderer = createRenderer(canvas, quality, profile);
  } catch (error) {
    stage.remove();
    markerLayer.remove();
    ui.remove();
    throw new WebGLStartError(error instanceof Error ? error.message : String(error));
  }

  const rig = new CameraRig();
  const collision = buildCollisionWorld();
  // Levels (data/levels.ts): the clock-tower balcony and the inside of the Kaaba are small worlds
  // of their own.
  const balconyWorld = buildBalconyWorld();
  const kaabaWorld = buildKaabaInteriorWorld();
  /** The miqat of the journey, and the collision worlds of those seen so far (their gates and minarets differ). */
  let miqatPlace: MiqatId = 'dhulHulayfah';
  const miqatWorlds = new Map<MiqatId, CollisionWorld>();
  // The stairs at the Kaaba's door and the door itself (from its panels): the ground's and the
  // room's worlds follow them — the stairs to climb, the doorway to walk through while the stairs
  // stand at the open door. The people praying in the courtyard (Settings) are in the ground's world
  // while they are shown. Each world is built when first needed.
  let stairs = settings.kaabaStairs;
  let doorOpen = settings.kaabaDoorOpen;
  let people = settings.showPeople;
  const groundWorlds = new Map<string, CollisionWorld>([['', collision]]);
  const roomWorlds = new Map<string, CollisionWorld>([['', kaabaWorld]]);
  const player = new Player(levelWorld('ground'), SPAWN);
  player.speedMultiplier = settings.speed;
  let level: Level = 'ground';
  /** Where the visitor stood on the Haram's ground before leaving it, to bring them back there. */
  let beforeLeaving: { x: number; z: number; yaw: number; pitch: number } | null = null;

  // Optional deep links: /haram?place=safa starts at that place with its panel open, and
  // ?view=balcony or ?view=kaaba (inside it) on that level.
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('place');
  const startPlace: PlaceId | null = isPlaceId(requested) ? requested : null;
  const startView = params.get('view');
  const startLevel: Level = startPlace
    ? (PLACE_LOCATIONS[startPlace].level ?? 'ground')
    : startView === 'balcony' || startView === 'kaaba'
      ? startView
      : 'ground';
  if (startPlace && startLevel === 'ground') player.teleport(PLACE_LOCATIONS[startPlace].viewpoint, PLACE_LOCATIONS[startPlace].lookAt);
  else player.teleport(SPAWN, KAABA_VIEW);

  // ---- world ---------------------------------------------------------------------------
  const world = await buildWorld(renderer, quality, timeOfDay, prayingPeople(), (stageName, fraction) => {
    if (stageName === 'textures') loading.set(0.3 + fraction * 0.22, t('loading.textures'));
    else if (stageName === 'environment') loading.set(0.52 + fraction * 0.26, t('loading.environment'));
    else loading.set(0.8, t('loading.lighting'));
  });
  if (world.warnings.length) loading.warn(t('loading.warning', { detail: world.warnings.join(', ') }));
  if (profile.majorPerformanceCaveat) loading.warn(t('error.softwareRendering'));
  world.setKaabaStairs(stairs);
  world.setKaabaDoor(doorOpen, true);
  world.setPeopleShown(people);
  world.setTawafShown(settings.showTawaf);
  const scene = world.scene;
  const camera = rig.camera;

  // ---- sizing --------------------------------------------------------------------------
  let needsRender = true;
  const invalidate = () => {
    needsRender = true;
  };
  let viewWidth = 1;
  let viewHeight = 1;

  const adaptive = new AdaptiveQuality((step) => {
    // A visitor's explicit choice is respected; only "Automatic" adapts.
    if (settings.quality !== 'auto') return false;
    if (step === 'resolution') {
      resize();
      return true;
    }
    const next = TIER_ORDER[TIER_ORDER.indexOf(quality.tier) + 1];
    if (!next) return false;
    applyTier(next);
    toast.show(t('toast.qualityLowered'));
    return true;
  });

  function resize(): void {
    viewWidth = Math.max(1, stage.clientWidth);
    viewHeight = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(renderPixelRatio(quality, adaptive.scale));
    renderer.setSize(viewWidth, viewHeight, false);
    rig.setAspect(viewWidth / viewHeight);
    invalidate();
  }

  function applyTier(next: QualityTier): void {
    quality = QUALITY_PRESETS[next];
    world.setShadows(quality.shadows, quality.shadowMapSize);
    world.environment.setFogDistance(quality.fogFar);
    resize();
    settingsPanel.setEffectiveTier(next);
  }

  resize();
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => resize()).observe(stage);
  window.addEventListener('resize', resize);
  // Older iOS reports the new size a moment after rotating.
  window.addEventListener('orientationchange', () => window.setTimeout(resize, 250));

  // ---- prepare shaders (avoids a stutter on the first frames) -------------------------
  loading.set(0.84, t('loading.compiling'));
  rig.sync(player);
  world.updateForView(camera.position);
  world.animateTawaf(camera, performance.now() / 1000);
  try {
    await renderer.compileAsync(scene, camera);
  } catch {
    // Optional optimisation; shaders will simply compile on first use.
  }
  renderer.render(scene, camera); // also draws the static shadow map once
  loading.set(0.97);

  // ---- interface -----------------------------------------------------------------------
  const toast = new Toast(ui);
  const fade = new Fade(ui);
  const picker = new Picker(camera, world.pickables, world.occluders, world.walkables);

  // Double-click to walk: each ground world's route grid is built the first time it is needed.
  const navGrids = new Map<CollisionWorld, NavGrid>();
  const destinationRing = new Mesh(
    new RingGeometry(0.32, 0.48, 40).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: '#f0cf55', transparent: true, opacity: 0.9, depthWrite: false })
  );
  destinationRing.visible = false;
  destinationRing.renderOrder = 1;
  scene.add(destinationRing);

  /** The way on foot from where the visitor is, on the Haram's ground or at the miqat. */
  function findPath(target: Vec2): Vec2[] | null {
    const ground = levelWorld(level);
    let grid = navGrids.get(ground);
    if (!grid) navGrids.set(ground, (grid = NavGrid.fromWorld(ground)));
    return grid.findPath({ x: player.x, z: player.z }, target);
  }

  function walkTo(x: number, y: number): void {
    if (journey.locked) return;
    if (level === 'balcony') {
      toast.show(t('toast.balconyWalk'));
      return;
    }
    const target = picker.pickGround(x, y, canvas);
    if (!target) return; // a wall, an object or the sky — nothing to walk to
    let route: Vec2[] | null;
    if (level === 'ground' || level === 'miqat') {
      route = findPath(target);
    } else {
      // Inside the Kaaba: straight there, sliding round anything in the way.
      route = levelWorld(level).isFree(target.x, target.z, 0.3) ? [target] : null;
    }
    if (!route) {
      toast.show(t('toast.cantWalk'));
      return;
    }
    const destination = route[route.length - 1];
    if (reducedMotion) {
      // No camera motion: arrive with a short fade, facing the same way.
      void fade.run(() => {
        player.teleport(destination);
        invalidate();
      }, true);
      return;
    }
    player.walkPath(route);
    destinationRing.position.set(destination.x, levelWorld(level).groundHeight(destination.x, destination.z) + 0.03, destination.z);
    destinationRing.visible = true;
    hud.dismissHint();
    invalidate();
  }

  const background = () => [stage, markerLayer, hud.root, infoPanel.element, guidePanel.element, ...journey.elements];

  const markers = new MarkerLayer(markerLayer, PLACES, PLACE_LOCATIONS, levelWorld('ground'), (id, opener) =>
    selectPlace(id, { opener, turn: false })
  );
  markers.setEnabled(settings.showMarkers);
  applySizes(settings);

  const infoPanel: InfoPanel = new InfoPanel(ui, {
    onGoThere: (id) => void travelTo(id),
    onBalcony: () => void goUpToBalcony(),
    onEnterKaaba: () => void enterKaaba(),
    // Each closes the panel, out of the way, so the visitor can watch.
    onToggleStairs: () => {
      infoPanel.close();
      setDoorway(!stairs, !stairs);
    },
    onToggleDoor: () => {
      infoPanel.close();
      setDoorway(stairs, !doorOpen);
    },
    onLookAt: (id) => {
      player.turnTowards(PLACE_LOCATIONS[id].lookAt, reducedMotion ? 0 : CAMERA.turnDuration);
      invalidate();
    },
    onClose: () => {
      markers.setActive(null);
      journey.setCovered(false);
      invalidate();
    },
  });
  infoPanel.setStairs(stairs);
  infoPanel.setDoor(doorOpen);

  // ---- Hajj and Umrah guide ---------------------------------------------------------------
  const overlays = new GuideOverlays();
  scene.add(overlays.group);

  /** Moves to a place's viewpoint (with a fade) unless already close by; then faces it. */
  function moveTo(position: Vec2, lookAt: Vec3, target: Level = 'ground'): void {
    if (level === target && target !== 'balcony' && Math.hypot(player.x - position.x, player.z - position.z) < 4) {
      player.turnTowards(lookAt, reducedMotion ? 0 : CAMERA.turnDuration);
      invalidate();
      return;
    }
    rememberDeparture(target);
    void fade.run(() => {
      placeOnLevel(target, position, lookAt);
      invalidate();
    }, reducedMotion);
  }

  /** The visitor's label and text sizes: markers are scaled; panel text follows --text-scale. */
  function applySizes(next: UserSettings): void {
    markers.setScale(next.labelSize);
    document.documentElement.style.setProperty('--text-scale', String(next.textSize));
    invalidate();
  }

  // ---- levels: the Haram's ground, the balcony, inside the Kaaba ------------------------------
  function levelWorld(which: Level): CollisionWorld {
    if (which === 'balcony') return balconyWorld;
    if (which === 'miqat') {
      let miqat = miqatWorlds.get(miqatPlace);
      if (!miqat) miqatWorlds.set(miqatPlace, (miqat = buildMiqatWorld(miqatPlace)));
      return miqat;
    }
    const exit = stairs && doorOpen;
    if (which === 'kaaba') {
      const key = `${doorOpen ? 'open' : ''}${exit ? 'exit' : ''}`;
      let room = roomWorlds.get(key);
      if (!room) roomWorlds.set(key, (room = buildKaabaInteriorWorld({ doorOpen, exit })));
      return room;
    }
    const key = `${stairs ? 'stairs' : ''}${exit ? 'doorway' : ''}${people ? 'people' : ''}`;
    let ground = groundWorlds.get(key);
    if (!ground) groundWorlds.set(key, (ground = buildCollisionWorld({ kaabaStairs: stairs, kaabaDoorway: exit, people })));
    return ground;
  }

  /** `keepWalking`: the visitor walked through the Kaaba's doorway, and an automatic walk carries on. */
  function setLevel(next: Level, keepWalking = false): void {
    if (next === level) return;
    level = next;
    if (next !== 'miqat') {
      world.showMiqat(null);
      picker.useScene(null);
    }
    useLevelWorld(keepWalking);
    rig.setClip(next === 'balcony' ? CAMERA.balconyFarNear : CAMERA.near, CAMERA.far);
    hud.setLevel(next);
    if (!keepWalking) destinationRing.visible = false;
  }

  /** Puts the visitor and the markers in the current level's world (again, when the stairs come or go). */
  function useLevelWorld(keepWalking = false): void {
    const current = levelWorld(level);
    player.setWorld(current, keepWalking);
    markers.setLevel(level, current);
    world.setInsideKaaba(level === 'kaaba');
  }

  /**
   * With the stairs at the open door, walking through the doorway takes the visitor from the Haram's
   * ground into the room, or back out, just where they are (data/kaaba-stairs.ts).
   */
  function passDoorway(): void {
    if (!stairs || !doorOpen || level === 'balcony' || level === 'miqat') return;
    const side = sideOfDoorway(player.x, player.z, level);
    if (side === level) return;
    // A focused marker is never hidden, and one from the other side would stay in view.
    if (document.activeElement instanceof HTMLElement && markerLayer.contains(document.activeElement)) stage.focus({ preventScroll: true });
    leaveJourneyFor(side);
    setLevel(side, true);
    if (side === 'kaaba') toast.show(t('toast.insideKaaba'), 6500);
    invalidate();
  }

  /**
   * Brings the stairs to the Kaaba's door or takes them away, and opens or closes the door (bringing
   * the stairs opens it, taking them away closes it; the door also opens and closes on its own). A
   * visitor standing where the stairs or the door's leaves come or go, or in a doorway about to be
   * shut, is first moved out of the way, behind a fade: out in front of the door, back onto the
   * landing, or, inside, back from the door.
   */
  function setDoorway(nextStairs: boolean, nextDoor: boolean): void {
    if (nextStairs === stairs && nextDoor === doorOpen) return;
    const exitClosing = stairs && doorOpen && !(nextStairs && nextDoor);
    let moveTo: { level: Level; position: Vec2; lookAt: Vec3 } | null = null;
    if (level === 'ground') {
      if (nextStairs !== stairs && nearStairs(player.x, player.z, nextStairs ? PLAYER.radius + 0.1 : 0)) moveTo = { level: 'ground', ...KAABA_EXIT };
      else if (exitClosing && inDoorway(player.x, player.z)) moveTo = { level: 'ground', ...KAABA_LANDING };
    } else if (level === 'kaaba' && (nextDoor !== doorOpen || exitClosing) && inDoorSwing(player.x, player.z)) {
      // Out in the doorway, past the room's wall, as the way out shuts: out onto the ground.
      const outside = worldToKaaba(player.x, player.z).z > DOORWAY.inner - PLAYER.radius;
      moveTo = outside && exitClosing ? { level: 'ground', ...(nextStairs ? KAABA_LANDING : KAABA_EXIT) } : { level: 'kaaba', ...KAABA_ENTRY };
    }
    const stairsChanged = nextStairs !== stairs;
    const doorChanged = nextDoor !== doorOpen;
    stairs = nextStairs;
    doorOpen = nextDoor;
    settings = { ...settings, kaabaStairs: stairs, kaabaDoorOpen: doorOpen };
    saveSettings(settings);
    infoPanel.setStairs(stairs);
    infoPanel.setDoor(doorOpen);
    const target = moveTo;
    const apply = () => {
      if (stairsChanged) world.setKaabaStairs(stairs);
      if (doorChanged) world.setKaabaDoor(doorOpen, reducedMotion);
      if (target) setLevel(target.level);
      useLevelWorld();
      if (target) player.teleport(target.position, target.lookAt);
      invalidate();
    };
    if (target) void fade.run(apply, reducedMotion);
    else apply();
    if (stairsChanged) toast.show(t(stairs ? 'toast.stairsAdded' : 'toast.stairsRemoved'), 5000);
    else toast.show(t(doorOpen ? 'toast.doorOpened' : 'toast.doorClosed'));
  }

  /** Inside, the door's leaves within reach: tapping them opens or closes the door. */
  const onDoorLeaves = (x: number, y: number) => level === 'kaaba' && picker.pickMeshes(x, y, canvas, world.interior.doorLeaves, 7);

  /**
   * Draws the view. On the balcony it takes two passes: the far scene with a near plane 2 m
   * out (enough depth precision for the mosque ~470 m below), then, over it, the balcony
   * itself (its own layer) with a close near plane, so the railing and glass are never clipped.
   */
  function renderView(): void {
    if (level !== 'balcony') {
      renderer.render(scene, camera);
      return;
    }
    camera.layers.set(0);
    renderer.render(scene, camera);
    // A colour background makes three.js clear the frame on every render, even with
    // autoClear off, so it is lifted for the second pass.
    const autoClear = renderer.autoClear;
    const background = scene.background;
    renderer.autoClear = false;
    scene.background = null;
    renderer.clearDepth();
    camera.layers.set(BALCONY_LAYER);
    rig.setClip(CAMERA.balconyNearPass.near, CAMERA.balconyNearPass.far);
    renderer.render(scene, camera);
    scene.background = background;
    renderer.autoClear = autoClear;
    camera.layers.set(0);
    rig.setClip(CAMERA.balconyFarNear, CAMERA.far);
  }

  /** Remembers where the visitor stands on the Haram's ground, when they are about to leave it. */
  function rememberDeparture(target: Level): void {
    leaveJourneyFor(target);
    if (level === 'ground' && target !== 'ground') beforeLeaving = { x: player.x, z: player.z, yaw: player.yaw, pitch: player.pitch };
  }

  /** Puts the visitor on a level — its world and markers — at a spot; says where on arrival. */
  function placeOnLevel(next: Level, position: Vec2, lookAt?: Vec3, quiet = false): void {
    const was = level;
    setLevel(next);
    player.teleport(position, lookAt);
    if (quiet || was === next) return;
    if (next === 'kaaba') toast.show(t('toast.insideKaaba'), 6500);
  }

  /** Puts the visitor somewhere on the Haram's ground (bringing them back from another level). */
  function placeOnGround(position: Vec2, lookAt?: Vec3): void {
    placeOnLevel('ground', position, lookAt);
  }

  function placeOnBalcony(): void {
    setLevel('balcony');
    // Midway along the balcony, at the railing, looking down at the Kaaba.
    player.teleport({ x: CLOCK_TOWER.x, z: BALCONY.innerZ - BALCONY.depth }, KAABA_VIEW);
  }

  async function goUpToBalcony(): Promise<void> {
    rememberDeparture('balcony');
    infoPanel.close();
    // Closing the panel hands focus back to the marker that opened it; a focused marker is never
    // hidden, and the clock tower's would then hang overhead. The view takes the focus instead.
    stage.focus({ preventScroll: true });
    await fade.run(() => {
      placeOnBalcony();
      invalidate();
    }, reducedMotion);
    toast.show(t('toast.balcony'), 6500);
  }

  async function enterKaaba(): Promise<void> {
    rememberDeparture('kaaba');
    infoPanel.close();
    stage.focus({ preventScroll: true });
    await fade.run(() => {
      placeOnLevel('kaaba', KAABA_ENTRY.position, KAABA_ENTRY.lookAt);
      invalidate();
    }, reducedMotion);
  }

  /** The button at the top: down from the balcony, or out of the Kaaba. */
  async function leaveLevel(): Promise<void> {
    if (level === 'kaaba') {
      // Out through the door, in front of it.
      await fade.run(() => {
        placeOnGround(KAABA_EXIT.position, KAABA_EXIT.lookAt);
        invalidate();
      }, reducedMotion);
      return;
    }
    const back = beforeLeaving;
    beforeLeaving = null;
    await fade.run(() => {
      if (back) {
        placeOnGround({ x: back.x, z: back.z });
        player.yaw = back.yaw;
        player.pitch = back.pitch;
      } else {
        placeOnGround(PLACE_LOCATIONS.kingAbdulazizGate.viewpoint, KAABA_VIEW);
      }
      invalidate();
    }, reducedMotion);
  }

  function showStepPlace(step: RiteStep): void {
    if (step.route === 'tawaf') {
      const view = tawafOverview();
      moveTo(view.position, view.lookAt);
    } else if (step.focus) {
      const location = PLACE_LOCATIONS[step.focus];
      moveTo(location.viewpoint, location.lookAt, location.level ?? 'ground');
    }
  }

  function walkRoute(route: GuideRoute): void {
    const eyeY = 1.65;
    if (route === 'tawaf') {
      const start = tawafStart();
      void fade.run(() => {
        placeOnGround(start.position, { x: start.facing.x, y: eyeY, z: start.facing.z });
        player.walkPath(tawafPath());
        invalidate();
      }, reducedMotion);
    } else {
      // All seven laps, hastening between the green lights and standing a moment on each hill.
      const { start, end } = saiPath();
      const placeName = (lap: number) => localize(getPlaceContent(lap % 2 === 1 ? 'marwah' : 'safa').name);
      void fade.run(() => {
        placeOnGround(start, { x: end.x, y: eyeY, z: end.z });
        player.walkPath(saiLaps(), {
          paceAt: saiPace,
          pause: (index) => (index % SAI_LAP_POINTS === SAI_LAP_POINTS - 1 ? 1.6 : 0),
          onWaypoint: (index) => {
            // Only the hills count.
            if (index % SAI_LAP_POINTS !== SAI_LAP_POINTS - 1) return;
            const lap = (index + 1) / SAI_LAP_POINTS + 1;
            if (lap <= SAI_LAPS) toast.show(t('toast.saiLap', { n: lap, total: SAI_LAPS, place: placeName(lap) }), 4000);
            else toast.show(t('toast.saiDone'), 5000);
          },
        });
        invalidate();
      }, reducedMotion);
    }
    toast.show(t('toast.walkingRoute'), 4500);
  }

  const guidePanel: GuidePanel = new GuidePanel(ui, {
    onStep: (_guide, step) => {
      overlays.show(step?.route ?? null);
      markers.setActive(step?.focus ?? null);
      if (step?.inMosque && (step.focus || step.route)) showStepPlace(step);
      invalidate();
    },
    onShowPlace: (step) => showStepPlace(step),
    onWalk: (route) => walkRoute(route),
    onClose: () => {
      overlays.show(null);
      markers.setActive(null);
      invalidate();
    },
  });

  const guideChooser = new GuideChooser(
    ui,
    background,
    (id) => {
      infoPanel.close();
      journey.leave();
      guidePanel.open(id);
    },
    () => journey.open(hud.root.querySelector('.hud-button--guide'))
  );

  // ---- the guided Umrah (journey.ts) -----------------------------------------------------------
  const journey: UmrahJourney = new UmrahJourney({
    ui,
    scene,
    world,
    player,
    rig,
    overlays,
    reducedMotion,
    background: () => [stage, markerLayer, hud.root, infoPanel.element, guidePanel.element],
    collision: () => levelWorld(level),
    place: (next, position, lookAt, miqat) => {
      if (next === 'miqat') {
        world.showMiqat(miqat);
        picker.useScene(world.miqat);
        const moved = level === 'miqat' && miqatPlace !== miqat;
        miqatPlace = miqat;
        if (moved) useLevelWorld();
      }
      setLevel(next);
      player.teleport(position, lookAt);
      invalidate();
    },
    fade: (change) => fade.run(change, reducedMotion),
    path: findPath,
    toast: (text, ms) => toast.show(text, ms),
    invalidate,
    onActive: (active) => {
      if (active) {
        infoPanel.close();
        guidePanel.close();
        hud.dismissHint();
        beforeLeaving = null;
      }
      destinationRing.visible = false;
      zoomBy(0);
    },
    returnToHaram: () => placeOnGround(SPAWN, KAABA_VIEW),
  });

  // On narrow screens the cards lie over the lower part of the view. Its middle then moves up out of
  // their way, so that the place, or the pilgrim, is seen above the card.
  const cards = [infoPanel.element, guidePanel.element, journey.sheet];
  const clearCards = () => {
    const whole = stage.clientHeight;
    const narrow = whole > 0 && window.matchMedia('(max-width: 719px)').matches;
    rig.covered = narrow ? Math.min(0.6, Math.max(...cards.map((card) => card.offsetHeight)) / whole) : 0;
    invalidate();
  };
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(clearCards);
    for (const element of [stage, ...cards]) observer.observe(element);
  }

  /** Going up to the balcony or into the Kaaba, or off from the miqat, leaves the journey (it can be taken up again). */
  function leaveJourneyFor(target: Level): void {
    if (journey.active && (target !== 'ground' || level !== 'ground')) journey.leave(false);
  }

  const placesMenu = new PlacesMenu(ui, background, (id) => selectPlace(id, { turn: true, opener: hud.root.querySelector('.hud-button--places') }));

  const settingsPanel = new SettingsPanel(
    ui,
    background,
    settings,
    {
      onChange: (change) => {
        const next: UserSettings = { ...settings, ...change };
        const qualityChanged = next.quality !== settings.quality;
        settings = next;
        saveSettings(next);
        look.sensitivity = next.sensitivity;
        look.reverse = next.reverseDrag;
        markers.setEnabled(next.showMarkers);
        applySizes(next);
        world.setTawafShown(next.showTawaf);
        if (next.showPeople !== people) {
          people = next.showPeople;
          world.setPeopleShown(people);
          useLevelWorld();
          // Anyone standing where a person now prays steps aside.
          if (level === 'ground') player.teleport({ x: player.x, z: player.z });
        }
        if (qualityChanged) {
          adaptive.reset();
          applyTier(resolveTier(next.quality, profile));
        }
        invalidate();
      },
      onResetPosition: () => {
        if (journey.active) {
          journey.goBackToTask();
          return;
        }
        void fade.run(() => {
          setLevel('ground');
          player.resetToSpawn(KAABA_VIEW);
          invalidate();
        }, reducedMotion);
      },
      onToggleFullscreen: profile.fullscreen ? toggleFullscreen : undefined,
      onLanguage: (locale) => {
        rememberLocale(locale);
        // An explicit ?lang= would override the new choice, so it is dropped.
        const url = new URL(window.location.href);
        url.searchParams.delete('lang');
        window.location.replace(url.toString());
      },
    },
    homeHref
  );
  settingsPanel.setEffectiveTier(quality.tier);

  // Tapping the sun in the sky (the sun from the flag of Kurdistan) says who made the explorer.
  const aboutPanel = new AboutPanel(ui, background);
  /** Whether the pointer is on the sun (never from inside the Kaaba, where it cannot be seen). */
  const onSun = (x: number, y: number) => level !== 'kaaba' && picker.pickSun(x, y, canvas, world.sunEmblem);

  const helpPanel = new HelpPanel(ui, background, {
    isTouch: profile.isTouch,
    hasFinePointer: profile.hasFinePointer,
    onTextVersion: () => void openTextVersion(),
  });

  const hud = new Hud(ui, profile, {
    onPlaces: (opener) => {
      keyboard.reset();
      placesMenu.open(opener);
    },
    onGuide: (opener) => {
      keyboard.reset();
      guideChooser.open(opener);
    },
    onSettings: (opener) => {
      keyboard.reset();
      settingsPanel.open(opener);
    },
    onHelp: (opener) => {
      keyboard.reset();
      helpPanel.open(opener);
    },
    onMouseLook: () => {
      void look.requestPointerLock().then((ok) => {
        if (!ok) toast.show(t('hud.mouseLookFailed'));
      });
    },
    onFastToggle: (active) => {
      fastToggle = active;
    },
    onNightToggle: (night) => void setTimeOfDay(night ? 'night' : 'day'),
    onZoom: (factor) => zoomBy(factor),
    onLevelBack: () => void leaveLevel(),
  }, homeHref);
  hud.setNight(timeOfDay === 'night');

  // ---- input ---------------------------------------------------------------------------
  let fastToggle = false;
  const onActivity = () => {
    invalidate();
  };
  const keyboard = new KeyboardInput(
    (event) =>
      isModalOpen() ||
      isTextEntry(event.target) ||
      (isArrowKey(event) && event.target instanceof Element && event.target.closest('[data-keys="scroll"]') !== null),
    () => {
      hud.dismissHint();
      onActivity();
    }
  );
  keyboard.attach();

  const joystick = profile.isTouch ? new VirtualJoystick(hud.bottomLeft, onActivity) : null;
  joystick?.attach();

  let lastHover = 0;
  const look = new LookControls(canvas, {
    onTap: (x, y) => {
      const id = picker.pick(x, y, canvas);
      if (id) selectPlace(id, { opener: null, turn: false });
      else if (onDoorLeaves(x, y)) setDoorway(stairs, !doorOpen);
      else if (onSun(x, y)) {
        keyboard.reset();
        aboutPanel.open(null);
      }
    },
    onDoubleClick: (x, y) => walkTo(x, y),
    onZoom: (factor) => zoomBy(factor),
    onHover: (x, y) => {
      const now = performance.now();
      if (now - lastHover < 120) return;
      lastHover = now;
      canvas.classList.toggle('is-pickable', picker.pick(x, y, canvas) !== null || onDoorLeaves(x, y) || onSun(x, y));
    },
    onPointerLockChange: (locked) => {
      hud.setPointerLocked(locked);
      if (locked) toast.show(t('hud.mouseLookHint'));
    },
    onActivity: () => {
      hud.dismissHint();
      onActivity();
    },
  });
  look.sensitivity = settings.sensitivity;
  look.reverse = settings.reverseDrag;
  look.attach();
  document.addEventListener('pointerlockerror', () => toast.show(t('hud.mouseLookFailed')));

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !isModalOpen() && infoPanel.openPlace) infoPanel.close();
    if (event.key === 'Escape' && !isModalOpen() && guidePanel.isOpen) guidePanel.close();
    // + / − zoom (without Ctrl/⌘, which stay the browser's own page zoom).
    if (event.ctrlKey || event.metaKey || event.altKey || isModalOpen() || isTextEntry(event.target)) return;
    if (event.key === '+' || event.key === '=') {
      zoomBy(CAMERA.zoomStep);
      event.preventDefault();
    } else if (event.key === '-' || event.key === '_') {
      zoomBy(1 / CAMERA.zoomStep);
      event.preventDefault();
    }
  });

  // ---- zoom ------------------------------------------------------------------------------
  // The camera's field of view narrows (up to CAMERA.maxZoom); the visitor does not move, so
  // zooming can never carry them through a wall. Changes ease in over a few frames.
  let zoomTarget = 1;
  function zoomBy(factor: number): void {
    zoomTarget = factor === 0 ? 1 : Math.min(CAMERA.maxZoom, Math.max(1, zoomTarget * factor));
    if (zoomTarget > 1) hud.dismissHint();
    invalidate();
  }
  function updateZoom(dt: number): boolean {
    const current = rig.zoom;
    if (Math.abs(current - zoomTarget) < 0.001) return false;
    const next = reducedMotion || Math.abs(current - zoomTarget) < 0.005 ? zoomTarget : current + (zoomTarget - current) * (1 - Math.exp(-14 * dt));
    rig.setZoom(next);
    hud.setZoom(next);
    return true;
  }

  function currentIntent(): MoveIntent {
    if (isModalOpen() || journey.locked) return { x: 0, y: 0, fast: false };
    const k = keyboard.intent();
    const jx = joystick?.x ?? 0;
    const jy = joystick?.y ?? 0;
    return {
      x: Math.max(-1, Math.min(1, k.x + jx)),
      y: Math.max(-1, Math.min(1, k.y + jy)),
      fast: k.fast || fastToggle,
    };
  }

  // ---- actions ---------------------------------------------------------------------------
  function selectPlace(id: PlaceId, options: { opener: HTMLElement | null; turn: boolean }): void {
    const target = PLACE_LOCATIONS[id].level ?? 'ground';
    // From the balcony, the ground's places are in view below.
    const here: Level = level === 'balcony' ? 'ground' : level;
    if (target !== here) {
      // A place on another level (inside the Kaaba, or back on the Haram's ground): go there.
      void travelTo(id).then((arrived) => {
        if (arrived) openPlace(id, null, false);
      });
      return;
    }
    openPlace(id, options.opener, options.turn);
  }

  function openPlace(id: PlaceId, opener: HTMLElement | null, turn: boolean): void {
    // Both panels use the same space; reading about a place leaves the guide.
    if (guidePanel.isOpen) guidePanel.close();
    journey.setCovered(true);
    infoPanel.show(id, opener ?? markers.buttonFor(id), true);
    markers.setActive(id);
    if (turn) player.turnTowards(PLACE_LOCATIONS[id].lookAt, reducedMotion ? 0 : CAMERA.turnDuration);
    invalidate();
  }

  /** "Go there": to the place's viewpoint, on whichever level it is. */
  async function travelTo(id: PlaceId): Promise<boolean> {
    const location = PLACE_LOCATIONS[id];
    const target = location.level ?? 'ground';
    const was = level;
    rememberDeparture(target);
    await fade.run(() => {
      placeOnLevel(target, location.viewpoint, location.lookAt);
      invalidate();
    }, reducedMotion);
    // Arriving on another level has its own notice.
    if (was === target || (was === 'balcony' && target === 'ground')) {
      toast.show(t('toast.travelled', { name: localize(getPlaceContent(id).name) }));
    }
    return true;
  }

  async function setTimeOfDay(next: TimeOfDay): Promise<void> {
    if (next === timeOfDay) return;
    timeOfDay = next;
    settings = { ...settings, timeOfDay: next };
    saveSettings(settings);
    hud.setNight(next === 'night');
    // The switch (new reflections, redrawn shadows) happens behind a short fade.
    await fade.run(() => {
      world.setTimeOfDay(next);
      invalidate();
    }, reducedMotion);
    toast.show(t(next === 'night' ? 'toast.night' : 'toast.day'));
  }

  function toggleFullscreen(): void {
    const doc = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
    const target = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
    try {
      if (document.fullscreenElement || doc.webkitFullscreenElement) {
        if (document.exitFullscreen) void document.exitFullscreen();
        else doc.webkitExitFullscreen?.();
      } else if (target.requestFullscreen) {
        void target.requestFullscreen().catch(() => undefined);
      } else {
        target.webkitRequestFullscreen?.();
      }
    } catch {
      // Full screen is optional; ignore refusals.
    }
  }
  const onFullscreenChange = () => {
    const doc = document as Document & { webkitFullscreenElement?: Element };
    settingsPanel.setFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
  };
  document.addEventListener('fullscreenchange', onFullscreenChange);
  document.addEventListener('webkitfullscreenchange', onFullscreenChange);

  async function openTextVersion(): Promise<void> {
    stopLoop();
    look.detach();
    keyboard.detach();
    const { showTextMode } = await import('../ui/text-mode');
    world.dispose();
    renderer.dispose();
    showTextMode(root, { offer3D: true, homeHref });
  }

  // ---- frame loop ------------------------------------------------------------------------
  let rafId = 0;
  let running = false;
  let lastTime = 0;
  let lastRenderTime = 0;
  let renderedPreviousFrame = false;
  /** How long the people going round the Kaaba have walked (faster while the journey is sped up). */
  let crowdSeconds = performance.now() / 1000;

  const overlay = el('div', { className: 'overlay-message', hidden: true, attrs: { role: 'alert' } });
  ui.append(overlay);
  function showOverlay(text: string): void {
    overlay.replaceChildren(
      el('p', { text }),
      button(t('error.reload'), { className: 'pill-button pill-button--primary', icon: 'reload', onClick: () => window.location.reload() })
    );
    overlay.hidden = false;
  }

  function frame(now: number): void {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const dt = lastTime ? (now - lastTime) / 1000 : 0;
    lastTime = now;
    try {
      const turn = look.consume();
      // Zoomed in, the same drag turns the view less, so aiming stays steady.
      player.addLook(turn.yaw / rig.zoom, turn.pitch / rig.zoom);
      if (updateZoom(dt)) needsRender = true;
      // The clock tower keeps Makkah time; its hands move once a minute.
      if (world.updateClock()) needsRender = true;
      // The Kaaba's door rolls its curtain up and swings open (or closes) over a few seconds.
      if (world.updateKaabaDoor(dt)) needsRender = true;
      // The people going round the Kaaba keep walking while they are in view (not from inside the
      // Kaaba with its door shut).
      crowdSeconds += Math.min(dt, 0.25) * journey.timeScale;
      if (world.animateTawaf(camera, crowdSeconds) && (level !== 'kaaba' || doorOpen)) needsRender = true;
      // A dialog over the view stops any automatic walk.
      if (isModalOpen() && player.isWalkingPath) player.cancelWalk();
      player.speedMultiplier = settings.speed * journey.pace;
      if (player.update(dt, currentIntent())) needsRender = true;
      if (journey.update(dt)) needsRender = true;
      passDoorway();
      if (destinationRing.visible && !player.isWalkingPath) {
        destinationRing.visible = false;
        needsRender = true;
      }

      if (needsRender) {
        needsRender = false;
        rig.sync(player);
        world.updateForView(camera.position);
        renderView();
        markers.update(camera, viewWidth, viewHeight);
        hud.updateHeading(player.yaw);
        if (renderedPreviousFrame) adaptive.sample(now - lastRenderTime, now);
        renderedPreviousFrame = true;
        lastRenderTime = now;
      } else {
        renderedPreviousFrame = false;
      }
    } catch (error) {
      console.error(error);
      stopLoop();
      showOverlay(t('error.unexpected', { detail: error instanceof Error ? error.message : String(error) }));
    }
  }

  function startLoop(): void {
    if (running) return;
    running = true;
    lastTime = 0;
    renderedPreviousFrame = false;
    invalidate();
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop(): void {
    running = false;
    cancelAnimationFrame(rafId);
  }

  // Nothing to draw while the tab is hidden.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (!contextLost && loadingDone) startLoop();
  });

  // The browser (iOS Safari especially) may take the GPU away under memory pressure.
  let contextLost = false;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault(); // allow the context to be restored
    contextLost = true;
    stopLoop();
    showOverlay(t('error.contextLost'));
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    try {
      world.environment.restore();
      overlay.hidden = true;
      resize();
      startLoop();
    } catch {
      // The overlay's Reload button remains.
    }
  });

  // ---- go --------------------------------------------------------------------------------
  // /haram?view=balcony opens on the clock tower's balcony.
  if (startLevel === 'balcony') placeOnBalcony();
  else if (startLevel === 'kaaba') {
    const spot = startPlace ? PLACE_LOCATIONS[startPlace] : null;
    placeOnLevel('kaaba', spot?.viewpoint ?? KAABA_ENTRY.position, spot?.lookAt ?? KAABA_ENTRY.lookAt, true);
  }

  let loadingDone = false;
  const start = (then?: () => void) => {
    if (loadingDone) return;
    loadingDone = true;
    loading.hide();
    document.body.classList.add('is-exploring');
    stage.focus({ preventScroll: true });
    startLoop();
    if (startPlace) selectPlace(startPlace, { opener: null, turn: false });
    // The kiswah photographs are fetched only now, so they never delay the first view.
    void world.loadKiswahPhotos().then((shown) => {
      if (shown) invalidate();
    });
    then?.();
  };
  // /haram?journey=umrah goes straight to the guided Umrah.
  const toJourney = () => start(() => journey.open(null));
  const hints = controlHints(profile.isTouch, profile.hasFinePointer);
  const title = localize(JOURNEY_TEXTS.title);
  if (params.get('journey') === 'umrah') loading.showReady(hints, toJourney, { label: title });
  else loading.showReady(hints, () => start(), { other: { label: title, onStart: toJourney } });

  if (import.meta.env.DEV) {
    // Development-only inspection hook (removed from production builds).
    (window as unknown as Record<string, unknown>).__haram = { renderer, scene, camera, player, world, collision, invalidate, journey, rig };
  }
}

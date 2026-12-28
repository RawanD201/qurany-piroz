// Assembles the whole scene, step by step, reporting progress for the loading screen.
//
// Each step yields to the browser in between, so the progress bar keeps moving and the page
// never looks frozen. Textures are treated as optional: if one cannot be painted, its
// materials fall back to a plain colour and loading carries on (with a note in the log).

import {
  BoxGeometry,
  CylinderGeometry,
  Frustum,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  Scene,
  type Camera,
  type MeshStandardMaterial,
  type Object3D,
  type Vector3,
  type WebGLRenderer,
} from 'three';
import type { MiqatId } from '../data/journey';
import { KAABA, KAABA_HALF_D, worldToKaaba, type Vec2 } from '../data/layout';
import { MIQAT_BOUNDS } from '../data/miqat-plan';
import { MASA_OUTLINE } from '../data/plan-data';
import { distanceToOutline, pointInPolygon } from '../data/polygon';
import { PLACE_LOCATIONS, type PickShape } from '../data/place-locations';
import type { PlaceId } from '../data/places';
import type { PrayingPerson } from '../data/praying-people';
import type { QualitySettings } from '../engine/quality';
import { ClockFaces } from './clock-face';
import { createEnvironment, type Environment } from './environment';
import { createZamzamMarking, type FloorMarking } from './floor-markings';
import { buildGateDetails, buildGateSigns } from './gate-details';
import { CHUNK_SIZE, StaticBatcher } from './geometry';
import { buildKaaba } from './kaaba';
import { buildKaabaDoor } from './kaaba-door';
import { buildKaabaInterior, type KaabaInterior } from './kaaba-interior';
import {
  applyEnvironmentMap,
  applyTimeOfDay,
  createMaterials,
  replaceTextureSet,
  disposeMaterials,
  type MaterialKey,
  type MaterialLibrary,
  type TimeOfDay,
} from './materials';
import { InteriorLight } from './interior-light';
import { buildColonnades, buildFurnishings, buildInteriorWalls } from './interiors';
import type { MiqatScene } from './miqat';
import { buildMosque } from './mosque';
import { buildPrayingPeople } from './praying-people';
import { buildSaiCrowd, SAI_BOUNDS } from './sai-crowd';
import { buildBirds } from './birds';
import { TAWAF_BOUNDS, buildTawafCrowd } from './tawaf-crowd';
import { createSunEmblem, type SunEmblem } from './sun-emblem';
import { buildBalcony, buildCity, buildClockTower, buildHills, buildLandmarks } from './surroundings';
import { TEXTURE_KEYS, createTextureSet, disposeTextureSet, type TextureKey, type TextureSet } from './textures';

export type BuildStage = 'textures' | 'environment' | 'lighting';

/**
 * The clock-tower balcony's own render layer: it is drawn in a separate pass with a close near
 * plane (see renderView in explorer.ts); everything else is on layer 0.
 */
export const BALCONY_LAYER = 1;

export interface World {
  scene: Scene;
  materials: MaterialLibrary;
  environment: Environment;
  /** Invisible shapes over important objects, for tap/click picking. */
  pickables: Group;
  /** Static meshes that can hide a pickable object behind them. */
  occluders: Mesh[];
  /** Floor meshes the visitor can double-click to walk to. */
  walkables: Mesh[];
  /** Non-fatal problems met while building (shown on the loading screen). */
  warnings: string[];
  setShadows(enabled: boolean, mapSize: number): void;
  setTimeOfDay(time: TimeOfDay): void;
  /** Moves the clock tower's hands to the current time in Makkah; true when they moved. */
  updateClock(now?: number): boolean;
  /**
   * Loads the photographs of the real kiswah and swaps them in for the generated belt and door
   * curtain. Resolves true once shown; false if they could not be loaded (the generated
   * version stays).
   */
  loadKiswahPhotos(): Promise<boolean>;
  /** The inside of the Kaaba (hidden until the visitor goes in). */
  interior: KaabaInterior;
  /** The sun in the sky, the sun from the flag of Kurdistan (shown by day). */
  sunEmblem: SunEmblem;
  /** Shows the stairs at the Kaaba's door, or not (see data/kaaba-stairs.ts). */
  setKaabaStairs(shown: boolean): void;
  /**
   * Opens the Kaaba's door (the curtain rolls up, then the leaves swing open) or closes it; at once
   * if `instantly`.
   */
  setKaabaDoor(open: boolean, instantly?: boolean): void;
  /** Moves the Kaaba's door on as it opens or closes; true when it moved (a frame to draw). */
  updateKaabaDoor(dt: number): boolean;
  /** Whether the visitor is inside the Kaaba: the room is drawn then, or while the door is not shut. */
  setInsideKaaba(inside: boolean): void;
  /** Shows or hides the people praying in the courtyard. */
  setPeopleShown(shown: boolean): void;
  /**
   * Fits what is drawn to where the visitor's eye is (before each frame): the people praying near
   * them in detail and the rest simply; the room inside the Kaaba, through its open door, only from
   * in front of it and near enough to see in.
   */
  updateForView(eye: Vector3): void;
  /** The miqat, once it is built. */
  readonly miqat: MiqatScene | null;
  /** Builds the miqat (the first time only), without showing it yet. */
  prepareMiqat(): Promise<MiqatScene>;
  /** Shows the miqat (prepared before) instead of the Haram, marked as the pilgrim's own; or the Haram (null). */
  showMiqat(id: MiqatId | null): void;
  /** Has the halls' lamps light a figure's material where it stands indoors. */
  lightIndoors(material: MeshStandardMaterial): void;
  /** Where the visitor's own pilgrim walks: the crowd round the Kaaba makes way for them (null: nobody). */
  makeWayFor(at: Vec2 | null): void;
  /** Shows or hides the people going round the Kaaba. */
  setTawafShown(shown: boolean): void;
  /** Moves the tawaf on to `seconds`; true when it is shown and in view (a frame to draw). */
  animateTawaf(camera: Camera, seconds: number): boolean;
  dispose(): void;
}

const nextFrame = () =>
  new Promise<void>((resolve) => {
    // requestAnimationFrame does not run in background tabs; a timeout keeps loading going.
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    requestAnimationFrame(finish);
    setTimeout(finish, 50);
  });

/** Materials that should never count as hiding something (transparent or tiny). */
const NON_OCCLUDING: ReadonlySet<MaterialKey> = new Set<MaterialKey>(['glass', 'lamp', 'greenLight', 'window', 'plaza', 'marbleFloor', 'marbleFloorInterior']);

/** Floor surfaces (double-click targets for walking). */
const WALKABLE: ReadonlySet<MaterialKey> = new Set<MaterialKey>(['marbleFloor', 'marbleFloorInterior', 'plaza']);

function pickProxy(shape: PickShape, material: MeshBasicMaterial): Mesh {
  const mesh =
    shape.kind === 'box'
      ? new Mesh(new BoxGeometry(Math.max(shape.size.x, 0.01), shape.size.y, Math.max(shape.size.z, 0.01)), material)
      : new Mesh(new CylinderGeometry(shape.radius, shape.radius, shape.height, 16), material);
  mesh.position.set(shape.center.x, shape.center.y, shape.center.z);
  if (shape.kind === 'box') mesh.rotation.y = shape.rotationY;
  mesh.updateMatrixWorld(true);
  return mesh;
}

export async function buildWorld(
  renderer: WebGLRenderer,
  quality: QualitySettings,
  time: TimeOfDay,
  people: readonly PrayingPerson[],
  onProgress: (stage: BuildStage, fraction: number) => void
): Promise<World> {
  const warnings: string[] = [];

  // 1. Textures, one per frame.
  const textures: Partial<Record<TextureKey, TextureSet>> = {};
  for (let i = 0; i < TEXTURE_KEYS.length; i++) {
    const key = TEXTURE_KEYS[i];
    try {
      if (import.meta.env.DEV && key === 'kiswah' && window.location.search.includes('simulate=texture')) {
        throw new Error('simulated texture failure');
      }
      textures[key] = createTextureSet(key, {
        size: quality.textureSize,
        anisotropy: quality.anisotropy,
        detailMaps: quality.detailMaps,
      });
    } catch (error) {
      console.warn(`Texture "${key}" unavailable`, error);
      warnings.push(key);
    }
    onProgress('textures', (i + 1) / TEXTURE_KEYS.length);
    await nextFrame();
  }

  let clock: ClockFaces | null = null;
  try {
    clock = new ClockFaces(quality.textureSize, quality.anisotropy, time);
  } catch (error) {
    console.warn('Clock faces unavailable', error);
    warnings.push('clock');
  }

  const interiorLight = new InteriorLight();
  const materials = createMaterials({
    light: interiorLight,
    mirrors: quality.tier !== 'low',
    textures,
    environmentMap: quality.environmentMap,
    richMaterials: quality.richMaterials,
    clock,
  });
  interiorLight.setShadows(quality.shadows);
  interiorLight.setTime(time);
  applyTimeOfDay(materials, time);

  // 2. Geometry.
  const scene = new Scene();
  const batch = new StaticBatcher();
  const steps: (() => void)[] = [
    () => buildKaaba(batch),
    () => buildMosque(batch),
    () => buildInteriorWalls(batch),
    () => buildGateDetails(batch, quality.tier !== 'low'),
    () => buildClockTower(batch),
    () => buildLandmarks(batch),
  ];
  for (let i = 0; i < steps.length; i++) {
    steps[i]();
    onProgress('environment', (i + 1) / (steps.length + 2));
    await nextFrame();
  }

  // Everything of the Haram's, so that it can be hidden while the visitor is at the miqat.
  const haram = new Group();
  haram.name = 'haram';
  scene.add(haram);
  const occluders: Mesh[] = [];
  const walkables: Mesh[] = [];
  for (const mesh of batch.build(materials)) {
    haram.add(mesh);
    const key = mesh.userData.materialKey as MaterialKey;
    if (WALKABLE.has(key)) walkables.push(mesh);
    else if (!NON_OCCLUDING.has(key)) occluders.push(mesh);
  }
  // The halls' columns and arches, patch by patch: closely near the visitor, simply further off.
  const patches = new Map<string, { x: number; z: number; near: Mesh[]; far: Mesh[]; close: boolean }>();
  const nearReach = quality.tier === 'high' ? 75 : quality.tier === 'medium' ? 35 : 0;
  for (const detail of [true, false]) {
    if (detail && nearReach === 0) continue;
    const colonnades = new StaticBatcher();
    buildColonnades(colonnades, detail);
    for (const mesh of colonnades.build(materials)) {
      const cell = mesh.userData.cell as string;
      const [cx, cz] = cell.split(',').map(Number);
      let patch = patches.get(cell);
      if (!patch) patches.set(cell, (patch = { x: (cx + 0.5) * CHUNK_SIZE, z: (cz + 0.5) * CHUNK_SIZE, near: [], far: [], close: false }));
      (detail ? patch.near : patch.far).push(mesh);
      mesh.visible = !detail;
      haram.add(mesh);
      if (!detail && !NON_OCCLUDING.has(mesh.userData.materialKey as MaterialKey)) occluders.push(mesh);
    }
    await nextFrame();
  }
  const fitPatches = (eye: Vector3) => {
    for (const patch of patches.values()) {
      if (patch.near.length === 0) continue;
      // Distance to the patch's edge; a little hysteresis, so it does not switch back and forth.
      const away = Math.hypot(Math.max(0, Math.abs(eye.x - patch.x) - CHUNK_SIZE / 2), Math.max(0, Math.abs(eye.z - patch.z) - CHUNK_SIZE / 2), eye.y);
      const close = away < nearReach * (patch.close ? 1.08 : 1);
      if (close === patch.close) continue;
      patch.close = close;
      for (const mesh of patch.near) mesh.visible = close;
      for (const mesh of patch.far) mesh.visible = !close;
    }
  };
  const furnishings = buildFurnishings(interiorLight, quality.anisotropy);
  const gateSigns = buildGateSigns(interiorLight, quality.anisotropy);
  haram.add(furnishings.group, gateSigns.group);
  walkables.push(...furnishings.walkables);
  let zamzamMarking: FloorMarking | null = null;
  try {
    zamzamMarking = createZamzamMarking(quality.anisotropy);
    haram.add(zamzamMarking.mesh);
  } catch (error) {
    console.warn('Zamzam floor marking unavailable', error);
  }
  const balconyBatch = new StaticBatcher();
  buildBalcony(balconyBatch);
  for (const mesh of balconyBatch.build(materials)) {
    mesh.layers.set(BALCONY_LAYER);
    haram.add(mesh);
  }
  const city = buildCity(materials, quality.cityDetail);
  city.updateMatrix();
  haram.add(city);
  const hills = new Mesh(buildHills(quality.cityDetail), materials.mountain);
  hills.matrixAutoUpdate = false;
  haram.add(hills);
  const interior = buildKaabaInterior(quality.anisotropy);
  haram.add(interior.group);
  const door = buildKaabaDoor(materials, interior);
  haram.add(door.group);
  let insideKaaba = false;
  let seesIn = true;
  const showInterior = () => {
    interior.group.visible = insideKaaba || (!door.shut && seesIn);
  };
  const crowd = buildPrayingPeople(people);
  haram.add(crowd.group);
  // Fewer people going round the Kaaba on slower devices (they are only to look at).
  const share = quality.tier === 'high' ? 1 : quality.tier === 'medium' ? 0.75 : 0.45;
  const tawaf = buildTawafCrowd(share);
  const sai = buildSaiCrowd(share, interiorLight);
  const birds = buildBirds();
  haram.add(tawaf.group, sai.group, birds.group);
  let crowdShown = true;
  const frustum = new Frustum();
  const viewProjection = new Matrix4();
  const gallery = { outline: [...MASA_OUTLINE], reach: 45 };
  onProgress('environment', 1);
  await nextFrame();

  // 3. Sky, light, reflections.
  const environment = createEnvironment(renderer, scene, quality, time, (texture) => applyEnvironmentMap(materials, texture));
  // Lights must be on the balcony's layer too, or its pass would be unlit.
  environment.sun.layers.enableAll();
  environment.hemisphere.layers.enableAll();
  const sunEmblem = createSunEmblem();
  sunEmblem.mesh.visible = time === 'day';
  scene.add(sunEmblem.mesh);
  onProgress('lighting', 1);

  // 4. Invisible pick shapes (not added to the scene: never drawn, only ray-tested).
  const pickables = new Group();
  const pickMaterial = new MeshBasicMaterial({ visible: false });
  for (const [id, location] of Object.entries(PLACE_LOCATIONS) as [PlaceId, (typeof PLACE_LOCATIONS)[PlaceId]][]) {
    if (!location.pick) continue;
    const proxy = pickProxy(location.pick, pickMaterial);
    proxy.userData.placeId = id;
    pickables.add(proxy);
  }
  pickables.updateMatrixWorld(true);

  let miqat: MiqatScene | null = null;

  scene.matrixWorldAutoUpdate = true;
  scene.updateMatrixWorld(true);

  return {
    scene,
    materials,
    environment,
    pickables,
    occluders,
    walkables,
    warnings,
    setShadows(enabled: boolean, mapSize: number) {
      environment.setShadows(enabled, mapSize);
      interiorLight.setShadows(enabled);
    },
    setTimeOfDay(next: TimeOfDay) {
      applyTimeOfDay(materials, next);
      interiorLight.setTime(next);
      environment.setTimeOfDay(next);
      clock?.setTimeOfDay(next);
      sunEmblem.mesh.visible = next === 'day';
    },
    updateClock(now?: number) {
      return clock?.update(now) ?? false;
    },
    interior,
    sunEmblem,
    setKaabaStairs(shown: boolean) {
      door.setStairs(shown);
      // The shadow map is drawn once and kept (environment.ts): redraw it with or without the stairs.
      renderer.shadowMap.needsUpdate = true;
    },
    setKaabaDoor(open: boolean, instantly = false) {
      door.setOpen(open, instantly);
      showInterior();
      renderer.shadowMap.needsUpdate = true;
    },
    updateKaabaDoor(dt: number) {
      if (!door.update(dt)) return false;
      showInterior();
      // The curtain casts a shadow too: redraw the shadow map once it has come to rest.
      if (!door.moving) renderer.shadowMap.needsUpdate = true;
      return true;
    },
    setInsideKaaba(inside: boolean) {
      insideKaaba = inside;
      showInterior();
    },
    setPeopleShown(shown: boolean) {
      if (crowd.group.visible === shown) return;
      crowd.group.visible = shown;
      renderer.shadowMap.needsUpdate = true;
    },
    lightIndoors: (material: MeshStandardMaterial) => interiorLight.apply(material),
    updateForView(eye: Vector3) {
      crowd.update(eye);
      fitPatches(eye);
      const p = worldToKaaba(eye.x, eye.z);
      const sees = p.z > KAABA_HALF_D - 1 && Math.hypot(p.x - KAABA.door.centerX, p.z - KAABA_HALF_D) < 40;
      if (sees !== seesIn) {
        seesIn = sees;
        showInterior();
      }
    },
    get miqat() {
      return miqat;
    },
    async prepareMiqat() {
      if (!miqat) {
        const { buildMiqat } = await import('./miqat');
        miqat ??= buildMiqat(materials, quality.anisotropy);
        miqat.group.visible = false;
        scene.add(miqat.group);
      }
      return miqat;
    },
    showMiqat(id: MiqatId | null) {
      if (!miqat) return;
      if (id !== null) miqat.setMiqat(id);
      if (miqat.group.visible === (id !== null)) return;
      miqat.group.visible = id !== null;
      haram.visible = id === null;
      interiorLight.setShown(id === null);
      environment.setShadowArea(id === null ? null : MIQAT_BOUNDS);
    },
    makeWayFor(at: Vec2 | null) {
      tawaf.makeWayFor(at);
      sai.makeWayFor(at);
    },
    setTawafShown(shown: boolean) {
      crowdShown = shown;
      tawaf.group.visible = shown;
    },
    animateTawaf(camera: Camera, seconds: number) {
      if (!haram.visible) return false;
      const eye = camera.position;
      // From elsewhere, walls stand before the people in the Mas'a: they are drawn only from in or near it.
      sai.group.visible =
        crowdShown && eye.y < 13 && (pointInPolygon(eye.x, eye.z, gallery.outline) || distanceToOutline(eye.x, eye.z, gallery.outline) < gallery.reach);
      birds.group.visible = crowdShown && environment.time === 'day';
      frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      tawaf.animate(eye, seconds);
      sai.animate(eye, seconds);
      birds.animate(seconds);
      return (
        (crowdShown && frustum.intersectsSphere(TAWAF_BOUNDS)) ||
        (sai.group.visible && frustum.intersectsSphere(SAI_BOUNDS)) ||
        (birds.group.visible && frustum.intersectsSphere(birds.bounds))
      );
    },
    async loadKiswahPhotos() {
      try {
        const { loadKiswahPhotos } = await import('./kiswah-photos');
        const photos = await loadKiswahPhotos({
          anisotropy: quality.anisotropy,
          detailMaps: quality.detailMaps,
          embroideryWidth: quality.tier === 'high' ? 4096 : quality.tier === 'medium' ? 3072 : 2048,
        });
        const swap = (key: 'hizam' | 'sitara' | 'kiswah', set: TextureSet) => {
          const silk = key === 'kiswah';
          replaceTextureSet(materials, key, set, { environmentMap: quality.environmentMap, metallic: !silk, roughness: silk ? 0.72 : undefined });
          const old = textures[key];
          if (old) disposeTextureSet(old);
          textures[key] = set;
        };
        swap('hizam', photos.embroidery);
        swap('sitara', photos.sitara);
        swap('kiswah', photos.weave);
        // The night view lights the kiswah with its own pattern: point it at the new one.
        applyTimeOfDay(materials, environment.time);
        return true;
      } catch (error) {
        console.warn('Kiswah photographs unavailable; keeping the generated kiswah', error);
        return false;
      }
    },
    dispose() {
      scene.traverse((object: Object3D) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
      pickables.traverse((object: Object3D) => {
        if (object instanceof Mesh) object.geometry.dispose();
      });
      pickMaterial.dispose();
      for (const set of Object.values(textures)) if (set) disposeTextureSet(set);
      clock?.dispose();
      zamzamMarking?.dispose();
      furnishings.dispose();
      gateSigns.dispose();
      interiorLight.dispose();
      interior.dispose();
      door.dispose();
      crowd.dispose();
      tawaf.dispose();
      sai.dispose();
      birds.dispose();
      sunEmblem.dispose();
      miqat?.dispose();
      disposeMaterials(materials);
      environment.dispose();
    },
  };
}

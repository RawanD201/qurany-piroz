// Every material in the scene, created once and shared. Geometry is grouped by material key
// and merged (see geometry.ts), so the number of keys here is roughly the number of draw calls.

import {
  Color,
  DoubleSide,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Vector2,
  type Material,
  type Texture,
} from 'three';
import { applyFolds } from './cloth';
import type { InteriorLight } from './interior-light';
import { applyMatafTiling } from './mataf-floor';
import { TEXTURE_WORLD_SIZE, type TextureKey, type TextureSet } from './textures';

export type MaterialKey =
  | 'marbleFloor'
  | 'marbleFloorInterior'
  | 'marbleWhite'
  | 'stone'
  | 'stoneTrim'
  | 'stoneShadow'
  | 'ceiling'
  | 'plaster'
  | 'dome'
  | 'kiswah'
  | 'hizam'
  | 'sitara'
  | 'gold'
  | 'silver'
  | 'blackStone'
  | 'goldLattice'
  | 'brass'
  | 'granite'
  | 'glass'
  | 'rock'
  | 'rockDark'
  | 'rosso'
  | 'darkStone'
  | 'masa'
  | 'masaCeiling'
  | 'facade'
  | 'gatePattern'
  | 'plaza'
  | 'lamp'
  | 'nightLamp'
  | 'greenLight'
  | 'window'
  | 'city'
  | 'podium'
  | 'tower'
  | 'towerParts'
  | 'distant'
  | 'clockDial'
  | 'clockText'
  | 'mountain';

export type MaterialLibrary = Record<MaterialKey, Material>;

export type TimeOfDay = 'day' | 'night';

/** How UVs are generated for geometry using each material (see geometry.ts). */
export const MATERIAL_UV: Partial<Record<MaterialKey, { texture: TextureKey; worldSize: number }>> = {
  marbleFloor: { texture: 'marble', worldSize: TEXTURE_WORLD_SIZE.marble },
  marbleFloorInterior: { texture: 'marble', worldSize: TEXTURE_WORLD_SIZE.marble },
  marbleWhite: { texture: 'marble', worldSize: TEXTURE_WORLD_SIZE.marble * 0.75 },
  stone: { texture: 'stone', worldSize: TEXTURE_WORLD_SIZE.stone },
  stoneTrim: { texture: 'stone', worldSize: TEXTURE_WORLD_SIZE.stone },
  ceiling: { texture: 'ceiling', worldSize: TEXTURE_WORLD_SIZE.ceiling },
  kiswah: { texture: 'kiswah', worldSize: TEXTURE_WORLD_SIZE.kiswah },
  rock: { texture: 'rock', worldSize: TEXTURE_WORLD_SIZE.rock },
  rockDark: { texture: 'rock', worldSize: TEXTURE_WORLD_SIZE.rock * 0.62 },
  rosso: { texture: 'marble', worldSize: TEXTURE_WORLD_SIZE.marble * 0.6 },
  gatePattern: { texture: 'gatePattern', worldSize: TEXTURE_WORLD_SIZE.gatePattern },
  plaza: { texture: 'plaza', worldSize: TEXTURE_WORLD_SIZE.plaza },
  // Window rows on the towers: one repeat (6 × 10 windows) per 40 m.
  distant: { texture: 'tower', worldSize: 40 },
  tower: { texture: 'tower', worldSize: 40 },
  city: { texture: 'city', worldSize: 40 },
  podium: { texture: 'city', worldSize: 40 },
};

/** Materials used under the roofs, where the halls' lamps light them (see interior-light.ts). */
const INDOOR_KEYS: readonly MaterialKey[] = ['marbleWhite', 'stone', 'stoneTrim', 'stoneShadow', 'ceiling', 'plaster', 'gold', 'silver', 'brass', 'granite', 'rock', 'rockDark', 'rosso', 'darkStone', 'masa', 'masaCeiling', 'facade', 'gatePattern', 'nightLamp'];

export interface MaterialOptions {
  textures: Partial<Record<TextureKey, TextureSet>>;
  /** Whether image-based reflections are available (gold looks flat without them). */
  environmentMap: boolean;
  /** Silk sheen on the kiswah (a slightly more expensive material; off on the low tier). */
  richMaterials: boolean;
  /** The clock tower's dial and inscriptions (see clock-face.ts); plain faces without them. */
  clock?: { dial: Texture; inscriptions: Texture } | null;
  /** The lamps' light under the roofs, and what the floors mirror. */
  light?: InteriorLight | null;
  /** Whether the floors mirror their surroundings (off on the low tier). */
  mirrors?: boolean;
}

const KISWAH_SHEEN = '#5d5a57';

type StandardParams = ConstructorParameters<typeof MeshStandardMaterial>[0];

export function createMaterials(options: MaterialOptions): MaterialLibrary {
  const tex = options.textures;
  const metal = options.environmentMap ? 1 : 0.35;

  const standard = (params: StandardParams) => new MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...params });

  /**
   * Maps from a texture set. When the set is missing (painting failed), the material keeps a
   * sensible plain colour; when only detail maps are missing (low tier), the plain roughness
   * and metalness values apply.
   */
  const fromSet = (key: TextureKey, fallback: string, roughness: number, metalness = 0): StandardParams => {
    const set = tex[key];
    if (!set) return { color: new Color(fallback), roughness, metalness };
    const params: StandardParams = { map: set.map, color: new Color('#ffffff'), roughness, metalness };
    if (set.normalMap) {
      params.normalMap = set.normalMap;
      params.normalScale = new Vector2(set.normalStrength, set.normalStrength);
    }
    if (set.roughnessMap) {
      params.roughnessMap = set.roughnessMap;
      params.roughness = 1; // the map holds the actual values
    }
    if (set.metalnessMap && metalness > 0) {
      // The map marks where the gold and silver thread is; the scalar only scales it, and is
      // kept low without reflections, where full metal would look black.
      params.metalnessMap = set.metalnessMap;
      params.metalness = metal;
    }
    return params;
  };

  const kiswahParams = fromSet('kiswah', '#121213', 0.72);
  const kiswah = options.richMaterials
    ? new MeshPhysicalMaterial({
        ...kiswahParams,
        // Silk: a soft sheen that brightens at grazing angles.
        sheen: 1,
        sheenRoughness: 0.36,
        sheenColor: new Color(KISWAH_SHEEN),
      })
    : standard(kiswahParams);

  const library: MaterialLibrary = {
    // In full sun the white marble would burn out: its own tone is held back a little.
    marbleFloor: standard({ ...fromSet('marble', '#eceae5', 0.3), color: new Color('#dcdad5'), ...(tex.marble?.normalMap ? { normalScale: new Vector2(0.16, 0.16) } : {}) }),
    marbleFloorInterior: standard(fromSet('marble', '#eceae5', 0.4)),
    marbleWhite: standard(fromSet('marble', '#efede8', 0.36)),
    stone: standard(fromSet('stone', '#d6cfc2', 0.85)),
    stoneTrim: standard({ ...fromSet('stone', '#c4baa8', 0.75), color: new Color(tex.stone ? '#ded3be' : '#c4baa8') }),
    stoneShadow: standard({ color: new Color('#867e72'), roughness: 0.95 }),
    ceiling: standard(fromSet('ceiling', '#ebe4d4', 0.9)),
    // The carved plaster of the halls' arches and wall panels.
    plaster: standard(fromSet('plaster', '#efe6d4', 0.88)),
    dome: standard({ color: new Color('#cfcac0'), roughness: 0.55, side: DoubleSide }),
    kiswah,
    hizam: standard(fromSet('hizam', '#3a2f17', 0.42, 0.45 * metal)),
    sitara: standard(fromSet('sitara', '#2e2513', 0.45, 0.4 * metal)),
    gold: standard({ color: new Color('#d0a64a'), roughness: 0.28, metalness: metal }),
    silver: standard({ color: new Color('#d9dadc'), roughness: 0.22, metalness: metal }),
    // The Black Stone's fragments, polished by pilgrims' hands, in their duller paste.
    blackStone: standard(fromSet('blackStone', '#1b1815', 0.3)),
    // Maqam Ibrahim's gold-plated brass: paler and more polished than the Kaaba's gold.
    brass: standard({ color: new Color('#e2c47f'), roughness: 0.16, metalness: metal }),
    // Polished green granite (the trim round Maqam Ibrahim's base).
    granite: standard({ color: new Color('#2f4a3d'), roughness: 0.22 }),
    // Maqam Ibrahim's gilded grille: open between the bars (alpha), gold where it is solid.
    goldLattice: standard({
      ...(tex.lattice ? fromSet('lattice', '#e2c47f', 0.22) : { roughness: 0.22 }),
      // The grille's map is white where it is solid; the colour is the brass's.
      color: new Color('#e2c47f'),
      metalness: metal,
      alphaTest: 0.5,
      side: DoubleSide,
    }),
    glass: standard({
      color: new Color('#e3f1f8'),
      roughness: 0.06,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
    // Safa's brown-grey bedrock, polished here and there by hands; Marwah's darker stone.
    rock: standard({ ...fromSet('rock', '#8a7d6c', 0.8), color: new Color(tex.rock ? '#e2d8c9' : '#8a7d6c') }),
    rockDark: standard({ ...fromSet('rock', '#5c544d', 0.75), color: new Color(tex.rock ? '#dcd8d6' : '#5c544d') }),
    // The Mas'a: its sheet of marble, windows and balustrades (masa-textures.ts), its coffers, and the
    // red and black stone inlaid in its floor. The floors above the first light themselves.
    masa: standard({ ...fromSet('masa', '#e6dfd2', 0.34), alphaTest: 0.5, emissive: new Color('#6a5d48'), emissiveMap: tex.masa?.map ?? null }),
    masaCeiling: standard({ ...fromSet('masaCeiling', '#efe4d0', 0.85), emissive: new Color('#6a5d48'), emissiveMap: tex.masaCeiling?.map ?? null }),
    // The mosque's outside (facade-textures.ts); at night it glows with its own colours.
    facade: standard({ ...fromSet('facade', '#c9c4ba', 0.62), emissive: new Color('#000000'), emissiveMap: tex.facade?.map ?? null }),
    gatePattern: standard({ ...fromSet('gatePattern', '#e6dac0', 0.7), emissive: new Color('#000000'), emissiveMap: tex.gatePattern?.map ?? null }),
    rosso: standard({ ...fromSet('marble', '#54251f', 0.3), color: new Color('#5a2a23'), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    darkStone: standard({ color: new Color('#1b1815'), roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    plaza: standard(fromSet('plaza', '#c3c0b9', 0.7)),
    // Unlit: light fittings and the green markers read as glowing without any real lights.
    lamp: new MeshBasicMaterial({ color: new Color('#fff3d6') }),
    // Floodlights and minaret lamps: plain fittings by day, glowing at night.
    nightLamp: standard({ color: new Color('#d8d2c6'), roughness: 0.4, emissive: new Color('#ffe2b0'), emissiveIntensity: 0 }),
    greenLight: new MeshBasicMaterial({ color: new Color('#3ee07f') }),
    window: standard({ color: new Color('#39444c'), roughness: 0.12, metalness: 0.25 }),
    city: facing(tex.city, '#ffffff', '#e8dcc8'),
    podium: facing(tex.city, '#f2d3b0', '#d9b793'),
    tower: facing(tex.tower, '#ffffff', '#a59a86'),
    // The clock tower's crown in its own colours: dark stone, gilding, green glass (surroundings.ts).
    towerParts: ownLight(new MeshLambertMaterial({ vertexColors: true, fog: false })),
    // Far scenery ignores the fog (it would vanish) and is tinted with haze instead.
    // Distant towers keep a light, hazy tone even on their shaded sides (aerial perspective),
    // rather than turning into dark slabs against the sky.
    distant: facing(tex.tower, '#f4f2ee', '#a59a86', false),
    // The clock faces are lit (LEDs), so they are unlit here and ignore the haze.
    clockDial: new MeshBasicMaterial({ color: new Color(options.clock ? '#ffffff' : '#f6f1e4'), map: options.clock?.dial ?? null, fog: false }),
    clockText: new MeshBasicMaterial({
      map: options.clock?.inscriptions ?? null,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      fog: false,
      visible: Boolean(options.clock),
    }),
    mountain: new MeshLambertMaterial({ vertexColors: true, fog: false, map: tex.rock?.map ?? null }),
  };
  // Kept for the night view, when the towers' windows light up (see applyTimeOfDay).
  // The Mataf's rows of marble face the Kaaba (see mataf-floor.ts).
  if (tex.marble) applyMatafTiling(library.marbleFloor as MeshStandardMaterial);
  if (options.richMaterials) applyFolds(kiswah);
  if (options.light) {
    for (const key of INDOOR_KEYS) options.light.apply(library[key] as MeshStandardMaterial);
    options.light.apply(library.marbleFloor as MeshStandardMaterial, options.mirrors ? 'courtyard' : 'surface', 0.5);
    options.light.apply(library.marbleFloorInterior as MeshStandardMaterial, options.mirrors ? 'floor' : 'surface', 0.8);
  }
  return library;
}

/**
 * Swaps a material's textures for a new set (used when the kiswah photographs arrive), keeping
 * the same reflection settings. The caller frees the textures it replaces.
 */
export function replaceTextureSet(
  library: MaterialLibrary,
  key: MaterialKey,
  set: TextureSet,
  options: { environmentMap: boolean; metallic: boolean; roughness?: number }
): void {
  const material = library[key] as MeshStandardMaterial;
  material.map = set.map;
  material.color.set('#ffffff');
  material.normalMap = set.normalMap ?? null;
  if (set.normalMap) material.normalScale.set(set.normalStrength, set.normalStrength);
  material.roughnessMap = set.roughnessMap ?? null;
  material.roughness = set.roughnessMap ? 1 : (options.roughness ?? 0.45);
  const metal = options.environmentMap ? 1 : 0.35;
  material.metalnessMap = options.metallic ? (set.metalnessMap ?? null) : null;
  material.metalness = options.metallic ? (set.metalnessMap ? metal : 0.4 * metal) : 0;
  material.needsUpdate = true;
}

interface FacingMaps {
  day: Texture | null;
  night: Texture | null;
  /** What it gives back by day: white through its own picture, or a plain tone without one. */
  plain: string;
}

/** Lets a material that takes its colour from the vertices give back a share of that colour (its `emissive`). */
function ownLight(material: MeshLambertMaterial): MeshLambertMaterial {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;');
  };
  return material;
}

/** A building's front: its picture by day, its lit windows at night (applyTimeOfDay changes them over). */
function facing(set: TextureSet | undefined, tint: string, bare: string, fog = true): MeshLambertMaterial {
  const day = set?.map ?? null;
  const night = set?.emissiveMap ?? null;
  const material = new MeshLambertMaterial({ color: new Color(tint), map: day, emissiveMap: day, emissive: new Color('#565656'), fog });
  Object.assign(material.userData, { day, night, plain: day ? '#ffffff' : bare, tint: day ? tint : bare });
  return material;
}

/**
 * Night: the courtyard façades, domes and minarets are floodlit. Instead of dozens of real
 * lights (far too slow on phones), outdoor stone gets a warm glow, the light fittings and the
 * city's windows light up, and the distant towers become dark silhouettes.
 */
const NIGHT_GLOW: Partial<Record<MaterialKey, string>> = {
  stone: '#5f5240',
  stoneTrim: '#6a5a42',
  facade: '#7d6d55',
  gatePattern: '#8a7654',
  dome: '#4c4438',
  marbleWhite: '#38352f',
  marbleFloor: '#1b1b1a',
  plaza: '#0f0e0c',
  rock: '#2a2219',
};

export function applyTimeOfDay(library: MaterialLibrary, time: TimeOfDay): void {
  const night = time === 'night';
  for (const [key, glow] of Object.entries(NIGHT_GLOW) as [MaterialKey, string][]) {
    (library[key] as MeshStandardMaterial).emissive.set(night ? glow : '#000000');
  }
  (library.nightLamp as MeshStandardMaterial).emissiveIntensity = night ? 2.2 : 0;
  // Buildings give back a little of their own colour by day, so that their shaded sides stay as light as
  // haze makes them; at night only their windows do.
  for (const key of ['city', 'podium', 'tower', 'distant'] as const) {
    const material = library[key] as MeshLambertMaterial;
    const { day, night: lit, plain } = material.userData as FacingMaps;
    material.emissiveMap = night ? lit : day;
    material.emissive.set(night ? (lit ? '#ffffff' : '#1b1e28') : plain).multiplyScalar(night ? 1 : 0.34);
    material.color.set(night ? '#5a5d68' : (material.userData.tint as string));
  }
  (library.towerParts as MeshLambertMaterial).emissive.set('#ffffff').multiplyScalar(night ? 0.2 : 0.34);
  (library.mountain as MeshLambertMaterial).color.set(night ? '#5c6070' : '#ffffff');

  // At night the Kaaba is floodlit from the roofs and minarets all round: the silk stays black,
  // its woven pattern catching the light only faintly, while the gold-embroidered belt and door
  // curtain shine. The one steep "floodlight" here leaves the walls unlit, so the cloth gives
  // off a little light in its own pattern (enough to stand out from the night sky, never grey),
  // the embroidery glows warm through its own gold, and the cool night sky reflects less.
  const kiswah = library.kiswah as MeshStandardMaterial;
  const pattern = night ? kiswah.map : null;
  if (kiswah.emissiveMap !== pattern) {
    kiswah.emissiveMap = pattern;
    kiswah.needsUpdate = true;
  }
  kiswah.emissive.set(night ? (pattern ? '#f6f1ea' : '#0c0c0d') : '#000000');
  kiswah.emissiveIntensity = night && pattern ? 2.1 : 1;
  if (kiswah instanceof MeshPhysicalMaterial) kiswah.sheenColor.set(night ? '#4a4846' : KISWAH_SHEEN);
  setEnvironmentScale(kiswah, 'kiswah', night ? 0.45 : 1);
  // The Black Stone's silver frame has only the night sky to mirror: the floodlights keep it silver.
  (library.silver as MeshStandardMaterial).emissive.set(night ? '#4a4845' : '#000000');
  for (const key of ['hizam', 'sitara'] as const) {
    const embroidery = library[key] as MeshStandardMaterial;
    // By day the thread gives back a little of its own colour too: gold in the walls' shade still shines.
    if (embroidery.emissiveMap !== embroidery.map) {
      embroidery.emissiveMap = embroidery.map;
      embroidery.needsUpdate = true;
    }
    embroidery.emissive.set(!embroidery.map ? '#000000' : night ? '#ffcf8a' : '#fff0d8');
    embroidery.emissiveIntensity = night ? 0.9 : key === 'hizam' ? 0.24 : 0.08;
  }
}

/** How strongly each surface reflects the sky. Indoors much less: the sky map knows nothing
 *  about roofs, and full-strength reflections would tint the halls' floors blue. */
const ENV_INTENSITY: Partial<Record<MaterialKey, number>> = {
  marbleFloor: 0.5,
  marbleFloorInterior: 0.08,
  ceiling: 0.05,
  masa: 0.1,
  masaCeiling: 0.05,
  rosso: 0.12,
  darkStone: 0.12,
  rockDark: 0.12,
  plaster: 0.08,
  kiswah: 0.22,
  gold: 0.9,
  goldLattice: 0.9,
  brass: 0.7,
  granite: 0.6,
  silver: 0.9,
  blackStone: 0.7,
  hizam: 0.5,
  sitara: 0.85,
  glass: 0.8,
  nightLamp: 0.2,
  window: 0.8,
};

/** Scales a material's reflections (kept when the environment map is replaced). */
function setEnvironmentScale(material: MeshStandardMaterial, key: MaterialKey, scale: number): void {
  material.userData.environmentScale = scale;
  material.envMapIntensity = (ENV_INTENSITY[key] ?? 0.35) * scale;
}

export function applyEnvironmentMap(library: MaterialLibrary, texture: Texture | null): void {
  for (const [key, material] of Object.entries(library) as [MaterialKey, Material][]) {
    if (!(material instanceof MeshStandardMaterial)) continue;
    const changed = Boolean(material.envMap) !== Boolean(texture);
    material.envMap = texture;
    material.envMapIntensity = (ENV_INTENSITY[key] ?? 0.35) * ((material.userData.environmentScale as number | undefined) ?? 1);
    // Swapping one environment map for another needs no shader change; adding or removing one does.
    if (changed) material.needsUpdate = true;
  }
}

export function disposeMaterials(library: MaterialLibrary): void {
  for (const material of Object.values(library)) material.dispose();
}

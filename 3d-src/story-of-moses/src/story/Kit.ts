/** What every scene of the story is made with: materials, figures and dust, each made once and shared. */
import { type BufferGeometry, Color, Group, type Material, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { type SurfaceKind, createSurface } from '../build/surfaces';
import { fit } from '../controls/solid/fit';
import { connectFog } from '../gfx/fog';
import { Puffs } from '../gfx/puffs';
import { castAsSheet } from '../gfx/shadowOffset';
import type { QualityProfile } from '../core/types';
import { type Model, animalModel } from '../figures/Company';
import type { Footprints } from '../figures/Footprints';
import { camelWithPack, donkeyWithPack, horseWithRider } from '../figures/loads';
import type { FigureMaterials } from '../figures/material';
import { type MusaPose, buildMusa, isMusa } from '../figures/musa';
import { PERSON } from '../figures/people';
import { POSES, type PoseName, buildPose } from '../figures/poses';
import { type SharedUniforms, kitUniforms } from '../world/sharedUniforms';
import type { LightPool } from './LightPool';

export type ModelName = keyof typeof PERSON | PoseName | MusaPose | 'packed camel' | 'packed donkey' | 'rider' | 'sheep' | 'goat' | 'cattle' | 'cow' | 'yellow cow' | 'donkey' | 'camel' | 'horse';

/** Coats for a cow: the darkest and the lightest hair. */
const COWS = [new Color(0.16, 0.085, 0.045), new Color(0.5, 0.33, 0.2)] as const;
/** Bright yellow, pleasing to those who look (2:69). */
const YELLOW = [new Color(0.66, 0.33, 0.02), new Color(1.0, 0.7, 0.1)] as const;

/** The same animal with another coat; hooves, horns, muzzle and eyes keep their colour. */
function coat(m: Model, name: string, [dark, pale]: readonly [Color, Color]): Model {
  const c = new Color();
  const to = new Color();
  for (const g of m.tiers) {
    const C = g.getAttribute('color');
    const P = g.getAttribute('position');
    for (let i = 0; i < C.count; i++) {
      c.setRGB(C.getX(i), C.getY(i), C.getZ(i));
      const light = (c.r + c.g + c.b) / 3;
      // Reddish hair only: horn is pale and hoof and eye are nearly grey.
      const hair = c.r > c.b * 1.9 && light < 0.3 && P.getY(i) > 0.16;
      if (hair) {
        to.copy(dark).lerp(pale, Math.min(1, light * 5.5));
        C.setXYZ(i, to.r, to.g, to.b);
      }
    }
    C.needsUpdate = true;
  }
  return { ...m, name };
}

export interface KitOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  materials: FigureMaterials;
  prints: Footprints;
  people: readonly Model[];
  lights: LightPool;
}

export class Kit {
  readonly shared: SharedUniforms;
  readonly quality: QualityProfile;
  readonly materials: FigureMaterials;
  readonly prints: Footprints;
  readonly lights: LightPool;
  readonly uniforms: ReturnType<typeof kitUniforms>;
  /** Dust, smoke and flying lumps of every scene. */
  readonly puffs: Puffs;
  /** 1.25 at high quality, less below: how finely round things are turned. */
  readonly detail: number;
  readonly fine: boolean;
  private readonly people: readonly Model[];
  private readonly models = new Map<ModelName, Model>();
  private readonly surfaces = new Map<string, Material>();

  constructor(o: KitOptions) {
    this.shared = o.shared;
    this.quality = o.quality;
    this.materials = o.materials;
    this.prints = o.prints;
    this.lights = o.lights;
    this.people = o.people;
    this.uniforms = kitUniforms(o.shared);
    this.detail = o.quality.level === 'high' ? 1.25 : o.quality.level === 'medium' ? 0.9 : 0.6;
    this.fine = o.quality.level === 'high';
    this.puffs = new Puffs(this.uniforms, 1400 * o.quality.particleScale);
  }

  model(name: ModelName): Model {
    let m = this.models.get(name);
    if (!m) {
      const { level } = this.quality;
      const fine = level === 'high' ? 1.35 : level === 'medium' ? 1.7 : 2.3;
      if (name in PERSON) m = this.people[PERSON[name as keyof typeof PERSON]];
      else if ((POSES as readonly string[]).includes(name)) m = buildPose(name as PoseName, fine);
      else if (isMusa(name)) m = buildMusa(name, fine * 0.92);
      else if (name === 'packed camel') m = camelWithPack(fine);
      else if (name === 'packed donkey') m = donkeyWithPack(fine);
      else if (name === 'rider') m = horseWithRider(fine);
      else if (name === 'cow' || name === 'yellow cow') m = coat(animalModel('cattle', fine, 2.6), name, name === 'cow' ? COWS : YELLOW);
      else m = animalModel(name, fine, 2.6);
      this.models.set(name, m);
    }
    return m;
  }

  /** The material of a surface; heights count from the foot of the thing itself. */
  surface(kind: SurfaceKind): Material {
    let m = this.surfaces.get(kind);
    if (!m) {
      m = createSurface(this.uniforms, kind, {
        above: 'position.y',
        ...(kind === 'dark' && { vertexPars: 'attribute float aGlow;' }),
      });
      m.customProgramCacheKey = () => `story:${kind}`;
      this.surfaces.set(kind, m);
    }
    return m;
  }

  /** One mesh out of many pieces of the same surface. */
  solid(kind: SurfaceKind, pieces: BufferGeometry[], shadow = true): Mesh {
    // Measured piece by piece, before they become one.
    const room = pieces.flatMap((p) => fit(p));
    const g = pieces.length === 1 ? pieces[0] : mergeGeometries(pieces);
    if (!g) throw new Error(`could not merge ${kind}`);
    if (pieces.length > 1) for (const p of pieces) p.dispose();
    const m = this.mesh(g, this.surface(kind), shadow);
    m.userData.room = room;
    return m;
  }

  mesh(g: BufferGeometry, material: Material, shadow = true): Mesh {
    const mesh = new Mesh(g, material);
    mesh.castShadow = shadow && this.quality.shadows;
    mesh.receiveShadow = true;
    castAsSheet(mesh);
    return mesh;
  }

  /** Haze on whatever has just been made. */
  connect(root: Group): void {
    connectFog(root, this.shared);
  }

  dispose(): void {
    for (const m of this.surfaces.values()) m.dispose();
    for (const [name, m] of this.models) if (!(name in PERSON)) for (const g of m.tiers) g.dispose();
    this.puffs.dispose();
  }
}

export const hex = (h: number): Color => new Color().setHex(h);

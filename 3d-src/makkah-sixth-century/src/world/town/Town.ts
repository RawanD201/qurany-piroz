/** Turns building plans into meshes, one per surface and square of ground, with their lamps. */
import { Group, Mesh, type Material } from 'three';
import { createSurface, type SurfaceKind } from '../../build/surfaces';
import type { FrameContext, Obstacle, QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../../core/uniforms';
import { NIGHT_LIGHT_GLSL, nightUniforms, type LampSpot } from '../../gfx/nightLight';
import { Lamps } from '../Lamps';
import { HouseBuilder, type Glow, type TownStyle } from './HouseBuilder';
import type { Building } from './building';
import { PieceCollector } from './pieces';
import { castAsSheet } from '../../gfx/shadowOffset';

/** Small things are left out from farther away than this. */
const FINE_SEEN = 130;
/** Beams, shutters, awnings and jars: beyond this they are finer than a pixel or two. */
const TRIM_SEEN = 520;
const TRIM: ReadonlySet<SurfaceKind> = new Set<SurfaceKind>(['wood', 'cloth', 'clay']);

/** A building surface that also catches lamplight and the glow of the symbolic light. */
export function townSurface(u: SharedUniforms, kind: SurfaceKind): Material {
  const dark = kind === 'dark';
  const m = createSurface(u, kind, {
    above: 'position.y - aBase',
    vertexPars: `attribute float aBase;${dark ? '\nattribute float aGlow;\nvarying float vGlow;' : ''}`,
    vertexPosition: dark ? 'vGlow = aGlow;' : '',
    fragmentPars: `${NIGHT_LIGHT_GLSL}${dark ? '\nvarying float vGlow;' : ''}`,
    emissive: `totalEmissiveRadiance += diffuseColor.rgb * nightGlow(vSetPos, normalize(vSetNor), vAbove);${dark ? '\ntotalEmissiveRadiance += vec3(1.0, 0.4, 0.11) * vGlow * uLamps * (0.1 + 0.6 * exp(-pow(vAbove - 1.25, 2.0) * 0.9)) * (0.75 + 0.5 * texture2D(uNoiseTex, vSetPos.xz * 0.7 + vSetPos.y * 0.45).r);' : ''}`,
    uniforms: nightUniforms(u),
  });
  m.customProgramCacheKey = () => `town:${kind}`;
  return m;
}

export interface TownOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  style: TownStyle;
  buildings: readonly Building[];
  ground: (x: number, z: number) => number;
  /** Whether there is room for a bench or a ladder there. */
  room?: (x: number, z: number, r: number) => boolean;
  /** Told what stands about the houses, before anything more is added. */
  onBuilt?: (solids: readonly Obstacle[]) => void;
  /** Adds more pieces (walls, gates, churches) to the same meshes, and says where their lamps burn. */
  extra?: (out: PieceCollector) => Glow[];
  tile?: number;
  /** Not drawn at all from farther away than this. */
  reach?: number;
}

export class Town {
  readonly object = new Group();
  /** Meshes that can be pointed at. */
  readonly pickables: Mesh[] = [];
  /** Where lamplight falls on the ground. */
  readonly spots: LampSpot[] = [];
  private readonly fine: Mesh[] = [];
  private readonly trim: Mesh[] = [];
  private readonly materials: Material[] = [];
  private readonly lamps: Lamps;
  private readonly reach: number;

  constructor(o: TownOptions) {
    this.reach = o.reach ?? Infinity;
    const out = new PieceCollector(o.tile);
    const builder = new HouseBuilder(out, o.ground, o.style, o.buildings, o.room);
    o.onBuilt?.(builder.solids);
    const glows = [...builder.glows, ...(o.extra?.(out) ?? [])];
    const mats = new Map<SurfaceKind, Material>();
    for (const { kind, tier, geometry } of out.build()) {
      let mat = mats.get(kind);
      if (!mat) {
        mats.set(kind, (mat = townSurface(o.uniforms, kind)));
        this.materials.push(mat);
      }
      const mesh = new Mesh(geometry, mat);
      mesh.name = `town-${kind}`;
      mesh.castShadow = o.quality.shadows && tier === 'main' && kind !== 'dark' && kind !== 'clay';
      castAsSheet(mesh);
      mesh.receiveShadow = o.quality.shadows;
      mesh.matrixAutoUpdate = false;
      this.object.add(mesh);
      if (tier === 'fine') this.fine.push(mesh);
      else {
        this.pickables.push(mesh);
        if (TRIM.has(kind)) this.trim.push(mesh);
      }
    }
    for (const g of glows) this.spots.push(spotOf(g));
    this.lamps = new Lamps(glows.map((g) => ({ x: g.x, y: g.y, z: g.z, size: 0.42 * g.size })), o.uniforms);
    this.object.add(this.lamps.mesh);
  }

  update(ctx: FrameContext): void {
    const eye = ctx.camera.position;
    const within = (m: Mesh, reach: number): boolean => {
      const ball = m.geometry.boundingSphere!;
      return ball.center.distanceTo(eye) < ball.radius + reach;
    };
    if (this.reach < Infinity) for (const m of this.pickables) m.visible = within(m, this.reach);
    for (const m of this.fine) m.visible = within(m, FINE_SEEN);
    for (const m of this.trim) m.visible = within(m, TRIM_SEEN);
  }

  dispose(): void {
    this.lamps.dispose();
    this.object.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}

function spotOf(g: Glow): LampSpot {
  return { x: g.x + g.dx * (0.6 + g.size), z: g.z + g.dz * (0.6 + g.size), reach: 5 + 6 * g.size, strength: 0.28 + 0.42 * g.size };
}

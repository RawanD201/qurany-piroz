/**
 * The houses, towers, walls, wells and stalls of the oasis, in squares of ground. Every
 * square is there from the start in a coarse form that is enough for far away; when the
 * visitor comes near, its fine form is built, a little in each frame, and the coarse one
 * steps back. Fine squares that have been left far behind are given back. The coarse forms
 * of many squares are drawn as one (Block), so that the whole oasis takes few draw calls.
 */
import { Group, Mesh, type BufferAttribute, type BufferGeometry, type Material, type MeshDepthMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createSurface, frondShadow, type SurfaceKind } from '../../build/surfaces';
import type { FrameContext, Obstacle, QualityLevel, QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../../core/uniforms';
import { connectFogTo } from '../../gfx/fog';
import { NIGHT_LIGHT_GLSL, nightUniforms, type LampSpot } from '../../gfx/nightLight';
import { castAsSheet } from '../../gfx/shadowOffset';
import { Lamps } from '../Lamps';
import { HouseBuilder, type Glow, type TownStyle } from './HouseBuilder';
import type { Building } from './building';
import { PieceCollector, type Batch, type Tier } from './pieces';
import type { Thing } from './things';

/** Side of a square. */
const TILE = 80;
/** Squares along the side of a block, whose coarse forms are drawn together. */
const BLOCK = 6;
/** Small things are left out from farther away than this. */
const FINE_SEEN = 95;

/** A building surface that also catches lamplight. */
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
  things: readonly Thing[];
  ground: (x: number, z: number) => number;
}

/** Some of the triangles of a mesh, which can be left out and put back. */
interface Part {
  index: BufferAttribute;
  start: number;
  /** The corners of its triangles. */
  full: Uint32Array;
}

interface Square {
  x: number;
  z: number;
  r: number;
  buildings: Building[];
  things: Thing[];
  /** Where its coarse form lies in the meshes of its block. */
  coarse: Part[];
  /** Whether that is what is drawn. */
  far: boolean;
  fine: Mesh[] | null;
  /** Those of the fine meshes that are only seen from close by. */
  small: Mesh[];
  /** When it was last near. */
  seen: number;
  /** What stands about its houses has been told of. */
  told: boolean;
  /** Where there was room for it, in the order in which that was asked. */
  room: boolean[];
}

export class Town {
  readonly object = new Group();
  /** Where lamplight falls on the ground. */
  readonly spots: LampSpot[] = [];
  /** Told what stands about the houses of a square, once that is built. */
  onBuilt: ((solids: readonly Obstacle[]) => void) | null = null;
  /** Whether there is room for such a thing: not on a lane, nor where somebody stands. */
  room: (x: number, z: number, r: number) => boolean = () => true;
  private readonly squares: Square[] = [];
  private readonly materials = new Map<SurfaceKind, Material>();
  private readonly lamps: Lamps;
  private leaves: MeshDepthMaterial | null = null;
  private readonly level: QualityLevel;
  private readonly reach: number;
  private readonly keep: number;
  private tick = 0;

  constructor(private readonly o: TownOptions) {
    this.object.name = 'town';
    this.level = o.quality.level === 'low' ? 'medium' : o.quality.level;
    this.reach = o.quality.level === 'high' ? 150 : o.quality.level === 'medium' ? 110 : 75;
    this.keep = o.quality.level === 'high' ? 46 : 30;
    const map = new Map<string, Square>();
    const square = (x: number, z: number): Square => {
      const [i, j] = [Math.floor(x / TILE), Math.floor(z / TILE)];
      const key = `${i},${j}`;
      let s = map.get(key);
      if (!s) {
        s = { x: (i + 0.5) * TILE, z: (j + 0.5) * TILE, r: TILE * 0.75, buildings: [], things: [], coarse: [], far: true, fine: null, small: [], seen: 0, told: false, room: [] };
        map.set(key, s);
        this.squares.push(s);
      }
      return s;
    };
    for (const b of o.buildings) square(b.x, b.z).buildings.push(b);
    for (const t of o.things) square(t.x, t.z).things.push(t);
    const glows: Glow[] = [];
    const blocks = new Map<string, Square[]>();
    for (const s of this.squares) {
      const key = `${Math.floor(s.x / TILE / BLOCK)},${Math.floor(s.z / TILE / BLOCK)}`;
      const b = blocks.get(key);
      if (b) b.push(s);
      else blocks.set(key, [s]);
    }
    for (const b of blocks.values()) this.block(b, glows);
    for (const g of glows) this.spots.push(spotOf(g));
    this.lamps = new Lamps(glows.map((g) => ({ x: g.x, y: g.y, z: g.z, size: 0.42 * g.size })), o.uniforms);
    this.object.add(this.lamps.mesh);
  }

  private material(kind: SurfaceKind): Material {
    let m = this.materials.get(kind);
    if (!m) {
      this.materials.set(kind, (m = townSurface(this.o.uniforms, kind)));
      // Some are first needed long after the scene has been put together.
      connectFogTo(m, this.o.uniforms);
    }
    return m;
  }

  private pieces(s: Square, level: QualityLevel, glows: Glow[] | null): Batch[] {
    const { o } = this;
    const out = new PieceCollector(1e6, level === 'low');
    // Built a second time, a square looks as it did before: what was found then still holds.
    const { room } = s;
    let asked = 0;
    const builder = new HouseBuilder(out, o.ground, o.style, level === 'low' ? undefined : (x, z, r) => (s.told ? room[asked++] : (room[room.length] = this.room(x, z, r))));
    for (const b of s.buildings) builder.building(b, level);
    for (const t of s.things) t.make(out, level);
    glows?.push(...builder.glows);
    if (level !== 'low' && !s.told) {
      s.told = true;
      this.onBuilt?.(builder.solids);
    }
    return out.build();
  }

  private mesh(geometry: BufferGeometry, kind: SurfaceKind, tier: Tier, name: string): Mesh {
    const { shadows, level } = this.o.quality;
    const mesh = new Mesh(geometry, this.material(kind));
    mesh.name = `town-${name}-${kind}`;
    mesh.castShadow = shadows && tier === 'main' && kind !== 'dark' && (kind !== 'clay' || level === 'high');
    if (kind === 'frond') mesh.customDepthMaterial = this.leaves ??= frondShadow();
    castAsSheet(mesh);
    mesh.receiveShadow = shadows;
    mesh.matrixAutoUpdate = false;
    this.object.add(mesh);
    return mesh;
  }

  /** The coarse forms of several squares, in one mesh for each surface. */
  private block(squares: readonly Square[], glows: Glow[]): void {
    const kinds = new Map<SurfaceKind, Array<{ s: Square; geometry: BufferGeometry }>>();
    for (const s of squares) {
      for (const { kind, geometry } of this.pieces(s, 'low', glows)) {
        const list = kinds.get(kind);
        if (list) list.push({ s, geometry });
        else kinds.set(kind, [{ s, geometry }]);
      }
    }
    for (const [kind, list] of kinds) {
      const geometry = mergeGeometries(list.map((l) => l.geometry));
      if (!geometry?.index) throw new Error(`could not merge ${kind}`);
      geometry.computeBoundingSphere();
      let start = 0;
      for (const { s, geometry: g } of list) {
        const n = g.index!.count;
        s.coarse.push({ index: geometry.index, start, full: Uint32Array.from(geometry.index.array.subarray(start, start + n)) });
        start += n;
        g.dispose();
      }
      this.mesh(geometry, kind, 'main', 'far');
    }
  }

  private showFar(s: Square, on: boolean): void {
    if (s.far === on) return;
    s.far = on;
    for (const { index, start, full } of s.coarse) {
      if (on) index.array.set(full, start);
      else index.array.fill(0, start, start + full.length);
      index.addUpdateRange(start, full.length);
      index.needsUpdate = true;
    }
  }

  private drop(s: Square): void {
    for (const m of s.fine ?? []) {
      this.object.remove(m);
      m.geometry.dispose();
    }
    s.fine = null;
    s.small = [];
  }

  /** Builds what is near at once, for a visitor who has just been set down there. */
  settle(x: number, z: number): void {
    for (const s of this.squares) if (Math.hypot(s.x - x, s.z - z) < 95 && !s.fine) this.refine(s);
  }

  private refine(s: Square): void {
    s.fine = [];
    s.small = [];
    for (const { kind, tier, geometry } of this.pieces(s, this.level, null)) {
      const mesh = this.mesh(geometry, kind, tier, tier);
      s.fine.push(mesh);
      if (tier === 'fine') s.small.push(mesh);
    }
    s.seen = this.tick;
  }

  update(ctx: FrameContext): void {
    const eye = ctx.camera.position;
    this.tick++;
    let next: Square | null = null;
    let least = Infinity;
    let built = 0;
    const high = Math.max(0, eye.y - this.o.ground(eye.x, eye.z) - 2);
    for (const s of this.squares) {
      const d = Math.max(0, Math.hypot(s.x - eye.x, s.z - eye.z) - s.r) + high * 0.8;
      if (d < this.reach) {
        s.seen = this.tick;
        if (!s.fine && d < least) [least, next] = [d, s];
      }
      const near = s.fine !== null && d < this.reach * 1.15;
      this.showFar(s, !near);
      if (s.fine) {
        built++;
        for (const m of s.fine) m.visible = near;
        if (near) for (const m of s.small) m.visible = d < FINE_SEEN;
      }
    }
    if (next && this.tick % 2 === 0) this.refine(next);
    if (built > this.keep) {
      let old: Square | null = null;
      for (const s of this.squares) if (s.fine && s.seen < this.tick - 60 && (!old || s.seen < old.seen)) old = s;
      if (old) this.drop(old);
    }
  }

  dispose(): void {
    this.lamps.dispose();
    this.object.traverse((q) => {
      if (q instanceof Mesh) q.geometry.dispose();
    });
    for (const m of this.materials.values()) m.dispose();
    this.leaves?.dispose();
    this.object.removeFromParent();
  }
}

function spotOf(g: Glow): LampSpot {
  return { x: g.x + g.dx * (0.6 + g.size), z: g.z + g.dz * (0.6 + g.size), reach: 5 + 6 * g.size, strength: 0.28 + 0.42 * g.size };
}

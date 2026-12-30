/**
 * Plants and boulders standing on the land: instanced, grouped into squares so
 * that those out of view are skipped, and drawn with simpler shapes far away.
 * They sway in the wind and let sunlight through their leaves.
 * Shapes: geometry.ts · leaf atlas: leafTexture.ts.
 */
import {
  type BufferGeometry,
  Color,
  type DataTexture,
  DoubleSide,
  Euler,
  Group,
  type IUniform,
  InstancedMesh,
  type Material,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { SurfaceUniforms } from '../gfx/uniforms';
import { buildAcacia, buildCypress, buildOlive, buildOliveSpeck, buildPalm, buildPalmMid, buildPalmSpeck, buildRock, buildShrub, buildTuft } from './geometry';
import { createLeafTexture } from './leafTexture';
import { castAsSheet } from '../gfx/shadowOffset';
import type { Obstacle } from '../core/types';
import { BUMP_GLSL } from '../gfx/glsl';

export interface PlantUniforms extends SurfaceUniforms {
  /** Toward the sun or the moon, and its light. */
  uSunDir: IUniform<Vector3>;
  uSunColor: IUniform<Color>;
}

export type PlantKind = 'olive' | 'palm' | 'cypress' | 'acacia' | 'shrub' | 'tuft' | 'rock';

export interface Plant {
  x: number;
  z: number;
  scale: number;
  rot: number;
  /** Darker or paler than others of its kind. */
  tone?: number;
}

export interface FloraOptions {
  uniforms: PlantUniforms;
  level: 'low' | 'medium' | 'high';
  shadows: boolean;
  plants: Partial<Record<PlantKind, readonly Plant[]>>;
  ground: (x: number, z: number) => number;
  /** Side of the squares, and how far (metres) the finer shapes are drawn. */
  chunk?: number;
  far?: number;
  /** Further changes to the finished materials (light of the surroundings). */
  finish?: (material: MeshStandardMaterial, name: string) => void;
}

interface Patch {
  near: InstancedMesh;
  far: InstancedMesh | null;
  /** For the slopes across the valley. */
  speck: InstancedMesh | null;
  x: number;
  y: number;
  z: number;
  r: number;
  /** From here on nothing of it can be seen. */
  gone: number;
  speckAt: number;
  crowd: Crowd | null;
}

/** Sixteen squares of distant trees, drawn as one. */
interface Crowd {
  mesh: InstancedMesh;
  x: number;
  y: number;
  z: number;
  r: number;
  drawn: boolean;
}

/** From here on a tree is only a few pixels high; palms, which stand by the thousand, are simpler sooner. */
const SPECK_AT = 480;
const PALM_SPECK_AT = 190;
/** Distances (metres) at which each kind is smaller than a pixel. */
const GONE_AT: Record<PlantKind, number> = { olive: 6500, palm: 8000, cypress: 8000, acacia: 4200, shrub: 1400, tuft: 420, rock: 1400 };

/** The bark of a palm: rows of cut leaf bases, each standing out over the next, on the bent trunk of buildPalm. */
const PALM_BARK = /* glsl */ `
float palmBump = 0.0;
if (vLeaf < 0.2) {
  float bent = vTrunk.y / 9.0;
  float round = atan(vTrunk.z, vTrunk.x - 1.1 * bent * bent) / 6.2831853;
  vec2 b = vec2(round * 9.0, vTrunk.y / 0.17);
  float row = floor(b.y);
  b.x += 0.5 * mod(row, 2.0);
  vec2 f = vec2(fract(b.x) - 0.5, fract(b.y));
  float clear = 1.0 - smoothstep(0.12, 0.5, fwidth(b.y));
  // Each base is broad below and narrow at the cut above.
  float half_ = mix(0.5, 0.3, f.y);
  float body = smoothstep(half_, half_ - 0.14, abs(f.x)) * smoothstep(1.0, 0.86, f.y) * smoothstep(0.0, 0.1, f.y);
  float cut = body * smoothstep(0.72, 0.8, f.y);
  float fibre = texture2D(uNoiseTex, vec2(round * 7.0, vTrunk.y * 0.35)).a;
  float each = fract(sin(dot(vec2(floor(b.x), row), vec2(12.99, 78.23))) * 43758.5);
  vec3 bark = diffuseColor.rgb * mix(0.42, 1.0, body) * (0.72 + each * 0.4) * (0.7 + fibre * 0.6);
  bark = mix(bark, diffuseColor.rgb * vec3(1.55, 1.42, 1.25) * (0.8 + each * 0.3), cut * 0.7);
  diffuseColor.rgb = mix(diffuseColor.rgb * 0.82, bark, clear);
  palmBump = (body * (0.35 + 0.65 * f.y) * 0.035 + fibre * 0.006) * clear;
}`;

function plantShader(u: PlantUniforms, strength: number, height: number, palm = false) {
  return (shader: WebGLProgramParametersWithUniforms): void => {
    Object.assign(shader.uniforms, { uTime: u.uTime, uWindV: u.uWindV, uNoiseTex: u.uNoiseTex, uSunDir: u.uSunDir, uSunColor: u.uSunColor });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLeaf;\nuniform float uTime;\nuniform vec2 uWindV;\nvarying float vLeaf;\nvarying vec3 vPlant;\nvarying vec3 vTrunk;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vLeaf = aLeaf;
vTrunk = position;
vec3 vegOrigin = instanceMatrix[3].xyz;
float vegH = clamp(position.y / ${height.toFixed(2)}, 0.0, 1.5);
float vegPhase = vegOrigin.x * 0.13 + vegOrigin.z * 0.17;
float vegW = length(uWindV);
float vegGust = sin(uTime * (1.1 + vegW * 1.6) + vegPhase) * 0.6 + sin(uTime * 2.7 + vegPhase * 1.7) * 0.25;
vec2 vegDir = vegW > 0.001 ? uWindV / vegW : vec2(1.0, 0.0);
transformed.xz += vegDir * vegH * vegH * ${strength.toFixed(3)} * (0.15 + vegW * 1.4) * (0.6 + vegGust);
// Leaves flutter on their own, each a little out of step.
float flutter = step(0.75, aLeaf) * (0.02 + vegW * 0.075) * ${(height / 6).toFixed(3)};
transformed += flutter * vec3(sin(uTime * 5.1 + position.x * 7.0 + vegPhase), sin(uTime * 6.3 + position.z * 6.0), cos(uTime * 4.7 + position.y * 6.0));
vPlant = (instanceMatrix * vec4(transformed, 1.0)).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uNoiseTex;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nvarying float vLeaf;\nvarying vec3 vPlant;\nvarying vec3 vTrunk;\n${palm ? BUMP_GLSL : ''}`)
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
#ifdef USE_MAP
// Distant sprigs average out to thin alpha: keep their cover.
diffuseColor.a = vLeaf > 0.75 ? min(1.0, diffuseColor.a * (1.0 + 0.55 * smoothstep(40.0, 260.0, length(vViewPosition)))) : 1.0;
#endif`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.72 + texture2D(uNoiseTex, vPlant.xz * 0.06 + vPlant.y * 0.05).r * 0.56;' + (palm ? PALM_BARK : ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (palm ? 'if (vLeaf < 0.2) normal = bumped(normal, -vViewPosition, palmBump);' : ''))
      // Cards are lit as part of the crown, whichever side faces the viewer.
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (vLeaf > 0.25) normal = normalize(vNormal);')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
if (vLeaf > 0.2) {
  // Light that has bounced and filtered through the crown lifts its shaded side.
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.9, 1.0, 0.8) * uSunColor * (max(uSunDir.y, 0.0) * 0.13 + 0.03);
}
if (vLeaf > 0.75) {
  // Moonlight coming through the leaves when looking toward the moon.
  vec3 toEye = transpose(mat3(viewMatrix)) * normalize(vViewPosition);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.95, 1.05, 0.75) * uSunColor * pow(max(dot(-toEye, uSunDir), 0.0), 3.0) * 0.55;
}`,
      );
  };
}

function rockShader(u: SurfaceUniforms) {
  return (shader: WebGLProgramParametersWithUniforms): void => {
    shader.uniforms.uRockTex = u.uRockTex;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRockP;\nvarying vec3 vRockN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRockP = (instanceMatrix * vec4(transformed, 1.0)).xyz;\nvRockN = normalize(mat3(instanceMatrix) * normal);');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uRockTex;\nvarying vec3 vRockP;\nvarying vec3 vRockN;\nvec3 rockBump;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec3 an = pow(abs(normalize(vRockN)), vec3(3.0));
  an /= an.x + an.y + an.z;
  vec4 rx = texture2D(uRockTex, vRockP.zy * 0.27);
  vec4 ry = texture2D(uRockTex, vRockP.xz * 0.27);
  vec4 rz = texture2D(uRockTex, vRockP.xy * 0.27);
  vec4 r = rx * an.x + ry * an.y + rz * an.z;
  diffuseColor.rgb *= (0.45 + r.b * 1.05) * mix(0.6, 1.0, r.a);
  rockBump = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z;
}`,
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + mat3(viewMatrix) * rockBump * 1.3);');
  };
}

/** Repeatable small variations from where a plant stands. */
function vary(x: number, z: number, k: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/** How tall a plant has grown for its width. */
const tallness = (kind: PlantKind, p: { x: number; z: number }): number => (kind === 'palm' ? 0.7 + vary(p.x, p.z, 3) * 0.5 : 0.86 + vary(p.x, p.z, 3) * 0.24);

/** Half the width of a shrub that has not grown larger or smaller than usual, to the tips of its twigs. */
export const SHRUB_WIDE = 1.46;

/** What one runs into where a plant or a stone stands: the trunk, and the crown above it. `g`: the ground there. */
export function plantSolids(kind: PlantKind, p: Plant, g: number): Obstacle[] {
  const { x, z, scale: s } = p;
  const up = s * tallness(kind, p);
  switch (kind) {
    case 'palm': {
      // The trunk leans, so that the crown stands a little to one side of its foot.
      const lean = 1.1 * s;
      return [
        { kind: 'circle', x, z, r: 0.35 * s + 0.1, top: g + 9 * up },
        { kind: 'circle', x: x + Math.cos(p.rot) * lean, z: z - Math.sin(p.rot) * lean, r: 3.5 * s, from: g + 9 * up - 3.3 * s, top: g + 9 * up + 2.2 * s },
      ];
    }
    case 'acacia':
      return [
        { kind: 'circle', x, z, r: 0.3 * s + 0.1, top: g + 2.4 * up },
        { kind: 'circle', x, z, r: 2.3 * s, from: g + 1.95 * up, top: g + 3.5 * up },
      ];
    case 'shrub':
      return [{ kind: 'circle', x, z, r: SHRUB_WIDE * s, top: g + 1.34 * up }];
    case 'rock':
      return [{ kind: 'circle', x, z, r: 0.78 * s, top: g + 0.4 * s }];
    default:
      return [];
  }
}

export class Flora {
  readonly object = new Group();
  private readonly patches: Patch[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly leaves: DataTexture;
  private readonly farAt: number;
  private readonly crowds: Crowd[] = [];

  constructor(o: FloraOptions) {
    this.object.name = 'Flora';
    this.farAt = o.far ?? 130;
    const chunk = o.chunk ?? 260;
    const low = o.level === 'low';
    const fine = o.level === 'high';
    const u = o.uniforms;
    this.leaves = createLeafTexture(low ? 256 : 512);
    const plant = (strength: number, height: number, leafy: boolean, palm = false): MeshStandardMaterial => {
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide, ...(leafy ? { map: this.leaves, alphaTest: 0.42, alphaToCoverage: !low } : {}) });
      m.onBeforeCompile = plantShader(u, strength, height, palm);
      m.customProgramCacheKey = () => `plant:${strength}:${height}`;
      this.materials.push(m);
      return m;
    };
    interface Look {
      near: () => BufferGeometry[];
      far: (() => BufferGeometry[]) | null;
      speck?: () => BufferGeometry[];
      /** Shape for sixteen squares together, if simpler still. */
      crowd?: () => BufferGeometry[];
      mat: () => MeshStandardMaterial;
      cast: boolean;
      sink: number;
    }
    const looks: Record<PlantKind, Look> = {
      olive: { near: () => (low ? [buildOlive(42, 0)] : [buildOlive(fine ? 210 : 130, 0), buildOlive(fine ? 210 : 130, 1)]), far: () => [buildOlive(30, 0), buildOlive(30, 1)], speck: () => [buildOliveSpeck(0), buildOliveSpeck(1)], mat: () => plant(0.2, 3.6, true), cast: true, sink: 0.1 },
      palm: { near: () => [buildPalm(low ? 11 : 19)], far: () => [low ? buildPalmMid() : buildPalm(11, true)], speck: () => [buildPalmMid()], crowd: () => [buildPalmSpeck()], mat: () => plant(1.1, 9, true, !low), cast: true, sink: 0.15 },
      cypress: { near: () => [buildCypress(low ? 50 : 130)], far: () => [buildCypress(40)], mat: () => plant(0.35, 8, true), cast: true, sink: 0.1 },
      acacia: { near: () => [buildAcacia(low ? 36 : 90)], far: () => [buildAcacia(30)], speck: () => [buildAcacia(16)], mat: () => plant(0.16, 3, true), cast: true, sink: 0.1 },
      shrub: { near: () => [buildShrub(low ? 18 : 74, low ? 0.78 : 0.62)], far: () => [buildShrub(15)], speck: () => [buildShrub(6, 1.05)], mat: () => plant(0.16, 1.3, true), cast: fine, sink: 0.12 },
      tuft: { near: () => [buildTuft(low ? 9 : 17)], far: null, mat: () => plant(0.3, 0.8, false), cast: false, sink: 0.12 },
      rock: {
        near: () => [buildRock(low ? 1 : 3)],
        far: () => [buildRock(1)],
        mat: () => {
          const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93 });
          m.onBeforeCompile = rockShader(u);
          this.materials.push(m);
          return m;
        },
        cast: true,
        sink: 0.28,
      },
    };

    const m4 = new Matrix4();
    const quat = new Quaternion();
    const euler = new Euler();
    const pos = new Vector3();
    const scl = new Vector3();
    const tint = new Color();
    for (const kind of Object.keys(looks) as PlantKind[]) {
      const list = o.plants[kind];
      if (!list?.length) continue;
      const look = looks[kind];
      const near = look.near();
      const far = (low && kind !== 'palm') || !look.far ? null : look.far();
      const speck = low && kind !== 'palm' ? null : (look.speck?.() ?? null);
      const crowds = look.crowd?.() ?? speck;
      if (look.crowd) this.geometries.push(...(crowds ?? []));
      this.geometries.push(...near, ...(far ?? []), ...(speck ?? []));
      const mat = look.mat();
      o.finish?.(mat, kind);
      const cast = o.shadows && look.cast;
      const buckets = new Map<string, Plant[]>();
      list.forEach((p, i) => {
        // Palms stand in dense groves: smaller squares, so that few of them need the finer shape.
        const side = kind === 'palm' ? chunk * 0.4 : chunk;
        const key = `${i % near.length},${Math.floor(p.x / side)},${Math.floor(p.z / side)}`;
        let b = buckets.get(key);
        if (!b) buckets.set(key, (b = []));
        b.push(p);
      });
      const groups = new Map<string, { meshes: InstancedMesh[]; patches: Patch[]; variant: number }>();
      for (const [key, some] of buckets) {
        const variant = Number(key.split(',')[0]);
        const mesh = new InstancedMesh(near[variant], mat, some.length);
        some.forEach((p, i) => {
          const tilt = (vary(p.x, p.z, 1) - 0.5) * (kind === 'rock' ? 0.7 : 0.12);
          quat.setFromEuler(euler.set(tilt, p.rot, tilt * 0.5));
          // Sunk a little, so that nothing floats over sloping ground.
          pos.set(p.x, o.ground(p.x, p.z) - look.sink * (kind === 'rock' ? p.scale : 1), p.z);
          const v = vary(p.x, p.z, 2);
          scl.set(p.scale, p.scale * tallness(kind, p), p.scale * (kind === 'rock' ? 0.75 + v * 0.5 : 1));
          mesh.setMatrixAt(i, m4.compose(pos, quat, scl));
          mesh.setColorAt(i, tint.setRGB(0.8 + v * 0.36, 0.84 + v * 0.24, 0.78 + (1 - v) * 0.24).multiplyScalar(p.tone ?? 1));
        });
        mesh.computeBoundingSphere();
        mesh.castShadow = cast;
        castAsSheet(mesh);
        mesh.receiveShadow = true;
        mesh.name = `flora-${kind}`;
        this.object.add(mesh);
        // Same places, same tints: only the shape is simpler.
        const simpler = (geo: BufferGeometry, name: string): InstancedMesh => {
          const m = new InstancedMesh(geo, mat, some.length);
          m.instanceMatrix = mesh.instanceMatrix;
          m.instanceColor = mesh.instanceColor;
          m.boundingSphere = mesh.boundingSphere;
          // At that distance the shadow of a bush or a stone is less than a pixel.
          m.castShadow = cast && (kind === 'olive' || kind === 'cypress' || kind === 'palm');
          castAsSheet(m);
          m.receiveShadow = true;
          m.name = `${mesh.name}-${name}`;
          m.visible = false;
          this.object.add(m);
          return m;
        };
        const ball = mesh.boundingSphere!;
        const patch: Patch = { near: mesh, far: far && simpler(far[variant], 'far'), speck: speck && simpler(speck[variant], 'speck'), x: ball.center.x, y: ball.center.y, z: ball.center.z, r: ball.radius, gone: GONE_AT[kind], speckAt: kind === 'palm' ? PALM_SPECK_AT : SPECK_AT, crowd: null };
        this.patches.push(patch);
        const [, i, k] = key.split(',').map(Number);
        const name = `${variant},${Math.floor(i / 4)},${Math.floor(k / 4)}`;
        let g = groups.get(name);
        if (!g) groups.set(name, (g = { meshes: [], patches: [], variant }));
        g.meshes.push(mesh);
        g.patches.push(patch);
      }
      if (crowds) for (const { meshes, patches, variant } of groups.values()) {
        if (meshes.length < 2) continue;
        const crowd = this.crowd(crowds[variant], mat, meshes, cast, kind);
        for (const p of patches) p.crowd = crowd;
      }
    }
  }

  /** One mesh for the plants of several squares, in the simplest shape. */
  private crowd(shape: BufferGeometry, mat: Material, of: readonly InstancedMesh[], cast: boolean, kind: PlantKind): Crowd {
    const mesh = new InstancedMesh(shape, mat, of.reduce((n, m) => n + m.count, 0));
    const at = new Matrix4();
    const tint = new Color();
    let n = 0;
    for (const m of of) {
      for (let i = 0; i < m.count; i++, n++) {
        m.getMatrixAt(i, at);
        m.getColorAt(i, tint);
        mesh.setMatrixAt(n, at);
        mesh.setColorAt(n, tint);
      }
    }
    mesh.computeBoundingSphere();
    mesh.castShadow = cast;
    castAsSheet(mesh);
    mesh.receiveShadow = true;
    mesh.name = `flora-${kind}-crowd`;
    mesh.visible = false;
    this.object.add(mesh);
    const { center, radius } = mesh.boundingSphere!;
    const c: Crowd = { mesh, x: center.x, y: center.y, z: center.z, r: radius, drawn: false };
    this.crowds.push(c);
    return c;
  }

  update(eye: Vector3): void {
    for (const c of this.crowds) c.drawn = Math.hypot(c.x - eye.x, c.y - eye.y, c.z - eye.z) - c.r > SPECK_AT;
    for (const p of this.patches) {
      const d = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) - p.r;
      if (p.crowd) p.crowd.mesh.visible = p.crowd.drawn && d < p.gone;
      if (d > p.gone || p.crowd?.drawn) {
        p.near.visible = false;
        if (p.far) p.far.visible = false;
        if (p.speck) p.speck.visible = false;
        continue;
      }
      if (!p.far) {
        p.near.visible = true;
        continue;
      }
      const tiny = p.speck !== null && d > p.speckAt;
      p.near.visible = d <= this.farAt;
      p.far.visible = d > this.farAt && !tiny;
      if (p.speck) p.speck.visible = tiny;
    }
  }

  dispose(): void {
    for (const p of this.patches) {
      p.near.dispose();
      p.far?.dispose();
      p.speck?.dispose();
    }
    for (const c of this.crowds) c.mesh.dispose();
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.leaves.dispose();
    this.object.removeFromParent();
  }
}

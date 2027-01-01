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
import { buildPalm, buildReeds, buildRock, buildShrub, buildTree, buildTuft } from './geometry';
import { createLeafTexture } from './leafTexture';
import { castAsSheet } from '../gfx/shadowOffset';
import { PALM_BARK } from './palmBark';
import { BUMP_GLSL } from '../gfx/glsl';

export interface PlantUniforms extends SurfaceUniforms {
  /** Toward the sun or the moon, and its light. */
  uSunDir: IUniform<Vector3>;
  uSunColor: IUniform<Color>;
}

export type PlantKind = 'palm' | 'tree' | 'shrub' | 'tuft' | 'reed' | 'rock';

export interface Plant {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

/** How a plant's shape is spread over its height: circles one over another, before it is scaled and set down. */
export interface Layer {
  x: number;
  z: number;
  r: number;
  from: number;
  to: number;
}

/** The outline of some shapes together, in layers `step` metres high. */
export function layersOf(shapes: readonly BufferGeometry[], step: number): Layer[] {
  // Of each layer: least x and z, greatest x and z.
  const rows = new Map<number, [number, number, number, number]>();
  for (const g of shapes) {
    const p = g.getAttribute('position');
    const n = g.index ? g.index.count : p.count;
    for (let t = 0; t + 2 < n; t += 3) {
      const v = [0, 1, 2].map((k) => (g.index ? g.index.getX(t + k) : t + k));
      const ys = v.map((i) => p.getY(i));
      for (let y = Math.floor(Math.min(...ys) / step); y <= Math.floor(Math.max(...ys) / step); y++) {
        let row = rows.get(y);
        if (!row) rows.set(y, (row = [Infinity, Infinity, -Infinity, -Infinity]));
        for (const i of v) {
          row[0] = Math.min(row[0], p.getX(i));
          row[1] = Math.min(row[1], p.getZ(i));
          row[2] = Math.max(row[2], p.getX(i));
          row[3] = Math.max(row[3], p.getZ(i));
        }
      }
    }
  }
  return [...rows].map(([y, [x0, z0, x1, z1]]) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: (x1 - x0 + z1 - z0) / 4, from: y * step, to: (y + 1) * step }));
}

/** How far each kind is sunk, so that nothing floats over sloping ground (metres). */
const SINK: Record<PlantKind, number> = { palm: 0.12, tree: 0.12, shrub: 0.12, tuft: 0.12, reed: 0.12, rock: 0.28 };

/** Repeatable small variations from where a plant stands. */
const vary = (x: number, z: number, k: number): number => {
  const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

const euler = new Euler();
/** How a plant stands: sunk a little, leaning a little, each of its own size. */
export function standing(kind: PlantKind, p: Plant, ground: (x: number, z: number) => number, pos: Vector3, turn: Quaternion, size: Vector3): void {
  const tilt = (vary(p.x, p.z, 1) - 0.5) * (kind === 'rock' ? 0.7 : 0.12);
  turn.setFromEuler(euler.set(tilt, p.rot, tilt * 0.5));
  pos.set(p.x, ground(p.x, p.z) - SINK[kind] * (kind === 'rock' ? p.scale : 1), p.z);
  size.set(p.scale, p.scale * (kind === 'palm' ? 1 : 0.86 + vary(p.x, p.z, 3) * 0.24), p.scale * (kind === 'rock' ? 0.75 + vary(p.x, p.z, 2) * 0.5 : 1));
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
}

interface Patch {
  near: InstancedMesh;
  far: InstancedMesh | null;
  x: number;
  y: number;
  z: number;
  r: number;
}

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
  // Light that has bounced and filtered through the crown keeps its shaded side green.
  totalEmissiveRadiance += diffuseColor.rgb * vec3(0.95, 1.1, 0.5) * uSunColor * (max(uSunDir.y, 0.0) * 0.13 + 0.03);
}
if (vLeaf > 0.75) {
  // Sunlight coming through the leaves when looking toward the sun.
  vec3 toEye = transpose(mat3(viewMatrix)) * normalize(vViewPosition);
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.1, 1.15, 0.5) * uSunColor * pow(max(dot(-toEye, uSunDir), 0.0), 3.0) * 0.55;
  // Lit from behind, a leaf glows with what comes through it.
  vec3 blade = normalize(cross(dFdx(vPlant), dFdy(vPlant)));
  blade *= sign(dot(blade, toEye));
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.05, 1.12, 0.5) * uSunColor * max(-dot(blade, uSunDir), 0.0) * 0.15;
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

export class Flora {
  readonly object = new Group();
  private readonly patches: Patch[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly leaves: DataTexture;
  private readonly farAt: number;
  /** The outlines of what is large enough to stand in the way; which of a kind's shapes a plant has does not matter. */
  readonly layers: Partial<Record<PlantKind, Layer[]>> = {};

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
      m.onBeforeCompile = plantShader(u, strength, height, palm && !low);
      m.customProgramCacheKey = () => `plant:${strength}:${height}:${palm && !low}`;
      this.materials.push(m);
      return m;
    };
    interface Look {
      near: () => BufferGeometry[];
      far: (() => BufferGeometry[]) | null;
      mat: () => MeshStandardMaterial;
      cast: boolean;
    }
    const looks: Record<PlantKind, Look> = {
      palm: { near: () => [buildPalm(low ? 13 : fine ? 34 : 26)], far: () => [buildPalm(14, true)], mat: () => plant(1.1, 9, true, true), cast: true },
      tree: { near: () => (low ? [buildTree(70, 0)] : [buildTree(150, 0), buildTree(150, 1)]), far: () => [buildTree(64, 0), buildTree(64, 1)], mat: () => plant(0.4, 7, true), cast: true },
      shrub: { near: () => [low ? buildShrub(44, 0.64) : buildShrub()], far: () => [buildShrub(40, 0.68)], mat: () => plant(0.16, 1.3, true), cast: fine },
      tuft: { near: () => [buildTuft(low ? 7 : 11)], far: null, mat: () => plant(0.3, 0.8, false), cast: false },
      reed: { near: () => [buildReeds(low ? 9 : 18)], far: () => [buildReeds(8)], mat: () => plant(0.32, 2.2, false), cast: fine },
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
      },
    };

    const m4 = new Matrix4();
    const quat = new Quaternion();
    const pos = new Vector3();
    const scl = new Vector3();
    const tint = new Color();
    for (const kind of Object.keys(looks) as PlantKind[]) {
      const list = o.plants[kind];
      if (!list?.length) continue;
      const look = looks[kind];
      const near = look.near();
      const far = low || !look.far ? null : look.far();
      this.geometries.push(...near, ...(far ?? []));
      if (kind === 'palm' || kind === 'tree' || kind === 'shrub') this.layers[kind] = layersOf([...near, ...(far ?? [])], kind === 'shrub' ? 0.5 : 1);
      const mat = look.mat();
      const cast = o.shadows && look.cast;
      const buckets = new Map<string, Plant[]>();
      list.forEach((p, i) => {
        const key = `${i % near.length},${Math.floor(p.x / chunk)},${Math.floor(p.z / chunk)}`;
        let b = buckets.get(key);
        if (!b) buckets.set(key, (b = []));
        b.push(p);
      });
      for (const [key, some] of buckets) {
        const variant = Number(key.split(',')[0]);
        const mesh = new InstancedMesh(near[variant], mat, some.length);
        some.forEach((p, i) => {
          standing(kind, p, o.ground, pos, quat, scl);
          const v = vary(p.x, p.z, 2);
          mesh.setMatrixAt(i, m4.compose(pos, quat, scl));
          mesh.setColorAt(i, tint.setRGB(0.8 + v * 0.36, 0.84 + v * 0.24, 0.78 + (1 - v) * 0.24));
        });
        mesh.computeBoundingSphere();
        mesh.castShadow = cast;
        castAsSheet(mesh);
        mesh.receiveShadow = true;
        mesh.name = `flora-${kind}`;
        this.object.add(mesh);
        let simple: InstancedMesh | null = null;
        if (far) {
          // Same places, same tints: only the shape is simpler.
          simple = new InstancedMesh(far[variant], mat, some.length);
          simple.instanceMatrix.copy(mesh.instanceMatrix);
          simple.instanceColor = mesh.instanceColor;
          simple.boundingSphere = mesh.boundingSphere;
          // At that distance the shadow of a bush or a stone is less than a pixel.
          simple.castShadow = cast && (kind === 'palm' || kind === 'tree');
          castAsSheet(simple);
          simple.receiveShadow = true;
          simple.name = `${mesh.name}-far`;
          simple.visible = false;
          this.object.add(simple);
        }
        const ball = mesh.boundingSphere!;
        this.patches.push({ near: mesh, far: simple, x: ball.center.x, y: ball.center.y, z: ball.center.z, r: ball.radius });
      }
    }
  }

  update(eye: Vector3): void {
    for (const p of this.patches) {
      if (!p.far) continue;
      const away = Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) > p.r + this.farAt;
      p.near.visible = !away;
      p.far.visible = away;
    }
  }

  dispose(): void {
    for (const p of this.patches) {
      p.near.dispose();
      p.far?.dispose();
    }
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.leaves.dispose();
    this.object.removeFromParent();
  }
}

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
import { fit } from '../controls/solid/fit';
import type { Obstacle } from '../controls/solid/solids';
import type { SurfaceUniforms } from '../gfx/uniforms';
import { buildPalm, buildReeds, buildRock, buildShrub, buildTree, buildTuft } from './geometry';
import { createLeafTexture } from './leafTexture';
import { castAsSheet } from '../gfx/shadowOffset';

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
  x: number;
  y: number;
  z: number;
  r: number;
}

function plantShader(u: PlantUniforms, strength: number, height: number) {
  return (shader: WebGLProgramParametersWithUniforms): void => {
    Object.assign(shader.uniforms, { uTime: u.uTime, uWindV: u.uWindV, uNoiseTex: u.uNoiseTex, uSunDir: u.uSunDir, uSunColor: u.uSunColor });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLeaf;\nuniform float uTime;\nuniform vec2 uWindV;\nvarying float vLeaf;\nvarying vec3 vPlant;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vLeaf = aLeaf;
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
      .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseTex;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nvarying float vLeaf;\nvarying vec3 vPlant;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
#ifdef USE_MAP
// Distant sprigs average out to thin alpha: keep their cover.
diffuseColor.a = vLeaf > 0.75 ? min(1.0, diffuseColor.a * (1.0 + 0.55 * smoothstep(40.0, 260.0, length(vViewPosition)))) : 1.0;
#endif`,
      )
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.72 + texture2D(uNoiseTex, vPlant.xz * 0.06 + vPlant.y * 0.05).r * 0.56;')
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
  /** Trunks, crowns, bushes and stones; one walks through grass and reeds. */
  readonly solids: Obstacle[] = [];
  private readonly patches: Patch[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly leaves: DataTexture;
  private readonly farAt: number;

  constructor(o: FloraOptions) {
    this.object.name = 'Flora';
    this.farAt = o.far ?? 130;
    const chunk = o.chunk ?? 260;
    const low = o.level === 'low';
    const fine = o.level === 'high';
    const u = o.uniforms;
    this.leaves = createLeafTexture(low ? 256 : 512);
    const plant = (strength: number, height: number, leafy: boolean): MeshStandardMaterial => {
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide, ...(leafy ? { map: this.leaves, alphaTest: 0.42, alphaToCoverage: !low } : {}) });
      m.onBeforeCompile = plantShader(u, strength, height);
      m.customProgramCacheKey = () => `plant:${strength}:${height}`;
      this.materials.push(m);
      return m;
    };
    interface Look {
      near: () => BufferGeometry[];
      far: (() => BufferGeometry[]) | null;
      mat: () => MeshStandardMaterial;
      cast: boolean;
      sink: number;
    }
    const looks: Record<PlantKind, Look> = {
      palm: { near: () => [buildPalm(low ? 13 : 19)], far: () => [buildPalm(12)], mat: () => plant(1.1, 9, true), cast: true, sink: 0.12 },
      tree: { near: () => (low ? [buildTree(120, 0)] : [buildTree(150, 0), buildTree(150, 1)]), far: () => [buildTree(64, 0), buildTree(64, 1)], mat: () => plant(0.4, 7, true), cast: true, sink: 0.12 },
      shrub: { near: () => [buildShrub(low ? 18 : 34)], far: () => [buildShrub(15)], mat: () => plant(0.16, 1.3, true), cast: fine, sink: 0.12 },
      tuft: { near: () => [buildTuft(low ? 7 : 11)], far: null, mat: () => plant(0.3, 0.8, false), cast: false, sink: 0.12 },
      reed: { near: () => [buildReeds(low ? 9 : 18)], far: () => [buildReeds(8)], mat: () => plant(0.32, 2.2, false), cast: fine, sink: 0.12 },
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
    // Repeatable small variations from where a plant stands.
    const vary = (x: number, z: number, k: number): number => {
      const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453;
      return s - Math.floor(s);
    };
    for (const kind of Object.keys(looks) as PlantKind[]) {
      const list = o.plants[kind];
      if (!list?.length) continue;
      const look = looks[kind];
      const near = look.near();
      const far = low || !look.far ? null : look.far();
      this.geometries.push(...near, ...(far ?? []));
      const mat = look.mat();
      o.finish?.(mat, kind);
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
          const tilt = (vary(p.x, p.z, 1) - 0.5) * (kind === 'rock' ? 0.7 : 0.12);
          quat.setFromEuler(euler.set(tilt, p.rot, tilt * 0.5));
          // Sunk a little, so that nothing floats over sloping ground.
          pos.set(p.x, o.ground(p.x, p.z) - look.sink * (kind === 'rock' ? p.scale : 1), p.z);
          const v = vary(p.x, p.z, 2);
          scl.set(p.scale, p.scale * (kind === 'palm' ? 1 : 0.86 + vary(p.x, p.z, 3) * 0.24), p.scale * (kind === 'rock' ? 0.75 + v * 0.5 : 1));
          mesh.setMatrixAt(i, m4.compose(pos, quat, scl));
          if (kind !== 'tuft' && kind !== 'reed') this.solids.push(...fit(near[variant], m4));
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

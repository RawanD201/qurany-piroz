/**
 * The she-camel — "the camel of Allah, a token unto you" (7:73, 11:64).
 *
 * A single skinned mesh (camel/camelModel.ts) animated by camel/CamelRig.ts,
 * placed from CamelPose (env.camelPath). She walks with planted feet, drinks at
 * the trough, grazes, turns her head toward a nearby viewer, chews and swishes
 * her tail; when env.camelFall rises she sinks to the ground, then fades.
 *
 * Her appearance is an artistic choice: the Quran does not describe it.
 */
import {
  BoxGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SkinnedMesh,
  Vector3,
  type Bone,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { FrameContext, Interactable, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp, smoothstep, wrapAngle } from '../core/math';
import { buildCamelGeometry, createSkeleton } from './camel/camelModel';
import { CamelRig } from './camel/CamelRig';
import { terrainHeight } from './terrainHeight';

export interface CamelOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export class Camel implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[];
  readonly rig: CamelRig;
  readonly mesh: SkinnedMesh;
  readonly vertexCount: number;
  readonly triangleCount: number;
  /** Footfall events (leg 0..3, world position) for sound and dust. */
  onFootfall: ((leg: number, pos: Vector3) => void) | null = null;

  private readonly bones: Bone[];
  private readonly material: MeshStandardMaterial;
  private readonly proxy: Mesh;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly uFade = { value: 1 };
  private readonly toCam = new Vector3();
  private placed = false;

  constructor(opts: CamelOptions) {
    this.object.name = 'she-camel';
    this.object.rotation.order = 'YXZ';
    const info = buildCamelGeometry(opts.quality.camelCell);
    this.vertexCount = info.vertexCount;
    this.triangleCount = info.triangleCount;
    const { bones, skeleton } = createSkeleton();
    this.bones = bones;

    const U = opts.uniforms;
    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0 });
    this.material.customProgramCacheKey = () => 'th-camel';
    this.material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uFade = this.uFade;
      shader.uniforms.uFlash = U.uFlash;
      shader.uniforms.uDust = U.uDust;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCamelRest;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCamelRest = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vCamelRest;
uniform float uFade;
uniform float uFlash;
float th_h2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float th_n3(vec3 p) {
  vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = th_h2(i.xy + i.z * 17.0); float b = th_h2(i.xy + vec2(1.0, 0.0) + i.z * 17.0);
  float c = th_h2(i.xy + vec2(0.0, 1.0) + i.z * 17.0); float d = th_h2(i.xy + vec2(1.0, 1.0) + i.z * 17.0);
  float e = th_h2(i.xy + (i.z + 1.0) * 17.0); float g = th_h2(i.xy + vec2(1.0, 0.0) + (i.z + 1.0) * 17.0);
  float k = th_h2(i.xy + vec2(0.0, 1.0) + (i.z + 1.0) * 17.0); float l = th_h2(i.xy + vec2(1.0, 1.0) + (i.z + 1.0) * 17.0);
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(k, l, f.x), f.y), f.z);
}`,
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
if (uFade < 0.999 && th_h2(floor(gl_FragCoord.xy)) > uFade) discard;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
{
  // Coarse hair: fine streaks along the body, a little shaggier on the hump and neck.
  float fur = th_n3(vCamelRest * vec3(55.0, 16.0, 55.0)) * 0.6 + th_n3(vCamelRest * 140.0) * 0.4;
  diffuseColor.rgb *= 0.9 + 0.16 * fur;
}`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
{
  // Soft sheen of light catching the hair at grazing angles.
  float rim = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * rim * 0.12 + diffuseColor.rgb * uFlash * 0.9;
}`,
        );
    };

    this.mesh = new SkinnedMesh(info.geometry, this.material);
    this.mesh.name = 'she-camel-mesh';
    this.mesh.add(bones[0]);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(skeleton);
    this.mesh.castShadow = opts.quality.shadows;
    this.mesh.receiveShadow = opts.quality.shadows;
    // The skinned bounds change with the pose; keep it simple and always draw when visible.
    this.mesh.frustumCulled = false;
    this.object.add(this.mesh);

    this.proxy = new Mesh(new BoxGeometry(1.1, 2.4, 3.4), this.proxyMat);
    this.proxy.position.set(0, 1.2, 0.45);
    this.object.add(this.proxy);

    this.rig = new CamelRig(bones, this.object);
    this.rig.onFootfall = (leg, pos) => this.onFootfall?.(leg, pos);

    this.interactables = [
      {
        id: 'she-camel',
        targets: [this.proxy],
        maxDistance: 140,
        isAvailable: (env) => env.camel > 0.5 && env.camelFall < 0.3,
        anchor: (out, env) => {
          if (env.camel < 0.5 || env.camelFall > 0.3) return false;
          out.set(0, 3.0, 0.2).applyMatrix4(this.object.matrixWorld);
          return true;
        },
      },
    ];
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const pose = ctx.camel;
    const vis = clamp(env.camel, 0, 1);
    this.object.visible = vis > 0.01;
    this.uFade.value = vis;
    this.mesh.castShadow = ctx.quality.shadows && vis > 0.5;
    if (!this.object.visible) {
      this.placed = false;
      return;
    }
    // Body placement: on the ground, pitched with the slope between front and hind feet.
    const yaw = pose.yaw;
    const sx = Math.sin(yaw);
    const sz = Math.cos(yaw);
    const x = pose.position.x;
    const z = pose.position.z;
    const hf = terrainHeight(x + sx * 0.6, z + sz * 0.6);
    const hb = terrainHeight(x - sx * 0.67, z - sz * 0.67);
    const jumped = !this.placed || this.object.position.distanceToSquared(pose.position) > 9;
    this.object.position.set(x, (hf + hb) / 2, z);
    this.object.rotation.set(-Math.atan2(hf - hb, 1.27), yaw, 0);
    this.object.updateMatrixWorld(true);
    if (jumped) this.rig.reset(terrainHeight);
    this.placed = true;

    // Turn the head toward a viewer standing close in front, when she is at rest.
    this.toCam.copy(ctx.camera.position).sub(this.object.position);
    const dist = Math.hypot(this.toCam.x, this.toCam.z);
    let look = 0;
    if (dist < 14 && dist > 1.5) {
      const rel = wrapAngle(Math.atan2(this.toCam.x, this.toCam.z) - yaw);
      if (Math.abs(rel) < 2.1) look = clamp(rel, -1, 1) * (1 - Math.max(env.camelDrink, env.camelGraze));
    }
    // Until she stands where the story has her, she neither drinks nor grazes.
    const there = 1 - smoothstep(0.2, 1, pose.behind ?? 0);
    this.rig.update(
      {
        dt: ctx.dt,
        time: ctx.time,
        speed: Math.abs(pose.speed),
        drink: env.camelDrink * there,
        graze: env.camelGraze * there,
        fall: env.camelFall,
        look,
        // Whoever stands beside her does not get her head in the face.
        steady: 1 - smoothstep(2.9, 3.8, dist),
        reducedMotion: ctx.reducedMotion,
      },
      terrainHeight,
    );
  }

  /** World position of a bone (e.g. for camera framing in tests). */
  boneWorld(index: number, out: Vector3): Vector3 {
    return this.bones[index].getWorldPosition(out);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mesh.skeleton.dispose();
    this.material.dispose();
    this.proxy.geometry.dispose();
    this.proxyMat.dispose();
    this.object.clear();
  }
}

/**
 * Small instanced birds with flapping wings (vertex shader). Positions are set
 * by the owner each frame (circling, pecking, crossing the sky).
 */
import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { SharedUniforms } from '../../core/uniforms';

function birdGeometry(): BufferGeometry {
  // Body (a slim diamond) and two wings; aWing = -1/1 on wing tips, 0 on the body.
  const P: number[] = [];
  const W: number[] = [];
  const tri = (a: number[], b: number[], c: number[], wa: number, wb: number, wc: number) => {
    P.push(...a, ...b, ...c);
    W.push(wa, wb, wc);
  };
  const nose = [0, 0, 0.16];
  const tail = [0, 0, -0.14];
  const top = [0, 0.03, 0];
  const bot = [0, -0.03, 0];
  const l = [0.035, 0, 0];
  const r = [-0.035, 0, 0];
  tri(nose, l, top, 0, 0, 0);
  tri(nose, top, r, 0, 0, 0);
  tri(nose, bot, l, 0, 0, 0);
  tri(nose, r, bot, 0, 0, 0);
  tri(tail, top, l, 0, 0, 0);
  tri(tail, r, top, 0, 0, 0);
  tri(tail, l, bot, 0, 0, 0);
  tri(tail, bot, r, 0, 0, 0);
  // Wings (double-sided by two triangles each).
  for (const s of [1, -1]) {
    const root0 = [s * 0.03, 0, 0.05];
    const root1 = [s * 0.03, 0, -0.05];
    const tip = [s * 0.26, 0, -0.03];
    tri(root0, tip, root1, 0, s, 0);
    tri(root0, root1, tip, 0, 0, s);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('aWing', new BufferAttribute(new Float32Array(W), 1));
  g.computeVertexNormals();
  return g;
}

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpP = new Vector3();
const tmpS = new Vector3();
const UP = new Vector3(0, 1, 0);

export class Birds {
  readonly mesh: InstancedMesh;
  private readonly flap: InstancedBufferAttribute;
  private readonly mat: MeshStandardMaterial;

  constructor(count: number, U: SharedUniforms, color = 0x2a2420, emissive = 0) {
    const g = birdGeometry();
    this.flap = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
    this.flap.setUsage(DynamicDrawUsage);
    g.setAttribute('aFlap', this.flap);
    this.mat = new MeshStandardMaterial({ color, roughness: 0.8, side: 2, emissive, emissiveIntensity: emissive ? 0.6 : 0 });
    this.mat.customProgramCacheKey = () => 'jj-bird';
    this.mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uTime = U.uTime;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aWing;\nattribute vec2 aFlap;\nuniform float uTime;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
float jjF = sin(uTime * aFlap.x + aFlap.y * 6.28);
transformed.y += abs(aWing) * jjF * 0.16 + abs(aWing) * 0.02;`,
        );
    };
    this.mesh = new InstancedMesh(g, this.mat, count);
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.name = 'birds';
  }

  /** Place bird i (facing along yaw) flapping at `rate` (rad/s; 0 = gliding). */
  set(i: number, x: number, y: number, z: number, yaw: number, scale: number, rate: number, phase: number): void {
    tmpQ.setFromAxisAngle(UP, yaw);
    tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS.set(scale, scale, scale));
    this.mesh.setMatrixAt(i, tmpM);
    this.flap.setXY(i, rate, phase);
  }

  commit(count = this.mesh.count): void {
    this.mesh.count = count;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.flap.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.mat.dispose();
  }
}

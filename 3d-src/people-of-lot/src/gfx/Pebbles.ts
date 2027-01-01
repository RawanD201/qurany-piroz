/**
 * Small stones on the ground around the viewer, from gravel to what fills a hand. Every
 * stone has its own fixed place in the world: the lattice they stand on repeats, and as
 * the viewer walks, those left behind are set down again ahead. They are pieces of the
 * same rock as the mountains, broken along flat faces, and half sunk in the dust.
 */
import { BufferAttribute, type BufferGeometry, Color, Euler, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { createRng as mulberry32 } from '../core/noise';
import type { SurfaceUniforms } from './uniforms';

export interface PebbleOptions {
  uniforms: SurfaceUniforms;
  level: 'low' | 'medium' | 'high';
  /** Height of the ground as it is drawn. */
  ground: (x: number, z: number) => number;
  /** How thickly they lie here, 0..1; 0 inside houses and on paving. */
  much: (x: number, z: number) => number;
  dark: Color;
  pale: Color;
  /** Further changes to the finished material (light of the surroundings). */
  finish?: (material: MeshStandardMaterial) => void;
}

interface Layer {
  /** Side of the square that repeats (metres): stones are drawn to somewhat less than half of it. */
  span: number;
  count: number;
  small: number;
  large: number;
  detail: number;
}

/** Above this height over the ground they are too small to be seen. */
const MAX_ALTITUDE = 14;

/** A splinter of rock: a ball cut flat on several sides, each face with its own shade. */
function splinter(detail: number, seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const g = new IcosahedronGeometry(1, detail);
  const pos = g.getAttribute('position');
  const cuts = Array.from({ length: 8 }, () => ({ n: new Vector3(rand() * 2 - 1, rand() * 1.5 - 0.4, rand() * 2 - 1).normalize(), d: 0.5 + rand() * 0.32 }));
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    for (const c of cuts) {
      const over = v.dot(c.n) - c.d;
      if (over > 0) v.addScaledVector(c.n, -over);
    }
    pos.setXYZ(i, v.x, v.y * 0.72, v.z);
  }
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 3) {
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    // Darker toward the ground it sits in.
    const shade = (0.84 + rand() * 0.3) * (0.62 + 0.38 * Math.min(1, Math.max(0, (y + 0.3) / 0.45)));
    col.fill(shade, i * 3, i * 3 + 9);
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}

export class Pebbles {
  readonly object = new Group();
  private readonly layers: { mesh: InstancedMesh; span: number; seed: Float32Array; tile: Int32Array }[] = [];
  private readonly material: MeshStandardMaterial;
  private readonly was = new Vector3(1e9, 0, 0);

  constructor(private readonly o: PebbleOptions) {
    this.object.name = 'pebbles';
    // Not before the first of them has been set down.
    this.object.visible = false;
    const mat = (this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    mat.name = 'pebbles';
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uNoiseTex = o.uniforms.uNoiseTex;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vStoneP;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
{
  // Toward the edge of their square they grow smaller, until nothing of them is left.
  vec3 at = instanceMatrix[3].xyz;
  transformed *= 1.0 - smoothstep(0.7, 1.0, distance(at.xz, cameraPosition.xz) / instanceMatrix[3].w);
  vStoneP = (mat3(instanceMatrix) * position) + at;
}`,
        )
        // The reach of each stone travels in the unused corner of its matrix.
        .replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(mat3(instanceMatrix) * transformed + instanceMatrix[3].xyz, 1.0);\ngl_Position = projectionMatrix * mvPosition;`)
        .replace('#include <worldpos_vertex>', 'vec4 worldPosition = modelMatrix * vec4(mat3(instanceMatrix) * transformed + instanceMatrix[3].xyz, 1.0);');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseTex;\nvarying vec3 vStoneP;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.66 + texture2D(uNoiseTex, vStoneP.xz * 2.3 + vStoneP.y * 1.7).r * 0.4 + texture2D(uNoiseTex, vStoneP.zx * 5.1 - vStoneP.y * 3.0).a * 0.28;');
    };
    o.finish?.(mat);
    const share = o.level === 'high' ? 1 : o.level === 'medium' ? 0.42 : 0;
    const kinds: Layer[] = [
      { span: 15, count: 1500, small: 0.008, large: 0.03, detail: 0 },
      { span: 15, count: 900, small: 0.008, large: 0.034, detail: 0 },
      { span: 46, count: 1100, small: 0.022, large: 0.1, detail: 1 },
      { span: 46, count: 700, small: 0.025, large: 0.13, detail: 1 },
    ];
    kinds.forEach((k, q) => {
      const n = Math.round(k.count * share);
      if (!n) return;
      const rand = mulberry32(7700 + q);
      const mesh = new InstancedMesh(splinter(k.detail, 31 + q * 7), mat, n);
      const seed = new Float32Array(n * 6);
      const tint = new Color();
      for (let i = 0; i < n; i++) {
        // Ten small ones to every large one.
        const size = k.small + (k.large - k.small) * Math.pow(rand(), 3.2);
        seed.set([rand() * k.span, rand() * k.span, size, rand(), rand() * 6.283, rand()], i * 6);
        const t = rand();
        mesh.setColorAt(i, tint.copy(o.dark).lerp(o.pale, t * t * 0.6 + t * 0.4));
      }
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      mesh.name = `pebbles-${q}`;
      this.object.add(mesh);
      this.layers.push({ mesh, span: k.span, seed, tile: new Int32Array(n * 2).fill(1 << 30) });
    });
  }

  private readonly m = new Matrix4();
  private readonly p = new Vector3();
  private readonly s = new Vector3();
  private readonly turn = new Quaternion();
  private readonly e = new Euler();

  update(eye: Vector3): void {
    if (!this.layers.length) return;
    const low = eye.y - this.o.ground(eye.x, eye.z) < MAX_ALTITUDE;
    this.object.visible = low;
    if (!low || Math.hypot(eye.x - this.was.x, eye.z - this.was.z) < 0.5) return;
    this.was.copy(eye);
    for (const { mesh, span, seed, tile } of this.layers) {
      let changed = false;
      for (let i = 0; i < mesh.count; i++) {
        const k = i * 6;
        const tx = Math.round((eye.x - seed[k]) / span);
        const tz = Math.round((eye.z - seed[k + 1]) / span);
        if (tx === tile[i * 2] && tz === tile[i * 2 + 1]) continue;
        tile[i * 2] = tx;
        tile[i * 2 + 1] = tz;
        changed = true;
        const [x, z] = [seed[k] + tx * span, seed[k + 1] + tz * span];
        const size = seed[k + 3] < this.o.much(x, z) ? seed[k + 2] : 0;
        const y = size ? this.o.ground(x, z) : 0;
        const tilt = (seed[k + 5] - 0.5) * 0.9;
        this.turn.setFromEuler(this.e.set(tilt, seed[k + 4], tilt * 0.6));
        this.m.compose(this.p.set(x, y + size * (0.05 + 0.25 * seed[k + 5]), z), this.turn, this.s.set(size, size * (0.7 + 0.4 * seed[k + 5]), size * (0.72 + seed[k + 5] * 0.5)));
        this.m.elements[15] = span * 0.5;
        mesh.setMatrixAt(i, this.m);
      }
      if (changed) mesh.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const { mesh } of this.layers) {
      mesh.geometry.dispose();
      mesh.dispose();
    }
    this.material.dispose();
    this.object.removeFromParent();
  }
}

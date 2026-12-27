/** Quails and frogs, by the dozen: small bodies that run, peck and hop, and birds that come down out of the air. */
import { BufferAttribute, type BufferGeometry, Color, DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { createRng } from '../../core/noise';
import { smoothstep } from '../../core/math';
import { worldNoise } from '../../core/simplex';
import { Sculpt, type VolumeOptions } from '../../gfx/sculpt';
import type { XZ } from '../../world/layout';
import type { Kit } from '../Kit';

const col = (h: number): Color => new Color().setHex(h);

/** A quail, 19 cm long: `aWing` tells how far out on the wing a point lies when it is spread. */
function quail(coarse: number): BufferGeometry {
  const BROWN = col(0x7c6244);
  const PALE = col(0xb79c74);
  const o = (color: Color, k = 0.02): VolumeOptions => ({ color, k });
  const s = new Sculpt();
  s.blob([0, 0.085, 0], [0.047, 0.05, 0.078], o(BROWN), -0.22)
    .blob([0, 0.075, 0.03], [0.04, 0.042, 0.05], o(PALE))
    .limb([0, 0.1, 0.055], [0, 0.135, 0.075], 0.024, 0.02, o(PALE))
    .blob([0, 0.146, 0.08], [0.02, 0.02, 0.024], o(BROWN, 0.01))
    .limb([0, 0.145, 0.1], [0, 0.141, 0.116], 0.006, 0.002, o(col(0x3a3128), 0.004))
    .limb([0, 0.09, -0.06], [0, 0.075, -0.112], 0.026, 0.008, o(BROWN))
    .limb([0.018, 0.05, 0.005], [0.02, 0.002, 0.014], 0.006, 0.0035, { ...o(col(0x9a7f5c), 0.008), mirror: true });
  const g = s.build({ parts: [{ lo: [-0.07, -0.01, -0.13], hi: [0.07, 0.18, 0.13], cell: 0.0075 * coarse }] });
  const P = g.getAttribute('position');
  const C = g.getAttribute('color') as BufferAttribute;
  const n = P.count;
  for (let i = 0; i < n; i++) {
    // Streaks of straw and near black along the back.
    const [x, y, z] = [P.getX(i), P.getY(i), P.getZ(i)];
    const st = worldNoise.noise(x * 130, z * 34 + 5) * smoothstep(0.075, 0.11, y);
    const f = 1 + st * 0.75;
    C.setXYZ(i, C.getX(i) * f, C.getY(i) * f, C.getZ(i) * f);
  }
  // Wings: two flat sheets that are folded away on the ground.
  const wing: number[] = [];
  const pos: number[] = [];
  const nor: number[] = [];
  const color: number[] = [];
  const idx: number[] = [];
  for (const sx of [1, -1]) {
    const start = pos.length / 3;
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      const chord = 0.075 * Math.sqrt(1 - t * t * 0.92);
      for (const e of [0.35, -0.65]) {
        pos.push(sx * (0.03 + t * 0.15), 0.11, 0.02 + e * chord - t * 0.02);
        nor.push(0, 1, 0);
        const tone = 0.75 + 0.35 * (i % 2);
        color.push(BROWN.r * tone, BROWN.g * tone, BROWN.b * tone);
        wing.push(sx * t || sx * 0.001);
      }
      if (i) idx.push(start + i * 2 - 2, start + i * 2 - 1, start + i * 2, start + i * 2, start + i * 2 - 1, start + i * 2 + 1);
    }
  }
  const all = (name: string, extra: number[], size: number): BufferAttribute => new BufferAttribute(new Float32Array([...(g.getAttribute(name)?.array ?? new Float32Array(n * size)), ...extra]), size);
  const body = Array.from(g.index!.array);
  g.setAttribute('position', all('position', pos, 3));
  g.setAttribute('normal', all('normal', nor, 3));
  g.setAttribute('color', all('color', color, 3));
  g.setAttribute('aWing', new BufferAttribute(new Float32Array([...new Float32Array(n), ...wing]), 1));
  g.setIndex([...body, ...idx.map((v) => v + n)]);
  return g;
}

/** A marsh frog, 9 cm long, sitting. */
function frog(coarse: number): BufferGeometry {
  const GREEN = col(0x5e6b35);
  const PALE = col(0xb3ac82);
  const o = (color: Color, k = 0.012): VolumeOptions => ({ color, k });
  const s = new Sculpt();
  s.blob([0, 0.034, -0.004], [0.027, 0.02, 0.041], o(GREEN), -0.5)
    .blob([0, 0.024, 0.006], [0.024, 0.014, 0.032], o(PALE), -0.4)
    .blob([0, 0.045, 0.031], [0.022, 0.014, 0.022], o(GREEN, 0.014), -0.2)
    .blob([0.014, 0.058, 0.03], [0.007, 0.007, 0.007], { ...o(GREEN, 0.004), mirror: true })
    .blob([0.018, 0.059, 0.032], [0.0045, 0.005, 0.005], { ...o(col(0x14120c), 0.001), mirror: true })
    .limb([0.02, 0.026, -0.03], [0.042, 0.018, 0.006], 0.013, 0.009, { ...o(GREEN, 0.008), mirror: true })
    .limb([0.042, 0.016, 0.006], [0.032, 0.007, -0.034], 0.009, 0.005, { ...o(GREEN, 0.005), mirror: true })
    .limb([0.032, 0.005, -0.034], [0.052, 0.003, 0.004], 0.005, 0.004, { ...o(GREEN, 0.004), mirror: true })
    .limb([0.02, 0.034, 0.02], [0.031, 0.015, 0.026], 0.0065, 0.005, { ...o(GREEN, 0.006), mirror: true })
    .limb([0.031, 0.015, 0.026], [0.028, 0.002, 0.04], 0.005, 0.004, { ...o(GREEN, 0.004), mirror: true });
  const g = s.build({ parts: [{ lo: [-0.066, -0.004, -0.056], hi: [0.066, 0.072, 0.06], cell: 0.0042 * coarse }] });
  const P = g.getAttribute('position');
  const C = g.getAttribute('color') as BufferAttribute;
  for (let i = 0; i < P.count; i++) {
    const spot = smoothstep(0.25, 0.42, worldNoise.noise(P.getX(i) * 62, P.getZ(i) * 62)) * smoothstep(0.028, 0.04, P.getY(i));
    const f = 1 - spot * 0.55;
    C.setXYZ(i, C.getX(i) * f, C.getY(i) * f, C.getZ(i) * f);
  }
  g.setAttribute('aWing', new BufferAttribute(new Float32Array(P.count), 1));
  return g;
}

interface Small extends XZ {
  yaw: number;
  seed: number;
  scale: number;
}

export class Critters {
  readonly mesh: InstancedMesh;
  private readonly list: Small[] = [];
  private readonly fly: InstancedBufferAttribute;
  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly p = new Vector3();
  private readonly s = new Vector3();

  constructor(kit: Kit, private readonly kind: 'quail' | 'frog', places: readonly XZ[], private readonly ground: (x: number, z: number) => number, seed: number) {
    const rng = createRng(seed);
    const coarse = kit.fine ? 1 : kit.quality.level === 'medium' ? 1.4 : 1.9;
    const geo = kind === 'quail' ? quail(coarse) : frog(coarse);
    for (const p of places) this.list.push({ ...p, yaw: rng() * 6.28, seed: rng(), scale: 0.9 + rng() * 0.3 });
    this.fly = new InstancedBufferAttribute(new Float32Array(places.length), 1).setUsage(DynamicDrawUsage);
    geo.setAttribute('aFly', this.fly);
    const mat = new MeshStandardMaterial({ vertexColors: true, roughness: kind === 'frog' ? 0.38 : 0.85, side: 2 });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = kit.uniforms.uTime;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aWing;\nattribute float aFly;\nuniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
if (aWing != 0.0) {
  float beat = sin(uTime * 34.0 + float(gl_InstanceID) * 1.7) * 0.9 + 0.15;
  float out0 = abs(aWing);
  transformed.y += sin(beat) * out0 * 0.13 * aFly;
  transformed.x *= mix(0.12, 0.75 + 0.25 * cos(beat), aFly);
  transformed.y -= (1.0 - aFly) * 0.03;
}`);
    };
    mat.customProgramCacheKey = () => 'critters';
    this.mesh = new InstancedMesh(geo, mat, places.length);
    this.mesh.castShadow = kit.quality.shadows;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.name = kind;
  }

  /** `down`: how many have come (0..1); they come one after another. */
  update(time: number, down: number): void {
    const { list, kind } = this;
    list.forEach((c, i) => {
      const k = smoothstep(0, 1, Math.min(1, Math.max(0, down * 1.7 - c.seed * 0.7)));
      // Pauses and short moves, each at its own time.
      const beat = time * (kind === 'quail' ? 0.42 : 0.55) + c.seed * 40;
      const n = Math.floor(beat);
      const f = beat - n;
      const turn = (j: number): number => c.yaw + Math.sin(j * 12.9898 + c.seed * 78.2) * 2.6;
      const step = kind === 'quail' ? 0.34 : 0.3;
      const go = smoothstep(0.62, kind === 'quail' ? 0.95 : 0.8, f);
      // Wandering about one's place: the place itself never drifts.
      const ax = c.x + Math.sin(n * 1.7 + c.seed * 9) * step;
      const az = c.z + Math.cos(n * 2.3 + c.seed * 5) * step;
      const bx = c.x + Math.sin((n + 1) * 1.7 + c.seed * 9) * step;
      const bz = c.z + Math.cos((n + 1) * 2.3 + c.seed * 5) * step;
      const x = ax + (bx - ax) * go;
      const z = az + (bz - az) * go;
      const head = Math.atan2(bx - ax, bz - az);
      const to = head + Math.sin(turn(n)) * 0.2;
      let y = this.ground(x, z);
      let pitch: number;
      let lift: number;
      let [px, pz] = [x, z];
      if (kind === 'frog') {
        lift = Math.sin(Math.PI * go) * 0.13;
        pitch = -Math.cos(Math.PI * go) * 0.45 * (go > 0 && go < 1 ? 1 : 0);
      } else {
        pitch = f < 0.5 ? 0.5 * Math.max(0, Math.sin(time * 5 + c.seed * 30)) ** 3 : 0;
        // Out of the air in a slanting glide.
        const off = 1 - k;
        px += off * (26 + c.seed * 16);
        pz -= off * (10 + 14 * ((c.seed * 7) % 1));
        lift = off * off * 13 + off * 1.6;
        pitch -= off * 0.2;
      }
      y += lift;
      const vis = kind === 'frog' ? k : k > 0.002 ? 1 : 0;
      this.q.setFromEuler(this.e.set(pitch, kind === 'quail' && k < 0.98 ? -1.15 : to, 0, 'YXZ'));
      this.m.compose(this.p.set(px, y, pz), this.q, this.s.setScalar(Math.max(1e-4, c.scale * vis)));
      this.mesh.setMatrixAt(i, this.m);
      this.fly.setX(i, 1 - smoothstep(0.93, 1, k));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.fly.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as MeshStandardMaterial).dispose();
    this.mesh.dispose();
  }
}

/** Places for small things around a middle. */
export function strewn(c: XZ, r: number, n: number, seed: number, hole = 0): XZ[] {
  const rng = createRng(seed);
  return Array.from({ length: n }, () => {
    const a = rng() * Math.PI * 2;
    const d = hole + (r - hole) * Math.sqrt(rng());
    return { x: c.x + Math.cos(a) * d, z: c.z + Math.sin(a) * d };
  });
}

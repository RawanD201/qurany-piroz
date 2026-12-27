/** The four birds of 2:260. The Quran does not say of what kinds; each has another coat here. */
import { BufferAttribute, type BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Euler, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { smoothstep } from '../../core/math';
import { worldNoise } from '../../core/simplex';
import { Sculpt, type VolumeOptions } from '../../gfx/sculpt';
import type { Kit } from '../Kit';

const col = (h: number): Color => new Color().setHex(h);
/** White is where the coat of each bird goes; the rest keeps its colour. */
const COAT = new Color(1, 1, 1);
const LIGHT = new Color(1.35, 1.32, 1.26);
const DARK = new Color(0.5, 0.48, 0.46);
export const BIRD_COATS: readonly Color[] = [col(0x7f8288), col(0x8a6440), col(0xd9d0bf), col(0x4a443f)];
const SPAN = 0.36;

/** About the size of a dove, 32 cm long; `aWing`: how far out on the wing (sign: side), `aFold`: 1 on the folded wing. */
function bird(coarse: number): BufferGeometry {
  const o = (color: Color, k = 0.025): VolumeOptions => ({ color, k });
  const s = new Sculpt();
  s.blob([0, 0.155, 0], [0.066, 0.07, 0.115], o(COAT), -0.3)
    .blob([0, 0.14, 0.04], [0.058, 0.06, 0.075], o(LIGHT))
    .limb([0, 0.19, 0.075], [0, 0.25, 0.105], 0.038, 0.028, o(COAT))
    .blob([0, 0.268, 0.112], [0.03, 0.029, 0.034], o(COAT, 0.012))
    .limb([0, 0.264, 0.14], [0, 0.256, 0.168], 0.008, 0.003, o(col(0x3a3128), 0.004))
    .blob([0.024, 0.274, 0.122], [0.0065, 0.0065, 0.0065], { ...o(col(0x100c08), 0.001), mirror: true })
    .limb([0.03, 0.09, 0.005], [0.034, 0.006, 0.016], 0.008, 0.005, { ...o(col(0x9c5b45), 0.01), mirror: true })
    .limb([0.034, 0.005, 0.0], [0.036, 0.004, 0.045], 0.005, 0.004, { ...o(col(0x9c5b45), 0.004), mirror: true })
    // The folded wing lies along the flank.
    .limb([0.05, 0.17, 0.05], [0.036, 0.15, -0.13], 0.036, 0.016, { ...o(DARK, 0.012), mirror: true, flat: 0.5 });
  const g = s.build({ parts: [{ lo: [-0.1, -0.01, -0.18], hi: [0.1, 0.32, 0.19], cell: 0.0105 * coarse }] });
  const P = g.getAttribute('position');
  const C = g.getAttribute('color') as BufferAttribute;
  const n = P.count;
  for (let i = 0; i < n; i++) {
    const f = 1 + worldNoise.noise(P.getX(i) * 60, P.getZ(i) * 22 + P.getY(i) * 40) * 0.16;
    C.setXYZ(i, C.getX(i) * f, C.getY(i) * f, C.getZ(i) * f);
  }
  const pos: number[] = [];
  const nor: number[] = [];
  const color: number[] = [];
  const wing: number[] = [];
  const idx: number[] = [];
  const sheet = (nu: number, nv: number, at: (u: number, v: number) => [number, number, number], tone: (u: number, v: number) => number, out: (u: number) => number): void => {
    const start = pos.length / 3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const [u, v] = [i / nu, j / nv];
        pos.push(...at(u, v));
        nor.push(0, 1, 0);
        const t = tone(u, v);
        color.push(t, t * 0.985, t * 0.96);
        wing.push(out(u));
        if (i < nu && j < nv) {
          const a = start + j * (nu + 1) + i;
          idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
        }
      }
    }
  };
  // Wings: broad at the arm, pointed at the hand, the trailing edge in feathers.
  for (const side of [1, -1]) {
    sheet(16, 5, (u, v) => {
      const chord = 0.17 * (1 - 0.62 * u ** 2.2) * (u > 0.97 ? 0.5 : 1);
      const lead = 0.075 + 0.045 * Math.sin(u * 2.6) - 0.1 * u * u;
      const feather = v === 1 ? 0.012 * Math.abs(Math.sin(u * 16 * Math.PI * 0.5)) : 0;
      return [side * (0.03 + u * SPAN), 0.195 - 0.012 * v * v, lead - v * chord + feather];
    }, (u, v) => (0.95 - 0.45 * smoothstep(0.55, 1, v) - 0.3 * u * smoothstep(0.3, 1, v)) * (0.92 + 0.16 * (Math.floor(u * 16) % 2)), (u) => side * Math.max(0.001, u));
  }
  // Tail: a fan that opens in flight.
  sheet(6, 3, (u, v) => {
    const a = (u - 0.5) * 0.62;
    return [Math.sin(a) * (0.05 + v * 0.14), 0.15 + 0.004 - v * 0.012, -0.1 - Math.cos(a) * v * 0.15];
  }, (u, v) => 0.95 - 0.5 * smoothstep(0.5, 0.95, v) + 0.06 * (Math.round(u * 6) % 2), () => 0);
  const all = (name: string, extra: number[], size: number): BufferAttribute => new BufferAttribute(new Float32Array([...(g.getAttribute(name)?.array ?? new Float32Array(n * size)), ...extra]), size);
  const body = Array.from(g.index!.array);
  g.setAttribute('position', all('position', pos, 3));
  g.setAttribute('normal', all('normal', nor, 3));
  g.setAttribute('color', all('color', color, 3));
  g.setAttribute('aWing', new BufferAttribute(new Float32Array([...new Float32Array(n), ...wing]), 1));
  g.setIndex([...body, ...idx.map((v) => v + n)]);
  return g;
}

export class Birds {
  readonly mesh: InstancedMesh;
  private readonly fly: InstancedBufferAttribute;
  private readonly m = new Matrix4();
  private readonly q = new Quaternion();
  private readonly e = new Euler();
  private readonly p = new Vector3();
  private readonly s = new Vector3();

  constructor(kit: Kit, private readonly scale = 1.15) {
    const geo = bird(kit.fine ? 1 : kit.quality.level === 'medium' ? 1.3 : 1.7);
    this.fly = new InstancedBufferAttribute(new Float32Array(BIRD_COATS.length * 2), 2).setUsage(DynamicDrawUsage);
    geo.setAttribute('aFly', this.fly);
    const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aWing;\nattribute vec2 aFly; // spread, beat')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
if (aWing != 0.0) {
  // The hand of the wing follows the arm a little later.
  float out0 = abs(aWing);
  float lift = sin(aFly.y) * 0.85 + sin(aFly.y - out0 * 1.3) * 0.5;
  float a = lift * 0.75 * aFly.x;
  float reach = out0 * ${SPAN.toFixed(2)};
  transformed.x = sign(aWing) * (0.03 + reach * cos(a) * aFly.x);
  transformed.y += reach * sin(a) - (1.0 - aFly.x) * 0.02;
  transformed.z *= mix(0.35, 1.0, aFly.x);
}`);
    };
    mat.customProgramCacheKey = () => 'birds';
    this.mesh = new InstancedMesh(geo, mat, BIRD_COATS.length);
    BIRD_COATS.forEach((c, i) => this.mesh.setColorAt(i, c));
    this.mesh.castShadow = kit.quality.shadows;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'birds';
  }

  /** `spread`: 0 wings folded, 1 in flight; `beat`: phase of the wings. */
  set(i: number, x: number, y: number, z: number, yaw: number, pitch: number, roll: number, spread: number, beat: number, seen = 1): void {
    this.q.setFromEuler(this.e.set(pitch, yaw, roll, 'YXZ'));
    this.m.compose(this.p.set(x, y, z), this.q, this.s.setScalar(Math.max(1e-4, this.scale * seen)));
    this.mesh.setMatrixAt(i, this.m);
    this.fly.setXY(i, spread, beat);
  }

  flush(): void {
    this.mesh.instanceMatrix.needsUpdate = true;
    this.fly.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as MeshStandardMaterial).dispose();
    this.mesh.dispose();
  }
}

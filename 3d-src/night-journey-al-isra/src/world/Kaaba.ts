/**
 * The Kaaba after Quraysh rebuilt it about 605 CE, artistic reconstruction: a cloth
 * covering of heavy, naturally dark wool hung over it and sewn from strips, tied down
 * along the foot and cut away around the door; the door, of a single leaf as al-Azraqi
 * says, raised above the ground on the north-east side with wooden steps before it; a
 * course of stone along the base. The cloth hangs in folds and stirs a little in the
 * wind.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial, TorusGeometry, type Material } from 'three';
import { box, mud, paint, pole } from '../build/kit';
import type { Obstacle, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { SimplexNoise2D } from '../core/noise';
import { smoothstep } from '../core/math';
import { BUMP_GLSL } from '../gfx/glsl';
import { NIGHT_LIGHT_GLSL, nightUniforms } from '../gfx/nightLight';
import { KAABA, KAABA_DOOR, KAABA_STEPS, kaabaToWorld } from './layout';
import { townSurface } from './town/Town';
import { PieceCollector } from './town/pieces';

const folds = new SimplexNoise2D(404);
/** Where the cloth ends above the ground, and how thick the stone course under it is. */
const HEM = 0.62;
const TOP = KAABA.height;
/** The opening cut in the cloth around the door: along the wall (local z), and up it. */
const CUT = { z0: KAABA_DOOR.z - KAABA_DOOR.width / 2 - 0.14, z1: KAABA_DOOR.z + KAABA_DOOR.width / 2 + 0.14, y0: KAABA_DOOR.sill - 0.14, y1: KAABA_DOOR.sill + KAABA_DOOR.height + 0.16 };
/** Length of the cloth around the building. */
const LOOP = 4 * (KAABA.halfX + KAABA.halfZ + 0.24) - 8 * 0.16 + 2 * Math.PI * 0.16;

/** Height of a fold (metres) at `s` along the wall and `y` above the ground. */
function fold(s: number, y: number): number {
  const down = Math.min(1, Math.max(0, (TOP - y) / (TOP - HEM)));
  // Pleats gather at the top and open toward the foot.
  const lead = s + 0.35 * folds.noise(s * 0.13, y * 0.05) + 0.1 * folds.noise(s * 0.6, y * 0.22);
  const pleat = Math.sin(lead * 3.9 + 1.3 * folds.noise(s * 0.31, 3)) * 0.6 + Math.sin(lead * 8.3 + 2) * 0.25;
  const sag = folds.noise(s * 0.22, y * 0.16 + 7) * 0.5;
  // Drawn in where the cords hold the hem.
  const hem = smoothstep(0.86, 1, down) * (0.5 + 0.5 * Math.cos((s / 1.55) * Math.PI * 2)) * 0.1;
  return (0.035 + 0.085 * Math.pow(down, 0.7)) * (pleat + sag) - hem;
}

function clothGeometry(level: QualityProfile['level']): BufferGeometry {
  const step = level === 'high' ? 0.14 : level === 'medium' ? 0.2 : 0.34;
  const rows = level === 'high' ? 56 : level === 'medium' ? 36 : 18;
  const r = 0.16;
  // The outline, corners slightly rounded, anticlockwise from above.
  const ring: Array<[x: number, z: number, nx: number, nz: number, s: number]> = [];
  const [hx, hz] = [KAABA.halfX + 0.12, KAABA.halfZ + 0.12];
  const corner = [[hx - r, hz - r], [-hx + r, hz - r], [-hx + r, -hz + r], [hx - r, -hz + r]];
  let s = 0;
  const put = (x: number, z: number, nx: number, nz: number): void => {
    const p = ring[ring.length - 1];
    if (p) s += Math.hypot(x - p[0], z - p[1]);
    ring.push([x, z, nx, nz, s]);
  };
  for (let i = 0; i < 4; i++) {
    const [cx, cz] = corner[i];
    for (let k = 0; k <= 4; k++) {
      const a = (i + k / 4) * (Math.PI / 2);
      put(cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a));
    }
    const [nx, nz] = corner[(i + 1) % 4];
    const a = (i + 1) * (Math.PI / 2);
    const len = Math.hypot(nx - cx, nz - cz);
    const n = Math.round(len / step);
    const stops = Array.from({ length: n - 1 }, (_, k) => ((k + 1) / n) * len);
    if (i === 3) {
      // The side of the door: the edges of the opening fall between two threads.
      for (const z of [CUT.z0, CUT.z1]) {
        const at = z - cz;
        const near = stops.reduce((b, t, k) => (Math.abs(t - at) < Math.abs(stops[b] - at) ? k : b), 0);
        stops[near] = at;
      }
    }
    for (const t of stops) put(cx + ((nx - cx) * t) / len + Math.cos(a) * r, cz + ((nz - cz) * t) / len + Math.sin(a) * r, Math.cos(a), Math.sin(a));
  }
  put(ring[0][0], ring[0][1], ring[0][2], ring[0][3]);
  const n = ring.length;
  const total = ring[n - 1][4];
  const count = n * (rows + 1);
  const heights = Array.from({ length: rows + 1 }, (_, j) => TOP + 0.02 - ((TOP - HEM) * j) / rows);
  for (const y of [CUT.y0, CUT.y1]) heights[heights.reduce((b, v, k) => (Math.abs(v - y) < Math.abs(heights[b] - y) ? k : b), 0)] = y;
  /** Metres from the opening; 0 on its edge and within it. */
  const fromDoor = (x: number, y: number, z: number): number => (x < KAABA.halfX ? 9 : Math.hypot(Math.max(CUT.z0 - z, z - CUT.z1, 0), Math.max(CUT.y0 - y, y - CUT.y1, 0)));
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const out = new Float32Array(count * 3);
  for (let j = 0; j <= rows; j++) {
    const y = heights[j];
    for (let i = 0; i < n; i++) {
      const [x, z, nx, nz, at] = ring[i];
      // The two ends of the loop must meet.
      const close = smoothstep(total - 1.2, total, at);
      // Drawn flat and nailed to the frame of the door.
      const loose = smoothstep(0, 1.1, fromDoor(x, y, z));
      const f = (fold(at, y) * (1 - close) + fold(at - total, y) * close) * loose;
      const o = j * n + i;
      const [wx, wz] = kaabaToWorld(x + nx * f, z + nz * f);
      pos.set([wx, y - (j === rows ? 0.03 * folds.noise(at * 1.1, 5) : 0), wz], o * 3);
      uv.set([at, y], o * 2);
      const [ox, oz] = kaabaToWorld(nx, nz);
      // How far the fold stands out: hollows lie in shade.
      out.set([ox * loose, oz * loose, f], o * 3);
    }
  }
  const index: number[] = [];
  for (let j = 0; j < rows; j++) {
    const y = (heights[j] + heights[j + 1]) / 2;
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i;
      if (fromDoor((ring[i][0] + ring[i + 1][0]) / 2, y, (ring[i][1] + ring[i + 1][1]) / 2) === 0) continue;
      index.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setAttribute('aOut', new BufferAttribute(out, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  const nor = g.getAttribute('normal');
  for (let j = 0; j <= rows; j++) {
    const a = j * n;
    const b = a + n - 1;
    const v = [nor.getX(a) + nor.getX(b), nor.getY(a) + nor.getY(b), nor.getZ(a) + nor.getZ(b)];
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    nor.setXYZ(a, v[0] / l, v[1] / l, v[2] / l);
    nor.setXYZ(b, v[0] / l, v[1] / l, v[2] / l);
  }
  return g;
}

function clothMaterial(u: SharedUniforms): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ color: 0x544a42, roughness: 0.95, metalness: 0 });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, uTime: u.uTime, uFogColor: u.uFogColor }, nightUniforms(u));
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aOut;\nuniform float uTime;\nvarying vec2 vWall;\nvarying vec3 vAt;\nvarying vec3 vFace;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vWall = uv;
vFace = normal;
{
  // A slow breath of wind that runs along the wall, strongest below the middle.
  float loose = smoothstep(${TOP.toFixed(1)}, 3.0, position.y) * smoothstep(${(HEM - 0.05).toFixed(2)}, 1.8, position.y);
  // Still where the two ends of the loop meet, or a gap would open between them.
  loose *= smoothstep(0.0, 1.4, uv.x) * smoothstep(0.0, 1.4, ${LOOP.toFixed(3)} - uv.x);
  float w = sin(uv.x * 0.62 - uTime * 0.7 + position.y * 0.25) * 0.6 + sin(uv.x * 1.45 + uTime * 1.05 - position.y * 0.5) * 0.4;
  transformed.xz += aOut * w * 0.035 * loose;
}
vAt = transformed;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uNoiseTex;\nuniform vec3 uFogColor;\nvarying vec2 vWall;\nvarying vec3 vAt;\nvarying vec3 vFace;\nfloat clothBump;\n${BUMP_GLSL}\n${NIGHT_LIGHT_GLSL}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  vec2 w = vWall;
  float near = 1.0 - smoothstep(0.25, 0.8, fwidth(w.x) * 14.0);
  float warp = texture2D(uNoiseTex, w * vec2(5.2, 0.35)).a;
  float weft = texture2D(uNoiseTex, w * vec2(0.35, 5.2)).a;
  float worn = texture2D(uNoiseTex, w * vec2(0.09, 0.05)).r;
  float dye = texture2D(uNoiseTex, w * 0.31 + 0.4).g;
  // Strips of wool sewn edge to edge, each from another flock.
  float strip = floor(w.x / 1.18);
  float each = fract(sin(strip * 91.7) * 4375.5);
  float edge = abs(fract(w.x / 1.18) - 0.5) * 1.18;
  float seam = 1.0 - smoothstep(0.0, 0.035, 0.59 - edge);
  float cross = 1.0 - smoothstep(0.0, 0.03, abs(fract(w.y / 3.1 + each * 0.4) - 0.5) * 3.1);
  float line = max(seam, cross * 0.7) * mix(0.35, 1.0, near);
  diffuseColor.rgb *= (0.78 + worn * 0.44) * (0.84 + dye * 0.32) * (0.88 + each * 0.24) * (0.84 + (warp + weft) * 0.16 * (0.5 + 0.5 * near));
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.24, 1.06, 0.88), smoothstep(0.5, 0.8, dye) * 0.7);
  diffuseColor.rgb *= 1.0 - 0.42 * line;
  // Dust from the ground on the foot of the cloth.
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.21, 0.165, 0.115), 0.4 * (1.0 - smoothstep(0.5, 2.1, w.y + dye * 0.8)));
  clothBump = (warp + weft) * 0.0016 * near - line * 0.008;
}`,
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, clothBump);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * nightGlow(vAt, normalize(vFace), vAt.y);
{
  // Loose fibres catch the light of the sky along the edges of the folds.
  float graze = 1.0 - abs(dot(normal, normalize(vViewPosition)));
  totalEmissiveRadiance += uFogColor * (0.05 + 0.32 * graze * graze * graze);
}`);
  };
  mat.customProgramCacheKey = () => 'kaaba-cloth';
  return mat;
}

export class Kaaba {
  readonly object = new Group();
  readonly solids: Obstacle[];
  private readonly materials: Material[] = [];

  constructor(opts: { quality: QualityProfile; uniforms: SharedUniforms }) {
    const { quality, uniforms } = opts;
    this.object.name = 'kaaba';
    const cloth = new Mesh(clothGeometry(quality.level), clothMaterial(uniforms));
    cloth.name = 'kaaba';
    this.materials.push(cloth.material);
    this.add(cloth, quality.shadows);

    const out = new PieceCollector();
    out.at(0, 0, 0);
    const hex = (h: number): Color => new Color().setHex(h);
    const yaw = KAABA.yaw;
    const at = (lx: number, lz: number): [number, number] => kaabaToWorld(lx, lz);
    // The roof: boards under beaten earth, a low rim on which the cloth is made fast.
    out.add('adobe', mud({ w: KAABA.halfX * 2 + 0.1, d: KAABA.halfZ * 2 + 0.1, radius: 0.12, wobble: 0.01, step: 2, rings: [[0, 0], [0, 0.55], [0.06, 0.62], [0.5, 0.62], [0.56, 0.5], [0.6, 0.2]] }, 0, TOP - 0.55, 0, yaw, hex(0x8b7a64)));
    // The course of stone at the foot.
    out.add('masonry', mud({ w: KAABA.halfX * 2 + 0.9, d: KAABA.halfZ * 2 + 0.9, radius: 0.37, wobble: 0.012, step: 1.6, rings: [[0, 0], [0.01, 0.62], [0.05, 0.68], [0.34, 0.86]] }, 0, -0.32, 0, yaw, hex(0xa69c8a)));
    // Cords from the hem to the stones.
    if (quality.level !== 'low') {
      const cord = hex(0x6f6250);
      const ties = (n: number, f: (t: number) => [number, number, number, number]): void => {
        for (let i = 0; i < n; i++) {
          const [lx, lz, nx, nz] = f((i + 0.5) / n);
          const [ax, az] = at(lx + nx * 0.13, lz + nz * 0.13);
          const [bx, bz] = at(lx + nx * 0.36, lz + nz * 0.36);
          out.add('wood', pole([ax, HEM + 0.05, az], [bx, 0.33, bz], 0.014, 0.014, cord, 5), 'fine');
        }
      };
      ties(8, (t) => [KAABA.halfX, (t * 2 - 1) * KAABA.halfZ, 1, 0]);
      ties(8, (t) => [-KAABA.halfX, (t * 2 - 1) * KAABA.halfZ, -1, 0]);
      ties(7, (t) => [(t * 2 - 1) * KAABA.halfX, KAABA.halfZ, 0, 1]);
      ties(7, (t) => [(t * 2 - 1) * KAABA.halfX, -KAABA.halfZ, 0, -1]);
    }
    this.door(out, at, hex);
    this.steps(out, at, hex);
    const mats = new Map<string, Material>();
    this.solids = [{ kind: 'box', x: 0, z: 0, halfX: KAABA.halfX + 0.2, halfZ: KAABA.halfZ + 0.2, yaw, from: 0, top: TOP + 0.1 }, ...out.solids];
    for (const { kind, geometry } of out.build()) {
      let m = mats.get(kind);
      if (!m) {
        mats.set(kind, (m = townSurface(uniforms, kind)));
        this.materials.push(m);
      }
      this.add(new Mesh(geometry, m), quality.shadows);
    }
  }

  /** The frame, and the door of a single leaf (al-Azraqi) in it, closed, well above the ground near the eastern corner. */
  private door(out: PieceCollector, at: (lx: number, lz: number) => [number, number], hex: (h: number) => Color): void {
    const { z: mid, width: w, sill, height: h } = KAABA_DOOR;
    const front = KAABA.halfX + 0.36;
    const put = (lx: number, y: number, lz: number, bw: number, bh: number, bd: number, c: number): void => {
      const [x, z] = at(lx, lz);
      out.add('wood', box(bw, bh, bd, x, y, z, KAABA.yaw, hex(c)));
    };
    const cx = front - 0.28;
    for (const s of [-1, 1]) {
      put(cx, sill - 0.12, mid + s * (w / 2 + 0.135), 0.56, h + 0.12, 0.27, 0x8d6b46);
      put(front + 0.02, sill - 0.12, mid + s * (w / 2 + 0.25), 0.06, h + 0.3, 0.09, 0x6d4f31);
    }
    put(cx + 0.03, sill + h, mid, 0.62, 0.3, w + 0.8, 0x856441);
    put(cx + 0.05, sill + h + 0.3, mid, 0.7, 0.09, w + 0.94, 0x6d4f31);
    put(cx + 0.04, sill - 0.2, mid, 0.68, 0.2, w + 0.66, 0x7a5a3a);
    const planks = 6;
    const wide = w / planks;
    const face = KAABA.halfX + 0.05;
    for (let i = 0; i < planks; i++) put(face, sill, mid - w / 2 + (i + 0.5) * wide, 0.075, h, wide - 0.008, [0x9a7449, 0x8b6741, 0xa47c50, 0x916c44, 0x9d774c, 0x87633d][i]);
    for (const y of [0.32, 1.38, 2.44]) put(face + 0.06, sill + y, mid, 0.05, 0.19, w - 0.12, 0x6a4c2e);
    // The bolt and the ring.
    put(face + 0.12, sill + 0.86, mid - w / 2 + 0.36, 0.05, 0.07, 0.5, 0x5c5248);
    const [rx, rz] = at(face + 0.13, mid - w / 2 + 0.3);
    const ring = new TorusGeometry(0.085, 0.014, 8, 24);
    ring.rotateY(KAABA.yaw + Math.PI / 2);
    ring.translate(rx, sill + 1.1, rz);
    out.add('wood', paint(ring, hex(0x9a773f)));
  }

  /** Wooden steps up to the door. */
  private steps(out: PieceCollector, at: (lx: number, lz: number) => [number, number], hex: (h: number) => Color): void {
    const { landing, to, half } = KAABA_STEPS;
    const { z: mid, sill } = KAABA_DOOR;
    const yaw = KAABA.yaw;
    const wood = hex(0x86663f);
    const beam = (x0: number, y0: number, x1: number, y1: number, lz: number, r: number, c = wood): void => {
      const [ax, az] = at(x0, lz);
      const [bx, bz] = at(x1, lz);
      out.add('wood', pole([ax, y0, az], [bx, y1, bz], r, r * 0.94, c, 9));
    };
    const plank = (lx: number, y: number, lz: number, w: number, h: number, d: number, c: Color): void => {
      const [x, z] = at(lx, lz);
      out.add('wood', box(w, h, d, x, y, z, yaw, c));
    };
    const tints = [0x94724a, 0x86663f, 0x9c794f, 0x7d5e3a].map(hex);
    const inner = KAABA.halfX + 0.38;
    const boards = 4;
    for (let i = 0; i < boards; i++) plank(inner + ((i + 0.5) / boards) * (landing - inner), sill - 0.07, mid, (landing - inner) / boards - 0.012, 0.06, half * 2, tints[i % 4]);
    const n = 9;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      plank(landing + (to - landing) * t, sill * (1 - t) - 0.05, mid, 0.36, 0.055, half * 2 - 0.06, tints[(i * 3) % 4]);
    }
    for (const s of [-1, 1]) {
      const lz = mid + s * (half - 0.14);
      beam(landing - 0.1, sill - 0.2, to + 0.05, -0.08, lz, 0.075);
      for (const lx of [inner + 0.18, landing - 0.12]) beam(lx, -0.3, lx, sill - 0.08, lz, 0.075, hex(0x74563a));
      beam(inner + 0.05, sill - 0.16, landing, sill - 0.16, lz, 0.065);
      beam(inner + 0.2, 0.25, landing - 0.14, sill - 0.35, lz, 0.045, hex(0x74563a));
    }
  }

  private add(m: Mesh, shadows: boolean): void {
    m.castShadow = shadows;
    m.receiveShadow = shadows;
    this.object.add(m);
  }

  dispose(): void {
    this.object.traverse((o) => {
      if (o instanceof Mesh) o.geometry.dispose();
    });
    for (const m of this.materials) m.dispose();
  }
}

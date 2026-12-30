/**
 * The Kaaba after Quraysh rebuilt it about 605 CE, artistic reconstruction: a cloth
 * covering of heavy, naturally dark wool hung over it and sewn from strips, tied down
 * along the foot and cut away around the door; the door, of a single leaf as al-Azraqi
 * says, raised above the ground on the north-east side with wooden steps before it; a
 * course of stone along the base. The cloth hangs in folds and stirs a little in the
 * wind. The visitor opens and closes the door (the room: KaabaRoom.ts).
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  type Material,
} from 'three';
import { box, mud, paint, pole } from '../build/kit';
import { idolsStand } from '../core/era';
import type { FrameContext, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { SimplexNoise2D } from '../core/noise';
import { clamp, damp, smoothstep } from '../core/math';
import { BUMP_GLSL } from '../gfx/glsl';
import { NIGHT_LIGHT_GLSL, nightUniforms } from '../gfx/nightLight';
import { RoomIdols } from './Idols';
import { KaabaRoom } from './KaabaRoom';
import { kaabaSurface, type KaabaLight } from './kaabaLight';
import { KAABA, KAABA_DOOR, KAABA_ROOM, KAABA_STEPS, insideKaaba, kaabaToWorld, worldToKaaba } from './layout';
import { drawPaintings } from './paintings';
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
  // Never deeper than the wall behind it.
  return Math.max(-0.075, (0.045 + 0.12 * Math.pow(down, 0.7)) * (pleat + sag) - hem);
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
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, uTime: u.uTime, uNight: u.uNight }, nightUniforms(u));
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aOut;\nuniform float uTime;\nvarying vec2 vWall;\nvarying vec3 vAt;\nvarying vec3 vFace;\nvarying float vFold;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vWall = uv;
vFold = aOut.z;
vFace = normal;
{
  // A slow breath of wind that runs along the wall, strongest below the middle.
  float loose = smoothstep(${TOP.toFixed(1)}, 3.0, position.y) * smoothstep(${(HEM - 0.05).toFixed(2)}, 1.8, position.y);
  // Still where the two ends of the loop meet, or a gap would open between them.
  loose *= smoothstep(0.0, 1.4, uv.x) * smoothstep(0.0, 1.4, ${LOOP.toFixed(3)} - uv.x);
  float w = sin(uv.x * 0.62 - uTime * 0.7 + position.y * 0.25) * 0.6 + sin(uv.x * 1.45 + uTime * 1.05 - position.y * 0.5) * 0.4;
  transformed.xz += aOut.xy * w * 0.035 * loose;
}
vAt = transformed;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D uNoiseTex;\nuniform float uNight;\nvarying vec2 vWall;\nvarying vec3 vAt;\nvarying vec3 vFace;\nvarying float vFold;\nfloat clothBump;\n${BUMP_GLSL}\n${NIGHT_LIGHT_GLSL}`)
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
  float line = seam * mix(0.25, 1.0, near);
  // Narrow stripes in the wool as it came from the sheep: brown, grey and nearly black.
  float across = fract(w.x / 1.18) * 1.18;
  float stripe = smoothstep(0.035, 0.05, abs(across - 0.3 - each * 0.2)) * smoothstep(0.02, 0.032, abs(across - 0.78 - each * 0.12));
  diffuseColor.rgb *= (0.84 + worn * 0.32) * (0.94 + dye * 0.12) * (0.84 + each * 0.32) * (0.76 + (warp + weft) * 0.24 * (0.5 + 0.5 * near));
  diffuseColor.rgb = mix(diffuseColor.rgb * vec3(1.5, 1.36, 1.18), diffuseColor.rgb, stripe);
  diffuseColor.rgb *= mix(0.42, 1.16, smoothstep(-0.09, 0.12, vFold));
  diffuseColor.rgb *= 1.0 - 0.3 * line;
  // Dust from the ground on the foot of the cloth.
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.21, 0.165, 0.115), 0.4 * (1.0 - smoothstep(0.5, 2.1, w.y + dye * 0.8)));
  clothBump = (warp + weft) * 0.003 * near - line * 0.004;
}`,
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = bumped(normal, -vViewPosition, clothBump);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * nightGlow(vAt, normalize(vFace), vAt.y);
{
  // Loose fibres catch the light of the sky along the edges of the folds.
  float graze = 1.0 - abs(dot(normal, normalize(vViewPosition)));
  totalEmissiveRadiance += vec3(0.011, 0.018, 0.036) * uNight * (0.05 + 0.32 * graze * graze * graze);
}`);
  };
  mat.customProgramCacheKey = () => 'kaaba-cloth';
  return mat;
}

export interface KaabaOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** How far the open leaf has turned into the wall. */
const WIDE = 1.52;
/** The doorway within its walls; no one closes the door on themselves. */
const SILL = { from: KAABA_ROOM.halfX - 0.34, to: KAABA.halfX + 0.58 } as const;

export class Kaaba {
  readonly object = new Group();
  private readonly materials: Material[] = [];
  private readonly light: KaabaLight = { uDoorOpen: { value: 0 }, uPaint: { value: drawPaintings() } };
  private readonly room: KaabaRoom;
  private readonly idols: RoomIdols;
  private readonly leaf = new Group();
  private wanted = false;

  constructor(opts: KaabaOptions) {
    const { quality, uniforms } = opts;
    this.object.name = 'kaaba';
    const cloth = new Mesh(clothGeometry(quality.level), clothMaterial(uniforms));
    cloth.name = 'kaaba';
    this.materials.push(cloth.material);
    this.add(cloth, quality.shadows);

    this.room = new KaabaRoom({ quality, uniforms, light: this.light });
    this.room.object.rotation.y = KAABA.yaw;
    this.object.add(this.room.object);
    // They are seen with the room, and only before the Prophet's mission.
    this.idols = new RoomIdols({ quality, uniforms, light: this.light });
    this.room.object.add(this.idols.object);
    this.door(opts);
    this.open = 0;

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
    this.steps(out, at, hex);
    const mats = new Map<string, Material>();
    for (const { kind, geometry } of out.build()) {
      let m = mats.get(kind);
      if (!m) {
        mats.set(kind, (m = townSurface(uniforms, kind)));
        this.materials.push(m);
      }
      this.add(new Mesh(geometry, m), quality.shadows);
    }
  }

  /** The frame, and one leaf of old planks on it, well above the ground near the eastern corner. */
  private door({ quality, uniforms }: KaabaOptions): void {
    const hex = (h: number): Color => new Color().setHex(h);
    const { z: mid, width: w, sill, height: h } = KAABA_DOOR;
    const wood = kaabaSurface(uniforms, this.light, 'wood', quality.level === 'low');
    const metal = kaabaSurface(uniforms, this.light, 'metal', quality.level === 'low');
    this.materials.push(wood, metal);
    const build = (parent: Group, fill: (out: PieceCollector) => void): void => {
      const out = new PieceCollector(1000);
      out.at(0, 0, 0);
      fill(out);
      for (const { kind, geometry } of out.build()) {
        const m = new Mesh(geometry, kind === 'metal' ? metal : wood);
        m.castShadow = m.receiveShadow = quality.shadows;
        parent.add(m);
      }
    };
    const frame = new Group();
    frame.rotation.y = KAABA.yaw;
    const front = KAABA.halfX + 0.36;
    const back = KAABA.halfX - 0.2;
    const depth = front - back;
    const cx = (front + back) / 2;
    build(frame, (out) => {
      for (const s of [-1, 1]) {
        out.add('wood', box(depth, h + 0.12, 0.27, cx, sill - 0.12, mid + s * (w / 2 + 0.135), 0, hex(0x8d6b46)));
        // A narrow outer moulding.
        out.add('wood', box(0.06, h + 0.3, 0.09, front + 0.02, sill - 0.12, mid + s * (w / 2 + 0.25), 0, hex(0x6d4f31)));
      }
      out.add('wood', box(depth + 0.06, 0.3, w + 0.8, cx + 0.03, sill + h, mid, 0, hex(0x856441)));
      out.add('wood', box(depth + 0.14, 0.09, w + 0.94, cx + 0.05, sill + h + 0.3, mid, 0, hex(0x6d4f31)));
      out.add('wood', box(depth + 0.12, 0.2, w + 0.66, cx + 0.04, sill - 0.2, mid, 0, hex(0x7a5a3a)));
    });
    this.object.add(frame);

    // The leaf hangs on the side of the eastern corner; its own axes: -z along it, +x outward.
    const hinge = new Group();
    hinge.position.set(KAABA.halfX - 0.02, 0, mid + w / 2 - 0.02);
    build(this.leaf, (out) => {
      const planks = 6;
      const wide = (w - 0.05) / planks;
      for (let i = 0; i < planks; i++) {
        const c = hex([0x9a7449, 0x8b6741, 0xa47c50, 0x916c44, 0x9d774c, 0x87633d][i]);
        out.add('wood', box(0.075, h - 0.05, wide - 0.008, 0.05, sill + 0.02, -(i + 0.5) * wide - 0.01, 0, c));
      }
      // Boards behind the joints, so that no light falls through them.
      out.add('wood', box(0.03, h - 0.05, w - 0.06, 0.012, sill + 0.02, -w / 2, 0, hex(0x94703f)));
      for (const y of [0.32, 1.38, 2.44]) {
        for (const x of [-0.01, 0.11]) out.add('wood', box(0.05, 0.19, w - 0.2, x, sill + y, -w / 2, 0, hex(0x6a4c2e)));
        for (let i = 0; i < 7; i++) {
          const nail = new SphereGeometry(0.027, 9, 6);
          nail.scale(0.6, 1, 1);
          nail.translate(0.14, sill + y + 0.095, -0.17 - (i * (w - 0.34)) / 6);
          out.add('metal', paint(nail, hex(0x6c6052)));
        }
      }
      // The ring one knocks and pulls with, and the bolt.
      for (const x of [-0.05, 0.16]) {
        const plate = new CylinderGeometry(0.1, 0.1, 0.02, 22);
        plate.rotateZ(Math.PI / 2);
        plate.translate(x, sill + 1.18, -w + 0.3);
        out.add('metal', paint(plate, hex(0x8a6a3a)));
        const ring = new TorusGeometry(0.085, 0.014, 8, 24);
        ring.rotateY(Math.PI / 2);
        ring.translate(x + Math.sign(x) * 0.03, sill + 1.1, -w + 0.3);
        out.add('metal', paint(ring, hex(0x9a773f)));
      }
      out.add('metal', box(0.05, 0.07, 0.5, 0.17, sill + 0.86, -w + 0.34, 0, hex(0x5c5248)));
    });
    hinge.add(this.leaf);
    const turned = new Group();
    turned.rotation.y = KAABA.yaw;
    turned.add(hinge);
    this.object.add(turned);
  }

  /** Wooden steps; those who went in left their sandals beneath them (al-Azraqi). */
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
    const leather = [0x6b4a2c, 0x7d5a37, 0x59402a].map(hex);
    for (let i = 0; i < 7; i++) {
      const [lx, lz] = [inner + 0.15 + (i % 4) * 0.27, mid - 0.45 + Math.floor(i / 4) * 0.62 + (i % 3) * 0.05];
      for (const s of [-1, 1]) {
        const [x, z] = at(lx + s * 0.055, lz + s * 0.02);
        const sole = new CylinderGeometry(0.05, 0.05, 0.016, 14);
        sole.scale(0.86, 1, 2.5);
        sole.rotateY(yaw + 0.3 * ((i % 3) - 1));
        sole.translate(x, 0.028, z);
        out.add('clay', paint(sole, leather[i % 3]), 'fine');
        const strap = new TorusGeometry(0.041, 0.007, 5, 12, Math.PI);
        strap.rotateY(yaw + 0.3 * ((i % 3) - 1));
        strap.translate(x, 0.034, z);
        out.add('clay', paint(strap, leather[(i + 1) % 3]), 'fine');
      }
    }
  }

  update(ctx: FrameContext): void {
    const to = this.wanted ? 1 : 0;
    const at = ctx.reducedMotion ? to : damp(this.light.uDoorOpen.value, to, this.wanted ? 2.3 : 2.8, ctx.dt);
    this.open = Math.abs(at - to) < 0.002 ? to : at;
    if (!this.room.object.visible) this.room.object.visible = insideKaaba(ctx.camera.position);
    this.idols.object.visible = idolsStand();
  }

  /** Whether the door is open, or is being opened. */
  get opened(): boolean {
    return this.wanted;
  }

  /** Opens or closes the door; `now` without its swing. */
  setDoor(open: boolean, now = false): void {
    this.wanted = open;
    if (now) this.open = open ? 1 : 0;
  }

  /** The door as something in the way: closed, being closed, or not yet open far enough. */
  readonly shut = (): boolean => !this.wanted || this.open < 0.4;

  /** Whether a visitor there, looking that way, has the door before them within reach. */
  atDoor(eye: { x: number; y: number; z: number }, look: { x: number; y: number; z: number }): boolean {
    const [lx, lz] = worldToKaaba(eye.x, eye.z);
    if (lx > SILL.from && lx < SILL.to) return false;
    const outside = lx > 0 && lx >= SILL.to;
    if (outside ? lx > KAABA_STEPS.to + 1.2 || Math.abs(lz - KAABA_DOOR.z) > 2.2 : !insideKaaba(eye)) return false;
    const [x, z] = kaabaToWorld(KAABA.halfX - 0.3, KAABA_DOOR.z);
    const [dx, dy, dz] = [x - eye.x, KAABA_DOOR.sill + 1.5 - eye.y, z - eye.z];
    const away = Math.hypot(dx, dy, dz);
    if (!outside && away > 5.2) return false;
    return (dx * look.x + dy * look.y + dz * look.z) / (away * Math.hypot(look.x, look.y, look.z)) > 0.8;
  }

  /** 0 closed, 1 wide open. */
  get open(): number {
    return this.light.uDoorOpen.value;
  }
  set open(v: number) {
    this.light.uDoorOpen.value = clamp(v, 0, 1);
    this.leaf.rotation.y = WIDE * smoothstep(0, 1, v);
    this.room.object.visible = v > 0;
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
    this.room.dispose();
    this.idols.dispose();
    this.light.uPaint.value?.dispose();
  }
}

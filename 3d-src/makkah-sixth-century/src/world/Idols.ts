/**
 * The idols of Quraysh as they are seen before the Prophet's mission (idolPlan.ts says
 * where they stand, and what is known of them): images of stone and wood, dressed, hung
 * with beads, with lead run round their feet and gifts set down before them, and Hubal in
 * the Kaaba, of red carnelian with a right hand of gold and his seven arrows. Nobody is
 * shown before them. ARTISTIC RECONSTRUCTION.
 */
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, SphereGeometry, Vector2, type Material } from 'three';
import { box, heap, jar, mud, paint, pole } from '../build/kit';
import type { SurfaceKind } from '../build/surfaces';
import { idolsStand } from '../core/era';
import { TAU, mulberry32, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import type { FrameContext, QualityLevel, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { AROUND, ARROWS, BENCHES, BENCH_UP, FAR, HUBAL, ISAF, NAILA, PLINTH, WITHIN, footOf, giftAt, type IdolForm, type IdolSpot } from './idolPlan';
import { kaabaSurface, type KaabaLight } from './kaabaLight';
import { KAABA_ROOM } from './layout';
import { terrainHeight } from './terrainHeight';
import { townSurface } from './town/Town';
import { PieceCollector, type Tier } from './town/pieces';

const hewn = new SimplexNoise2D(360);
const hex = (h: number): Color => new Color().setHex(h);
const STONES = [0xa1937d, 0x8b7e6b, 0xb3a68f, 0x6f665b, 0x57504a, 0x9a7f67, 0x8f8578, 0xbdb3a0].map(hex);
const TIMBER = [0x6b5038, 0x7a5c3f, 0x59422d].map(hex);
const UNDYED = [0xb5a27e, 0xa08a66, 0xc2b494, 0x7c6a52].map(hex);
const BEADS = [0x8a4a33, 0xcfc4ab, 0x4d6a62, 0xa8823f, 0x3d342c].map(hex);
const LEAD = hex(0x53524e);
/** Isaf and Naʾila are of one stone, light enough for their faces to be seen in the Kaaba's shade. */
const PAIR = hex(0xa3937b);
const CLAY = [0xa8764e, 0x8f6445, 0xb48a63].map(hex);
const FLOOR = KAABA_ROOM.floor;

/** Share of the height, half breadth, half depth, squareness, and how far forward. */
type Key = readonly [t: number, w: number, d: number, p: number, off?: number];
const HEAD: readonly Key[] = [[0.78, 0.055, 0.058, 2.1], [0.81, 0.066, 0.074, 2.2], [0.9, 0.077, 0.087, 2.25], [0.955, 0.064, 0.073, 2.2], [0.988, 0.031, 0.036, 2], [1, 0.004, 0.004, 2]];
const GIRTH: Record<IdolForm, readonly Key[]> = {
  stone: [[0, 0.27, 0.17, 3.2], [0.3, 0.285, 0.175, 3], [0.7, 0.235, 0.15, 2.7], [0.9, 0.16, 0.11, 2.4], [0.975, 0.08, 0.055, 2.2], [1, 0.004, 0.004, 2]],
  stele: [[0, 0.19, 0.1, 9], [0.84, 0.178, 0.093, 9], [0.92, 0.155, 0.086, 6], [0.975, 0.1, 0.066, 4], [1, 0.004, 0.004, 2]],
  pillar: [[0, 0.17, 0.14, 10], [0.96, 0.152, 0.128, 10], [0.99, 0.138, 0.115, 8], [1, 0.004, 0.004, 4]],
  herm: [[0, 0.16, 0.13, 7], [0.7, 0.148, 0.118, 7], [0.748, 0.13, 0.1, 5], [0.768, 0.06, 0.062, 2.3], ...HEAD],
  figure: [[0, 0.17, 0.14, 5], [0.085, 0.17, 0.14, 5], [0.11, 0.13, 0.11, 3.4], [0.4, 0.112, 0.094, 3], [0.6, 0.136, 0.102, 3], [0.695, 0.15, 0.098, 3], [0.728, 0.118, 0.084, 2.6], [0.752, 0.056, 0.058, 2.2], ...HEAD],
  seated: [[0, 0.17, 0.235, 8, 0.03], [0.31, 0.17, 0.235, 8, 0.03], [0.36, 0.16, 0.2, 5, 0], [0.42, 0.125, 0.1, 3, -0.08], [0.6, 0.142, 0.1, 3, -0.08], [0.695, 0.15, 0.098, 3, -0.08], [0.728, 0.118, 0.084, 2.6, -0.08], [0.752, 0.056, 0.058, 2.2, -0.079], ...HEAD.map(([t, w, d, p]): Key => [t, w, d, p, -0.078])],
};
/** How uneven the mason left it. */
const ROUGH: Record<IdolForm, number> = { stone: 0.13, stele: 0.025, pillar: 0.02, herm: 0.04, figure: 0.055, seated: 0.05 };

function girth(form: IdolForm, t: number): [w: number, d: number, p: number, off: number] {
  const keys = GIRTH[form];
  let i = 1;
  while (i < keys.length - 1 && keys[i][0] < t) i++;
  const [a, b] = [keys[i - 1], keys[i]];
  const u = smoothstep(a[0], b[0], t);
  const mix = (p: number, q: number): number => p + (q - p) * u;
  return [mix(a[1], b[1]), mix(a[2], b[2]), mix(a[3], b[3]), mix(a[4] ?? 0, b[4] ?? 0)];
}

interface Skin {
  /** Of its height. */
  from: number;
  to: number;
  /** Fuller by this much, as cloth lies over it. */
  over: number;
  /** Which arms are laid across the front. */
  arms: 'both' | 'left' | 'none';
  /** Carved with care: the face, the arms and the legs come out of the stone itself. */
  carved: boolean;
}

const bump = (v: number, at: number, wide: number): number => Math.exp(-(((v - at) / wide) ** 2));
const wearsHead = (form: IdolForm): boolean => form === 'herm' || form === 'figure' || form === 'seated';

/** Brows, nose, eyes, mouth, chin and ears; `v` goes from the chin to the crown, `a` round the head from the front. */
function face(v: number, a: number): number {
  if (v < 0 || v > 0.8) return 0;
  const side = Math.abs(a > Math.PI ? a - TAU : a);
  return (
    0.3 * bump(side, 0, 0.13) * smoothstep(0.63, 0.4, v) * smoothstep(0.34, 0.375, v) +
    0.09 * bump(v, 0.635, 0.035) * smoothstep(0.85, 0.5, side) -
    0.15 * bump(side, 0.37, 0.17) * bump(v, 0.55, 0.05) +
    0.12 * bump(side, 0.37, 0.11) * bump(v, 0.545, 0.028) +
    smoothstep(0.36, 0.2, side) * (0.075 * bump(v, 0.275, 0.02) + 0.075 * bump(v, 0.215, 0.022) - 0.05 * bump(v, 0.245, 0.01)) +
    0.09 * bump(side, 0, 0.35) * bump(v, 0.09, 0.05) +
    0.17 * bump(side, 1.62, 0.14) * smoothstep(0.35, 0.42, v) * smoothstep(0.66, 0.58, v)
  );
}

/** A point of the hewn body, or of the cloth over it, for a share `t` of its height and an angle `a` from the front. */
function skinAt(s: IdolSpot, skin: Skin, t: number, a: number): [number, number, number] {
  const { over, arms } = skin;
  const [w, d, p, off] = girth(s.form, t);
  const [sn, c] = [Math.sin(a), Math.cos(a)];
  const r = 1 / Math.pow(Math.pow(Math.abs(sn), p) + Math.pow(Math.abs(c), p), 1 / p);
  const rough = ROUGH[s.form] * (over ? 0.4 : skin.carved ? 0.45 : 1);
  let k = 1 + over + hewn.noise(sn * 1.7 + s.seed, t * 4 + c * 1.7) * rough + hewn.noise(sn * 5 + s.seed, t * 13 + c * 5) * rough * 0.4;
  if (over) {
    // It hangs from the shoulders in folds that grow toward the hem.
    const low = smoothstep(skin.to - 0.06, skin.from, t);
    if (arms !== 'none') k += 0.09 * smoothstep(-0.1, 0.25, c) * Math.exp(-(((t - 0.52 - 0.055 * Math.abs(sn)) * 22) ** 2));
    k += low * (0.055 * Math.sin(a * 11 + s.seed + hewn.noise(t * 2, s.seed) * 1.6) + 0.02 * Math.sin(a * 23 + s.seed * 2) + 0.1);
  } else if (arms !== 'none' && (s.form === 'figure' || s.form === 'seated')) {
    const mine = arms === 'both' ? 1 : smoothstep(-0.15, 0.2, sn);
    const depth = skin.carved ? 0.17 : 0.1;
    // Forearms laid across the front, one a little higher, and the upper arms beside the breast.
    const fore = 0.515 + 0.055 * Math.abs(sn) + (sn > 0 ? 0.022 : 0);
    k += mine * depth * smoothstep(-0.1, 0.25, c) * Math.exp(-(((t - fore) * 34) ** 2));
    k += mine * depth * 0.75 * smoothstep(0.86, 0.97, Math.abs(sn)) * smoothstep(0.49, 0.54, t) * smoothstep(0.735, 0.69, t);
    if (skin.carved) {
      k -= mine * 0.05 * bump(Math.abs(sn), 0.8, 0.07) * smoothstep(0.55, 0.59, t) * smoothstep(0.7, 0.66, t) * smoothstep(0, 0.2, c);
      if (s.form === 'figure') k -= 0.07 * bump(sn, 0, 0.13) * smoothstep(0, 0.2, c) * smoothstep(0.115, 0.16, t) * smoothstep(0.42, 0.33, t);
    }
  }
  if (skin.carved && !over && wearsHead(s.form)) k += face((t - 0.785) / 0.215, ((a % TAU) + TAU) % TAU);
  return [sn * r * w * s.h * s.wide * k, t * s.h, (c * r * d * k + off) * s.h * s.wide];
}

/** The hewn body, or the cloth around it, with its foot at the origin; it looks along +z. */
function body(s: IdolSpot, skin: Skin, n: number, m: number, color: Color): BufferGeometry {
  // Rings lie closer where the outline turns, and in a carved face.
  const keys = GIRTH[s.form].map((k) => k[0]).filter((t) => t > skin.from && t < skin.to);
  const even = (from: number, to: number, count: number): number[] => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
  const carved = skin.carved && !skin.over && wearsHead(s.form);
  const all = [...even(skin.from, skin.to, m), ...keys, ...(carved ? even(0.79, 0.97, 38) : [])].sort((a, b) => a - b);
  const ts = all.filter((t, i) => i === 0 || i === all.length - 1 || t - all[i - 1] > 0.0012);
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (const t of ts) {
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      // More of them in front, where the face is.
      const a = (carved ? u + 0.055 * Math.sin(u * TAU) * -1 : u) * TAU;
      pos.push(...skinAt(s, skin, t, a));
      // Darker where hands and oil have been, and where the rain has not washed it.
      const worn = (0.86 + 0.14 * smoothstep(0, 0.35, t)) * (skin.over ? 1 : 0.94 + 0.12 * hewn.noise(t * 6 + s.seed, a));
      col.push(color.r * worn, color.g * worn, color.b * worn);
    }
  }
  for (let j = 0; j < ts.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const q = j * (n + 1) + i;
      idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // One smooth surface across the seam.
  const nor = g.getAttribute('normal');
  for (let j = 0; j < ts.length; j++) {
    const [q, e] = [j * (n + 1), j * (n + 1) + n];
    const v = [nor.getX(q) + nor.getX(e), nor.getY(q) + nor.getY(e), nor.getZ(q) + nor.getZ(e)];
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    for (const o of [q, e]) nor.setXYZ(o, v[0] / l, v[1] / l, v[2] / l);
  }
  const out = paint(g, color);
  out.setAttribute('color', new Float32BufferAttribute(col, 3));
  return out;
}

const FINE: Record<QualityLevel, readonly [around: number, rings: number]> = { low: [8, 6], medium: [14, 12], high: [20, 18] };
/** Those that are named, and those within the Kaaba. */
const NAMED: Record<QualityLevel, readonly [around: number, rings: number]> = { low: [30, 26], medium: [56, 44], high: [72, 56] };

type Put = (kind: SurfaceKind, g: BufferGeometry, tier: Tier) => void;

interface Look {
  kind?: SurfaceKind;
  color?: Color;
  arms?: Skin['arms'];
  /** One of those that are named: worked out in full. */
  named?: boolean;
}

/** Everything that belongs to one idol, standing at its place at height `y`. */
function image(s: IdolSpot, y: number, level: QualityLevel, put: Put, look: Look = {}): void {
  const rng = mulberry32(s.seed);
  const [n, m] = (look.named ? NAMED : FINE)[level];
  const few = level === 'low' && !look.named;
  const { h, form } = s;
  const k = h * s.wide;
  const kind: SurfaceKind = look.kind ?? (s.wood ? 'wood' : 'stone');
  const color = look.color ?? (s.wood ? TIMBER : STONES)[Math.floor(rng() * (s.wood ? TIMBER.length : STONES.length))].clone().multiplyScalar(0.88 + rng() * 0.24);
  const add = (what: SurfaceKind, g: BufferGeometry, tier: Tier = 'main'): void => {
    g.rotateY(s.yaw);
    g.translate(s.x, y, s.z);
    put(what, g, tier);
  };
  const skin: Skin = { from: 0, to: 1, over: 0, arms: s.dressed ? 'none' : (look.arms ?? 'both'), carved: !!look.named };
  add(kind, body(s, skin, n, m, color));

  // Lead run around the foot holds it in the ground.
  if (!look.kind) {
    const [w, d, , off] = girth(form, 0);
    const lead = new CylinderGeometry(1.12, 1.3, 0.05, few ? 8 : 14);
    lead.scale(w * k * 1.02 + 0.02, 1, d * k * 1.02 + 0.02);
    lead.translate(0, 0.015, off * k);
    add('stone', paint(lead, LEAD), 'fine');
  }
  const robe: Skin = { from: 0.1, to: 0.742, over: 0.12, arms: 'both', carved: false };
  if (s.dressed) add('cloth', body(s, robe, few ? 16 : look.named ? 72 : 34, few ? 6 : 16, UNDYED[Math.floor(rng() * UNDYED.length)]));
  if (few) return;

  // Eyes and a nose on the slabs, as they are found in the north of Arabia; brows and a nose on the others.
  const dark = color.clone().multiplyScalar(0.62);
  if (form === 'stele' || form === 'pillar') {
    const z = girth(form, 0.7)[1] * k;
    add(kind, box(0.034 * k, 0.17 * h, 0.03 * k, 0, 0.6 * h, z + 0.004, 0, color), 'fine');
    for (const e of [-1, 1]) {
      add(kind, box(0.085 * k, 0.085 * h, 0.022 * k, e * 0.082 * k, 0.69 * h, z + 0.003, 0, color), 'fine');
      add(kind, box(0.045 * k, 0.045 * h, 0.03 * k, e * 0.082 * k, 0.71 * h, z + 0.003, 0, dark), 'fine');
    }
  } else if (form !== 'stone' && !look.named) {
    const [, , z] = skinAt(s, skin, 0.88, 0);
    const nose = new CylinderGeometry(0.008 * k, 0.017 * k, 0.05 * h, 5);
    nose.rotateX(-0.2);
    nose.translate(0, 0.886 * h, z);
    add(kind, paint(nose, color), 'fine');
    for (const e of [-1, 1]) {
      const [x, , bz] = skinAt(s, skin, 0.92, e * 0.4);
      const brow = box(0.05 * k, 0.012 * h, 0.022 * k, 0, 0, 0, 0, color);
      brow.rotateY(e * 0.4);
      brow.translate(x, 0.913 * h, bz - 0.004 * k);
      add(kind, brow, 'fine');
      const [ex, , ez] = skinAt(s, skin, 0.9, e * 0.4);
      const eye = new SphereGeometry(0.011 * k, 7, 5);
      eye.scale(1.3, 0.8, 0.6);
      eye.translate(ex, 0.9 * h, ez);
      add(kind, paint(eye, dark), 'fine');
    }
  }
  // Strings of beads and shells lie on whatever is under them.
  for (let i = 0; i < (s.beads ?? 0); i++) {
    const head = wearsHead(form);
    const t = head ? 0.748 - i * 0.012 : 0.82 - i * 0.075;
    const beads = look.named ? 34 : 24;
    const c = BEADS[(s.seed + i * 2) % BEADS.length];
    for (let j = 0; j < beads; j++) {
      const a = (j / beads) * TAU;
      // It hangs lower in front.
      const at = t - (0.5 + 0.5 * Math.cos(a)) * (head ? 0.055 + i * 0.03 : 0.04);
      const r = 0.011 + 0.004 * ((j * 7) % 3);
      const under = skinAt(s, s.dressed && at < robe.to ? robe : skin, at, a);
      const bead = new SphereGeometry(r, 6, 5);
      bead.translate(under[0] + Math.sin(a) * r * 0.6, under[1], under[2] + Math.cos(a) * r * 0.6);
      add('clay', paint(bead, j % 5 === 2 ? BEADS[1] : c), 'fine');
    }
  }
}

/** What was brought to them: milk, barley, dates and the eggs of ostriches. */
function gift(s: IdolSpot, put: Put): void {
  if (!s.gift) return;
  const rng = mulberry32(s.seed + 9);
  const [x, z] = giftAt(s);
  const y = s.bed ? footOf(s) : terrainHeight(x, z);
  const clay = CLAY[s.seed % 3];
  if (s.gift === 'eggs') {
    for (let i = 0; i < 3; i++) {
      const egg = new SphereGeometry(0.068, 12, 9);
      egg.scale(1, 1.18, 1);
      egg.rotateZ(1.2 + rng() * 0.5);
      egg.rotateY(rng() * TAU);
      egg.translate(x + Math.cos(i * 2.1) * 0.082, y + 0.064, z + Math.sin(i * 2.1) * 0.082);
      put('clay', paint(egg, hex(0xe0d6bf)), 'fine');
    }
    return;
  }
  const bowl = new LatheGeometry([[0.001, 0.012], [0.06, 0], [0.1, 0.02], [0.155, 0.075], [0.165, 0.09], [0.15, 0.085], [0.1, 0.035], [0.001, 0.03]].map(([a, b]) => new Vector2(a, b)), 18);
  bowl.translate(x, y, z);
  put('clay', paint(bowl, clay), 'fine');
  if (s.gift === 'milk') {
    const milk = new CylinderGeometry(0.142, 0.142, 0.006, 18);
    milk.translate(x, y + 0.072, z);
    put('clay', paint(milk, hex(0xe9e2d0)), 'fine');
  } else put('clay', heap(x, y + 0.05, z, 0.14, 0.1, hex(s.gift === 'grain' ? 0xc2a05e : 0x5a3018)), 'fine');
}

/** Seen from this far, small things are left out. */
const FINE_SEEN = 46;

function meshes(out: PieceCollector, to: Group, surface: (kind: SurfaceKind) => Material, materials: Material[], shadows: boolean): Mesh[] {
  const mats = new Map<SurfaceKind, Material>();
  const fine: Mesh[] = [];
  for (const { kind, tier, geometry } of out.build()) {
    let mat = mats.get(kind);
    if (!mat) {
      mats.set(kind, (mat = surface(kind)));
      materials.push(mat);
    }
    const mesh = new Mesh(geometry, mat);
    mesh.name = `idols-${kind}`;
    mesh.castShadow = shadows && tier === 'main';
    mesh.receiveShadow = shadows;
    mesh.matrixAutoUpdate = false;
    to.add(mesh);
    if (tier === 'fine') fine.push(mesh);
  }
  return fine;
}

/** The idols under the open sky. */
export class Idols {
  readonly object = new Group();
  private readonly materials: Material[] = [];
  private readonly fine: Mesh[];

  constructor({ quality, uniforms }: { quality: QualityProfile; uniforms: SharedUniforms }) {
    this.object.name = 'idols';
    const { level } = quality;
    const out = new PieceCollector(30);
    const put: Put = (kind, g, tier) => out.add(kind, g, tier);
    const named = new Set<IdolSpot>([ISAF, NAILA, ...Object.values(FAR)]);
    for (const s of [...AROUND, ...Object.values(FAR)]) {
      const y = footOf(s);
      out.at(s.x, s.z, y);
      image(s, y - 0.03, level, put, { named: named.has(s), color: s === ISAF || s === NAILA ? PAIR.clone() : undefined });
      gift(s, put);
    }
    // Those outside the sanctuary have a bed of stones under them.
    for (const s of Object.values(FAR)) {
      const y = footOf(s);
      const w = s.bed ?? 1.8;
      out.at(s.x, s.z, y - 0.5);
      out.add('masonry', mud({ w, d: w * 0.94, radius: 0.3, wobble: 0.05, step: 0.4, rings: [[0, -1.7], [0.03, -0.06], [0.1, 0]] }, s.x, y, s.z, s.yaw, hex(0x7f7262)));
    }
    this.fine = meshes(out, this.object, (kind) => townSurface(uniforms, kind), this.materials, quality.shadows);
    this.object.visible = idolsStand();
  }

  update(ctx: FrameContext): void {
    this.object.visible = idolsStand();
    if (!this.object.visible) return;
    const eye = ctx.camera.position;
    for (const m of this.fine) {
      const ball = m.geometry.boundingSphere!;
      m.visible = ball.center.distanceTo(eye) < ball.radius + FINE_SEEN;
    }
  }

  dispose(): void {
    disposeAll(this.object, this.materials);
  }
}

/** Hubal over the pit of the gifts, and a few others along the walls; in the Kaaba's own axes, as KaabaRoom. */
export class RoomIdols {
  readonly object = new Group();
  private readonly materials: Material[] = [];

  constructor({ quality, uniforms, light }: { quality: QualityProfile; uniforms: SharedUniforms; light: KaabaLight }) {
    this.object.name = 'kaaba-idols';
    const { level } = quality;
    const out = new PieceCollector(1000);
    out.at(0, 0, 0);
    const put: Put = (kind, g) => out.add(kind, g);
    const stone = hex(0x857a6a);
    const p = PLINTH;
    out.add('masonry', box(p.w, p.h, p.d, p.x, FLOOR, p.z, 0, stone));
    this.hubal(put, FLOOR + p.h, level);
    for (const b of BENCHES) out.add('masonry', box(b.x1 - b.x0, BENCH_UP, b.z1 - b.z0, (b.x0 + b.x1) / 2, FLOOR, (b.z0 + b.z1) / 2, 0, stone));
    for (const s of WITHIN) image(s, FLOOR + BENCH_UP - 0.01, level, put, { named: true });
    this.arrows(put);
    const few = level === 'low';
    meshes(out, this.object, (kind) => kaabaSurface(uniforms, light, kind, few), this.materials, quality.shadows);
    this.object.visible = idolsStand();
  }

  /** Of red carnelian, in the shape of a man; his right hand was broken, and Quraysh gave him one of gold. */
  private hubal(put: Put, y: number, level: QualityLevel): void {
    const red = hex(0x7d3a22);
    const gold = hex(0xc4943a);
    image(HUBAL, y, level === 'low' ? 'medium' : 'high', put, { kind: 'metal', color: red, arms: 'left', named: true });
    const { h, x, z } = HUBAL;
    // He looks along +z, so that his right is at -x: the arm comes forward from the elbow.
    const at = (dx: number, up: number, dz: number): [number, number, number] => [x + dx * h, y + up * h, z + dz * h];
    const [shoulder, elbow, wrist] = [at(-0.138, 0.665, 0.01), at(-0.16, 0.5, 0.0), at(-0.13, 0.53, 0.15)];
    put('metal', pole(shoulder, elbow, 0.034 * h, 0.028 * h, red, 12), 'main');
    for (const [q, r] of [[elbow, 0.029], [shoulder, 0.035]] as const) {
      const joint = new SphereGeometry(r * h, 14, 10);
      joint.translate(...q);
      put('metal', paint(joint, red), 'main');
    }
    put('metal', pole(elbow, wrist, 0.028 * h, 0.021 * h, red, 12), 'main');
    // The hand, and a band where it is set on.
    put('metal', pole(at(-0.132, 0.527, 0.142), at(-0.128, 0.531, 0.158), 0.026 * h, 0.026 * h, gold, 14), 'main');
    const palm = new SphereGeometry(1, 14, 10);
    palm.scale(0.024 * h, 0.012 * h, 0.03 * h);
    palm.translate(...at(-0.125, 0.535, 0.184));
    put('metal', paint(palm, gold), 'main');
    for (let i = 0; i < 4; i++) put('metal', pole(at(-0.141 + i * 0.0105, 0.536, 0.2), at(-0.143 + i * 0.012, 0.54, 0.24 - Math.abs(i - 1.5) * 0.006), 0.0055 * h, 0.0045 * h, gold, 7), 'main');
    put('metal', pole(at(-0.103, 0.536, 0.182), at(-0.094, 0.548, 0.204), 0.006 * h, 0.005 * h, gold, 7), 'main');
    // Gifts of gold around his neck, and on the plinth before him.
    const skin: Skin = { from: 0, to: 1, over: 0, arms: 'left', carved: true };
    for (const [t, drop] of [[0.738, 0.02], [0.728, 0.05]]) {
      const ring = Array.from({ length: 40 }, (_, i): [number, number, number] => {
        const a = (i / 40) * TAU;
        const p = skinAt(HUBAL, skin, t - (0.5 + 0.5 * Math.cos(a)) * drop, a);
        return [x + p[0] * 1.02, y + p[1], z + p[2] * 1.03];
      });
      for (let i = 0; i < ring.length; i++) put('metal', pole(ring[i], ring[(i + 1) % ring.length], 0.0065 * h, 0.0065 * h, gold, 6), 'main');
    }
    for (const [dx, dz, r] of [[0.3, 0.24, 0.07], [-0.27, 0.27, 0.055]]) {
      const bowl = new LatheGeometry([[0.001, 0.01], [0.6, 0], [0.95, 0.5], [1, 0.62], [0.9, 0.55], [0.001, 0.2]].map(([a, b]) => new Vector2(a * r, b * r)), 20);
      bowl.translate(x + dx, y, z + dz);
      put('metal', paint(bowl, hex(0xb8b2a4)), 'main');
    }
  }

  /** Seven arrows without points in a jar: lots were drawn with them before Hubal. */
  private arrows(put: Put): void {
    const { x, z } = ARROWS;
    put('clay', jar(0, x, FLOOR, z, 0.5, 0.6, hex(0x8f6445), 28), 'main');
    const shaft = hex(0xb08a55);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.3;
      const [dx, dz] = [Math.cos(a), Math.sin(a)];
      const top: [number, number, number] = [x + dx * 0.1, FLOOR + 1.03 + (i % 3) * 0.035, z + dz * 0.1];
      put('wood', pole([x + dx * 0.03, FLOOR + 0.12, z + dz * 0.03], top, 0.0065, 0.006, shaft, 6), 'main');
      // The notch for the string, and thread wound below it.
      put('cloth', pole([x + dx * 0.094, top[1] - 0.09, z + dz * 0.094], [x + dx * 0.098, top[1] - 0.03, z + dz * 0.098], 0.0085, 0.0085, hex(0x5a4030), 6), 'main');
    }
  }

  dispose(): void {
    disposeAll(this.object, this.materials);
  }
}

function disposeAll(object: Group, materials: readonly Material[]): void {
  object.traverse((o) => {
    if (o instanceof Mesh) o.geometry.dispose();
  });
  for (const m of materials) m.dispose();
}

// The pilgrim of the guided Umrah: one figure, looked at from close by, that walks and carries out
// each rite. Its poses are in pilgrim-pose.ts; this draws them.
//
// Unlike the crowd's figures (figures.ts), which are built once and drawn many times, the pilgrim's
// clothes are shaped again for every pose: the robe or the sheets of ihram are swept along the back
// and legs as they are at that moment, so they bend and fold with the body. The head, hands and feet
// keep their shapes and are only moved. The clothes change on the way (setClothes): a thobe, the two
// white sheets of ihram over both shoulders or with the right shoulder bare; a woman wears the same
// loose robe and headscarf throughout.
//
// The shadow map of the world is drawn once and kept (environment.ts), so the pilgrim's shadow is
// drawn on its own: the same shapes flattened onto the floor along the light (floor-shadow.ts).

import {
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  Color,
  type Object3D,
} from 'three';
import { BLANK, faceGeometry, faceTexture, smooth } from './figures';
import { laySheet, sheetTriangles, type SheetStyle, type SheetSurface } from './upper-sheet';
import { ACTIONS, GAITS, POSES, mixPose, poseAt, skeleton, walkPose, type ActionId, type Gait, type HandPose, type LegPose, type Movement, type P3, type Pose, type PoseId, type Skeleton } from './pilgrim-pose';

export type Garb = 'thobe' | 'ihram' | 'shoulder' | 'abaya';
/** The hair: grown, cut short, or shaved. */
export type Hair = 'full' | 'short' | 'shaved';

export interface Look {
  garb: Garb;
  hair: Hair;
  sandals: boolean;
  /** The robe's colour (a thobe or an abaya) and the headscarf's. */
  cloth?: string;
  scarf?: string;
  skin?: string;
  beard?: boolean;
}

const IHRAM_WHITE = '#fbfaf6';
const SKIN = '#c08a66';
const SCARF = '#d8d2c4';

// ---- shapes that change with the pose ----------------------------------------------------------------

interface Section {
  x: number;
  y: number;
  z: number;
  /** Half its width across the body, and half its depth. */
  rx: number;
  rz: number;
}

/** A smooth curve through the sections, sampled at `t` (0–1). */
function sample(sections: readonly Section[], t: number, out: Section): Section {
  const n = sections.length - 1;
  const at = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(at);
  const u = at - i;
  const a = sections[Math.max(0, i - 1)];
  const b = sections[i];
  const c = sections[i + 1];
  const d = sections[Math.min(n, i + 2)];
  const curve = (p: number, q: number, r: number, s: number) =>
    0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u * u + (3 * q - p - 3 * r + s) * u * u * u);
  out.x = curve(a.x, b.x, c.x, d.x);
  out.y = curve(a.y, b.y, c.y, d.y);
  out.z = curve(a.z, b.z, c.z, d.z);
  out.rx = Math.max(0.001, curve(a.rx, b.rx, c.rx, d.rx));
  out.rz = Math.max(0.001, curve(a.rz, b.rz, c.rz, d.rz));
  return out;
}

interface TubeStyle {
  color: string;
  rings: number;
  sides: number;
  /** How deep the cloth's folds are at the start and the end of the tube, metres. */
  folds?: readonly [number, number];
  /** Folds that run round the body as they climb, as a sheet wrapped across it hangs. */
  slant?: number;
  /** Closes the end (or the start) with a rounded cap. */
  capEnd?: boolean;
  capStart?: boolean;
  /** The surface is seen from inside too (a sleeve's or a hem's opening). */
  open?: boolean;
}

/** A tube whose line and girth are set again for every pose; it owns a range of the body's vertices. */
class Tube {
  readonly count: number;
  private readonly scratch: Section = { x: 0, y: 0, z: 0, rx: 0, rz: 0 };
  private readonly previous: Section = { x: 0, y: 0, z: 0, rx: 0, rz: 0 };
  private readonly next: Section = { x: 0, y: 0, z: 0, rx: 0, rz: 0 };
  constructor(
    readonly style: TubeStyle,
    readonly start: number
  ) {
    this.count = style.rings * style.sides + (style.capStart ? 1 : 0) + (style.capEnd ? 1 : 0);
  }

  triangles(index: number[]): void {
    const { rings, sides, capStart, capEnd } = this.style;
    for (let r = 0; r + 1 < rings; r++) {
      for (let k = 0; k < sides; k++) {
        const a = this.start + r * sides + k;
        const b = this.start + r * sides + ((k + 1) % sides);
        index.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
    let pole = this.start + rings * sides;
    if (capStart) {
      for (let k = 0; k < sides; k++) index.push(pole, this.start + ((k + 1) % sides), this.start + k);
      pole++;
    }
    if (capEnd) {
      const last = this.start + (rings - 1) * sides;
      for (let k = 0; k < sides; k++) index.push(pole, last + k, last + ((k + 1) % sides));
    }
  }

  shape(sections: readonly Section[], positions: Float32Array, colors: Float32Array, tint: Color): void {
    const { rings, sides, folds = [0, 0], slant = 0, capStart, capEnd } = this.style;
    const s = this.scratch;
    const step = 0.5 / Math.max(1, rings - 1);
    for (let r = 0; r < rings; r++) {
      const t = r / (rings - 1);
      sample(sections, t, s);
      const p = sample(sections, Math.max(0, t - step), this.previous);
      const q = sample(sections, Math.min(1, t + step), this.next);
      let [tx, ty, tz] = [q.x - p.x, q.y - p.y, q.z - p.z];
      const length = Math.max(1e-6, Math.hypot(tx, ty, tz));
      tx /= length;
      ty /= length;
      tz /= length;
      // Across: the body's own left–right, made square to the line.
      let [ax, ay, az] = [1 - tx * tx, -ty * tx, -tz * tx];
      let al = Math.hypot(ax, ay, az);
      if (al < 0.25) {
        // Running sideways (an arm held out): take the vertical instead.
        [ax, ay, az] = [-tx * ty, 1 - ty * ty, -tz * ty];
        al = Math.max(1e-6, Math.hypot(ax, ay, az));
      }
      ax /= al;
      ay /= al;
      az /= al;
      const bx = ty * az - tz * ay;
      const by = tz * ax - tx * az;
      const bz = tx * ay - ty * ax;
      const depth = folds[0] + (folds[1] - folds[0]) * t;
      const twist = slant * t;
      for (let k = 0; k < sides; k++) {
        const angle = (k / sides) * Math.PI * 2;
        const fold = depth
          ? 0.5 * Math.sin(7 * angle + 1.3 + t * 2.1 + twist) + 0.32 * Math.sin(12 * angle + 0.5 - t * 3.3 + twist * 1.7) + 0.18 * Math.sin(19 * angle + 2.1 + t * 5 + twist)
          : 0;
        const c = Math.cos(angle) * (s.rx + depth * fold);
        const d = Math.sin(angle) * (s.rz + depth * fold);
        const i = (this.start + r * sides + k) * 3;
        positions[i] = s.x + ax * c + bx * d;
        // Nothing sinks through the floor.
        positions[i + 1] = Math.max(0.004, s.y + ay * c + by * d);
        positions[i + 2] = s.z + az * c + bz * d;
        const shade = Math.min(1.03, 0.95 + (depth ? 0.13 * fold * Math.min(1, depth / 0.012) : 0)) * (0.7 + 0.3 * smooth(0, 0.22, positions[i + 1]));
        colors[i] = tint.r * shade;
        colors[i + 1] = tint.g * shade;
        colors[i + 2] = tint.b * shade;
      }
    }
    let pole = this.start + rings * sides;
    const cap = (at: number, towards: number) => {
      sample(sections, at, s);
      const q = sample(sections, at === 0 ? 0.04 : 0.96, this.next);
      const l = Math.max(1e-6, Math.hypot(s.x - q.x, s.y - q.y, s.z - q.z));
      const reach = Math.min(s.rx, s.rz) * towards;
      positions.set([s.x + ((s.x - q.x) / l) * reach, Math.max(0.004, s.y + ((s.y - q.y) / l) * reach), s.z + ((s.z - q.z) / l) * reach], pole * 3);
      colors.set([tint.r * 0.95, tint.g * 0.95, tint.b * 0.95], pole * 3);
      pole++;
    };
    if (capStart) cap(0, 0.5);
    if (capEnd) cap(1, 0.5);
  }
}

/** Smooth normals over an indexed surface, reusing its arrays. */
function shadeNormals(positions: Float32Array, index: Uint16Array, normals: Float32Array): void {
  normals.fill(0);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3;
    const b = index[i + 1] * 3;
    const c = index[i + 2] * 3;
    const ux = positions[b] - positions[a];
    const uy = positions[b + 1] - positions[a + 1];
    const uz = positions[b + 2] - positions[a + 2];
    const vx = positions[c] - positions[a];
    const vy = positions[c + 1] - positions[a + 1];
    const vz = positions[c + 2] - positions[a + 2];
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    for (const v of [a, b, c]) {
      normals[v] += nx;
      normals[v + 1] += ny;
      normals[v + 2] += nz;
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const l = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= l;
    normals[i + 1] /= l;
    normals[i + 2] /= l;
  }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (a: P3, b: P3, t: number): [number, number, number] => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const section = (at: P3, rx: number, rz: number): Section => ({ x: at[0], y: at[1], z: at[2], rx, rz });

// ---- where the clothes lie --------------------------------------------------------------------------

/** A point up the back, `t` from the hips (0) to the line of the shoulders (1). */
function up(s: Skeleton, t: number): [number, number, number] {
  const n = s.back.length - 1;
  const i = Math.min(n - 1, Math.floor(t * n));
  return between(s.back[i].at, s.back[i + 1].at, t * n - i);
}

/** The line down the middle of the legs, and how far apart they are front to back at each height. */
function legLine(s: Skeleton, t: number): { at: P3; apart: number } {
  // t: 0 at the hips, 1 at the knees, 2 at the ankles.
  const side = (leg: Skeleton['legs']['right']) => (t <= 1 ? between([leg.knee[0], s.hip[1], s.hip[2]], leg.knee, t) : between(leg.knee, leg.ankle, t - 1));
  const right = side(s.legs.right);
  const left = side(s.legs.left);
  return { at: [0, (right[1] + left[1]) / 2, (right[2] + left[2]) / 2], apart: Math.abs(right[2] - left[2]) };
}

/**
 * A skirt from `hem` (as in legLine) up to the hips. Standing it hangs nearly straight; as the knees
 * fold, sitting or in prostration, it lies flat along the legs.
 */
function skirt(s: Skeleton, pose: Pose, hem: number, width: number, flare: number): Section[] {
  const fold = smooth(0.5, 1.6, Math.min(pose.legRight.thigh - pose.legRight.shin, pose.legLeft.thigh - pose.legLeft.shin));
  const steps = [hem, 1 + (hem - 1) * 0.62, 1 + (hem - 1) * 0.28, 1, 0.68, 0.34];
  return steps.map((t) => {
    const { at, apart } = legLine(s, t);
    const down = Math.min(1, t / 2);
    const hanging = { rx: width + flare * down, rz: width * 0.82 + flare * down + apart * 0.42 };
    const folded = t > 1 ? { rx: 0.18, rz: 0.075 } : { rx: 0.195, rz: 0.105 };
    // Standing or walking, the cloth hangs straight down from the hips rather than following the knees.
    const y = Math.max(at[1], 0.05);
    const z = mix(mix(s.hip[2], at[2], 0.65), at[2], fold);
    return section([0, y, z], mix(hanging.rx, folded.rx, fold), mix(hanging.rz, folded.rz, fold));
  });
}

/** The upper body in a robe, from the waist to the collar. */
function trunk(s: Skeleton, from: number, girth: number): Section[] {
  const top = s.back[s.back.length - 1];
  const rows: [number, number, number][] = [
    [0.14, 0.178, 0.142],
    [0.34, 0.168, 0.128],
    [0.55, 0.176, 0.126],
    [0.76, 0.19, 0.122],
    [0.9, 0.192, 0.112],
    [0.985, 0.181, 0.098],
  ];
  const sections = rows.filter(([t]) => t >= from).map(([t, rx, rz]) => section(up(s, t), rx * girth, rz * girth));
  const collar = (along: number, back: number): P3 => [0, top.at[1] + Math.cos(top.bend) * along + Math.sin(top.bend) * back, top.at[2] - Math.sin(top.bend) * along + Math.cos(top.bend) * back];
  sections.push(section(collar(0.036, 0.004), 0.138 * girth, 0.088 * girth), section(collar(0.062, 0.008), 0.078 * girth, 0.066 * girth), section(collar(0.078, 0.008), 0.056, 0.055));
  return sections;
}

/** An arm in a sleeve: from inside the chest, over the shoulder, to `to` (1 the elbow, 2 the wrist). */
function sleeve(s: Skeleton, side: 'right' | 'left', to: number, width: number): Section[] {
  const shoulder = s.shoulders[side];
  const { elbow, wrist } = s.arms[side];
  // It starts inside the chest, a little lower and slimmer, so the shoulder slopes into the neck.
  const top = s.back[s.back.length - 1];
  const inner = between(top.at, shoulder, 0.34);
  const down = 0.038 + (width - 1) * 0.15;
  const rows: Section[] = [
    section([inner[0], inner[1] - Math.cos(top.bend) * down, inner[2] + Math.sin(top.bend) * down], 0.052, 0.062),
    section([shoulder[0] * 0.93, shoulder[1] - Math.cos(top.bend) * down * 0.62, shoulder[2] + Math.sin(top.bend) * down * 0.62], 0.055 * width, 0.061 * width),
    section(between(shoulder, elbow, 0.3), 0.06 * width, 0.061 * width),
    section(between(shoulder, elbow, 0.72), 0.056 * width, 0.056 * width),
  ];
  if (to <= 1) {
    rows.push(section(between(shoulder, elbow, 1.04), 0.062 * width, 0.062 * width));
    return rows;
  }
  rows.push(section(elbow, 0.053 * width, 0.053 * width), section(between(elbow, wrist, 0.5), 0.051 * width, 0.049 * width), section(between(elbow, wrist, 0.97), 0.055 * width, 0.047 * width));
  return rows;
}

function bareArm(s: Skeleton, side: 'right' | 'left', whole: boolean): Section[] {
  const shoulder = s.shoulders[side];
  const { elbow, wrist } = s.arms[side];
  const fore = [
    section(between(shoulder, elbow, 0.86), 0.037, 0.037),
    section(between(elbow, wrist, 0.06), 0.038, 0.037),
    section(between(elbow, wrist, 0.32), 0.039, 0.037),
    section(between(elbow, wrist, 0.7), 0.029, 0.026),
    section(between(elbow, wrist, 1.03), 0.026, 0.021),
  ];
  if (!whole) return fore;
  const chest = between(s.back[s.back.length - 1].at, shoulder, 0.42);
  return [
    section([chest[0], chest[1] - 0.026, chest[2]], 0.046, 0.06),
    section([shoulder[0] * 0.96, shoulder[1] - 0.014, shoulder[2]], 0.053, 0.056),
    section(between(shoulder, elbow, 0.3), 0.05, 0.05),
    section(between(shoulder, elbow, 0.6), 0.043, 0.044),
    ...fore,
  ];
}

// ---- hands, feet and head ------------------------------------------------------------------------------

function paint(geometry: BufferGeometry, color: Color, tints?: Float32Array): BufferGeometry {
  const count = geometry.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const k = tints ? tints[i] : 1;
    colors.set([color.r * k, color.g * k, color.b * k], i * 3);
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  return geometry;
}

function blankUVs(count: number): BufferAttribute {
  const uv = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) uv.set(BLANK, i * 2);
  return new BufferAttribute(uv, 2);
}

/** A few tubes that never change, as one geometry. */
function solid(tubes: { sections: Section[]; rings: number; sides: number; color: Color; capStart?: boolean }[]): BufferGeometry {
  let start = 0;
  const made = tubes.map((t) => {
    const tube = new Tube({ color: '', rings: t.rings, sides: t.sides, capEnd: true, capStart: t.capStart }, start);
    start += tube.count;
    return tube;
  });
  const positions = new Float32Array(start * 3);
  const colors = new Float32Array(start * 3);
  const index: number[] = [];
  // Built well above the floor, where nothing is clamped or shaded, and moved back.
  tubes.forEach((t, i) => {
    made[i].shape(t.sections.map((s) => ({ ...s, y: s.y + 5 })), positions, colors, t.color);
    made[i].triangles(index);
  });
  for (let i = 1; i < positions.length; i += 3) positions[i] -= 5;
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setAttribute('uv', blankUVs(start));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A right hand from the wrist (the origin), fingers along +Y, the palm facing −Z, the thumb towards −X. */
function handGeometry(grip: number, skin: Color): BufferGeometry {
  const palm = skin.clone().lerp(new Color('#e9b9a0'), 0.25);
  const tubes: Parameters<typeof solid>[0] = [
    {
      sections: [section([0, -0.02, 0], 0.026, 0.02), section([0.002, 0.02, 0], 0.034, 0.018), section([0.001, 0.06, -0.001], 0.041, 0.0165), section([0, 0.092, -0.002], 0.038, 0.013)],
      rings: 7,
      sides: 12,
      color: palm,
    },
  ];
  const fingers = [
    { x: -0.029, length: 0.071, spread: -0.1 },
    { x: -0.0095, length: 0.079, spread: -0.02 },
    { x: 0.0105, length: 0.074, spread: 0.05 },
    { x: 0.029, length: 0.058, spread: 0.14 },
  ];
  for (const f of fingers) {
    // Three bones, each bending further towards the palm.
    let [x, y, z] = [f.x, 0.086, -0.001];
    let angle = 0.1 + grip * 0.75;
    const spread = f.spread * (1 - grip * 0.8);
    const sections = [section([x, y, z], 0.0098, 0.0092)];
    for (const [share, r] of [
      [0.45, 0.0088],
      [0.3, 0.0078],
      [0.25, 0.0062],
    ]) {
      const l = f.length * share;
      x += Math.sin(spread) * l;
      y += Math.cos(angle) * l;
      z -= Math.sin(angle) * l;
      sections.push(section([x, y, z], r, r));
      angle += 0.06 + grip * 0.95;
    }
    tubes.push({ sections, rings: 7, sides: 6, color: skin });
  }
  tubes.push({
    sections: [
      section([-0.02, 0.012, -0.004], 0.013, 0.012),
      section([-0.041 + grip * 0.01, 0.04, -0.013 - grip * 0.012], 0.0115, 0.0105),
      section([-0.053 + grip * 0.022, 0.066, -0.019 - grip * 0.022], 0.0092, 0.0085),
      section([-0.057 + grip * 0.034, 0.088, -0.023 - grip * 0.026], 0.0066, 0.006),
    ],
    rings: 7,
    sides: 7,
    color: skin,
  });
  return solid(tubes);
}

/** The left hand: the right one's mirror image. */
function mirrored(geometry: BufferGeometry): BufferGeometry {
  geometry.scale(-1, 1, 1);
  const index = geometry.getIndex();
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i);
      index.setX(i, index.getX(i + 1));
      index.setX(i + 1, a);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A foot from the ankle (the origin), the toes towards −Z, with a sandal or bare. */
function footGeometry(sandal: boolean, skin: Color): BufferGeometry {
  const lift = sandal ? 0.014 : 0;
  const sole = -0.07 + lift;
  const tubes: Parameters<typeof solid>[0] = [
    {
      sections: [
        section([0, 0.03, 0.006], 0.029, 0.032),
        section([0, -0.012, 0.012], 0.032, 0.038),
        section([0, sole + 0.03, -0.012], 0.036, 0.04),
        section([0.001, sole + 0.026, -0.06], 0.039, 0.025),
        section([0.003, sole + 0.018, -0.115], 0.044, 0.018),
        section([0.004, sole + 0.013, -0.158], 0.041, 0.013),
      ],
      rings: 13,
      sides: 12,
      color: skin,
    },
    { sections: [section([0, sole + 0.03, 0.055], 0.02, 0.02), section([0, sole + 0.028, 0.03], 0.031, 0.028), section([0, sole + 0.03, 0], 0.034, 0.03)], rings: 5, sides: 10, color: skin, capStart: true },
  ];
  if (sandal) {
    const leather = new Color('#6b4a30');
    tubes.push({
      sections: [section([0, -0.064, 0.075], 0.026, 0.009), section([0, -0.064, 0.03], 0.042, 0.01), section([0, -0.064, -0.05], 0.042, 0.01), section([0.003, -0.064, -0.12], 0.051, 0.01), section([0.004, -0.064, -0.185], 0.033, 0.009)],
      rings: 12,
      sides: 14,
      color: leather,
      capStart: true,
    });
    tubes.push({ sections: [section([-0.046, -0.05, -0.085], 0.012, 0.004), section([-0.03, -0.008, -0.08], 0.013, 0.004), section([0.004, 0.0, -0.082], 0.014, 0.004), section([0.034, -0.01, -0.085], 0.013, 0.004), section([0.05, -0.05, -0.09], 0.012, 0.004)], rings: 12, sides: 6, color: leather });
  }
  return solid(tubes);
}

function headGeometry(look: Look, skin: Color): BufferGeometry[] {
  const size: P3 = [0.078, 0.112, 0.097];
  const scarf = look.garb === 'abaya';
  const { geometry: face, tints } = faceGeometry(size, !scarf && look.hair !== 'shaved', look.beard ?? !scarf, 'close');
  if (tints && look.hair === 'short' && !scarf) {
    // Cut short, the scalp shows through.
    const position = face.getAttribute('position');
    for (let i = 0; i < tints.length; i++) {
      if (tints[i] < 0.6 && position.getY(i) > 0) {
        tints[i] = mix(tints[i], 1, 0.36);
        const k = 0.975;
        position.setXYZ(i, position.getX(i) * k, position.getY(i) * k, position.getZ(i) * k);
      }
    }
  }
  const parts = [paint(face, skin, tints)];
  if (!scarf) {
    for (const x of [-0.077, 0.077]) {
      parts.push(solid([{ sections: [section([x, -0.032, 0.0], 0.007, 0.01), section([x * 1.07, -0.008, 0.008], 0.01, 0.019), section([x * 1.05, 0.02, 0.006], 0.008, 0.014)], rings: 6, sides: 8, color: skin, capStart: true }]));
    }
  } else {
    // A headscarf: close round the face, falling over the shoulders and the chest.
    const cloth = new Color(look.scarf ?? SCARF);
    const tube = new Tube({ color: '', rings: 22, sides: 40, folds: [0.012, 0.001], slant: 2.5, capEnd: true }, 0);
    const positions = new Float32Array(tube.count * 3);
    const colors = new Float32Array(tube.count * 3);
    const index: number[] = [];
    tube.shape(
      [
        section([0, 4.795, 0.02], 0.112, 0.112),
        section([0, 4.86, 0.022], 0.106, 0.112),
        section([0, 4.95, 0.024], 0.1, 0.108),
        section([0, 5.045, 0.014], 0.094, 0.103),
        section([0, 5.1, 0.006], 0.076, 0.088),
        section([0, 5.126, 0.002], 0.03, 0.036),
      ],
      positions,
      colors,
      cloth
    );
    tube.triangles(index);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(positions, 3));
    geometry.setAttribute('color', new BufferAttribute(colors, 3));
    geometry.setAttribute('uv', blankUVs(tube.count));
    geometry.setIndex(index);
    geometry.translate(0, -5, 0);
    // The scarf opens round the face: its front, from the brow to the chin, is drawn back behind it.
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
      if (z > -0.02) continue;
      const open = 1 - smooth(0.7, 1.06, Math.hypot(x / 0.074, (y + 0.012) / 0.098));
      if (open > 0) p.setZ(i, z + open * 0.075);
    }
    geometry.computeVertexNormals();
    parts.push(geometry);
  }
  return parts;
}

// ---- the figure ------------------------------------------------------------------------------------------

type BodyPart = { tube: Tube; tint: Color; sections: (s: Skeleton, pose: Pose) => Section[] };
/** The upper sheet of ihram, and where its vertices begin among the body's. */
type Sheet = { start: number; style: SheetStyle; surface: SheetSurface | undefined; tint: Color };

const _m = new Matrix4();
const _x = new Vector3();
const _y = new Vector3();
const _z = new Vector3();

export class Pilgrim {
  readonly group = new Group();
  /** The figure's own meshes (for its shadow). */
  readonly meshes: Mesh[] = [];
  private readonly material: MeshStandardMaterial;
  private body: Mesh | null = null;
  private parts: BodyPart[] = [];
  private sheet: Sheet | null = null;
  private readonly head = new Group();
  private hands: { right: Mesh; left: Mesh; grips: { right: number; left: number }; shapes: Record<'right' | 'left', [Float32Array, Float32Array]> } | null = null;
  private feet: { right: Mesh; left: Mesh } | null = null;
  /** Things held in the right hand: a cup, the barber's clippers. */
  private readonly held = new Group();
  private cup: Mesh | null = null;
  private look: Look;

  /** The pose shown now. */
  pose: Pose = POSES.stand;
  private action: { movements: readonly Movement[]; from: Pose; seconds: number; index: number; loop: boolean; onMovement?: (m: Movement, index: number) => void; done?: () => void } | null = null;
  /** The pose it returns to when it is neither walking nor acting. */
  private rest: PoseId = 'stand';
  private phase = 0;
  private walking = 0;
  private gait: Gait = 'walk';
  private gaitMix = 1;
  private fromGait: Gait = 'walk';
  private breath = 0;
  /** Which way it faces (as rotation.y), turning smoothly to `heading`. */
  heading = 0;
  private dirty = true;

  /** `light`: how its material is lit indoors (World.lightIndoors). */
  constructor(look: Look, light?: (material: MeshStandardMaterial) => void) {
    this.look = look;
    this.group.name = 'pilgrim';
    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, map: faceTexture(), side: DoubleSide });
    light?.(this.material);
    this.group.add(this.head);
    this.dress();
  }

  get clothes(): Look {
    return this.look;
  }

  /** Changes what it wears (or its hair). */
  setClothes(change: Partial<Look>): void {
    this.look = { ...this.look, ...change };
    this.dress();
  }

  private clear(): void {
    for (const mesh of this.meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    this.meshes.length = 0;
  }

  private add(geometry: BufferGeometry, parent: Object3D, castShadow = true): Mesh {
    const mesh = new Mesh(geometry, this.material);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.userData.castsFloorShadow = castShadow;
    parent.add(mesh);
    this.meshes.push(mesh);
    return mesh;
  }

  private dress(): void {
    const held = [...this.held.children];
    this.clear();
    const { garb } = this.look;
    const skin = new Color(this.look.skin ?? SKIN);
    const ihram = garb === 'ihram' || garb === 'shoulder';
    const cloth = new Color(ihram ? IHRAM_WHITE : (this.look.cloth ?? (garb === 'abaya' ? '#3f5566' : '#e9e4d6')));

    // The body: tubes that follow the pose, all in one mesh.
    this.parts = [];
    this.sheet = null;
    let start = 0;
    const part = (style: Omit<TubeStyle, 'color'>, tint: Color, sections: BodyPart['sections']) => {
      const tube = new Tube({ ...style, color: '' }, start);
      start += tube.count;
      this.parts.push({ tube, tint, sections });
    };
    if (ihram) {
      // The lower sheet, from the waist to mid-shin; the bare shins below it.
      part({ rings: 22, sides: 48, folds: [0.012, 0.004], slant: 1.2 }, cloth.clone().multiplyScalar(0.975), (s, pose) => [...skirt(s, pose, 1.62, 0.168, 0.05), section(s.hip, 0.182, 0.148), section(up(s, 0.2), 0.166, 0.134)]);
      for (const side of ['right', 'left'] as const) {
        part({ rings: 10, sides: 12 }, skin, (s) => {
          const { knee, ankle } = s.legs[side];
          return [section(between(knee, ankle, 0.25), 0.05, 0.052), section(between(knee, ankle, 0.42), 0.049, 0.053), section(between(knee, ankle, 0.72), 0.036, 0.038), section(between(knee, ankle, 0.97), 0.03, 0.033)];
        });
      }
      // The chest and the arms, bare under the upper sheet.
      const bareRight = garb === 'shoulder';
      part({ rings: 14, sides: 30, capEnd: true }, skin, (s) => trunk(s, 0.3, 0.87));
      for (const side of ['right', 'left'] as const) part({ rings: 15, sides: 14 }, skin, (s) => bareArm(s, side, true));
      // Its ends thrown over the left shoulder.
      if (bareRight) part({ rings: 16, sides: 16, folds: [0.004, 0.004] }, cloth, overShoulder);
      this.sheet = { start, style: { columns: 72, rows: 22, bareRight }, surface: undefined, tint: cloth };
      start += 72 * 22;
    } else {
      const abaya = garb === 'abaya';
      part({ rings: 34, sides: 52, folds: [abaya ? 0.02 : 0.014, 0.0015], slant: abaya ? 1.5 : 0.8, capEnd: true }, cloth, (s, pose) => [
        ...skirt(s, pose, abaya ? 2.06 : 1.93, abaya ? 0.18 : 0.172, abaya ? 0.075 : 0.05),
        section(s.hip, 0.182, 0.148),
        ...trunk(s, 0.1, abaya ? 1.06 : 1),
      ]);
      if (abaya) {
        // The headscarf lies over the shoulders and the chest.
        part({ rings: 14, sides: 44, folds: [0.012, 0.002], slant: 2 }, new Color(this.look.scarf ?? SCARF), (s) => {
          const top = s.back[s.back.length - 1];
          const above = (along: number): P3 => [0, top.at[1] + Math.cos(top.bend) * along, top.at[2] - Math.sin(top.bend) * along];
          return [section(up(s, 0.54), 0.182, 0.166), section(up(s, 0.72), 0.186, 0.158), section(up(s, 0.9), 0.182, 0.142), section(above(0.012), 0.15, 0.124), section(above(0.062), 0.106, 0.106), section(above(0.1), 0.092, 0.096)];
        });
      }
      for (const side of ['right', 'left'] as const) {
        part({ rings: 18, sides: 18, folds: [0.001, 0.005] }, cloth, (s) => sleeve(s, side, 2, abaya ? 1.18 : 1));
        part({ rings: 9, sides: 10 }, skin, (s) => bareArm(s, side, false));
      }
    }
    // The neck.
    part({ rings: 6, sides: 14 }, skin, (s) => {
      const top = s.back[s.back.length - 1].at;
      return [section(between(top, s.head, 0.02), 0.058, 0.056), section(between(top, s.head, 0.35), 0.05, 0.052), section(between(top, s.head, 0.8), 0.047, 0.05)];
    });

    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(start * 3), 3));
    geometry.setAttribute('normal', new BufferAttribute(new Float32Array(start * 3), 3));
    geometry.setAttribute('color', new BufferAttribute(new Float32Array(start * 3), 3));
    geometry.setAttribute('uv', blankUVs(start));
    const index: number[] = [];
    for (const { tube } of this.parts) tube.triangles(index);
    if (this.sheet) index.push(...sheetTriangles(this.sheet.style, this.sheet.start));
    geometry.setIndex(new BufferAttribute(new Uint16Array(index), 1));
    this.body = this.add(geometry, this.group);

    for (const g of headGeometry(this.look, skin)) this.add(g, this.head);

    const shapes = (side: 'right' | 'left') =>
      [0, 1].map((grip) => {
        const g = handGeometry(grip, skin);
        if (side === 'left') mirrored(g);
        const array = Float32Array.from(g.getAttribute('position').array);
        g.dispose();
        return array;
      }) as [Float32Array, Float32Array];
    const right = this.add(handGeometry(0, skin), this.group);
    const left = this.add(mirrored(handGeometry(0, skin)), this.group);
    right.matrixAutoUpdate = left.matrixAutoUpdate = false;
    this.hands = { right, left, grips: { right: -1, left: -1 }, shapes: { right: shapes('right'), left: shapes('left') } };
    right.add(this.held);
    for (const thing of held) this.held.add(thing);

    const foot = (side: number) => {
      const mesh = this.add(footGeometry(this.look.sandals, skin), this.group);
      mesh.matrixAutoUpdate = false;
      if (side < 0) mirrored(mesh.geometry);
      return mesh;
    };
    this.feet = { right: foot(1), left: foot(-1) };
    this.dirty = true;
    this.show();
  }

  // ---- what it does --------------------------------------------------------------------------------

  /** Plays an action; resolves when it ends (at once if another replaces it). */
  play(id: ActionId | readonly Movement[], options: { loop?: boolean; rest?: PoseId; onMovement?: (m: Movement, index: number) => void } = {}): Promise<void> {
    const movements: readonly Movement[] = typeof id === 'string' ? ACTIONS[id] : id;
    this.action?.done?.();
    this.rest = options.rest ?? movements[movements.length - 1].pose;
    return new Promise((resolve) => {
      this.action = { movements, from: this.pose, seconds: 0, index: -1, loop: options.loop ?? false, onMovement: options.onMovement, done: resolve };
    });
  }

  /** Takes a pose at once, and keeps it. */
  hold(id: PoseId): void {
    this.action?.done?.();
    this.action = null;
    this.rest = id;
    this.pose = POSES[id];
    this.dirty = true;
  }

  /** Ends what it is doing and stands. */
  stop(): void {
    this.action?.done?.();
    this.action = null;
    this.rest = 'stand';
  }

  get acting(): boolean {
    return this.action !== null;
  }

  /** Puts a cup in its right hand, or takes it away. */
  holdCup(shown: boolean): void {
    if (shown && !this.cup) {
      const paper = new CylinderGeometry(0.036, 0.027, 0.085, 20, 1, true);
      this.cup = new Mesh(paper, new MeshStandardMaterial({ color: '#fbfbf7', roughness: 0.7, side: DoubleSide }));
      // Upright in the closed hand when the forearm is level: along the palm, across the fingers.
      this.cup.position.set(-0.004, 0.082, -0.05);
      this.cup.rotation.z = Math.PI / 2;
      this.held.add(this.cup);
    }
    if (this.cup) this.cup.visible = shown;
  }

  /** Puts something in the right hand (the barber's clippers). */
  hold3D(object: Object3D): void {
    this.held.add(object);
  }

  setGait(gait: Gait): void {
    if (gait === this.gait) return;
    this.fromGait = this.gait;
    this.gait = gait;
    this.gaitMix = 0;
  }

  /**
   * Moves on by `dt` seconds, walking at `speed` (metres a second along the floor; 0 stands still).
   * True when the figure changed.
   */
  update(dt: number, speed: number): boolean {
    const wantsWalk = speed > 0.15 && !this.action;
    const before = this.walking;
    this.walking += ((wantsWalk ? 1 : 0) - this.walking) * (1 - Math.exp(-(wantsWalk ? 7 : 9) * dt));
    if (Math.abs(this.walking - (wantsWalk ? 1 : 0)) < 0.004) this.walking = wantsWalk ? 1 : 0;
    this.gaitMix = Math.min(1, this.gaitMix + dt * 2.2);
    this.breath += dt;

    let still = POSES[this.rest];
    if (this.action) {
      const a = this.action;
      a.seconds += dt;
      const at = poseAt(a.from, a.movements, a.seconds);
      if (at.index !== a.index) {
        a.index = at.index;
        a.onMovement?.(a.movements[at.index], at.index);
      }
      still = at.pose;
      if (at.done) {
        if (a.loop) {
          a.from = still;
          a.seconds = 0;
          a.index = -1;
        } else if (this.action === a) {
          this.action = null;
          a.done?.();
        }
      }
      this.pose = still;
      this.dirty = true;
    } else if (this.walking > 0) {
      // The legs keep up with the floor, though never faster than a person's can: sped up, the
      // pilgrim glides a little rather than scurrying.
      const g = GAITS[this.gait];
      const strides = Math.min(speed / g.stride, this.gait === 'walk' ? 1.25 : 1.7);
      this.phase = (this.phase + dt * strides * Math.PI * 2) % (Math.PI * 2);
      const own = walkPose(this.gait, this.phase, this.walking);
      const walk = this.gaitMix < 1 ? mixPose(walkPose(this.fromGait, this.phase, this.walking), own, this.gaitMix) : own;
      this.pose = this.walking < 1 ? mixPose(still, walk, this.walking) : walk;
      this.dirty = true;
    } else if (this.pose !== still || before > 0) {
      this.pose = still;
      this.dirty = true;
    }
    if (!this.dirty) return false;
    this.show();
    return true;
  }

  // ---- drawing the pose ------------------------------------------------------------------------------

  private show(): void {
    if (!this.body || !this.hands || !this.feet) return;
    this.dirty = false;
    const s = skeleton(this.pose);
    const geometry = this.body.geometry;
    const position = geometry.getAttribute('position') as BufferAttribute;
    const normal = geometry.getAttribute('normal') as BufferAttribute;
    const color = geometry.getAttribute('color') as BufferAttribute;
    for (const { tube, tint, sections } of this.parts) tube.shape(sections(s, this.pose), position.array as Float32Array, color.array as Float32Array, tint);
    if (this.sheet) this.layUpperSheet(this.sheet, s, position.array as Float32Array, color.array as Float32Array);
    shadeNormals(position.array as Float32Array, geometry.getIndex()?.array as Uint16Array, normal.array as Float32Array);
    position.needsUpdate = normal.needsUpdate = color.needsUpdate = true;

    this.head.position.set(...s.head);
    this.head.rotation.set(-this.pose.headPitch, this.pose.headYaw, 0, 'YXZ');
    this.placeHand('right', s.arms.right.wrist, this.pose.right);
    this.placeHand('left', s.arms.left.wrist, this.pose.left);
    this.placeFoot(this.feet.right, s.legs.right.ankle, this.pose.legRight);
    this.placeFoot(this.feet.left, s.legs.left.ankle, this.pose.legLeft);
  }

  private layUpperSheet(sheet: Sheet, s: Skeleton, positions: Float32Array, colors: Float32Array): void {
    const arm = (side: 'right' | 'left') => ({ shoulder: s.shoulders[side], ...s.arms[side] });
    const surface = laySheet({ line: sheetLine(s, this.pose), right: arm('right'), left: arm('left') }, sheet.style, sheet.surface);
    sheet.surface = surface;
    const { tint, start } = sheet;
    for (let i = 0; i < surface.shades.length; i++) {
      const at = (start + i) * 3;
      const y = Math.max(0.006, surface.positions[i * 3 + 1]);
      const shade = surface.shades[i] * (0.7 + 0.3 * smooth(0, 0.22, y));
      positions[at] = surface.positions[i * 3];
      positions[at + 1] = y;
      positions[at + 2] = surface.positions[i * 3 + 2];
      colors[at] = tint.r * shade;
      colors[at + 1] = tint.g * shade;
      colors[at + 2] = tint.b * shade;
    }
  }

  private placeHand(side: 'right' | 'left', wrist: P3, hand: HandPose): void {
    if (!this.hands) return;
    const mesh = this.hands[side];
    _y.set(...hand.fingers).normalize();
    // The palm's normal, square to the fingers.
    _z.set(...hand.palm);
    _z.addScaledVector(_y, -_y.dot(_z)).normalize().negate();
    _x.crossVectors(_y, _z);
    mesh.matrix.makeBasis(_x, _y, _z).setPosition(...wrist);
    const grip = Math.min(1, Math.max(0, hand.grip));
    if (Math.abs(this.hands.grips[side] - grip) > 0.004) {
      this.hands.grips[side] = grip;
      const [open, closed] = this.hands.shapes[side];
      const position = mesh.geometry.getAttribute('position') as BufferAttribute;
      const array = position.array as Float32Array;
      for (let i = 0; i < array.length; i++) array[i] = open[i] + (closed[i] - open[i]) * grip;
      position.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
    }
  }

  private placeFoot(mesh: Mesh, ankle: P3, leg: LegPose): void {
    mesh.matrix.multiplyMatrices(_m.makeTranslation(ankle[0], Math.max(ankle[1], leg.foot > 1 ? 0.05 : 0), ankle[2]), new Matrix4().makeRotationX(-leg.foot));
  }

  dispose(): void {
    this.action?.done?.();
    this.clear();
    if (this.cup) {
      this.cup.geometry.dispose();
      (this.cup.material as MeshStandardMaterial).dispose();
    }
    this.material.dispose();
  }
}

/** Where the upper sheet's lower edge hangs: a little below the hips. */
function legHang(s: Skeleton, pose: Pose, t: number): P3 {
  const { at } = legLine(s, t);
  const fold = smooth(0.5, 1.6, pose.legRight.thigh - pose.legRight.shin);
  return [0, mix(at[1], s.hip[1], fold), mix(at[2], s.hip[2] + 0.03, fold)];
}

/** The line the upper sheet hangs by, from the neck to its hem below the hips. */
function sheetLine(s: Skeleton, pose: Pose): { at: P3; rx: number; rz: number }[] {
  const rows = [...trunk(s, 0, 1.1).slice(0, -1).reverse(), section(legHang(s, pose, 0.16), 0.2, 0.166)];
  return rows.map(({ x, y, z, rx, rz }) => ({ at: [x, y, z] as const, rx, rz }));
}

/** The end of the sheet thrown over the left shoulder, hanging down the back. */
function overShoulder(s: Skeleton): Section[] {
  const top = s.back[s.back.length - 1];
  const place = (x: number, along: number, out: number): P3 => [x, top.at[1] + Math.cos(top.bend) * along + Math.sin(top.bend) * out, top.at[2] - Math.sin(top.bend) * along + Math.cos(top.bend) * out];
  return [
    section(place(-0.07, -0.2, -0.128), 0.07, 0.022),
    section(place(-0.1, -0.09, -0.118), 0.072, 0.026),
    section(place(-0.118, 0.02, -0.07), 0.07, 0.03),
    section(place(-0.12, 0.052, 0.005), 0.068, 0.03),
    section(place(-0.115, 0.015, 0.085), 0.07, 0.026),
    section(place(-0.105, -0.1, 0.128), 0.074, 0.02),
    section(place(-0.095, -0.27, 0.142), 0.078, 0.016),
    section(place(-0.09, -0.42, 0.148), 0.08, 0.012),
  ];
}

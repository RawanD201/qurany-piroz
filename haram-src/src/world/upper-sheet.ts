// The upper sheet of ihram (rida'): one unsewn cloth laid over the back and both arms, its two ends
// crossing on the chest — or, for the tawaf of arrival, passed under the right arm with its ends over
// the left shoulder. It has no sleeves: between the arms and the body the cloth hangs free.
//
// The surface is worked out from the body's line and the joints of the arms, so the same cloth lies on
// the pilgrim in every pose (pilgrim.ts) and on the crowd's figures (figures.ts). Each column of it
// runs from the neck to the hem; the columns at the sides are carried by the arms and drop from the
// elbows, those between hang in between.

export type Point = readonly [number, number, number];

export interface ArmLine {
  shoulder: Point;
  elbow: Point;
  wrist: Point;
}

export interface SheetBody {
  /** The cloth's line down the body, from the neck to the hem: the middle, half its width, half its depth. */
  line: readonly { at: Point; rx: number; rz: number }[];
  right: ArmLine;
  left: ArmLine;
}

export interface SheetStyle {
  columns: number;
  rows: number;
  /** The right shoulder bare (idtiba'). */
  bareRight?: boolean;
  /** How deep the folds are, as a share of the usual. */
  folds?: number;
}

/** What one vertex gets besides its place. */
export interface SheetSurface {
  positions: Float32Array;
  /** Lighter on the folds, darker in the creases. */
  shades: Float32Array;
  /** How far an arm carries it: up to 1 for the right arm, down to −1 for the left. */
  carried: Float32Array;
}

const DEG = Math.PI / 180;
/** The ends: the right one crosses the chest to the left, over the left one. Measured from the front, turning to the right. */
const FROM = -30 * DEG;
const TO = 372 * DEG;
/** How far the cloth lies off the arm's bones, and how much hangs below the elbow, metres. */
const OFF_ARM = 0.069;
const BELOW_ELBOW = 0.17;

const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const curve = (p: number, q: number, r: number, s: number, u: number) => 0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u * u + (3 * q - p - 3 * r + s) * u * u * u);

/** Values set at points along a line, read at any length of it; past the end they carry straight on. */
class Along {
  private readonly at: number[] = [0];
  constructor(private readonly points: readonly (readonly number[])[]) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      this.at.push(this.at[i - 1] + Math.max(1e-4, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    }
  }

  get length(): number {
    return this.at[this.at.length - 1];
  }

  read(share: number, out: number[]): number[] {
    const { points, at } = this;
    const n = points.length - 1;
    const s = share * this.length;
    let i = 0;
    while (i < n - 1 && at[i + 1] < s) i++;
    const u = (s - at[i]) / (at[i + 1] - at[i]);
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(n, i + 2)]];
    for (let k = 0; k < b.length; k++) out[k] = u > 1 ? c[k] + (c[k] - b[k]) * (u - 1) : curve(a[k], b[k], c[k], d[k], u);
    return out;
  }
}

function unit(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z);
  return l < 1e-5 ? [0, 0, 0] : [x / l, y / l, z / l];
}

/** The part of `v` square to the unit vector `d`. */
function square(v: Point, d: Point): [number, number, number] {
  const k = v[0] * d[0] + v[1] * d[1] + v[2] * d[2];
  return [v[0] - d[0] * k, v[1] - d[1] * k, v[2] - d[2] * k];
}

export function sheetTriangles(style: SheetStyle, start = 0): number[] {
  const { columns, rows } = style;
  const index: number[] = [];
  for (let c = 0; c + 1 < columns; c++) {
    for (let r = 0; r + 1 < rows; r++) {
      const a = start + c * rows + r;
      const b = a + rows;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  return index;
}

/** Lays the sheet on a body. `out` may be used again for the next pose. */
export function laySheet(body: SheetBody, style: SheetStyle, out?: SheetSurface): SheetSurface {
  const { columns, rows, bareRight = false, folds = 1 } = style;
  const surface = out ?? { positions: new Float32Array(columns * rows * 3), shades: new Float32Array(columns * rows), carried: new Float32Array(columns * rows) };
  const line = new Along(body.line.map(({ at, rx, rz }) => [...at, rx, rz]));
  const here: number[] = [];
  const next: number[] = [];
  /** A point on the body's girth, and the way out of it. */
  const onBody = (angle: number, share: number, off: number): { p: [number, number, number]; n: [number, number, number] } => {
    line.read(share, here);
    line.read(share + 0.02, next);
    const t = unit(0, next[1] - here[1], next[2] - here[2]);
    // Out of the back: the line's way down, turned about the shoulders.
    const back: Point = [0, t[2], -t[1]];
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    const n = unit(s / here[3], (-c * back[1]) / here[4], (-c * back[2]) / here[4]);
    return {
      p: [here[0] + s * here[3] + n[0] * off, here[1] - c * back[1] * here[4] + n[1] * off, here[2] - c * back[2] * here[4] + n[2] * off],
      n,
    };
  };

  // The way out of the back at the shoulders, and the way up to the head there.
  line.read(0.25, here);
  line.read(0.32, next);
  const down = unit(0, next[1] - here[1], next[2] - here[2]);
  const outOfBack: Point = [0, down[2], -down[1]];

  const arms = ([1, -1] as const).map((side) => {
    const arm = side > 0 ? body.right : body.left;
    const { shoulder, elbow, wrist } = arm;
    const upper = unit(elbow[0] - shoulder[0], elbow[1] - shoulder[1], elbow[2] - shoulder[2]);
    const fore = unit(wrist[0] - elbow[0], wrist[1] - elbow[1], wrist[2] - elbow[2]);
    const bent = ease(0.15, 0.8, 1 - (upper[0] * fore[0] + upper[1] * fore[1] + upper[2] * fore[2]));
    return { side, shoulder, elbow, upper, bent };
  });

  const p: number[] = [];
  for (let c = 0; c < columns; c++) {
    const angle = FROM + (TO - FROM) * (c / (columns - 1));
    const [s, front] = [Math.sin(angle), Math.cos(angle)];
    // The right end lies over the left one, and hangs a little lower at its corner.
    const over = 1 - ease(0, 75 * DEG, angle - FROM);
    const corner = 1 - ease(0, 32 * DEG, angle - FROM);
    const fromFront = Math.min(Math.abs(angle), Math.abs(angle - 2 * Math.PI));
    const top = bareRight ? 0.5 * ease(-0.75, 1, s) : 0.36 * Math.max(0, 1 - fromFront / (52 * DEG));
    const hem = 1 + 0.09 * corner;

    const arm = s >= 0 ? arms[0] : arms[1];
    // How far round from the side: to the back above 0, to the front below it.
    const round = Math.asin(Math.min(1, Math.max(-1, -front)));
    const carried = bareRight && arm.side > 0 ? 0 : round > 0 ? 1 - ease(0.3, 1.25, round) : 1 - ease(0.75, 1.4, -round);
    let path: Along | null = null;
    let away: [number, number, number] = [0, 0, 0];
    if (carried > 0) {
      const { side, shoulder, elbow, upper, bent } = arm;
      const lateral = square([side, 0, 0], upper);
      const behind = square([0, outOfBack[1] + 0.6, outOfBack[2]], upper);
      // In front the cloth wraps further round the arm, over the whole of its front.
      const about = round < 0 ? Math.max(-1.5, round * 1.7) : round;
      const [cr, sr] = [Math.cos(about), Math.sin(about)];
      away = unit(lateral[0] * cr + behind[0] * sr, lateral[1] * cr + behind[1] * sr, lateral[2] * cr + behind[2] * sr);
      const neck = onBody(angle, 0, 0).p;
      // Over the top of the shoulder: up the back's line and outwards.
      const cap = unit(away[0] * 0.55 - down[0], away[1] * 0.55 - down[1], away[2] * 0.55 - down[2]);
      const on = (q: number, off: number): number[] => [0, 1, 2].map((k) => shoulder[k] + (elbow[k] - shoulder[k]) * q + away[k] * off);
      // Below the elbow it drops straight; in front it rides up on a bent forearm.
      const drop = BELOW_ELBOW * (1 - 0.92 * bent * ease(-0.15, 0.45, -round));
      const end = on(1, OFF_ARM);
      path = new Along([
        neck,
        [shoulder[0] * 0.55 + neck[0] * 0.45 + cap[0] * 0.05, shoulder[1] * 0.55 + neck[1] * 0.45 + cap[1] * 0.05, shoulder[2] * 0.55 + neck[2] * 0.45 + cap[2] * 0.05],
        [0, 1, 2].map((k) => shoulder[k] + cap[k] * 0.078),
        on(0.16, OFF_ARM + 0.012),
        on(0.45, OFF_ARM + 0.004),
        end,
        [end[0], end[1] - Math.max(0.012, drop), end[2]],
      ]);
    }

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const share = top + (hem - top) * v;
      const { p: q, n } = onBody(angle, share, 0.004 + 0.013 * over);
      const at = c * rows + r;
      if (path) {
        path.read(share, p);
        const w = carried;
        for (let k = 0; k < 3; k++) {
          q[k] += (p[k] - q[k]) * w;
          n[k] += (away[k] - n[k]) * w;
        }
      }
      // Folds down the cloth, deeper towards the hem; across the back it sags from shoulder to shoulder.
      const deep = (0.003 + 0.011 * share * share) * folds;
      const fold = 0.6 * Math.sin(9 * angle + 1.3 + share * 1.8) + 0.4 * Math.sin(17 * angle + 0.6 - share * 2.6);
      const x = q[0] / 0.2;
      const sag = front < 0 ? -front * Math.sin(6.6 * Math.PI * (share + 0.13 * x * x)) * ease(0.08, 0.28, share) * (1 - ease(0.6, 0.95, share)) * folds : 0;
      const push = deep * fold + 0.0055 * sag;
      for (let k = 0; k < 3; k++) surface.positions[at * 3 + k] = q[k] + n[k] * push;
      surface.shades[at] = Math.min(1.04, 0.97 + 0.075 * fold * Math.min(1, 0.35 + share) * folds + 0.05 * sag);
      surface.carried[at] = arm.side * carried * ease(0.2, 0.5, share);
    }
  }
  return surface;
}

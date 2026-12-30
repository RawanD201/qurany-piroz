/** Ways around what stands in the way: a search over small squares of ground, then drawn straight. */
export type XZ = readonly [number, number];
/** Whether a body of radius `r` would touch something there. */
export type Blocked = (x: number, z: number, r: number) => boolean;

/** Whether one can go straight from one point to another. */
export function straight(a: XZ, b: XZ, blocked: Blocked, r: number): boolean {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.ceil(l / Math.min(0.25, r * 0.7)));
  for (let i = 1; i <= n; i++) if (blocked(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, r)) return false;
  return true;
}

export interface DetourOptions {
  /** Side of a square (m). */
  cell: number;
  /** How far beyond the two ends it looks for a way (m). */
  pad: number;
}

/** The shortest way for a body of radius `r`, without its first point; null where there is none nearby. */
export function detour(from: XZ, to: XZ, blocked: Blocked, r: number, { cell, pad }: DetourOptions): XZ[] | null {
  if (blocked(...to, r)) return null;
  const x0 = Math.min(from[0], to[0]) - pad;
  const z0 = Math.min(from[1], to[1]) - pad;
  const nx = Math.ceil((Math.abs(from[0] - to[0]) + 2 * pad) / cell) + 1;
  const nz = Math.ceil((Math.abs(from[1] - to[1]) + 2 * pad) / cell) + 1;
  const middle = (k: number): XZ => [x0 + (k % nx) * cell, z0 + Math.floor(k / nx) * cell];
  // 0 not looked at yet, 1 free, 2 taken.
  const room = new Uint8Array(nx * nz);
  const free = (k: number): boolean => (room[k] ||= blocked(...middle(k), r) ? 2 : 1) === 1;
  /** The free square nearest to a point, from which one can step straight to it. */
  const seat = ([x, z]: XZ, strict: boolean): number => {
    const [ci, cj] = [Math.round((x - x0) / cell), Math.round((z - z0) / cell)];
    let best = -1;
    let least = Infinity;
    for (let j = Math.max(0, cj - 2); j <= Math.min(nz - 1, cj + 2); j++) {
      for (let i = Math.max(0, ci - 2); i <= Math.min(nx - 1, ci + 2); i++) {
        const k = j * nx + i;
        const [px, pz] = middle(k);
        const d = Math.hypot(px - x, pz - z);
        if (d < least && free(k) && (!strict || straight([x, z], [px, pz], blocked, r))) [least, best] = [d, k];
      }
    }
    return best;
  };
  // Someone may stand a little too close to a wall already.
  const start = blocked(...from, r) ? seat(from, false) : seat(from, true);
  const goal = seat(to, true);
  if (start < 0 || goal < 0) return null;

  const cost = new Float32Array(nx * nz).fill(Infinity);
  const back = new Int32Array(nx * nz).fill(-1);
  const done = new Uint8Array(nx * nz);
  const [gi, gj] = [goal % nx, Math.floor(goal / nx)];
  const left = (k: number): number => {
    const [a, b] = [Math.abs((k % nx) - gi), Math.abs(Math.floor(k / nx) - gj)];
    return Math.max(a, b) + 0.414 * Math.min(a, b);
  };
  // A binary heap of [estimate, square].
  const heap: Array<[number, number]> = [];
  const push = (e: number, k: number): void => {
    let i = heap.push([e, k]) - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = (): number => {
    const k = heap[0][1];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ; ) {
        let c = 2 * i + 1;
        if (c >= heap.length) break;
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[i][0] <= heap[c][0]) break;
        [heap[c], heap[i]] = [heap[i], heap[c]];
        i = c;
      }
    }
    return k;
  };
  cost[start] = 0;
  push(left(start), start);
  while (heap.length) {
    const k = pop();
    if (done[k]) continue;
    if (k === goal) break;
    done[k] = 1;
    const [i, j] = [k % nx, Math.floor(k / nx)];
    for (let b = -1; b <= 1; b++) {
      for (let a = -1; a <= 1; a++) {
        if ((!a && !b) || i + a < 0 || i + a >= nx || j + b < 0 || j + b >= nz) continue;
        const n = k + a + b * nx;
        if (done[n] || !free(n) || (a && b && (!free(k + a) || !free(k + b * nx)))) continue;
        const c = cost[k] + (a && b ? 1.414 : 1);
        if (c >= cost[n]) continue;
        cost[n] = c;
        back[n] = k;
        push(c + left(n), n);
      }
    }
  }
  if (back[goal] < 0 && goal !== start) return null;
  const all: XZ[] = [to];
  for (let k = goal; k >= 0; k = back[k]) all.push(middle(k));
  all.push(from);
  all.reverse();
  // Needless corners are taken out. The first square may lie a step out of a tight spot.
  const out: XZ[] = [];
  for (let i = 0; i < all.length - 1; ) {
    let j = Math.min(all.length - 1, i + 40);
    while (j > i + 1 && !straight(all[i], all[j], blocked, r)) j--;
    out.push(all[j]);
    i = j;
  }
  return out;
}

/** Points along a way, `step` apart at most. */
export function divided(way: readonly XZ[], step: number): XZ[] {
  const out: XZ[] = [way[0]];
  for (let i = 1; i < way.length; i++) {
    const [[ax, az], [bx, bz]] = [way[i - 1], way[i]];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

/** The same way moved `side` metres to the right of whoever walks it. */
export function beside(way: readonly XZ[], side: number): XZ[] {
  return way.map(([x, z], i) => {
    const [a, b] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / l) * side, z + ((b[0] - a[0]) / l) * side];
  });
}

/**
 * A long way led around everything it runs into, with `r` of room on either side, and its
 * corners rounded where there is space for that. Where there is no room at all, `null`.
 */
export function cleared(way: readonly XZ[], blocked: Blocked, r: number, options: DetourOptions): XZ[] | null {
  const p = divided(way, 1.5);
  const bad = p.map(([x, z]) => blocked(x, z, r));
  const out: XZ[] = [];
  for (let i = 0; i < p.length; ) {
    if (!bad[i] && (i === 0 || !out.length || straight(out[out.length - 1], p[i], blocked, r))) {
      out.push(p[i++]);
      continue;
    }
    // Back on the way as soon as it is free again for a few steps.
    let j = i;
    while (j < p.length && (bad[j] || bad[j + 1] || bad[j + 2])) j++;
    if (!out.length) {
      out.push(p[(i = Math.min(j, p.length - 1))]);
      i++;
      continue;
    }
    if (j >= p.length) return out;
    // From a little before, so that the way bends rather than breaks.
    for (let k = 0; k < 2 && out.length > 2; k++) out.pop();
    let round: XZ[] | null = null;
    for (let more = 0; more < 5 && !round; more++) {
      const to = Math.min(p.length - 1, j + more * 5);
      if (bad[to]) continue;
      round = detour(out[out.length - 1], p[to], blocked, r, { ...options, pad: options.pad * (1 + more * 0.6) });
      if (round) j = to;
    }
    if (!round) return null;
    out.push(...round);
    i = j + 1;
  }
  // Rounded corners, unless they would cut into something.
  let line = out;
  for (let t = 0; t < 2; t++) {
    const next: XZ[] = [line[0]];
    for (let i = 1; i < line.length - 1; i++) {
      const [a, b, c] = [line[i - 1], line[i], line[i + 1]];
      const q: XZ = [b[0] * 0.75 + a[0] * 0.25, b[1] * 0.75 + a[1] * 0.25];
      const s: XZ = [b[0] * 0.75 + c[0] * 0.25, b[1] * 0.75 + c[1] * 0.25];
      if (straight(q, s, blocked, r)) next.push(q, s);
      else next.push(b);
    }
    next.push(line[line.length - 1]);
    line = next;
  }
  return line;
}

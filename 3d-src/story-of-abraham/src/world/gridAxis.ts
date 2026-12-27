/**
 * Builds sorted vertex coordinates along one axis for adaptive grids.
 *
 * `regions` are contiguous [from, to, spacing] intervals (ascending) filled with
 * roughly uniform spacing. Beyond the first and last region the spacing grows
 * geometrically by `growth` until `min` / `max` are reached. This gives fine
 * detail where people walk and coarse detail towards the horizon in a single mesh.
 */
export function buildAxisRegions(
  regions: ReadonlyArray<readonly [number, number, number]>,
  growth: number,
  min: number,
  max: number,
): number[] {
  const inner: number[] = [];
  regions.forEach(([from, to, spacing], idx) => {
    const n = Math.max(1, Math.round((to - from) / spacing));
    for (let i = idx === 0 ? 0 : 1; i <= n; i++) inner.push(from + ((to - from) * i) / n);
  });
  const first = regions[0];
  const last = regions[regions.length - 1];

  const lo: number[] = [];
  let step = first[2];
  let p = first[0];
  while (p > min) {
    step *= growth;
    p = Math.max(min, p - step);
    lo.push(p);
  }
  const hi: number[] = [];
  step = last[2];
  p = last[1];
  while (p < max) {
    step *= growth;
    p = Math.min(max, p + step);
    hi.push(p);
  }
  return [...lo.reverse(), ...inner, ...hi];
}

/** Single fine region version. */
export function buildAxis(fineMin: number, fineMax: number, spacing: number, growth: number, min: number, max: number): number[] {
  return buildAxisRegions([[fineMin, fineMax, spacing]], growth, min, max);
}

/**
 * Turned shapes (robes, head cloths, jars, tents, wells), always seen from outside.
 * A lathe surface faces outward only where its outline climbs, so an outline
 * written from the top down would show nothing but its inside.
 */
import { LatheGeometry, Vector2 } from 'three';

export function turned(outline: ReadonlyArray<Vector2 | readonly [number, number]>, segments: number): LatheGeometry {
  const points = outline.map((p) => (p instanceof Vector2 ? p : new Vector2(p[0], p[1])));
  const widest = points.reduce((r, p) => Math.max(r, p.x), 1e-6);
  // What lies furthest out is the outside; the inner wall of a jar or a well hardly counts.
  let climb = 0;
  for (let i = 1; i < points.length; i++) climb += ((points[i].x + points[i - 1].x) / (2 * widest)) ** 10 * (points[i].y - points[i - 1].y);
  return new LatheGeometry(climb < 0 ? points.reverse() : points, segments);
}

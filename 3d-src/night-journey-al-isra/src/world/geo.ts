/**
 * A small builder for merged, vertex-coloured geometry (houses, walls, small
 * structures), so each kind of structure is a single draw call.
 */
import { BufferAttribute, BufferGeometry, Color } from 'three';

export class GeoBuilder {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly col: number[] = [];

  get vertexCount(): number {
    return this.pos.length / 3;
  }

  /** One triangle with a flat normal. */
  tri(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number, c: Color): void {
    const ux = bx - ax;
    const uy = by - ay;
    const uz = bz - az;
    const vx = cx - ax;
    const vy = cy - ay;
    const vz = cz - az;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    this.pos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
    for (let i = 0; i < 3; i++) {
      this.nor.push(nx, ny, nz);
      this.col.push(c.r, c.g, c.b);
    }
  }

  /** A quad a-b-c-d (counter-clockwise seen from the front). */
  quad(a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[], col: Color): void {
    this.tri(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], col);
    this.tri(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2], col);
  }

  /**
   * An oriented box. (x, z) is the centre of the footprint, y0..y1 its vertical
   * extent, yaw a rotation about +Y (Object3D convention).
   */
  box(x: number, z: number, y0: number, y1: number, halfX: number, halfZ: number, yaw: number, col: Color, opts: { top?: boolean; bottom?: boolean; sideShade?: number } = {}): void {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const P = (lx: number, lz: number, y: number) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
    const corners = [
      [-halfX, -halfZ],
      [halfX, -halfZ],
      [halfX, halfZ],
      [-halfX, halfZ],
    ];
    const shade = opts.sideShade ?? 1;
    const side = shade === 1 ? col : col.clone().multiplyScalar(shade);
    for (let i = 0; i < 4; i++) {
      const [ax, az] = corners[i];
      const [bx, bz] = corners[(i + 1) % 4];
      // Outward-facing wall: a(bottom) → a(top) → b(top) → b(bottom), counter-clockwise from outside.
      this.quad(P(ax, az, y0), P(ax, az, y1), P(bx, bz, y1), P(bx, bz, y0), side);
    }
    if (opts.top !== false) this.quad(P(-halfX, -halfZ, y1), P(-halfX, halfZ, y1), P(halfX, halfZ, y1), P(halfX, -halfZ, y1), col);
    if (opts.bottom) this.quad(P(-halfX, -halfZ, y0), P(halfX, -halfZ, y0), P(halfX, halfZ, y0), P(-halfX, halfZ, y0), col);
  }

  /** A vertical cylinder (or truncated cone) with `seg` sides. */
  cylinder(x: number, z: number, y0: number, y1: number, r0: number, r1: number, seg: number, col: Color, top = true): void {
    for (let i = 0; i < seg; i++) {
      const a0 = (i / seg) * Math.PI * 2;
      const a1 = ((i + 1) / seg) * Math.PI * 2;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);
      this.quad([x + c0 * r0, y0, z + s0 * r0], [x + c0 * r1, y1, z + s0 * r1], [x + c1 * r1, y1, z + s1 * r1], [x + c1 * r0, y0, z + s1 * r0], col);
      if (top && r1 > 0) this.tri(x, y1, z, x + c1 * r1, y1, z + s1 * r1, x + c0 * r1, y1, z + s0 * r1, col);
    }
  }

  /** A hemispherical (or flattened) dome. */
  dome(x: number, z: number, y: number, r: number, height: number, seg: number, rings: number, col: Color): void {
    for (let j = 0; j < rings; j++) {
      const p0 = (j / rings) * Math.PI * 0.5;
      const p1 = ((j + 1) / rings) * Math.PI * 0.5;
      const r0 = Math.cos(p0) * r;
      const r1 = Math.cos(p1) * r;
      const y0 = y + Math.sin(p0) * height;
      const y1 = y + Math.sin(p1) * height;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2;
        const a1 = ((i + 1) / seg) * Math.PI * 2;
        const c0 = Math.cos(a0);
        const s0 = Math.sin(a0);
        const c1 = Math.cos(a1);
        const s1 = Math.sin(a1);
        if (j === rings - 1) this.tri(x + c0 * r0, y0, z + s0 * r0, x, y1, z, x + c1 * r0, y0, z + s1 * r0, col);
        else this.quad([x + c0 * r0, y0, z + s0 * r0], [x + c0 * r1, y1, z + s0 * r1], [x + c1 * r1, y1, z + s1 * r1], [x + c1 * r0, y0, z + s1 * r0], col);
      }
    }
  }

  /** A gabled roof over an oriented rectangle (ridge along local X). */
  gable(x: number, z: number, y: number, halfX: number, halfZ: number, rise: number, yaw: number, col: Color): void {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const P = (lx: number, lz: number, yy: number) => [x + lx * c + lz * s, yy, z - lx * s + lz * c];
    const r = y + rise;
    this.quad(P(-halfX, halfZ, y), P(halfX, halfZ, y), P(halfX, 0, r), P(-halfX, 0, r), col);
    this.quad(P(halfX, -halfZ, y), P(-halfX, -halfZ, y), P(-halfX, 0, r), P(halfX, 0, r), col);
    const end = col.clone().multiplyScalar(0.92);
    const a = P(-halfX, -halfZ, y);
    const b = P(-halfX, halfZ, y);
    const t = P(-halfX, 0, r);
    this.tri(a[0], a[1], a[2], b[0], b[1], b[2], t[0], t[1], t[2], end);
    const a2 = P(halfX, halfZ, y);
    const b2 = P(halfX, -halfZ, y);
    const t2 = P(halfX, 0, r);
    this.tri(a2[0], a2[1], a2[2], b2[0], b2[1], b2[2], t2[0], t2[1], t2[2], end);
  }

  build(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

/** Colour helper (sRGB hex → linear working colour). */
export function rgb(hex: number): Color {
  return new Color(hex);
}

/** A colour varied in brightness by ±amount (deterministic `t` in 0..1). */
export function vary(base: Color, t: number, amount = 0.08): Color {
  return base.clone().multiplyScalar(1 - amount + 2 * amount * t);
}

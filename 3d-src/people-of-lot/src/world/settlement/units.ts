import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { DOME_HEIGHT, GLSL_RUIN } from '../destruction';
import type { SurfaceKind } from '../../build/surfaces';

/** One piece of the township that keeps together (a house, a stretch of wall), and how it falls if it breaks away. */
export interface UnitParams {
  pivot: [number, number, number];
  /** Direction (radians, in the xz plane) of the axis it tumbles about. */
  axisAngle: number;
  /** How far it tumbles in its first four seconds (radians). */
  tumble: number;
}

/**
 * Vertex code shared by every surface of the standing township and its shadows.
 * The township is turned over whole, with the land under it (see plate.ts); as
 * it hangs over the pit, some houses and stretches of wall break away and fall.
 * The parameters of all units live in one small texture; a vertex only carries
 * the number of its unit.
 */
export const UNIT_PARS = /* glsl */ `
${GLSL_RUIN}
attribute float aUnit;
uniform sampler2D uUnits;
uniform vec4 uLoose;
uniform float uUpheave;
uniform float uShake;
uniform float uTime;
vec4 unitAt;   // pivot, tumble
vec4 unitTurn; // axis angle, seed
float unitT;   // seconds since it broke away
mat3 unitR;
void unitInit() {
  int id = int(aUnit + 0.5);
  unitAt = texelFetch(uUnits, ivec2(id, 0), 0);
  unitTurn = texelFetch(uUnits, ivec2(id, 1), 0);
  unitT = fract(unitTurn.y * 7.31) < 0.42 ? max(0.0, uLoose.w - unitTurn.y * 6.0) : 0.0;
  float ang = unitAt.w * unitT * 0.25;
  vec3 a = vec3(cos(unitTurn.x), 0.0, sin(unitTurn.x));
  float c = cos(ang);
  float s = sin(ang);
  float ic = 1.0 - c;
  unitR = mat3(
    c + a.x * a.x * ic, a.y * a.x * ic + a.z * s, a.z * a.x * ic - a.y * s,
    a.x * a.y * ic - a.z * s, c + a.y * a.y * ic, a.z * a.y * ic + a.x * s,
    a.x * a.z * ic + a.y * s, a.y * a.z * ic - a.x * s, c + a.z * a.z * ic
  );
}
vec3 unitPosition(vec3 p) {
  vec3 q = unitAt.xyz + unitR * (p - unitAt.xyz);
  q += uLoose.xyz * 5.5 * unitT * unitT;
  q.y += domeShape(unitAt.xz) * uUpheave * ${DOME_HEIGHT.toFixed(1)};
  float sh = uShake * (1.0 - min(1.0, unitT));
  q.x += sh * 0.14 * sin(uTime * 31.0 + unitAt.x * 1.7);
  q.z += sh * 0.14 * cos(uTime * 27.0 + unitAt.z * 1.3);
  return q;
}
`;

/** The two halves of what a unit is made of: seen from anywhere, and only from close by. */
export type Tier = 'main' | 'fine';

const TILE = 124;
const tileKey = (x: number, z: number): string => `${Math.round(x / TILE)},${Math.round(z / TILE)}`;

export interface Batch {
  kind: SurfaceKind;
  tier: Tier;
  x: number;
  z: number;
  geometry: THREE.BufferGeometry;
}

/** Collects shapes by unit, surface and tile, and merges them into a few meshes. */
export class UnitBuilder {
  private readonly units: UnitParams[] = [];
  private readonly groups = new Map<string, { kind: SurfaceKind; tier: Tier; tx: number; tz: number; list: THREE.BufferGeometry[] }>();
  private key = '0,0';

  /** Starts a new unit; everything added until the next call belongs to it. */
  unit(p: UnitParams): void {
    this.units.push(p);
    this.key = tileKey(p.pivot[0], p.pivot[2]);
  }

  add(kind: SurfaceKind, geo: THREE.BufferGeometry, tier: Tier = 'main', glow = 0): void {
    const n = geo.getAttribute('position').count;
    geo.setAttribute('aUnit', new THREE.BufferAttribute(new Float32Array(n).fill(this.units.length - 1), 1));
    if (kind === 'dark') geo.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(n).fill(glow), 1));
    const id = `${this.key}|${kind}|${tier}`;
    let g = this.groups.get(id);
    if (!g) {
      const [tx, tz] = this.key.split(',').map(Number);
      g = { kind, tier, tx: tx * TILE, tz: tz * TILE, list: [] };
      this.groups.set(id, g);
    }
    g.list.push(geo);
  }

  build(): Batch[] {
    const out: Batch[] = [];
    for (const g of this.groups.values()) {
      const merged = mergeGeometries(g.list, false);
      for (const x of g.list) x.dispose();
      if (!merged) throw new Error(`could not merge ${g.kind}`);
      merged.computeBoundingSphere();
      out.push({ kind: g.kind, tier: g.tier, x: g.tx, z: g.tz, geometry: merged });
    }
    this.groups.clear();
    return out;
  }

  texture(): THREE.DataTexture {
    const n = this.units.length;
    const data = new Float32Array(n * 2 * 4);
    this.units.forEach((u, i) => {
      data.set([u.pivot[0], u.pivot[1], u.pivot[2], u.tumble], i * 4);
      data.set([u.axisAngle, (i * 0.618) % 1, 0, 0], (n + i) * 4);
    });
    const t = new THREE.DataTexture(data, n, 2, THREE.RGBAFormat, THREE.FloatType);
    t.magFilter = THREE.NearestFilter;
    t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }
}

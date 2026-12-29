import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { LocationId, QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { COURT, SHEBA, courtTerrain, originX, shebaTerrain } from '../layout';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  return { spacing: q.terrainStep, coreHalf: 450, growth: q.level === 'low' ? 1.09 : q.level === 'medium' ? 1.07 : 1.055, extent: 4200 };
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex). All colours are artistic.
const SHEBA_SOIL = C(0xc9a97a);
const SHEBA_EARTH = C(0xb6956a);
const SHEBA_FIELD = C(0x7d8a45);
const SHEBA_FIELD_B = C(0x93924e);
const SHEBA_GRASS = C(0x5f7d36);
const SHEBA_ROCK = C(0x8a6a4e);
const SHEBA_ROCK_DARK = C(0x5e4636);
const SHEBA_PEAK = C(0xa1876c);
const COURT_SOIL = C(0xa9805f);
const COURT_STONE = C(0xd3c8b2);
const COURT_SCRUB = C(0x7f7f52);
const COURT_HILL = C(0x9d9277);
const COURT_PAVE = C(0xcfc4ad);

const tmp = new THREE.Color();

function shebaColor(lx: number, lz: number, h: number, slope: number, out: THREE.Color): THREE.Color {
  const n = fbm2(lx * 0.02, lz * 0.02, 3, 41);
  out.copy(SHEBA_SOIL).lerp(SHEBA_EARTH, n);
  const g = SHEBA.gardens;
  // Irrigated fields across the valley south of the gardens, in strips.
  const fieldZone = smoothstep(330, 360, lz) * (1 - smoothstep(900, 1100, Math.hypot(lx, lz)));
  if (fieldZone > 0) {
    const strip = Math.sin(lx * 0.09 + Math.floor(lz / 40) * 1.7) > 0 ? SHEBA_FIELD : SHEBA_FIELD_B;
    out.lerp(strip, fieldZone * (0.65 + 0.35 * n));
  }
  // The gardens themselves.
  const inGarden = lx > g.x0 - 6 && lx < g.x1 + 6 && lz > g.z0 - 6 && lz < g.z1 + 6 && Math.abs(lx) > g.way + 1;
  if (inGarden) out.copy(SHEBA_GRASS).lerp(SHEBA_FIELD, n * 0.5);
  // Rock on slopes and up the mountains.
  const rock = clamp01(smoothstep(0.25, 0.6, slope) + smoothstep(40, 140, h) * 0.6);
  if (rock > 0) {
    tmp.copy(SHEBA_ROCK).lerp(SHEBA_ROCK_DARK, clamp01(slope * 1.2 - 0.2));
    out.lerp(tmp, rock);
  }
  const peak = smoothstep(260, 520, h);
  if (peak > 0) out.lerp(SHEBA_PEAK, peak * 0.6);
  return out;
}

function courtColor(lx: number, lz: number, h: number, slope: number, out: THREE.Color): THREE.Color {
  const n = fbm2(lx * 0.025, lz * 0.025, 3, 57);
  const p = COURT.platform;
  if (lx > p.x0 - 1 && lx < p.x1 + 1 && lz > p.z0 - 1 && lz < p.z1 + 1) return out.copy(COURT_PAVE);
  out.copy(COURT_SOIL).lerp(COURT_SCRUB, smoothstep(0.35, 0.7, n));
  const stone = clamp01(smoothstep(0.2, 0.5, slope) + smoothstep(0.62, 0.8, fbm2(lx * 0.06, lz * 0.06, 2, 77)) * 0.7);
  out.lerp(COURT_STONE, stone * 0.75);
  const far = smoothstep(600, 1500, Math.hypot(lx, lz));
  out.lerp(COURT_HILL, far * 0.6);
  if (h > 60) out.lerp(COURT_SCRUB, smoothstep(60, 140, h) * 0.35);
  return out;
}

/**
 * The ground of one place: an adaptive grid around the palace reaching to the
 * horizon, coloured per vertex (soil, gardens, fields, rock) with a detail
 * texture added in the fragment shader.
 */
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly grid: HeightGrid;
  readonly location: LocationId;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { location: LocationId; quality: QualityProfile; detail: THREE.Texture }) {
    this.location = opts.location;
    const height = opts.location === 'sheba' ? shebaTerrain : courtTerrain;
    this.grid = buildHeightGrid(gridSpecFor(opts.quality), height);
    const geometry = this.buildGeometry(this.grid);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    mat.name = `Terrain:${opts.location}`;
    const detail = opts.detail;
    const ox = originX(opts.location);
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uDetail = { value: detail };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vGroundXZ;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGroundXZ = position.xz + vec2(${ox.toFixed(1)}, 0.0);`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uDetail;\nvarying vec2 vGroundXZ;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            float dA = texture2D(uDetail, vGroundXZ / 5.0).r;
            float dB = texture2D(uDetail, vGroundXZ / 37.0).r;
            diffuseColor.rgb *= 0.78 + 0.32 * dA + 0.22 * (dB - 0.5);
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.name = `Terrain:${opts.location}`;
    this.mesh.position.x = ox;
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
  }

  private buildGeometry(g: HeightGrid): THREE.BufferGeometry {
    const nx = g.xs.length;
    const nz = g.zs.length;
    const pos = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
    const c = new THREE.Color();
    const colorFn = this.location === 'sheba' ? shebaColor : courtColor;
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = g.xs[i];
        const z = g.zs[j];
        const h = g.h[k];
        pos[k * 3] = x;
        pos[k * 3 + 1] = h;
        pos[k * 3 + 2] = z;
        // Slope from neighbours.
        const hx = g.h[j * nx + Math.min(nx - 1, i + 1)] - g.h[j * nx + Math.max(0, i - 1)];
        const hz = g.h[Math.min(nz - 1, j + 1) * nx + i] - g.h[Math.max(0, j - 1) * nx + i];
        const dx = g.xs[Math.min(nx - 1, i + 1)] - g.xs[Math.max(0, i - 1)];
        const dz = g.zs[Math.min(nz - 1, j + 1)] - g.zs[Math.max(0, j - 1)];
        const slope = clamp01(Math.hypot(hx / dx, hz / dz));
        colorFn(x, z, h, slope, c);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
      }
    }
    const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let o = 0;
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const cc = a + nx;
        const d = cc + 1;
        // Triangles (a, c, b) and (b, c, d) — matches sampleGrid().
        idx[o++] = a;
        idx[o++] = cc;
        idx[o++] = b;
        idx[o++] = b;
        idx[o++] = cc;
        idx[o++] = d;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
    return geo;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

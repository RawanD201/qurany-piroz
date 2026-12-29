import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { GROUND_MAP, ROAD_EAST, ROUTE_NORTH, closestOnPolyline, valleyEdge } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  switch (q.level) {
    case 'low':
      return { spacing: 6, coreHalf: 300, growth: 1.1, extent: 7500 };
    case 'medium':
      return { spacing: 4.5, coreHalf: 320, growth: 1.075, extent: 7500 };
    default:
      return { spacing: 3.5, coreHalf: 340, growth: 1.06, extent: 7500 };
  }
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex): the sand, gravel and dark granite of the Hijaz.
const SAND = C(0xc9a77a);
const SAND_PALE = C(0xdcc39a);
const GRAVEL = C(0x9c8264);
const SCRUB = C(0x8f8758);
const ROCK = C(0x7a5e4c);
const ROCK_DARK = C(0x4e3e36);
const MOUNTAIN = C(0x7e6a5e);
const TRACK = C(0xc8ae88);

/**
 * The ground: one adaptive grid from the camp to the horizon. Vertex colours
 * carry the large-scale palette; the fragment shader adds the worn tracks,
 * trampled ground and gravel from the ground map, and fine detail.
 */
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; detail: THREE.Texture; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const geometry = this.buildGeometry(this.grid);
    const extra = {
      uDetail: { value: opts.detail },
      uGroundMap: { value: opts.groundMap },
      uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, extra);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec2 vWorldXZ;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvWorldXZ = position.xz;`);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          varying vec2 vWorldXZ;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec2 w = vWorldXZ;
            vec4 dA = texture2D(uDetail, w / 4.5);
            vec4 dB = texture2D(uDetail, w / 37.0);
            vec4 dC = texture2D(uDetail, w / 1.2);
            vec3 col = diffuseColor.rgb;
            col *= 0.82 + 0.28 * dA.r + 0.2 * (dB.g - 0.5);
            // Scattered pebbles and small stones.
            col = mix(col, col * vec3(0.62, 0.56, 0.52), dA.b * 0.55 + dC.b * 0.25);
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Gravel pavement (desert varnish): darker, speckled.
              vec3 gravel = vec3(0.30, 0.22, 0.15) * (0.75 + 0.45 * dC.r);
              col = mix(col, gravel, gm.b * 0.5 * (0.6 + 0.4 * dB.g));
              // Trampled ground: churned, paler and finer.
              vec3 trod = vec3(0.50, 0.40, 0.28) * (0.85 + 0.25 * dA.r + 0.12 * dC.g);
              col = mix(col, trod, smoothstep(0.05, 0.9, gm.g) * 0.75);
              // Worn tracks: pale, packed, with ruts of feet and hooves.
              vec3 track = vec3(0.56, 0.45, 0.31) * (0.88 + 0.18 * dC.r + 0.1 * dA.g);
              col = mix(col, track, smoothstep(0.08, 0.8, gm.r) * 0.85);
            }
            diffuseColor.rgb = col;
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Mesh(geometry, mat);
    this.mesh.name = 'Terrain';
    this.mesh.receiveShadow = true;
    this.mesh.castShadow = false;
  }

  private buildGeometry(g: HeightGrid): THREE.BufferGeometry {
    const nx = g.xs.length;
    const nz = g.zs.length;
    const pos = new Float32Array(nx * nz * 3);
    const nor = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
    const at = (i: number, j: number) => g.h[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    const c = new THREE.Color();
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = g.xs[i];
        const z = g.zs[j];
        const y = g.h[k];
        pos[k * 3] = x;
        pos[k * 3 + 1] = y;
        pos[k * 3 + 2] = z;
        const il = Math.max(0, i - 1);
        const ir = Math.min(nx - 1, i + 1);
        const jd = Math.max(0, j - 1);
        const ju = Math.min(nz - 1, j + 1);
        const dx = (at(ir, j) - at(il, j)) / (g.xs[ir] - g.xs[il]);
        const dz = (at(i, ju) - at(i, jd)) / (g.zs[ju] - g.zs[jd]);
        const l = Math.hypot(dx, 1, dz);
        nor[k * 3] = -dx / l;
        nor[k * 3 + 1] = 1 / l;
        nor[k * 3 + 2] = -dz / l;
        this.groundColor(x, z, y, 1 / l, c);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
      }
    }
    const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let p = 0;
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const cc = a + nx;
        const d = cc + 1;
        // Triangles (a, c, b) and (b, c, d) — must match sampleGrid().
        idx[p++] = a;
        idx[p++] = cc;
        idx[p++] = b;
        idx[p++] = b;
        idx[p++] = cc;
        idx[p++] = d;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /** Macro ground colour (linear) from height, slope and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
    const n1 = fbm2(x / 150, z / 150, 3, 401);
    const n2 = fbm2(x / 39, z / 39, 2, 402);
    out.copy(SAND).lerp(SAND_PALE, clamp01((n1 - 0.45) * 2.2));
    // Gravel plains and scrub patches on the valley floor.
    out.lerp(GRAVEL, clamp01((n2 - 0.5) * 2.5) * 0.5);
    out.lerp(SCRUB, clamp01((n2 - 0.6) * 3) * 0.3 * (1 - smoothstep(20, 60, y)));
    // Dark granite on slopes and high ground.
    const steep = smoothstep(0.95, 0.72, ny);
    const high = smoothstep(14, 70, y);
    out.lerp(ROCK, clamp01(steep * 0.9 + high * 0.55 + smoothstep(0.92, 1.25, valleyEdge(x, z)) * 0.4));
    out.lerp(ROCK_DARK, clamp01((n1 - 0.5) * 3) * steep);
    out.lerp(MOUNTAIN, smoothstep(2400, 5200, Math.hypot(x - 250, z + 40)));
    // The route and road beyond the painted ground map.
    const r = Math.hypot(x, z);
    if (r > 1200 && r < 3200) {
      const d = Math.min(closestOnPolyline(ROUTE_NORTH, x, z).d, closestOnPolyline(ROAD_EAST, x, z).d);
      out.lerp(TRACK, (1 - smoothstep(2, 7, d)) * 0.7);
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { GROUND_MAP, OVERLOOK, PATHS, RIVER, WALK_CENTER, closestOnPolyline, riverHalfWidth, terrainHeight } from '../layout';
import { RUIN_GLSL, type SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  return { spacing: q.gridSpacing, coreHalf: 270, growth: q.level === 'low' ? 1.08 : 1.06, extent: 7000 };
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex).
const GRAVEL = C(0xb59a74);
const GRAVEL_PALE = C(0xcab490);
const SCRUB = C(0x8c8458);
const ROCK = C(0x8a7662);
const ROCK_DARK = C(0x6a5a4c);
const MOUNTAIN = C(0x9a8676);
const ROAD = C(0xc4ab86);

/**
 * The ground: one adaptive grid from the gardens to the horizon. The
 * fragment shader paints the paths, the cultivated soil, the green banks and
 * the vine-row ridges from the ground map, and — as the gardens are ruined —
 * turns them, patch by patch, into pale, cracked, barren ground strewn with
 * dead leaves (18:40 "a smooth hillside"; see the information panel).
 */
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; detail: THREE.Texture; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality), terrainHeight);
    const geometry = this.buildGeometry(this.grid);
    const shared = opts.shared;
    const extra = {
      uDetail: { value: opts.detail },
      uGroundMap: { value: opts.groundMap },
      uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uRuin: shared.uRuin, uQuality: shared.uQuality, ...extra });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aBed;\nvarying vec2 vWorldXZ;\nvarying float vBed;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorldXZ = position.xz;\nvBed = aBed;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          ${RUIN_GLSL}
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          uniform float uRuin;
          uniform float uQuality;
          varying vec2 vWorldXZ;
          varying float vBed;
          float gRough;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          gRough = 0.95;
          {
            vec2 w = vWorldXZ;
            vec4 dA = texture2D(uDetail, w / 4.2);
            vec4 dB = texture2D(uDetail, w / 31.0);
            vec4 dC = texture2D(uDetail, w / 1.25);
            vec3 col = diffuseColor.rgb;
            col *= 0.82 + 0.3 * dA.r + 0.2 * (dB.g - 0.5);
            col = mix(col, col * 0.78, dA.b * 0.6);
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Patchy ruin: different parts of the gardens wither at different moments.
              float patchK = texture2D(uDetail, w / 57.0).g * 0.7 + dB.r * 0.3;
              float ruin = itemRuin(uRuin, patchK, 0.4);
              float soilMask = smoothstep(0.12, 0.45, gm.g);
              float greenMask = smoothstep(0.1, 0.8, gm.b);
              float ridge = gm.a;
              // Cultivated soil: dark, moist and covered with low green growth.
              vec3 soil = vec3(0.16, 0.105, 0.06) * (0.8 + 0.35 * dA.r + 0.2 * dC.r);
              soil *= 1.0 - 0.18 * ridge;
              float cover = smoothstep(0.35, 0.75, dB.g * 0.6 + dA.g * 0.5) * (1.0 - ridge * 0.7);
              vec3 sprout = vec3(0.07, 0.13, 0.03) * (0.75 + 0.5 * dC.g);
              soil = mix(soil, sprout, cover * 0.75);
              // Barren: pale, smooth, cracked clay with dead leaves (18:40, "ṣaʿīdan zalaqā").
              vec3 barren = vec3(0.42, 0.35, 0.26) * (0.88 + 0.18 * dA.r);
              barren = mix(barren, barren * 0.55, dA.a * 0.85);
              float litter = smoothstep(0.62, 0.8, dC.g + ridge * 0.25) * (1.0 - dA.a);
              barren = mix(barren, vec3(0.20, 0.12, 0.06) * (0.8 + 0.6 * dC.r), litter * 0.75);
              // The tillage: rows of grain seen from above (the tufts add the near detail).
              float fieldK = smoothstep(0.42, 0.5, gm.g) * (1.0 - smoothstep(0.62, 0.78, gm.g));
              vec3 grainCol = mix(vec3(0.19, 0.22, 0.07), vec3(0.36, 0.30, 0.11), smoothstep(0.3, 0.7, dB.g)) * (0.8 + 0.3 * dC.r);
              grainCol *= 1.0 - 0.25 * ridge;
              soil = mix(soil, grainCol, fieldK);
              vec3 cultivated = mix(soil, barren, ruin);
              col = mix(col, cultivated, soilMask);
              // Green, watered ground along the river and channels.
              vec3 grass = vec3(0.075, 0.15, 0.035) * (0.7 + 0.45 * dA.r + 0.25 * dC.g);
              vec3 straw = vec3(0.42, 0.34, 0.20) * (0.8 + 0.3 * dA.r);
              straw = mix(straw, straw * 0.6, dA.a * 0.6);
              col = mix(col, mix(grass, straw, ruin), greenMask);
              // Paths: compacted, paler earth.
              vec3 pathCol = vec3(0.45, 0.36, 0.25) * (0.86 + 0.24 * dA.r + 0.1 * dC.r);
              pathCol = mix(pathCol, pathCol * 1.08, ruin);
              col = mix(col, pathCol, smoothstep(0.15, 0.85, gm.r));
              gRough = mix(0.97, 0.9, greenMask * (1.0 - ruin));
            }
            // The river bed: dark wet mud and pebbles; pale cracked mud once the water is lost.
            if (vBed > 0.001) {
              float loss = smoothstep(0.3, 0.92, uRuin);
              vec3 wetBed = vec3(0.12, 0.10, 0.07) * (0.7 + 0.5 * dA.r) * (1.0 - 0.3 * dA.b);
              vec3 dryBed = vec3(0.47, 0.40, 0.31) * (0.85 + 0.25 * dA.r);
              dryBed = mix(dryBed, dryBed * 0.5, dA.a * 0.9);
              dryBed = mix(dryBed, vec3(0.36, 0.33, 0.30), dA.b * 0.8);
              col = mix(col, mix(wetBed, dryBed, loss), vBed);
            }
            diffuseColor.rgb = col;
          }`,
        )
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gRough;');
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
    // River bed mask (near the river only: the river runs north to south, so look up its x by z).
    const bed = new Float32Array(nx * nz);
    const riverX = new Map<number, number>();
    for (let i = 0; i < RIVER.pts.length - 1; i++) {
      const [ax, az] = RIVER.pts[i];
      const [bx, bz] = RIVER.pts[i + 1];
      for (let zz = Math.ceil(Math.min(az, bz)); zz <= Math.floor(Math.max(az, bz)); zz++) riverX.set(zz, ax + ((bx - ax) * (zz - az)) / (bz - az || 1));
    }
    for (let j = 0; j < nz; j++) {
      const rx = riverX.get(Math.round(g.zs[j]));
      if (rx === undefined) continue;
      for (let i = 0; i < nx; i++) {
        if (Math.abs(g.xs[i] - rx) > 20) continue;
        const hit = closestOnPolyline(RIVER, g.xs[i], g.zs[j]);
        if (hit.u < 1) continue;
        bed[j * nx + i] = 1 - smoothstep(riverHalfWidth(hit.u) * 0.7, riverHalfWidth(hit.u) + 2.2, hit.d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aBed', new THREE.BufferAttribute(bed, 1));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /** Macro ground colour (linear) from height, slope and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
    const r = Math.hypot(x - WALK_CENTER.x, z - WALK_CENTER.z);
    const n1 = fbm2(x / 140, z / 140, 3, 401);
    const n2 = fbm2(x / 37, z / 37, 2, 402);
    out.copy(GRAVEL).lerp(GRAVEL_PALE, clamp01((n1 - 0.45) * 2.2));
    // Patches of dry scrub on the plain.
    out.lerp(SCRUB, clamp01((n2 - 0.55) * 3) * 0.4 * smoothstep(260, 400, r));
    // Rock on steep slopes and high ground.
    const steep = smoothstep(0.93, 0.74, ny);
    const hill = Math.hypot(x - OVERLOOK.x, z - OVERLOOK.z) < OVERLOOK.radius * 1.2 ? 0.5 : 1;
    out.lerp(ROCK, clamp01(steep + smoothstep(25, 90, y) * 0.6 * hill));
    out.lerp(ROCK_DARK, clamp01((n1 - 0.55) * 3) * steep);
    out.lerp(MOUNTAIN, smoothstep(2200, 4200, r));
    // The south road beyond the painted ground map.
    if (z > GROUND_MAP.minZ + GROUND_MAP.size - 4 && r < 1400) {
      const road = PATHS.find((p) => p.id === 'south-road');
      if (road) {
        const d = closestOnPolyline(road, x, z).d;
        out.lerp(ROAD, (1 - smoothstep(1.2, 3.5, d)) * 0.75);
      }
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

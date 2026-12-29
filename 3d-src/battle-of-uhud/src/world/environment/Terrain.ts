import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2, valueNoise2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { DEPART_ROUTE, GROUND_MAP, HAMRA_ROAD, LOCATIONS, MARCH_ROUTE, closestOnPolyline, harraMask, hillHeight, uhudHeight } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  switch (q.level) {
    case 'low':
      return { spacing: 5, coreHalf: 620, growth: 1.07, extent: 7200 };
    case 'medium':
      return { spacing: 4, coreHalf: 620, growth: 1.05, extent: 7200 };
    default:
      return { spacing: 3.2, coreHalf: 620, growth: 1.04, extent: 7200 };
  }
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex). Colours are an artistic reconstruction.
const SAND = C(0xb49a74);
const SAND_PALE = C(0xcbb38c);
const GRAVEL = C(0x9a8064);
const SCRUB = C(0x878058);
const OASIS = C(0x7f6c50);
const GRANITE = C(0x8e4e3a);
const GRANITE_DARK = C(0x5e3024);
const GRANITE_PINK = C(0xae7258);
const TALUS = C(0xa98266);
const HILL_ROCK = C(0x8a6452);
const BASALT = C(0x37322e);
const BASALT_BROWN = C(0x4e4239);
const MOUNTAIN = C(0x8f7262);
const ROAD = C(0xbba27e);

/**
 * The ground: one adaptive grid from the battlefield to the horizon. Vertex
 * colours carry the large-scale colour (granite, basalt, sand); the fragment
 * shader adds detail, rock streaks and dykes, tracks, the sandy wadi bed and
 * trampled earth from the ground map.
 */
export class Terrain {
  readonly mesh: THREE.Mesh;
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; detail: THREE.Texture; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const geometry = this.buildGeometry(this.grid);
    const shared = opts.shared;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uDetail: { value: opts.detail },
        uGroundMap: { value: opts.groundMap },
        uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
        uDust: shared.uDust,
      });
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec2 aRock;
          varying vec2 vWorldXZ;
          varying float vWorldY;
          varying vec2 vRock;
          varying float vSlope;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vWorldXZ = position.xz;
          vWorldY = position.y;
          vRock = aRock;
          vSlope = 1.0 - normal.y;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          uniform float uDust;
          varying vec2 vWorldXZ;
          varying float vWorldY;
          varying vec2 vRock;
          varying float vSlope;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec2 w = vWorldXZ;
            vec4 dA = texture2D(uDetail, w / 4.0);
            vec4 dB = texture2D(uDetail, w / 31.0);
            vec4 dC = texture2D(uDetail, w / 1.2);
            vec3 col = diffuseColor.rgb;
            col *= 0.82 + 0.28 * dA.r + 0.2 * (dB.g - 0.5);
            col *= 1.0 - 0.16 * dA.b;
            // Granite faces: vertical streaks, joints and darker dykes on steep ground.
            float steep = smoothstep(0.12, 0.45, vSlope);
            if (vRock.x > 0.01) {
              vec4 dS = texture2D(uDetail, vec2(w.x / 9.0 + w.y / 23.0, vWorldY / 3.5));
              float dyke = smoothstep(0.93, 0.985, sin(w.x * 0.021 + w.y * 0.013 + vWorldY * 0.034 + dB.g * 2.5));
              vec3 g = col * (0.78 + 0.42 * dS.a) * (1.0 - 0.45 * dyke);
              g *= 1.0 - 0.18 * smoothstep(0.55, 0.85, dC.r) * steep;
              col = mix(col, g, vRock.x * (0.35 + 0.65 * steep));
            }
            // Basalt: dark, pitted, with lighter wind-blown sand in hollows.
            if (vRock.y > 0.01) {
              vec3 b = col * (0.7 + 0.5 * dC.r) * (1.0 - 0.3 * dA.b);
              b = mix(b, vec3(0.42, 0.34, 0.25), smoothstep(0.62, 0.8, dB.g) * 0.5);
              col = mix(col, b, vRock.y);
            }
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Sandy wadi bed with faint ripples.
              float rip = 0.92 + 0.08 * sin(dot(w, vec2(0.9, 0.35)) * 2.1 + dB.g * 6.0);
              vec3 sandCol = vec3(0.56, 0.45, 0.31) * (0.9 + 0.2 * dA.r) * rip;
              col = mix(col, sandCol, smoothstep(0.1, 0.8, gm.g) * (1.0 - vRock.x));
              // Trampled earth.
              vec3 trod = col * vec3(0.92, 0.88, 0.84) * (0.9 + 0.15 * dC.r);
              col = mix(col, trod, gm.b * 0.8);
              // Tracks: compacted, paler, with ruts.
              float rut = 1.0 - 0.12 * smoothstep(0.3, 0.7, dC.g);
              vec3 track = vec3(0.5, 0.41, 0.3) * (0.88 + 0.22 * dA.r) * rut;
              col = mix(col, track, smoothstep(0.08, 0.7, gm.r) * 0.85);
            }
            // A pale coat of dust when it hangs over the plain.
            col = mix(col, vec3(0.5, 0.42, 0.32), uDust * 0.12);
            diffuseColor.rgb = col;
          }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
          roughnessFactor = mix(roughnessFactor, 0.82, vRock.x * smoothstep(0.2, 0.6, vSlope));`,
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
    const rock = new Float32Array(nx * nz * 2);
    const at = (i: number, j: number) => g.h[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    const c = new THREE.Color();
    const kinds = { granite: 0, basalt: 0 };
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
        this.groundColor(x, z, y, 1 / l, c, kinds);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
        rock[k * 2] = kinds.granite;
        rock[k * 2 + 1] = kinds.basalt;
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
    geo.setAttribute('aRock', new THREE.BufferAttribute(rock, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /** Macro ground colour (linear) from region, height, slope and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color, kinds: { granite: number; basalt: number }): void {
    const n1 = fbm2(x / 150, z / 150, 3, 401);
    const n2 = fbm2(x / 41, z / 41, 2, 402);
    out.copy(SAND).lerp(SAND_PALE, clamp01((n1 - 0.45) * 2.2));
    out.lerp(GRAVEL, clamp01((n2 - 0.5) * 2.5) * 0.5);
    out.lerp(SCRUB, clamp01((n2 - 0.6) * 3) * 0.4);
    // Irrigated ground of the oasis.
    const dm = Math.hypot(x - LOCATIONS.medina.x, z - LOCATIONS.medina.z);
    out.lerp(OASIS, (1 - smoothstep(500, 1000, dm)) * 0.6 * (0.6 + 0.4 * n1));
    const steep = smoothstep(0.93, 0.7, ny);
    // Mount Uhud: red granite, darker in gullies, paler talus at the foot.
    const u = y > 4 ? uhudHeight(x, z) : 0;
    const granite = clamp01(u / 14);
    kinds.granite = 0;
    kinds.basalt = 0;
    if (granite > 0) {
      const tone = valueNoise2(x / 70, z / 70, 403);
      const rock = GRANITE.clone().lerp(GRANITE_PINK, clamp01((tone - 0.45) * 2.4)).lerp(GRANITE_DARK, clamp01(steep * 0.5 + (n2 - 0.55) * 1.5));
      const talus = TALUS.clone().lerp(GRANITE, 0.25 + 0.3 * n2);
      const onFace = clamp01(steep * 1.4 + smoothstep(30, 90, u));
      out.lerp(talus, granite * (1 - onFace)).lerp(rock, granite * onFace);
      kinds.granite = granite;
    }
    const hill = hillHeight(x, z);
    if (hill > 0.4) {
      const k = clamp01((hill - 0.4) / 3);
      out.lerp(HILL_ROCK.clone().lerp(GRANITE_DARK, steep * 0.4 + n2 * 0.25), k * (0.75 + 0.25 * steep));
      kinds.granite = Math.max(kinds.granite, k * 0.9);
    }
    const harra = harraMask(x, z);
    if (harra > 0) {
      out.lerp(BASALT.clone().lerp(BASALT_BROWN, n1), harra * 0.9);
      kinds.basalt = harra;
    }
    const r = Math.hypot(x, z - 1300);
    out.lerp(MOUNTAIN, smoothstep(4200, 6200, r) * 0.85);
    // Roads beyond the painted ground map.
    if (z > GROUND_MAP.minZ + GROUND_MAP.size - 40 || x < GROUND_MAP.minX + 40) {
      const d = Math.min(closestOnPolyline(MARCH_ROUTE, x, z).d, closestOnPolyline(HAMRA_ROAD, x, z).d, closestOnPolyline(DEPART_ROUTE, x, z).d);
      out.lerp(ROAD, (1 - smoothstep(3, 9, d)) * 0.7);
    }
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

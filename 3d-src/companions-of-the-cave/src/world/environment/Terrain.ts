import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { GLSL_CAVE_SDF } from '../cave/caveShape';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { CITY, WALK_BOUNDS } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { FIELD_YEAR0, FIELD_YEAR_SPAN, GROUND_MAP, PATH_MAP } from '../textures';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  return {
    x: { fineMin: -48, fineMax: 48, fine: q.terrainFine, uniMin: WALK_BOUNDS.minX + 260, uniMax: WALK_BOUNDS.maxX - 260, uniform: q.terrainUniform, extent: 9000 },
    z: { fineMin: -40, fineMax: 48, fine: q.terrainFine, uniMin: WALK_BOUNDS.minZ - 40, uniMax: 260, uniform: q.terrainUniform, extent: 9000 },
  };
}

const C = (hex: number) => new THREE.Color(hex);
const SOIL = C(0x9c8466);
const SOIL_DARK = C(0x7a6650);
const LIMESTONE = C(0xb0a28c);
const ROCK_GREY = C(0x8f8579);
const MOUNTAIN = C(0x8c8478);

export interface TerrainOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  detail: THREE.Texture;
  pathMap: THREE.Texture;
  groundMap: THREE.Texture;
}

/**
 * The ground from the cave terrace to the horizon. The fragment shader paints
 * seasonal grass (green in the wet season, golden in the dry), rock with
 * bedding on steep slopes, snow on the high ground in winter, the worn
 * mountain path, the city's streets and the fields (which appear in the year
 * they were first worked). The cave's open space is cut out of it exactly,
 * with the same distance field that builds the cave.
 */
/** Cells per terrain tile (tiles are frustum-culled for the camera and the shadow map). */
const TILE = 72;

export class Terrain {
  readonly mesh: THREE.Group;
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];

  constructor(opts: TerrainOptions) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const shared = opts.shared;
    const extra = {
      uDetail: { value: opts.detail },
      uPathMap: { value: opts.pathMap },
      uPathBounds: { value: new THREE.Vector4(PATH_MAP.minX, PATH_MAP.minZ, PATH_MAP.sizeX, PATH_MAP.sizeZ) },
      uGroundMap: { value: opts.groundMap },
      uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
      uFieldYears: { value: new THREE.Vector2(FIELD_YEAR0, FIELD_YEAR_SPAN) },
      uCity: { value: new THREE.Vector2(CITY.x, CITY.z) },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: THREE.DoubleSide });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uCaveOrigin: shared.uCaveOrigin,
        uYear: shared.uYear,
        uGreen: shared.uGreen,
        uSnow: shared.uSnow,
        uAutumn: shared.uAutumn,
        uQuality: shared.uQuality,
        ...extra,
      });
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec2 aSurf;
          varying vec3 vWorldPos;
          varying vec2 vSurf;
          varying vec3 vWorldNormal;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
          vSurf = aSurf;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          ${GLSL_CAVE_SDF}
          uniform float uYear;
          uniform float uGreen;
          uniform float uSnow;
          uniform float uAutumn;
          uniform float uQuality;
          uniform sampler2D uDetail;
          uniform sampler2D uPathMap;
          uniform vec4 uPathBounds;
          uniform sampler2D uGroundMap;
          uniform vec3 uGroundBounds;
          uniform vec2 uFieldYears;
          uniform vec2 uCity;
          varying vec3 vWorldPos;
          varying vec2 vSurf;
          varying vec3 vWorldNormal;`,
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          // The mouth of the cave: no ground where the cave's open space is.
          if (insideCaveVolume(vWorldPos, 0.22)) discard;`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          {
            vec3 w = vWorldPos;
            float steep = smoothstep(0.85, 0.5, clamp(normalize(vWorldNormal).y, 0.0, 1.0));
            float near = 1.0 - smoothstep(60.0, 260.0, length(vViewPosition));
            if (steep * near > 0.01) {
              vec3 q = w - uCaveOrigin;
              float hb = caveNoise(vec3(q.x * 0.45, q.y * 1.1, q.z * 0.45)) * 0.9 + caveNoise(q * 1.3 + 7.0) * 0.28
                + sin(q.y * 1.7 + caveNoise(q * 0.21) * 5.0) * 0.18;
              hb *= steep * near * 0.3;
              vec3 vSigmaX = dFdx(-vViewPosition);
              vec3 vSigmaY = dFdy(-vViewPosition);
              vec3 R1 = cross(vSigmaY, normal);
              vec3 R2 = cross(normal, vSigmaX);
              float fDet = dot(vSigmaX, R1);
              vec3 vGrad = sign(fDet) * (dFdx(hb) * R1 + dFdy(hb) * R2);
              normal = normalize(abs(fDet) * normal - vGrad);
            }
          }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec3 w = vWorldPos;
            vec3 N = normalize(vWorldNormal);
            float flatness = clamp(N.y, 0.0, 1.0);
            vec4 dA = texture2D(uDetail, w.xz / 4.2);
            vec4 dB = texture2D(uDetail, w.xz / 37.0);
            vec4 dC = texture2D(uDetail, w.xz / 1.2);
            vec3 col = diffuseColor.rgb;
            col *= 0.82 + 0.3 * dA.r + 0.2 * (dB.g - 0.5);
            // Seasonal grass and low growth on gentle ground.
            float grass = vSurf.x * smoothstep(0.62, 0.86, flatness);
            vec3 green = vec3(0.115, 0.17, 0.05);
            vec3 dry = vec3(0.42, 0.33, 0.16);
            vec3 brown = vec3(0.24, 0.19, 0.11);
            vec3 grassCol = mix(dry, green, smoothstep(0.25, 0.85, uGreen));
            grassCol = mix(grassCol, brown, uAutumn * 0.35);
            grassCol *= 0.7 + 0.45 * dA.g + 0.25 * dC.r;
            col = mix(col, grassCol, grass * (0.55 + 0.45 * smoothstep(0.35, 0.6, dB.g)));
            // Rock: pale limestone with bedding planes on steep faces (fading with distance).
            float rock = max(vSurf.y, smoothstep(0.78, 0.55, flatness));
            float viewDist = length(vViewPosition);
            if (rock > 0.01) {
              vec4 dR = texture2D(uDetail, vec2(w.x + w.z, w.y) / 3.3);
              vec4 dR2 = texture2D(uDetail, vec2(w.x - w.z, w.y * 1.6) / 11.0);
              float near = 1.0 - smoothstep(120.0, 700.0, viewDist);
              float bed = 0.5 + 0.5 * sin(w.y * 1.7 + dR2.g * 6.0 + dB.g * 3.0);
              vec3 rockCol = mix(vec3(0.33, 0.3, 0.27), vec3(0.5, 0.47, 0.42), mix(0.5, bed * 0.55 + dR.r * 0.45, near));
              rockCol *= 0.86 + 0.24 * dC.g;
              rockCol = mix(rockCol, rockCol * 0.62, dR.a * 0.25 * near);
              rockCol = mix(rockCol, vec3(0.3, 0.27, 0.22), smoothstep(0.55, 0.8, dR2.b) * 0.35);
              col = mix(col, rockCol, clamp(rock, 0.0, 1.0));
            }
            // The mountain path and the terrace.
            vec2 pUV = (w.xz - uPathBounds.xy) / uPathBounds.zw;
            if (pUV.x > 0.0 && pUV.y > 0.0 && pUV.x < 1.0 && pUV.y < 1.0) {
              vec4 pm = texture2D(uPathMap, pUV);
              vec3 pathCol = vec3(0.4, 0.33, 0.25) * (0.82 + 0.3 * dA.r + 0.15 * dC.b);
              col = mix(col, pathCol, smoothstep(0.1, 0.8, pm.r) * 0.85);
              col = mix(col, vec3(0.42, 0.36, 0.28) * (0.85 + 0.3 * dA.r), pm.g * 0.55);
            }
            // The city's streets and the fields around it.
            vec2 gUV = (w.xz - uGroundBounds.xy) / uGroundBounds.z;
            if (gUV.x > 0.0 && gUV.y > 0.0 && gUV.x < 1.0 && gUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gUV);
              vec3 streetCol = vec3(0.36, 0.31, 0.24) * (0.85 + 0.25 * dA.r + 0.12 * dC.r);
              // Streets of the later quarters appear when those quarters are built (see layout.cityBuildings).
              float cr = length(w.xz - uCity);
              float streetBorn = cr < 118.0 ? -999.0 : 30.0 + (cr - 112.0) / 86.0 * 150.0;
              col = mix(col, streetCol, smoothstep(0.1, 0.7, gm.r) * 0.75 * smoothstep(streetBorn - 5.0, streetBorn + 10.0, uYear));
              float fieldYear = uFieldYears.x + gm.b * uFieldYears.y;
              float field = smoothstep(0.2, 0.5, gm.g) * smoothstep(fieldYear, fieldYear + 4.0, uYear);
              if (field > 0.0) {
                float furrow = smoothstep(0.62, 0.95, gm.g);
                vec3 young = vec3(0.12, 0.19, 0.05);
                vec3 ripe = vec3(0.52, 0.4, 0.15);
                vec3 plough = vec3(0.26, 0.18, 0.11);
                // The crop follows the seasons: sown in autumn, green in winter and spring, ripe in early summer.
                vec3 cropCol = mix(ripe, young, smoothstep(0.35, 0.75, uGreen));
                cropCol = mix(cropCol, plough, smoothstep(0.6, 0.95, gm.a) * 0.7);
                cropCol *= (0.72 + 0.4 * furrow) * (0.8 + 0.35 * dC.r + 0.2 * dA.g);
                col = mix(col, cropCol, field);
              }
            }
            // Snow on the high ground in winter.
            float snowLine = mix(2600.0, 330.0, uSnow);
            float snow = smoothstep(snowLine - 40.0, snowLine + 60.0, w.y + (dB.g - 0.5) * 80.0) * smoothstep(0.45, 0.8, flatness);
            col = mix(col, vec3(0.86, 0.88, 0.92) * (0.9 + 0.1 * dA.r), snow * smoothstep(0.02, 0.2, uSnow));
            diffuseColor.rgb = col;
          }`,
        );
    };
    this.material = addRelief(mat, { kind: 'ground', level: opts.quality.level });
    this.mesh = new THREE.Group();
    this.mesh.name = 'Terrain';
    const g = this.grid;
    for (let j0 = 0; j0 < g.zs.length - 1; j0 += TILE) {
      for (let i0 = 0; i0 < g.xs.length - 1; i0 += TILE) {
        const geo = this.buildGeometry(g, i0, j0, Math.min(g.xs.length - 1, i0 + TILE), Math.min(g.zs.length - 1, j0 + TILE));
        this.geometries.push(geo);
        const tile = new THREE.Mesh(geo, mat);
        tile.name = 'TerrainTile';
        tile.receiveShadow = true;
        tile.castShadow = opts.quality.level !== 'low';
        tile.matrixAutoUpdate = false;
        this.mesh.add(tile);
      }
    }
  }

  /** One tile: grid cells [i0, i1) × [j0, j1) (vertices i0..i1, j0..j1). */
  private buildGeometry(g: HeightGrid, i0: number, j0: number, i1: number, j1: number): THREE.BufferGeometry {
    const gnx = g.xs.length;
    const gnz = g.zs.length;
    const nx = i1 - i0 + 1;
    const nz = j1 - j0 + 1;
    const pos = new Float32Array(nx * nz * 3);
    const nor = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
    const surf = new Float32Array(nx * nz * 2);
    const at = (i: number, j: number) => g.h[Math.min(gnz - 1, Math.max(0, j)) * gnx + Math.min(gnx - 1, Math.max(0, i))];
    const c = new THREE.Color();
    for (let jj = 0; jj < nz; jj++) {
      for (let ii = 0; ii < nx; ii++) {
        const k = jj * nx + ii;
        const i = i0 + ii;
        const j = j0 + jj;
        const x = g.xs[i];
        const z = g.zs[j];
        const y = g.h[j * gnx + i];
        pos[k * 3] = x;
        pos[k * 3 + 1] = y;
        pos[k * 3 + 2] = z;
        const il = Math.max(0, i - 1);
        const ir = Math.min(gnx - 1, i + 1);
        const jd = Math.max(0, j - 1);
        const ju = Math.min(gnz - 1, j + 1);
        const dx = (at(ir, j) - at(il, j)) / (g.xs[ir] - g.xs[il]);
        const dz = (at(i, ju) - at(i, jd)) / (g.zs[ju] - g.zs[jd]);
        const l = Math.hypot(dx, 1, dz);
        nor[k * 3] = -dx / l;
        nor[k * 3 + 1] = 1 / l;
        nor[k * 3 + 2] = -dz / l;
        const ny = 1 / l;
        this.groundColor(x, z, y, ny, c);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
        const [gw, rw] = this.surfaceWeights(x, z, y, ny);
        surf[k * 2] = gw;
        surf[k * 2 + 1] = rw;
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
    geo.setAttribute('aSurf', new THREE.BufferAttribute(surf, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  /** Grass and rock weights from height, slope and noise. */
  private surfaceWeights(x: number, z: number, y: number, ny: number): [number, number] {
    const n = fbm2(x / 60 + 3, z / 60 + 1, 3, 501);
    const city = 1 - smoothstep(CITY.radius - 20, CITY.radius + 10, Math.hypot(x - CITY.x, z - CITY.z));
    const grass = clamp01((n - 0.3) * 2.2) * (1 - smoothstep(380, 620, y)) * (1 - city);
    const rock = clamp01(smoothstep(0.86, 0.66, ny) + smoothstep(420, 700, y) * 0.7 + clamp01((0.36 - n) * 3) * 0.35 * smoothstep(150, 300, y));
    return [grass, rock];
  }

  /** Macro ground colour (linear) from height, slope and noise. */
  private groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
    const r = Math.hypot(x, z);
    const n1 = fbm2(x / 140, z / 140, 3, 401);
    const n2 = fbm2(x / 37, z / 37, 2, 402);
    out.copy(SOIL).lerp(SOIL_DARK, clamp01((n2 - 0.5) * 2.4) * 0.5);
    out.lerp(LIMESTONE, clamp01((n1 - 0.45) * 2.2) * smoothstep(80, 220, y) * 0.6);
    out.lerp(ROCK_GREY, smoothstep(0.9, 0.7, ny) * 0.6);
    out.lerp(MOUNTAIN, smoothstep(2600, 5200, r));
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

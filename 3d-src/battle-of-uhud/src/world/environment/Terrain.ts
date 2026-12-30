import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2, valueNoise2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { CELLS, type HeightGrid, type Square, buildHeightGrid, gridSpecFor, heightAt } from '../heightGrid';
import { GROUND_MAP, ORIGIN, harraMask, hillHeight, rockHeight } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { coverPixels } from '../yathrib/land';
import { addRelief } from '../../gfx/relief';

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex). Colours are an artistic reconstruction.
const SAND = C(0xb49a74);
const SAND_PALE = C(0xcbb38c);
const GRAVEL = C(0x9a8064);
const SCRUB = C(0x878058);
const GRANITE = C(0x8e4e3a);
const GRANITE_DARK = C(0x5e3024);
const GRANITE_PINK = C(0xae7258);
const TALUS = C(0xa98266);
const HILL_ROCK = C(0x8a6452);
const BASALT = C(0x37322e);
const BASALT_BROWN = C(0x4e4239);
const MOUNTAIN = C(0x8f7262);

/**
 * The ground: squares that grow coarser from the battlefield to the horizon. Vertex
 * colours carry the large-scale colour (granite, basalt, sand); the fragment
 * shader adds detail, rock streaks and dykes; the roads, the sandy beds of the valleys and
 * the soil of the gardens from the map of Medina (coverPixels in yathrib/land.ts); the tracks
 * of the event and trampled earth from the ground map.
 */
export class Terrain {
  readonly object = new THREE.Group();
  readonly grid: HeightGrid;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly cover: THREE.DataTexture;

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; detail: THREE.Texture; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const { data, nx, nz, x0, z0, cell } = coverPixels();
    this.cover = new THREE.DataTexture(data, nx, nz);
    this.cover.magFilter = THREE.LinearFilter;
    this.cover.minFilter = THREE.LinearMipmapLinearFilter;
    this.cover.generateMipmaps = true;
    this.cover.needsUpdate = true;
    const coverBox = new THREE.Vector4(x0 - ORIGIN[0], z0 - ORIGIN[1], 1 / (nx * cell), 1 / (nz * cell));
    const shared = opts.shared;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uDetail: { value: opts.detail },
        uGroundMap: { value: opts.groundMap },
        uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
        uCover: { value: this.cover },
        uCoverBox: { value: coverBox },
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
          uniform sampler2D uCover;
          uniform vec4 uCoverBox;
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
            float rut = 1.0 - 0.12 * smoothstep(0.3, 0.7, dC.g);
            vec3 track = vec3(0.5, 0.41, 0.3) * (0.88 + 0.22 * dA.r) * rut;
            vec2 cvUV = (w - uCoverBox.xy) * uCoverBox.zw;
            if (cvUV.x > 0.0 && cvUV.y > 0.0 && cvUV.x < 1.0 && cvUV.y < 1.0) {
              vec4 cv = texture2D(uCover, cvUV);
              float ragged = 2.4 * (dB.r - 0.5) + 1.2 * (dA.g - 0.5);
              // The dark, watered soil of the gardens.
              vec3 soil = vec3(0.215, 0.152, 0.082) * (0.8 + 0.4 * dA.r);
              col = mix(col, soil, 0.8 * smoothstep(0.1, 0.9, cv.g + 0.1 * ragged));
              // The sandy bed of a valley, with faint ripples.
              float rip = 0.92 + 0.08 * sin(dot(w, vec2(0.9, 0.35)) * 2.1 + dB.g * 6.0);
              vec3 sandCol = vec3(0.56, 0.45, 0.31) * (0.9 + 0.2 * dA.r) * rip;
              col = mix(col, sandCol, 0.9 * (1.0 - smoothstep(-3.0, 6.0, cv.b * 31.9 - 8.0 + 2.0 * ragged)) * (1.0 - vRock.x));
              // The roads and lanes: compacted, paler, with ruts.
              col = mix(col, track, 0.85 * (1.0 - smoothstep(0.0, 3.2, cv.r * 31.9 - 8.0 + ragged)));
            }
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.z;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Trampled earth.
              vec3 trod = col * vec3(0.92, 0.88, 0.84) * (0.9 + 0.15 * dC.r);
              col = mix(col, trod, gm.b * 0.8);
              // The tracks of the event.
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
    this.object.name = 'Terrain';
    for (const s of this.grid.squares) {
      const g = this.buildSquare(s);
      this.geometries.push(g);
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      this.object.add(m);
    }
  }

  private buildSquare(s: Square): THREE.BufferGeometry {
    const n = CELLS + 1;
    const total = n * n + 4 * n;
    const pos = new Float32Array(total * 3);
    const nor = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);
    const rock = new Float32Array(total * 2);
    const c = new THREE.Color();
    const kinds = { granite: 0, basalt: 0 };
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const x = s.x0 + i * s.cell;
        const z = s.z0 + j * s.cell;
        const y = heightAt(s, i, j);
        const dx = (heightAt(s, i + 1, j) - heightAt(s, i - 1, j)) / (2 * s.cell);
        const dz = (heightAt(s, i, j + 1) - heightAt(s, i, j - 1)) / (2 * s.cell);
        const l = Math.hypot(dx, 1, dz);
        pos.set([x, y, z], k * 3);
        nor.set([-dx / l, 1 / l, -dz / l], k * 3);
        this.groundColor(x, z, 1 / l, c, kinds);
        col.set([c.r, c.g, c.b], k * 3);
        rock[k * 2] = kinds.granite;
        rock[k * 2 + 1] = kinds.basalt;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < CELLS; j++) {
      for (let i = 0; i < CELLS; i++) {
        const a = j * n + i;
        // Triangles (a, c, b) and (b, c, d) — must match sampleGrid().
        idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    }
    // A short skirt around every square: between squares of different size light would shine through as fine dots.
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < n; i++) {
        const top = side === 0 ? i : side === 1 ? CELLS * n + i : side === 2 ? i * n : i * n + CELLS;
        const low = n * n + side * n + i;
        for (const a of [pos, nor, col]) a.copyWithin(low * 3, top * 3, top * 3 + 3);
        rock.copyWithin(low * 2, top * 2, top * 2 + 2);
        pos[low * 3 + 1] -= 0.4 + s.cell * 0.04;
        if (i === 0) continue;
        const before = side < 2 ? top - 1 : top - n;
        if (side === 0 || side === 3) idx.push(before, top, low - 1, top, low, low - 1);
        else idx.push(top, before, low - 1, low, top, low - 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aRock', new THREE.BufferAttribute(rock, 2));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }

  /** Macro ground colour (linear) from region, height, slope and noise. */
  private groundColor(x: number, z: number, ny: number, out: THREE.Color, kinds: { granite: number; basalt: number }): void {
    const n1 = fbm2(x / 150, z / 150, 3, 401);
    const n2 = fbm2(x / 41, z / 41, 2, 402);
    out.copy(SAND).lerp(SAND_PALE, clamp01((n1 - 0.45) * 2.2));
    out.lerp(GRAVEL, clamp01((n2 - 0.5) * 2.5) * 0.5);
    out.lerp(SCRUB, clamp01((n2 - 0.6) * 3) * 0.4);
    const steep = smoothstep(0.93, 0.7, ny);
    // Uhud: red granite, darker in gullies, paler talus at the foot. The hills south of the plain are darker.
    const u = rockHeight(x, z);
    const granite = clamp01(u / 14);
    kinds.granite = 0;
    kinds.basalt = 0;
    if (granite > 0) {
      const tone = valueNoise2(x / 70, z / 70, 403);
      const dark = smoothstep(300, 1500, z) * 0.6;
      const rock = GRANITE.clone().lerp(GRANITE_PINK, clamp01((tone - 0.45) * 2.4)).lerp(GRANITE_DARK, clamp01(steep * 0.5 + (n2 - 0.55) * 1.5));
      rock.lerp(BASALT_BROWN, dark);
      const talus = TALUS.clone().lerp(GRANITE, 0.25 + 0.3 * n2).lerp(BASALT_BROWN, dark * 0.6);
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
    const harra = harraMask(x, z) * (1 - granite);
    if (harra > 0) {
      out.lerp(BASALT.clone().lerp(BASALT_BROWN, n1), harra * 0.9);
      kinds.basalt = harra;
    }
    // The far ranges, in haze.
    out.lerp(MOUNTAIN, smoothstep(5200, 8200, Math.hypot(x, z - 1300)) * 0.7 * granite);
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.cover.dispose();
    this.object.removeFromParent();
  }
}

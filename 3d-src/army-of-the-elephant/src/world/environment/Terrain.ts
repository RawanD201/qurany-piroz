import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { openness } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { GROUND_MAP } from '../textures';
import { addRelief } from '../../gfx/relief';

export function gridSpecFor(q: QualityProfile): GridSpec {
  const fine = q.level === 'low' ? 7.5 : q.level === 'medium' ? 5 : 3.6;
  const medium = q.level === 'low' ? 19 : q.level === 'medium' ? 12.5 : 8.5;
  const growth = q.level === 'low' ? 1.09 : q.level === 'medium' ? 1.07 : 1.05;
  return {
    x: { core: [-380, 380], fine, mediumMin: -700, mediumMax: 3050, medium, growth, extent: 8000 },
    z: { core: [-360, 360], fine, mediumMin: -900, mediumMax: 640, medium, growth, extent: 8000 },
  };
}

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex): pale wadi sand, darker gravel, granite mountains.
const SAND = C(0xd2b48a);
const SAND_PALE = C(0xe0c9a2);
const SAND_RED = C(0xc39a6c);
const FOOT = C(0xa58466);
const ROCK = C(0x645a54);
const ROCK_DARK = C(0x3e3936);
const ROCK_RED = C(0x6e5040);
const MOUNTAIN_FAR = C(0x7e746e);

/**
 * The ground: one adaptive grid from the sanctuary to the horizon. The
 * fragment shader paints lanes, the army's road, packed ground and gravel
 * from the ground map, and adds detail noise.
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
      uGroundBounds: { value: new THREE.Vector4(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.sizeX, GROUND_MAP.sizeZ) },
    };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    mat.name = 'Terrain';
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, extra);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vWorldXZ;\nvarying float vSlope;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWorldXZ = position.xz;\nvSlope = 1.0 - normal.y;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform sampler2D uDetail;
          uniform sampler2D uGroundMap;
          uniform vec4 uGroundBounds;
          varying vec2 vWorldXZ;
          varying float vSlope;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          {
            vec2 w = vWorldXZ;
            vec4 dA = texture2D(uDetail, w / 4.5);
            vec4 dB = texture2D(uDetail, w / 37.0);
            vec4 dC = texture2D(uDetail, w / 1.4);
            vec3 col = diffuseColor.rgb;
            // Sand ripples and grain on the flats; fractured rock on the slopes.
            float flatK = 1.0 - smoothstep(0.08, 0.3, vSlope);
            col *= 0.84 + 0.26 * dA.r + 0.2 * (dB.g - 0.5);
            col *= 1.0 - 0.22 * dA.b * (0.4 + 0.6 * flatK);
            // Broken rock faces: blotchy light and dark patches at several scales.
            float rock = dB.g * 0.6 + dA.g * 0.4;
            col *= mix(1.0, 0.7 + 0.55 * rock - 0.25 * dC.b, 1.0 - flatK);
            vec2 gmUV = (w - uGroundBounds.xy) / uGroundBounds.zw;
            if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
              vec4 gm = texture2D(uGroundMap, gmUV);
              // Packed, trodden earth on lanes and the army's road.
              vec3 lane = vec3(0.45, 0.34, 0.23) * (0.86 + 0.22 * dA.r + 0.12 * dC.r);
              col = mix(col, lane, smoothstep(0.05, 0.8, gm.r) * 0.75 * flatK);
              // Fine pale sand, swept and packed, around the House and in yards.
              vec3 packed = vec3(0.66, 0.55, 0.40) * (0.9 + 0.14 * dC.r + 0.08 * dB.g);
              col = mix(col, packed, smoothstep(0.1, 0.9, gm.g) * 0.85);
              // Gravel channels: darker, pebbly.
              vec3 gravel = vec3(0.34, 0.29, 0.25) * (0.7 + 0.6 * dC.b + 0.3 * dA.r);
              col = mix(col, gravel, smoothstep(0.15, 0.85, gm.b) * 0.7 * flatK);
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
        this.groundColor(x, z, 1 / l, c);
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

  /** Macro ground colour (linear) from openness, slope and noise. */
  private groundColor(x: number, z: number, ny: number, out: THREE.Color): void {
    const r = Math.hypot(x, z);
    const n1 = fbm2(x / 160, z / 160, 3, 401);
    const n2 = fbm2(x / 41, z / 41, 2, 402);
    const open = r < 6000 ? openness(x, z) : 0;
    out.copy(SAND).lerp(SAND_PALE, clamp01((n1 - 0.42) * 2.2));
    out.lerp(SAND_RED, clamp01((n2 - 0.55) * 3) * 0.45);
    // Foot slopes: coarser, darker debris.
    out.lerp(FOOT, (1 - smoothstep(0.55, 0.95, open)) * 0.8);
    // Rock where the ground is steep or mountainous: dark granite with reddish faces.
    const steep = smoothstep(0.9, 0.62, ny);
    const mountain = 1 - smoothstep(0.25, 0.7, open);
    out.lerp(ROCK, clamp01(steep * 0.9 + mountain * 0.8));
    out.lerp(ROCK_DARK, clamp01((n1 - 0.5) * 3) * clamp01(steep + mountain) * 0.85);
    out.lerp(ROCK_RED, clamp01((n2 - 0.6) * 3) * mountain * 0.5);
    // Distant ranges fade towards a hazy, lighter tone.
    out.lerp(MOUNTAIN_FAR, smoothstep(3000, 6500, Math.hypot(x - 1200, z + 200)) * 0.6);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.mesh.removeFromParent();
  }
}

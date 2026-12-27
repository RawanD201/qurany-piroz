import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import type { FrameContext, QualityProfile, WorldSystem } from '../../core/types';
import type { SharedUniforms } from '../sharedUniforms';
import { CAVE_BOUNDS, CAVE_ORIGIN, blobSmooth, caveSDF, vnoise3 } from './caveShape';
import { GLSL_CAVE_LIGHT, caveLitMaterial, sunVisibility } from './caveLighting';
import { surfaceNets } from './surfaceNets';

export interface CaveOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  /** World ground height (the terrain as drawn). */
  ground: (x: number, z: number) => number;
  /** Tileable rock grain. */
  detail: THREE.Texture;
}

/** Area (local x, z) and resolution of the height texture used to cut the shell at the ground surface. */
const CLIP = { minX: -8, minZ: -6, sizeX: 21, sizeZ: 32, res: 0.2 } as const;

const ROCK = new THREE.Color(0xa59a88);
const ROCK_WARM = new THREE.Color(0xb09a7c);
const ROCK_DARK = new THREE.Color(0x6e665c);
const FLOOR = new THREE.Color(0x9d8b74);
const FLOOR_DUST = new THREE.Color(0xb3a28a);

/**
 * The cave: a rock shell generated from the signed distance field, lit by the
 * cave lighting model, with a few dust motes that glint where sunlight slants
 * in. The shell is trimmed where it would stand outside the hill, so the
 * terrain (with the mouth cut out of it) and the cave meet at the cliff face.
 */
export class Cave implements WorldSystem {
  readonly object = new THREE.Group();
  readonly rock: THREE.Mesh;
  /** 0..1 how much of the passage floor is in direct sun (drives reflected light). */
  readonly uPatch: THREE.IUniform<number> = { value: 0 };
  private readonly motes: THREE.Points;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly clipMap: THREE.DataTexture;

  constructor(private readonly opts: CaveOptions) {
    this.object.name = 'Cave';
    this.object.position.set(CAVE_ORIGIN.x, CAVE_ORIGIN.y, CAVE_ORIGIN.z);
    const geo = this.buildRock(opts.quality.caveCell);
    this.geometries.push(geo);
    this.clipMap = this.buildClipMap();
    const mat = caveLitMaterial(opts.shared, this.uPatch, {
      name: 'CaveRock',
      vertexColors: true,
      color: 0xffffff,
      detail: opts.detail,
      clip: { map: this.clipMap, bounds: new THREE.Vector4(CLIP.minX, CLIP.minZ, CLIP.sizeX, CLIP.sizeZ) },
    });
    this.materials.push(mat);
    this.rock = new THREE.Mesh(geo, mat);
    this.rock.name = 'CaveRock';
    this.rock.frustumCulled = true;
    this.object.add(this.rock);
    this.motes = this.buildMotes(opts.quality.motes);
    this.object.add(this.motes);
  }

  private buildRock(cell: number): THREE.BufferGeometry {
    const b = CAVE_BOUNDS;
    const { positions, indices } = surfaceNets({
      sdf: caveSDF,
      coarse: (x, y, z) => Math.max(blobSmooth(x, y, z), -y - 0.05),
      coarseMargin: 0.95,
      min: [b.minX, b.minY, b.minZ],
      max: [b.maxX, b.maxY, b.maxZ],
      cell,
    });
    const n = positions.length / 3;
    // Normals from the field's gradient (pointing into the open space).
    const normals = new Float32Array(n * 3);
    const e = cell * 0.5;
    for (let i = 0; i < n; i++) {
      const x = positions[i * 3];
      const y = positions[i * 3 + 1];
      const z = positions[i * 3 + 2];
      const gx = caveSDF(x + e, y, z) - caveSDF(x - e, y, z);
      const gy = caveSDF(x, y + e, z) - caveSDF(x, y - e, z);
      const gz = caveSDF(x, y, z + e) - caveSDF(x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1;
      normals[i * 3] = -gx / l;
      normals[i * 3 + 1] = -gy / l;
      normals[i * 3 + 2] = -gz / l;
    }
    // Keep only the part of the shell that lies within the hill (the terrain covers the rest).
    const ox = CAVE_ORIGIN.x;
    const oy = CAVE_ORIGIN.y;
    const oz = CAVE_ORIGIN.z;
    const kept: number[] = [];
    for (let t = 0; t < indices.length; t += 3) {
      const a = indices[t];
      const bb = indices[t + 1];
      const c = indices[t + 2];
      const cx = (positions[a * 3] + positions[bb * 3] + positions[c * 3]) / 3;
      const cy = (positions[a * 3 + 1] + positions[bb * 3 + 1] + positions[c * 3 + 1]) / 3;
      const cz = (positions[a * 3 + 2] + positions[bb * 3 + 2] + positions[c * 3 + 2]) / 3;
      const ny = (normals[a * 3 + 1] + normals[bb * 3 + 1] + normals[c * 3 + 1]) / 3;
      // Generous here; the shader makes the exact cut at the ground surface.
      const ground = this.opts.ground(cx + ox, cz + oz) - oy;
      const floorLike = ny > 0.55;
      if (floorLike ? ground < cy - 0.6 : ground < cy - 1.2) continue;
      kept.push(a, bb, c);
    }
    // Compact the vertices that are used.
    const remap = new Int32Array(n).fill(-1);
    const outPos: number[] = [];
    const outNor: number[] = [];
    const outIdx: number[] = [];
    for (const v of kept) {
      if (remap[v] < 0) {
        remap[v] = outPos.length / 3;
        outPos.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
        outNor.push(normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2]);
      }
      outIdx.push(remap[v]);
    }
    const m = outPos.length / 3;
    const color = new Float32Array(m * 3);
    const ao = new Float32Array(m);
    const col = new THREE.Color();
    for (let i = 0; i < m; i++) {
      const x = outPos[i * 3];
      const y = outPos[i * 3 + 1];
      const z = outPos[i * 3 + 2];
      const nx = outNor[i * 3];
      const ny = outNor[i * 3 + 1];
      const nz = outNor[i * 3 + 2];
      // Ambient occlusion: how open the space is in front of the surface.
      let occ = 0;
      for (const k of [0.3, 0.75, 1.5]) {
        const d = -caveSDF(x + nx * k, y + ny * k, z + nz * k);
        occ += clamp01(d / k);
      }
      ao[i] = 0.25 + 0.75 * Math.pow(occ / 3, 1.3);
      // Colour: warm limestone with darker seams and bedding, dustier floor.
      const n1 = vnoise3(x * 0.7, y * 0.7, z * 0.7);
      const n2 = vnoise3(x * 2.3 + 4, y * 2.3, z * 2.3 + 1);
      const bed = 0.5 + 0.5 * Math.sin(y * 3.1 + n1 * 4);
      col.copy(ROCK).lerp(ROCK_WARM, clamp01(n1 * 1.4 - 0.2));
      col.lerp(ROCK_DARK, clamp01((n2 - 0.55) * 2.2) * 0.7 + (1 - bed) * 0.12);
      if (ny > 0.5) {
        col.lerp(FLOOR, smoothstep(0.5, 0.85, ny));
        col.lerp(FLOOR_DUST, clamp01((n1 - 0.45) * 2) * smoothstep(0.6, 0.9, ny) * 0.6);
      }
      // Soot-free, clean rock: slightly darker deep inside.
      col.multiplyScalar(0.92 + 0.08 * n2);
      color[i * 3] = col.r;
      color[i * 3 + 1] = col.g;
      color[i * 3 + 2] = col.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(outNor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
    geo.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
    geo.setIndex(outIdx);
    geo.computeBoundingSphere();
    return geo;
  }

  /** Local terrain heights around the cave (half-float), sampled by the shell's shader. */
  private buildClipMap(): THREE.DataTexture {
    const w = Math.round(CLIP.sizeX / CLIP.res) + 1;
    const h = Math.round(CLIP.sizeZ / CLIP.res) + 1;
    const data = new Uint16Array(w * h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = CLIP.minX + (i / (w - 1)) * CLIP.sizeX;
        const z = CLIP.minZ + (j / (h - 1)) * CLIP.sizeZ;
        data[j * w + i] = THREE.DataUtils.toHalfFloat(this.opts.ground(x + CAVE_ORIGIN.x, z + CAVE_ORIGIN.z) - CAVE_ORIGIN.y);
      }
    }
    const tex = new THREE.DataTexture(data, w, h, THREE.RedFormat, THREE.HalfFloatType);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }

  /** Dust motes in the passage; visible only where sunlight slants through them. */
  private buildMotes(count: number): THREE.Points {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    let s = 7;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    let i = 0;
    while (i < count) {
      const x = (rnd() - 0.5) * 3.6;
      const y = 0.2 + rnd() * 3;
      const z = -0.8 + rnd() * 9;
      if (caveSDF(x, y, z) > -0.15) continue;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      seed[i] = rnd();
      i++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    this.geometries.push(geo);
    const sh = this.opts.shared;
    const mat = new THREE.ShaderMaterial({
      name: 'CaveMotes',
      uniforms: {
        uSunDir: sh.uSunDir,
        uSunColor: sh.uSunColor,
        uMouthLight: sh.uMouthLight,
        uSkyColor: sh.uSkyColor,
        uCaveOrigin: sh.uCaveOrigin,
        uDayBlur: sh.uDayBlur,
        uSoftLight: sh.uSoftLight,
        uPatch: this.uPatch,
        uTime: sh.uTime,
        uScale: { value: 400 },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uScale;
        varying float vLit;
        ${GLSL_CAVE_LIGHT}
        void main() {
          vec3 p = position;
          float t = uTime * (0.05 + aSeed * 0.05);
          p += vec3(sin(t + aSeed * 40.0) * 0.25, sin(t * 0.7 + aSeed * 13.0) * 0.18, cos(t * 0.8 + aSeed * 21.0) * 0.25);
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vec3 L = normalize(uSunDir);
          vLit = caveSunVisibility(wp.xyz - uCaveOrigin, L) * (1.0 - uDayBlur) * smoothstep(0.0, 0.1, L.y) * length(uSunColor);
          vec4 mv = viewMatrix * wp;
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(uScale * 0.012 / -mv.z, 1.0, 6.0) * step(0.02, vLit);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vLit;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float a = (1.0 - smoothstep(0.1, 0.5, length(c))) * clamp(vLit, 0.0, 1.0) * 0.55;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vec3(1.0, 0.92, 0.78) * a, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.materials.push(mat);
    const pts = new THREE.Points(geo, mat);
    pts.name = 'CaveMotes';
    pts.frustumCulled = false;
    pts.renderOrder = 20;
    return pts;
  }

  setViewportScale(pixelsPerUnitAtOne: number): void {
    ((this.motes.material as THREE.ShaderMaterial).uniforms.uScale as THREE.IUniform<number>).value = pixelsPerUnitAtOne;
  }

  update(_ctx: FrameContext): void {
    // How much of the passage floor is sunlit: a few sample points, used for the reflected light.
    const L = this.opts.shared.uSunDir.value;
    const sunK = smoothstep(0.0, 0.12, L.y) * (1 - this.opts.shared.uDayBlur.value);
    let lit = 0;
    if (sunK > 0) {
      for (const z of [0.4, 1.2, 2.2, 3.4]) {
        for (const x of [-2.0, -1.0, 1.0, 2.0]) lit += sunVisibility(x, x * x > 2 ? 1.0 : 0.05, z, L.x, L.y, L.z);
      }
    }
    this.uPatch.value = clamp01((lit / 16) * 2.4) * sunK;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.clipMap.dispose();
    this.object.removeFromParent();
  }
}

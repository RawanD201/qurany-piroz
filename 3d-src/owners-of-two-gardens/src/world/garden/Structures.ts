import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Solid } from '../../controls/solid/solids';
import { createRng } from '../../core/noise';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { BRIDGE, CHANNELS, GARDENS, GATE_HALF, MAIN_CHANNEL_Z, WALL_HEIGHT, WALL_THICK, terrainHeight } from '../layout';
import { RUIN_GLSL, itemRuin, type SharedUniforms } from '../sharedUniforms';
import { WALL_TILE_METRES } from '../textures';
import { addRelief } from '../../gfx/relief';

/** Deck height of the footbridge (flat, a little above the higher bank). */
export function bridgeDeckY(): number {
  return Math.max(terrainHeight(BRIDGE.x - BRIDGE.halfLength, BRIDGE.z), terrainHeight(BRIDGE.x + BRIDGE.halfLength, BRIDGE.z)) + 0.28;
}

export interface WallBlock {
  x: number;
  z: number;
  /** Direction along the wall. */
  ax: number;
  az: number;
  len: number;
  r: number;
  /** Outward normal (the side it falls to). */
  ox: number;
  oz: number;
}

/** The garden walls as ~6 m blocks (gaps at the gateways). Pure: used by collision too. */
export function wallBlocks(): WallBlock[] {
  const rng = createRng(611);
  const out: WallBlock[] = [];
  const run = (x0: number, z0: number, x1: number, z1: number, ox: number, oz: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.5) return;
    const n = Math.max(1, Math.round(len / 6));
    const ax = (x1 - x0) / len;
    const az = (z1 - z0) / len;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n;
      out.push({ x: x0 + (x1 - x0) * a, z: z0 + (z1 - z0) * a, ax, az, len: len / n, r: rng(), ox, oz });
    }
  };
  for (const g of GARDENS) {
    const r = g.rect;
    run(r.x0, r.z0, r.x1, r.z0, 0, -1);
    run(r.x0, r.z1, r.x1, r.z1, 0, 1);
    const gateOut = g.inward < 0 ? 1 : -1;
    for (const x of [r.x0, r.x1]) {
      const ox = x === r.x0 ? -1 : 1;
      if (x === g.gateX) {
        run(x, r.z0, x, -GATE_HALF - 0.5, gateOut, 0);
        run(x, GATE_HALF + 0.5, x, r.z1, gateOut, 0);
      } else {
        run(x, r.z0, x, r.z1, ox, 0);
      }
    }
  }
  return out;
}

/** Gate pillars (two per garden). */
export function gatePillars(): Array<{ x: number; z: number }> {
  return GARDENS.flatMap((g) => [-1, 1].map((s) => ({ x: g.gateX, z: s * (GATE_HALF + 0.5) })));
}

/**
 * Built structures (all artistic reconstruction): low mud-brick walls with a
 * gateway into each garden, the footbridge on the causeway and wooden
 * sluices where the channels leave the river. In the ruin, stretches of wall
 * slump and lean.
 */
export class Structures {
  readonly object = new THREE.Group();
  /** Caps, bridge and sluices, and the walls once they give way. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid; wallMap: THREE.Texture; wallNormal: THREE.Texture }) {
    this.object.name = 'Structures';
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);

    // ------------------------------------------------------------ walls
    const blocks = wallBlocks();
    const wallParts: THREE.BufferGeometry[] = [];
    for (const b of blocks) {
      const gy = Math.min(ground(b.x - b.ax * b.len * 0.5, b.z - b.az * b.len * 0.5), ground(b.x + b.ax * b.len * 0.5, b.z + b.az * b.len * 0.5), ground(b.x, b.z));
      const body = new THREE.BoxGeometry(b.len + 0.02, WALL_HEIGHT + 0.4, WALL_THICK);
      body.translate(0, (WALL_HEIGHT + 0.4) / 2 - 0.4, 0);
      const cap = new THREE.CylinderGeometry(WALL_THICK * 0.55, WALL_THICK * 0.55, b.len + 0.02, 6, 1, false);
      cap.rotateZ(Math.PI / 2);
      cap.scale(1, 0.45, 1);
      cap.translate(0, WALL_HEIGHT, 0);
      const parts = [body, cap].map((g) => (g.index ? g.toNonIndexed() : g));
      const merged = mergeGeometries(parts, false) as THREE.BufferGeometry;
      for (const p of parts) p.dispose();
      body.dispose();
      cap.dispose();
      // World-space UVs so the brick pattern is continuous and unstretched.
      const yaw = Math.atan2(-b.az, b.ax);
      merged.rotateY(yaw);
      merged.translate(b.x, gy, b.z);
      const pos = merged.attributes.position;
      const nor = merged.attributes.normal;
      const uv = new Float32Array(pos.count * 2);
      const pivot = new Float32Array(pos.count * 3);
      const axis = new Float32Array(pos.count * 4);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const along = x * b.ax + z * b.az;
        const across = -x * b.az + z * b.ax;
        const top = Math.abs(nor.getY(i)) > 0.7;
        uv[i * 2] = along / WALL_TILE_METRES;
        uv[i * 2 + 1] = (top ? across : y - gy) / WALL_TILE_METRES;
        pivot[i * 3] = b.x + b.ox * WALL_THICK * 0.5;
        pivot[i * 3 + 1] = gy;
        pivot[i * 3 + 2] = b.z + b.oz * WALL_THICK * 0.5;
        axis[i * 4] = b.ax;
        axis[i * 4 + 1] = b.az;
        axis[i * 4 + 2] = b.r;
        // Sign that tips the top of the wall outwards: (axis × up) points along -az, ax.
        axis[i * 4 + 3] = b.ax * b.oz - b.az * b.ox >= 0 ? 1 : -1;
      }
      this.addWall(b, gy, yaw, opts.shared.uRuin);
      merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      merged.setAttribute('aPivot', new THREE.BufferAttribute(pivot, 3));
      merged.setAttribute('aAxis', new THREE.BufferAttribute(axis, 4));
      wallParts.push(merged);
    }
    // Gate pillars with a rounded cap.
    for (const p of gatePillars()) {
      const gy = ground(p.x, p.z);
      const body = new THREE.BoxGeometry(1.0, 2.9, 1.0).toNonIndexed();
      body.translate(p.x, gy + 1.05, p.z);
      const cap = new THREE.SphereGeometry(0.62, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
      cap.scale(1, 0.55, 1);
      cap.translate(p.x, gy + 2.5, p.z);
      this.solids.push({ kind: 'circle', x: p.x, z: p.z, r: 0.62, y0: gy + 2.4, y1: gy + 2.86 });
      for (const g of [body, cap]) {
        const pos = g.attributes.position;
        const nor = g.attributes.normal;
        const uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) {
          const horizontal = Math.abs(nor.getX(i)) > Math.abs(nor.getZ(i));
          uv[i * 2] = (horizontal ? pos.getZ(i) : pos.getX(i)) / WALL_TILE_METRES;
          uv[i * 2 + 1] = (pos.getY(i) - gy) / WALL_TILE_METRES;
        }
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        g.setAttribute('aPivot', new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
        // r = -1 marks pillars: they never fall.
        const ax = new Float32Array(pos.count * 4);
        for (let i = 0; i < pos.count; i++) ax.set([1, 0, -1, 1], i * 4);
        g.setAttribute('aAxis', new THREE.BufferAttribute(ax, 4));
        wallParts.push(g);
      }
    }
    const wallGeo = mergeGeometries(wallParts, false) as THREE.BufferGeometry;
    for (const p of wallParts) p.dispose();
    wallGeo.computeBoundingSphere();
    const wallMat = new THREE.MeshStandardMaterial({ map: opts.wallMap, normalMap: opts.wallNormal, roughness: 0.95, metalness: 0 });
    wallMat.normalScale.set(0.8, 0.8);
    wallMat.name = 'GardenWalls';
    const sh = opts.shared;
    const wallVertex = (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uRuin = sh.uRuin;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${RUIN_GLSL}\nuniform float uRuin;\nattribute vec3 aPivot;\nattribute vec4 aAxis;\nvarying float vSlump;`)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vSlump = 0.0;
          if (aAxis.z >= 0.0) {
            // About a third of the wall slumps outwards and sinks; the rest only cracks and leans a little.
            float k = itemRuin(uRuin, aAxis.z, 0.5);
            float falls = step(0.62, aAxis.z);
            float ang = k * (falls * (0.5 + aAxis.z * 0.6) + 0.04) * aAxis.w;
            vec3 ax = normalize(vec3(aAxis.x, 0.0, aAxis.y));
            vec3 rel = transformed - aPivot;
            float c = cos(ang);
            float s = sin(ang);
            rel = rel * c + cross(ax, rel) * s + ax * dot(ax, rel) * (1.0 - c);
            transformed = aPivot + rel;
            transformed.y -= k * falls * 0.55;
            vSlump = k * falls;
          }`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vSlump;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.18 * vSlump;');
    };
    wallMat.onBeforeCompile = wallVertex;
    wallMat.customProgramCacheKey = () => 'GardenWalls';
    addRelief(wallMat, { kind: 'wall', level: opts.quality.level });
    const wallDepth = new THREE.MeshDepthMaterial();
    wallDepth.onBeforeCompile = (shader) => {
      wallVertex(shader);
    };
    wallDepth.customProgramCacheKey = () => 'GardenWalls:depth';
    const walls = new THREE.Mesh(wallGeo, wallMat);
    walls.customDepthMaterial = wallDepth;
    walls.name = 'GardenWalls';
    walls.castShadow = true;
    walls.receiveShadow = true;
    this.geometries.push(wallGeo);
    this.materials.push(wallMat, wallDepth);

    // ------------------------------------------------------------ wood: bridge and sluices
    const woodParts: THREE.BufferGeometry[] = [];
    const add = (w: number, h: number, d: number, x: number, y: number, z: number, rotY = 0, rotZ = 0) => {
      const g = new THREE.BoxGeometry(w, h, d);
      g.deleteAttribute('uv');
      if (rotZ) g.rotateZ(rotZ);
      if (rotY) g.rotateY(rotY);
      g.translate(x, y, z);
      woodParts.push(g.toNonIndexed());
      g.dispose();
    };
    const post = (hw: number, hd: number, x: number, y0: number, y1: number, z: number): void => {
      this.solids.push({ kind: 'rect', x, z, hw, hd, rot: 0, y0, y1 });
    };
    const deck = bridgeDeckY();
    const rng = createRng(612);
    const x0 = BRIDGE.x - BRIDGE.halfLength;
    const x1 = BRIDGE.x + BRIDGE.halfLength;
    // Planks across the deck.
    for (let x = x0 + 0.15; x < x1 - 0.1; x += 0.36) add(0.32, 0.07, BRIDGE.halfWidth * 2, x, deck - 0.035, BRIDGE.z, (rng() - 0.5) * 0.03);
    post(BRIDGE.halfLength, BRIDGE.halfWidth, BRIDGE.x, deck - 0.31, deck, BRIDGE.z);
    // Stringers, posts and rails.
    for (const s of [-1, 1]) {
      // As solid as if there were no gaps under the rail.
      post(BRIDGE.halfLength - 0.13, 0.08, BRIDGE.x, deck, deck + 1, BRIDGE.z + s * (BRIDGE.halfWidth - 0.05));
      add(x1 - x0 + 0.6, 0.22, 0.24, BRIDGE.x, deck - 0.2, BRIDGE.z + s * (BRIDGE.halfWidth - 0.25));
      for (let x = x0 + 0.3; x <= x1 - 0.2; x += (x1 - x0 - 0.5) / 4) add(0.12, 1.0, 0.12, x, deck + 0.45, BRIDGE.z + s * (BRIDGE.halfWidth - 0.05));
      add(x1 - x0 - 0.3, 0.08, 0.08, BRIDGE.x, deck + 0.93, BRIDGE.z + s * (BRIDGE.halfWidth - 0.05));
    }
    // Piers in the river bed.
    for (const x of [BRIDGE.x - 2.4, BRIDGE.x + 2.4]) {
      for (const s of [-1, 1]) {
        const by = ground(x, BRIDGE.z + s);
        add(0.2, deck - by + 0.2, 0.2, x, (deck + by) / 2 - 0.2, BRIDGE.z + s * (BRIDGE.halfWidth - 0.3));
        post(0.1, 0.1, x, by - 0.3, deck, BRIDGE.z + s * (BRIDGE.halfWidth - 0.3));
      }
    }
    // Sluice gates where the intakes leave the river.
    for (const c of CHANNELS) {
      if (c.order !== 0) continue;
      const [sx, sz] = c.pts[0];
      const x = sx + (c.pts[1][0] > sx ? 1.4 : -1.4);
      const gy = ground(x, sz);
      add(0.12, 1.05, 0.12, x, gy + 0.5, MAIN_CHANNEL_Z - 0.48);
      add(0.12, 1.05, 0.12, x, gy + 0.5, MAIN_CHANNEL_Z + 0.48);
      add(0.1, 0.12, 1.15, x, gy + 1.0, MAIN_CHANNEL_Z);
      add(0.05, 0.42, 0.82, x, gy + 0.5, MAIN_CHANNEL_Z);
      post(0.06, 0.58, x, gy, gy + 1.06, MAIN_CHANNEL_Z);
    }
    const woodGeo = mergeGeometries(woodParts, false) as THREE.BufferGeometry;
    for (const p of woodParts) p.dispose();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a5c3e, roughness: 0.88, metalness: 0 });
    woodMat.name = 'Timber';
    const wood = new THREE.Mesh(woodGeo, woodMat);
    wood.name = 'BridgeAndSluices';
    wood.castShadow = true;
    wood.receiveShadow = true;
    this.geometries.push(woodGeo);
    this.materials.push(woodMat);

    this.object.add(walls, wood);
  }

  /** A stretch of wall as the ruin has it by now: cracked and leaning, or slumped outwards (wallVertex). */
  private addWall(b: WallBlock, gy: number, rot: number, ruin: { readonly value: number }): void {
    const falls = b.r >= 0.62 ? 1 : 0;
    const sign = b.ax * b.oz - b.az * b.ox >= 0 ? 1 : -1;
    const k = (): number => itemRuin(ruin.value, b.r, 0.5);
    this.solids.push({
      kind: 'slump', x: b.x, z: b.z, hw: b.len / 2, hd: WALL_THICK * 0.55, rot, y0: gy - 0.4, y1: gy + WALL_HEIGHT + 0.18,
      fall: {
        pivot: [b.x + b.ox * WALL_THICK * 0.5, gy, b.z + b.oz * WALL_THICK * 0.5],
        axis: [b.ax, b.az],
        angle: () => k() * (falls * (0.5 + b.r * 0.6) + 0.04) * sign,
        sunk: () => k() * falls * 0.55,
      },
      reach: b.len / 2 + 2,
      when: () => ruin.value > 0,
    });
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.removeFromParent();
  }
}

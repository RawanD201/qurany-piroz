/**
 * The settlement of Noah's people — an ARTISTIC RECONSTRUCTION. The Quran does not
 * describe where they lived or what their buildings looked like. Mud-brick
 * houses with flat roofs, courtyard compounds, an open gathering place with a
 * well and market stalls, and five plain standing stones that stand in for the
 * idols named in Quran 71:23 (no idol is depicted).
 */
import {
  Color,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { distToSegment, mulberry32 } from '../core/math';
import { worldNoise } from '../core/noise';
import { OBJECT_AVAILABILITY } from '../content/objects';
import { OPEN_SPOTS, RIVER, SETTLEMENT } from './layout';
import { inClearing } from './clearings';
import type { PalmSpot } from './Vegetation';
import { TownBuilder } from './settlement/buildings';
import { blockRings, heap, mud, paint, rot } from './settlement/kit';
import { createSettlementMaterials } from './settlement/materials';
import { buildPlaza } from './settlement/plaza';
import { terrainHeight } from './terrainHeight';
import { castAsSheet } from '../gfx/shadowOffset';
import { solidsOf } from '../controls/solid/outline';

export interface SettlementOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Ground already taken, with its clearance. */
interface Taken {
  x: number;
  z: number;
  r: number;
}

function riverDistance(x: number, z: number): number {
  const p = RIVER.points;
  let best = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const d = distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

export class Settlement implements SceneModule {
  readonly object = new Group();
  /** World-space obstacles (buildings, walls, well, stones). */
  readonly obstacles: Obstacle[] = [];
  /** The same, piece by piece as it is drawn: the living town, and what the flood leaves of it. */
  readonly solids: Obstacle[] = [];
  readonly remains: Obstacle[] = [];
  readonly interactables: Interactable[] = [];
  /** Courtyard palms, drawn together with the other plants. */
  readonly palms: PalmSpot[] = [];

  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  /** The living town (hidden once the flood has passed). */
  private readonly intact: Mesh[] = [];
  private ruins: Mesh | null = null;
  /** Only its ruins are left. */
  postFlood = false;
  /** Height of the highest roofs; far below the water nothing of the town can be seen. */
  private roofs = 0;
  private drowned = false;

  constructor(opts: SettlementOptions) {
    this.object.name = 'settlement';
    const q = opts.quality;
    const u = opts.uniforms;
    const rand = mulberry32(3301);
    const [cx, cz] = SETTLEMENT.center;

    const town = new TownBuilder(rand, q.level);
    const parts = town.parts;
    const placed: Taken[] = [];

    const free = (x: number, z: number, r: number): boolean => {
      for (const p of placed) if (Math.hypot(p.x - x, p.z - z) < p.r + r) return false;
      return true;
    };

    // Place blocks of attached houses (and some courtyard compounds) around the
    // plaza, roughly facing it, leaving lanes along the spokes (see Terrain lanes).
    const attempts = 1600;
    const target = q.level === 'low' ? 34 : 50;
    let count = 0;
    placed.push({ x: SETTLEMENT.plaza.center[0], z: SETTLEMENT.plaza.center[1], r: SETTLEMENT.plaza.radius + 2 });
    placed.push({ x: SETTLEMENT.idols.center[0], z: SETTLEMENT.idols.center[1], r: SETTLEMENT.idols.radius + 2.5 });
    for (const [ox, oz] of OPEN_SPOTS) placed.push({ x: ox, z: oz, r: 9 });
    for (let a = 0; a < attempts && count < target; a++) {
      const ang = rand() * Math.PI * 2;
      const dist = SETTLEMENT.plaza.radius + 6 + Math.pow(rand(), 1.25) * (SETTLEMENT.radius - SETTLEMENT.plaza.radius - 14);
      // Keep the lanes (8 spokes at multiples of 45°, as painted on the terrain) clear.
      const k = ang / (Math.PI / 4) - Math.round(ang / (Math.PI / 4));
      if (Math.abs(k) * (Math.PI / 4) * dist < 9) continue;
      // ...and the ring road at 70 m.
      if (Math.abs(dist - 70) < 8) continue;
      const x = cx + Math.cos(ang) * dist;
      const z = cz + Math.sin(ang) * dist;
      const yaw = Math.atan2(cx - x, cz - z) + (rand() - 0.5) * 0.35;
      if (riverDistance(x, z) < RIVER.halfWidth * 2 + 12) continue;
      if (rand() < 0.14) {
        const size = 12 + rand() * 4;
        const r = size * 0.72 + 1.2;
        if (!free(x, z, r)) continue;
        placed.push({ x, z, r });
        town.compound(x, z, yaw, size);
        count++;
        continue;
      }
      const n = 1 + Math.floor(rand() * 3);
      const widths: number[] = [];
      for (let i = 0; i < n; i++) widths.push(4.8 + rand() * 3.2);
      const total = widths.reduce((acc, w) => acc + w, 0);
      const d = 5.2 + rand() * 3;
      const r = Math.hypot(total, d) / 2 + 1.3;
      if (!free(x, z, r)) continue;
      placed.push({ x, z, r });
      let off = -total / 2;
      for (let i = 0; i < n; i++) {
        const w = widths[i];
        const [ox, oz] = rot(off + w / 2, (rand() - 0.5) * 0.8, yaw);
        town.house(x + ox, z + oz, yaw, w, d, 2.8 + rand() * 1.1, rand() < 0.2 ? 2 : 1);
        off += w;
      }
      count++;
    }

    const [px, pz] = SETTLEMENT.plaza.center;
    const pg = terrainHeight(px, pz);
    buildPlaza(parts, town.obstacles);
    this.obstacles.push(...town.obstacles);

    // ------------------------------------------------- the five standing stones
    // Plain, uncarved stones: placeholders for the idols named in 71:23.
    const idolParts: BufferGeometry[] = [];
    {
      const dice = mulberry32(711);
      const [ix, iz] = SETTLEMENT.idols.center;
      const stoneCol = new Color().setHex(0x847a6d);
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.15 + (i / 4) * 0.7);
        const sx = ix + Math.cos(a) * SETTLEMENT.idols.radius;
        const sz = iz - Math.sin(a) * SETTLEMENT.idols.radius * 0.6;
        const h = 2.3 + dice() * 1.0;
        const raw = new IcosahedronGeometry(1, 5);
        raw.deleteAttribute('normal');
        raw.deleteAttribute('uv');
        const g = mergeVertices(raw);
        raw.dispose();
        const p = g.getAttribute('position');
        const v = new Vector3();
        for (let k = 0; k < p.count; k++) {
          v.fromBufferAttribute(p, k);
          const n = worldNoise.noise(v.x * 2 + i * 3, v.y * 2 + v.z * 2) * 0.12 + worldNoise.noise(v.x * 6 + i * 5, v.y * 9 + v.z * 6) * 0.03;
          v.set(v.x * (0.42 + n), (v.y * 0.5 + 0.5) * h, v.z * (0.28 + n * 0.6));
          p.setXYZ(k, v.x, v.y, v.z);
        }
        g.computeVertexNormals();
        g.rotateY(a + (dice() - 0.5) * 0.4);
        g.rotateZ((dice() - 0.5) * 0.08);
        const gy = terrainHeight(sx, sz);
        g.translate(sx, gy - 0.3, sz);
        idolParts.push(paint(g, stoneCol.clone().multiplyScalar(0.85 + dice() * 0.25)));
        this.obstacles.push({ kind: 'circle', space: 'world', x: sx, z: sz, r: 0.7, yMin: gy - 1, yMax: gy + h });
      }
    }

    // A few palms inside courtyards and by the plaza (drawn by Vegetation).
    {
      let palms = 0;
      for (let a = 0; a < 300 && palms < 14; a++) {
        const ang = rand() * Math.PI * 2;
        const dist = 24 + rand() * 90;
        const x = cx + Math.cos(ang) * dist;
        const z = cz + Math.sin(ang) * dist;
        if (!free(x, z, 1.5) || inClearing(x, z)) continue;
        placed.push({ x, z, r: 1.5 });
        const gy = terrainHeight(x, z);
        this.palms.push({ x, y: gy, z, scale: 0.8 + rand() * 0.25, rotY: rand() * Math.PI * 2 });
        this.obstacles.push({ kind: 'circle', space: 'world', x, z, r: 0.4, yMin: gy - 1, yMax: gy + 8 });
        palms++;
      }
    }

    // ------------------------------------------------------------- materials
    const surfaces = createSettlementMaterials(u);
    const darkMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1 });
    this.materials.push(...Object.values(surfaces), darkMat);

    const add = (list: BufferGeometry[], mat: Material, cast: boolean, name: string): Mesh | null => {
      if (list.length === 0) return null;
      // The dark of doors, windows and the well is nothing to run into.
      if (mat !== darkMat) for (const g of list) (name === 'ruins' ? this.remains : this.solids).push(...solidsOf(g));
      const merged = mergeGeometries(list);
      for (const p of list) p.dispose();
      if (!merged) return null;
      merged.computeBoundingSphere();
      this.geometries.push(merged);
      const m = new Mesh(merged, mat);
      m.name = name;
      m.castShadow = cast && q.shadows;
      castAsSheet(m);
      m.receiveShadow = true;
      this.object.add(m);
      return m;
    };
    this.roofs = Math.max(...town.footprints.map((f) => f.lo)) + 8;
    const houses = add(parts.mud, surfaces.adobe, true, 'houses');
    const intact = [
      houses,
      add(parts.wood, surfaces.wood, true, 'settlement-wood'),
      add(parts.dark, darkMat, false, 'openings'),
      add(parts.cloth, surfaces.cloth, true, 'cloth'),
      add(parts.stone, surfaces.stone, true, 'stonework'),
      add(parts.clay, surfaces.clay, true, 'pottery'),
    ];
    const idols = add(idolParts, surfaces.stone, true, 'standing-stones');
    intact.push(idols);
    for (const m of intact) if (m) this.intact.push(m);

    // After the flood: low, mud-stained remains of the walls (reconstruction).
    {
      const dice = mulberry32(951);
      const ruinParts: BufferGeometry[] = [];
      const stain = new Color().setHex(0x7a6650);
      for (const f of town.footprints) {
        const c = stain.clone().multiplyScalar(0.85 + dice() * 0.3);
        const sides: Array<[number, number, boolean]> = [
          [0, -f.d / 2, true],
          [0, f.d / 2, true],
          [-f.w / 2, 0, false],
          [f.w / 2, 0, false],
        ];
        for (const [lx, lz, along] of sides) {
          // Each wall survives only in broken stretches, worn round by the water.
          const len = along ? f.w : f.d;
          let t = -len / 2;
          while (t < len / 2) {
            const seg = Math.min(len / 2 - t, 0.9 + dice() * 2.4);
            if (dice() < 0.7 && seg > 0.4) {
              const mid = t + seg / 2;
              const [ox, oz] = rot(along ? mid : lx, along ? lz : mid, f.yaw);
              const h = 0.3 + dice() * dice() * 2;
              const w = along ? seg + 0.15 : 0.5;
              const d = along ? 0.5 : seg + 0.15;
              ruinParts.push(mud({ w, d, radius: 0.2, wobble: 0.1, ragged: h * 0.2, step: 0.6, rings: blockRings(0, h + 1, 0.05, 0.16) }, f.x + ox, f.lo - 1, f.z + oz, f.yaw, c));
            }
            t += seg;
          }
        }
        // Brick washed down into low mounds inside.
        for (let k = 0; k < 3; k++) {
          const [ox, oz] = rot((dice() - 0.5) * f.w * 0.6, (dice() - 0.5) * f.d * 0.6, f.yaw);
          const x = f.x + ox;
          const z = f.z + oz;
          ruinParts.push(heap(x, terrainHeight(x, z) - 0.12, z, 0.9 + dice() * 1.3, 0.35 + dice() * 0.45, c.clone().multiplyScalar(0.92)));
        }
      }
      this.ruins = add(ruinParts, surfaces.adobe, true, 'ruins');
      if (this.ruins) this.ruins.visible = false;
    }

    // --------------------------------------------------------- interactables
    const proxyMat = new MeshBasicMaterial();
    this.materials.push(proxyMat);
    const plazaGeo = new CylinderGeometry(SETTLEMENT.plaza.radius, SETTLEMENT.plaza.radius, 2, 20);
    plazaGeo.translate(px, pg, pz);
    this.geometries.push(plazaGeo);
    const plazaProxy = new Mesh(plazaGeo, proxyMat);
    plazaProxy.visible = false;
    this.object.add(plazaProxy);

    const [ix, iz] = SETTLEMENT.idols.center;
    const ig = terrainHeight(ix, iz);
    if (houses) {
      this.interactables.push({
        id: 'settlement',
        targets: [houses],
        maxDistance: 450,
        isAvailable: OBJECT_AVAILABILITY.settlement,
        anchor(out: Vector3, env: Readonly<EnvState>): boolean {
          const x = cx + 38;
          const z = cz + 30;
          out.set(x, Math.max(terrainHeight(x, z), env.waterLevel) + 11, z);
          return true;
        },
      });
    }
    this.interactables.push({
      id: 'plaza',
      targets: [plazaProxy],
      maxDistance: 150,
      isAvailable: OBJECT_AVAILABILITY.plaza,
      anchor(out: Vector3): boolean {
        out.set(px - 8, pg + 5, pz + 8);
        return true;
      },
    });
    if (idols) {
      this.interactables.push({
        id: 'idols',
        targets: [idols],
        maxDistance: 150,
        isAvailable: OBJECT_AVAILABILITY.idols,
        anchor(out: Vector3): boolean {
          out.set(ix, ig + 5.5, iz - 2);
          return true;
        },
      });
    }
  }

  update(ctx: FrameContext): void {
    // After the flood (the ark has left and come to rest) only ruins remain.
    const post = ctx.env.arkPath > 0.95;
    const drowned = ctx.env.waterLevel > this.roofs + 20;
    if (post !== this.postFlood || drowned !== this.drowned) {
      this.postFlood = post;
      this.drowned = drowned;
      for (const m of this.intact) m.visible = !post && !drowned;
      if (this.ruins) this.ruins.visible = post && !drowned;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.geometries.length = 0;
    this.materials.length = 0;
    this.object.clear();
  }
}

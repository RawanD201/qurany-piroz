/**
 * Madinah and the strongholds — all RECONSTRUCTION (no plan of the town is
 * given by the sources used here):
 *   - flat-roofed mud-brick houses of one or two storeys, some with walled
 *     yards and palm-frond shades, in a main cluster and smaller hamlets,
 *   - the mosque: a walled courtyard of mud brick with a shaded area of palm
 *     trunks and fronds,
 *   - fortified houses (utum): stone towers, where — according to Ibn Ishaq —
 *     the women and children were placed during the siege,
 *   - the strongholds to the south-east (Quran 33:26 "their strongholds"),
 *     identified by the biographers as those of Banu Qurayza: towers within an
 *     enclosure wall, with a gate that stands open at the end.
 * Lamps glow at night while people are there.
 */
import {
  BoxGeometry,
  BufferAttribute,
  Color,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Vector3,
  type BufferGeometry,
} from 'three';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { FORTS, HOUSES, MOSQUE, STRONGHOLDS, type HouseDef } from './layout';
import { terrainHeight } from './terrainHeight';
import { GeoBuilder, tint } from './geo';
import { MUDBRICK_GLSL, STONE_GLSL, patchSurface } from './shaders';

export interface SettlementOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const MUD = [0xb39272, 0xa98868, 0xbd9e7d, 0x9f8062, 0xc2a583];
const WOOD = 0x5c4330;
const FROND = 0x9a8058;
const DARK = 0x2a211a;
const GLOW = 0xffb565;

/** Local (lx, lz) of a rotated footprint → world. */
function toWorld(cx: number, cz: number, yaw: number, lx: number, lz: number): [number, number] {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [cx + lx * c + lz * s, cz - lx * s + lz * c];
}

export class Settlement implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  readonly interactables: Interactable[] = [];
  /** Where hearth smoke rises (roof level), for Effects. */
  readonly hearths: Vector3[] = [];
  /** Lookout positions on the roofs of the strongholds (for People). */
  readonly strongholdRoofs: Vector3[] = [];
  /** Doors of the fortified houses (for People: families going to shelter). */
  readonly fortDoors: Vector3[] = [];

  private readonly mudMat: MeshStandardMaterial;
  private readonly stoneMat: MeshStandardMaterial;
  private readonly woodMat: MeshStandardMaterial;
  private readonly glowTown: MeshBasicMaterial;
  private readonly glowForts: MeshBasicMaterial;
  private readonly glowHold: MeshBasicMaterial;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly geometries: BufferGeometry[] = [];
  private readonly gateLeaves: Mesh[] = [];
  private readonly gateClosedYaw: number[] = [];

  constructor(opts: SettlementOptions) {
    this.object.name = 'settlement';
    const q = opts.quality;
    const U = opts.uniforms;
    const rand = mulberry32(919);

    this.mudMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    patchSurface(this.mudMat, {
      uniforms: U,
      key: 'bt-mud',
      functions: MUDBRICK_GLSL,
      albedo: 'float hh; thAlbedo = bt_mud(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.55,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
    });
    this.stoneMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
    patchSurface(this.stoneMat, {
      uniforms: U,
      key: 'bt-stone',
      functions: STONE_GLSL,
      albedo: 'float hh; thAlbedo = bt_stone(vThWorld, thWN, hh); thBump = hh;',
      bumpScale: 0.6,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.35,
    });
    this.woodMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    patchSurface(this.woodMat, {
      uniforms: U,
      key: 'bt-wood',
      functions: '',
      albedo: 'thAlbedo = vec3(0.85 + 0.25 * bt_vnoise(vThWorld * vec3(3.0, 0.4, 3.0)));',
      bumpScale: 0,
      detailOctaves: 1,
      dustAmount: 0.3,
    });
    const glow = () => new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    this.glowTown = glow();
    this.glowForts = glow();
    this.glowHold = glow();

    const mud = new GeoBuilder();
    const stone = new GeoBuilder();
    const wood = new GeoBuilder();
    const gTown = new GeoBuilder();
    const gForts = new GeoBuilder();
    const gHold = new GeoBuilder();

    // ---- Houses ---------------------------------------------------------------
    for (const h of HOUSES) this.house(h, mud, wood, gTown, rand);

    // ---- The mosque -------------------------------------------------------------
    this.mosque(mud, wood);

    // ---- Fortified houses -------------------------------------------------------
    for (const f of FORTS) {
      const y0 = terrainHeight(f.x, f.z);
      const col = tint(0xb4a38c, 0.92 + rand() * 0.12);
      // Slightly tapered tower: two stacked boxes and a parapet.
      stone.box(f.x, y0 + f.height * 0.3 - 0.5, f.z, f.size * 2, f.height * 0.6 + 1, f.size * 2, f.yaw, col);
      stone.box(f.x, y0 + f.height * 0.8 - 0.5, f.z, f.size * 1.86, f.height * 0.4, f.size * 1.86, f.yaw, col);
      for (let i = 0; i < 4; i++) {
        for (let k = -2; k <= 2; k++) {
          const along = k * f.size * 0.36;
          const [lx, lz] = i % 2 === 0 ? [along, (i === 0 ? -1 : 1) * f.size * 0.93] : [(i === 1 ? -1 : 1) * f.size * 0.93, along];
          const [wx, wz] = toWorld(f.x, f.z, f.yaw, lx, lz);
          stone.box(wx, y0 + f.height + 0.0, wz, 0.9, 0.9, 0.9, f.yaw, col);
        }
      }
      // Raised door on the south side, reached by a few steps; slit windows.
      const [dx, dz] = toWorld(f.x, f.z, f.yaw, 0, f.size + 0.02);
      wood.box(dx, y0 + 1.6, dz, 1.1, 1.9, 0.12, f.yaw, WOOD);
      for (let s = 0; s < 3; s++) {
        const [sx, sz] = toWorld(f.x, f.z, f.yaw, 0, f.size + 0.45 + (2 - s) * 0.45);
        stone.box(sx, y0 + 0.2 + s * 0.22, sz, 1.6, 0.4 + s * 0.44, 0.45, f.yaw, col);
      }
      const [fdx, fdz] = toWorld(f.x, f.z, f.yaw, 0, f.size + 2.2);
      this.fortDoors.push(new Vector3(fdx, y0, fdz));
      for (const [lx, ly, lz, ry] of [[0, 0.65, -1, 0], [-1, 0.75, 0, Math.PI / 2], [1, 0.55, 0, Math.PI / 2], [0.4, 0.82, 1, 0]] as const) {
        const [wx, wz] = toWorld(f.x, f.z, f.yaw, lx * (f.size + 0.03), lz * (f.size + 0.03));
        const yaw = f.yaw + ry;
        gForts.box(wx, y0 + f.height * ly, wz, 0.32, 0.7, 0.08, yaw, GLOW);
        wood.box(wx, y0 + f.height * ly, wz, 0.4, 0.8, 0.05, yaw, DARK);
      }
      this.obstacles.push({ kind: 'box', x: f.x, z: f.z, halfX: f.size, halfZ: f.size, yaw: f.yaw });
    }

    // ---- The strongholds ---------------------------------------------------------
    this.strongholds(stone, wood, gHold);

    // ---- Meshes ---------------------------------------------------------------
    const add = (b: GeoBuilder, mat: MeshStandardMaterial | MeshBasicMaterial, shadows: boolean): Mesh | null => {
      const g = b.build();
      if (!g) return null;
      this.geometries.push(g);
      const m = new Mesh(g, mat);
      m.castShadow = shadows && q.shadows;
      m.receiveShadow = shadows && q.shadows;
      this.object.add(m);
      return m;
    };
    const mudMesh = add(mud, this.mudMat, true);
    const stoneMesh = add(stone, this.stoneMat, true);
    add(wood, this.woodMat, true);
    for (const [b, m] of [[gTown, this.glowTown], [gForts, this.glowForts], [gHold, this.glowHold]] as const) {
      const mesh = add(b, m, false);
      if (mesh) mesh.renderOrder = 2;
    }

    // ---- Interactables ---------------------------------------------------------
    if (mudMesh) {
      this.interactables.push({
        id: 'madinah',
        targets: [mudMesh],
        maxDistance: 600,
        isAvailable: () => true,
        anchor: (out) => {
          out.set(70, terrainHeight(70, 600) + 9, 600);
          return true;
        },
      });
    }
    const box = new BoxGeometry(1, 1, 1);
    this.geometries.push(box);
    const proxy = (x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw: number): Mesh => {
      const p = new Mesh(box, this.proxyMat);
      p.position.set(x, y, z);
      p.scale.set(sx, sy, sz);
      p.rotation.y = yaw;
      p.updateMatrixWorld();
      this.object.add(p);
      return p;
    };
    const [mx, mz] = MOSQUE.center;
    const my = terrainHeight(mx, mz);
    this.interactables.push({
      id: 'mosque',
      targets: [proxy(mx, my + 2, mz, MOSQUE.halfX * 2 + 1, 4.5, MOSQUE.halfZ * 2 + 1, 0)],
      maxDistance: 260,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(mx, my + 6.5, mz);
        return true;
      },
    });
    const fortProxies = FORTS.map((f) => proxy(f.x, terrainHeight(f.x, f.z) + f.height / 2, f.z, f.size * 2, f.height, f.size * 2, f.yaw));
    this.interactables.push({
      id: 'fortified-houses',
      targets: fortProxies,
      maxDistance: 320,
      isAvailable: () => true,
      anchor: (out) => {
        const f = FORTS[0];
        out.set(f.x, terrainHeight(f.x, f.z) + f.height + 3, f.z);
        return true;
      },
    });
    const S = STRONGHOLDS;
    const sy = terrainHeight(S.center[0], S.center[1]);
    this.interactables.push({
      id: 'strongholds',
      targets: stoneMesh ? [proxy(S.center[0], sy + 6, S.center[1], S.halfX * 2, 14, S.halfZ * 2, S.yaw)] : [],
      maxDistance: 700,
      isAvailable: () => true,
      anchor: (out) => {
        out.set(S.center[0], sy + 20, S.center[1]);
        return true;
      },
    });
  }

  private house(h: HouseDef, mud: GeoBuilder, wood: GeoBuilder, glow: GeoBuilder, rand: () => number): void {
    const y0 = Math.min(
      terrainHeight(h.x - h.halfX, h.z - h.halfZ),
      terrainHeight(h.x + h.halfX, h.z + h.halfZ),
      terrainHeight(h.x - h.halfX, h.z + h.halfZ),
      terrainHeight(h.x + h.halfX, h.z - h.halfZ),
    );
    const H = 2.9 * h.floors + 0.3;
    const col = tint(MUD[h.seed % MUD.length], 0.92 + rand() * 0.14);
    mud.box(h.x, y0 + H / 2 - 0.4, h.z, h.halfX * 2, H + 0.8, h.halfZ * 2, h.yaw, col);
    // Parapet.
    const pc = tint(MUD[(h.seed + 1) % MUD.length], 0.95);
    for (const [lx, lz, sx, sz] of [[0, -h.halfZ + 0.15, h.halfX * 2, 0.3], [0, h.halfZ - 0.15, h.halfX * 2, 0.3], [-h.halfX + 0.15, 0, 0.3, h.halfZ * 2], [h.halfX - 0.15, 0, 0.3, h.halfZ * 2]] as const) {
      const [wx, wz] = toWorld(h.x, h.z, h.yaw, lx, lz);
      mud.box(wx, y0 + H + 0.3, wz, sx, 0.6, sz, h.yaw, pc);
    }
    // Upper storey set back on two-storey houses.
    if (h.floors === 2) {
      const [ux, uz] = toWorld(h.x, h.z, h.yaw, -h.halfX * 0.25, -h.halfZ * 0.2);
      mud.box(ux, y0 + H + 1.3, uz, h.halfX * 1.1, 2.6, h.halfZ * 1.2, h.yaw, col);
    }
    // Roof beams (palm trunks) protruding under the roofline.
    const n = Math.max(2, Math.round(h.halfX * 0.9));
    for (let i = 0; i < n; i++) {
      const lx = -h.halfX + ((i + 0.5) / n) * h.halfX * 2;
      const [bx, bz] = toWorld(h.x, h.z, h.yaw, lx, h.halfZ + 0.2);
      wood.box(bx, y0 + H - 0.35, bz, 0.16, 0.16, 0.5, h.yaw, WOOD);
    }
    // Door and a small window on the front (+z local).
    const dLx = (rand() - 0.5) * h.halfX;
    const [dx, dz] = toWorld(h.x, h.z, h.yaw, dLx, h.halfZ + 0.03);
    wood.box(dx, y0 + 1.0, dz, 1.0, 2.0, 0.08, h.yaw, tint(WOOD, 0.8 + rand() * 0.3));
    const [wx, wz] = toWorld(h.x, h.z, h.yaw, dLx + (dLx > 0 ? -1.8 : 1.8), h.halfZ + 0.03);
    wood.box(wx, y0 + 1.9, wz, 0.55, 0.5, 0.06, h.yaw, DARK);
    const [gx, gz] = toWorld(h.x, h.z, h.yaw, dLx + (dLx > 0 ? -1.8 : 1.8), h.halfZ + 0.07);
    glow.box(gx, y0 + 1.9, gz, 0.42, 0.38, 0.03, h.yaw, GLOW);
    this.obstacles.push({ kind: 'box', x: h.x, z: h.z, halfX: h.halfX, halfZ: h.halfZ, yaw: h.yaw });
    if (h.seed % 3 === 0) {
      const [hx, hz] = toWorld(h.x, h.z, h.yaw, h.halfX * 0.4, -h.halfZ * 0.3);
      this.hearths.push(new Vector3(hx, y0 + H + 0.6, hz));
    }

    // A walled yard on the front with a frond shade.
    if (h.yard) {
      const depth = 5 + (h.seed % 4);
      const yc = tint(MUD[(h.seed + 2) % MUD.length], 0.9);
      const wallH = 1.7;
      const segs: Array<[number, number, number, number]> = [
        [-h.halfX + 0.15, h.halfZ + depth / 2, 0.3, depth],
        [h.halfX - 0.15, h.halfZ + depth / 2, 0.3, depth],
        [-h.halfX * 0.6, h.halfZ + depth, h.halfX * 0.8, 0.3],
        [h.halfX * 0.6, h.halfZ + depth, h.halfX * 0.8, 0.3],
      ];
      for (const [lx, lz, sx, sz] of segs) {
        const [x, z] = toWorld(h.x, h.z, h.yaw, lx, lz);
        mud.box(x, terrainHeight(x, z) + wallH / 2 - 0.3, z, sx, wallH + 0.6, sz, h.yaw, yc);
        this.obstacles.push({ kind: 'box', x, z, halfX: sx / 2, halfZ: sz / 2, yaw: h.yaw });
      }
      if (h.seed % 2 === 0) {
        // Shade of palm fronds on four posts.
        const [sx, sz] = toWorld(h.x, h.z, h.yaw, -h.halfX * 0.4, h.halfZ + 2);
        const sy = terrainHeight(sx, sz);
        for (const [px, pz] of [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]] as const) {
          const [x, z] = toWorld(sx, sz, h.yaw, px, pz);
          wood.cylinder(x, sy + 1.2, z, 0.07, 0.09, 2.4, 5, WOOD);
        }
        wood.box(sx, sy + 2.45, sz, 3.0, 0.12, 2.4, h.yaw, tint(FROND, 0.9 + rand() * 0.2));
      }
    }
  }

  private mosque(mud: GeoBuilder, wood: GeoBuilder): void {
    const [cx, cz] = MOSQUE.center;
    const y0 = terrainHeight(cx, cz);
    const hx = MOSQUE.halfX;
    const hz = MOSQUE.halfZ;
    const H = 2.4;
    const col = tint(0xb79a78, 1);
    // Walls with three entrances (west, east, north).
    const gap = 1.6;
    const wall = (x: number, z: number, sx: number, sz: number) => {
      mud.box(x, y0 + H / 2 - 0.3, z, sx, H + 0.6, sz, 0, col);
      this.obstacles.push({ kind: 'box', x, z, halfX: sx / 2, halfZ: sz / 2, yaw: 0 });
    };
    wall(cx, cz + hz, hx * 2, 0.6); // south (qibla) wall
    wall(cx - (hx + gap) / 2, cz - hz, hx - gap, 0.6);
    wall(cx + (hx + gap) / 2, cz - hz, hx - gap, 0.6);
    for (const side of [-1, 1]) {
      wall(cx + side * hx, cz - (hz + gap) / 2 - 2, 0.6, hz - gap - 4);
      wall(cx + side * hx, cz + (hz + gap) / 2 + 2, 0.6, hz - gap + 4);
    }
    // Shaded area along the south wall: rows of palm-trunk columns under a roof of fronds.
    for (let r = 0; r < 3; r++) {
      for (let c = -5; c <= 5; c++) {
        const x = cx + c * (hx / 5.6);
        const z = cz + hz - 2.2 - r * 3.4;
        wood.cylinder(x, y0 + 1.5, z, 0.17, 0.2, 3.0, 7, tint(0x6a543e, 0.9 + ((c + r) % 3) * 0.06));
        this.obstacles.push({ kind: 'circle', x, z, r: 0.22 });
      }
    }
    wood.box(cx, y0 + 3.05, cz + hz - 5.6, hx * 2 - 0.8, 0.22, 10.6, 0, tint(FROND, 0.95));
    // A second, smaller shade on the north side.
    for (let c = -2; c <= 2; c++) {
      const x = cx + c * 3;
      const z = cz - hz + 2.4;
      wood.cylinder(x, y0 + 1.4, z, 0.16, 0.19, 2.8, 7, tint(0x6a543e, 0.95));
      this.obstacles.push({ kind: 'circle', x, z, r: 0.22 });
    }
    wood.box(cx, y0 + 2.85, cz - hz + 2.6, 13.5, 0.18, 4.2, 0, tint(FROND, 0.85));
  }

  private strongholds(stone: GeoBuilder, wood: GeoBuilder, glow: GeoBuilder): void {
    const S = STRONGHOLDS;
    const [cx, cz] = S.center;
    const yaw = S.yaw;
    const col = tint(0xb3a48f, 1);
    const wallH = 4.2;
    const wall = (lx: number, lz: number, sx: number, sz: number) => {
      const [x, z] = toWorld(cx, cz, yaw, lx, lz);
      const y = terrainHeight(x, z);
      stone.box(x, y + wallH / 2 - 0.5, z, sx, wallH + 1, sz, yaw, col);
      this.obstacles.push({ kind: 'box', x, z, halfX: sx / 2, halfZ: sz / 2, yaw });
    };
    const gz = S.gateLocalZ;
    const gw = 2.2;
    wall(0, -S.halfZ, S.halfX * 2, 1.2);
    wall(0, S.halfZ, S.halfX * 2, 1.2);
    wall(S.halfX, 0, 1.2, S.halfZ * 2);
    // West wall with the gate.
    const north = gz - gw;
    const south = gz + gw;
    wall(-S.halfX, (-S.halfZ + north) / 2, 1.2, north + S.halfZ);
    wall(-S.halfX, (S.halfZ + south) / 2, 1.2, S.halfZ - south);
    // Gate posts and the two leaves (opened in update()).
    for (const side of [-1, 1]) {
      const [px, pz] = toWorld(cx, cz, yaw, -S.halfX, gz + side * (gw + 0.3));
      stone.box(px, terrainHeight(px, pz) + 2.6, pz, 1.8, 5.6, 1.0, yaw, tint(0xa29380, 1));
      const leafGeo = new BoxGeometry(0.18, 3.4, gw);
      leafGeo.translate(0, 1.7, -side * gw * 0.5);
      this.geometries.push(leafGeo);
      const leaf = new Mesh(leafGeo, this.woodMat);
      const [hx, hz] = toWorld(cx, cz, yaw, -S.halfX - 0.2, gz + side * gw);
      leaf.position.set(hx, terrainHeight(hx, hz) - 0.05, hz);
      leaf.rotation.y = yaw;
      this.gateClosedYaw.push(yaw);
      leaf.userData.side = side;
      this.gateLeaves.push(leaf);
      this.object.add(leaf);
      // Colour the leaves dark wood through vertex colours.
      const n = leafGeo.getAttribute('position').count;
      const c = new Color().setHex(0x4e3a29);
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        arr[i * 3] = c.r;
        arr[i * 3 + 1] = c.g;
        arr[i * 3 + 2] = c.b;
      }
      leafGeo.setAttribute('color', new BufferAttribute(arr, 3));
    }
    // Towers inside the enclosure.
    for (const [lx, lz, h] of S.towers) {
      const [x, z] = toWorld(cx, cz, yaw, lx, lz);
      const ty = terrainHeight(x, z);
      const size = 5.5 + (h % 3);
      stone.box(x, ty + h / 2 - 0.5, z, size * 2, h + 1, size * 2, yaw + 0.05, col);
      for (let i = -2; i <= 2; i++) {
        for (const s of [-1, 1]) {
          const [bx, bz] = toWorld(x, z, yaw + 0.05, i * size * 0.38, s * size * 0.92);
          stone.box(bx, ty + h + 0.4, bz, 0.9, 0.8, 0.9, yaw, col);
          const [ex, ez] = toWorld(x, z, yaw + 0.05, s * size * 0.92, i * size * 0.38);
          stone.box(ex, ty + h + 0.4, ez, 0.9, 0.8, 0.9, yaw, col);
        }
      }
      for (const [wx, wy, wz, ry] of [[0, 0.6, -1, 0], [-1, 0.7, 0.2, Math.PI / 2], [1, 0.45, -0.3, Math.PI / 2], [0.3, 0.75, 1, 0]] as const) {
        const [gx, gz2] = toWorld(x, z, yaw + 0.05, wx * (size + 0.03), wz * (size + 0.03));
        glow.box(gx, ty + h * wy, gz2, 0.34, 0.7, 0.08, yaw + 0.05 + ry, GLOW);
        wood.box(gx, ty + h * wy, gz2, 0.42, 0.8, 0.05, yaw + 0.05 + ry, DARK);
      }
      this.obstacles.push({ kind: 'box', x, z, halfX: size, halfZ: size, yaw: yaw + 0.05 });
      // Lookout spots on the roof.
      for (const [ox, oz] of [[-0.5, -0.5], [0.5, 0.4]] as const) {
        const [rx, rz] = toWorld(x, z, yaw, ox * size, oz * size);
        this.strongholdRoofs.push(new Vector3(rx, ty + h, rz));
      }
    }
  }

  /** The gate of the strongholds as an obstacle while it is shut. */
  gateBlocked(x: number, z: number, r: number, env: Readonly<EnvState>): boolean {
    if (env.strongholdsOpen > 0.5) return false;
    const S = STRONGHOLDS;
    const [gx, gz] = toWorld(S.center[0], S.center[1], S.yaw, -S.halfX, S.gateLocalZ);
    return Math.hypot(x - gx, z - gz) < 2.6 + r;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const night = smoothstep(4, -6, env.sunElevation);
    this.glowTown.opacity = night * env.life * (1 - env.shelter * 0.7) * 0.9;
    this.glowForts.opacity = night * Math.max(env.life * 0.6, env.shelter) * 0.95;
    this.glowHold.opacity = night * env.strongholds * 0.9;
    // The gate swings open (33:26).
    const open = smoothstep(0, 1, env.strongholdsOpen);
    this.gateLeaves.forEach((leaf, i) => {
      const side = leaf.userData.side as number;
      leaf.rotation.y = this.gateClosedYaw[i] - side * open * 1.35;
    });
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of [this.mudMat, this.stoneMat, this.woodMat, this.glowTown, this.glowForts, this.glowHold, this.proxyMat]) m.dispose();
    this.object.clear();
  }
}

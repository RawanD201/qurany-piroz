/**
 * The ark (posed every frame from ctx.ark) and the construction site props.
 *
 * Design: proportions and features follow Genesis 6:14–16 (KJV) because the
 * Quran gives no dimensions — 300 × 50 × 30 cubits, rooms, pitch within and
 * without, a window finished a cubit from the top (a continuous one-cubit gap
 * under the roof), a door in the side, lower/second/third storeys. The box form,
 * flat roof walkway, ramps and room layout are artistic reconstruction.
 *
 * Construction (env.arkBuild): 0.02 keel timbers and logs on site → 0.05–0.35
 * frames rise bow to stern → 0.35–0.8 planked walls rise, floors laid → 0.8–0.9
 * pitch coating → 0.93 roof, window posts, door → 1 complete. Scaffolding stands
 * while 0.05 < build < 0.97.
 */
import {
  BoxGeometry,
  BufferAttribute,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule, WalkSurface } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, damp, lerp, smoothstep } from '../core/math';
import { OBJECT_AVAILABILITY } from '../content/objects';
import { LAMP_SPACING, LAMP_Z0 } from '../gfx/arkLight';
import { ARK, CUBIT } from './layout';
import { outline } from '../controls/solid/outline';
import { Solids } from '../controls/solid/solids';
import { mergeSlabs, rampSlab, rectMinusHole, slab, type Rect } from './ark/hull';
import { buildHold, type HoldBuild } from './ark/hold';
import { createWoodMaterial, createWoodTexture } from './ark/wood';
import { buildSite, createBarkMaterial, type SiteBuild } from './ark/site';

/** Something of the ark that stands in the way for as long as it is shown. */
export interface ArkPart {
  mesh: Object3D;
  /** In ark-local space. */
  solids: Solids;
}

export interface ArkOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const HB = ARK.beam / 2;
const HL = ARK.length / 2;
const IX = ARK.innerHalfX;
const IZ = ARK.innerHalfZ;
const [F0, F1, F2] = ARK.floors;
const STOREY_ROOM_H = 2.6;

/** Convex polygon helper (CCW seen from +Y: x right, z toward the viewer → order x0z0, x0z1, x1z1, x1z0). */
function rectPoly(r: Rect): Array<readonly [number, number]> {
  return [
    [r.x0, r.z0],
    [r.x0, r.z1],
    [r.x1, r.z1],
    [r.x1, r.z0],
  ];
}

function flat(id: string, r: Rect, y: number, interior: boolean): WalkSurface {
  return { id, space: 'ark', polygon: rectPoly(r), heightAt: () => y, enabled: false, interior };
}

/** Surface rising linearly along Z from (zA, yA) to (zB, yB). */
function slope(id: string, x0: number, x1: number, zA: number, yA: number, zB: number, yB: number, interior: boolean): WalkSurface {
  const z0 = Math.min(zA, zB);
  const z1 = Math.max(zA, zB);
  return {
    id,
    space: 'ark',
    polygon: rectPoly({ x0, x1, z0, z1 }),
    heightAt: (_x: number, z: number) => yA + ((yB - yA) * (z - zA)) / (zB - zA),
    enabled: false,
    interior,
  };
}

export class Ark implements SceneModule {
  /** Root (identity transform). Contains `vessel` (posed) and `site` (world space). */
  readonly object = new Group();
  /** The ark itself. matrixAutoUpdate = false; its matrix is copied from ctx.ark.matrix each frame. */
  readonly vessel = new Group();
  /** Construction-site props in world space. */
  readonly site = new Group();
  /** Walkable surfaces in ark-local space. `enabled` is updated every frame. */
  readonly surfaces: WalkSurface[] = [];
  /** Every part of it as it is drawn, for whoever walks on it, in it or beside it, and for the camera. */
  readonly parts: ArkPart[] = [];
  /** The ground under the ark: nobody walks there once its frames rise. */
  readonly footprint = new Solids([{ kind: 'box', space: 'ark', x: 0, z: 0, halfX: HB + 0.2, halfZ: HL + 0.2, yaw: 0, yMin: -3, yMax: 0.9 }]);
  /** The leaf of its side door, as it stands now (ark-local). */
  readonly door = { kind: 'box' as const, x: 0, z: 0, halfX: 0.15, halfZ: (ARK.door.z1 - ARK.door.z0) / 2, yaw: 0, yMin: ARK.door.sill, yMax: ARK.door.sill + ARK.door.height };
  /** World-space obstacles for the construction-site props. */
  readonly siteObstacles: Obstacle[] = [];
  readonly interactables: Interactable[] = [];

  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly buildY = { value: 0 };
  private readonly pitch = { value: 0 };
  private readonly hullMat: MeshStandardMaterial;
  /** Wales, battens and frames: timber with a thinner coat so the structure reads. */
  private readonly trimMat: MeshStandardMaterial;
  private readonly trimPitch = { value: 0 };
  private readonly timberMat: MeshStandardMaterial;
  private readonly hold: HoldBuild;
  private readonly u: SharedUniforms;
  /** Lamplight seen from outside through the window gap. */
  private readonly glowMat: MeshBasicMaterial;
  private readonly frames: InstancedMesh;
  private readonly frameTotal: number;
  private readonly keel: Mesh;
  private readonly shell: Mesh;
  private readonly trim: Mesh;
  private readonly floors: Mesh[] = [];
  private readonly interiorParts: Group[] = [];
  private readonly roof: Group;
  private readonly scaffold: Mesh;
  private readonly rampGroup: Group;
  private readonly doorPivot: Group;
  private readonly siteBuild: SiteBuild;
  private doorOpen = 1;
  private viewerInside = false;
  private readonly rampSurfaces: WalkSurface[] = [];
  private readonly textures: Array<{ dispose(): void }>;
  private readonly doorSurface: WalkSurface;

  constructor(opts: ArkOptions) {
    this.object.name = 'ark-root';
    this.vessel.name = 'ark';
    this.vessel.matrixAutoUpdate = false;
    this.site.name = 'ark-site';
    this.object.add(this.vessel, this.site);
    const q = opts.quality;
    const u = opts.uniforms;
    const shadows = q.shadows;

    // ---------------------------------------------------------------- materials
    const bump = q.level !== 'low';
    const res = q.level === 'low' ? 256 : 512;
    const hullTex = createWoodTexture(res, 11, [150, 106, 66]);
    const timberTex = createWoodTexture(res, 23, [172, 130, 86]);
    this.hullMat = createWoodMaterial(hullTex, { uniforms: u, pitch: this.pitch, buildY: this.buildY, bump });
    this.trimMat = createWoodMaterial(timberTex, { uniforms: u, pitch: this.trimPitch, buildY: this.buildY, bump });
    this.timberMat = createWoodMaterial(timberTex, { uniforms: u, bump });
    this.u = u;
    const barkMat = createBarkMaterial();
    this.glowMat = new MeshBasicMaterial({ color: 0x000000, vertexColors: true });
    this.materials.push(this.glowMat);
    const darkMat = new MeshStandardMaterial({ color: 0x2c2a28, roughness: 0.5, metalness: 0.6 });
    const ropeMat = new MeshStandardMaterial({ color: 0x8a7552, roughness: 1 });
    const proxyMat = new MeshBasicMaterial();
    const proxyInsideMat = new MeshBasicMaterial({ side: DoubleSide });
    this.materials.push(this.hullMat, this.trimMat, this.timberMat, barkMat, darkMat, ropeMat, proxyMat, proxyInsideMat);
    this.textures = [hullTex, timberTex];

    const add = (geo: BufferGeometry, mat: Material, parent: Object3D, cast = true, receive = true): Mesh => {
      this.geometries.push(geo);
      const m = new Mesh(geo, mat);
      m.castShadow = cast && shadows;
      m.receiveShadow = receive;
      parent.add(m);
      const solids = geo.userData.solids as Obstacle[] | undefined;
      if (solids?.length) this.parts.push({ mesh: m, solids: new Solids(solids) });
      return m;
    };
    /** The same for a shape that stands in many places. */
    const each = (mesh: InstancedMesh): void => {
      const o = outline(mesh.geometry, 'ark')!;
      const m4 = new Matrix4();
      const list = Array.from({ length: mesh.count }, (_, i): Obstacle => {
        mesh.getMatrixAt(i, m4);
        const e = m4.elements;
        const wide = Math.hypot(e[0], e[2]);
        const high = e[5];
        const at = { space: 'ark' as const, x: e[12] + o.x * e[0] + o.z * e[8], z: e[14] + o.x * e[2] + o.z * e[10], yMin: e[13] + o.yMin * high, yMax: e[13] + o.yMax * high };
        return o.kind === 'circle' ? { kind: 'circle', ...at, r: o.r * wide } : { kind: 'box', ...at, halfX: o.halfX * wide, halfZ: o.halfZ * wide, yaw: o.yaw + Math.atan2(e[8], e[10]) };
      });
      this.parts.push({ mesh, solids: new Solids(list) });
    };

    // -------------------------------------------------------------- keel timbers
    {
      const parts: BufferGeometry[] = [];
      for (const x of [-HB + 1, -HB / 2, 0, HB / 2, HB - 1]) parts.push(slab(x - 0.3, 0, -HL, x + 0.3, 0.45, HL));
      this.keel = add(mergeSlabs(parts), this.timberMat, this.vessel);
    }

    // ------------------------------------------------------------ frames (posts)
    {
      const spacing = 5 * CUBIT;
      const d = ARK.door;
      /** Where it stands, and from where to where it reaches. */
      const posts: Array<[x: number, z: number, y0: number, y1: number]> = [];
      for (let z = -HL + 1; z <= HL - 1; z += spacing) {
        posts.push([IX - 0.15, z, 0, ARK.wallTop]);
        // Under and over the door, not across it.
        if (z > d.z0 - 0.3 && z < d.z1 + 0.3) posts.push([-IX + 0.15, z, 0, d.sill - 0.35], [-IX + 0.15, z, d.sill + d.height, ARK.wallTop]);
        else posts.push([-IX + 0.15, z, 0, ARK.wallTop]);
      }
      for (let x = -HB + 2; x <= HB - 2; x += spacing) {
        posts.push([x, -IZ + 0.15, 0, ARK.wallTop], [x, IZ - 0.15, 0, ARK.wallTop]);
      }
      // Reveal from the bow end toward the stern.
      posts.sort((a, b) => b[1] - a[1]);
      const geo = slab(-0.15, 0, -0.15, 0.15, ARK.wallTop, 0.15);
      this.geometries.push(geo);
      this.frames = new InstancedMesh(geo, this.timberMat, posts.length);
      const o = new Object3D();
      posts.forEach(([x, z, y0, y1], i) => {
        o.position.set(x, y0, z);
        o.scale.y = (y1 - y0) / ARK.wallTop;
        o.updateMatrix();
        this.frames.setMatrixAt(i, o.matrix);
      });
      each(this.frames);
      this.frames.instanceMatrix.needsUpdate = true;
      this.frames.castShadow = shadows;
      this.frames.receiveShadow = true;
      this.frameTotal = posts.length;
      this.frames.count = 0;
      this.vessel.add(this.frames);
    }

    // ------------------------------------------------------------- hull shell
    {
      const W = ARK.wall;
      const top = ARK.wallTop;
      const d = ARK.door;
      const p: BufferGeometry[] = [];
      // Bottom.
      p.push(slab(-HB, 0, -HL, HB, 0.45, HL));
      // Starboard (+X) wall.
      p.push(slab(HB - W, 0, -HL, HB, top, HL));
      // Port (-X) wall with the door opening.
      p.push(slab(-HB, 0, -HL, -HB + W, top, d.z0));
      p.push(slab(-HB, 0, d.z1, -HB + W, top, HL));
      p.push(slab(-HB, 0, d.z0, -HB + W, d.sill, d.z1));
      p.push(slab(-HB, d.sill + d.height, d.z0, -HB + W, top, d.z1));
      // End walls.
      p.push(slab(-HB, 0, -HL, HB, top, -HL + W, false));
      p.push(slab(-HB, 0, HL - W, HB, top, HL, false));
      this.shell = add(mergeSlabs(p), this.hullMat, this.vessel);
      p.length = 0;
      // Wales (rubbing strakes) at the storey lines and under the window gap.
      for (const y of [F1 - 0.35, F2 - 0.1, top - 0.35]) {
        p.push(slab(HB, y, -HL - 0.25, HB + 0.25, y + 0.35, HL + 0.25));
        p.push(slab(-HB - 0.25, y, -HL - 0.25, -HB, y + 0.35, d.z0));
        p.push(slab(-HB - 0.25, y, d.z1, -HB, y + 0.35, HL + 0.25));
        p.push(slab(-HB - 0.25, y, HL, HB + 0.25, y + 0.35, HL + 0.25, false));
        p.push(slab(-HB - 0.25, y, -HL - 0.25, HB + 0.25, y + 0.35, -HL, false));
      }
      // Vertical battens over the plank seams.
      for (let z = -HL + 2.3; z < HL - 1; z += 10 * CUBIT) {
        p.push(slab(HB, 0.45, z - 0.15, HB + 0.12, top, z + 0.15));
        if (z < d.z0 - 0.5 || z > d.z1 + 0.5) p.push(slab(-HB - 0.12, 0.45, z - 0.15, -HB, top, z + 0.15));
      }
      // Door frame.
      p.push(slab(-HB - 0.3, d.sill - 0.2, d.z0 - 0.35, -HB + W, d.sill + d.height + 0.3, d.z0));
      p.push(slab(-HB - 0.3, d.sill - 0.2, d.z1, -HB + W, d.sill + d.height + 0.3, d.z1 + 0.35));
      p.push(slab(-HB - 0.3, d.sill + d.height, d.z0, -HB + W, d.sill + d.height + 0.3, d.z1, false));
      this.trim = add(mergeSlabs(p), this.trimMat, this.vessel);
    }

    // ------------------------------------------------------------------ floors
    const outer: Rect = { x0: -IX, x1: IX, z0: -IZ, z1: IZ };
    const lowHole: Rect = { x0: ARK.rampLow.x0, x1: ARK.rampLow.x1, z0: ARK.rampLow.zBottom, z1: ARK.rampLow.zTop };
    const midHole: Rect = { x0: ARK.rampMid.x0, x1: ARK.rampMid.x1, z0: ARK.rampMid.zBottom, z1: ARK.rampMid.zTop };
    const floorRects: Array<{ y: number; rects: Rect[] }> = [
      { y: F0, rects: [outer] },
      { y: F1, rects: rectMinusHole(outer, lowHole) },
      { y: F2, rects: rectMinusHole(outer, midHole) },
    ];
    floorRects.forEach(({ y, rects }) => {
      const geo = mergeSlabs(rects.map((r) => slab(r.x0, y - 0.35, r.z0, r.x1, y, r.z1)));
      const m = add(geo, this.timberMat, this.vessel, true, true);
      m.visible = false;
      this.floors.push(m);
    });

    // ---------------------------------------------------- interior of each storey
    {
      const roomPitch = ARK.rooms.pitch;
      const roomDepth = ARK.rooms.depth;
      [F0, F1, F2].forEach((fy, storey) => {
        const g = new Group();
        g.name = `storey-${storey}`;
        const parts: BufferGeometry[] = [];
        // Rooms ("rooms shalt thou make in the ark", Genesis 6:14): partitions along both sides.
        for (let z = -IZ + roomPitch; z < IZ - 0.5; z += roomPitch) {
          for (const side of [-1, 1]) {
            if (storey === 1 && side < 0 && z > ARK.door.z0 - 3 && z < ARK.door.z1 + 3) continue;
            const x0 = side < 0 ? -IX : IX - roomDepth;
            const x1 = side < 0 ? -IX + roomDepth : IX;
            parts.push(slab(x0, fy, z - 0.08, x1, fy + STOREY_ROOM_H, z + 0.08, false));
            // A low trough at the back of each room.
            const tx = side < 0 ? -IX + 0.5 : IX - 0.5;
            parts.push(slab(tx - 0.35, fy, z + 0.8, tx + 0.35, fy + 0.55, z + roomPitch - 0.8));
          }
        }
        // Posts down the aisles, carrying the floor above.
        const storeyTop = storey < 2 ? ARK.floors[storey + 1] - 0.35 : ARK.wallTop;
        for (let z = -IZ + 6; z < IZ - 3; z += 20 * CUBIT) {
          for (const x of [-4.6, 4.6]) {
            parts.push(slab(x - 0.22, fy, z - 0.22, x + 0.22, storeyTop, z + 0.22));
          }
        }
        // Beams and joists under the floor above.
        const beamY = storeyTop - 0.34;
        // Beams and joists end at the opening for the ramp or the stair.
        const open = storey === 0 ? lowHole : storey === 1 ? midHole : { x0: ARK.hatch.x0, x1: ARK.hatch.x1, z0: ARK.hatch.zBottom, z1: ARK.hatch.zTop };
        const across = (y: number, z: number, half: number): void => {
          if (z > open.z0 - 0.3 && z < open.z1 + 0.3) {
            parts.push(slab(-IX, y, z - half, open.x0 - 0.1, storeyTop, z + half, false));
            parts.push(slab(open.x1 + 0.1, y, z - half, IX, storeyTop, z + half, false));
          } else parts.push(slab(-IX, y, z - half, IX, storeyTop, z + half, false));
        };
        for (let z = -IZ + 6; z < IZ - 3; z += 20 * CUBIT) across(beamY, z, 0.17);
        for (const x of [-4.6, 4.6]) parts.push(slab(x - 0.16, beamY - 0.2, -IZ, x + 0.16, storeyTop, IZ));
        for (let z = -IZ + 6 + 5 * CUBIT; z < IZ - 1; z += 5 * CUBIT) {
          if (Math.abs(((z + IZ - 6) / (20 * CUBIT)) % 1) < 0.05) continue;
          across(beamY + 0.12, z, 0.08);
        }
        add(mergeSlabs(parts), this.timberMat, g, false, true);
        g.visible = false;
        this.vessel.add(g);
        this.interiorParts.push(g);
      });
      // Interior ramps (in the lowest storey group so they appear with the second floor).
      const rp: BufferGeometry[] = [];
      const rl = ARK.rampLow;
      const rm = ARK.rampMid;
      const h = ARK.hatch;
      rp.push(rampSlab(rl.x0, rl.x1, rl.zTop, F1, rl.zBottom, F0));
      rp.push(rampSlab(rm.x0, rm.x1, rm.zBottom, F1, rm.zTop, F2));
      // Stair to the roof: a stringer slab plus steps.
      rp.push(rampSlab(h.x0, h.x1, h.zBottom, F2, h.zTop, ARK.roofY, 0.25));
      const steps = 14;
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const z0 = h.zBottom + (h.zTop - h.zBottom) * t0;
        const y0 = F2 + (ARK.roofY - F2) * t0;
        const tread = slab(h.x0, y0, z0, h.x1, y0 + (ARK.roofY - F2) / steps, z0 + (h.zTop - h.zBottom) / steps, false);
        // One walks up the slope below them.
        tread.userData.solid = false;
        rp.push(tread);
      }
      // Hand rails along the ramps.
      const railRuns: Array<[number, number, number, number, number, number]> = [
        [rl.x0, rl.x1, rl.zTop, F1, rl.zBottom, F0],
        [rm.x0, rm.x1, rm.zBottom, F1, rm.zTop, F2],
      ];
      for (const [x0, x1, zA, yA, zB, yB] of railRuns) {
        for (const x of [x0 - 0.08, x1 + 0.08]) rp.push(rampSlab(x - 0.05, x + 0.05, zA, yA + 1, zB, yB + 1, 0.1));
      }
      const rampGeo = mergeSlabs(rp);
      const ramps = add(rampGeo, this.timberMat, this.interiorParts[1], false, true);
      ramps.name = 'interior-ramps';

      this.hold = buildHold(u, q.level);
      this.hold.storeys.forEach((g, i) => this.interiorParts[i].add(g));
      this.hold.things.forEach(each);
    }

    // ------------------------------------------------- roof and the window gap
    {
      this.roof = new Group();
      this.roof.name = 'roof';
      const parts: BufferGeometry[] = [];
      const y0 = ARK.windowTop;
      const y1 = ARK.roofY;
      const h = ARK.hatch;
      const roofOuter: Rect = { x0: -HB - 0.4, x1: HB + 0.4, z0: -HL - 0.4, z1: HL + 0.4 };
      const hatchRect: Rect = { x0: h.x0, x1: h.x1, z0: h.zBottom, z1: h.zTop };
      for (const r of rectMinusHole(roofOuter, hatchRect)) parts.push(slab(r.x0, y0, r.z0, r.x1, y1, r.z1));
      // Low parapet rail around the roof walkway.
      const pr = 0.12;
      const ph = 0.75;
      parts.push(slab(-HB + 0.1, y1, -HL + 0.1, -HB + 0.1 + pr, y1 + ph, HL - 0.1));
      parts.push(slab(HB - 0.1 - pr, y1, -HL + 0.1, HB - 0.1, y1 + ph, HL - 0.1));
      parts.push(slab(-HB + 0.1, y1, -HL + 0.1, HB - 0.1, y1 + ph, -HL + 0.1 + pr, false));
      parts.push(slab(-HB + 0.1, y1, HL - 0.1 - pr, HB - 0.1, y1 + ph, HL - 0.1, false));
      // Hatch coaming.
      parts.push(slab(h.x0 - 0.15, y1, h.zBottom - 0.15, h.x1 + 0.15, y1 + 0.35, h.zBottom, false));
      parts.push(slab(h.x0 - 0.15, y1, h.zBottom, h.x0, y1 + 0.35, h.zTop));
      parts.push(slab(h.x1, y1, h.zBottom, h.x1 + 0.15, y1 + 0.35, h.zTop));
      add(mergeSlabs(parts), this.timberMat, this.roof);
      // Posts in the one-cubit window gap ("in a cubit shalt thou finish it above", Genesis 6:16).
      const postGeo = slab(-0.14, ARK.wallTop, -0.14, 0.14, ARK.windowTop, 0.14);
      this.geometries.push(postGeo);
      const posts: Array<[number, number]> = [];
      for (let z = -HL + 0.3; z <= HL - 0.3; z += 5 * CUBIT) posts.push([-HB + 0.22, z], [HB - 0.22, z]);
      for (let x = -HB + 2.5; x <= HB - 2.5; x += 5 * CUBIT) posts.push([x, -HL + 0.22], [x, HL - 0.22]);
      const windowPosts = new InstancedMesh(postGeo, this.trimMat, posts.length);
      const o = new Object3D();
      posts.forEach(([x, z], i) => {
        o.position.set(x, 0, z);
        o.updateMatrix();
        windowPosts.setMatrixAt(i, o.matrix);
      });
      windowPosts.instanceMatrix.needsUpdate = true;
      each(windowPosts);
      this.roof.add(windowPosts);
      // Lamplight in the gap, seen only from outside (the planes face outward).
      const gh = ARK.windowTop - ARK.wallTop;
      const gy = (ARK.windowTop + ARK.wallTop) / 2;
      const sides = [
        new PlaneGeometry(HL * 2 - 1, gh, 120).rotateY(Math.PI / 2).translate(HB - 0.42, gy, 0),
        new PlaneGeometry(HL * 2 - 1, gh, 120).rotateY(-Math.PI / 2).translate(-HB + 0.42, gy, 0),
        new PlaneGeometry(HB * 2 - 1, gh).translate(0, gy, HL - 0.42),
        new PlaneGeometry(HB * 2 - 1, gh).rotateY(Math.PI).translate(0, gy, -HL + 0.42),
      ];
      const gap = mergeSlabs(sides);
      gap.userData = {};
      const at = gap.getAttribute('position');
      const tint = new Float32Array(at.count * 3);
      for (let i = 0; i < at.count; i++) {
        // Brightest opposite each pair of lamps, and toward the underside of the roof.
        const d = ((((at.getZ(i) - LAMP_Z0) / LAMP_SPACING) % 1) + 1) % 1;
        const near = Math.min(d, 1 - d) * 2;
        const v = (0.22 + 0.78 * Math.pow(1 - near, 1.6)) * (at.getY(i) > gy ? 1 : 0.35);
        tint.set([v, v * (0.9 + 0.1 * (1 - near)), v * (0.8 + 0.2 * (1 - near))], i * 3);
      }
      gap.setAttribute('color', new BufferAttribute(tint, 3));
      add(gap, this.glowMat, this.roof, false, false);
      this.roof.visible = false;
      this.vessel.add(this.roof);
    }

    // -------------------------------------------------------------------- door
    {
      const d = ARK.door;
      // Hinged at its aft edge so the open leaf swings outward clear of the ramp.
      this.doorPivot = new Group();
      this.doorPivot.position.set(-HB - 0.15, d.sill, d.z0);
      const leaf = slab(-0.15, 0, 0, 0.15, d.height, d.z1 - d.z0);
      add(leaf, this.hullMat, this.doorPivot);
      this.vessel.add(this.doorPivot);
    }

    // ------------------------------------------------------- ramp and landing
    {
      this.rampGroup = new Group();
      const r = ARK.ramp;
      const l = ARK.landing;
      const parts: BufferGeometry[] = [];
      parts.push(rampSlab(r.xOuter, r.xInner, r.zLow, 0, r.zHigh, ARK.door.sill, 0.35));
      parts.push(slab(l.x0, ARK.door.sill - 0.35, l.z0, l.x1, ARK.door.sill, l.z1));
      // Cleats across the ramp.
      const cleats = 18;
      for (let i = 1; i < cleats; i++) {
        const t = i / cleats;
        const z = r.zLow + (r.zHigh - r.zLow) * t;
        const y = ARK.door.sill * t;
        parts.push(slab(r.xOuter, y, z - 0.06, r.xInner, y + 0.07, z + 0.06, false));
      }
      // Supports.
      for (let i = 1; i <= 4; i++) {
        const t = i / 4;
        const z = r.zLow + (r.zHigh - r.zLow) * t;
        const y = ARK.door.sill * t - 0.35;
        for (const x of [r.xOuter + 0.2, r.xInner - 0.2]) parts.push(slab(x - 0.15, 0, z - 0.15, x + 0.15, Math.max(0.1, y), z + 0.15));
      }
      for (const x of [l.x0 + 0.2, l.x1 - 0.2]) {
        for (const z of [l.z0 + 0.2, l.z1 - 0.2]) parts.push(slab(x - 0.15, 0, z - 0.15, x + 0.15, ARK.door.sill - 0.35, z + 0.15));
      }
      // Side rail on the outer edge.
      parts.push(rampSlab(r.xOuter - 0.1, r.xOuter, r.zLow, 1, r.zHigh, ARK.door.sill + 1, 0.1));
      add(mergeSlabs(parts), this.timberMat, this.rampGroup);
      this.rampGroup.visible = false;
      this.vessel.add(this.rampGroup);
    }

    // ------------------------------------------------------------- scaffolding
    {
      const parts: BufferGeometry[] = [];
      const off = 1.8;
      const levels = [3.5, 7.5, 11.5];
      for (const side of [-1, 1]) {
        const x = side * (HB + off);
        for (let z = -HL; z <= HL; z += 10 * CUBIT) {
          parts.push(slab(x - 0.12, 0, z - 0.12, x + 0.12, 14.5, z + 0.12));
          parts.push(slab(x - side * off - 0.1, 0, z - 0.1, x - side * off + 0.1, 0.01, z + 0.1));
        }
        for (const y of levels) {
          parts.push(slab(x - 0.1, y, -HL, x + 0.1, y + 0.18, HL));
          // Walking boards between the poles and the hull.
          parts.push(slab(Math.min(x, side * HB), y - 0.06, -HL, Math.max(x, side * HB), y, HL));
        }
      }
      for (const end of [-1, 1]) {
        const z = end * (HL + off);
        for (let x = -HB; x <= HB; x += 10 * CUBIT) parts.push(slab(x - 0.12, 0, z - 0.12, x + 0.12, 14.5, z + 0.12));
        for (const y of levels) parts.push(slab(-HB - off, y, z - 0.1, HB + off, y + 0.18, z + 0.1, false));
      }
      // Ladders.
      for (const [x, z] of [[-HB - off - 0.6, -30], [HB + off + 0.6, 25], [HB + off + 0.6, -50]] as const) {
        parts.push(slab(x - 0.05, 0, z - 0.4, x + 0.05, 12, z - 0.3));
        parts.push(slab(x - 0.05, 0, z + 0.3, x + 0.05, 12, z + 0.4));
        for (let y = 0.4; y < 12; y += 0.4) parts.push(slab(x - 0.04, y, z - 0.3, x + 0.04, y + 0.06, z + 0.3));
      }
      this.scaffold = add(mergeSlabs(parts), this.timberMat, this.vessel, true, false);
      this.scaffold.visible = false;
    }

    // ------------------------------------------------------------ site props
    this.siteBuild = buildSite(this.timberMat, barkMat, darkMat, ropeMat, q.level);
    this.site.add(this.siteBuild.group);
    this.site.visible = false;
    this.siteObstacles.push(...this.siteBuild.obstacles);

    // ------------------------------------------------------ walkable surfaces
    {
      const S = this.surfaces;
      const roofRect: Rect = { x0: -HB + 0.3, x1: HB - 0.3, z0: -HL + 0.3, z1: HL - 0.3 };
      const h = ARK.hatch;
      rectMinusHole(roofRect, { x0: h.x0, x1: h.x1, z0: h.zBottom, z1: h.zTop }).forEach((r, i) =>
        S.push(flat(`roof-${i}`, r, ARK.roofY, false)),
      );
      S.push(slope('stair-roof', h.x0, h.x1, h.zBottom, F2, h.zTop, ARK.roofY, true));
      rectMinusHole(outer, midHole).forEach((r, i) => S.push(flat(`third-${i}`, r, F2, true)));
      S.push(slope('ramp-mid', ARK.rampMid.x0, ARK.rampMid.x1, ARK.rampMid.zBottom, F1, ARK.rampMid.zTop, F2, true));
      rectMinusHole(outer, lowHole).forEach((r, i) => S.push(flat(`second-${i}`, r, F1, true)));
      S.push(slope('ramp-low', ARK.rampLow.x0, ARK.rampLow.x1, ARK.rampLow.zTop, F1, ARK.rampLow.zBottom, F0, true));
      S.push(flat('lower', outer, F0, true));

      // Door threshold, landing and boarding ramp (only while the ramp is out).
      this.doorSurface = flat('doorway', { x0: -HB - 0.2, x1: -IX + 0.3, z0: ARK.door.z0 + 0.4, z1: ARK.door.z1 - 0.4 }, F1, false);
      const l = ARK.landing;
      const landing = flat('landing', { x0: l.x0, x1: l.x1, z0: l.z0, z1: l.z1 }, ARK.door.sill, false);
      const r = ARK.ramp;
      const ramp = slope('ramp', r.xOuter, r.xInner, r.zLow, 0, r.zHigh, ARK.door.sill, false);
      this.rampSurfaces.push(this.doorSurface, landing, ramp);
      S.push(this.doorSurface, landing, ramp);
    }

    // ------------------------------------------------------------ interactables
    {
      const hullProxyGeo = new BoxGeometry(ARK.beam, ARK.height, ARK.length);
      hullProxyGeo.translate(0, ARK.height / 2, 0);
      const insideGeo = new BoxGeometry(IX * 2 - 0.2, ARK.wallTop - F0, IZ * 2 - 0.2);
      insideGeo.translate(0, (ARK.wallTop + F0) / 2, 0);
      this.geometries.push(hullProxyGeo, insideGeo);
      const hullProxy = new Mesh(hullProxyGeo, proxyMat);
      hullProxy.visible = false;
      const insideProxy = new Mesh(insideGeo, proxyInsideMat);
      insideProxy.visible = false;
      this.vessel.add(hullProxy, insideProxy);

      const vessel = this.vessel;
      const tmp = new Vector3();
      this.interactables.push(
        {
          id: 'ark',
          targets: [hullProxy],
          maxDistance: 900,
          isAvailable: (env) => OBJECT_AVAILABILITY.ark(env) && !this.viewerInside,
          anchor(out: Vector3, env: Readonly<EnvState>): boolean {
            const top = env.arkBuild > 0.93 ? ARK.roofY + 7 : ARK.wallTop * clamp01(env.arkBuild / 0.8) + 7;
            out.copy(tmp.set(0, top, 0)).applyMatrix4(vessel.matrix);
            return true;
          },
        },
        {
          id: 'ark-hold',
          targets: [insideProxy],
          maxDistance: 80,
          isAvailable: (env) => OBJECT_AVAILABILITY['ark-hold'](env) && this.viewerInside,
          anchor(out: Vector3): boolean {
            out.copy(tmp.set(0, F1 + 2.4, 0)).applyMatrix4(vessel.matrix);
            return true;
          },
        },
        {
          id: 'timber',
          targets: this.siteBuild.timberTargets,
          maxDistance: 90,
          isAvailable: OBJECT_AVAILABILITY.timber,
          anchor: (out: Vector3) => {
            out.set(22, 4.5, -32);
            this.siteBuild.group.localToWorld(out);
            return true;
          },
        },
        {
          id: 'planks-nails',
          targets: this.siteBuild.plankTargets,
          maxDistance: 90,
          isAvailable: OBJECT_AVAILABILITY['planks-nails'],
          anchor: (out: Vector3) => {
            out.set(14, 3, 3);
            this.siteBuild.group.localToWorld(out);
            return true;
          },
        },
      );
    }

  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const b = env.arkBuild;
    this.vessel.matrix.copy(ctx.ark.matrix);
    this.vessel.matrixWorldNeedsUpdate = true;

    // Construction stages.
    this.vessel.visible = b > 0.015;
    this.keel.visible = b > 0.015;
    this.frames.count = Math.round(this.frameTotal * clamp01((b - 0.05) / 0.3));
    this.buildY.value = b >= 0.999 ? 1e4 : -0.01 + (ARK.wallTop + 0.01) * smoothstep(0.35, 0.8, b);
    this.shell.visible = b > 0.35;
    this.trim.visible = b > 0.35;
    this.pitch.value = smoothstep(0.8, 0.9, b);
    this.trimPitch.value = this.pitch.value * 0.55;
    this.floors[0].visible = b > 0.42;
    this.floors[1].visible = b > 0.55;
    this.floors[2].visible = b > 0.7;
    this.interiorParts[0].visible = b > 0.6;
    this.interiorParts[1].visible = b > 0.68;
    this.interiorParts[2].visible = b > 0.78;
    this.roof.visible = b > 0.93;
    this.scaffold.visible = b > 0.05 && b < 0.97;
    this.site.visible = b > 0.015;
    this.siteBuild.chips.visible = env.work > 0.05 || b < 0.97;

    // Door and ramp.
    const ramp = ctx.ark.rampEnabled;
    this.doorOpen = ctx.jumped ? (ramp ? 1 : 0) : damp(this.doorOpen, ramp ? 1 : 0, 1.5, ctx.dt);
    this.doorPivot.rotation.y = -this.doorOpen * 1.6;
    this.doorPivot.visible = b > 0.93;
    const { yaw } = Object.assign(this.door, { yaw: this.doorPivot.rotation.y });
    this.door.x = this.doorPivot.position.x + Math.sin(yaw) * this.door.halfZ;
    this.door.z = this.doorPivot.position.z + Math.cos(yaw) * this.door.halfZ;
    this.rampGroup.visible = ramp;

    const built = b > 0.97;
    for (const s of this.surfaces) s.enabled = built;
    for (const s of this.rampSurfaces) s.enabled = built && ramp;

    this.viewerInside = ctx.viewer.inHold;
    // Lamps burn once the roof is on (see gfx/arkLight.ts).
    this.u.uLampOn.value = smoothstep(0.93, 0.97, b);
    this.u.uDoorOpen.value = this.doorOpen;
    this.hold.update(ctx.time);
    const glow = lerp(0.12, 1, smoothstep(0.2, 0.8, env.storm));
    this.glowMat.color.setRGB(1.0, 0.5, 0.18).multiplyScalar(glow);
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const t of this.textures) t.dispose();
    this.siteBuild.dispose();
    this.hold.dispose();
    this.geometries.length = 0;
    this.materials.length = 0;
    this.object.clear();
  }
}

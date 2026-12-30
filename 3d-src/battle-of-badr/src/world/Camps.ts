/**
 * Built things in the valley — all artistic reconstructions:
 *   - the two camps' tents (low, dark goat-hair tents for the believers; a
 *     larger camp with some dyed cloth for Quraysh), pitched as env.camp /
 *     env.qCamp rise, with baggage, saddles and fire pits,
 *   - the shelter (ʿarīsh) of palm trunks and fronds on the rise (reported by
 *     Ibn Ishaq; Sahih al-Bukhari 2915 speaks of a tent),
 *   - the wells of Badr (stone-lined shafts), the main well with a timber frame
 *     and pulley, and the basin (ḥawḍ) beside it,
 *   - small stone cairns marking information points (roads, viewpoint, field).
 * Also provides the walking obstacles and the inspectable proxies.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from 'three';
import type { FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { GeoBuilder, tint } from './geo';
import { basin } from './basin';
import { BASIN, DUNE, FAR_CAMP, FIELD, FIRES, NEAR_CAMP, SHELTER, TENTS, WELLS, type TentDef } from './layout';
import { terrainHeight } from './terrainHeight';
import { BUILD_GLSL, patchSurface } from './shaders';
import { wellShaft } from './wellShaft';

export interface CampsOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Information points marked by small cairns (x, z). */
export const CAIRNS = {
  valley: [-210, -170] as [number, number],
  roadMedina: [268, -548] as [number, number],
  roadMecca: [276, 612] as [number, number],
};

/** Saddles and bags lying about a tent. */
function baggage(t: TentDef): Array<{ x: number; z: number; yaw: number }> {
  const rand = mulberry32(Math.round(t.x * 13 + t.z * 7));
  return Array.from({ length: t.side === 0 ? 2 : 3 }, () => {
    const a = rand() * Math.PI * 2;
    const r = Math.max(t.halfX, t.halfZ) + 1.4 + rand() * 1.5;
    return { x: t.x + Math.cos(a) * r, z: t.z + Math.sin(a) * r, yaw: rand() * 3 };
  });
}

/**
 * A low tent: a sloping roof cloth over a ridge, a back wall, side flaps and
 * an open front with two poles. Built in world space, standing on the ground.
 * `aBase` holds the ground height so the shader can pitch/strike it (uPitch).
 */
function tentGeometry(t: TentDef): BufferGeometry {
  const g = new GeoBuilder();
  const base = terrainHeight(t.x, t.z);
  const c = Math.cos(t.yaw);
  const s = Math.sin(t.yaw);
  // Local (lx along width, lz along depth: front at +halfZ) → world.
  const P = (lx: number, ly: number, lz: number): [number, number, number] => [t.x + lx * c + lz * s, base + ly, t.z - lx * s + lz * c];
  const W = t.halfX;
  const D = t.halfZ;
  const H = t.height;
  const eave = H * 0.42;
  const pos: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  // One skin of woven strips, hanging a little between its poles; its inside is darkened in the shader.
  const strip = [1, 0.86, 1.06, 0.8, 0.96, 1.1, 0.84, 1.02];
  const sheet = (nu: number, nv: number, at: (u: number, v: number) => [number, number, number], shade: (v: number) => number, turn = true): void => {
    const first = pos.length / 3;
    for (let b = 0; b <= nv; b++) {
      for (let a = 0; a <= nu; a++) {
        pos.push(...P(...at(a / nu, b / nv)));
        const k = tint(t.color, shade(b / nv));
        col.push(k.r, k.g, k.b);
      }
    }
    for (let b = 0; b < nv; b++) {
      for (let a = 0; a < nu; a++) {
        const k = first + b * (nu + 1) + a;
        const [p, q] = turn ? [k + 1, k + nu + 1] : [k + nu + 1, k + 1];
        index.push(k, p, q, q, p, k + nu + 2);
      }
    }
  };
  const nu = 12;
  /** The cloth's height over (u across the width, z in depth) before it sags. */
  const roofY = (z: number): number => (z >= 0 ? H + (eave - H) * (z / D) : H + (eave * 0.55 - H) * (-z / D));
  const sag = (u: number): number => (0.5 - 0.5 * Math.cos(u * Math.PI * 4)) * H * 0.075;
  const widen = (z: number): number => W * (1 + 0.05 * Math.min(1, Math.abs(z) / D));
  // Roof: from the front eave up over the ridge and down to the back eave.
  sheet(
    nu,
    16,
    (u, v) => {
      const z = D - v * D * 2;
      const k = Math.abs(z) / D;
      return [(u * 2 - 1) * widen(z), roofY(z) - sag(u) * (0.45 + 0.55 * k) - Math.sin(k * Math.PI) * H * 0.06, z];
    },
    (v) => strip[Math.floor(v * 7.99)],
  );
  // Back wall down to the ground, in shallow folds.
  sheet(
    nu,
    3,
    (u, v) => [(u * 2 - 1) * W * 1.05, (eave * 0.55 - sag(u)) * (1 - v), -D * (1 + 0.02 * v) - Math.sin(u * 37) * 0.05 * v],
    (v) => 0.86 - v * 0.12,
  );
  // Side flaps from the edge of the roof to the ground, drawn back at the front.
  for (const sx of [-1, 1]) {
    sheet(
      8,
      4,
      (u, v) => {
        const z = D * 0.72 - u * D * 1.72;
        return [sx * (widen(z) + Math.sin(u * 23) * 0.05 * v), roofY(z) * (1 - v), z];
      },
      (v) => 0.92 - v * 0.14,
      sx < 0,
    );
  }
  const skin = new BufferGeometry();
  skin.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  skin.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  skin.setIndex(index);
  skin.computeVertexNormals();
  const roof = skin.toNonIndexed();
  skin.dispose();
  g.addColored(roof);
  // Poles and guy ropes' pegs.
  const wood = tint(0x5d4632);
  for (const sx of [-0.6, 0.6]) {
    const [px, , pz] = P(sx * W, 0, D);
    g.cylinder(px, base + eave / 2, pz, 0.04, 0.05, eave, 5, wood);
  }
  const [cx, , cz] = P(0, 0, 0);
  g.cylinder(cx, base + H / 2, cz, 0.045, 0.055, H, 5, wood);
  // Bedding rolls and bags at the back, and saddles and baggage outside (pitched and struck with the tent).
  const [bx, , bz] = P(-W * 0.4, 0, -D * 0.6);
  g.box(bx, base + 0.18, bz, 0.9, 0.35, 0.5, t.yaw, tint(0x8a7356));
  baggage(t).forEach(({ x, z, yaw }, i) => g.box(x, terrainHeight(x, z) + 0.2, z, 0.8, 0.4, 0.55, yaw, tint([0x7a5f42, 0x6b4a32, 0x9a8160][i % 3])));
  const geo = g.build()!;
  const n = geo.getAttribute('position').count;
  const aBase = new Float32Array(n).fill(base);
  geo.setAttribute('aBase', new BufferAttribute(aBase, 1));
  return geo;
}

export class Camps implements SceneModule {
  readonly object = new Group();
  readonly obstacles: Obstacle[] = [];
  readonly interactables: Interactable[] = [];

  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly shafts: Array<ReturnType<typeof wellShaft>> = [];
  private readonly nearTentMat: MeshStandardMaterial;
  private readonly farTentMat: MeshStandardMaterial;
  private readonly pitchNear = { value: 0 };
  private readonly pitchFar = { value: 0 };
  private readonly shelter: Group;
  private shelterShown = 1;

  constructor(opts: CampsOptions) {
    this.object.name = 'camps';
    const q = opts.quality;
    const rand = mulberry32(1702);

    // ---- Tents -------------------------------------------------------------------
    const tentMat = (pitch: { value: number }, key: string) => {
      const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: 2 });
      m.customProgramCacheKey = () => key;
      m.onBeforeCompile = (shader) => {
        shader.uniforms.uPitch = pitch;
        shader.uniforms.uWet = opts.uniforms.uWet;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float aBase;\nuniform float uPitch;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y = aBase - 0.6 * (1.0 - smoothstep(0.0, 0.15, uPitch)) + (transformed.y - aBase) * max(uPitch, 0.001);');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uWet;')
          .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= (1.0 - uWet * 0.25) * (gl_FrontFacing ? 1.0 : 0.55);');
      };
      this.materials.push(m);
      return m;
    };
    this.nearTentMat = tentMat(this.pitchNear, 'bd-tent-near');
    this.farTentMat = tentMat(this.pitchFar, 'bd-tent-far');
    for (const side of [0, 1] as const) {
      const geos = TENTS.filter((t) => t.side === side).map((t) => tentGeometry(t));
      const merged = mergeAll(geos);
      this.geometries.push(merged);
      const mesh = new Mesh(merged, side === 0 ? this.nearTentMat : this.farTentMat);
      mesh.castShadow = q.shadows;
      mesh.receiveShadow = q.shadows;
      this.object.add(mesh);
    }
    for (const t of TENTS) {
      this.obstacles.push({ kind: 'box', x: t.x, z: t.z, halfX: t.halfX * 1.05 + 0.05, halfZ: t.halfZ * 1.02 + 0.07, yaw: t.yaw, top: terrainHeight(t.x, t.z) + t.height + 0.05 });
      for (const b of baggage(t)) this.obstacles.push({ kind: 'box', x: b.x, z: b.z, halfX: 0.4, halfZ: 0.28, yaw: b.yaw, top: terrainHeight(b.x, b.z) + 0.4 });
    }

    // ---- Stone: wells, basin, fire pits, cairns ----------------------------------
    const stone = new GeoBuilder();
    const wood = new GeoBuilder();
    for (const w of WELLS) {
      const y = terrainHeight(w.x, w.z);
      const r = w.main ? 1.25 : 1.0;
      // Ring wall of rough stones.
      const ring: Array<readonly [number, number]> = [[r - 0.32, 0], [r, 0], [r + 0.05, 0.35], [r - 0.02, 0.72], [r - 0.3, 0.75], [r - 0.32, 0.4], [r - 0.34, -0.6]];
      stone.lathe(w.x, y - 0.05, w.z, ring, 28, tint(0x9a8a74, 0.95 + rand() * 0.1));
      const shaft = wellShaft({ x: w.x, y, z: w.z }, r - 0.34, 5, tint(0x9a8a74), 0.1);
      this.shafts.push(shaft);
      this.object.add(shaft.object);
      this.obstacles.push({ kind: 'circle', x: w.x, z: w.z, r: r + 0.1, top: y + 0.75 });
      if (w.main) {
        this.obstacles.push({ kind: 'box', x: w.x, z: w.z, halfX: 1.46, halfZ: 0.2, yaw: 0, top: y + 2.55 });
        // Timber frame with a pulley and a leather bucket.
        const dark = tint(0x5b432f);
        wood.cylinder(w.x - 1.35, y + 1.25, w.z, 0.07, 0.09, 2.5, 6, dark);
        wood.cylinder(w.x + 1.35, y + 1.25, w.z, 0.07, 0.09, 2.5, 6, dark);
        wood.cylinder(w.x, y + 2.45, w.z, 0.06, 0.06, 2.9, 6, dark, 0, 0, Math.PI / 2);
        wood.cylinder(w.x, y + 2.3, w.z, 0.18, 0.18, 0.08, 10, tint(0x6e543a), 0, 0, Math.PI / 2);
        wood.cylinder(w.x + 0.15, y + 1.3, w.z, 0.004, 0.004, 1.9, 3, tint(0x8f7a5c));
        wood.cylinder(w.x + 0.15, y + 0.25, w.z, 0.16, 0.12, 0.28, 8, tint(0x4a3324));
      }
    }
    // The basin beside the main well.
    const hawd = basin({ x: BASIN.center[0], z: BASIN.center[1], halfX: BASIN.halfX, halfZ: BASIN.halfZ, yaw: BASIN.yaw }, terrainHeight, q.shadows);
    this.shafts.push(hawd);
    this.object.add(hawd.object);
    this.obstacles.push({ kind: 'box', x: BASIN.center[0], z: BASIN.center[1], halfX: BASIN.halfX + 0.95, halfZ: BASIN.halfZ + 0.95, yaw: BASIN.yaw, top: terrainHeight(BASIN.center[0], BASIN.center[1]) + 0.65 });
    for (const f of FIRES) {
      const y = terrainHeight(f.x, f.z);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        stone.box(f.x + Math.cos(a) * 0.7, y + 0.1, f.z + Math.sin(a) * 0.7, 0.28, 0.22, 0.24, a, tint(0x6f6458, 0.8 + rand() * 0.3));
      }
      wood.cylinder(f.x, y + 0.1, f.z, 0.06, 0.07, 0.9, 5, tint(0x2e241c), 0.4, Math.PI / 2, 0);
      wood.cylinder(f.x, y + 0.13, f.z, 0.06, 0.07, 0.9, 5, tint(0x2e241c), 2.0, Math.PI / 2, 0);
      this.obstacles.push({ kind: 'circle', x: f.x, z: f.z, r: 0.92, top: y + 0.4 });
    }
    for (const [x, z] of Object.values(CAIRNS)) {
      const y = terrainHeight(x, z);
      let h = 0;
      for (let i = 0; i < 7; i++) {
        const sz = 0.75 - i * 0.08;
        stone.box(x + (rand() - 0.5) * 0.15, y + h + sz * 0.3, z + (rand() - 0.5) * 0.15, sz, sz * 0.6, sz * 0.9, rand() * 3, tint(0x8c7c68, 0.85 + rand() * 0.25));
        h += sz * 0.55;
      }
      this.obstacles.push({ kind: 'circle', x, z, r: 0.62, top: y + h + 0.2 });
    }

    const stoneMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
    patchSurface(stoneMat, {
      uniforms: opts.uniforms,
      key: 'bd-stone',
      functions: BUILD_GLSL,
      albedo: 'float hh;\n  thAlbedo = th_build(vThWorld, thWN, hh);\n  thBump = hh;',
      bumpScale: 0.6,
      detailOctaves: q.detailOctaves,
      dustAmount: 0.3,
      wetAmount: 0.35,
    });
    const woodMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    this.materials.push(stoneMat, woodMat);
    for (const [b, m] of [[stone, stoneMat], [wood, woodMat]] as const) {
      const g = b.build();
      if (!g) continue;
      this.geometries.push(g);
      const mesh = new Mesh(g, m);
      mesh.castShadow = q.shadows;
      mesh.receiveShadow = q.shadows;
      this.object.add(mesh);
    }

    // ---- The shelter (ʿarīsh) ----------------------------------------------------
    this.shelter = new Group();
    {
      const sb = new GeoBuilder();
      const [sx, sz] = SHELTER.center;
      const y = terrainHeight(sx, sz);
      const trunk = tint(0x6a5340);
      const H = SHELTER.height;
      for (const dx of [-1, 1]) {
        for (const dz of [-1, 1]) {
          const px = sx + dx * SHELTER.halfX;
          const pz = sz + dz * SHELTER.halfZ;
          sb.cylinder(px, y + H / 2, pz, 0.11, 0.14, H + 0.1, 7, trunk);
          this.obstacles.push({ kind: 'circle', x: px, z: pz, r: 0.2, top: y + H });
        }
      }
      this.obstacles.push({ kind: 'box', x: sx, z: sz, halfX: SHELTER.halfX + 0.55, halfZ: SHELTER.halfZ + 0.75, yaw: 0, from: y + H - 0.1, top: y + H + 0.35 });
      // Beams and a roof of palm fronds (overlapping, slightly ragged).
      sb.box(sx, y + H, sz - SHELTER.halfZ, SHELTER.halfX * 2 + 0.4, 0.14, 0.14, 0, trunk);
      sb.box(sx, y + H, sz + SHELTER.halfZ, SHELTER.halfX * 2 + 0.4, 0.14, 0.14, 0, trunk);
      const frond = [0x8c7a4c, 0x9c8a58, 0x7a6a42, 0xa8945f];
      for (let i = 0; i < 16; i++) {
        const lx = -SHELTER.halfX - 0.3 + (i / 15) * (SHELTER.halfX * 2 + 0.6);
        sb.box(sx + lx, y + H + 0.12 + (i % 2) * 0.04, sz, 0.42, 0.05, SHELTER.halfZ * 2 + 1.0 + rand() * 0.4, 0.04 * (rand() - 0.5), tint(frond[i % 4], 0.9 + rand() * 0.2), 0.03 * (rand() - 0.5), 0.05 * (rand() - 0.5));
      }
      // A mat on the floor.
      sb.box(sx, y + 0.03, sz, SHELTER.halfX * 1.4, 0.04, SHELTER.halfZ * 1.3, 0, tint(0xa58a62));
      const g = sb.build()!;
      this.geometries.push(g);
      const mesh = new Mesh(g, woodMat);
      mesh.castShadow = q.shadows;
      mesh.receiveShadow = q.shadows;
      this.shelter.add(mesh);
    }
    this.object.add(this.shelter);

    // ---- Inspectable proxies ------------------------------------------------------
    const proxyMat = new MeshBasicMaterial({ visible: false });
    this.materials.push(proxyMat);
    const proxy = (geo: BufferGeometry, x: number, y: number, z: number, yaw = 0): Mesh => {
      this.geometries.push(geo);
      const m = new Mesh(geo, proxyMat);
      m.position.set(x, y, z);
      m.rotation.y = yaw;
      m.updateMatrixWorld();
      this.object.add(m);
      return m;
    };
    const wellProxies = WELLS.map((w) => proxy(new CylinderGeometry(w.main ? 1.6 : 1.3, w.main ? 1.6 : 1.3, w.main ? 3 : 1.2, 8), w.x, terrainHeight(w.x, w.z) + (w.main ? 1.4 : 0.5), w.z));
    wellProxies.push(proxy(new BoxGeometry(BASIN.halfX * 2 + 0.6, 0.8, BASIN.halfZ * 2 + 0.6), BASIN.center[0], terrainHeight(BASIN.center[0], BASIN.center[1]) + 0.3, BASIN.center[1], BASIN.yaw));
    const mainWell = WELLS[0];
    this.interactables.push({
      id: 'wells',
      targets: wellProxies,
      maxDistance: 140,
      isAvailable: () => true,
      anchor: (out, env) => {
        if (env.ranks > 0.4 && env.gather < 0.5) return false;
        out.set(mainWell.x, terrainHeight(mainWell.x, mainWell.z) + 4.2, mainWell.z);
        return true;
      },
    });
    const [shx, shz] = SHELTER.center;
    const shy = terrainHeight(shx, shz);
    this.interactables.push({
      id: 'shelter',
      targets: [proxy(new BoxGeometry(SHELTER.halfX * 2 + 0.6, SHELTER.height + 0.5, SHELTER.halfZ * 2 + 0.6), shx, shy + SHELTER.height / 2, shz)],
      maxDistance: 160,
      isAvailable: (env) => env.camp > 0.5,
      anchor: (out, env) => {
        if (env.camp < 0.6) return false;
        out.set(shx, shy + SHELTER.height + 2.2, shz);
        return true;
      },
    });
    const tentProxies = (side: 0 | 1) =>
      TENTS.filter((t) => t.side === side).map((t) => proxy(new BoxGeometry(t.halfX * 2, t.height, t.halfZ * 2), t.x, terrainHeight(t.x, t.z) + t.height / 2, t.z, t.yaw));
    this.interactables.push({
      id: 'near-camp',
      targets: tentProxies(0),
      maxDistance: 200,
      isAvailable: (env) => env.camp > 0.5,
      anchor: (out, env) => {
        if (env.camp < 0.6 || (env.ranks > 0.3 && env.gather < 0.5)) return false;
        out.set(NEAR_CAMP.center[0], terrainHeight(NEAR_CAMP.center[0], NEAR_CAMP.center[1]) + 5, NEAR_CAMP.center[1] - 20);
        return true;
      },
    });
    this.interactables.push({
      id: 'far-camp',
      targets: tentProxies(1),
      maxDistance: 320,
      isAvailable: (env) => env.qCamp > 0.5,
      anchor: (out, env) => {
        if (env.qCamp < 0.6) return false;
        out.set(FAR_CAMP.center[0], terrainHeight(FAR_CAMP.center[0], FAR_CAMP.center[1]) + 7, FAR_CAMP.center[1]);
        return true;
      },
    });
    // The dune: a long box along its crest.
    {
      const [ax, az] = DUNE.a;
      const [bx, bz] = DUNE.b;
      const len = Math.hypot(bx - ax, bz - az);
      const yaw = -Math.atan2(bz - az, bx - ax);
      const mx = (ax + bx) / 2;
      const mz = (az + bz) / 2;
      const dp = proxy(new BoxGeometry(len * 0.8, DUNE.height, DUNE.halfWidth * 1.2), mx, terrainHeight(mx, mz) - DUNE.height * 0.4, mz, yaw);
      this.interactables.push({
        id: 'dune',
        targets: [dp],
        maxDistance: 600,
        isAvailable: () => true,
        anchor: (out, env) => {
          if (env.ranks > 0.3 && env.rout < 0.9) return false;
          out.set(mx - 60, terrainHeight(mx - 60, mz + 4) + 7, mz + 4);
          return true;
        },
      });
    }
    // The field between the lines.
    {
      const [fx, fz] = FIELD.center;
      const fp = proxy(new BoxGeometry(FIELD.halfX * 2, 2.2, FIELD.halfZ * 2), fx, terrainHeight(fx, fz) + 0.6, fz);
      this.interactables.push({
        id: 'field',
        targets: [fp],
        maxDistance: 500,
        isAvailable: () => true,
        anchor: (out, env) => {
          if (env.clash > 0.05 && env.rout < 0.9) return false;
          out.set(fx, terrainHeight(fx, fz) + 6, fz);
          return true;
        },
      });
    }
    const cairn = (id: 'valley' | 'road-medina' | 'road-mecca', [x, z]: [number, number]) => {
      const y = terrainHeight(x, z);
      this.interactables.push({
        id,
        targets: [proxy(new CylinderGeometry(1.2, 1.4, 3.2, 6), x, y + 1.4, z)],
        maxDistance: 160,
        isAvailable: () => true,
        anchor: (out) => {
          out.set(x, y + 4.4, z);
          return true;
        },
      });
    };
    cairn('valley', CAIRNS.valley);
    cairn('road-medina', CAIRNS.roadMedina);
    cairn('road-mecca', CAIRNS.roadMecca);
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    // Tents are pitched as the camps are set up (the Meccan camp is left standing, abandoned, afterwards).
    this.pitchNear.value = smoothstep(0, 1, env.camp);
    this.pitchFar.value = smoothstep(0, 1, env.qCamp);
    const show = env.camp > 0.4 ? 1 : 0;
    if (show !== this.shelterShown) {
      this.shelterShown = show;
      this.shelter.visible = show === 1;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    for (const s of this.shafts) s.dispose();
    this.object.clear();
  }
}

function mergeAll(geos: BufferGeometry[]): BufferGeometry {
  // All tent geometries share attributes (position, normal, color, aBase).
  let total = 0;
  for (const g of geos) total += g.getAttribute('position').count;
  const names = ['position', 'normal', 'color', 'aBase'] as const;
  const out = new BufferGeometry();
  for (const name of names) {
    const size = geos[0].getAttribute(name).itemSize;
    const arr = new Float32Array(total * size);
    let o = 0;
    for (const g of geos) {
      const a = g.getAttribute(name).array as Float32Array;
      arr.set(a, o);
      o += a.length;
    }
    out.setAttribute(name, new BufferAttribute(arr, size));
  }
  for (const g of geos) g.dispose();
  out.computeBoundingSphere();
  return out;
}

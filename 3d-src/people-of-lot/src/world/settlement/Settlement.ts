import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { blockRings, heap, mud, pole } from '../../build/kit';
import { type SurfaceKind, createSurface } from '../../build/surfaces';
import { type Obstacle, boulder, tilted } from '../../controls/obstacles';
import { clamp01 } from '../../core/math';
import { createRng } from '../../core/noise';
import type { DestructionState, FrameContext, QualityProfile } from '../../core/types';
import { buildRock } from '../../plants/geometry';
import { GLSL_RUIN, TIMING, fallenStonePlacements } from '../destruction';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type Building, LOCATIONS, toWorld, TOWN_REACH } from '../layout';
import { type RuinBlock, aftermathGround, ruinBlocks, ruinFragments, turnedBlock } from '../ruins';
import type { SharedUniforms } from '../sharedUniforms';
import { TownBuilder } from './TownBuilder';
import { earthMaterial } from './earth';
import { castAsSheet } from '../../gfx/shadowOffset';
import { UNIT_PARS } from './units';

export interface SettlementOptions {
  shared: SharedUniforms;
  quality: QualityProfile;
  grid: HeightGrid;
}

/** Beyond this distance the small things of a tile (jars, planks, window bars) are left out. */
const FINE_RANGE = 150;

/** Doorway of a building in world space, with the outward normal. */
export function doorWorld(b: Building): { x: number; z: number; nx: number; nz: number } {
  const [lx, lz, nx, nz] = [
    [b.doorOffset, -b.d / 2, 0, -1],
    [b.w / 2, b.doorOffset, 1, 0],
    [b.doorOffset, b.d / 2, 0, 1],
    [-b.w / 2, b.doorOffset, -1, 0],
  ][b.doorSide];
  const [x, z] = toWorld(b, lx, lz);
  const [ex, ez] = toWorld(b, lx + nx, lz + nz);
  return { x, z, nx: ex - x, nz: ez - z };
}

/** Pieces of the aftermath rise with the ground they lie on, once it has turned over. */
const RUIN_PARS = `
${GLSL_RUIN}
uniform float uRuin;
float ruinLift(vec2 xz) { return ruinSample(xz).x * (uRuin - 1.0) - (1.0 - smoothstep(0.45, 0.96, uRuin)) * 3.4; }
`;

/** One block of the turned land: uneven sides showing its layers upside down, and a rough top that was its underside. */
function brokenBlock(b: RuinBlock, around: number): THREE.BufferGeometry {
  const { pos, deep, rings } = turnedBlock(b, around);
  const idx: number[] = [];
  for (let r = 0; r < rings - 1; r++) {
    for (let i = 0; i < around; i++) {
      const p = r * around + i;
      const q = r * around + ((i + 1) % around);
      idx.push(p, p + around, q, q, p + around, q + around);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aDepth', new THREE.Float32BufferAttribute(deep, 1));
  geo.setIndex(idx);
  geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(b.tilt, b.yaw, b.roll, 'YXZ')).setPosition(b.x, b.y, b.z));
  geo.computeVertexNormals();
  return geo;
}

/** A mud brick broken in its fall: a box about one and a half long, its corners knocked off. */
function brokenBrick(): THREE.BufferGeometry {
  const rng = createRng(53);
  const box = new THREE.BoxGeometry(1.5, 0.8, 1, 2, 1, 2);
  const p = box.getAttribute('position');
  const moved = new Map<string, [number, number, number]>();
  for (let i = 0; i < p.count; i++) {
    const at = [p.getX(i), p.getY(i), p.getZ(i)];
    const key = at.map((v) => v.toFixed(2)).join();
    // One end is broken off askew, the rest only worn.
    const wear = at[0] > 0.1 ? 0.34 : 0.13;
    const to = moved.get(key) ?? [at[0] * (1 - rng() * wear), at[1] * (1 - rng() * wear * 0.8), at[2] * (1 - rng() * wear)];
    moved.set(key, to as [number, number, number]);
    p.setXYZ(i, to[0], to[1], to[2]);
  }
  const g = box.toNonIndexed();
  box.dispose();
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  const n = g.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) col.fill(0.8 + rng() * 0.3, i * 3, i * 3 + 9);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/**
 * The township and what is left of it: the standing buildings, then broken
 * walls, rubble and the fallen stones. Architecture and
 * materials are a plausible artistic reconstruction only.
 */
export class Settlement {
  readonly object = new THREE.Group();
  readonly lamp: THREE.PointLight;
  readonly smokeSources: THREE.Vector3[];
  /** The standing township. It rides on the plate of land that is turned over (see Plate). */
  readonly standing = new THREE.Group();
  /** What is solid of it: of the standing township, and among its ruins what `ruinObstacles` does not know of. */
  readonly solids: readonly Obstacle[];
  readonly solidsAfter: Obstacle[] = [];
  private readonly ruins = new THREE.Group();
  private readonly fine: Array<{ mesh: THREE.Mesh; x: number; z: number }> = [];
  private readonly fallen: THREE.InstancedMesh;
  private rubble: { mesh: THREE.InstancedMesh; all: number; casts: boolean } | null = null;
  private readonly fallenTotal: number;
  private readonly disposables: Array<{ dispose(): void }> = [];
  private moving = false;

  constructor(opts: SettlementOptions) {
    this.object.name = 'Settlement';
    const { shared, quality, grid } = opts;

    // ------------------------------------------------------------ the standing township
    const town = new TownBuilder(grid, quality.level);
    this.smokeSources = town.smoke.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    this.solids = town.solids;
    const units = town.out.texture();
    const uniforms = {
      uUnits: { value: units },
      uRuinMap: shared.uRuinMap,
      uRuinBounds: shared.uRuinBounds,
      uOverturn: shared.uOverturn,
      uLoose: shared.uLoose,
      uUpheave: shared.uUpheave,
      uShake: shared.uShake,
      uTime: shared.uTime,
      uWindowGlow: shared.uWindowGlow,
    };
    const materials = new Map<SurfaceKind, THREE.Material>();
    const material = (kind: SurfaceKind): THREE.Material => {
      let m = materials.get(kind);
      if (!m) {
        const glows = kind === 'dark';
        m = createSurface(shared, kind, {
          uniforms,
          vertexPars: UNIT_PARS + (glows ? 'attribute float aGlow;\nvarying float vGlow;\nvarying float vSeed;' : ''),
          vertexNormal: 'unitInit();\nobjectNormal = unitR * objectNormal;',
          above: 'position.y - unitAt.y - 0.22',
          vertexPosition: `transformed = unitPosition(transformed);${glows ? '\nvGlow = aGlow;\nvSeed = unitTurn.y;' : ''}`,
          fragmentPars: glows ? 'varying float vGlow;\nvarying float vSeed;\nuniform float uWindowGlow;\nuniform float uOverturn;\nuniform float uTime;' : '',
          emissive: glows
            ? `{
              // Oil lamps inside: warmest low in the opening, breathing a little.
              float low = 1.0 - smoothstep(0.0, 2.4, fract(vSetUv.y * 0.5) * 2.0);
              float flicker = 0.86 + 0.14 * sin(uTime * 5.3 + vSeed * 60.0) * sin(uTime * 3.1 + vSeed * 90.0);
              totalEmissiveRadiance += mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.62, 0.28), low) * 2.4 * vGlow * uWindowGlow * flicker * (1.0 - smoothstep(0.0, 0.12, uOverturn));
            }`
            : '',
        });
        materials.set(kind, m);
        this.disposables.push(m);
      }
      return m;
    };
    const depths = [false, true].map((sheet) => {
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      // Cloth hangs in single sheets: moved off the light so that it does not shade itself in stripes.
      if (sheet) Object.assign(depth, { polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 4 });
      depth.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${UNIT_PARS}`)
          .replace('#include <begin_vertex>', 'unitInit();\nvec3 transformed = unitPosition(position);');
      };
      return depth;
    });
    this.disposables.push(...depths, units);
    this.standing.name = 'Township';
    for (const b of town.out.build()) {
      const mesh = new THREE.Mesh(b.geometry, material(b.kind));
      mesh.name = `town-${b.kind}-${b.tier}`;
      mesh.castShadow = b.kind !== 'dark' && (b.tier === 'main' || quality.level === 'high');
      mesh.receiveShadow = true;
      mesh.customDepthMaterial = depths[mesh.material.side === THREE.DoubleSide ? 1 : 0];
      mesh.matrixAutoUpdate = false;
      if (b.tier === 'fine') this.fine.push({ mesh, x: b.x, z: b.z });
      this.standing.add(mesh);
      this.disposables.push(b.geometry);
    }

    this.buildRuins(shared, quality);

    // ------------------------------------------------------------ fallen stones
    const stoneGeo = buildRock(1);
    const stoneMat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, vertexColors: true });
    stoneMat.name = 'FallenStones';
    this.liftWithGround(stoneMat, shared);
    this.fallenTotal = quality.level === 'high' ? 1100 : quality.level === 'medium' ? 700 : 300;
    this.fallen = new THREE.InstancedMesh(stoneGeo, stoneMat, this.fallenTotal);
    this.fallen.name = 'FallenStones';
    // Baked clay: dark on the outside, red where it has broken.
    const stoneCols = [0xd99a74, 0xb98062, 0xe8a679, 0xa3735c, 0xcf8a66].map((h) => new THREE.Color(h));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const rng = createRng(99);
    fallenStonePlacements(this.fallenTotal).forEach((p, i) => {
      e.set(rng() * 6, p.rot, rng() * 6);
      q.setFromEuler(e);
      const s = p.scale * 0.8;
      m4.compose(new THREE.Vector3(p.x, aftermathGround(p.x, p.z) + s * 0.12, p.z), q, new THREE.Vector3(s, s * (0.8 + rng() * 0.4), s * (0.8 + rng() * 0.4)));
      this.fallen.setMatrixAt(i, m4);
      // The smallest are stepped over.
      if (s > 0.28) this.solidsAfter.push(boulder('ruin', new THREE.Vector3().setFromMatrixPosition(m4), q, new THREE.Vector3().setFromMatrixScale(m4)));
      this.fallen.setColorAt(i, stoneCols[i % stoneCols.length]);
    });
    this.fallen.count = 0;
    this.fallen.castShadow = quality.level === 'high';
    this.fallen.receiveShadow = true;
    this.fallen.frustumCulled = false;
    this.disposables.push(stoneGeo, stoneMat);

    // ------------------------------------------------------------ lamp at Lot's door
    this.lamp = new THREE.PointLight(0xffa04a, 0, 26, 1.7);
    this.lamp.name = 'DoorLamp';
    const ld = LOCATIONS.lotsDoor;
    this.lamp.position.set(ld.x + 1.5, sampleGrid(grid, ld.x, ld.z) + 2.2, ld.z - 0.6);

    this.object.add(this.ruins, this.fallen, this.lamp);
  }

  private liftWithGround(mat: THREE.MeshStandardMaterial, shared: SharedUniforms): void {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uRuinMap: shared.uRuinMap, uRuinBounds: shared.uRuinBounds, uRuin: shared.uRuin });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${RUIN_PARS}`)
        .replace('#include <project_vertex>', 'vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);\nmvPosition.y += ruinLift(vec2(instanceMatrix[3][0], instanceMatrix[3][2]));\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;');
    };
  }

  /** Broken walls, roofs with their beams, and heaps of brick, half buried in the turned ground. */
  private buildRuins(shared: SharedUniforms, quality: QualityProfile): void {
    const rng = createRng(4099);
    const adobe: THREE.BufferGeometry[] = [];
    const wood: THREE.BufferGeometry[] = [];
    const earth: THREE.BufferGeometry[] = [];
    const tones = [0x9c8568, 0x86694c, 0x6f5b48].map((h) => new THREE.Color(h));
    const beam = new THREE.Color(0x4e3b2b);
    const bricks: Array<[x: number, z: number, spread: number]> = [];
    const m = new THREE.Matrix4();
    const e = new THREE.Euler();
    const at = new THREE.Vector3();
    const fine = quality.level !== 'low';
    for (const f of ruinFragments()) {
      if (f.kind === 'mound') {
        // Crumbled mud brick lies as earth; only the pieces on it still have edges.
        earth.push(heap(f.x, f.y, f.z, f.r, f.h * f.r * 0.8, tones[1].clone().multiplyScalar(0.8 + rng() * 0.3)));
        bricks.push([f.x, f.z, f.r * 1.25], [f.x, f.z, f.r], [f.x, f.z, f.r * 0.7]);
        continue;
      }
      const tone = tones[f.tone].clone().multiplyScalar(0.82 + rng() * 0.32);
      e.set(f.tilt, f.yaw, f.roll, 'YXZ');
      m.makeRotationFromEuler(e);
      m.setPosition(at.set(f.x, f.y, f.z));
      const roof = f.tone === 2;
      const g = mud(
        { w: f.w, d: f.t, radius: 0.09, wobble: roof ? 0.08 : 0.05, ragged: roof ? 0.08 : 0.55, step: fine ? 0.55 : 1.2, rings: roof ? [[0, 0], [0.02, f.h], [0.12, f.h + 0.05]] : blockRings(0, f.h, 0.03, 0.08) },
        0, -f.h / 2, 0, 0, tone,
      );
      adobe.push(g.applyMatrix4(m));
      if (roof && fine) {
        // The palm trunks that carried it stick out of the broken edge.
        const n = Math.max(2, Math.round(f.w / 0.8));
        this.solidsAfter.push(tilted('ruin', f, new THREE.Quaternion().setFromEuler(e), { x: f.w / 2, y: 0.12, z: f.t / 2 + 0.95 }, { shift: { y: -f.h / 2 - 0.09, z: 0.45 } }));
        for (let i = 0; i < n; i++) {
          const lx = -f.w / 2 + ((i + 0.5) * f.w) / n;
          const out = 0.3 + rng() * 1.1;
          wood.push(pole([lx, -f.h / 2 - 0.08, -f.t / 2 - out * 0.4], [lx + (rng() - 0.5) * 0.2, -f.h / 2 - 0.1, f.t / 2 + out], 0.085, 0.07, beam.clone().multiplyScalar(0.7 + rng() * 0.6), 6).applyMatrix4(m));
        }
      }
      bricks.push([f.x, f.z, 1.2 + f.w * 0.5]);
      if (fine && rng() < 0.16) {
        const y = aftermathGround(f.x, f.z);
        const a = rng() * 6.28;
        const l = 1.6 + rng() * 2.2;
        const [foot, end] = [new THREE.Vector3(f.x, y - 0.5, f.z), new THREE.Vector3(f.x + Math.cos(a) * l, y + 0.4 + rng() * 1.6, f.z + Math.sin(a) * l)];
        wood.push(pole(foot.toArray(), end.toArray(), 0.1, 0.075, beam, 6));
        const along = end.clone().sub(foot);
        this.solidsAfter.push(tilted('ruin', foot.add(end).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(THREE.Object3D.DEFAULT_UP, along.clone().normalize()), { x: 0.1, y: along.length() / 2, z: 0.1 }));
      }
    }
    const uniforms = { uRuinMap: shared.uRuinMap, uRuinBounds: shared.uRuinBounds, uRuin: shared.uRuin };
    const add = (list: THREE.BufferGeometry[], kind: SurfaceKind): void => {
      const geo = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (!geo) return;
      const mat = createSurface(shared, kind, { uniforms, vertexPars: RUIN_PARS, above: '0.75', vertexPosition: 'transformed.y += ruinLift(position.xz);' });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = `ruins-${kind}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.ruins.add(mesh);
      this.disposables.push(geo, mat);
    };
    add(adobe, 'adobe');
    if (earth.length) add(earth, 'stone');
    if (wood.length) add(wood, 'wood');

    // Great blocks of the land itself, their underside up and the soil beneath.
    const blocks = ruinBlocks().map((b) => brokenBlock(b, quality.level === 'low' ? 14 : 26));
    const land = mergeGeometries(blocks, false);
    for (const b of blocks) b.dispose();
    if (land) {
      const mat = earthMaterial(shared, { pars: RUIN_PARS, position: 'transformed.y += ruinLift(position.xz);', uniforms });
      const mesh = new THREE.Mesh(land, mat);
      mesh.name = 'ruins-land';
      mesh.castShadow = true;
      castAsSheet(mesh);
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.ruins.add(mesh);
      this.disposables.push(land, mat);
    }
    for (const b of ruinBlocks()) bricks.push([b.x, b.z, b.r * 1.15], [b.x, b.z, b.r * 1.3]);

    // Loose bricks and lumps of plaster around every broken piece.
    const each = quality.level === 'high' ? 9 : quality.level === 'medium' ? 5 : 2;
    const lump = brokenBrick();
    const n = bricks.length * each;
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.97, metalness: 0, vertexColors: true });
    mat.name = 'Rubble';
    this.liftWithGround(mat, shared);
    const inst = new THREE.InstancedMesh(lump, mat, n);
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const col = new THREE.Color();
    let i = 0;
    for (const [x, z, spread] of bricks) {
      for (let k = 0; k < each; k++) {
        const a = rng() * 6.28;
        const r = Math.pow(rng(), 0.7) * spread * 1.5;
        const px = x + Math.cos(a) * r;
        const pz = z + Math.sin(a) * r;
        const size = 0.11 + rng() * rng() * 0.3;
        q.setFromEuler(e.set(rng() * 0.9 - 0.45, rng() * 6.28, rng() * 0.9 - 0.45));
        m.compose(at.set(px, aftermathGround(px, pz) + size * 0.2, pz), q, s.set(size * 1.5, size * 0.9, size));
        inst.setMatrixAt(i, m);
        inst.setColorAt(i++, col.set(rng() < 0.5 ? 0xb39c7d : 0xcbb999).multiplyScalar(0.8 + rng() * 0.4));
      }
    }
    inst.name = 'Rubble';
    inst.receiveShadow = true;
    inst.castShadow = quality.level === 'high';
    inst.frustumCulled = false;
    this.ruins.add(inst);
    this.rubble = { mesh: inst, all: n, casts: inst.castShadow };
    this.ruins.visible = false;
    this.disposables.push(lump, mat, inst);
  }

  // ---------------------------------------------------------------- frame

  update(ctx: FrameContext, d: Readonly<DestructionState>, lampOn: number, night: number): void {
    this.standing.visible = d.overturn < 0.999;
    this.ruins.visible = d.ruin >= 0.42;
    const c = ctx.camera.position;
    if (this.rubble) {
      // From far off only some of the small pieces, and none of their shadows, can be made out.
      const far = Math.max(0, Math.hypot(c.x, c.z) - TOWN_REACH) + c.y;
      const { mesh, all, casts } = this.rubble;
      mesh.count = far > 260 ? Math.floor(all * 0.3) : far > 130 ? Math.floor(all * 0.6) : all;
      mesh.castShadow = casts && far < 90;
    }
    // Once the land moves, pieces can break away and fall a long way: draw them all.
    const moving = d.overturn > 0;
    if (moving !== this.moving) {
      this.moving = moving;
      for (const m of this.standing.children) m.frustumCulled = !moving;
    }
    for (const f of this.fine) f.mesh.visible = !moving && Math.hypot(f.x - c.x, f.z - c.z) + Math.max(0, c.y - 20) < FINE_RANGE;
    // Fallen stones accumulate while the stones fall.
    const landed = clamp01((d.progress - TIMING.stonesStart) / (TIMING.stonesEnd - TIMING.stonesStart));
    this.fallen.count = Math.floor(this.fallenTotal * landed);
    const flicker = 0.9 + 0.1 * Math.sin(ctx.time * 7.3) * Math.sin(ctx.time * 4.1 + 1);
    this.lamp.intensity = lampOn * night * 11 * flicker * (d.overturn > 0 ? 0 : 1);
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.fallen.dispose();
    this.lamp.dispose();
    this.standing.removeFromParent();
    this.object.removeFromParent();
  }
}

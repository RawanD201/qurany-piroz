/**
 * The king's dream (12:43): a twilight meadow by still water in drifting mist
 * — an artistic setting — with exactly the four images of the verse: seven fat
 * cows, seven lean cows which "were eating" them (shown symbolically: the lean
 * walk onto the places of the fat, which fade away), seven green ears and seven
 * dry ears. The dream explorer and Joseph's year-by-year answer (12:47-49) make
 * the relevant images glow.
 */
import type { BufferGeometry} from 'three';
import { Color, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, Vector3, type WebGLProgramParametersWithUniforms } from 'three';
import type { DreamSymbolId, FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { DREAM_LAYOUT, SYMBOLS, WATER_Z, dreamGround, leanTarget } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { GeoBuilder } from '../../kit/geo';
import { buildTuft, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { createWaterMaterial } from '../../kit/water';
import { Glow, Mist } from '../../kit/effects';
import { Herd } from '../../creatures/quadruped';

/** A tall stalk with one large ear and two leaves (symbolic scale). Vertices with y > 1.05 belong to the ear. */
function earGeometry(dry: boolean): BufferGeometry {
  const b = new GeoBuilder();
  const stalk = dry ? 0x8a7450 : 0x5f8a34;
  const ear = dry ? 0x9a7e52 : 0x86b040;
  b.cylinder(0, 0.6, 0, 0.012, 0.02, 1.2, 5, stalk);
  // Ear: a column of kernels.
  for (let i = 0; i < 9; i++) {
    for (let k = 0; k < 2; k++) {
      const a = k * Math.PI + i * 0.5;
      b.box(Math.cos(a) * 0.022, 1.25 + i * 0.045, Math.sin(a) * 0.022, 0.03, 0.05, 0.03, a, ear, 0, (k ? -1 : 1) * 0.35);
    }
  }
  b.cylinder(0, 1.45, 0, 0.004, 0.006, 0.4, 3, ear, 0, 0, 0.1);
  // Leaves.
  for (const s of [1, -1]) b.box(s * 0.12, 0.62, 0, 0.26, 0.012, 0.035, s > 0 ? 0 : Math.PI, stalk, 0, s * (dry ? -0.9 : -0.45));
  const g = b.build()!;
  if (dry) {
    // Dry ears droop: bend the top over.
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 0.85) {
        const t = (y - 0.85) / 0.8;
        const ang = t * 1.4;
        const r = y - 0.85;
        p.setXYZ(i, p.getX(i) + Math.sin(ang) * r * 0.9, 0.85 + Math.cos(ang) * r * 0.75, p.getZ(i));
      }
    }
    g.computeVertexNormals();
  }
  return g;
}

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpP = new Vector3();
const tmpS = new Vector3();
const UP = new Vector3(0, 1, 0);

export class DreamStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0, fog: 0.8, shadowRadius: 40, shadowCenter: [-6, 0, -2] };
  private readonly fat: Herd;
  private readonly lean: Herd;
  private readonly ears: Record<'green' | 'dry', { mesh: InstancedMesh; glow: { value: number }; mat: MeshStandardMaterial }>;
  private readonly mist: Mist;
  private readonly glows: Record<DreamSymbolId, Glow>;
  private readonly relief: Glow;

  constructor(c: StageContext) {
    super('dream', DREAM_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = dreamGround;

    this.object.add(
      buildTerrain({
        ground: g,
        cx: -6, cz: -10, sx: 300, sz: 300,
        segments: q.terrainSegments,
        uniforms: U, quality: q, receiveShadow: true,
        color: (x, z, _h, _s, out) => {
          const n = worldNoise.fbm(x * 0.05 + 1, z * 0.05, 3);
          mixHex(0x4f6a3e, 0x6a7a4a, 0.5 + 0.5 * n, out);
          out.lerp(new Color(0.12, 0.1, 0.16), (1 - smoothstep(4, 14, Math.abs(z - WATER_Z))) * 0.6);
          return out;
        },
      }),
    );
    this.object.add(buildHorizon({ cx: -6, cz: 0, radius: 700, base: 6, height: 50, color: 0x4a3a6a, seed: 6.6 }));
    const waterMat = createWaterMaterial(U, { deep: [0.03, 0.03, 0.08], scale: 0.6 });
    this.owned.push(waterMat);
    const water = new Mesh(new PlaneGeometry(600, 18), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -1.15, WATER_Z);
    this.object.add(water);

    // Grass.
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low' });
    const tuft = buildTuft(61, 0.45, 0x6a8a46, 9);
    this.owned.push(lowMat, tuft);
    const rand = mulberry32(17);
    const grass: Placement[] = [];
    for (let i = 0; i < Math.round(700 * q.density); i++) {
      const x = -60 + rand() * 110;
      const z = -38 + rand() * 66;
      grass.push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.6 + rand() * 0.8 });
    }
    this.object.add(plantSet(tuft, lowMat, grass, false));

    // The cows.
    this.fat = new Herd({ species: 'fatCow', count: 7, cell: q.creatureCell, uniforms: U, shadows: q.shadows, glow: 0xd8f0a0 });
    this.lean = new Herd({ species: 'leanCow', count: 7, cell: q.creatureCell, uniforms: U, shadows: q.shadows, glow: 0xffc890 });
    this.owned.push(this.fat, this.lean);
    this.object.add(this.fat.mesh, this.lean.mesh);

    // The ears.
    const mkEars = (dry: boolean, id: DreamSymbolId) => {
      const geo = earGeometry(dry);
      const glow = { value: 0 };
      const glowCol = new Color().setHex(dry ? 0xffc890 : 0xd8f0a0);
      const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
      mat.customProgramCacheKey = () => 'jj-ear';
      mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
        shader.uniforms.uGlow = glow;
        shader.uniforms.uGlowColor = { value: glowCol };
        shader.uniforms.uTime = U.uTime;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying float vEarY;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEarY = position.y;\ntransformed.x += sin(uTime * 0.9 + position.y) * position.y * position.y * 0.02;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uGlow;\nuniform vec3 uGlowColor;\nvarying float vEarY;')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlowColor * uGlow * (0.2 + 0.8 * smoothstep(0.9, 1.3, vEarY));');
      };
      const mesh = new InstancedMesh(geo, mat, 7);
      SYMBOLS[id].items.forEach(([x, z, yaw], i) => {
        tmpQ.setFromAxisAngle(UP, yaw + (dry ? 0.5 : 0));
        tmpM.compose(tmpP.set(x, g(x, z), z), tmpQ, tmpS.setScalar(1.35));
        mesh.setMatrixAt(i, tmpM);
      });
      mesh.castShadow = q.shadows;
      this.owned.push(geo, mat);
      this.object.add(mesh);
      return { mesh, glow, mat };
    };
    this.ears = { green: mkEars(false, 'green-ears'), dry: mkEars(true, 'dry-ears') };

    // Mist and soft glows over each group (for highlights).
    this.mist = new Mist(Math.round(70 * Math.max(0.5, q.density)), -8, -6, 40, 0.6, 0x9a8ac8, U, 11);
    this.owned.push(this.mist);
    this.object.add(this.mist.mesh);
    const mkGlow = (id: DreamSymbolId, color: number, size: number) => {
      const s = SYMBOLS[id];
      const gl = new Glow(s.center[0], g(s.center[0], s.center[1]) + 1.4, s.center[1], size, color);
      this.owned.push(gl);
      this.object.add(gl.mesh);
      return gl;
    };
    this.glows = {
      'fat-cows': mkGlow('fat-cows', 0xd8f0a0, 22),
      'lean-cows': mkGlow('lean-cows', 0xffc890, 22),
      'green-ears': mkGlow('green-ears', 0xd8f0a0, 9),
      'dry-ears': mkGlow('dry-ears', 0xffc890, 9),
    };
    this.relief = new Glow(-6, 6, -6, 60, 0x9ad0f0);
    this.owned.push(this.relief);
    this.object.add(this.relief.mesh);

    // Inspectables: each group of seven.
    const group = new Group();
    this.object.add(group);
    for (const id of ['fat-cows', 'lean-cows', 'green-ears', 'dry-ears'] as const) {
      const s = SYMBOLS[id];
      const ears = id === 'green-ears' || id === 'dry-ears';
      const xs = s.items.map((p) => p[0]);
      const zs = s.items.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const sx = Math.max(...xs) - Math.min(...xs) + (ears ? 1 : 3);
      const sz = Math.max(...zs) - Math.min(...zs) + (ears ? 1 : 3);
      const proxy = this.proxy(cx, ears ? 0.8 : 1.1, cz, [sx, ears ? 1.6 : 2.2, sz]);
      if (!ears) {
        // The proxy follows the group (the lean cows move during the dream).
        this.inspectable(id, [proxy], (out, env) => {
          const devour = id === 'lean-cows' ? env.devour : 0;
          const l = leanTarget(3);
          out.set(cx + (id === 'lean-cows' ? (l[0] - cx) * devour : 0), 3.2, cz + (id === 'lean-cows' ? (l[1] - cz) * devour : 0));
          proxy.position.set(out.x, 1.1, out.z);
          proxy.updateMatrixWorld();
          return true;
        }, 60);
      } else {
        this.inspectable(id, [proxy], new Vector3(cx, 2.3, cz), 50);
      }
    }
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    const g = dreamGround;
    const hl = ctx.highlight;
    const y = env.year;
    // Glow: the explorer's selection, or Joseph's answer year by year.
    const plenty = smoothstep(0.3, 0.8, y) * (1 - smoothstep(7.2, 7.6, y));
    const hard = smoothstep(7.4, 7.9, y) * (1 - smoothstep(14.2, 14.6, y));
    const reliefK = smoothstep(14.4, 15, y);
    const glowOf = (id: DreamSymbolId, years: number) => (hl ? (hl === id ? 1 : 0) : years);
    const gFat = glowOf('fat-cows', plenty);
    const gLean = glowOf('lean-cows', hard);
    const gGreen = glowOf('green-ears', plenty);
    const gDry = glowOf('dry-ears', hard);
    const pulse = ctx.reducedMotion ? 1 : 0.8 + 0.2 * Math.sin(t * 2.2);

    // Fat cows graze; they fade as the lean cows arrive over them (staggered).
    const fatVis = clamp01(env.fatCows);
    SYMBOLS['fat-cows'].items.forEach(([x, z, yaw], i) => {
      const d = smoothstep(0.1 + i * 0.1, 0.35 + i * 0.1, env.devour);
      const fade = fatVis * (1 - d) * (hl && hl !== 'fat-cows' ? 0.55 : 1);
      this.fat.set(i, x, g(x, z), z, yaw + Math.sin(t * 0.1 + i) * 0.2, 1, t * 0.6 + i, 0, fade, 0.55 + 0.35 * Math.sin(t * 0.4 + i * 1.7), gFat * pulse);
    });
    this.fat.mesh.visible = fatVis > 0.01;
    this.fat.commit();
    const leanVis = clamp01(env.leanCows);
    SYMBOLS['lean-cows'].items.forEach(([x0, z0, yaw0], i) => {
      const [x1, z1] = leanTarget(i);
      const k = smoothstep(0.02 + i * 0.08, 0.3 + i * 0.08, env.devour);
      const x = x0 + (x1 - x0) * k;
      const z = z0 + (z1 - z0) * k;
      const moving = k > 0.01 && k < 0.99;
      const yaw = moving ? Math.atan2(x1 - x0, z1 - z0) : yaw0;
      this.lean.set(i, x, g(x, z), z, yaw, 1, t * 2.4 + i, moving ? 0.7 : 0, leanVis * (hl && hl !== 'lean-cows' ? 0.55 : 1), moving ? 0.1 : 0.45 + 0.3 * Math.sin(t * 0.5 + i), gLean * pulse);
    });
    this.lean.mesh.visible = leanVis > 0.01;
    this.lean.commit();

    this.ears.green.mesh.visible = env.greenEars > 0.02;
    this.ears.dry.mesh.visible = env.dryEars > 0.02;
    this.ears.green.glow.value = gGreen * pulse + (1 - env.greenEars) * 0;
    this.ears.dry.glow.value = gDry * pulse;
    // Ears rise out of the ground as they appear.
    this.ears.green.mesh.scale.y = Math.max(0.02, clamp01(env.greenEars));
    this.ears.dry.mesh.scale.y = Math.max(0.02, clamp01(env.dryEars));

    this.glows['fat-cows'].level = gFat * 0.35 * fatVis;
    this.glows['lean-cows'].level = gLean * 0.35 * leanVis;
    this.glows['green-ears'].level = gGreen * 0.5 * env.greenEars;
    this.glows['dry-ears'].level = gDry * 0.5 * env.dryEars;
    this.relief.level = reliefK * 0.25 * (hl ? 0 : 1);
    this.mist.level = clamp01(env.mist + env.dream * 0.3);
  }
}

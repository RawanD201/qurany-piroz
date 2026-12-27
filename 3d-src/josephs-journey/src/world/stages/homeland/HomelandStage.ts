/**
 * Jacob's encampment: goat-hair tents (Jacob's with an open front and a lamp),
 * a dry-stone fold with sheep, a hearth, olive and terebinth trees on dry
 * hills, the brothers' camels when they travel, the two shirts of the story,
 * and the symbolic lights of Joseph's dream in the western sky.
 */
import type { Mesh} from 'three';
import { BufferAttribute, BufferGeometry, MeshStandardMaterial, Vector3 } from 'three';
import type { FrameContext, StageLighting } from '../../../core/types';
import { clamp01, mulberry32, smoothstep } from '../../../core/math';
import { worldNoise } from '../../../core/noise';
import { BaseStage, type StageContext } from '../BaseStage';
import { FOLD, HEARTH, HOMELAND_LAYOUT, PATH_OUT, RISE, TENTS, TREES, homelandGround, type TentDef } from './layout';
import { buildHorizon, buildTerrain, mixHex } from '../../kit/terrain';
import { createSurfaceMaterial } from '../../kit/surface';
import { GeoBuilder, tint } from '../../kit/geo';
import { buildOlive, buildShrub, buildTuft, createPlantMaterial, plantSet, type Placement } from '../../kit/plants';
import { Flames } from '../../kit/effects';
import { DreamBodies } from '../../kit/dreamBodies';
import { Herd } from '../../creatures/quadruped';
import { cushion, jar, oilLamp, rug, saddlebags, shirt } from '../../kit/props';
import { distToPolyline } from '../../kit/ground';
import { rockGeometry } from '../../kit/rocks';
import type { PointLightSpec } from '../lights';

const SHEEP = 22;

export class HomelandStage extends BaseStage {
  readonly lighting: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0.25, fog: 1, shadowRadius: 46, shadowCenter: [2, 0, 8] };
  override readonly lights: PointLightSpec[] = [{ pos: new Vector3(-1.2, 1.7, 1.4), color: 0xffa860, intensity: 0, distance: 12 }];
  private readonly flames: Flames;
  private readonly hearth: Flames;
  private readonly dream: DreamBodies;
  private readonly sheep: Herd;
  private readonly camels: Herd;
  private readonly falseShirt: Mesh;
  private readonly gladShirt: Mesh;
  private readonly bags: Mesh;
  private readonly sheepHome: Array<[number, number, number]> = [];

  constructor(c: StageContext) {
    super('homeland', HOMELAND_LAYOUT, c);
    const q = this.q;
    const U = this.U;
    const g = homelandGround;

    // Terrain: dry earth and grass, rock on steep slopes, trodden paths and camp ground.
    const terrain = buildTerrain({
      ground: g,
      cx: -10, cz: 20, sx: 360, sz: 360,
      segments: q.terrainSegments,
      uniforms: U, quality: q, receiveShadow: true,
      color: (x, z, h, slope, out) => {
        const n = worldNoise.fbm(x * 0.03 + 4, z * 0.03, 3);
        mixHex(0x9a8a5e, 0x7d7a4a, 0.5 + 0.5 * n, out);
        out.lerp(tint(0x8f7f62), smoothstep(0.25, 0.6, slope));
        out.lerp(tint(0x8a7a66), smoothstep(0.55, 0.9, slope));
        const camp = 1 - smoothstep(10, 26, Math.hypot(x, z - 4));
        out.lerp(tint(0xa08a68), camp * 0.6);
        const dp = distToPolyline(x, z, PATH_OUT);
        out.lerp(tint(0xb09a76), (1 - smoothstep(0.5, 2.5, dp)) * 0.55);
        out.multiplyScalar(0.92 + 0.12 * worldNoise.noise(x * 0.4, z * 0.4) + h * 0.0005);
        return out;
      },
    });
    this.object.add(terrain);
    this.object.add(buildHorizon({ cx: 0, cz: 0, radius: 900, base: 30, height: 120, color: 0x7d7468, seed: 2.1 }));

    // Tents.
    const cloth = new GeoBuilder();
    const wood = new GeoBuilder();
    const textiles = new GeoBuilder();
    const clay = new GeoBuilder();
    const lampPts: Array<[number, number, number, number]> = [];
    for (const t of TENTS) this.buildTent(t, cloth, wood, clay, lampPts);
    const clothMat = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2, roughness: 0.95 });
    const woodMat = createSurfaceMaterial({ uniforms: U, kind: 'wood', octaves: 2 });
    const plasterMat = createSurfaceMaterial({ uniforms: U, kind: 'plaster', octaves: 2 });
    this.owned.push(clothMat, woodMat, plasterMat);
    this.mesh(cloth.build()!, clothMat, { cast: true });
    this.mesh(wood.build()!, woodMat, { cast: true });

    // Hearth: a ring of stones with a fire.
    const stones = new GeoBuilder();
    const rand = mulberry32(41);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const rg = rockGeometry(Math.floor(rand() * 1000), 0.18 + rand() * 0.06, 1);
      rg.translate(HEARTH.x + Math.cos(a) * 0.55, g(HEARTH.x, HEARTH.z) + 0.08, HEARTH.z + Math.sin(a) * 0.55);
      stones.add(rg, tint(0x7a7266, 0.9 + rand() * 0.2));
    }
    // The fold: a dry-stone wall in three rough courses, open to the west.
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(a - FOLD.gapAngle), Math.cos(a - FOLD.gapAngle))) < 0.3) continue;
      for (let k = 0; k < 3; k++) {
        const rg = rockGeometry(i * 7 + k, 0.32 - k * 0.05, 1);
        const r = FOLD.r + (rand() - 0.5) * 0.25;
        const x = FOLD.x + Math.cos(a + k * 0.03) * r;
        const z = FOLD.z + Math.sin(a + k * 0.03) * r;
        rg.translate(x, g(x, z) + 0.2 + k * 0.32, z);
        stones.add(rg, tint(0x8a8274, 0.85 + rand() * 0.3));
      }
    }
    const rockMat = createSurfaceMaterial({ uniforms: U, kind: 'rock', octaves: q.level === 'low' ? 2 : 3 });
    this.owned.push(rockMat);
    this.mesh(stones.build()!, rockMat, { cast: true });

    // Boulders and outcrops on the hills.
    const boulders = new GeoBuilder();
    const nb = Math.round(70 * q.density);
    for (let i = 0; i < nb; i++) {
      const a = rand() * Math.PI * 2;
      const r = 30 + rand() * 140;
      const x = Math.cos(a) * r;
      const z = 10 + Math.sin(a) * r;
      if (distToPolyline(x, z, PATH_OUT) < 4) continue;
      const s = 0.4 + rand() * rand() * 2.4;
      const rg = rockGeometry(i + 300, s, 1);
      rg.translate(x, g(x, z) + s * 0.25, z);
      boulders.add(rg, tint(0x8c8476, 0.85 + rand() * 0.25));
    }
    this.mesh(boulders.build()!, rockMat, { cast: true });

    // Rugs, cushions, jars and lamps.
    rug(textiles, 0, g(0, 3) + 0.02, 2.2, 4.2, 3.0, 0, 0x7a2e24, 0x2e1e18);
    cushion(textiles, -1.2, g(-1.2, 1.4) + 0.04, 1.4, 0.2, 0x5a3a2e);
    cushion(textiles, 1.4, g(1.4, 1.2) + 0.04, 1.2, -0.3, 0x6a4632);
    jar(clay, 2.6, g(2.6, 0.4), 0.4, 1.1);
    jar(clay, 3.1, g(3.1, 0.8), 0.8, 0.8, 0x9a5a38);
    jar(clay, HEARTH.x - 1.4, g(HEARTH.x - 1.4, HEARTH.z + 0.6), HEARTH.z + 0.6, 0.9);
    const lamp = oilLamp(clay, 0.9, g(0.9, 2.4) + 0.02, 2.4, 0.4);
    lampPts.push([lamp[0], lamp[1], lamp[2], 0.09]);
    const clothMat2 = createSurfaceMaterial({ uniforms: U, kind: 'cloth', octaves: 2, variant: 'textile' });
    this.owned.push(clothMat2);
    this.mesh(textiles.build()!, clothMat2);
    this.mesh(clay.build()!, plasterMat, { cast: true });
    this.flames = new Flames(lampPts, U);
    this.owned.push(this.flames);
    this.object.add(this.flames.mesh);
    this.hearth = new Flames([[HEARTH.x, g(HEARTH.x, HEARTH.z) + 0.15, HEARTH.z, 0.42], [HEARTH.x + 0.15, g(HEARTH.x, HEARTH.z) + 0.12, HEARTH.z - 0.1, 0.3]], U);
    this.owned.push(this.hearth);
    this.object.add(this.hearth.mesh);

    // Trees, shrubs and grass.
    const plantMat = createPlantMaterial({ uniforms: U, stiffness: 0.004, key: 'tree' });
    const lowMat = createPlantMaterial({ uniforms: U, stiffness: 0.12, key: 'low' });
    this.owned.push(plantMat, lowMat);
    const oliveGeo = buildOlive(7);
    const olivePlaces: Placement[] = TREES.map(([x, z, s], i) => ({ x, y: g(x, z) - 0.1, z, yaw: i * 1.7, s }));
    for (let i = 0; i < Math.round(30 * q.density); i++) {
      const a = rand() * Math.PI * 2;
      const r = 60 + rand() * 110;
      const x = Math.cos(a) * r;
      const z = 10 + Math.sin(a) * r;
      olivePlaces.push({ x, y: g(x, z) - 0.1, z, yaw: rand() * 6, s: 0.7 + rand() * 0.5 });
    }
    this.object.add(plantSet(oliveGeo, plantMat, olivePlaces, q.shadows));
    this.owned.push(oliveGeo);
    const shrubGeo = buildShrub(3);
    const tuftGeo = buildTuft(5, 0.45, 0x9a9258);
    this.owned.push(shrubGeo, tuftGeo);
    const shrubs: Placement[] = [];
    const tufts: Placement[] = [];
    for (let i = 0; i < Math.round(260 * q.density); i++) {
      const a = rand() * Math.PI * 2;
      const r = 8 + Math.sqrt(rand()) * 120;
      const x = Math.cos(a) * r;
      const z = 8 + Math.sin(a) * r;
      if (Math.hypot(x, z - 3) < 9 || distToPolyline(x, z, PATH_OUT) < 2.5 || Math.hypot(x - FOLD.x, z - FOLD.z) < FOLD.r + 1) continue;
      (i % 3 === 0 ? shrubs : tufts).push({ x, y: g(x, z), z, yaw: rand() * 6, s: 0.6 + rand() * 0.9 });
    }
    this.object.add(plantSet(shrubGeo, lowMat, shrubs, false));
    this.object.add(plantSet(tuftGeo, lowMat, tufts, false));

    // Animals.
    this.sheep = new Herd({ species: 'sheep', count: SHEEP, cell: q.creatureCell * 0.7, uniforms: U, shadows: q.shadows });
    this.owned.push(this.sheep);
    this.object.add(this.sheep.mesh);
    for (let i = 0; i < SHEEP; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * (FOLD.r - 1.2);
      this.sheepHome.push([FOLD.x + Math.cos(a) * r, FOLD.z + Math.sin(a) * r, rand() * 6.28]);
    }
    this.camels = new Herd({ species: 'camelLoaded', count: 5, cell: q.creatureCell, uniforms: U, shadows: q.shadows });
    this.owned.push(this.camels);
    this.object.add(this.camels.mesh);
    const bags = new GeoBuilder();
    saddlebags(bags, -8.4, g(-8.4, 13.6), 13.6, 0.4);
    saddlebags(bags, -9.6, g(-9.6, 12.4), 12.4, 1.1, 0x6a4a2e);
    this.bags = this.mesh(bags.build()!, clothMat2, { cast: true });

    // The shirts.
    const shirtMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
    this.owned.push(shirtMat);
    const sp = HOMELAND_LAYOUT.marks.beforeNear;
    this.falseShirt = this.mesh(shirt(sp.x + 0.6, g(sp.x + 0.6, sp.z - 0.8), sp.z - 0.8, 0.3, 0xd8cdb5, 1), shirtMat);
    this.gladShirt = this.mesh(shirt(0.5, g(0.5, 5.2), 5.2, -0.4, 0xe8e0cc, 0), shirtMat);

    // The dream's lights, in the western sky above the rise.
    const center = new Vector3(RISE.x + 1.5, g(RISE.x + 1.5, RISE.z) + 1.2, RISE.z);
    this.dream = new DreamBodies({ center, azimuth: 270, elevation: 22, distance: 420, uniforms: U });
    this.owned.push(this.dream);
    this.object.add(this.dream.mesh);

    // Inspectables.
    const skyAnchor = this.dream.anchor(new Vector3());
    const skyProxy = this.proxy(skyAnchor.x, skyAnchor.y, skyAnchor.z, 120);
    this.inspectable('night-sky', [skyProxy], skyAnchor.clone().multiplyScalar(1), 700);
    this.inspectable('tent', [this.proxy(0, 1.6, -0.5, [9, 3, 6])], new Vector3(0, 3.4, -0.6), 45);
    this.inspectable('camp', [this.proxy(FOLD.x, 1, FOLD.z, FOLD.r)], new Vector3(FOLD.x, 2.2, FOLD.z), 60);
    this.inspectable('false-shirt', [this.proxy(sp.x + 0.6, g(sp.x, sp.z) + 0.2, sp.z - 0.8, 0.7)], new Vector3(sp.x + 0.6, g(sp.x, sp.z) + 0.9, sp.z - 0.8), 25);
    this.inspectable('glad-shirt', [this.proxy(0.5, g(0.5, 5.2) + 0.2, 5.2, 0.7)], new Vector3(0.5, g(0.5, 5.2) + 0.9, 5.2), 25);
    this.inspectable('saddlebags', [this.proxy(-9, 0.6, 13, 1.6)], new Vector3(-9, 2.4, 13), 30, (e) => e.homeCamels > 0.5);
    this.inspectFigures();
  }

  /** A goat-hair tent: sagging roof on poles, back and side curtains, open (or half-open) front. */
  private buildTent(t: TentDef, cloth: GeoBuilder, wood: GeoBuilder, clay: GeoBuilder, lamps: Array<[number, number, number, number]>): void {
    const g = homelandGround;
    const nu = 16;
    const nv = 8;
    const c = Math.cos(t.yaw);
    const s = Math.sin(t.yaw);
    const W = (lx: number, lz: number): [number, number] => [t.x + lx * c + lz * s, t.z - lx * s + lz * c];
    const base = g(t.x, t.z);
    const front = t.main ? t.h * 0.78 : t.h * 0.5;
    const back = t.h * 0.45;
    const poles = [-t.w / 3, 0, t.w / 3];
    const roofH = (u: number, v: number): number => {
      // v in -1 (back) .. +1 (front); ridge at v = 0 raised on the poles, sagging between them.
      const ridge = t.h;
      const edge = v > 0 ? front : back;
      const k = Math.abs(v);
      let h = ridge + (edge - ridge) * Math.pow(k, 0.85);
      let sag = 1e9;
      for (const p of poles) sag = Math.min(sag, Math.abs(u - p));
      h -= Math.min(0.32, sag * sag * 0.06) * (1 - k * 0.5);
      return h;
    };
    const pos: number[] = [];
    const idx: number[] = [];
    const col: number[] = [];
    const tone = tint(t.main ? 0x2e2620 : 0x3a3028);
    const stripe = tint(0x6a5a48);
    const push = (lx: number, ly: number, lz: number, stripeK: number) => {
      const [x, z] = W(lx, lz);
      pos.push(x, base + ly, z);
      col.push(tone.r + (stripe.r - tone.r) * stripeK, tone.g + (stripe.g - tone.g) * stripeK, tone.b + (stripe.b - tone.b) * stripeK);
    };
    // Roof.
    const roof0 = pos.length / 3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const u = (i / nu - 0.5) * t.w;
        const v = (j / nv) * 2 - 1;
        const st = Math.abs(Math.sin(u * 1.4)) > 0.92 ? 1 : 0;
        push(u, roofH(u, v), v * (t.d / 2), st * 0.5);
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = roof0 + j * (nu + 1) + i;
        idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
      }
    }
    // Back curtain (and, for small tents, the front curtain half-closed).
    const curtain = (v: number, from: number, to: number) => {
      const c0 = pos.length / 3;
      for (let i = 0; i <= nu; i++) {
        const u = from + ((to - from) * i) / nu;
        push(u, 0, v * (t.d / 2), 0);
        push(u, roofH(u, v), v * (t.d / 2), 0);
      }
      for (let i = 0; i < nu; i++) {
        const a = c0 + i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    };
    curtain(-1, -t.w / 2, t.w / 2);
    if (!t.main) curtain(0.98, -t.w / 2, -t.w * 0.05);
    // Side curtains.
    for (const side of [-1, 1]) {
      const c0 = pos.length / 3;
      for (let j = 0; j <= nv; j++) {
        const v = (j / nv) * 2 - 1;
        if (t.main && v > 0.35) {
          push(side * t.w / 2, roofH(side * t.w / 2, v), v * (t.d / 2), 0);
          push(side * t.w / 2, roofH(side * t.w / 2, v), v * (t.d / 2), 0);
          continue;
        }
        push(side * t.w / 2, 0, v * (t.d / 2), 0);
        push(side * t.w / 2, roofH(side * t.w / 2, v), v * (t.d / 2), 0);
      }
      for (let j = 0; j < nv; j++) {
        const a = c0 + j * 2;
        if (side > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // Two-sided cloth: add a reversed copy so the inside is lit and shaded too.
    const inner = geo.clone();
    const ii = inner.getIndex()!.array as Uint32Array | Uint16Array;
    const flipped = Array.from(ii);
    for (let k = 0; k < flipped.length; k += 3) {
      const tmp = flipped[k + 1];
      flipped[k + 1] = flipped[k + 2];
      flipped[k + 2] = tmp;
    }
    inner.setIndex(flipped);
    inner.computeVertexNormals();
    cloth.addColored(geo);
    cloth.addColored(inner, 0.8);
    // Poles and guy ropes (as thin poles).
    for (const p of poles) {
      const [x, z] = W(p, 0);
      wood.cylinder(x, base + t.h / 2, z, 0.045, 0.055, t.h, 6, 0x5a4632);
    }
    if (t.main) {
      for (const p of [-t.w / 2 + 0.2, -t.w / 6, t.w / 6, t.w / 2 - 0.2]) {
        const [x, z] = W(p, t.d / 2);
        wood.cylinder(x, base + front / 2, z, 0.035, 0.045, front, 6, 0x5a4632);
      }
      // A lamp hangs from the front ridge pole.
      const [lx, lz] = W(-1.2, 1.2);
      lamps.push([lx, base + 1.65, lz, 0.08]);
      clay.cylinder(lx, base + 1.58, lz, 0.05, 0.06, 0.08, 8, 0x9a6a44);
    }
  }

  protected updateStage(ctx: FrameContext): void {
    const env = ctx.env;
    const U = this.U;
    const night = U.uNight.value;
    const t = ctx.time;
    this.flames.level = clamp01(env.lamps) * (0.35 + 0.65 * night);
    this.hearth.level = clamp01(env.lamps * 0.6 + env.campLife * 0.4) * (0.4 + 0.6 * night);
    this.lights[0].intensity = env.lamps * (0.2 + 0.8 * night) * 2.2;
    this.dream.update(env.bodies, env.bow);
    this.falseShirt.visible = env.falseShirt > 0.5;
    this.gladShirt.visible = env.gladShirt > 0.5;

    // Sheep: grazing slowly around the fold by day, resting inside at night.
    const g = homelandGround;
    const out = smoothstep(0.35, 0.8, env.campLife) * (1 - night);
    for (let i = 0; i < SHEEP; i++) {
      const [hx, hz, ph] = this.sheepHome[i];
      const wander = t * 0.02 + ph;
      const ox = out * (Math.cos(ph) * 10 + Math.cos(wander) * 3);
      const oz = out * (Math.sin(ph) * 8 + 8 + Math.sin(wander * 0.8) * 3);
      const x = hx + ox;
      const z = hz + oz;
      const yaw = ph + Math.sin(t * 0.05 + ph) * 0.6;
      const walking = out * Math.max(0, Math.sin(t * 0.3 + ph * 3)) * 0.5;
      this.sheep.set(i, x, g(x, z), z, yaw, 1, t * 4 + ph, walking, 1, out * 0.8 + (1 - out) * 0.25);
    }
    this.sheep.commit();

    // The brothers' camels by the camp when they travel.
    const m = HOMELAND_LAYOUT.marks.camels;
    const vis = env.homeCamels;
    for (let i = 0; i < 5; i++) {
      const x = m.x + (i - 2) * 2.3 + Math.sin(i * 2.1) * 0.6;
      const z = m.z + Math.cos(i * 1.3) * 1.4 - i * 0.5;
      this.camels.set(i, x, g(x, z), z, m.yaw + Math.sin(i * 1.9) * 0.4, 1, t * 0.5 + i, 0, vis, 0.25 + 0.2 * Math.sin(t * 0.3 + i));
    }
    this.camels.mesh.visible = vis > 0.02;
    this.camels.commit();
    this.bags.visible = vis > 0.5;
  }
}

/**
 * The trench (al-Khandaq) — known from the hadith collections and the early
 * biographies; the Quran does not mention it. Its line, length, width and depth
 * here are a RECONSTRUCTION (see docs/CONTENT-POLICY.md).
 *
 * One strip mesh follows the trench line across the plain, wide enough to
 * replace the terrain corridor cut out by Terrain. Each vertex stores the
 * cross-section offset at full depth (trenchProfile), the pace of its work
 * section and the taper at the ends; the vertex shader digs it to the current
 * env.dig (uDig) with exactly the same formula as the walking code
 * (terrainHeight.ts → trenchOffset). Freshly dug earth is shaded as earth,
 * the rest exactly like the surrounding ground.
 *
 * Also here: marking pegs before the digging starts; the hard rock that
 * appears in one section and breaks up (Sahih al-Bukhari 4101); invisible
 * pick proxies for the trench and its three inspectable sections.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { createEnv } from '../core/env';
import { smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { RAMPS, TRENCH, TRENCH_ROCK, isDug, trenchSlope, trenchZ } from './layout';
import {
  baseHeight,
  digFraction,
  groundHeight,
  rampWeight,
  sectionPace,
  trenchDistance,
  trenchEnds,
  trenchProfile,
} from './terrainHeight';
import { GROUND_HEADER, groundAlbedoGlsl, groundColor, groundUniforms } from './Terrain';
import { BASALT_GLSL, EARTH_GLSL, GROUND_GLSL, patchSurface } from './shaders';

export interface TrenchOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Cross-section sample positions (signed distance from the centre line, m). */
const SECTION: readonly number[] = [
  -40, -31, -24, -18, -13.5, -10, -7.6, -6, -5.1, -4.6, -4.25, -3.9, -3.55, -3.2, -2.9, -2.6, -1.3, 0, 1.3, 2.6, 2.9,
  3.2, 3.55, 3.9, 4.25, 4.6, 5.1, 5.6, 6.3, 7.0, 7.8, 8.6, 9.4, 10.2, 11.0, 11.8, 12.5, 13.4, 14.4, 15.5, 16.6, 18,
  20, 23.5, 28, 33.5, 40,
];

/** At both ends the strip runs on a little to cover the terrain cut. */
const OVERRUN = 22;

const DIG_VERTEX_HEADER = /* glsl */ `
attribute float aProf;
attribute float aPace;
attribute float aEnds;
attribute vec3 aNormalDug;
attribute float aRock;
varying float vRock;
varying float vDug;
varying float vDepth;
`;

const DIG_VERTEX_BODY = /* glsl */ `
float btK = clamp(uDig * 1.3 - 0.3 * aPace, 0.0, 1.0) * aEnds;
if (uDig <= 0.0) btK = 0.0;
transformed.y += aProf * btK;
vRock = aRock;
vDug = clamp(abs(aProf) * btK * 1.6, 0.0, 1.0);
vDepth = max(-aProf * btK, 0.0);
`;

const DIG_NORMAL = /* glsl */ `
{
  float btKn = clamp(uDig * 1.3 - 0.3 * aPace, 0.0, 1.0) * aEnds;
  if (uDig <= 0.0) btKn = 0.0;
  objectNormal = normalize(mix(objectNormal, aNormalDug, btKn));
}
`;

/** How far the hard rock has come to light, and how far it is broken (0..1). */
function rockState(dig: number): { exposed: number; broken: number } {
  const x = TRENCH_ROCK[0];
  return { exposed: smoothstep(0.35, 0.5, digFraction(x, dig) * trenchEnds(x)), broken: smoothstep(0.58, 0.66, dig) };
}

export class Trench implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  /** The hard rock while it stands in the trench, then its rubble. */
  readonly obstacles: Obstacle[] = [];
  /** The two sides of the trench once it is deep: whoever works or walks beside it does not step over the edge. */
  readonly walls: Obstacle[] = [];
  private env: Readonly<EnvState> = createEnv();
  private readonly material: MeshStandardMaterial;
  private readonly geometries: BufferGeometry[] = [];
  private readonly pegs: InstancedMesh;
  private readonly pegMat: MeshStandardMaterial;
  private readonly rock: Mesh;
  private readonly rubble: Mesh;
  private readonly rockMat: MeshStandardMaterial;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly sectionProxies: Mesh[] = [];
  private readonly lineProxies: Mesh[] = [];

  constructor(opts: TrenchOptions) {
    this.object.name = 'trench';
    const q = opts.quality;
    const U = opts.uniforms;

    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    this.material.polygonOffset = true;
    this.material.polygonOffsetFactor = -1;
    this.material.polygonOffsetUnits = -2;
    patchSurface(this.material, {
      uniforms: U,
      key: 'bt-trench',
      functions: GROUND_GLSL + BASALT_GLSL + EARTH_GLSL,
      fragmentHeader: `${GROUND_HEADER}\nvarying float vRock;\nvarying float vDug;\nvarying float vDepth;`,
      extra: groundUniforms(),
      albedo: `${groundAlbedoGlsl()}
  if (vDug > 0.001) {
    float he;
    vec3 e = bt_earth(vThWorld, thWN, vDepth, he) / max(diffuseColor.rgb, vec3(0.03));
    thAlbedo = mix(thAlbedo, e, smoothstep(0.0, 1.0, vDug));
    thBump = mix(thBump, he, vDug);
  }`,
      bumpScale: 0.8,
      detailOctaves: q.detailOctaves,
      vertexHeader: DIG_VERTEX_HEADER,
      vertexBody: DIG_VERTEX_BODY,
      dustAmount: 0.3,
    });
    const prev = this.material.onBeforeCompile;
    this.material.onBeforeCompile = (shader, renderer) => {
      prev.call(this.material, shader, renderer);
      shader.vertexShader = shader.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${DIG_NORMAL}`);
    };

    const strip = this.buildStrip(q.trenchStep);
    this.geometries.push(strip);
    const mesh = new Mesh(strip, this.material);
    mesh.receiveShadow = q.shadows;
    // Bounds do not move much with digging; never cull the long strip piecemeal.
    mesh.frustumCulled = false;
    this.object.add(mesh);

    // ---- Marking pegs along both rims (before digging) -------------------------
    const pegGeo = new BoxGeometry(0.07, 0.6, 0.07);
    pegGeo.translate(0, 0.3, 0);
    this.geometries.push(pegGeo);
    this.pegMat = new MeshStandardMaterial({ color: new Color().setHex(0x6b5038), roughness: 0.9 });
    const pegList: Array<[number, number]> = [];
    for (let x = TRENCH.x0 + 6; x < TRENCH.x1 - 6; x += 9) {
      if (!isDug(x, 6)) continue;
      for (const side of [-1, 1]) {
        const s = trenchSlope(x);
        const k = 1 / Math.sqrt(1 + s * s);
        pegList.push([x - s * k * TRENCH.rim * side, trenchZ(x) + k * TRENCH.rim * side]);
      }
    }
    this.pegs = new InstancedMesh(pegGeo, this.pegMat, pegList.length);
    const m = new Matrix4();
    const qn = new Quaternion();
    pegList.forEach(([x, z], i) => {
      m.compose(new Vector3(x, baseHeight(x, z) - 0.05, z), qn.setFromAxisAngle(new Vector3(0.2, 0, 1).normalize(), (i % 5) * 0.03), new Vector3(1, 1, 1));
      this.pegs.setMatrixAt(i, m);
    });
    this.pegs.castShadow = q.shadows;
    this.object.add(this.pegs);

    // ---- The hard rock (Bukhari 4101) and the loose rubble it became ----------------
    this.rockMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    patchSurface(this.rockMat, {
      uniforms: U,
      key: 'bt-trench-rock',
      functions: BASALT_GLSL,
      albedo: 'float hh; vec3 b = bt_basalt(vThWorld, thWN, hh); thAlbedo = mix(vec3(1.0), b * 2.2, 0.5); thBump = hh;',
      bumpScale: 0.9,
      detailOctaves: q.detailOctaves,
    });
    const rockGeo = new IcosahedronGeometry(1, 2);
    jitter(rockGeo, 0.25, 11);
    rockGeo.scale(1.9, 1.15, 1.5);
    colorize(rockGeo, 0xcfc6b8);
    const rubbleGeo = new BufferGeometry();
    {
      const parts: number[] = [];
      const cols: number[] = [];
      for (let i = 0; i < 26; i++) {
        const g = new IcosahedronGeometry(0.16 + ((i * 37) % 10) / 40, 0);
        const a = i * 2.39;
        const r = 0.2 + ((i * 13) % 9) / 7;
        g.translate(Math.cos(a) * r, 0.08 + ((i * 7) % 3) * 0.08, Math.sin(a) * r * 0.7);
        const p = g.getAttribute('position');
        for (let k = 0; k < p.count; k++) {
          parts.push(p.getX(k), p.getY(k), p.getZ(k));
          cols.push(0.8, 0.77, 0.72);
        }
        g.dispose();
      }
      rubbleGeo.setAttribute('position', new BufferAttribute(new Float32Array(parts), 3));
      rubbleGeo.setAttribute('color', new BufferAttribute(new Float32Array(cols), 3));
      rubbleGeo.computeVertexNormals();
    }
    this.geometries.push(rockGeo, rubbleGeo);
    this.rock = new Mesh(rockGeo, this.rockMat);
    this.rubble = new Mesh(rubbleGeo, this.rockMat);
    for (const o of [this.rock, this.rubble]) {
      o.castShadow = q.shadows;
      o.receiveShadow = q.shadows;
      this.object.add(o);
    }

    const [rx, rz] = TRENCH_ROCK;
    const depth = groundHeight(rx, rz, 1);
    this.obstacles.push(
      { kind: 'circle', x: rx, z: rz, r: 2.05, top: depth + 5, when: () => rockState(this.env.dig).exposed > 0.01 && rockState(this.env.dig).broken < 0.6 },
      { kind: 'circle', x: rx, z: rz, r: 1.75, top: depth + 0.9, when: () => rockState(this.env.dig).broken >= 0.6 },
    );

    const middle = (TRENCH.floor + TRENCH.rim) / 2;
    for (let x = TRENCH.x0 + 3; x < TRENCH.x1; x += 6) {
      if (!isDug(x)) continue;
      const s = trenchSlope(x);
      const k = 1 / Math.sqrt(1 + s * s);
      for (const side of [-1, 1]) {
        // The ramps lead down on the south side.
        if (side === 1 && rampWeight(x) > 0.02) continue;
        this.walls.push({
          kind: 'box', x: x - s * k * middle * side, z: trenchZ(x) + k * middle * side, halfX: 3.2, halfZ: (TRENCH.rim - TRENCH.floor) / 2, yaw: -Math.atan(s),
          when: () => digFraction(x, this.env.dig) * trenchEnds(x) > 0.15,
        });
      }
    }

    // ---- Pick proxies ---------------------------------------------------------------
    const proxyGeo = new BoxGeometry(1, 1, 1);
    this.geometries.push(proxyGeo);
    for (const rp of RAMPS) {
      const p = new Mesh(proxyGeo, this.proxyMat);
      const z = trenchZ(rp.x);
      p.position.set(rp.x, baseHeight(rp.x, z) - 1, z + 4);
      p.scale.set(rp.halfLen * 2 + 8, 6, 22);
      p.rotation.y = -Math.atan(trenchSlope(rp.x));
      p.updateMatrixWorld();
      this.sectionProxies.push(p);
      this.object.add(p);
      const id = rp.id;
      this.interactables.push({
        id,
        targets: [p],
        maxDistance: 140,
        isAvailable: (env) => env.dig > 0.15,
        anchor: (out, env) => {
          out.set(rp.x, groundHeight(rp.x, z + 3, env.dig) + 4.2, z + 3);
          return true;
        },
      });
    }
    for (let x = TRENCH.x0 + 30; x < TRENCH.x1 - 30; x += 60) {
      if (!isDug(x + 30)) continue;
      const z = trenchZ(x + 30);
      const p = new Mesh(proxyGeo, this.proxyMat);
      p.position.set(x + 30, baseHeight(x + 30, z) - 1.5, z);
      p.scale.set(62, 5, 12);
      p.rotation.y = -Math.atan(trenchSlope(x + 30));
      p.updateMatrixWorld();
      this.lineProxies.push(p);
      this.object.add(p);
    }
    this.interactables.push({
      id: 'trench',
      targets: this.lineProxies,
      maxDistance: 400,
      isAvailable: () => true,
      anchor: (out, env) => {
        const x = -130;
        const z = trenchZ(x);
        out.set(x, groundHeight(x, z, env.dig) + 3, z);
        return true;
      },
    });
  }

  /** The strip mesh: rows of cross-sections along x. */
  private buildStrip(step: number): BufferGeometry {
    const xs: number[] = [];
    for (let x = TRENCH.x0 - OVERRUN; x < TRENCH.x1 + OVERRUN; x += step) xs.push(x);
    xs.push(TRENCH.x1 + OVERRUN);
    const cols = SECTION.length;
    const rows = xs.length;
    const nV = rows * cols;
    const pos = new Float32Array(nV * 3);
    const nor = new Float32Array(nV * 3);
    const norDug = new Float32Array(nV * 3);
    const col = new Float32Array(nV * 3);
    const prof = new Float32Array(nV);
    const pace = new Float32Array(nV);
    const ends = new Float32Array(nV);
    const rockA = new Float32Array(nV);
    const c = new Color();
    const e = 0.35;
    for (let j = 0; j < rows; j++) {
      const xr = xs[j];
      const s = trenchSlope(xr);
      const k = 1 / Math.sqrt(1 + s * s);
      const zr = trenchZ(xr);
      for (let i = 0; i < cols; i++) {
        const d = SECTION[i];
        const x = xr - s * k * d;
        const z = zr + k * d;
        const v = j * cols + i;
        const h = baseHeight(x, z);
        pos[v * 3] = x;
        pos[v * 3 + 1] = h;
        pos[v * 3 + 2] = z;
        // Base normal and the normal at full depth (the shader blends them while digging).
        const bnx = baseHeight(x - e, z) - baseHeight(x + e, z);
        const bnz = baseHeight(x, z - e) - baseHeight(x, z + e);
        const bl = Math.hypot(bnx, 2 * e, bnz);
        nor[v * 3] = bnx / bl;
        nor[v * 3 + 1] = (2 * e) / bl;
        nor[v * 3 + 2] = bnz / bl;
        const dnx = groundHeight(x - e, z, 1) - groundHeight(x + e, z, 1);
        const dnz = groundHeight(x, z - e, 1) - groundHeight(x, z + e, 1);
        const dl = Math.hypot(dnx, 2 * e, dnz);
        norDug[v * 3] = dnx / dl;
        norDug[v * 3 + 1] = (2 * e) / dl;
        norDug[v * 3 + 2] = dnz / dl;
        const inside = x >= TRENCH.x0 - 2 && x <= TRENCH.x1 + 2;
        prof[v] = inside ? trenchProfile(trenchDistance(x, z), rampWeight(x), x) : 0;
        pace[v] = sectionPace(x);
        ends[v] = inside ? trenchEnds(x) : 0;
        const { color, rock } = groundColor(x, z, (2 * e) / bl, c);
        col[v * 3] = color.r;
        col[v * 3 + 1] = color.g;
        col[v * 3 + 2] = color.b;
        rockA[v] = rock;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = j * cols + i;
        const b = a + 1;
        const cc = a + cols;
        const d = cc + 1;
        idx.push(a, b, cc, b, d, cc);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('aNormalDug', new BufferAttribute(norDug, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('aProf', new BufferAttribute(prof, 1));
    g.setAttribute('aPace', new BufferAttribute(pace, 1));
    g.setAttribute('aEnds', new BufferAttribute(ends, 1));
    g.setAttribute('aRock', new BufferAttribute(rockA, 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    // Pegs mark the line until the digging has taken hold.
    this.pegs.visible = env.dig < 0.12 && env.diggers > 0.05;
    // The rock shows in its section once the work reaches it, then breaks up.
    const [rx, rz] = TRENCH_ROCK;
    this.env = env;
    const { exposed, broken } = rockState(env.dig);
    const floor = groundHeight(rx, rz, env.dig);
    this.rock.visible = exposed > 0.01 && broken < 0.99;
    const shrink = 1 - broken * 0.85;
    this.rock.position.set(rx, floor + 0.6 * shrink - (1 - exposed) * 1.2, rz);
    this.rock.scale.setScalar(Math.max(0.05, shrink));
    this.rock.rotation.set(0.1, 0.6, 0.05);
    this.rubble.visible = broken > 0.01;
    this.rubble.position.set(rx, floor, rz);
    this.rubble.scale.set(1.2, broken * 1.4, 1.2);
    this.rubble.rotation.y = 0.6;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.pegMat.dispose();
    this.rockMat.dispose();
    this.proxyMat.dispose();
    this.pegs.dispose();
    this.object.clear();
  }
}

function jitter(g: BufferGeometry, amount: number, seed: number): void {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n = 1 + amount * worldNoise.noise(x * 1.7 + seed, z * 1.7 + y * 1.3);
    p.setXYZ(i, x * n, y * n, z * n);
  }
  g.computeVertexNormals();
}

function colorize(g: BufferGeometry, hex: number): void {
  const c = new Color().setHex(hex);
  const n = g.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new BufferAttribute(arr, 3));
}

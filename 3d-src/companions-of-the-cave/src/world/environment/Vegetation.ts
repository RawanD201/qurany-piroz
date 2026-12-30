import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createRng } from '../../core/noise';
import type { PlantPart, Solid } from '../../controls/solid/solids';
import type { QualityProfile } from '../../core/types';
import { type HeightGrid, sampleGrid } from '../heightGrid';
import { type PlantLife, type TreeKind, rockPlacements, shrubPlacements, treePlacements } from '../layout';
import type { SharedUniforms } from '../sharedUniforms';
import { turnedSolid } from '../turnedSolid';
import { perPoint } from '../../gfx/whole';
import { addRelief } from '../../gfx/relief';

/**
 * Trees, shrubs and boulders (original low-poly models), instanced. Every
 * plant has a life: it sprouts in a given year, grows, and eventually dies and
 * falls, while others take its place — so over the centuries of the stay the
 * landscape visibly renews itself. Deciduous trees follow the seasons. All of
 * this is an artistic visualisation.
 */

type Part = { geo: THREE.BufferGeometry; color: number; crown: number; sway: number };

/** Chunk size (m): instances are grouped so whole chunks can be culled by the camera and the shadow map. */
const CHUNK = 420;

/** An egg around everything a geometry draws. */
function enclosed(g: THREE.BufferGeometry): Extract<PlantPart, { kind: 'lump' }> {
  g.computeBoundingBox();
  const box = g.boundingBox as THREE.Box3;
  const at = box.getCenter(new THREE.Vector3());
  const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  const v = new THREE.Vector3();
  let k = 1;
  for (let i = 0; i < g.attributes.position.count; i++) k = Math.max(k, v.fromBufferAttribute(g.attributes.position, i).sub(at).divide(half).length());
  half.multiplyScalar(k);
  return { kind: 'lump', at: [at.x, at.y, at.z], half: [half.x, half.y, half.z] };
}

/** What of a plant, or of a rock, is solid. */
const solidParts = (g: THREE.BufferGeometry): PlantPart[] => g.userData.parts as PlantPart[];

function prepare(parts: Part[]): THREE.BufferGeometry {
  const solid = parts.flatMap((p) => (p.geo.userData.rods as PlantPart[] | undefined) ?? [enclosed(p.geo)]);
  const prepared = parts.map((p) => {
    // Indexed parts get smooth normals before being split for merging.
    if (p.geo.index) p.geo.computeVertexNormals();
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    if (g !== p.geo) p.geo.dispose();
    if (g.attributes.uv) g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    const col = new Float32Array(n * 3);
    const crown = new Float32Array(n).fill(p.crown);
    const sway = new Float32Array(n);
    const c = new THREE.Color(p.crown ? 0xffffff : p.color);
    // Darker underneath and inside, lighter on top (a cheap ambient occlusion).
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      const y = g.attributes.position.getY(i);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    for (let i = 0; i < n; i++) {
      const y = g.attributes.position.getY(i);
      const k = p.crown ? 0.72 + 0.4 * ((y - minY) / Math.max(0.01, maxY - minY)) : 1;
      col[i * 3] = c.r * k;
      col[i * 3 + 1] = c.g * k;
      col[i * 3 + 2] = c.b * k;
      sway[i] = p.sway * Math.max(0, y);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aCrown', new THREE.BufferAttribute(crown, 1));
    g.setAttribute('aSway', new THREE.BufferAttribute(sway, 1));
    return g;
  });
  const merged = mergeGeometries(prepared, false) as THREE.BufferGeometry;
  for (const g of prepared) g.dispose();
  merged.computeBoundingSphere();
  merged.userData.parts = solid;
  return merged;
}

function lumpy(radius: number, detail: number, seed: number, sx: number, sy: number, sz: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(radius, 6 + detail * 3, 4 + detail * 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i);
    const py = p.getY(i);
    const pz = p.getZ(i);
    const k = 0.8 + 0.36 * Math.abs(Math.sin(px * 3.1 + seed) * Math.cos(pz * 2.7 - seed * 0.7) + Math.sin(py * 4.3 + seed * 1.3) * 0.4);
    p.setXYZ(i, px * k * sx + x, py * k * sy + y, pz * k * sz + z);
  }
  return g;
}

function trunk(r0: number, r1: number, h: number, lean: number, segs = 5): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r1, r0, h, segs, 2, true);
  g.translate(0, h / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / h;
    p.setX(i, p.getX(i) + lean * t * t);
  }
  const mid: [number, number, number] = [lean / 4, h / 2, 0];
  g.userData.rods = [{ kind: 'rod', a: [0, 0, 0], b: mid, r: r0 }, { kind: 'rod', a: mid, b: [lean, h, 0], r: (r0 + r1) / 2 }] satisfies PlantPart[];
  return g;
}

function branch(r: number, from: THREE.Vector3, to: THREE.Vector3): THREE.BufferGeometry {
  const len = from.distanceTo(to);
  const g = new THREE.CylinderGeometry(r * 0.55, r, len, 4, 1, true);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  g.translate(from.x, from.y, from.z);
  g.userData.rods = [{ kind: 'rod', a: [from.x, from.y, from.z], b: [to.x, to.y, to.z], r }] satisfies PlantPart[];
  return g;
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function pineGeometry(): THREE.BufferGeometry {
  // An umbrella-crowned pine: a tall, slightly leaning trunk and a flat, layered crown.
  const parts: Part[] = [{ geo: trunk(0.28, 0.16, 8.5, 0.8), color: 0x6a5240, crown: 0, sway: 0.01 }];
  const rng = createRng(31);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rng();
    const r = i === 0 ? 0 : 1.4 + rng() * 0.8;
    parts.push({ geo: lumpy(1.6 + rng() * 0.5, 0, 40 + i, 1.2, 0.5, 1.2, 0.8 + Math.cos(a) * r, 8.6 + rng() * 0.9, Math.sin(a) * r), color: 0x3d5a2f, crown: 1, sway: 0.03 });
  }
  return prepare(parts);
}

function cypressGeometry(): THREE.BufferGeometry {
  return prepare([
    { geo: trunk(0.18, 0.12, 1.4, 0), color: 0x5a4636, crown: 0, sway: 0 },
    { geo: lumpy(1, 1, 52, 0.85, 4.4, 0.85, 0, 5.0, 0), color: 0x2f4a2b, crown: 1, sway: 0.025 },
    { geo: lumpy(0.6, 0, 53, 0.8, 1.6, 0.8, 0, 9.0, 0), color: 0x324d2c, crown: 1, sway: 0.035 },
  ]);
}

function oakGeometry(): THREE.BufferGeometry {
  // A broad deciduous tree: branches stay visible when the leaves are gone in winter.
  const parts: Part[] = [
    { geo: trunk(0.42, 0.26, 3.2, 0.2, 7), color: 0x5e4b3c, crown: 0, sway: 0 },
    { geo: branch(0.2, V(0.2, 3.0, 0), V(2.4, 5.6, 0.6)), color: 0x5e4b3c, crown: 0, sway: 0.01 },
    { geo: branch(0.2, V(0.2, 3.0, 0), V(-1.8, 5.8, 1.4)), color: 0x5e4b3c, crown: 0, sway: 0.01 },
    { geo: branch(0.18, V(0.2, 3.0, 0), V(-0.4, 6.2, -2.0)), color: 0x5e4b3c, crown: 0, sway: 0.01 },
    { geo: branch(0.16, V(0.2, 3.0, 0), V(0.6, 6.8, 0.2)), color: 0x5e4b3c, crown: 0, sway: 0.01 },
  ];
  const rng = createRng(61);
  const centres: Array<[number, number, number]> = [
    [2.2, 6.0, 0.6],
    [-1.7, 6.2, 1.3],
    [-0.4, 6.6, -1.9],
    [0.6, 7.4, 0.2],
    [0.3, 5.6, 0.2],
    [1.2, 6.4, -1.0],
  ];
  centres.forEach(([x, y, z], i) => {
    parts.push({ geo: lumpy(1.75 + rng() * 0.5, 0, 70 + i, 1, 0.8, 1, x, y, z), color: 0x4c6a30, crown: 1, sway: 0.03 });
  });
  return prepare(parts);
}

function oliveGeometry(): THREE.BufferGeometry {
  const parts: Part[] = [
    { geo: trunk(0.36, 0.22, 1.8, 0.35, 6), color: 0x6b5e50, crown: 0, sway: 0 },
    { geo: branch(0.16, V(0.3, 1.6, 0), V(1.3, 2.8, 0.4)), color: 0x6b5e50, crown: 0, sway: 0.01 },
    { geo: branch(0.16, V(0.3, 1.6, 0), V(-0.8, 2.9, -0.6)), color: 0x6b5e50, crown: 0, sway: 0.01 },
  ];
  const rng = createRng(81);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    parts.push({ geo: lumpy(1.3 + rng() * 0.3, 0, 90 + i, 1.1, 0.75, 1.1, 0.3 + Math.cos(a) * 0.9, 3.1 + rng() * 0.5, Math.sin(a) * 0.9), color: 0x7a8762, crown: 1, sway: 0.03 });
  }
  return prepare(parts);
}

function shrubGeometry(): THREE.BufferGeometry {
  const g = lumpy(0.8, 0, 77, 1.25, 0.7, 1.25, 0, 0.32, 0);
  return prepare([{ geo: g, color: 0xffffff, crown: 1, sway: 0.25 }]);
}

function rockGeometry(): THREE.BufferGeometry {
  const g = new THREE.DodecahedronGeometry(1, 1);
  const p = g.attributes.position;
  const rng = createRng(91);
  const rough = perPoint(g, rng);
  for (let i = 0; i < p.count; i++) {
    const k = 0.72 + rough(i) * 0.45;
    // Flattened tops and bedding: limestone blocks rather than round pebbles.
    const y = p.getY(i);
    p.setXYZ(i, p.getX(i) * k * 1.35, (y > 0.45 ? 0.45 + (y - 0.45) * 0.3 : y) * k * 0.85, p.getZ(i) * k * 1.05);
  }
  return prepare([{ geo: g, color: 0xffffff, crown: 0, sway: 0 }]);
}

interface KindSpec {
  geo: THREE.BufferGeometry;
  maturity: number;
  deciduous: boolean;
  crownGreen: number;
  crownAutumn: number;
  castShadow: boolean;
}

/** Vertex code shared by the colour and shadow materials: growth, falling, seasonal crown and wind. */
const GROWTH_PARS = /* glsl */ `
attribute vec4 aLife;
attribute float aCrown;
attribute float aSway;
uniform float uYear;
uniform float uLeaf;
uniform float uTime;
uniform float uWind;
uniform float uMaturity;
uniform float uDeciduous;
varying float vCrown;
`;

const GROWTH_VERTEX = /* glsl */ `
  float age = uYear - aLife.x;
  float grow = age < 0.0 ? 0.0 : 0.06 + 0.94 * pow(smoothstep(0.0, uMaturity, age), 0.8);
  // After it dies the plant falls over, then decays.
  float fall = smoothstep(aLife.y, aLife.y + 1.2, uYear);
  float decay = 1.0 - smoothstep(aLife.y + 2.0, aLife.y + 7.0, uYear);
  float sz = grow * decay;
  vec3 p = transformed * sz;
  // Deciduous crowns shrink towards their centre when the leaves are gone.
  float leaf = mix(1.0, max(uLeaf, 0.0), uDeciduous * aCrown);
  vec3 centre = vec3(0.0, p.y, 0.0);
  p = mix(centre + (p - centre) * 0.6, p, leaf) * mix(1.0, step(0.04, leaf), uDeciduous * aCrown);
  float ph = aLife.w * 6.2831;
  p.x += sin(uTime * 1.2 + ph) * (0.2 + uWind) * aSway * sz * (1.0 - fall);
  p.z += cos(uTime * 0.9 + ph * 1.3) * (0.2 + uWind) * aSway * 0.6 * sz * (1.0 - fall);
  float ang = fall * 1.45;
  float cA = cos(ang);
  float sA = sin(ang);
  vec3 axisDir = vec3(cos(ph), 0.0, sin(ph));
  // Rotate about a horizontal axis through the base (Rodrigues).
  p = p * cA + cross(axisDir, p) * sA + axisDir * dot(axisDir, p) * (1.0 - cA);
  p.y -= (1.0 - decay) * 0.6;
  transformed = p;
  vCrown = aCrown;
`;

export class Vegetation {
  readonly object = new THREE.Group();
  /** Trunks, crowns, bushes and rocks: nobody walks through them, and no camera flies through them. */
  readonly solids: Solid[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; grid: HeightGrid }) {
    this.object.name = 'Vegetation';
    const q = opts.quality;
    const sh = opts.shared;
    const ground = (x: number, z: number) => sampleGrid(opts.grid, x, z);

    const growthMaterial = (name: string, spec: { maturity: number; deciduous: boolean; crownGreen: number; crownAutumn: number; seasonal: boolean }) => {
      const uniforms = {
        uYear: sh.uYear,
        uLeaf: sh.uLeaf,
        uTime: sh.uTime,
        uWind: sh.uWind,
        uGreen: sh.uGreen,
        uAutumn: sh.uAutumn,
        uMaturity: { value: spec.maturity },
        uDeciduous: { value: spec.deciduous ? 1 : 0 },
        uSeasonal: { value: spec.seasonal ? 1 : 0 },
        uCrownGreen: { value: new THREE.Color(spec.crownGreen) },
        uCrownAutumn: { value: new THREE.Color(spec.crownAutumn) },
      };
      const patchVertex = (shader: THREE.WebGLProgramParametersWithUniforms) => {
        Object.assign(shader.uniforms, uniforms);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `#include <common>\n${GROWTH_PARS}`)
          .replace('#include <begin_vertex>', `#include <begin_vertex>\n${GROWTH_VERTEX}`);
      };
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.DoubleSide });
      mat.name = name;
      mat.onBeforeCompile = (shader) => {
        patchVertex(shader);
        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            uniform float uGreen;
            uniform float uAutumn;
            uniform float uSeasonal;
            uniform float uDeciduous;
            uniform vec3 uCrownGreen;
            uniform vec3 uCrownAutumn;
            varying float vCrown;`,
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            if (vCrown > 0.5) {
              vec3 crown = uCrownGreen * diffuseColor.r * 1.1;
              // Shrubs dry out in the dry season; deciduous crowns turn in autumn.
              vec3 dry = vec3(0.36, 0.3, 0.17);
              crown = mix(crown, dry * diffuseColor.r * 1.1, uSeasonal * (1.0 - smoothstep(0.2, 0.75, uGreen)) * 0.75);
              crown = mix(crown, uCrownAutumn, uDeciduous * uAutumn);
              diffuseColor.rgb = crown;
            }`,
          );
      };
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
      depth.onBeforeCompile = (shader) => patchVertex(shader);
      this.materials.push(mat, depth);
      return { mat, depth };
    };

    const build = (name: string, geo: THREE.BufferGeometry, mats: { mat: THREE.Material; depth: THREE.Material }, list: PlantLife[], sink: number, shadows: boolean, maturity: number) => {
      // Group the plants into chunks so the camera and the shadow map can skip whole chunks.
      const chunks = new Map<string, PlantLife[]>();
      for (const p of list) {
        const k = `${Math.floor(p.x / CHUNK)},${Math.floor(p.z / CHUNK)}`;
        let c = chunks.get(k);
        if (!c) chunks.set(k, (c = []));
        c.push(p);
      }
      const rng = createRng(name.length * 977);
      for (const items of chunks.values()) {
        // Each chunk shares the vertex data and has its own per-instance life attribute.
        const cg = new THREE.BufferGeometry();
        for (const [key, attr] of Object.entries(geo.attributes)) cg.setAttribute(key, attr);
        cg.boundingSphere = geo.boundingSphere?.clone() ?? null;
        if (cg.boundingSphere) cg.boundingSphere.radius *= 1.6;
        this.geometries.push(cg);
        addRelief(mats.mat, { kind: 'plant', level: opts.quality.level });
        const im = new THREE.InstancedMesh(cg, mats.mat, items.length);
        im.name = name;
        im.customDepthMaterial = mats.depth;
        const life = new Float32Array(items.length * 4);
        const m = new THREE.Matrix4();
        const qn = new THREE.Quaternion();
        const sc = new THREE.Vector3();
        const pos = new THREE.Vector3();
        const up = new THREE.Vector3(0, 1, 0);
        items.forEach((p, i) => {
          qn.setFromAxisAngle(up, p.rot);
          sc.setScalar(p.scale);
          pos.set(p.x, ground(p.x, p.z) - sink * p.scale, p.z);
          m.compose(pos, qn, sc);
          im.setMatrixAt(i, m);
          life[i * 4] = p.born;
          life[i * 4 + 1] = p.died;
          life[i * 4 + 2] = p.scale;
          life[i * 4 + 3] = rng();
          this.solids.push({
            kind: 'plant',
            at: [pos.x, pos.y, pos.z],
            rot: p.rot,
            scale: p.scale,
            life: { born: p.born, died: p.died, maturity, falls: life[i * 4 + 3] * 6.2831 },
            parts: solidParts(geo),
          });
        });
        cg.setAttribute('aLife', new THREE.InstancedBufferAttribute(life, 4));
        im.instanceMatrix.needsUpdate = true;
        im.castShadow = shadows;
        im.receiveShadow = true;
        im.computeBoundingSphere();
        im.frustumCulled = true;
        this.object.add(im);
      }
    };

    const kinds: Record<TreeKind, KindSpec> = {
      pine: { geo: pineGeometry(), maturity: 55, deciduous: false, crownGreen: 0x3a5530, crownAutumn: 0x3a5530, castShadow: true },
      cypress: { geo: cypressGeometry(), maturity: 45, deciduous: false, crownGreen: 0x2c4628, crownAutumn: 0x2c4628, castShadow: true },
      oak: { geo: oakGeometry(), maturity: 70, deciduous: true, crownGreen: 0x4b6a2e, crownAutumn: 0x9a6428, castShadow: true },
      olive: { geo: oliveGeometry(), maturity: 40, deciduous: false, crownGreen: 0x76845f, crownAutumn: 0x76845f, castShadow: true },
    };
    const trees = treePlacements(q.vegetationScale);
    for (const kind of Object.keys(kinds) as TreeKind[]) {
      const k = kinds[kind];
      // Separate geometry per instanced mesh (aLife is per mesh).
      const mats = growthMaterial(`Tree:${kind}`, { maturity: k.maturity, deciduous: k.deciduous, crownGreen: k.crownGreen, crownAutumn: k.crownAutumn, seasonal: false });
      this.geometries.push(k.geo);
      build(`Trees:${kind}`, k.geo, mats, trees.filter((t) => t.kind === kind), 0.15, k.castShadow && q.shadows, k.maturity);
    }
    const shrubGeo = shrubGeometry();
    const overGeo = shrubGeo.clone();
    this.geometries.push(shrubGeo, overGeo);
    const shrubMaturity = 8;
    const shrubMats = growthMaterial('Shrubs', { maturity: shrubMaturity, deciduous: false, crownGreen: 0x5a6a3a, crownAutumn: 0x5a6a3a, seasonal: true });
    const shrubs = shrubPlacements(q.vegetationScale);
    build('Shrubs', shrubGeo, shrubMats, shrubs.filter((s) => !s.overgrowth), 0.12, false, shrubMaturity);
    build('Shrubs:overgrowth', overGeo, shrubMats, shrubs.filter((s) => s.overgrowth), 0.1, q.shadows, shrubMaturity);

    // Boulders do not change.
    const rockGeo = rockGeometry();
    this.geometries.push(rockGeo);
    const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    rockMat.name = 'Boulders';
    this.materials.push(rockMat);
    const rocks = rockPlacements(q.vegetationScale);
    const tints = [0xb8ab95, 0xab9f8b, 0xa29784, 0xc2b59e].map((c) => new THREE.Color(c));
    const rng = createRng(4242);
    const chunks = new Map<string, typeof rocks>();
    for (const r of rocks) {
      const k = `${Math.floor(r.x / CHUNK)},${Math.floor(r.z / CHUNK)}`;
      let c = chunks.get(k);
      if (!c) chunks.set(k, (c = []));
      c.push(r);
    }
    const m = new THREE.Matrix4();
    const e = new THREE.Euler();
    const qn = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const pos = new THREE.Vector3();
    const middle = new THREE.Vector3();
    const [stone] = solidParts(rockGeo) as Array<Extract<PlantPart, { kind: 'lump' }>>;
    for (const items of chunks.values()) {
      addRelief(rockMat, { kind: 'ground', level: opts.quality.level });
      const rim = new THREE.InstancedMesh(rockGeo, rockMat, items.length);
      rim.name = 'Boulders';
      items.forEach((r, i) => {
        e.set(r.tilt, r.rot, r.tilt * 0.5);
        qn.setFromEuler(e);
        s.set(r.scale, r.scale * 0.8, r.scale);
        pos.set(r.x, ground(r.x, r.z) - r.scale * 0.32, r.z);
        m.compose(pos, qn, s);
        rim.setMatrixAt(i, m);
        this.solids.push(turnedSolid(m.setPosition(middle.set(...stone.at).applyMatrix4(m)), stone.half));
        rim.setColorAt(i, tints[Math.floor(rng() * tints.length)]);
      });
      rim.instanceMatrix.needsUpdate = true;
      if (rim.instanceColor) rim.instanceColor.needsUpdate = true;
      rim.castShadow = q.shadows;
      rim.receiveShadow = true;
      rim.computeBoundingSphere();
      this.object.add(rim);
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.traverse((o) => {
      if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    });
    this.object.removeFromParent();
  }
}

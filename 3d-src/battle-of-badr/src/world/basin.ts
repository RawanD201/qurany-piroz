/**
 * The basin (ḥawḍ) beside the main well: a hand-made bank of packed earth and rough stones
 * holding well water. Its uneven outline and its size are reconstruction.
 */
import { BufferAttribute, BufferGeometry, Color, Group, IcosahedronGeometry, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export interface Basin {
  object: Group;
  dispose: () => void;
}

/** The same "random" number between 0 and 1 for the same `n`. */
const pick = (n: number): number => {
  const s = Math.sin(n * 127.1 + 3.7) * 43758.5453;
  return s - Math.floor(s);
};

/** How far outside the water's edge, how high above the ground, and how light each line of the bank is. */
const BANK: ReadonlyArray<readonly [number, number, number]> = [
  [-0.4, 0.02, 0.36],
  [-0.08, 0.24, 0.42],
  [0.04, 0.34, 0.6],
  [0.18, 0.47, 0.88],
  [0.4, 0.52, 1],
  [0.64, 0.44, 1.02],
  [0.95, 0.2, 0.98],
  [1.35, -0.12, 0.94],
];
const WATER = 0.29;

export function basin(at: { x: number; z: number; halfX: number; halfZ: number; yaw: number }, ground: (x: number, z: number) => number, shadows: boolean): Basin {
  const object = new Group();
  object.name = 'basin';
  const level = ground(at.x, at.z);
  const [c, s] = [Math.cos(at.yaw), Math.sin(at.yaw)];
  const world = (x: number, z: number): [number, number] => [at.x + x * c + z * s, at.z - x * s + z * c];
  /** The water's edge at angle `a`, moved outward by `out`: a rounded, uneven oblong. */
  const edge = (a: number, out: number): [number, number] => {
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const wave = 1 + 0.035 * Math.sin(a * 3 + 0.6) + 0.025 * Math.sin(a * 5 + 2.1);
    return [
      Math.sign(ca) * Math.abs(ca) ** 0.62 * ((at.halfX - 0.5) * wave + out),
      Math.sign(sa) * Math.abs(sa) ** 0.62 * ((at.halfZ - 0.5) * wave + out),
    ];
  };
  /** The angle at share `t` (0 to 1) of the way around, measured along the edge. */
  const steps = 360;
  const walked = [0];
  for (let i = 1; i <= steps; i++) {
    const [p, q] = [edge(((i - 1) / steps) * Math.PI * 2, 0.6), edge((i / steps) * Math.PI * 2, 0.6)];
    walked.push(walked[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  const along = (t: number): number => {
    const i = walked.findIndex((d) => d >= (t % 1) * walked[steps]);
    return (i / steps) * Math.PI * 2;
  };

  // The bank of earth.
  const around = 96;
  const earth = new Color(0x9b8564);
  const pos: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  BANK.forEach(([out, height, light], r) => {
    for (let i = 0; i < around; i++) {
      const a = (i / around) * Math.PI * 2;
      const lump = Math.sin(a * 11 + r) * 0.5 + Math.sin(a * 23 + r * 2.3) * 0.3 + pick(i + r * around) * 0.4;
      const [x, z] = world(...edge(a, out + lump * 0.05));
      const base = r < 4 ? level : level + (ground(x, z) - level) * Math.min(1, (r - 3) / 3);
      pos.push(x, base + height + (r > 1 && r < 7 ? lump * 0.045 : 0), z);
      const k = light * (0.94 + 0.12 * pick(i * 3 + r));
      col.push(earth.r * k, earth.g * k, earth.b * k);
      if (r + 1 < BANK.length) {
        const j = (i + 1) % around;
        const [p, q, u, v] = [r * around + i, r * around + j, (r + 1) * around + i, (r + 1) * around + j];
        index.push(p, q, v, p, v, u);
      }
    }
  });
  const bank = new BufferGeometry();
  bank.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  bank.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  bank.setIndex(index);
  bank.computeVertexNormals();

  // Rough stones pressed into it: a course outside and a smaller one along the top.
  const rough = new IcosahedronGeometry(1, 1);
  rough.deleteAttribute('uv');
  rough.deleteAttribute('normal');
  const unit = mergeVertices(rough);
  rough.dispose();
  const stones: BufferGeometry[] = [];
  const v = new Vector3();
  const turn = new Quaternion();
  const axis = new Vector3();
  for (const [row, count, out, height, size] of [[0, 46, 0.86, 0.2, 0.25], [1, 52, 0.42, 0.46, 0.19]] as const) {
    for (let i = 0; i < count; i++) {
      const n = i + row * 101;
      if (pick(n + 0.5) < 0.12) continue;
      const g = unit.clone();
      const p = g.getAttribute('position');
      const big = size * (0.75 + 0.55 * pick(n + 7));
      turn.setFromAxisAngle(axis.set(pick(n) - 0.5, 1, pick(n + 1) - 0.5).normalize(), pick(n + 2) * 6.283);
      const [x, z] = world(...edge(along((i + 0.4 * pick(n + 3)) / count), out + 0.12 * (pick(n + 4) - 0.5)));
      const y = (row ? level : (level + ground(x, z)) / 2) + height;
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k).multiplyScalar(0.84 + 0.3 * pick(n * 13 + k));
        v.set(v.x * big * 1.25, v.y * big * 0.72, v.z * big * 0.95).applyQuaternion(turn);
        p.setXYZ(k, x + v.x, y + v.y, z + v.z);
      }
      g.computeVertexNormals();
      const k = 0.8 + 0.35 * pick(n + 5);
      const tone = new Color(pick(n + 6) < 0.3 ? 0x8a7560 : 0x978b79).multiplyScalar(k);
      g.setAttribute('color', new BufferAttribute(new Float32Array(p.count * 3).map((_, m) => [tone.r, tone.g, tone.b][m % 3]), 3));
      stones.push(g);
    }
  }
  unit.dispose();

  // Water, muddy and shallow at the edge, with its surface a little unsettled.
  const rings = 7;
  const wp: number[] = [];
  const wn: number[] = [];
  const wc: number[] = [];
  const wi: number[] = [];
  const deep = new Color(0x37342a);
  const shallow = new Color(0x75633f);
  const tone = new Color();
  for (let r = 0; r <= rings; r++) {
    for (let i = 0; i < around; i++) {
      const f = r / rings;
      const [ex, ez] = edge((i / around) * Math.PI * 2, 0.03);
      const [x, z] = world(ex * f, ez * f);
      wp.push(x, level + WATER, z);
      v.set(0.035 * Math.sin(x * 3.1 + z * 1.7), 1, 0.035 * Math.sin(z * 3.7 - x * 1.3)).normalize();
      wn.push(v.x, v.y, v.z);
      tone.lerpColors(deep, shallow, f ** 5);
      wc.push(tone.r, tone.g, tone.b);
      if (r < rings) {
        const j = (i + 1) % around;
        const [p, q, t, u] = [r * around + i, r * around + j, (r + 1) * around + i, (r + 1) * around + j];
        wi.push(p, u, t, p, q, u);
      }
    }
  }
  const surface = new BufferGeometry();
  surface.setAttribute('position', new BufferAttribute(new Float32Array(wp), 3));
  surface.setAttribute('normal', new BufferAttribute(new Float32Array(wn), 3));
  surface.setAttribute('color', new BufferAttribute(new Float32Array(wc), 3));
  surface.setIndex(wi);

  const solid = mergeGeometries([bank, ...stones]);
  for (const g of [bank, ...stones]) g.dispose();
  const solidMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.96 });
  const waterMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.16, envMapIntensity: 0.45 });
  const walls = new Mesh(solid, solidMat);
  walls.castShadow = shadows;
  walls.receiveShadow = shadows;
  const water = new Mesh(surface, waterMat);
  water.receiveShadow = shadows;
  object.add(walls, water);
  return {
    object,
    dispose: () => {
      for (const d of [solid, surface, solidMat, waterMat]) d.dispose();
    },
  };
}

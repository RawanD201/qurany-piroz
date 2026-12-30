/**
 * Furnishings of the ark's three storeys: oil lamps on the aisle posts, straw in
 * the rooms, water jars and sacks of fodder. All of it is artistic
 * reconstruction (the Quran does not describe the inside of the ark).
 */
import type {
  BufferGeometry,
  Matrix4} from 'three';
import {
  BufferAttribute,
  Color,
  CylinderGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  Vector2,
  type Material,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SharedUniforms } from '../../core/uniforms';
import { mulberry32 } from '../../core/math';
import { worldNoise } from '../../core/noise';
import { LAMP_COUNT, LAMP_HEIGHT, LAMP_SPACING, LAMP_X, LAMP_Z0, applyArkLight } from '../../gfx/arkLight';
import { ARK } from '../layout';
import { JARS } from '../settlement/kit';

export interface HoldBuild {
  /** One group per storey. */
  storeys: Group[];
  /** What stands or hangs in the way: lamps, sacks and jars. */
  things: InstancedMesh[];
  update(time: number): void;
  dispose(): void;
}

function paint(geo: BufferGeometry, hex: number): BufferGeometry {
  const c = new Color().setHex(hex);
  const n = geo.getAttribute('position').count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = c.r;
    a[i * 3 + 1] = c.g;
    a[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new BufferAttribute(a, 3));
  return geo;
}

/** A hanging clay lamp on its bracket; the flame sits at the origin. */
function lampGeometry(): BufferGeometry {
  const bowl = new LatheGeometry(
    [new Vector2(0.001, -0.17), new Vector2(0.08, -0.16), new Vector2(0.135, -0.1), new Vector2(0.12, -0.055), new Vector2(0.09, -0.07), new Vector2(0.001, -0.085)],
    10,
  );
  const bracket = new CylinderGeometry(0.014, 0.014, 0.36, 5).rotateZ(Math.PI / 2).translate(0.17, 0.2, 0);
  const parts = [paint(bowl, 0x8a5230), paint(bracket, 0x2a211a)];
  for (const a of [0, 2.09, 4.19]) {
    const chain = new CylinderGeometry(0.006, 0.006, 0.31, 3);
    chain.rotateX(0.38).translate(0, 0.06, 0.06).rotateY(a);
    parts.push(paint(chain, 0x2a211a));
  }
  const geo = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return geo;
}

function flameGeometry(): BufferGeometry {
  return new LatheGeometry(
    [new Vector2(0.001, -0.05), new Vector2(0.03, -0.02), new Vector2(0.034, 0.015), new Vector2(0.018, 0.065), new Vector2(0.001, 0.13)],
    7,
  );
}

/** A low, uneven bed of straw, 1 × 1, resting on y = 0. */
function strawGeometry(seed: number): BufferGeometry {
  const g = new PlaneGeometry(1, 1, 14, 14).rotateX(-Math.PI / 2);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const edge = Math.max(0, 1 - Math.pow(Math.max(Math.abs(x), Math.abs(z)) * 2, 5));
    const n = worldNoise.noise(x * 4 + seed * 9, z * 4) * 0.5 + worldNoise.noise(x * 11, z * 11 + seed * 5) * 0.3;
    pos.setY(i, -0.03 + edge * (0.13 + n * 0.12));
  }
  g.computeVertexNormals();
  return g;
}

function sackGeometry(): BufferGeometry {
  const g = new SphereGeometry(0.34, 12, 9);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const t = y / 0.34;
    const pinch = t > 0.72 ? 1 - (t - 0.72) * 2.4 : 1;
    const sag = t < 0 ? 1.12 : 1;
    const fold = 1 + Math.sin(Math.atan2(z, x) * 7) * 0.05 * Math.max(0, t);
    x *= pinch * sag * fold;
    z *= pinch * sag * fold;
    y = Math.max(y * 1.25, -0.3) + 0.3;
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

function jarGeometry(): BufferGeometry {
  const g = new LatheGeometry(JARS[0].map(([r, y]) => new Vector2(r, y)), 20);
  g.scale(0.84, 0.84, 0.84);
  return g;
}

export function buildHold(u: SharedUniforms, level: 'low' | 'medium' | 'high'): HoldBuild {
  const geos: BufferGeometry[] = [];
  const mats: Material[] = [];
  const storeys = ARK.floors.map((_, i) => {
    const g = new Group();
    g.name = `hold-${i}`;
    return g;
  });
  const rand = mulberry32(1907);

  const lit = (m: MeshStandardMaterial, color = ''): MeshStandardMaterial => {
    m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      applyArkLight(shader, u);
      if (!color) return;
      shader.uniforms.uNoiseTex = u.uNoiseTex;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vHold;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHold = (instanceMatrix * vec4(transformed, 1.0)).xyz;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uNoiseTex;\nvarying vec3 vHold;')
        .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`);
    };
    mats.push(m);
    return m;
  };
  const strawMat = lit(
    new MeshStandardMaterial({ color: 0xc49a55, roughness: 1 }),
    /* glsl */ `{
  // Straw lies in all directions: two stretched layers of fine fibres.
  float a = texture2D(uNoiseTex, vec2(vHold.x * 0.22 + vHold.z * 0.1, vHold.z * 2.3 - vHold.x * 0.9)).a;
  float b = texture2D(uNoiseTex, vec2(vHold.x * 2.1 + vHold.z * 0.8, vHold.z * 0.24 - vHold.x * 0.08)).a;
  diffuseColor.rgb *= 0.35 + max(a, b) * 1.05;
}`,
  );
  const clayMat = lit(new MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }));
  const lampMat = lit(new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }));
  const flameMat = new MeshBasicMaterial({ color: new Color(9, 4.1, 1.15), fog: false });
  mats.push(flameMat);

  const lampGeo = lampGeometry();
  const flameGeo = flameGeometry();
  const straws = [strawGeometry(1), strawGeometry(2)];
  const sackGeo = sackGeometry();
  const jarGeo = jarGeometry();
  geos.push(lampGeo, flameGeo, ...straws, sackGeo, jarGeo);

  const o = new Object3D();
  const instanced = (geo: BufferGeometry, mat: Material, list: Matrix4[], parent: Group, colors?: Color[]): InstancedMesh => {
    const m = new InstancedMesh(geo, mat, list.length);
    list.forEach((x, i) => m.setMatrixAt(i, x));
    if (colors) colors.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    m.receiveShadow = false;
    parent.add(m);
    return m;
  };
  const place = (x: number, y: number, z: number, ry: number, sx: number, sy = sx, sz = sx): Matrix4 => {
    o.position.set(x, y, z);
    o.rotation.set(0, ry, 0);
    o.scale.set(sx, sy, sz);
    o.updateMatrix();
    return o.matrix.clone();
  };

  const things: InstancedMesh[] = [];
  const flames: InstancedMesh[] = [];
  const pitch = ARK.rooms.pitch;
  const depth = ARK.rooms.depth;
  ARK.floors.forEach((fy, storey) => {
    const lamps: Matrix4[] = [];
    for (let i = 0; i < LAMP_COUNT; i++) {
      for (const side of [-1, 1]) lamps.push(place(side * LAMP_X, fy + LAMP_HEIGHT, LAMP_Z0 + i * LAMP_SPACING, side > 0 ? 0 : Math.PI, 1));
    }
    things.push(instanced(lampGeo, lampMat, lamps, storeys[storey]));
    flames.push(instanced(flameGeo, flameMat, lamps, storeys[storey]));

    const straw: [Matrix4[], Matrix4[]] = [[], []];
    const sacks: Matrix4[] = [];
    const sackCol: Color[] = [];
    const jars: Matrix4[] = [];
    const jarCol: Color[] = [];
    for (let z = -ARK.innerHalfZ; z + pitch <= ARK.innerHalfZ + 0.01; z += pitch) {
      for (const side of [-1, 1]) {
        const mid = z + pitch / 2;
        const byDoor = storey === 1 && side < 0 && mid > ARK.door.z0 - 4 && mid < ARK.door.z1 + 4;
        if (byDoor) continue;
        const wall = side * ARK.innerHalfX;
        straw[rand() < 0.5 ? 0 : 1].push(place(wall - side * (depth * 0.5 + 0.35), fy, mid, side > 0 ? 0 : Math.PI, depth * 0.96, 1, pitch * 0.97));
        // Stores stand against the partitions at the mouth of the rooms.
        const storeroom = rand();
        const count = level === 'low' ? 1 : storeroom < 0.3 ? 4 : storeroom < 0.6 ? 2 : 0;
        for (let k = 0; k < count; k++) {
          const x = wall - side * (depth - 0.45 - (k % 2) * 0.62 - rand() * 0.12);
          const zz = mid + (k < 2 ? -1 : 1) * (pitch / 2 - 0.45 - rand() * 0.1);
          const s = 0.85 + rand() * 0.35;
          if (rand() < 0.55) {
            sacks.push(place(x, fy, zz, rand() * 6, s, s * (0.9 + rand() * 0.3), s));
            sackCol.push(new Color().setHex([0x9c8460, 0x8a7350, 0xab9570][Math.floor(rand() * 3)]));
          } else {
            jars.push(place(x, fy, zz, rand() * 6, s * 1.05));
            jarCol.push(new Color().setHex([0x8c7059, 0x9c8067, 0x7b634e][Math.floor(rand() * 3)]));
          }
        }
      }
    }
    straws.forEach((g, i) => straw[i].length && instanced(g, strawMat, straw[i], storeys[storey]));
    if (sacks.length) things.push(instanced(sackGeo, clayMat, sacks, storeys[storey], sackCol));
    if (jars.length) things.push(instanced(jarGeo, clayMat, jars, storeys[storey], jarCol));
  });

  return {
    storeys,
    things,
    update(time: number): void {
      const f = 0.92 + 0.05 * Math.sin(time * 7.3) + 0.04 * Math.sin(time * 13.1);
      flameMat.color.setRGB(9 * f, 4.1 * f, 1.15 * f);
    },
    dispose(): void {
      for (const g of storeys) for (const c of g.children) if (c instanceof InstancedMesh) c.dispose();
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

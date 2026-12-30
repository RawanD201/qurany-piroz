/** A piece of the mountain itself: broken rock with the beds of the land it was taken from (7:171). */
import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, type Mesh, MeshStandardMaterial } from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { fit, posts } from '../../controls/solid/fit';
import { worldNoise } from '../../core/simplex';
import { GROUND_GLSL } from '../../gfx/ground';
import type { LandLook } from '../../world/land/LandGround';
import { patchStandardMaterial } from '../../world/shaders/standardPatch';
import type { Kit } from '../Kit';

const vec = (c: readonly number[]): string => `vec3(${c.map((v) => v.toFixed(4)).join(', ')})`;

/** `r`: half its length, height and width. */
export function crag(kit: Kit, r: readonly [number, number, number], look: LandLook, boulder = false): Mesh {
  let g: BufferGeometry = new IcosahedronGeometry(1, kit.fine ? 58 : 34);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  const P = g.getAttribute('position') as BufferAttribute;
  for (let i = 0; i < P.count; i++) {
    const [a, b, c] = [P.getX(i), P.getY(i), P.getZ(i)];
    if (boulder) {
      // One great weathered rock: broad faces, rounded edges, a few cracks.
      const box = 1 / Math.max(Math.abs(a), Math.abs(b), Math.abs(c));
      let m = (0.72 + 0.28 * Math.min(box, 1.5)) * (1 + 0.2 * worldNoise.noise(a * 1.2 + 3, c * 1.2 - b * 0.8));
      m -= 0.09 * Math.max(0, 1 - 6 * Math.abs(worldNoise.noise(a * 1.5 + b * 0.5 + 8, c * 1.5 - b * 0.4)));
      m += 0.035 * worldNoise.noise(a * 4.5, c * 4.5 + b * 4) + 0.012 * worldNoise.noise(a * 13 + b * 9, c * 13);
      // Beds that weather out.
      m += 0.022 * Math.sin(b * 17 + 1.6 * worldNoise.noise(a * 1.5, c * 1.5));
      P.setXYZ(i, a * m * r[0], b * m * r[1], c * m * r[2]);
      continue;
    }
    let n = worldNoise.noise(a * 1.7 + 4, c * 1.7 + b * 1.1) * 0.24;
    let w = 3.2;
    let k = 0.13;
    for (let o = 0; o < 4; o++) {
      n += (0.55 - Math.abs(worldNoise.noise(a * w + o * 9 + b * 1.3, c * w - b * w * 0.8 + o))) * k;
      w *= 2.05;
      k *= 0.52;
    }
    // Peaks above; below, the torn root, hanging in teeth.
    const up = b > 0 ? 1 + 0.5 * Math.max(0, worldNoise.noise(a * 2.3 + 20, c * 2.3)) : 0.66 + 0.3 * Math.abs(worldNoise.noise(a * 3.1 + 7, c * 3.1)) + 0.2 * Math.abs(worldNoise.noise(a * 8 + 2, c * 8)) + 0.07 * Math.abs(worldNoise.noise(a * 19, c * 19 + 5));
    const s = 1 + n;
    P.setXYZ(i, a * s * r[0], b * s * up * r[1], c * s * r[2]);
  }
  g.computeVertexNormals();
  const mat = patchStandardMaterial(new MeshStandardMaterial({ color: new Color(1, 1, 1), roughness: 0.96 }), kit.shared, {
    key: boulder ? 'boulder' : 'crag',
    passageLighting: false,
    vertexPars: 'varying vec3 vOwn;\nvarying vec3 vOwnN;',
    vertexTransform: 'vOwn = position;\nvOwnN = normal;',
    fragmentPars: `${GROUND_GLSL}\nvarying vec3 vOwn;\nvarying vec3 vOwnN;`,
    colorFragment: /* glsl */ `
{
  gdInit(vOwn, length(vViewPosition));
  vec3 ground = ${vec(look.soilB)};
  gdRock(vOwn${boulder ? ' * 7.0' : ''}, normalize(vOwnN), 1.0, ${vec(look.dark)}, ${vec(look.pale)}, ground);
  // The root was never in the light: earth clings to it.
  ground = mix(ground, ${vec(look.dark)} * (0.7 + gd2.b * 0.5), smoothstep(0.1, -0.7, normalize(vOwnN).y) * ${boulder ? '0.0' : '0.55'});
  diffuseColor.rgb = ground;
}`,
    normalFragment: 'crossWorldNormalOffset = gdBump;',
  });
  const mesh = kit.mesh(g, mat);
  mesh.name = 'Crag';
  mesh.userData.room = boulder ? fit(g, null, { most: 12 }) : posts(g, 9);
  mesh.frustumCulled = false;
  return mesh;
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Unit tent geometries (original models). Width (x), depth (z) and height (y)
 * are 1; instances are scaled to each tent's size. The open side faces +z.
 * UVs are in "tile" units so the fabric textures repeat at roughly the right
 * scale for a typical tent.
 */

/** Builds a triangle-strip-like grid surface from a parametric function. */
function surface(nu: number, nv: number, f: (u: number, v: number) => [number, number, number], uvScale: [number, number]): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const v = j / nv;
      pos.push(...f(u, v));
      uv.push(u * uvScale[0], v * uvScale[1]);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function pole(x: number, z: number, y0: number, y1: number, r = 0.012): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(r, y1 - y0, r);
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}

function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepared = parts.map((p) => {
    const n = p.index ? p.toNonIndexed() : p;
    if (n !== p) p.dispose();
    if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2));
    n.computeVertexNormals();
    return n;
  });
  const g = mergeGeometries(prepared, false) as THREE.BufferGeometry;
  for (const p of prepared) p.dispose();
  g.computeBoundingSphere();
  return g;
}

/**
 * A low goat-hair tent: a sagging roof of woven strips over a line of poles,
 * closed at the back and sides, open at the front.
 */
export function hairTentGeometry(): THREE.BufferGeometry {
  const ridgeY = (x: number) => {
    // Poles at x = -1/3, 0, +1/3 hold the ridge up; the cloth sags between and drops at the ends.
    const between = Math.abs(Math.sin(x * Math.PI * 3));
    const ends = Math.max(0, Math.abs(x) - 0.38) * 1.4;
    return 1 - 0.06 * between - ends;
  };
  const frontEave = 0.62;
  const backEave = 0.5;
  const sag = (u: number) => 0.035 * Math.sin(u * Math.PI);
  const parts: THREE.BufferGeometry[] = [];
  // Front roof panel: ridge (z = 0) to the front eave (z = 0.5).
  parts.push(
    surface(12, 4, (u, v) => {
      const x = u - 0.5;
      const y = ridgeY(x) + (frontEave - ridgeY(x)) * v - sag(v);
      return [x, y, v * 0.5];
    }, [3, 1]),
  );
  // Back roof panel.
  parts.push(
    surface(12, 4, (u, v) => {
      const x = 0.5 - u;
      const y = ridgeY(x) + (backEave - ridgeY(x)) * v - sag(v);
      return [x, y, -v * 0.5];
    }, [3, 1]),
  );
  // Back wall, hanging from the back eave to the ground.
  parts.push(surface(12, 2, (u, v) => [u - 0.5, backEave * (1 - v), -0.5 - 0.02 * Math.sin(v * Math.PI)], [3, 0.6]));
  // Side walls, following the roof line down to the ground.
  for (const sx of [-0.5, 0.5]) {
    parts.push(
      surface(6, 3, (u, v) => {
        const z = -0.5 + u;
        const top = z < 0 ? ridgeY(sx) + (backEave - ridgeY(sx)) * (-z / 0.5) : ridgeY(sx) + (frontEave - ridgeY(sx)) * (z / 0.5);
        return [sx, top * (1 - v), z];
      }, [1.5, 0.8]),
    );
  }
  // Poles: three under the ridge, four along the front eave.
  for (const x of [-1 / 3, 0, 1 / 3]) parts.push(pole(x, 0, 0, ridgeY(x)));
  for (const x of [-0.45, -0.15, 0.15, 0.45]) parts.push(pole(x, 0.5, 0, frontEave));
  return merge(parts);
}

/** A small ridge tent of undyed cloth or hide, its door at the front gable. */
export function clothTentGeometry(): THREE.BufferGeometry {
  const eave = 0.32;
  const parts: THREE.BufferGeometry[] = [];
  // Two roof panels from the ridge (x = 0, y = 1) to the eaves (x = ±0.5).
  for (const side of [-1, 1]) {
    parts.push(
      surface(4, 6, (u, v) => {
        const x = side * u * 0.5;
        const y = 1 - (1 - eave) * u - 0.03 * Math.sin(u * Math.PI);
        const z = side < 0 ? 0.5 - v : v - 0.5;
        return [x, y, z];
      }, [1, 1.5]),
    );
    // Low side wall.
    parts.push(surface(6, 1, (u, v) => [side * 0.5, eave * (1 - v), side < 0 ? 0.5 - u : u - 0.5], [1.5, 0.3]));
  }
  // Back gable (closed).
  const back = new THREE.BufferGeometry();
  back.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, eave, -0.5, -0.5, 0, -0.5, 0.5, eave, -0.5, 0, 1, -0.5, -0.5, 0, -0.5, 0, 1, -0.5, -0.5, eave, -0.5], 3));
  back.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 0.3, 0, 0, 1, 0.3, 0.5, 1, 0, 0, 0.5, 1, 0, 0.3], 2));
  parts.push(back);
  // Front gable: two flaps leaving the doorway open.
  const front = new THREE.BufferGeometry();
  front.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-0.5, 0, 0.5, -0.5, eave, 0.5, -0.18, 0.72, 0.5, -0.5, 0, 0.5, -0.18, 0.72, 0.5, -0.22, 0, 0.5, 0.5, 0, 0.5, 0.22, 0, 0.5, 0.18, 0.72, 0.5, 0.5, 0, 0.5, 0.18, 0.72, 0.5, 0.5, eave, 0.5, -0.18, 0.72, 0.5, 0, 1, 0.5, 0.18, 0.72, 0.5], 3),
  );
  parts.push(front);
  parts.push(pole(0, 0.5, 0, 1), pole(0, -0.5, 0, 1));
  return merge(parts);
}

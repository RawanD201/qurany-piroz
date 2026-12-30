import { type Matrix4, Vector3 } from 'three';
import type { Solid } from '../controls/solid/solids';

const X = new Vector3();
const Y = new Vector3();
const Z = new Vector3();

/** A box or a lump that is drawn with this matrix: so large about its middle before that. */
export function turnedSolid(kind: 'slab' | 'lump', m: Matrix4, half: readonly [number, number, number]): Solid {
  m.extractBasis(X, Y, Z);
  const [sx, sy, sz] = [X.length(), Y.length(), Z.length()];
  const e = m.elements;
  return {
    kind,
    at: [e[12], e[13], e[14]],
    half: [half[0] * sx, half[1] * sy, half[2] * sz],
    axes: [...X.divideScalar(sx).toArray(), ...Y.divideScalar(sy).toArray(), ...Z.divideScalar(sz).toArray()],
  };
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Small helpers for building merged, vertex-coloured geometry from three.js
 * primitives (non-indexed, no UVs).
 */

/** Converts to non-indexed, removes UVs and adds a constant vertex colour (and optional per-vertex float attributes). */
export function colorize(geo: THREE.BufferGeometry, color: THREE.Color | number, extra: Record<string, (y: number, i: number) => number> = {}): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  if (g.attributes.uv) g.deleteAttribute('uv');
  const c = color instanceof THREE.Color ? color : new THREE.Color(color);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  for (const [name, fn] of Object.entries(extra)) {
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = fn(g.attributes.position.getY(i), i);
    g.setAttribute(name, new THREE.BufferAttribute(a, 1));
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();

/** Applies scale, rotation (Euler XYZ, radians) and translation in place. */
export function place(
  geo: THREE.BufferGeometry,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
): THREE.BufferGeometry {
  tmpE.set(rot[0], rot[1], rot[2]);
  tmpQ.setFromEuler(tmpE);
  tmpM.compose(new THREE.Vector3(...pos), tmpQ, new THREE.Vector3(...scale));
  geo.applyMatrix4(tmpM);
  return geo;
}

/** Merges geometries with the same attributes and disposes the inputs. */
export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false);
  if (!g) throw new Error('mergeGeometries failed (attribute mismatch)');
  for (const p of parts) p.dispose();
  g.computeBoundingSphere();
  return g;
}

/** A cylinder between two points. */
export function strut(a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, seg = 6): THREE.BufferGeometry {
  const len = a.distanceTo(b);
  const g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, false);
  g.translate(0, len / 2, 0);
  const dir = new THREE.Vector3().subVectors(b, a).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

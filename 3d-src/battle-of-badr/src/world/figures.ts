/**
 * Geometry for people and their equipment. People are faceless, robed
 * silhouettes (no facial features, no individual identity); equipment is
 * historically inspired and deliberately generic: a spear held upright, a round
 * shield of hide or wood, a plain iron cap for some of the Meccan force and
 * plain banners without emblems. Every figure stands on y = 0 facing +Z.
 */
import { CylinderGeometry, IcosahedronGeometry, LatheGeometry, PlaneGeometry, SphereGeometry, Vector2, type BufferGeometry } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

function merge(parts: BufferGeometry[]): BufferGeometry {
  const flat = parts.map((g) => {
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    if (g.getAttribute('normal')) g.deleteAttribute('normal');
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    return ng;
  });
  const merged = mergeGeometries(flat)!;
  for (const g of flat) g.dispose();
  const g = mergeVertices(merged, 1e-4);
  merged.dispose();
  g.computeVertexNormals();
  return g;
}

const lathe = (pts: Array<[number, number]>, seg: number): LatheGeometry => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);

/** Robed figure ~1.75 m tall with a head cloth over the shoulders, a waist sash, no facial features. */
export function buildPerson(): BufferGeometry {
  const robe = lathe(
    [[0.0, 0.0], [0.3, 0.0], [0.29, 0.12], [0.25, 0.45], [0.21, 0.86], [0.195, 0.98], [0.21, 1.02], [0.215, 1.18], [0.225, 1.3], [0.2, 1.38], [0.12, 1.44], [0.06, 1.47], [0.0, 1.48]],
    16,
  );
  robe.scale(1, 1, 0.72);
  const head = new IcosahedronGeometry(0.11, 2);
  head.scale(0.95, 1.12, 1);
  head.translate(0, 1.6, 0.015);
  const cloth = lathe([[0.0, 1.77], [0.1, 1.74], [0.135, 1.66], [0.15, 1.52], [0.22, 1.36], [0.25, 1.22], [0.0, 1.22]], 14);
  cloth.scale(1, 1, 0.8);
  cloth.translate(0, 0, -0.03);
  const parts: BufferGeometry[] = [robe, head, cloth];
  for (const side of [-1, 1]) {
    const arm = new CylinderGeometry(0.055, 0.085, 0.62, 8, 1, false);
    arm.rotateZ(side * 0.12);
    arm.rotateX(-0.12);
    arm.translate(side * 0.25, 1.02, 0.03);
    parts.push(arm);
  }
  return merge(parts);
}

/** A seated rider: torso, head and cloth, legs straddling the mount. Origin at the seat. */
export function buildRider(): BufferGeometry {
  const torso = lathe([[0.0, -0.05], [0.24, -0.05], [0.22, 0.2], [0.2, 0.42], [0.215, 0.62], [0.2, 0.7], [0.12, 0.76], [0.0, 0.78]], 14);
  torso.scale(1, 1, 0.75);
  const head = new IcosahedronGeometry(0.11, 2);
  head.scale(0.95, 1.12, 1);
  head.translate(0, 0.9, 0.015);
  const cloth = lathe([[0.0, 1.07], [0.1, 1.04], [0.135, 0.96], [0.15, 0.82], [0.22, 0.66], [0.24, 0.54], [0.0, 0.54]], 12);
  cloth.scale(1, 1, 0.8);
  const parts: BufferGeometry[] = [torso, head, cloth];
  for (const side of [-1, 1]) {
    const thigh = new CylinderGeometry(0.08, 0.1, 0.5, 8, 1, false);
    thigh.rotateX(Math.PI / 2 - 0.5);
    thigh.rotateZ(side * 0.35);
    thigh.translate(side * 0.24, -0.08, 0.12);
    const shin = new CylinderGeometry(0.05, 0.075, 0.5, 8, 1, false);
    shin.rotateZ(side * 0.12);
    shin.translate(side * 0.34, -0.42, 0.24);
    const arm = new CylinderGeometry(0.05, 0.075, 0.5, 8, 1, false);
    arm.rotateX(-0.7);
    arm.translate(side * 0.22, 0.38, 0.15);
    parts.push(thigh, shin, arm);
  }
  return merge(parts);
}

/** Spear ~2.6 m: shaft and an iron point. Origin at the butt, along +Y. */
export function buildSpear(): BufferGeometry {
  const shaft = new CylinderGeometry(0.016, 0.02, 2.45, 5, 1, false);
  shaft.translate(0, 1.225, 0);
  const tip = new CylinderGeometry(0.0, 0.032, 0.22, 5, 1, false);
  tip.translate(0, 2.56, 0);
  return merge([shaft, tip]);
}

/** Round shield (hide over a wooden frame) facing +Z, centred at the origin. */
export function buildShield(): BufferGeometry {
  const disc = new CylinderGeometry(0.3, 0.3, 0.045, 18, 1, false);
  disc.rotateX(Math.PI / 2);
  const boss = new SphereGeometry(0.06, 8, 6);
  boss.scale(1, 1, 0.5);
  boss.translate(0, 0, 0.03);
  return merge([disc, boss]);
}

/** A plain, rounded iron cap worn over the head cloth (some of the Meccan force). */
export function buildHelmet(): BufferGeometry {
  const cap = lathe([[0.0, 0.19], [0.06, 0.18], [0.11, 0.13], [0.135, 0.05], [0.14, 0.0], [0.0, 0.0]], 12);
  cap.translate(0, 1.66, 0.01);
  return merge([cap]);
}

/** A plain banner: pole ~3.4 m with a rectangular cloth (no emblem). Origin at the pole's foot. */
export function buildBannerPole(): BufferGeometry {
  const pole = new CylinderGeometry(0.022, 0.026, 3.4, 5, 1, false);
  pole.translate(0, 1.7, 0);
  const knob = new SphereGeometry(0.045, 6, 4);
  knob.translate(0, 3.42, 0);
  return merge([pole, knob]);
}

/** The banner's cloth (0.9 × 0.65 m), hanging from the top of the pole; subdivided so it can ripple. */
export function buildBannerCloth(): BufferGeometry {
  const g = new PlaneGeometry(0.9, 0.65, 6, 3);
  g.translate(0.47, 3.0, 0);
  g.deleteAttribute('uv');
  return g;
}
